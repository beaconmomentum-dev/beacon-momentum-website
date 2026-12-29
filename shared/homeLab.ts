/**
 * Home-Lab webinar schedule, pack prices, and TIM referral rules.
 *
 * Dates are America/New_York wall times. GraceHouse is one word whenever it
 * appears; this module does not invent a GraceHouse claim.
 */

export const HOME_LAB_TIME_ZONE = "America/New_York";
export const REF_COOKIE_NAME = "bm_ref";
export const REF_TOUCH_COOKIE_NAME = "bm_ref_at";
export const REFERRAL_WINDOW_MS = 90 * 24 * 60 * 60 * 1000;
export const COMMISSION_HOLD_MS = 30 * 24 * 60 * 60 * 1000;
export const MIN_PAYOUT_CENTS = 5_000;
export const HOME_LAB_OFFERING = "home_lab_pack";
export const HOME_LAB_SOURCE = "home-lab-webinar";
export const HOME_LAB_WEBHOOK_PATH = "/api/home-lab/stripe-webhook";

/** Tier 3 is specified and not offered. Checkout rejects anything but starter and plan. */
export const HELD_TIER_RATE_BPS = 2_000;

export type PackageTier = "starter" | "plan";
export type PartnerStatus = "pending" | "active" | "removed";
export type CommissionStatus = "pending" | "approved" | "paid" | "void" | "reversed" | "on_hold";
export type PurchaseStatus = "active" | "failed" | "revoked";

export interface HomeLabPackage {
  tier: PackageTier;
  name: string;
  amountCents: number;
  rateBps: number;
}

export const HOME_LAB_PACKAGES: Record<PackageTier, HomeLabPackage> = {
  starter: { tier: "starter", name: "Lab Starter", amountCents: 119_700, rateBps: 4_000 },
  plan: { tier: "plan", name: "Lab and Plan", amountCents: 159_700, rateBps: 3_000 },
};

export interface PartnerRecord {
  code: string;
  name: string;
  email: string;
  payoutMethod: string | null;
  taxFormOnFile: boolean;
  status: PartnerStatus;
  approvedBy: string | null;
  approvedAt: string | null;
  agreementVersion: string | null;
  /**
   * Optional Watch webinar bonus commission, added on top of the fixed Watch
   * commission. Set only by Bob's written approval through
   * `watch-affiliate-admin partner:rate`. Absent or null means fixed rate only.
   */
  watchCommission?: WatchPartnerBonus | null;
}

export interface WatchPartnerBonus {
  /** Bonus in basis points of the Watch checkout total actually paid. 1-2000 (max 20%). */
  bps: number;
  /** Reference to Bob's written approval of the partner's video and bonus. */
  approvalRef: string;
  /** Sales paid before this instant never earn the bonus. */
  effectiveAt: string;
  approvedBy?: string | null;
  approvedAt?: string | null;
}

export interface ContactRecord {
  id: string;
  email: string;
  firstName: string | null;
  question: string | null;
  fieldNotesConsent: boolean;
  tags: string[];
  partnerCode: string | null;
  firstRefAt: string | null;
  sourceUrl: string | null;
  createdAt: string;
  updatedAt: string;
  /** ISO times the webinar reminders went out. Absent means not sent. */
  reminders?: { dayBefore?: string | null; hourBefore?: string | null };
}

export interface ReferralRecord {
  contactId: string;
  partnerCode: string;
  firstRefAt: string;
  sourceUrl: string | null;
}

export interface PurchaseRecord {
  stripePaymentIntent: string;
  contactId: string | null;
  email: string;
  packageTier: PackageTier;
  amountCents: number;
  status: PurchaseStatus;
  partnerCode: string | null;
  createdAt: string;
}

