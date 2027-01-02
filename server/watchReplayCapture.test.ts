import { beforeEach, describe, expect, it } from "vitest";
import { MemoryReferralLedger } from "./homeLab/ledger";
import { WatchReplayStore } from "./watchReplay/store";
import {
  confirmWatchReplay,
  dueFollowups,
  requestWatchReplay,
  resetWatchReplayRateLimitsForTests,
  sendDueWatchReplayFollowups,
  unsubscribeWatchReplay,
} from "./watchReplay/service";
import { makeConfirmToken, unsubscribeUrl, verifyUnsubscribe, signUnsubscribe } from "./watchReplay/tokens";
import type { WatchReplayMailClient, WatchReplayOutboundMail } from "./watchReplay/mail";
import type { WatchAffiliateLedger } from "./watchAffiliate/ledger";
import type { WatchAffiliateReferral } from "../shared/watchAffiliate";
import { buildWatchReplayConfirmEmail, buildWatchReplayFollowupEmail } from "../shared/watchReplayCapture";

process.env.JWT_SECRET = process.env.JWT_SECRET || "unit-test-secret";

class FakeAffiliate {
  referrals = new Map<string, WatchAffiliateReferral>();
  async getReferral(email: string) {
    return this.referrals.get(email.trim().toLowerCase()) ?? null;
  }
  async saveReferral(r: WatchAffiliateReferral) {
    this.referrals.set(r.email.trim().toLowerCase(), r);
  }
}

function setup() {
  const store = new WatchReplayStore();
  const partners = new MemoryReferralLedger();
  const affiliate = new FakeAffiliate();
  const sent: WatchReplayOutboundMail[] = [];
  const mailClient: WatchReplayMailClient = {
    setApiKey() {},
    async send(m) {
      sent.push(m);
    },
  };
  return {
    store,
    partners,
    affiliate,
    sent,
    deps: {
      store,
      partners,
      affiliate: affiliate as unknown as WatchAffiliateLedger,
      mailClient,
      excludedEmails: async () => new Set<string>(),
      memberEmails: async () => new Set<string>(),
    },
  };
}

async function addPartner(partners: MemoryReferralLedger, code: string) {
  await partners.upsertPartner({
    code,
    name: "Test Partner",
    email: "partner@example.com",
    payoutMethod: null,
    taxFormOnFile: false,
    status: "active",
    approvedBy: "test",
    approvedAt: new Date().toISOString(),
    agreementVersion: "test",
  } as never);
}

function tokenFromMail(text: string): string {
  const m = text.match(/replay-email\/confirm\?t=([^\s]+)/);
  if (!m) throw new Error("no confirm link");
  return decodeURIComponent(m[1]);
}

beforeEach(() => {
  process.env.WATCH_REPLAY_CAPTURE_ENABLED = "1";
  delete process.env.WATCH_REPLAY_ONLY_TO;
  resetWatchReplayRateLimitsForTests();
});

