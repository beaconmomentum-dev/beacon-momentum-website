/**
 * Home-Lab webinar admin: partners, commissions, registrants, reminders.
 *
 * Run on the hub as root (it reads the live ledger and .env.production):
 *   beacon-home-lab-admin partner:add --code jane --name "Jane Doe" --email jane@example.com --approved-by "Bob Burr"
 *   beacon-home-lab-admin partner:list
 * The wrapper is ops/home-lab-admin.sh. Partner links:
 *   https://beaconmomentum.com/home-lab-webinar?ref=<code>
 *   https://beaconmomentum.com/home-lab-pack?ref=<code>
 *   https://beaconmomentum.com/the-watch/webinar?ref=<code>
 */
import { getHomeLabLedger, homeLabLedgerPath } from "../server/homeLab/ledger";
import { deliverHomeLabMail } from "../server/homeLab/mail";
import { buildReminder, reminderRecipients } from "../server/homeLab/reminders";
import {
  approveHeldCommissions,
  buildPayoutList,
  formatUsd,
  HOME_LAB_UNSUBSCRIBED_TAG,
  normalizeEmail,
  normalizeRefCode,
  type HomeLabReminderKind,
  type PartnerRecord,
  type PartnerStatus,
} from "../shared/homeLab";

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

function links(code: string): string[] {
  return [
    "https://beaconmomentum.com/home-lab-webinar?ref=" + code,
    "https://beaconmomentum.com/home-lab-pack?ref=" + code,
    "https://beaconmomentum.com/the-watch/webinar?ref=" + code,
  ];
}