export interface CommissionRecord {
  id: string;
  stripePaymentIntent: string;
  stripeEventId: string;
  contactId: string;
  partnerCode: string;
  packageTier: PackageTier;
  saleAmountCents: number;
  rateBps: number;
  commissionCents: number;
  status: CommissionStatus;
  /** Status to restore if a dispute is won. Paid commissions must not be paid twice. */
  statusBeforeHold: CommissionStatus | null;
  holdUntil: string;
  paidAt: string | null;
  payoutRef: string | null;
  createdAt: string;
}

export interface ProcessedEventRecord {
  stripeEventId: string;
  type: string;
  receivedAt: string;
}

export interface HomeLabGateEnv {
  nodeEnv?: string;
  /** HOME_LAB_REGISTRATION_OPEN. "1" forces open. "0" forces the date gate. */
  registrationOpen?: string;
  /** HOME_LAB_PACK_ORDERS_OPEN. "1" forces open for staging. "0" forces the date gate. */
  ordersOpen?: string;
  /** HOME_LAB_REPLAY_OPEN. "1" forces the replay window. "0" forces the date gate. */
  replayOpen?: string;
}

function flagOn(value: string | undefined): boolean {
  return value === "1" || value === "true";
}

function flagOff(value: string | undefined): boolean {
  return value === "0" || value === "false";
}

function previewOpen(env: { nodeEnv?: string }, force: string | undefined): boolean {
  if (flagOff(force)) return false;
  if (flagOn(force)) return true;
  return (env.nodeEnv ?? "development") !== "production";
}

function timeZoneOffsetMs(utcMs: number, timeZone: string): number {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = Object.fromEntries(
    formatter
      .formatToParts(new Date(utcMs))
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );
  let hour = Number(parts.hour);
  if (hour === 24) hour = 0;
  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    hour,
    Number(parts.minute),
    Number(parts.second),
  );
  return asUtc - utcMs;
}

/** Converts a civil time in America/New_York to a UTC Date. */
export function zonedWallTimeToUtc(
  parts: { year: number; month: number; day: number; hour: number; minute: number; second?: number },
  timeZone = HOME_LAB_TIME_ZONE,
): Date {
  const utcGuess = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second ?? 0);
  const corrected = utcGuess - timeZoneOffsetMs(utcGuess - timeZoneOffsetMs(utcGuess, timeZone), timeZone);
  return new Date(corrected);
}

/** Dec 17, 2026: Bob Burr opened registration immediately (it had defaulted to Dec 30). */
export const HOME_LAB_REGISTRATION_OPENS_AT = zonedWallTimeToUtc({ year: 2026, month: 12, day: 17, hour: 0, minute: 0 });
export const HOME_LAB_ORDERS_OPEN_AT = zonedWallTimeToUtc({ year: 2027, month: 1, day: 14, hour: 19, minute: 0 });
export const HOME_LAB_SESSION_ENDS_AT = zonedWallTimeToUtc({ year: 2027, month: 1, day: 14, hour: 20, minute: 0 });
/** Day-before reminder: sent from 7:00 PM ET on Jan 13 until midnight, so "tomorrow" stays true. */
export const HOME_LAB_REMINDER_DAY_BEFORE_AT = zonedWallTimeToUtc({ year: 2027, month: 1, day: 13, hour: 19, minute: 0 });
export const HOME_LAB_REMINDER_DAY_BEFORE_UNTIL = zonedWallTimeToUtc({ year: 2027, month: 1, day: 14, hour: 0, minute: 0 });
/** Hour-before reminder: sent from 6:00 PM ET on Jan 14 until the session starts at 7:00 PM ET. */
export const HOME_LAB_REMINDER_HOUR_BEFORE_AT = zonedWallTimeToUtc({ year: 2027, month: 1, day: 14, hour: 18, minute: 0 });
export const HOME_LAB_REMINDER_HOUR_BEFORE_UNTIL = HOME_LAB_ORDERS_OPEN_AT;
export const HOME_LAB_DEFAULT_JOIN_URL = "https://beaconmomentum.com/home-lab-webinar";
export type HomeLabReminderKind = "dayBefore" | "hourBefore";
export const HOME_LAB_UNSUBSCRIBED_TAG = "webinar-emails-unsubscribed";

