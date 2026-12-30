import { describe, expect, it } from "vitest";
import { getLegacyRule } from "@shared/legacyRedirects";
import { isKnownPublicDocumentRoute } from "@shared/publicRoutes";

describe("retired planned offers", () => {
  it.each([
    ["/practical-ai-skills", "/the-watch"],
    ["/es/practical-ai-skills", "/es/the-watch"],
    ["/ai-workflow-release-readiness-kit", "/ReadinessMap"],
    ["/es/ai-workflow-release-readiness-kit", "/ReadinessMap"],
  ])("permanently redirects %s to %s", (from, to) => {
    expect(getLegacyRule(from)).toEqual({ status: 301, location: to });
    expect(getLegacyRule(from + "/")).toEqual({ status: 301, location: to });
    expect(isKnownPublicDocumentRoute(from)).toBe(false);
  });
});
