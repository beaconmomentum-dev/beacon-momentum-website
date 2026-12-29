import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { PartnerRecord, WatchPartnerBonus } from "../../shared/homeLab";
import {
  parseWatchPartnerBonus,
  watchAffiliateBonusForSale,
  watchAffiliateHoldUntil,
} from "../../shared/watchAffiliate";
import { MemoryReferralLedger } from "../homeLab/ledger";
import { applyWatchAffiliateStripeEvent, attachDoneForYouSale, recordWatchWebinarPaidSale } from "./applySale";
import { MemoryWatchAffiliateLedger } from "./ledger";

const NOW = new Date("2026-12-28T12:00:00.000Z");
const START = "2026-12-28T00:00:00.000Z";

function bonus(overrides: Partial<WatchPartnerBonus> = {}): WatchPartnerBonus {
  return { bps: 2_000, approvalRef: "Bob written approval 2026-12-28", effectiveAt: START, approvedBy: "Bob Burr", ...overrides };
}

function partner(overrides: Partial<PartnerRecord> = {}): PartnerRecord {
  return {
    code: "tim",
    name: "Tim Partner",
    email: "tim@example.com",
    payoutMethod: null,
    taxFormOnFile: true,
    status: "active",
    approvedBy: "Bob Burr",
    approvedAt: NOW.toISOString(),
    agreementVersion: "tim-watch-v1",
    ...overrides,
  };
}

async function ledgers(p: PartnerRecord = partner()) {
  const partners = new MemoryReferralLedger();
  const affiliate = new MemoryWatchAffiliateLedger();
  await partners.upsertPartner(p);
  return { partners, affiliate };
}

let seq = 0;
async function sale(
  ledgersIn: { partners: MemoryReferralLedger; affiliate: MemoryWatchAffiliateLedger },
  input: { amountCents: number; tier: string; email?: string; paidAt?: Date; code?: string; billingReason?: string },
) {
  seq += 1;
  return recordWatchWebinarPaidSale({
    eventId: "evt_b" + seq,
    eventType: "invoice.paid",
    paidAt: input.paidAt ?? NOW,
    email: input.email ?? "buyer" + seq + "@example.com",
    amountCents: input.amountCents,
    tier: input.tier,
    partnerCode: input.code ?? "tim",
    firstTouchTs: (input.paidAt ?? NOW).toISOString(),
    paymentIntentId: "pi_b" + seq,
    invoiceId: "in_b" + seq,
    subscriptionId: "sub_b" + seq,
    billingMode: "live",
    billingReason: input.billingReason ?? "subscription_create",
    affiliate: ledgersIn.affiliate,
    partners: ledgersIn.partners,
  });
}

describe("per-partner Watch bonus calculation", () => {
  it("adds 20% of the amount paid on top of each fixed commission", () => {
    const p = partner({ watchCommission: bonus() });
    const at = (saleAmountCents: number, offer: "watch_only" | "watch_diy_lab" | "watch_diy_lab_agents") =>
      watchAffiliateBonusForSale({ partner: p, offer, saleAmountCents, paidAt: NOW }).bonusCommissionCents;
    expect(at(99_700, "watch_only")).toBe(19_940);
    expect(at(149_700, "watch_diy_lab")).toBe(29_940);
    expect(at(199_700, "watch_diy_lab_agents")).toBe(39_940);
  });

  it("never applies to done-for-you", () => {
    const p = partner({ watchCommission: bonus() });
    expect(watchAffiliateBonusForSale({ partner: p, offer: "done_for_you", saleAmountCents: 249_700, paidAt: NOW }).bonusCommissionCents).toBe(0);
  });

  it("ignores a stored bonus above the 20% cap, without approval, or on an inactive partner", () => {
    const calc = (p: PartnerRecord) =>
      watchAffiliateBonusForSale({ partner: p, offer: "watch_only", saleAmountCents: 99_700, paidAt: NOW }).bonusCommissionCents;
    expect(calc(partner({ watchCommission: bonus({ bps: 2_001 }) }))).toBe(0);
    expect(calc(partner({ watchCommission: bonus({ approvalRef: " " }) }))).toBe(0);
    expect(calc(partner({ watchCommission: bonus({ effectiveAt: "not a date" }) }))).toBe(0);
    expect(calc(partner({ status: "removed", watchCommission: bonus() }))).toBe(0);
    expect(calc(partner())).toBe(0);
  });
});

