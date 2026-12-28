import { describe, expect, it } from "vitest";
import type { PartnerRecord } from "../../shared/homeLab";
import {
  chooseWatchAffiliatePartner,
  decideWatchAffiliateCookie,
  doneForYouCommissionCents,
  publicCommissionStatus,
  watchAffiliateCommissionForAmount,
  watchAffiliateHoldUntil,
  watchWebinarPartnerLink,
} from "../../shared/watchAffiliate";
import { MemoryReferralLedger } from "../homeLab/ledger";
import { consumeWatchAffiliateLogin, issueWatchAffiliateLogin, readWatchAffiliateSession } from "./auth";
import { applyWatchAffiliateStripeEvent, attachDoneForYouSale, recordWatchWebinarPaidSale } from "./applySale";
import { MemoryWatchAffiliateLedger, WATCH_AFFILIATE_PRODUCTION_LEDGER_PATH, watchAffiliateLedgerPath } from "./ledger";
import { watchInvoicePaymentIntentId } from "./invoicePayment";
import { buildWatchAffiliateLoginMail, deliverWatchAffiliateMail } from "./mail";
import { appRouter } from "../routers";
import type { HomeLabMailClient, HomeLabOutboundMail } from "../homeLab/mail";

const NOW = new Date("2026-12-28T12:00:00.000Z");

function partner(overrides: Partial<PartnerRecord> = {}): PartnerRecord {
  return {
    code: "tim",
    name: "Tim Partner",
    email: "tim@example.com",
    payoutMethod: null,
    taxFormOnFile: true,
    status: "active",
    approvedBy: "Bob Burr",
    approvedAt: NOW.toISOString(),
    agreementVersion: "tim-watch-v1",
    ...overrides,
  };
}

async function seeded() {
  const partners = new MemoryReferralLedger();
  const affiliate = new MemoryWatchAffiliateLedger();
  await partners.upsertPartner(partner());
  await partners.upsertPartner(partner({ code: "other", name: "Other Partner", email: "other@example.com" }));
  return { partners, affiliate };
}

describe("Watch webinar commission amounts", () => {
  it("uses the approved fixed amounts for the three checkout totals", () => {
    expect(watchAffiliateCommissionForAmount(99_700)).toEqual({ offer: "watch_only", commissionCents: 15_000 });
    expect(watchAffiliateCommissionForAmount(149_700)).toEqual({ offer: "watch_diy_lab", commissionCents: 22_500 });
    expect(watchAffiliateCommissionForAmount(199_700)).toEqual({ offer: "watch_diy_lab_agents", commissionCents: 30_000 });
    expect(watchAffiliateCommissionForAmount(49_700)).toBeNull();
    expect(doneForYouCommissionCents(249_700)).toBe(37_455);
  });

  it("prints the Watch webinar partner link", () => {
    expect(watchWebinarPartnerLink("tim")).toBe("https://beaconmomentum.com/the-watch/webinar?ref=tim");
  });
});

describe("Watch webinar attribution", () => {
  it("keeps the first approved partner inside 90 days", () => {
    const lookup = (code: string) => (code === "tim" ? partner() : code === "other" ? partner({ code: "other", email: "other@example.com" }) : null);
    const first = decideWatchAffiliateCookie({
      now: NOW,
      requestedCode: "tim",
      existingCode: null,
      existingFirstTouchTs: null,
      lookup,
    });
    expect(first).toMatchObject({ code: "tim", setCookie: true });
    const later = decideWatchAffiliateCookie({
      now: new Date(NOW.getTime() + 10 * 24 * 60 * 60 * 1000),
      requestedCode: "other",
      existingCode: "tim",
      existingFirstTouchTs: NOW.toISOString(),
      lookup,
    });
    expect(later).toMatchObject({ code: "tim", setCookie: false });
  });

  it("ignores unapproved codes", () => {
    const decision = decideWatchAffiliateCookie({
      now: NOW,
      requestedCode: "pending",
      existingCode: null,
      existingFirstTouchTs: null,
      lookup: () => partner({ code: "pending", status: "pending" }),
    });
    expect(decision.code).toBeNull();
  });

  it("falls through from an inactive first code to a later approved partner", () => {
    const lookup = (code: string) =>
      code === "pending" ? partner({ code: "pending", status: "pending" }) : code === "tim" ? partner() : null;
    const cookie = decideWatchAffiliateCookie({
      now: NOW,
      requestedCode: "tim",
      existingCode: "pending",
      existingFirstTouchTs: NOW.toISOString(),
      lookup,
    });
    expect(cookie).toMatchObject({ code: "tim", setCookie: true });
    const chosen = chooseWatchAffiliatePartner({
      now: NOW,
      stored: { email: "buyer@example.com", partnerCode: "pending", firstRefAt: NOW.toISOString(), sourceUrl: null },
      cookieCode: "tim",
      cookieFirstTouchTs: NOW.toISOString(),
      requestedCode: "tim",
      lookup,
    });
    expect(chosen.partner?.code).toBe("tim");
  });

  it("locks checkout to the stored first partner", () => {
    const chosen = chooseWatchAffiliatePartner({
      now: NOW,
      stored: { email: "buyer@example.com", partnerCode: "tim", firstRefAt: NOW.toISOString(), sourceUrl: null },
      cookieCode: "other",
      cookieFirstTouchTs: NOW.toISOString(),
      requestedCode: "other",
      lookup: (code) => (code === "tim" ? partner() : partner({ code: "other", email: "other@example.com" })),
    });
    expect(chosen.partner?.code).toBe("tim");
  });
});

