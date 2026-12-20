import { randomUUID } from "node:crypto";
import { appendCaptureLog } from "../captureEmail";
import { readReferralCookies } from "./cookies";
import { homeLabUnsubscribeUrl } from "./unsubscribe";
import { REGISTRATION_CLOSED_MESSAGE } from "../../shared/homeLabCopy";
import type { ReferralLedger } from "./ledger";
import {
  buildRegistrationAdminNotice,
  buildRegistrationConfirmation,
  deliverHomeLabMail,
  type HomeLabMailClient,
} from "./mail";
import {
  HOME_LAB_PACKAGES,
  chooseReferral,
  decideReferralCookie,
  isHomeLabPackOrdersOpen,
  isHomeLabRegistrationOpen,
  normalizeEmail,
  normalizeRefCode,
  paymentMetadata,
  registrationTags,
  type ContactRecord,
  type HomeLabGateEnv,
  type PackageTier,
  type PartnerRecord,
} from "../../shared/homeLab";

export class HomeLabClosedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "HomeLabClosedError";
  }
}

export class HomeLabConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "HomeLabConfigError";
  }
}

export interface HomeLabStripeCustomer {
  id: string;
  email?: string | null;
  deleted?: boolean;
}

export interface HomeLabStripe {
  customers: {
    list(params: { email: string; limit: number }): Promise<{ data: HomeLabStripeCustomer[] }>;
    create(params: { email: string; name: string; metadata: Record<string, string> }): Promise<{ id: string }>;
    update(id: string, params: { name?: string; metadata: Record<string, string> }): Promise<{ id: string }>;
  };
  paymentIntents: {
    create(
      params: {
        amount: number;
        currency: string;
        customer: string;
        receipt_email: string;
        description: string;
        automatic_payment_methods: { enabled: boolean; allow_redirects: "never" };
        metadata: Record<string, string>;
      },
      options?: { idempotencyKey?: string },
    ): Promise<{ id: string; client_secret: string | null }>;
  };
}

async function partnerMap(ledger: ReferralLedger, codes: Array<string | null | undefined>): Promise<Map<string, PartnerRecord>> {
  const map = new Map<string, PartnerRecord>();
  for (const raw of codes) {
    const code = normalizeRefCode(raw);
    if (!code || map.has(code)) continue;
    const partner = await ledger.getPartner(code);
    if (partner) map.set(partner.code, partner);
  }
  return map;
}

async function writeIntakeLog(entry: Record<string, unknown>, logPath?: string) {
  try {
    await appendCaptureLog(entry, logPath);
  } catch (error) {
    console.warn("[Home-Lab registration] intake log failed", error);
  }
}

function mergeTags(existing: string[], next: string[]): string[] {
  const kept = existing.filter(
    (tag) => tag.startsWith("purchased-home-lab-pack-") || tag === "failed-authorization" || tag === "access-revoked-home-lab-pack",
  );
  return Array.from(new Set(next.concat(kept)));
}

