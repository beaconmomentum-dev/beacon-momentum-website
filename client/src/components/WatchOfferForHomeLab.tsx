import { Link } from "wouter";
import { LAB } from "@/components/HomeLabLayout";
import { getPartnerRef } from "@/lib/partnerRef";
import {
  WATCH_WEBINAR_DFY_LINE,
  WATCH_WEBINAR_PAYMENT_LINE,
  WATCH_WEBINAR_TIERS,
} from "@shared/watchWebinarOffer";

/**
 * Current Watch offer shown on the January 14 home-lab webinar and its replay,
 * in place of the retired Home-Lab Pack. Prices come from the Watch webinar
 * offer, and the button opens the existing Watch webinar checkout.
 */
const TIERS = [
  {
    id: "watch_only",
    name: "Watch membership",
    detail: "The Watch annual membership, for the year.",
  },
  {
    id: "watch_diy_lab",
    name: "Watch membership + DIY Home Lab",
    detail: "The Watch for the year, plus the DIY Home Lab roadmap.",
  },
  {
    id: "watch_diy_lab_agents",
    name: "Watch membership + DIY Home Lab and Building Agents Securely",
    detail: "Everything in the DIY Home Lab, plus the Building Agents Securely lab.",
  },
] as const;

function usd(cents: number): string {
  return "$" + (cents / 100).toLocaleString("en-US");
}

export default function WatchOfferForHomeLab({ heading = "Join The Watch" }: { heading?: string }) {
  const ref = typeof window !== "undefined" ? getPartnerRef() : null;
  const checkout = ref
    ? "/the-watch/webinar-checkout?ref=" + encodeURIComponent(ref)
    : "/the-watch/webinar-checkout";
  return (
    <section data-testid="home-lab-watch-offer" style={{ marginTop: "2rem" }}>
      <h2 style={{ marginTop: 0 }}>{heading}</h2>
      <p style={{ color: LAB.mist, lineHeight: 1.65 }}>
        Watch membership is $997 for the year. Optional DIY Home Lab is a total of $1,497. Optional DIY Home Lab and building agents securely is a total of $1,997. Choose one upgrade, or none. The two upgrades do not stack.
      </p>
      <div className="home-lab-packages" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
        {TIERS.map((tier) => (
          <section key={tier.id} style={{ border: `1px solid ${LAB.line}`, padding: "1rem" }}>
            <h3 style={{ marginTop: 0, fontSize: "1.05rem" }}>{tier.name}</h3>
            <p style={{ margin: "0.3rem 0", fontSize: "1.5rem", fontWeight: 800, color: LAB.cream }}>
              {usd(WATCH_WEBINAR_TIERS[tier.id].totalCents)}
            </p>
            <p style={{ color: LAB.mist, lineHeight: 1.55, margin: 0 }}>{tier.detail}</p>
          </section>
        ))}
      </div>
      <p style={{ color: LAB.mist, lineHeight: 1.65 }}>{WATCH_WEBINAR_DFY_LINE}</p>
      <p style={{ color: LAB.mist, lineHeight: 1.65 }}>{WATCH_WEBINAR_PAYMENT_LINE}</p>
      <p>
        <Link
          href={checkout}
          data-testid="home-lab-watch-checkout"
          style={{ color: LAB.deep, background: LAB.amber, display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0.7rem 1.1rem", textDecoration: "none", fontWeight: 800 }}
        >
          Join The Watch
        </Link>
      </p>
    </section>
  );
}