const STATUSES: PartnerStatus[] = ["active", "pending", "removed"];

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  const opts = args(rest);
  const ledger = getHomeLabLedger();
  console.log("Ledger: " + homeLabLedgerPath());

  switch (command) {
    case "partner:add": {
      const code = normalizeRefCode(need(opts, "code"));
      if (!code) throw new Error("Code must be 2-32 characters: lowercase letters, digits, - or _, starting with a letter or digit.");
      const existing = await ledger.getPartner(code);
      if (existing && !opts.update) throw new Error("Partner " + code + " already exists. Add --update to change it.");
      const status = (typeof opts.status === "string" ? opts.status : "active") as PartnerStatus;
      if (!STATUSES.includes(status)) throw new Error("--status must be active, pending or removed");
      const now = new Date().toISOString();
      const partner: PartnerRecord = {
        code,
        name: need(opts, "name"),
        email: normalizeEmail(need(opts, "email")),
        payoutMethod: typeof opts.payout === "string" ? opts.payout : existing?.payoutMethod ?? null,
        taxFormOnFile: opts["tax-form"] === true || existing?.taxFormOnFile === true,
        status,
        approvedBy: typeof opts["approved-by"] === "string" ? opts["approved-by"] : existing?.approvedBy ?? null,
        approvedAt: status === "active" ? existing?.approvedAt ?? now : existing?.approvedAt ?? null,
        agreementVersion: typeof opts.agreement === "string" ? opts.agreement : existing?.agreementVersion ?? "tim-home-lab-v1",
        // Keep any approved Watch bonus; it is managed only by watch-affiliate-admin partner:rate.
        ...(existing?.watchCommission ? { watchCommission: existing.watchCommission } : {}),
      };
      await ledger.upsertPartner(partner);
      console.log((existing ? "Updated " : "Added ") + "partner " + code + " (" + partner.status + ")");
      for (const link of links(code)) console.log("  " + link);
      return;
    }
    case "partner:status": {
      const code = normalizeRefCode(need(opts, "code"));
      const partner = code ? await ledger.getPartner(code) : null;
      if (!partner) throw new Error("No such partner");
      const status = need(opts, "status") as PartnerStatus;
      if (!STATUSES.includes(status)) throw new Error("--status must be active, pending or removed");
      partner.status = status;
      if (status === "active" && !partner.approvedAt) partner.approvedAt = new Date().toISOString();
      await ledger.upsertPartner(partner);
      console.log("Partner " + partner.code + " is now " + status);
      return;
    }
    case "partner:list": {
      const partners = await ledger.listPartners();
      if (!partners.length) console.log("No partners yet.");
      for (const p of partners) {
        console.log([p.code, p.status, p.name, p.email, p.taxFormOnFile ? "W-9 on file" : "no tax form", p.payoutMethod ?? "no payout method"].join(" | "));
      }
      return;
    }
    case "partner:link": {
      const code = normalizeRefCode(need(opts, "code"));
      if (!code) throw new Error("Bad code");
      for (const link of links(code)) console.log(link);
      return;
    }
    case "commissions": {
      const approved = approveHeldCommissions(await ledger.listCommissions(), new Date());
      const filter = typeof opts.partner === "string" ? opts.partner : null;
      const rows = approved.filter((row) => !filter || row.partnerCode === filter);
      if (!rows.length) console.log("No commission rows.");
      for (const row of rows) {
        console.log([row.partnerCode, row.packageTier, formatUsd(row.saleAmountCents), formatUsd(row.commissionCents), row.status, "hold until " + row.holdUntil.slice(0, 10), row.stripePaymentIntent].join(" | "));
      }
      for (const payout of buildPayoutList(approved)) {
        console.log("Payable now: " + payout.partnerCode + " " + formatUsd(payout.commissionCents) + (payout.payable ? "" : " (under the $50 minimum)"));
      }
      return;
    }
    case "registrants": {
      const contacts = (await ledger.listContacts()).filter((c) => c.tags.includes("webinar-home-lab-registered"));
      console.log("Registered: " + contacts.length);
      for (const kind of ["dayBefore", "hourBefore"] as HomeLabReminderKind[]) {
        console.log("  " + kind + " still to send: " + reminderRecipients(contacts, kind).length);
      }
      if (opts.list) for (const c of contacts) console.log("  " + c.email + (c.partnerCode ? " (partner " + c.partnerCode + ")" : ""));
      return;
    }
    case "unsubscribe": {
      const contact = await ledger.getContactByEmail(normalizeEmail(need(opts, "email")));
      if (!contact) throw new Error("No registrant with that email");
      contact.tags = Array.from(new Set(contact.tags.concat(HOME_LAB_UNSUBSCRIBED_TAG)));
      contact.fieldNotesConsent = false;
      contact.updatedAt = new Date().toISOString();
      await ledger.saveContact(contact);
      console.log("Unsubscribed " + contact.email + " from webinar emails and field notes.");
      return;
    }
    case "resubscribe": {
      const contact = await ledger.getContactByEmail(normalizeEmail(need(opts, "email")));
      if (!contact) throw new Error("No registrant with that email");
      contact.tags = contact.tags.filter((tag) => tag !== HOME_LAB_UNSUBSCRIBED_TAG);
      contact.updatedAt = new Date().toISOString();
      await ledger.saveContact(contact);
      console.log("Put " + contact.email + " back on the webinar reminder list.");
      return;
    }
    case "reminder:test": {
      const kind = need(opts, "kind") as HomeLabReminderKind;
      if (kind !== "dayBefore" && kind !== "hourBefore") throw new Error("--kind must be dayBefore or hourBefore");
      const to = normalizeEmail(need(opts, "to"));
      const existing = await ledger.getContactByEmail(to);
      const mail = buildReminder(kind, { id: existing?.id, email: to, firstName: typeof opts.name === "string" ? opts.name : existing?.firstName ?? null });
      if (opts.print) {
        console.log("Subject: " + mail.subject + "\n\n" + mail.text);
        return;
      }
      const sent = await deliverHomeLabMail({ ...mail, subject: "[Test] " + mail.subject });
      console.log(sent ? "Test " + kind + " reminder accepted by SendGrid for " + to : "SENDGRID_API_KEY is not set; nothing sent.");
      return;
    }
    default:
      console.log("Commands: partner:add, partner:status, partner:list, partner:link, commissions, registrants, unsubscribe, resubscribe, reminder:test");
      process.exitCode = command ? 1 : 0;
  }
}

main().catch((error) => {
  console.error("ERROR: " + (error instanceof Error ? error.message : String(error)));
  process.exit(1);
});