describe("per-partner Watch bonus on recorded sales", () => {
  it("records fixed, bonus, and total separately for an approved partner at all three prices", async () => {
    const cases = [
      [99_700, "watch_only", 15_000, 19_940],
      [149_700, "watch_diy_lab", 22_500, 29_940],
      [199_700, "watch_diy_lab_agents", 30_000, 39_940],
    ] as const;
    for (const [amountCents, tier, fixed, bonusCents] of cases) {
      const l = await ledgers(partner({ watchCommission: bonus() }));
      const result = await sale(l, { amountCents, tier });
      expect(result.commissionCents).toBe(fixed + bonusCents);
      const [row] = await l.affiliate.listCommissions();
      expect(row).toMatchObject({
        commissionCents: fixed + bonusCents,
        fixedCommissionCents: fixed,
        bonusCommissionCents: bonusCents,
        bonusBps: 2_000,
        bonusApprovalRef: "Bob written approval 2026-12-28",
        rateBps: null,
        status: "pending",
        holdUntil: watchAffiliateHoldUntil(NOW),
      });
    }
  });

  it("keeps the fixed amount only for a partner without an approved bonus", async () => {
    const l = await ledgers(partner());
    const result = await sale(l, { amountCents: 99_700, tier: "watch_only" });
    expect(result.commissionCents).toBe(15_000);
    const [row] = await l.affiliate.listCommissions();
    expect(row.bonusCommissionCents ?? 0).toBe(0);
  });

  it("applies a smaller approved bonus rate", async () => {
    const l = await ledgers(partner({ watchCommission: bonus({ bps: 1_000 }) }));
    const result = await sale(l, { amountCents: 149_700, tier: "watch_diy_lab" });
    expect(result.commissionCents).toBe(22_500 + 14_970);
  });

  it("does not pay a bonus on sales before the start date, and pays it on or after", async () => {
    const l = await ledgers(partner({ watchCommission: bonus({ effectiveAt: "2027-01-05T00:00:00.000Z" }) }));
    const before = await sale(l, { amountCents: 99_700, tier: "watch_only", paidAt: new Date("2027-01-04T23:59:59.000Z") });
    expect(before.commissionCents).toBe(15_000);
    const onDay = await sale(l, { amountCents: 99_700, tier: "watch_only", paidAt: new Date("2027-01-05T00:00:00.000Z") });
    expect(onDay.commissionCents).toBe(15_000 + 19_940);
  });

  it("is not retroactive: setting or clearing a bonus leaves recorded commissions unchanged", async () => {
    const l = await ledgers(partner());
    await sale(l, { amountCents: 99_700, tier: "watch_only" });
    await l.partners.upsertPartner(partner({ watchCommission: bonus({ effectiveAt: "2026-12-01T00:00:00.000Z" }) }));
    let rows = await l.affiliate.listCommissions();
    expect(rows[0].commissionCents).toBe(15_000);
    const next = await sale(l, { amountCents: 99_700, tier: "watch_only" });
    expect(next.commissionCents).toBe(34_940);
    const cleared = partner();
    await l.partners.upsertPartner(cleared);
    rows = await l.affiliate.listCommissions();
    expect(rows.map((r) => r.commissionCents).sort((a, b) => a - b)).toEqual([15_000, 34_940]);
  });

  it("does not add the bonus to done-for-you", async () => {
    const l = await ledgers(partner({ watchCommission: bonus() }));
    const result = await attachDoneForYouSale({
      email: "dfy@example.com",
      amountCents: 249_700,
      paymentRef: "pi_dfy_bonus",
      partnerCode: "tim",
      paidAt: NOW,
      affiliate: l.affiliate,
      partners: l.partners,
    });
    expect(result.commissionCents).toBe(37_455);
    const [row] = await l.affiliate.listCommissions();
    expect(row).toMatchObject({ commissionCents: 37_455, bonusCommissionCents: 0, bonusBps: null, rateBps: 1_500 });
  });

  it("does not pay a bonus partner who buys through their own link", async () => {
    const l = await ledgers(partner({ watchCommission: bonus() }));
    const result = await sale(l, { amountCents: 99_700, tier: "watch_only", email: "tim@example.com" });
    expect(result.action).toBe("purchase_recorded");
    expect(await l.affiliate.listCommissions()).toHaveLength(0);
  });

  it("pays only the first purchase", async () => {
    const l = await ledgers(partner({ watchCommission: bonus() }));
    await sale(l, { amountCents: 99_700, tier: "watch_only", email: "repeat@example.com" });
    const second = await sale(l, { amountCents: 199_700, tier: "watch_diy_lab_agents", email: "repeat@example.com" });
    expect(second.action).toBe("purchase_recorded");
    expect(await l.affiliate.listCommissions()).toHaveLength(1);
  });

  it("does not earn a bonus on a renewal", async () => {
    const l = await ledgers(partner({ watchCommission: bonus() }));
    await sale(l, { amountCents: 99_700, tier: "watch_only", email: "renew@example.com" });
    const renewal = await sale(l, {
      amountCents: 99_700,
      tier: "watch_only",
      email: "renew@example.com",
      billingReason: "subscription_cycle",
      paidAt: new Date("2027-12-28T12:00:00.000Z"),
    });
    expect(renewal.action).toBe("renewal_ignored");
    const rows = await l.affiliate.listCommissions();
    expect(rows).toHaveLength(1);
    expect(rows[0].commissionCents).toBe(34_940);
  });

  it("reverses the whole commission, bonus included, after a refund", async () => {
    const l = await ledgers(partner({ watchCommission: bonus() }));
    seq += 1;
    const n = seq;
    await recordWatchWebinarPaidSale({
      eventId: "evt_rb" + n,
      eventType: "invoice.paid",
      paidAt: NOW,
      email: "refundbonus@example.com",
      amountCents: 199_700,
      tier: "watch_diy_lab_agents",
      partnerCode: "tim",
      firstTouchTs: NOW.toISOString(),
      paymentIntentId: "pi_rb" + n,
      invoiceId: "in_rb" + n,
      subscriptionId: "sub_rb" + n,
      billingMode: "live",
      billingReason: "subscription_create",
      affiliate: l.affiliate,
      partners: l.partners,
    });
    expect((await l.affiliate.listCommissions())[0].commissionCents).toBe(69_940);
    const refunded = await applyWatchAffiliateStripeEvent({
      event: { id: "evt_rb_refund" + n, type: "charge.refunded", data: { object: { payment_intent: "pi_rb" + n } } } as never,
      affiliate: l.affiliate,
      now: NOW,
    });
    expect(refunded.action).toBe("refunded");
    expect((await l.affiliate.listCommissions())[0].status).toBe("void");
  });

  it("holds and then reverses the whole commission, bonus included, on a lost dispute", async () => {
    const l = await ledgers(partner({ watchCommission: bonus() }));
    seq += 1;
    const n = seq;
    await recordWatchWebinarPaidSale({
      eventId: "evt_db" + n,
      eventType: "invoice.paid",
      paidAt: NOW,
      email: "disputebonus@example.com",
      amountCents: 99_700,
      tier: "watch_only",
      partnerCode: "tim",
      firstTouchTs: NOW.toISOString(),
      paymentIntentId: "pi_db" + n,
      invoiceId: "in_db" + n,
      subscriptionId: "sub_db" + n,
      billingMode: "live",
      billingReason: "subscription_create",
      affiliate: l.affiliate,
      partners: l.partners,
    });
    const opened = await applyWatchAffiliateStripeEvent({
      event: { id: "evt_db_open" + n, type: "charge.dispute.created", data: { object: { payment_intent: "pi_db" + n } } } as never,
      affiliate: l.affiliate,
      now: NOW,
    });
    expect(opened.action).toBe("dispute_hold");
    expect((await l.affiliate.listCommissions())[0].status).toBe("on_hold");
    const closed = await applyWatchAffiliateStripeEvent({
      event: { id: "evt_db_close" + n, type: "charge.dispute.closed", data: { object: { payment_intent: "pi_db" + n, status: "lost" } } } as never,
      affiliate: l.affiliate,
      now: NOW,
    });
    expect(closed.action).toBe("dispute_lost");
    const [row] = await l.affiliate.listCommissions();
    expect(row.status).toBe("void");
    expect(row.commissionCents).toBe(34_940);
  });
});

