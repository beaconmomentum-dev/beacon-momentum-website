import { beforeEach, describe, expect, it, vi } from "vitest";

const created: Array<Record<string, unknown>> = [];
  const createdCustomers: Array<Record<string, unknown>> = [];
const prices: Record<
  string,
  {
    id: string;
    active: boolean;
    currency: string;
    unit_amount: number;
    type: "one_time" | "recurring";
    recurring: { interval: string; interval_count: number } | null;
  }
> = {
  price_founding: {
    id: "price_founding",
    active: true,
    currency: "usd",
    unit_amount: 49_700,
    type: "recurring",
    recurring: { interval: "year", interval_count: 1 },
  },
  price_standard: {
    id: "price_standard",
    active: true,
    currency: "usd",
    unit_amount: 99_700,
    type: "recurring",
    recurring: { interval: "year", interval_count: 1 },
  },
  price_diy_lab: {
    id: "price_diy_lab",
    active: true,
    currency: "usd",
    unit_amount: 50_000,
    type: "one_time",
    recurring: null,
  },
  price_diy_lab_agents: {
    id: "price_diy_lab_agents",
    active: true,
    currency: "usd",
    unit_amount: 100_000,
    type: "one_time",
    recurring: null,
  },
  price_wrong_addon: {
    id: "price_wrong_addon",
    active: true,
    currency: "usd",
    unit_amount: 149_700,
    type: "one_time",
    recurring: null,
  },
};

