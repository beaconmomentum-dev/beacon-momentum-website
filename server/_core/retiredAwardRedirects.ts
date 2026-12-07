import type { Express } from "express";

const HOME = "https://beaconmomentum.com/";
const FIELD_NOTES = "https://beaconmomentum.com/field-notes";

/**
 * Retired public award URLs. Registered from server/_core/index.ts beside the
 * Watch Brief Premium 301, and before the Vite or static SPA fallback.
 */
export function registerRetiredAwardRedirects(app: Express) {
  app.get(
    [
      "/community-build-grant",
      "/community-build-grant/",
      "/community-build-grant/social",
      "/community-build-grant/social/",
    ],
    (_req, res) => {
      res.redirect(301, HOME);
    },
  );

  app.get(
    [
      "/field-notes/chance-first-purpose-after-selection",
      "/field-notes/chance-first-purpose-after-selection/",
    ],
    (_req, res) => {
      res.redirect(301, FIELD_NOTES);
    },
  );
}
