import { useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { usePageMeta } from "@/hooks/usePageMeta";
import HomeLabLayout, { LAB } from "@/components/HomeLabLayout";
import { trpc } from "@/lib/trpc";

export default function HomeLabPackConfirmationPage() {
  const [location] = useLocation();
  const es = location === "/es/home-lab-pack/confirmation" || location.startsWith("/es/home-lab-pack/confirmation");
  const joinPage = es ? "/es/home-lab-pack" : "/home-lab-pack";

  usePageMeta({
    title: es ? "Pago de Home-Lab Pack" : "Home-Lab Pack payment",
    description: es
      ? "Su pago de Home-Lab Pack fue enviado a Beacon Momentum."
      : "Your Home-Lab Pack payment was submitted to Beacon Momentum.",
    url: es ? "/es/home-lab-pack/confirmation" : "/home-lab-pack/confirmation",
    robots: "noindex, follow",
  });

  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const paymentIntentId = params.get("payment_intent") ?? "";
  const clientSecret = params.get("payment_intent_client_secret") ?? "";
  const hasProof = Boolean(paymentIntentId && clientSecret);
  const proof = trpc.homeLab.confirmPayment.useQuery(
    { paymentIntentId, clientSecret },
    { enabled: hasProof, retry: 1, refetchOnWindowFocus: false },
  );
  const paid = proof.data?.paid === true;

  useEffect(() => {
    if (!hasProof || proof.isError || (proof.isSuccess && !paid)) {
      window.location.replace(joinPage);
    }
  }, [hasProof, proof.isError, proof.isSuccess, paid, joinPage]);

  if (!paid) {
    return (
      <HomeLabLayout>
        <section className="container" data-testid="home-lab-pack-confirmation-checking" style={{ padding: "clamp(2.5rem, 6vw, 5rem) 1.25rem 3rem", maxWidth: "720px" }}>
          <p role="status" style={{ color: LAB.mist }}>
            {es ? "Verificando su pago con Stripe…" : "Checking your payment with Stripe…"}
          </p>
        </section>
      </HomeLabLayout>
    );
  }

  const receipt = proof.data;
  return (
    <HomeLabLayout>
      <section className="container" data-testid="home-lab-pack-confirmation" style={{ padding: "clamp(2.5rem, 6vw, 5rem) 1.25rem 3rem", maxWidth: "720px" }}>
        <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 1.1 }}>
          {es ? "Su pago se completó." : "Your payment went through."}
        </h1>
        <p style={{ color: LAB.mist, lineHeight: 1.7 }}>
          {es
            ? `${receipt?.packageName ? receipt.packageName + " está pagado y registrado en Stripe." : "Su pago está registrado en Stripe."} Un recibo de Beacon Momentum está en camino${receipt?.email ? " a " + receipt.email : ""}. Si no llega, escriba a support@beaconmomentum.com e indique Home-Lab Pack.`
            : `${receipt?.packageName ? receipt.packageName + " is paid and recorded with Stripe." : "Your payment is recorded with Stripe."} A receipt is on the way from Beacon Momentum${receipt?.email ? " to " + receipt.email : ""}. If it doesn't arrive, write to support@beaconmomentum.com and name the Home-Lab Pack.`}
        </p>
        <p style={{ color: LAB.mist, lineHeight: 1.65 }}>
          {es
            ? "Reembolso completo de 14 días por correo electrónico. Un reembolso del paquete también finaliza el año de The Watch incluido en el paquete. The Watch no se renueva automáticamente a menos que usted elija esa opción por separado."
            : "14-day refund, full, by email. A pack refund also ends the year of The Watch included in the pack. The Watch does not renew automatically unless you choose that separately."}
        </p>
      </section>
    </HomeLabLayout>
  );
}
