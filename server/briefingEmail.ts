import sgMail from "@sendgrid/mail";
import {
  BRIEFING_ATTRIBUTION,
  BRIEFING_DOWNLOADS,
  type BriefingDownload,
  type BriefingSlug,
} from "../shared/briefingDownloads";

const SITE = "https://beaconmomentum.com";
export const BRIEFING_FROM_EMAIL = "support@beaconmomentum.com";
export const BRIEFING_FROM_NAME = "Beacon Momentum";
export const BRIEFING_REPLY_TO = "support@beaconmomentum.com";

type DeliveryInput = {
  email: string;
  firstName?: string;
};

type SendGridClient = {
  setApiKey(apiKey: string): void;
  send(message: {
    to: string;
    from: { email: string; name: string };
    replyTo: string;
    subject: string;
    text: string;
    html: string;
  }): Promise<unknown>;
};

type DeliveryOptions = {
  apiKey?: string;
  fromEmail?: string;
  fromName?: string;
  sendGridClient?: SendGridClient;
};

export function briefingDownloadUrl(download: BriefingDownload) {
  return `${SITE}${download.downloadPath}`;
}

export function buildBriefingDeliveryMessage(
  slug: BriefingSlug,
  input: DeliveryInput,
  options: Pick<DeliveryOptions, "fromEmail" | "fromName"> = {},
) {
  const download = BRIEFING_DOWNLOADS[slug];
  const firstName = input.firstName?.trim() || "there";
  const fromEmail = options.fromEmail || BRIEFING_FROM_EMAIL;
  const fromName = options.fromName || BRIEFING_FROM_NAME;
  const url = briefingDownloadUrl(download);
  const text = [
    `Hi ${firstName},`,
    "",
    ...download.emailParagraphs.flatMap((paragraph) => [paragraph, ""]),
    `Download ${download.title} (PDF):`,
    url,
    "",
    download.emailClosing,
    "",
    "If the link gives you trouble, reply to this email or contact support@beaconmomentum.com.",
    "",
    "— Beacon Momentum",
    "",
    BRIEFING_ATTRIBUTION,
    "",
    `You received this message because you requested ${download.title} from Beacon Momentum.`,
    "Privacy Policy: https://beaconmomentum.com/privacy",
    "Support: support@beaconmomentum.com",
  ].join("\n");

  const paragraphs = download.emailParagraphs
    .map(
      (paragraph) =>
        `<p style="margin:0 0 18px;font-size:17px;line-height:1.6;">${escapeHtml(paragraph)}</p>`,
    )
    .join("\n        ");

  return {
    to: input.email,
    from: { email: fromEmail, name: fromName },
    replyTo: BRIEFING_REPLY_TO,
    subject: download.emailSubject,
    text,
    html: `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#f5f1e8;color:#253537;font-family:Georgia,serif;">
    <span style="display:none!important;visibility:hidden;opacity:0;color:transparent;height:0;width:0;">${escapeHtml(download.preheader)}</span>
    <main style="max-width:620px;margin:0 auto;padding:32px 24px;">
      <div style="background:#ffffff;border:1px solid #d8d0bf;padding:32px;">
        <p style="margin:0 0 22px;color:#17353c;font-family:Arial,sans-serif;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;">Beacon Momentum</p>
        <p style="margin:0 0 18px;font-size:17px;line-height:1.6;">Hi ${escapeHtml(firstName)},</p>
        ${paragraphs}
        <p style="margin:0 0 24px;"><a href="${url}" style="display:inline-block;background:#17353c;color:#ffffff;padding:13px 18px;font-family:Arial,sans-serif;font-size:14px;font-weight:700;text-decoration:none;">Download ${escapeHtml(download.title)} (PDF)</a></p>
        <p style="margin:0 0 18px;font-size:17px;line-height:1.6;">${escapeHtml(download.emailClosing)}</p>
        <p style="margin:0;font-size:15px;line-height:1.6;">If the link gives you trouble, reply to this email or contact <a href="mailto:support@beaconmomentum.com" style="color:#17353c;">support@beaconmomentum.com</a>.</p>
      </div>
      <footer style="padding:20px 4px 0;color:#5d6664;font-family:Arial,sans-serif;font-size:12px;line-height:1.6;">
        <p style="margin:0 0 8px;">${escapeHtml(BRIEFING_ATTRIBUTION)}</p>
        <p style="margin:0 0 8px;">You received this message because you requested ${escapeHtml(download.title)} from Beacon Momentum.</p>
        <p style="margin:0;"><a href="https://beaconmomentum.com/privacy" style="color:#17353c;">Privacy Policy</a> · <a href="mailto:support@beaconmomentum.com" style="color:#17353c;">Support</a></p>
      </footer>
    </main>
  </body>
</html>`,
  };
}

export async function sendBriefingDelivery(
  slug: BriefingSlug,
  input: DeliveryInput,
  options: DeliveryOptions = {},
): Promise<void> {
  const apiKey = options.apiKey ?? process.env.SENDGRID_API_KEY ?? "";
  if (!apiKey) throw new Error("sendgrid_not_configured");

  const client = options.sendGridClient ?? sgMail;
  client.setApiKey(apiKey);
  await client.send(buildBriefingDeliveryMessage(slug, input, options));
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
