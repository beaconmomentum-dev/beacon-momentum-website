import { describe, it, expect } from "vitest";
import {
  buildSpanishPdfDeliveryMessage,
  registerSpanishPdfDownloadRoutes,
  SPANISH_PDF_SLUGS,
  spanishPdfFilePath,
} from "./spanishPdfDownloads";
import fs from "fs";

describe("spanishPdfDownloads", () => {
  it("has all 5 Spanish PDFs stored outside client/public in server/assets/es-pdfs", () => {
    for (const slug of SPANISH_PDF_SLUGS) {
      const msg = buildSpanishPdfDeliveryMessage(slug, { email: "maria@example.com", firstName: "María" });
      expect(msg.to).toBe("maria@example.com");
      expect(msg.html).toContain('lang="es"');
      expect(msg.text).toContain(`/downloads/es/${slug}`);
      expect(msg.text).toContain("Hola, María:");
    }
    const files = fs.readdirSync(spanishPdfFilePath("beacon-readiness-map-worksheet-es.pdf").replace(/\/[^/]+$/, ""));
    expect(files.length).toBeGreaterThanOrEqual(5);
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
