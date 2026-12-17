import { useEffect, useMemo } from "react";
import { usePageMeta } from "@/hooks/usePageMeta";
import HomeLabLayout, { LAB } from "@/components/HomeLabLayout";
import { trpc } from "@/lib/trpc";

const JOIN_PAGE = "/home-lab-pack";

export default function HomeLabPackConfirmationPage() {
  usePageMeta({
    title: "Home-Lab Pack payment",
    description: "Your Home-Lab Pack payment was submitted to Beacon Momentum.",
    url: "/home-lab-pack/confirmation",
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
      window.location.replace(JOIN_PAGE);
    }
  }, [hasProof, proof.isError, proof.isSuccess, paid]);

  if (!paid) {
    return (
      <HomeLabLayout>
        <section className="container" data-testid="home-lab-pack-confirmation-checking" style={{ padding: "clamp(2.5rem, 6vw, 5rem) 1.25rem 3rem", maxWidth: "720px" }}>
          <p role="status" style={{ color: LAB.mist }}>Checking your payment with Stripe…</p>
        </section>
      </HomeLabLayout>
    );
  }

  const receipt = proof.data;
  return (
    <HomeLabLayout>
      <section className="container" data-testid="home-lab-pack-confirmation" style={{ padding: "clamp(2.5rem, 6vw, 5rem) 1.25rem 3rem", maxWidth: "720px" }}>
        <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 1.1 }}>Your payment went through.</h1>
        <p style={{ color: LAB.mist, lineHeight: 1.7 }}>
          {receipt?.packageName ? receipt.packageName + " is paid and recorded with Stripe." : "Your payment is recorded with Stripe."} A receipt is on the way from Beacon Momentum
          {receipt?.email ? " to " + receipt.email : ""}. If it doesn't arrive, write to support@beaconmomentum.com and name the Home-Lab Pack.
        </p>
        <p style={{ color: LAB.mist, lineHeight: 1.65 }}>
          14-day refund, full, by email. A pack refund also ends the year of The Watch included in the pack. The Watch does not renew automatically unless you choose that separately.
        </p>
      </section>
    </HomeLabLayout>
  );
}
