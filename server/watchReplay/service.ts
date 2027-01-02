/**
 * Optional "email me the replay" flow for the Watch webinar.
 *
 * 1. Request: validate, honeypot, rate limits, store a pending subscriber with
 *    the partner ref code, send only the confirmation email.
 * 2. Confirm: signed, expiring link. Marks confirmed, records the partner
 *    referral by email so a later purchase credits that partner, sends day 0.
 * 3. Scheduler: sends day 2 and day 5 when due, skipping unsubscribed,
 *    excluded (QA_TEST / OWNER_DEMO) and existing member contacts.
 * 4. Unsubscribe: signed one-click link (GET page and RFC 8058 POST).
 */
import { normalizeEmail, normalizeRefCode, isActivePartner, referralStillValid } from "../../shared/homeLab";
import {
  WATCH_REPLAY_CONFIRM_TTL_MS,
  WATCH_REPLAY_FOLLOWUPS,
  WATCH_REPLAY_FOLLOWUP_DELAYS_MS,
  WATCH_REPLAY_PENDING_KEEP_MS,
  WATCH_REPLAY_UNSUBSCRIBED_KEEP_MS,
  buildWatchReplayConfirmEmail,
  buildWatchReplayFollowupEmail,
  watchReplayPageUrl,
  type WatchReplayFollowup,
  type WatchReplayLanguage,
} from "../../shared/watchReplayCapture";
import { getHomeLabLedger, type ReferralLedger } from "../homeLab/ledger";
import { getWatchAffiliateLedger, type WatchAffiliateLedger } from "../watchAffiliate/ledger";
import { readWatchAffiliateReferralCookies } from "../watchAffiliate/cookies";
import { loadReportingExclusions } from "../reporting-exclusions";
import { getDb } from "../db";
import { watchMembers } from "../../drizzle/schema";
import { and, eq } from "drizzle-orm";
import { getWatchReplayStore, type WatchReplayStore, type WatchReplaySubscriber } from "./store";
import { confirmUrl, newConfirmNonce, newReplayId, readConfirmToken, unsubscribeUrl } from "./tokens";
import { buildOutboundMail, deliverWatchReplayMail, type WatchReplayMailClient } from "./mail";

export function isWatchReplayCaptureEnabled(): boolean {
  return process.env.WATCH_REPLAY_CAPTURE_ENABLED === "1";
}

