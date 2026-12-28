/**
 * Partner attribution (?ref=) carried end to end across beaconmomentum.com.
 *
 * - Captures ?ref= on any page (sitewide), stores it in localStorage for 30 days.
 * - A newer ?ref= overwrites the stored one (last touch wins for the carried code).
 *   The server-side Home-Lab referral cookie (bm_ref, 90-day first touch) is unchanged.
 * - Carries the stored code onto internal links to the funnel pages
 *   (/home-lab-webinar*, /home-lab-pack*, /the-watch*) so the code stays visible in the URL.
 * - Checkout forms read getPartnerRef() and send it with the checkout request so the
 *   server can record it in Stripe metadata.
 */
export const PARTNER_REF_STORAGE_KEY = "bm_partner_ref";
export const PARTNER_REF_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

const FUNNEL_PATH = /^\/(home-lab-webinar|home-lab-pack|the-watch)(\/|$)/;

/** Same rule as the server's normalizeRefCode: short lowercase public token. */
export function normalizePartnerRef(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const code = raw.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9_-]{1,31}$/.test(code)) return null;
  return code;
}

function storage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function storePartnerRef(code: string, now = Date.now()): void {
  const s = storage();
  if (!s) return;
  try {
    s.setItem(PARTNER_REF_STORAGE_KEY, JSON.stringify({ code, savedAt: now }));
  } catch {
    /* storage blocked: URL carry still works for this page view */
  }
}

export function getPartnerRef(now = Date.now()): string | null {
  const s = storage();
  if (!s) return null;
  try {
    const raw = s.getItem(PARTNER_REF_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { code?: unknown; savedAt?: unknown };
    const code = normalizePartnerRef(typeof parsed.code === "string" ? parsed.code : null);
    const savedAt = typeof parsed.savedAt === "number" ? parsed.savedAt : NaN;
    if (!code || Number.isNaN(savedAt) || now - savedAt > PARTNER_REF_MAX_AGE_MS || savedAt - now > 5 * 60 * 1000) {
      s.removeItem(PARTNER_REF_STORAGE_KEY);
      return null;
    }
    return code;
  } catch {
    return null;
  }
}

/** Reads ?ref= from the current URL; stores it when valid. Returns the active code. */
export function capturePartnerRefFromLocation(search = typeof window !== "undefined" ? window.location.search : ""): string | null {
  const requested = normalizePartnerRef(new URLSearchParams(search).get("ref"));
  if (requested) storePartnerRef(requested);
  return requested ?? getPartnerRef();
}

/** Adds ?ref=<code> to an internal funnel href that does not already carry one. */
export function withPartnerRef(href: string, code: string | null): string {
  if (!code || !href) return href;
  try {
    const url = new URL(href, window.location.origin);
    if (url.origin !== window.location.origin) return href;
    if (!FUNNEL_PATH.test(url.pathname)) return href;
    if (url.searchParams.has("ref")) return href;
    url.searchParams.set("ref", code);
    return url.pathname + url.search + url.hash;
  } catch {
    return href;
  }
}

function watchFirstTouchCode(): string | null {
  try {
    const raw = window.localStorage.getItem("bm_watch_partner_ref");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { code?: unknown; firstTouchAt?: unknown };
    const code = normalizePartnerRef(typeof parsed.code === "string" ? parsed.code : null);
    const firstTouchAt = typeof parsed.firstTouchAt === "number" ? parsed.firstTouchAt : NaN;
    if (!code || Number.isNaN(firstTouchAt) || Date.now() - firstTouchAt > 90 * 24 * 60 * 60 * 1000) return null;
    return code;
  } catch {
    return null;
  }
}

function decorateAnchor(anchor: HTMLAnchorElement, code: string | null, watchCode: string | null): void {
  const href = anchor.getAttribute("href");
  if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
  const useWatch = href.includes("/the-watch");
  const next = withPartnerRef(href, useWatch ? watchCode ?? code : code);
  if (next !== href) anchor.setAttribute("href", next);
}

export function decoratePartnerRefLinks(root: ParentNode = document): void {
  const code = getPartnerRef();
  const watchCode = watchFirstTouchCode();
  if (!code && !watchCode) return;
  root.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((a) => decorateAnchor(a, code, watchCode));
}

let installed = false;

export function installPartnerRefTracking(): void {
  if (installed || typeof window === "undefined") return;
  installed = true;

  const refresh = () => {
    capturePartnerRefFromLocation();
    // Let the router render the next view before decorating its links.
    window.setTimeout(() => decoratePartnerRefLinks(), 0);
    window.setTimeout(() => decoratePartnerRefLinks(), 400);
  };

  refresh();

  const wrap = (name: "pushState" | "replaceState") => {
    const original = window.history[name];
    window.history[name] = function (this: History, ...args: Parameters<History["pushState"]>) {
      const result = original.apply(this, args);
      refresh();
      return result;
    } as History[typeof name];
  };
  wrap("pushState");
  wrap("replaceState");
  window.addEventListener("popstate", refresh);

  // Links rendered later (lazy routes, menus) and clicks right after render.
  const observer = new MutationObserver(() => decoratePartnerRefLinks());
  observer.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener(
    "click",
    (event) => {
      const target = event.target as Element | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (anchor) decorateAnchor(anchor, getPartnerRef(), watchFirstTouchCode());
    },
    true,
  );
}
