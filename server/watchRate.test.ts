import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderRouteMetadata } from "../shared/routeMetadata";
import {
  WATCH_FOUNDING_RATE_LINE,
  WATCH_STANDARD_RATE_LINE,
  WATCH_STANDARD_RATE_STARTS_AT_MS,
  isFoundingWatchRateOpen,
  watchRateAt,
} from "../shared/watchRate";

describe("The Watch rate switch (date only, no member cap)", () => {
  it("switches at midnight New York time on January 1, 2027", () => {
    expect(new Date(WATCH_STANDARD_RATE_STARTS_AT_MS).toISOString()).toBe("2027-01-01T05:00:00.000Z");
    expect(
      new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York",
        year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
      }).format(new Date(WATCH_STANDARD_RATE_STARTS_AT_MS)),
    ).toBe("01/01/2027, 00:00");
  });

  it("sells the $497 founding rate through 11:59:59 PM ET on December 31, 2026", () => {
    const lastSecond = Date.parse("2027-01-01T04:59:59.999Z");
    expect(isFoundingWatchRateOpen(lastSecond)).toBe(true);
    expect(watchRateAt(lastSecond)).toMatchObject({ tier: "FOUNDING_497", amountCents: 49_700, price: "$497" });
    expect(watchRateAt(Date.parse("2026-12-01T12:00:00Z")).rateLine).toBe(WATCH_FOUNDING_RATE_LINE);
  });

  it("sells $997 from January 1, 2027 onward", () => {
    for (const at of ["2027-01-01T05:00:00.000Z", "2027-06-01T00:00:00Z", "2030-01-01T00:00:00Z"]) {
      expect(watchRateAt(Date.parse(at))).toMatchObject({ tier: "STANDARD_997", amountCents: 99_700, price: "$997" });
    }
    expect(watchRateAt(WATCH_STANDARD_RATE_STARTS_AT_MS).rateLine).toBe(WATCH_STANDARD_RATE_LINE);
  });

  it("keeps the served membership offer at $497 until the switch, then $997", () => {
    const html = readFileSync(path.resolve(import.meta.dirname, "../client/index.html"), "utf8");
    const before = renderRouteMetadata(html, "/the-watch", Date.parse("2026-12-31T23:30:00-05:00"));
    const after = renderRouteMetadata(html, "/the-watch", Date.parse("2027-01-01T00:00:00-05:00"));
    const homeAfter = renderRouteMetadata(html, "/", Date.parse("2027-01-01T00:00:00-05:00"));
    expect(before).toContain('"price":"497"');
    expect(before).toContain('"priceValidUntil":"2026-12-31"');
    expect(after).toContain('"price":"997"');
    expect(after).not.toContain('"priceValidUntil":"2026-12-31"');
    expect(after).not.toContain('"priceValidUntil": "2026-12-31"');
    expect(homeAfter).not.toContain('"@type": "Product"');
    expect(homeAfter).not.toContain('"@type":"Product"');
  });

  it("keeps the renewal promise and never mentions a member count", () => {
    expect(WATCH_STANDARD_RATE_LINE).toContain("keep their $497 renewal");
    for (const line of [WATCH_FOUNDING_RATE_LINE, WATCH_STANDARD_RATE_LINE]) {
      expect(line).not.toMatch(/1,000|1000|seats?|spots?|left/i);
    }
  });
});
