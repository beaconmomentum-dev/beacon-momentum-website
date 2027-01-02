import { useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Link } from "wouter";
import { useWatchWebinarLinkClick } from "@/lib/useWatchWebinarLinkClick";
import BeaconRouteLockup from "@/components/BeaconRouteLockup";
import SharedFooter from "@/components/SharedFooter";
import SharedNav from "@/components/SharedNav";
import FrontDoorLadder from "@/components/FrontDoorLadder";
import HomeEmailCapture from "@/components/HomeEmailCapture";
import { watchRateAt } from "@shared/watchRate";
import PlainAnswerFaq from "@/components/PlainAnswerFaq";

/** Decided by date only: $497 founding rate through Dec 31, 2026; $997 from Jan 1, 2027 (America/New_York). */
const WATCH_RATE = watchRateAt();


const C = {
  deep: "#162433",
  water: "#223345",
  teal: "#2E7A7D",
  brass: "#C49F53",
  parchment: "#F5F3EC",
  line: "rgba(22, 36, 51, 0.16)",
  muted: "#586B7D",
};

const faqs = [
  {
    question: "Where should I start?",
    answer: "Start free. Save your seat for the free January 14 home-lab webinar, or get the free weekly Beacon Brief. There is nothing to pay to begin.",
  },
  {
    question: "Is The Watch a subscription with multiple paid tiers?",
    answer: `No. The Watch is one annual membership. ${WATCH_RATE.rateLine} Sentinel, Navigator, and Quartermaster are earned stages of participation—not paid plans to compare or purchase.`,
  },
  {
    question: "What happens if I am not ready to buy anything?",
    answer: "Stay on the free step as long as you like. The January 14 webinar, the weekly Beacon Brief, public Signal articles, and the free Readiness Map all stand on their own.",
  },
  {
    question: "Do my details move between Beacon properties?",
    answer: "No. A Beacon Community membership, Beacon Labs inquiry, commerce purchase, and other property interaction remain separate by default. Each destination explains its own privacy and consent practices.",
  },
];

