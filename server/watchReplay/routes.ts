import express, { type Express, type Request, type Response } from "express";
import { WATCH_REPLAY_PATHS, watchReplayPageUrl, type WatchReplayLanguage } from "../../shared/watchReplayCapture";
import { confirmWatchReplay, isWatchReplayCaptureEnabled, unsubscribeWatchReplay, type WatchReplayDeps } from "./service";
import { verifyUnsubscribe } from "./tokens";

function esc(v: string): string {
  return v.replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c] ?? c);
}

function page(lang: WatchReplayLanguage, title: string, body: string): string {
  const replay = watchReplayPageUrl(lang);
  const back = lang === "es" ? "Volver al webinar de The Watch" : "Back to The Watch webinar";
  const privacy = lang === "es" ? "/es/privacy" : "/privacy";
  const privacyLabel = lang === "es" ? "Aviso de privacidad" : "Privacy";
  return (
    '<!doctype html><html lang="' + lang + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="robots" content="noindex, nofollow"><title>' + esc(title) + " · Beacon Momentum</title></head>" +
    '<body style="margin:0;background:#071523;color:#F7F1E5;font-family:ui-sans-serif,system-ui,sans-serif">' +
    '<main style="max-width:640px;margin:0 auto;padding:3rem 1.25rem">' +
    '<p style="margin:0;color:#D4A94D;letter-spacing:.14em;text-transform:uppercase;font-size:.75rem;font-weight:700">Beacon Momentum · The Watch</p>' +
    '<h1 style="font-family:Georgia,serif;font-weight:500;font-size:2rem;line-height:1.15">' + esc(title) + "</h1>" +
    '<div style="color:rgba(247,241,229,.8);line-height:1.7">' + body + "</div>" +
    '<p style="margin-top:2rem"><a href="' + replay + '" style="color:#D4A94D">' + back + "</a> · " +
    '<a href="' + privacy + '" style="color:#D4A94D">' + privacyLabel + "</a></p>" +
    '<p style="color:rgba(247,241,229,.6);font-size:.85rem">Beacon Momentum LLC, PO Box 244, Cheshire, MA 01225</p>' +
    "</main></body></html>"
  );
}

const link = (href: string, label: string) => '<a href="' + esc(href) + '" style="color:#D4A94D">' + esc(label) + "</a>";

function confirmPage(status: string, lang: WatchReplayLanguage): { code: number; html: string } {
  const replay = watchReplayPageUrl(lang);
  if (lang === "es") {
    if (status === "confirmed")
      return { code: 200, html: page(lang, "Gracias, su correo está confirmado", "<p>Le enviaremos el enlace de la repetición con los capítulos del video en unos minutos. Después recibirá dos notas más, unos dos y cinco días después. Puede cancelar la suscripción en cualquier momento con el enlace de cada correo.</p><p>" + link(replay, "Ver la repetición ahora") + "</p>") };
    if (status === "already_confirmed")
      return { code: 200, html: page(lang, "Su correo ya estaba confirmado", "<p>No hace falta hacer nada más.</p><p>" + link(replay, "Ver la repetición") + "</p>") };
    if (status === "unsubscribed")
      return { code: 200, html: page(lang, "Esta dirección canceló la suscripción", "<p>No le enviaremos más correos de la repetición. Si cambió de opinión, puede volver a pedirla en la página del webinar.</p>") };
    if (status === "expired")
      return { code: 410, html: page(lang, "Este enlace de confirmación venció", "<p>Puede pedir un enlace nuevo en la página del webinar.</p>") };
    return { code: 400, html: page(lang, "Este enlace de confirmación no es válido", "<p>Puede que el enlace esté incompleto. Puede pedir uno nuevo en la página del webinar.</p>") };
  }
  if (status === "confirmed")
    return { code: 200, html: page(lang, "Thank you, your email is confirmed", "<p>We'll send the replay link with the video chapters in a few minutes. After that you'll get two more notes, about two and five days later. You can unsubscribe at any time with the link in each email.</p><p>" + link(replay, "Watch the replay now") + "</p>") };
  if (status === "already_confirmed")
    return { code: 200, html: page(lang, "Your email was already confirmed", "<p>There's nothing more to do.</p><p>" + link(replay, "Watch the replay") + "</p>") };
  if (status === "unsubscribed")
    return { code: 200, html: page(lang, "This address is unsubscribed", "<p>We won't send more replay emails. If you change your mind, you can ask again on the webinar page.</p>") };
  if (status === "expired")
    return { code: 410, html: page(lang, "This confirmation link has expired", "<p>You can ask for a new link on the webinar page.</p>") };
  return { code: 400, html: page(lang, "This confirmation link isn't valid", "<p>The link may be incomplete. You can ask for a new one on the webinar page.</p>") };
}