export interface WatchReplayDeps {
  store?: WatchReplayStore;
  partners?: ReferralLedger;
  affiliate?: WatchAffiliateLedger;
  mailClient?: WatchReplayMailClient;
  now?: Date;
  excludedEmails?: () => Promise<Set<string>>;
  memberEmails?: () => Promise<Set<string> | null>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Rate limits: per IP and per email address.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_IP = 5;
const MAX_PER_EMAIL = 3;
const buckets = new Map<string, { count: number; resetAt: number }>();

function allow(key: string, max: number, now: number): boolean {
  if (buckets.size > 10_000) {
    for (const [k, v] of Array.from(buckets)) if (v.resetAt <= now) buckets.delete(k);
  }
  const b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  b.count += 1;
  return b.count <= max;
}
export function resetWatchReplayRateLimitsForTests(): void {
  buckets.clear();
}

/** Don't send a fresh confirmation email to the same address more than once in this time. */
const RESEND_COOLDOWN_MS = 10 * 60 * 1000;

async function defaultExcludedEmails(): Promise<Set<string>> {
  const ex = await loadReportingExclusions();
  return ex.emails;
}

/** Active Watch members, lowercased. Null when the database can't be read. */
async function defaultMemberEmails(): Promise<Set<string> | null> {
  try {
    const db = await getDb();
    if (!db) return null;
    const rows = await db
      .select({ email: watchMembers.email })
      .from(watchMembers)
      .where(and(eq(watchMembers.enrollmentStatus, "active")));
    return new Set(rows.map((r) => normalizeEmail(r.email ?? "")).filter(Boolean));
  } catch (error) {
    console.error("[Watch replay] member lookup failed", error instanceof Error ? error.message : error);
    return null;
  }
}

/**
 * Partner code to keep with the subscriber. Same order as checkout:
 * an existing stored referral for this email, then the site's ref cookie,
 * then the code the page sends (its first-partner localStorage value or ?ref=).
 */
export async function resolveReplayPartnerCode(
  input: { email: string; requestedCode?: string | null; cookieHeader?: string },
  deps: WatchReplayDeps = {},
): Promise<{ code: string | null; firstTouchAt: string | null }> {
  const now = deps.now ?? new Date();
  const partners = deps.partners ?? getHomeLabLedger();
  const affiliate = deps.affiliate ?? getWatchAffiliateLedger();
  const cookies = readWatchAffiliateReferralCookies(input.cookieHeader);
  const stored = await affiliate.getReferral(input.email);
  const candidates: Array<{ code: string | null; at: string | null }> = [
    stored && referralStillValid(stored.firstRefAt, now) ? { code: stored.partnerCode, at: stored.firstRefAt } : { code: null, at: null },
    { code: cookies.code, at: cookies.firstTouchTs ?? now.toISOString() },
    { code: normalizeRefCode(input.requestedCode), at: now.toISOString() },
  ];
  for (const c of candidates) {
    const code = normalizeRefCode(c.code);
    if (!code) continue;
    const partner = await partners.getPartner(code);
    if (isActivePartner(partner)) return { code: partner.code, firstTouchAt: c.at ?? now.toISOString() };
  }
  return { code: null, firstTouchAt: null };
}

export type WatchReplayRequestResult =
  | { ok: true }
  | { ok: false; reason: "invalid_email" | "rate_limited" | "disabled" | "send_failed" };

export async function requestWatchReplay(
  input: {
    email: string;
    lang: WatchReplayLanguage;
    partnerCode?: string | null;
    website?: string | null;
    cookieHeader?: string;
    ip: string;
    sourcePath: string;
  },
  deps: WatchReplayDeps = {},
): Promise<WatchReplayRequestResult> {
  if (!isWatchReplayCaptureEnabled()) return { ok: false, reason: "disabled" };
  const now = deps.now ?? new Date();
  // Honeypot: bots fill the hidden field. Answer as if accepted, store and send nothing.
  if (input.website && input.website.trim()) return { ok: true };
  const email = normalizeEmail(input.email ?? "");
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) return { ok: false, reason: "invalid_email" };
  if (!allow("ip:" + input.ip, MAX_PER_IP, now.getTime()) || !allow("email:" + email, MAX_PER_EMAIL, now.getTime())) {
    return { ok: false, reason: "rate_limited" };
  }
  const store = deps.store ?? getWatchReplayStore();
  const existing = store.getByEmail(email);
  if (existing?.status === "confirmed") {
    // Already confirmed: send nothing more, and don't reveal the state.
    return { ok: true };
  }
  if (
    existing?.status === "pending" &&
    now.getTime() - Date.parse(existing.requestedAt) < RESEND_COOLDOWN_MS
  ) {
    return { ok: true };
  }
  const partner = await resolveReplayPartnerCode(
    { email, requestedCode: input.partnerCode, cookieHeader: input.cookieHeader },
    deps,
  );
  const nonce = newConfirmNonce();
  const expiresAt = now.getTime() + WATCH_REPLAY_CONFIRM_TTL_MS;
  const subscriber: WatchReplaySubscriber = existing
    ? {
        ...existing,
        lang: input.lang,
        status: "pending",
        partnerCode: partner.code ?? existing.partnerCode,
        partnerFirstTouchAt: partner.code ? partner.firstTouchAt : existing.partnerFirstTouchAt,
        confirmNonce: nonce,
        confirmExpiresAt: new Date(expiresAt).toISOString(),
        requestedAt: now.toISOString(),
        confirmedAt: null,
        unsubscribedAt: null,
        sent: {},
        skipped: {},
        sourcePath: input.sourcePath,
      }
    : {
        id: newReplayId(),
        email,
        lang: input.lang,
        status: "pending",
        partnerCode: partner.code,
        partnerFirstTouchAt: partner.firstTouchAt,
        confirmNonce: nonce,
        confirmExpiresAt: new Date(expiresAt).toISOString(),
        requestedAt: now.toISOString(),
        confirmedAt: null,
        unsubscribedAt: null,
        sent: {},
        consentVersion: "watch-replay-2027-01",
        sourcePath: input.sourcePath,
      };
  store.save(subscriber);
  const unsub = unsubscribeUrl(subscriber.id);
  const content = buildWatchReplayConfirmEmail({
    lang: subscriber.lang,
    confirmUrl: confirmUrl(subscriber.id, nonce, expiresAt),
    unsubscribeUrl: unsub,
  });
  try {
    const delivered = await deliverWatchReplayMail(
      buildOutboundMail({ to: email, subject: content.subject, text: content.text, unsubscribeUrl: unsub }),
      { client: deps.mailClient },
    );
    if (!delivered) return { ok: false, reason: "send_failed" };
  } catch (error) {
    console.error("[Watch replay] confirmation email failed", error instanceof Error ? error.message : error);
    return { ok: false, reason: "send_failed" };
  }
  return { ok: true };
}

