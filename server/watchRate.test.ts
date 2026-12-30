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

describe("The Watch standard rate ($997/year active now)", () => {
  it("keeps the historical switch constant at midnight New York time on January 1, 2027", () => {
    expect(new Date(WATCH_STANDARD_RATE_STARTS_AT_MS).toISOString()).toBe("2027-01-01T05:00:00.000Z");
  });

  it("sells the $997 standard rate now and after January 1, 2027", () => {
    for (const at of ["2026-12-29T21:30:00.000Z", "2027-01-01T04:59:59.999Z", "2027-01-01T05:00:00.000Z", "2027-06-01T00:00:00Z"]) {
      expect(isFoundingWatchRateOpen(Date.parse(at))).toBe(false);
      expect(watchRateAt(Date.parse(at))).toMatchObject({ tier: "STANDARD_997", founding: false, amountCents: 99_700, price: "$997" });
      expect(watchRateAt(Date.parse(at)).rateLine).toBe(WATCH_STANDARD_RATE_LINE);
    }
  });

  it("serves the membership offer at $997 without priceValidUntil", () => {
    const html = readFileSync(path.resolve(import.meta.dirname, "../client/index.html"), "utf8");
    const nowWatch = renderRouteMetadata(html, "/the-watch", Date.parse("2026-12-29T21:30:00-05:00"));
    const janWatch = renderRouteMetadata(html, "/the-watch", Date.parse("2027-01-01T00:00:00-05:00"));
    const home = renderRouteMetadata(html, "/", Date.parse("2026-12-29T21:30:00-05:00"));
    for (const page of [nowWatch, janWatch]) {
      expect(page).toContain('"price":"997"');
      expect(page).not.toContain('"price":"497"');
      expect(page).not.toContain('"priceValidUntil":"2026-12-31"');
      expect(page).not.toContain('"priceValidUntil": "2026-12-31"');
    }
    expect(home).not.toContain('"@type": "Product"');
    expect(home).not.toContain('"@type":"Product"');
    expect(home).not.toContain('"price": "497"');
  });

  it("keeps the renewal promise and never mentions a member count", () => {
    expect(WATCH_STANDARD_RATE_LINE).toContain("keep their $497 renewal");
    for (const line of [WATCH_FOUNDING_RATE_LINE, WATCH_STANDARD_RATE_LINE]) {
      expect(line).not.toMatch(/1,000|1000|seats?|spots?|left/i);
    }
  });
});
