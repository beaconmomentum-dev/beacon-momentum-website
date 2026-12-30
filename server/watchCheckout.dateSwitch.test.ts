import { beforeEach, describe, expect, it, vi } from "vitest";

const created: Array<Record<string, unknown>> = [];
const prices: Record<string, { id: string; active: boolean; currency: string; unit_amount: number; recurring: { interval: string; interval_count: number } }> = {
  price_founding: { id: "price_founding", active: true, currency: "usd", unit_amount: 49_700, recurring: { interval: "year", interval_count: 1 } },
  price_standard: { id: "price_standard", active: true, currency: "usd", unit_amount: 99_700, recurring: { interval: "year", interval_count: 1 } },
};

vi.mock("stripe", () => {
  class FakeStripe {
    prices = { retrieve: async (id: string) => prices[id] };
    customers = {
      list: async () => ({ data: [] }),
      create: async () => ({ id: "cus_test", deleted: false }),
    };
    subscriptions = {
      create: async (params: Record<string, unknown>) => {
        created.push(params);
        return { id: "sub_test", latest_invoice: { confirmation_secret: { client_secret: "pi_secret_test" } } };
      },
    };
    invoices = { retrieve: async () => ({ confirmation_secret: { client_secret: "pi_secret_test" } }) };
  }
  return { default: FakeStripe };
});

const { createWatchCheckoutRouter } = await import("./routers/watchCheckout");

const BEFORE = Date.parse("2026-12-31T23:30:00-05:00");
const AFTER = Date.parse("2027-01-01T00:00:00-05:00");

function caller(now: number, overrides: Partial<{ foundingPriceId: string; standardPriceId: string }> = {}) {
  const r = createWatchCheckoutRouter({
    mode: "test",
    secretKey: "sk_test_x",
    publishableKey: "pk_test_x",
    foundingPriceId: "price_founding",
    standardPriceId: "price_standard",
    webhookSecret: "whsec_x",
    enrollmentSource: "beaconmomentum.com/_ops/the-watch/test-checkout",
    now: () => now,
    ...overrides,
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return r.createCaller({} as any);
}

const input = { email: "member@example.com", name: "Member", termsAccepted: true as const, checkoutAttemptId: "4f1f7c56-6f43-4a39-9d38-1f9a2a3b0c11" };

describe("Watch checkout: January 1, 2027 date switch", () => {
  beforeEach(() => { created.length = 0; });

  it("sells the $997 standard price now (even before January 1, 2027)", async () => {
    const cfg = await caller(BEFORE).publicConfig();
    expect(cfg).toMatchObject({ ready: true, priceLabel: "$997 USD / year", rateTier: "STANDARD_997", founding: false });
    await caller(BEFORE).createSubscription(input);
    expect(created[0].items).toEqual([{ price: "price_standard" }]);
    expect(created[0].metadata).toMatchObject({ beacon_offering: "the_watch_founding_year_2026", rate_tier: "STANDARD_997" });
    expect(created[0].metadata).not.toHaveProperty("founding_year");
  });

  it("sells the $997 standard price from midnight ET on January 1, 2027", async () => {
    const cfg = await caller(AFTER).publicConfig();
    expect(cfg).toMatchObject({ ready: true, priceLabel: "$997 USD / year", rateTier: "STANDARD_997", founding: false });
    await caller(AFTER).createSubscription(input);
    expect(created[0].items).toEqual([{ price: "price_standard" }]);
    expect(created[0].metadata).toMatchObject({ beacon_offering: "the_watch_founding_year_2026", rate_tier: "STANDARD_997" });
    expect(created[0].metadata).not.toHaveProperty("founding_year");
  });

  it("refuses to sell when the configured price does not match today's rate", async () => {
    await expect(caller(AFTER, { standardPriceId: "price_founding" }).createSubscription(input)).rejects.toThrow(/not configured/);
    await expect(caller(BEFORE, { standardPriceId: "price_founding" }).createSubscription(input)).rejects.toThrow(/not configured/);
    expect(created).toHaveLength(0);
  });

  it("is not ready after the switch if no $997 price is configured", async () => {
    expect((await caller(AFTER, { standardPriceId: "" }).publicConfig()).ready).toBe(false);
    expect((await caller(BEFORE, { standardPriceId: "" }).publicConfig()).ready).toBe(false);
  });
});
