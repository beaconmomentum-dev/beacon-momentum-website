/**
 * One-click unsubscribe for Home-Lab webinar emails.
 *
 * Each confirmation and reminder carries a signed link,
 *   https://beaconmomentum.com/home-lab-webinar/unsubscribe?c=<contactId>&s=<hmac>
 * and the RFC 8058 headers List-Unsubscribe / List-Unsubscribe-Post, so a mail
 * client's own unsubscribe button works too. The signature is an HMAC over the
 * contact id with the server's JWT_SECRET, so nobody can unsubscribe someone
 * else by guessing. Opening the link or the mail client's one-click POST marks
 * the registrant unsubscribed in the ledger.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import express, { type Express, type Request, type Response } from "express";
import { ENV } from "../_core/env";
import type { ReferralLedger } from "./ledger";
import { getHomeLabLedger } from "./ledger";
import { HOME_LAB_UNSUBSCRIBED_TAG } from "../../shared/homeLab";

const SITE = "https://beaconmomentum.com";
export const HOME_LAB_UNSUBSCRIBE_PATH = "/home-lab-webinar/unsubscribe";

function secret(): string {
  return process.env.HOME_LAB_UNSUBSCRIBE_SECRET || ENV.cookieSecret || "";
}

export function signUnsubscribe(contactId: string, key = secret()): string {
  return createHmac("sha256", key).update("home-lab-unsubscribe:" + contactId).digest("base64url");
}

export function verifyUnsubscribe(contactId: string, signature: string, key = secret()): boolean {
  if (!key || !contactId || !signature) return false;
  const expected = Buffer.from(signUnsubscribe(contactId, key));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function homeLabUnsubscribeUrl(contactId: string): string | null {
  if (!secret()) return null;
  return SITE + HOME_LAB_UNSUBSCRIBE_PATH + "?c=" + encodeURIComponent(contactId) + "&s=" + signUnsubscribe(contactId);
}

export function unsubscribeHeaders(url: string | null): Record<string, string> | undefined {
  if (!url) return undefined;
  return { "List-Unsubscribe": "<" + url + ">", "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" };
}

export async function unsubscribeContact(ledger: ReferralLedger, contactId: string, now = new Date()): Promise<boolean> {
  const contact = await ledger.getContactById(contactId);
  if (!contact) return false;
  contact.tags = Array.from(new Set(contact.tags.concat(HOME_LAB_UNSUBSCRIBED_TAG)));
  contact.fieldNotesConsent = false;
  contact.updatedAt = now.toISOString();
  await ledger.saveContact(contact);
  return true;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c] ?? c);
}

function page(title: string, body: string): string {
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>' +
    escapeHtml(title) + ' · Beacon Momentum</title></head><body style="margin:0;background:#071523;color:#F7F1E5;font-family:system-ui,-apple-system,Segoe UI,sans-serif">' +
    '<main style="max-width:640px;margin:0 auto;padding:clamp(2.5rem,6vw,5rem) 1.25rem"><p style="color:#D4A94D;letter-spacing:.12em;text-transform:uppercase;font-size:.75rem;font-weight:700">Beacon Momentum</p><h1 style="font-size:clamp(1.8rem,4vw,2.6rem);line-height:1.15">' +
    escapeHtml(title) + "</h1>" + body +
    '<p style="color:rgba(247,241,229,.74)"><a href="/home-lab-webinar" style="color:#D4A94D">Back to the webinar page</a></p></main></body></html>';
}

const DONE = page(
  "You're unsubscribed.",
  '<p style="color:rgba(247,241,229,.74);line-height:1.7">You won\'t get the reminder emails for the home-lab webinar on January 14, 2027, and any Beacon field notes are stopped too. If you meant to stay registered, just sign up again at <a href="/home-lab-webinar" style="color:#D4A94D">beaconmomentum.com/home-lab-webinar</a>.</p>',
);
const BAD = page(
  "This unsubscribe link isn't valid.",
  '<p style="color:rgba(247,241,229,.74);line-height:1.7">The link may be incomplete. Reply to any of our webinar emails and say unsubscribe, or write to <a href="mailto:support@beaconmomentum.com" style="color:#D4A94D">support@beaconmomentum.com</a>, and we\'ll take care of it.</p>',
);

function param(req: Request, name: string): string {
  const q = req.query[name];
  if (typeof q === "string") return q;
  const b = (req.body as Record<string, unknown> | undefined)?.[name];
  return typeof b === "string" ? b : "";
}

export function registerHomeLabUnsubscribeRoutes(app: Express, getLedger: () => ReferralLedger = getHomeLabLedger) {
  const handle = async (req: Request, res: Response, oneClickPost: boolean) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    const contactId = param(req, "c").trim();
    const signature = param(req, "s").trim();
    if (!verifyUnsubscribe(contactId, signature)) {
      res.status(400);
      if (oneClickPost) res.json({ ok: false });
      else res.type("html").send(BAD);
      return;
    }
    try {
      await unsubscribeContact(getLedger(), contactId);
    } catch (error) {
      console.error("[Home-Lab unsubscribe] ledger write failed", error);
      res.status(500);
      if (oneClickPost) res.json({ ok: false });
      else res.type("html").send(BAD);
      return;
    }
    if (oneClickPost) res.json({ ok: true });
    else res.type("html").send(DONE);
  };
  app.get(HOME_LAB_UNSUBSCRIBE_PATH, (req, res) => void handle(req, res, false));
  // RFC 8058: mail clients POST "List-Unsubscribe=One-Click" to the same URL.
  app.post(HOME_LAB_UNSUBSCRIBE_PATH, express_urlencoded, (req, res) => void handle(req, res, true));
}

const express_urlencoded = express.urlencoded({ extended: false, limit: "10kb" });