export async function registerForHomeLabWebinar(
  input: {
    email: string;
    firstName?: string;
    question?: string;
    fieldNotesConsent?: boolean;
    website?: string;
    cookieHeader?: string;
    requestedCode?: string;
    sourceUrl?: string;
    requestId?: string;
    now?: Date;
    env?: HomeLabGateEnv;
    logPath?: string;
    apiKey?: string;
    mailClient?: HomeLabMailClient;
  },
  ledger: ReferralLedger,
): Promise<{
  success: true;
  honeypot: boolean;
  confirmationSent: boolean;
  contactId: string | null;
  partnerCode: string | null;
  setCookie: { code: string; firstTouchTs: string } | null;
}> {
  const requestId = input.requestId ?? randomUUID();
  const now = input.now ?? new Date();
  if (input.website && input.website.trim()) {
    await writeIntakeLog({ requestId, event: "home_lab_webinar_registration", receivedAt: now.toISOString(), honeypot: true }, input.logPath);
    return { success: true, honeypot: true, confirmationSent: false, contactId: null, partnerCode: null, setCookie: null };
  }

  if (!isHomeLabRegistrationOpen(now, input.env)) {
    throw new HomeLabClosedError(REGISTRATION_CLOSED_MESSAGE);
  }

  const email = normalizeEmail(input.email);
  const firstName = input.firstName?.trim() || null;
  const question = input.question?.trim() || null;
  const fieldNotesConsent = input.fieldNotesConsent === true;
  const existing = await ledger.getContactByEmail(email);
  const cookies = readReferralCookies(input.cookieHeader);
  const partners = await partnerMap(ledger, [existing?.partnerCode, cookies.code, input.requestedCode]);
  const cookieDecision = decideReferralCookie({
    now,
    requestedCode: input.requestedCode ?? null,
    existingCode: cookies.code,
    existingFirstTouchTs: cookies.firstTouchTs,
    lookup: (code) => partners.get(code) ?? null,
  });
  const attribution = chooseReferral({
    now,
    contact: existing,
    cookieCode: cookieDecision.code,
    cookieFirstTouchTs: cookieDecision.firstTouchTs,
    lookup: (code) => partners.get(code) ?? null,
  });

  const partnerCode = attribution.lockedToContact ? existing?.partnerCode ?? null : attribution.partner?.code ?? null;
  const firstRefAt = attribution.lockedToContact ? existing?.firstRefAt ?? null : attribution.firstTouchTs;
  const activePartner = attribution.partner;
  const contact: ContactRecord = {
    id: existing?.id ?? randomUUID(),
    email,
    firstName: firstName ?? existing?.firstName ?? null,
    question: question ?? existing?.question ?? null,
    fieldNotesConsent,
    tags: mergeTags(existing?.tags ?? [], [
      ...registrationTags(fieldNotesConsent, activePartner?.code ?? null),
      ...(existing?.tags ?? []).filter((tag) => tag.startsWith("partner:")),
    ]),
    partnerCode: activePartner?.code ?? (attribution.lockedToContact ? partnerCode : null),
    firstRefAt: activePartner || attribution.lockedToContact ? firstRefAt : null,
    sourceUrl: input.sourceUrl ?? "https://beaconmomentum.com/home-lab-webinar",
    createdAt: existing?.createdAt ?? now.toISOString(),
    updatedAt: now.toISOString(),
  };
  await ledger.saveContact(contact);
  if (contact.partnerCode && contact.firstRefAt) {
    await ledger.saveReferral({
      contactId: contact.id,
      partnerCode: contact.partnerCode,
      firstRefAt: contact.firstRefAt,
      sourceUrl: contact.sourceUrl,
    });
  }

  const tags = contact.tags;
  await writeIntakeLog(
    {
      requestId,
      receivedAt: now.toISOString(),
      event: "home_lab_webinar_registration",
      email,
      firstName,
      question,
      fieldNotesConsent,
      partnerCode: contact.partnerCode,
      tags,
      contactId: contact.id,
    },
    input.logPath,
  );

  const mailOptions = { apiKey: input.apiKey, client: input.mailClient };
  const adminSent = await deliverHomeLabMail(
    buildRegistrationAdminNotice({
      email,
      firstName,
      question,
      fieldNotesConsent,
      partnerCode: contact.partnerCode,
      tags,
      requestId,
    }),
    mailOptions,
  );
  const confirmationSent = await deliverHomeLabMail(
    buildRegistrationConfirmation({ email, firstName, partnerName: activePartner?.name ?? null, unsubscribeUrl: homeLabUnsubscribeUrl(contact.id) }),
    mailOptions,
  );
  return {
    success: true,
    honeypot: false,
    confirmationSent: adminSent && confirmationSent,
    contactId: contact.id,
    partnerCode: contact.partnerCode,
    setCookie:
      cookieDecision.setCookie && cookieDecision.code && cookieDecision.firstTouchTs
        ? { code: cookieDecision.code, firstTouchTs: cookieDecision.firstTouchTs }
        : null,
  };
}