/** Which reminder, if any, is due right now. Outside both windows nothing is sent. */
export function dueHomeLabReminder(now: Date): HomeLabReminderKind | null {
  const t = now.getTime();
  if (t >= HOME_LAB_REMINDER_DAY_BEFORE_AT.getTime() && t < HOME_LAB_REMINDER_DAY_BEFORE_UNTIL.getTime()) return "dayBefore";
  if (t >= HOME_LAB_REMINDER_HOUR_BEFORE_AT.getTime() && t < HOME_LAB_REMINDER_HOUR_BEFORE_UNTIL.getTime()) return "hourBefore";
  return null;
}

export const HOME_LAB_OFFER_CLOSES_AT = zonedWallTimeToUtc({
  year: 2027,
  month: 1,
  day: 28,
  hour: 23,
  minute: 59,
  second: 59,
});

export function isHomeLabRegistrationOpen(now: Date, env: HomeLabGateEnv = {}): boolean {
  if (previewOpen(env, env.registrationOpen)) return true;
  return now.getTime() >= HOME_LAB_REGISTRATION_OPENS_AT.getTime();
}

export function isWithinHomeLabOrderWindow(now: Date): boolean {
  return now.getTime() >= HOME_LAB_ORDERS_OPEN_AT.getTime() && now.getTime() <= HOME_LAB_OFFER_CLOSES_AT.getTime();
}

/**
 * Real orders open at the first session and close with the offer window.
 * Staging and local development can open early with HOME_LAB_PACK_ORDERS_OPEN=1,
 * or by running outside production. "0" forces the date gate in every environment.
 */
export function isHomeLabPackOrdersOpen(now: Date, env: HomeLabGateEnv = {}): boolean {
  // In production "1" opens orders early, but never past the published offer close.
  if (flagOn(env.ordersOpen) && (env.nodeEnv ?? "development") === "production") {
    return now.getTime() <= HOME_LAB_OFFER_CLOSES_AT.getTime();
  }
  if (previewOpen(env, env.ordersOpen)) return true;
  return isWithinHomeLabOrderWindow(now);
}

export type ReplayPhase = "before" | "during" | "after";

export function homeLabReplayPhase(now: Date, env: HomeLabGateEnv = {}): ReplayPhase {
  if (previewOpen(env, env.replayOpen)) return "during";
  if (now.getTime() < HOME_LAB_SESSION_ENDS_AT.getTime()) return "before";
  if (now.getTime() > HOME_LAB_OFFER_CLOSES_AT.getTime()) return "after";
  return "during";
}

export function commissionCents(amountCents: number, rateBps: number): number {
  return Math.round((amountCents * rateBps) / 10_000);
}

export function formatUsd(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Partner codes are short public tokens. The stored form is lowercase. */
export function normalizeRefCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const code = raw.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9_-]{1,31}$/.test(code)) return null;
  return code;
}

export function isActivePartner(partner: PartnerRecord | null | undefined): partner is PartnerRecord {
  return Boolean(partner && partner.status === "active");
}

export function referralStillValid(firstRefAtIso: string | null | undefined, now: Date): boolean {
  if (!firstRefAtIso) return false;
  const start = Date.parse(firstRefAtIso);
  if (Number.isNaN(start)) return false;
  const age = now.getTime() - start;
  return age >= 0 && age <= REFERRAL_WINDOW_MS;
}

export function registrationTags(fieldNotesConsent: boolean, partnerCode: string | null): string[] {
  const tags = ["webinar-home-lab-registered"];
  if (fieldNotesConsent) tags.push("field-notes-consent");
  if (partnerCode) tags.push(`partner:${partnerCode}`);
  return tags;
}

