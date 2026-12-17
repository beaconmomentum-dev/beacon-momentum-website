/**
 * Beacon public-capture relay — candidate implementation.
 *
 * The browser may ask for a named public event, but it may not choose a
 * destination, credential, or notification list. GoHighLevel was cancelled
 * in November 2026. Each accepted event is now recorded by SendGrid email
 * to admin@beaconmomentum.com and in a local JSONL log. No auto-reply is
 * sent to the submitter.
 *
 * The leftover HighLevel payload helpers below are retained only so existing
 * unit tests of server-owned event mapping still run; the live router no
 * longer calls the HighLevel API.
 */

import { TRPCError } from "@trpc/server";
import { randomUUID } from "crypto";
import { z } from "zod/v4";
import { ENV } from "../_core/env";
import { publicProcedure, router } from "../_core/trpc";
import { CaptureDeliveryError, deliverPublicCapture } from "../captureEmail";

const GHL_BASE_URL = "https://services.leadconnectorhq.com";
const BEACON_MOMENTUM_LOCATION_ID = "vvhkYM6iySBVh5kOcFGM";
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_EVENTS = 6;
const MAX_RATE_LIMIT_BUCKETS = 10_000;

const emailSchema = z.string().trim().toLowerCase().email().max(254);
const optionalFirstNameSchema = z
  .string()
  .trim()
  .max(80)
  .optional()
  .transform((value) => value || undefined);

const commonCaptureFields = {
  email: emailSchema,
  firstName: optionalFirstNameSchema,
  /** Stable UI copy/version identifier, stored only as a receipt attribute. */
  consentVersion: z.string().trim().min(1).max(80).default("2026-07-26"),
  /** Hidden honeypot. A filled value is accepted silently and never emailed. */
  website: z.string().trim().max(200).optional(),
};

export const captureInputSchema = z.discriminatedUnion("event", [
  z.object({
    ...commonCaptureFields,
    event: z.literal("newsletter_signup"),
    placement: z.enum(["home", "blog", "digital_grandpa"]).optional(),
  }),
  z.object({
    ...commonCaptureFields,
    event: z.literal("starter_pack_request"),
  }),
  z.object({
    ...commonCaptureFields,
    /** Transactional-only Readiness Map delivery event. */
    event: z.literal("readiness_map_delivery_requested"),
  }),
  z.object({
    ...commonCaptureFields,
    /** Explicit optional-marketing permission, never implied by delivery. */
    event: z.literal("readiness_map_marketing_consent_granted"),
  }),
  z.object({
    ...commonCaptureFields,
    event: z.literal("pathfinder_result"),
    pillar: z.enum(["life", "work", "venture", "systems", "labs"]),
  }),
  z.object({
    ...commonCaptureFields,
    event: z.literal("watch_brief_premium_interest"),
  }),
  z.object({
    ...commonCaptureFields,
    event: z.literal("watch_join"),
  }),
  z.object({
    ...commonCaptureFields,
    event: z.literal("contact_inquiry"),
    lastName: z.string().trim().max(80).optional(),
    phone: z.string().trim().max(40).optional(),
    subject: z.string().trim().max(100).optional(),
    message: z.string().trim().min(1).max(4000),
  }),
  z.object({
    ...commonCaptureFields,
    event: z.literal("readiness_kit_beta_interest"),
    audience: z.enum([
      "independent_professional",
      "small_team_operator",
      "agency_or_studio",
      "internal_builder",
      "educator_or_researcher",
      "other",
    ]),
    workflow: z.string().trim().min(15).max(1200),
    challenge: z.string().trim().min(15).max(1200),
    stage: z.enum([
      "testing_ideas",
      "occasional_use",
      "weekly_use",
      "frequent_cautious_use",
    ]),
    paidIntent: z.enum(["yes", "possibly", "not_now"]),
    followUpConsent: z.literal(true),
    utmSource: z.string().trim().max(80).optional(),
    utmMedium: z.string().trim().max(80).optional(),
    utmCampaign: z.string().trim().max(120).optional(),
    utmContent: z.string().trim().max(120).optional(),
  }),
  z.object({
    ...commonCaptureFields,
    event: z.literal("digital_grandpa_library_interest"),
  }),
  z.object({
    ...commonCaptureFields,
    /** Free personal-use download of the Digital Grandpa EP. Updates are never implied. */
    event: z.literal("light_kept_traveling_download"),
    updatesConsent: z.boolean(),
  }),
  z.object({
    ...commonCaptureFields,
    event: z.literal("watch_intake_submission"),
    track: z.enum(["transition", "builder", "systems", "legacy"]),
    entryStage: z.literal("sentinel"),
    answers: z
      .record(z.string().trim().min(1).max(80), z.string().trim().max(1200))
      .refine((value) => Object.keys(value).length <= 12),
  }),
]);

