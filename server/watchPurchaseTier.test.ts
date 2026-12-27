import { describe, expect, it } from "vitest";
import { resolveWatchPurchaseTier } from "./payment/watchPurchaseTier";

describe("Watch purchase tier resolution", () => {
  it("reads webinar tiers from subscription metadata", () => {
    expect(resolveWatchPurchaseTier({ metadata: { watch_webinar_tier: "watch_only" } })).toBe("watch_only");
    expect(resolveWatchPurchaseTier({ metadata: { watch_webinar_tier: "watch_diy_lab" } })).toBe("watch_diy_lab");
    expect(resolveWatchPurchaseTier({ metadata: { watch_webinar_tier: "watch_diy_lab_agents" } })).toBe(
      "watch_diy_lab_agents",
    );
  });

  it("falls back to first-invoice add-on prices and ignores regular Watch enrollments", () => {
    expect(
      resolveWatchPurchaseTier({ metadata: {} }, [{ price: { id: "price_diy_lab" } }], {
        diyLab: "price_diy_lab",
        diyLabAgents: "price_diy_lab_agents",
      }),
    ).toBe("watch_diy_lab");
    expect(
      resolveWatchPurchaseTier({ metadata: {} }, [{ pricing: { price_details: { price: "price_diy_lab_agents" } } }], {
        diyLab: "price_diy_lab",
        diyLabAgents: "price_diy_lab_agents",
      }),
    ).toBe("watch_diy_lab_agents");
    expect(resolveWatchPurchaseTier({ metadata: {} }, [{ price: { id: "price_standard" } }])).toBeNull();
    expect(resolveWatchPurchaseTier({ metadata: { watch_webinar_tier: "founding" } })).toBeNull();
  });
});
