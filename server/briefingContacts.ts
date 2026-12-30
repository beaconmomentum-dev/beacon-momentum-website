import { createHmac, randomUUID } from "node:crypto";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import {
  BRIEFING_UPDATES_TAG,
  isBriefingSlug,
  tagsForBriefing,
  type BriefingSlug,
} from "../shared/briefingDownloads";

/** Same intake directory as momentum-capture.jsonl. Override with BRIEFING_CONTACTS_LOG. */
export const BRIEFING_CONTACTS_LOG_PATH =
  "/var/www/beacon-momentum-www/intake/downloads-contacts.jsonl";

const HUB_TIMEOUT_MS = 8_000;

export type BriefingContactSlug = BriefingSlug | (string & {});

export type BriefingContactInput = {
  email: string;
  firstName?: string;
  slug: BriefingContactSlug;
  updatesAllowed: boolean;
  tags?: string[];
};

export type BriefingRequestLine = {
  kind: "request";
  id: string;
  receivedAt: string;
  email: string;
  firstName: string | null;
  slug: BriefingContactSlug;
  updatesAllowed: boolean;
  tags: string[];
  syncStatus: "pending";
};

export type BriefingSyncLine = {
  kind: "sync";
  id: string;
  syncedAt: string;
  syncStatus: "synced";
};

export type HubIntakeBody = {
  email: string;
  first_name: string | null;
  slug: BriefingContactSlug;
  updates_allowed: boolean;
};

type HubFetch = (
  url: string,
  init: {
    method: "POST";
    headers: Record<string, string>;
    body: string;
    redirect: "error";
    signal: AbortSignal;
  },
) => Promise<{ ok: boolean; status: number }>;

export type BriefingContactOptions = {
  env?: NodeJS.ProcessEnv;
  logPath?: string;
  id?: string;
  receivedAt?: string;
  fetchImpl?: HubFetch;
  timeoutMs?: number;
  now?: () => Date;
};

export type BriefingContactResult = {
  id: string;
  syncStatus: "pending" | "synced";
  hub: "skipped" | "synced" | "pending";
};

export function briefingContactsLogPath(env: NodeJS.ProcessEnv = process.env) {
  const override = env.BRIEFING_CONTACTS_LOG?.trim();
  return override || BRIEFING_CONTACTS_LOG_PATH;
}

export function hubIntakeConfig(env: NodeJS.ProcessEnv = process.env) {
  const url = env.HUB_INTAKE_URL?.trim() ?? "";
  const secret = env.HUB_INTAKE_SECRET?.trim() ?? "";
  if (!url || !secret) return null;
  return { url, secret };
}

export function hubIntakeBody(input: BriefingContactInput): HubIntakeBody {
  return {
    email: input.email,
    first_name: input.firstName ?? null,
    slug: input.slug,
    updates_allowed: input.updatesAllowed,
  };
}

export function signHubIntake(secret: string, timestamp: string, body: string) {
  return createHmac("sha256", secret)
    .update(`${timestamp}.${body}`)
    .digest("hex");
}

export async function recordBriefingContact(
  input: BriefingContactInput,
  options: BriefingContactOptions = {},
): Promise<BriefingContactResult> {
  const id = options.id ?? randomUUID();
  const receivedAt = options.receivedAt ?? new Date().toISOString();
  const logPath = options.logPath ?? briefingContactsLogPath(options.env);
  const line: BriefingRequestLine = {
    kind: "request",
    id,
    receivedAt,
    email: input.email,
    firstName: input.firstName ?? null,
    slug: input.slug,
    updatesAllowed: input.updatesAllowed,
    tags:
      input.tags ??
      (isBriefingSlug(input.slug)
        ? tagsForBriefing(input.slug, input.updatesAllowed)
        : [
            `download-${input.slug}`,
            ...(input.updatesAllowed ? [BRIEFING_UPDATES_TAG] : []),
          ]),
    syncStatus: "pending",
  };
  await appendBriefingLine(line, logPath);
  const hub = await deliverBriefingLine(line, logPath, options);
  return { id, syncStatus: hub.syncStatus, hub: hub.hub };
}

export async function retryPendingBriefingContacts(
  options: BriefingContactOptions = {},
) {
  const logPath = options.logPath ?? briefingContactsLogPath(options.env);
  const lines = await readBriefingLines(logPath);
  const pending = pendingRequests(lines);
  let synced = 0;
  let stillPending = 0;
  let skipped = 0;
  for (const line of pending) {
    const result = await deliverBriefingLine(line, logPath, options);
    if (result.hub === "synced") synced += 1;
    else if (result.hub === "skipped") skipped += 1;
    else stillPending += 1;
  }
  return { pending: pending.length, synced, skipped, stillPending };
}

