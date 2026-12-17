import { useEffect, useState } from "react";
import { usePageMeta } from "@/hooks/usePageMeta";
import HomeLabLayout, { LAB } from "@/components/HomeLabLayout";

export default function HomeLabPackConfirmationPage() {
  usePageMeta({
    title: "Home-Lab Pack payment",
    description: "Your Home-Lab Pack payment was submitted to Beacon Momentum.",
    url: "/home-lab-pack/confirmation",
    robots: "noindex, follow",
  });
  const [receipt, setReceipt] = useState<{ email?: string; packageName?: string } | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("home_lab_pack_receipt");
    if (!raw) return;
    try {
      setReceipt(JSON.parse(raw) as { email?: string; packageName?: string });
    } catch {
      setReceipt(null);
    }
  }, []);

  return (
    <HomeLabLayout>
      <section className="container" data-testid="home-lab-pack-confirmation" style={{ padding: "clamp(2.5rem, 6vw, 5rem) 1.25rem 3rem", maxWidth: "720px" }}>
        <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 1.1 }}>Your payment went through.</h1>
        <p style={{ color: LAB.mist, lineHeight: 1.7 }}>
          {receipt?.packageName ? `${receipt.packageName} is recorded with Stripe.` : "The payment is recorded with Stripe."} A receipt is on the way from Beacon Momentum
          {receipt?.email ? ` to ${receipt.email}` : ""}. Access follows the signed webhook on Beacon's server. If the receipt doesn't arrive, write to support@beaconmomentum.com and name the Home-Lab Pack.
        </p>
        <p style={{ color: LAB.mist, lineHeight: 1.65 }}>
          14-day refund, full, by email. A pack refund also ends the year of The Watch included in the pack. The Watch does not renew automatically unless you choose that separately.
        </p>
      </section>
    </HomeLabLayout>
  );
}
