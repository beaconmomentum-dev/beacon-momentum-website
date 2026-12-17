import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import sgMail from "@sendgrid/mail";
import {
  applyCaptureCors,
  buildGhlUpsertPayload,
  captureInputSchema,
  captureRouter,
  isAllowedOrigin,
  submitCaptureToGhl,
} from "./capture";

describe("public capture relay contract", () => {
  it("owns newsletter tags and source on the server", () => {
    const input = captureInputSchema.parse({
      event: "newsletter_signup",
      email: "  PERSON@EXAMPLE.COM ",
      firstName: "  Bob  ",
      consentVersion: "beacon-brief-v1",
      tags: ["attempted_browser_override"],
    });

    expect(buildGhlUpsertPayload(input)).toEqual({
      email: "person@example.com",
      firstName: "Bob",
      locationId: "vvhkYM6iySBVh5kOcFGM",
      source: "beaconmomentum.com/newsletter",
      tags: ["BM_Newsletter", "BM_Beacon_Brief"],
    });
  });

  it("keeps Readiness Map delivery separate from optional marketing consent", () => {
    const delivery = captureInputSchema.parse({
      event: "readiness_map_delivery_requested",
      email: "person@example.com",
      consentVersion: "readiness-map-v1",
    });
    const updates = captureInputSchema.parse({
      event: "readiness_map_marketing_consent_granted",
      email: "person@example.com",
      consentVersion: "readiness-map-v1",
    });

    expect(buildGhlUpsertPayload(delivery)).toMatchObject({
      source: "beaconmomentum.com/ReadinessMap",
      tags: ["BM_Readiness_Map_Delivery_Requested"],
    });
    expect(buildGhlUpsertPayload(updates)).toMatchObject({
      source: "beaconmomentum.com/ReadinessMap",
      tags: ["BM_Readiness_Map_Updates_Allowed"],
    });
  });

  it("allow-lists Pathfinder pillars and emits only the derived result field", () => {
    const input = captureInputSchema.parse({
      event: "pathfinder_result",
      email: "person@example.com",
      pillar: "venture",
    });

    expect(buildGhlUpsertPayload(input)).toMatchObject({
      tags: ["BM_Pathfinder", "BM_Path_Venture"],
      customFields: [{ id: "4KG5TRT5jHFIv4rO7bqg", field_value: "venture" }],
    });
    expect(() =>
      captureInputSchema.parse({
        event: "pathfinder_result",
        email: "person@example.com",
        pillar: "unknown",
      }),
    ).toThrow();
  });

  it("owns contact inquiry routing and does not let the browser choose tags or CRM location", () => {
    const input = captureInputSchema.parse({
      event: "contact_inquiry",
      email: "person@example.com",
      firstName: "Person",
      lastName: "Example",
      phone: "+1 555 0100",
      subject: "Practical AI Skills",
      message: "Please let me know when enrollment is available.",
    });

    expect(buildGhlUpsertPayload(input)).toMatchObject({
      source: "beaconmomentum.com/contact",
      tags: ["BM_Contact_Form"],
      firstName: "Person",
      lastName: "Example",
      phone: "+1 555 0100",
      customFields: [
        {
          id: "contact_message_field",
          field_value:
            "[Practical AI Skills] Please let me know when enrollment is available.",
        },
      ],
    });
  });

  it("records a consented Readiness Kit inquiry with server-owned source and tags", () => {
    const input = captureInputSchema.parse({
      event: "readiness_kit_beta_interest",
      email: "PERSON@EXAMPLE.COM",
      firstName: "Person",
      audience: "small_team_operator",
      workflow:
        "Turn approved research notes into a first client-update draft.",
      challenge:
        "We cannot reliably identify incomplete inputs or retain a review record.",
      stage: "weekly_use",
      paidIntent: "possibly",
      followUpConsent: true,
      consentVersion: "ai-workflow-readiness-kit-v1",
      utmSource: "youtube",
      utmCampaign: "readiness-kit-launch",
    });

    expect(
      buildGhlUpsertPayload(input, "2026-08-27T12:00:00.000Z"),
    ).toMatchObject({
      email: "person@example.com",
      source: "beaconmomentum.com/ai-workflow-release-readiness-kit",
      tags: [
        "BM_AI_Workflow_Readiness_Kit",
        "BM_Practical_AI_Skills",
        "BM_Consent_One_Followup",
      ],
    });
    const payload = buildGhlUpsertPayload(input, "2026-08-27T12:00:00.000Z");
    expect(payload.customFields?.[0].field_value).toContain(
      "recorded_at=2026-08-27T12:00:00.000Z",
    );
    expect(payload.customFields?.[0].field_value).toContain(
      "utm_source=youtube",
    );
  });

  it("does not accept a Readiness Kit inquiry without the specific follow-up permission", () => {
    expect(() =>
      captureInputSchema.parse({
        event: "readiness_kit_beta_interest",
        email: "person@example.com",
        audience: "small_team_operator",
        workflow:
          "Turn approved research notes into a first client-update draft.",
        challenge:
          "We cannot reliably identify incomplete inputs or retain a review record.",
        stage: "weekly_use",
        paidIntent: "possibly",
        followUpConsent: false,
      }),
    ).toThrow();
  });

  it("keeps the Light Kept Traveling download separate from optional Digital Grandpa notes", () => {
    const downloadOnly = captureInputSchema.parse({
      event: "light_kept_traveling_download",
      email: "  PERSON@EXAMPLE.COM ",
      firstName: "  Pat  ",
      updatesConsent: false,
      consentVersion: "light-kept-traveling-download-v1",
    });
    const withNotes = captureInputSchema.parse({
      event: "light_kept_traveling_download",
      email: "person@example.com",
      updatesConsent: true,
    });

    expect(buildGhlUpsertPayload(downloadOnly)).toMatchObject({
      email: "person@example.com",
      firstName: "Pat",
      source: "digitalgrandpa.org/the-light-kept-traveling",
      tags: ["DG_Light_Kept_Traveling_Download"],
    });
    expect(buildGhlUpsertPayload(withNotes).tags).toEqual([
      "DG_Light_Kept_Traveling_Download",
      "DG_Light_Kept_Traveling_Updates",
    ]);
    expect(() =>
      captureInputSchema.parse({
        event: "light_kept_traveling_download",
        email: "person@example.com",
      }),
    ).toThrow();
  });

  it("allows the Digital Grandpa origin to call capture and does not reflect other origins", () => {
    const headers = new Map<string, string>();
    const setHeader = (name: string, value: string) => {
      headers.set(name, value);
    };

    expect(
      applyCaptureCors(
        "https://digitalgrandpa.org",
        "OPTIONS",
        setHeader,
        true,
      ),
    ).toBe("preflight");
    expect(headers.get("Access-Control-Allow-Origin")).toBe(
      "https://digitalgrandpa.org",
    );

    headers.clear();
    expect(
      applyCaptureCors("https://evil.example", "OPTIONS", setHeader, true),
    ).toBe("preflight-denied");
    expect(headers.size).toBe(0);

    expect(
      applyCaptureCors(
        "https://www.digitalgrandpa.org",
        "POST",
        setHeader,
        true,
      ),
    ).toBe("next");
    expect(headers.get("Access-Control-Allow-Origin")).toBe(
      "https://www.digitalgrandpa.org",
    );
  });

  it("maps the Digital Grandpa library waitlist on the server without browser-selected tags", () => {
    const input = captureInputSchema.parse({
      event: "digital_grandpa_library_interest",
      email: "person@example.com",
    });
    expect(buildGhlUpsertPayload(input)).toMatchObject({
      source: "beaconmomentum.com/digital-grandpa/library",
      tags: ["BM_Digital_Grandpa_Library_Waitlist"],
    });
  });

  it("maps Watch intake fields and track tags on the server", () => {
    const input = captureInputSchema.parse({
      event: "watch_intake_submission",
      email: "person@example.com",
      firstName: "Person",
      track: "systems",
      entryStage: "sentinel",
      answers: {
        current_situation: "building",
        biggest_obstacle: "Need a smaller operating plan",
      },
    });
    expect(buildGhlUpsertPayload(input)).toMatchObject({
      source: "beaconmomentum.com/the-watch/intake",
      tags: [
        "BM_Watch_Intake",
        "BM_Watch_Join",
        "BM_Watch_Enrollment_Request",
        "BM_Watch_Sentinel",
        "BM_Track_Systems",
      ],
    });
    expect(buildGhlUpsertPayload(input).customFields).toEqual(
      expect.arrayContaining([
        { id: "watch_intake_track", field_value: "systems" },
        { id: "watch_intake_tier", field_value: "sentinel" },
      ]),
    );
  });

  it("does not report success when HighLevel returns a non-success status", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ message: "rejected" }), { status: 400 }),
      );
    const input = captureInputSchema.parse({
      event: "starter_pack_request",
      email: "person@example.com",
    });

    await expect(
      submitCaptureToGhl(input, { apiKey: "test-key", fetchImpl }),
    ).rejects.toThrow("upstream_rejected");
  });

  it("skips HighLevel without a request when the key is empty", async () => {
    const fetchImpl = vi.fn();
    const input = captureInputSchema.parse({
      event: "starter_pack_request",
      email: "person@example.com",
    });

    await expect(
      submitCaptureToGhl(input, { apiKey: "", fetchImpl }),
    ).resolves.toBeUndefined();
    await expect(
      submitCaptureToGhl(input, { apiKey: "   ", fetchImpl }),
    ).resolves.toBeUndefined();
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("saves a contact inquiry to Beacon's log when HighLevel is unset", async () => {
    const priorGhl = process.env.GHL_API_KEY;
    const priorViteGhl = process.env.VITE_GHL_API_KEY;
    const priorSendgrid = process.env.SENDGRID_API_KEY;
    const priorLog = process.env.MOMENTUM_CAPTURE_LOG;
    delete process.env.GHL_API_KEY;
    delete process.env.VITE_GHL_API_KEY;
    process.env.SENDGRID_API_KEY = "local-sendgrid";
    const dir = await mkdtemp(path.join(tmpdir(), "capture-submit-"));
    const logPath = path.join(dir, "momentum-capture.jsonl");
    process.env.MOMENTUM_CAPTURE_LOG = logPath;
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const send = vi
      .spyOn(sgMail, "send")
      .mockResolvedValue([{ statusCode: 202 }] as never);
    vi.spyOn(sgMail, "setApiKey").mockImplementation(() => undefined);

    try {
      const caller = captureRouter.createCaller({
        req: {
          get: (header: string) =>
            header.toLowerCase() === "origin"
              ? "https://beaconmomentum.com"
              : undefined,
          headers: {},
        },
        res: {},
        user: null,
      } as never);
      const result = await caller.submit({
        event: "contact_inquiry",
        email: "person@example.com",
        firstName: "Person",
        message: "A question from the public form.",
        consentVersion: "beacon-contact-v1",
      });

      expect(result.success).toBe(true);
      const recorded = await readFile(logPath, "utf8");
      expect(recorded).toContain("person@example.com");
      expect(recorded).toContain("contact_inquiry");
      expect(recorded).toContain("A question from the public form.");
      expect(fetchSpy).not.toHaveBeenCalled();
      expect(send).toHaveBeenCalled();
    } finally {
      fetchSpy.mockRestore();
      vi.restoreAllMocks();
      if (priorGhl === undefined) delete process.env.GHL_API_KEY;
      else process.env.GHL_API_KEY = priorGhl;
      if (priorViteGhl === undefined) delete process.env.VITE_GHL_API_KEY;
      else process.env.VITE_GHL_API_KEY = priorViteGhl;
      if (priorSendgrid === undefined) delete process.env.SENDGRID_API_KEY;
      else process.env.SENDGRID_API_KEY = priorSendgrid;
      if (priorLog === undefined) delete process.env.MOMENTUM_CAPTURE_LOG;
      else process.env.MOMENTUM_CAPTURE_LOG = priorLog;
    }
  });

  it("requires an approved browser origin in production", () => {
    expect(isAllowedOrigin(undefined, true)).toBe(false);
    expect(isAllowedOrigin("https://beaconmomentum.com", true)).toBe(true);
    expect(isAllowedOrigin("http://localhost:5173", true)).toBe(false);
    expect(isAllowedOrigin("http://localhost:5173", false)).toBe(true);
  });

  it("allows a private staging origin only when delivery is hard-disabled", () => {
    const priorNoDelivery = process.env.READINESS_MAP_STAGING_NO_DELIVERY;
    const priorOrigin = process.env.READINESS_MAP_STAGING_ORIGIN;
    try {
      process.env.READINESS_MAP_STAGING_ORIGIN = "http://127.0.0.1:4011";
      delete process.env.READINESS_MAP_STAGING_NO_DELIVERY;
      expect(isAllowedOrigin("http://127.0.0.1:4011", true)).toBe(false);

      process.env.READINESS_MAP_STAGING_NO_DELIVERY = "1";
      expect(isAllowedOrigin("http://127.0.0.1:4011", true)).toBe(true);
      expect(isAllowedOrigin("http://localhost:4011", true)).toBe(false);
    } finally {
      if (priorNoDelivery === undefined) {
        delete process.env.READINESS_MAP_STAGING_NO_DELIVERY;
      } else {
        process.env.READINESS_MAP_STAGING_NO_DELIVERY = priorNoDelivery;
      }
      if (priorOrigin === undefined) {
        delete process.env.READINESS_MAP_STAGING_ORIGIN;
      } else {
        process.env.READINESS_MAP_STAGING_ORIGIN = priorOrigin;
      }
    }
  });

  it("uses the server credential only in the outbound request", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ succeeded: true }), { status: 200 }),
      );
    const input = captureInputSchema.parse({
      event: "watch_join",
      email: "person@example.com",
    });

    await expect(
      submitCaptureToGhl(input, { apiKey: "test-key", fetchImpl }),
    ).resolves.toBeUndefined();
    expect(fetchImpl).toHaveBeenCalledWith(
      "https://services.leadconnectorhq.com/contacts/upsert",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer test-key" }),
        body: expect.stringContaining("BM_Watch_Join"),
      }),
    );
  });
});
