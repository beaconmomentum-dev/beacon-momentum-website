#!/usr/bin/env node
/**
 * Build the shared SEO catalog from the published Signal and Field Note sources.
 * The server uses this catalog for unique titles, sitemap entries, 404 checks,
 * and a crawler-readable HTML fallback when a prerender snapshot is missing.
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT = path.resolve(import.meta.dirname, "..");
const DATA_DIR = path.join(ROOT, "client", "src", "data");
const ARTICLE_PAGE = path.join(ROOT, "client", "src", "pages", "BlogArticlePage.tsx");
const FIELD_NOTES = path.join(DATA_DIR, "digitalRampUpFieldNotes.ts");
const OUT_JSON = path.join(ROOT, "shared", "generated", "seoCatalog.json");
const OUT_TS = path.join(ROOT, "shared", "seoCatalog.ts");
const SITEMAP = path.join(ROOT, "client", "public", "sitemap.xml");

const SOURCE_FILES = [
  ARTICLE_PAGE,
  ...fs.readdirSync(DATA_DIR)
    .filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts") && name !== "digitalRampUpFieldNotes.ts" && name !== "signalArchiveSchedule.ts")
    .map((name) => path.join(DATA_DIR, name)),
];

function unescapeJsString(value) {
  return value
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "\r")
    .replace(/\\t/g, "\t")
    .replace(/\\"/g, '"')
    .replace(/\\'/g, "'")
    .replace(/\\\\/g, "\\");
}

function extractQuoted(source, key) {
  const patterns = [
    new RegExp(`${key}\\s*:\\s*"((?:\\\\.|[^"\\\\])*)"`),
    new RegExp(`${key}\\s*:\\s*'((?:\\\\.|[^'\\\\])*)'`),
    new RegExp(`"${key}"\\s*:\\s*"((?:\\\\.|[^"\\\\])*)"`),
  ];
  for (const pattern of patterns) {
    const match = source.match(pattern);
    if (match) return unescapeJsString(match[1]);
  }
  return "";
}

function extractBody(source) {
  const json = source.match(/"body"\s*:\s*"((?:\\.|[^"\\])*)"/);
  if (json) return unescapeJsString(json[1]);
  const tick = source.match(/body\s*:\s*`([\s\S]*?)`/);
  if (tick) return tick[1];
  const single = source.match(/body\s*:\s*'((?:\\.|[^'\\])*)'/);
  if (single) return unescapeJsString(single[1]);
  return "";
}

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function clipDescription(text, fallback) {
  const clean = (text || fallback || "").replace(/\s+/g, " ").trim();
  if (clean.length <= 158) return clean;
  const sliced = clean.slice(0, 155);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

function splitObjects(source) {
  const objects = [];
  const starts = [];
  const re = /(?:^|\n)\s*(?:\{\s*(?:id|"id")\s*:)/g;
  let match;
  while ((match = re.exec(source))) {
    starts.push(match.index + match[0].lastIndexOf("{"));
  }
  for (let i = 0; i < starts.length; i++) {
    const start = starts[i];
    const end = i + 1 < starts.length ? starts[i + 1] : source.length;
    objects.push(source.slice(start, end));
  }
  return objects;
}

function relatedOfferFor(article) {
  const hay = `${article.id} ${article.title} ${article.excerpt} ${article.category} ${article.pillar}`.toLowerCase();
  const website = /(website|search|seo|visibility|browser|privacy|dashboard|ad floor|digital landlord|signal check|ai search|chatgpt ad|chrome|edge)/;
  const organization = /(org chart|organization|organisation|enterprise|small team|workforce|meeting that should|agent does the work|company|institution|public health|government)/;
  const business = /(business|founder|solopreneur|freelancer|offer|pricing|revenue|home lab|startup|career|income|money|market that is repricing|zero to one|weekend)/;
  if (website.test(hay)) return "signal-check";
  if (organization.test(hay) && !business.test(hay)) return "working-session";
  if (business.test(hay)) return "home-lab";
  if (organization.test(hay)) return "working-session";
  return null;
}

// Some articles keep shared metadata in a constant and spread it into the article.
// Read those declarations without executing the content modules.
function parseSharedMetadataArticles(file, source) {
  const sf = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const declarations = new Map();
  for (const statement of sf.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.initializer) {
        declarations.set(declaration.name.text, declaration.initializer);
      }
    }
  }

  function unwrap(node, seen) {
    if (!node || seen.has(node)) return undefined;
    if (
      ts.isParenthesizedExpression(node) ||
      ts.isAsExpression(node) ||
      ts.isSatisfiesExpression(node)
    ) {
      seen.add(node);
      return unwrap(node.expression, seen);
    }
    if (ts.isIdentifier(node)) {
      seen.add(node);
      return unwrap(declarations.get(node.text), seen);
    }
    return node;
  }

  function stringValue(node, depth = 0) {
    if (depth > 10) return "";
    const value = unwrap(node, new Set());
    if (!value) return "";
    if (ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value))
      return value.text;
    if (ts.isPropertyAccessExpression(value)) {
      return objectValue(
        unwrap(value.expression, new Set()),
        value.name.text,
        depth + 1,
      );
    }
    return "";
  }

  function objectValue(object, key, depth = 0) {
    if (!object || !ts.isObjectLiteralExpression(object) || depth > 10)
      return "";
    let result = "";
    for (const property of object.properties) {
      if (ts.isSpreadAssignment(property)) {
        const inherited = objectValue(
          unwrap(property.expression, new Set()),
          key,
          depth + 1,
        );
        if (inherited) result = inherited;
      } else if (
        property.name &&
        (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)) &&
        property.name.text === key
      ) {
        if (ts.isPropertyAssignment(property))
          result = stringValue(property.initializer, depth + 1);
        if (ts.isShorthandPropertyAssignment(property))
          result = stringValue(property.name, depth + 1);
      }
    }
    return result;
  }

  const found = [];
  function visit(node) {
    if (
      ts.isObjectLiteralExpression(node) &&
      node.properties.some(ts.isSpreadAssignment)
    ) {
      const id = objectValue(node, "id");
      const title = objectValue(node, "title");
      const body = objectValue(node, "body");
      if (id && title && body) {
        found.push({
          id,
          title,
          body,
          excerpt: objectValue(node, "excerpt"),
          date: objectValue(node, "date"),
          image:
            objectValue(node, "heroImage") || objectValue(node, "thumbnail"),
          category: objectValue(node, "category"),
          pillar: objectValue(node, "pillar"),
        });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
  return found;
}

function parseArticles() {
  const byId = new Map();
  const sharedOnly = new Set();
  for (const file of SOURCE_FILES) {
    const source = fs.readFileSync(file, "utf8");
    for (const objectSource of splitObjects(source)) {
      const id = extractQuoted(objectSource, "id");
      const title = extractQuoted(objectSource, "title");
      if (!id || !title) continue;
      if (id.startsWith("http") || id.includes("/")) continue;
      const excerpt = extractQuoted(objectSource, "excerpt");
      const body = extractBody(objectSource);
      const date = extractQuoted(objectSource, "date");
      const heroImage = extractQuoted(objectSource, "heroImage") || extractQuoted(objectSource, "thumbnail");
      const category = extractQuoted(objectSource, "category");
      const pillar = extractQuoted(objectSource, "pillar");
      const description = clipDescription(excerpt || stripHtml(body), title);
      const article = {
        id,
        path: `/signal/${id}`,
        title,
        description,
        excerpt: excerpt || description,
        date,
        image: heroImage || "",
        category,
        pillar,
        body,
        relatedOffer: null,
      };
      article.relatedOffer = relatedOfferFor(article);
      // Dec 31, 2026 reissue: current four-part Signal pages carry no promotional panel.
      if (article.id === "helping-local-businesses-get-found-online") article.relatedOffer = null;
      // Dec 31, 2026: "When Claims Get Checked" mentions the $49 check once in the text; no separate sales panel.
      if (article.id === "when-claims-get-checked") article.relatedOffer = null;
      // Jan 1, 2027: the Trading Desk article includes its own closing links; add no sales panel.
      if (article.id === "finance-video-facts-and-theories") article.relatedOffer = null;
      // Jan 1, 2027: "When the Power Goes Out" ends with the standard Watch panel, like "When Claims Get Checked"; no separate sales panel.
      if (article.id === "home-lab-power-outage") article.relatedOffer = null;
      if (article.id === "checking-the-code-ai-writes") article.relatedOffer = null;
      if (article.id === "savers-match-2027") article.relatedOffer = null;
      const previous = byId.get(id);
      if (!previous || (article.body && article.body.length > (previous.body || "").length)) {
        byId.set(id, article);
      }
    }
  }
  // Preserve existing extraction for already cataloged articles and add only
  // articles whose metadata is inherited from a shared constant.
  for (const file of SOURCE_FILES) {
    const source = fs.readFileSync(file, "utf8");
    for (const found of parseSharedMetadataArticles(file, source)) {
      if (found.id.startsWith("http") || found.id.includes("/")) continue;
      const description = clipDescription(
        found.excerpt || stripHtml(found.body),
        found.title,
      );
      const article = {
        id: found.id,
        path: "/signal/" + found.id,
        title: found.title,
        description,
        excerpt: found.excerpt || description,
        date: found.date,
        image: found.image,
        category: found.category,
        pillar: found.pillar,
        body: found.body,
        relatedOffer: null,
      };
      // Restore these articles without adding promotional blocks they did not have.
      if (!byId.has(article.id)) {
        byId.set(article.id, article);
        sharedOnly.add(article.id);
      } else if (
        sharedOnly.has(article.id) &&
        article.body.length > byId.get(article.id).body.length
      ) {
        byId.set(article.id, article);
      }
    }
  }

  return [...byId.values()].sort((a, b) => a.id.localeCompare(b.id));
}

function splitFieldNoteObjects(source) {
  const objects = [];
  const starts = [];
  const re = /(?:^|\n)\s*\{\s*number\s*:/g;
  let match;
  while ((match = re.exec(source))) {
    starts.push(match.index + match[0].lastIndexOf("{"));
  }
  for (let i = 0; i < starts.length; i++) {
    const start = starts[i];
    const end = i + 1 < starts.length ? starts[i + 1] : source.length;
    objects.push(source.slice(start, end));
  }
  return objects;
}

function parseFieldNotes() {
  const source = fs.readFileSync(FIELD_NOTES, "utf8");
  const notes = [];
  for (const objectSource of splitFieldNoteObjects(source)) {
    const slug = extractQuoted(objectSource, "slug");
    const title = extractQuoted(objectSource, "title");
    if (!slug || !title) continue;
    const excerpt = extractQuoted(objectSource, "excerpt");
    const body = extractBody(objectSource);
    const image = extractQuoted(objectSource, "image");
    const number = extractQuoted(objectSource, "number");
    notes.push({
      slug,
      path: `/field-notes/${slug}`,
      title: number ? `${number}. ${title}` : title,
      description: clipDescription(excerpt || stripHtml(body), title),
      image,
      body,
    });
  }
  return notes;
}

function sitemapXml(articles, notes) {
  const existing = fs.existsSync(SITEMAP) ? fs.readFileSync(SITEMAP, "utf8") : "";
  const lastmods = new Map();
  for (const match of existing.matchAll(/<loc>(.*?)<\/loc>\s*(?:<lastmod>(.*?)<\/lastmod>)?/g)) {
    if (match[2]) lastmods.set(match[1], match[2]);
  }

  const staticPages = [
    ["https://beaconmomentum.com/", "weekly", "1.0"],
    ["https://beaconmomentum.com/pricing", "monthly", "0.9"],
    ["https://beaconmomentum.com/about", "monthly", "0.8"],
    ["https://beaconmomentum.com/how-beacon-works", "monthly", "0.8"],
    ["https://beaconmomentum.com/foundation", "monthly", "0.7"],
    ["https://beaconmomentum.com/foundation/founders-note", "monthly", "0.5"],
    ["https://beaconmomentum.com/foundation/support", "monthly", "0.5"],
    ["https://beaconmomentum.com/signal", "weekly", "0.8"],
    ["https://beaconmomentum.com/the-watch", "monthly", "0.9"],
    ["https://beaconmomentum.com/the-watch/webinar", "weekly", "0.7"],
    ["https://beaconmomentum.com/the-watch/controlled-ai-workflow-kit", "monthly", "0.6"],
    ["https://beaconmomentum.com/the-watch/controlled-workflow-pilots", "monthly", "0.6"],
    ["https://beaconmomentum.com/resources", "monthly", "0.7"],
    ["https://beaconmomentum.com/ReadinessMap", "monthly", "0.7"],
    ["https://beaconmomentum.com/outage-plan", "monthly", "0.7"],
    ["https://beaconmomentum.com/define-your-freedom", "monthly", "0.7"],
    ["https://beaconmomentum.com/storm-navigators-guide", "monthly", "0.7"],
    ["https://beaconmomentum.com/field-notes", "monthly", "0.8"],
    ["https://beaconmomentum.com/year-in-the-home-lab-2026", "monthly", "0.7"],
    ["https://beaconmomentum.com/home-lab-webinar", "weekly", "0.8"],
    ["https://beaconmomentum.com/home-lab-webinar/replay", "weekly", "0.6"],
    ["https://beaconmomentum.com/home-lab-webinar/worksheet", "monthly", "0.5"],
    ["https://beaconmomentum.com/home-lab-pack", "weekly", "0.6"],
    ["https://beaconmomentum.com/contact", "monthly", "0.5"],
    ["https://beaconmomentum.com/company", "monthly", "0.4"],
    ["https://beaconmomentum.com/start", "monthly", "0.5"],
    ["https://beaconmomentum.com/field-guides", "monthly", "0.6"],
    ["https://beaconmomentum.com/assessment", "monthly", "0.5"],
    ["https://beaconmomentum.com/privacy", "yearly", "0.3"],
    ["https://beaconmomentum.com/terms", "yearly", "0.3"],
    ["https://beaconmomentum.com/refund", "yearly", "0.3"],
    ["https://beaconmomentum.com/cookies", "yearly", "0.3"],
    ["https://beaconmomentum.com/disclaimer", "yearly", "0.3"],
    ["https://beaconmomentum.com/digital-grandpa", "monthly", "0.5"],
    ["https://beaconmomentum.com/manifesto", "monthly", "0.4"],
    ["https://beaconmomentum.com/labs/the-model-rumor-is-not-the-model", "monthly", "0.5"],
  ];

  const urls = [];
  const seen = new Set();
  const push = (loc, changefreq, priority) => {
    if (seen.has(loc)) return;
    seen.add(loc);
    const lastmod = lastmods.get(loc);
    urls.push(
      [
        "  <url>",
        `    <loc>${loc}</loc>`,
        lastmod ? `    <lastmod>${lastmod}</lastmod>` : null,
        `    <changefreq>${changefreq}</changefreq>`,
        `    <priority>${priority}</priority>`,
        "  </url>",
      ].filter(Boolean).join("\n"),
    );
  };

  for (const [loc, freq, priority] of staticPages) push(loc, freq, priority);
  for (const article of articles) {
    push(`https://beaconmomentum.com${article.path}`, "monthly", "0.7");
  }
  for (const note of notes) {
    push(`https://beaconmomentum.com${note.path}`, "monthly", "0.6");
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

function writeTs() {
  fs.writeFileSync(
    OUT_TS,
    `import catalog from "./generated/seoCatalog.json";

export type RelatedOffer = "signal-check" | "home-lab" | "working-session" | null;

export interface SeoArticle {
  id: string;
  path: string;
  title: string;
  description: string;
  excerpt: string;
  date: string;
  image: string;
  category: string;
  pillar: string;
  body: string;
  relatedOffer: RelatedOffer;
}

export interface SeoFieldNote {
  slug: string;
  path: string;
  title: string;
  description: string;
  image: string;
  body: string;
}

export interface SeoCatalog {
  articles: SeoArticle[];
  fieldNotes: SeoFieldNote[];
}

export const SEO_CATALOG = catalog as SeoCatalog;

export const SIGNAL_ARTICLE_BY_ID = new Map(
  SEO_CATALOG.articles.map((article) => [article.id, article]),
);

export const FIELD_NOTE_BY_SLUG = new Map(
  SEO_CATALOG.fieldNotes.map((note) => [note.slug, note]),
);

export function getSignalArticle(slug: string): SeoArticle | undefined {
  return SIGNAL_ARTICLE_BY_ID.get(slug);
}

export function getFieldNote(slug: string): SeoFieldNote | undefined {
  return FIELD_NOTE_BY_SLUG.get(slug);
}
`,
  );
}

function main() {
  const articles = parseArticles();
  const fieldNotes = parseFieldNotes();
  if (articles.length < 100) {
    throw new Error(`Expected at least 100 Signal articles, found ${articles.length}`);
  }
  if (fieldNotes.length !== 8) {
    throw new Error(`Expected 8 field notes, found ${fieldNotes.length}`);
  }
  const missingBody = articles.filter((article) => !article.body || article.body.length < 40);
  if (missingBody.length) {
    throw new Error(`Articles missing body: ${missingBody.map((a) => a.id).join(", ")}`);
  }
  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.writeFileSync(OUT_JSON, JSON.stringify({ articles, fieldNotes }, null, 2) + "\n");
  writeTs();
  fs.writeFileSync(SITEMAP, sitemapXml(articles, fieldNotes));
  const offers = articles.reduce((acc, article) => {
    acc[article.relatedOffer || "none"] = (acc[article.relatedOffer || "none"] || 0) + 1;
    return acc;
  }, {});
  console.log(`[seo-catalog] ${articles.length} articles, ${fieldNotes.length} field notes`, offers);
}

main();
