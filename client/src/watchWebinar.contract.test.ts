import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  WATCH_WEBINAR_ANNUAL_LINE,
  WATCH_WEBINAR_FOLLOW_THROUGH_LINE,
  WATCH_WEBINAR_PAYMENT_LINE,
} from "../../shared/watchWebinarOffer";
import { isKnownPublicDocumentRoute } from "../../shared/publicRoutes";

const root = path.resolve(import.meta.dirname, "../..");
const source = (relativePath: string) => readFileSync(path.join(root, relativePath), "utf8");

describe("Watch webinar routes and copy", () => {
  it("registers webinar routes without changing the founding checkout path", () => {
    expect(isKnownPublicDocumentRoute("/the-watch/webinar")).toBe(true);
    expect(isKnownPublicDocumentRoute("/the-watch/webinar-checkout")).toBe(true);
    expect(isKnownPublicDocumentRoute("/the-watch/webinar-confirmation")).toBe(true);
    expect(isKnownPublicDocumentRoute("/partners/watch")).toBe(true);
    expect(source("client/src/App.tsx")).toContain('path="/partners/watch"');
    expect(source("client/src/App.tsx")).toContain('path="/the-watch/checkout"');
    expect(source("client/src/pages/TheWatchCheckoutPage.tsx")).toContain("watchRateAt()");
    // Jan 2, 2027: the top-nav and footer "Free Webinar" links point to the Watch webinar.
    expect(source("client/src/components/SharedNav.tsx")).toContain('{ label: "Free Webinar", href: "/the-watch/webinar" }');
    expect(source("client/src/components/SharedNav.tsx")).not.toContain("/home-lab-webinar");
    expect(source("client/src/components/SharedFooter.tsx")).toContain('{ label: "Free Webinar", href: "/the-watch/webinar" }');
    expect(source("client/src/components/SharedFooter.tsx")).not.toContain("/home-lab-webinar");
    expect(source("client/src/pages/TheWatchPage.tsx")).toContain('href="/the-watch/webinar"');
    expect(source("client/public/sitemap.xml")).toContain("https://beaconmomentum.com/the-watch/webinar");
    expect(source("client/public/sitemap.xml")).not.toContain("https://beaconmomentum.com/the-watch/webinar-checkout");
    expect(source("scripts/generate-seo-catalog.mjs")).toContain("https://beaconmomentum.com/the-watch/webinar");
    expect(source("scripts/generate-seo-catalog.mjs")).not.toContain("https://beaconmomentum.com/the-watch/webinar-checkout");
  });

  it("makes the webinar page indexable and keeps checkout noindex", () => {
    const webinar = source("client/src/pages/TheWatchWebinarPage.tsx");
    const checkout = source("client/src/pages/TheWatchWebinarCheckoutPage.tsx");
    const metadata = source("shared/routeMetadata.ts");

    expect(webinar).not.toContain('robots: "noindex, follow"');
    expect(checkout).toContain('robots: "noindex, follow"');
    expect(metadata).toContain(`"/the-watch/webinar": {
    title: "The Watch Webinar",
    description:
      WATCH_WEBINAR_EN_DESCRIPTION,
  }`);
    expect(metadata).toContain(`"/the-watch/webinar-checkout": {
    title: "The Watch Webinar Enrollment",
    description:
      "Complete annual Watch enrollment at $997 for the year, with optional DIY Home Lab builds.",
    robots: "noindex, follow",
  }`);
  });

  it("records the Watch webinar funnel with first-party analytics only", () => {
    const webinar = source("client/src/pages/TheWatchWebinarPage.tsx");
    const checkout = source("client/src/pages/TheWatchWebinarCheckoutPage.tsx");
    const funnel = source("client/src/lib/watchWebinarFunnel.ts");
    const docs = source("ops/watch-webinar-funnel.md");

    expect(funnel).toContain("watch_webinar_page_load");
    expect(funnel).toContain("watch_webinar_video_start");
    expect(funnel).toContain("watch_webinar_video_complete");
    expect(funnel).toContain("watch_webinar_enrollment_start");
    expect(webinar).toContain("WATCH_WEBINAR_FUNNEL_EVENTS.pageLoad");
    expect(webinar).toContain("WATCH_WEBINAR_FUNNEL_EVENTS.videoStart");
    expect(webinar).toContain("WATCH_WEBINAR_FUNNEL_EVENTS.videoComplete");
    expect(webinar).toContain("onEnded");
    expect(checkout).toContain("WATCH_WEBINAR_FUNNEL_EVENTS.enrollmentStart");
    expect(checkout).toContain("if (testMode || enrollmentStartSent.current) return;");
    expect(webinar).not.toContain("googletagmanager");
    expect(checkout).not.toContain("facebook.net");
    expect(docs).toContain("https://beaconmomentum.com/umami/login");
    expect(docs).toContain("watch_webinar_page_load");
    expect(funnel).toContain("pendingEvents");
    expect(funnel).toContain("BEACON_ANALYTICS_CONSENT_EVENT");
  });

  it("keeps the required payment wording and never shows the founding $497 rate", () => {
    const checkout = source("client/src/pages/TheWatchWebinarCheckoutPage.tsx");
    const webinar = source("client/src/pages/TheWatchWebinarPage.tsx");
    for (const page of [checkout, webinar]) {
      expect(page).toContain("WATCH_WEBINAR_PAYMENT_LINE");
      expect(page).toContain("WATCH_WEBINAR_ANNUAL_LINE");
      expect(page).toContain("WATCH_WEBINAR_FOLLOW_THROUGH_LINE");
      expect(page).not.toContain("$497");
      expect(page).not.toContain("fraud");
    }
    expect(WATCH_WEBINAR_PAYMENT_LINE).toBe(
      "We take Apple Pay, Google Pay, and all major credit cards. We do not offer financing. We are not a bank.",
    );
    expect(WATCH_WEBINAR_ANNUAL_LINE).toBe(
      "This is an annual membership. Once you join, everything is open, with no waiting and no drip feed. We do not offer monthly or quarterly plans.",
    );
    expect(WATCH_WEBINAR_FOLLOW_THROUGH_LINE).toBe(
      "We provide the roadmap and a proven path forward. Without your follow-through, there is no guarantee.",
    );
    expect(checkout).toContain("total $1,497");
    expect(checkout).toContain("total $1,997");
    expect(source("shared/watchWebinarOffer.ts")).toContain("$2,497");
    expect(checkout).toContain("PaymentElement");
    expect(checkout).toContain('wallets: { applePay: "auto", googlePay: "auto", link: "never" }');
    expect(checkout).not.toContain("checkout.stripe.com");
    expect(source("client/src/pages/TheWatchCheckoutPage.tsx")).toContain('wallets: { applePay: "auto", googlePay: "auto", link: "never" }');
  });

  it("plays a configured packaged video URL and keeps the file out of the repo", () => {
    const webinar = source("client/src/pages/TheWatchWebinarPage.tsx");
    expect(webinar).toContain("videoUrl");
    expect(webinar).toContain("<video");
    expect(webinar).toContain("/images/the-watch-webinar/what-do-you-do-now-1280x720.jpg");
    expect(webinar).not.toContain("beacon-routeboard-watch.webp");
    expect(webinar).not.toContain("once its video URL is configured");
    expect(webinar).toContain("Become a Watch member at $997 for the year.");
    expect(webinar).not.toContain("if the work is useful to you");
    expect(source(".env.example")).toContain("WATCH_WEBINAR_VIDEO_URL");
    expect(source("server/payment/watchWebhook.ts")).toContain("purchaseTier");
    expect(source("server/payment/paymentNotificationOutbox.ts")).toContain("purchaseTier");
    expect(source("drizzle/schema.ts")).toContain('purchaseTier: varchar("purchaseTier"');
  });
});
