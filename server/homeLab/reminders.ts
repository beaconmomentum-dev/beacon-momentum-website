/**
 * Webinar reminders for registrants of the Jan 14, 2027 session.
 *
 * The site process (always-on DigitalOcean hub, not the home lab) checks once a
 * minute. A reminder goes to each registrant once, only inside its window:
 * day-before 7:00 PM to midnight ET on Jan 13, hour-before 6:00 to 7:00 PM ET
 * on Jan 14. The sent time is written to the ledger after SendGrid accepts it.
 */
import type { ReferralLedger } from "./ledger";
import { homeLabUnsubscribeUrl } from "./unsubscribe";
import { buildDayBeforeReminder, buildHourBeforeReminder, deliverHomeLabMail, type HomeLabMailClient } from "./mail";
import { dueHomeLabReminder, HOME_LAB_UNSUBSCRIBED_TAG, type ContactRecord, type HomeLabReminderKind } from "../../shared/homeLab";

export const REGISTERED_TAG = "webinar-home-lab-registered";

export function reminderRecipients(contacts: ContactRecord[], kind: HomeLabReminderKind): ContactRecord[] {
  return contacts.filter(
    (contact) =>
      contact.tags.includes(REGISTERED_TAG) &&
      !contact.tags.includes(HOME_LAB_UNSUBSCRIBED_TAG) &&
      !contact.reminders?.[kind],
  );
}

export function buildReminder(kind: HomeLabReminderKind, contact: { id?: string; email: string; firstName: string | null }) {
  const withLink = { ...contact, unsubscribeUrl: contact.id ? homeLabUnsubscribeUrl(contact.id) : null };
  return kind === "dayBefore" ? buildDayBeforeReminder(withLink) : buildHourBeforeReminder(withLink);
}

let running = false;

export async function sendDueHomeLabReminders(
  ledger: ReferralLedger,
  options: { now?: Date; apiKey?: string; client?: HomeLabMailClient; kind?: HomeLabReminderKind } = {},
): Promise<{ kind: HomeLabReminderKind | null; sent: number; failed: number }> {
  const now = options.now ?? new Date();
  const kind = options.kind ?? dueHomeLabReminder(now);
  if (!kind || running) return { kind, sent: 0, failed: 0 };
  running = true;
  let sent = 0;
  let failed = 0;
  try {
    const recipients = reminderRecipients(await ledger.listContacts(), kind);
    for (const contact of recipients) {
      try {
        const delivered = await deliverHomeLabMail(buildReminder(kind, contact), { apiKey: options.apiKey, client: options.client });
        if (!delivered) {
          failed += 1;
          continue;
        }
        const fresh = (await ledger.getContactById(contact.id)) ?? contact;
        fresh.reminders = { ...(fresh.reminders ?? {}), [kind]: new Date().toISOString() };
        await ledger.saveContact(fresh);
        sent += 1;
      } catch (error) {
        failed += 1;
        console.error("[Home-Lab reminders] send failed", { kind, contactId: contact.id, error });
      }
    }
  } finally {
    running = false;
  }
  if (sent || failed) console.log("[Home-Lab reminders]", { kind, sent, failed });
  return { kind, sent, failed };
}

export function startHomeLabReminderScheduler(getLedger: () => ReferralLedger, intervalMs = 60_000): NodeJS.Timeout | null {
  if (process.env.HOME_LAB_REMINDERS_ENABLED === "0") return null;
  const tick = () => {
    sendDueHomeLabReminders(getLedger()).catch((error) => console.error("[Home-Lab reminders] tick failed", error));
  };
  const timer = setInterval(tick, intervalMs);
  timer.unref?.();
  setTimeout(tick, 5_000).unref?.();
  return timer;
}
