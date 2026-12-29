/**
 * Watch webinar on-site checkout.
 *
 * Always sells the $997 annual Watch price. Optional DIY upgrades are one-time
 * invoice items on the first invoice only, so renewal stays $997/year.
 * Payment methods are restricted to card (Apple Pay and Google Pay wallets).
 * Founding $497 is never selected on this path.
 */
import { TRPCError } from "@trpc/server";
import Stripe from "stripe";
import { z } from "zod/v4";
import { ENV } from "../_core/env";
import { isWatchWebinarSpanishEnabled } from "@shared/publicRoutes";
import { publicProcedure, router } from "../_core/trpc";
import {
  publicWatchWebinarMediaUrl,
  WATCH_WEBINAR_DIY_LAB_ADDON_CENTS,
  WATCH_WEBINAR_DIY_LAB_AGENTS_ADDON_CENTS,
  WATCH_WEBINAR_STANDARD_AMOUNT_CENTS,
  WATCH_WEBINAR_TIERS,
  type WatchWebinarTier,
} from "../../shared/watchWebinarOffer";
import { resolveWatchWebinarCheckoutRef } from "../watchAffiliate/checkoutRef";

/** Same offering key the existing Watch webhook uses to grant membership. */
const OFFERING_KEY = "the_watch_founding_year_2026";

type BillingMode = "live" | "test";

export interface WatchWebinarCheckoutConfig {
  mode: BillingMode;
  secretKey: string;
  publishableKey: string;
  /** $997/yr standard Watch membership. Never the founding $497 price. */
  watchStandardPriceId: string;
  /** Founding price id, used only to refuse it if it is misconfigured here. */
  foundingPriceId: string;
  diyLabAddonPriceId: string;
  diyLabAgentsAddonPriceId: string;
  webhookSecret: string;
  enrollmentSource: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  captionsUrl?: string;
}

function notConfigured(message = "The Watch webinar enrollment is not configured yet. Please contact support@beaconmomentum.com.") {
  return new TRPCError({ code: "PRECONDITION_FAILED", message });
}

function getStripeClient(config: WatchWebinarCheckoutConfig) {
  if (!config.secretKey) throw notConfigured();
  return new Stripe(config.secretKey);
}

function addonPriceIdForTier(config: WatchWebinarCheckoutConfig, tier: WatchWebinarTier): string {
  if (tier === "watch_diy_lab") return config.diyLabAddonPriceId;
  if (tier === "watch_diy_lab_agents") return config.diyLabAgentsAddonPriceId;
  return "";
}

function expectedAddonCents(tier: WatchWebinarTier): number {
  if (tier === "watch_diy_lab") return WATCH_WEBINAR_DIY_LAB_ADDON_CENTS;
  if (tier === "watch_diy_lab_agents") return WATCH_WEBINAR_DIY_LAB_AGENTS_ADDON_CENTS;
  return 0;
}

export async function verifyWatchWebinarAnnualPrice(
  stripe: Pick<Stripe, "prices">,
  priceId: string,
  foundingPriceId: string,
) {
  if (!priceId) throw notConfigured();
  if (foundingPriceId && priceId === foundingPriceId) {
    throw notConfigured();
  }
  const price = await stripe.prices.retrieve(priceId);
  const ok =
    price.active &&
    price.currency.toLowerCase() === "usd" &&
    price.unit_amount === WATCH_WEBINAR_STANDARD_AMOUNT_CENTS &&
    price.recurring?.interval === "year" &&
    price.recurring.interval_count === 1;
  if (!ok) {
    console.error("[Watch webinar checkout] Standard price did not match $997/year", {
      priceId: price.id,
      unitAmount: price.unit_amount,
      interval: price.recurring?.interval ?? null,
    });
    throw notConfigured();
  }
  return price;
}

export async function verifyWatchWebinarAddonPrice(
  stripe: Pick<Stripe, "prices">,
  priceId: string,
  expectedCents: number,
) {
  if (!priceId) {
    throw notConfigured("This build option is not configured yet. Please contact support@beaconmomentum.com.");
  }
  const price = await stripe.prices.retrieve(priceId);
  const ok =
    price.active &&
    price.currency.toLowerCase() === "usd" &&
    price.unit_amount === expectedCents &&
    price.recurring == null &&
    price.type === "one_time";
  if (!ok) {
    console.error("[Watch webinar checkout] Add-on price did not match the approved one-time amount", {
      priceId: price.id,
      unitAmount: price.unit_amount,
      expectedCents,
      type: price.type,
    });
    throw notConfigured("This build option is not configured yet. Please contact support@beaconmomentum.com.");
  }
  return price;
}

