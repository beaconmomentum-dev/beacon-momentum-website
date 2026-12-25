import type { RelatedOffer } from "@shared/seoCatalog";
import { getSignalArticle } from "@shared/seoCatalog";

const OFFERS: Record<
  Exclude<RelatedOffer, null>,
  { eyebrow: string; heading: string; body: string; href: string; cta: string; external?: boolean }
> = {
  "signal-check": {
    eyebrow: "A written next step",
    heading: "Full Signal Check — $49",
    body: "If this article is about a website, search, or AI visibility, the Full Signal Check is a one-time written audit of what a visitor or crawler can actually find.",
    href: "https://beaconlabs.ai/signal-check/full",
    cta: "See the $49 Full Signal Check",
    external: true,
  },
  "home-lab": {
    eyebrow: "A practical business step",
    heading: "Home-Lab Pack or the January 14 webinar",
    body: "If this article is about building a small business, start with the free January 14 home-lab webinar. The Home-Lab Pack is the optional starter that follows it.",
    href: "/home-lab-webinar",
    cta: "See the free Jan 14 webinar",
  },
  "working-session": {
    eyebrow: "For an organization",
    heading: "Signal Check Working Session",
    body: "If this article is about a team or organization, the Working Session is a written 30/60/90 look at the website and the next operating move.",
    href: "https://beaconlabs.ai/working-session/",
    cta: "See the Working Session",
    external: true,
  },
};

export default function SignalRelatedOffer({ articleId }: { articleId: string }) {
  const article = getSignalArticle(articleId);
  const offerKey = article?.relatedOffer;
  if (!offerKey) return null;
  const offer = OFFERS[offerKey];
  const extra =
    offerKey === "home-lab" ? (
      <p style={{ margin: "0.85rem 0 0" }}>
        <a href="/home-lab-pack" style={{ color: "#E9BC52" }}>
          Home-Lab Pack: Lab Starter $1,197 or Lab and Plan $1,597
        </a>
      </p>
    ) : null;

  return (
    <aside
      data-related-offer={offerKey}
      style={{
        marginTop: "2.5rem",
        padding: "1.5rem 1.4rem",
        border: "1px solid rgba(233,188,82,0.28)",
        background: "rgba(233,188,82,0.06)",
      }}
    >
      <p
        style={{
          margin: 0,
          fontFamily: "'Outfit', system-ui, sans-serif",
          fontSize: "0.68rem",
          fontWeight: 700,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color: "#E9BC52",
        }}
      >
        {offer.eyebrow}
      </p>
      <h2
        style={{
          margin: "0.55rem 0 0",
          fontFamily: "'Cormorant Garamond', Georgia, serif",
          fontSize: "1.45rem",
          color: "#FAF8F4",
        }}
      >
        {offer.heading}
      </h2>
      <p
        style={{
          margin: "0.7rem 0 0",
          fontFamily: "'Lora', Georgia, serif",
          color: "rgba(250,248,244,0.78)",
          lineHeight: 1.7,
        }}
      >
        {offer.body}
      </p>
      <p style={{ margin: "1rem 0 0" }}>
        <a
          href={offer.href}
          {...(offer.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          style={{ color: "#E9BC52", fontWeight: 700 }}
        >
          {offer.cta}
        </a>
      </p>
      {extra}
    </aside>
  );
}
