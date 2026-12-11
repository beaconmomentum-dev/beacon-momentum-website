import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { toScrollOptions } from "@/lib/consentViewport";

const root = path.resolve(import.meta.dirname, "../../..");

function source(relativePath: string) {
  return readFileSync(path.join(root, relativePath), "utf8");
}

describe("analytics preference banner", () => {
  it("turns window scroll requests into options for the page region", () => {
    expect(toScrollOptions([0, 120])).toEqual({ left: 0, top: 120 });
    expect(toScrollOptions([40])).toEqual({ left: 40, top: 0 });
    expect(toScrollOptions([{ top: 16, behavior: "smooth" }])).toEqual({
      top: 16,
      behavior: "smooth",
    });
    expect(toScrollOptions([])).toEqual({ left: 0, top: 0 });
  });

  it("keeps the banner in the page frame so it cannot cover submit buttons", () => {
    const consent = source("client/src/components/CookieConsent.tsx");
    const app = source("client/src/App.tsx");
    const css = source("client/src/index.css");
    const briefing = source("client/src/pages/BriefingDownloadPage.tsx");
    const footer = source("client/src/components/SharedFooter.tsx");
    const notice = source("client/src/components/NoAiSlopNotice.tsx");

    expect(consent).toContain(
      "May Beacon use privacy-respecting, self-hosted analytics to understand",
    );
    expect(consent).toContain("which public pages are useful? We do not use advertising pixels,");
    expect(consent).toContain("Allow analytics");
    expect(consent).toContain("No thanks");
    expect(consent).toContain('setBeaconAnalyticsConsent("granted")');
    expect(consent).toContain('setBeaconAnalyticsConsent("denied")');
    expect(consent).toContain('root.dataset.beaconConsent = "open"');
    expect(consent).not.toContain('position: "fixed"');

    const consentAt = app.indexOf("<CookieConsent />");
    const scrollAt = app.indexOf('className="beacon-app-scroll"');
    expect(consentAt).toBeGreaterThan(-1);
    expect(scrollAt).toBeGreaterThan(consentAt);
    expect(app).toContain('className="beacon-app-frame"');

    expect(css).toContain('html[data-beacon-consent="open"] .beacon-app-frame');
    expect(css).toContain('html[data-beacon-consent="open"] .beacon-app-scroll');
    expect(css).toContain("scroll-padding-bottom: 1rem");
    expect(css).toContain("order: 2");
    expect(css).toContain(".beacon-consent-banner");

    expect(briefing).toContain('type="submit"');
    expect(briefing).toContain("<SharedFooter />");
    expect(footer).toContain("<NoAiSlopNotice />");
    expect(notice).toContain("No AI slop:");
  });
});