/**
 * Starts a small in-process retry. No-ops unless both hub env vars are set.
 * The timer is unref'd so it does not keep a test process alive.
 */
export function startBriefingContactRetry(
  env: NodeJS.ProcessEnv = process.env,
  intervalMs = 5 * 60 * 1000,
) {
  if (!hubIntakeConfig(env)) return { started: false as const };
  const timer = setInterval(() => {
    void retryPendingBriefingContacts({ env }).catch(() => {
      console.warn("[briefing-contacts] retry failed", {
        result: "unavailable",
      });
    });
  }, intervalMs);
  timer.unref?.();
  return {
    started: true as const,
    stop: () => clearInterval(timer),
  };
}

async function deliverBriefingLine(
  line: BriefingRequestLine,
  logPath: string,
  options: BriefingContactOptions,
): Promise<{
  syncStatus: "pending" | "synced";
  hub: "skipped" | "synced" | "pending";
}> {
  const env = options.env ?? process.env;
  const config = hubIntakeConfig(env);
  if (!config) return { syncStatus: "pending", hub: "skipped" };

  const body = JSON.stringify(
    hubIntakeBody({
      email: line.email,
      firstName: line.firstName ?? undefined,
      slug: line.slug,
      updatesAllowed: line.updatesAllowed,
    }),
  );
  const timestamp = (options.now ?? (() => new Date()))().toISOString();
  const signature = signHubIntake(config.secret, timestamp, body);
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? HUB_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(config.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Beacon-Timestamp": timestamp,
        "X-Beacon-Signature": `sha256=${signature}`,
      },
      body,
      redirect: "error",
      signal: controller.signal,
    });
    if (!response.ok) {
      console.warn("[briefing-contacts] hub intake failed", {
        id: line.id,
        slug: line.slug,
        result: "rejected",
        status: response.status,
      });
      return { syncStatus: "pending", hub: "pending" };
    }
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    console.warn("[briefing-contacts] hub intake failed", {
      id: line.id,
      slug: line.slug,
      result:
        name === "AbortError" || name === "TimeoutError"
          ? "timeout"
          : "unavailable",
    });
    return { syncStatus: "pending", hub: "pending" };
  } finally {
    clearTimeout(timer);
  }

  const syncLine: BriefingSyncLine = {
    kind: "sync",
    id: line.id,
    syncedAt: new Date().toISOString(),
    syncStatus: "synced",
  };
  try {
    await appendBriefingLine(syncLine, logPath);
  } catch {
    console.warn("[briefing-contacts] sync marker failed", {
      id: line.id,
      slug: line.slug,
      result: "marker_failed",
    });
    return { syncStatus: "pending", hub: "synced" };
  }
  return { syncStatus: "synced", hub: "synced" };
}

async function appendBriefingLine(
  line: BriefingRequestLine | BriefingSyncLine,
  logPath: string,
) {
  await mkdir(path.dirname(logPath), { recursive: true, mode: 0o700 });
  await appendFile(logPath, `${JSON.stringify(line)}\n`, { mode: 0o600 });
}

async function readBriefingLines(logPath: string) {
  let raw: string;
  try {
    raw = await readFile(logPath, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
  const lines: Array<BriefingRequestLine | BriefingSyncLine> = [];
  for (const row of raw.split("\n")) {
    if (!row.trim()) continue;
    try {
      const parsed = JSON.parse(row) as BriefingRequestLine | BriefingSyncLine;
      if (!parsed || typeof parsed !== "object") continue;
      if (parsed.kind !== "request" && parsed.kind !== "sync") continue;
      if (typeof parsed.id !== "string") continue;
      lines.push(parsed);
    } catch {
      // Skip a corrupt line. The next intact line is still usable.
    }
  }
  return lines;
}

function pendingRequests(lines: Array<BriefingRequestLine | BriefingSyncLine>) {
  const requests = new Map<string, BriefingRequestLine>();
  const synced = new Set<string>();
  for (const line of lines) {
    if (line.kind === "request") requests.set(line.id, line);
    if (line.kind === "sync" && line.syncStatus === "synced")
      synced.add(line.id);
  }
  return Array.from(requests.values()).filter((line) => !synced.has(line.id));
}
