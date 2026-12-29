import type { Express, Request, Response } from "express";
import fs from "fs";
import path from "path";
import sgMail from "@sendgrid/mail";
import { z } from "zod/v4";
import { isAllowedOrigin } from "./routers/capture";
import { isReadinessMapDeliveryDisabled } from "./readinessMap";
import { isWatchWebinarSpanishEnabled } from "../shared/publicRoutes";
import { BRIEFING_UPDATES_TAG } from "../shared/briefingDownloads";
import {
  recordBriefingContact,
  type BriefingContactResult,
} from "./briefingContacts";
import {
  BRIEFING_FROM_EMAIL,
  BRIEFING_FROM_NAME,
  BRIEFING_REPLY_TO,
} from "./briefingEmail";

const SITE = "https://beaconmomentum.com";
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 8;

export const SPANISH_PDF_SLUGS = [
  "readiness-map",
  "define-your-freedom",
  "outage-plan",
  "signal-starter-pack",
  "founder-letter",
] as const;

export type SpanishPdfSlug = (typeof SPANISH_PDF_SLUGS)[number];

export type SpanishPdfEntry = {
  slug: SpanishPdfSlug;
  title: string;
  description: string;
  filename: string;
  attachmentFilename: string;
  emailSubject: string;
  emailIntro: string;
};

export const SPANISH_PDF_CATALOG: Record<SpanishPdfSlug, SpanishPdfEntry> = {
  "readiness-map": {
    slug: "readiness-map",
    title: "The Readiness Map — Hoja de trabajo imprimible (PDF)",
    description:
      "Hoja de trabajo en cuatro partes para elegir un trabajo real, fijar un límite visible y mantener el criterio humano al mando.",
    filename: "beacon-readiness-map-worksheet-es.pdf",
    attachmentFilename: "Beacon_Readiness_Map_ES.pdf",
    emailSubject: "Su hoja de trabajo The Readiness Map ya está lista",
    emailIntro:
      "Su hoja de trabajo The Readiness Map en español ya está lista. Empiece por algo pequeño y escriba lo que es cierto hoy: un límite visible ya es un resultado útil.",
  },
  "define-your-freedom": {
    slug: "define-your-freedom",
    title: "Defina su libertad — Informe y hoja de trabajo (PDF)",
    description:
      "Informe práctico y hoja de trabajo para distinguir la libertad real de las promesas vacías y trazar su siguiente paso.",
    filename: "beacon-define-your-freedom-es.pdf",
    attachmentFilename: "Beacon_Defina_Su_Libertad_ES.pdf",
    emailSubject: "Su guía «Defina su libertad» ya está lista",
    emailIntro:
      "Su copia en español de «Defina su libertad» ya está lista. Tómese el tiempo necesario para responder las preguntas con honestidad y a su propio ritmo.",
  },
  "outage-plan": {
    slug: "outage-plan",
    title: "El Plan de Contingencia de Una Página + «Cuando parpadean las luces» (PDF)",
    description:
      "Cuaderno imprimible de una página para prepararse ante cortes o fallas de herramientas, acompañado del informe «Cuando parpadean las luces».",
    filename: "beacon-one-page-outage-plan-es.pdf",
    attachmentFilename: "Beacon_Plan_Contingencia_Una_Pagina_ES.pdf",
    emailSubject: "Su Plan de Contingencia de Una Página ya está listo",
    emailIntro:
      "Su copia en español de «El Plan de Contingencia de Una Página» y el informe complementario «Cuando parpadean las luces» ya está lista para imprimir y conservar.",
  },
  "signal-starter-pack": {
    slug: "signal-starter-pack",
    title: "The Signal Starter Pack — 5 informes fundamentales (PDF)",
    description:
      "Compilación de cinco informes esenciales de The Signal sobre criterio humano, sistemas prácticos y uso disciplinado de la IA.",
    filename: "beacon-signal-starter-pack-es.pdf",
    attachmentFilename: "Beacon_Signal_Starter_Pack_ES.pdf",
    emailSubject: "Su paquete The Signal Starter Pack ya está listo",
    emailIntro:
      "Su copia en español de The Signal Starter Pack (los cinco informes fundamentales) ya está lista para leer o descargar.",
  },
  "founder-letter": {
    slug: "founder-letter",
    title: "Carta del fundador: La visión que mantuvimos, lo que construimos y lo que sigue (PDF)",
    description:
      "Carta abierta de Bob Burr sobre el origen de Beacon Momentum, lo que se ha construido y el camino que viene.",
    filename: "beacon-founder-letter-final-es.pdf",
    attachmentFilename: "Beacon_Carta_del_Fundador_ES.pdf",
    emailSubject: "La Carta del fundador de Beacon Momentum ya está lista",
    emailIntro:
      "Su copia en español de la Carta del fundador de Beacon Momentum ya está lista para leer o guardar.",
  },
};

