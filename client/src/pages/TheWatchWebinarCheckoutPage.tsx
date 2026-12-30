/**
 * Watch webinar checkout on beaconmomentum.com with Stripe Elements.
 * Always $997 annual membership. Optional DIY upgrades are mutually exclusive.
 * Uses the standard annual Watch price only.
 */
import { WATCH_WEBINAR_RETURN_TIER_KEY } from "@shared/watchWebinarLabLinks";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe, type StripeElementsOptions } from "@stripe/stripe-js";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import NotFound from "@/pages/NotFound";
import WatchLanguageSwitch, {
  useDocumentLanguage,
  useWatchSpanishEnabled,
  watchPathsFor,
} from "@/lib/watchLanguage";
import { ES_CHECKOUT, spanishCheckoutError } from "@shared/watchWebinarSpanishCopy";
import { WATCH_WEBINAR_ES_METADATA, type WatchLanguage } from "@shared/watchWebinarSpanish";
import { SpanishPolicyLinks } from "./TheWatchWebinarPage";
import BeaconRouteLockup from "@/components/BeaconRouteLockup";
import SharedFooter from "@/components/SharedFooter";
import { trpc } from "@/lib/trpc";
import { usePageMeta } from "@/hooks/usePageMeta";
import { captureWatchPartnerRefFromLocation, getWatchPartnerRef } from "@/lib/watchPartnerRef";
import {
  trackWatchWebinarFunnelEvent,
  WATCH_WEBINAR_FUNNEL_EVENTS,
} from "@/lib/watchWebinarFunnel";
import {
  WATCH_WEBINAR_ANNUAL_LINE,
  WATCH_WEBINAR_DFY_LINE,
  WATCH_WEBINAR_FOLLOW_THROUGH_LINE,
  WATCH_WEBINAR_PAYMENT_LINE,
  WATCH_WEBINAR_TIERS,
  type WatchWebinarTier,
} from "@shared/watchWebinarOffer";

const C = {
  deep: "#071523",
  water: "#0D263B",
  amber: "#D4A94D",
  cream: "#F7F1E5",
  mist: "rgba(247,241,229,0.72)",
  line: "rgba(212,169,77,0.28)",
  alert: "#F5D9A0",
};

const paymentAppearance: StripeElementsOptions["appearance"] = {
  theme: "night",
  variables: {
    colorPrimary: C.amber,
    colorBackground: C.water,
    colorText: C.cream,
    colorDanger: "#F4B7A3",
    fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
    borderRadius: "4px",
    spacingUnit: "4px",
  },
};

function formatDollars(cents: number) {
  return "$" + (cents / 100).toLocaleString("en-US");
}

