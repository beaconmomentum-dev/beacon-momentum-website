import { isWatchWebinarTier, type WatchWebinarTier } from "../../shared/watchWebinarOffer";

export interface WatchPurchaseTierSource {
  metadata?: { watch_webinar_tier?: string | null } | null;
}

export interface WatchPurchaseInvoiceLine {
  price?: { id?: string | null } | string | null;
  pricing?: { price_details?: { price?: string | { id?: string | null } | null } | null } | null;
}

function linePriceId(line: WatchPurchaseInvoiceLine): string | null {
  if (typeof line.price === "string" && line.price) return line.price;
  if (line.price && typeof line.price === "object" && line.price.id) return line.price.id;
  const priced = line.pricing?.price_details?.price;
  if (typeof priced === "string" && priced) return priced;
  if (priced && typeof priced === "object" && priced.id) return priced.id;
  return null;
}

/**
 * Resolve the purchased webinar offer from subscription metadata first, then
 * from first-invoice add-on prices. Regular Watch enrollments stay null.
 */
export function resolveWatchPurchaseTier(
  subscription: WatchPurchaseTierSource,
  invoiceLines: WatchPurchaseInvoiceLine[] = [],
  addonPriceIds: { diyLab?: string; diyLabAgents?: string } = {},
): WatchWebinarTier | null {
  const fromMetadata = subscription.metadata?.watch_webinar_tier?.trim() ?? "";
  if (isWatchWebinarTier(fromMetadata)) return fromMetadata;

  const priceIds = invoiceLines.map(linePriceId).filter((id): id is string => Boolean(id));
  if (addonPriceIds.diyLabAgents && priceIds.includes(addonPriceIds.diyLabAgents)) {
    return "watch_diy_lab_agents";
  }
  if (addonPriceIds.diyLab && priceIds.includes(addonPriceIds.diyLab)) {
    return "watch_diy_lab";
  }
  return null;
}
