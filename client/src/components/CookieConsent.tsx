import { useEffect, useLayoutEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { isSpanishWatchLocation } from "@shared/watchWebinarSpanish";
import { ES_CONSENT } from "@shared/watchWebinarSpanishCopy";
import { isWatchSpanishEnabledInBrowser } from "@/lib/watchLanguage";
import { toScrollOptions } from "@/lib/consentViewport";
import {
  getBeaconAnalyticsConsent,
  loadBeaconAnalytics,
  setBeaconAnalyticsConsent,
} from "@/lib/beaconAnalytics";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [location] = useLocation();
  const es =
    isWatchSpanishEnabledInBrowser() &&
    isSpanishWatchLocation(location, typeof window !== "undefined" ? window.location.search : "");

  useEffect(() => {
    const consent = getBeaconAnalyticsConsent();

    if (consent === "granted") {
      loadBeaconAnalytics();
      return;
    }

    if (consent === null) {
      const timer = window.setTimeout(() => setVisible(true), 900);
      return () => window.clearTimeout(timer);
    }
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const scroller = document.querySelector<HTMLElement>(".beacon-app-scroll");

    if (!visible) {
      delete root.dataset.beaconConsent;
      return;
    }

    const previousTop = window.scrollY;
    root.dataset.beaconConsent = "open";
    if (scroller) scroller.scrollTop = previousTop;

    const nativeScrollTo = window.scrollTo.bind(window);
    const nativeScroll = window.scroll.bind(window);
    const redirectScroll = (...args: unknown[]) => {
      const options = toScrollOptions(args);
      if (scroller) {
        scroller.scrollTo(options);
        return;
      }
      nativeScrollTo(options);
    };
    window.scrollTo = redirectScroll as typeof window.scrollTo;
    window.scroll = redirectScroll as typeof window.scroll;

    const forwardScroll = () => {
      window.dispatchEvent(new Event("scroll"));
    };
    scroller?.addEventListener("scroll", forwardScroll, { passive: true });

    return () => {
      scroller?.removeEventListener("scroll", forwardScroll);
      const top = scroller?.scrollTop ?? previousTop;
      window.scrollTo = nativeScrollTo;
      window.scroll = nativeScroll;
      delete root.dataset.beaconConsent;
      if (top !== 0) nativeScrollTo(0, top);
    };
  }, [visible]);

  function allowAnalytics() {
    setBeaconAnalyticsConsent("granted");
    loadBeaconAnalytics();
    setVisible(false);
  }

  function declineAnalytics() {
    setBeaconAnalyticsConsent("denied");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      className="beacon-consent-banner"
      role="dialog"
      aria-label={es ? ES_CONSENT.ariaLabel : "Analytics preference"}
      aria-live="polite"
    >
      <style>{`
        @keyframes beaconConsentSlideUp {
          from { opacity: 0; transform: translateY(1rem); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <span
        aria-hidden="true"
        style={{
          flexShrink: 0,
          width: "1.5rem",
          height: "1.5rem",
          background: "var(--beacon-teal, #2A7B7B)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "0.7rem",
          color: "#FAF8F4",
          borderRadius: "2px",
        }}
      >
        ◈
      </span>

      <p
        style={{
          flex: 1,
          fontFamily: "'Manrope', system-ui, sans-serif",
          fontWeight: 300,
          fontSize: "0.82rem",
          lineHeight: 1.6,
          color: "rgba(250,248,244,0.75)",
          margin: 0,
          minWidth: "200px",
        }}
      >
        {es
          ? ES_CONSENT.body
          : "May Beacon use privacy-respecting, self-hosted analytics to understand which public pages are useful? We do not use advertising pixels, cross-site tracking, or personal profiles."}{" "}
        <Link
          href="/cookies"
          style={{
            display: "inline-flex",
            alignItems: "center",
            minHeight: "44px",
            color: "var(--beacon-amber, #C8963E)",
            textDecoration: "none",
            fontWeight: 400,
          }}
        >
          {es ? ES_CONSENT.learnMore : "Learn how it works"}
        </Link>
      </p>

      <div style={{ display: "flex", gap: "0.625rem", flexShrink: 0 }}>
        <button
          type="button"
          onClick={declineAnalytics}
          style={{
            fontFamily: "'Manrope', system-ui, sans-serif",
            fontWeight: 400,
            fontSize: "0.78rem",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: "rgba(250,248,244,0.65)",
            background: "transparent",
            border: "1px solid rgba(250,248,244,0.25)",
            borderRadius: "2px",
            padding: "0.45rem 0.875rem",
            minHeight: "44px",
            boxSizing: "border-box",
            cursor: "pointer",
          }}
        >
          {es ? ES_CONSENT.decline : "No thanks"}
        </button>
        <button
          type="button"
          onClick={allowAnalytics}
          style={{
            fontFamily: "'Manrope', system-ui, sans-serif",
            fontWeight: 500,
            fontSize: "0.78rem",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: "var(--beacon-charcoal, #1C1C1A)",
            background: "var(--beacon-amber, #C8963E)",
            border: "1px solid var(--beacon-amber, #C8963E)",
            borderRadius: "2px",
            padding: "0.45rem 0.875rem",
            minHeight: "44px",
            boxSizing: "border-box",
            cursor: "pointer",
          }}
        >
          {es ? ES_CONSENT.allow : "Allow analytics"}
        </button>
      </div>
    </div>
  );
}
