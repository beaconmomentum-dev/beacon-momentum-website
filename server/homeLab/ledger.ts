/**
 * Referral ledger for the Home-Lab pack.
 *
 * The running store is a JSON snapshot beside the public intake log. Drizzle
 * table definitions in drizzle/schema.ts match this shape for a later
 * HOME_LAB_LEDGER=mysql cutover. Tests use an in-memory snapshot.
 */
import { mkdirSync, readFileSync, renameSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import type {
  CommissionRecord,
  ContactRecord,
  PartnerRecord,
  ProcessedEventRecord,
  PurchaseRecord,
  ReferralRecord,
} from "../../shared/homeLab";

export interface ReferralLedger {
  getPartner(code: string): Promise<PartnerRecord | null>;
  upsertPartner(partner: PartnerRecord): Promise<void>;
  getContactByEmail(email: string): Promise<ContactRecord | null>;
  getContactById(id: string): Promise<ContactRecord | null>;
  saveContact(contact: ContactRecord): Promise<void>;
  saveReferral(referral: ReferralRecord): Promise<void>;
  listPurchasesByEmail(email: string): Promise<PurchaseRecord[]>;
  getPurchase(paymentIntentId: string): Promise<PurchaseRecord | null>;
  savePurchase(purchase: PurchaseRecord): Promise<void>;
  listCommissions(): Promise<CommissionRecord[]>;
  listCommissionsByPaymentIntent(paymentIntentId: string): Promise<CommissionRecord[]>;
  saveCommission(commission: CommissionRecord): Promise<void>;
  hasProcessedEvent(id: string): Promise<boolean>;
  recordProcessedEvent(event: ProcessedEventRecord): Promise<void>;
}

interface LedgerSnapshot {
  version: 1;
  partners: PartnerRecord[];
  contacts: ContactRecord[];
  referrals: ReferralRecord[];
  purchases: PurchaseRecord[];
  commissions: CommissionRecord[];
  processedEvents: ProcessedEventRecord[];
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export class MemoryReferralLedger implements ReferralLedger {
  private partners = new Map<string, PartnerRecord>();
  private contactsById = new Map<string, ContactRecord>();
  private contactsByEmail = new Map<string, string>();
  private referrals = new Map<string, ReferralRecord>();
  private purchases = new Map<string, PurchaseRecord>();
  private commissions = new Map<string, CommissionRecord>();
  private events = new Map<string, ProcessedEventRecord>();

  constructor(private readonly filePath?: string) {
    if (!filePath || !existsSync(filePath)) return;
    const parsed = JSON.parse(readFileSync(filePath, "utf8")) as LedgerSnapshot;
    for (const partner of parsed.partners ?? []) this.partners.set(partner.code, partner);
    for (const contact of parsed.contacts ?? []) {
      this.contactsById.set(contact.id, contact);
      this.contactsByEmail.set(contact.email, contact.id);
    }
    for (const referral of parsed.referrals ?? []) this.referrals.set(referral.contactId, referral);
    for (const purchase of parsed.purchases ?? []) this.purchases.set(purchase.stripePaymentIntent, purchase);
    for (const commission of parsed.commissions ?? []) this.commissions.set(commission.id, commission);
    for (const event of parsed.processedEvents ?? []) this.events.set(event.stripeEventId, event);
  }

  private persist(): void {
    if (!this.filePath) return;
    const snapshot: LedgerSnapshot = {
      version: 1,
      partners: Array.from(this.partners.values()),
      contacts: Array.from(this.contactsById.values()),
      referrals: Array.from(this.referrals.values()),
      purchases: Array.from(this.purchases.values()),
      commissions: Array.from(this.commissions.values()),
      processedEvents: Array.from(this.events.values()),
    };
    mkdirSync(path.dirname(this.filePath), { recursive: true, mode: 0o700 });
    const temporary = `${this.filePath}.tmp`;
    writeFileSync(temporary, `${JSON.stringify(snapshot)}\n`, { mode: 0o600 });
    renameSync(temporary, this.filePath);
  }

  async getPartner(code: string): Promise<PartnerRecord | null> {
    const partner = this.partners.get(code);
    return partner ? clone(partner) : null;
  }

  async upsertPartner(partner: PartnerRecord): Promise<void> {
    this.partners.set(partner.code, clone(partner));
    this.persist();
  }

  async getContactByEmail(email: string): Promise<ContactRecord | null> {
    const id = this.contactsByEmail.get(email.trim().toLowerCase());
    if (!id) return null;
    const contact = this.contactsById.get(id);
    return contact ? clone(contact) : null;
  }

  async getContactById(id: string): Promise<ContactRecord | null> {
    const contact = this.contactsById.get(id);
    return contact ? clone(contact) : null;
  }

  async saveContact(contact: ContactRecord): Promise<void> {
    const email = contact.email.trim().toLowerCase();
    const existingId = this.contactsByEmail.get(email);
    if (existingId && existingId !== contact.id) {
      throw new Error("A contact with that email already exists.");
    }
    const previous = this.contactsById.get(contact.id);
    if (previous && previous.email !== email) this.contactsByEmail.delete(previous.email);
    const stored = clone({ ...contact, email });
    this.contactsById.set(contact.id, stored);
    this.contactsByEmail.set(email, contact.id);
    this.persist();
  }

  async saveReferral(referral: ReferralRecord): Promise<void> {
    this.referrals.set(referral.contactId, clone(referral));
    this.persist();
  }

  async listPurchasesByEmail(email: string): Promise<PurchaseRecord[]> {
    const normalized = email.trim().toLowerCase();
    return Array.from(this.purchases.values()).filter((purchase) => purchase.email === normalized).map((purchase) => clone(purchase));
  }

  async getPurchase(paymentIntentId: string): Promise<PurchaseRecord | null> {
    const purchase = this.purchases.get(paymentIntentId);
    return purchase ? clone(purchase) : null;
  }

  async savePurchase(purchase: PurchaseRecord): Promise<void> {
    this.purchases.set(purchase.stripePaymentIntent, clone(purchase));
    this.persist();
  }

  async listCommissions(): Promise<CommissionRecord[]> {
    return Array.from(this.commissions.values()).map((row) => clone(row));
  }

  async listCommissionsByPaymentIntent(paymentIntentId: string): Promise<CommissionRecord[]> {
    return Array.from(this.commissions.values())
      .filter((row) => row.stripePaymentIntent === paymentIntentId)
      .map((row) => clone(row));
  }

  async saveCommission(commission: CommissionRecord): Promise<void> {
    this.commissions.set(commission.id, clone(commission));
    this.persist();
  }

  async hasProcessedEvent(id: string): Promise<boolean> {
    return this.events.has(id);
  }

  async recordProcessedEvent(event: ProcessedEventRecord): Promise<void> {
    if (this.events.has(event.stripeEventId)) return;
    this.events.set(event.stripeEventId, clone(event));
    this.persist();
  }
}

let singleton: ReferralLedger | null = null;

export function homeLabLedgerPath(): string {
  return process.env.HOME_LAB_LEDGER_PATH || path.join(process.cwd(), ".data", "home-lab-ledger.json");
}

export function getHomeLabLedger(): ReferralLedger {
  if (!singleton) singleton = new MemoryReferralLedger(homeLabLedgerPath());
  return singleton;
}

/** Test hook so a process can rebuild the singleton after env changes. */
export function resetHomeLabLedgerForTests(): void {
  singleton = null;
}
