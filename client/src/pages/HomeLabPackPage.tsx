import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe, type StripeElementsOptions } from "@stripe/stripe-js";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import { formatUsd, HOME_LAB_PACKAGES, initialHomeLabPackage, type PackageTier } from "@shared/homeLab";
import { HOME_LAB_TERMS, HOME_LAB_WATCH_TERMS, ORDERS_CLOSED_MESSAGE } from "@shared/homeLabCopy";
import { usePageMeta } from "@/hooks/usePageMeta";
import { trpc } from "@/lib/trpc";
import { capturePartnerRefFromLocation, getPartnerRef } from "@/lib/partnerRef";
import HomeLabLayout, { LAB } from "@/components/HomeLabLayout";
import PlainAnswerFaq from "@/components/PlainAnswerFaq";

const appearance: StripeElementsOptions["appearance"] = {
  theme: "night",
  variables: {
    colorPrimary: LAB.amber,
    colorBackground: LAB.water,
    colorText: LAB.cream,
    colorDanger: "#F4B7A3",
    fontFamily: "ui-sans-serif, system-ui, sans-serif",
    borderRadius: "4px",
  },
};

function PaymentForm({ email, packageName }: { email: string; packageName: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!stripe || !elements || submitting) return;
    setSubmitting(true);
    setError("");
    const validation = await elements.submit();
    if (validation.error) {
      setError(validation.error.message ?? "Please review the payment details.");
      setSubmitting(false);
      return;
    }
    const result = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/home-lab-pack/confirmation`,
        receipt_email: email,
      },
      redirect: "if_required",
    });
    if (result.error) {
      setError(result.error.message ?? "The payment could not be completed.");
      setSubmitting(false);
      return;
    }
    if (result.paymentIntent?.status === "succeeded" && result.paymentIntent.client_secret) {
      // Full page load so the server checks this payment with Stripe before
      // the confirmation renders. The same query names Stripe uses on redirect.
      const params = new URLSearchParams({
        payment_intent: result.paymentIntent.id,
        payment_intent_client_secret: result.paymentIntent.client_secret,
      });
      window.location.assign("/home-lab-pack/confirmation?" + params.toString());
      return;
    }
    if (result.paymentIntent?.status === "processing") {
      setError("Your bank is still processing this payment. A receipt from Beacon Momentum follows once Stripe confirms it. Please don't pay twice; write to support@beaconmomentum.com if nothing arrives.");
      setSubmitting(false);
      return;
    }
    setError("Your payment needs another step. Please follow any authentication prompt, or contact support@beaconmomentum.com.");
    setSubmitting(false);
  }

  return (
    <form onSubmit={submit} style={{ display: "grid", gap: "1rem" }}>
      <PaymentElement />
      {error && <p role="alert" style={{ color: "#F4B7A3", margin: 0 }}>{error}</p>}
      <button type="submit" disabled={!stripe || !elements || submitting} style={{ minHeight: "48px", border: 0, background: LAB.amber, color: LAB.deep, fontWeight: 800, cursor: "pointer" }}>
        {submitting ? "Confirming secure payment…" : `Pay for ${packageName}`}
      </button>
      <p style={{ margin: 0, color: LAB.mist, fontSize: "0.82rem", lineHeight: 1.55 }}>
        Card data is entered through Stripe’s secure payment fields on this page. Beacon Momentum never receives or stores full card details. This is not a Stripe-hosted checkout page.
      </p>
    </form>
  );
}

export default function HomeLabPackPage() {
  usePageMeta({
    title: "Home-Lab Pack: One-Person Business Starter ($1,197 / $1,597)",
    description: "Home lab business starter package: Lab Starter at $1,197 or Lab and Plan at $1,597. One-person business plan options, charged once. 14-day refund.",
    url: "/home-lab-pack",
  });

  const config = trpc.homeLab.publicConfig.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const createPaymentIntent = trpc.homeLab.createPaymentIntent.useMutation();
  const [packageTier, setPackageTier] = useState<PackageTier | null>(() => initialHomeLabPackage(window.location.search));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState("");
  const [checkout, setCheckout] = useState<{ clientSecret: string; packageName: string } | null>(null);

  const stripePromise = useMemo(
    () => (config.data?.publishableKey ? loadStripe(config.data.publishableKey) : null),
    [config.data?.publishableKey],
  );
  const ordersOpen = config.data?.ordersOpen === true;
  const stripeReady = config.data?.stripeReady === true;
  const selected = packageTier ? HOME_LAB_PACKAGES[packageTier] : null;

  async function begin(event: React.FormEvent) {
    event.preventDefault();
    if (!ordersOpen || !stripeReady || !packageTier) return;
    if (!termsAccepted) {
      setError("Please confirm that you have read the terms before you pay.");
      return;
    }
    setError("");
    try {
      const response = await createPaymentIntent.mutateAsync({
        name,
        email,
        packageTier,
        termsAccepted: true,
        attemptId: crypto.randomUUID(),
        refCode: capturePartnerRefFromLocation() ?? getPartnerRef() ?? undefined,
      });
      setCheckout({ clientSecret: response.clientSecret, packageName: HOME_LAB_PACKAGES[packageTier].name });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We could not prepare secure payment entry.");
    }
  }

  return (
    <HomeLabLayout>
      <section className="container" data-testid="home-lab-pack" data-orders-open={ordersOpen ? "true" : "false"} style={{ padding: "clamp(2.5rem, 6vw, 4.5rem) 1.25rem 3rem", maxWidth: "1100px" }}>
        <p style={{ margin: 0, color: LAB.amber, letterSpacing: "0.12em", textTransform: "uppercase", fontSize: "0.75rem", fontWeight: 700 }}>Beacon Momentum · charged once</p>
        <h1 style={{ fontSize: "clamp(2rem, 4.5vw, 3.3rem)", lineHeight: 1.1 }}>Home-Lab Pack: One-Person Business Starter ($1,197 / $1,597)</h1>
        <p style={{ color: LAB.mist, maxWidth: "42rem", lineHeight: 1.65 }}>
          Two packages. The Watch is described with its own terms below. Nothing is added unless you choose a pack, and nothing is pre-checked.
        </p>
        <PlainAnswerFaq
          answer="The Home-Lab Pack is Beacon Momentum's one-person business starter. Lab Starter is $1,197. Lab and Plan is $1,597. It is for people who want a year of The Watch plus the home-lab starter materials after the January 14 webinar. Orders open January 14, 2027 at 7:00 PM ET and close January 28, 2027 at 11:59 PM ET. The pack has a 14-day full refund. Bob Burr runs Beacon Momentum LLC from his home AI lab in Cheshire, Massachusetts."
          faqs={[
            { question: "What is it?", answer: "Two one-time packages: Lab Starter, or Lab and Plan with a written 30/60/90 plan reviewed by Bob." },
            { question: "What does it cost?", answer: "Lab Starter is $1,197. Lab and Plan is $1,597. Charged once." },
            { question: "Who is it for?", answer: "People building a one-person business from a home lab who want the starter materials in one purchase." },
            { question: "When can I order?", answer: "From January 14, 2027 at 7:00 PM ET through January 28, 2027 at 11:59 PM ET." },
            { question: "What is the refund?", answer: "14-day full refund on the pack. A pack refund also ends the Watch access that came with it." },
            { question: "Who runs it?", answer: "Bob Burr of Beacon Momentum LLC." },
          ]}
        />
        <p style={{ color: LAB.mist, lineHeight: 1.65 }}>
          Creators can review the <a href="https://trustedinternetmarketing.com/partners" target="_blank" rel="noopener noreferrer" style={{ color: LAB.amber }}>Trusted Internet Marketing partner program</a>.
        </p>

        <div className="home-lab-grid" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.1fr) minmax(280px, 0.9fr)", gap: "1.5rem", alignItems: "start" }}>
          <div>
            <fieldset style={{ border: `1px solid ${LAB.line}`, margin: 0, padding: "1rem" }}>
              <legend>Choose a package</legend>
              {(["starter", "plan"] as const).map((tier) => {
                const pack = HOME_LAB_PACKAGES[tier];
                return (
                  <label key={tier} style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", minHeight: "44px", margin: "0.8rem 0", cursor: "pointer" }}>
                    <input type="radio" name="package" value={tier} checked={packageTier === tier} onChange={() => setPackageTier(tier)} style={{ marginTop: "0.35rem" }} />
                    <span>
                      <strong>{pack.name} — {formatUsd(pack.amountCents)}</strong>
                      <span style={{ display: "block", color: LAB.mist }}>{tier === "starter" ? "A year of The Watch, the Starter Guide, the worksheet, and this replay." : "Everything in Lab Starter, plus a written 30/60/90 plan I review."}</span>
                    </span>
                  </label>
                );
              })}
            </fieldset>

            <h2>The Watch, on its own terms</h2>
            <p style={{ color: LAB.mist, lineHeight: 1.65 }}>{HOME_LAB_WATCH_TERMS}</p>
            <p><Link href="/the-watch" style={{ color: LAB.amber }}>Read The Watch membership terms</Link></p>

            <h2>Terms, stated before you pay</h2>
            <ul style={{ color: LAB.mist, lineHeight: 1.6, paddingLeft: "1.1rem" }}>
              {HOME_LAB_TERMS.map((term) => <li key={term} style={{ marginBottom: "0.5rem" }}>{term}</li>)}
            </ul>
            <p style={{ color: LAB.mist }}>What's not included: a promise of income, phone time, or done-for-you setup.</p>
          </div>

          <aside style={{ background: LAB.water, border: `1px solid ${LAB.line}`, padding: "1.25rem" }}>
            {!ordersOpen && <p role="status">{ORDERS_CLOSED_MESSAGE}</p>}
            {ordersOpen && !stripeReady && !config.isLoading && (
              <p role="status">Checkout configuration is pending. Write to support@beaconmomentum.com.</p>
            )}
            {!checkout && (
              <form onSubmit={begin} style={{ display: "grid", gap: "0.85rem" }}>
                <label style={{ display: "grid", gap: "0.35rem" }}>
                  Name
                  <input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} style={{ minHeight: "44px", fontSize: "16px", background: LAB.deep, color: LAB.cream, border: "1px solid rgba(247,241,229,0.22)", padding: "0.7rem" }} />
                </label>
                <label style={{ display: "grid", gap: "0.35rem" }}>
                  Email for the receipt
                  <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} style={{ minHeight: "44px", fontSize: "16px", background: LAB.deep, color: LAB.cream, border: "1px solid rgba(247,241,229,0.22)", padding: "0.7rem" }} />
                </label>
                <label style={{ display: "flex", gap: "0.7rem", alignItems: "flex-start", lineHeight: 1.5 }}>
                  <input type="checkbox" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} style={{ marginTop: "0.25rem" }} />
                  <span>I have read the seller, refund, Watch, and education terms above. I am choosing {selected ? selected.name : "a pack"} and nothing else.</span>
                </label>
                {error && <p role="alert" style={{ color: "#F4B7A3", margin: 0 }}>{error}</p>}
                <button type="submit" disabled={!ordersOpen || !stripeReady || !packageTier || createPaymentIntent.isPending} style={{ minHeight: "48px", border: 0, background: ordersOpen && stripeReady && packageTier ? LAB.amber : "rgba(212,169,77,0.4)", color: LAB.deep, fontWeight: 800, cursor: ordersOpen && stripeReady && packageTier ? "pointer" : "not-allowed" }}>
                  {createPaymentIntent.isPending ? "Preparing secure payment…" : selected ? `Continue to pay ${formatUsd(selected.amountCents)}` : "Choose a package"}
                </button>
              </form>
            )}
            {checkout && stripePromise && (
              <Elements stripe={stripePromise} options={{ clientSecret: checkout.clientSecret, appearance }}>
                <PaymentForm email={email} packageName={checkout.packageName} />
              </Elements>
            )}
          </aside>
        </div>
      </section>
    </HomeLabLayout>
  );
}