function FieldLabel({ children, color = C.brass }: { children: string; color?: string }) {
  return <p style={{ color, fontFamily: "var(--beacon-mono)", fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.14em", margin: 0, textTransform: "uppercase" }}>{children}</p>;
}

export default function PricingPage() {
  const onWebinarClick = useWatchWebinarLinkClick();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div data-design-system="foundation-v2" style={{ background: C.parchment, color: C.deep, minHeight: "100vh" }}>
      <SharedNav />
      <main id="main-content">
        <section style={{ background: "linear-gradient(125deg, #162433 0%, #223345 66%, #162433 100%)", color: C.parchment, overflow: "hidden", padding: "clamp(5rem, 10vw, 8.5rem) 0 clamp(4rem, 8vw, 7rem)" }}>
          <div className="container">
            <div className="pricing-signal-strip" aria-hidden="true"><span /><span /><span>BEACON MOMENTUM · START HERE</span><span>CHOOSE WITH CLARITY</span></div>
            <div className="pricing-hero-grid">
              <div>
                <FieldLabel>Start here</FieldLabel>
                <h1 style={{ fontSize: "clamp(3rem, 7vw, 6.4rem)", letterSpacing: "-0.06em", lineHeight: 0.95, margin: "1.1rem 0 0", maxWidth: "760px" }}>
                  Start here.
                  <br />
                  <em style={{ color: "rgba(245,243,236,0.76)", fontWeight: 500 }}>Three simple steps.</em>
                </h1>
                <p style={{ color: "rgba(245,243,236,0.78)", fontSize: "clamp(1.02rem, 1.7vw, 1.2rem)", lineHeight: 1.75, margin: "1.7rem 0 0", maxWidth: "650px" }}>
                  Start free with the January 14 home-lab webinar or the weekly Beacon Brief. If you want a written look at your business, the $49 Full Signal Check is the next step. When you are ready to go deeper, The Watch and the $297 Working Session are here.
                </p>
              </div>
              <aside className="pricing-hero-note">
                <FieldLabel color="#D9B96D">The decision rule</FieldLabel>
                <p>Choose the smallest useful next step. You can return for more structure when the work—not the pressure—calls for it.</p>
              </aside>
            </div>
          </div>
        </section>

        <div className="container" style={{ padding: "2.5rem 1.25rem 0" }}>
          <PlainAnswerFaq
            tone="light"
            answer={`Start here is Beacon Momentum's pricing page. Begin with the free January 14, 2027 home-lab webinar or the weekly Beacon Brief. The Full Signal Check is $49. The Watch is ${WATCH_RATE.price} for the year at the current rate. The Working Session is $297. Bob Burr runs Beacon Momentum LLC from his home AI lab in Cheshire, Massachusetts.`}
            faqs={[
              { question: "What is this page?", answer: "A plain map of the free start, the $49 Full Signal Check, The Watch, and the Working Session." },
              { question: "What does it cost?", answer: `The webinar and Beacon Brief are free. Full Signal Check is $49. The Watch is ${WATCH_RATE.priceLabel}. Working Session is $297.` },
              { question: "Who is it for?", answer: "People choosing the smallest useful next step with Beacon Momentum or Beacon Labs." },
              { question: "Who runs it?", answer: "Bob Burr of Beacon Momentum LLC." },
            ]}
          />
        </div>
        <FrontDoorLadder />
        <HomeEmailCapture />
        <section style={{ background: C.deep, color: C.parchment, padding: "clamp(4.5rem, 9vw, 7.5rem) 0" }}>
          <div className="container pricing-faq-grid">
            <div>
              <FieldLabel>Questions before commitment</FieldLabel>
              <h2 style={{ fontSize: "clamp(2.25rem, 4.35vw, 4.1rem)", lineHeight: 1.04, margin: "1rem 0 0" }}>
                A better choice begins with a plain answer.
              </h2>
            </div>
            <div style={{ borderTop: "1px solid rgba(196,159,83,0.3)" }}>
              {faqs.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <article key={faq.question} className="pricing-faq-item">
                    <button aria-controls={`pricing-faq-${index}`} aria-expanded={isOpen} onClick={() => setOpenFaq(isOpen ? null : index)} type="button">
                      <span>{faq.question}</span><ChevronDown size={18} aria-hidden="true" style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 160ms ease" }} />
                    </button>
                    {isOpen && <p id={`pricing-faq-${index}`}>{faq.answer}</p>}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section style={{ background: "linear-gradient(130deg, #223345, #162433)", color: C.parchment, padding: "clamp(4.5rem, 9vw, 7.5rem) 0" }}>
          <div className="container" style={{ maxWidth: "1100px" }}>
            <BeaconRouteLockup compact descriptor="Founded by Bob Burr" mutedColor="rgba(245,243,236,0.7)" textColor={C.parchment} />
            <h2 style={{ fontSize: "clamp(2.5rem, 5.2vw, 5.4rem)", lineHeight: 1.01, margin: "1.5rem 0 0", maxWidth: "860px" }}>
              Not ready for a purchase? Start free.
            </h2>
            <p style={{ color: "rgba(245,243,236,0.76)", fontSize: "1.05rem", lineHeight: 1.75, margin: "1.35rem 0 0", maxWidth: "650px" }}>Save your seat for the free January 14 home-lab webinar, or get the free weekly Beacon Brief. Both are free, and the Readiness Map is there too if you want one visible job on paper.</p>
            <Link href="/the-watch/webinar" onClick={onWebinarClick} className="pricing-primary-action" style={{ marginTop: "2rem" }}>Save your seat for the free Jan 14 webinar <ArrowRight size={16} /></Link>
          </div>
        </section>
      </main>
      <SharedFooter />
      <style>{`
        .pricing-signal-strip { align-items: center; border-bottom: 1px solid rgba(245,243,236,0.18); color: rgba(245,243,236,0.58); display: flex; font-family: var(--beacon-mono); font-size: 0.62rem; gap: 0.85rem; letter-spacing: 0.09em; padding-bottom: 0.8rem; }
        .pricing-signal-strip span:first-child { background: var(--beacon-amber); height: 1px; width: 2rem; }.pricing-signal-strip span:nth-child(2) { background: var(--beacon-teal-light); height: 1px; width: 1rem; }.pricing-signal-strip span:last-child { margin-left: auto; }
        .pricing-hero-grid, .pricing-section-heading, .pricing-signal-check-grid, .pricing-faq-grid { display: grid; gap: clamp(2rem, 7vw, 6.5rem); grid-template-columns: minmax(0, 1fr) minmax(0, 0.85fr); }.pricing-hero-grid { align-items: end; margin-top: 2.4rem; }.pricing-hero-note { border-left: 1px solid rgba(196,159,83,0.5); color: rgba(245,243,236,0.82); font-size: 1.26rem; line-height: 1.5; padding: 0.5rem 0 0.5rem 1.5rem; }.pricing-hero-note p { font-family: var(--beacon-display); margin: 1rem 0 0; }
        .pricing-section-heading { align-items: end; margin-bottom: 3rem; }.pricing-section-heading > p { color: var(--beacon-charcoal-mid); font-size: 0.97rem; line-height: 1.72; margin: 0; }.pricing-route-grid { display: grid; gap: 1px; grid-template-columns: repeat(2, minmax(0, 1fr)); }.pricing-route-card { background: #fff; border: 1px solid var(--beacon-parchment-dark); display: flex; flex-direction: column; min-height: 525px; padding: clamp(1.4rem, 2.7vw, 2.2rem); position: relative; }.pricing-route-card-featured { background: #F7F0DE; border-color: rgba(196,159,83,0.7); }.pricing-route-marker { color: var(--beacon-amber); font-family: var(--beacon-mono); font-size: 0.68rem; font-weight: 700; letter-spacing: 0.14em; margin: 0 0 2.3rem; }.pricing-route-card h3 { font-size: 2rem; margin: 0.8rem 0 0; }.pricing-route-price { color: var(--beacon-teal); font-family: var(--beacon-display); font-size: 1.5rem; font-weight: 600; line-height: 1.2; margin: 1rem 0 0; }.pricing-route-body { color: var(--beacon-charcoal-mid); font-size: 0.93rem; line-height: 1.7; margin: 1.1rem 0 0; }.pricing-route-card ul { display: grid; gap: 0.7rem; list-style: none; margin: 1.6rem 0 auto; padding: 0 0 1.6rem; }.pricing-route-card li { align-items: flex-start; color: var(--beacon-charcoal-mid); display: flex; font-size: 0.84rem; gap: 0.55rem; line-height: 1.48; }.pricing-route-card li svg { color: var(--beacon-teal); flex: 0 0 auto; margin-top: 0.1rem; }
        .pricing-primary-action { align-items: center; background: var(--beacon-amber); border: 0; color: var(--beacon-charcoal); display: inline-flex; font-family: var(--beacon-ui); font-size: 0.76rem; font-weight: 800; gap: 0.5rem; letter-spacing: 0.06em; margin-top: 1.5rem; padding: 0.95rem 1.1rem; text-decoration: none; text-transform: uppercase; }.pricing-faq-item { border-bottom: 1px solid rgba(196,159,83,0.3); }.pricing-faq-item button { align-items: center; background: transparent; border: 0; color: var(--beacon-parchment); display: flex; font-family: var(--beacon-ui); font-size: 1rem; font-weight: 750; gap: 1rem; justify-content: space-between; padding: 1.25rem 0; text-align: left; width: 100%; }.pricing-faq-item p { color: rgba(245,243,236,0.76); font-size: 0.93rem; line-height: 1.72; margin: 0; padding: 0 0 1.3rem; }
        @media (max-width: 820px) { .pricing-hero-grid, .pricing-section-heading, .pricing-signal-check-grid, .pricing-faq-grid, .pricing-route-grid { grid-template-columns: 1fr; }.pricing-signal-strip { align-items: flex-start; flex-wrap: wrap; }.pricing-signal-strip span:last-child { margin-left: 0; width: 100%; }.pricing-route-card { min-height: 0; }.pricing-hero-note { max-width: 520px; } }
      `}</style>
    </div>
  );
}