function param(req: Request, name: string): string {
  const q = req.query[name];
  if (typeof q === "string") return q;
  const b = (req.body as Record<string, unknown> | undefined)?.[name];
  return typeof b === "string" ? b : "";
}

export function registerWatchReplayRoutes(app: Express, deps: WatchReplayDeps = {}) {
  const guard = (res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
  };

  app.get([WATCH_REPLAY_PATHS.confirm, WATCH_REPLAY_PATHS.confirm + "/"], async (req, res) => {
    guard(res);
    if (!isWatchReplayCaptureEnabled()) {
      res.status(404).type("html").send(confirmPage("invalid", "en").html);
      return;
    }
    try {
      const result = await confirmWatchReplay(param(req, "t").trim(), deps);
      const out = confirmPage(result.status, result.lang);
      res.status(out.code).type("html").send(out.html);
    } catch (error) {
      console.error("[Watch replay] confirm failed", error instanceof Error ? error.message : error);
      res.status(500).type("html").send(confirmPage("invalid", "en").html);
    }
  });

  const handleUnsubscribe = async (req: Request, res: Response, oneClickPost: boolean) => {
    guard(res);
    const id = param(req, "c").trim();
    const sig = param(req, "s").trim();
    const langHint: WatchReplayLanguage = req.query.lang === "es" ? "es" : "en";
    if (!verifyUnsubscribe(id, sig)) {
      res.status(400);
      if (oneClickPost) res.json({ ok: false });
      else
        res.type("html").send(
          langHint === "es"
            ? page("es", "Este enlace para cancelar la suscripción no es válido", "<p>Puede que el enlace esté incompleto. Responda a cualquiera de nuestros correos y escriba \"cancelar\", o escriba a " + link("mailto:support@beaconmomentum.com", "support@beaconmomentum.com") + ".</p>")
            : page("en", "This unsubscribe link isn't valid", "<p>The link may be incomplete. Reply to any of our emails and say unsubscribe, or write to " + link("mailto:support@beaconmomentum.com", "support@beaconmomentum.com") + ".</p>"),
        );
      return;
    }
    try {
      const lang = (await unsubscribeWatchReplay(id, deps)) ?? langHint;
      if (oneClickPost) {
        res.json({ ok: true });
        return;
      }
      res.type("html").send(
        lang === "es"
          ? page(lang, "Su suscripción está cancelada", "<p>No le enviaremos más correos sobre la repetición del webinar de The Watch.</p>")
          : page(lang, "You're unsubscribed", "<p>We won't send you any more emails about The Watch webinar replay.</p>"),
      );
    } catch (error) {
      console.error("[Watch replay] unsubscribe failed", error instanceof Error ? error.message : error);
      res.status(500);
      if (oneClickPost) res.json({ ok: false });
      else res.type("html").send(page(langHint, "Something went wrong", "<p>Please try again later.</p>"));
    }
  };
  app.get(WATCH_REPLAY_PATHS.unsubscribe, (req, res) => void handleUnsubscribe(req, res, false));
  // RFC 8058 one-click: mail clients POST "List-Unsubscribe=One-Click" to the same URL.
  app.post(WATCH_REPLAY_PATHS.unsubscribe, express.urlencoded({ extended: false, limit: "10kb" }), (req, res) =>
    void handleUnsubscribe(req, res, true),
  );
}
