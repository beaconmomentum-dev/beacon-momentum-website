import { trackBeaconEvent } from "@/lib/beaconAnalytics";

/**
 * First-party Watch webinar funnel events. Counts are stored in self-hosted
 * Umami after a visitor allows analytics. Event properties stay limited to the
 * public path so the funnel can be read without names, emails, or payment data.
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

export function trackWatchWebinarFunnelEvent(eventName: WatchWebinarFunnelEvent): void {
  trackBeaconEvent(eventName, {
    funnel: "watch_webinar",
    path: EVENT_PATHS[eventName],
  });
}
