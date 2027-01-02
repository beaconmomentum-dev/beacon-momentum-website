import { getFieldNote, getSignalArticle } from "./seoCatalog";
import { watchRateAt } from "./watchRate";
import { normalizePublicPath } from "./legacyRedirects";

const BEACON_SITE_URL = "https://beaconmomentum.com";

const ORG_ID = `${BEACON_SITE_URL}/#organization`;
const PERSON_ID = `${BEACON_SITE_URL}/#bob-burr`;

function scriptTag(data: unknown): string {
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}

function articleGraph(path: string, title: string, description: string, image?: string) {
  const url = `${BEACON_SITE_URL}${path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: title,
        description,
        url,
        mainEntityOfPage: url,
        author: { "@id": PERSON_ID },
        publisher: { "@id": ORG_ID },
        image: image || `${BEACON_SITE_URL}/images/home/beacon-routeboard-hero.webp`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Beacon Momentum", item: `${BEACON_SITE_URL}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: path.startsWith("/field-notes/") ? "Field Notes" : "The Signal",
            item: path.startsWith("/field-notes/")
              ? `${BEACON_SITE_URL}/field-notes`
              : `${BEACON_SITE_URL}/signal`,
          },
          { "@type": "ListItem", position: 3, name: title, item: url },
        ],
      },
    ],
  };
}

