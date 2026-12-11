import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { describe, expect, it, vi } from "vitest";
import {
  BRIEFING_DOWNLOADS,
  tagsForBriefing,
} from "../shared/briefingDownloads";
import {
  briefingPdfPath,
  briefingRequestSchema,
  registerBriefingDownloadRoutes,
  resetBriefingDownloadRateLimits,
} from "./briefingDownloads";

const PDF_SHA256 = {
  "beacon-one-page-outage-plan-20261210.pdf":
    "3c5117738d6d5b94511c0a5f1b7e1d50dc2284551e0e831a84d4207267140c3d",
  "beacon-define-your-freedom-20261210.pdf":
    "dc1601c9a8995eabd47db2727a14e5b19d2b80aef4ccc37172db6dcd7476c4e2",
} as const;

describe("briefing download registry", () => {
  it("points both downloads at the approved PDF filenames", () => {
    expect(BRIEFING_DOWNLOADS["outage-plan"].pdfFilename).toBe(
      "beacon-one-page-outage-plan-20261210.pdf",
    );
    expect(BRIEFING_DOWNLOADS["define-your-freedom"].pdfFilename).toBe(
      "beacon-define-your-freedom-20261210.pdf",
    );
    expect(BRIEFING_DOWNLOADS["outage-plan"].downloadPath).toBe(
      "/downloads/outage-plan",
    );
    expect(BRIEFING_DOWNLOADS["define-your-freedom"].downloadPath).toBe(
      "/downloads/define-your-freedom",
    );
    expect(BRIEFING_DOWNLOADS["outage-plan"].pagePath).toBe("/outage-plan");
    expect(BRIEFING_DOWNLOADS["define-your-freedom"].pagePath).toBe(
      "/define-your-freedom",
    );
  });

  it("keeps the updates tag off unless the box is ticked", () => {
    expect(tagsForBriefing("outage-plan", false)).toEqual([
      "download-outage-plan",
    ]);
    expect(tagsForBriefing("outage-plan", true)).toEqual([
      "download-outage-plan",
      "briefing-updates-allowed",
    ]);
    expect(tagsForBriefing("define-your-freedom", false)).toEqual([
      "download-define-your-freedom",
    ]);
  });

  it("serves the approved PDF bytes from the registry path", async () => {
    for (const download of Object.values(BRIEFING_DOWNLOADS)) {
      const filePath = briefingPdfPath(download.pdfFilename, false);
      expect(filePath.endsWith(`/downloads/${download.pdfFilename}`)).toBe(
        true,
      );
      const hash = createHash("sha256")
        .update(await readFile(filePath))
        .digest("hex");
      expect(hash).toBe(PDF_SHA256[download.pdfFilename]);
    }
  });
});

