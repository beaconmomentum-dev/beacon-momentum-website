import { describe, expect, it } from "vitest";
import { isWatchSubscription } from "./payment/watchWebhook";

const sub = (priceId: string, offering = "") =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ({ metadata: offering ? { beacon_offering: offering } : {}, items: { data: [{ price: { id: priceId } }] } }) as any;

describe("Watch webhook recognises both annual prices", () => {
  it("accepts founding ($497) and standard ($997) subscriptions", () => {
    expect(isWatchSubscription(sub("price_founding"), ["price_founding", "price_standard"])).toBe(true);
    expect(isWatchSubscription(sub("price_standard"), ["price_founding", "price_standard"])).toBe(true);
    expect(isWatchSubscription(sub("price_other", "the_watch_founding_year_2026"), ["price_founding", ""])).toBe(true);
  });
  it("ignores other products and empty configuration", () => {
    expect(isWatchSubscription(sub("price_other"), ["price_founding", "price_standard"])).toBe(false);
    expect(isWatchSubscription(sub(""), ["", ""])).toBe(false);
  });
});
