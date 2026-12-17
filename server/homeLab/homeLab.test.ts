import { createServer } from "node:http";
import { mkdtemp, readFile, readdir } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { readFileSync } from "node:fs";
import express from "express";
import Stripe from "stripe";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { NO_AI_SLOP } from "../../shared/homeLabCopy";
import {
  COMMISSION_HOLD_MS,
  HOME_LAB_OFFER_CLOSES_AT,
  HOME_LAB_ORDERS_OPEN_AT,
  HOME_LAB_PACKAGES,
  HOME_LAB_REGISTRATION_OPENS_AT,
  HOME_LAB_SESSION_ENDS_AT,
  MIN_PAYOUT_CENTS,
  approveHeldCommissions,
  buildPayoutList,
  commissionCents,
  containsSplitGraceHouse,
  decideReferralCookie,
  homeLabGoogleCalendarUrl,
  initialHomeLabPackage,
  isHomeLabPackOrdersOpen,
  isHomeLabRegistrationOpen,
  type CommissionRecord,
  type PartnerRecord,
} from "../../shared/homeLab";
import { serializeReferralCookies } from "./cookies";
import { MemoryReferralLedger } from "./ledger";
import { HOME_LAB_TRACKING_OFF, type HomeLabOutboundMail } from "./mail";
import { prepareHomeLabPayment, registerForHomeLabWebinar } from "./service";
import { registerHomeLabStripeWebhook } from "./webhook";

const NOW = new Date("2027-01-15T00:30:00.000Z");
const priorCaptureLog = process.env.MOMENTUM_CAPTURE_LOG;

beforeAll(async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "home-lab-capture-"));
  process.env.MOMENTUM_CAPTURE_LOG = path.join(dir, "capture.jsonl");
});

afterAll(() => {
  if (priorCaptureLog === undefined) delete process.env.MOMENTUM_CAPTURE_LOG;
  else process.env.MOMENTUM_CAPTURE_LOG = priorCaptureLog;
});

function partner(overrides: Partial<PartnerRecord> = {}): PartnerRecord {
  return {
    code: "tim",
    name: "Tim Partner",
    email: "tim@example.com",
    payoutMethod: "paypal",
    taxFormOnFile: true,
    status: "active",
    approvedBy: "Bob Burr",
    approvedAt: "2026-12-12T00:00:00.000Z",
    agreementVersion: "tim-v1",
    ...overrides,
  };
}

function cookieHeader(code: string, firstTouchTs: string): string {
  return serializeReferralCookies(code, firstTouchTs, false).map((cookie) => cookie.split(";")[0]).join("; ");
}

function mailer() {
  const sent: HomeLabOutboundMail[] = [];
  return {
    sent,
    client: {
      setApiKey() {},
      async send(message: HomeLabOutboundMail) {
        sent.push(message);
      },
    },
  };
}

function succeededEvent(id: string, overrides: Record<string, unknown> = {}) {
  return {
    id,
    object: "event",
    api_version: "2024-06-20",
    created: Math.floor(NOW.getTime() / 1000),
    type: "payment_intent.succeeded",
    livemode: false,
    pending_webhooks: 1,
    request: { id: null, idempotency_key: null },
    data: {
      object: {
        id: "pi_starter",
        object: "payment_intent",
        amount: 119_700,
        currency: "usd",
        receipt_email: "buyer@example.com",
        status: "succeeded",
        metadata: {
          beacon_offering: "home_lab_pack",
          source: "home-lab-webinar",
          package: "starter",
          package_tier: "starter",
          contact_id: "contact-1",
          partner_code: "tim",
          ref_code: "tim",
          first_touch_ts: "2027-01-14T00:00:00.000Z",
          buyer_email: "buyer@example.com",
        },
        ...overrides,
      },
    },
  };
}