export type CaptureInput = z.infer<typeof captureInputSchema>;

type GhlCustomField = {
  id: string;
  field_value: string;
};

export type GhlUpsertPayload = {
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  locationId: string;
  source: string;
  tags: string[];
  customFields?: GhlCustomField[];
};

type GhlUpsertResponse = {
  succeeded?: boolean;
  /** HighLevel has returned this misspelling in older API responses. */
  succeded?: boolean;
  contact?: { id?: string };
};

type RelayOptions = {
  apiKey?: string;
  fetchImpl?: typeof fetch;
};

type CaptureFailureReason =
  | "not_configured"
  | "upstream_rejected"
  | "upstream_unavailable";

class CaptureRelayError extends Error {
  constructor(readonly reason: CaptureFailureReason) {
    super(reason);
  }
}

/**
 * The source and tags are intentionally derived here rather than accepted from
 * the browser. New public form types require an explicit code review addition.
 */
export function buildGhlUpsertPayload(
  input: CaptureInput,
  recordedAt = new Date().toISOString(),
): GhlUpsertPayload {
  const payload: GhlUpsertPayload = {
    email: input.email,
    locationId: BEACON_MOMENTUM_LOCATION_ID,
    source: "beaconmomentum.com",
    tags: [],
  };

  if (input.firstName) payload.firstName = input.firstName;
  if (input.event === "contact_inquiry") {
    if (input.lastName) payload.lastName = input.lastName;
    if (input.phone) payload.phone = input.phone;
  }

  switch (input.event) {
    case "newsletter_signup":
      return {
        ...payload,
        source: "beaconmomentum.com/newsletter",
        tags: ["BM_Newsletter", "BM_Beacon_Brief"],
      };
    case "starter_pack_request":
      return {
        ...payload,
        source: "beaconmomentum.com/start",
        tags: ["BM_Starter_Pack", "BM_YouTube_Optin"],
      };
    case "readiness_map_delivery_requested":
      return {
        ...payload,
        source: "beaconmomentum.com/ReadinessMap",
        // Transactional-only tag. It is intentionally distinct from marketing consent.
        tags: ["BM_Readiness_Map_Delivery_Requested"],
      };
    case "readiness_map_marketing_consent_granted":
      return {
        ...payload,
        source: "beaconmomentum.com/ReadinessMap",
        // Added only after the optional checkbox was affirmatively selected.
        tags: ["BM_Readiness_Map_Updates_Allowed"],
      };
    case "pathfinder_result":
      return {
        ...payload,
        source: "beaconmomentum.com/assessment",
        tags: [
          "BM_Pathfinder",
          `BM_Path_${input.pillar.charAt(0).toUpperCase()}${input.pillar.slice(1)}`,
        ],
        customFields: [
          {
            id: "4KG5TRT5jHFIv4rO7bqg",
            field_value: input.pillar,
          },
        ],
      };
    case "watch_brief_premium_interest":
      return {
        ...payload,
        source: "beaconmomentum.com/watch-brief-premium",
        tags: ["BM_Watch_Brief_Premium_Interest"],
      };
    case "watch_join":
      return {
        ...payload,
        source: "beaconmomentum.com/the-watch",
        tags: ["BM_Watch_Join", "BM_Watch_Sentinel", "BM_Community"],
      };
    case "contact_inquiry":
      return {
        ...payload,
        source: "beaconmomentum.com/contact",
        tags: ["BM_Contact_Form"],
        customFields: [
          {
            id: "contact_message_field",
            field_value: `[${input.subject || "General"}] ${input.message}`,
          },
        ],
      };
    case "readiness_kit_beta_interest": {
      const attribution =
        [
          input.utmSource && `utm_source=${input.utmSource}`,
          input.utmMedium && `utm_medium=${input.utmMedium}`,
          input.utmCampaign && `utm_campaign=${input.utmCampaign}`,
          input.utmContent && `utm_content=${input.utmContent}`,
        ]
          .filter(Boolean)
          .join("; ") || "none";
      return {
        ...payload,
        source: "beaconmomentum.com/ai-workflow-release-readiness-kit",
        tags: [
          "BM_AI_Workflow_Readiness_Kit",
          "BM_Practical_AI_Skills",
          "BM_Consent_One_Followup",
        ],
        customFields: [
          {
            id: "contact_message_field",
            field_value: [
              "[AI Workflow Release Readiness Kit beta inquiry]",
              `Audience: ${input.audience}`,
              `Stage: ${input.stage}`,
              `Paid intent: ${input.paidIntent}`,
              `Follow-up consent: yes; version=${input.consentVersion}; recorded_at=${recordedAt}`,
              `Workflow: ${input.workflow}`,
              `Reliability concern: ${input.challenge}`,
              `Attribution: ${attribution}`,
            ].join("\n"),
          },
        ],
      };
    }
    case "digital_grandpa_library_interest":
      return {
        ...payload,
        source: "beaconmomentum.com/digital-grandpa/library",
        tags: ["BM_Digital_Grandpa_Library_Waitlist"],
      };
    case "light_kept_traveling_download":
      return {
        ...payload,
        source: "digitalgrandpa.org/the-light-kept-traveling",
        tags: input.updatesConsent
          ? ["DG_Light_Kept_Traveling_Download", "DG_Light_Kept_Traveling_Updates"]
          : ["DG_Light_Kept_Traveling_Download"],
      };
    case "watch_intake_submission": {
      const trackTags = {
        transition: "BM_Track_Transition",
        builder: "BM_Track_Builder",
        systems: "BM_Track_Systems",
        legacy: "BM_Track_Legacy",
      } as const;
      return {
        ...payload,
        source: "beaconmomentum.com/the-watch/intake",
        tags: [
          "BM_Watch_Intake",
          "BM_Watch_Join",
          "BM_Watch_Enrollment_Request",
          "BM_Watch_Sentinel",
          trackTags[input.track],
        ],
        customFields: [
          { id: "watch_intake_track", field_value: input.track },
          { id: "watch_intake_tier", field_value: input.entryStage },
          {
            id: "watch_intake_answers",
            field_value: JSON.stringify(input.answers),
          },
        ],
      };
    }
  }
}

