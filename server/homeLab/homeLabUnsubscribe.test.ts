import express from "express";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { describe, expect, it } from "vitest";
import { HOME_LAB_UNSUBSCRIBED_TAG, type ContactRecord } from "../../shared/homeLab";
import { MemoryReferralLedger } from "./ledger";
import { buildDayBeforeReminder, buildHourBeforeReminder, buildRegistrationConfirmation } from "./mail";
import { reminderRecipients } from "./reminders";
import { homeLabUnsubscribeUrl, registerHomeLabUnsubscribeRoutes, signUnsubscribe, verifyUnsubscribe } from "./unsubscribe";

process.env.HOME_LAB_UNSUBSCRIBE_SECRET = "test-unsubscribe-secret";

function contact(id: string, email: string): ContactRecord {
  const now = "2026-12-17T12:00:00.000Z";
  return { id, email, firstName: "Ada", question: null, fieldNotesConsent: true, tags: ["webinar-home-lab-registered", "field-notes-consent"], partnerCode: null, firstRefAt: null, sourceUrl: null, createdAt: now, updatedAt: now };
}

describe("home-lab one-click unsubscribe", () => {
  it("signs links that only verify for that contact", () => {
    const url = homeLabUnsubscribeUrl("contact-1")!;
    expect(url).toMatch(/^https:\/\/beaconmomentum\.com\/home-lab-webinar\/unsubscribe\?c=contact-1&s=/);
    expect(verifyUnsubscribe("contact-1", signUnsubscribe("contact-1"))).toBe(true);
    expect(verifyUnsubscribe("contact-2", signUnsubscribe("contact-1"))).toBe(false);
    expect(verifyUnsubscribe("contact-1", "forged")).toBe(false);
  });

  it("puts the link and List-Unsubscribe headers in the confirmation and both reminders", () => {
    const url = homeLabUnsubscribeUrl("contact-1")!;
    const mails = [
      buildRegistrationConfirmation({ email: "a@example.com", firstName: null, partnerName: null, unsubscribeUrl: url }),
      buildDayBeforeReminder({ email: "a@example.com", firstName: null, unsubscribeUrl: url }),
      buildHourBeforeReminder({ email: "a@example.com", firstName: null, unsubscribeUrl: url }),
    ];
    for (const mail of mails) {
      expect(mail.text).toContain("Unsubscribe in one click: " + url);
      expect(mail.text).not.toContain("reply to this email and say unsubscribe");
      expect(mail.html).toContain('<a href="' + url.replace(/&/g, "&amp;") + '">');
      expect(mail.headers?.["List-Unsubscribe"]).toBe("<" + url + ">");
      expect(mail.headers?.["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    }
  });

  it("unsubscribes on the link click and on a mail client's one-click POST, and rejects bad signatures", async () => {
    const ledger = new MemoryReferralLedger();
    await ledger.saveContact(contact("contact-1", "a@example.com"));
    await ledger.saveContact(contact("contact-2", "b@example.com"));
    const app = express();
    registerHomeLabUnsubscribeRoutes(app, () => ledger);
    const server = createServer(app);
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const base = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
    try {
      const bad = await fetch(base + "/home-lab-webinar/unsubscribe?c=contact-1&s=forged");
      expect(bad.status).toBe(400);
      expect((await ledger.getContactById("contact-1"))?.tags).not.toContain(HOME_LAB_UNSUBSCRIBED_TAG);

      const get = await fetch(base + "/home-lab-webinar/unsubscribe?c=contact-1&s=" + signUnsubscribe("contact-1"));
      expect(get.status).toBe(200);
      expect(await get.text()).toContain("unsubscribed.");
      const one = (await ledger.getContactById("contact-1"))!;
      expect(one.tags).toContain(HOME_LAB_UNSUBSCRIBED_TAG);
      expect(one.fieldNotesConsent).toBe(false);

      const post = await fetch(base + "/home-lab-webinar/unsubscribe?c=contact-2&s=" + signUnsubscribe("contact-2"), {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: "List-Unsubscribe=One-Click",
      });
      expect(post.status).toBe(200);
      expect((await ledger.getContactById("contact-2"))?.tags).toContain(HOME_LAB_UNSUBSCRIBED_TAG);
      expect(reminderRecipients(await ledger.listContacts(), "dayBefore")).toHaveLength(0);
    } finally {
      server.close();
    }
  });
});
