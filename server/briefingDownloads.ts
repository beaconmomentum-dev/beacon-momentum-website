import type { Express, Request, Response } from "express";
import path from "path";
import { z } from "zod/v4";
import { ENV } from "./_core/env";
import { isAllowedOrigin } from "./routers/capture";
import { isReadinessMapDeliveryDisabled } from "./readinessMap";
import { sendBriefingDelivery } from "./briefingEmail";
import {
  recordBriefingContact,
  type BriefingContactResult,
} from "./briefingContacts";
import {
  BRIEFING_DOWNLOADS,
  BRIEFING_SLUGS,
  type BriefingSlug,
} from "../shared/briefingDownloads";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 6;
const MAX_RATE_LIMIT_BUCKETS = 10_000;

export const briefingRequestSchema = z.object({
  download: z.enum(BRIEFING_SLUGS),
  email: z.string().trim().toLowerCase().email().max(254),
  firstName: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((value) => value?.replace(/[\r\n]+/g, " ").trim() || undefined),
  /** Field-note consent is optional and defaults to unchecked. */
  updates: z.boolean().optional().default(false),
});

type RateLimitBucket = { count: number; resetAt: number };
const rateLimitBuckets = new Map<string, RateLimitBucket>();

export function resetBriefingDownloadRateLimits() {
  rateLimitBuckets.clear();
}

type RouteDependencies = {
  sendDelivery?: typeof sendBriefingDelivery;
  recordContact?: (input: {
    email: string;
    firstName?: string;
    slug: BriefingSlug;
    updatesAllowed: boolean;
  }) => Promise<BriefingContactResult>;
  deliveryDisabled?: () => boolean;
};

export function briefingPdfPath(
  filename: string,
  isProduction = ENV.isProduction,
) {
  return isProduction
    ? path.resolve(import.meta.dirname, "public", "downloads", filename)
    : path.resolve(
        import.meta.dirname,
        "..",
        "client",
        "public",
        "downloads",
        filename,
      );
}

function consumeRateLimit(key: string, now: number): boolean {
  if (rateLimitBuckets.size > MAX_RATE_LIMIT_BUCKETS) {
    rateLimitBuckets.forEach((bucket, bucketKey) => {
      if (bucket.resetAt <= now) rateLimitBuckets.delete(bucketKey);
    });
  }

  const existing = rateLimitBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    rateLimitBuckets.set(key, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return true;
  }
  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) return false;
  existing.count += 1;
  return true;
}

function clientIdentifier(req: Request): string {
  const forwarded = req.get("cf-connecting-ip") ?? req.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}

function publicError(res: Response, status: number, message: string) {
  res.status(status).json({ ok: false, message });
}

function redactEmail(email: string) {
  return email.replace(/(.{2}).*(@.*)/, "$1***$2");
}

/**
 * Email-gated briefing downloads. POST stays under /api/readiness-map/ so the
 * existing Nginx prefix does not need a new location. GET stays under /downloads/.
 */
export function registerBriefingDownloadRoutes(
  app: Express,
  dependencies: RouteDependencies = {},
) {
  const sendDelivery = dependencies.sendDelivery ?? sendBriefingDelivery;
  const recordContact =
    dependencies.recordContact ??
    ((input: {
      email: string;
      firstName?: string;
      slug: BriefingSlug;
      updatesAllowed: boolean;
    }) => recordBriefingContact(input));
  const deliveryDisabled =
    dependencies.deliveryDisabled ?? isReadinessMapDeliveryDisabled;

  app.get("/api/readiness-map/briefing-request", (_req, res) => {
    res.setHeader("Allow", "POST");
    publicError(res, 405, "This endpoint accepts POST requests only.");
  });

  app.post("/api/readiness-map/briefing-request", async (req, res) => {
    if (!isAllowedOrigin(req.get("origin"))) {
      publicError(res, 403, "This request origin is not allowed.");
      return;
    }

    const parsed = briefingRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      publicError(res, 400, "Check the email address and try again.");
      return;
    }

    const input = parsed.data;
    const download = BRIEFING_DOWNLOADS[input.download];
    const rateLimitKey = `${clientIdentifier(req)}:briefing-request`;
    if (!consumeRateLimit(rateLimitKey, Date.now())) {
      publicError(res, 429, "Please wait a few minutes before trying again.");
      return;
    }

    if (deliveryDisabled()) {
      publicError(
        res,
        503,
        "This download is not available in this private staging environment.",
      );
      return;
    }

    let hub: BriefingContactResult["hub"] = "skipped";
    try {
      const recorded = await recordContact({
        email: input.email,
        firstName: input.firstName,
        slug: input.download,
        updatesAllowed: input.updates,
      });
      hub = recorded.hub;
    } catch (error) {
      const reason = error instanceof Error ? error.name : "unknown";
      console.warn("[briefing-contacts] append failed", {
        slug: input.download,
        reason,
      });
    }

    try {
      await sendDelivery(input.download, {
        email: input.email,
        firstName: input.firstName,
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : "unknown";
      console.warn("[briefing-download] transactional email failed", {
        slug: input.download,
        reason: reason === "sendgrid_not_configured" ? reason : "send_failed",
      });
      publicError(
        res,
        503,
        "The download could not be sent right now. Please try again shortly or contact support@beaconmomentum.com.",
      );
      return;
    }

    console.info("[briefing-download] delivery request accepted", {
      slug: input.download,
      email: redactEmail(input.email),
      updates: input.updates,
      hub,
    });
    res.status(202).json({
      ok: true,
      emailed: true,
      downloadUrl: download.downloadPath,
    });
  });

  app.get("/downloads/outage-plan", (_req, res) => {
    sendBriefingPdf(res, "outage-plan");
  });

  app.get("/downloads/define-your-freedom", (_req, res) => {
    sendBriefingPdf(res, "define-your-freedom");
  });
}

function sendBriefingPdf(res: Response, slug: BriefingSlug) {
  const download = BRIEFING_DOWNLOADS[slug];
  res.set({
    "Cache-Control": "private, no-store",
    "Content-Disposition": `attachment; filename="${download.attachmentFilename}"`,
    "X-Content-Type-Options": "nosniff",
  });
  res.sendFile(briefingPdfPath(download.pdfFilename), (error) => {
    if (!error) return;
    console.error(
      "[briefing-download] controlled download failed",
      error.message,
    );
    const statusCode = (error as Error & { statusCode?: number }).statusCode;
    if (!res.headersSent)
      res.status(statusCode || 404).send("Download unavailable.");
  });
}
