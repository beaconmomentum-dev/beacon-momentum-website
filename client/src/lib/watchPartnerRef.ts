/**
 * First-partner attribution for the Watch webinar.
 * A later ?ref= does not replace the first approved code while it is inside 90 days.
 */
import { normalizePartnerRef } from "@/lib/partnerRef";

export const WATCH_PARTNER_REF_STORAGE_KEY = "bm_watch_partner_ref";
export const WATCH_PARTNER_REF_MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;

function storage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function getWatchPartnerRef(now = Date.now()): { code: string; firstTouchAt: number } | null {
  const s = storage();
  if (!s) return null;
  try {
    const raw = s.getItem(WATCH_PARTNER_REF_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { code?: unknown; firstTouchAt?: unknown };
    const code = normalizePartnerRef(typeof parsed.code === "string" ? parsed.code : null);
    const firstTouchAt = typeof parsed.firstTouchAt === "number" ? parsed.firstTouchAt : NaN;
    if (!code || Number.isNaN(firstTouchAt) || now - firstTouchAt > WATCH_PARTNER_REF_MAX_AGE_MS || firstTouchAt - now > 5 * 60 * 1000) {
      s.removeItem(WATCH_PARTNER_REF_STORAGE_KEY);
      return null;
    }
    return { code, firstTouchAt };
  } catch {
    return null;
  }
}

export function captureWatchPartnerRefFromLocation(
  search = typeof window !== "undefined" ? window.location.search : "",
  now = Date.now(),
): string | null {
  const existing = getWatchPartnerRef(now);
  if (existing) return existing.code;
  const requested = normalizePartnerRef(new URLSearchParams(search).get("ref"));
  if (!requested) return null;
  const s = storage();
  if (s) {
    try {
      s.setItem(WATCH_PARTNER_REF_STORAGE_KEY, JSON.stringify({ code: requested, firstTouchAt: now }));
    } catch {
      /* URL carry still works for this page view */
    }
  }
  return requested;
}
