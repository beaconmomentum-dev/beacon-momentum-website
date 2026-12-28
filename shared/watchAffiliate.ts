/**
 * Trusted Internet Marketing commissions for the live Watch webinar.
 *
 * Home-Lab pack rates stay in shared/homeLab.ts. This module does not rewrite
 * commissions already earned under those 40/30/20 rates.
 */
import {
  COMMISSION_HOLD_MS,
  MIN_PAYOUT_CENTS,
  REFERRAL_WINDOW_MS,
  isActivePartner,
  normalizeEmail,
  normalizeRefCode,
  referralStillValid,
  type CommissionStatus,
  type PartnerRecord,
} from "./homeLab";
import {
  WATCH_WEBINAR_STANDARD_AMOUNT_CENTS,
  WATCH_WEBINAR_TIERS,
  isWatchWebinarTier,
  type WatchWebinarTier,
} from "./watchWebinarOffer";

export const WATCH_AFFILIATE_REF_COOKIE = "bm_watch_ref";
export const WATCH_AFFILIATE_TOUCH_COOKIE = "bm_watch_ref_at";
export const WATCH_AFFILIATE_SESSION_COOKIE = "bm_watch_affiliate";
export const WATCH_AFFILIATE_HOLD_MS = COMMISSION_HOLD_MS;
export const WATCH_AFFILIATE_WINDOW_MS = REFERRAL_WINDOW_MS;
export const WATCH_AFFILIATE_MIN_PAYOUT_CENTS = MIN_PAYOUT_CENTS;
export const WATCH_AFFILIATE_DFY_MIN_CENTS = 249_700;
export const WATCH_AFFILIATE_DFY_RATE_BPS = 1_500;
export const WATCH_AFFILIATE_LOGIN_TTL_MS = 20 * 60 * 1000;
export const WATCH_AFFILIATE_SESSION_TTL_MS = 12 * 60 * 60 * 1000;
export const WATCH_WEBINAR_PARTNER_LINK_BASE = "https://beaconmomentum.com/the-watch/webinar?ref=";

export const WATCH_AFFILIATE_FIXED_COMMISSION_CENTS: Record<WatchWebinarTier, number> = {
  watch_only: 15_000,
  watch_diy_lab: 22_500,
  watch_diy_lab_agents: 30_000,
};

export type WatchAffiliateOffer = WatchWebinarTier | "done_for_you";
export type WatchAffiliatePurchaseStatus = "active" | "failed" | "revoked";
export type WatchAffiliateRole = "partner" | "admin";

export interface WatchAffiliateReferral {
  email: string;
  partnerCode: string;
  firstRefAt: string;
  sourceUrl: string | null;
}

export interface WatchAffiliatePurchase {
  id: string;
  stripePaymentIntent: string | null;
  stripeInvoiceId: string | null;
  stripeSubscriptionId: string | null;
  email: string;
  offer: WatchAffiliateOffer;
  amountCents: number;
  status: WatchAffiliatePurchaseStatus;
  partnerCode: string | null;
  billingMode: "live" | "test";
  createdAt: string;
}

export interface WatchAffiliateCommission {
  id: string;
  purchaseId: string;
  stripePaymentIntent: string | null;
  stripeEventId: string;
  buyerEmail: string;
  partnerCode: string;
  offer: WatchAffiliateOffer;
  saleAmountCents: number;
  rateBps: number | null;
  commissionCents: number;
  status: CommissionStatus;
  statusBeforeHold: CommissionStatus | null;
  holdUntil: string;
  paidAt: string | null;
  payoutRef: string | null;
  billingMode: "live" | "test";
  createdAt: string;
}

export interface WatchAffiliateProcessedEvent {
  stripeEventId: string;
  type: string;
  receivedAt: string;
}

export interface WatchAffiliateLoginToken {
  tokenHash: string;
  email: string;
  role: WatchAffiliateRole;
  partnerCode: string | null;
  expiresAt: string;
  usedAt: string | null;
  createdAt: string;
}

export interface WatchAffiliateSession {
  tokenHash: string;
  email: string;
  role: WatchAffiliateRole;
  partnerCode: string | null;
  expiresAt: string;
  createdAt: string;
}

export function watchWebinarPartnerLink(code: string): string {
  return WATCH_WEBINAR_PARTNER_LINK_BASE + code;
}

export function watchAffiliateCommissionForAmount(amountCents: number): {
  offer: WatchWebinarTier;
  commissionCents: number;
} | null {
  if (amountCents === WATCH_WEBINAR_TIERS.watch_only.totalCents) {
    return { offer: "watch_only", commissionCents: WATCH_AFFILIATE_FIXED_COMMISSION_CENTS.watch_only };
  }
  if (amountCents === WATCH_WEBINAR_TIERS.watch_diy_lab.totalCents) {
    return { offer: "watch_diy_lab", commissionCents: WATCH_AFFILIATE_FIXED_COMMISSION_CENTS.watch_diy_lab };
  }
  if (amountCents === WATCH_WEBINAR_TIERS.watch_diy_lab_agents.totalCents) {
    return { offer: "watch_diy_lab_agents", commissionCents: WATCH_AFFILIATE_FIXED_COMMISSION_CENTS.watch_diy_lab_agents };
  }
  return null;
}

