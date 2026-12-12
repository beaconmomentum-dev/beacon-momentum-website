/**
 * Signed Stripe webhook for the Home-Lab pack.
 * Card data stays in Stripe Elements. This endpoint never creates a Checkout Session.
 */
import type { Express, Request, Response } from "express";
import express from "express";
import Stripe from "stripe";
import { ENV } from "../_core/env";
import { HOME_LAB_WEBHOOK_PATH } from "../../shared/homeLab";
import { applyHomeLabStripeEvent } from "./applyEvent";
import { getHomeLabLedger, type ReferralLedger } from "./ledger";
import { buildPackReceipt, buildPaymentFailedNote, deliverHomeLabMail, type HomeLabMailClient } from "./mail";

export interface HomeLabWebhookConfig {
  path?: string;
  secretKey?: string;
  webhookSecret?: string;
  ledger?: ReferralLedger;
  mailClient?: HomeLabMailClient;
  apiKey?: string;
  now?: () => Date;
}

export function registerHomeLabStripeWebhook(app: Express, config: HomeLabWebhookConfig = {}) {
  const routePath = config.path ?? HOME_LAB_WEBHOOK_PATH;
  app.post(routePath, express.raw({ type: "application/json" }), async (req: Request, res: Response) => {
    const secretKey = config.secretKey ?? ENV.stripeSecretKey;
    const webhookSecret = config.webhookSecret ?? ENV.homeLabWebhookSecret;
    if (!secretKey || !webhookSecret) {
      res.status(503).json({ received: false, message: "Webhook is not configured." });
      return;
    }

    const signature = req.header("stripe-signature");
    if (!signature || !Buffer.isBuffer(req.body)) {
      res.status(400).json({ received: false, message: "Missing Stripe signature or raw request body." });
      return;
    }

    let event: Stripe.Event;
    try {
      const stripe = new Stripe(secretKey);
      event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
    } catch (error) {
      console.error("[Home-Lab webhook] Signature verification failed", error);
      res.status(400).json({ received: false });
      return;
    }

    try {
      const ledger = config.ledger ?? getHomeLabLedger();
      const now = config.now ? config.now() : new Date();
      const result = await applyHomeLabStripeEvent(event, ledger, now);
      const mailOptions = { apiKey: config.apiKey, client: config.mailClient };
      try {
        if ((result.action === "commission_pending" || result.action === "purchase_recorded") && result.email && result.packageTier) {
          const partnerCode = result.paymentIntentId ? (await ledger.getPurchase(result.paymentIntentId))?.partnerCode : null;
          const partner = partnerCode ? await ledger.getPartner(partnerCode) : null;
          await deliverHomeLabMail(
            buildPackReceipt({
              email: result.email,
              packageTier: result.packageTier,
              partnerName: partner?.status === "active" ? partner.name : null,
            }),
            mailOptions,
          );
        }
        if (result.action === "payment_failed" && result.email) {
          await deliverHomeLabMail(buildPaymentFailedNote({ email: result.email }), mailOptions);
        }
      } catch (mailError) {
        console.error("[Home-Lab webhook] Receipt email failed after the ledger write", { eventId: event.id, mailError });
      }
      res.json({ received: true, action: result.action });
    } catch (error) {
      console.error("[Home-Lab webhook] Ledger update failed", { eventId: event.id, eventType: event.type, error });
      res.status(500).json({ received: false });
    }
  });
}
