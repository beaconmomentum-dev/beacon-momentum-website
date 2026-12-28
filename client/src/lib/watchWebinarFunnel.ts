import {
  BEACON_ANALYTICS_CONSENT_EVENT,
  getBeaconAnalyticsConsent,
  trackBeaconEvent,
} from "@/lib/beaconAnalytics";

/**
 * First-party Watch webinar funnel events. Counts are stored in self-hosted
 * Umami after a visitor allows analytics. Event properties stay limited to the
 * public path so the funnel can be read without names, emails, or payment data.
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
} as const;

export type WatchWebinarFunnelEvent =
  (typeof WATCH_WEBINAR_FUNNEL_EVENTS)[keyof typeof WATCH_WEBINAR_FUNNEL_EVENTS];

const EVENT_PATHS: Record<WatchWebinarFunnelEvent, string> = {
  watch_webinar_page_load: "/the-watch/webinar",
  watch_webinar_video_start: "/the-watch/webinar",
  watch_webinar_video_complete: "/the-watch/webinar",
  watch_webinar_offer_reach: "/the-watch/webinar",
  watch_webinar_enrollment_start: "/the-watch/webinar-checkout",
};

const pendingEvents: WatchWebinarFunnelEvent[] = [];
let consentListenerAttached = false;

function sendWatchWebinarFunnelEvent(eventName: WatchWebinarFunnelEvent): void {
  trackBeaconEvent(eventName, {
    funnel: "watch_webinar",
    path: EVENT_PATHS[eventName],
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
  for (const eventName of queued) {
    sendWatchWebinarFunnelEvent(eventName);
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

export function trackWatchWebinarFunnelEvent(eventName: WatchWebinarFunnelEvent): void {
  if (typeof window === "undefined") return;

  const consent = getBeaconAnalyticsConsent();
  if (consent === "denied") return;

  if (consent !== "granted") {
    ensureConsentListener();
    if (!pendingEvents.includes(eventName)) {
      pendingEvents.push(eventName);
    }
    return;
  }

  sendWatchWebinarFunnelEvent(eventName);
}

/** Test-only: clears held events and the consent listener between cases. */
export function resetWatchWebinarFunnelQueueForTests(): void {
  pendingEvents.length = 0;
  consentListenerAttached = false;
}