export async function prepareHomeLabPayment(
  input: {
    email: string;
    name: string;
    packageTier: PackageTier;
    attemptId: string;
    /** Partner code carried by the browser (?ref= stored client-side, 30 days). */
    refCode?: string;
    cookieHeader?: string;
    now?: Date;
    env?: HomeLabGateEnv;
  },
  ledger: ReferralLedger,
  stripe: HomeLabStripe,
): Promise<{ clientSecret: string; paymentIntentId: string; customerId: string; contactId: string }> {
  const now = input.now ?? new Date();
  if (!isHomeLabPackOrdersOpen(now, input.env)) {
    throw new HomeLabClosedError(
      "The Home-Lab Pack takes orders starting Thursday, January 14, 2027, at 7:00 PM ET, and stays open through January 28, 2027.",
    );
  }

  const pack = HOME_LAB_PACKAGES[input.packageTier];
  const email = normalizeEmail(input.email);
  const name = input.name.trim();
  let contact = await ledger.getContactByEmail(email);
  const cookies = readReferralCookies(input.cookieHeader);
  const partners = await partnerMap(ledger, [contact?.partnerCode, cookies.code]);
  const attribution = chooseReferral({
    now,
    contact,
    cookieCode: cookies.code,
    cookieFirstTouchTs: cookies.firstTouchTs,
    lookup: (code) => partners.get(code) ?? null,
  });

  if (!contact) {
    contact = {
      id: randomUUID(),
      email,
      firstName: name,
      question: null,
      fieldNotesConsent: false,
      tags: [],
      partnerCode: null,
      firstRefAt: null,
      sourceUrl: "https://beaconmomentum.com/home-lab-pack",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };
  }

  if (!attribution.lockedToContact && attribution.partner && attribution.firstTouchTs) {
    contact.partnerCode = attribution.partner.code;
    contact.firstRefAt = attribution.firstTouchTs;
    contact.tags = Array.from(new Set(contact.tags.concat(`partner:${attribution.partner.code}`)));
  }
  contact.updatedAt = now.toISOString();
  if (!contact.firstName) contact.firstName = name;
  await ledger.saveContact(contact);
  if (contact.partnerCode && contact.firstRefAt) {
    await ledger.saveReferral({
      contactId: contact.id,
      partnerCode: contact.partnerCode,
      firstRefAt: contact.firstRefAt,
      sourceUrl: contact.sourceUrl,
    });
  }

  const metadata = paymentMetadata({
    packageTier: pack.tier,
    contactId: contact.id,
    buyerEmail: email,
    partnerCode: attribution.partner?.code ?? null,
    firstTouchTs: attribution.firstTouchTs,
  });
  // Record the partner code the visitor carried (?ref=) even when it is not a
  // registered commission partner, so partner traffic can be credited end to end.
  const carriedRef = normalizeRefCode(input.refCode) ?? cookies.code;
  if (carriedRef) {
    metadata.ref = carriedRef;
    if (!metadata.ref_code) metadata.ref_code = carriedRef;
  }

  const listed = await stripe.customers.list({ email, limit: 1 });
  const existingCustomer = listed.data.find((customer) => !customer.deleted);
  const customer = existingCustomer
    ? await stripe.customers.update(existingCustomer.id, { name, metadata })
    : await stripe.customers.create({ email, name, metadata });

  const paymentIntent = await stripe.paymentIntents.create(
    {
      amount: pack.amountCents,
      currency: "usd",
      customer: customer.id,
      receipt_email: email,
      description: `Beacon Momentum Home-Lab Pack — ${pack.name}`,
      automatic_payment_methods: { enabled: true, allow_redirects: "never" },
      metadata,
    },
    { idempotencyKey: `home-lab-pack-${input.attemptId}` },
  );

  if (!paymentIntent.client_secret) {
    throw new HomeLabConfigError("We could not prepare secure payment entry. Please try again or contact support@beaconmomentum.com.");
  }

  return {
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id,
    customerId: customer.id,
    contactId: contact.id,
  };
}
