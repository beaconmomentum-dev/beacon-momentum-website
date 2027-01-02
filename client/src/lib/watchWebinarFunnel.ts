import {
  BEACON_ANALYTICS_CONSENT_EVENT,
  getBeaconAnalyticsConsent,
  trackBeaconEvent,
} from "@/lib/beaconAnalytics";

/**
 * First-party Watch webinar funnel events. Counts are stored in self-hosted
 * Umami after a visitor allows analytics. Event properties stay limited to the
 * public path and the page language (lang: "en" or "es") so the funnel can be
 * read without names, emails, or payment data.
 *
 * A first-time visitor has no saved choice when the page loads. Funnel events
 * that happen before that choice are held for the current visit and sent only
 * if the visitor later allows analytics. A decline drops the held events.
 */
export const WATCH_WEBINAR_FUNNEL_EVENTS = {
  pageLoad: "watch_webinar_page_load",
  videoStart: "watch_webinar_video_start",
  videoComplete: "watch_webinar_video_complete",
  offerReach: "watch_webinar_offer_reach",
  enrollmentStart: "watch_webinar_enrollment_start",
  emailCapture: "watch_webinar_email_capture",
} as const;

export type WatchWebinarFunnelEvent =
  (typeof WATCH_WEBINAR_FUNNEL_EVENTS)[keyof typeof WATCH_WEBINAR_FUNNEL_EVENTS];

const EVENT_PATHS: Record<WatchWebinarFunnelEvent, string> = {
  watch_webinar_page_load: "/the-watch/webinar",
  watch_webinar_video_start: "/the-watch/webinar",
  watch_webinar_video_complete: "/the-watch/webinar",
  watch_webinar_offer_reach: "/the-watch/webinar",
  watch_webinar_enrollment_start: "/the-watch/webinar-checkout",
  watch_webinar_email_capture: "/the-watch/webinar",
};

type PendingWatchWebinarFunnelEvent = {
  eventName: WatchWebinarFunnelEvent;
  lang: WatchFunnelLanguage;
};

export type WatchFunnelLanguage = "en" | "es";

const pendingEvents: PendingWatchWebinarFunnelEvent[] = [];
let consentListenerAttached = false;

/** Language of the page that recorded the event: "es" on the Spanish funnel. */
export function watchFunnelLanguageFromLocation(
  pathname = typeof window !== "undefined" ? window.location.pathname : "/",
  search = typeof window !== "undefined" ? window.location.search : "",
): WatchFunnelLanguage {
  // While the Spanish staging flag is off, every event is English.
  const spanishOn =
    typeof document !== "undefined" &&
    document.querySelector?.('meta[name="beacon-watch-spanish"]')?.getAttribute("content") === "on";
  if (!spanishOn) return "en";
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/es" || path.startsWith("/es/")) return "es";
  if (path.startsWith("/the-watch/webinar") && new URLSearchParams(search).get("lang") === "es") {
    return "es";
  }
  return "en";
}

function sendWatchWebinarFunnelEvent(
  eventName: WatchWebinarFunnelEvent,
  lang: WatchFunnelLanguage,
): void {
  trackBeaconEvent(eventName, {
    funnel: "watch_webinar",
    path: EVENT_PATHS[eventName],
    lang,
  });
}

function flushPendingWatchWebinarFunnelEvents(): void {
  const consent = getBeaconAnalyticsConsent();
  if (consent === "denied") {
    pendingEvents.length = 0;
    return;
  }
  if (consent !== "granted") return;

  const queued = pendingEvents.splice(0, pendingEvents.length);
  for (const { eventName, lang } of queued) {
    sendWatchWebinarFunnelEvent(eventName, lang);
  }
}

function ensureConsentListener(): void {
  if (consentListenerAttached || typeof window === "undefined") return;
  consentListenerAttached = true;
  window.addEventListener(
    BEACON_ANALYTICS_CONSENT_EVENT,
    flushPendingWatchWebinarFunnelEvents,
  );
}

export function trackWatchWebinarFunnelEvent(
  eventName: WatchWebinarFunnelEvent,
  lang: WatchFunnelLanguage = watchFunnelLanguageFromLocation(),
): void {
  if (typeof window === "undefined") return;

  const consent = getBeaconAnalyticsConsent();
  if (consent === "denied") return;

  if (consent !== "granted") {
    ensureConsentListener();
    if (!pendingEvents.some((pending) => pending.eventName === eventName)) {
      pendingEvents.push({ eventName, lang });
    }
    return;
  }

  sendWatchWebinarFunnelEvent(eventName, lang);
}

/** Test-only: clears held events and the consent listener between cases. */
export function resetWatchWebinarFunnelQueueForTests(): void {
  pendingEvents.length = 0;
  consentListenerAttached = false;
}
