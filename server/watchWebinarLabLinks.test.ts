import { describe, expect, it } from "vitest";
import { tierFromConfirmationAmount, watchWebinarLabLinks } from "../shared/watchWebinarLabLinks";

describe("Watch webinar buyer lab links", () => {
  it("links each DIY tier to its materials in both languages", () => {
    expect(watchWebinarLabLinks("watch_diy_lab", false).map((l) => l.href)).toEqual(["https://beaconcommunity.net/labs/diy-home-lab"]);
    expect(watchWebinarLabLinks("watch_diy_lab", true).map((l) => l.href)).toEqual(["https://beaconcommunity.net/labs/diy-home-lab/es"]);
    expect(watchWebinarLabLinks("watch_diy_lab_agents", false).map((l) => l.href)).toEqual([
      "https://beaconcommunity.net/labs/diy-home-lab",
      "https://beaconcommunity.net/labs/building-agents-securely",
    ]);
    expect(watchWebinarLabLinks("watch_diy_lab_agents", true).map((l) => l.href)).toEqual([
      "https://beaconcommunity.net/labs/diy-home-lab/es",
      "https://beaconcommunity.net/labs/building-agents-securely/es",
    ]);
  });
  it("shows no lab links for Watch only or unknown tiers", () => {
    expect(watchWebinarLabLinks("watch_only", false)).toEqual([]);
    expect(watchWebinarLabLinks(null, true)).toEqual([]);
    expect(watchWebinarLabLinks("starter", false)).toEqual([]);
  });
  it("identifies the tier from a redirect payment amount", () => {
    expect(tierFromConfirmationAmount(149700, "usd")).toBe("watch_diy_lab");
    expect(tierFromConfirmationAmount(199700, "usd")).toBe("watch_diy_lab_agents");
    expect(tierFromConfirmationAmount(99700, "usd")).toBe("watch_only");
    expect(tierFromConfirmationAmount(149700, "eur")).toBeNull();
  });
});