/**
 * Performs a server-only HighLevel upsert. It intentionally returns no upstream
 * response body or contact data to public callers.
 */
export async function submitCaptureToGhl(
  input: CaptureInput,
  options: RelayOptions = {},
): Promise<void> {
  const apiKey = (options.apiKey ?? ENV.ghlApiKey).trim();
  const fetchImpl = options.fetchImpl ?? fetch;

  // HighLevel is retired. An empty key skips the request instead of failing
  // the visitor. Beacon's own capture log is written by the live submit path.
  if (!apiKey) return;

  let response: Response;
  try {
    response = await fetchImpl(`${GHL_BASE_URL}/contacts/upsert`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        Version: "2021-07-28",
      },
      body: JSON.stringify(buildGhlUpsertPayload(input)),
    });
  } catch {
    throw new CaptureRelayError("upstream_unavailable");
  }

  if (!response.ok) {
    if (response.status === 429 || response.status >= 500) {
      throw new CaptureRelayError("upstream_unavailable");
    }
    throw new CaptureRelayError("upstream_rejected");
  }

  const body = (await response
    .json()
    .catch(() => null)) as GhlUpsertResponse | null;
  if (!body || (body.succeeded !== true && body.succeded !== true)) {
    throw new CaptureRelayError("upstream_rejected");
  }
}

