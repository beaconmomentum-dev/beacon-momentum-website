/**
 * Beacon Momentum — The Watch on-site enrollment
 * Design reminder: controlled, editorial deep-water utility; no external images,
 * no hosted-checkout redirect, and every payment claim stays adjacent to the terms.
 */
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe, type StripeElementsOptions } from "@stripe/stripe-js";
import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import BeaconRouteLockup from "@/components/BeaconRouteLockup";
import SharedFooter from "@/components/SharedFooter";
import { trpc } from "@/lib/trpc";
import { capturePartnerRefFromLocation, getPartnerRef } from "@/lib/partnerRef";
import { usePageMeta } from "@/hooks/usePageMeta";
import { watchRateAt } from "@shared/watchRate";
import { spanishRenderedRobots } from "@shared/watchWebinarSpanish";
import { WATCH_WEBINAR_PAYMENT_LINE } from "@shared/watchWebinarOffer";
import { ES_WEBINAR } from "@shared/watchWebinarSpanishCopy";

/** Decided by date only: $497 founding rate through Dec 31, 2026; $997 from Jan 1, 2027 (America/New_York). */
const WATCH_RATE = watchRateAt();


const C = {
  deep: "#071523",
  water: "#0D263B",
  ink: "#11283B",
  amber: "#D4A94D",
  cream: "#F7F1E5",
  mist: "rgba(247,241,229,0.70)",
  line: "rgba(212,169,77,0.26)",
  alert: "#F5D9A0",
};

const paymentAppearance: StripeElementsOptions["appearance"] = {
  theme: "night",
  variables: {
    colorPrimary: C.amber,
    colorBackground: "#0D263B",
    colorText: C.cream,
    colorDanger: "#F4B7A3",
    fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
    borderRadius: "4px",
    spacingUnit: "4px",
  },
  rules: {
    ".Input": { border: "1px solid rgba(247,241,229,0.22)", boxShadow: "none" },
    ".Input:focus": { border: `1px solid ${C.amber}`, boxShadow: `0 0 0 1px ${C.amber}` },
    ".Label": { color: "rgba(247,241,229,0.80)" },
  },
};

function PaymentForm({ email, subscriptionId, es }: { email: string; subscriptionId: string; es: boolean }) {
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
      setError(validation.error.message ?? (es ? "Por favor revise los datos de pago." : "Please review the payment details."));
      setStatus("error");
      return;
    }

    const returnUrl = `${window.location.origin}${es ? "/es/the-watch/confirmation" : "/the-watch/confirmation"}`;
    const result = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: returnUrl, receipt_email: email },
      redirect: "if_required",
    });

    if (result.error) {
      setError(result.error.message ?? (es ? "No se pudo completar el pago. Por favor revise los datos e intente de nuevo." : "The payment could not be completed. Please review the details and try again."));
      setStatus("error");
      return;
    }

    if (result.paymentIntent?.status === "succeeded" || result.paymentIntent?.status === "processing") {
      sessionStorage.setItem(
        "watch_checkout_confirmation",
        JSON.stringify({ email, subscriptionId, status: result.paymentIntent.status })
      );
      navigate(es ? "/es/the-watch/confirmation" : "/the-watch/confirmation");
      return;
    }

    setError(es ? "Su pago requiere un paso adicional. Por favor siga las instrucciones de autenticación o escriba a support@beaconmomentum.com." : "Your payment needs another step. Please follow any authentication prompt, or contact support@beaconmomentum.com.");
    setStatus("error");
  }

  return (
    <form onSubmit={submit} style={{ display: "grid", gap: "1.25rem" }}>
      <PaymentElement options={{ layout: "tabs", wallets: { applePay: "auto", googlePay: "auto", link: "never" } }} />
      {error && <p role="alert" style={{ margin: 0, color: "#F4B7A3", lineHeight: 1.55 }}>{error}</p>}
      <button
        type="submit"
        disabled={!stripe || !elements || status === "submitting"}
        style={{
          border: 0,
          padding: "1rem 1.25rem",
          background: status === "submitting" ? "rgba(212,169,77,0.55)" : C.amber,
          color: C.deep,
          cursor: status === "submitting" ? "wait" : "pointer",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
          fontWeight: 800,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          fontSize: "0.78rem",
        }}
      >
        {status === "submitting" ? (es ? "Confirmando pago seguro…" : "Confirming secure payment…") : (es ? `Confirmar inscripción anual de ${WATCH_RATE.price}` : `Confirm ${WATCH_RATE.price} annual enrollment`)}
      </button>
      <p style={{ margin: 0, color: C.mist, fontSize: "0.78rem", lineHeight: 1.6 }}>
        {es ? "Los datos de la tarjeta se ingresan en los campos seguros de Stripe. Beacon Momentum nunca recibe ni almacena los datos completos de su tarjeta." : "Card data is entered through Stripe’s secure payment fields. Beacon Momentum never receives or stores full card details."}
      </p>
    </form>
  );
}