export function watchAffiliateCommissionForTier(tier: string | null | undefined, amountCents: number): {
  offer: WatchWebinarTier;
  commissionCents: number;
} | null {
  const byAmount = watchAffiliateCommissionForAmount(amountCents);
  if (byAmount) return byAmount;
  if (!isWatchWebinarTier(tier ?? "")) return null;
  if (amountCents !== WATCH_WEBINAR_TIERS[tier as WatchWebinarTier].totalCents) return null;
  return {
    offer: tier as WatchWebinarTier,
    commissionCents: WATCH_AFFILIATE_FIXED_COMMISSION_CENTS[tier as WatchWebinarTier],
  };
}

export function doneForYouCommissionCents(amountCents: number): number | null {
  if (!Number.isInteger(amountCents) || amountCents < WATCH_AFFILIATE_DFY_MIN_CENTS) return null;
  return Math.round((amountCents * WATCH_AFFILIATE_DFY_RATE_BPS) / 10_000);
}

export function watchAffiliateHoldUntil(paidAt: Date): string {
  return new Date(paidAt.getTime() + WATCH_AFFILIATE_HOLD_MS).toISOString();
}

export function publicCommissionStatus(
  row: Pick<WatchAffiliateCommission, "status" | "holdUntil">,
  now: Date,
): "pending_hold" | "payable" | "paid" | "voided" | "on_hold" {
  if (row.status === "void" || row.status === "reversed") return "voided";
  if (row.status === "paid") return "paid";
  if (row.status === "on_hold") return "on_hold";
  if (row.status === "approved" || (row.status === "pending" && Date.parse(row.holdUntil) <= now.getTime())) {
    return "payable";
  }
  return "pending_hold";
}

export function shouldAccrueWatchAffiliateCommission(input: {
  partner: PartnerRecord | null;
  buyerEmail: string;
  priorFirstPurchases: number;
}): boolean {
  if (!isActivePartner(input.partner)) return false;
  if (normalizeEmail(input.buyerEmail) === normalizeEmail(input.partner.email)) return false;
  if (input.priorFirstPurchases > 0) return false;
  return true;
}

export function chooseWatchAffiliatePartner(input: {
  now: Date;
  stored: WatchAffiliateReferral | null;
  cookieCode: string | null;
  cookieFirstTouchTs: string | null;
  requestedCode: string | null;
  lookup: (code: string) => PartnerRecord | null;
}): { partner: PartnerRecord | null; firstTouchTs: string | null; source: "stored" | "cookie" | "request" | null } {
  const storedCode = normalizeRefCode(input.stored?.partnerCode);
  if (storedCode && referralStillValid(input.stored?.firstRefAt, input.now)) {
    const partner = input.lookup(storedCode);
    return {
      partner: isActivePartner(partner) ? partner : null,
      firstTouchTs: input.stored?.firstRefAt ?? null,
      source: "stored",
    };
  }

  const cookieCode = normalizeRefCode(input.cookieCode);
  if (cookieCode && referralStillValid(input.cookieFirstTouchTs, input.now)) {
    const partner = input.lookup(cookieCode);
    if (isActivePartner(partner)) {
      return { partner, firstTouchTs: input.cookieFirstTouchTs, source: "cookie" };
    }
  }

  const requested = normalizeRefCode(input.requestedCode);
  if (requested) {
    const partner = input.lookup(requested);
    if (isActivePartner(partner)) {
      return { partner, firstTouchTs: input.now.toISOString(), source: "request" };
    }
  }

  return { partner: null, firstTouchTs: null, source: null };
}

export function decideWatchAffiliateCookie(input: {
  now: Date;
  requestedCode: string | null;
  existingCode: string | null;
  existingFirstTouchTs: string | null;
  lookup: (code: string) => PartnerRecord | null;
}): { code: string | null; partnerName: string | null; firstTouchTs: string | null; setCookie: boolean } {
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

export function watchAffiliateAdminEmails(raw = process.env.TIM_AFFILIATE_ADMIN_EMAILS): string[] {
  const source = (raw ?? "support@beaconmomentum.com,admin@beaconmomentum.com").trim();
  return source
    .split(",")
    .map((value) => normalizeEmail(value))
    .filter(Boolean);
}

export function isWatchAffiliateAdminEmail(email: string, raw?: string): boolean {
  return watchAffiliateAdminEmails(raw).includes(normalizeEmail(email));
}

export { WATCH_WEBINAR_STANDARD_AMOUNT_CENTS, isActivePartner, normalizeEmail, normalizeRefCode };