describe("Watch webinar commission recording", () => {
  it("credits an approved partner and holds the commission for 30 days", async () => {
    const { partners, affiliate } = await seeded();
    const result = await recordWatchWebinarPaidSale({
      eventId: "evt_1",
      eventType: "invoice.paid",
      paidAt: NOW,
      email: "buyer@example.com",
      amountCents: 99_700,
      tier: "watch_only",
      partnerCode: "tim",
      firstTouchTs: NOW.toISOString(),
      paymentIntentId: "pi_1",
      invoiceId: "in_1",
      subscriptionId: "sub_1",
      billingMode: "live",
      billingReason: "subscription_create",
      affiliate,
      partners,
    });
    expect(result.action).toBe("commission_pending");
    expect(result.commissionCents).toBe(15_000);
    const [row] = await affiliate.listCommissions();
    expect(row.holdUntil).toBe(watchAffiliateHoldUntil(NOW));
    expect(publicCommissionStatus(row, NOW)).toBe("pending_hold");
    expect(publicCommissionStatus(row, new Date(NOW.getTime() + 30 * 24 * 60 * 60 * 1000))).toBe("payable");
  });

  it("does not pay a partner who buys through their own link", async () => {
    const { partners, affiliate } = await seeded();
    const result = await recordWatchWebinarPaidSale({
      eventId: "evt_self",
      eventType: "invoice.paid",
      paidAt: NOW,
      email: "tim@example.com",
      amountCents: 149_700,
      tier: "watch_diy_lab",
      partnerCode: "tim",
      firstTouchTs: NOW.toISOString(),
      paymentIntentId: "pi_self",
      invoiceId: "in_self",
      subscriptionId: "sub_self",
      billingMode: "live",
      billingReason: "subscription_create",
      affiliate,
      partners,
    });
    expect(result.action).toBe("purchase_recorded");
    expect(await affiliate.listCommissions()).toHaveLength(0);
  });

  it("voids a commission after a refund", async () => {
    const { partners, affiliate } = await seeded();
    await recordWatchWebinarPaidSale({
      eventId: "evt_pay",
      eventType: "invoice.paid",
      paidAt: NOW,
      email: "buyer@example.com",
      amountCents: 199_700,
      tier: "watch_diy_lab_agents",
      partnerCode: "tim",
      firstTouchTs: NOW.toISOString(),
      paymentIntentId: "pi_refund",
      invoiceId: "in_refund",
      subscriptionId: "sub_refund",
      billingMode: "live",
      billingReason: "subscription_create",
      affiliate,
      partners,
    });
    const refunded = await applyWatchAffiliateStripeEvent({
      event: {
        id: "evt_refund",
        type: "charge.refunded",
        data: { object: { payment_intent: "pi_refund" } },
      } as never,
      affiliate,
      now: NOW,
    });
    expect(refunded.action).toBe("refunded");
    expect((await affiliate.listCommissions())[0]?.status).toBe("void");
  });

  it("voids a commission from the invoice id when the payment intent was not stored", async () => {
    const { partners, affiliate } = await seeded();
    await recordWatchWebinarPaidSale({
      eventId: "evt_no_pi",
      eventType: "invoice.paid",
      paidAt: NOW,
      email: "invoice-only@example.com",
      amountCents: 99_700,
      tier: "watch_only",
      partnerCode: "tim",
      firstTouchTs: NOW.toISOString(),
      paymentIntentId: null,
      invoiceId: "in_only",
      subscriptionId: "sub_only",
      billingMode: "live",
      billingReason: "subscription_create",
      affiliate,
      partners,
    });
    const refunded = await applyWatchAffiliateStripeEvent({
      event: {
        id: "evt_refund_invoice",
        type: "charge.refunded",
        data: { object: { payment_intent: "pi_missing", invoice: "in_only" } },
      } as never,
      affiliate,
      now: NOW,
    });
    expect(refunded.action).toBe("refunded");
    expect((await affiliate.listCommissions())[0]?.status).toBe("void");
  });

  it("pays 15% when done-for-you is the buyer's first purchase", async () => {
    const { partners, affiliate } = await seeded();
    await affiliate.saveReferral({
      email: "dfy@example.com",
      partnerCode: "tim",
      firstRefAt: NOW.toISOString(),
      sourceUrl: null,
    });
    const first = await attachDoneForYouSale({
      email: "dfy@example.com",
      amountCents: 249_700,
      paymentRef: "pi_dfy",
      affiliate,
      partners,
      paidAt: NOW,
    });
    expect(first.action).toBe("commission_pending");
    expect(first.commissionCents).toBe(37_455);
  });

  it("pays 15% on a later done-for-you payment after a credited Watch purchase", async () => {
    const { partners, affiliate } = await seeded();
    const watch = await recordWatchWebinarPaidSale({
      eventId: "evt_watch_then_dfy",
      eventType: "invoice.paid",
      paidAt: NOW,
      email: "later@example.com",
      amountCents: 99_700,
      tier: "watch_only",
      partnerCode: "tim",
      firstTouchTs: NOW.toISOString(),
      paymentIntentId: "pi_watch",
      invoiceId: "in_watch",
      subscriptionId: "sub_watch",
      billingMode: "live",
      billingReason: "subscription_create",
      affiliate,
      partners,
    });
    expect(watch.commissionCents).toBe(15_000);

    const later = await attachDoneForYouSale({
      email: "later@example.com",
      amountCents: 249_700,
      paymentRef: "pi_dfy_later",
      partnerCode: "tim",
      affiliate,
      partners,
      paidAt: NOW,
    });
    expect(later.action).toBe("commission_pending");
    expect(later.commissionCents).toBe(37_455);
    const commissions = await affiliate.listCommissions();
    expect(commissions.map((row) => row.commissionCents).sort((a, b) => a - b)).toEqual([15_000, 37_455]);
  });

  it("does not pay 15% again on a second done-for-you payment", async () => {
    const { partners, affiliate } = await seeded();
    await affiliate.saveReferral({
      email: "repeat-dfy@example.com",
      partnerCode: "tim",
      firstRefAt: NOW.toISOString(),
      sourceUrl: null,
    });
    const first = await attachDoneForYouSale({
      email: "repeat-dfy@example.com",
      amountCents: 249_700,
      paymentRef: "pi_dfy_one",
      affiliate,
      partners,
      paidAt: NOW,
    });
    const second = await attachDoneForYouSale({
      email: "repeat-dfy@example.com",
      amountCents: 349_700,
      paymentRef: "pi_dfy_two",
      affiliate,
      partners,
      paidAt: NOW,
    });
    expect(first.commissionCents).toBe(37_455);
    expect(second.action).toBe("purchase_recorded");
    expect(second.commissionCents).toBeNull();
    expect(await affiliate.listCommissions()).toHaveLength(1);
  });

  it("does not earn a commission on a Watch renewal", async () => {
    const { partners, affiliate } = await seeded();
    await recordWatchWebinarPaidSale({
      eventId: "evt_watch_first",
      eventType: "invoice.paid",
      paidAt: NOW,
      email: "renew@example.com",
      amountCents: 99_700,
      tier: "watch_only",
      partnerCode: "tim",
      firstTouchTs: NOW.toISOString(),
      paymentIntentId: "pi_renew_first",
      invoiceId: "in_renew_first",
      subscriptionId: "sub_renew",
      billingMode: "live",
      billingReason: "subscription_create",
      affiliate,
      partners,
    });
    const renewal = await recordWatchWebinarPaidSale({
      eventId: "evt_watch_renewal",
      eventType: "invoice.paid",
      paidAt: new Date(NOW.getTime() + 365 * 24 * 60 * 60 * 1000),
      email: "renew@example.com",
      amountCents: 99_700,
      tier: "watch_only",
      partnerCode: "tim",
      firstTouchTs: NOW.toISOString(),
      paymentIntentId: "pi_renew_cycle",
      invoiceId: "in_renew_cycle",
      subscriptionId: "sub_renew",
      billingMode: "live",
      billingReason: "subscription_cycle",
      affiliate,
      partners,
    });
    expect(renewal.action).toBe("renewal_ignored");
    expect(renewal.commissionCents).toBeNull();
    expect(await affiliate.listCommissions()).toHaveLength(1);
  });
});