describe("Watch replay email capture", () => {
  it("does nothing while the feature is off", async () => {
    process.env.WATCH_REPLAY_CAPTURE_ENABLED = "0";
    const t = setup();
    const r = await requestWatchReplay({ email: "a@example.com", lang: "en", ip: "1.1.1.1", sourcePath: "/the-watch/webinar" }, t.deps);
    expect(r).toEqual({ ok: false, reason: "disabled" });
    expect(t.sent).toHaveLength(0);
  });

  it("double opt-in: only the confirmation is sent until the signed link is used, then day 0, day 2, day 5", async () => {
    const t = setup();
    const start = new Date("2027-01-02T17:00:00Z");
    const r = await requestWatchReplay(
      { email: "Viewer@Example.com", lang: "en", ip: "1.1.1.1", sourcePath: "/the-watch/webinar" },
      { ...t.deps, now: start },
    );
    expect(r.ok).toBe(true);
    expect(t.sent).toHaveLength(1);
    expect(t.sent[0].subject).toBe("Please confirm your email for The Watch webinar replay");
    expect(t.store.getByEmail("viewer@example.com")?.status).toBe("pending");

    // Nothing is sent while unconfirmed, even days later.
    await sendDueWatchReplayFollowups({ ...t.deps, now: new Date(start.getTime() + 6 * 86400_000) });
    expect(t.sent).toHaveLength(1);

    const token = tokenFromMail(t.sent[0].text);
    const c = await confirmWatchReplay(token, { ...t.deps, now: new Date(start.getTime() + 3600_000) });
    expect(c.status).toBe("confirmed");
    expect(t.sent).toHaveLength(2);
    expect(t.sent[1].subject).toBe("Your Watch webinar replay");
    expect(t.sent[1].text).toContain("Chapters:");

    const confirmedAt = start.getTime() + 3600_000;
    await sendDueWatchReplayFollowups({ ...t.deps, now: new Date(confirmedAt + 1 * 86400_000) });
    expect(t.sent).toHaveLength(2);
    await sendDueWatchReplayFollowups({ ...t.deps, now: new Date(confirmedAt + 2 * 86400_000 + 1000) });
    expect(t.sent).toHaveLength(3);
    await sendDueWatchReplayFollowups({ ...t.deps, now: new Date(confirmedAt + 5 * 86400_000 + 1000) });
    expect(t.sent).toHaveLength(4);
    await sendDueWatchReplayFollowups({ ...t.deps, now: new Date(confirmedAt + 9 * 86400_000) });
    expect(t.sent).toHaveLength(4);
    for (const m of t.sent) {
      expect(m.text).toContain("PO Box 244, Cheshire, MA 01225");
      expect(m.text).toMatch(/Unsubscribe in one click: https:\/\/beaconmomentum\.com\/the-watch\/webinar\/replay-email\/unsubscribe\?c=/);
      expect(m.headers?.["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    }
  });

  it("sends Spanish emails for a Spanish request", async () => {
    const t = setup();
    await requestWatchReplay({ email: "es@example.com", lang: "es", ip: "1.1.1.1", sourcePath: "/es/the-watch/webinar" }, t.deps);
    expect(t.sent[0].subject).toContain("Confirme su correo");
    await confirmWatchReplay(tokenFromMail(t.sent[0].text), t.deps);
    expect(t.sent[1].text).toContain("https://beaconmomentum.com/es/the-watch/webinar");
    expect(t.sent[1].text).toContain("Cancelar la suscripción con un clic");
  });

  it("rejects tampered, expired and replaced confirmation links", async () => {
    const t = setup();
    const start = new Date("2027-01-02T17:00:00Z");
    await requestWatchReplay({ email: "b@example.com", lang: "en", ip: "1.1.1.1", sourcePath: "/x" }, { ...t.deps, now: start });
    const token = tokenFromMail(t.sent[0].text);
    const tampered = token.slice(0, -2) + (token.endsWith("a") ? "bb" : "aa");
    expect((await confirmWatchReplay(tampered, { ...t.deps, now: start })).status).toBe("invalid");
    expect((await confirmWatchReplay(token, { ...t.deps, now: new Date(start.getTime() + 49 * 3600_000) })).status).toBe("expired");
    expect(t.store.getByEmail("b@example.com")?.status).toBe("pending");
    expect(t.sent).toHaveLength(1);
  });

  it("honeypot stores and sends nothing; rate limit stops repeats", async () => {
    const t = setup();
    const r = await requestWatchReplay({ email: "bot@example.com", lang: "en", website: "http://spam", ip: "9.9.9.9", sourcePath: "/x" }, t.deps);
    expect(r.ok).toBe(true);
    expect(t.sent).toHaveLength(0);
    expect(t.store.list()).toHaveLength(0);
    const results = [];
    for (let i = 0; i < 7; i++) {
      results.push(await requestWatchReplay({ email: "r" + i + "@example.com", lang: "en", ip: "8.8.8.8", sourcePath: "/x" }, t.deps));
    }
    expect(results.some((x) => !x.ok && x.reason === "rate_limited")).toBe(true);
  });

  it("stores the partner ref code and credits the partner by email on confirmation", async () => {
    const t = setup();
    await addPartner(t.partners, "zz-internal-test");
    await requestWatchReplay(
      { email: "ref@example.com", lang: "en", partnerCode: "zz-internal-test", ip: "1.1.1.1", sourcePath: "/x" },
      t.deps,
    );
    expect(t.store.getByEmail("ref@example.com")?.partnerCode).toBe("zz-internal-test");
    expect(await t.affiliate.getReferral("ref@example.com")).toBeNull();
    await confirmWatchReplay(tokenFromMail(t.sent[0].text), t.deps);
    expect((await t.affiliate.getReferral("ref@example.com"))?.partnerCode).toBe("zz-internal-test");
  });

  it("ignores unknown partner codes", async () => {
    const t = setup();
    await requestWatchReplay({ email: "nop@example.com", lang: "en", partnerCode: "not-a-partner", ip: "1.1.1.1", sourcePath: "/x" }, t.deps);
    expect(t.store.getByEmail("nop@example.com")?.partnerCode).toBeNull();
  });

  it("unsubscribe stops remaining follow-ups; bad signatures are rejected", async () => {
    const t = setup();
    const start = new Date("2027-01-02T17:00:00Z");
    await requestWatchReplay({ email: "u@example.com", lang: "en", ip: "1.1.1.1", sourcePath: "/x" }, { ...t.deps, now: start });
    await confirmWatchReplay(tokenFromMail(t.sent[0].text), { ...t.deps, now: start });
    const sub = t.store.getByEmail("u@example.com")!;
    expect(verifyUnsubscribe(sub.id, signUnsubscribe(sub.id))).toBe(true);
    expect(verifyUnsubscribe(sub.id, "wrong")).toBe(false);
    expect(unsubscribeUrl(sub.id)).toContain("c=" + sub.id);
    await unsubscribeWatchReplay(sub.id, { ...t.deps, now: start });
    await sendDueWatchReplayFollowups({ ...t.deps, now: new Date(start.getTime() + 6 * 86400_000) });
    expect(t.sent).toHaveLength(2);
  });

  it("skips QA_TEST / OWNER_DEMO excluded contacts and existing members for follow-ups", async () => {
    const t = setup();
    const start = new Date("2027-01-02T17:00:00Z");
    await requestWatchReplay({ email: "qa@example.com", lang: "en", ip: "1.1.1.1", sourcePath: "/x" }, { ...t.deps, now: start });
    await requestWatchReplay({ email: "member@example.com", lang: "en", ip: "1.1.1.2", sourcePath: "/x" }, { ...t.deps, now: start });
    const deps = {
      ...t.deps,
      excludedEmails: async () => new Set(["qa@example.com"]),
      memberEmails: async () => new Set(["member@example.com"]),
    };
    for (const m of [...t.sent]) await confirmWatchReplay(tokenFromMail(m.text), { ...deps, now: start });
    expect(t.sent).toHaveLength(2); // confirmations only
    const qa = t.store.getByEmail("qa@example.com")!;
    expect(qa.skipped?.day0).toBe("excluded");
    expect(t.store.getByEmail("member@example.com")!.skipped?.day0).toBe("already_member");
    expect(dueFollowups(qa, new Date(start.getTime() + 86400_000))).toEqual([]);
  });

  it("preview allow-list blocks mail to anyone else", async () => {
    const t = setup();
    process.env.WATCH_REPLAY_ONLY_TO = "allowed@example.com";
    const r = await requestWatchReplay({ email: "other@example.com", lang: "en", ip: "1.1.1.1", sourcePath: "/x" }, t.deps);
    expect(r).toEqual({ ok: false, reason: "send_failed" });
    expect(t.sent).toHaveLength(0);
  });

  it("copy rules: no fraud, no urgency, required payment line, address", () => {
    const all: string[] = [];
    for (const lang of ["en", "es"] as const) {
      const c = buildWatchReplayConfirmEmail({ lang, confirmUrl: "https://x/c", unsubscribeUrl: "https://x/u" });
      all.push(c.subject, c.text);
      for (const step of ["day0", "day2", "day5"] as const) {
        const f = buildWatchReplayFollowupEmail({ lang, step, unsubscribeUrl: "https://x/u" });
        all.push(f.subject, f.text);
      }
    }
    const joined = all.join("\n").toLowerCase();
    for (const banned of ["fraud", "fraude", "hurry", "last chance", "limited time", "urgent", "semi-retired", "sandy", "income", "ingresos"]) {
      expect(joined).not.toContain(banned);
    }
    expect(buildWatchReplayFollowupEmail({ lang: "en", step: "day5", unsubscribeUrl: "u" }).text).toContain(
      "We take Apple Pay, Google Pay, and all major credit cards. We do not offer financing. We are not a bank.",
    );
    expect(buildWatchReplayFollowupEmail({ lang: "es", step: "day5", unsubscribeUrl: "u" }).text).toContain(
      "Aceptamos Apple Pay, Google Pay y todas las tarjetas de crédito principales. No ofrecemos financiamiento. No somos un banco.",
    );
    for (const text of all.filter((_, i) => i % 2 === 1)) expect(text).toContain("PO Box 244, Cheshire, MA 01225");
  });
});
