import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { ENV } from "../_core/env";
import { WATCH_REPLAY_PATHS } from "../../shared/watchReplayCapture";

function secret(): string {
  return process.env.WATCH_REPLAY_LINK_SECRET || process.env.JWT_SECRET || ENV.cookieSecret || "";
}

function sign(purpose: string, value: string, key = secret()): string {
  return createHmac("sha256", key).update(purpose + ":" + value).digest("base64url");
}

function sameSignature(expected: string, given: string): boolean {
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && a.length > 0 && timingSafeEqual(a, b);
}

export function newReplayId(): string {
  return randomBytes(12).toString("base64url");
}
export function newConfirmNonce(): string {
  return randomBytes(9).toString("base64url");
}

/** Signed, expiring confirmation token: id.nonce.expiryMs.signature */
export function makeConfirmToken(id: string, nonce: string, expiresAtMs: number): string {
  const body = [id, nonce, String(expiresAtMs)].join(".");
  return body + "." + sign("watch-replay-confirm", body);
}

export function readConfirmToken(
  token: string,
  now = Date.now(),
): { ok: true; id: string; nonce: string } | { ok: false; reason: "invalid" | "expired" } {
  const parts = token.split(".");
  if (parts.length !== 4) return { ok: false, reason: "invalid" };
  const [id, nonce, exp, sig] = parts;
  if (!/^\d{10,16}$/.test(exp)) return { ok: false, reason: "invalid" };
  const body = [id, nonce, exp].join(".");
  if (!secret() || !sameSignature(sign("watch-replay-confirm", body), sig)) return { ok: false, reason: "invalid" };
  if (Number(exp) < now) return { ok: false, reason: "expired" };
  return { ok: true, id, nonce };
}

export function signUnsubscribe(id: string): string {
  return sign("watch-replay-unsubscribe", id);
}

export function verifyUnsubscribe(id: string, signature: string): boolean {
  if (!id || !signature || !secret()) return false;
  return sameSignature(signUnsubscribe(id), signature);
}

export function watchReplayPublicOrigin(): string {
  const configured = process.env.WATCH_REPLAY_PUBLIC_ORIGIN?.trim();
  if (configured && /^https?:\/\//.test(configured)) return configured.replace(/\/+$/, "");
  return "https://beaconmomentum.com";
}

export function confirmUrl(id: string, nonce: string, expiresAtMs: number): string {
  return watchReplayPublicOrigin() + WATCH_REPLAY_PATHS.confirm + "?t=" + encodeURIComponent(makeConfirmToken(id, nonce, expiresAtMs));
}

export function unsubscribeUrl(id: string): string {
  return watchReplayPublicOrigin() + WATCH_REPLAY_PATHS.unsubscribe + "?c=" + encodeURIComponent(id) + "&s=" + signUnsubscribe(id);
}

export function unsubscribeHeaders(url: string): Record<string, string> {
  return { "List-Unsubscribe": "<" + url + ">", "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" };
}
