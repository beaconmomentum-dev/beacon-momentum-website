/**
 * Watch webinar affiliate ledger.
 *
 * Partner records stay in the Home-Lab JSON ledger so existing TIM partners
 * keep working. Watch webinar commissions live in a separate snapshot so the
 * old 40/30/20 Home-Lab rows are never rewritten.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import type {
  WatchAffiliateCommission,
  WatchAffiliateLoginToken,
  WatchAffiliateProcessedEvent,
  WatchAffiliatePurchase,
  WatchAffiliateReferral,
  WatchAffiliateSession,
} from "../../shared/watchAffiliate";

export interface WatchAffiliateLedger {
  getReferral(email: string): Promise<WatchAffiliateReferral | null>;
  saveReferral(referral: WatchAffiliateReferral): Promise<void>;
  listReferrals(): Promise<WatchAffiliateReferral[]>;
  getPurchase(id: string): Promise<WatchAffiliatePurchase | null>;
  getPurchaseByPaymentIntent(paymentIntentId: string): Promise<WatchAffiliatePurchase | null>;
  getPurchaseByInvoice(invoiceId: string): Promise<WatchAffiliatePurchase | null>;
  listPurchasesByEmail(email: string): Promise<WatchAffiliatePurchase[]>;
  listPurchases(): Promise<WatchAffiliatePurchase[]>;
  savePurchase(purchase: WatchAffiliatePurchase): Promise<void>;
  listCommissions(): Promise<WatchAffiliateCommission[]>;
  listCommissionsByPartner(partnerCode: string): Promise<WatchAffiliateCommission[]>;
  listCommissionsByPurchase(purchaseId: string): Promise<WatchAffiliateCommission[]>;
  saveCommission(commission: WatchAffiliateCommission): Promise<void>;
  hasProcessedEvent(id: string): Promise<boolean>;
  recordProcessedEvent(event: WatchAffiliateProcessedEvent): Promise<void>;
  saveLoginToken(token: WatchAffiliateLoginToken): Promise<void>;
  getLoginToken(tokenHash: string): Promise<WatchAffiliateLoginToken | null>;
  saveSession(session: WatchAffiliateSession): Promise<void>;
  getSession(tokenHash: string): Promise<WatchAffiliateSession | null>;
  deleteSession(tokenHash: string): Promise<void>;
}

interface Snapshot {
  version: 1;
  referrals: WatchAffiliateReferral[];
  purchases: WatchAffiliatePurchase[];
  commissions: WatchAffiliateCommission[];
  processedEvents: WatchAffiliateProcessedEvent[];
  loginTokens: WatchAffiliateLoginToken[];
  sessions: WatchAffiliateSession[];
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export class MemoryWatchAffiliateLedger implements WatchAffiliateLedger {
  private referrals = new Map<string, WatchAffiliateReferral>();
  private purchases = new Map<string, WatchAffiliatePurchase>();
  private commissions = new Map<string, WatchAffiliateCommission>();
  private events = new Map<string, WatchAffiliateProcessedEvent>();
  private loginTokens = new Map<string, WatchAffiliateLoginToken>();
  private sessions = new Map<string, WatchAffiliateSession>();
  private fileStamp = "";

  constructor(private readonly filePath?: string) {
    this.reloadIfChanged();
  }

  private stampOf(): string {
    if (!this.filePath || !existsSync(this.filePath)) return "";
    const stat = statSync(this.filePath);
    return String(stat.mtimeMs) + ":" + String(stat.size);
  }

  private reloadIfChanged(): void {
    if (!this.filePath) return;
    const stamp = this.stampOf();
    if (!stamp || stamp === this.fileStamp) return;
    const parsed = JSON.parse(readFileSync(this.filePath, "utf8")) as Snapshot;
    this.referrals.clear();
    this.purchases.clear();
    this.commissions.clear();
    this.events.clear();
    this.loginTokens.clear();
    this.sessions.clear();
    for (const referral of parsed.referrals ?? []) this.referrals.set(referral.email, referral);
    for (const purchase of parsed.purchases ?? []) this.purchases.set(purchase.id, purchase);
    for (const commission of parsed.commissions ?? []) this.commissions.set(commission.id, commission);
    for (const event of parsed.processedEvents ?? []) this.events.set(event.stripeEventId, event);
    for (const token of parsed.loginTokens ?? []) this.loginTokens.set(token.tokenHash, token);
    for (const session of parsed.sessions ?? []) this.sessions.set(session.tokenHash, session);
    this.fileStamp = stamp;
  }

  private persist(): void {
    if (!this.filePath) return;
    const snapshot: Snapshot = {
      version: 1,
      referrals: Array.from(this.referrals.values()),
      purchases: Array.from(this.purchases.values()),
      commissions: Array.from(this.commissions.values()),
      processedEvents: Array.from(this.events.values()),
      loginTokens: Array.from(this.loginTokens.values()),
      sessions: Array.from(this.sessions.values()),
    };
    mkdirSync(path.dirname(this.filePath), { recursive: true, mode: 0o700 });
    const temporary = `${this.filePath}.tmp`;
    writeFileSync(temporary, `${JSON.stringify(snapshot)}\n`, { mode: 0o600 });
    renameSync(temporary, this.filePath);
    this.fileStamp = this.stampOf();
  }

  async getReferral(email: string): Promise<WatchAffiliateReferral | null> {
    this.reloadIfChanged();
    const row = this.referrals.get(email.trim().toLowerCase());
    return row ? clone(row) : null;
  }

  async saveReferral(referral: WatchAffiliateReferral): Promise<void> {
    this.reloadIfChanged();
    const email = referral.email.trim().toLowerCase();
    const existing = this.referrals.get(email);
    if (existing) return;
    this.referrals.set(email, clone({ ...referral, email }));
    this.persist();
  }

  async listReferrals(): Promise<WatchAffiliateReferral[]> {
    this.reloadIfChanged();
    return Array.from(this.referrals.values()).map((row) => clone(row));
  }

  async getPurchase(id: string): Promise<WatchAffiliatePurchase | null> {
    this.reloadIfChanged();
    const row = this.purchases.get(id);
    return row ? clone(row) : null;
  }

  async getPurchaseByPaymentIntent(paymentIntentId: string): Promise<WatchAffiliatePurchase | null> {
    this.reloadIfChanged();
    const row = Array.from(this.purchases.values()).find((purchase) => purchase.stripePaymentIntent === paymentIntentId);
    return row ? clone(row) : null;
  }

  async getPurchaseByInvoice(invoiceId: string): Promise<WatchAffiliatePurchase | null> {
    this.reloadIfChanged();
    const row = Array.from(this.purchases.values()).find((purchase) => purchase.stripeInvoiceId === invoiceId);
    return row ? clone(row) : null;
  }

  async listPurchasesByEmail(email: string): Promise<WatchAffiliatePurchase[]> {
    this.reloadIfChanged();
    const normalized = email.trim().toLowerCase();
    return Array.from(this.purchases.values())
      .filter((purchase) => purchase.email === normalized)
      .map((purchase) => clone(purchase));
  }

  async listPurchases(): Promise<WatchAffiliatePurchase[]> {
    this.reloadIfChanged();
    return Array.from(this.purchases.values()).map((purchase) => clone(purchase));
  }

  async savePurchase(purchase: WatchAffiliatePurchase): Promise<void> {
    this.reloadIfChanged();
    this.purchases.set(purchase.id, clone(purchase));
    this.persist();
  }

  async listCommissions(): Promise<WatchAffiliateCommission[]> {
    this.reloadIfChanged();
    return Array.from(this.commissions.values()).map((row) => clone(row));
  }

  async listCommissionsByPartner(partnerCode: string): Promise<WatchAffiliateCommission[]> {
    this.reloadIfChanged();
    return Array.from(this.commissions.values())
      .filter((row) => row.partnerCode === partnerCode)
      .map((row) => clone(row));
  }

  async listCommissionsByPurchase(purchaseId: string): Promise<WatchAffiliateCommission[]> {
    this.reloadIfChanged();
    return Array.from(this.commissions.values())
      .filter((row) => row.purchaseId === purchaseId)
      .map((row) => clone(row));
  }

  async saveCommission(commission: WatchAffiliateCommission): Promise<void> {
    this.reloadIfChanged();
    this.commissions.set(commission.id, clone(commission));
    this.persist();
  }

  async hasProcessedEvent(id: string): Promise<boolean> {
    this.reloadIfChanged();
    return this.events.has(id);
  }

  async recordProcessedEvent(event: WatchAffiliateProcessedEvent): Promise<void> {
    this.reloadIfChanged();
    if (this.events.has(event.stripeEventId)) return;
    this.events.set(event.stripeEventId, clone(event));
    this.persist();
  }

  async saveLoginToken(token: WatchAffiliateLoginToken): Promise<void> {
    this.reloadIfChanged();
    this.loginTokens.set(token.tokenHash, clone(token));
    this.persist();
  }

  async getLoginToken(tokenHash: string): Promise<WatchAffiliateLoginToken | null> {
    this.reloadIfChanged();
    const row = this.loginTokens.get(tokenHash);
    return row ? clone(row) : null;
  }

  async saveSession(session: WatchAffiliateSession): Promise<void> {
    this.reloadIfChanged();
    this.sessions.set(session.tokenHash, clone(session));
    this.persist();
  }

  async getSession(tokenHash: string): Promise<WatchAffiliateSession | null> {
    this.reloadIfChanged();
    const row = this.sessions.get(tokenHash);
    return row ? clone(row) : null;
  }

  async deleteSession(tokenHash: string): Promise<void> {
    this.reloadIfChanged();
    this.sessions.delete(tokenHash);
    this.persist();
  }
}

let singleton: WatchAffiliateLedger | null = null;

export const WATCH_AFFILIATE_PRODUCTION_LEDGER_PATH = "/var/lib/beacon-momentum/watch-affiliate-ledger.json";

export function watchAffiliateLedgerPath(
  env: { ledgerPath?: string; nodeEnv?: string } = {
    ledgerPath: process.env.WATCH_AFFILIATE_LEDGER_PATH,
    nodeEnv: process.env.NODE_ENV,
  },
): string {
  const configured = env.ledgerPath?.trim();
  if (configured) return configured;
  if ((env.nodeEnv ?? "development") === "production") return WATCH_AFFILIATE_PRODUCTION_LEDGER_PATH;
  return path.join(process.cwd(), ".data", "watch-affiliate-ledger.json");
}

export function getWatchAffiliateLedger(): WatchAffiliateLedger {
  if (!singleton) singleton = new MemoryWatchAffiliateLedger(watchAffiliateLedgerPath());
  return singleton;
}

export function resetWatchAffiliateLedgerForTests(): void {
  singleton = null;
}
