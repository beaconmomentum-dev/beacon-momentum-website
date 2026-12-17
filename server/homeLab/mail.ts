import { unsubscribeHeaders } from "./unsubscribe";
import sgMail from "@sendgrid/mail";
import { CAPTURE_FROM_EMAIL, CAPTURE_FROM_NAME, CAPTURE_NOTIFY_TO } from "../captureEmail";
import { formatUsd, homeLabGoogleCalendarUrl, HOME_LAB_DEFAULT_JOIN_URL, partnerIntroductionLine, type PackageTier } from "../../shared/homeLab";
import { HOME_LAB_PACKAGES } from "../../shared/homeLab";

export const HOME_LAB_TRACKING_OFF = {
  clickTracking: { enable: false as const, enableText: false as const },
  openTracking: { enable: false as const },
};

export interface HomeLabOutboundMail {
  headers?: Record<string, string>;
  to: string | string[];
  from: { email: string; name: string };
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
  trackingSettings: typeof HOME_LAB_TRACKING_OFF;
}

export interface HomeLabMailClient {
  setApiKey(apiKey: string): void;
  send(message: HomeLabOutboundMail): Promise<unknown>;
}

/** Turns the signed unsubscribe URL in the plain text into a clickable link. */
function linkifyUnsubscribe(escaped: string): string {
  return escaped.replace(/https:\/\/beaconmomentum\.com\/home-lab-webinar\/unsubscribe\?[^\s<]+/g, (url) => `<a href="${url}">${url}</a>`);
}

function unsubscribeLines(url: string | null | undefined): string[] {
  return url ? ["Unsubscribe in one click: " + url] : ["To stop webinar emails, reply to this email and say unsubscribe."];
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>'"]/g, (character) => {
    const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" };
    return entities[character] ?? character;
  });
}

function message(input: Omit<HomeLabOutboundMail, "html" | "trackingSettings" | "from"> & { from?: HomeLabOutboundMail["from"] }): HomeLabOutboundMail {
  return {
    ...input,
    from: input.from ?? { email: CAPTURE_FROM_EMAIL, name: CAPTURE_FROM_NAME },
    html: `<pre style="font-family:Menlo,monospace;font-size:13px;white-space:pre-wrap">${linkifyUnsubscribe(escapeHtml(input.text))}</pre>`,
    trackingSettings: HOME_LAB_TRACKING_OFF,
  };
}

export function buildRegistrationAdminNotice(input: {
  email: string;
  firstName: string | null;
  question: string | null;
  fieldNotesConsent: boolean;
  partnerCode: string | null;
  tags: string[];
  requestId: string;
}): HomeLabOutboundMail {
  const lines = [
    "New home-lab webinar registration (beaconmomentum.com/home-lab-webinar).",
    "",
    `Request ID: ${input.requestId}`,
    `Email: ${input.email}`,
    `First name: ${input.firstName || "(not given)"}`,
    `Question: ${input.question || "(none)"}`,
    `Field notes consent: ${input.fieldNotesConsent ? "yes" : "no"}`,
    `Partner code: ${input.partnerCode || "(none)"}`,
    `Tags: ${input.tags.join(", ")}`,
    "",
    "A confirmation is sent to the registrant when SendGrid accepts it.",
    "Reply to this email to answer the registrant directly.",
  ];
  return message({
    to: [...CAPTURE_NOTIFY_TO],
    replyTo: input.email,
    subject: `[Beacon Momentum] Home-lab webinar registration: ${input.email}`,
    text: lines.join("\n"),
  });
}

export function buildRegistrationConfirmation(input: {
  email: string;
  firstName: string | null;
  partnerName: string | null;
  unsubscribeUrl?: string | null;
}): HomeLabOutboundMail {
  const greeting = input.firstName ? `Hello ${input.firstName},` : "Hello,";
  const lines = [
    greeting,
    "",
    "You're registered for Build a one-person business from a home lab.",
    "",
    "Thursday, January 14, 2027",
    "7:00–8:00 PM ET",
    "Free",
    "",
    "The teaching is recorded with my digital avatar and a digital version of my voice, saying words I wrote and approved. The questions at the end are live, and that's me.",
    "",
    "Page: https://beaconmomentum.com/home-lab-webinar",
    "Replay (open through January 28, 2027): https://beaconmomentum.com/home-lab-webinar/replay",
    "Add to calendar: https://beaconmomentum.com/downloads/home-lab-webinar-2027-01-14.ics",
    "",
    "Field notes only if you checked the box.",
    ...unsubscribeLines(input.unsubscribeUrl),
  ];
  if (input.partnerName) {
    lines.push("", partnerIntroductionLine(input.partnerName), "It doesn't change your price.");
  }
  lines.push("", "Bob Burr", "Beacon Momentum LLC", "support@beaconmomentum.com");
  return message({
    to: input.email,
    replyTo: CAPTURE_FROM_EMAIL,
    subject: "You're in — home-lab webinar, January 14",
    text: lines.join("\n"),
    headers: unsubscribeHeaders(input.unsubscribeUrl ?? null),
  });
}

