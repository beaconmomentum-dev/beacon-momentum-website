import { useEffect, useState, type CSSProperties } from "react";
import { useLocation } from "wouter";
import {
  isSpanishWatchLocation,
  watchLanguageHref,
  WATCH_WEBINAR_CHECKOUT_EN_PATH,
  WATCH_WEBINAR_CHECKOUT_ES_PATH,
  WATCH_WEBINAR_CONFIRMATION_EN_PATH,
  WATCH_WEBINAR_CONFIRMATION_ES_PATH,
  WATCH_WEBINAR_EN_PATH,
  WATCH_WEBINAR_ES_PATH,
  WATCH_WEBINAR_SPANISH_META_NAME,
  type WatchLanguage,
} from "@shared/watchWebinarSpanish";
import { ES_SWITCH } from "@shared/watchWebinarSpanishCopy";

/** The server writes this marker only while WATCH_WEBINAR_SPANISH_ENABLED is on. */
export function isWatchSpanishEnabledInBrowser(): boolean {
  if (typeof document === "undefined") return false;
  return (
    document
      .querySelector(`meta[name="${WATCH_WEBINAR_SPANISH_META_NAME}"]`)
      ?.getAttribute("content") === "on"
  );
}

function currentSearch(): string {
  return typeof window !== "undefined" ? window.location.search : "";
}

export function watchLanguageForLocation(pathname: string, search = currentSearch()): WatchLanguage {
  return isSpanishWatchLocation(pathname, search) ? "es" : "en";
}

export function useWatchSpanishEnabled(): boolean {
  const [enabled] = useState(() => isWatchSpanishEnabledInBrowser());
  return enabled;
}

/**
 * Language for the current Watch webinar page. Always "en" while the Spanish
 * staging flag is off, so English pages behave exactly as before.
 */
export function useWatchLanguage(): WatchLanguage {
  const [location] = useLocation();
  const enabled = useWatchSpanishEnabled();
  if (!enabled) return "en";
  return watchLanguageForLocation(location);
}

/** Keeps <html lang> in step with client-side navigation. */
export function useDocumentLanguage(lang: WatchLanguage) {
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = lang;
  }, [lang]);
}

export function watchPathsFor(lang: WatchLanguage) {
  return lang === "es"
    ? {
        webinar: WATCH_WEBINAR_ES_PATH,
        checkout: WATCH_WEBINAR_CHECKOUT_ES_PATH,
        confirmation: WATCH_WEBINAR_CONFIRMATION_ES_PATH,
        privacy: "/es/privacy",
        terms: "/es/terms",
        refund: "/es/refund",
      }
    : {
        webinar: WATCH_WEBINAR_EN_PATH,
        checkout: WATCH_WEBINAR_CHECKOUT_EN_PATH,
        confirmation: WATCH_WEBINAR_CONFIRMATION_EN_PATH,
        privacy: "/privacy",
        terms: "/terms",
        refund: "/refund",
      };
}

const C = {
  deep: "#071523",
  amber: "#D4A94D",
  cream: "#F7F1E5",
  mist: "rgba(247,241,229,0.72)",
  line: "rgba(212,169,77,0.45)",
};

/**
 * Accessible English/Español switch. Two links in a labelled navigation
 * landmark; the current language has aria-current="page". Each link keeps the
 * partner ?ref= code.
 */
export default function WatchLanguageSwitch({
  lang,
  page,
  partnerCode,
}: {
  lang: WatchLanguage;
  page: "webinar" | "checkout";
  partnerCode?: string | null;
}) {
  const paths = { en: watchPathsFor("en"), es: watchPathsFor("es") };
  const search = currentSearch();
  const linkStyle = (active: boolean): CSSProperties => ({
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "44px",
    minWidth: "44px",
    padding: "0.4rem 0.85rem",
    color: active ? C.deep : C.cream,
    background: active ? C.amber : "transparent",
    textDecoration: active ? "none" : "underline",
    textUnderlineOffset: "0.2em",
    fontWeight: 700,
    fontSize: "0.85rem",
  });
  return (
    <nav
      aria-label={lang === "es" ? ES_SWITCH.label : "Language"}
      data-testid="watch-language-switch"
      style={{ display: "inline-flex", border: `1px solid ${C.line}`, borderRadius: "4px", overflow: "hidden" }}
    >
      <a
        href={watchLanguageHref(paths.en[page], search, partnerCode)}
        hrefLang="en"
        lang="en"
        aria-current={lang === "en" ? "page" : undefined}
        style={linkStyle(lang === "en")}
      >
        {ES_SWITCH.english}
      </a>
      <a
        href={watchLanguageHref(paths.es[page], search, partnerCode)}
        hrefLang="es"
        lang="es"
        aria-current={lang === "es" ? "page" : undefined}
        style={linkStyle(lang === "es")}
      >
        {ES_SWITCH.spanish}
      </a>
    </nav>
  );
}
