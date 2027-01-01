/**
 * Reporting filters for internal QA and owner-demo accounts.
 * Stored purchases, commissions and Stripe records are never changed here.
 */
const labels = new Set(["qa_test", "owner_demo", "is_qa_test", "is_owner_demo"]);
const valueKeys = new Set(["qa_label", "label", "labels", "tag", "tags", "reporting_label"]);

export type ReportingExclusions = {
  emails: Set<string>;
  subscriptions: Set<string>;
};

function norm(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function hasReportingLabel(record: unknown): boolean {
  if (!record || typeof record !== "object" || Array.isArray(record)) return false;
  for (const [raw, value] of Object.entries(record as Record<string, unknown>)) {
    const key = raw.replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
    if (labels.has(key) && (value === true || value === 1 || ["true", "1", "yes"].includes(norm(value)))) return true;
    if (valueKeys.has(key)) {
      if (labels.has(norm(value))) return true;
      if (Array.isArray(value) && value.some(v => labels.has(norm(v)))) return true;
    }
    if (["metadata", "custom_fields"].includes(key) && hasReportingLabel(value)) return true;
  }
  return false;
}

export async function loadReportingExclusions(): Promise<ReportingExclusions> {
  const secret = process.env.MEMBER_REPORTING_SECRET?.trim() ?? "";
  if (!secret) {
    const productionHost = process.env.NODE_ENV === "production" && process.env.PORT === "3012";
    if (process.env.MEMBER_REPORTING_REQUIRED === "true" || productionHost) {
      throw new Error("Member reporting exclusions are not configured");
    }
    return { emails: new Set(), subscriptions: new Set() };
  }
  const url = process.env.MEMBER_REPORTING_URL?.trim() ||
    "http://127.0.0.1:3014/api/internal/reporting-exclusions";
  const response = await fetch(url, {
    headers: { authorization: "Bearer " + secret },
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Member reporting exclusions are unavailable");
  const body = await response.json() as { emails?: unknown; subscriptions?: unknown };
  if (!Array.isArray(body.emails) || !Array.isArray(body.subscriptions) ||
      !body.emails.every(v => typeof v === "string") ||
      !body.subscriptions.every(v => typeof v === "string")) {
    throw new Error("Member reporting exclusions response is invalid");
  }
  return {
    emails: new Set((body.emails as string[]).map(norm)),
    subscriptions: new Set(body.subscriptions as string[]),
  };
}

type ReportRow = {
  email?: string | null;
  buyerEmail?: string | null;
  stripeSubscriptionId?: string | null;
};

export function isExcludedReportRow(row: ReportRow, exclusions: ReportingExclusions): boolean {
  return hasReportingLabel(row) ||
    Boolean(row.email && exclusions.emails.has(norm(row.email))) ||
    Boolean(row.buyerEmail && exclusions.emails.has(norm(row.buyerEmail))) ||
    Boolean(row.stripeSubscriptionId && exclusions.subscriptions.has(row.stripeSubscriptionId));
}

export async function filterReportingRows<T extends ReportRow>(rows: T[]): Promise<T[]> {
  const exclusions = await loadReportingExclusions();
  return rows.filter(row => !isExcludedReportRow(row, exclusions));
}

/** Exclude commissions whose buyer, purchase subscription, or purchase itself is labeled. */
export function filterAffiliateCommissions<
  C extends ReportRow & { purchaseId: string },
  P extends ReportRow & { id: string },
>(commissions: C[], purchases: P[], exclusions: ReportingExclusions): C[] {
  const excludedPurchases = new Set(
    purchases.filter(p => isExcludedReportRow(p, exclusions)).map(p => p.id),
  );
  return commissions.filter(c => !isExcludedReportRow(c, exclusions) && !excludedPurchases.has(c.purchaseId));
}