export type WatchReplayConfirmResult =
  | { status: "confirmed" | "already_confirmed"; lang: WatchReplayLanguage }
  | { status: "expired" | "invalid" | "unsubscribed"; lang: WatchReplayLanguage };

export async function confirmWatchReplay(token: string, deps: WatchReplayDeps = {}): Promise<WatchReplayConfirmResult> {
  const now = deps.now ?? new Date();
  const parsed = readConfirmToken(token, now.getTime());
  const store = deps.store ?? getWatchReplayStore();
  if (!parsed.ok) {
    // Expired tokens still name the subscriber, but only if the signature is valid.
    if (parsed.reason === "expired") {
      const id = token.split(".")[0];
      const sub = store.getById(id);
      return { status: "expired", lang: sub?.lang ?? "en" };
    }
    return { status: "invalid", lang: "en" };
  }
  const sub = store.getById(parsed.id);
  if (!sub) return { status: "invalid", lang: "en" };
  if (sub.status === "unsubscribed") return { status: "unsubscribed", lang: sub.lang };
  if (sub.status === "confirmed") return { status: "already_confirmed", lang: sub.lang };
  if (sub.confirmNonce !== parsed.nonce) return { status: "expired", lang: sub.lang };
  sub.status = "confirmed";
  sub.confirmedAt = now.toISOString();
  sub.confirmExpiresAt = null;
  store.save(sub);

  // Keep the partner credit by email, so a later purchase credits the partner
  // even from another device. Never replace an existing valid referral.
  if (sub.partnerCode) {
    try {
      const affiliate = deps.affiliate ?? getWatchAffiliateLedger();
      const stored = await affiliate.getReferral(sub.email);
      if (!stored || !referralStillValid(stored.firstRefAt, now)) {
        await affiliate.saveReferral({
          email: sub.email,
          partnerCode: sub.partnerCode,
          firstRefAt: sub.partnerFirstTouchAt ?? sub.requestedAt,
          sourceUrl: watchReplayPageUrl(sub.lang),
        });
      }
    } catch (error) {
      console.error("[Watch replay] partner referral save failed", error instanceof Error ? error.message : error);
    }
  }
  await sendDueWatchReplayFollowups(deps, { onlyId: sub.id });
  return { status: "confirmed", lang: sub.lang };
}

export async function unsubscribeWatchReplay(id: string, deps: WatchReplayDeps = {}): Promise<WatchReplayLanguage | null> {
  const store = deps.store ?? getWatchReplayStore();
  const sub = store.getById(id);
  if (!sub) return null;
  if (sub.status !== "unsubscribed") {
    sub.status = "unsubscribed";
    sub.unsubscribedAt = (deps.now ?? new Date()).toISOString();
    sub.confirmNonce = newConfirmNonce();
    store.save(sub);
  }
  return sub.lang;
}

export function dueFollowups(sub: WatchReplaySubscriber, now: Date): WatchReplayFollowup[] {
  if (sub.status !== "confirmed" || !sub.confirmedAt) return [];
  const base = Date.parse(sub.confirmedAt);
  return WATCH_REPLAY_FOLLOWUPS.filter(
    (step) => !sub.sent[step] && !sub.skipped?.[step] && base + WATCH_REPLAY_FOLLOWUP_DELAYS_MS[step] <= now.getTime(),
  );
}