describe("Watch affiliate sign-in isolation", () => {
  it("lets a partner open only their own session and hides the other partner", async () => {
    const { partners, affiliate } = await seeded();
    await recordWatchWebinarPaidSale({
      eventId: "evt_tim",
      eventType: "invoice.paid",
      paidAt: NOW,
      email: "buyer-a@example.com",
      amountCents: 99_700,
      tier: "watch_only",
      partnerCode: "tim",
      firstTouchTs: NOW.toISOString(),
      paymentIntentId: "pi_a",
      invoiceId: "in_a",
      subscriptionId: "sub_a",
      billingMode: "live",
      billingReason: "subscription_create",
      affiliate,
      partners,
    });
    await recordWatchWebinarPaidSale({
      eventId: "evt_other",
      eventType: "invoice.paid",
      paidAt: NOW,
      email: "buyer-b@example.com",
      amountCents: 149_700,
      tier: "watch_diy_lab",
      partnerCode: "other",
      firstTouchTs: NOW.toISOString(),
      paymentIntentId: "pi_b",
      invoiceId: "in_b",
      subscriptionId: "sub_b",
      billingMode: "live",
      billingReason: "subscription_create",
      affiliate,
      partners,
    });

    const issued = await issueWatchAffiliateLogin({ email: "tim@example.com", partners, ledger: affiliate, now: NOW });
    expect(issued?.partnerCode).toBe("tim");
    const consumed = await consumeWatchAffiliateLogin({ token: issued!.token, ledger: affiliate, now: NOW });
    const session = await readWatchAffiliateSession({ sessionToken: consumed!.sessionToken, ledger: affiliate, now: NOW });
    expect(session?.partnerCode).toBe("tim");
    const own = await affiliate.listCommissionsByPartner(session!.partnerCode!);
    expect(own).toHaveLength(1);
    expect(own[0]?.buyerEmail).toBe("buyer-a@example.com");
    expect(own.some((row) => row.partnerCode === "other")).toBe(false);

    const otherLogin = await issueWatchAffiliateLogin({ email: "other@example.com", partners, ledger: affiliate, now: NOW });
    expect(otherLogin?.partnerCode).toBe("other");
    const unknown = await issueWatchAffiliateLogin({ email: "stranger@example.com", partners, ledger: affiliate, now: NOW });
    expect(unknown).toBeNull();
  });

  it("does not expose another partner's dashboard through the signed-in router contract", async () => {
    const caller = appRouter.createCaller({
      req: { headers: {}, header: () => undefined, get: () => undefined },
      res: { append: () => undefined },
      user: null,
    } as never);
    await expect(caller.watchAffiliate.dashboard()).rejects.toThrow(/Sign in/);
    const board = caller.watchAffiliate.leaderboard();
    await expect(board).rejects.toThrow(/Sign in/);
  });
});

