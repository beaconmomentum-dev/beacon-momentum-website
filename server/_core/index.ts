import "dotenv/config";
import express, { NextFunction, Request, Response } from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { registerHomeLabStripeWebhook } from "../homeLab/webhook";
import { registerHomeLabConfirmationGate } from "../homeLab/confirmationRoute";
import { startHomeLabReminderScheduler } from "../homeLab/reminders";
import { getHomeLabLedger } from "../homeLab/ledger";
import { registerHomeLabUnsubscribeRoutes } from "../homeLab/unsubscribe";
import { registerWatchReplayRoutes } from "../watchReplay/routes";
import { startWatchReplayScheduler } from "../watchReplay/service";
import {
  registerWatchStripeTestWebhook,
  registerWatchStripeWebhook,
} from "../payment/watchWebhook";
import { deliverPendingPaymentNotifications } from "../payment/paymentNotificationOutbox";
import { registerReadinessMapRoutes } from "../readinessMap";
import { registerBriefingDownloadRoutes } from "../briefingDownloads";
import { registerSpanishPdfDownloadRoutes } from "../spanishPdfDownloads";
import { startBriefingContactRetry } from "../briefingContacts";
import { registerRetiredAwardRedirects } from "./retiredAwardRedirects";
import { applyCaptureCors } from "../routers/capture";
import { getLegacyRule } from "@shared/legacyRedirects";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) return port;
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

function installProductionSecurityHeaders(app: express.Express) {
  if (process.env.NODE_ENV !== "production") return;

  app.use((_req, res, next) => {
    // Emit HSTS only from the production process. Expand scope only after
    // every Beacon-owned subdomain has been confirmed HTTPS-only.
    res.setHeader("Strict-Transport-Security", "max-age=31536000");
    res.setHeader("X-Content-Type-Options", "nosniff");

    // Start in report-only mode because the current Vite template contains
    // JSON-LD inline scripts and Google Fonts/Stripe integrations. Promote to
    // Content-Security-Policy only after collected violations are reviewed.
    res.setHeader(
      "Content-Security-Policy-Report-Only",
      [
        "default-src 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        "frame-ancestors 'self'",
        "form-action 'self' https://checkout.stripe.com",
        "script-src 'self' 'unsafe-inline' https://js.stripe.com",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' data: https://fonts.gstatic.com",
        "img-src 'self' data: blob: https:",
        "media-src 'self' https:",
        "connect-src 'self' https:",
        "frame-src 'self' https://js.stripe.com https://hooks.stripe.com",
      ].join("; "),
    );
    next();
  });
}

async function startServer() {
  const app = express();
  const server = createServer(app);

  installProductionSecurityHeaders(app);

  // Stripe signatures require the exact raw request body; this must precede
  // the global JSON parser and any middleware that consumes request bodies.
  registerWatchStripeWebhook(app);
  registerWatchStripeTestWebhook(app);
  registerHomeLabStripeWebhook(app);
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  registerReadinessMapRoutes(app);
  registerBriefingDownloadRoutes(app);
  registerSpanishPdfDownloadRoutes(app);
  app.use("/api/trpc/capture.submit", (req, res, next) => {
    const decision = applyCaptureCors(
      req.get("origin"),
      req.method,
      (name, value) => {
        res.setHeader(name, value);
      },
    );
    if (decision === "preflight") {
      res.status(204).end();
      return;
    }
    if (decision === "preflight-denied") {
      res.status(403).end();
      return;
    }
    next();
  });
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    }),
  );

  const legacySearch = (req: Request) => {
    const queryIndex = req.originalUrl.indexOf("?");
    return queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : "";
  };

  app.get("/blog", (req, res) => {
    res.redirect(308, `/signal${legacySearch(req)}`);
  });

  // Jan 2, 2027: the retired Rise & Reclaim article. /blog/... is forwarded to
  // /signal/... before the legacy redirects run, so send the old addresses to /signal.
  app.get(
    [
      "/blog/rise-reclaim-new-path-for-survivors",
      "/blog/rise-reclaim-new-path-for-survivors.html",
    ],
    (req, res) => {
      res.redirect(301, `/signal${legacySearch(req)}`);
    },
  );

  app.get("/blog/:slug", (req, res) => {
    if (req.params.slug === "blog.html") {
      res.redirect(301, `/signal${legacySearch(req)}`);
      return;
    }
    res.redirect(308, `/signal/${req.params.slug}${legacySearch(req)}`);
  });

  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    const rule = getLegacyRule(req.path);
    if (!rule) return next();
    if (rule.status === 301 || rule.status === 308) {
      res.redirect(rule.status, `${rule.location}${legacySearch(req)}`);
      return;
    }
    res.status(rule.status);
    next();
  });

  // Dec 2, 2026: Watch Brief Premium ($27/month) retired. Archive, do not delete,
  // the page component under archive/watch-brief-premium-2026-12-02/.
  app.get(["/watch-brief-premium", "/watch-brief-premium/"], (req, res) => {
    res.redirect(301, `https://beaconmomentum.com/signal${legacySearch(req)}`);
  });

  // Dec 6, 2026: Bob Burr took down the Community Build Award (0 entries) and
  // cancelled the Customer Appreciation awards. Field Note 06 came down with
  // them. Archive, do not delete, under archive/community-build-award-2026-12-06/.
  // These 301s are registered before the SPA fallback.
  registerRetiredAwardRedirects(app);

  // Dec 17, 2026: the pack confirmation is shown only after Stripe says this
  // visitor's payment succeeded. Everyone else goes back to /home-lab-pack.
  registerHomeLabConfirmationGate(app);

  // Dec 17, 2026: one-click unsubscribe from the webinar emails.
  registerHomeLabUnsubscribeRoutes(app);

  // Optional "email me the replay" confirm and unsubscribe links (off unless WATCH_REPLAY_CAPTURE_ENABLED=1).
  registerWatchReplayRoutes(app);

  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof URIError) {
      res.status(400).send("Bad Request");
      return;
    }
    console.error("[Server] Unhandled error:", err.message);
    res.status(500).send("Internal Server Error");
  });

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);
  const host = process.env.HOST?.trim() || undefined;
  if (port !== preferredPort)
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  if (process.env.NODE_ENV === "production") startHomeLabReminderScheduler(getHomeLabLedger);
  startWatchReplayScheduler();
  server.listen(port, host, () =>
    console.log(`Server running on http://${host || "localhost"}:${port}/`),
  );

  // Stripe retries any failed lifecycle persistence itself. This separate outbox
  // loop retries only the downstream Phoenix notification handoff, so a delayed
  // CRM notice cannot replay a customer charge or block checkout acknowledgement.
  const deliverPaymentOutbox = async () => {
    try {
      const result = await deliverPendingPaymentNotifications();
      if (result.delivered || result.retried || result.deadLettered) {
        console.info("[Payment notification outbox]", result);
      }
    } catch (error) {
      console.error(
        "[Payment notification outbox] delivery loop failed",
        error,
      );
    }
  };
  void deliverPaymentOutbox();
  setInterval(() => void deliverPaymentOutbox(), 60_000).unref();
  // Retries briefing contacts left pending when the hub intake was down.
  // No-ops until HUB_INTAKE_URL and HUB_INTAKE_SECRET are both set.
  startBriefingContactRetry();
}

startServer().catch(console.error);
