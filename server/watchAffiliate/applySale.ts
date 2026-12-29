import { randomUUID } from "node:crypto";
import type Stripe from "stripe";
import {
  commissionStatusAfterDispute,
  commissionStatusAfterDisputeClosed,
  commissionStatusAfterRefund,
} from "../../shared/homeLab";
import {
  chooseWatchAffiliatePartner,
  doneForYouCommissionCents,
  normalizeEmail,
  normalizeRefCode,
  publicCommissionStatus,
  shouldAccrueWatchAffiliateCommission,
  watchAffiliateBonusForSale,
  watchAffiliateCommissionForTier,
  watchAffiliateHoldUntil,
  type WatchAffiliateCommission,
  type WatchAffiliateOffer,
  type WatchAffiliatePurchase,
} from "../../shared/watchAffiliate";
import type { ReferralLedger } from "../homeLab/ledger";
import { watchChargeInvoiceId } from "./invoicePayment";
import type { WatchAffiliateLedger } from "./ledger";

export interface WatchAffiliateSaleResult {
  action: string;
  email: string | null;
  offer: WatchAffiliateOffer | null;
  commissionCents: number | null;
}

function stripeId(value: string | { id: string } | null | undefined): string | null {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

async function partnerLookup(partners: ReferralLedger, codes: Array<string | null | undefined>) {
  const map = new Map<string, NonNullable<Awaited<ReturnType<ReferralLedger["getPartner"]>>>>();
  for (const raw of codes) {
    const code = normalizeRefCode(raw);
    if (!code || map.has(code)) continue;
    const partner = await partners.getPartner(code);
    if (partner) map.set(partner.code, partner);
  }
  return map;
}

async function priorFirstPurchases(
  email: string,
  affiliate: WatchAffiliateLedger,
  homeLab: ReferralLedger,
): Promise<number> {
  const watch = (await affiliate.listPurchasesByEmail(email)).filter(
    (row) => row.status === "active" || row.status === "revoked",
  );
  const packs = (await homeLab.listPurchasesByEmail(email)).filter(
    (row) => row.status === "active" || row.status === "revoked",
  );
  return watch.length + packs.length;
}

async function priorDoneForYouPurchases(email: string, affiliate: WatchAffiliateLedger): Promise<number> {
  return (await affiliate.listPurchasesByEmail(email)).filter(
    (row) => row.offer === "done_for_you" && (row.status === "active" || row.status === "revoked"),
  ).length;
}

export async function recordWatchWebinarPaidSale(input: {
  eventId: string;
  eventType: string;
  paidAt: Date;
  email: string;
  amountCents: number;
  tier: string | null;
  partnerCode: string | null;
  firstTouchTs: string | null;
  paymentIntentId: string | null;
  invoiceId: string | null;
  subscriptionId: string | null;
  billingMode: "live" | "test";
  billingReason?: string | null;
  affiliate: WatchAffiliateLedger;
  partners: ReferralLedger;
}): Promise<WatchAffiliateSaleResult> {
  if (await input.affiliate.hasProcessedEvent(input.eventId)) {
    return { action: "duplicate", email: null, offer: null, commissionCents: null };
  }

  const email = normalizeEmail(input.email);
  if (input.billingReason && input.billingReason !== "subscription_create") {
    await input.affiliate.recordProcessedEvent({
      stripeEventId: input.eventId,
      type: input.eventType,
      receivedAt: input.paidAt.toISOString(),
    });
    return { action: "renewal_ignored", email, offer: null, commissionCents: null };
  }

  if (input.invoiceId) {
    const existing = await input.affiliate.getPurchaseByInvoice(input.invoiceId);
    if (existing) {
      await input.affiliate.recordProcessedEvent({
        stripeEventId: input.eventId,
        type: input.eventType,
        receivedAt: input.paidAt.toISOString(),
      });
      return { action: "already_recorded", email, offer: existing.offer, commissionCents: null };
    }
  }

  const priced = watchAffiliateCommissionForTier(input.tier, input.amountCents);
  if (!priced) {
    await input.affiliate.recordProcessedEvent({
      stripeEventId: input.eventId,
      type: input.eventType,
      receivedAt: input.paidAt.toISOString(),
    });
    return { action: "ignored_amount", email, offer: null, commissionCents: null };
  }

  const stored = await input.affiliate.getReferral(email);
  const codes = await partnerLookup(input.partners, [stored?.partnerCode, input.partnerCode]);
  const attribution = chooseWatchAffiliatePartner({
    now: input.paidAt,
    stored,
    cookieCode: input.partnerCode,
    cookieFirstTouchTs: input.firstTouchTs ?? (input.partnerCode ? input.paidAt.toISOString() : null),
    requestedCode: input.partnerCode,
    lookup: (code) => codes.get(code) ?? null,
  });

  if (attribution.partner && attribution.firstTouchTs) {
    await input.affiliate.saveReferral({
      email,
      partnerCode: attribution.partner.code,
      firstRefAt: stored?.firstRefAt ?? attribution.firstTouchTs,
      sourceUrl: stored?.sourceUrl ?? "https://beaconmomentum.com/the-watch/webinar",
    });
  }

  const prior = await priorFirstPurchases(email, input.affiliate, input.partners);
  const accrue = shouldAccrueWatchAffiliateCommission({
    partner: attribution.partner,
    buyerEmail: email,
    priorFirstPurchases: prior,
  });

  const purchase: WatchAffiliatePurchase = {
    id: input.invoiceId || input.paymentIntentId || randomUUID(),
    stripePaymentIntent: input.paymentIntentId,
    stripeInvoiceId: input.invoiceId,
    stripeSubscriptionId: input.subscriptionId,
    email,
    offer: priced.offer,
    amountCents: input.amountCents,
    status: "active",
    partnerCode: accrue && attribution.partner ? attribution.partner.code : attribution.partner?.code ?? input.partnerCode,
    billingMode: input.billingMode,
    createdAt: input.paidAt.toISOString(),
  };
  await input.affiliate.savePurchase(purchase);

  let commissionCents: number | null = null;
  if (accrue && attribution.partner) {
    // Per-partner bonus, on top of the fixed cents, only for sales on or after its approved start date.
    const bonus = watchAffiliateBonusForSale({
      partner: attribution.partner,
      offer: priced.offer,
      saleAmountCents: input.amountCents,
      paidAt: input.paidAt,
    });
    const row: WatchAffiliateCommission = {
      id: randomUUID(),
      purchaseId: purchase.id,
      stripePaymentIntent: input.paymentIntentId,
      stripeEventId: input.eventId,
      buyerEmail: email,
      partnerCode: attribution.partner.code,
      offer: priced.offer,
      saleAmountCents: input.amountCents,
      rateBps: null,
      commissionCents: priced.commissionCents + bonus.bonusCommissionCents,
      fixedCommissionCents: priced.commissionCents,
      bonusCommissionCents: bonus.bonusCommissionCents,
      bonusBps: bonus.bonusBps,
      bonusApprovalRef: bonus.bonusApprovalRef,
      status: "pending",
      statusBeforeHold: null,
      holdUntil: watchAffiliateHoldUntil(input.paidAt),
      paidAt: null,
      payoutRef: null,
      billingMode: input.billingMode,
      createdAt: input.paidAt.toISOString(),
    };
    await input.affiliate.saveCommission(row);
    commissionCents = row.commissionCents;
  }

  await input.affiliate.recordProcessedEvent({
    stripeEventId: input.eventId,
    type: input.eventType,
    receivedAt: input.paidAt.toISOString(),
  });

  return {
    action: accrue ? "commission_pending" : "purchase_recorded",
    email,
    offer: priced.offer,
    commissionCents,
  };
}

export async function attachDoneForYouSale(input: {
  email: string;
  amountCents: number;
  paymentRef: string;
  partnerCode?: string | null;
  paidAt?: Date;
  billingMode?: "live" | "test";
  affiliate: WatchAffiliateLedger;
  partners: ReferralLedger;
}): Promise<WatchAffiliateSaleResult> {
  const email = normalizeEmail(input.email);
  const paidAt = input.paidAt ?? new Date();
  const commissionCents = doneForYouCommissionCents(input.amountCents);
  if (commissionCents == null) {
    return { action: "ignored_amount", email, offer: "done_for_you", commissionCents: null };
  }

  const existing = await input.affiliate.getPurchase(input.paymentRef);
  if (existing) {
    return { action: "already_recorded", email, offer: existing.offer, commissionCents: null };
  }

  const stored = await input.affiliate.getReferral(email);
  const requested = normalizeRefCode(input.partnerCode) ?? stored?.partnerCode ?? null;
  const codes = await partnerLookup(input.partners, [stored?.partnerCode, requested]);
  const attribution = chooseWatchAffiliatePartner({
    now: paidAt,
    stored,
    cookieCode: requested,
    cookieFirstTouchTs: stored?.firstRefAt ?? paidAt.toISOString(),
    requestedCode: requested,
    lookup: (code) => codes.get(code) ?? null,
  });

  if (!attribution.partner) {
    return { action: "unattributed", email, offer: "done_for_you", commissionCents: null };
  }

  // A prior Watch or Home-Lab purchase does not cancel the first done-for-you commission.
  // Pay 15% only on this buyer's first done-for-you payment.
  const priorDfy = await priorDoneForYouPurchases(email, input.affiliate);
  const accrue = shouldAccrueWatchAffiliateCommission({
    partner: attribution.partner,
    buyerEmail: email,
    priorFirstPurchases: priorDfy,
  });

  const purchase: WatchAffiliatePurchase = {
    id: input.paymentRef,
    stripePaymentIntent: input.paymentRef.startsWith("pi_") ? input.paymentRef : null,
    stripeInvoiceId: null,
    stripeSubscriptionId: null,
    email,
    offer: "done_for_you",
    amountCents: input.amountCents,
    status: "active",
    partnerCode: attribution.partner.code,
    billingMode: input.billingMode ?? "live",
    createdAt: paidAt.toISOString(),
  };
  await input.affiliate.savePurchase(purchase);

  if (accrue) {
    await input.affiliate.saveCommission({
      id: randomUUID(),
      purchaseId: purchase.id,
      stripePaymentIntent: purchase.stripePaymentIntent,
      stripeEventId: "admin-dfy-" + input.paymentRef,
      buyerEmail: email,
      partnerCode: attribution.partner.code,
      offer: "done_for_you",
      saleAmountCents: input.amountCents,
      rateBps: 1_500,
      commissionCents,
      fixedCommissionCents: commissionCents,
      bonusCommissionCents: 0,
      bonusBps: null,
      bonusApprovalRef: null,
      status: "pending",
      statusBeforeHold: null,
      holdUntil: watchAffiliateHoldUntil(paidAt),
      paidAt: null,
      payoutRef: null,
      billingMode: input.billingMode ?? "live",
      createdAt: paidAt.toISOString(),
    });
  }

  return {
    action: accrue ? "commission_pending" : "purchase_recorded",
    email,
    offer: "done_for_you",
    commissionCents: accrue ? commissionCents : null,
  };
}

async function findWatchAffiliatePurchase(
  affiliate: WatchAffiliateLedger,
  input: { paymentIntentId?: string | null; invoiceId?: string | null },
): Promise<WatchAffiliatePurchase | null> {
  if (input.paymentIntentId) {
    const byIntent = await affiliate.getPurchaseByPaymentIntent(input.paymentIntentId);
    if (byIntent) return byIntent;
  }
  if (input.invoiceId) {
    const byInvoice = await affiliate.getPurchaseByInvoice(input.invoiceId);
    if (byInvoice) return byInvoice;
    const byId = await affiliate.getPurchase(input.invoiceId);
    if (byId) return byId;
  }
  return null;
}

async function voidPurchaseCommissions(
  purchase: WatchAffiliatePurchase,
  affiliate: WatchAffiliateLedger,
  kind: "refund" | "failed",
): Promise<void> {
  purchase.status = kind === "refund" ? "revoked" : "failed";
  await affiliate.savePurchase(purchase);
  const commissions = await affiliate.listCommissionsByPurchase(purchase.id);
  for (const row of commissions) {
    row.status = commissionStatusAfterRefund(row);
    row.statusBeforeHold = null;
    await affiliate.saveCommission(row);
  }
}

export async function applyWatchAffiliateStripeEvent(input: {
  event: Stripe.Event;
  affiliate: WatchAffiliateLedger;
  now?: Date;
}): Promise<WatchAffiliateSaleResult> {
  const now = input.now ?? new Date();
  if (await input.affiliate.hasProcessedEvent(input.event.id)) {
    return { action: "duplicate", email: null, offer: null, commissionCents: null };
  }

  if (input.event.type === "charge.refunded") {
    const charge = input.event.data.object as Stripe.Charge;
    const paymentIntentId = stripeId(charge.payment_intent);
    const purchase = await findWatchAffiliatePurchase(input.affiliate, {
      paymentIntentId,
      invoiceId: watchChargeInvoiceId(charge),
    });
    if (!purchase) {
      await input.affiliate.recordProcessedEvent({
        stripeEventId: input.event.id,
        type: input.event.type,
        receivedAt: now.toISOString(),
      });
      return { action: "ignored", email: null, offer: null, commissionCents: null };
    }
    await voidPurchaseCommissions(purchase, input.affiliate, "refund");
    await input.affiliate.recordProcessedEvent({
      stripeEventId: input.event.id,
      type: input.event.type,
      receivedAt: now.toISOString(),
    });
    return { action: "refunded", email: purchase.email, offer: purchase.offer, commissionCents: null };
  }

  if (input.event.type === "invoice.payment_failed") {
    const invoice = input.event.data.object as Stripe.Invoice;
    const purchase = invoice.id ? await input.affiliate.getPurchaseByInvoice(invoice.id) : null;
    if (purchase) await voidPurchaseCommissions(purchase, input.affiliate, "failed");
    await input.affiliate.recordProcessedEvent({
      stripeEventId: input.event.id,
      type: input.event.type,
      receivedAt: now.toISOString(),
    });
    return { action: purchase ? "payment_failed" : "ignored", email: purchase?.email ?? null, offer: purchase?.offer ?? null, commissionCents: null };
  }

  if (input.event.type === "charge.dispute.created" || input.event.type === "charge.dispute.closed") {
    const dispute = input.event.data.object as Stripe.Dispute;
    const paymentIntentId = stripeId(dispute.payment_intent);
    const disputeInvoice =
      typeof (dispute as Stripe.Dispute & { invoice?: string | { id: string } | null }).invoice === "string"
        ? ((dispute as Stripe.Dispute & { invoice?: string | null }).invoice ?? null)
        : stripeId((dispute as Stripe.Dispute & { invoice?: { id: string } | null }).invoice);
    const purchase = await findWatchAffiliatePurchase(input.affiliate, {
      paymentIntentId,
      invoiceId: disputeInvoice,
    });
    if (!purchase) {
      await input.affiliate.recordProcessedEvent({
        stripeEventId: input.event.id,
        type: input.event.type,
        receivedAt: now.toISOString(),
      });
      return { action: "ignored", email: null, offer: null, commissionCents: null };
    }
    const commissions = await input.affiliate.listCommissionsByPurchase(purchase.id);
    for (const row of commissions) {
      const next =
        input.event.type === "charge.dispute.created"
          ? commissionStatusAfterDispute(row as never)
          : commissionStatusAfterDisputeClosed(row as never, dispute.status === "lost" ? "lost" : "won");
      await input.affiliate.saveCommission({ ...row, ...next });
    }
    if (input.event.type === "charge.dispute.closed" && dispute.status === "lost") {
      purchase.status = "revoked";
      await input.affiliate.savePurchase(purchase);
    }
    await input.affiliate.recordProcessedEvent({
      stripeEventId: input.event.id,
      type: input.event.type,
      receivedAt: now.toISOString(),
    });
    return {
      action: input.event.type === "charge.dispute.created" ? "dispute_hold" : dispute.status === "lost" ? "dispute_lost" : "dispute_won",
      email: purchase.email,
      offer: purchase.offer,
      commissionCents: null,
    };
  }

  await input.affiliate.recordProcessedEvent({
    stripeEventId: input.event.id,
    type: input.event.type,
    receivedAt: now.toISOString(),
  });
  return { action: "ignored", email: null, offer: null, commissionCents: null };
}

export function refreshPayableStatus(row: WatchAffiliateCommission, now: Date): WatchAffiliateCommission {
  if (row.status === "pending" && Date.parse(row.holdUntil) <= now.getTime()) {
    return { ...row, status: "approved" };
  }
  return row;
}

export { publicCommissionStatus };