function getStripeCustomerId(customer: Stripe.Customer | Stripe.DeletedCustomer) {
  if ("deleted" in customer && customer.deleted) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Please contact support@beaconmomentum.com to complete enrollment.",
    });
  }
  return customer.id;
}

function membershipReady(config: WatchWebinarCheckoutConfig) {
  return Boolean(
    config.publishableKey &&
      config.secretKey &&
      config.watchStandardPriceId &&
      config.watchStandardPriceId !== config.foundingPriceId &&
      config.webhookSecret,
  );
}

export function createWatchWebinarCheckoutRouter(config: WatchWebinarCheckoutConfig) {
  return router({
    publicConfig: publicProcedure.query(() => ({
      ready: membershipReady(config),
      publishableKey: config.publishableKey || null,
      mode: config.mode,
      tiers: {
        watch_only: {
          ...WATCH_WEBINAR_TIERS.watch_only,
          ready: membershipReady(config),
        },
        watch_diy_lab: {
          ...WATCH_WEBINAR_TIERS.watch_diy_lab,
          ready: membershipReady(config) && Boolean(config.diyLabAddonPriceId),
        },
        watch_diy_lab_agents: {
          ...WATCH_WEBINAR_TIERS.watch_diy_lab_agents,
          ready: membershipReady(config) && Boolean(config.diyLabAgentsAddonPriceId),
        },
      },
      videoUrl: publicWatchWebinarMediaUrl(config.videoUrl),
      thumbnailUrl: publicWatchWebinarMediaUrl(config.thumbnailUrl),
      captionsUrl: publicWatchWebinarMediaUrl(config.captionsUrl),
      // Spanish slot. Studio is producing the Spanish video; empty until set.
      spanishVideoUrl: publicWatchWebinarMediaUrl(ENV.watchWebinarSpanishVideoUrl),
      spanishCaptionsUrl: publicWatchWebinarMediaUrl(ENV.watchWebinarSpanishCaptionsUrl),
      spanishEnabled: isWatchWebinarSpanishEnabled(),
    })),

    createEnrollment: publicProcedure
      .input(
        z.object({
          email: z.string().trim().email().max(320),
          name: z.string().trim().min(1).max(128),
          tier: z.enum(["watch_only", "watch_diy_lab", "watch_diy_lab_agents"]),
          termsAccepted: z.literal(true),
          checkoutAttemptId: z.string().uuid(),
          refCode: z.string().trim().max(64).optional(),
          lang: z.enum(["en", "es"]).optional(),
        }),
      )
      .mutation(async ({ input, ctx }) => {
        const cookieHeader = ctx?.req?.header?.("cookie") ?? (typeof ctx?.req?.headers?.cookie === "string" ? ctx.req.headers.cookie : undefined);
        const attributed = await resolveWatchWebinarCheckoutRef({
          email: input.email,
          requestedCode: input.refCode,
          cookieHeader,
        });
        const partnerRef = attributed.code;
        const stripe = getStripeClient(config);

        try {
          await verifyWatchWebinarAnnualPrice(stripe, config.watchStandardPriceId, config.foundingPriceId);

          const addInvoiceItems: Stripe.SubscriptionCreateParams.AddInvoiceItem[] = [];
          if (input.tier !== "watch_only") {
            const addonPriceId = addonPriceIdForTier(config, input.tier);
            await verifyWatchWebinarAddonPrice(stripe, addonPriceId, expectedAddonCents(input.tier));
            addInvoiceItems.push({ price: addonPriceId, quantity: 1 });
          }

          const matchingCustomers = await stripe.customers.list({ email: input.email, limit: 1 });
          const existing = matchingCustomers.data[0];
          const referralMetadata = partnerRef
            ? {
                ref: partnerRef,
                ref_code: partnerRef,
                ...(attributed.firstTouchTs ? { first_touch_ts: attributed.firstTouchTs } : {}),
              }
            : {};
          const customer =
            existing && !existing.deleted
              ? await stripe.customers.update(existing.id, {
                  name: input.name,
                  ...(input.lang ? { preferred_locales: [input.lang] } : {}),
                  metadata: {
                    beacon_offering: OFFERING_KEY,
                    watch_webinar_tier: input.tier,
                    billing_mode: config.mode,
                    enrollment_source: config.enrollmentSource,
                    ...(input.lang ? { preferred_language: input.lang } : {}),
                    ...referralMetadata,
                  },
                })
              : await stripe.customers.create({
                  email: input.email,
                  name: input.name,
                  ...(input.lang ? { preferred_locales: [input.lang] } : {}),
                  metadata: {
                    beacon_offering: OFFERING_KEY,
                    watch_webinar_tier: input.tier,
                    billing_mode: config.mode,
                    enrollment_source: config.enrollmentSource,
                    ...(input.lang ? { preferred_language: input.lang } : {}),
                    ...referralMetadata,
                  },
                });

          const subscription = await stripe.subscriptions.create(
            {
              customer: getStripeCustomerId(customer),
              collection_method: "charge_automatically",
              items: [{ price: config.watchStandardPriceId }],
              ...(addInvoiceItems.length > 0 ? { add_invoice_items: addInvoiceItems } : {}),
              payment_behavior: "default_incomplete",
              payment_settings: {
                save_default_payment_method: "on_subscription",
                // Card only. Apple Pay and Google Pay appear as card wallets.
                // Klarna, Afterpay, Affirm, and other financing methods are excluded.
                payment_method_types: ["card"],
              },
              metadata: {
                beacon_offering: OFFERING_KEY,
                rate_tier: "STANDARD_997",
                watch_webinar_tier: input.tier,
                billing_mode: config.mode,
                enrollment_source: config.enrollmentSource,
                ...(input.lang ? { preferred_language: input.lang } : {}),
                ...referralMetadata,
              },
              expand: ["latest_invoice.confirmation_secret"],
            },
            { idempotencyKey: `watch-webinar-${config.mode}-${input.tier}-${input.checkoutAttemptId}` },
          );

          const invoice =
            typeof subscription.latest_invoice === "string"
              ? await stripe.invoices.retrieve(subscription.latest_invoice, { expand: ["confirmation_secret"] })
              : subscription.latest_invoice;
          const clientSecret =
            invoice && typeof invoice !== "string" ? invoice.confirmation_secret?.client_secret : null;

          if (!clientSecret) {
            throw new TRPCError({
              code: "INTERNAL_SERVER_ERROR",
              message: "We could not prepare secure payment entry. Please try again or contact support@beaconmomentum.com.",
            });
          }

          return {
            clientSecret,
            subscriptionId: subscription.id,
            customerId: getStripeCustomerId(customer),
            tier: input.tier,
            totalCents: WATCH_WEBINAR_TIERS[input.tier].totalCents,
          };
        } catch (error) {
          if (error instanceof TRPCError) throw error;
          console.error("[Watch webinar checkout] Subscription preparation failed", error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "We could not prepare secure payment entry. Please try again or contact support@beaconmomentum.com.",
          });
        }
      }),
  });
}

