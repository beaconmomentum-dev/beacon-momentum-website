import sgMail from "@sendgrid/mail";
import { unsubscribeHeaders } from "./tokens";

/** Same sender the site already uses for its webinar emails. */
export const WATCH_REPLAY_FROM = { email: "support@beaconmomentum.com", name: "Beacon Momentum" } as const;

export interface WatchReplayOutboundMail {
  headers?: Record<string, string>;
  to: string;
  from: { email: string; name: string };
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
  trackingSettings: { clickTracking: { enable: false; enableText: false }; openTracking: { enable: false } };
}

export interface WatchReplayMailClient {
  setApiKey(apiKey: string): void;
  send(message: WatchReplayOutboundMail): Promise<unknown>;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c] ?? c);
}

function linkify(escaped: string): string {
  return escaped.replace(/https:\/\/[^\s<]+/g, (url) => '<a href="' + url + '">' + url + "</a>");
}

export function buildOutboundMail(input: {
  to: string;
  subject: string;
  text: string;
  unsubscribeUrl: string;
}): WatchReplayOutboundMail {
  return {
    to: input.to,
    from: { ...WATCH_REPLAY_FROM },
    replyTo: WATCH_REPLAY_FROM.email,
    subject: input.subject,
    text: input.text,
    html:
      '<pre style="font-family:Menlo,Consolas,monospace;font-size:14px;white-space:pre-wrap;line-height:1.5">' +
      linkify(escapeHtml(input.text)) +
      "</pre>",
    headers: unsubscribeHeaders(input.unsubscribeUrl),
    trackingSettings: { clickTracking: { enable: false, enableText: false }, openTracking: { enable: false } },
  };
}

/**
 * Optional safety list for previews: when WATCH_REPLAY_ONLY_TO is set, mail
 * goes only to those addresses and is refused for anyone else.
 */
export function recipientAllowed(to: string): boolean {
  const raw = process.env.WATCH_REPLAY_ONLY_TO?.trim();
  if (!raw) return true;
  const allowed = raw.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  return allowed.includes(to.trim().toLowerCase());
}

export async function deliverWatchReplayMail(
  mail: WatchReplayOutboundMail,
  options: { apiKey?: string; client?: WatchReplayMailClient } = {},
): Promise<boolean> {
  if (!recipientAllowed(mail.to)) {
    console.warn("[Watch replay] recipient not on the preview allow-list; not sent");
    return false;
  }
  const apiKey = options.apiKey ?? process.env.SENDGRID_API_KEY ?? "";
  if (!apiKey && !options.client) return false;
  const client = options.client ?? (sgMail as unknown as WatchReplayMailClient);
  if (!options.client) client.setApiKey(apiKey);
  await client.send(mail);
  return true;
}