describe("per-partner bonus admin validation", () => {
  it("accepts a valid bonus and rejects bad input", () => {
    const ok = parseWatchPartnerBonus({ bps: "2000", approvalRef: "Bob email", effectiveAt: "2027-01-02" });
    expect(ok).toMatchObject({ ok: true, bonus: { bps: 2000, approvalRef: "Bob email", effectiveAt: "2027-01-02T00:00:00.000Z" } });
    expect(parseWatchPartnerBonus({ bps: "2001", approvalRef: "x", effectiveAt: "2027-01-02" }).ok).toBe(false);
    expect(parseWatchPartnerBonus({ bps: "20%", approvalRef: "x", effectiveAt: "2027-01-02" }).ok).toBe(false);
    expect(parseWatchPartnerBonus({ bps: "0", approvalRef: "x", effectiveAt: "2027-01-02" }).ok).toBe(false);
    expect(parseWatchPartnerBonus({ bps: "2000", approvalRef: " ", effectiveAt: "2027-01-02" }).ok).toBe(false);
    expect(parseWatchPartnerBonus({ bps: "2000", approvalRef: "x", effectiveAt: "2027-02-30" }).ok).toBe(false);
    expect(parseWatchPartnerBonus({ bps: "2000", approvalRef: "x", effectiveAt: "next week" }).ok).toBe(false);
    const zoned = parseWatchPartnerBonus({ bps: "1500", approvalRef: "x", effectiveAt: "2027-01-02T00:00:00-05:00" });
    expect(zoned).toMatchObject({ ok: true, bonus: { effectiveAt: "2027-01-02T05:00:00.000Z" } });
  });
});