function faqGraph(questions: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function pageStructuredDataScripts(pathname: string, now?: number): string {
  const path = normalizePublicPath(pathname);
  const scripts: string[] = [];

  if (path.startsWith("/signal/")) {
    const article = getSignalArticle(path.slice("/signal/".length));
    if (article) {
      scripts.push(scriptTag(articleGraph(path, article.title, article.description, article.image)));
    }
  }

  if (path.startsWith("/field-notes/") && path !== "/field-notes/five-questions-keep-you-in-charge") {
    const note = getFieldNote(path.slice("/field-notes/".length));
    if (note) {
      scripts.push(scriptTag(articleGraph(path, note.title, note.description, note.image)));
    }
  }

  if (path === "/field-notes/five-questions-keep-you-in-charge") {
    scripts.push(
      scriptTag(
        articleGraph(
          path,
          "Five Questions That Keep You in Charge",
          "Before an AI-assisted workflow earns more responsibility, ask five questions about scope, evidence, authority, stop controls, and human ownership.",
        ),
      ),
    );
  }

  if (path === "/the-watch") {
    const rate = watchRateAt(now);
    scripts.push(
      scriptTag({
        "@context": "https://schema.org",
        "@type": "Service",
        "@id": `${BEACON_SITE_URL}/the-watch#membership`,
        name: "The Watch",
        serviceType: "Annual membership",
        url: `${BEACON_SITE_URL}/the-watch`,
        provider: { "@id": ORG_ID },
        description: rate.founding
          ? "Beacon's one annual membership: video classes with starter kits, field guides for five pathways, the Pathfinder questions, the Dock member forum, the monthly Keeper's Log, and Harbor Hour. Founding-year rate $497 per year through December 31, 2026; new enrollment $997 per year from January 1, 2027. Founding Year members who stay continuously active and paid keep the $497 renewal rate."
          : "Beacon's one annual membership: video classes with starter kits, field guides for five pathways, the Pathfinder questions, the Dock member forum, the monthly Keeper's Log, and Harbor Hour. New enrollment is $997 per year. Founding Year members who stay continuously active and paid keep the $497 renewal rate.",
        offers: {
          "@type": "Offer",
          name: rate.founding ? "The Watch, founding-year rate" : "The Watch, annual membership",
          price: rate.founding ? "497" : "997",
          priceCurrency: "USD",
          ...(rate.founding ? { priceValidUntil: "2026-12-31" } : {}),
          availability: "https://schema.org/InStock",
          url: `${BEACON_SITE_URL}/the-watch/checkout`,
        },
      }),
    );
    scripts.push(
      scriptTag(
        faqGraph([
          {
            question: "What is The Watch?",
            answer:
              "The Watch is Beacon Momentum's annual AI skills membership for adults who want practical classes, field guides, and a member practice that keeps human judgment visible.",
          },
          {
            question: "What does The Watch cost?",
            answer: rate.rateLine,
          },
          {
            question: "Who runs The Watch?",
            answer:
              "Beacon Momentum LLC, run by Bob Burr from his home AI lab in Cheshire, Massachusetts.",
          },
        ]),
      ),
    );
  }

  if (path === "/home-lab-webinar") {
    scripts.push(
      scriptTag({
        "@context": "https://schema.org",
        "@type": "Event",
        "@id": `${BEACON_SITE_URL}/home-lab-webinar#event`,
        name: "Build a one-person business from a home lab",
        url: `${BEACON_SITE_URL}/home-lab-webinar`,
        description:
          "A free one-hour Beacon Momentum webinar. Bob shows how he runs Beacon from a private AI lab in his home in Cheshire, Massachusetts.",
        startDate: "2027-01-14T19:00:00-05:00",
        endDate: "2027-01-14T20:00:00-05:00",
        eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
        eventStatus: "https://schema.org/EventScheduled",
        location: {
          "@type": "VirtualLocation",
          url: `${BEACON_SITE_URL}/home-lab-webinar`,
        },
        organizer: { "@id": ORG_ID },
        performer: { "@id": PERSON_ID },
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          name: "Free webinar seat",
          price: "0",
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          url: `${BEACON_SITE_URL}/home-lab-webinar`,
        },
      }),
    );
    scripts.push(
      scriptTag(
        faqGraph([
          {
            question: "What is the home-lab webinar?",
            answer:
              "A free one-hour Beacon Momentum webinar, Build a one-person business from a home lab, on Thursday, January 14, 2027 at 7:00 PM ET.",
          },
          {
            question: "What does it cost?",
            answer: "It is free. Replay stays open through January 28, 2027.",
          },
          {
            question: "Who runs it?",
            answer: "Bob Burr of Beacon Momentum LLC, from his home AI lab in Cheshire, Massachusetts.",
          },
        ]),
      ),
    );
  }

  if (path === "/home-lab-pack") {
    scripts.push(
      scriptTag({
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Product",
            "@id": `${BEACON_SITE_URL}/home-lab-pack#lab-starter`,
            name: "Home-Lab Pack: Lab Starter",
            url: `${BEACON_SITE_URL}/home-lab-pack`,
            description:
              "A year of The Watch, the Home-Lab Starter Guide, the Lab Readiness Worksheet, and the webinar replay. Charged once. 14-day full refund on the pack.",
            image: `${BEACON_SITE_URL}/images/home/beacon-routeboard-hero.webp`,
            brand: { "@type": "Brand", name: "Beacon Momentum" },
            offers: {
              "@type": "Offer",
              price: "1197",
              priceCurrency: "USD",
              availability: "https://schema.org/PreOrder",
              url: `${BEACON_SITE_URL}/home-lab-pack`,
              hasMerchantReturnPolicy: {
                "@type": "MerchantReturnPolicy",
                applicableCountry: "US",
                returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
                merchantReturnDays: 14,
                returnFees: "https://schema.org/FreeReturn",
              },
            },
          },
          {
            "@type": "Product",
            "@id": `${BEACON_SITE_URL}/home-lab-pack#lab-and-plan`,
            name: "Home-Lab Pack: Lab and Plan",
            url: `${BEACON_SITE_URL}/home-lab-pack`,
            description:
              "Everything in Lab Starter, plus a written 30/60/90 plan for your one-person business, reviewed by Bob. Charged once. 14-day full refund on the pack.",
            image: `${BEACON_SITE_URL}/images/home/beacon-routeboard-hero.webp`,
            brand: { "@type": "Brand", name: "Beacon Momentum" },
            offers: {
              "@type": "Offer",
              price: "1597",
              priceCurrency: "USD",
              availability: "https://schema.org/PreOrder",
              url: `${BEACON_SITE_URL}/home-lab-pack`,
              hasMerchantReturnPolicy: {
                "@type": "MerchantReturnPolicy",
                applicableCountry: "US",
                returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
                merchantReturnDays: 14,
                returnFees: "https://schema.org/FreeReturn",
              },
            },
          },
        ],
      }),
    );
    scripts.push(
      scriptTag(
        faqGraph([
          {
            question: "What is the Home-Lab Pack?",
            answer:
              "A one-person business starter from Beacon Momentum: Lab Starter at $1,197 or Lab and Plan at $1,597.",
          },
          {
            question: "When can I order?",
            answer:
              "Orders open Thursday, January 14, 2027 at 7:00 PM ET and close Thursday, January 28, 2027 at 11:59 PM ET.",
          },
          {
            question: "What is the refund?",
            answer: "14-day full refund on the pack.",
          },
        ]),
      ),
    );
  }

  return scripts.join("\n    ");
}

export function crawlerFallbackHtml(pathname: string): string | null {
  const path = normalizePublicPath(pathname);
  if (path.startsWith("/signal/")) {
    const article = getSignalArticle(path.slice("/signal/".length));
    if (!article) return null;
    return `<article data-seo-fallback="signal"><p>The Signal</p><h1>${escapeHtml(article.title)}</h1><p>${escapeHtml(article.excerpt)}</p>${article.body}</article>`;
  }
  if (path.startsWith("/field-notes/")) {
    const note = getFieldNote(path.slice("/field-notes/".length));
    if (!note) return null;
    return `<article data-seo-fallback="field-note"><p>Field Notes</p><h1>${escapeHtml(note.title)}</h1><p>${escapeHtml(note.description)}</p>${note.body}</article>`;
  }
  return null;
}

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>'"]/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#39;",
        '"': "&quot;",
      })[character] || character,
  );
}
