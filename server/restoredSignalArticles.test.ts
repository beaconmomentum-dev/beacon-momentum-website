import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SEO_CATALOG, getSignalArticle } from "../shared/seoCatalog";
import { getRouteMetadata } from "../shared/routeMetadata";
import { isNotFoundDocumentRoute } from "../shared/publicRoutes";
import { crawlerFallbackHtml } from "../shared/pageStructuredData";
import ts from "typescript";

const root = path.resolve(import.meta.dirname, "..");
const source = (file: string) => readFileSync(path.join(root, file), "utf8");

const restored = [
  [
    "ai-advertising-agent-measurement",
    "AI Advertising Agent Measurement",
    "November 15, 2026",
  ],
  [
    "a-forecast-is-not-a-finish-line",
    "A Forecast Is Not a Finish Line",
    "November 15, 2026",
  ],
  [
    "claude-meetings-a-permission-system-not-a-notetaker",
    "Claude Meetings: A Permission System, Not a Notetaker",
    "November 15, 2026",
  ],
  [
    "purpose-and-judgment-in-the-ai-era",
    "Purpose Is Bigger Than a Job Title—and What Matters Stays Human",
    "December 20, 2026",
  ],
  [
    "start-with-what-you-already-know",
    "Start With What You Already Know",
    "December 21, 2026",
  ],
  ["a-small-honest-start", "A Small, Honest Start", "December 22, 2026"],
  [
    "starting-over-without-losing-yourself",
    "Starting Over Without Losing Yourself",
    "December 22, 2026",
  ],
  [
    "staying-in-charge-reading-set",
    "Staying in Charge: A Reading Set for Using AI Without Handing Over the Decisions",
    "December 22, 2026",
  ],
  [
    "what-still-holds-year-end",
    "What Still Holds: A Year of Signals for People Starting Over",
    "December 22, 2026",
  ],
] as const;

describe("Signal articles with shared metadata", () => {
  it.each(restored)("serves and lists /signal/%s", (id, title, date) => {
    const article = getSignalArticle(id);
    expect(article).toMatchObject({ id, title, date });
    expect(article!.body.length).toBeGreaterThan(1000);
    expect(isNotFoundDocumentRoute(article!.path)).toBe(false);
    expect(getRouteMetadata(article!.path).title).toBe(title);
    expect(crawlerFallbackHtml(article!.path)).toContain("<h1>");
    expect(
      source("client/public/sitemap.xml").split(
        "<loc>https://beaconmomentum.com/signal/" + id + "</loc>",
      ),
    ).toHaveLength(2);
  });

  it("includes every shared-metadata article with a body in the server catalog", () => {
    const dir = path.join(root, "client/src/data");
    const catalog = new Map(
      SEO_CATALOG.articles.map((article) => [article.id, article]),
    );
    for (const name of readdirSync(dir)) {
      if (!/^title[789].*Editorial.ts$/.test(name)) continue;
      const file = "client/src/data/" + name;
      const text = source(file);
      const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
      let id = "";
      let body = "";
      const visit = (node: ts.Node) => {
        if (
          ts.isVariableDeclaration(node) &&
          /^TITLE_[789]_ID$/.test(node.name.getText(sf)) &&
          node.initializer &&
          ts.isStringLiteral(node.initializer)
        ) {
          id = node.initializer.text;
        }
        if (
          ts.isPropertyAssignment(node) &&
          node.name.getText(sf) === "body" &&
          ts.isNoSubstitutionTemplateLiteral(node.initializer)
        ) {
          body = node.initializer.text;
        }
        ts.forEachChild(node, visit);
      };
      visit(sf);
      expect(id).not.toBe("");
      expect(catalog.get(id)?.body).toBe(body);
    }
  });

  it("checks the restored article titles in the post-deployment smoke test", () => {
    const smoke = source("ops/beacon-titles789-post-deployment-smoke.sh");
    for (const [id, title] of restored.slice(0, 3)) {
      expect(smoke).toContain("'" + id + "'");
      expect(smoke).toContain("'" + title + "'");
    }
    expect(isNotFoundDocumentRoute("/signal/not-a-real-article")).toBe(true);
  });
});
