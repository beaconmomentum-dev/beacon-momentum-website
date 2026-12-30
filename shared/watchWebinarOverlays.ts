/**
 * Timed clickable overlays for the Watch webinar players.
 *
 * The approved recordings say (about 1:22): "When I point you to a page, the
 * link will be on the screen, and you can click it." The links are painted into
 * the video, so the page lays real links over the painted URLs while that slide
 * is on screen. Only links the video shows are added.
 *
 * Times and positions were measured on the live files:
 * - English: /media/webinar/the-watch-webinar-packaged.mp4 (same bytes as
 *   watch-webinar-new-draft5-final-packaged.mp4). Slide 77 is on screen
 *   3242.56-3275.48 s; slide 100 is on screen 4144.12-4154.48 s.
 * - Spanish: /media/webinar/the-watch-webinar-es.mp4 (same size as
 *   final-es/the-watch-webinar-es.mp4). timeline.json puts slide 77 at
 *   3460.92-3498.76 s and slide 100 at 4409.96-4421.28 s; frame comparison
 *   confirms both cuts.
 * Corrected Spanish recording bf48e4b4 adds 3.96 seconds before both slides.
 * Positions are percentages of the 1920x1080 frame, measured from the painted
 * link pixels.
 */

export type WebinarOverlayLink = {
  id: string;
  /** Visible URL painted in the video; used as the link text. */
  text: string;
  href: string;
  /** Accessible name. */
  label: string;
  left: number;
  top: number;
  width: number;
  height: number;
};

export type WebinarOverlayCue = {
  id: string;
  slide: number;
  /** Seconds from the start of the recording, inclusive. */
  start: number;
  /** Seconds from the start of the recording, exclusive. */
  end: number;
  links: WebinarOverlayLink[];
};

const WATCH_URL = "https://beaconmomentum.com/the-watch";
const PRIVACY_URL = "https://beaconmomentum.com/privacy";
const COMMUNITY_URL = "https://beaconcommunity.net/";

export const EN_WEBINAR_OVERLAYS: WebinarOverlayCue[] = [
  {
    id: "en-slide-77-watch",
    slide: 77,
    start: 3242.56,
    end: 3275.48,
    links: [
      {
        id: "en-watch",
        text: "beaconmomentum.com/the-watch",
        href: WATCH_URL,
        label: "beaconmomentum.com/the-watch, the Watch page",
        left: 15.73,
        top: 81.57,
        width: 32.45,
        height: 3.8,
      },
    ],
  },
  {
    id: "en-slide-100-privacy-signin",
    slide: 100,
    start: 4144.12,
    end: 4154.48,
    links: [
      {
        id: "en-privacy",
        text: "beaconmomentum.com/privacy",
        href: PRIVACY_URL,
        label: "beaconmomentum.com/privacy, the privacy page",
        left: 11.82,
        top: 74.07,
        width: 28.44,
        height: 3.7,
      },
      {
        id: "en-community",
        text: "beaconcommunity.net/",
        href: COMMUNITY_URL,
        label: "beaconcommunity.net, member sign-in",
        left: 18.49,
        top: 79.44,
        width: 21.15,
        height: 3.7,
      },
    ],
  },
];

export const ES_WEBINAR_OVERLAYS: WebinarOverlayCue[] = [
  {
    id: "es-slide-77-watch",
    slide: 77,
    start: 3464.88,
    end: 3502.72,
    links: [
      {
        id: "es-watch",
        text: "beaconmomentum.com/the-watch",
        href: WATCH_URL,
        label: "beaconmomentum.com/the-watch, la página de The Watch",
        left: 23.7,
        top: 81.57,
        width: 32.6,
        height: 3.8,
      },
    ],
  },
  {
    id: "es-slide-100-privacy-signin",
    slide: 100,
    start: 4413.92,
    end: 4425.24,
    links: [
      {
        id: "es-privacy",
        text: "beaconmomentum.com/privacy",
        href: PRIVACY_URL,
        label: "beaconmomentum.com/privacy, la página de privacidad",
        left: 14.43,
        top: 74.07,
        width: 28.59,
        height: 3.7,
      },
      {
        id: "es-community",
        text: "beaconcommunity.net/",
        href: COMMUNITY_URL,
        label: "beaconcommunity.net, inicio de sesión de miembros",
        left: 29.64,
        top: 79.44,
        width: 21.15,
        height: 3.7,
      },
    ],
  },
];

export function webinarOverlaysFor(lang: "en" | "es"): WebinarOverlayCue[] {
  return lang === "es" ? ES_WEBINAR_OVERLAYS : EN_WEBINAR_OVERLAYS;
}

/** The cue on screen at this playback time, or null. */
export function activeWebinarOverlayCue(
  cues: WebinarOverlayCue[],
  currentTime: number,
): WebinarOverlayCue | null {
  if (!Number.isFinite(currentTime)) return null;
  return cues.find((cue) => currentTime >= cue.start && currentTime < cue.end) ?? null;
}
