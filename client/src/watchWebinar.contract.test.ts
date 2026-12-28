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
    expect(source("client/src/components/SharedNav.tsx")).not.toContain("/the-watch/webinar");
    expect(source("client/public/sitemap.xml")).not.toContain("/the-watch/webinar");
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
    expect(source("client/src/pages/TheWatchCheckoutPage.tsx")).not.toContain('link: "never"');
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
