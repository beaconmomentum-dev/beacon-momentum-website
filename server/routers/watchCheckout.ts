/**
 * Beacon Momentum — The Watch on-site enrollment
 *
 * Customer-facing card entry is rendered through Stripe Elements on Beacon's
 * domain. The client never receives a Stripe secret key or a server-selected
 * price identifier. Stripe remains the processor and source of billing truth.
 */
import { TRPCError } from "@trpc/server";
import Stripe from "stripe";
import { z } from "zod/v4";
import { ENV } from "../_core/env";
import { publicProcedure, router } from "../_core/trpc";
import { type WatchRateTier, WATCH_STANDARD_RATE_STARTS_AT, watchRateAt } from "../../shared/watchRate";

const OFFERING_KEY = "the_watch_founding_year_2026";

/** Same rule as the Home-Lab partner codes: short lowercase public token. */
export function normalizeWatchRefCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const code = raw.trim().toLowerCase();
  return /^[a-z0-9][a-z0-9_-]{1,31}$/.test(code) ? code : null;
}
type BillingMode = "live" | "test";

interface WatchCheckoutConfig {
  mode: BillingMode;
  secretKey: string;
  publishableKey: string;
  /** $497/yr founding price: sold before 2027-01-01 00:00 America/New_York. */
  foundingPriceId: string;
  /** $997/yr standard price: sold from 2027-01-01 00:00 America/New_York. */
  standardPriceId: string;
  webhookSecret: string;
  enrollmentSource: string;
  /** Injectable clock for tests. */
  now?: () => number;
}

const EXPECTED_AMOUNT: Record<WatchRateTier, number> = { FOUNDING_497: 49_700, STANDARD_997: 99_700 };

function currentTier(config: WatchCheckoutConfig): WatchRateTier {
  return watchRateAt(config.now ? config.now() : Date.now()).tier;
}

function priceIdForTier(config: WatchCheckoutConfig, tier: WatchRateTier) {
  return tier === "FOUNDING_497" ? config.foundingPriceId : config.standardPriceId;
}

function getStripeClient(config: WatchCheckoutConfig) {
  if (!config.secretKey) {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "The Watch enrollment is not configured yet. Please contact support@beaconmomentum.com.",
    });
  }
  return new Stripe(config.secretKey);
}

function getPriceId(config: WatchCheckoutConfig, tier: WatchRateTier) {
  const priceId = priceIdForTier(config, tier);
  if (!priceId) {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "The Watch enrollment is not configured yet. Please contact support@beaconmomentum.com.",
    });
  }
  return priceId;
}

/** The configured Stripe price must match the rate that applies today: $497 before the switch, $997 after. */
export async function verifyWatchPriceForTier(stripe: Pick<Stripe, "prices">, priceId: string, tier: WatchRateTier) {
  const price = await stripe.prices.retrieve(priceId);
  const isExpectedAnnualPrice =
    price.active &&
    price.currency.toLowerCase() === "usd" &&
    price.unit_amount === EXPECTED_AMOUNT[tier] &&
    price.recurring?.interval === "year" &&
    price.recurring.interval_count === 1;

  if (!isExpectedAnnualPrice) {
    console.error("[Watch checkout] Configured price did not match the approved annual terms for today", {
      tier,
      priceId: price.id,
      active: price.active,
      currency: price.currency,
      unitAmount: price.unit_amount,
      recurringInterval: price.recurring?.interval ?? null,
      recurringIntervalCount: price.recurring?.interval_count ?? null,
    });
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "The Watch enrollment is not configured yet. Please contact support@beaconmomentum.com.",
    });
  }

  return price;
}

function getStripeCustomerId(customer: Stripe.Customer | Stripe.DeletedCustomer) {
  if (customer.deleted) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Please contact support@beaconmomentum.com to complete enrollment." });
  }
  return customer.id;
}