export function tagsForSpanishPdf(
  slug: SpanishPdfSlug,
  updatesAllowed: boolean,
): string[] {
  const tags = [`download-es-${slug}`, "BM_Lang_ES"];
  if (updatesAllowed) tags.push(BRIEFING_UPDATES_TAG);
  return tags;
}

const requestSchema = z.object({
  slug: z.enum(SPANISH_PDF_SLUGS),
  email: z.string().trim().toLowerCase().email().max(254),
  firstName: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((v) => v?.replace(/[\r\n]+/g, " ").trim() || undefined),
  updates: z.boolean().optional().default(false),
});

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function consumeRateLimit(key: string, now: number): boolean {
  const existing = rateBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) return false;
  existing.count += 1;
  return true;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function redactEmail(email: string): string {
  return email.replace(/(.{2}).*(@.*)/, "$1***$2");
}

export function spanishPdfFilePath(filename: string): string {
  const candidates = [
    path.resolve(import.meta.dirname, "assets", "es-pdfs", filename),
    path.resolve(import.meta.dirname, "..", "server", "assets", "es-pdfs", filename),
    path.resolve(process.cwd(), "server", "assets", "es-pdfs", filename),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return candidates[0];
}

export function buildSpanishPdfDeliveryMessage(
  slug: SpanishPdfSlug,
  input: { email: string; firstName?: string },
  options: { fromEmail?: string; fromName?: string } = {},
) {
  const entry = SPANISH_PDF_CATALOG[slug];
  const greeting = input.firstName?.trim() ? `Hola, ${input.firstName.trim()}:` : "Hola:";
  const fromEmail = options.fromEmail || BRIEFING_FROM_EMAIL;
  const fromName = options.fromName || BRIEFING_FROM_NAME;
  const url = `${SITE}/downloads/es/${entry.slug}`;

  const text = [
    greeting,
    "",
    entry.emailIntro,
    "",
    `Descargar ${entry.title}:`,
    url,
    "",
    "Si el enlace le da algún problema, responda a este correo o escriba a support@beaconmomentum.com.",
    "",
    "— Beacon Momentum",
    "Escrito o aprobado por Bob Burr, palabra por palabra.",
    "",
    `Usted recibió este mensaje porque solicitó «${entry.title}» en Beacon Momentum.`,
    "Política de privacidad: https://beaconmomentum.com/es/privacy",
    "Soporte: support@beaconmomentum.com",
  ].join("\n");

  const html = `<!doctype html>
<html lang="es">
  <body style="margin:0;background:#f5f1e8;color:#253537;font-family:Georgia,serif;">
    <div style="max-width:600px;margin:0 auto;padding:32px 24px;">
      <p style="margin:0 0 18px;font-size:17px;line-height:1.6;">${escapeHtml(greeting)}</p>
      <p style="margin:0 0 18px;font-size:17px;line-height:1.6;">${escapeHtml(entry.emailIntro)}</p>
      <p style="margin:24px 0;">
        <a href="${url}" style="display:inline-block;background:#0D1D29;color:#FAF8F4;padding:13px 22px;text-decoration:none;font-family:system-ui,sans-serif;font-weight:700;font-size:15px;">
          Descargar PDF en español
        </a>
      </p>
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#4a5a5c;">
        Si el enlace le da algún problema, responda a este correo o escriba a support@beaconmomentum.com.
      </p>
      <p style="margin:24px 0 8px;font-size:15px;">— Beacon Momentum</p>
      <p style="margin:0;font-size:12px;color:#6c7a7c;">
        Escrito o aprobado por Bob Burr, palabra por palabra. ·
        <a href="https://beaconmomentum.com/es/privacy" style="color:#4a5a5c;">Política de privacidad</a>
      </p>
    </div>
  </body>
</html>`;

  return {
    to: input.email,
    from: { email: fromEmail, name: fromName },
    replyTo: BRIEFING_REPLY_TO,
    subject: entry.emailSubject,
    text,
    html,
  };
}

export async function sendSpanishPdfDelivery(
  slug: SpanishPdfSlug,
  input: { email: string; firstName?: string },
  options: { apiKey?: string; fromEmail?: string; fromName?: string; sendGridClient?: typeof sgMail } = {},
): Promise<void> {
  const apiKey = options.apiKey ?? process.env.SENDGRID_API_KEY?.trim() ?? "";
  if (!apiKey) throw new Error("sendgrid_not_configured");
  const client = options.sendGridClient ?? sgMail;
  client.setApiKey(apiKey);
  await client.send(buildSpanishPdfDeliveryMessage(slug, input, options));
}

type SpanishPdfRouteDependencies = {
  sendDelivery?: typeof sendSpanishPdfDelivery;
  recordContact?: (input: {
    email: string;
    firstName?: string;
    slug: SpanishPdfSlug;
    updatesAllowed: boolean;
  }) => Promise<BriefingContactResult>;
  deliveryDisabled?: () => boolean;
};

export function registerSpanishPdfDownloadRoutes(
  app: Express,
  dependencies: SpanishPdfRouteDependencies = {},
) {
  const sendDelivery = dependencies.sendDelivery ?? sendSpanishPdfDelivery;
  const recordContact =
    dependencies.recordContact ??
    ((input: {
      email: string;
      firstName?: string;
      slug: SpanishPdfSlug;
      updatesAllowed: boolean;
    }) =>
      recordBriefingContact({
        email: input.email,
        firstName: input.firstName,
        slug: `es-${input.slug}`,
        updatesAllowed: input.updatesAllowed,
        tags: tagsForSpanishPdf(input.slug, input.updatesAllowed),
      }));
  const deliveryDisabled =
    dependencies.deliveryDisabled ?? isReadinessMapDeliveryDisabled;

  app.post("/api/readiness-map/es-pdf-request", async (req: Request, res: Response) => {
    if (!isWatchWebinarSpanishEnabled()) {
      res.status(404).json({ ok: false, message: "Not found." });
      return;
    }
    if (!isAllowedOrigin(req.get("origin"))) {
      res.status(403).json({ ok: false, message: "Origen de solicitud no permitido." });
      return;
    }
    const parsed = requestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, message: "Revise su correo electrónico e intente de nuevo." });
      return;
    }
    const ip = (req.get("cf-connecting-ip") ?? req.get("x-forwarded-for"))?.split(",")[0]?.trim() || "unknown";
    if (!consumeRateLimit(`${ip}:es-pdf`, Date.now())) {
      res.status(429).json({ ok: false, message: "Por favor espere unos minutos antes de volver a intentarlo." });
      return;
    }
    if (deliveryDisabled()) {
      res.status(503).json({ ok: false, message: "Esta descarga no está disponible en este entorno de pruebas." });
      return;
    }
    const { slug, email, firstName, updates } = parsed.data;

    let hub: BriefingContactResult["hub"] = "skipped";
    try {
      const recorded = await recordContact({
        email,
        firstName,
        slug,
        updatesAllowed: updates,
      });
      hub = recorded.hub;
    } catch (error) {
      const reason = error instanceof Error ? error.name : "unknown";
      console.warn("[es-pdf-contacts] append failed", { slug, reason });
    }

    try {
      await sendDelivery(slug, { email, firstName });
    } catch (error) {
      const reason = error instanceof Error ? error.message : "unknown";
      console.warn("[es-pdf-download] transactional email failed", {
        slug,
        reason: reason === "sendgrid_not_configured" ? reason : "send_failed",
      });
      res.status(503).json({
        ok: false,
        message: "No pudimos enviar el correo en este momento. Intente más tarde o escriba a support@beaconmomentum.com.",
      });
      return;
    }

    console.info("[es-pdf-download] delivery request accepted", {
      slug,
      email: redactEmail(email),
      updates,
      hub,
    });
    res.status(202).json({
      ok: true,
      emailed: true,
      downloadUrl: `/downloads/es/${slug}`,
    });
  });

  app.get("/downloads/es/:slug", (req: Request, res: Response) => {
    if (!isWatchWebinarSpanishEnabled()) {
      res.status(404).send("Not found.");
      return;
    }
    const slug = req.params.slug as SpanishPdfSlug;
    if (!SPANISH_PDF_SLUGS.includes(slug)) {
      res.status(404).send("Not found.");
      return;
    }
    const entry = SPANISH_PDF_CATALOG[slug];
    const filePath = spanishPdfFilePath(entry.filename);
    res.set({
      "Cache-Control": "private, no-store",
      "Content-Disposition": `attachment; filename="${entry.attachmentFilename}"`,
      "X-Content-Type-Options": "nosniff",
    });
    res.sendFile(filePath, (err) => {
      if (err && !res.headersSent) {
        res.status(404).send("Descarga no disponible.");
      }
    });
  });
}
