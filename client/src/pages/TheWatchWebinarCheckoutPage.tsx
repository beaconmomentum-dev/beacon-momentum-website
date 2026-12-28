/**
 * Watch webinar checkout on beaconmomentum.com with Stripe Elements.
 * Always $997 annual membership. Optional DIY upgrades are mutually exclusive.
 * Uses the standard annual Watch price only.
 */
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe, type StripeElementsOptions } from "@stripe/stripe-js";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import BeaconRouteLockup from "@/components/BeaconRouteLockup";
import SharedFooter from "@/components/SharedFooter";
import { trpc } from "@/lib/trpc";
import { usePageMeta } from "@/hooks/usePageMeta";
import { capturePartnerRefFromLocation, getPartnerRef } from "@/lib/partnerRef";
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
}: {
  email: string;
  subscriptionId: string;
  totalCents: number;
  tier: WatchWebinarTier;
  confirmationPath: string;
}) {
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
      setError(validation.error.message ?? "Please review the payment details.");
      setStatus("error");
      return;
    }

    const returnUrl = `${window.location.origin}${confirmationPath}`;
    const result = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: returnUrl, receipt_email: email },
      redirect: "if_required",
    });

    if (result.error) {
      setError(result.error.message ?? "The payment could not be completed. Please review the details and try again.");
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

    setError("Your payment needs another step. Please follow any authentication prompt, or contact support@beaconmomentum.com.");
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
        {status === "submitting" ? "Confirming secure payment…" : `Confirm ${formatDollars(totalCents)} enrollment`}
      </button>
      <p style={{ margin: 0, color: C.mist, fontSize: "0.8rem", lineHeight: 1.6 }}>
        Payment details are entered through Stripe&apos;s secure fields. Beacon Momentum never receives or stores full card details.
      </p>
    </form>
  );
}

