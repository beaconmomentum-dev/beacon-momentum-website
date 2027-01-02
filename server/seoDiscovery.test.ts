import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getRouteMetadata, renderRouteMetadata } from "../shared/routeMetadata";
import { getLegacyRule } from "../shared/legacyRedirects";
import { isKnownPublicDocumentRoute, isNotFoundDocumentRoute } from "../shared/publicRoutes";
import { SEO_CATALOG } from "../shared/seoCatalog";
import { BEACON_BUSINESS_LINE } from "../shared/businessIdentity";
import { crawlerFallbackHtml } from "../shared/pageStructuredData";

const root = path.resolve(import.meta.dirname, "..");
const source = (relativePath: string) => readFileSync(path.join(root, relativePath), "utf8");

describe("SEO and AI-discovery fixes", () => {
  it("gives published Signal articles unique titles and crawler bodies", () => {
    expect(SEO_CATALOG.articles.length).toBeGreaterThanOrEqual(100);
    const titles = new Set(SEO_CATALOG.articles.map((article) => article.title));
    expect(titles.size).toBe(SEO_CATALOG.articles.length);
    const sample = SEO_CATALOG.articles.find((article) => article.id === "3-ai-business-models-launch-this-weekend");
    expect(sample).toBeTruthy();
    expect(getRouteMetadata(sample!.path).title).toBe(sample!.title);
    expect(getRouteMetadata(sample!.path).title).not.toBe("The Signal");
    expect(crawlerFallbackHtml(sample!.path)).toContain(sample!.title);
    expect(crawlerFallbackHtml(sample!.path)?.length).toBeGreaterThan(200);
  });

  it("returns not-found metadata for unknown URLs and missing articles", () => {
    expect(isNotFoundDocumentRoute("/this-page-should-not-exist")).toBe(true);
    expect(isNotFoundDocumentRoute("/signal/not-a-real-article")).toBe(true);
    expect(getRouteMetadata("/studio").robots).toBe("noindex, nofollow");
    expect(isKnownPublicDocumentRoute("/contact")).toBe(true);
    expect(getRouteMetadata("/contact").title).toBe("Contact Beacon Momentum");
    expect(getRouteMetadata("/start").title).not.toBe("We Keep the Light. You Steer.");
    expect(getRouteMetadata("/company").title).toBe("Company Information");
    expect(getRouteMetadata("/pillar/venture").title).toBe("Beacon Venture");
  });

  it("301s retired routes named in the approved brief", () => {
    expect(getLegacyRule("/beacon-trading")).toEqual({ status: 301, location: "https://beacontrading.ai/" });
    expect(getLegacyRule("/labs")).toEqual({ status: 301, location: "https://beaconlabs.ai/" });
    expect(getLegacyRule("/guides")).toEqual({ status: 301, location: "/field-guides" });
    expect(getLegacyRule("/guides/signal-check-guide")).toEqual({ status: 301, location: "/field-guides" });
    expect(getLegacyRule("/readiness-map")).toEqual({ status: 301, location: "/ReadinessMap" });
  });

  it("keeps current Watch and pack prices in public copy", () => {
    expect(getRouteMetadata("/the-watch").title).toBe("The Watch: Annual AI Skills Membership");
    expect(getRouteMetadata("/the-watch/webinar").robots).toBeUndefined();
    expect(getRouteMetadata("/the-watch/webinar-checkout").robots).toBe("noindex, follow");
    expect(getRouteMetadata("/home-lab-pack").title).toContain("$1,197 / $1,597");
    expect(getRouteMetadata("/home-lab-webinar").title).toBe("Free Home-Lab Business Webinar, Jan 14, 2027");
    expect(source("client/public/llms.txt")).toContain("$497");
    expect(source("client/public/llms.txt")).toContain(BEACON_BUSINESS_LINE);
    expect(source("client/src/pages/Home.tsx")).not.toContain("medically retired");
    expect(source("client/src/pages/AboutPage.tsx")).not.toContain("medically retired");
    expect(source("client/src/pages/AboutPage.tsx")).toContain(BEACON_BUSINESS_LINE);
  });

  it("scopes Product and Event schema to the pages they describe", () => {
    const html = source("client/index.html");
    const home = renderRouteMetadata(html, "/");
    const watch = renderRouteMetadata(html, "/the-watch");
    const watchWebinar = renderRouteMetadata(html, "/the-watch/webinar");
    const watchWebinarCheckout = renderRouteMetadata(html, "/the-watch/webinar-checkout");
    const webinar = renderRouteMetadata(html, "/home-lab-webinar");
    const pack = renderRouteMetadata(html, "/home-lab-pack");
    const article = renderRouteMetadata(html, "/signal/a-claim-is-not-evidence");
    expect(home).toContain('"@type": "Organization"');
    expect(home).not.toContain('"@type": "Product"');
    expect(home).not.toContain('"priceValidUntil": "2026-12-31"');
    expect(watch).toContain('"@type":"Service"');
    expect(watch).toContain('"price":"997"');
    expect(watch).not.toContain('"price":"497"');
    expect(watchWebinar).toContain('content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1"');
    expect(watchWebinar).not.toContain("noindex");
    expect(watchWebinarCheckout).toContain('content="noindex, follow"');
    expect(webinar).toContain('"@type":"Event"');
    // The Home-Lab Pack is retired; its Product structured data is no longer emitted.
    expect(pack).not.toContain('"price":"1197"');
    expect(pack).not.toContain('"@type": "Product"');
    expect(article).toContain('"@type":"Article"');
    expect(article).toContain('"@type":"BreadcrumbList"');
  });

  it("lists Signal articles and empty-without-JS pages in the sitemap", () => {
    const sitemap = source("client/public/sitemap.xml");
    expect(sitemap).toContain("https://beaconmomentum.com/signal/3-ai-business-models-launch-this-weekend");
    expect(sitemap).toContain("https://beaconmomentum.com/refund");
    expect(sitemap).toContain("https://beaconmomentum.com/cookies");
    expect(sitemap).toContain("https://beaconmomentum.com/the-watch/webinar");
    expect(sitemap).not.toContain("https://beaconmomentum.com/the-watch/webinar-checkout");
    expect(sitemap).toContain("https://beaconmomentum.com/the-watch/controlled-ai-workflow-kit");
    expect(sitemap).toContain("https://beaconmomentum.com/field-notes/the-question-behind-an-ai-answer");
  });
});
