/**
 * Watch webinar TIM affiliate admin.
 *
 *   pnpm exec tsx scripts/watch-affiliate-admin.ts partner:link --code tim
 *   pnpm exec tsx scripts/watch-affiliate-admin.ts commissions
 *   pnpm exec tsx scripts/watch-affiliate-admin.ts dfy:attach --email buyer@example.com --amount 2497 --payment-ref pi_123 --partner tim
 *   pnpm exec tsx scripts/watch-affiliate-admin.ts login:link --email partner@example.com
 *   pnpm exec tsx scripts/watch-affiliate-admin.ts partner:rate --code tim --bps 2000 --approval-ref "Bob email 2027-01-02" --effective-at 2027-01-02 [--approved-by "Bob Burr"] [--dry-run]
 *   pnpm exec tsx scripts/watch-affiliate-admin.ts partner:rate-clear --code tim [--dry-run]
 *   pnpm exec tsx scripts/watch-affiliate-admin.ts partner:rates
 *
 * A partner bonus is added on top of the fixed Watch commission, capped at 20%
 * (2000 bps), and applies only to Watch sales paid on or after --effective-at.
 */
import { getHomeLabLedger } from "../server/homeLab/ledger";
import { filterAffiliateCommissions, loadReportingExclusions } from "../server/reporting-exclusions";
import { getWatchAffiliateLedger, watchAffiliateLedgerPath } from "../server/watchAffiliate/ledger";
import { attachDoneForYouSale, refreshPayableStatus } from "../server/watchAffiliate/applySale";
import { issueWatchAffiliateLogin } from "../server/watchAffiliate/auth";
import { formatUsd, normalizeEmail, normalizeRefCode } from "../shared/homeLab";
import {
  WATCH_AFFILIATE_FIXED_COMMISSION_CENTS,
  parseWatchPartnerBonus,
  publicCommissionStatus,
  watchAffiliateBonusForSale,
  watchWebinarPartnerLink,
} from "../shared/watchAffiliate";
import { WATCH_WEBINAR_TIERS } from "../shared/watchWebinarOffer";
import type { PartnerRecord } from "../shared/homeLab";

function args(argv: string[]): Record<string, string | true> {
  const out: Record<string, string | true> = {};
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    if (!key.startsWith("--")) continue;
    const next = argv[i + 1];
    if (next && !next.startsWith("--")) {
      out[key.slice(2)] = next;
      i += 1;
    } else {
      out[key.slice(2)] = true;
    }
  }
  return out;
}

function need(opts: Record<string, string | true>, name: string): string {
  const value = opts[name];
  if (typeof value !== "string" || !value.trim()) throw new Error("Missing --" + name);
  return value.trim();
}

function bonusPreview(partner: PartnerRecord, paidAt: Date): string[] {
  const tiers = [
    ["watch_only", "$997"],
    ["watch_diy_lab", "$1,497"],
    ["watch_diy_lab_agents", "$1,997"],
  ] as const;
  return tiers.map(([tier, label]) => {
    const saleAmountCents = WATCH_WEBINAR_TIERS[tier].totalCents;
    const fixed = WATCH_AFFILIATE_FIXED_COMMISSION_CENTS[tier];
    const bonus = watchAffiliateBonusForSale({ partner, offer: tier, saleAmountCents, paidAt });
    return (
      "  " + label + ": " + formatUsd(fixed) + " + " + formatUsd(bonus.bonusCommissionCents) +
      " = " + formatUsd(fixed + bonus.bonusCommissionCents) +
      (bonus.bonusBps ? " (bonus " + bonus.bonusBps + " bps)" : " (no bonus)")
    );
  });
}

