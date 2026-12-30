import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  EN_WEBINAR_OVERLAYS,
  ES_WEBINAR_OVERLAYS,
  activeWebinarOverlayCue,
  webinarOverlaysFor,
} from "../../shared/watchWebinarOverlays";
import { WATCH_WEBINAR_EN_DESCRIPTION } from "../../shared/watchWebinarMetadata";

const root = path.resolve(import.meta.dirname, "../..");
const source = (relativePath: string) => readFileSync(path.join(root, relativePath), "utf8");

describe("Watch webinar clickable overlays", () => {
  it("uses the English slide times measured on the packaged cut", () => {
    expect(EN_WEBINAR_OVERLAYS.map((c) => [c.slide, c.start, c.end])).toEqual([
      [77, 3242.56, 3275.48],
      [100, 4144.12, 4154.48],
    ]);
  });

  it("uses the Spanish slide times from the Spanish timeline, which differ from English", () => {
    expect(ES_WEBINAR_OVERLAYS.map((c) => [c.slide, c.start, c.end])).toEqual([
      [77, 3464.88, 3502.72],
      [100, 4413.92, 4425.24],
    ]);
    expect(ES_WEBINAR_OVERLAYS[0].start).not.toBe(EN_WEBINAR_OVERLAYS[0].start);
  });

  it("only links pages the video shows, and opens them in the same tab", () => {
    for (const cues of [EN_WEBINAR_OVERLAYS, ES_WEBINAR_OVERLAYS]) {
      expect(cues[0].links.map((l) => l.href)).toEqual(["https://beaconmomentum.com/the-watch"]);
      expect(cues[1].links.map((l) => l.href)).toEqual([
        "https://beaconmomentum.com/privacy",
        "https://beaconcommunity.net/",
      ]);
      for (const cue of cues) {
        for (const link of cue.links) {
          expect(link.label).toContain(link.text.replace(/\/$/, ""));
          expect(link.left).toBeGreaterThan(0);
          expect(link.left + link.width).toBeLessThan(60); // stays on the slide text side, not over the presenter
          expect(link.top + link.height).toBeLessThan(90); // above the native control bar
        }
      }
    }
    const component = source("client/src/components/WebinarPlayerWithOverlays.tsx");
    expect(component).not.toContain("target=");
    expect(component).not.toMatch(/trackWatch|beaconAnalytics|umami/i);
  });

  it("shows a cue only while its slide is on screen", () => {
    const en = webinarOverlaysFor("en");
    expect(activeWebinarOverlayCue(en, 3242.55)).toBeNull();
    expect(activeWebinarOverlayCue(en, 3242.56)?.slide).toBe(77);
    expect(activeWebinarOverlayCue(en, 3275.47)?.slide).toBe(77);
    expect(activeWebinarOverlayCue(en, 3275.48)).toBeNull();
    expect(activeWebinarOverlayCue(en, 4146)?.slide).toBe(100);
    expect(activeWebinarOverlayCue(en, 4154.48)).toBeNull();
    // Spanish times do not trigger English cues and vice versa.
    expect(activeWebinarOverlayCue(en, 3470)).toBeNull();
    const es = webinarOverlaysFor("es");
    expect(activeWebinarOverlayCue(es, 3260)).toBeNull();
    expect(activeWebinarOverlayCue(es, 3470)?.slide).toBe(77);
    expect(activeWebinarOverlayCue(es, 4415)?.slide).toBe(100);
    expect(activeWebinarOverlayCue(es, Number.NaN)).toBeNull();
  });

  it("is wired into both players, uses real anchors, and has a visible focus style", () => {
    const page = source("client/src/pages/TheWatchWebinarPage.tsx");
    expect(page).toContain("<WebinarPlayerWithOverlays lang={es ? \"es\" : \"en\"}>");
    const component = source("client/src/components/WebinarPlayerWithOverlays.tsx");
    expect(component).toContain("<a");
    expect(component).toContain("href={link.href}");
    expect(component).toContain("aria-label={link.label}");
    expect(component).toContain("timeupdate");
    expect(component).toContain("seeked");
    const css = source("client/src/index.css");
    expect(css).toContain(".webinar-overlay-link:focus-visible");
  });

  it("writes Spanish accessible names in formal usted Spanish without tú", () => {
    const labels = ES_WEBINAR_OVERLAYS.flatMap((c) => c.links.map((l) => l.label)).join(" ");
    expect(labels).not.toMatch(/\btú\b/i);
    expect(source("client/src/components/WebinarPlayerWithOverlays.tsx")).toContain("Enlaces que aparecen en el video");
  });
});

describe("English Watch webinar metadata", () => {
  it("no longer says a Spanish webinar is coming and points to the Spanish page", () => {
    expect(WATCH_WEBINAR_EN_DESCRIPTION).not.toMatch(/Spanish webinar is coming/i);
    expect(WATCH_WEBINAR_EN_DESCRIPTION).toContain("beaconmomentum.com/es/the-watch/webinar");
    for (const file of [
      "client/src/pages/TheWatchWebinarPage.tsx",
      "shared/routeMetadata.ts",
      "client/public/llms.txt",
    ]) {
      expect(source(file)).not.toContain("A Spanish webinar is coming");
    }
  });
});