describe("briefing download request boundary", () => {
  it("keeps the updates box false by default and ignores browser-supplied tags", () => {
    const input = briefingRequestSchema.parse({
      download: "outage-plan",
      email: "  PERSON@EXAMPLE.COM ",
      firstName: "  Bob  ",
      tags: ["briefing-updates-allowed"],
      locationId: "attempted-override",
    });

    expect(input).toEqual({
      download: "outage-plan",
      email: "person@example.com",
      firstName: "Bob",
      updates: false,
    });
  });

  it("accepts an affirmative updates choice without making it required", () => {
    const input = briefingRequestSchema.parse({
      download: "define-your-freedom",
      email: "person@example.com",
      updates: true,
    });

    expect(input.updates).toBe(true);
    expect(input.firstName).toBeUndefined();
  });

  it("rejects GET on the request endpoint", async () => {
    const routes = mount();
    const res = mockRes();
    await routes.get["/api/readiness-map/briefing-request"]({}, res);

    expect(res.headers.Allow).toBe("POST");
    expect(res.statusCode).toBe(405);
    expect(res.body).toEqual({
      ok: false,
      message: "This endpoint accepts POST requests only.",
    });
  });

  it("says the email was sent only after SendGrid accepts it", async () => {
    const sendDelivery = vi.fn().mockResolvedValue(undefined);
    const recordContact = vi.fn().mockResolvedValue({
      id: "req-1",
      syncStatus: "pending",
      hub: "skipped",
    });
    const routes = mount({ sendDelivery, recordContact });
    const res = mockRes();

    await routes.post["/api/readiness-map/briefing-request"](
      request({
        download: "outage-plan",
        email: "person@example.com",
        updates: false,
      }),
      res,
    );

    expect(recordContact).toHaveBeenCalledWith({
      email: "person@example.com",
      firstName: undefined,
      slug: "outage-plan",
      updatesAllowed: false,
    });
    expect(sendDelivery).toHaveBeenCalledWith("outage-plan", {
      email: "person@example.com",
      firstName: undefined,
    });
    expect(res.statusCode).toBe(202);
    expect(res.body).toEqual({
      ok: true,
      emailed: true,
      downloadUrl: "/downloads/outage-plan",
    });
  });

  it("does not claim the email was sent when delivery fails", async () => {
    const sendDelivery = vi
      .fn()
      .mockRejectedValue(new Error("sendgrid_not_configured"));
    const recordContact = vi.fn().mockResolvedValue({
      id: "req-2",
      syncStatus: "pending",
      hub: "skipped",
    });
    const routes = mount({ sendDelivery, recordContact });
    const res = mockRes();

    await routes.post["/api/readiness-map/briefing-request"](
      request({ download: "define-your-freedom", email: "person@example.com" }),
      res,
    );

    expect(res.statusCode).toBe(503);
    expect(res.body).toMatchObject({ ok: false });
    expect(JSON.stringify(res.body)).not.toMatch(/check your email/i);
    expect((res.body as { emailed?: boolean }).emailed).toBeUndefined();
  });

  it("still sends the email when the contact log cannot be written", async () => {
    const sendDelivery = vi.fn().mockResolvedValue(undefined);
    const recordContact = vi.fn().mockRejectedValue(new Error("EACCES"));
    const routes = mount({ sendDelivery, recordContact });
    const res = mockRes();

    await routes.post["/api/readiness-map/briefing-request"](
      request({
        download: "outage-plan",
        email: "person@example.com",
        updates: true,
      }),
      res,
    );

    expect(sendDelivery).toHaveBeenCalledOnce();
    expect(res.statusCode).toBe(202);
    expect(res.body).toMatchObject({ emailed: true });
  });

  it("does not send from the private staging switch", async () => {
    const sendDelivery = vi.fn();
    const recordContact = vi.fn();
    const routes = mount({
      sendDelivery,
      recordContact,
      deliveryDisabled: () => true,
    });
    const res = mockRes();

    await routes.post["/api/readiness-map/briefing-request"](
      request({ download: "outage-plan", email: "person@example.com" }),
      res,
    );

    expect(sendDelivery).not.toHaveBeenCalled();
    expect(recordContact).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(503);
  });

  it("rate-limits a seventh request from the same client", async () => {
    resetBriefingDownloadRateLimits();
    const sendDelivery = vi.fn().mockResolvedValue(undefined);
    const recordContact = vi.fn().mockResolvedValue({
      id: "req",
      syncStatus: "pending",
      hub: "skipped",
    });
    const routes = mount({ sendDelivery, recordContact });

    for (let attempt = 0; attempt < 6; attempt += 1) {
      const res = mockRes();
      await routes.post["/api/readiness-map/briefing-request"](
        request({
          download: "outage-plan",
          email: `person${attempt}@example.com`,
        }),
        res,
      );
      expect(res.statusCode).toBe(202);
    }

    const blocked = mockRes();
    await routes.post["/api/readiness-map/briefing-request"](
      request({ download: "define-your-freedom", email: "person@example.com" }),
      blocked,
    );
    expect(blocked.statusCode).toBe(429);
    expect(sendDelivery).toHaveBeenCalledTimes(6);

    const otherClient = mockRes();
    await routes.post["/api/readiness-map/briefing-request"](
      request(
        { download: "outage-plan", email: "other@example.com" },
        "203.0.113.8",
      ),
      otherClient,
    );
    expect(otherClient.statusCode).toBe(202);
  });

  it("registers the controlled PDF routes beside the Readiness Map download", async () => {
    const routes = mount();
    const res = mockRes();
    await routes.get["/downloads/outage-plan"]({}, res);

    expect(res.headers["Content-Disposition"]).toBe(
      'attachment; filename="Beacon_One_Page_Outage_Plan.pdf"',
    );
    expect(res.headers["Cache-Control"]).toBe("private, no-store");
    expect(res.file).toContain("beacon-one-page-outage-plan-20261210.pdf");

    const missing = mockRes();
    missing.sendFile = (_file: string, callback: (error?: Error) => void) => {
      const error = Object.assign(new Error("missing"), { statusCode: 404 });
      callback(error);
    };
    await routes.get["/downloads/define-your-freedom"]({}, missing);
    expect(missing.statusCode).toBe(404);
    expect(missing.sent).toBe("Download unavailable.");
  });
});

type Handler = (req: unknown, res: ReturnType<typeof mockRes>) => unknown;

function mount(dependencies?: {
  sendDelivery?: (...args: unknown[]) => unknown;
  recordContact?: (...args: unknown[]) => unknown;
  deliveryDisabled?: () => boolean;
}) {
  const get: Record<string, Handler> = {};
  const post: Record<string, Handler> = {};
  registerBriefingDownloadRoutes(
    {
      get(path: string, handler: Handler) {
        get[path] = handler;
      },
      post(path: string, handler: Handler) {
        post[path] = handler;
      },
    } as never,
    {
      deliveryDisabled: () => false,
      ...dependencies,
    } as never,
  );
  return { get, post };
}

function request(body: Record<string, unknown>, ip = "203.0.113.10") {
  return {
    body,
    get(name: string) {
      const headers: Record<string, string> = {
        origin: "https://beaconmomentum.com",
        "cf-connecting-ip": ip,
      };
      return headers[name.toLowerCase()];
    },
  };
}

function mockRes() {
  const res = {
    statusCode: 200,
    headers: {} as Record<string, string>,
    body: undefined as unknown,
    sent: undefined as unknown,
    file: undefined as string | undefined,
    headersSent: false,
    setHeader(name: string, value: string) {
      res.headers[name] = value;
      return res;
    },
    set(headers: Record<string, string>) {
      Object.assign(res.headers, headers);
      return res;
    },
    status(code: number) {
      res.statusCode = code;
      return res;
    },
    json(body: unknown) {
      res.body = body;
      res.headersSent = true;
      return res;
    },
    send(body: unknown) {
      res.sent = body;
      res.headersSent = true;
      return res;
    },
    sendFile(file: string, callback?: (error?: Error) => void) {
      res.file = file;
      callback?.();
    },
  };
  return res;
}
