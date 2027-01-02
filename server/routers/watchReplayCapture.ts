import { TRPCError } from "@trpc/server";
import { z } from "zod/v4";
import { publicProcedure, router } from "../_core/trpc";
import { isAllowedOrigin } from "./capture";
import { isWatchReplayCaptureEnabled, requestWatchReplay } from "../watchReplay/service";

function clientIp(headers: Record<string, string | string[] | undefined>, fallback?: string): string {
  const forwarded = headers["cf-connecting-ip"] ?? headers["x-forwarded-for"];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return raw?.split(",")[0]?.trim() || fallback || "unknown";
}

export const watchReplayCaptureRouter = router({
  status: publicProcedure.query(() => ({ enabled: isWatchReplayCaptureEnabled() })),

  request: publicProcedure
    .input(
      z.object({
        email: z.string().trim().max(254),
        lang: z.enum(["en", "es"]).default("en"),
        partnerCode: z.string().trim().max(64).optional(),
        /** Hidden honeypot. Filled means a bot; accepted silently, nothing stored or sent. */
        website: z.string().max(200).optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const origin = ctx.req.get("origin");
      // A local preview served on loopback may post to itself.
      const host = ctx.req.get("host") ?? "";
      const localLoopback = Boolean(origin && /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host) && origin === "http://" + host);
      if (origin && !isAllowedOrigin(origin) && !localLoopback) {
        throw new TRPCError({ code: "FORBIDDEN", message: "This request origin is not allowed." });
      }
      const result = await requestWatchReplay({
        email: input.email,
        lang: input.lang,
        partnerCode: input.partnerCode,
        website: input.website,
        cookieHeader: ctx.req.headers.cookie,
        ip: clientIp(ctx.req.headers, ctx.req.socket?.remoteAddress),
        sourcePath: input.lang === "es" ? "/es/the-watch/webinar" : "/the-watch/webinar",
      });
      if (result.ok) return { ok: true as const };
      if (result.reason === "rate_limited") throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "rate_limited" });
      if (result.reason === "invalid_email") throw new TRPCError({ code: "BAD_REQUEST", message: "invalid_email" });
      if (result.reason === "disabled") throw new TRPCError({ code: "NOT_FOUND", message: "disabled" });
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "send_failed" });
    }),
});
