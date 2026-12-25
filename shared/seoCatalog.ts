import catalog from "./generated/seoCatalog.json";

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