export default function TheWatchCheckoutPage() {
  const [location, navigate] = useLocation();
  const isEsRoute = location === "/es/the-watch/checkout" || location.startsWith("/es/the-watch/checkout");
  usePageMeta({
    title: isEsRoute ? "Inscripción segura en The Watch" : "The Watch secure enrollment",
    description: isEsRoute ? `Complete su inscripción anual segura en The Watch, la membresía anual de ${WATCH_RATE.price} de Beacon Momentum.` : `Complete secure annual enrollment for The Watch, Beacon Momentum's ${WATCH_RATE.price} annual membership.`,
    url: isEsRoute ? "/es/the-watch/checkout" : "/the-watch/checkout",
    robots: isEsRoute ? spanishRenderedRobots(location) : undefined,
  });
  const config = trpc.watchCheckout.publicConfig.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const createSubscription = trpc.watchCheckout.createSubscription.useMutation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [checkout, setCheckout] = useState<{ clientSecret: string; subscriptionId: string } | null>(null);
  const [formError, setFormError] = useState("");

  const stripePromise = useMemo(
    () => (config.data?.publishableKey ? loadStripe(config.data.publishableKey) : null),
    [config.data?.publishableKey]
  );

  async function beginPayment(event: React.FormEvent) {
    event.preventDefault();
    if (!termsAccepted) {
      setFormError(isEsRoute ? "Por favor confirme que ha revisado los términos de renovación anual y compra." : "Please confirm that you have reviewed the annual renewal and purchase terms.");
      return;
    }
    setFormError("");
    try {
      const response = await createSubscription.mutateAsync({
        name,
        email,
        termsAccepted: true,
        checkoutAttemptId: crypto.randomUUID(),
        refCode: capturePartnerRefFromLocation() ?? getPartnerRef() ?? undefined,
        ...(isEsRoute ? { lang: "es" as const } : {}),
      });
      setCheckout({ clientSecret: response.clientSecret, subscriptionId: response.subscriptionId });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : (isEsRoute ? "No pudimos preparar el formulario seguro de pago. Por favor intente de nuevo." : "We could not prepare secure payment entry. Please try again."));
    }
  }

  const checkoutOptions: StripeElementsOptions | undefined = checkout
    ? { clientSecret: checkout.clientSecret, appearance: paymentAppearance, locale: isEsRoute ? "es" : "en" }
    : undefined;

  return (
    <main id="main-content" style={{ minHeight: "100vh", background: C.deep, color: C.cream, fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
      <header style={{ borderBottom: `1px solid ${C.line}`, background: "rgba(7,21,35,0.96)" }}>
        <div className="container" style={{ minHeight: "76px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
          <BeaconRouteLockup descriptor={isEsRoute ? "The Watch · Inscripción segura" : "The Watch · Secure enrollment"} href={isEsRoute ? "/es/the-watch" : "/the-watch"} textColor={C.cream} mutedColor={C.mist} compact />
          <button type="button" onClick={() => navigate(isEsRoute ? "/es/the-watch" : "/the-watch")} style={{ background: "transparent", border: 0, color: C.mist, cursor: "pointer", fontSize: "0.84rem", minHeight: "44px", minWidth: "44px", boxSizing: "border-box", padding: "0.5rem 0.75rem" }}>{isEsRoute ? "← Revisar membresía" : "← Review membership"}</button>
        </div>
      </header>

      <section style={{ padding: "clamp(3rem, 7vw, 6rem) 0", background: "radial-gradient(circle at 82% 7%, rgba(212,169,77,0.15), transparent 27%), linear-gradient(135deg, #071523 0%, #0D263B 100%)" }}>
        <div className="container watch-checkout-layout" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.1fr) minmax(320px, 0.9fr)", gap: "clamp(2rem, 6vw, 5rem)", alignItems: "start" }}>
          <div>
            <p style={{ color: C.amber, textTransform: "uppercase", letterSpacing: "0.17em", fontSize: "0.72rem", fontWeight: 800, margin: "0 0 1rem" }}>{isEsRoute ? (WATCH_RATE.founding ? "Inscripción del Año Fundador" : "Inscripción anual") : (WATCH_RATE.founding ? "Founding Year enrollment" : "Annual enrollment")}</p>
            <h1 style={{ maxWidth: "760px", margin: 0, fontFamily: "Georgia, serif", fontSize: "clamp(2.5rem, 5.5vw, 4.6rem)", fontWeight: 500, lineHeight: 1.03, letterSpacing: "-0.035em" }}>{isEsRoute ? "Tome su puesto para el año que viene." : "Take your post for the year ahead."}</h1>
            <p style={{ maxWidth: "650px", margin: "1.5rem 0 0", color: C.mist, fontSize: "1.08rem", lineHeight: 1.75 }}>
              {isEsRoute
                ? WATCH_RATE.founding
                  ? "Esta es una inscripción anual del Año Fundador administrada directamente por Beacon Momentum. La tarifa de Año Fundador es de $497 por el año hasta el 31 de diciembre de 2026; a partir del 1 de enero de 2027 es de $997. Su tarifa de $497 se mantiene con renovaciones pagadas sin interrupción."
                  : "Esta es una inscripción anual administrada directamente por Beacon Momentum. La tarifa anual de The Watch es de $997 por año."
                : WATCH_RATE.founding
                  ? `This is a Beacon-controlled Founding Year annual enrollment. ${WATCH_RATE.rateLine} Your $497 rate stays with uninterrupted, paid renewals.`
                  : `This is a Beacon-controlled annual enrollment. ${WATCH_RATE.rateLine}`}
            </p>
            <div style={{ marginTop: "2rem", padding: "1.25rem", borderLeft: `2px solid ${C.amber}`, background: "rgba(247,241,229,0.045)" }}>
              <p style={{ margin: 0, color: C.cream, lineHeight: 1.65 }}>{isEsRoute ? (<><strong>Lo que comienza aquí:</strong> membresía Sentinel, The Keeper's Log cada mes con una nota solo para miembros, Pathfinder Assessment, biblioteca de recursos y el kit de campo vigente.</>) : (<><strong>What begins here:</strong> Sentinel membership, the Keeper's Log each month, with a note just for members, Pathfinder Assessment, resource library, and the current execution field kit.</>)}</p>
            </div>
          </div>

          <aside style={{ background: "rgba(13,38,59,0.92)", border: `1px solid ${C.line}`, padding: "clamp(1.25rem, 3vw, 2.25rem)", boxShadow: "0 24px 80px rgba(0,0,0,0.25)" }}>
            <p style={{ margin: 0, color: C.amber, textTransform: "uppercase", letterSpacing: "0.15em", fontSize: "0.69rem", fontWeight: 800 }}>{isEsRoute ? "Membresía anual" : "Annual membership"}</p>
            <div style={{ margin: "0.55rem 0 0", display: "flex", alignItems: "baseline", gap: "0.4rem" }}>
              <strong style={{ color: C.cream, fontSize: "2.7rem", letterSpacing: "-0.05em" }}>{WATCH_RATE.price}</strong>
              <span style={{ color: C.mist }}>{isEsRoute ? "/ año" : "/ year"}</span>
            </div>
            <p style={{ margin: "0.65rem 0 1.5rem", color: C.mist, fontSize: "0.9rem", lineHeight: 1.65 }}>{isEsRoute ? (WATCH_RATE.founding ? "Sin prueba gratuita. Una sola membresía anual. Tarifa de Año Fundador: $497 por el año hasta el 31 de diciembre de 2026; desde el 1 de enero de 2027 es de $997. Las etapas ganadas no son compras aparte." : "Sin prueba gratuita. Una sola membresía anual de $997 por año. Las etapas ganadas no son compras aparte.") : `No free trial. One annual membership. ${WATCH_RATE.rateLine} Earned stages are not separate purchases.`}</p>

            <p style={{ fontWeight: 700, margin: "0 0 1rem", color: C.cream, lineHeight: 1.65 }}>{isEsRoute ? ES_WEBINAR.paymentLine : WATCH_WEBINAR_PAYMENT_LINE}</p>

            {!checkout && (
              <form onSubmit={beginPayment} style={{ display: "grid", gap: "1rem" }}>
                <label style={{ display: "grid", gap: "0.45rem", color: C.mist, fontSize: "0.82rem" }}>
                  {isEsRoute ? "Nombre completo" : "Full name"}
                  <input required value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" style={{ background: C.deep, border: "1px solid rgba(247,241,229,0.22)", color: C.cream, padding: "0.85rem", fontSize: "1rem" }} />
                </label>
                <label style={{ display: "grid", gap: "0.45rem", color: C.mist, fontSize: "0.82rem" }}>
                  {isEsRoute ? "Correo electrónico para inscripción y recibos" : "Email for enrollment and receipts"}
                  <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" style={{ background: C.deep, border: "1px solid rgba(247,241,229,0.22)", color: C.cream, padding: "0.85rem", fontSize: "1rem" }} />
                </label>
                <label style={{ display: "flex", alignItems: "flex-start", gap: "0.7rem", color: C.mist, fontSize: "0.78rem", lineHeight: 1.55, cursor: "pointer" }}>
                  <input type="checkbox" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} style={{ marginTop: "0.2rem", accentColor: C.amber }} />
                  <span>{isEsRoute ? "He revisado los términos de renovación anual, cancelación y límites de compra que aparecen abajo." : "I have reviewed the annual renewal, cancellation, and purchase-boundary terms below."}</span>
                </label>
                {formError && <p role="alert" style={{ margin: 0, color: "#F4B7A3", fontSize: "0.84rem", lineHeight: 1.5 }}>{formError}</p>}
                <button type="submit" disabled={createSubscription.isPending || !config.data?.ready} style={{ border: 0, padding: "1rem 1.25rem", background: createSubscription.isPending || !config.data?.ready ? "rgba(212,169,77,0.55)" : C.amber, color: C.deep, cursor: createSubscription.isPending || !config.data?.ready ? "wait" : "pointer", fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase", fontSize: "0.76rem" }}>
                  {config.isLoading ? (isEsRoute ? "Cargando inscripción segura…" : "Loading secure enrollment…") : createSubscription.isPending ? (isEsRoute ? "Preparando pago seguro…" : "Preparing secure payment…") : config.data?.ready ? (isEsRoute ? "Continuar al pago seguro" : "Continue to secure payment") : (isEsRoute ? "Configuración de inscripción pendiente" : "Enrollment configuration pending")}
                </button>
              </form>
            )}

            {checkout && stripePromise && checkoutOptions && (
              <Elements stripe={stripePromise} options={checkoutOptions}>
                <PaymentForm email={email} subscriptionId={checkout.subscriptionId} es={isEsRoute} />
              </Elements>
            )}
          </aside>
        </div>
      </section>

      <section style={{ padding: "0 0 clamp(4rem, 8vw, 7rem)", background: C.deep }}>
        <div className="container watch-checkout-disclosures" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "1px", background: C.line, border: `1px solid ${C.line}` }}>
          {(isEsRoute
            ? [
                ["Emisor", "Los pagos se realizan a Beacon Momentum LLC."],
                ["Renovación", "Las inscripciones nuevas son de $997/año y se renuevan automáticamente salvo que usted cancele antes de la renovación. Los miembros del Año Fundador conservan su renovación de $497/año mientras permanezcan activos y al corriente de pago."],
                ["Límites de compra", "Esta compra no es una inversión, préstamo, participación accionaria, reparto de ingresos, promesa de rendimiento financiero, donación benéfica ni deducción fiscal."],
              ]
            : [
                ["Issuer", "Payments are made to Beacon Momentum LLC."],
                ["Renewal", "New enrollment is $997/year and renews automatically unless you cancel before renewal. Founding Year members keep their $497/year renewal while continuously active and paid."],
                ["Purchase boundary", "This purchase is not an investment, loan, equity interest, revenue-share interest, promise of financial return, charitable contribution, or tax-deductible donation."],
              ]
          ).map(([label, copy]) => (
            <div key={label} style={{ background: C.deep, padding: "1.35rem" }}>
              <p style={{ margin: 0, color: C.amber, textTransform: "uppercase", fontSize: "0.68rem", letterSpacing: "0.14em", fontWeight: 800 }}>{label}</p>
              <p style={{ margin: "0.65rem 0 0", color: C.mist, fontSize: "0.86rem", lineHeight: 1.65 }}>{copy}</p>
            </div>
          ))}
        </div>
        <div className="container" style={{ marginTop: "1.25rem" }}>
          <p style={{ margin: 0, color: "rgba(247,241,229,0.52)", fontSize: "0.78rem", lineHeight: 1.6 }}>
            {isEsRoute ? (<>¿Preguntas antes de inscribirse? Escriba a <a href="mailto:support@beaconmomentum.com" style={{ color: C.alert, display: "inline-block", minHeight: "44px", boxSizing: "border-box", verticalAlign: "middle" }}>support@beaconmomentum.com</a>. Aplican los términos publicados por Beacon Momentum LLC sobre cancelación, fallos de pago, reinscripción, privacidad y reembolsos.</>) : (<>Questions before enrollment? Contact <a href="mailto:support@beaconmomentum.com" style={{ color: C.alert, display: "inline-block", minHeight: "44px", boxSizing: "border-box", verticalAlign: "middle" }}>support@beaconmomentum.com</a>. Cancellation, payment-failure, re-enrollment, privacy, and refund terms apply as published by Beacon Momentum LLC.</>)}
          </p>
        </div>
      </section>
      <SharedFooter />
      <style>{`@media (max-width: 760px) { .watch-checkout-layout, .watch-checkout-disclosures { grid-template-columns: 1fr !important; } }`}</style>
    </main>
  );
}
