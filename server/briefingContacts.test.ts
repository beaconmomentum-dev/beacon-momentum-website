import { createHmac } from "node:crypto";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BRIEFING_CONTACTS_LOG_PATH,
  hubIntakeBody,
  hubIntakeConfig,
  recordBriefingContact,
  retryPendingBriefingContacts,
  signHubIntake,
  startBriefingContactRetry,
} from "./briefingContacts";

const SECRET = "test-hub-secret";
const URL = "https://hub.example.test/intake/download-request";
const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
const info = vi.spyOn(console, "info").mockImplementation(() => {});

describe("briefing contact intake", () => {
  afterEach(() => {
    warn.mockClear();
    info.mockClear();
  });

  it("uses the dedicated downloads log beside momentum-capture", () => {
    expect(BRIEFING_CONTACTS_LOG_PATH).toBe(
      "/var/www/beacon-momentum-www/intake/downloads-contacts.jsonl",
    );
    expect(hubIntakeConfig({})).toBeNull();
    expect(hubIntakeConfig({ HUB_INTAKE_URL: URL })).toBeNull();
    expect(hubIntakeConfig({ HUB_INTAKE_SECRET: SECRET })).toBeNull();
  });

  it("appends a pending line and does not call the hub when the env vars are unset", async () => {
    const logPath = await tempLog();
    const fetchImpl = vi.fn();
    const result = await recordBriefingContact(
      {
        email: "person@example.com",
        firstName: "Mira",
        slug: "outage-plan",
        updatesAllowed: false,
      },
      {
        env: {},
        logPath,
        fetchImpl,
        id: "req-1",
        receivedAt: "2026-12-11T00:00:00.000Z",
      },
    );

    expect(result).toEqual({
      id: "req-1",
      syncStatus: "pending",
      hub: "skipped",
    });
    expect(fetchImpl).not.toHaveBeenCalled();
    const lines = await readLines(logPath);
    expect(lines).toEqual([
      {
        kind: "request",
        id: "req-1",
        receivedAt: "2026-12-11T00:00:00.000Z",
        email: "person@example.com",
        firstName: "Mira",
        slug: "outage-plan",
        updatesAllowed: false,
        tags: ["download-outage-plan"],
        syncStatus: "pending",
      },
    ]);
    expect(loggedText()).not.toContain(SECRET);
  });

  it("adds the updates tag only when the box is ticked", async () => {
    const logPath = await tempLog();
    await recordBriefingContact(
      {
        email: "person@example.com",
        slug: "define-your-freedom",
        updatesAllowed: true,
      },
      { env: {}, logPath, id: "req-2" },
    );

    const [line] = await readLines(logPath);
    expect(line.tags).toEqual([
      "download-define-your-freedom",
      "briefing-updates-allowed",
    ]);
    expect(line.updatesAllowed).toBe(true);
  });

  it("signs a fixed payload and marks the line synced when the hub accepts it", async () => {
    const logPath = await tempLog();
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true, status: 204 });
    const now = new Date("2026-12-11T04:03:00.000Z");
    const result = await recordBriefingContact(
      {
        email: "person@example.com",
        firstName: "Mira",
        slug: "outage-plan",
        updatesAllowed: true,
      },
      {
        env: { HUB_INTAKE_URL: URL, HUB_INTAKE_SECRET: SECRET },
        logPath,
        fetchImpl,
        id: "req-3",
        now: () => now,
      },
    );

    expect(result.hub).toBe("synced");
    expect(result.syncStatus).toBe("synced");
    const body = JSON.stringify(
      hubIntakeBody({
        email: "person@example.com",
        firstName: "Mira",
        slug: "outage-plan",
        updatesAllowed: true,
      }),
    );
    const expected = createHmac("sha256", SECRET)
      .update(`${now.toISOString()}.${body}`)
      .digest("hex");
    expect(signHubIntake(SECRET, now.toISOString(), body)).toBe(expected);
    expect(fetchImpl).toHaveBeenCalledWith(URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Beacon-Timestamp": now.toISOString(),
        "X-Beacon-Signature": `sha256=${expected}`,
      },
      body,
      redirect: "error",
      signal: expect.any(AbortSignal),
    });
    expect(body).not.toContain("download-outage-plan");
    expect(body).not.toContain(SECRET);
    const lines = await readLines(logPath);
    expect(lines.map((line) => line.kind)).toEqual(["request", "sync"]);
    expect(lines[1]).toMatchObject({ id: "req-3", syncStatus: "synced" });
    expect(loggedText()).not.toContain(SECRET);
    expect(loggedText()).not.toContain(body);
  });

  it("leaves the line pending when the hub rejects or times out", async () => {
    const logPath = await tempLog();
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockRejectedValueOnce(
        Object.assign(new Error(`nope ${SECRET}`), { name: "AbortError" }),
      );

    const first = await recordBriefingContact(
      {
        email: "person@example.com",
        slug: "outage-plan",
        updatesAllowed: false,
      },
      {
        env: { HUB_INTAKE_URL: URL, HUB_INTAKE_SECRET: SECRET },
        logPath,
        fetchImpl,
        id: "req-4",
      },
    );
    expect(first).toMatchObject({ syncStatus: "pending", hub: "pending" });

    const second = await recordBriefingContact(
      {
        email: "other@example.com",
        slug: "define-your-freedom",
        updatesAllowed: false,
      },
      {
        env: { HUB_INTAKE_URL: URL, HUB_INTAKE_SECRET: SECRET },
        logPath,
        fetchImpl,
        id: "req-5",
      },
    );
    expect(second.hub).toBe("pending");
    const lines = await readLines(logPath);
    expect(lines.every((line) => line.kind === "request")).toBe(true);
    expect(loggedText()).not.toContain(SECRET);
    expect(loggedText()).not.toContain("person@example.com");
  });

  it("retries only lines that are still pending, and a second submit stays append-only", async () => {
    const logPath = await tempLog();
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValue({ ok: true, status: 200 });
    const env = { HUB_INTAKE_URL: URL, HUB_INTAKE_SECRET: SECRET };

    await recordBriefingContact(
      {
        email: "person@example.com",
        slug: "outage-plan",
        updatesAllowed: false,
      },
      { env, logPath, fetchImpl, id: "req-6" },
    );
    await recordBriefingContact(
      {
        email: "person@example.com",
        slug: "outage-plan",
        updatesAllowed: false,
      },
      { env, logPath, fetchImpl, id: "req-7" },
    );

    const retry = await retryPendingBriefingContacts({
      env,
      logPath,
      fetchImpl,
    });
    expect(retry).toEqual({
      pending: 1,
      synced: 1,
      skipped: 0,
      stillPending: 0,
    });
    const again = await retryPendingBriefingContacts({
      env,
      logPath,
      fetchImpl,
    });
    expect(again.pending).toBe(0);
    expect(fetchImpl).toHaveBeenCalledTimes(3);

    const postedEmails = fetchImpl.mock.calls.map(
      (call) => JSON.parse(call[1].body).email,
    );
    expect(postedEmails).toEqual([
      "person@example.com",
      "person@example.com",
      "person@example.com",
    ]);
    const lines = await readLines(logPath);
    const requests = lines.filter((line) => line.kind === "request");
    expect(requests).toHaveLength(2);
  });

  it("does not start the retry loop unless both hub env vars are set", () => {
    expect(startBriefingContactRetry({}).started).toBe(false);
    const started = startBriefingContactRetry(
      { HUB_INTAKE_URL: URL, HUB_INTAKE_SECRET: SECRET },
      60_000,
    );
    expect(started.started).toBe(true);
    if (started.started) started.stop();
  });
});

async function tempLog() {
  const dir = await mkdtemp(path.join(tmpdir(), "briefing-contacts-"));
  return path.join(dir, "downloads-contacts.jsonl");
}

async function readLines(logPath: string) {
  const raw = await readFile(logPath, "utf8");
  return raw
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as Record<string, unknown>);
}

function loggedText() {
  return JSON.stringify([...warn.mock.calls, ...info.mock.calls]);
}