export function purchaseTag(tier: PackageTier): string {
  return `purchased-home-lab-pack-${tier}`;
}

export const FAILED_AUTHORIZATION_TAG = "failed-authorization";
export const ACCESS_REVOKED_TAG = "access-revoked-home-lab-pack";

export function containsSplitGraceHouse(text: string): boolean {
  return /grace\s+house/i.test(text);
}

export function initialHomeLabPackage(search: string): PackageTier | null {
  const query = search.startsWith("?") ? search.slice(1) : search;
  const value = new URLSearchParams(query).get("package");
  if (value === "starter" || value === "plan") return value;
  return null;
}

export interface ReferralCookieDecision {
  code: string | null;
  partnerName: string | null;
  firstTouchTs: string | null;
  setCookie: boolean;
}

/**
 * First partner wins while their click is inside 90 days.
 * An unknown or malformed cookie does not block a real partner.
 */
export function decideReferralCookie(input: {
  now: Date;
  requestedCode: string | null;
  existingCode: string | null;
  existingFirstTouchTs: string | null;
  lookup: (code: string) => PartnerRecord | null;
}): ReferralCookieDecision {
  const existing = normalizeRefCode(input.existingCode);
  if (existing) {
    const partner = input.lookup(existing);
    const fresh = !input.existingFirstTouchTs || referralStillValid(input.existingFirstTouchTs, input.now);
    if (partner && fresh) {
      return {
        code: existing,
        partnerName: isActivePartner(partner) ? partner.name : null,
        firstTouchTs: input.existingFirstTouchTs,
        setCookie: false,
      };
    }
  }

  const requested = normalizeRefCode(input.requestedCode);
  if (requested) {
    const partner = input.lookup(requested);
    if (isActivePartner(partner)) {
      return {
        code: requested,
        partnerName: partner.name,
        firstTouchTs: input.now.toISOString(),
        setCookie: true,
      };
    }
  }

  return { code: null, partnerName: null, firstTouchTs: null, setCookie: false };
}

export interface CheckoutAttribution {
  partner: PartnerRecord | null;
  firstTouchTs: string | null;
  source: "contact" | "cookie" | null;
  /** A known in-window contact referral blocks a later cookie, even if that partner is inactive. */
  lockedToContact: boolean;
}

export function chooseReferral(input: {
  now: Date;
  contact: { partnerCode: string | null; firstRefAt: string | null } | null;
  cookieCode: string | null;
  cookieFirstTouchTs: string | null;
  lookup: (code: string) => PartnerRecord | null;
}): CheckoutAttribution {
  const contactCode = normalizeRefCode(input.contact?.partnerCode);
  if (contactCode && referralStillValid(input.contact?.firstRefAt, input.now)) {
    const partner = input.lookup(contactCode);
    if (partner) {
      return {
        partner: isActivePartner(partner) ? partner : null,
        firstTouchTs: input.contact?.firstRefAt ?? null,
        source: "contact",
        lockedToContact: true,
      };
    }
  }

  const cookieCode = normalizeRefCode(input.cookieCode);
  const cookieTouch = input.cookieFirstTouchTs && referralStillValid(input.cookieFirstTouchTs, input.now)
    ? input.cookieFirstTouchTs
    : null;
  if (cookieCode && (cookieTouch || !input.cookieFirstTouchTs)) {
    const partner = input.lookup(cookieCode);
    if (isActivePartner(partner)) {
      return {
        partner,
        firstTouchTs: cookieTouch ?? input.now.toISOString(),
        source: "cookie",
        lockedToContact: false,
      };
    }
  }

  return { partner: null, firstTouchTs: null, source: null, lockedToContact: false };
}

