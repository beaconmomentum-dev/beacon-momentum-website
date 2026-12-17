import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import express from "express";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { describe, expect, it } from "vitest";
import {
  HOME_LAB_REMINDER_DAY_BEFORE_AT,
  HOME_LAB_REMINDER_HOUR_BEFORE_AT,
  HOME_LAB_UNSUBSCRIBED_TAG,
  dueHomeLabReminder,
  type ContactRecord,
} from "../../shared/homeLab";
import { verifyHomeLabPayment, type HomeLabPaymentLookup } from "./confirmation";
import { registerHomeLabConfirmationGate } from "./confirmationRoute";
import { MemoryReferralLedger } from "./ledger";
import { buildDayBeforeReminder, buildHourBeforeReminder, type HomeLabMailClient, type HomeLabOutboundMail } from "./mail";
import { reminderRecipients, sendDueHomeLabReminders } from "./reminders";

const PI = "pi_TESTabcdefgh123";
const SECRET = PI + "_secret_ZZZ";

function lookup(overrides: Partial<Awaited<ReturnType<HomeLabPaymentLookup["paymentIntents"]["retrieve"]>>> = {}): HomeLabPaymentLookup {
  return {
    paymentIntents: {
      retrieve: async (id: string) => {
        if (id !== PI) throw new Error("No such payment_intent");
        return {
          id: PI,
          status: "succeeded",
          client_secret: SECRET,
          amount: 119_700,
          currency: "usd",
          receipt_email: "buyer@example.com",
          metadata: { beacon_offering: "home_lab_pack", package_tier: "starter" },
          ...overrides,
        };
      },
    },
  };
}

describe("home-lab pack confirmation proof", () => {
  it("is paid only for a succeeded home-lab PaymentIntent with the matching client secret", async () => {
    expect((await verifyHomeLabPayment(lookup(), { paymentIntentId: PI, clientSecret: SECRET })).paid).toBe(true);
    expect((await verifyHomeLabPayment(lookup(), { paymentIntentId: PI, clientSecret: PI + "_secret_wrong" })).paid).toBe(false);
    expect((await verifyHomeLabPayment(lookup({ status: "requires_payment_method" }), { paymentIntentId: PI, clientSecret: SECRET })).paid).toBe(false);
    expect((await verifyHomeLabPayment(lookup({ status: "processing" }), { paymentIntentId: PI, clientSecret: SECRET })).paid).toBe(false);
    expect((await verifyHomeLabPayment(lookup({ metadata: { beacon_offering: "the_watch" } }), { paymentIntentId: PI, clientSecret: SECRET })).paid).toBe(false);
    expect((await verifyHomeLabPayment(lookup({ amount: 100 }), { paymentIntentId: PI, clientSecret: SECRET })).paid).toBe(false);
    expect((await verifyHomeLabPayment(lookup(), { paymentIntentId: "", clientSecret: "" })).paid).toBe(false);
    expect((await verifyHomeLabPayment(null, { paymentIntentId: PI, clientSecret: SECRET })).paid).toBe(false);
    const proof = await verifyHomeLabPayment(lookup(), { paymentIntentId: PI, clientSecret: SECRET });
    expect(proof.packageName).toBe("Lab Starter");
    expect(proof.email).toBe("b•••@example.com");
  });

  it("redirects an unpaid visitor to /home-lab-pack and lets a paid one through", async () => {
    const app = express();
    registerHomeLabConfirmationGate(app, () => lookup());
    app.get("/home-lab-pack/confirmation", (_req, res) => res.send("paid page"));
    const server = createServer(app);
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const base = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
    try {
      const bare = await fetch(base + "/home-lab-pack/confirmation", { redirect: "manual" });
      expect(bare.status).toBe(302);
      expect(bare.headers.get("location")).toBe("/home-lab-pack");
      const forged = await fetch(base + "/home-lab-pack/confirmation?payment_intent=" + PI + "&payment_intent_client_secret=" + PI + "_secret_nope", { redirect: "manual" });
      expect(forged.status).toBe(302);
      const paid = await fetch(base + "/home-lab-pack/confirmation?payment_intent=" + PI + "&payment_intent_client_secret=" + SECRET, { redirect: "manual" });
      expect(paid.status).toBe(200);
      expect(await paid.text()).toBe("paid page");
      expect(paid.headers.get("cache-control")).toBe("no-store");
    } finally {
      server.close();
    }
  });
});

function contact(email: string, tags: string[] = ["webinar-home-lab-registered"]): ContactRecord {
  const now = "2026-12-17T12:00:00.000Z";
  return { id: email, email, firstName: "Ada", question: null, fieldNotesConsent: false, tags, partnerCode: null, firstRefAt: null, sourceUrl: null, createdAt: now, updatedAt: now };
}

