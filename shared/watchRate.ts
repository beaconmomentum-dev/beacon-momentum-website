/**
 * The Watch annual rate, decided only by the date (Bob, 2026-12-01).
 *
 * Founding-year rate: $497 for the year, through December 31, 2026.
 * From January 1, 2027 00:00 America/New_York it is $997 for new enrollments.
 * Founding members keep their $497 renewal while continuously active and paid
 * (their existing Stripe subscriptions are never changed by this switch).
 * There is no member-count cap: the date is the only switch.
 */
export type WatchRateTier = "FOUNDING_497" | "STANDARD_997";

/** 2027-01-01 00:00 in New York (EST, UTC-5) = 2027-01-01T05:00:00Z. */
export const WATCH_STANDARD_RATE_STARTS_AT = "2027-01-01T05:00:00.000Z";
export const WATCH_STANDARD_RATE_STARTS_AT_MS = Date.parse(WATCH_STANDARD_RATE_STARTS_AT);

export const WATCH_FOUNDING_RATE_LINE =
  "Founding-year rate: $497 for the year, through December 31, 2026. From January 1 it’s $997.";
export const WATCH_STANDARD_RATE_LINE =
  "The Watch is $997 for the year. Founding members who joined by December 31, 2026 keep their $497 renewal while continuously active and paid.";
export const WATCH_RENEWAL_LINE =
  "Founding members keep their $497 renewal while continuously active and paid.";

export interface WatchRate {
  tier: WatchRateTier;
  founding: boolean;
  amountCents: number;
  /** "$497" or "$997" */
  price: string;
  /** "$497 / year" or "$997 / year" */
  pricePerYear: string;
  /** "$497 USD / year" or "$997 USD / year" */
  priceLabel: string;
  /** The one calm line to show next to the price. */
  rateLine: string;
}

function toMs(now: Date | number | undefined): number {
  if (now === undefined) return Date.now();
  return typeof now === "number" ? now : now.getTime();
}

export function isFoundingWatchRateOpen(now?: Date | number): boolean {
  return toMs(now) < WATCH_STANDARD_RATE_STARTS_AT_MS;
}

export function watchRateAt(now?: Date | number): WatchRate {
  if (isFoundingWatchRateOpen(now)) {
    return {
      tier: "FOUNDING_497",
      founding: true,
      amountCents: 49_700,
      price: "$497",
      pricePerYear: "$497 / year",
      priceLabel: "$497 USD / year",
      rateLine: WATCH_FOUNDING_RATE_LINE,
    };
  }
  return {
    tier: "STANDARD_997",
    founding: false,
    amountCents: 99_700,
    price: "$997",
    pricePerYear: "$997 / year",
    priceLabel: "$997 USD / year",
    rateLine: WATCH_STANDARD_RATE_LINE,
  };
}
