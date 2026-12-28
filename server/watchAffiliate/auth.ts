import { createHash, randomBytes } from "node:crypto";
import {
  WATCH_AFFILIATE_LOGIN_TTL_MS,
  WATCH_AFFILIATE_SESSION_TTL_MS,
  isWatchAffiliateAdminEmail,
  normalizeEmail,
  type WatchAffiliateRole,
  type WatchAffiliateSession,
} from "../../shared/watchAffiliate";
import { isActivePartner, type PartnerRecord } from "../../shared/homeLab";
import type { ReferralLedger } from "../homeLab/ledger";
import type { WatchAffiliateLedger } from "./ledger";

export function hashWatchAffiliateToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function newWatchAffiliateToken(): string {
  return randomBytes(32).toString("hex");
}

export async function findPartnerByEmail(partners: ReferralLedger, email: string): Promise<PartnerRecord | null> {
  const normalized = normalizeEmail(email);
  const rows = await partners.listPartners();
  return rows.find((partner) => normalizeEmail(partner.email) === normalized && isActivePartner(partner)) ?? null;
}

export async function issueWatchAffiliateLogin(input: {
  email: string;
  partners: ReferralLedger;
  ledger: WatchAffiliateLedger;
  now?: Date;
}): Promise<{ token: string; role: WatchAffiliateRole; partnerCode: string | null; email: string } | null> {
  const email = normalizeEmail(input.email);
  const now = input.now ?? new Date();
  const admin = isWatchAffiliateAdminEmail(email);
  const partner = admin ? null : await findPartnerByEmail(input.partners, email);
  if (!admin && !partner) return null;
  const token = newWatchAffiliateToken();
  await input.ledger.saveLoginToken({
    tokenHash: hashWatchAffiliateToken(token),
    email,
    role: admin ? "admin" : "partner",
    partnerCode: partner?.code ?? null,
    expiresAt: new Date(now.getTime() + WATCH_AFFILIATE_LOGIN_TTL_MS).toISOString(),
    usedAt: null,
    createdAt: now.toISOString(),
  });
  return { token, role: admin ? "admin" : "partner", partnerCode: partner?.code ?? null, email };
}

export async function consumeWatchAffiliateLogin(input: {
  token: string;
  ledger: WatchAffiliateLedger;
  now?: Date;
}): Promise<{ sessionToken: string; session: WatchAffiliateSession } | null> {
  const now = input.now ?? new Date();
  const tokenHash = hashWatchAffiliateToken(input.token.trim());
  const login = await input.ledger.getLoginToken(tokenHash);
  if (!login || login.usedAt || Date.parse(login.expiresAt) <= now.getTime()) return null;
  login.usedAt = now.toISOString();
  await input.ledger.saveLoginToken(login);
  const sessionToken = newWatchAffiliateToken();
  const session: WatchAffiliateSession = {
    tokenHash: hashWatchAffiliateToken(sessionToken),
    email: login.email,
    role: login.role,
    partnerCode: login.partnerCode,
    expiresAt: new Date(now.getTime() + WATCH_AFFILIATE_SESSION_TTL_MS).toISOString(),
    createdAt: now.toISOString(),
  };
  await input.ledger.saveSession(session);
  return { sessionToken, session };
}

export async function readWatchAffiliateSession(input: {
  sessionToken: string | null;
  ledger: WatchAffiliateLedger;
  now?: Date;
}): Promise<WatchAffiliateSession | null> {
  if (!input.sessionToken) return null;
  const now = input.now ?? new Date();
  const session = await input.ledger.getSession(hashWatchAffiliateToken(input.sessionToken));
  if (!session || Date.parse(session.expiresAt) <= now.getTime()) return null;
  return session;
}