describe("per-partner bonus admin commands", () => {
  const root = path.resolve(__dirname, "../..");
  const tsx = path.join(root, "node_modules/.bin/tsx");

  function setup() {
    const dir = mkdtempSync(path.join(tmpdir(), "watch-bonus-"));
    const homeLab = path.join(dir, "home-lab-ledger.json");
    const watch = path.join(dir, "watch-affiliate-ledger.json");
    writeFileSync(
      homeLab,
      JSON.stringify({
        version: 1,
        partners: [
          partner({ code: "zz-internal-test", name: "Internal test", email: "zz@example.com" }),
          partner({ code: "pending-one", status: "pending" }),
        ],
        contacts: [],
        referrals: [],
        purchases: [],
        commissions: [],
        processedEvents: [],
      }),
    );
    const env = { ...process.env, HOME_LAB_LEDGER_PATH: homeLab, WATCH_AFFILIATE_LEDGER_PATH: watch };
    const run = (script: string, args: string[]) => {
      try {
        return { code: 0, out: execFileSync(tsx, [path.join(root, "scripts", script), ...args], { env, encoding: "utf8", cwd: dir }) };
      } catch (error) {
        const e = error as { status?: number; stdout?: string; stderr?: string };
        return { code: e.status ?? 1, out: (e.stdout ?? "") + (e.stderr ?? "") };
      }
    };
    const read = () => JSON.parse(readFileSync(homeLab, "utf8")) as { partners: PartnerRecord[] };
    return { run, read, watch };
  }

  it("sets, previews, and clears a bonus on an active partner", () => {
    const s = setup();
    const dry = s.run("watch-affiliate-admin.ts", ["partner:rate", "--code", "zz-internal-test", "--bps", "2000", "--approval-ref", "Bob test", "--effective-at", "2026-12-28", "--dry-run"]);
    expect(dry.code).toBe(0);
    expect(dry.out).toContain("DRY RUN");
    expect(dry.out).toContain("$997: $150 + $199.40 = $349.40");
    expect(s.read().partners.find((p) => p.code === "zz-internal-test")?.watchCommission).toBeUndefined();

    const set = s.run("watch-affiliate-admin.ts", ["partner:rate", "--code", "zz-internal-test", "--bps", "2000", "--approval-ref", "Bob test", "--effective-at", "2026-12-28"]);
    expect(set.code).toBe(0);
    expect(set.out).toContain("$1,497: $225 + $299.40 = $524.40");
    expect(set.out).toContain("$1,997: $300 + $399.40 = $699.40");
    expect(s.read().partners.find((p) => p.code === "zz-internal-test")?.watchCommission).toMatchObject({ bps: 2000, approvalRef: "Bob test" });

    const cleared = s.run("watch-affiliate-admin.ts", ["partner:rate-clear", "--code", "zz-internal-test"]);
    expect(cleared.code).toBe(0);
    expect(s.read().partners.find((p) => p.code === "zz-internal-test")?.watchCommission).toBeUndefined();
  });

  it("rejects a bonus above 20%, unknown partners, inactive partners, and missing approval or date", () => {
    const s = setup();
    const base = ["--approval-ref", "Bob test", "--effective-at", "2026-12-28"];
    expect(s.run("watch-affiliate-admin.ts", ["partner:rate", "--code", "zz-internal-test", "--bps", "2001", ...base]).code).toBe(1);
    expect(s.run("watch-affiliate-admin.ts", ["partner:rate", "--code", "nobody", "--bps", "2000", ...base]).code).toBe(1);
    expect(s.run("watch-affiliate-admin.ts", ["partner:rate", "--code", "pending-one", "--bps", "2000", ...base]).code).toBe(1);
    expect(s.run("watch-affiliate-admin.ts", ["partner:rate", "--code", "zz-internal-test", "--bps", "2000", "--effective-at", "2026-12-28"]).code).toBe(1);
    expect(s.run("watch-affiliate-admin.ts", ["partner:rate", "--code", "zz-internal-test", "--bps", "2000", "--approval-ref", "Bob test"]).code).toBe(1);
    for (const p of s.read().partners) expect(p.watchCommission).toBeUndefined();
  });

  it("keeps the bonus when home-lab partner:add --update edits the partner", () => {
    const s = setup();
    expect(s.run("watch-affiliate-admin.ts", ["partner:rate", "--code", "zz-internal-test", "--bps", "2000", "--approval-ref", "Bob test", "--effective-at", "2026-12-28"]).code).toBe(0);
    const updated = s.run("home-lab-admin.ts", ["partner:add", "--update", "--code", "zz-internal-test", "--name", "Internal test renamed", "--email", "zz@example.com"]);
    expect(updated.code).toBe(0);
    const p = s.read().partners.find((row) => row.code === "zz-internal-test");
    expect(p?.name).toBe("Internal test renamed");
    expect(p?.watchCommission).toMatchObject({ bps: 2000, approvalRef: "Bob test" });
  });
});
