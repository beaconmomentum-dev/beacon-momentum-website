import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import sgMail from "@sendgrid/mail";

export const CAPTURE_NOTIFY_TO = ["admin@beaconmomentum.com"] as const;
export const CAPTURE_FROM_EMAIL = "support@beaconmomentum.com";
export const CAPTURE_FROM_NAME = "Beacon Momentum";

export const EVENT_TITLES: Record<string, string> = {
  contact_inquiry: "Contact form",
  newsletter_signup: "Newsletter signup",
  starter_pack_request: "Starter pack request",
  readiness_map_delivery_requested: "Readiness Map delivery request",
  readiness_map_marketing_consent_granted: "Readiness Map updates consent",
  pathfinder_result: "Pathfinder result",
  watch_brief_premium_interest: "Watch Brief premium interest",
  watch_join: "Watch join request",
  readiness_kit_beta_interest: "AI Workflow Readiness Kit inquiry",
  digital_grandpa_library_interest: "Digital Grandpa library waitlist",
  light_kept_traveling_download: "Light Kept Traveling download",
  watch_intake_submission: "Watch intake",
};

export type CaptureNotice = {
  event: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  subject?: string;
  message?: string;
  consentVersion?: string;
  website?: string;
  placement?: string;
  pillar?: string;
  track?: string;
  entryStage?: string;
  answers?: Record<string, string>;
  audience?: string;
  workflow?: string;
  challenge?: string;
  stage?: string;
  paidIntent?: string;
  followUpConsent?: boolean;
  /** Explicit optional permission for Digital Grandpa notes. False is a download receipt only. */
  updatesConsent?: boolean;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
};

export function defaultCaptureLogPath() {
  return (
    process.env.MOMENTUM_CAPTURE_LOG ||
    "/var/www/beacon-momentum-www/intake/momentum-capture.jsonl"
  );
}

export function notifyRecipients() {
  const raw = process.env.MOMENTUM_CAPTURE_NOTIFY_TO;
  if (raw && raw.trim()) {
    return raw
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
  }
  return [...CAPTURE_NOTIFY_TO];
}

export function isHoneypotTriggered(input: { website?: string }) {
  return Boolean(input.website && input.website.trim().length > 0);
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "'": "&#39;",
      '"': "&quot;",
    };
    return entities[character];
  });
}

export function eventTitle(event: string) {
  return EVENT_TITLES[event] || event;
}

export function buildCaptureNotification(
  input: CaptureNotice,
  requestId: string,
  receivedAt = new Date().toISOString(),
) {
  const title = eventTitle(input.event);
  const recordedOn =
    input.event === "light_kept_traveling_download"
      ? "digitalgrandpa.org"
      : "beaconmomentum.com";
  const lines = [
    `New ${title} submission (${recordedOn}).`,
    "",
    `Event: ${input.event}`,
    `Request ID: ${requestId}`,
    `Received: ${receivedAt}`,
    `Email: ${input.email}`,
    `First name: ${input.firstName?.trim() || "(not given)"}`,
  ];

  if (input.lastName) lines.push(`Last name: ${input.lastName}`);
  if (input.phone) lines.push(`Phone: ${input.phone}`);
  if (input.subject) lines.push(`Subject: ${input.subject}`);
  if (input.placement) lines.push(`Placement: ${input.placement}`);
  if (input.pillar) lines.push(`Pathfinder pillar: ${input.pillar}`);
  if (input.track) lines.push(`Track: ${input.track}`);
  if (input.entryStage) lines.push(`Entry stage: ${input.entryStage}`);
  if (input.audience) lines.push(`Audience: ${input.audience}`);
  if (input.stage) lines.push(`Stage: ${input.stage}`);
  if (input.paidIntent) lines.push(`Paid intent: ${input.paidIntent}`);
  if (input.followUpConsent !== undefined) {
    lines.push(`Follow-up consent: ${input.followUpConsent ? "yes" : "no"}`);
  }
  if (input.updatesConsent !== undefined) {
    lines.push(`Digital Grandpa updates: ${input.updatesConsent ? "yes" : "no"}`);
  }
  if (input.workflow) {
    lines.push("", "Workflow:", input.workflow);
  }
  if (input.challenge) {
    lines.push("", "Reliability concern:", input.challenge);
  }
  if (input.answers && Object.keys(input.answers).length > 0) {
    lines.push("", "Intake answers:");
    for (const [key, value] of Object.entries(input.answers)) {
      lines.push(`- ${key}: ${value}`);
    }
  }
  const attribution = [
    input.utmSource && `utm_source=${input.utmSource}`,
    input.utmMedium && `utm_medium=${input.utmMedium}`,
    input.utmCampaign && `utm_campaign=${input.utmCampaign}`,
    input.utmContent && `utm_content=${input.utmContent}`,
  ].filter(Boolean);
  if (attribution.length > 0) {
    lines.push(`Attribution: ${attribution.join("; ")}`);
  }
  if (input.message) {
    lines.push("", "Message:", input.message);
  }
  if (input.consentVersion) {
    lines.push("", `Consent version: ${input.consentVersion}`);
  }
  lines.push(
    "",
    "Reply to this email to answer the requester directly.",
    input.event === "starter_pack_request" ? "The Signal Starter Pack download link was emailed to the submitter." : "No auto-reply was sent to the submitter.",
  );

  const text = lines.join("\n");
  const isTest = Boolean(input.firstName && /^TEST\s*[–—-]/i.test(input.firstName.trim()));
  const subjectParts = [(isTest ? `${input.firstName!.trim()} | ` : "") + `[Beacon Momentum] ${title}: ${input.email}`];
  if (input.subject) subjectParts.push(input.subject);

  return {
    to: notifyRecipients(),
    from: {
      email: process.env.MOMENTUM_CAPTURE_FROM_EMAIL || CAPTURE_FROM_EMAIL,
      name: CAPTURE_FROM_NAME,
    },
    replyTo: input.email,
    subject: subjectParts.join(" — "),
    text,
    html: `<pre style="font-family:Menlo,monospace;font-size:13px;white-space:pre-wrap">${escapeHtml(text)}</pre>`,
  };
}

