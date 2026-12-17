import type { Express } from "express";
import Stripe from "stripe";
import { ENV } from "../_core/env";
import { verifyHomeLabPayment, type HomeLabPaymentLookup } from "./confirmation";

export const HOME_LAB_JOIN_PAGE = "/home-lab-pack";

function first(value: unknown): string {
  if (Array.isArray(value)) return typeof value[0] === "string" ? value[0] : "";
  return typeof value === "string" ? value : "";
}

/**
 * GET /home-lab-pack/confirmation renders only for a visitor whose
 * PaymentIntent succeeded. Anything else is a 302 to the join page.
 */
export function registerHomeLabConfirmationGate(
  app: Express,
  lookup: () => HomeLabPaymentLookup | null = () =>
    ENV.stripeSecretKey ? (new Stripe(ENV.stripeSecretKey) as unknown as HomeLabPaymentLookup) : null,
) {
  app.get(["/home-lab-pack/confirmation", "/home-lab-pack/confirmation/"], async (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    const proof = await verifyHomeLabPayment(lookup(), {
      paymentIntentId: first(req.query.payment_intent),
      clientSecret: first(req.query.payment_intent_client_secret),
    }).catch(() => ({ paid: false }));
    if (!proof.paid) {
      res.redirect(302, HOME_LAB_JOIN_PAGE);
      return;
    }
    next();
  });
}
