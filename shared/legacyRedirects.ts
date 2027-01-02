/**
 * Retired public paths. Express applies this before static files and the SPA.
 * Real App.tsx routes stay 200 even when they previously lacked metadata.
 */
export type LegacyRule =
  | { status: 301 | 308; location: string }
  | { status: 404 | 410 };

const PRECISE: Record<string, LegacyRule> = {
  "/index.html": { status: 301, location: "/" },
  "/privacy-policy": { status: 301, location: "/privacy" },
  "/privacy-policy.html": { status: 301, location: "/privacy" },
  "/terms-of-service": { status: 301, location: "/terms" },
  "/terms-of-service.html": { status: 301, location: "/terms" },
  "/contact.html": { status: 301, location: "/contact" },
  "/pricing.html": { status: 301, location: "/pricing" },
  "/founding-keeper": { status: 301, location: "/the-watch" },
  // Jan 2, 2027: other addresses of the retired Founding Keeper page.
  "/founding-keeper.html": { status: 301, location: "/the-watch" },
  "/es/founding-keeper": { status: 301, location: "/es/the-watch" },
  "/es/founding-keeper.html": { status: 301, location: "/es/the-watch" },
  // Jan 2, 2027: old Rise & Reclaim and Founding Member pages, retired earlier and left as 404s.
  "/rise-reclaim.html": { status: 301, location: "/" },
  "/rise-reclaim": { status: 301, location: "/" },
  "/rise-and-reclaim": { status: 301, location: "/" },
  "/riseandreclaim": { status: 301, location: "/" },
  "/rise-reclaim-payment.html": { status: 301, location: "/" },
  "/thank-you-rise-reclaim.html": { status: 301, location: "/" },
  "/rise-and-reclaim-founding-member": { status: 301, location: "/" },
  "/rise-reclaim-founding-member": { status: 301, location: "/" },
  "/founding-member.html": { status: 301, location: "/the-watch" },
  "/founding-member": { status: 301, location: "/the-watch" },
  "/signal/rise-reclaim-new-path-for-survivors": { status: 301, location: "/signal" },
  "/signal/rise-reclaim-new-path-for-survivors.html": { status: 301, location: "/signal" },
  "/pathways": { status: 301, location: "/how-beacon-works" },
  "/beacon-academy": { status: 301, location: "/how-beacon-works" },
  "/beacon-academy.html": { status: 301, location: "/how-beacon-works" },
  "/beacon-launch": { status: 301, location: "/the-watch" },
  "/beacon-launch.html": { status: 301, location: "/the-watch" },
  "/bobs-story": { status: 301, location: "/about" },
  "/book": { status: 301, location: "/digital-grandpa" },
  "/digital-grandpa.html": { status: 301, location: "/digital-grandpa" },
  "/our-compass": { status: 301, location: "/about" },
  "/our-compass.html": { status: 301, location: "/about" },
  "/company-information.html": { status: 301, location: "/company" },
  "/press": { status: 301, location: "/about" },
  "/press.html": { status: 301, location: "/about" },
  "/services": { status: 301, location: "/how-beacon-works" },
  "/landing": { status: 301, location: "/" },
  "/scholarship": { status: 301, location: "/foundation" },
  "/partner": { status: 301, location: "/about" },
  "/blog/blog.html": { status: 301, location: "/signal" },
  "/beacon-trading": { status: 301, location: "https://beacontrading.ai/" },
  "/labs": { status: 301, location: "https://beaconlabs.ai/" },
  "/readiness-map": { status: 301, location: "/ReadinessMap" },
  "/practical-ai-skills": { status: 301, location: "/the-watch" },
  "/practical-ai-skills.html": { status: 301, location: "/the-watch" },
  "/es/practical-ai-skills": { status: 301, location: "/es/the-watch" },
  "/es/practical-ai-skills.html": { status: 301, location: "/es/the-watch" },
  "/ai-workflow-release-readiness-kit": { status: 301, location: "/ReadinessMap" },
  "/ai-workflow-release-readiness-kit.html": { status: 301, location: "/ReadinessMap" },
  "/es/ai-workflow-release-readiness-kit": { status: 301, location: "/ReadinessMap" },
  "/es/ai-workflow-release-readiness-kit.html": { status: 301, location: "/ReadinessMap" },
  // Dec 31, 2026: the "Digital Landlord" Signal was retired and reissued at a new address.
  // Trailing-slash requests are normalized before lookup, so this covers both forms.
  "/signal/watch-brief-digital-landlord": {
    status: 301,
    location: "/signal/helping-local-businesses-get-found-online",
  },
  // Jan 2, 2027: the Home-Lab Pack ($1,197 / $1,597) is retired. Its pages now point
  // to the current Watch offer. The pack checkout code, Stripe products, and webhook
  // handling stay in place; only the public pages redirect. Query strings (?ref=) are kept.
  // The confirmation (receipt) pages are not redirected: a buyer returning from a payment
  // still sees the receipt. They stay noindex and out of the sitemap.
  "/home-lab-pack": { status: 301, location: "/the-watch" },
  "/es/home-lab-pack": { status: 301, location: "/es/the-watch" },
  "/login": { status: 404 },
  "/studio": { status: 404 },
  "/mentor-matching": { status: 404 },
  "/apply-for-mentorship": { status: 404 },
  "/mobile-outreach": { status: 404 },
  "/signal-check": { status: 404 },
  "/assess.html": { status: 404 },
  "/labs.html": { status: 404 },
  "/beacon-rise.html": { status: 404 },
  "/financial-sovereignty/modern-wealth-navigation": { status: 404 },
  "/financial-sovereignty/digital-asset-landscape.html": { status: 404 },
};

export function normalizePublicPath(pathname: string): string {
  const path = pathname.split("?")[0].split("#")[0] || "/";
  if (path.length > 1 && path.endsWith("/")) return path.slice(0, -1);
  return path.startsWith("/") ? path : `/${path}`;
}

export function getLegacyRule(pathname: string): LegacyRule | null {
  const normalized = normalizePublicPath(pathname);
  if (PRECISE[normalized]) return PRECISE[normalized];
  if (normalized === "/guides" || normalized.startsWith("/guides/")) {
    return { status: 301, location: "/field-guides" };
  }
  if (normalized.startsWith("/pathways/")) {
    return { status: 301, location: "/how-beacon-works" };
  }
  return null;
}
