/**
 * Server-side proof that a visitor paid for the Home-Lab Pack.
 *
 * The confirmation page is shown only when the PaymentIntent named in the URL
 * exists in Stripe, belongs to this offering, has status "succeeded", and the
 * visitor holds its client secret (only the browser that paid has it).
 */
import { timingSafeEqual } from "node:crypto";
import { HOME_LAB_OFFERING, HOME_LAB_PACKAGES, isPackageTier, type PackageTier } from "../../shared/homeLab";

export interface HomeLabPaymentLookup {
  paymentIntents: {
    retrieve(id: string): Promise<{
      id: string;
      status: string;
      client_secret: string | null;
      amount: number;
      amount_received?: number;
      currency: string;
      receipt_email?: string | null;
      metadata: Record<string, string> | null;
    }>;
  };
}

export interface HomeLabPaymentProof {
  paid: boolean;
  packageName: string | null;
  packageTier: PackageTier | null;
  email: string | null;
}

const NOT_PAID: HomeLabPaymentProof = { paid: false, packageName: null, packageTier: null, email: null };

function sameSecret(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function maskEmail(email: string | null | undefined): string | null {
  if (!email) return null;
  const [local, domain] = email.split("@");
  if (!domain) return null;
  return local.slice(0, 1) + "•••@" + domain;
}

export async function verifyHomeLabPayment(
  stripe: HomeLabPaymentLookup | null,
  input: { paymentIntentId?: string | null; clientSecret?: string | null },
): Promise<HomeLabPaymentProof> {
  const id = input.paymentIntentId?.trim() ?? "";
  const secret = input.clientSecret?.trim() ?? "";
  if (!stripe || !/^pi_[A-Za-z0-9]{8,64}$/.test(id) || !secret.startsWith(id + "_secret_") || secret.length > 200) return NOT_PAID;
  let intent: Awaited<ReturnType<HomeLabPaymentLookup["paymentIntents"]["retrieve"]>>;
  try {
    intent = await stripe.paymentIntents.retrieve(id);
  } catch {
    return NOT_PAID;
  }
  const metadata = intent.metadata ?? {};
  const tier = metadata.package_tier ?? metadata.package;
  if (!intent.client_secret || !sameSecret(intent.client_secret, secret)) return NOT_PAID;
  if (intent.status !== "succeeded") return NOT_PAID;
  if (metadata.beacon_offering !== HOME_LAB_OFFERING || !isPackageTier(tier)) return NOT_PAID;
  if (intent.currency !== "usd" || intent.amount !== HOME_LAB_PACKAGES[tier].amountCents) return NOT_PAID;
  return {
    paid: true,
    packageName: HOME_LAB_PACKAGES[tier].name,
    packageTier: tier,
    email: maskEmail(intent.receipt_email ?? metadata.buyer_email ?? null),
  };
}