function PaymentForm({
  email,
  subscriptionId,
  totalCents,
  tier,
  confirmationPath,
  lang = "en",
}: {
  email: string;
  subscriptionId: string;
  totalCents: number;
  tier: WatchWebinarTier;
  confirmationPath: string;
  lang?: WatchLanguage;
}) {
  const es = lang === "es";
  const stripe = useStripe();
  const elements = useElements();
  const [, navigate] = useLocation();
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!stripe || !elements || status === "submitting") return;
    setStatus("submitting");
    setError("");

    const validation = await elements.submit();
    if (validation.error) {
      setError(
        es
          ? validation.error.message ?? ES_CHECKOUT.reviewPaymentDetails
          : validation.error.message ?? "Please review the payment details.",
      );
      setStatus("error");
      return;
    }

    const returnUrl = `${window.location.origin}${confirmationPath}`;
    // Remembers which materials to link to if the payment redirects away and back.
    try {
      sessionStorage.setItem(WATCH_WEBINAR_RETURN_TIER_KEY, JSON.stringify({ subscriptionId, tier }));
    } catch {
      // The confirmation page can also identify the tier from the payment amount.
    }
    const result = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: returnUrl, receipt_email: email },
      redirect: "if_required",
    });

    if (result.error) {
      setError(
        es
          ? result.error.message ?? ES_CHECKOUT.paymentFailed
          : result.error.message ?? "The payment could not be completed. Please review the details and try again.",
      );
      setStatus("error");
      return;
    }

    if (result.paymentIntent?.status === "succeeded" || result.paymentIntent?.status === "processing") {
      sessionStorage.setItem(
        "watch_webinar_checkout_confirmation",
        JSON.stringify({ email, subscriptionId, tier, status: result.paymentIntent.status }),
      );
      navigate(confirmationPath);
      return;
    }

    setError(
      es
        ? ES_CHECKOUT.paymentNeedsStep
        : "Your payment needs another step. Please follow any authentication prompt, or contact support@beaconmomentum.com.",
    );
    setStatus("error");
  }

  return (
    <form onSubmit={submit} style={{ display: "grid", gap: "1.25rem" }}>
      <PaymentElement
        options={{
          layout: "tabs",
          wallets: { applePay: "auto", googlePay: "auto", link: "never" },
        }}
      />
      {error && (
        <p role="alert" style={{ margin: 0, color: "#F4B7A3", lineHeight: 1.55 }}>
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={!stripe || !elements || status === "submitting"}
        style={{
          border: 0,
          padding: "1rem 1.25rem",
          background: status === "submitting" ? "rgba(212,169,77,0.55)" : C.amber,
          color: C.deep,
          cursor: status === "submitting" ? "wait" : "pointer",
          fontWeight: 800,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          fontSize: "0.82rem",
        }}
      >
        {status === "submitting"
          ? es
            ? ES_CHECKOUT.confirmingPayment
            : "Confirming secure payment…"
          : es
            ? ES_CHECKOUT.confirmEnrollment(formatDollars(totalCents))
            : `Confirm ${formatDollars(totalCents)} enrollment`}
      </button>
      <p style={{ margin: 0, color: C.mist, fontSize: "0.8rem", lineHeight: 1.6 }}>
        {es
          ? ES_CHECKOUT.stripeNote
          : "Payment details are entered through Stripe's secure fields. Beacon Momentum never receives or stores full card details."}
      </p>
    </form>
  );
}

export function WatchWebinarCheckout({ testMode = false }: { testMode?: boolean }) {
  const [location] = useLocation();
  const spanishEnabled = useWatchSpanishEnabled();
  const isSpanishRoute = location.replace(/\/+$/, "") === "/es/the-watch/webinar-checkout";
  const lang: WatchLanguage = spanishEnabled && isSpanishRoute && !testMode ? "es" : "en";
  useDocumentLanguage(lang);

  useEffect(() => {
    if (!spanishEnabled || isSpanishRoute || testMode || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("lang") !== "es") return;
    params.delete("lang");
    const query = params.toString();
    window.location.replace("/es/the-watch/webinar-checkout" + (query ? "?" + query : ""));
  }, [spanishEnabled, isSpanishRoute, testMode]);

  if (isSpanishRoute && !spanishEnabled) {
    return <NotFound />;
  }
  return (
    <WatchWebinarCheckoutContent
      testMode={testMode}
      lang={lang}
      spanishEnabled={spanishEnabled && !testMode}
    />
  );
}

function WatchWebinarCheckoutContent({
  testMode,
  lang,
  spanishEnabled,
}: {
  testMode: boolean;
  lang: WatchLanguage;
  spanishEnabled: boolean;
}) {
  const es = lang === "es";
  const paths = watchPathsFor(lang);
  const [partnerCode, setPartnerCode] = useState<string | null>(
    () => getWatchPartnerRef()?.code ?? null,
  );
  useEffect(() => {
    setPartnerCode(getWatchPartnerRef()?.code ?? null);
  }, []);
  usePageMeta(es ? {
    title: WATCH_WEBINAR_ES_METADATA.checkout.title,
    description: WATCH_WEBINAR_ES_METADATA.checkout.description,
    url: paths.checkout,
    robots: "noindex, follow",
  } : {
    title: testMode ? "The Watch webinar test enrollment" : "The Watch webinar enrollment",
    description: "Complete annual Watch enrollment at $997 for the year, with optional DIY Home Lab builds.",
    url: testMode ? "/_ops/the-watch/webinar-test-checkout" : "/the-watch/webinar-checkout",
    robots: "noindex, follow",
  });

  const config = testMode
    ? trpc.watchWebinarTestCheckout.publicConfig.useQuery(undefined, { retry: false, refetchOnWindowFocus: false })
    : trpc.watchWebinarCheckout.publicConfig.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });

  const createEnrollment = testMode
    ? trpc.watchWebinarTestCheckout.createEnrollment.useMutation()
    : trpc.watchWebinarCheckout.createEnrollment.useMutation();

  const [tier, setTier] = useState<WatchWebinarTier>("watch_only");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [checkout, setCheckout] = useState<{
    clientSecret: string;
    subscriptionId: string;
    totalCents: number;
    tier: WatchWebinarTier;
  } | null>(null);
  const [formError, setFormError] = useState("");
  const enrollmentStartSent = useRef(false);

  useEffect(() => {
    if (testMode || enrollmentStartSent.current) return;
    enrollmentStartSent.current = true;
    trackWatchWebinarFunnelEvent(WATCH_WEBINAR_FUNNEL_EVENTS.enrollmentStart);
  }, [testMode]);

  const totalCents = WATCH_WEBINAR_TIERS[tier].totalCents;
  const selectedReady = config.data?.tiers[tier]?.ready === true;

  const stripePromise = useMemo(
    () => (config.data?.publishableKey ? loadStripe(config.data.publishableKey) : null),
    [config.data?.publishableKey],
  );

  function toggleUpgrade(target: "watch_diy_lab" | "watch_diy_lab_agents") {
    if (checkout) return;
    setTier((prev) => (prev === target ? "watch_only" : target));
  }

  async function beginPayment(event: React.FormEvent) {
    event.preventDefault();
    if (!termsAccepted) {
      setFormError(
        es
          ? ES_CHECKOUT.termsRequired
          : "Please confirm that you have reviewed the annual renewal and refund terms.",
      );
      return;
    }
    setFormError("");
    try {
      const response = await createEnrollment.mutateAsync({
        name,
        email,
        tier,
        termsAccepted: true,
        checkoutAttemptId: crypto.randomUUID(),
        refCode: captureWatchPartnerRefFromLocation() ?? undefined,
        ...(lang === "es" ? { lang: "es" as const } : {}),
      });
      setCheckout({
        clientSecret: response.clientSecret,
        subscriptionId: response.subscriptionId,
        totalCents: response.totalCents,
        tier: response.tier,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "We could not prepare secure payment entry. Please try again.";
      setFormError(es ? spanishCheckoutError(message) : message);
    }
  }

  const confirmationPath = testMode
    ? "/_ops/the-watch/webinar-test-confirmation"
    : paths.confirmation;

  return (
    <main id="main-content" style={{ minHeight: "100vh", background: C.deep, color: C.cream, fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
      {testMode && (
        <div style={{ background: "#8a1f11", color: "#fff", textAlign: "center", padding: "0.6rem 1rem", fontWeight: 700, fontSize: "0.85rem" }}>
          STRIPE TEST MODE — INTERNAL VERIFICATION ONLY
        </div>
      )}
      <header style={{ borderBottom: `1px solid ${C.line}`, background: "rgba(7,21,35,0.96)" }}>
        <div className="container" style={{ minHeight: "76px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
          <BeaconRouteLockup descriptor={es ? ES_CHECKOUT.lockupDescriptor : "The Watch · Webinar enrollment"} href={paths.webinar} textColor={C.cream} mutedColor={C.mist} compact />
          {spanishEnabled && (
            <div style={{ marginLeft: "auto" }}>
              <WatchLanguageSwitch lang={lang} page="checkout" partnerCode={partnerCode} />
            </div>
          )}
        </div>
      </header>

      <section style={{ padding: "clamp(2.5rem, 6vw, 4.5rem) 1.25rem", maxWidth: "740px", margin: "0 auto" }}>
        <h1 style={{ fontSize: "clamp(1.9rem, 4vw, 2.7rem)", margin: "0 0 0.5rem" }}>{es ? ES_CHECKOUT.title : "Become a Watch member"}</h1>
        <p style={{ color: C.mist, margin: "0 0 1.75rem" }}>{es ? ES_CHECKOUT.lead : "Membership comes first. You choose your path after you are in."}</p>

        <label style={{ display: "flex", gap: "1rem", padding: "1rem 1.25rem", background: C.water, border: `2px solid ${C.amber}`, borderRadius: "8px", marginBottom: "1rem" }}>
          <input type="checkbox" checked disabled style={{ width: 20, height: 20, marginTop: 2 }} />
          <span style={{ flex: 1 }}>
            <strong style={{ display: "block" }}>{es ? ES_CHECKOUT.membershipLabel : "Watch membership"}</strong>
            <span style={{ color: C.mist, fontSize: "0.92rem" }}>{es ? ES_CHECKOUT.membershipBody : "One year of The Watch, classes included."}</span>
          </span>
          <strong>$997</strong>
        </label>

        <h2 style={{ fontSize: "0.95rem", color: C.mist, margin: "1.5rem 0 0.75rem", fontWeight: 600 }}>{es ? ES_CHECKOUT.upgradesHeading : "Add a build (optional, choose one)"}</h2>

        <label style={{ display: "flex", gap: "1rem", padding: "1rem 1.25rem", background: C.water, border: `1px solid ${tier === "watch_diy_lab" ? C.amber : C.line}`, borderRadius: "8px", marginBottom: "0.75rem", cursor: checkout ? "default" : "pointer" }}>
          <input
            type="checkbox"
            checked={tier === "watch_diy_lab"}
            disabled={Boolean(checkout)}
            onChange={() => toggleUpgrade("watch_diy_lab")}
            style={{ width: 20, height: 20, marginTop: 2 }}
          />
          <span style={{ flex: 1 }}>
            <strong style={{ display: "block" }}>{es ? ES_CHECKOUT.diyLabLabel : "Add the DIY Home Lab"}</strong>
            <span style={{ color: C.mist, fontSize: "0.92rem" }}>{es ? ES_CHECKOUT.diyLabBody : "Build the lab yourself, with the roadmap. Your Watch year is included in the total."}</span>
          </span>
          <strong>total $1,497</strong>
        </label>

        <label style={{ display: "flex", gap: "1rem", padding: "1rem 1.25rem", background: C.water, border: `1px solid ${tier === "watch_diy_lab_agents" ? C.amber : C.line}`, borderRadius: "8px", marginBottom: "1.25rem", cursor: checkout ? "default" : "pointer" }}>
          <input
            type="checkbox"
            checked={tier === "watch_diy_lab_agents"}
            disabled={Boolean(checkout)}
            onChange={() => toggleUpgrade("watch_diy_lab_agents")}
            style={{ width: 20, height: 20, marginTop: 2 }}
          />
          <span style={{ flex: 1 }}>
            <strong style={{ display: "block" }}>{es ? ES_CHECKOUT.diyLabAgentsLabel : "Add the DIY Home Lab and building agents securely"}</strong>
            <span style={{ color: C.mist, fontSize: "0.92rem" }}>{es ? ES_CHECKOUT.diyLabAgentsBody : "Everything in the DIY Home Lab, plus the lab on building agents securely. Your Watch year is included in the total."}</span>
          </span>
          <strong>total $1,997</strong>
        </label>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderTop: `2px solid ${C.amber}`, paddingTop: "1rem", marginBottom: "1.5rem" }}>
          <span>{es ? ES_CHECKOUT.totalToday : "Your total today"}</span>
          <strong style={{ fontSize: "2.2rem" }}>{formatDollars(totalCents)}</strong>
        </div>

        {!checkout ? (
          <form onSubmit={beginPayment} style={{ display: "grid", gap: "1rem", marginBottom: "1.5rem" }}>
            <label style={{ display: "grid", gap: "0.35rem" }}>
              <span>{es ? ES_CHECKOUT.fullName : "Full name"}</span>
              <input
                type="text"
                required
                autoComplete="name"
                value={name}
                onInvalid={es ? (e) => e.currentTarget.setCustomValidity(ES_CHECKOUT.nameRequired) : undefined}
                onInput={es ? (e) => e.currentTarget.setCustomValidity("") : undefined}
                onChange={(e) => setName(e.target.value)}
                style={{ padding: "0.85rem", background: C.water, color: C.cream, border: `1px solid ${C.line}`, borderRadius: "4px" }}
              />
            </label>
            <label style={{ display: "grid", gap: "0.35rem" }}>
              <span>{es ? ES_CHECKOUT.email : "Email address"}</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onInvalid={es ? (e) => e.currentTarget.setCustomValidity(e.currentTarget.validity.valueMissing ? ES_CHECKOUT.emailRequired : ES_CHECKOUT.emailInvalid) : undefined}
                onInput={es ? (e) => e.currentTarget.setCustomValidity("") : undefined}
                onChange={(e) => setEmail(e.target.value)}
                style={{ padding: "0.85rem", background: C.water, color: C.cream, border: `1px solid ${C.line}`, borderRadius: "4px" }}
              />
            </label>
            <label style={{ display: "flex", gap: "0.65rem", alignItems: "flex-start", fontSize: "0.92rem" }}>
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                style={{ width: 18, height: 18, marginTop: 3 }}
              />
              <span>{es ? ES_CHECKOUT.termsCheckbox : "I have reviewed the annual membership, renewal, cancellation, and refund terms below."}</span>
            </label>
            {formError && (
              <p role="alert" style={{ margin: 0, color: "#F4B7A3" }}>
                {formError}
              </p>
            )}
            <button
              type="submit"
              disabled={!selectedReady || createEnrollment.isPending}
              style={{
                border: 0,
                padding: "1rem 1.25rem",
                background: C.amber,
                color: C.deep,
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                cursor: "pointer",
              }}
            >
              {createEnrollment.isPending
                ? es ? ES_CHECKOUT.preparingPayment : "Preparing secure payment…"
                : selectedReady
                  ? es ? ES_CHECKOUT.continueToPayment : "Continue to payment"
                  : es ? ES_CHECKOUT.configurationPending : "Enrollment configuration pending"}
            </button>
          </form>
        ) : stripePromise ? (
          <div style={{ marginBottom: "1.5rem" }}>
            <Elements stripe={stripePromise} options={{ clientSecret: checkout.clientSecret, appearance: paymentAppearance, ...(es ? { locale: "es" as const } : {}) }}>
              <PaymentForm
                email={email}
                subscriptionId={checkout.subscriptionId}
                totalCents={checkout.totalCents}
                tier={checkout.tier}
                confirmationPath={confirmationPath}
                lang={lang}
              />
            </Elements>
          </div>
        ) : null}

        <p style={{ fontWeight: 700, margin: "1rem 0 0.75rem" }}>{es ? ES_WEBINAR_LINES.payment : WATCH_WEBINAR_PAYMENT_LINE}</p>
        <p style={{ color: C.mist, fontSize: "0.92rem", lineHeight: 1.6 }}>{es ? ES_WEBINAR_LINES.annual : WATCH_WEBINAR_ANNUAL_LINE}</p>
        <p style={{ color: C.mist, fontSize: "0.92rem", lineHeight: 1.6 }}>{es ? ES_WEBINAR_LINES.dfy : WATCH_WEBINAR_DFY_LINE}</p>
        <p style={{ color: C.mist, fontSize: "0.92rem", lineHeight: 1.6 }}>{es ? ES_WEBINAR_LINES.follow : WATCH_WEBINAR_FOLLOW_THROUGH_LINE}</p>

        <section style={{ marginTop: "1.75rem", padding: "1.25rem", background: C.water, border: `1px solid ${C.line}`, borderRadius: "8px", fontSize: "0.88rem", lineHeight: 1.6, color: C.mist }}>
          {es ? (
            <SpanishTerms lang={lang} />
          ) : (
            <>
          <h3 style={{ margin: "0 0 0.6rem", color: C.cream, fontSize: "0.98rem" }}>Renewal, cancellation, and refund terms</h3>
          <p style={{ margin: "0 0 0.6rem" }}>
            <strong style={{ color: C.cream }}>Annual membership and renewal:</strong> The Watch is an annual membership ($997/year) with no free trial. Your Watch membership renews automatically at $997/year unless you cancel before the renewal date. Any optional DIY build add-on selected above is a one-time charge today and does not renew.
          </p>
          <p style={{ margin: "0 0 0.6rem" }}>
            <strong style={{ color: C.cream }}>Refund policy:</strong> A successful payment purchases access for the current annual term. Except where required by applicable law or where Beacon Momentum states otherwise in writing for a specific offer, annual membership payments are not refundable after payment is successfully completed.
          </p>
          <p style={{ margin: "0 0 0.6rem" }}>
            <strong style={{ color: C.cream }}>Cancellation:</strong> Cancel a future Watch renewal before its renewal date by emailing{" "}
            <a href="mailto:support@beaconmomentum.com" style={{ color: C.alert }}>
              support@beaconmomentum.com
            </a>{" "}
            from your enrollment email address (subject: “The Watch enrollment support”). Cancellation stops a future renewal; it does not shorten the annual term already purchased, and access remains available through the end of the paid annual term, subject to the Terms of Service.
          </p>
          <p style={{ margin: 0 }}>
            <strong style={{ color: C.cream }}>Payment support:</strong> For billing errors, duplicate charges, or payment failures, contact{" "}
            <a href="mailto:support@beaconmomentum.com" style={{ color: C.alert }}>
              support@beaconmomentum.com
            </a>{" "}
            before initiating a chargeback. Full policies:{" "}
            <Link href={es ? "/es/refund" : "/refund"} style={{ color: C.alert }}>
              Refund and Cancellation Policy
            </Link>{" "}
            (last updated December 1, 2026) and{" "}
            <Link href={es ? "/es/terms" : "/terms"} style={{ color: C.alert }}>
              Terms of Service
            </Link>
            .
          </p>
            </>
          )}
          </section>
        {es && <SpanishPolicyLinks />}
      </section>
      <SharedFooter lang={lang} />
    </main>
  );
}

const ES_WEBINAR_LINES = {
  payment: "Aceptamos Apple Pay, Google Pay y todas las tarjetas de crédito principales. No ofrecemos financiamiento. No somos un banco.",
  annual: "Esta es una membresía anual. Cuando se une, todo está abierto, sin esperas y sin contenido por entregas. No ofrecemos planes mensuales ni trimestrales.",
  dfy: "¿Quiere la construcción hecha por nosotros? Empieza en $2,497 con la membresía de The Watch y no se cobra aquí. Únase primero, luego definimos la construcción con usted.",
  follow: "Damos la hoja de ruta y un camino comprobado hacia adelante. Sin su constancia, no hay garantía.",
};

function SpanishTerms({ lang }: { lang: WatchLanguage }) {
  const paths = watchPathsFor(lang);
  return (
    <>
      <h3 style={{ margin: "0 0 0.6rem", color: C.cream, fontSize: "0.98rem" }}>{ES_CHECKOUT.termsTitle}</h3>
      <p style={{ margin: "0 0 0.6rem" }}>
        <strong style={{ color: C.cream }}>{ES_CHECKOUT.renewalLabel}</strong> {ES_CHECKOUT.renewalBody}
      </p>
      <p style={{ margin: "0 0 0.6rem" }}>
        <strong style={{ color: C.cream }}>{ES_CHECKOUT.refundLabel}</strong> {ES_CHECKOUT.refundBody}
      </p>
      <p style={{ margin: "0 0 0.6rem" }}>
        <strong style={{ color: C.cream }}>{ES_CHECKOUT.cancellationLabel}</strong> {ES_CHECKOUT.cancellationBefore}{" "}
        <a href="mailto:support@beaconmomentum.com" style={{ color: C.alert }}>
          support@beaconmomentum.com
        </a>{" "}
        {ES_CHECKOUT.cancellationAfter}
      </p>
      <p style={{ margin: 0 }}>
        <strong style={{ color: C.cream }}>{ES_CHECKOUT.supportLabel}</strong> {ES_CHECKOUT.supportBefore}{" "}
        <a href="mailto:support@beaconmomentum.com" style={{ color: C.alert }}>
          support@beaconmomentum.com
        </a>{" "}
        {ES_CHECKOUT.supportAfter}{" "}
        <Link href={paths.refund} style={{ color: C.alert }}>
          {ES_CHECKOUT.refundPolicyLink}
        </Link>{" "}
        {ES_CHECKOUT.refundPolicyUpdated} {ES_CHECKOUT.and}{" "}
        <Link href={paths.terms} style={{ color: C.alert }}>
          {ES_CHECKOUT.termsLink}
        </Link>
        .
      </p>
    </>
  );
}

export default function TheWatchWebinarCheckoutPage() {
  return <WatchWebinarCheckout />;
}
