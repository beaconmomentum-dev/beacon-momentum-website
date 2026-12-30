import * as spanishPublicCopy from "../../shared/spanishPublicCopy";
import { buildWatchAffiliateLoginMail } from "../../server/watchAffiliate/mail";
import * as spanishCopy from "../../shared/watchWebinarSpanishCopy";
import * as spanishLegal from "../../shared/watchSpanishLegal";
import { WATCH_WEBINAR_ES_METADATA, watchSpanishMetadataFor } from "../../shared/watchWebinarSpanish";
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
    expect(getRouteMetadata("/es/the-watch/webinar").robots).toBe("index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1");
    expect(WATCH_HREFLANG_LINKS.map((link) => link.hreflang)).toEqual(["en", "es", "x-default"]);
  });

  it("indexes public Spanish pages and keeps checkout, confirmation, worksheet and partner pages unindexed", () => {
    process.env.WATCH_WEBINAR_SPANISH_ENABLED = "1";
    const index = "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";
    const sitemap = withSpanishSitemapEntry(source("client/public/sitemap.xml"));
    for (const route of ["/es", "/es/the-watch", "/es/home-lab-pack", "/es/privacy", "/es/terms", "/es/refund"]) {
      expect(watchSpanishMetadataFor(route)?.robots).toBe(index);
      expect(renderRouteMetadata(template, route)).toContain('name="robots" content="' + index + '"');
      expect(sitemap.split("<loc>https://beaconmomentum.com" + route + "</loc>")).toHaveLength(2);
    }
    for (const route of [
      "/es/the-watch/checkout",
      "/es/the-watch/confirmation",
      "/es/the-watch/webinar-checkout",
      "/es/the-watch/webinar-confirmation",
      "/es/home-lab-pack/confirmation",
      "/es/home-lab-webinar/worksheet",
      "/es/partners/watch",
    ]) {
      expect(renderRouteMetadata(template, route)).toContain('name="robots" content="noindex, follow"');
      expect(sitemap).not.toContain("<loc>https://beaconmomentum.com" + route + "</loc>");
    }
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

describe("Spanish address form and terminology", () => {
  function collect(value: unknown, out: string[] = []): string[] {
    if (typeof value === "string") out.push(value);
    else if (Array.isArray(value)) value.forEach((item) => collect(item, out));
    else if (value && typeof value === "object") Object.values(value).forEach((item) => collect(item, out));
    return out;
  }

  const checkoutLines = source("client/src/pages/TheWatchWebinarCheckoutPage.tsx").match(
    /const ES_WEBINAR_LINES = \{([\s\S]*?)\};/,
  )?.[1] ?? "";
  const all = [
    ...collect(spanishCopy),
    ...collect(spanishPublicCopy),
    spanishPublicCopy.ES_ASSESSMENT.questionOf(1, 5),
    spanishPublicCopy.ES_PARTNER_EMAIL.text("https://beaconmomentum.com/es/partners/watch?token=abc"),
    ...collect(spanishLegal),
    ...collect(WATCH_WEBINAR_ES_METADATA),
    spanishCopy.ES_WEBINAR.partnerIntro("Ana"),
    spanishCopy.ES_CHECKOUT.confirmEnrollment("$997"),
    ...Array.from(checkoutLines.matchAll(/"([^"]+)"/g), (m) => m[1]),
  ];

  const tuWords = new Set([
    "tú", "tu", "tus", "te", "ti", "contigo", "tuyo", "tuya", "tuyos", "tuyas",
    "accedes", "aceptas", "agregas", "apliques", "canceles", "comunicarte", "comunicas", "comunícate",
    "completaste", "compraste", "contigo", "crees", "das", "debes", "declaras", "dirigirte", "eliges",
    "elijas", "encuentras", "encuentres", "envías", "envíes", "escríbenos", "estás", "garantizas",
    "haces", "hacerte", "hazte", "iniciaste", "incluyas", "inscribirte", "inscríbete", "inténtalo",
    "interactúas", "mostrarte", "necesitas", "oponerte", "otorgas", "pagaste", "pasas", "permites",
    "puedes", "quieres", "recibes", "revisaste", "sigues", "suscribes", "suscribiste", "tengas",
    "conservas", "tienes", "unes", "únete", "usaste", "usas", "escribe",
    "confirma", "vuelve", "conoce", "mira", "construye",
  ]);
  const tuPhrases = [
    /(?:^|[.!?]\s+)(?:Revisa|Elige|Agrega)\b/u,
    /\b(?:Revisa|Elige)\b/u,
    /\bsi compras\b/iu, /\bcuando compras\b/iu, /\bsi cancelas\b/iu,
    /^(?:guarda|usa|incluye|ten|sigue|completa|crea)\b/iu,
    /[.!?]\s+(?:guarda|usa|incluye|ten|sigue|completa|crea|revisa|elige|agrega)\b/iu,
    /\b(?!existe\b|consiste\b|insiste\b|persiste\b|resiste\b|asiste\b|triste\b)\p{L}+(?:aste|iste)\b/iu,
  ];
  function informal(text: string): string[] {
    const words = (text.toLocaleLowerCase("es").match(/\p{L}+/gu) ?? []).filter((w) => tuWords.has(w));
    const phrases = tuPhrases.flatMap((re) => text.match(re)?.[0] ?? []);
    return [...words, ...phrases];
  }

  it("detects informal forms", () => {
    expect(informal("Hazte miembro y escribe tu nombre.")).not.toEqual([]);
  });

  it("addresses visitors as usted in every Spanish string", () => {
    expect(all.length).toBeGreaterThan(200);
    const found = all
      .map((text) => ({ text, forms: informal(text) }))
      .filter((item) => item.forms.length > 0);
    expect(found).toEqual([]);
    expect(spanishCopy.ES_WEBINAR.lead).toContain("Hágase miembro de The Watch");
    expect(WATCH_WEBINAR_ES_METADATA.checkout.description).toContain("Complete su inscripción");
  });

  it("keeps brand and platform names in English as in the approved script", () => {
    const joined = all.join("\n");
    expect(joined).not.toMatch(/Home Lab DIY|evaluación Pathfinder/);
    expect(joined).toContain("DIY Home Lab");
    expect(joined).toContain("Pathfinder Assessment");
    expect(spanishCopy.ES_WEBINAR.thumbnailAlt).toBe(
      "¿Qué hace ahora? Construya un laboratorio en casa y un negocio en marcha con IA",
    );
    expect(checkoutLines).toContain(spanishCopy.ES_WEBINAR.dfy);
    expect(checkoutLines).toContain(spanishCopy.ES_WEBINAR.annualLine);
    expect(checkoutLines).toContain(spanishCopy.ES_WEBINAR.followThroughLine);
  });
});

describe("Staged bilingual public path and partner email", () => {
  it("registers all staged /es public path routes and keeps them flag-gated", () => {
    const routes = [
      "/es",
      "/es/the-watch",
      "/es/about",
      "/es/contact",
      "/es/assessment",
      "/es/field-guides",
      "/es/home-lab-pack",
      "/es/home-lab-webinar/worksheet",
      "/es/partners/watch",
    ];
    for (const route of routes) {
      expect(isWatchSpanishRoute(route)).toBe(true);
      const indexable = ["/es", "/es/the-watch", "/es/home-lab-pack", "/es/about", "/es/contact", "/es/assessment", "/es/field-guides"].includes(route);
      expect(watchSpanishMetadataFor(route)?.robots).toBe(
        indexable ? "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" : "noindex, follow",
      );
    }
  });

  it("builds formal usted Spanish partner sign-in emails when lang is es", () => {
    const mail = buildWatchAffiliateLoginMail({
      email: "socio@ejemplo.com",
      loginUrl: "https://beaconmomentum.com/es/partners/watch?token=test123",
      lang: "es",
    });
    expect(mail.subject).toContain("Su enlace");
    expect(mail.text).toContain("usted");
    expect(mail.text).toContain("/es/partners/watch?token=test123");
  });
});
