import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  BEACON_ANALYTICS_CONSENT_KEY,
  setBeaconAnalyticsConsent,
} from "./beaconAnalytics";
import {
  resetWatchWebinarFunnelQueueForTests,
  trackWatchWebinarFunnelEvent,
  WATCH_WEBINAR_FUNNEL_EVENTS,
} from "./watchWebinarFunnel";

const repoRoot = path.resolve(import.meta.dirname, "../../..");
const source = (relativePath: string) =>
  readFileSync(path.join(repoRoot, relativePath), "utf8");

type TrackCall = [string, Record<string, string> | undefined];

function installBrowser() {
  const store = new Map<string, string>();
  const listeners = new Map<string, Set<EventListenerOrEventListenerObject>>();
  const track = vi.fn();

  const localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };

  const addListener = (
    type: string,
    listener: EventListenerOrEventListenerObject,
  ) => {
    const bucket = listeners.get(type) ?? new Set();
    bucket.add(listener);
    listeners.set(type, bucket);
  };

  const removeListener = (
    type: string,
    listener: EventListenerOrEventListenerObject,
  ) => {
    listeners.get(type)?.delete(listener);
  };

  const dispatch = (event: Event) => {
    for (const listener of listeners.get(event.type) ?? []) {
      if (typeof listener === "function") listener(event);
      else listener.handleEvent(event);
    }
    return true;
  };

  const fakeWindow = {
    localStorage,
    location: {
      hostname: "beaconmomentum.com",
      origin: "https://beaconmomentum.com",
    },
    umami: { track },
    addEventListener: addListener,
    removeEventListener: removeListener,
    dispatchEvent: dispatch,
  };

  Object.defineProperty(globalThis, "window", {
    configurable: true,
    writable: true,
    value: fakeWindow,
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    writable: true,
    value: {
      getElementById: () => null,
      createElement: () => ({ dataset: {} }),
      head: { appendChild: () => undefined },
    },
  });
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    writable: true,
    value: localStorage,
  });

  return { track, store };
}

describe("Watch webinar first-party funnel", () => {
  beforeEach(() => {
    installBrowser();
    resetWatchWebinarFunnelQueueForTests();
  });

  afterEach(() => {
    resetWatchWebinarFunnelQueueForTests();
    Reflect.deleteProperty(globalThis, "window");
    Reflect.deleteProperty(globalThis, "document");
    Reflect.deleteProperty(globalThis, "localStorage");
  });

  it("uses bounded event names and does not send personal data fields", () => {
    expect(WATCH_WEBINAR_FUNNEL_EVENTS).toEqual({
      pageLoad: "watch_webinar_page_load",
      videoStart: "watch_webinar_video_start",
      videoComplete: "watch_webinar_video_complete",
      offerReach: "watch_webinar_offer_reach",
      enrollmentStart: "watch_webinar_enrollment_start",
      emailCapture: "watch_webinar_email_capture",
    });

    const funnel = source("client/src/lib/watchWebinarFunnel.ts");
    expect(funnel).toContain('funnel: "watch_webinar"');
    expect(funnel).toContain("path: EVENT_PATHS[eventName]");
    expect(funnel).not.toContain("email:");
    expect(funnel).not.toContain("name:");
    expect(source("client/src/lib/beaconAnalytics.ts")).toContain(
      'getBeaconAnalyticsConsent() !== "granted"',
    );
  });

  it("records funnel events that happened before a first-time visitor allows analytics", () => {
    const { track } = installBrowser();
    resetWatchWebinarFunnelQueueForTests();

    expect(window.localStorage.getItem(BEACON_ANALYTICS_CONSENT_KEY)).toBeNull();

    trackWatchWebinarFunnelEvent(WATCH_WEBINAR_FUNNEL_EVENTS.pageLoad);
    trackWatchWebinarFunnelEvent(WATCH_WEBINAR_FUNNEL_EVENTS.videoStart);
    trackWatchWebinarFunnelEvent(WATCH_WEBINAR_FUNNEL_EVENTS.videoComplete);
    trackWatchWebinarFunnelEvent(WATCH_WEBINAR_FUNNEL_EVENTS.enrollmentStart);

    expect(track).not.toHaveBeenCalled();

    setBeaconAnalyticsConsent("granted");

    const calls = track.mock.calls as TrackCall[];
    expect(calls.map(([eventName]) => eventName)).toEqual([
      "watch_webinar_page_load",
      "watch_webinar_video_start",
      "watch_webinar_video_complete",
      "watch_webinar_enrollment_start",
    ]);
    for (const [, properties] of calls) {
      expect(properties).toEqual({
        funnel: "watch_webinar",
        path: properties?.path,
        lang: "en",
      });
      expect(Object.keys(properties ?? {}).sort()).toEqual(["funnel", "lang", "path"]);
    }
    expect(calls[0]?.[1]?.path).toBe("/the-watch/webinar");
    expect(calls[3]?.[1]?.path).toBe("/the-watch/webinar-checkout");
  });

  it("does not record held funnel events when the visitor declines analytics", () => {
    const { track } = installBrowser();
    resetWatchWebinarFunnelQueueForTests();

    trackWatchWebinarFunnelEvent(WATCH_WEBINAR_FUNNEL_EVENTS.pageLoad);
    trackWatchWebinarFunnelEvent(WATCH_WEBINAR_FUNNEL_EVENTS.enrollmentStart);
    expect(track).not.toHaveBeenCalled();

    setBeaconAnalyticsConsent("denied");
    expect(track).not.toHaveBeenCalled();

    setBeaconAnalyticsConsent("granted");
    expect(track).not.toHaveBeenCalled();
  });
});
