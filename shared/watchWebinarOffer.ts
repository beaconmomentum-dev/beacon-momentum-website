/**
 * Watch webinar offer. Separate from the date-switched founding checkout.
 * Membership is always the $997 annual Watch price. Optional DIY upgrades
 * are mutually exclusive one-time add-ons. Done-for-you is not charged here.
 */

export const WATCH_WEBINAR_STANDARD_AMOUNT_CENTS = 99_700;
export const WATCH_WEBINAR_DIY_LAB_ADDON_CENTS = 50_000;
export const WATCH_WEBINAR_DIY_LAB_AGENTS_ADDON_CENTS = 100_000;

export const WATCH_WEBINAR_PAYMENT_LINE =
  "We take Apple Pay, Google Pay, and all major credit cards. We do not offer financing. We are not a bank.";
export const WATCH_WEBINAR_ANNUAL_LINE =
  "This is an annual membership. Once you join, everything is open, with no waiting and no drip feed. We do not offer monthly or quarterly plans.";
export const WATCH_WEBINAR_FOLLOW_THROUGH_LINE =
  "We provide the roadmap and a proven path forward. Without your follow-through, there is no guarantee.";
export const WATCH_WEBINAR_DFY_LINE =
  "Want the done-for-you build? It starts at $2,497 with Watch membership and is not charged here. Become a member first, and the build is worked out with you.";

export const WATCH_WEBINAR_TIERS = {
  watch_only: {
    id: "watch_only",
    label: "Watch membership",
    totalCents: 99_700,
    addonCents: 0,
  },
  watch_diy_lab: {
    id: "watch_diy_lab",
    label: "Watch membership + DIY Home Lab",
    totalCents: 149_700,
    addonCents: 50_000,
  },
  watch_diy_lab_agents: {
    id: "watch_diy_lab_agents",
    label: "Watch membership + DIY Home Lab and building agents securely",
    totalCents: 199_700,
    addonCents: 100_000,
  },
} as const;

export type WatchWebinarTier = keyof typeof WATCH_WEBINAR_TIERS;

export const WATCH_WEBINAR_TIER_IDS = [
  "watch_only",
  "watch_diy_lab",
  "watch_diy_lab_agents",
] as const;

export function isWatchWebinarTier(value: string): value is WatchWebinarTier {
  return (WATCH_WEBINAR_TIER_IDS as readonly string[]).includes(value);
}

export function watchWebinarTotalCents(tier: WatchWebinarTier): number {
  return WATCH_WEBINAR_TIERS[tier].totalCents;
}

/** Public media URLs: https only, or a same-origin path. Empty stays unpublished. */
export function publicWatchWebinarMediaUrl(value: string | null | undefined): string | null {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (/^https:\/\//i.test(trimmed)) return trimmed;
  return null;
}
