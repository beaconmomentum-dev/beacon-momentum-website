/**
 * Spanish (Mexican / Latin American) version of the Watch webinar funnel.
 *
 * Staged behind a flag. The Spanish routes, the English/Español switch, the
 * hreflang links, and the Spanish sitemap entry exist only when
 * WATCH_WEBINAR_SPANISH_ENABLED is "1" or "true" on the server. The default is
 * off, so the live site is unchanged until Bob approves turning it on.
 *
 * Address form: "usted", used consistently across pages, checkout, and policies.
 */

export const WATCH_WEBINAR_SPANISH_FLAG_ENV = "WATCH_WEBINAR_SPANISH_ENABLED";
export const WATCH_WEBINAR_SPANISH_META_NAME = "beacon-watch-spanish";

export const WATCH_WEBINAR_EN_PATH = "/the-watch/webinar";
export const WATCH_WEBINAR_ES_PATH = "/es/the-watch/webinar";
export const WATCH_WEBINAR_CHECKOUT_EN_PATH = "/the-watch/webinar-checkout";
export const WATCH_WEBINAR_CHECKOUT_ES_PATH = "/es/the-watch/webinar-checkout";
export const WATCH_WEBINAR_CONFIRMATION_EN_PATH = "/the-watch/webinar-confirmation";
export const WATCH_WEBINAR_CONFIRMATION_ES_PATH = "/es/the-watch/webinar-confirmation";

export const WATCH_SPANISH_ROUTES = [
  WATCH_WEBINAR_ES_PATH,
  WATCH_WEBINAR_CHECKOUT_ES_PATH,
  WATCH_WEBINAR_CONFIRMATION_ES_PATH,
  "/es/privacy",
  "/es/terms",
  "/es/refund",
] as const;

export type WatchLanguage = "en" | "es";

export function isWatchWebinarSpanishEnabledValue(value: string | null | undefined): boolean {
  const normalized = (value ?? "").trim().toLowerCase();
  return normalized === "1" || normalized === "true" || normalized === "yes" || normalized === "on";
}

function cleanPath(pathname: string): string {
  const path = (pathname || "/").split("?")[0].split("#")[0] || "/";
  const trimmed = path.length > 1 ? path.replace(/\/+$/, "") : path;
  return trimmed.startsWith("/") ? trimmed : "/" + trimmed;
}

export function isWatchSpanishRoute(pathname: string): boolean {
  return (WATCH_SPANISH_ROUTES as readonly string[]).includes(cleanPath(pathname));
}

/** True for any Spanish funnel page in the browser, including the query form. */
export function isSpanishWatchLocation(pathname: string, search = ""): boolean {
  const path = cleanPath(pathname);
  if (path === "/es" || path.startsWith("/es/")) return true;
  if (path === WATCH_WEBINAR_EN_PATH || path.startsWith(WATCH_WEBINAR_EN_PATH)) {
    return new URLSearchParams(search).get("lang") === "es";
  }
  return false;
}

/**
 * Builds a language link that keeps the partner ?ref= code (and any other
 * query values) while dropping a legacy lang= value.
 */
export function watchLanguageHref(path: string, search: string, partnerCode?: string | null): string {
  const params = new URLSearchParams(search);
  params.delete("lang");
  if (partnerCode && !params.get("ref")) params.set("ref", partnerCode);
  const query = params.toString();
  return query ? path + "?" + query : path;
}

export const WATCH_WEBINAR_ES_METADATA = {
  webinar: {
    title: "Webinar de The Watch",
    description:
      "Mire el webinar de Beacon Momentum y después inscríbase en la membresía anual de The Watch, que cuesta $997 por el año.",
  },
  checkout: {
    title: "Inscripción al webinar de The Watch",
    description:
      "Complete su inscripción anual a The Watch, que cuesta $997 por el año, con opciones de DIY Home Lab.",
    robots: "noindex, follow",
  },
  confirmation: {
    title: "Confirmación de inscripción al webinar de The Watch",
    description: "Confirmación y siguientes pasos de su inscripción a The Watch desde el webinar.",
    robots: "noindex, follow",
  },
  privacy: {
    title: "Aviso de privacidad",
    description: "Cómo Beacon Momentum recopila, usa y protege su información personal.",
    robots: "noindex, follow",
  },
  terms: {
    title: "Términos de uso",
    description: "Términos de uso del sitio web y los servicios de Beacon Momentum.",
    robots: "noindex, follow",
  },
  refund: {
    title: "Política de reembolsos y cancelación",
    description:
      "Política de reembolsos, cancelación, renovación y ayuda con pagos de la membresía anual de The Watch.",
    robots: "noindex, follow",
  },
} as const;

export function watchSpanishMetadataFor(pathname: string) {
  switch (cleanPath(pathname)) {
    case WATCH_WEBINAR_ES_PATH:
      return WATCH_WEBINAR_ES_METADATA.webinar;
    case WATCH_WEBINAR_CHECKOUT_ES_PATH:
      return WATCH_WEBINAR_ES_METADATA.checkout;
    case WATCH_WEBINAR_CONFIRMATION_ES_PATH:
      return WATCH_WEBINAR_ES_METADATA.confirmation;
    case "/es/privacy":
      return WATCH_WEBINAR_ES_METADATA.privacy;
    case "/es/terms":
      return WATCH_WEBINAR_ES_METADATA.terms;
    case "/es/refund":
      return WATCH_WEBINAR_ES_METADATA.refund;
    default:
      return null;
  }
}

export const WATCH_HREFLANG_LINKS = [
  { hreflang: "en", href: "https://beaconmomentum.com/the-watch/webinar" },
  { hreflang: "es", href: "https://beaconmomentum.com/es/the-watch/webinar" },
  { hreflang: "x-default", href: "https://beaconmomentum.com/the-watch/webinar" },
] as const;

export function isWatchWebinarLanguagePairPath(pathname: string): boolean {
  const path = cleanPath(pathname);
  return path === WATCH_WEBINAR_EN_PATH || path === WATCH_WEBINAR_ES_PATH;
}

export const WATCH_SITEMAP_ES_ENTRY =
  "  <url>\n    <loc>https://beaconmomentum.com/es/the-watch/webinar</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>\n";

/** Adds the Spanish webinar page to the sitemap once, only when asked. */
export function withSpanishSitemapEntry(xml: string): string {
  if (xml.includes("<loc>https://beaconmomentum.com/es/the-watch/webinar</loc>")) return xml;
  return xml.replace("</urlset>", WATCH_SITEMAP_ES_ENTRY + "</urlset>");
}
