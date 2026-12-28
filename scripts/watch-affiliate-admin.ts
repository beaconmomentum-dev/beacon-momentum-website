/**
 * Watch webinar TIM affiliate admin.
 *
 *   pnpm exec tsx scripts/watch-affiliate-admin.ts partner:link --code tim
 *   pnpm exec tsx scripts/watch-affiliate-admin.ts commissions
 *   pnpm exec tsx scripts/watch-affiliate-admin.ts dfy:attach --email buyer@example.com --amount 2497 --payment-ref pi_123 --partner tim
 *   pnpm exec tsx scripts/watch-affiliate-admin.ts login:link --email partner@example.com
 */
import { getHomeLabLedger } from "../server/homeLab/ledger";
import { getWatchAffiliateLedger, watchAffiliateLedgerPath } from "../server/watchAffiliate/ledger";
import { attachDoneForYouSale, refreshPayableStatus } from "../server/watchAffiliate/applySale";
import { issueWatchAffiliateLogin } from "../server/watchAffiliate/auth";
import { formatUsd, normalizeEmail, normalizeRefCode } from "../shared/homeLab";
import { publicCommissionStatus, watchWebinarPartnerLink } from "../shared/watchAffiliate";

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

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  const opts = args(rest);
  const partners = getHomeLabLedger();
  const affiliate = getWatchAffiliateLedger();
  console.log("Watch affiliate ledger: " + watchAffiliateLedgerPath());

  switch (command) {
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
      const rows = (await affiliate.listCommissions()).map((row) => refreshPayableStatus(row, now));
      if (!rows.length) console.log("No Watch webinar commission rows.");
      for (const row of rows) {
        console.log(
          [
            row.partnerCode,
            row.offer,
            formatUsd(row.saleAmountCents),
            formatUsd(row.commissionCents),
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
      console.log("Commands: partner:link, commissions, dfy:attach, login:link, commission:paid");
      process.exitCode = command ? 1 : 0;
  }
}

main().catch((error) => {
  console.error("ERROR: " + (error instanceof Error ? error.message : String(error)));
  process.exit(1);
});
