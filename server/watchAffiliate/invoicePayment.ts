import type Stripe from "stripe";

function stripeId(value: string | { id: string } | null | undefined): string | null {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

/** Newer Stripe invoices may omit invoice.payment_intent and put it on payments. */
export function watchInvoicePaymentIntentId(invoice: Stripe.Invoice | null | undefined): string | null {
  if (!invoice) return null;
  const legacy = invoice as Stripe.Invoice & {
    payment_intent?: string | { id: string } | null;
    charge?: string | { id: string; payment_intent?: string | { id: string } | null } | null;
    payments?: {
      data?: Array<{
        payment?: {
          payment_intent?: string | { id: string } | null;
          charge?: string | { payment_intent?: string | { id: string } | null } | null;
        } | null;
      }>;
    } | null;
  };
  const fromInvoice = stripeId(legacy.payment_intent);
  if (fromInvoice) return fromInvoice;
  for (const row of legacy.payments?.data ?? []) {
    const fromPayment = stripeId(row.payment?.payment_intent);
    if (fromPayment) return fromPayment;
    const charge = row.payment?.charge;
    if (charge && typeof charge === "object") {
      const fromCharge = stripeId(charge.payment_intent);
      if (fromCharge) return fromCharge;
    }
  }
  if (legacy.charge && typeof legacy.charge === "object") {
    return stripeId(legacy.charge.payment_intent);
  }
  return null;
}

export function watchChargeInvoiceId(charge: Stripe.Charge | { invoice?: string | { id: string } | null }): string | null {
  const invoice = (charge as { invoice?: string | { id: string } | null }).invoice;
  return stripeId(invoice ?? null);
}