export function buildPackReceipt(input: { email: string; packageTier: PackageTier; partnerName: string | null }): HomeLabOutboundMail {
  const pack = HOME_LAB_PACKAGES[input.packageTier];
  const lines = [
    "Your payment to Beacon Momentum LLC is recorded.",
    "",
    `Package: ${pack.name}`,
    `Amount: ${formatUsd(pack.amountCents)}`,
    "Charged once, in US dollars.",
    "",
    "Refund: 14 days from purchase, full refund, by emailing support@beaconmomentum.com and naming the Home-Lab Pack. Because The Watch is inside the pack, a pack refund also ends that Watch access.",
    "The Watch does not renew automatically unless you choose that separately.",
    "Nothing else was added. Nothing was pre-checked.",
    "",
    "This is education, not financial, legal, tax, or security advice. No income or results are promised.",
  ];
  if (input.partnerName) {
    lines.push("", `${partnerIntroductionLine(input.partnerName)} It doesn't change your price.`);
  }
  lines.push("", "Beacon Momentum LLC", "support@beaconmomentum.com");
  return message({
    to: input.email,
    replyTo: CAPTURE_FROM_EMAIL,
    subject: `Home-Lab Pack receipt — ${pack.name}`,
    text: lines.join("\n"),
  });
}

export function buildPaymentFailedNote(input: { email: string }): HomeLabOutboundMail {
  return message({
    to: input.email,
    replyTo: CAPTURE_FROM_EMAIL,
    subject: "Home-Lab Pack payment was not completed",
    text: [
      "We could not complete the Home-Lab Pack payment. You have not been charged for that attempt.",
      "",
      "You can try again at https://beaconmomentum.com/home-lab-pack",
      "Or write to support@beaconmomentum.com and name the page.",
      "",
      "Beacon Momentum LLC",
    ].join("\n"),
  });
}

export async function deliverHomeLabMail(
  mail: HomeLabOutboundMail,
  options: { apiKey?: string; client?: HomeLabMailClient } = {},
): Promise<boolean> {
  const apiKey = options.apiKey ?? process.env.SENDGRID_API_KEY ?? "";
  if (!apiKey) return false;
  const client = options.client ?? (sgMail as unknown as HomeLabMailClient);
  client.setApiKey(apiKey);
  await client.send(mail);
  return true;
}


function reminderFooter(unsubscribeUrl?: string | null): string[] {
  return [
    "",
    "Bob Burr",
    "Beacon Momentum LLC",
    "support@beaconmomentum.com",
    "",
    "You're getting this because you registered at beaconmomentum.com/home-lab-webinar.",
    ...unsubscribeLines(unsubscribeUrl),
  ];
}

export function homeLabJoinUrl(): string {
  const configured = process.env.HOME_LAB_JOIN_URL?.trim() ?? "";
  return /^https:\/\//i.test(configured) ? configured : HOME_LAB_DEFAULT_JOIN_URL;
}

export function buildDayBeforeReminder(input: { email: string; firstName: string | null; joinUrl?: string; unsubscribeUrl?: string | null }): HomeLabOutboundMail {
  const joinUrl = input.joinUrl ?? homeLabJoinUrl();
  const lines = [
    input.firstName ? "Hello " + input.firstName + "," : "Hello,",
    "",
    "A quick reminder: the home-lab webinar is tomorrow night.",
    "",
    "Build a one-person business from a home lab",
    "Thursday, January 14, 2027",
    "7:00–8:00 PM ET",
    "Free",
    "",
    "Join here: " + joinUrl,
    "Add it to your calendar: https://beaconmomentum.com/downloads/home-lab-webinar-2027-01-14.ics",
    "Google Calendar: " + homeLabGoogleCalendarUrl(),
    "",
    "The teaching is recorded with my digital avatar and a digital version of my voice, saying words I wrote and approved. The questions at the end are live, and that's me.",
    "",
    "If there's something you'd like me to answer, reply to this email with your question before we start.",
    "",
    "If tomorrow doesn't work for you, the replay stays open through January 28, 2027:",
    "https://beaconmomentum.com/home-lab-webinar/replay",
    "",
    "See you tomorrow night.",
    ...reminderFooter(input.unsubscribeUrl),
  ];
  return message({
    to: input.email,
    replyTo: CAPTURE_FROM_EMAIL,
    subject: "Tomorrow night: the home-lab webinar, 7 PM ET",
    text: lines.join("\n"),
    headers: unsubscribeHeaders(input.unsubscribeUrl ?? null),
  });
}

export function buildHourBeforeReminder(input: { email: string; firstName: string | null; joinUrl?: string; unsubscribeUrl?: string | null }): HomeLabOutboundMail {
  const joinUrl = input.joinUrl ?? homeLabJoinUrl();
  const lines = [
    input.firstName ? "Hello " + input.firstName + "," : "Hello,",
    "",
    "We start in about an hour, at 7:00 PM ET.",
    "",
    "Join here: " + joinUrl,
    "",
    "If you'd like something to write on while we go, the Lab Readiness Worksheet is here:",
    "https://beaconmomentum.com/home-lab-webinar/worksheet",
    "",
    "The teaching runs about 45 minutes. After that I'm there live for your questions.",
    "",
    "If tonight doesn't work out, no trouble. The replay stays open through January 28, 2027:",
    "https://beaconmomentum.com/home-lab-webinar/replay",
    "",
    "See you soon.",
    ...reminderFooter(input.unsubscribeUrl),
  ];
  return message({
    to: input.email,
    replyTo: CAPTURE_FROM_EMAIL,
    subject: "We start in an hour: the home-lab webinar",
    text: lines.join("\n"),
    headers: unsubscribeHeaders(input.unsubscribeUrl ?? null),
  });
}
