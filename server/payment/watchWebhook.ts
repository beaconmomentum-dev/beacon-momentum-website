/**
 * Stripe webhook boundary for The Watch.
 *
 * Each endpoint verifies the signed raw body before updating durable enrollment
 * state. The live and test endpoints have independent Stripe credentials and
 * write a billing-mode marker so validation data cannot enter the live cohort.
 */
import type { Express, Request, Response } from "express";
import express from "express";
import Stripe from "stripe";
import { ENV } from "../_core/env";
import { type WatchBillingMode, updateWatchEnrollmentStatus, upsertWatchEnrollment } from "../db";
import { enqueuePaymentNotification } from "./paymentNotificationOutbox";
import { resolveWatchPurchaseTier } from "./watchPurchaseTier";
import { applyWatchAffiliateStripeEvent, recordWatchWebinarPaidSale } from "../watchAffiliate/applySale";
import { watchInvoicePaymentIntentId } from "../watchAffiliate/invoicePayment";
import { getWatchAffiliateLedger } from "../watchAffiliate/ledger";
import { getHomeLabLedger } from "../homeLab/ledger";

const OFFERING_KEY = "the_watch_founding_year_2026";
const FOUNDATION_SUPPORT_OFFERING_KEY = "foundation_year_voluntary_support_2026";

