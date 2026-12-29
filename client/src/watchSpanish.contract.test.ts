import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  isWatchSpanishRoute,
  isSpanishWatchLocation,
  watchLanguageHref,
  withSpanishSitemapEntry,
  WATCH_HREFLANG_LINKS,
} from "../../shared/watchWebinarSpanish";
import { isKnownPublicDocumentRoute } from "../../shared/publicRoutes";
import { getRouteMetadata, renderRouteMetadata } from "../../shared/routeMetadata";
import { spanishCheckoutError, ES_CHECKOUT, ES_WEBINAR } from "../../shared/watchWebinarSpanishCopy";
import { watchFunnelLanguageFromLocation } from "./lib/watchWebinarFunnel";

const root = path.resolve(import.meta.dirname, "../..");
const source = (relativePath: string) => readFileSync(path.join(root, relativePath), "utf8");
const template = '<!doctype html><html lang="en"><head><title>x</title><meta name="description" content="x" /><meta name="robots" content="x" /><meta property="og:locale" content="en_US" /><link rel="canonical" href="https://beaconmomentum.com/" /></head><body><div id="root"></div></body></html>';

const previousFlag = process.env.WATCH_WEBINAR_SPANISH_ENABLED;
afterEach(() => {
  if (previousFlag === undefined) delete process.env.WATCH_WEBINAR_SPANISH_ENABLED;
  else process.env.WATCH_WEBINAR_SPANISH_ENABLED = previousFlag;
});

describe("Spanish Watch webinar staging flag", () => {
  it("keeps Spanish routes unknown and the HTML unchanged while the flag is off", () => {
    delete process.env.WATCH_WEBINAR_SPANISH_ENABLED;
    expect(isKnownPublicDocumentRoute("/es/the-watch/webinar")).toBe(false);
    expect(isKnownPublicDocumentRoute("/es/the-watch/webinar-checkout")).toBe(false);
    expect(isKnownPublicDocumentRoute("/es/privacy")).toBe(false);
    const html = renderRouteMetadata(template, "/the-watch/webinar");
    expect(html).not.toContain("beacon-watch-spanish");
    expect(html).not.toContain("hreflang");
    expect(html).toContain('<html lang="en">');
  });

  it("serves Spanish routes, hreflang, and lang=es only while the flag is on", () => {
    process.env.WATCH_WEBINAR_SPANISH_ENABLED = "1";
    expect(isKnownPublicDocumentRoute("/es/the-watch/webinar")).toBe(true);
    expect(isKnownPublicDocumentRoute("/es/the-watch/webinar-checkout")).toBe(true);
    expect(isKnownPublicDocumentRoute("/es/privacy")).toBe(true);

    const english = renderRouteMetadata(template, "/the-watch/webinar");
    const spanish = renderRouteMetadata(template, "/es/the-watch/webinar");
    for (const html of [english, spanish]) {
      expect(html).toContain('hreflang="en" href="https://beaconmomentum.com/the-watch/webinar"');
      expect(html).toContain('hreflang="es" href="https://beaconmomentum.com/es/the-watch/webinar"');
      expect(html).toContain('hreflang="x-default" href="https://beaconmomentum.com/the-watch/webinar"');
    }
    expect(spanish).toContain('<html lang="es">');
    expect(spanish).toContain('content="es_MX"');
    expect(spanish).toContain("<title>Webinar de The Watch — Beacon Momentum</title>");
    expect(spanish).toContain('rel="canonical" href="https://beaconmomentum.com/es/the-watch/webinar"');
    expect(english).toContain('<html lang="en">');

    const checkout = renderRouteMetadata(template, "/es/the-watch/webinar-checkout");
    expect(checkout).toContain('name="robots" content="noindex, follow"');
    expect(checkout).not.toContain("hreflang");
    expect(getRouteMetadata("/es/the-watch/webinar").robots).toBeUndefined();
    expect(WATCH_HREFLANG_LINKS.map((link) => link.hreflang)).toEqual(["en", "es", "x-default"]);
  });

  it("adds the Spanish webinar page to the sitemap but never the Spanish checkout", () => {
    const xml = source("client/public/sitemap.xml");
    const next = withSpanishSitemapEntry(xml);
    expect(next).toContain("<loc>https://beaconmomentum.com/es/the-watch/webinar</loc>");
    expect(next).not.toContain("webinar-checkout");
    expect(withSpanishSitemapEntry(next)).toBe(next);
    expect(xml).not.toContain("/es/the-watch/webinar");
  });
});

