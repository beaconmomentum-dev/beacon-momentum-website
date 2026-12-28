import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { WATCH_WEBINAR_FUNNEL_EVENTS } from "./watchWebinarFunnel";

const repoRoot = path.resolve(import.meta.dirname, "../../..");
const source = (relativePath: string) =>
  readFileSync(path.join(repoRoot, relativePath), "utf8");

describe("Watch webinar first-party funnel", () => {
  it("uses bounded event names and does not send personal data fields", () => {
    expect(WATCH_WEBINAR_FUNNEL_EVENTS).toEqual({
      pageLoad: "watch_webinar_page_load",
      videoStart: "watch_webinar_video_start",
      videoComplete: "watch_webinar_video_complete",
      offerReach: "watch_webinar_offer_reach",
      enrollmentStart: "watch_webinar_enrollment_start",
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
});
