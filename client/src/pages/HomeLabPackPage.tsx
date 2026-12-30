import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe, type StripeElementsOptions } from "@stripe/stripe-js";
import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { formatUsd, HOME_LAB_PACKAGES, initialHomeLabPackage, type PackageTier } from "@shared/homeLab";
import {
  ES_HOME_LAB_TERMS,
  ES_HOME_LAB_WATCH_TERMS,
  ES_ORDERS_CLOSED_MESSAGE,
  HOME_LAB_TERMS,
  HOME_LAB_WATCH_TERMS,
  ORDERS_CLOSED_MESSAGE,
} from "@shared/homeLabCopy";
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

function PaymentForm({ email, packageName, es }: { email: string; packageName: string; es: boolean }) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const confirmationPath = es ? "/es/home-lab-pack/confirmation" : "/home-lab-pack/confirmation";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!stripe || !elements || submitting) return;
    setSubmitting(true);
    setError("");
    const validation = await elements.submit();
    if (validation.error) {
      setError(
        validation.error.message ??
          (es ? "Por favor revise los datos de pago." : "Please review the payment details."),
      );
      setSubmitting(false);
      return;
    }
    const result = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}${confirmationPath}`,
        receipt_email: email,
      },
      redirect: "if_required",
    });
    if (result.error) {
      setError(
        result.error.message ??
          (es ? "No se pudo completar el pago." : "The payment could not be completed."),
      );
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
      window.location.assign(`${confirmationPath}?` + params.toString());
      return;
    }
    if (result.paymentIntent?.status === "processing") {
      setError(
        es
          ? "Su banco aún está procesando este pago. Recibirá un recibo de Beacon Momentum en cuanto Stripe lo confirme. Por favor no pague dos veces; escriba a support@beaconmomentum.com si no llega nada."
          : "Your bank is still processing this payment. A receipt from Beacon Momentum follows once Stripe confirms it. Please don't pay twice; write to support@beaconmomentum.com if nothing arrives.",
      );
      setSubmitting(false);
      return;
    }
    setError(
      es
        ? "Su pago requiere otro paso. Por favor siga cualquier aviso de autenticación o escriba a support@beaconmomentum.com."
        : "Your payment needs another step. Please follow any authentication prompt, or contact support@beaconmomentum.com.",
    );
    setSubmitting(false);
  }

  return (
    <form onSubmit={submit} style={{ display: "grid", gap: "1rem" }}>
      <PaymentElement />
      {error && <p role="alert" style={{ color: "#F4B7A3", margin: 0 }}>{error}</p>}
      <button type="submit" disabled={!stripe || !elements || submitting} style={{ minHeight: "48px", border: 0, background: LAB.amber, color: LAB.deep, fontWeight: 800, cursor: "pointer" }}>
        {submitting
          ? es
            ? "Confirmando pago seguro…"
            : "Confirming secure payment…"
          : es
            ? `Pagar ${packageName}`
            : `Pay for ${packageName}`}
      </button>
      <p style={{ margin: 0, color: LAB.mist, fontSize: "0.82rem", lineHeight: 1.55 }}>
        {es
          ? "Los datos de la tarjeta se ingresan a través de los campos seguros de pago de Stripe en esta página. Beacon Momentum nunca recibe ni almacena los datos completos de su tarjeta. Esta no es una página de pago alojada en Stripe."
          : "Card data is entered through Stripe’s secure payment fields on this page. Beacon Momentum never receives or stores full card details. This is not a Stripe-hosted checkout page."}
      </p>
    </form>
  );
}

export default function HomeLabPackPage() {
  const [location] = useLocation();
  const es = location === "/es/home-lab-pack" || location.startsWith("/es/home-lab-pack");

  usePageMeta({
    title: es
      ? "Home-Lab Pack: Paquete de inicio para negocio unipersonal ($1,197 / $1,597)"
      : "Home-Lab Pack: One-Person Business Starter ($1,197 / $1,597)",
    description: es
      ? "Paquete de inicio de laboratorio doméstico para negocio unipersonal: Lab Starter a $1,197 o Lab and Plan a $1,597. Opciones de plan de negocio unipersonal, cobro único. Reembolso de 14 días."
      : "Home lab business starter package: Lab Starter at $1,197 or Lab and Plan at $1,597. One-person business plan options, charged once. 14-day refund.",
    url: es ? "/es/home-lab-pack" : "/home-lab-pack",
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
  const termsList = es ? ES_HOME_LAB_TERMS : HOME_LAB_TERMS;

  async function begin(event: React.FormEvent) {
    event.preventDefault();
    if (!ordersOpen || !stripeReady || !packageTier) return;
    if (!termsAccepted) {
      setError(
        es
          ? "Por favor confirme que ha leído los términos antes de pagar."
          : "Please confirm that you have read the terms before you pay.",
      );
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
      setError(
        cause instanceof Error
          ? cause.message
          : es
            ? "No pudimos preparar el formulario seguro de pago."
            : "We could not prepare secure payment entry.",
      );
    }
  }

  return (
    <HomeLabLayout>
      <section className="container" data-testid="home-lab-pack" data-orders-open={ordersOpen ? "true" : "false"} style={{ padding: "clamp(2.5rem, 6vw, 4.5rem) 1.25rem 3rem", maxWidth: "1100px" }}>
        <p style={{ margin: 0, color: LAB.amber, letterSpacing: "0.12em", textTransform: "uppercase", fontSize: "0.75rem", fontWeight: 700 }}>
          {es ? "Beacon Momentum · cobro único" : "Beacon Momentum · charged once"}
        </p>
        <h1 style={{ fontSize: "clamp(2rem, 4.5vw, 3.3rem)", lineHeight: 1.1 }}>
          {es
            ? "Home-Lab Pack: Paquete de inicio para negocio unipersonal ($1,197 / $1,597)"
            : "Home-Lab Pack: One-Person Business Starter ($1,197 / $1,597)"}
        </h1>
        <p style={{ color: LAB.mist, maxWidth: "42rem", lineHeight: 1.65 }}>
          {es
            ? "Dos paquetes. The Watch se describe con sus propios términos más abajo. No se agrega nada a menos que usted elija un paquete, y nada viene premarcado."
            : "Two packages. The Watch is described with its own terms below. Nothing is added unless you choose a pack, and nothing is pre-checked."}
        </p>
        <PlainAnswerFaq
          answer={
            es
              ? "El Home-Lab Pack es el paquete de inicio de Beacon Momentum para negocios unipersonales. Lab Starter cuesta $1,197. Lab and Plan cuesta $1,597. Está pensado para quienes desean un año de The Watch más los materiales iniciales del laboratorio doméstico después del seminario web del 14 de enero. Los pedidos abren el 14 de enero de 2027 a las 7:00 p. m. ET y cierran el 28 de enero de 2027 a las 11:59 p. m. ET. El paquete cuenta con un reembolso completo de 14 días. Bob Burr dirige Beacon Momentum LLC desde su laboratorio doméstico de IA en Cheshire, Massachusetts."
              : "The Home-Lab Pack is Beacon Momentum's one-person business starter. Lab Starter is $1,197. Lab and Plan is $1,597. It is for people who want a year of The Watch plus the home-lab starter materials after the January 14 webinar. Orders open January 14, 2027 at 7:00 PM ET and close January 28, 2027 at 11:59 PM ET. The pack has a 14-day full refund. Bob Burr runs Beacon Momentum LLC from his home AI lab in Cheshire, Massachusetts."
          }
          faqs={
            es
              ? [
                  { question: "¿Qué es?", answer: "Dos paquetes de pago único: Lab Starter, o Lab and Plan con un plan escrito de 30/60/90 días revisado por Bob." },
                  { question: "¿Cuánto cuesta?", answer: "Lab Starter cuesta $1,197. Lab and Plan cuesta $1,597. Cobro único." },
                  { question: "¿Para quién es?", answer: "Personas que construyen un negocio unipersonal desde un laboratorio doméstico y desean los materiales iniciales en una sola compra." },
                  { question: "¿Cuándo puedo hacer mi pedido?", answer: "Desde el 14 de enero de 2027 a las 7:00 p. m. ET hasta el 28 de enero de 2027 a las 11:59 p. m. ET." },
                  { question: "¿Cuál es la política de reembolso?", answer: "Reembolso completo de 14 días en el paquete. Un reembolso del paquete también finaliza el acceso a The Watch incluido con él." },
                  { question: "¿Quién lo dirige?", answer: "Bob Burr de Beacon Momentum LLC." },
                ]
              : [
                  { question: "What is it?", answer: "Two one-time packages: Lab Starter, or Lab and Plan with a written 30/60/90 plan reviewed by Bob." },
                  { question: "What does it cost?", answer: "Lab Starter is $1,197. Lab and Plan is $1,597. Charged once." },
                  { question: "Who is it for?", answer: "People building a one-person business from a home lab who want the starter materials in one purchase." },
                  { question: "When can I order?", answer: "From January 14, 2027 at 7:00 PM ET through January 28, 2027 at 11:59 PM ET." },
                  { question: "What is the refund?", answer: "14-day full refund on the pack. A pack refund also ends the Watch access that came with it." },
                  { question: "Who runs it?", answer: "Bob Burr of Beacon Momentum LLC." },
                ]
          }
        />
        <p style={{ color: LAB.mist, lineHeight: 1.65 }}>
          {es ? (
            <>
              Los creadores pueden revisar el{" "}
              <a href="https://trustedinternetmarketing.com/es/partners/" target="_blank" rel="noopener noreferrer" style={{ color: LAB.amber }}>
                programa de socios de Trusted Internet Marketing
              </a>.
            </>
          ) : (
            <>
              Creators can review the{" "}
              <a href="https://trustedinternetmarketing.com/partners" target="_blank" rel="noopener noreferrer" style={{ color: LAB.amber }}>
                Trusted Internet Marketing partner program
              </a>.
            </>
          )}
        </p>

        <div className="home-lab-grid" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.1fr) minmax(300px, 0.9fr)", gap: "2rem", marginTop: "2rem", alignItems: "start" }}>
          <div>
            <fieldset style={{ border: 0, padding: 0, margin: "0 0 1.5rem", display: "grid", gap: "0.85rem" }}>
              <legend style={{ fontWeight: 700, marginBottom: "0.5rem" }}>
                {es ? "Elija su paquete" : "Choose your package"}
              </legend>
              {(["starter", "plan"] as PackageTier[]).map((tier) => {
                const pack = HOME_LAB_PACKAGES[tier];
                return (
                  <label key={tier} style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", background: LAB.water, border: `1px solid ${packageTier === tier ? LAB.amber : LAB.line}`, padding: "1rem", cursor: "pointer" }}>
                    <input type="radio" name="package" value={tier} checked={packageTier === tier} onChange={() => setPackageTier(tier)} style={{ marginTop: "0.35rem" }} />
                    <span>
                      <strong>{pack.name} — {formatUsd(pack.amountCents)}</strong>
                      <span style={{ display: "block", color: LAB.mist }}>
                        {tier === "starter"
                          ? es
                            ? "Un año de The Watch, la Guía de inicio (Starter Guide), la hoja de trabajo y esta grabación."
                            : "A year of The Watch, the Starter Guide, the worksheet, and this replay."
                          : es
                            ? "Todo lo incluido en Lab Starter, más un plan escrito de 30/60/90 días revisado por mí."
                            : "Everything in Lab Starter, plus a written 30/60/90 plan I review."}
                      </span>
                    </span>
                  </label>
                );
              })}
            </fieldset>

            <h2>{es ? "The Watch, bajo sus propios términos" : "The Watch, on its own terms"}</h2>
            <p style={{ color: LAB.mist, lineHeight: 1.65 }}>{es ? ES_HOME_LAB_WATCH_TERMS : HOME_LAB_WATCH_TERMS}</p>
            <p>
              <Link href={es ? "/es/the-watch" : "/the-watch"} style={{ color: LAB.amber }}>
                {es ? "Leer los términos de membresía de The Watch" : "Read The Watch membership terms"}
              </Link>
            </p>

            <h2>{es ? "Términos expuestos antes de pagar" : "Terms, stated before you pay"}</h2>
            <ul style={{ color: LAB.mist, lineHeight: 1.6, paddingLeft: "1.1rem" }}>
              {termsList.map((term) => <li key={term} style={{ marginBottom: "0.5rem" }}>{term}</li>)}
            </ul>
            <p style={{ color: LAB.mist }}>
              {es
                ? "Lo que no está incluido: promesas de ingresos, llamadas telefónicas ni configuración hecha para usted."
                : "What's not included: a promise of income, phone time, or done-for-you setup."}
            </p>
          </div>

          <aside style={{ background: LAB.water, border: `1px solid ${LAB.line}`, padding: "1.25rem" }}>
            {!ordersOpen && <p role="status">{es ? ES_ORDERS_CLOSED_MESSAGE : ORDERS_CLOSED_MESSAGE}</p>}
            {ordersOpen && !stripeReady && !config.isLoading && (
              <p role="status">
                {es
                  ? "La configuración de pago está pendiente. Escriba a support@beaconmomentum.com."
                  : "Checkout configuration is pending. Write to support@beaconmomentum.com."}
              </p>
            )}
            {!checkout && (
              <form onSubmit={begin} style={{ display: "grid", gap: "0.85rem" }}>
                <label style={{ display: "grid", gap: "0.35rem" }}>
                  {es ? "Nombre" : "Name"}
                  <input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} style={{ minHeight: "44px", fontSize: "16px", background: LAB.deep, color: LAB.cream, border: "1px solid rgba(247,241,229,0.22)", padding: "0.7rem" }} />
                </label>
                <label style={{ display: "grid", gap: "0.35rem" }}>
                  {es ? "Correo electrónico para el recibo" : "Email for the receipt"}
                  <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} style={{ minHeight: "44px", fontSize: "16px", background: LAB.deep, color: LAB.cream, border: "1px solid rgba(247,241,229,0.22)", padding: "0.7rem" }} />
                </label>
                <label style={{ display: "flex", gap: "0.7rem", alignItems: "flex-start", lineHeight: 1.5 }}>
                  <input type="checkbox" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} style={{ marginTop: "0.25rem" }} />
                  <span>
                    {es
                      ? `He leído los términos anteriores sobre el vendedor, reembolso, The Watch y fines educativos. Estoy eligiendo ${selected ? selected.name : "un paquete"} y nada más.`
                      : `I have read the seller, refund, Watch, and education terms above. I am choosing ${selected ? selected.name : "a pack"} and nothing else.`}
                  </span>
                </label>
                {error && <p role="alert" style={{ color: "#F4B7A3", margin: 0 }}>{error}</p>}
                <button type="submit" disabled={!ordersOpen || !stripeReady || !packageTier || createPaymentIntent.isPending} style={{ minHeight: "48px", border: 0, background: ordersOpen && stripeReady && packageTier ? LAB.amber : "rgba(212,169,77,0.4)", color: LAB.deep, fontWeight: 800, cursor: ordersOpen && stripeReady && packageTier ? "pointer" : "not-allowed" }}>
                  {createPaymentIntent.isPending
                    ? es
                      ? "Preparando pago seguro…"
                      : "Preparing secure payment…"
                    : selected
                      ? es
                        ? `Continuar para pagar ${formatUsd(selected.amountCents)}`
                        : `Continue to pay ${formatUsd(selected.amountCents)}`
                      : es
                        ? "Elija un paquete"
                        : "Choose a package"}
                </button>
              </form>
            )}
            {checkout && stripePromise && (
              <Elements stripe={stripePromise} options={{ clientSecret: checkout.clientSecret, appearance, locale: es ? "es" : "en" }}>
                <PaymentForm email={email} packageName={checkout.packageName} es={es} />
              </Elements>
            )}
          </aside>
        </div>
      </section>
    </HomeLabLayout>
  );
}
