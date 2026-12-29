export const ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: process.env.JWT_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
  /**
   * Retired HighLevel credential. Production leaves this empty. An empty value
   * must not send a HighLevel request.
   */
  ghlApiKey: (process.env.GHL_API_KEY ?? process.env.VITE_GHL_API_KEY ?? "").trim(),
  /** Shared password for cohort lead dashboard access */
  cohortLeadPassword: process.env.COHORT_LEAD_PASSWORD ?? "",
  /** Server-only Stripe credentials for Beacon-controlled The Watch enrollment. */
  stripeSecretKey: process.env.STRIPE_SECRET_KEY ?? "",
  stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY ?? "",
  /** $497/yr founding price, sold until 2027-01-01 00:00 America/New_York. */
  stripeWatchAnnualPriceId: process.env.STRIPE_WATCH_ANNUAL_PRICE_ID ?? "",
  /** $997/yr standard price, sold from 2027-01-01 00:00 America/New_York. */
  stripeWatchStandardPriceId: process.env.STRIPE_WATCH_STANDARD_PRICE_ID ?? "",
  stripeWatchWebhookSecret: process.env.STRIPE_WATCH_WEBHOOK_SECRET ?? "",
  /** $500 one-time DIY Home Lab add-on for the Watch webinar checkout. Empty until created in Stripe. */
  stripeWatchDiyLabAddonPriceId: process.env.STRIPE_WATCH_DIY_LAB_ADDON_PRICE_ID ?? "",
  /** $1,000 one-time DIY Home Lab + building agents securely add-on. Empty until created in Stripe. */
  stripeWatchDiyLabAgentsAddonPriceId: process.env.STRIPE_WATCH_DIY_LAB_AGENTS_ADDON_PRICE_ID ?? "",
  stripeTestWatchDiyLabAddonPriceId: process.env.STRIPE_TEST_WATCH_DIY_LAB_ADDON_PRICE_ID ?? "",
  stripeTestWatchDiyLabAgentsAddonPriceId: process.env.STRIPE_TEST_WATCH_DIY_LAB_AGENTS_ADDON_PRICE_ID ?? "",
  /** Optional https URL or same-origin path for the approved Watch webinar recording. */
  watchWebinarVideoUrl: process.env.WATCH_WEBINAR_VIDEO_URL ?? "",
  watchWebinarThumbnailUrl: process.env.WATCH_WEBINAR_THUMBNAIL_URL ?? "",
  watchWebinarCaptionsUrl: process.env.WATCH_WEBINAR_CAPTIONS_URL ?? "",
  /** Optional https URL or same-origin path for the Spanish Watch webinar recording. */
  watchWebinarSpanishVideoUrl: process.env.WATCH_WEBINAR_SPANISH_VIDEO_URL ?? "",
  watchWebinarSpanishCaptionsUrl: process.env.WATCH_WEBINAR_SPANISH_CAPTIONS_URL ?? "",
  /** Server-only Stripe test-mode credentials used exclusively by the internal Watch lifecycle verification path. */
  stripeTestSecretKey: process.env.STRIPE_TEST_SECRET_KEY ?? "",
  stripeTestPublishableKey: process.env.STRIPE_TEST_PUBLISHABLE_KEY ?? "",
  stripeTestWatchAnnualPriceId:
    process.env.STRIPE_TEST_WATCH_ANNUAL_PRICE_ID ?? "",
  stripeTestWatchStandardPriceId:
    process.env.STRIPE_TEST_WATCH_STANDARD_PRICE_ID ?? "",
  stripeTestWatchWebhookSecret:
    process.env.STRIPE_TEST_WATCH_WEBHOOK_SECRET ?? "",
  /** Signed webhook for the Home-Lab pack. Separate from The Watch endpoint. */
  homeLabWebhookSecret: process.env.STRIPE_HOME_LAB_WEBHOOK_SECRET ?? "",
  /** Optional https URL for the replay file. Empty until the recording is published. */
  homeLabReplayVideoUrl: process.env.HOME_LAB_REPLAY_VIDEO_URL ?? "",
  homeLabReplayCaptionsUrl: process.env.HOME_LAB_REPLAY_CAPTIONS_URL ?? "",
  /** SendGrid API key for other existing transactional notifications. */
  sendgridApiKey: process.env.SENDGRID_API_KEY ?? "",
  /** Admin email for system notifications (defaults to support@beaconmomentum.com). */
  adminNotificationEmail:
    process.env.ADMIN_NOTIFICATION_EMAIL ?? "support@beaconmomentum.com",
  /** Protected machine-to-machine Phoenix intake for durable payment lifecycle notifications. */
  phoenixPaymentNotificationUrl:
    process.env.PHOENIX_PAYMENT_NOTIFICATION_URL ?? "",
  phoenixPaymentNotificationToken:
    process.env.PHOENIX_PAYMENT_NOTIFICATION_TOKEN ?? "",
};
