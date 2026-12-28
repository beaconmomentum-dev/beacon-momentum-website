import { afterEach, describe, expect, it } from "vitest";
import {
  WATCH_PARTNER_REF_STORAGE_KEY,
  captureWatchPartnerRefFromLocation,
  forgetWatchPartnerRef,
  getWatchPartnerRef,
  rememberWatchPartnerRef,
} from "./watchPartnerRef";

const memory = new Map<string, string>();

afterEach(() => {
  memory.clear();
});

Object.defineProperty(globalThis, "window", {
  value: {
    localStorage: {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, value);
      },
      removeItem: (key: string) => {
        memory.delete(key);
      },
    },
    location: { search: "" },
  },
  configurable: true,
});

describe("Watch webinar first-touch attribution", () => {
  it("keeps the first approved partner and ignores a later code inside 90 days", () => {
    rememberWatchPartnerRef("tim", 1_000);
    const later = captureWatchPartnerRefFromLocation("?ref=other", 2_000);
    expect(later).toBe("tim");
    expect(getWatchPartnerRef(2_000)?.code).toBe("tim");
  });

  it("does not lock an unapproved URL code into storage", () => {
    const seen = captureWatchPartnerRefFromLocation("?ref=pending", 1_000);
    expect(seen).toBe("pending");
    expect(getWatchPartnerRef(1_000)).toBeNull();
    forgetWatchPartnerRef();
    rememberWatchPartnerRef("tim", 2_000);
    expect(getWatchPartnerRef(2_000)?.code).toBe("tim");
  });

  it("drops a first touch older than 90 days", () => {
    rememberWatchPartnerRef("tim", 1_000);
    const expired = getWatchPartnerRef(1_000 + 91 * 24 * 60 * 60 * 1000);
    expect(expired).toBeNull();
    expect(memory.has(WATCH_PARTNER_REF_STORAGE_KEY)).toBe(false);
  });
});
