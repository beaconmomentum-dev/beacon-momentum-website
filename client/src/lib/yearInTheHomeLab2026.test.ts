import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getDocumentTitle, getRouteMetadata } from "@shared/routeMetadata";
import {
  letterLinks,
  letterPlainText,
  parseYearLetter,
  type LetterBlock,
} from "./yearInTheHomeLab2026";

const root = process.cwd();
const read = (relativePath: string) =>
  readFileSync(path.resolve(root, relativePath), "utf8");

function stripInline(value: string): string {
  return value
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/\*\*/g, "")
    .replace(/\*([^*]+)\*/g, "$1");
}

/** Independent of the page parser. Used to prove the rendered words match the source. */
function referencePlainText(markdown: string): string {
  const lines = markdown.replace(/\n$/, "").split("\n");
  const groups: string[][] = [];
  let current: string[] = [];
  const flush = () => {
    if (current.length > 0) groups.push(current);
    current = [];
  };
  for (const line of lines) {
    if (line.trim() === "") flush();
    else current.push(line);
  }
  flush();

  return groups
    .map((group) => {
      if (group.length === 1 && group[0].startsWith("## ")) {
        return stripInline(group[0].slice(3));
      }
      if (group.length === 1 && group[0].startsWith("# ")) {
        return stripInline(group[0].slice(2));
      }
      if (group.every((line) => line.startsWith("- "))) {
        return group.map((line) => stripInline(line.slice(2))).join("\n");
      }
      return group
        .map((line, index) => {
          const hardBreak = line.endsWith("  ");
          const text = stripInline(line.replace(/ +$/, ""));
          if (index === group.length - 1) return text;
          return text + (hardBreak ? "\n" : " ");
        })
        .join("");
    })
    .join("\n\n");
}

function blockBeforeFigure(blocks: LetterBlock[], id: string) {
  const index = blocks.findIndex(
    (block) => block.type === "figure" && block.id === id,
  );
  return blocks[index - 1];
}

