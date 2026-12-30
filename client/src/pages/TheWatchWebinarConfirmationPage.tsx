/**
 * Watch webinar payment confirmation. Does not claim that member access already exists.
 */
import { loadStripe } from "@stripe/stripe-js";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import NotFound from "@/pages/NotFound";
import { useDocumentLanguage, useWatchSpanishEnabled, watchPathsFor } from "@/lib/watchLanguage";
import { ES_CONFIRMATION } from "@shared/watchWebinarSpanishCopy";
import type { WatchLanguage } from "@shared/watchWebinarSpanish";
import NoAiSlopNotice from "@/components/NoAiSlopNotice";
import { trpc } from "@/lib/trpc";
import { tierFromConfirmationAmount, watchWebinarLabLinks, WATCH_WEBINAR_RETURN_TIER_KEY } from "@shared/watchWebinarLabLinks";

const C = {
  deep: "#071523",
  water: "#0D263B",
  amber: "#D4A94D",
  cream: "#F7F1E5",
  mist: "rgba(247,241,229,0.70)",
  line: "rgba(212,169,77,0.26)",
};

type ConfirmationState = "loading" | "succeeded" | "processing" | "unavailable" | "failed";

export function WatchWebinarConfirmation({ testMode = false }: { testMode?: boolean }) {
  const [location] = useLocation();
  const spanishEnabled = useWatchSpanishEnabled();
  const isSpanishRoute = location.replace(/\/+$/, "") === "/es/the-watch/webinar-confirmation";
  const lang: WatchLanguage = spanishEnabled && isSpanishRoute && !testMode ? "es" : "en";
  useDocumentLanguage(lang);
  if (isSpanishRoute && !spanishEnabled) return <NotFound />;
  return <WatchWebinarConfirmationContent testMode={testMode} lang={lang} />;
}