let schedulerRunning = false;

export async function sendDueWatchReplayFollowups(
  deps: WatchReplayDeps = {},
  options: { onlyId?: string } = {},
): Promise<{ sent: number; skipped: number; failed: number }> {
  const result = { sent: 0, skipped: 0, failed: 0 };
  if (!isWatchReplayCaptureEnabled()) return result;
  if (schedulerRunning && !options.onlyId) return result;
  if (!options.onlyId) schedulerRunning = true;
  try {
    const now = deps.now ?? new Date();
    const store = deps.store ?? getWatchReplayStore();
    const due = store
      .list()
      .filter((s) => (!options.onlyId || s.id === options.onlyId) && dueFollowups(s, now).length > 0);
    if (due.length === 0) {
      cleanupWatchReplayStore(store, now);
      return result;
    }
    let excluded: Set<string> | null = null;
    try {
      excluded = await (deps.excludedEmails ?? defaultExcludedEmails)();
    } catch (error) {
      // Can't tell who is excluded: hold follow-ups until the list is readable.
      console.error("[Watch replay] exclusion list unavailable; holding follow-ups", error instanceof Error ? error.message : error);
      return result;
    }
    const members = await (deps.memberEmails ?? defaultMemberEmails)();
    for (const item of due) {
      const step = dueFollowups(item, now)[0];
      if (!step) continue;
      const fresh = store.getById(item.id);
      if (!fresh || fresh.status !== "confirmed") continue;
      const reason = excluded.has(fresh.email)
        ? "excluded"
        : members && members.has(fresh.email)
          ? "already_member"
          : null;
      if (reason) {
        fresh.skipped = { ...(fresh.skipped ?? {}), [step]: reason };
        store.save(fresh);
        result.skipped += 1;
        continue;
      }
      const unsub = unsubscribeUrl(fresh.id);
      const content = buildWatchReplayFollowupEmail({ lang: fresh.lang, step, unsubscribeUrl: unsub });
      try {
        const delivered = await deliverWatchReplayMail(
          buildOutboundMail({ to: fresh.email, subject: content.subject, text: content.text, unsubscribeUrl: unsub }),
          { client: deps.mailClient },
        );
        if (!delivered) {
          result.failed += 1;
          continue;
        }
        const after = store.getById(fresh.id) ?? fresh;
        after.sent = { ...after.sent, [step]: new Date().toISOString() };
        store.save(after);
        result.sent += 1;
      } catch (error) {
        result.failed += 1;
        console.error("[Watch replay] follow-up failed", { step, id: fresh.id, error: error instanceof Error ? error.message : error });
      }
    }
    cleanupWatchReplayStore(store, now);
  } finally {
    if (!options.onlyId) schedulerRunning = false;
  }
  if (result.sent || result.skipped || result.failed) console.log("[Watch replay] follow-ups", result);
  return result;
}

/** Drop old unconfirmed requests, and old unsubscribes, so addresses aren't kept without a reason. */
export function cleanupWatchReplayStore(store: WatchReplayStore, now: Date): number {
  let removed = 0;
  for (const s of store.list()) {
    const age = (iso: string | null) => (iso ? now.getTime() - Date.parse(iso) : 0);
    if (s.status === "pending" && age(s.requestedAt) > WATCH_REPLAY_PENDING_KEEP_MS) {
      store.remove(s.id);
      removed += 1;
    } else if (s.status === "unsubscribed" && age(s.unsubscribedAt) > WATCH_REPLAY_UNSUBSCRIBED_KEEP_MS) {
      store.remove(s.id);
      removed += 1;
    }
  }
  return removed;
}

export function startWatchReplayScheduler(intervalMs = 60_000): NodeJS.Timeout | null {
  if (!isWatchReplayCaptureEnabled()) return null;
  const tick = () => {
    sendDueWatchReplayFollowups().catch((error) => console.error("[Watch replay] tick failed", error));
  };
  const timer = setInterval(tick, intervalMs);
  timer.unref?.();
  setTimeout(tick, 10_000).unref?.();
  return timer;
}