function describeBonus(partner: PartnerRecord): string {
  const b = partner.watchCommission;
  if (!b) return "fixed rate only";
  return "bonus " + b.bps + " bps from " + b.effectiveAt + " | approval: " + b.approvalRef +
    (b.approvedBy ? " | by " + b.approvedBy : "");
}

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  const opts = args(rest);
  const partners = getHomeLabLedger();
  const affiliate = getWatchAffiliateLedger();
  console.log("Watch affiliate ledger: " + watchAffiliateLedgerPath());

  switch (command) {
    case "partner:rate": {
      const code = normalizeRefCode(need(opts, "code"));
      const partner = code ? await partners.getPartner(code) : null;
      if (!partner) throw new Error("No such partner: " + (code ?? need(opts, "code")));
      if (partner.status !== "active") throw new Error("Partner " + partner.code + " is " + partner.status + ", not active. A bonus can only be set on an active partner.");
      const parsed = parseWatchPartnerBonus({
        bps: need(opts, "bps"),
        approvalRef: need(opts, "approval-ref"),
        effectiveAt: need(opts, "effective-at"),
        approvedBy: typeof opts["approved-by"] === "string" ? opts["approved-by"] : "Bob Burr",
      });
      if (!parsed.ok) throw new Error(parsed.error);
      const updated: PartnerRecord = { ...partner, watchCommission: parsed.bonus };
      const dryRun = opts["dry-run"] === true;
      if (!dryRun) await partners.upsertPartner(updated);
      console.log((dryRun ? "DRY RUN (nothing written): would set " : "Set ") + "partner " + partner.code + " " + describeBonus(updated));
      console.log("Previously: " + describeBonus(partner));
      console.log("Commission per sale paid on or after " + parsed.bonus.effectiveAt + ":");
      for (const line of bonusPreview(updated, new Date(parsed.bonus.effectiveAt))) console.log(line);
      console.log("  Done-for-you: 15% of the amount paid (bonus does not apply)");
      console.log("Sales paid before the start date, and commissions already recorded, are not changed.");
      return;
    }
    case "partner:rate-clear": {
      const code = normalizeRefCode(need(opts, "code"));
      const partner = code ? await partners.getPartner(code) : null;
      if (!partner) throw new Error("No such partner: " + (code ?? need(opts, "code")));
      const dryRun = opts["dry-run"] === true;
      if (!partner.watchCommission) {
        console.log("Partner " + partner.code + " has no bonus set. Nothing to clear.");
        return;
      }
      const updated: PartnerRecord = { ...partner };
      delete updated.watchCommission;
      if (!dryRun) await partners.upsertPartner(updated);
      console.log((dryRun ? "DRY RUN (nothing written): would clear " : "Cleared ") + "bonus on partner " + partner.code + " (was " + describeBonus(partner) + ")");
      console.log("Commissions already recorded keep the amounts they were recorded with.");
      return;
    }
    case "partner:rates": {
      const list = await partners.listPartners();
      if (!list.length) console.log("No partners yet.");
      for (const p of list) console.log([p.code, p.status, p.name, describeBonus(p)].join(" | "));
      return;
    }
    case "partner:link": {
      const code = normalizeRefCode(need(opts, "code"));
      if (!code) throw new Error("Bad code");
      const partner = await partners.getPartner(code);
      if (!partner) throw new Error("No such partner");
      console.log(watchWebinarPartnerLink(code));
      return;
    }
    case "commissions": {
      const now = new Date();
      const rows = filterAffiliateCommissions(await affiliate.listCommissions(), await affiliate.listPurchases(), await loadReportingExclusions()).map((row) => refreshPayableStatus(row, now));
      if (!rows.length) console.log("No Watch webinar commission rows.");
      for (const row of rows) {
        console.log(
          [
            row.partnerCode,
            row.offer,
            formatUsd(row.saleAmountCents),
            formatUsd(row.commissionCents) +
              ((row.bonusCommissionCents ?? 0) > 0
                ? " (fixed " + formatUsd(row.fixedCommissionCents ?? row.commissionCents - (row.bonusCommissionCents ?? 0)) +
                  " + bonus " + formatUsd(row.bonusCommissionCents ?? 0) + " @ " + (row.bonusBps ?? "?") + " bps)"
                : ""),
            publicCommissionStatus(row, now),
            "release " + row.holdUntil.slice(0, 10),
            row.buyerEmail,
          ].join(" | "),
        );
      }
      return;
    }
    case "dfy:attach": {
      const amount = Number(need(opts, "amount"));
      const amountCents = amount >= 1000 && Number.isInteger(amount) ? amount : Math.round(amount * 100);
      const result = await attachDoneForYouSale({
        email: normalizeEmail(need(opts, "email")),
        amountCents,
        paymentRef: need(opts, "payment-ref"),
        partnerCode: typeof opts.partner === "string" ? opts.partner : null,
        affiliate,
        partners,
      });
      console.log(result.action + (result.commissionCents != null ? " " + formatUsd(result.commissionCents) : ""));
      if (result.action === "unattributed") {
        console.log("Could not tie this payment automatically. Re-run with --partner CODE.");
      }
      return;
    }
    case "login:link": {
      const issued = await issueWatchAffiliateLogin({
        email: need(opts, "email"),
        partners,
        ledger: affiliate,
      });
      if (!issued) throw new Error("That email is not an approved partner or admin.");
      console.log("https://beaconmomentum.com/partners/watch?token=" + issued.token);
      return;
    }
    case "commission:paid": {
      const id = need(opts, "id");
      const rows = await affiliate.listCommissions();
      const row = rows.find((item) => item.id === id);
      if (!row) throw new Error("No such commission");
      row.status = "paid";
      row.paidAt = new Date().toISOString();
      row.payoutRef = typeof opts.payout === "string" ? opts.payout : row.payoutRef;
      await affiliate.saveCommission(row);
      console.log("Marked " + id + " paid.");
      return;
    }
    default:
      console.log("Commands: partner:link, partner:rate, partner:rate-clear, partner:rates, commissions, dfy:attach, login:link, commission:paid");
      process.exitCode = command ? 1 : 0;
  }
}

main().catch((error) => {
  console.error("ERROR: " + (error instanceof Error ? error.message : String(error)));
  process.exit(1);
});
