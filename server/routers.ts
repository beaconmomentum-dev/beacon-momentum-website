import { publicProcedure, router } from "./_core/trpc";
import { captureRouter } from "./routers/capture";
import { cohortRouter } from "./routers/cohort";
import { foundationSupportRouter } from "./routers/foundationSupport";
import { homeLabRouter } from "./homeLab/router";
import { watchCheckoutRouter, watchTestCheckoutRouter } from "./routers/watchCheckout";
import { watchWebinarCheckoutRouter, watchWebinarTestCheckoutRouter } from "./routers/watchWebinarCheckout";
import { watchAffiliateRouter } from "./watchAffiliate/router";
import { watchReplayCaptureRouter } from "./routers/watchReplayCapture";

export const appRouter = router({
  /** Cohort lead dashboard — password-protected with Beacon-controlled credentials. */
  cohort: cohortRouter,
  /** Public, server-side CRM capture relay. Client migration is released separately. */
  capture: captureRouter,
  /** One-time Foundation Year support through Beacon-controlled Stripe Elements. */
  foundationSupport: foundationSupportRouter,
  /** Public, same-origin Stripe Elements enrollment for The Watch. */
  watchCheckout: watchCheckoutRouter,
  /** Home-Lab webinar registration and on-site pack checkout. */
  homeLab: homeLabRouter,
  /** Isolated Stripe test-mode namespace; not linked from the public enrollment flow. */
  watchTestCheckout: watchTestCheckoutRouter,
  /** Watch webinar enrollment at $997/year, with optional non-stacking DIY add-ons. */
  watchWebinarCheckout: watchWebinarCheckoutRouter,
  watchWebinarTestCheckout: watchWebinarTestCheckoutRouter,
  /** Trusted Internet Marketing Watch webinar referrals, partner sign-in, and leaderboard. */
  watchAffiliate: watchAffiliateRouter,
  watchReplayCapture: watchReplayCaptureRouter,
});

export type AppRouter = typeof appRouter;