describe("home-lab webinar reminders", () => {
  it("has a day-before window on Jan 13 evening and an hour-before window on Jan 14", () => {
    expect(HOME_LAB_REMINDER_DAY_BEFORE_AT.toISOString()).toBe("2027-01-14T00:00:00.000Z");
    expect(HOME_LAB_REMINDER_HOUR_BEFORE_AT.toISOString()).toBe("2027-01-14T23:00:00.000Z");
    expect(dueHomeLabReminder(new Date("2027-01-13T23:59:00.000Z"))).toBeNull();
    expect(dueHomeLabReminder(new Date("2027-01-14T00:00:00.000Z"))).toBe("dayBefore");
    expect(dueHomeLabReminder(new Date("2027-01-14T04:59:00.000Z"))).toBe("dayBefore");
    expect(dueHomeLabReminder(new Date("2027-01-14T05:00:00.000Z"))).toBeNull();
    expect(dueHomeLabReminder(new Date("2027-01-14T23:30:00.000Z"))).toBe("hourBefore");
    expect(dueHomeLabReminder(new Date("2027-01-15T00:00:00.000Z"))).toBeNull();
  });

  it("sends each registrant each reminder once and skips unsubscribed people", async () => {
    const ledger = new MemoryReferralLedger();
    await ledger.saveContact(contact("a@example.com"));
    await ledger.saveContact(contact("b@example.com", ["webinar-home-lab-registered", HOME_LAB_UNSUBSCRIBED_TAG]));
    await ledger.saveContact(contact("c@example.com", ["something-else"]));
    const sent: HomeLabOutboundMail[] = [];
    const client: HomeLabMailClient = { setApiKey: () => undefined, send: async (m) => { sent.push(m); } };
    const first = await sendDueHomeLabReminders(ledger, { now: new Date("2027-01-14T01:00:00.000Z"), apiKey: "SG.test", client });
    expect(first).toEqual({ kind: "dayBefore", sent: 1, failed: 0 });
    expect(sent[0].to).toBe("a@example.com");
    expect(sent[0].subject).toContain("Tomorrow night");
    const again = await sendDueHomeLabReminders(ledger, { now: new Date("2027-01-14T02:00:00.000Z"), apiKey: "SG.test", client });
    expect(again.sent).toBe(0);
    const hour = await sendDueHomeLabReminders(ledger, { now: new Date("2027-01-14T23:10:00.000Z"), apiKey: "SG.test", client });
    expect(hour).toEqual({ kind: "hourBefore", sent: 1, failed: 0 });
    expect(reminderRecipients(await ledger.listContacts(), "hourBefore")).toHaveLength(0);
    const outside = await sendDueHomeLabReminders(ledger, { now: new Date("2026-12-20T00:00:00.000Z"), apiKey: "SG.test", client });
    expect(outside.kind).toBeNull();
  });

  it("writes plain reminders with the join link, calendar, and replay", () => {
    for (const mail of [buildDayBeforeReminder({ email: "a@example.com", firstName: null }), buildHourBeforeReminder({ email: "a@example.com", firstName: "Ada" })]) {
      expect(mail.text).toContain("https://beaconmomentum.com/home-lab-webinar");
      expect(mail.text).toContain("https://beaconmomentum.com/home-lab-webinar/replay");
      expect(mail.text).toContain("7:00");
      expect(mail.text).not.toMatch(/grace\s+house/i);
      expect(mail.text).not.toMatch(/!!|act now|limited time|don't miss/i);
    }
    expect(buildDayBeforeReminder({ email: "a@example.com", firstName: null }).text).toContain("home-lab-webinar-2027-01-14.ics");
  });
});

describe("home-lab ledger file sharing", () => {
  it("sees a partner the admin CLI wrote while the site process was running", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "home-lab-ledger-"));
    const file = path.join(dir, "ledger.json");
    const site = new MemoryReferralLedger(file);
    await site.saveContact(contact("a@example.com"));
    const cli = new MemoryReferralLedger(file);
    await new Promise((resolve) => setTimeout(resolve, 20));
    await cli.upsertPartner({ code: "zz-test", name: "Internal test partner", email: "t@example.com", payoutMethod: null, taxFormOnFile: false, status: "active", approvedBy: "test", approvedAt: null, agreementVersion: null });
    expect((await site.getPartner("zz-test"))?.name).toBe("Internal test partner");
    await site.saveContact(contact("b@example.com"));
    const reread = new MemoryReferralLedger(file);
    expect(await reread.getPartner("zz-test")).not.toBeNull();
    expect(await reread.getContactByEmail("a@example.com")).not.toBeNull();
    expect(await reread.getContactByEmail("b@example.com")).not.toBeNull();
    await writeFile(path.join(dir, "unused"), "x");
  });
});
