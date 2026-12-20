import { TRPCError } from "@trpc/server";
import Stripe from "stripe";
import { z } from "zod/v4";
import { ENV } from "../_core/env";
import { publicProcedure, router } from "../_core/trpc";
import { isAllowedOrigin } from "../routers/capture";
import {
  HOME_LAB_OFFER_CLOSES_AT,
  HOME_LAB_ORDERS_OPEN_AT,
  HOME_LAB_PACKAGES,
  HOME_LAB_REGISTRATION_OPENS_AT,
  HOME_LAB_SESSION_ENDS_AT,
  decideReferralCookie,
  formatUsd,
  homeLabReplayPhase,
  isHomeLabPackOrdersOpen,
  isHomeLabRegistrationOpen,
  normalizeRefCode,
  type HomeLabGateEnv,
} from "../../shared/homeLab";
import { readReferralCookies, serializeReferralCookies } from "./cookies";
import { getHomeLabLedger } from "./ledger";
import { verifyHomeLabPayment, type HomeLabPaymentLookup } from "./confirmation";
import { HomeLabClosedError, HomeLabConfigError, prepareHomeLabPayment, registerForHomeLabWebinar, type HomeLabStripe } from "./service";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 8;
const buckets = new Map<string, { count: number; resetAt: number }>();

function clientIp(headers: Record<string, string | string[] | undefined>): string {
  const forwarded = headers["cf-connecting-ip"] ?? headers["x-forwarded-for"];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return raw?.split(",")[0]?.trim() || "unknown";
}

function allow(key: string, now: number): boolean {
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (existing.count >= RATE_LIMIT_MAX) return false;
  existing.count += 1;
  return true;
}

function gateEnv(): HomeLabGateEnv {
  return {
    nodeEnv: process.env.NODE_ENV,
    registrationOpen: process.env.HOME_LAB_REGISTRATION_OPEN,
    ordersOpen: process.env.HOME_LAB_PACK_ORDERS_OPEN,
    replayOpen: process.env.HOME_LAB_REPLAY_OPEN,
  };
}

