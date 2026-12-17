/**
 * Registry for the two email-gated briefings. The Readiness Map keeps its own
 * handlers. These entries are the source for the page, the email, and the PDF route.
 */
export const BRIEFING_ATTRIBUTION =
  "Written or approved by Bob Burr, every word.";

export const BRIEFING_UPDATES_LABEL =
  "Yes, send me occasional Beacon Momentum field notes. I can unsubscribe at any time.";

export const BRIEFING_UPDATES_TAG = "briefing-updates-allowed";

export const BRIEFING_SLUGS = ["outage-plan", "define-your-freedom"] as const;

export type BriefingSlug = (typeof BRIEFING_SLUGS)[number];

export type BriefingPoint = {
  title: string;
  text: string;
};

export type BriefingDownload = {
  slug: BriefingSlug;
  title: string;
  pdfFilename: string;
  attachmentFilename: string;
  emailSubject: string;
  description: string;
  preheader: string;
  emailParagraphs: readonly string[];
  emailClosing: string;
  pagePath: string;
  downloadPath: string;
  tag: string;
  eyebrow: string;
  headline: string;
  lede: readonly string[];
  points: readonly BriefingPoint[];
  boundaries: readonly string[];
  formHeading: string;
  submitLabel: string;
  sendingLabel: string;
  successHeading: string;
};

export const BRIEFING_DOWNLOADS: Record<BriefingSlug, BriefingDownload> = {
  "outage-plan": {
    slug: "outage-plan",
    title: "The One-Page Outage Plan",
    pdfFilename: "beacon-one-page-outage-plan-20261210.pdf",
    attachmentFilename: "Beacon_One_Page_Outage_Plan.pdf",
    emailSubject: "Your One-Page Outage Plan is ready",
    description:
      "A free printable workbook for a one-page outage plan, plus the companion briefing When the Lights Blink.",
    preheader:
      "A one-page plan to print and keep, plus the companion briefing When the Lights Blink.",
    emailParagraphs: [
      "Your One-Page Outage Plan is ready.",
      "It is a workbook you can finish in about an hour. You write down two ways to reach your money, backups you own, paper copies of the critical few, what you will do if a tool you depend on is gone for a week, and one page to print and keep.",
      "The companion briefing, When the Lights Blink, follows the workbook. It is general preparedness guidance, not financial, legal, or security advice.",
    ],
    emailClosing:
      "A rough plan you can find is more useful than a perfect one you never finish.",
    pagePath: "/outage-plan",
    downloadPath: "/downloads/outage-plan",
    tag: "download-outage-plan",
    eyebrow: "Free printable workbook",
    headline: "One outage should not be able to stop your life.",
    lede: [
      "The One-Page Outage Plan is a workbook you can finish in about an hour. You end with a single page to print and keep where your household can find it.",
      "A short companion briefing, When the Lights Blink, follows the workbook. It separates what is real about AI and banking outages from what is overstated.",
      "This is general preparedness guidance, not financial, legal, or security advice for your situation.",
    ],
    points: [
      {
        title: "Two ways to reach your money",
        text: "A second bank or credit union, and enough cash at home for a few days of gas and groceries.",
      },
      {
        title: "Backups you own",
        text: "Copies of important files on a drive you control, including one copy that is not connected to the internet.",
      },
      {
        title: "Paper for the critical few",
        text: "Printed contacts, policy numbers, and medication lists for the hour the screen is dark. Not passwords, and not full account numbers.",
      },
      {
        title: "No single tool you cannot live without",
        text: "What you will do if an app, a card reader, or an AI service is gone for a week, and one page the household can actually find.",
      },
    ],
    boundaries: [
      "It does not predict that a bank, the power, or the network will fail.",
      "It is not financial, legal, or security advice, and it is not a place to write passwords or full account numbers.",
      "Requesting it does not create a membership. Field notes are sent only if you check the box.",
    ],
    formHeading: "Send the One-Page Outage Plan to my inbox.",
    submitLabel: "Send me the One-Page Outage Plan",
    sendingLabel: "Sending the One-Page Outage Plan…",
    successHeading: "Your One-Page Outage Plan is ready.",
  },
  "define-your-freedom": {
    slug: "define-your-freedom",
    title: "Define Your Freedom",
    pdfFilename: "beacon-define-your-freedom-20261210.pdf",
    attachmentFilename: "Beacon_Define_Your_Freedom.pdf",
    emailSubject: "Your Define Your Freedom briefing is ready",
    description:
      "A free briefing and one-page worksheet for naming what freedom means in numbers and days, and the next stop you can take this week.",
    preheader:
      "A short briefing and a one-page worksheet: a destination, then the next stop.",
    emailParagraphs: [
      "Your Define Your Freedom briefing is ready.",
      "It is a short briefing and a one-page worksheet. You name what you will not put up with, what free means in numbers and days, and one next stop you can take this week.",
      "It is about clarity and decisions, not financial or investment advice.",
    ],
    emailClosing:
      "You do not need the whole route. You need a destination and the next stop.",
    pagePath: "/define-your-freedom",
    downloadPath: "/downloads/define-your-freedom",
    tag: "download-define-your-freedom",
    eyebrow: "Free printable briefing",
    headline: "Working class is not a ceiling. It is training.",
    lede: [
      "Define Your Freedom is a short briefing and a one-page worksheet. It starts with a destination you can name, then one next stop.",
      "The worksheet takes about 20 minutes. You write what you will not put up with, what free means in numbers and days, and one if-then action for the next week.",
      "It is about clarity and decisions, not financial or investment advice. For decisions about your own money, talk with a qualified professional.",
    ],
    points: [
      {
        title: "A destination in numbers and days",
        text: "How much monthly income, which debts gone, how many days that are yours, and who you would spend them with.",
      },
      {
        title: "One next stop, not the whole route",
        text: "A single action for the next seven days, written as if-then and tied to a time and place you already have.",
      },
      {
        title: "Training you already have",
        text: "Mission planning, discipline, doing more with less, and rerouting under pressure. The missing piece is often a destination, not more ability.",
      },
    ],
    boundaries: [
      "It does not promise a particular income, and it is not a pitch for a program.",
      "It is not financial or investment advice.",
      "Requesting it does not create a membership. Field notes are sent only if you check the box.",
    ],
    formHeading: "Send Define Your Freedom to my inbox.",
    submitLabel: "Send me Define Your Freedom",
    sendingLabel: "Sending Define Your Freedom…",
    successHeading: "Your Define Your Freedom briefing is ready.",
  },
};

export function isBriefingSlug(value: string): value is BriefingSlug {
  return (BRIEFING_SLUGS as readonly string[]).includes(value);
}

export function tagsForBriefing(
  slug: BriefingSlug,
  updatesAllowed: boolean,
): string[] {
  const tags = [BRIEFING_DOWNLOADS[slug].tag];
  if (updatesAllowed) tags.push(BRIEFING_UPDATES_TAG);
  return tags;
}

/** Shown only after SendGrid has accepted the message. */
export function briefingDeliveryConfirmation(
  title: string,
  emailed: boolean,
): string | null {
  if (!emailed) return null;
  return `Check your email. We sent the link to download ${title}.`;
}