describe("Spanish language links and partner codes", () => {
  it("keeps ?ref= through the switch and drops only lang", () => {
    expect(watchLanguageHref("/es/the-watch/webinar", "?ref=PARTNER1")).toBe("/es/the-watch/webinar?ref=PARTNER1");
    expect(watchLanguageHref("/the-watch/webinar", "?lang=es&ref=PARTNER1")).toBe("/the-watch/webinar?ref=PARTNER1");
    expect(watchLanguageHref("/es/the-watch/webinar-checkout", "", "STORED")).toBe("/es/the-watch/webinar-checkout?ref=STORED");
    expect(watchLanguageHref("/es/the-watch/webinar", "?ref=URL", "STORED")).toBe("/es/the-watch/webinar?ref=URL");
  });

  it("recognizes Spanish locations", () => {
    expect(isWatchSpanishRoute("/es/the-watch/webinar/")).toBe(true);
    expect(isWatchSpanishRoute("/the-watch/webinar")).toBe(false);
    expect(isSpanishWatchLocation("/es/the-watch/webinar-checkout")).toBe(true);
    expect(isSpanishWatchLocation("/the-watch/webinar", "?lang=es")).toBe(true);
    expect(isSpanishWatchLocation("/the-watch/webinar", "")).toBe(false);
  });

  it("carries the partner code from the Spanish webinar to the Spanish checkout", () => {
    const webinar = source("client/src/pages/TheWatchWebinarPage.tsx");
    expect(webinar).toContain("paths.checkout}?ref=${encodeURIComponent(partnerCode)}");
    const checkout = source("client/src/pages/TheWatchWebinarCheckoutPage.tsx");
    expect(checkout).toContain("refCode: captureWatchPartnerRefFromLocation() ?? undefined");
    expect(checkout).toContain('locale: "es" as const');
    expect(checkout).toContain("PaymentElement");
    expect(checkout).not.toContain("checkout.stripe.com");
  });
});

describe("Spanish copy and funnel language", () => {
  it("keeps the same prices in Spanish", () => {
    const all = JSON.stringify({ ES_WEBINAR, ES_CHECKOUT });
    for (const price of ["$997", "$1,497", "$1,997", "$2,497"]) expect(all).toContain(price);
    expect(all).not.toContain("$497");
  });

  it("translates server checkout errors", () => {
    expect(spanishCheckoutError("We could not prepare secure payment entry. Please try again.")).toBe(ES_CHECKOUT.prepareFailed);
    expect(spanishCheckoutError("This build option is not configured yet. Please contact support@beaconmomentum.com.")).toBe(ES_CHECKOUT.buildNotConfigured);
  });

  it("tags funnel events with the page language only when Spanish is enabled", () => {
    expect(watchFunnelLanguageFromLocation("/es/the-watch/webinar", "")).toBe("en");
    const funnel = source("client/src/lib/watchWebinarFunnel.ts");
    expect(funnel).toContain("lang,");
  });

  it("links every Spanish page to a Spanish privacy page", () => {
    expect(source("client/src/pages/TheWatchWebinarPage.tsx")).toContain('href="/es/privacy"');
    expect(source("client/src/components/SharedFooter.tsx")).toContain('"/es" + href');
    expect(source("client/src/pages/WatchSpanishLegalPages.tsx")).toContain('href="/es/privacy"');
  });
});