export function WatchWebinarCheckout({ testMode = false }: { testMode?: boolean }) {
  usePageMeta({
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
      setFormError("Please confirm that you have reviewed the annual renewal and refund terms.");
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
        refCode: capturePartnerRefFromLocation() ?? getPartnerRef() ?? undefined,
      });
      setCheckout({
        clientSecret: response.clientSecret,
        subscriptionId: response.subscriptionId,
        totalCents: response.totalCents,
        tier: response.tier,
      });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "We could not prepare secure payment entry. Please try again.");
    }
  }

  const confirmationPath = testMode
    ? "/_ops/the-watch/webinar-test-confirmation"
    : "/the-watch/webinar-confirmation";

  return (
    <main id="main-content" style={{ minHeight: "100vh", background: C.deep, color: C.cream, fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
      {testMode && (
        <div style={{ background: "#8a1f11", color: "#fff", textAlign: "center", padding: "0.6rem 1rem", fontWeight: 700, fontSize: "0.85rem" }}>
          STRIPE TEST MODE — INTERNAL VERIFICATION ONLY
        </div>
      )}
      <header style={{ borderBottom: `1px solid ${C.line}`, background: "rgba(7,21,35,0.96)" }}>
        <div className="container" style={{ minHeight: "76px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
          <BeaconRouteLockup descriptor="The Watch · Webinar enrollment" href="/the-watch/webinar" textColor={C.cream} mutedColor={C.mist} compact />
        </div>
      </header>

      <section style={{ padding: "clamp(2.5rem, 6vw, 4.5rem) 1.25rem", maxWidth: "740px", margin: "0 auto" }}>
        <h1 style={{ fontSize: "clamp(1.9rem, 4vw, 2.7rem)", margin: "0 0 0.5rem" }}>Become a Watch member</h1>
        <p style={{ color: C.mist, margin: "0 0 1.75rem" }}>Membership comes first. You choose your path after you are in.</p>

        <label style={{ display: "flex", gap: "1rem", padding: "1rem 1.25rem", background: C.water, border: `2px solid ${C.amber}`, borderRadius: "8px", marginBottom: "1rem" }}>
          <input type="checkbox" checked disabled style={{ width: 20, height: 20, marginTop: 2 }} />
          <span style={{ flex: 1 }}>
            <strong style={{ display: "block" }}>Watch membership</strong>
            <span style={{ color: C.mist, fontSize: "0.92rem" }}>One year of The Watch, classes included.</span>
          </span>
          <strong>$997</strong>
        </label>

        <h2 style={{ fontSize: "0.95rem", color: C.mist, margin: "1.5rem 0 0.75rem", fontWeight: 600 }}>Add a build (optional, choose one)</h2>

        <label style={{ display: "flex", gap: "1rem", padding: "1rem 1.25rem", background: C.water, border: `1px solid ${tier === "watch_diy_lab" ? C.amber : C.line}`, borderRadius: "8px", marginBottom: "0.75rem", cursor: checkout ? "default" : "pointer" }}>
          <input
            type="checkbox"
            checked={tier === "watch_diy_lab"}
            disabled={Boolean(checkout)}
            onChange={() => toggleUpgrade("watch_diy_lab")}
            style={{ width: 20, height: 20, marginTop: 2 }}
          />
          <span style={{ flex: 1 }}>
            <strong style={{ display: "block" }}>Add the DIY Home Lab</strong>
            <span style={{ color: C.mist, fontSize: "0.92rem" }}>Build the lab yourself, with the roadmap. Your Watch year is included in the total.</span>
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
            <strong style={{ display: "block" }}>Add the DIY Home Lab and building agents securely</strong>
            <span style={{ color: C.mist, fontSize: "0.92rem" }}>Everything in the DIY Home Lab, plus the lab on building agents securely. Your Watch year is included in the total.</span>
          </span>
          <strong>total $1,997</strong>
        </label>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderTop: `2px solid ${C.amber}`, paddingTop: "1rem", marginBottom: "1.5rem" }}>
          <span>Your total today</span>
          <strong style={{ fontSize: "2.2rem" }}>{formatDollars(totalCents)}</strong>
        </div>

        {!checkout ? (
          <form onSubmit={beginPayment} style={{ display: "grid", gap: "1rem", marginBottom: "1.5rem" }}>
            <label style={{ display: "grid", gap: "0.35rem" }}>
              <span>Full name</span>
              <input
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ padding: "0.85rem", background: C.water, color: C.cream, border: `1px solid ${C.line}`, borderRadius: "4px" }}
              />
            </label>
            <label style={{ display: "grid", gap: "0.35rem" }}>
              <span>Email address</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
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
              <span>I have reviewed the annual membership, renewal, cancellation, and refund terms below.</span>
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
                ? "Preparing secure payment…"
                : selectedReady
                  ? "Continue to payment"
                  : "Enrollment configuration pending"}
            </button>
          </form>
        ) : stripePromise ? (
          <div style={{ marginBottom: "1.5rem" }}>
            <Elements stripe={stripePromise} options={{ clientSecret: checkout.clientSecret, appearance: paymentAppearance }}>
              <PaymentForm
                email={email}
                subscriptionId={checkout.subscriptionId}
                totalCents={checkout.totalCents}
                tier={checkout.tier}
                confirmationPath={confirmationPath}
              />
            </Elements>
          </div>
        ) : null}

        <p style={{ fontWeight: 700, margin: "1rem 0 0.75rem" }}>{WATCH_WEBINAR_PAYMENT_LINE}</p>
        <p style={{ color: C.mist, fontSize: "0.92rem", lineHeight: 1.6 }}>{WATCH_WEBINAR_ANNUAL_LINE}</p>
        <p style={{ color: C.mist, fontSize: "0.92rem", lineHeight: 1.6 }}>{WATCH_WEBINAR_DFY_LINE}</p>
        <p style={{ color: C.mist, fontSize: "0.92rem", lineHeight: 1.6 }}>{WATCH_WEBINAR_FOLLOW_THROUGH_LINE}</p>

        <section style={{ marginTop: "1.75rem", padding: "1.25rem", background: C.water, border: `1px solid ${C.line}`, borderRadius: "8px", fontSize: "0.88rem", lineHeight: 1.6, color: C.mist }}>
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
            <Link href="/refund" style={{ color: C.alert }}>
              Refund and Cancellation Policy
            </Link>{" "}
            (last updated December 1, 2026) and{" "}
            <Link href="/terms" style={{ color: C.alert }}>
              Terms of Service
            </Link>
            .
          </p>
        </section>
      </section>
      <SharedFooter />
    </main>
  );
}

export default function TheWatchWebinarCheckoutPage() {
  return <WatchWebinarCheckout />;
}
