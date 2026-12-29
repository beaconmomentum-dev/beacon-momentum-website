import { getFieldNote, getSignalArticle } from "./seoCatalog";
import { getLegacyRule, normalizePublicPath } from "./legacyRedirects";
import {
  isWatchSpanishRoute,
  isWatchWebinarSpanishEnabledValue,
  WATCH_WEBINAR_SPANISH_FLAG_ENV,
} from "./watchWebinarSpanish";

/**
 * Spanish Watch webinar routes are public documents only while the staging
 * flag WATCH_WEBINAR_SPANISH_ENABLED is on. Off by default.
 */
export function isWatchWebinarSpanishEnabled(): boolean {
  return isWatchWebinarSpanishEnabledValue(process.env[WATCH_WEBINAR_SPANISH_FLAG_ENV]);
}

const STATIC_PUBLIC_ROUTES = new Set([
  "/",
  "/assessment",
  "/about",
  "/company",
  "/privacy",
  "/terms",
  "/refund",
  "/pricing",
  "/resources",
  "/field-guides",
  "/cookies",
  "/disclaimer",
  "/contact",
  "/digital-grandpa",
  "/digital-grandpa/library",
  "/signal",
  "/field-notes",
  "/how-beacon-works",
  "/foundation",
  "/foundation/founders-note",
  "/foundation/support",
  "/foundation/thank-you",
  "/field-notes/five-questions-keep-you-in-charge",
  "/the-watch",
  "/the-watch/controlled-ai-workflow-kit",
  "/the-watch/controlled-workflow-pilots",
  "/the-watch/checkout",
  "/the-watch/confirmation",
  "/the-watch/webinar",
  "/the-watch/webinar-checkout",
  "/the-watch/webinar-confirmation",
  "/the-watch/intake",
  "/the-watch/cohort",
  "/partners/watch",
  "/manifesto",
  "/manifesto/questions",
  "/practical-ai-skills",
  "/labs/the-model-rumor-is-not-the-model",
  "/storm-navigators-guide",
  "/ai-workflow-release-readiness-kit",
  "/start",
  "/ReadinessMap",
  "/outage-plan",
  "/define-your-freedom",
  "/year-in-the-home-lab-2026",
  "/home-lab-webinar",
  "/home-lab-webinar/thanks",
  "/home-lab-webinar/replay",
  "/home-lab-webinar/worksheet",
  "/home-lab-pack",
  "/home-lab-pack/confirmation",
  "/404",
]);

const PILLAR_IDS = new Set(["life", "work", "venture", "systems", "labs"]);

export function isKnownPublicDocumentRoute(pathname: string): boolean {
  const path = normalizePublicPath(pathname);
  if (getLegacyRule(path)?.status === 404) return false;
  if (STATIC_PUBLIC_ROUTES.has(path)) return true;
  if (isWatchSpanishRoute(path)) return isWatchWebinarSpanishEnabled();
  if (path.startsWith("/_ops/")) return true;
  if (path.startsWith("/signal/")) {
    return Boolean(getSignalArticle(path.slice("/signal/".length)));
  }
  if (path.startsWith("/field-notes/")) {
    const slug = path.slice("/field-notes/".length);
    return slug === "five-questions-keep-you-in-charge" || Boolean(getFieldNote(slug));
  }
  if (path.startsWith("/pillar/")) {
    return PILLAR_IDS.has(path.slice("/pillar/".length));
  }
  if (path.startsWith("/path/")) {
    return PILLAR_IDS.has(path.slice("/path/".length));
  }
  return false;
}

export function isNotFoundDocumentRoute(pathname: string): boolean {
  const path = normalizePublicPath(pathname);
  const legacy = getLegacyRule(path);
  if (legacy && (legacy.status === 404 || legacy.status === 410)) return true;
  return !isKnownPublicDocumentRoute(path);
}