export function createWatchCheckoutRouter(config: WatchCheckoutConfig) {
  return router({
  /** A publishable key is safe to expose; secrets and price IDs never leave the server. */
  publicConfig: publicProcedure.query(() => {
    const rate = watchRateAt(config.now ? config.now() : Date.now());
    return {
      ready: Boolean(
        config.publishableKey &&
          config.secretKey &&
          priceIdForTier(config, rate.tier) &&
          config.webhookSecret
      ),
      publishableKey: config.publishableKey || null,
      priceLabel: rate.priceLabel,
      rateTier: rate.tier,
      founding: rate.founding,
      rateLine: rate.rateLine,
      standardRateStartsAt: WATCH_STANDARD_RATE_STARTS_AT,
    };
  }),

  /**
   * Creates an incomplete annual subscription and returns only the invoice
   * PaymentIntent client secret needed by Stripe Elements to collect card data.
   */
  createSubscription: publicProcedure
    .input(
      z.object({
        email: z.string().trim().email().max(320),
        name: z.string().trim().min(1).max(128),
        termsAccepted: z.literal(true),
        checkoutAttemptId: z.string().uuid(),
        refCode: z.string().trim().max(64).optional(),
        lang: z.enum(["en", "es"]).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const partnerRef = normalizeWatchRefCode(input.refCode);
      const stripe = getStripeClient(config);
      // The date is the only switch: decided once, server-side, per enrollment attempt.
      const tier = currentTier(config);
      const priceId = getPriceId(config, tier);

      try {
        await verifyWatchPriceForTier(stripe, priceId, tier);
        const matchingCustomers = await stripe.customers.list({ email: input.email, limit: 1 });
        const customer = matchingCustomers.data[0]
          ? (input.lang
              ? await stripe.customers.update(matchingCustomers.data[0].id, {
                  preferred_locales: [input.lang],
                  metadata: {
                    ...(matchingCustomers.data[0].metadata ?? {}),
                    preferred_language: input.lang,
                  },
                })
              : matchingCustomers.data[0])
          : await stripe.customers.create({
              email: input.email,
              name: input.name,
              ...(input.lang ? { preferred_locales: [input.lang] } : {}),
              metadata: {
                ...(input.lang ? { preferred_language: input.lang } : {}),
                beacon_offering: OFFERING_KEY,
                billing_mode: config.mode,
                enrollment_source: config.enrollmentSource,
                ...(partnerRef ? { ref: partnerRef, ref_code: partnerRef } : {}),
              },
            });

        const subscription = await stripe.subscriptions.create(
          {
            customer: getStripeCustomerId(customer),
            collection_method: "charge_automatically",
            items: [{ price: priceId }],
            payment_behavior: "default_incomplete",
            payment_settings: {
              save_default_payment_method: "on_subscription",
              // Card only. Apple Pay and Google Pay appear as card wallets.
              // Klarna, Afterpay, Affirm, Cash App, Link, and bank methods are excluded.
              payment_method_types: ["card"],
            },
            metadata: {
              // Keep this key: Beacon Community fulfils on-site enrollments by it (both rates).
              beacon_offering: OFFERING_KEY,
              rate_tier: tier,
              ...(tier === "FOUNDING_497" ? { founding_year: "2026" } : {}),
              billing_mode: config.mode,
              enrollment_source: config.enrollmentSource,
              ...(input.lang ? { preferred_language: input.lang } : {}),
              ...(partnerRef ? { ref: partnerRef, ref_code: partnerRef } : {}),
            },
            expand: ["latest_invoice.confirmation_secret"],
          },
          { idempotencyKey: `watch-${config.mode}-enrollment-${tier}-${input.checkoutAttemptId}` }
        );

        const invoice =
          typeof subscription.latest_invoice === "string"
            ? await stripe.invoices.retrieve(subscription.latest_invoice, { expand: ["confirmation_secret"] })
            : subscription.latest_invoice;
        const clientSecret = invoice && typeof invoice !== "string" ? invoice.confirmation_secret?.client_secret : null;

        if (!clientSecret) {
          console.error("[Watch checkout] Stripe did not return an invoice confirmation secret", {
            subscriptionId: subscription.id,
          });
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "We could not prepare secure payment entry. Please try again or contact support@beaconmomentum.com.",
          });
        }

        return {
          clientSecret,
          subscriptionId: subscription.id,
          customerId: getStripeCustomerId(customer),
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("[Watch checkout] Subscription preparation failed", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "We could not prepare secure payment entry. Please try again or contact support@beaconmomentum.com.",
        });
      }
    }),
  });
}

export const watchCheckoutRouter = createWatchCheckoutRouter({
  mode: "live",
  secretKey: ENV.stripeSecretKey,
  publishableKey: ENV.stripePublishableKey,
  foundingPriceId: ENV.stripeWatchAnnualPriceId,
  standardPriceId: ENV.stripeWatchStandardPriceId,
  webhookSecret: ENV.stripeWatchWebhookSecret,
  enrollmentSource: "beaconmomentum.com/the-watch",
});

/**
 * Internal-only Stripe test namespace. It is intentionally not mounted on the
 * customer-facing enrollment path and can only point to test-mode credentials.
 */
export const watchTestCheckoutRouter = createWatchCheckoutRouter({
  mode: "test",
  secretKey: ENV.stripeTestSecretKey,
  publishableKey: ENV.stripeTestPublishableKey,
  foundingPriceId: ENV.stripeTestWatchAnnualPriceId,
  standardPriceId: ENV.stripeTestWatchStandardPriceId,
  webhookSecret: ENV.stripeTestWatchWebhookSecret,
  enrollmentSource: "beaconmomentum.com/_ops/the-watch/test-checkout",
});