export const STARTER_PACK_URL =
  "https://beaconmomentum.com/downloads/signal-starter-pack-20260822.pdf";

export function buildStarterPackDeliveryMessage(
  input: Pick<CaptureNotice, "email" | "firstName">,
) {
  const firstName = input.firstName?.trim() || "there";
  const isTest = /^TEST\s*[–—-]/i.test(firstName);
  const subject =
    (isTest ? `${firstName} | ` : "") + "Your Signal Starter Pack is ready";
  const fromEmail = process.env.MOMENTUM_CAPTURE_FROM_EMAIL || CAPTURE_FROM_EMAIL;
  const text = [
    `Hi ${firstName},`,
    "",
    "Your Signal Starter Pack is ready.",
    "",
    "It includes five short essays on why leverage in the economy has shifted and how to build infrastructure you own.",
    "",
    "Download the Signal Starter Pack (PDF):",
    STARTER_PACK_URL,
    "",
    "If the link gives you trouble, reply to this email or write to support@beaconmomentum.com.",
    "",
    "— Beacon Momentum",
    "",
    "You received this message because you requested The Signal Starter Pack at https://beaconmomentum.com/start.",
    "Privacy Policy: https://beaconmomentum.com/privacy",
    "Support: support@beaconmomentum.com",
  ].join("\n");

  return {
    to: input.email,
    from: { email: fromEmail, name: CAPTURE_FROM_NAME },
    replyTo: "support@beaconmomentum.com",
    subject,
    text,
    html: `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#f5f1e8;color:#253537;font-family:Georgia,serif;">
    <main style="max-width:620px;margin:0 auto;padding:32px 24px;">
      <div style="background:#ffffff;border:1px solid #d8d0bf;padding:32px;">
        <p style="margin:0 0 22px;color:#17353c;font-family:Arial,sans-serif;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;">Beacon Momentum</p>
        <p style="margin:0 0 18px;font-size:17px;line-height:1.6;">Hi ${escapeHtml(firstName)},</p>
        <p style="margin:0 0 18px;font-size:17px;line-height:1.6;">Your Signal Starter Pack is ready.</p>
        <p style="margin:0 0 24px;font-size:17px;line-height:1.6;">It includes five short essays on why leverage in the economy has shifted and how to build infrastructure you own.</p>
        <p style="margin:0 0 24px;"><a href="${STARTER_PACK_URL}" style="display:inline-block;background:#17353c;color:#ffffff;padding:13px 18px;font-family:Arial,sans-serif;font-size:14px;font-weight:700;text-decoration:none;">Download the Signal Starter Pack (PDF)</a></p>
        <p style="margin:0;font-size:15px;line-height:1.6;">If the link gives you trouble, reply to this email or contact <a href="mailto:support@beaconmomentum.com" style="color:#17353c;">support@beaconmomentum.com</a>.</p>
      </div>
      <footer style="padding:20px 4px 0;color:#5d6664;font-family:Arial,sans-serif;font-size:12px;line-height:1.6;">
        <p style="margin:0 0 8px;">You received this message because you requested The Signal Starter Pack from Beacon Momentum.</p>
        <p style="margin:0;"><a href="https://beaconmomentum.com/privacy" style="color:#17353c;">Privacy Policy</a> · <a href="mailto:support@beaconmomentum.com" style="color:#17353c;">Support</a></p>
      </footer>
    </main>
  </body>
</html>`,
  };
}