describe("2026 home-lab letter", () => {
  const markdown = read("client/src/content/year-in-the-home-lab-2026.md");
  const blocks = parseYearLetter(markdown);
  const plain = letterPlainText(blocks);

  it("keeps the public wording, including the closing line and footer line", () => {
    expect(plain).toBe(referencePlainText(markdown));
    expect(plain).not.toContain("*");
    expect(plain).not.toContain("](");
    expect(plain).toContain(
      "This is what we're here for: to support the communities that need it to reach their goals, even if the American dream no longer looks the way it did when I was a boy.",
    );
    expect(plain).toContain(
      "That is the work I intend to keep doing from this lab in 2027. We hope to reach profitability in the first quarter of 2027. That is a hope I will work toward, not a result I can promise, and not an invitation to invest, but if you believe in our vision and find our approach and products useful, then please join us. We welcome your support and the means to serve this community. It's why we're here.",
    );
    expect(plain).not.toContain("our first profitable quarter");
    expect(plain).not.toContain("profitablity");
    expect(plain).not.toContain("communty");
    expect(plain).toContain("Beacon Momentum LLC, Sheridan, Wyoming");
    expect(plain).toContain("GraceHouse Transitional Ministries");
    expect(plain).not.toContain("Grace House");
  });

  it("keeps the labeled offer links on their live URLs", () => {
    const sourceLinks = [...markdown.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(
      (match) => ({ label: match[1], href: match[2] }),
    );
    expect(letterLinks(blocks)).toEqual(sourceLinks);
    const hrefs = (label: string) =>
      sourceLinks.filter((link) => link.label === label).map((link) => link.href);
    expect(hrefs("The Watch")).toEqual(["https://beaconmomentum.com/the-watch"]);
    expect(hrefs("Signal Check")).toEqual(["https://beaconlabs.ai/signal-check"]);
    expect(hrefs("Signal Check Working Session")).toEqual([
      "https://beaconlabs.ai/working-session/",
    ]);
    expect(hrefs("Readiness Map")).toEqual([
      "https://beaconmomentum.com/readiness-map",
      "https://beaconmomentum.com/readiness-map",
    ]);
    expect(hrefs("Porch Light digital bundle")).toEqual([
      "https://digitalgrandpa.org/books.html#digital-bundle",
    ]);
    expect(hrefs("Beacon Labs")).toEqual(["https://beaconlabs.ai/"]);
    expect(hrefs("Beacon Trading")).toEqual(["https://beacontrading.ai/"]);
  });

  it("places the three images where the letter calls for them", () => {
    expect(
      blocks.filter((block) => block.type === "figure").map((block) => block.id),
    ).toEqual(["desk", "lab", "porch"]);
    const desk = blockBeforeFigure(blocks, "desk");
    const lab = blockBeforeFigure(blocks, "lab");
    const porch = blockBeforeFigure(blocks, "porch");
    expect(desk?.type).toBe("p");
    expect(lab?.type).toBe("h2");
    expect(porch?.type).toBe("h2");
    if (desk?.type === "p") {
      expect(letterPlainText([desk])).toBe(
        "Don't build on any one AI company. Stay portable. Cost is the scoreboard.",
      );
    }
    if (lab?.type === "h2") {
      expect(letterPlainText([lab])).toBe(
        "The home lab: investment, models, and cost",
      );
    }
    if (porch?.type === "h2") {
      expect(letterPlainText([porch])).toBe("Looking toward 2027");
    }
  });

  it("registers the route in metadata and the sitemap, and leaves the nav unchanged", () => {
    const app = read("client/src/App.tsx");
    const metadata = read("shared/routeMetadata.ts");
    const nav = read("client/src/components/SharedNav.tsx");
    const footer = read("client/src/components/SharedFooter.tsx");
    const sitemap = read("client/public/sitemap.xml");
    const server = read("server/_core/index.ts");
    const page = read("client/src/pages/YearInTheHomeLab2026Page.tsx");

    expect(app).toContain('path="/year-in-the-home-lab-2026"');
    expect(app).toContain("component={YearInTheHomeLab2026Page}");
    expect(metadata).toContain('"/year-in-the-home-lab-2026"');
    expect(nav).not.toContain("year-in-the-home-lab-2026");
    expect(footer).not.toContain("year-in-the-home-lab-2026");
    expect(sitemap).toContain(
      "https://beaconmomentum.com/year-in-the-home-lab-2026",
    );
    expect(server).not.toContain("year-in-the-home-lab-2026");

    const route = getRouteMetadata("/year-in-the-home-lab-2026");
    expect(route.title).toBe("A Year in Beacon's Home Lab, 2026");
    expect(route.description.length).toBeGreaterThan(40);
    expect(route.image).toBe(
      "https://beaconmomentum.com/images/year-in-the-home-lab-2026/01-desk-at-dusk.jpg",
    );
    expect(route.type).toBe("article");
    expect(getDocumentTitle(route.title)).toBe(
      "A Year in Beacon's Home Lab, 2026 — Beacon Momentum",
    );
    expect(getRouteMetadata("/this-path-does-not-exist-xyzzy-2026").title).toBe(
      "Page not found",
    );
    expect(getRouteMetadata("/this-path-does-not-exist-xyzzy-2026").robots).toBe(
      "noindex, nofollow",
    );

    expect(page).toContain("/brand/beacon-mark.svg");
    expect(page).not.toContain("photograph");
    expect(page).not.toContain("Cheshire lab");
    expect(page).toContain("var(--beacon-display)");
    expect(page).toContain("var(--beacon-ui)");
    for (const file of [
      "01-desk-at-dusk.jpg",
      "02-home-lab-studio-and-nas.jpg",
      "03-porch-at-dusk.jpg",
    ]) {
      expect(
        existsSync(
          path.resolve(root, "client/public/images/year-in-the-home-lab-2026", file),
        ),
      ).toBe(true);
    }
  });
});
