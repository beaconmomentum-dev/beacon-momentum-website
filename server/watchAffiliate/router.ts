import { TRPCError } from "@trpc/server";
import { z } from "zod/v4";
import { ENV } from "../_core/env";
import { publicProcedure, router } from "../_core/trpc";
import { isAllowedOrigin } from "../routers/capture";
import { formatUsd, isActivePartner, normalizeEmail, normalizeRefCode } from "../../shared/homeLab";
import {
  WATCH_AFFILIATE_MIN_PAYOUT_CENTS,
  decideWatchAffiliateCookie,
  publicCommissionStatus,
  watchWebinarPartnerLink,
} from "../../shared/watchAffiliate";
import { getHomeLabLedger } from "../homeLab/ledger";
import { consumeWatchAffiliateLogin, issueWatchAffiliateLogin, readWatchAffiliateSession } from "./auth";
import {
  clearWatchAffiliateSessionCookie,
  readWatchAffiliateReferralCookies,
  readWatchAffiliateSessionCookie,
  serializeWatchAffiliateReferralCookies,
  serializeWatchAffiliateSessionCookie,
} from "./cookies";
import { getWatchAffiliateLedger } from "./ledger";
import { filterAffiliateCommissions, isExcludedReportRow, loadReportingExclusions } from "../reporting-exclusions";
import { attachDoneForYouSale, refreshPayableStatus } from "./applySale";
import { buildWatchAffiliateLoginMail, deliverWatchAffiliateMail } from "./mail";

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

function cookieHeader(req: { headers?: { cookie?: string | string[] } }): string | undefined {
  const raw = req.headers?.cookie;
  return Array.isArray(raw) ? raw.join("; ") : raw;
}

async function requireSession(req: { headers?: { cookie?: string | string[] } }) {
  const session = await readWatchAffiliateSession({
    sessionToken: readWatchAffiliateSessionCookie(cookieHeader(req)),
    ledger: getWatchAffiliateLedger(),
  });
  if (!session) throw new TRPCError({ code: "UNAUTHORIZED", message: "Sign in with your partner email to continue." });
  return session;
}

function publicOrigin(): string {
  return ENV.isProduction ? "https://beaconmomentum.com" : `http://127.0.0.1:${process.env.PORT || "3000"}`;
}