function WatchWebinarConfirmationContent({ testMode, lang }: { testMode: boolean; lang: WatchLanguage }) {
  const es = lang === "es";
  const paths = watchPathsFor(lang);
  const config = testMode
    ? trpc.watchWebinarTestCheckout.publicConfig.useQuery(undefined, { retry: false, refetchOnWindowFocus: false })
    : trpc.watchWebinarCheckout.publicConfig.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const [state, setState] = useState<ConfirmationState>("loading");
  const [tier, setTier] = useState<string | null>(null);
  const stripePromise = useMemo(
    () => (config.data?.publishableKey ? loadStripe(config.data.publishableKey) : null),
    [config.data?.publishableKey],
  );
  const checkoutPath = testMode ? "/_ops/the-watch/webinar-test-checkout" : paths.checkout;

  useEffect(() => {
    async function verify() {
      const params = new URLSearchParams(window.location.search);
      const returnSecret = params.get("payment_intent_client_secret");
      if (!returnSecret && !sessionStorage.getItem("watch_webinar_checkout_confirmation")) {
        setState("unavailable");
        return;
      }
      if (!returnSecret) {
        const stored = sessionStorage.getItem("watch_webinar_checkout_confirmation");
        const parsed = stored ? (JSON.parse(stored) as { status?: string; tier?: string }) : null;
        setTier(typeof parsed?.tier === "string" ? parsed.tier : null);
        setState(parsed?.status === "succeeded" ? "succeeded" : parsed?.status === "processing" ? "processing" : "unavailable");
        return;
      }
      if (!stripePromise) return;
      const stripe = await stripePromise;
      if (!stripe) {
        setState("unavailable");
        return;
      }
      const result = await stripe.retrievePaymentIntent(returnSecret);
      if (result.error) {
        setState("failed");
        return;
      }
      let returnTier: string | null = null;
      try {
        const raw = sessionStorage.getItem(WATCH_WEBINAR_RETURN_TIER_KEY);
        const saved = raw ? (JSON.parse(raw) as { tier?: string }) : null;
        returnTier = typeof saved?.tier === "string" ? saved.tier : null;
      } catch {
        returnTier = null;
      }
      setTier(tierFromConfirmationAmount(result.paymentIntent?.amount, result.paymentIntent?.currency) ?? returnTier);
      setState(
        result.paymentIntent?.status === "succeeded"
          ? "succeeded"
          : result.paymentIntent?.status === "processing"
            ? "processing"
            : "failed",
      );
    }
    if (config.isLoading) return;
    if (!config.data?.publishableKey) {
      setState("unavailable");
      return;
    }
    void verify();
  }, [config.data?.publishableKey, config.isLoading, stripePromise]);

  const englishCopy =
    state === "succeeded"
      ? {
          title: "Your payment is confirmed.",
          body: "Beacon Momentum LLC has received your annual The Watch enrollment. Keep the receipt email for your records. Enrollment and access instructions will be sent to the email used at checkout after the Beacon Community provisioning workflow completes.",
        }
      : state === "processing"
        ? {
            title: "Your payment is processing.",
            body: "We are waiting for the payment processor’s final confirmation. Do not submit another payment. Check your email shortly, or contact support if you do not receive a confirmation.",
          }
        : state === "failed"
          ? {
              title: "We could not confirm the payment.",
              body: "No access is being represented as active from this screen. Return to webinar enrollment to review the payment details, or contact support for help.",
            }
          : {
              title: "Confirm your enrollment status.",
              body: "We cannot verify a payment from this browser session. Please check the email used at checkout or contact Beacon support with your receipt details.",
            };

  const spanishCopy =
    state === "succeeded"
      ? { title: ES_CONFIRMATION.succeededTitle, body: ES_CONFIRMATION.succeededBody }
      : state === "processing"
        ? { title: ES_CONFIRMATION.processingTitle, body: ES_CONFIRMATION.processingBody }
        : state === "failed"
          ? { title: ES_CONFIRMATION.failedTitle, body: ES_CONFIRMATION.failedBody }
          : { title: ES_CONFIRMATION.unavailableTitle, body: ES_CONFIRMATION.unavailableBody };
  const copy = es ? spanishCopy : englishCopy;
  const labLinks = state === "succeeded" || state === "processing" ? watchWebinarLabLinks(tier, es) : [];

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "radial-gradient(circle at 78% 15%, rgba(212,169,77,0.14), transparent 25%), #071523", color: C.cream, fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
      <main id="main-content" style={{ flex: "1 1 auto", display: "grid", placeItems: "center", padding: "2rem" }}>
        <section style={{ maxWidth: "720px", width: "100%", background: C.water, border: `1px solid ${C.line}`, padding: "clamp(1.75rem, 5vw, 4rem)", boxShadow: "0 28px 100px rgba(0,0,0,0.35)" }}>
          <p style={{ margin: 0, color: C.amber, textTransform: "uppercase", letterSpacing: "0.16em", fontWeight: 800, fontSize: "0.72rem" }}>
            {es ? ES_CONFIRMATION.eyebrow : "The Watch · Webinar enrollment status"}
          </p>
          <h1 style={{ margin: "1rem 0 0", fontFamily: "Georgia, serif", fontWeight: 500, fontSize: "clamp(2.25rem, 5vw, 4rem)", letterSpacing: "-0.04em", lineHeight: 1.04 }}>
            {copy.title}
          </h1>
          <p style={{ margin: "1.5rem 0 0", color: C.mist, lineHeight: 1.8, fontSize: "1.02rem" }}>{copy.body}</p>
          {labLinks.length > 0 && (
            <div data-testid="buyer-lab-links" style={{ marginTop: "1.75rem", paddingTop: "1.5rem", borderTop: "1px solid " + C.line }}>
              <h2 style={{ margin: 0, fontFamily: "Georgia, serif", fontWeight: 500, fontSize: "1.5rem" }}>
                {es ? "Sus laboratorios" : "Your labs"}
              </h2>
              <p style={{ margin: "0.75rem 0 1rem", color: C.mist, lineHeight: 1.7 }}>
                {es
                  ? "Active primero su acceso con el correo electrónico que le enviaremos. Después inicie sesión en Beacon Community con el correo electrónico que usó para su compra."
                  : "First activate your access using the email we will send you. Then sign in to Beacon Community with the email you used for your purchase."}
              </p>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "0.75rem" }}>
                {labLinks.map((link) => (
                  <a key={link.href} href={link.href} style={{ background: C.amber, color: C.deep, padding: "0.8rem 1.1rem", textDecoration: "none", fontWeight: 700 }}>
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          )}
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "2rem" }}>
            {(state === "failed" || state === "unavailable") && (
              <Link
                href={checkoutPath}
                style={{ background: C.amber, color: C.deep, padding: "0.9rem 1.15rem", textDecoration: "none", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", fontSize: "0.76rem" }}
              >
                {es ? ES_CONFIRMATION.returnToCheckout : "Return to webinar enrollment"}
              </Link>
            )}
            <Link href={paths.webinar} style={{ border: `1px solid ${C.line}`, color: C.cream, padding: "0.9rem 1.15rem", textDecoration: "none", fontWeight: 700, fontSize: "0.8rem" }}>
              {es ? ES_CONFIRMATION.returnToWebinar : "Return to the webinar"}
            </Link>
            <a href="mailto:support@beaconmomentum.com" style={{ border: `1px solid ${C.line}`, color: C.cream, padding: "0.9rem 1.15rem", textDecoration: "none", fontWeight: 700, fontSize: "0.8rem" }}>
              {es ? ES_CONFIRMATION.contactSupport : "Contact support"}
            </a>
          </div>
          <p style={{ margin: "1.75rem 0 0", fontSize: "0.85rem" }}>
            <a href={es ? "/es/privacy" : "/privacy"} style={{ color: C.mist }}>
              {es ? "Privacidad" : "Privacy"}
            </a>
          </p>
        </section>
      </main>
      <div style={{ padding: "0 1.25rem 2rem" }}>
        <NoAiSlopNotice />
      </div>
    </div>
  );
}

export default function TheWatchWebinarConfirmationPage() {
  return <WatchWebinarConfirmation />;
}