function publicHttpsUrl(value: string): string | null {
  if (!/^https:\/\//i.test(value)) return null;
  return value;
}

function setReferralCookie(res: { append: (name: string, value: string) => void }, code: string, firstTouchTs: string) {
  for (const cookie of serializeReferralCookies(code, firstTouchTs, ENV.isProduction)) {
    res.append("Set-Cookie", cookie);
  }
}

export const homeLabRouter = router({
  publicConfig: publicProcedure.query(() => {
    const now = new Date();
    const env = gateEnv();
    const stripeReady = Boolean(ENV.stripeSecretKey && ENV.stripePublishableKey && ENV.homeLabWebhookSecret);
    return {
      registrationOpen: isHomeLabRegistrationOpen(now, env),
      ordersOpen: isHomeLabPackOrdersOpen(now, env),
      replayPhase: homeLabReplayPhase(now, env),
      registrationOpensAt: HOME_LAB_REGISTRATION_OPENS_AT.toISOString(),
      ordersOpenAt: HOME_LAB_ORDERS_OPEN_AT.toISOString(),
      sessionEndsAt: HOME_LAB_SESSION_ENDS_AT.toISOString(),
      offerClosesAt: HOME_LAB_OFFER_CLOSES_AT.toISOString(),
      stripeReady,
      publishableKey: ENV.stripePublishableKey || null,
      replayVideoUrl: publicHttpsUrl(ENV.homeLabReplayVideoUrl),
      replayCaptionsUrl: publicHttpsUrl(ENV.homeLabReplayCaptionsUrl),
      packages: (Object.values(HOME_LAB_PACKAGES)).map((pack) => ({
        tier: pack.tier,
        name: pack.name,
        amountCents: pack.amountCents,
        priceLabel: formatUsd(pack.amountCents),
      })),
    };
  }),

  noteReferral: publicProcedure
    .input(z.object({ code: z.string().trim().max(64).optional() }))
    .mutation(async ({ input, ctx }) => {
      const ledger = getHomeLabLedger();
      const now = new Date();
      const existing = readReferralCookies(ctx.req.header("cookie"));
      const requested = normalizeRefCode(input.code);
      const partners = new Map<string, NonNullable<Awaited<ReturnType<typeof ledger.getPartner>>>>();
      for (const code of [existing.code, requested]) {
        if (!code || partners.has(code)) continue;
        const partner = await ledger.getPartner(code);
        if (partner) partners.set(code, partner);
      }
      const decision = decideReferralCookie({
        now,
        requestedCode: requested,
        existingCode: existing.code,
        existingFirstTouchTs: existing.firstTouchTs,
        lookup: (code) => partners.get(code) ?? null,
      });
      if (decision.setCookie && decision.code && decision.firstTouchTs) {
        setReferralCookie(ctx.res, decision.code, decision.firstTouchTs);
      }
      return { partnerName: decision.partnerName, captured: Boolean(decision.code && decision.partnerName) };
    }),

  register: publicProcedure
    .input(
      z.object({
        email: z.string().trim().email().max(254),
        firstName: z.string().trim().max(80).optional(),
        question: z.string().trim().max(2000).optional(),
        fieldNotesConsent: z.boolean().default(false),
        requestedCode: z.string().trim().max(64).optional(),
        website: z.string().trim().max(200).optional(),
        consentVersion: z.string().trim().min(1).max(80).default("home-lab-webinar-v1"),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const origin = ctx.req.get("origin");
      if (!isAllowedOrigin(origin)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "This request origin is not allowed." });
      }
      if (!allow(`register:${clientIp(ctx.req.headers)}`, Date.now())) {
        throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Please wait a few minutes before trying again." });
      }
      try {
        const result = await registerForHomeLabWebinar(
          {
            email: input.email,
            firstName: input.firstName,
            question: input.question,
            fieldNotesConsent: input.fieldNotesConsent,
            requestedCode: input.requestedCode,
            website: input.website,
            cookieHeader: ctx.req.header("cookie"),
            env: gateEnv(),
          },
          getHomeLabLedger(),
        );
        if (result.setCookie) setReferralCookie(ctx.res, result.setCookie.code, result.setCookie.firstTouchTs);
        return {
          success: true as const,
          honeypot: result.honeypot,
          confirmationSent: result.confirmationSent,
        };
      } catch (error) {
        if (error instanceof HomeLabClosedError) {
          throw new TRPCError({ code: "PRECONDITION_FAILED", message: error.message });
        }
        console.error("[Home-Lab registration] failed", error);
        throw new TRPCError({
          code: "SERVICE_UNAVAILABLE",
          message: "We could not save your seat right now. Please try again, or write to support@beaconmomentum.com.",
        });
      }
    }),

  /** The confirmation page asks this before it says anything about payment. */
  confirmPayment: publicProcedure
    .input(
      z.object({
        paymentIntentId: z.string().trim().max(80),
        clientSecret: z.string().trim().max(200),
      }),
    )
    .query(async ({ input }) => {
      const stripe = ENV.stripeSecretKey ? (new Stripe(ENV.stripeSecretKey) as unknown as HomeLabPaymentLookup) : null;
      return verifyHomeLabPayment(stripe, input);
    }),

  createPaymentIntent: publicProcedure
    .input(
      z.object({
        email: z.string().trim().email().max(320),
        name: z.string().trim().min(1).max(128),
        packageTier: z.enum(["starter", "plan"]),
        termsAccepted: z.literal(true),
        attemptId: z.string().uuid(),
        refCode: z.string().trim().max(64).optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const origin = ctx.req.get("origin");
      if (!isAllowedOrigin(origin)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "This request origin is not allowed." });
      }
      if (!allow(`checkout:${clientIp(ctx.req.headers)}`, Date.now())) {
        throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Please wait a few minutes before trying again." });
      }
      if (!ENV.stripeSecretKey || !ENV.stripePublishableKey || !ENV.homeLabWebhookSecret) {
        throw new TRPCError({
          code: "PRECONDITION_FAILED",
          message: "Home-Lab Pack checkout is not configured yet. Please contact support@beaconmomentum.com.",
        });
      }
      try {
        const stripe = new Stripe(ENV.stripeSecretKey);
        const result = await prepareHomeLabPayment(
          {
            email: input.email,
            name: input.name,
            packageTier: input.packageTier,
            attemptId: input.attemptId,
            refCode: input.refCode,
            cookieHeader: ctx.req.header("cookie"),
            env: gateEnv(),
          },
          getHomeLabLedger(),
          stripe as unknown as HomeLabStripe,
        );
        return result;
      } catch (error) {
        if (error instanceof HomeLabClosedError || error instanceof HomeLabConfigError) {
          throw new TRPCError({ code: "PRECONDITION_FAILED", message: error.message });
        }
        if (error instanceof TRPCError) throw error;
        console.error("[Home-Lab checkout] PaymentIntent preparation failed", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "We could not prepare secure payment entry. Please try again or contact support@beaconmomentum.com.",
        });
      }
    }),
});