export const watchWebinarCheckoutRouter = createWatchWebinarCheckoutRouter({
  mode: "live",
  secretKey: ENV.stripeSecretKey,
  publishableKey: ENV.stripePublishableKey,
  watchStandardPriceId: ENV.stripeWatchStandardPriceId,
  foundingPriceId: ENV.stripeWatchAnnualPriceId,
  diyLabAddonPriceId: ENV.stripeWatchDiyLabAddonPriceId,
  diyLabAgentsAddonPriceId: ENV.stripeWatchDiyLabAgentsAddonPriceId,
  webhookSecret: ENV.stripeWatchWebhookSecret,
  enrollmentSource: "beaconmomentum.com/the-watch/webinar-checkout",
  videoUrl: ENV.watchWebinarVideoUrl,
  thumbnailUrl: ENV.watchWebinarThumbnailUrl,
  captionsUrl: ENV.watchWebinarCaptionsUrl,
});

export const watchWebinarTestCheckoutRouter = createWatchWebinarCheckoutRouter({
  mode: "test",
  secretKey: ENV.stripeTestSecretKey,
  publishableKey: ENV.stripeTestPublishableKey,
  watchStandardPriceId: ENV.stripeTestWatchStandardPriceId,
  foundingPriceId: ENV.stripeTestWatchAnnualPriceId,
  diyLabAddonPriceId: ENV.stripeTestWatchDiyLabAddonPriceId,
  diyLabAgentsAddonPriceId: ENV.stripeTestWatchDiyLabAgentsAddonPriceId,
  webhookSecret: ENV.stripeTestWatchWebhookSecret,
  enrollmentSource: "beaconmomentum.com/_ops/the-watch/webinar-test-checkout",
  videoUrl: ENV.watchWebinarVideoUrl,
  thumbnailUrl: ENV.watchWebinarThumbnailUrl,
  captionsUrl: ENV.watchWebinarCaptionsUrl,
});