vi.mock("stripe", () => {
  class FakeStripe {
    prices = {
      retrieve: async (id: string) => {
        const price = prices[id];
        if (!price) throw new Error(`missing price ${id}`);
        return price;
      },
    };
    customers = {
      list: async () => ({ data: [] }),
      create: async (params: Record<string, unknown>) => {
        createdCustomers.push(params);
        return { id: "cus_test", deleted: false };
      },
      update: async (_id: string, params: Record<string, unknown>) => {
        createdCustomers.push(params);
        return { id: "cus_test", deleted: false };
      },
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

const { createWatchWebinarCheckoutRouter } = await import("./routers/watchWebinarCheckout");
const { isWatchSubscription } = await import("./payment/watchWebhook");

function caller(
  overrides: Partial<{
    watchStandardPriceId: string;
    foundingPriceId: string;
    diyLabAddonPriceId: string;
    diyLabAgentsAddonPriceId: string;
  }> = {},
) {
  const r = createWatchWebinarCheckoutRouter({
    mode: "test",
    secretKey: "sk_test_x",
    publishableKey: "pk_test_x",
    watchStandardPriceId: "price_standard",
    foundingPriceId: "price_founding",
    diyLabAddonPriceId: "price_diy_lab",
    diyLabAgentsAddonPriceId: "price_diy_lab_agents",
    webhookSecret: "whsec_x",
    enrollmentSource: "beaconmomentum.com/_ops/the-watch/webinar-test-checkout",
    ...overrides,
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return r.createCaller({} as any);
}

const input = {
  email: "member@example.com",
  name: "Member",
  termsAccepted: true as const,
  checkoutAttemptId: "4f1f7c56-6f43-4a39-9d38-1f9a2a3b0c11",
};

describe("Watch webinar checkout", () => {
  beforeEach(() => {
    created.length = 0;
    createdCustomers.length = 0;
  });

  it("sells $997 annual membership without the founding price", async () => {
    const cfg = await caller().publicConfig();
    expect(cfg.ready).toBe(true);
    expect(cfg.tiers.watch_only.totalCents).toBe(99_700);
    await caller().createEnrollment({ ...input, tier: "watch_only" });
    expect(created[0].items).toEqual([{ price: "price_standard" }]);
    expect(created[0].add_invoice_items).toBeUndefined();
    expect(created[0].metadata).toMatchObject({
      beacon_offering: "the_watch_founding_year_2026",
      rate_tier: "STANDARD_997",
      watch_webinar_tier: "watch_only",
    });
    expect(created[0].metadata).not.toHaveProperty("founding_year");
    expect(created[0].payment_settings).toMatchObject({
      save_default_payment_method: "on_subscription",
      payment_method_types: ["card"],
    });
  });

  it("adds one mutually exclusive DIY invoice item and keeps the $997 subscription", async () => {
    await caller().createEnrollment({ ...input, tier: "watch_diy_lab" });
    expect(created[0].items).toEqual([{ price: "price_standard" }]);
    expect(created[0].add_invoice_items).toEqual([{ price: "price_diy_lab", quantity: 1 }]);
    expect(created[0].metadata).toMatchObject({ watch_webinar_tier: "watch_diy_lab", rate_tier: "STANDARD_997" });

    created.length = 0;
    await caller().createEnrollment({ ...input, tier: "watch_diy_lab_agents", checkoutAttemptId: "4f1f7c56-6f43-4a39-9d38-1f9a2a3b0c12" });
    expect(created[0].add_invoice_items).toEqual([{ price: "price_diy_lab_agents", quantity: 1 }]);
    expect(created[0].items).toEqual([{ price: "price_standard" }]);
  });

  it("fails closed when an add-on price is missing or the wrong amount", async () => {
    await expect(
      caller({ diyLabAddonPriceId: "" }).createEnrollment({ ...input, tier: "watch_diy_lab" }),
    ).rejects.toThrow(/not configured/);
    await expect(
      caller({ diyLabAddonPriceId: "price_wrong_addon" }).createEnrollment({ ...input, tier: "watch_diy_lab" }),
    ).rejects.toThrow(/not configured/);
    expect(created).toHaveLength(0);
    expect((await caller({ diyLabAddonPriceId: "" }).publicConfig()).tiers.watch_diy_lab.ready).toBe(false);
    expect((await caller({ diyLabAddonPriceId: "" }).publicConfig()).ready).toBe(true);
  });

  it("refuses the founding $497 price even if it is configured as the webinar membership price", async () => {
    await expect(
      caller({ watchStandardPriceId: "price_founding" }).createEnrollment({ ...input, tier: "watch_only" }),
    ).rejects.toThrow(/not configured/);
    expect(created).toHaveLength(0);
  });

  it("does not lock an email referral before the buyer pays", async () => {
    const { mkdtemp } = await import("node:fs/promises");
    const { tmpdir } = await import("node:os");
    const path = await import("node:path");
    const dir = await mkdtemp(path.join(tmpdir(), "watch-affiliate-checkout-"));
    process.env.HOME_LAB_LEDGER_PATH = path.join(dir, "home-lab-ledger.json");
    process.env.WATCH_AFFILIATE_LEDGER_PATH = path.join(dir, "watch-affiliate-ledger.json");
    const { resetHomeLabLedgerForTests, getHomeLabLedger } = await import("./homeLab/ledger");
    const { resetWatchAffiliateLedgerForTests, getWatchAffiliateLedger } = await import("./watchAffiliate/ledger");
    resetHomeLabLedgerForTests();
    resetWatchAffiliateLedgerForTests();
    await getHomeLabLedger().upsertPartner({
      code: "tim",
      name: "Tim Partner",
      email: "tim@example.com",
      payoutMethod: null,
      taxFormOnFile: true,
      status: "active",
      approvedBy: "Bob Burr",
      approvedAt: "2026-12-27T00:00:00.000Z",
      agreementVersion: "tim-watch-v1",
    });
    try {
      await caller().createEnrollment({ ...input, tier: "watch_only", refCode: "tim" });
      expect(created[0]?.metadata).toMatchObject({ ref_code: "tim" });
      expect(await getWatchAffiliateLedger().getReferral("member@example.com")).toBeNull();
    } finally {
      resetHomeLabLedgerForTests();
      resetWatchAffiliateLedgerForTests();
    }
  });

  it("sets Stripe customer preferred_locales and metadata preferred_language only when lang is provided", async () => {
    await caller().createEnrollment({ ...input, tier: "watch_only", lang: "es" });
    expect(createdCustomers[0]?.preferred_locales).toEqual(["es"]);
    expect((createdCustomers[0]?.metadata as Record<string, unknown>)?.preferred_language).toBe("es");
    expect((created[0]?.metadata as Record<string, unknown>)?.preferred_language).toBe("es");

    created.length = 0;
    createdCustomers.length = 0;
    await caller().createEnrollment({ ...input, tier: "watch_only", checkoutAttemptId: "9f1f7c56-6f43-4a39-9d38-1f9a2a3b0c99" });
    expect(createdCustomers[0]?.preferred_locales).toBeUndefined();
    expect((createdCustomers[0]?.metadata as Record<string, unknown>)?.preferred_language).toBeUndefined();
  });

  it("lets the existing Watch webhook grant membership for webinar subscriptions", () => {
    const webinarSub = {
      metadata: { beacon_offering: "the_watch_founding_year_2026", watch_webinar_tier: "watch_diy_lab" },
      items: { data: [{ price: { id: "price_standard" } }] },
    } as any;
    expect(isWatchSubscription(webinarSub, ["price_founding", "price_standard"])).toBe(true);
  });
});