type RateLimitBucket = {
  count: number;
  resetAt: number;
};

const rateLimitBuckets = new Map<string, RateLimitBucket>();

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
  if (existing.count >= RATE_LIMIT_MAX_EVENTS) return false;
  existing.count += 1;
  return true;
}

function clientIdentifier(
  headers: Record<string, string | string[] | undefined>,
): string {
  const forwarded = headers["cf-connecting-ip"] ?? headers["x-forwarded-for"];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return raw?.split(",")[0]?.trim() || "unknown";
}

export function isAllowedOrigin(
  origin: string | undefined,
  isProduction = ENV.isProduction,
): boolean {
  if (!origin) return !isProduction;
  const privateStagingOrigin = process.env.READINESS_MAP_STAGING_ORIGIN;
  if (
    process.env.READINESS_MAP_STAGING_NO_DELIVERY === "1" &&
    privateStagingOrigin &&
    origin === privateStagingOrigin
  ) {
    return true;
  }
  const productionOrigins = new Set([
    "https://beaconmomentum.com",
    "https://www.beaconmomentum.com",
    "https://digitalgrandpa.org",
    "https://www.digitalgrandpa.org",
  ]);
  if (productionOrigins.has(origin)) return true;
  return !isProduction && /^http:\/\/localhost(?::\d+)?$/.test(origin);
}

/**
 * Browser CORS for the public capture route. digitalgrandpa.org is already an
 * allowed origin; without these headers a static page on that host cannot
 * read the response. Disallowed origins are not reflected.
 */
export function applyCaptureCors(
  origin: string | undefined,
  method: string,
  setHeader: (name: string, value: string) => void,
  isProduction = ENV.isProduction,
): "next" | "preflight" | "preflight-denied" {
  const allowed = Boolean(origin) && isAllowedOrigin(origin, isProduction);
  if (allowed && origin) {
    setHeader("Access-Control-Allow-Origin", origin);
    setHeader("Vary", "Origin");
    setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    setHeader("Access-Control-Allow-Headers", "Content-Type");
    setHeader("Access-Control-Max-Age", "600");
  }
  if (method.toUpperCase() === "OPTIONS") {
    return allowed ? "preflight" : "preflight-denied";
  }
  return "next";
}

function publicCaptureError(
  reason: CaptureFailureReason,
  requestId: string,
): TRPCError {
  const code =
    reason === "upstream_rejected" ? "BAD_REQUEST" : "SERVICE_UNAVAILABLE";
  return new TRPCError({
    code,
    message: `We could not receive that request right now. Please try again later. Reference: ${requestId}`,
  });
}

export const captureRouter = router({
  submit: publicProcedure
    .input(captureInputSchema)
    .mutation(async ({ input, ctx }) => {
      const requestId = randomUUID();
      const origin = ctx.req.get("origin");
      if (!isAllowedOrigin(origin)) {
        console.warn("[capture] rejected disallowed origin", {
          requestId,
          event: input.event,
        });
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "This request origin is not allowed.",
        });
      }

      const rateLimitKey = `${clientIdentifier(ctx.req.headers)}:${input.event}`;
      if (!consumeRateLimit(rateLimitKey, Date.now())) {
        console.warn("[capture] rejected rate-limited request", {
          requestId,
          event: input.event,
        });
        throw new TRPCError({
          code: "TOO_MANY_REQUESTS",
          message: "Please wait a few minutes before trying again.",
        });
      }

      try {
        const delivery = await deliverPublicCapture(input, { requestId });
        console.info("[capture] accepted", {
          requestId,
          event: input.event,
          consentVersion: input.consentVersion,
          honeypot: delivery.honeypot,
          sendgridStatus: delivery.status ?? null,
        });
        return { success: true, requestId };
      } catch (error) {
        const reason =
          error instanceof CaptureDeliveryError ||
          error instanceof CaptureRelayError
            ? error.reason
            : "upstream_unavailable";
        console.warn("[capture] upstream delivery failed", {
          requestId,
          event: input.event,
          reason,
        });
        throw publicCaptureError(reason, requestId);
      }
    }),
});