export function shouldAccrueCommission(input: {
  partner: PartnerRecord | null;
  buyerEmail: string;
  priorKeptOrRefundedPurchases: number;
}): boolean {
  if (!isActivePartner(input.partner)) return false;
  if (normalizeEmail(input.buyerEmail) === normalizeEmail(input.partner.email)) return false;
  if (input.priorKeptOrRefundedPurchases > 0) return false;
  return true;
}

export function commissionStatusAfterRefund(row: Pick<CommissionRecord, "status" | "statusBeforeHold">): CommissionStatus {
  const basis = row.status === "on_hold" ? row.statusBeforeHold ?? "pending" : row.status;
  if (basis === "paid" || basis === "reversed") return "reversed";
  return "void";
}

export function commissionStatusAfterDispute(row: CommissionRecord): CommissionRecord {
  if (row.status === "void" || row.status === "reversed" || row.status === "on_hold") return row;
  return { ...row, status: "on_hold", statusBeforeHold: row.status };
}

export function commissionStatusAfterDisputeClosed(
  row: CommissionRecord,
  outcome: "won" | "lost",
): CommissionRecord {
  if (row.status !== "on_hold") return row;
  if (outcome === "lost") {
    const basis = row.statusBeforeHold ?? "pending";
    return {
      ...row,
      status: basis === "paid" || basis === "reversed" ? "reversed" : "void",
      statusBeforeHold: null,
    };
  }
  return { ...row, status: row.statusBeforeHold ?? "pending", statusBeforeHold: null };
}

export function approveHeldCommissions(rows: CommissionRecord[], now: Date): CommissionRecord[] {
  return rows.map((row) => {
    if (row.status === "pending" && Date.parse(row.holdUntil) <= now.getTime()) {
      return { ...row, status: "approved" };
    }
    return row;
  });
}

export interface PayoutListRow {
  partnerCode: string;
  commissionCents: number;
  commissionIds: string[];
  payable: boolean;
}

export function buildPayoutList(rows: CommissionRecord[]): PayoutListRow[] {
  const grouped = new Map<string, PayoutListRow>();
  for (const row of rows) {
    if (row.status !== "approved") continue;
    const current = grouped.get(row.partnerCode) ?? {
      partnerCode: row.partnerCode,
      commissionCents: 0,
      commissionIds: [],
      payable: false,
    };
    current.commissionCents += row.commissionCents;
    current.commissionIds.push(row.id);
    current.payable = current.commissionCents >= MIN_PAYOUT_CENTS;
    grouped.set(row.partnerCode, current);
  }
  return Array.from(grouped.values());
}

export function paymentMetadata(input: {
  packageTier: PackageTier;
  contactId: string;
  buyerEmail: string;
  partnerCode: string | null;
  firstTouchTs: string | null;
}): Record<string, string> {
  const metadata: Record<string, string> = {
    beacon_offering: HOME_LAB_OFFERING,
    source: HOME_LAB_SOURCE,
    package: input.packageTier,
    package_tier: input.packageTier,
    contact_id: input.contactId,
    buyer_email: input.buyerEmail,
  };
  if (input.partnerCode) {
    metadata.partner_code = input.partnerCode;
    metadata.ref_code = input.partnerCode;
  }
  if (input.firstTouchTs) metadata.first_touch_ts = input.firstTouchTs;
  return metadata;
}

export function homeLabGoogleCalendarUrl(): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: "Build a one-person business from a home lab",
    dates: "20270115T000000Z/20270115T010000Z",
    details:
      "Free Beacon Momentum webinar. The teaching is recorded with Bob's digital avatar and cloned voice. The questions at the end are live. https://beaconmomentum.com/home-lab-webinar",
    location: "Online",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function partnerIntroductionLine(partnerName: string): string {
  return `You were introduced by ${partnerName}. Our partner program runs through Trusted Internet Marketing, a Beacon brand. ${partnerName} may earn a commission if you buy.`;
}

export function isPackageTier(value: string | null | undefined): value is PackageTier {
  return value === "starter" || value === "plan";
}