export const watchAffiliateRouter = router({
  noteReferral: publicProcedure
    .input(z.object({ code: z.string().trim().max(64).optional() }))
    .mutation(async ({ input, ctx }) => {
      const partners = getHomeLabLedger();
      const now = new Date();
      const existing = readWatchAffiliateReferralCookies(cookieHeader(ctx.req));
      const requested = normalizeRefCode(input.code);
      const map = new Map<string, NonNullable<Awaited<ReturnType<typeof partners.getPartner>>>>();
      for (const code of [existing.code, requested]) {
        if (!code || map.has(code)) continue;
        const partner = await partners.getPartner(code);
        if (partner) map.set(code, partner);
      }
      const decision = decideWatchAffiliateCookie({
        now,
        requestedCode: requested,
        existingCode: existing.code,
        existingFirstTouchTs: existing.firstTouchTs,
        lookup: (code) => map.get(code) ?? null,
      });
      if (decision.setCookie && decision.code && decision.firstTouchTs) {
        for (const cookie of serializeWatchAffiliateReferralCookies(decision.code, decision.firstTouchTs, ENV.isProduction)) {
          ctx.res.append("Set-Cookie", cookie);
        }
      }
      return {
        partnerName: decision.partnerName,
        captured: Boolean(decision.code && decision.partnerName),
        code: decision.code && decision.partnerName ? decision.code : null,
      };
    }),

  requestLogin: publicProcedure
    .input(z.object({ email: z.string().trim().email().max(320), lang: z.enum(["en", "es"]).optional() }))
    .mutation(async ({ input, ctx }) => {
      const origin = ctx.req.get("origin");
      const localLoopback = Boolean(origin && !ENV.isProduction && /^http:\/\/127\.0\.0\.1(?::\d+)?$/.test(origin));
      if (origin && !isAllowedOrigin(origin) && !localLoopback) {
        throw new TRPCError({ code: "FORBIDDEN", message: "This request origin is not allowed." });
      }
      if (!allow(`login:${clientIp(ctx.req.headers)}`, Date.now())) {
        throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Please wait a few minutes before trying again." });
      }
      const issued = await issueWatchAffiliateLogin({
        email: input.email,
        partners: getHomeLabLedger(),
        ledger: getWatchAffiliateLedger(),
      });
      if (issued) {
        const partnerPath = input.lang === "es" ? "/es/partners/watch" : "/partners/watch";
        const loginUrl = `${publicOrigin()}${partnerPath}?token=${issued.token}`;
        try {
          await deliverWatchAffiliateMail(buildWatchAffiliateLoginMail({ email: issued.email, loginUrl, lang: input.lang }));
        } catch (error) {
          console.error("[Watch affiliate] Sign-in email failed", error);
        }
      }
      return {
        success: true as const,
        message: "If that email belongs to an approved partner, a one-time sign-in link is on its way.",
      };
    }),

  consumeLogin: publicProcedure
    .input(z.object({ token: z.string().trim().min(16).max(128) }))
    .mutation(async ({ input, ctx }) => {
      const consumed = await consumeWatchAffiliateLogin({
        token: input.token,
        ledger: getWatchAffiliateLedger(),
      });
      if (!consumed) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "That sign-in link is invalid or has expired." });
      }
      ctx.res.append("Set-Cookie", serializeWatchAffiliateSessionCookie(consumed.sessionToken, ENV.isProduction));
      return { role: consumed.session.role, partnerCode: consumed.session.partnerCode };
    }),

  logout: publicProcedure.mutation(async ({ ctx }) => {
    const token = readWatchAffiliateSessionCookie(cookieHeader(ctx.req));
    if (token) {
      const { hashWatchAffiliateToken } = await import("./auth");
      await getWatchAffiliateLedger().deleteSession(hashWatchAffiliateToken(token));
    }
    ctx.res.append("Set-Cookie", clearWatchAffiliateSessionCookie(ENV.isProduction));
    return { success: true as const };
  }),

  me: publicProcedure.query(async ({ ctx }) => {
    const session = await readWatchAffiliateSession({
      sessionToken: readWatchAffiliateSessionCookie(cookieHeader(ctx.req)),
      ledger: getWatchAffiliateLedger(),
    });
    if (!session) return null;
    const partner = session.partnerCode ? await getHomeLabLedger().getPartner(session.partnerCode) : null;
    return {
      email: session.email,
      role: session.role,
      partnerCode: session.partnerCode,
      partnerName: partner?.name ?? (session.role === "admin" ? "Beacon admin" : null),
      partnerLink: session.partnerCode ? watchWebinarPartnerLink(session.partnerCode) : null,
    };
  }),

  dashboard: publicProcedure.query(async ({ ctx }) => {
    const session = await requireSession(ctx.req);
    if (session.role !== "partner" || !session.partnerCode) {
      throw new TRPCError({ code: "FORBIDDEN", message: "Partner earnings are only shown to the signed-in partner." });
    }
    const now = new Date();
    const ledger = getWatchAffiliateLedger();
    const exclusions = await loadReportingExclusions();
    const allPurchases = await ledger.listPurchases();
    const commissions = filterAffiliateCommissions(await ledger.listCommissionsByPartner(session.partnerCode), allPurchases, exclusions)
      .filter((row) => row.billingMode === "live")
      .map((row) => refreshPayableStatus(row, now));
    for (const row of commissions) {
      if (row.status === "approved") await ledger.saveCommission(row);
    }
    const referrals = (await ledger.listReferrals()).filter((row) => row.partnerCode === session.partnerCode && !isExcludedReportRow(row, exclusions));
    const purchases = allPurchases.filter(
      (row) => row.partnerCode === session.partnerCode && row.billingMode === "live" && !isExcludedReportRow(row, exclusions),
    );
    const payableCents = commissions
      .filter((row) => publicCommissionStatus(row, now) === "payable")
      .reduce((sum, row) => sum + row.commissionCents, 0);
    const pendingCents = commissions
      .filter((row) => publicCommissionStatus(row, now) === "pending_hold")
      .reduce((sum, row) => sum + row.commissionCents, 0);
    return {
      partnerCode: session.partnerCode,
      partnerLink: watchWebinarPartnerLink(session.partnerCode),
      referredCount: referrals.length,
      salesCount: purchases.filter((row) => row.status === "active").length,
      pendingCents,
      payableCents,
      payoutReady: payableCents >= WATCH_AFFILIATE_MIN_PAYOUT_CENTS,
      minPayoutLabel: formatUsd(WATCH_AFFILIATE_MIN_PAYOUT_CENTS),
      commissions: commissions.map((row) => ({
        id: row.id,
        offer: row.offer,
        saleAmountCents: row.saleAmountCents,
        commissionCents: row.commissionCents,
        fixedCommissionCents: row.fixedCommissionCents ?? row.commissionCents - (row.bonusCommissionCents ?? 0),
        bonusCommissionCents: row.bonusCommissionCents ?? 0,
        bonusBps: row.bonusBps ?? null,
        status: publicCommissionStatus(row, now),
        releaseAt: row.holdUntil,
        createdAt: row.createdAt,
        paidAt: row.paidAt,
      })),
      sales: purchases.map((row) => ({
        id: row.id,
        offer: row.offer,
        amountCents: row.amountCents,
        status: row.status,
        createdAt: row.createdAt,
      })),
    };
  }),

  leaderboard: publicProcedure.query(async ({ ctx }) => {
    await requireSession(ctx.req);
    const now = new Date();
    const partners = await getHomeLabLedger().listPartners();
    const exclusions = await loadReportingExclusions();
    const allPurchases = await getWatchAffiliateLedger().listPurchases();
    const commissions = filterAffiliateCommissions(await getWatchAffiliateLedger().listCommissions(), allPurchases, exclusions)
      .filter((row) => row.billingMode === "live")
      .map((row) => refreshPayableStatus(row, now));
    const purchases = allPurchases.filter(
      (row) => row.billingMode === "live" && row.status === "active" && row.partnerCode && !isExcludedReportRow(row, exclusions),
    );
    const rows = partners
      .filter((partner) => isActivePartner(partner))
      .map((partner) => {
        const partnerCommissions = commissions.filter(
          (row) => row.partnerCode === partner.code && publicCommissionStatus(row, now) !== "voided",
        );
        return {
          partnerCode: partner.code,
          partnerName: partner.name,
          referredSales: purchases.filter((row) => row.partnerCode === partner.code).length,
          commissionCents: partnerCommissions.reduce((sum, row) => sum + row.commissionCents, 0),
        };
      })
      .sort((a, b) => b.commissionCents - a.commissionCents || b.referredSales - a.referredSales || a.partnerName.localeCompare(b.partnerName));
    return { rows };
  }),

  adminOverview: publicProcedure.query(async ({ ctx }) => {
    const session = await requireSession(ctx.req);
    if (session.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN", message: "Admin access is required." });
    }
    const now = new Date();
    const exclusions = await loadReportingExclusions();
    const commissions = filterAffiliateCommissions(
      await getWatchAffiliateLedger().listCommissions(),
      await getWatchAffiliateLedger().listPurchases(),
      exclusions,
    ).map((row) => refreshPayableStatus(row, now));
    return {
      commissions: commissions.map((row) => ({
        id: row.id,
        partnerCode: row.partnerCode,
        buyerEmail: row.buyerEmail,
        offer: row.offer,
        saleAmountCents: row.saleAmountCents,
        commissionCents: row.commissionCents,
        fixedCommissionCents: row.fixedCommissionCents ?? row.commissionCents - (row.bonusCommissionCents ?? 0),
        bonusCommissionCents: row.bonusCommissionCents ?? 0,
        bonusBps: row.bonusBps ?? null,
        status: publicCommissionStatus(row, now),
        releaseAt: row.holdUntil,
        createdAt: row.createdAt,
      })),
    };
  }),

  attachDoneForYou: publicProcedure
    .input(
      z.object({
        email: z.string().trim().email().max(320),
        amountCents: z.number().int().positive(),
        paymentRef: z.string().trim().min(3).max(128),
        partnerCode: z.string().trim().max(32).optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const session = await requireSession(ctx.req);
      if (session.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access is required." });
      }
      return attachDoneForYouSale({
        email: normalizeEmail(input.email),
        amountCents: input.amountCents,
        paymentRef: input.paymentRef,
        partnerCode: input.partnerCode,
        affiliate: getWatchAffiliateLedger(),
        partners: getHomeLabLedger(),
      });
    }),
});
