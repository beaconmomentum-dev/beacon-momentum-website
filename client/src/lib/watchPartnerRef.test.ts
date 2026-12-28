import { afterEach, describe, expect, it } from "vitest";
import {
  WATCH_PARTNER_REF_STORAGE_KEY,
  captureWatchPartnerRefFromLocation,
  getWatchPartnerRef,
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
  it("keeps the first partner and ignores a later code inside 90 days", () => {
    const first = captureWatchPartnerRefFromLocation("?ref=tim", 1_000);
    const later = captureWatchPartnerRefFromLocation("?ref=other", 2_000);
    expect(first).toBe("tim");
    expect(later).toBe("tim");
    expect(getWatchPartnerRef(2_000)?.code).toBe("tim");
  });

  it("drops a first touch older than 90 days", () => {
    captureWatchPartnerRefFromLocation("?ref=tim", 1_000);
    const expired = getWatchPartnerRef(1_000 + 91 * 24 * 60 * 60 * 1000);
    expect(expired).toBeNull();
    expect(memory.has(WATCH_PARTNER_REF_STORAGE_KEY)).toBe(false);
  });
});