describe("Watch affiliate production safety and mail wiring", () => {
  it("uses the durable production ledger path unless an env override is set", () => {
    expect(watchAffiliateLedgerPath({ nodeEnv: "production" })).toBe(WATCH_AFFILIATE_PRODUCTION_LEDGER_PATH);
    expect(watchAffiliateLedgerPath({ nodeEnv: "production", ledgerPath: "/tmp/custom-watch-affiliate.json" })).toBe(
      "/tmp/custom-watch-affiliate.json",
    );
    expect(watchAffiliateLedgerPath({ nodeEnv: "development" })).toContain(".data/watch-affiliate-ledger.json");
  });

  it("reads a payment intent from invoice.payments when invoice.payment_intent is absent", () => {
    expect(
      watchInvoicePaymentIntentId({
        id: "in_new",
        payments: { data: [{ payment: { payment_intent: "pi_from_payments" } }] },
      } as never),
    ).toBe("pi_from_payments");
  });

  it("sends the partner sign-in mail through the existing mail client without a live delivery", async () => {
    const sent: HomeLabOutboundMail[] = [];
    const client: HomeLabMailClient = {
      setApiKey: () => undefined,
      send: async (message) => {
        sent.push(message);
      },
    };
    const mail = buildWatchAffiliateLoginMail({
      email: "tim@example.com",
      loginUrl: "https://beaconmomentum.com/partners/watch?token=abc",
    });
    const delivered = await deliverWatchAffiliateMail(mail, { apiKey: "test-key", client });
    expect(delivered).toBe(true);
    expect(sent).toHaveLength(1);
    expect(sent[0]?.to).toBe("tim@example.com");
    expect(sent[0]?.text).toContain("https://beaconmomentum.com/partners/watch?token=abc");
  });
});