async function postSigned(app: express.Express, payload: string, signature: string) {
  const server = createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/home-lab/stripe-webhook`, {
      method: "POST",
      headers: { "content-type": "application/json", "stripe-signature": signature },
      body: payload,
    });
    const body = await response.json();
    return { status: response.status, body };
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

describe("home-lab schedule and order gate", () => {
  it("places the session, registration, and offer window on America/New_York instants", () => {
    expect(HOME_LAB_REGISTRATION_OPENS_AT.toISOString()).toBe("2026-12-17T05:00:00.000Z");
    expect(HOME_LAB_ORDERS_OPEN_AT.toISOString()).toBe("2027-01-15T00:00:00.000Z");
    expect(HOME_LAB_SESSION_ENDS_AT.toISOString()).toBe("2027-01-15T01:00:00.000Z");
    expect(HOME_LAB_OFFER_CLOSES_AT.toISOString()).toBe("2027-01-29T04:59:59.000Z");
  });

  it("keeps real pack orders closed before January 14, 2027 at 7:00 PM ET", () => {
    const before = new Date("2027-01-14T23:59:00.000Z");
    expect(isHomeLabPackOrdersOpen(before, { nodeEnv: "production" })).toBe(false);
    expect(isHomeLabPackOrdersOpen(HOME_LAB_ORDERS_OPEN_AT, { nodeEnv: "production" })).toBe(true);
    expect(isHomeLabPackOrdersOpen(HOME_LAB_OFFER_CLOSES_AT, { nodeEnv: "production" })).toBe(true);
    expect(isHomeLabPackOrdersOpen(new Date("2027-01-29T05:00:00.000Z"), { nodeEnv: "production" })).toBe(false);
    expect(isHomeLabPackOrdersOpen(before, { nodeEnv: "production", ordersOpen: "1" })).toBe(true);
    expect(isHomeLabPackOrdersOpen(new Date("2027-01-29T05:00:00.000Z"), { nodeEnv: "production", ordersOpen: "1" })).toBe(false);
    expect(isHomeLabPackOrdersOpen(before, { nodeEnv: "development" })).toBe(true);
    expect(isHomeLabPackOrdersOpen(before, { nodeEnv: "development", ordersOpen: "0" })).toBe(false);
  });

  it("opens registration on December 17, 2026 (Bob opened it early), with the same env override", () => {
    const before = new Date("2026-12-17T04:59:00.000Z");
    expect(isHomeLabRegistrationOpen(before, { nodeEnv: "production" })).toBe(false);
    expect(isHomeLabRegistrationOpen(HOME_LAB_REGISTRATION_OPENS_AT, { nodeEnv: "production" })).toBe(true);
    expect(isHomeLabRegistrationOpen(before, { nodeEnv: "production", registrationOpen: "1" })).toBe(true);
  });
});

describe("home-lab registration and first-touch referral", () => {
  it("saves one contact, keeps field notes unchecked, and writes the intake log", async () => {
    const ledger = new MemoryReferralLedger();
    await ledger.upsertPartner(partner());
    const dir = await mkdtemp(path.join(tmpdir(), "home-lab-reg-"));
    const logPath = path.join(dir, "capture.jsonl");
    const mail = mailer();
    const result = await registerForHomeLabWebinar(
      {
        email: "  Buyer@Example.com ",
        firstName: "Ada",
        question: "Where does private work stay?",
        requestedCode: "TIM",
        env: { nodeEnv: "production", registrationOpen: "1" },
        now: NOW,
        logPath,
        apiKey: "test-key",
        mailClient: mail.client,
      },
      ledger,
    );

    expect(result.partnerCode).toBe("tim");
    expect(result.confirmationSent).toBe(true);
    const contact = await ledger.getContactByEmail("buyer@example.com");
    expect(contact?.tags).toEqual(["webinar-home-lab-registered", "field-notes-consent", "partner:tim"].filter((tag) => tag !== "field-notes-consent"));
    expect(contact?.fieldNotesConsent).toBe(false);
    expect(contact?.question).toBe("Where does private work stay?");
    const logged = JSON.parse(await readFile(logPath, "utf8"));
    expect(logged.email).toBe("buyer@example.com");
    expect(logged.tags).toContain("webinar-home-lab-registered");
    expect(logged.tags).not.toContain("field-notes-consent");
    expect(mail.sent).toHaveLength(2);
    expect(mail.sent.every((message) => message.trackingSettings.clickTracking.enable === false)).toBe(true);
    expect(mail.sent[1]?.to).toBe("buyer@example.com");
  });

  it("lets the first partner win for 90 days, then accepts a new one", async () => {
    const ledger = new MemoryReferralLedger();
    await ledger.upsertPartner(partner());
    await ledger.upsertPartner(partner({ code: "ada", name: "Ada Partner", email: "ada@example.com" }));
    const first = new Date("2027-01-01T15:00:00.000Z");
    await registerForHomeLabWebinar(
      {
        email: "buyer@example.com",
        requestedCode: "tim",
        env: { nodeEnv: "production", registrationOpen: "1" },
        now: first,
        apiKey: "",
      },
      ledger,
    );

    const during = new Date(first.getTime() + 10 * 24 * 60 * 60 * 1000);
    await registerForHomeLabWebinar(
      {
        email: "buyer@example.com",
        requestedCode: "ada",
        cookieHeader: cookieHeader("ada", during.toISOString()),
        env: { nodeEnv: "production", registrationOpen: "1" },
        now: during,
        apiKey: "",
      },
      ledger,
    );
    expect((await ledger.getContactByEmail("buyer@example.com"))?.partnerCode).toBe("tim");

    const fresh = new MemoryReferralLedger();
    await fresh.upsertPartner(partner());
    await fresh.upsertPartner(partner({ code: "ada", name: "Ada Partner", email: "ada@example.com" }));
    const staleTouch = new Date(NOW.getTime() - 91 * 24 * 60 * 60 * 1000).toISOString();
    await registerForHomeLabWebinar(
      {
        email: "second@example.com",
        requestedCode: "ada",
        cookieHeader: cookieHeader("tim", staleTouch),
        env: { nodeEnv: "production", registrationOpen: "1" },
        now: NOW,
        apiKey: "",
      },
      fresh,
    );
    expect((await fresh.getContactByEmail("second@example.com"))?.partnerCode).toBe("ada");
  });

  it("does not capture an inactive partner or a honeypot", async () => {
    const ledger = new MemoryReferralLedger();
    await ledger.upsertPartner(partner({ status: "pending" }));
    const decision = decideReferralCookie({
      now: NOW,
      requestedCode: "tim",
      existingCode: null,
      existingFirstTouchTs: null,
      lookup: () => partner({ status: "pending" }),
    });
    expect(decision.setCookie).toBe(false);

    const dir = await mkdtemp(path.join(tmpdir(), "home-lab-hp-"));
    const result = await registerForHomeLabWebinar(
      {
        email: "bot@example.com",
        website: "https://spam.example",
        env: { nodeEnv: "production", registrationOpen: "1" },
        logPath: path.join(dir, "capture.jsonl"),
      },
      ledger,
    );
    expect(result.honeypot).toBe(true);
    expect(await ledger.getContactByEmail("bot@example.com")).toBeNull();
    const logged = await readFile(path.join(dir, "capture.jsonl"), "utf8");
    expect(logged).toContain('"honeypot":true');
    expect(logged).not.toContain("spam.example");
  });

  it("refuses registration before it opens in production", async () => {
    const ledger = new MemoryReferralLedger();
    await expect(
      registerForHomeLabWebinar(
        {
          email: "early@example.com",
          env: { nodeEnv: "production" },
          now: new Date("2026-12-16T15:00:00.000Z"),
        },
        ledger,
      ),
    ).rejects.toThrow(/isn't open right now/);
  });

  it("sets a 90-day HttpOnly SameSite=Lax cookie", () => {
    const [codeCookie, touchCookie] = serializeReferralCookies("tim", NOW.toISOString(), true);
    expect(codeCookie).toContain("bm_ref=tim");
    expect(codeCookie).toContain("Max-Age=7776000");
    expect(codeCookie).toContain("HttpOnly");
    expect(codeCookie).toContain("SameSite=Lax");
    expect(codeCookie).toContain("Secure");
    expect(touchCookie.startsWith("bm_ref_at=")).toBe(true);
    expect(serializeReferralCookies("tim", NOW.toISOString(), false)[0]).not.toContain("Secure");
  });
});

describe("home-lab checkout gating and Stripe metadata", () => {
  it("does not create a PaymentIntent before the session in production", async () => {
    const ledger = new MemoryReferralLedger();
    const stripe = {
      customers: { list: async () => { throw new Error("stripe called"); }, create: async () => { throw new Error("stripe called"); }, update: async () => { throw new Error("stripe called"); } },
      paymentIntents: { create: async () => { throw new Error("stripe called"); } },
    };
    await expect(
      prepareHomeLabPayment(
        {
          email: "buyer@example.com",
          name: "Buyer",
          packageTier: "starter",
          attemptId: "8d1c4c2e-6b1a-4f0e-9c2a-0b5d9a1e7c11",
          env: { nodeEnv: "production" },
          now: new Date("2027-01-14T23:00:00.000Z"),
        },
        ledger,
        stripe,
      ),
    ).rejects.toThrow(/January 14, 2027/);
  });

  it("creates an on-site PaymentIntent with referral metadata and the server price", async () => {
    const ledger = new MemoryReferralLedger();
    await ledger.upsertPartner(partner());
    await registerForHomeLabWebinar(
      {
        email: "buyer@example.com",
        requestedCode: "tim",
        env: { nodeEnv: "production", registrationOpen: "1" },
        now: new Date("2027-01-10T15:00:00.000Z"),
        apiKey: "",
      },
      ledger,
    );
    const created: Array<Record<string, unknown>> = [];
    const stripe = {
      customers: {
        list: async () => ({ data: [] as Array<{ id: string }> }),
        create: async (params: { metadata: Record<string, string> }) => {
          created.push({ kind: "customer", ...params });
          return { id: "cus_1" };
        },
        update: async () => ({ id: "cus_1" }),
      },
      paymentIntents: {
        create: async (params: { amount: number; metadata: Record<string, string> }, options?: { idempotencyKey?: string }) => {
          created.push({ kind: "payment_intent", options, ...params });
          return { id: "pi_1", client_secret: "secret_1" };
        },
      },
    };
    const result = await prepareHomeLabPayment(
      {
        email: "buyer@example.com",
        name: "Buyer Example",
        packageTier: "plan",
        attemptId: "8d1c4c2e-6b1a-4f0e-9c2a-0b5d9a1e7c22",
        cookieHeader: cookieHeader("ada", NOW.toISOString()),
        env: { nodeEnv: "production" },
        now: HOME_LAB_ORDERS_OPEN_AT,
      },
      ledger,
      stripe,
    );
    expect(result.clientSecret).toBe("secret_1");
    const intent = created.find((entry) => entry.kind === "payment_intent");
    const customer = created.find((entry) => entry.kind === "customer");
    expect(intent?.amount).toBe(HOME_LAB_PACKAGES.plan.amountCents);
    expect(intent?.metadata).toMatchObject({
      package_tier: "plan",
      ref_code: "tim",
      partner_code: "tim",
      source: "home-lab-webinar",
      beacon_offering: "home_lab_pack",
    });
    expect(customer?.metadata).toMatchObject({ ref_code: "tim", package_tier: "plan", first_touch_ts: "2027-01-10T15:00:00.000Z" });
    expect(String((intent?.options as { idempotencyKey: string }).idempotencyKey)).toContain("8d1c4c2e");
    expect(intent?.automatic_payment_methods).toEqual({ enabled: true, allow_redirects: "never" });
  });

  it("does not preselect a package or a Watch add-on", () => {
    expect(initialHomeLabPackage("")).toBeNull();
    expect(initialHomeLabPackage("?package=starter")).toBe("starter");
    expect(initialHomeLabPackage("?package=plan")).toBe("plan");
    expect(initialHomeLabPackage("?package=watch")).toBeNull();
    expect(commissionCents(119_700, 4_000)).toBe(47_880);
    expect(commissionCents(159_700, 3_000)).toBe(47_910);
  });
});

describe("home-lab signed webhook ledger", () => {
  const secret = "whsec_home_lab_test";
  const stripe = new Stripe("sk_test_home_lab");

  async function send(ledger: MemoryReferralLedger, event: unknown, signature?: string) {
    const app = express();
    registerHomeLabStripeWebhook(app, { secretKey: "sk_test_home_lab", webhookSecret: secret, ledger, apiKey: "" });
    const payload = JSON.stringify(event);
    const header = signature ?? stripe.webhooks.generateTestHeaderString({ payload, secret });
    return postSigned(app, payload, header);
  }

  it("rejects a missing or invalid signature and an unconfigured endpoint", async () => {
    const ledger = new MemoryReferralLedger();
    const payload = JSON.stringify(succeededEvent("evt_bad"));
    const app = express();
    registerHomeLabStripeWebhook(app, { secretKey: "sk_test_home_lab", webhookSecret: secret, ledger });
    const missing = await postSigned(app, payload, "");
    expect(missing.status).toBe(400);
    const invalid = await send(ledger, succeededEvent("evt_bad"), "t=1,v1=not-a-signature");
    expect(invalid.status).toBe(400);
    expect(await ledger.listCommissions()).toHaveLength(0);

    const closed = express();
    registerHomeLabStripeWebhook(closed, { secretKey: "", webhookSecret: "", ledger });
    const unconfigured = await postSigned(closed, payload, "t=1,v1=x");
    expect(unconfigured.status).toBe(503);
  });

  it("records a pending 40% commission and voids it on refund", async () => {
    const ledger = new MemoryReferralLedger();
    await ledger.upsertPartner(partner());
    const event = succeededEvent("evt_paid");
    const paid = await send(ledger, event);
    expect(paid.status).toBe(200);
    expect(paid.body.action).toBe("commission_pending");
    const duplicate = await send(ledger, event);
    expect(duplicate.body.action).toBe("duplicate");
    const commissions = await ledger.listCommissions();
    expect(commissions).toHaveLength(1);
    expect(commissions[0]).toMatchObject({
      partnerCode: "tim",
      packageTier: "starter",
      saleAmountCents: 119_700,
      rateBps: 4_000,
      commissionCents: 47_880,
      status: "pending",
    });
    expect(Date.parse(commissions[0]!.holdUntil) - Date.parse(commissions[0]!.createdAt)).toBe(COMMISSION_HOLD_MS);
    expect((await ledger.getPurchase("pi_starter"))?.status).toBe("active");

    const refund = {
      ...succeededEvent("evt_refund"),
      type: "charge.refunded",
      data: { object: { id: "ch_1", object: "charge", payment_intent: "pi_starter", refunded: true } },
    };
    const refunded = await send(ledger, refund);
    expect(refunded.body.action).toBe("refunded");
    expect((await ledger.listCommissions())[0]?.status).toBe("void");
    expect((await ledger.getPurchase("pi_starter"))?.status).toBe("revoked");
    expect((await ledger.getContactByEmail("buyer@example.com"))?.tags).toContain("access-revoked-home-lab-pack");
  });

  it("does not pay a self-referral, a second purchase, or a failed payment", async () => {
    const ledger = new MemoryReferralLedger();
    await ledger.upsertPartner(partner({ email: "buyer@example.com" }));
    const self = await send(ledger, succeededEvent("evt_self", { id: "pi_self" }));
    expect(self.body.action).toBe("purchase_recorded");
    expect(await ledger.listCommissions()).toHaveLength(0);

    const other = new MemoryReferralLedger();
    await other.upsertPartner(partner());
    await send(other, succeededEvent("evt_first", { id: "pi_first" }));
    const second = await send(other, succeededEvent("evt_second", {
      id: "pi_second",
      amount: 159_700,
      metadata: {
        beacon_offering: "home_lab_pack",
        source: "home-lab-webinar",
        package: "plan",
        package_tier: "plan",
        ref_code: "tim",
        partner_code: "tim",
        buyer_email: "buyer@example.com",
        first_touch_ts: "2027-01-14T00:00:00.000Z",
      },
    }));
    expect(second.body.action).toBe("purchase_recorded");
    expect(await other.listCommissions()).toHaveLength(1);

    const failedLedger = new MemoryReferralLedger();
    const failed = await send(failedLedger, {
      ...succeededEvent("evt_failed"),
      type: "payment_intent.payment_failed",
    });
    expect(failed.body.action).toBe("payment_failed");
    expect(await failedLedger.listCommissions()).toHaveLength(0);
    expect((await failedLedger.getPurchase("pi_starter"))?.status).toBe("failed");
  });

  it("records checkout.session.completed with the same ledger rules", async () => {
    const ledger = new MemoryReferralLedger();
    await ledger.upsertPartner(partner());
    const session = {
      ...succeededEvent("evt_session"),
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_1",
          object: "checkout.session",
          payment_intent: "pi_session",
          amount_total: 159_700,
          currency: "usd",
          customer_email: "buyer@example.com",
          metadata: {
            beacon_offering: "home_lab_pack",
            source: "home-lab-webinar",
            package: "plan",
            package_tier: "plan",
            ref_code: "tim",
            partner_code: "tim",
            buyer_email: "buyer@example.com",
            first_touch_ts: "2027-01-14T00:00:00.000Z",
          },
        },
      },
    };
    const result = await send(ledger, session);
    expect(result.body.action).toBe("commission_pending");
    expect((await ledger.listCommissions())[0]?.commissionCents).toBe(47_910);
  });

  it("approves held commissions and withholds payouts under $50", () => {
    const base: CommissionRecord = {
      id: "c1",
      stripePaymentIntent: "pi_1",
      stripeEventId: "evt_1",
      contactId: "contact",
      partnerCode: "tim",
      packageTier: "starter",
      saleAmountCents: 119_700,
      rateBps: 4_000,
      commissionCents: 47_880,
      status: "pending",
      statusBeforeHold: null,
      holdUntil: new Date(NOW.getTime() - 1000).toISOString(),
      paidAt: null,
      payoutRef: null,
      createdAt: new Date(NOW.getTime() - COMMISSION_HOLD_MS - 1000).toISOString(),
    };
    const approved = approveHeldCommissions([base], NOW);
    expect(approved[0]?.status).toBe("approved");
    expect(buildPayoutList(approved)[0]?.payable).toBe(true);
    const small = buildPayoutList([{ ...base, id: "c2", status: "approved", commissionCents: MIN_PAYOUT_CENTS - 1 }]);
    expect(small[0]?.payable).toBe(false);
    const stillHeld = approveHeldCommissions([{ ...base, holdUntil: new Date(NOW.getTime() + 60_000).toISOString() }], NOW);
    expect(stillHeld[0]?.status).toBe("pending");
  });
});

describe("home-lab copy rules", () => {
  it("spells GraceHouse as one word and leaves out age and semi-retired", async () => {
    expect(containsSplitGraceHouse("GraceHouse")).toBe(false);
    expect(containsSplitGraceHouse("Grace House")).toBe(true);
    const files = [
      "shared/homeLab.ts",
      "shared/homeLabCopy.ts",
      "client/src/components/NoAiSlopStatement.tsx",
      "client/src/components/HomeLabLayout.tsx",
      "client/src/pages/HomeLabWebinarPage.tsx",
      "client/src/pages/HomeLabThanksPage.tsx",
      "client/src/pages/HomeLabReplayPage.tsx",
      "client/src/pages/HomeLabWorksheetPage.tsx",
      "client/src/pages/HomeLabPackPage.tsx",
      "client/src/pages/HomeLabPackConfirmationPage.tsx",
    ];
    const serverDir = path.resolve(process.cwd(), "server/homeLab");
    for (const file of await readdir(serverDir)) {
      if (file.endsWith(".ts") && !file.endsWith(".test.ts")) files.push(path.join("server/homeLab", file));
    }
    const source = files.map((file) => readFileSync(path.resolve(process.cwd(), file), "utf8")).join("\n");
    expect(source).not.toMatch(/grace\s+house/i);
    expect(source).not.toMatch(/semi-retired/i);
    expect(source).not.toMatch(/\b\d{2}\s*years?\s*old\b/i);
    expect(source).not.toContain("checkout.stripe.com");
    expect(source).not.toContain("redirectToCheckout");
    expect(NO_AI_SLOP.lead).toContain("I approve every word.");
    expect(NO_AI_SLOP.avatar).toContain("digital avatar");
    expect(source).toMatch(/nothing is pre-checked/i);
    expect(homeLabGoogleCalendarUrl()).toContain("20270115T000000Z%2F20270115T010000Z");
    const ics = readFileSync(path.resolve(process.cwd(), "client/public/downloads/home-lab-webinar-2027-01-14.ics"), "utf8");
    expect(ics).toContain("DTSTART:20270115T000000Z");
    expect(ics).toContain("DTEND:20270115T010000Z");
  });

  it("round-trips the ledger snapshot", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "home-lab-ledger-"));
    const file = path.join(dir, "ledger.json");
    const ledger = new MemoryReferralLedger(file);
    await ledger.upsertPartner(partner());
    const reloaded = new MemoryReferralLedger(file);
    expect((await reloaded.getPartner("tim"))?.name).toBe("Tim Partner");
  });
});
