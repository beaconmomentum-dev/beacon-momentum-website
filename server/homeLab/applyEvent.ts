import { randomUUID } from "node:crypto";
import type Stripe from "stripe";
import type { ReferralLedger } from "./ledger";
import {
  ACCESS_REVOKED_TAG,
  FAILED_AUTHORIZATION_TAG,
  HOME_LAB_OFFERING,
  HOME_LAB_PACKAGES,
  commissionCents,
  commissionStatusAfterDispute,
  commissionStatusAfterDisputeClosed,
  COMMISSION_HOLD_MS,
  commissionStatusAfterRefund,
  isPackageTier,
  normalizeEmail,
  normalizeRefCode,
  purchaseTag,
  shouldAccrueCommission,
  type CommissionRecord,
  type PackageTier,
} from "../../shared/homeLab";

export interface HomeLabEventResult {
  action: string;
  email: string | null;
  packageTier: PackageTier | null;
  paymentIntentId: string | null;
}

function metadataOf(metadata: Stripe.Metadata | null | undefined): Record<string, string> {
  return metadata ?? {};
}

function stripeId(value: string | { id: string } | null | undefined): string | null {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

async function markProcessed(ledger: ReferralLedger, event: Stripe.Event, now: Date): Promise<void> {
  await ledger.recordProcessedEvent({
    stripeEventId: event.id,
    type: event.type,
    receivedAt: now.toISOString(),
  });
}

async function addTag(ledger: ReferralLedger, email: string, tag: string, remove: string[] = []): Promise<void> {
  const contact = await ledger.getContactByEmail(normalizeEmail(email));
  if (!contact) return;
  contact.tags = Array.from(new Set(contact.tags.filter((item) => !remove.includes(item)).concat(tag)));
  contact.updatedAt = new Date().toISOString();
  await ledger.saveContact(contact);
}

export async function applyHomeLabStripeEvent(
  event: Stripe.Event,
  ledger: ReferralLedger,
  now = new Date(),
): Promise<HomeLabEventResult> {
  if (await ledger.hasProcessedEvent(event.id)) {
    return { action: "duplicate", email: null, packageTier: null, paymentIntentId: null };
  }

  switch (event.type) {
    case "payment_intent.succeeded":
    case "checkout.session.completed":
      return recordSuccessfulPayment(event, ledger, now);
    case "payment_intent.payment_failed":
      return recordFailedPayment(event, ledger, now);
    case "charge.refunded":
      return recordRefund(event, ledger, now);
    case "charge.dispute.created":
      return recordDispute(event, ledger, now, "created");
    case "charge.dispute.closed":
      return recordDispute(event, ledger, now, "closed");
    default:
      await markProcessed(ledger, event, now);
      return { action: "ignored", email: null, packageTier: null, paymentIntentId: null };
  }
}

async function recordSuccessfulPayment(event: Stripe.Event, ledger: ReferralLedger, now: Date): Promise<HomeLabEventResult> {
  const payment = readSuccessfulPayment(event);
  if (!payment) {
    await markProcessed(ledger, event, now);
    return { action: "ignored", email: null, packageTier: null, paymentIntentId: null };
  }

  const existing = await ledger.getPurchase(payment.paymentIntentId);
  if (existing?.status === "active") {
    await markProcessed(ledger, event, now);
    return { action: "already_recorded", email: payment.email, packageTier: payment.packageTier, paymentIntentId: payment.paymentIntentId };
  }

  if (!payment.packageTier) {
    await markProcessed(ledger, event, now);
    return { action: "ignored_package", email: payment.email, packageTier: null, paymentIntentId: payment.paymentIntentId };
  }

  if (payment.amountCents !== HOME_LAB_PACKAGES[payment.packageTier].amountCents || payment.currency !== "usd") {
    await markProcessed(ledger, event, now);
    return { action: "ignored_amount", email: payment.email, packageTier: payment.packageTier, paymentIntentId: payment.paymentIntentId };
  }

  if (!payment.email) throw new Error(`Home-Lab payment ${payment.paymentIntentId} is missing a buyer email.`);

  const email = normalizeEmail(payment.email);
  let contact = payment.contactId ? await ledger.getContactById(payment.contactId) : null;
  if (!contact) contact = await ledger.getContactByEmail(email);
  if (!contact) {
    contact = {
      id: payment.contactId || randomUUID(),
      email,
      firstName: null,
      question: null,
      fieldNotesConsent: false,
      tags: [],
      partnerCode: payment.partnerCode,
      firstRefAt: payment.firstTouchTs,
      sourceUrl: "https://beaconmomentum.com/home-lab-pack",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };
  }

  const prior = (await ledger.listPurchasesByEmail(email)).filter((row) => row.status === "active" || row.status === "revoked");
  const partner = payment.partnerCode ? await ledger.getPartner(payment.partnerCode) : null;
  const accrue = shouldAccrueCommission({
    partner,
    buyerEmail: email,
    priorKeptOrRefundedPurchases: prior.length,
  });

  contact.tags = Array.from(new Set(contact.tags.filter((tag) => tag !== FAILED_AUTHORIZATION_TAG).concat(purchaseTag(payment.packageTier))));
  contact.updatedAt = now.toISOString();
  await ledger.saveContact(contact);
  await ledger.savePurchase({
    stripePaymentIntent: payment.paymentIntentId,
    contactId: contact.id,
    email,
    packageTier: payment.packageTier,
    amountCents: payment.amountCents,
    status: "active",
    partnerCode: accrue && partner ? partner.code : payment.partnerCode,
    createdAt: new Date(event.created * 1000).toISOString(),
  });

  if (accrue && partner) {
    const paidAt = new Date(event.created * 1000);
    const row: CommissionRecord = {
      id: randomUUID(),
      stripePaymentIntent: payment.paymentIntentId,
      stripeEventId: event.id,
      contactId: contact.id,
      partnerCode: partner.code,
      packageTier: payment.packageTier,
      saleAmountCents: payment.amountCents,
      rateBps: HOME_LAB_PACKAGES[payment.packageTier].rateBps,
      commissionCents: commissionCents(payment.amountCents, HOME_LAB_PACKAGES[payment.packageTier].rateBps),
      status: "pending",
      statusBeforeHold: null,
      holdUntil: new Date(paidAt.getTime() + COMMISSION_HOLD_MS).toISOString(),
      paidAt: null,
      payoutRef: null,
      createdAt: paidAt.toISOString(),
    };
    await ledger.saveCommission(row);
    if (contact.partnerCode && contact.firstRefAt) {
      await ledger.saveReferral({
        contactId: contact.id,
        partnerCode: contact.partnerCode,
        firstRefAt: contact.firstRefAt,
        sourceUrl: contact.sourceUrl,
      });
    }
  }

  await markProcessed(ledger, event, now);
  return {
    action: accrue ? "commission_pending" : "purchase_recorded",
    email,
    packageTier: payment.packageTier,
    paymentIntentId: payment.paymentIntentId,
  };
}

function readSuccessfulPayment(event: Stripe.Event): {
  paymentIntentId: string;
  amountCents: number;
  currency: string;
  email: string | null;
  packageTier: PackageTier | null;
  contactId: string | null;
  partnerCode: string | null;
  firstTouchTs: string | null;
} | null {
  if (event.type === "payment_intent.succeeded") {
    const intent = event.data.object as Stripe.PaymentIntent;
    const metadata = metadataOf(intent.metadata);
    if (metadata.beacon_offering !== HOME_LAB_OFFERING) return null;
    const tier = isPackageTier(metadata.package_tier) ? metadata.package_tier : isPackageTier(metadata.package) ? metadata.package : null;
    return {
      paymentIntentId: intent.id,
      amountCents: intent.amount,
      currency: intent.currency.toLowerCase(),
      email: metadata.buyer_email || intent.receipt_email || null,
      packageTier: tier,
      contactId: metadata.contact_id || null,
      partnerCode: normalizeRefCode(metadata.ref_code || metadata.partner_code),
      firstTouchTs: metadata.first_touch_ts || null,
    };
  }

  const session = event.data.object as Stripe.Checkout.Session;
  const metadata = metadataOf(session.metadata);
  if (metadata.beacon_offering !== HOME_LAB_OFFERING) return null;
  const paymentIntentId = stripeId(session.payment_intent);
  if (!paymentIntentId || session.amount_total == null) return null;
  const tier = isPackageTier(metadata.package_tier) ? metadata.package_tier : isPackageTier(metadata.package) ? metadata.package : null;
  return {
    paymentIntentId,
    amountCents: session.amount_total,
    currency: (session.currency ?? "usd").toLowerCase(),
    email: metadata.buyer_email || session.customer_email || session.customer_details?.email || null,
    packageTier: tier,
    contactId: metadata.contact_id || null,
    partnerCode: normalizeRefCode(metadata.ref_code || metadata.partner_code),
    firstTouchTs: metadata.first_touch_ts || null,
  };
}

async function recordFailedPayment(event: Stripe.Event, ledger: ReferralLedger, now: Date): Promise<HomeLabEventResult> {
  const intent = event.data.object as Stripe.PaymentIntent;
  const metadata = metadataOf(intent.metadata);
  if (metadata.beacon_offering !== HOME_LAB_OFFERING) {
    await markProcessed(ledger, event, now);
    return { action: "ignored", email: null, packageTier: null, paymentIntentId: intent.id };
  }
  const email = metadata.buyer_email || intent.receipt_email || null;
  const tier = isPackageTier(metadata.package_tier) ? metadata.package_tier : null;
  if (email && tier) {
    await addTag(ledger, email, FAILED_AUTHORIZATION_TAG);
    await ledger.savePurchase({
      stripePaymentIntent: intent.id,
      contactId: metadata.contact_id || null,
      email: normalizeEmail(email),
      packageTier: tier,
      amountCents: intent.amount,
      status: "failed",
      partnerCode: normalizeRefCode(metadata.ref_code || metadata.partner_code),
      createdAt: now.toISOString(),
    });
  }
  await markProcessed(ledger, event, now);
  return { action: "payment_failed", email, packageTier: tier, paymentIntentId: intent.id };
}

async function recordRefund(event: Stripe.Event, ledger: ReferralLedger, now: Date): Promise<HomeLabEventResult> {
  const charge = event.data.object as Stripe.Charge;
  const paymentIntentId = stripeId(charge.payment_intent);
  if (!paymentIntentId) {
    await markProcessed(ledger, event, now);
    return { action: "ignored", email: null, packageTier: null, paymentIntentId: null };
  }
  const purchase = await ledger.getPurchase(paymentIntentId);
  if (!purchase) {
    await markProcessed(ledger, event, now);
    return { action: "ignored", email: null, packageTier: null, paymentIntentId };
  }
  purchase.status = "revoked";
  await ledger.savePurchase(purchase);
  const commissions = await ledger.listCommissionsByPaymentIntent(paymentIntentId);
  for (const row of commissions) {
    row.status = commissionStatusAfterRefund(row);
    row.statusBeforeHold = null;
    await ledger.saveCommission(row);
  }
  await addTag(ledger, purchase.email, ACCESS_REVOKED_TAG, [purchaseTag(purchase.packageTier)]);
  await markProcessed(ledger, event, now);
  return { action: "refunded", email: purchase.email, packageTier: purchase.packageTier, paymentIntentId };
}

async function recordDispute(
  event: Stripe.Event,
  ledger: ReferralLedger,
  now: Date,
  phase: "created" | "closed",
): Promise<HomeLabEventResult> {
  const dispute = event.data.object as Stripe.Dispute;
  const paymentIntentId = stripeId(dispute.payment_intent);
  if (!paymentIntentId) {
    await markProcessed(ledger, event, now);
    return { action: "ignored", email: null, packageTier: null, paymentIntentId: null };
  }
  const purchase = await ledger.getPurchase(paymentIntentId);
  if (!purchase) {
    await markProcessed(ledger, event, now);
    return { action: "ignored", email: null, packageTier: null, paymentIntentId };
  }
  const commissions = await ledger.listCommissionsByPaymentIntent(paymentIntentId);
  for (const row of commissions) {
    const next =
      phase === "created"
        ? commissionStatusAfterDispute(row)
        : commissionStatusAfterDisputeClosed(row, dispute.status === "lost" ? "lost" : "won");
    await ledger.saveCommission(next);
  }
  await markProcessed(ledger, event, now);
  return {
    action: phase === "created" ? "dispute_hold" : dispute.status === "lost" ? "dispute_lost" : "dispute_won",
    email: purchase.email,
    packageTier: purchase.packageTier,
    paymentIntentId,
  };
}
