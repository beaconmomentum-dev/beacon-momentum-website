/**
 * Subscriber store for the optional Watch webinar replay emails.
 *
 * Same pattern as the Home-Lab and Watch affiliate ledgers: one JSON snapshot
 * beside them in /var/lib/beacon-momentum, written atomically, reloaded when
 * the file changes. Tests use an in-memory store.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { WatchReplayFollowup, WatchReplayLanguage } from "../../shared/watchReplayCapture";

export type WatchReplayStatus = "pending" | "confirmed" | "unsubscribed";

export interface WatchReplaySubscriber {
  id: string;
  email: string;
  lang: WatchReplayLanguage;
  status: WatchReplayStatus;
  /** Partner ref code captured with the request (site's first-partner rule). */
  partnerCode: string | null;
  partnerFirstTouchAt: string | null;
  /** Changes on every new confirmation email, so older links stop working. */
  confirmNonce: string;
  confirmExpiresAt: string | null;
  requestedAt: string;
  confirmedAt: string | null;
  unsubscribedAt: string | null;
  sent: Partial<Record<WatchReplayFollowup, string>>;
  /** Why a follow-up was not sent, for example "excluded" or "already_member". */
  skipped?: Partial<Record<WatchReplayFollowup, string>>;
  consentVersion: string;
  sourcePath: string;
}

interface Snapshot {
  version: 1;
  subscribers: WatchReplaySubscriber[];
}

export const WATCH_REPLAY_PRODUCTION_STORE_PATH = "/var/lib/beacon-momentum/watch-replay-subscribers.json";

export function watchReplayStorePath(): string {
  const configured = process.env.WATCH_REPLAY_STORE_PATH?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV === "production") return WATCH_REPLAY_PRODUCTION_STORE_PATH;
  return path.join(process.cwd(), ".data", "watch-replay-subscribers.json");
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export class WatchReplayStore {
  private byId = new Map<string, WatchReplaySubscriber>();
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
    this.byId.clear();
    for (const s of parsed.subscribers ?? []) this.byId.set(s.id, s);
    this.fileStamp = stamp;
  }

  private persist(): void {
    if (!this.filePath) return;
    mkdirSync(path.dirname(this.filePath), { recursive: true, mode: 0o700 });
    const snapshot: Snapshot = { version: 1, subscribers: Array.from(this.byId.values()) };
    const tmp = this.filePath + ".tmp-" + process.pid;
    writeFileSync(tmp, JSON.stringify(snapshot, null, 2) + "\n", { mode: 0o600 });
    renameSync(tmp, this.filePath);
    this.fileStamp = this.stampOf();
  }

  list(): WatchReplaySubscriber[] {
    this.reloadIfChanged();
    return Array.from(this.byId.values()).map(clone);
  }

  getById(id: string): WatchReplaySubscriber | null {
    this.reloadIfChanged();
    const found = this.byId.get(id);
    return found ? clone(found) : null;
  }

  getByEmail(email: string): WatchReplaySubscriber | null {
    this.reloadIfChanged();
    for (const s of Array.from(this.byId.values())) if (s.email === email) return clone(s);
    return null;
  }

  save(subscriber: WatchReplaySubscriber): void {
    this.reloadIfChanged();
    this.byId.set(subscriber.id, clone(subscriber));
    this.persist();
  }

  remove(id: string): void {
    this.reloadIfChanged();
    this.byId.delete(id);
    this.persist();
  }
}

let singleton: WatchReplayStore | null = null;
export function getWatchReplayStore(): WatchReplayStore {
  if (!singleton) singleton = new WatchReplayStore(watchReplayStorePath());
  return singleton;
}
export function resetWatchReplayStoreForTests(): void {
  singleton = null;
}
