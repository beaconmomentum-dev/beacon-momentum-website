import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRouteMetadata, renderRouteMetadata } from "../../shared/routeMetadata";
import { spanishRenderedRobots, withSpanishSitemapEntry } from "../../shared/watchWebinarSpanish";

const index = "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";
const publicPages = ["/es", "/es/the-watch", "/es/home-lab-pack", "/es/privacy", "/es/terms", "/es/refund", "/es/about", "/es/contact", "/es/assessment", "/es/field-guides"];
const privatePages = [
  "/es/the-watch/checkout",
  "/es/the-watch/confirmation",
  "/es/home-lab-pack/confirmation",
  "/es/home-lab-webinar/worksheet",
  "/es/partners/watch",
  "/es/the-watch/webinar-confirmation",
];
const template = '<html lang="en"><head><title>x</title><meta name="robots" content="x" /></head><body></body></html>';

function browser(enabled: boolean) {
  vi.stubGlobal("document", {
    querySelector: () => ({ getAttribute: () => (enabled ? "on" : "off") }),
  });
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Spanish page robots", () => {
  it("serves and renders the same robots directive for enabled Spanish pages", () => {
    vi.stubEnv("WATCH_WEBINAR_SPANISH_ENABLED", "1");
    browser(true);
    for (const route of [...publicPages, ...privatePages]) {
      const expected = publicPages.includes(route) ? index : "noindex, follow";
      expect(renderRouteMetadata(template, route)).toContain(`name="robots" content="${expected}"`);
      expect(spanishRenderedRobots(route)).toBe(expected);
      expect(spanishRenderedRobots(route + "/")).toBe(expected);
    }
    for (const route of publicPages) {
      expect(getRouteMetadata(route === "/es" ? "/" : route.slice(3)).robots ?? index).toBe(index);
    }
  });

  it("leaves other routes unchanged and disabled Spanish routes unindexed", () => {
    vi.stubEnv("WATCH_WEBINAR_SPANISH_ENABLED", "1");
    browser(true);
    for (const route of ["/", "/about", "/partners/watch", "/the-watch/checkout", "/es/unknown-page",
      "/es/the-watch/webinar", "/es/the-watch/webinar-checkout", "/es/unknown"]) {
      expect(spanishRenderedRobots(route)).toBeUndefined();
    }
    vi.stubEnv("WATCH_WEBINAR_SPANISH_ENABLED", "");
    browser(false);
    for (const route of [...publicPages, ...privatePages]) {
      expect(getRouteMetadata(route).robots).toBe("noindex, nofollow");
      expect(spanishRenderedRobots(route)).toBeUndefined();
    }
  });

  it("adds only public Spanish translations whose English pages are in the sitemap", () => {
    const xml = readFileSync(path.resolve(import.meta.dirname, "../../client/public/sitemap.xml"), "utf8");
    const next = withSpanishSitemapEntry(xml);
    for (const route of publicPages) {
      const loc = `<loc>https://beaconmomentum.com${route}</loc>`;
      expect(next.split(loc)).toHaveLength(2);
    }
    for (const route of privatePages) {
      expect(next).not.toContain(`<loc>https://beaconmomentum.com${route}</loc>`);
    }
    expect(withSpanishSitemapEntry(next)).toBe(next);

    const partial = "<urlset>\n<url><loc>https://beaconmomentum.com/es/the-watch/webinar</loc></url>\n<url><loc>https://beaconmomentum.com/about</loc></url>\n</urlset>";
    const added = withSpanishSitemapEntry(partial);
    expect(added).toContain("<loc>https://beaconmomentum.com/es/about</loc>");
    expect(added).not.toContain("/es/contact");
    expect(added.split("/es/the-watch/webinar<")).toHaveLength(2);
  });

  it("links public English and Spanish pages to each other only when Spanish is enabled", () => {
    vi.stubEnv("WATCH_WEBINAR_SPANISH_ENABLED", "1");
    const pairs = [
      ["/", "/es"],
      ["/the-watch", "/es/the-watch"],
      ["/home-lab-pack", "/es/home-lab-pack"],
      ["/privacy", "/es/privacy"],
      ["/terms", "/es/terms"],
      ["/refund", "/es/refund"],
    ];
    for (const [en, es] of pairs) {
      for (const route of [en, es]) {
        const html = renderRouteMetadata(template, route);
        expect(html).toContain('hreflang="en" href="https://beaconmomentum.com' + en + '"');
        expect(html).toContain('hreflang="es" href="https://beaconmomentum.com' + es + '"');
        expect(html).toContain('hreflang="x-default" href="https://beaconmomentum.com' + en + '"');
        expect(html.split("hreflang=")).toHaveLength(4);
      }
      expect(renderRouteMetadata(template, en, undefined, { spanishEnabled: false })).not.toContain("hreflang");
    }
    for (const route of [...privatePages, "/the-watch/checkout"]) {
      expect(renderRouteMetadata(template, route)).toContain('name="robots" content="noindex, follow"');
      expect(renderRouteMetadata(template, route)).not.toContain("hreflang");
    }
  });
});
