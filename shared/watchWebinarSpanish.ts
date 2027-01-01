/**
 * Spanish (Mexican / Latin American) version of the Watch webinar funnel and
 * bilingual Watch member public path.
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
  "/es",
  "/es/the-watch",
  "/es/the-watch/checkout",
  "/es/the-watch/confirmation",
  "/es/about",
  "/es/contact",
  "/es/assessment",
  "/es/field-guides",
  "/es/pricing",
  "/es/pricing",
  "/es/home-lab-pack",
  "/es/home-lab-pack/confirmation",
  "/es/home-lab-webinar/worksheet",
  "/es/partners/watch",
  WATCH_WEBINAR_ES_PATH,
  WATCH_WEBINAR_CHECKOUT_ES_PATH,
  WATCH_WEBINAR_CONFIRMATION_ES_PATH,
  "/es/privacy",
  "/es/terms",
  "/es/refund",
] as const;

export const WATCH_SPANISH_ROUTE_PAIRS: ReadonlyArray<{ en: string; es: string }> = [
  { en: "/", es: "/es" },
  { en: "/the-watch", es: "/es/the-watch" },
  { en: "/the-watch/checkout", es: "/es/the-watch/checkout" },
  { en: "/the-watch/confirmation", es: "/es/the-watch/confirmation" },
  { en: "/about", es: "/es/about" },
  { en: "/contact", es: "/es/contact" },
  { en: "/assessment", es: "/es/assessment" },
  { en: "/field-guides", es: "/es/field-guides" },
  { en: "/pricing", es: "/es/pricing" },
  { en: "/home-lab-pack", es: "/es/home-lab-pack" },
  { en: "/home-lab-pack/confirmation", es: "/es/home-lab-pack/confirmation" },
  { en: "/home-lab-webinar/worksheet", es: "/es/home-lab-webinar/worksheet" },
  { en: "/partners/watch", es: "/es/partners/watch" },
  { en: WATCH_WEBINAR_EN_PATH, es: WATCH_WEBINAR_ES_PATH },
  { en: WATCH_WEBINAR_CHECKOUT_EN_PATH, es: WATCH_WEBINAR_CHECKOUT_ES_PATH },
  { en: WATCH_WEBINAR_CONFIRMATION_EN_PATH, es: WATCH_WEBINAR_CONFIRMATION_ES_PATH },
  { en: "/privacy", es: "/es/privacy" },
  { en: "/terms", es: "/es/terms" },
  { en: "/refund", es: "/es/refund" },
];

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

export function watchSpanishRoutePairFor(pathname: string): { en: string; es: string } | null {
  const path = cleanPath(pathname);
  return WATCH_SPANISH_ROUTE_PAIRS.find((pair) => pair.en === path || pair.es === path) ?? null;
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
  home: {
    title: "Beacon Momentum en español",
    description:
      "Empiece con The Watch, la práctica anual de habilidades de IA de Beacon Momentum para conservar su criterio propio.",
    robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
  },
  theWatch: {
    title: "The Watch — Membresía anual",
    description:
      "Conozca The Watch: clases en video con kits iniciales, guías de campo, Pathfinder Assessment, The Dock, Harbor Hour y The Keeper's Log.",
    robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
  },
  pricing: {
    title: "Precios — Beacon Momentum",
    description:
      "Precios vigentes de Beacon Momentum y Beacon Labs: comience gratis, consulte The Watch, el Home-Lab Pack, Full Signal Check y Working Session.",
    robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
  },
  about: {
    title: "Acerca de Beacon Momentum",
    description:
      "Conozca cómo Beacon Momentum y Bob Burr ayudan a personas y organizaciones a avanzar con IA sin perder su propio criterio.",
    robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
  },
  contact: {
    title: "Contacto — Beacon Momentum",
    description:
      "Escriba al equipo de soporte de Beacon Momentum sobre The Watch, el webinar, facturación o privacidad.",
    robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
  },
  assessment: {
    title: "Pathfinder Assessment en español",
    description:
      "Responda cinco preguntas directas para identificar en cuál de los cinco caminos de Beacon conviene empezar.",
    robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
  },
  fieldGuides: {
    title: "Guías de campo — Beacon Momentum",
    description:
      "Resumen en español de los cinco caminos de Beacon Momentum: Life, Work, Venture, Systems y Labs.",
    robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
  },
  homeLabPack: {
    title: "DIY Home Lab y construir agentes de forma segura",
    description:
      "Conozca las mejoras opcionales del webinar de The Watch: DIY Home Lab y construir agentes de forma segura.",
    robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
  },
  homeLabWorksheet: {
    title: "Hoja de trabajo del DIY Home Lab",
    description:
      "Cinco preguntas prácticas para planear su laboratorio en casa antes de comprar equipo o conectar herramientas.",
    robots: "noindex, follow",
  },
  partnersWatch: {
    title: "Portal de socios del webinar de The Watch",
    description:
      "Inicie sesión como socio aprobado de Trusted Internet Marketing para ver su enlace de referido y sus comisiones de The Watch.",
    robots: "noindex, follow",
  },
  webinar: {
    title: "Webinar de The Watch",
    description:
      "Mire el webinar de Beacon Momentum y después inscríbase en la membresía anual de The Watch, que cuesta $997 por el año.",
    image: "/images/the-watch-webinar/que-hace-ahora-1920x1080.jpg",
    robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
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
    robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
  },
  terms: {
    title: "Términos de uso",
    description: "Términos de uso del sitio web y los servicios de Beacon Momentum.",
    robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
  },
  refund: {
    title: "Política de reembolsos y cancelación",
    description:
      "Política de reembolsos, cancelación, renovación y ayuda con pagos de la membresía anual de The Watch.",
    robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
  },
} as const;

export function watchSpanishMetadataFor(pathname: string) {
  switch (cleanPath(pathname)) {
    case "/es":
      return WATCH_WEBINAR_ES_METADATA.home;
    case "/es/the-watch":
      return WATCH_WEBINAR_ES_METADATA.theWatch;
    case "/es/the-watch/checkout":
      return {
        title: "Inscripción segura en The Watch",
        description: "Complete su inscripción anual segura en The Watch.",
        robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
      };
    case "/es/the-watch/confirmation":
      return {
        title: "Confirmación de inscripción en The Watch",
        description: "Confirmación y siguientes pasos de su inscripción anual a The Watch.",
        robots: "noindex, follow",
      };
    case "/es/about":
      return WATCH_WEBINAR_ES_METADATA.about;
    case "/es/contact":
      return WATCH_WEBINAR_ES_METADATA.contact;
    case "/es/assessment":
      return WATCH_WEBINAR_ES_METADATA.assessment;
    case "/es/field-guides":
      return WATCH_WEBINAR_ES_METADATA.fieldGuides;
    case "/es/pricing":
      return WATCH_WEBINAR_ES_METADATA.pricing;
    case "/es/home-lab-pack":
      return WATCH_WEBINAR_ES_METADATA.homeLabPack;
    case "/es/home-lab-pack/confirmation":
      return {
        title: "Pago de Home-Lab Pack — Beacon Momentum",
        description: "Su pago de Home-Lab Pack fue enviado a Beacon Momentum.",
        robots: "noindex, follow",
      };
    case "/es/home-lab-webinar/worksheet":
      return WATCH_WEBINAR_ES_METADATA.homeLabWorksheet;
    case "/es/partners/watch":
      return WATCH_WEBINAR_ES_METADATA.partnersWatch;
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

const SPANISH_ROBOTS_ALIGNED_ROUTES = [
  "/es/pricing",
  "/es/about",
  "/es/contact",
  "/es/assessment",
  "/es/field-guides",
  "/es/the-watch/checkout",
  "/es/the-watch/confirmation",
  "/es/home-lab-pack",
  "/es/home-lab-pack/confirmation",
  "/es/home-lab-webinar/worksheet",
  "/es/partners/watch",
  WATCH_WEBINAR_CONFIRMATION_ES_PATH,
] as const;

/** Keeps rendered robots consistent with the server for these enabled Spanish pages. */
export function spanishRenderedRobots(pathname: string): string | undefined {
  const path = cleanPath(pathname);
  if (!(SPANISH_ROBOTS_ALIGNED_ROUTES as readonly string[]).includes(path)) return undefined;
  if (typeof document === "undefined") return undefined;
  const enabled =
    document.querySelector(`meta[name="${WATCH_WEBINAR_SPANISH_META_NAME}"]`)?.getAttribute("content") === "on";
  return enabled ? watchSpanishMetadataFor(path)?.robots : undefined;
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

/** Adds published Spanish pages to the sitemap once, only when asked. */
export function withSpanishSitemapEntry(xml: string): string {
  let entries = "";
  if (!xml.includes("<loc>https://beaconmomentum.com/es/the-watch/webinar</loc>")) {
    entries += WATCH_SITEMAP_ES_ENTRY;
  }
  if (!xml.includes("<loc>https://beaconmomentum.com/es/the-watch/checkout</loc>")) {
    entries +=
      "  <url>\n" +
      "    <loc>https://beaconmomentum.com/es/the-watch/checkout</loc>\n" +
      "    <changefreq>weekly</changefreq>\n" +
      "    <priority>0.7</priority>\n" +
      "  </url>\n";
  }
  const pairs: ReadonlyArray<[string, string]> = [
    ["/", "/es"],
    ["/the-watch", "/es/the-watch"],
    ["/pricing", "/es/pricing"],
    ["/home-lab-pack", "/es/home-lab-pack"],
    ["/about", "/es/about"],
    ["/contact", "/es/contact"],
    ["/assessment", "/es/assessment"],
    ["/field-guides", "/es/field-guides"],
    ["/privacy", "/es/privacy"],
    ["/terms", "/es/terms"],
    ["/refund", "/es/refund"],
  ];
  for (const [en, es] of pairs) {
    const english = en === "/" ? "<loc>https://beaconmomentum.com/</loc>" : "<loc>https://beaconmomentum.com" + en + "</loc>";
    const spanish = "<loc>https://beaconmomentum.com" + es + "</loc>";
    if (!xml.includes(english) || xml.includes(spanish)) continue;
    const block = Array.from(xml.matchAll(/<url>([\s\S]*?)<\/url>/g)).find((match) => match[1].includes(english));
    const changefreq = block?.[1].match(/<changefreq>(.*?)<\/changefreq>/)?.[1] ?? "monthly";
    const priority = block?.[1].match(/<priority>(.*?)<\/priority>/)?.[1];
    entries +=
      "  <url>\n    " + spanish + "\n    <changefreq>" + changefreq + "</changefreq>\n" +
      (priority ? "    <priority>" + priority + "</priority>\n" : "") +
      "  </url>\n";
  }
  if (!entries) return xml;
  return xml.replace("</urlset>", () => entries + "</urlset>");
}