function stripeObjectId(value: string | { id: string } | null | undefined): string | null {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

function invoiceSubscriptionId(invoice: Stripe.Invoice): string | null {
  const legacyInvoice = invoice as Stripe.Invoice & {
    subscription?: string | Stripe.Subscription | null;
    parent?: { subscription_details?: { subscription?: string | Stripe.Subscription | null } | null } | null;
  };
  return (
    stripeObjectId(legacyInvoice.subscription) ??
    stripeObjectId(legacyInvoice.parent?.subscription_details?.subscription) ??
    null
  );
}

function getRenewsAt(subscription: Stripe.Subscription): Date | null {
  const periodEnd = subscription.items.data.reduce(
    (latest, item) => Math.max(latest, item.current_period_end ?? 0),
    0
  );
  return periodEnd > 0 ? new Date(periodEnd * 1000) : null;
}

/** Both Watch prices count: $497 founding (incl. founding renewals) and $997 standard. */
export function isWatchSubscription(subscription: Pick<Stripe.Subscription, "metadata" | "items">, priceIds: string[]): boolean {
  const known = priceIds.filter(Boolean);
  return (
    subscription.metadata.beacon_offering === OFFERING_KEY ||
    subscription.items.data.some((item) => known.includes(item.price.id))
  );
}

function mapSubscriptionStatus(status: Stripe.Subscription.Status): "active" | "past_due" | "cancelled" | "pending" {
  if (status === "active" || status === "trialing") return "active";
  if (status === "past_due" || status === "unpaid") return "past_due";
  if (status === "canceled" || status === "incomplete_expired") return "cancelled";
  return "pending";
}

function logWatchBillingEvent(event: Stripe.Event, billingMode: WatchBillingMode) {
  const object = event.data.object as { id?: string; status?: string };
  console.info(
    JSON.stringify({
      system: `the-watch-stripe-${billingMode}`,
      eventId: event.id,
      eventType: event.type,
      objectId: object.id ?? null,
      status: object.status ?? null,
      createdAt: new Date(event.created * 1000).toISOString(),
    })
  );
}

function logFoundationSupportEvent(event: Stripe.Event, paymentIntent: Stripe.PaymentIntent) {
  console.info(
    JSON.stringify({
      system: "foundation-year-stripe",
      eventId: event.id,
      eventType: event.type,
      paymentIntentId: paymentIntent.id,
      status: paymentIntent.status,
      createdAt: new Date(event.created * 1000).toISOString(),
    })
  );
}

interface WatchWebhookConfig {
  path: string;
  billingMode: WatchBillingMode;
  secretKey: string;
  priceId: string;
  standardPriceId: string;
  webhookSecret: string;
  diyLabAddonPriceId?: string;
  diyLabAgentsAddonPriceId?: string;
}

function registerWatchWebhook(app: Express, config: WatchWebhookConfig) {
  app.post(config.path, express.raw({ type: "application/json" }), async (req: Request, res: Response) => {
    if (!config.secretKey || !config.webhookSecret || !config.priceId) {
      res.status(503).json({ received: false, message: "Webhook is not configured." });
      return;
    }

    const signature = req.header("stripe-signature");
    if (!signature || !Buffer.isBuffer(req.body)) {
      res.status(400).json({ received: false, message: "Missing Stripe signature or raw request body." });
      return;
    }

    let event: Stripe.Event;
    try {
      const stripe = new Stripe(config.secretKey);
      event = stripe.webhooks.constructEvent(req.body, signature, config.webhookSecret);
    } catch (error) {
      console.error("[Watch webhook] Signature verification failed", error);
      res.status(400).json({ received: false });
      return;
    }

    try {
      const stripe = new Stripe(config.secretKey);
      switch (event.type) {
        case "invoice.paid": {
          const invoice = event.data.object as Stripe.Invoice;
          const subscriptionId = invoiceSubscriptionId(invoice);
          if (!subscriptionId) break;

          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          if (!isWatchSubscription(subscription, [config.priceId, config.standardPriceId])) break;

          const customer = await stripe.customers.retrieve(stripeObjectId(subscription.customer) ?? "");
          if (customer.deleted || !customer.email) {
            throw new Error(`Watch subscription ${subscription.id} has no usable customer email.`);
          }

          const invoiceLines =
            invoice.lines?.data?.length
              ? invoice.lines.data
              : (await stripe.invoices.retrieve(invoice.id, { expand: ["lines.data.price"] })).lines?.data ?? [];
          const purchaseTier = resolveWatchPurchaseTier(subscription, invoiceLines, {
            diyLab: config.diyLabAddonPriceId,
            diyLabAgents: config.diyLabAgentsAddonPriceId,
          });

          await upsertWatchEnrollment({
            email: customer.email,
            firstName: customer.name?.trim().split(/\s+/)[0] ?? null,
            stripeCustomerId: customer.id,
            stripeSubscriptionId: subscription.id,
            billingMode: config.billingMode,
            enrollmentStatus: "active",
            paidAt: new Date(event.created * 1000),
            renewsAt: getRenewsAt(subscription),
            purchaseTier,
          });
          await enqueuePaymentNotification({
            stripeEventId: event.id,
            billingMode: config.billingMode,
            eventType: event.type,
            email: customer.email,
            firstName: customer.name?.trim().split(/\s+/)[0] ?? null,
            stripeCustomerId: customer.id,
            stripeSubscriptionId: subscription.id,
            purchaseTier,
            preferredLanguage: (subscription.metadata?.preferred_language === "es" || customer.metadata?.preferred_language === "es") ? "es" : "en",
            notificationStatus: "active",
          });
          if (purchaseTier) {
            let invoicePaymentIntent = watchInvoicePaymentIntentId(invoice);
            if (!invoicePaymentIntent) {
              const expanded = await stripe.invoices.retrieve(invoice.id, {
                expand: ["payments.data.payment.payment_intent"],
              });
              invoicePaymentIntent = watchInvoicePaymentIntentId(expanded);
            }
            await recordWatchWebinarPaidSale({
              eventId: event.id,
              eventType: event.type,
              paidAt: new Date(event.created * 1000),
              email: customer.email,
              amountCents: invoice.amount_paid ?? 0,
              tier: purchaseTier,
              partnerCode: subscription.metadata.ref_code || subscription.metadata.ref || customer.metadata?.ref_code || customer.metadata?.ref || null,
              firstTouchTs: subscription.metadata.first_touch_ts || customer.metadata?.first_touch_ts || null,
              paymentIntentId: invoicePaymentIntent,
              invoiceId: invoice.id,
              subscriptionId: subscription.id,
              billingMode: config.billingMode,
              billingReason: invoice.billing_reason,
              affiliate: getWatchAffiliateLedger(),
              partners: getHomeLabLedger(),
            });
          }
          logWatchBillingEvent(event, config.billingMode);
          break;
        }
        case "invoice.payment_failed": {
          const invoice = event.data.object as Stripe.Invoice;
          const subscriptionId = invoiceSubscriptionId(invoice);
          if (!subscriptionId) break;

          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          if (!isWatchSubscription(subscription, [config.priceId, config.standardPriceId])) break;
          await updateWatchEnrollmentStatus(subscription.id, "past_due", getRenewsAt(subscription));
          const customer = await stripe.customers.retrieve(stripeObjectId(subscription.customer) ?? "");
          if (customer.deleted || !customer.email) throw new Error(`Watch subscription ${subscription.id} has no usable customer email.`);
          await enqueuePaymentNotification({
            stripeEventId: event.id,
            billingMode: config.billingMode,
            eventType: event.type,
            email: customer.email,
            firstName: customer.name?.trim().split(/\s+/)[0] ?? null,
            stripeCustomerId: customer.id,
            stripeSubscriptionId: subscription.id,
            purchaseTier: resolveWatchPurchaseTier(subscription, invoice.lines?.data ?? [], {
              diyLab: config.diyLabAddonPriceId,
              diyLabAgents: config.diyLabAgentsAddonPriceId,
            }),
            notificationStatus: "past_due",
          });
          await applyWatchAffiliateStripeEvent({
            event,
            affiliate: getWatchAffiliateLedger(),
          });
          logWatchBillingEvent(event, config.billingMode);
          break;
        }
        case "charge.refunded":
        case "charge.dispute.created":
        case "charge.dispute.closed": {
          await applyWatchAffiliateStripeEvent({
            event,
            affiliate: getWatchAffiliateLedger(),
          });
          logWatchBillingEvent(event, config.billingMode);
          break;
        }
        case "customer.subscription.updated":
        case "customer.subscription.deleted": {
          const subscription = event.data.object as Stripe.Subscription;
          if (!isWatchSubscription(subscription, [config.priceId, config.standardPriceId])) break;
          const notificationStatus = mapSubscriptionStatus(subscription.status);
          await updateWatchEnrollmentStatus(subscription.id, notificationStatus, getRenewsAt(subscription));
          const customer = await stripe.customers.retrieve(stripeObjectId(subscription.customer) ?? "");
          if (customer.deleted || !customer.email) throw new Error(`Watch subscription ${subscription.id} has no usable customer email.`);
          await enqueuePaymentNotification({
            stripeEventId: event.id,
            billingMode: config.billingMode,
            eventType: event.type,
            email: customer.email,
            firstName: customer.name?.trim().split(/\s+/)[0] ?? null,
            stripeCustomerId: customer.id,
            stripeSubscriptionId: subscription.id,
            purchaseTier: resolveWatchPurchaseTier(subscription, [], {
              diyLab: config.diyLabAddonPriceId,
              diyLabAgents: config.diyLabAgentsAddonPriceId,
            }),
            notificationStatus,
          });
          logWatchBillingEvent(event, config.billingMode);
          break;
        }
        case "payment_intent.succeeded":
        case "payment_intent.payment_failed": {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;
          if (paymentIntent.metadata.beacon_offering !== FOUNDATION_SUPPORT_OFFERING_KEY) break;
          logFoundationSupportEvent(event, paymentIntent);
          break;
        }
        default:
          // Acknowledge unrelated events on this narrow endpoint without side effects.
          break;
      }
    } catch (error) {
      console.error("[Watch webhook] Lifecycle persistence failed", {
        eventId: event.id,
        eventType: event.type,
        error,
      });
      // Stripe retries non-2xx responses, preserving the event for recovery.
      res.status(500).json({ received: false });
      return;
    }

    res.json({ received: true });
  });
}

export function registerWatchStripeWebhook(app: Express) {
  registerWatchWebhook(app, {
    path: "/api/the-watch/stripe-webhook",
    billingMode: "live",
    secretKey: ENV.stripeSecretKey,
    priceId: ENV.stripeWatchAnnualPriceId,
    standardPriceId: ENV.stripeWatchStandardPriceId,
    webhookSecret: ENV.stripeWatchWebhookSecret,
    diyLabAddonPriceId: ENV.stripeWatchDiyLabAddonPriceId,
    diyLabAgentsAddonPriceId: ENV.stripeWatchDiyLabAgentsAddonPriceId,
  });
}

/** Separately signed endpoint for test-mode validation; it never shares live Stripe credentials. */
export function registerWatchStripeTestWebhook(app: Express) {
  registerWatchWebhook(app, {
    path: "/api/_ops/the-watch/stripe-test-webhook",
    billingMode: "test",
    secretKey: ENV.stripeTestSecretKey,
    priceId: ENV.stripeTestWatchAnnualPriceId,
    standardPriceId: ENV.stripeTestWatchStandardPriceId,
    webhookSecret: ENV.stripeTestWatchWebhookSecret,
    diyLabAddonPriceId: ENV.stripeTestWatchDiyLabAddonPriceId,
    diyLabAgentsAddonPriceId: ENV.stripeTestWatchDiyLabAgentsAddonPriceId,
  });
}
