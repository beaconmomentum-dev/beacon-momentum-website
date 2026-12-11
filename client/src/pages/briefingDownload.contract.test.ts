import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  BRIEFING_ATTRIBUTION,
  BRIEFING_UPDATES_LABEL,
  briefingDeliveryConfirmation,
} from "@shared/briefingDownloads";

const root = path.resolve(import.meta.dirname, "../../..");

function source(relativePath: string) {
  return readFileSync(path.join(root, relativePath), "utf8");
}

describe("briefing download pages", () => {
  it("uses the normal shared footer and the approved attribution line", () => {
    const page = source("client/src/pages/BriefingDownloadPage.tsx");
    const footer = source("client/src/components/SharedFooter.tsx");

    expect(page).toContain(
      'import SharedFooter from "@/components/SharedFooter"',
    );
    expect(page).toContain("<SharedFooter />");
    expect(page).toContain("{BRIEFING_ATTRIBUTION}");
    expect(page).not.toMatch(/no ai slop/i);
    expect(footer).not.toMatch(/no ai slop/i);
    expect(BRIEFING_ATTRIBUTION).toBe(
      "Written or approved by Bob Burr, every word.",
    );
  });

  it("leaves the field-note box unchecked and says to check email only after a real send", () => {
    const page = source("client/src/pages/BriefingDownloadPage.tsx");

    expect(page).toContain("useState(false)");
    expect(page).toContain("{BRIEFING_UPDATES_LABEL}");
    expect(
      BRIEFING_UPDATES_LABEL.startsWith(
        "Yes, send me occasional Beacon Momentum field notes",
      ),
    ).toBe(true);
    expect(page).not.toContain("Check your email");
    expect(
      briefingDeliveryConfirmation("The One-Page Outage Plan", false),
    ).toBeNull();
    expect(briefingDeliveryConfirmation("The One-Page Outage Plan", true)).toBe(
      "Check your email. We sent the link to download The One-Page Outage Plan.",
    );
  });

  it("registers both public routes", () => {
    const app = source("client/src/App.tsx");
    const metadata = source("shared/routeMetadata.ts");
    const sitemap = source("client/public/sitemap.xml");

    expect(app).toContain('path="/outage-plan"');
    expect(app).toContain('path="/define-your-freedom"');
    expect(metadata).toContain('"/outage-plan"');
    expect(metadata).toContain('"/define-your-freedom"');
    expect(sitemap).toContain("https://beaconmomentum.com/outage-plan");
    expect(sitemap).toContain("https://beaconmomentum.com/define-your-freedom");
  });
});
