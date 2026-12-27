import { describe, expect, it } from "vitest";
import {
  publicWatchWebinarMediaUrl,
  WATCH_WEBINAR_TIERS,
  watchWebinarTotalCents,
} from "../shared/watchWebinarOffer";

describe("Watch webinar offer totals", () => {
  it("keeps upgrades mutually exclusive and non-stacking", () => {
    expect(watchWebinarTotalCents("watch_only")).toBe(99_700);
    expect(watchWebinarTotalCents("watch_diy_lab")).toBe(149_700);
    expect(watchWebinarTotalCents("watch_diy_lab_agents")).toBe(199_700);
    expect(WATCH_WEBINAR_TIERS.watch_diy_lab.addonCents + WATCH_WEBINAR_TIERS.watch_diy_lab_agents.addonCents).toBe(150_000);
    expect(WATCH_WEBINAR_TIERS.watch_diy_lab_agents.totalCents).not.toBe(
      WATCH_WEBINAR_TIERS.watch_only.totalCents +
        WATCH_WEBINAR_TIERS.watch_diy_lab.addonCents +
        WATCH_WEBINAR_TIERS.watch_diy_lab_agents.addonCents,
    );
  });

  it("accepts only https or same-origin media URLs", () => {
    expect(publicWatchWebinarMediaUrl("https://cdn.example.com/watch.mp4")).toBe("https://cdn.example.com/watch.mp4");
    expect(publicWatchWebinarMediaUrl("/media/watch-webinar.jpg")).toBe("/media/watch-webinar.jpg");
    expect(publicWatchWebinarMediaUrl("http://cdn.example.com/watch.mp4")).toBeNull();
    expect(publicWatchWebinarMediaUrl("")).toBeNull();
  });
});
