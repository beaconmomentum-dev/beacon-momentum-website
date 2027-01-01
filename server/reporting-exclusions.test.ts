import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  filterAffiliateCommissions,
  filterReportingRows,
  hasReportingLabel,
  loadReportingExclusions,
} from "./reporting-exclusions";
import { getAllWatchMembers, getWatchMembersByLead } from "./db";

const dbState = vi.hoisted(() => ({ rows: [] as any[] }));
vi.mock("drizzle-orm/mysql2", () => ({
  drizzle: () => ({
    select: () => ({
      from: () => ({
        where: () => ({
          orderBy: async () => dbState.rows,
        }),
      }),
    }),
  }),
}));

const originalFetch = globalThis.fetch;
beforeEach(() => {
  process.env.MEMBER_REPORTING_SECRET = "isolated-reporting-secret-0123456789abcdef";
  globalThis.fetch = vi.fn(async () => new Response(JSON.stringify({
    emails: ["qa@example.invalid", "owner@example.invalid"],
    subscriptions: ["sub_excluded"],
  }), { status: 200 })) as any;
});
afterEach(() => {
  globalThis.fetch = originalFetch;
  delete process.env.MEMBER_REPORTING_SECRET;
  delete process.env.MEMBER_REPORTING_REQUIRED;
});

describe("member reporting exclusions", () => {
  it("recognizes QA and owner-demo labels regardless of case", () => {
    for (const record of [
      { tags: ["QA_TEST"] }, { tags: ["qa_test"] }, { tags: ["Owner_Demo"] },
      { customFields: { is_qa_test: true } }, { custom_fields: { is_owner_demo: "TRUE" } },
      { isQaTest: true }, { metadata: { is_owner_demo: true } },
      { customFields: { qa_label: "Owner_Demo" } },
    ]) expect(hasReportingLabel(record)).toBe(true);
    for (const record of [
      {}, { tags: ["watch:member"] }, { customFields: { is_qa_test: false, is_owner_demo: "false" } },
      { tags: ["not_qa_test"] }, { firstName: "QA_TEST" },
    ]) expect(hasReportingLabel(record)).toBe(false);
  });

  it("filters both website member lists and keeps real members in order", async () => {
    process.env.DATABASE_URL = "mysql://test:test@127.0.0.1:1/test";
    dbState.rows = [
      { id: 1, email: "real1@example.invalid" },
      { id: 2, email: "QA@Example.invalid" },
      { id: 3, email: "owner@example.invalid" },
      { id: 4, email: "linked@example.invalid", stripeSubscriptionId: "sub_excluded" },
      { id: 5, email: "real2@example.invalid" },
      { id: 6, email: "tagged@example.invalid", tags: ["owner_demo"] },
    ];
    expect((await getAllWatchMembers()).map(r => r.id)).toEqual([1, 5]);
    expect((await getWatchMembersByLead("lead@example.invalid")).map(r => r.id)).toEqual([1, 5]);
  });

  it("excludes affiliate commissions by buyer, linked purchase, or subscription", async () => {
    const exclusions = await loadReportingExclusions();
    const purchases = [
      { id: "p1", email: "real@example.invalid" },
      { id: "p2", email: "other@example.invalid", stripeSubscriptionId: "sub_excluded" },
    ];
    const commissions = [
      { id: "c1", purchaseId: "p1", buyerEmail: "real@example.invalid" },
      { id: "c2", purchaseId: "p2", buyerEmail: "unknown@example.invalid" },
      { id: "c3", purchaseId: "p3", buyerEmail: "OWNER@example.invalid" },
      { id: "c4", purchaseId: "p4", buyerEmail: "x@example.invalid", tags: ["qa_test"] },
    ];
    expect(filterAffiliateCommissions(commissions, purchases, exclusions).map(c => c.id)).toEqual(["c1"]);
    expect(commissions).toHaveLength(4);
  });

  it("does not show unfiltered reports when the exclusion service fails", async () => {
    globalThis.fetch = vi.fn(async () => new Response(null, { status: 503 })) as any;
    await expect(filterReportingRows([{ email: "real@example.invalid" }])).rejects.toThrow("unavailable");
    delete process.env.MEMBER_REPORTING_SECRET;
    process.env.MEMBER_REPORTING_REQUIRED = "true";
    await expect(loadReportingExclusions()).rejects.toThrow("not configured");
  });
});