export async function appendCaptureLog(
  entry: Record<string, unknown>,
  logPath = defaultCaptureLogPath(),
) {
  await mkdir(path.dirname(logPath), { recursive: true, mode: 0o700 });
  await appendFile(logPath, `${JSON.stringify(entry)}\n`, { mode: 0o600 });
}

export class CaptureDeliveryError extends Error {
  constructor(
    readonly reason:
      | "not_configured"
      | "upstream_rejected"
      | "upstream_unavailable",
  ) {
    super(reason);
  }
}

type SendGridClient = {
  setApiKey(apiKey: string): void;
  send(message: unknown): Promise<unknown>;
};

export function sendGridStatus(result: unknown): number | undefined {
  if (Array.isArray(result) && result[0] && typeof result[0] === "object") {
    const first = result[0] as { statusCode?: number };
    if (typeof first.statusCode === "number") return first.statusCode;
  }
  if (result && typeof result === "object" && "statusCode" in result) {
    const status = (result as { statusCode?: number }).statusCode;
    if (typeof status === "number") return status;
  }
  return undefined;
}

export async function deliverPublicCapture(
  input: CaptureNotice,
  options: {
    requestId: string;
    apiKey?: string;
    sendGridClient?: SendGridClient;
    logPath?: string;
    now?: string;
  } = { requestId: "" },
): Promise<{ delivered: boolean; honeypot: boolean; status?: number }> {
  const receivedAt = options.now ?? new Date().toISOString();
  const requestId = options.requestId;
  const logPath = options.logPath ?? defaultCaptureLogPath();

  if (isHoneypotTriggered(input)) {
    try {
      await appendCaptureLog(
        { requestId, event: input.event, receivedAt, honeypot: true },
        logPath,
      );
    } catch {
      console.warn("[capture] honeypot log failed", { requestId });
    }
    return { delivered: false, honeypot: true };
  }

  const { website: _unusedHoneypot, ...safeInput } = input;
  try {
    await appendCaptureLog({ requestId, receivedAt, ...safeInput }, logPath);
  } catch {
    console.warn("[capture] local log failed", { requestId });
  }

  const apiKey = options.apiKey ?? process.env.SENDGRID_API_KEY ?? "";
  if (!apiKey) throw new CaptureDeliveryError("not_configured");

  const client = options.sendGridClient ?? sgMail;
  client.setApiKey(apiKey);
  const message = buildCaptureNotification(input, requestId, receivedAt);
  try {
    const result = await client.send(message);
    const status = sendGridStatus(result);
    if (status !== undefined && (status < 200 || status >= 300)) {
      throw new CaptureDeliveryError("upstream_rejected");
    }
    if (input.event === "starter_pack_request") {
      const deliveryMessage = buildStarterPackDeliveryMessage(input);
      const deliveryResult = await client.send(deliveryMessage);
      const deliveryStatus = sendGridStatus(deliveryResult);
      if (deliveryStatus !== undefined && (deliveryStatus < 200 || deliveryStatus >= 300)) {
        throw new CaptureDeliveryError("upstream_rejected");
      }
    }
    return { delivered: true, honeypot: false, status };
  } catch (error) {
    if (error instanceof CaptureDeliveryError) throw error;
    throw new CaptureDeliveryError("upstream_unavailable");
  }
}
