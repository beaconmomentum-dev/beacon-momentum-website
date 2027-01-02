import { describe, expect, it } from "vitest";
import { getLegacyRule } from "@shared/legacyRedirects";

describe("dropped offer pages redirect instead of 404", () => {
  it.each([
    ["/founding-keeper", "/the-watch"],
    ["/founding-keeper.html", "/the-watch"],
    ["/es/founding-keeper", "/es/the-watch"],
    ["/es/founding-keeper.html", "/es/the-watch"],
    ["/founding-member", "/the-watch"],
    ["/founding-member.html", "/the-watch"],
    ["/rise-reclaim.html", "/"],
    ["/rise-reclaim", "/"],
    ["/rise-and-reclaim", "/"],
    ["/riseandreclaim", "/"],
    ["/rise-reclaim-payment.html", "/"],
    ["/thank-you-rise-reclaim.html", "/"],
    ["/signal/rise-reclaim-new-path-for-survivors", "/signal"],
    ["/signal/rise-reclaim-new-path-for-survivors.html", "/signal"],
  ])("permanently redirects %s to %s", (from, to) => {
    expect(getLegacyRule(from)).toEqual({ status: 301, location: to });
    expect(getLegacyRule(from + "/")).toEqual({ status: 301, location: to });
  });
});
