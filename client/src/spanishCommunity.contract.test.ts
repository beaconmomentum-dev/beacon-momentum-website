import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SPANISH_COMMUNITY_COPY } from "../../shared/spanishCommunityCopy";

const root = path.resolve(import.meta.dirname, "../..");
const source = (relativePath: string) => readFileSync(path.join(root, relativePath), "utf8");

describe("Spanish community commitment copy", () => {
  it("places the welcome on the homepage, Watch pages, about page, and footer", () => {
    expect(source("client/src/pages/Home.tsx")).toContain("SpanishCommunityCommitment");
    expect(source("client/src/pages/Home.tsx")).toContain("BilingualHeroLine");
    expect(source("client/src/pages/TheWatchPage.tsx")).toContain("SpanishCommunityCommitment");
    expect(source("client/src/pages/TheWatchWebinarPage.tsx")).toContain("SpanishCommunityCommitment");
    expect(source("client/src/pages/AboutPage.tsx")).toContain("SpanishCommunityCommitment");
    expect(source("client/src/components/SharedFooter.tsx")).toContain("SPANISH_COMMUNITY_COPY.footerLine");
  });

  it("keeps Spanish copy in the formal usted voice and does not claim unpublished offerings are live", () => {
    const copy = Object.values(SPANISH_COMMUNITY_COPY).join("\n");
    expect(copy).toContain("Si habla español");
    expect(copy).toContain("para usted");
    expect(copy).not.toMatch(/\btú\b/i);
    expect(copy).not.toMatch(/\bti\b/);
    expect(copy).not.toMatch(/hablas|impedirte/);
    expect(copy).not.toMatch(/are coming|is coming|Pronto habrá/i);
    expect(SPANISH_COMMUNITY_COPY.homepageStatus).toContain("The Spanish Watch webinar is ready");
    expect(SPANISH_COMMUNITY_COPY.spanishWebinarHref).toBe("/es/the-watch/webinar");
    expect(copy).not.toMatch(/not published yet/i);
    expect(copy).not.toMatch(/recording on this page is in English/i);
    expect(copy).not.toMatch(/Beacon is committed to serving/i);
    expect(copy).not.toMatch(/now available in Spanish/i);
    expect(source("client/src/pages/TheWatchWebinarPage.tsx")).not.toContain("/es/the-watch/webinar");
    expect(source("client/src/pages/Home.tsx")).not.toContain("/es/the-watch/webinar");
    expect(source("client/src/pages/TheWatchPage.tsx")).not.toContain("See the English and Spanish commitment");
  });

  it("links the Spanish welcome blocks to the Spanish webinar", () => {
    const block = source("client/src/components/SpanishCommunityCommitment.tsx");
    expect(block).toContain("SPANISH_COMMUNITY_COPY.spanishWebinarHref");
    expect(block).toContain("SPANISH_COMMUNITY_COPY.webinarLinkLabel");
  });

  it("keeps the webinar welcome below the join action and the page indexable", () => {
    const webinar = source("client/src/pages/TheWatchWebinarPage.tsx");
    const metadata = source("shared/routeMetadata.ts");
    const joinIndex = webinar.indexOf("Continue to webinar enrollment");
    const welcomeIndex = webinar.indexOf('variant="webinar"');
    expect(joinIndex).toBeGreaterThan(-1);
    expect(welcomeIndex).toBeGreaterThan(joinIndex);
    expect(webinar).toContain("Become a Watch member at $997 for the year.");
    expect(webinar).toContain("<video");
    expect(webinar).not.toContain('robots: "noindex, follow"');
    expect(metadata).toContain(`"/the-watch/webinar": {
    title: "The Watch Webinar",
    description:
      WATCH_WEBINAR_EN_DESCRIPTION,
  }`);
  });
});
