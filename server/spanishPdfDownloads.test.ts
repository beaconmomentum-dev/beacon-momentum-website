import { describe, it, expect, vi } from "vitest";
import {
  buildSpanishPdfDeliveryMessage,
  registerSpanishPdfDownloadRoutes,
  SPANISH_PDF_SLUGS,
  spanishPdfFilePath,
  tagsForSpanishPdf,
} from "./spanishPdfDownloads";
import { BRIEFING_FROM_EMAIL, BRIEFING_FROM_NAME, BRIEFING_REPLY_TO } from "./briefingEmail";
import fs from "fs";

describe("spanishPdfDownloads", () => {
  it("has all 5 Spanish PDFs stored outside client/public and reuses briefing sender config", () => {
    for (const slug of SPANISH_PDF_SLUGS) {
      const msg = buildSpanishPdfDeliveryMessage(slug, { email: "maria@example.com", firstName: "María" });
      expect(msg.to).toBe("maria@example.com");
      expect(msg.from).toEqual({ email: BRIEFING_FROM_EMAIL, name: BRIEFING_FROM_NAME });
      expect(msg.replyTo).toBe(BRIEFING_REPLY_TO);
      expect(msg.html).toContain('lang="es"');
      expect(msg.text).toContain(`/downloads/es/${slug}`);
      expect(msg.text).toContain("Hola, María:");
    }
    const files = fs.readdirSync(spanishPdfFilePath("beacon-readiness-map-worksheet-es.pdf").replace(/\/[^/]+$/, ""));
    expect(files.length).toBeGreaterThanOrEqual(5);
  });

  it("tags Spanish PDF contacts with language and marketing consent when checked", () => {
    expect(tagsForSpanishPdf("readiness-map", false)).toEqual(["download-es-readiness-map", "BM_Lang_ES"]);
    expect(tagsForSpanishPdf("readiness-map", true)).toContain("BM_Lang_ES");
    expect(tagsForSpanishPdf("readiness-map", true)).toContain("download-es-readiness-map");
    expect(tagsForSpanishPdf("readiness-map", true).length).toBe(3);
  });

  it("records contact and marketing consent before sending email", async () => {
    const prev = process.env.WATCH_WEBINAR_SPANISH_ENABLED;
    process.env.WATCH_WEBINAR_SPANISH_ENABLED = "true";
    try {
      const handlers: Record<string, (req: any, res: any) => any> = {};
      const app = {
        get: (p: string, fn: any) => { handlers[`GET ${p}`] = fn; },
        post: (p: string, fn: any) => { handlers[`POST ${p}`] = fn; },
      };
      const recordContact = vi.fn().mockResolvedValue({ id: "rec-1", syncStatus: "pending", hub: "skipped" });
      const sendDelivery = vi.fn().mockResolvedValue(undefined);
      registerSpanishPdfDownloadRoutes(app as never, {
        recordContact,
        sendDelivery,
        deliveryDisabled: () => false,
      });
      let statusCode = 0;
      let payload: any = null;
      const res = {
        status(c: number) { statusCode = c; return this; },
        json(body: any) { payload = body; return this; },
        send() { return this; },
      };
      await handlers["POST /api/readiness-map/es-pdf-request"](
        {
          get: (h: string) => (h.toLowerCase() === "origin" ? "https://beaconmomentum.com" : undefined),
          body: { slug: "outage-plan", email: "carlos@example.com", firstName: "Carlos", updates: true },
        },
        res,
      );
      expect(statusCode).toBe(202);
      expect(payload).toEqual({ ok: true, emailed: true, downloadUrl: "/downloads/es/outage-plan" });
      expect(recordContact).toHaveBeenCalledWith({
        email: "carlos@example.com",
        firstName: "Carlos",
        slug: "outage-plan",
        updatesAllowed: true,
      });
      expect(sendDelivery).toHaveBeenCalledWith("outage-plan", {
        email: "carlos@example.com",
        firstName: "Carlos",
      });
    } finally {
      if (prev === undefined) delete process.env.WATCH_WEBINAR_SPANISH_ENABLED;
      else process.env.WATCH_WEBINAR_SPANISH_ENABLED = prev;
    }
  });

  it("returns 404 when WATCH_WEBINAR_SPANISH_ENABLED is off", async () => {
    const prev = process.env.WATCH_WEBINAR_SPANISH_ENABLED;
    process.env.WATCH_WEBINAR_SPANISH_ENABLED = "false";
    try {
      const handlers: Record<string, (req: any, res: any) => any> = {};
      const app = {
        get: (p: string, fn: any) => { handlers[`GET ${p}`] = fn; },
        post: (p: string, fn: any) => { handlers[`POST ${p}`] = fn; },
      };
      registerSpanishPdfDownloadRoutes(app as never);
      let statusCode = 0;
      const res = {
        status(c: number) { statusCode = c; return this; },
        json() { return this; },
        send() { return this; },
      };
      await handlers["GET /downloads/es/:slug"]({ params: { slug: "readiness-map" } }, res);
      expect(statusCode).toBe(404);
      statusCode = 0;
      await handlers["POST /api/readiness-map/es-pdf-request"]({ get: () => "https://beaconmomentum.com", body: { slug: "readiness-map", email: "a@b.com" } }, res);
      expect(statusCode).toBe(404);
    } finally {
      if (prev === undefined) delete process.env.WATCH_WEBINAR_SPANISH_ENABLED;
      else process.env.WATCH_WEBINAR_SPANISH_ENABLED = prev;
    }
  });
});
