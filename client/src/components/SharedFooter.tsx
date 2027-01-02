/**
 * SharedFooter — Beacon Momentum
 * Design: Deep Water Editorial / Quiet Authority
 * Consistent footer used across ALL pages.
 */
import { Link, useLocation } from "wouter";
import NoAiSlopNotice from "@/components/NoAiSlopNotice";
import { BEACON_BUSINESS_LINE } from "@shared/businessIdentity";
import { SPANISH_COMMUNITY_COPY, SPANISH_COMMUNITY_HOME_HREF } from "@shared/spanishCommunityCopy";

const COMPANY_LINE = BEACON_BUSINESS_LINE;
const COMPANY_NAME = "Beacon Momentum LLC";

export default function SharedFooter({ lang }: { lang?: "en" | "es" } = {}) {
  const [location] = useLocation();
  const es = lang === "es" || (lang !== "en" && (location === "/es" || location.startsWith("/es/")));
  const year = new Date().getFullYear();

  const START_HERE = es
    ? [
        { label: "The Watch", href: "/es/the-watch" },
        { label: "The Readiness Map (en inglés)", href: "/ReadinessMap" },
        { label: "The Signal (en inglés)", href: "/signal" },
        { label: "Recursos públicos (en inglés)", href: "/resources" },
      ]
    : [
        { label: "The Watch", href: "/the-watch" },
        { label: "Free Webinar", href: "/the-watch/webinar" },
        { label: "The Readiness Map", href: "/ReadinessMap" },
        { label: "The Signal", href: "/signal" },
        { label: "Resources", href: "/resources" },
      ];

  const ABOUT_AND_PRACTICE = es
    ? [
        { label: "Acerca de Beacon Momentum", href: "/es/about" },
        { label: "Cómo funciona Beacon (en inglés)", href: "/how-beacon-works" },
        { label: "Detalles de la membresía de The Watch", href: "/es/the-watch" },
        { label: "Membresía y precios públicos (en inglés)", href: "/pricing" },
        { label: "Canal de YouTube (en inglés)", href: "https://www.youtube.com/@BeaconMomentum", external: true },
      ]
    : [
        { label: "About Beacon Momentum", href: "/about" },
        { label: "How Beacon Works", href: "/how-beacon-works" },
        { label: "The Watch membership details", href: "/the-watch" },
        { label: "Membership and public pricing", href: "/pricing" },
        { label: "YouTube Channel", href: "https://www.youtube.com/@BeaconMomentum", external: true },
      ];

  const CONTINUE_INTENTIONALLY = es
    ? [
        {
          label: "Beacon Community — Membresía, aprendizaje y soporte para miembros",
          sublabel: "The Watch es la membresía anual. Inscríbase en beaconmomentum.com/es/the-watch; los miembros inician sesión en Beacon Community.",
          href: "https://beaconcommunity.net",
          external: true,
        },
        {
          label: "Beacon Labs — Sistemas y diagnósticos B2B (en inglés)",
          sublabel: "Para organizaciones que buscan un Signal Check con consentimiento o trabajo acotado de sistemas.",
          href: "https://beaconlabs.ai",
          external: true,
        },
        {
          label: "Beacon Trading — Educación y práctica de trading (en inglés)",
          sublabel: "Educación y práctica con datos históricos reales del mercado. Sin corretaje, sin operaciones y sin dinero de clientes.",
          href: "https://beacontrading.ai",
          external: true,
        },
        {
          label: "Digital Grandpa — Legado, sabiduría y dirección compasiva (en inglés)",
          sublabel: "Una propiedad independiente de legado con historias y recursos humanos y esperanzadores.",
          href: "https://digitalgrandpa.org",
          external: true,
        },
        {
          label: "Trusted Internet Marketing — Programa de socios",
          sublabel: "Programa de socios del webinar de The Watch: $150, $225 o $300 en la primera compra, con retención de 30 días, más un bono opcional de hasta 20%.",
          href: "https://trustedinternetmarketing.com/es/partners",
          external: true,
        },
      ]
    : [
        {
          label: "Beacon Community — Membership, learning, and member support",
          sublabel: "The Watch is the annual membership. Enroll at beaconmomentum.com/the-watch; members sign in at Beacon Community.",
          href: "https://beaconcommunity.net",
          external: true,
        },
        {
          label: "Beacon Labs — B2B systems and diagnostics",
          sublabel: "For organizations seeking a consented Signal Check or scoped systems work.",
          href: "https://beaconlabs.ai",
          external: true,
        },
        {
          label: "Beacon Trading — trading education and practice",
          sublabel: "Education and practice on real historical market data. No brokerage, no trades, no customer money.",
          href: "https://beacontrading.ai",
          external: true,
        },
        {
          label: "Digital Grandpa — Legacy, wisdom, and compassionate direction",
          sublabel: "A separate legacy property for hopeful, human-scale stories and resources.",
          href: "https://digitalgrandpa.org",
          external: true,
        },
        {
          label: "Trusted Internet Marketing — partner program",
          sublabel: "Watch webinar partner program: $150, $225, or $300 on the first purchase, with a 30-day hold, plus an optional bonus of up to 20%.",
          href: "https://trustedinternetmarketing.com/partners",
          external: true,
        },
      ];

  const policyHref = (href: string) => (es && (href === "/privacy" || href === "/terms" || href === "/refund") ? "/es" + href : href);
  const SUPPORT_AND_POLICIES = es
    ? [
        { label: "Soporte", href: "mailto:support@beaconmomentum.com" },
        { label: "Privacidad", href: policyHref("/privacy") },
        { label: "Términos de uso", href: policyHref("/terms") },
        { label: "Política de reembolsos y cancelación", href: policyHref("/refund") },
        { label: "Información de la membresía de The Watch", href: "/es/the-watch" },
        { label: "Límite de educación y práctica (en inglés)", href: "/disclaimer" },
        { label: "Accesibilidad", href: "mailto:support@beaconmomentum.com?subject=Accessibility%20request" },
      ]
    : [
        { label: "Support", href: "mailto:support@beaconmomentum.com" },
        { label: "Privacy", href: "/privacy" },
        { label: "Terms of Use", href: "/terms" },
        { label: "Refund & cancellation policy", href: "/refund" },
        { label: "The Watch membership information", href: "/the-watch" },
        { label: "Education & practice boundary", href: "/disclaimer" },
        { label: "Accessibility", href: "mailto:support@beaconmomentum.com?subject=Accessibility%20request" },
      ];

  const colStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "0",
  };

  const colHeadStyle: React.CSSProperties = {
    fontFamily: "'Outfit', system-ui, sans-serif",
    fontWeight: 500, fontSize: "0.68rem",
    letterSpacing: "0.16em", textTransform: "uppercase",
    color: "rgba(250,248,244,0.35)",
    marginBottom: "1rem",
  };

  const linkStyle: React.CSSProperties = {
    fontFamily: "'Lora', Georgia, serif",
    fontWeight: 400, fontSize: "0.85rem",
    color: "rgba(250,248,244,0.5)",
    textDecoration: "none",
    marginBottom: "0.5rem",
    display: "block",
    transition: "color 0.18s",
  };

  const sublabelStyle: React.CSSProperties = {
    fontFamily: "'Outfit', system-ui, sans-serif",
    fontWeight: 300, fontSize: "0.7rem",
    color: "rgba(250,248,244,0.22)",
    letterSpacing: "0.03em",
    display: "block",
    marginTop: "-0.25rem",
    marginBottom: "0.5rem",
  };

  function NavLink({ href, label, sublabel, external }: { href: string; label: string; sublabel?: string; external?: boolean }) {
    const hoverEnter = (e: React.MouseEvent<HTMLAnchorElement>) => (e.currentTarget.querySelector(".link-label")! as HTMLElement).style.color = "#FAF8F4";
    const hoverLeave = (e: React.MouseEvent<HTMLAnchorElement>) => (e.currentTarget.querySelector(".link-label")! as HTMLElement).style.color = "rgba(250,248,244,0.5)";

    const inner = (
      <>
        <span className="link-label" style={linkStyle}>{label}</span>
        {sublabel && <span style={sublabelStyle}>{sublabel}</span>}
      </>
    );

    if (external || href.startsWith("mailto:")) {
      return (
        <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}
          style={{ textDecoration: "none", display: "flex", flexDirection: "column", justifyContent: "center", minHeight: "44px" }}
          onMouseEnter={hoverEnter} onMouseLeave={hoverLeave}>
          {inner}
        </a>
      );
    }
    return (
      <Link href={href}
        style={{ textDecoration: "none", display: "flex", flexDirection: "column", justifyContent: "center", minHeight: "44px" }}
        onMouseEnter={hoverEnter} onMouseLeave={hoverLeave}>
        {inner}
      </Link>
    );
  }

  return (
    <footer style={{ background: "var(--beacon-charcoal)", paddingTop: "5rem", paddingBottom: "2.5rem" }}>
      <div className="container">
        <div style={{ marginBottom: "3.5rem", paddingBottom: "3rem", borderBottom: "1px solid rgba(250,248,244,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.35rem" }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Beacon Momentum" style={{ width: "3rem", height: "3rem", flexShrink: 0 }}>
              <rect width="64" height="64" rx="12" fill="#0D1D29"/>
              <g fill="none" stroke="#F7F1E5" strokeWidth="3.25" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 19.5 14.5 16" opacity=".72"/>
                <path d="M43 19.5 49.5 16" opacity=".72"/>
                <path d="M21 23.5h-7" opacity=".48"/>
                <path d="M43 23.5h7" opacity=".48"/>
                <path d="m24 18 8-6 8 6Z"/>
                <rect x="25" y="18" width="14" height="8" rx="1"/>
                <path d="M23 26h18"/>
                <path d="M24 26v3M40 26v3"/>
                <path d="m25 29-3 22h20l-3-22Z"/>
                <path d="M23 40h18" opacity=".58"/>
                <path d="M30 51v-5q2-2 4 0v5"/>
                <path d="M12 54q4-2 8 0t8 0 8 0 8 0 8 0 8 0" opacity=".6"/>
              </g>
              <circle cx="32" cy="22" r="2.2" fill="#E9BC52"/>
            </svg>
            <div>
              <div style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontWeight: 600, fontSize: "1.25rem",
                color: "#FAF8F4", letterSpacing: "-0.01em",
                lineHeight: 1.1,
              }}>Beacon Momentum</div>
              <div style={{
                fontFamily: "'Outfit', system-ui, sans-serif",
                fontWeight: 300, fontSize: "0.72rem",
                color: "rgba(250,248,244,0.3)",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}>LLC</div>
            </div>
          </div>
          <p style={{
            fontFamily: "'Lora', Georgia, serif",
            fontWeight: 400, fontSize: "1rem",
            color: "rgba(250,248,244,0.72)",
            lineHeight: 1.6,
            maxWidth: "560px",
            marginTop: "0.75rem",
          }}>
            {es
              ? "La práctica de Bob Burr para personas y organizaciones en transición: utilice la IA donde sea útil y mantenga su propio criterio."
              : "Bob Burr’s practice for people and organizations in transition: use AI where it helps, and keep your own judgment."}
          </p>
          <p style={{
            fontFamily: "'Lora', Georgia, serif",
            fontWeight: 400, fontSize: "0.95rem",
            color: "rgba(250,248,244,0.72)",
            lineHeight: 1.6,
            maxWidth: "560px",
            marginTop: "0.75rem",
          }}>
            <a href={es ? "/es" : SPANISH_COMMUNITY_HOME_HREF} style={{ color: "rgba(250,248,244,0.72)", textDecoration: "underline", textUnderlineOffset: "0.2rem" }}>
              {SPANISH_COMMUNITY_COPY.footerLine}
            </a>
          </p>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: "2.5rem",
          marginBottom: "3.5rem",
        }}>
          <div style={colStyle}>
            <div style={colHeadStyle}>{es ? "Empiece aquí" : "Start here"}</div>
            {START_HERE.map((item) => <NavLink key={item.href} {...item} />)}
          </div>
          <div style={colStyle}>
            <div style={colHeadStyle}>{es ? "Acerca de y práctica" : "About & practice"}</div>
            {ABOUT_AND_PRACTICE.map((item) => <NavLink key={item.href} {...item} />)}
          </div>
          <div style={colStyle}>
            <div style={colHeadStyle}>{es ? "Continúe con intención" : "Continue intentionally"}</div>
            {CONTINUE_INTENTIONALLY.map((item) => <NavLink key={item.href} {...item} />)}
          </div>
          <div style={colStyle}>
            <div style={colHeadStyle}>{es ? "Soporte y políticas" : "Support & policies"}</div>
            {SUPPORT_AND_POLICIES.map((item) => <NavLink key={item.href} {...item} />)}
          </div>
        </div>

        <div style={{ borderTop: "1px solid rgba(250,248,244,0.08)", paddingTop: "2rem" }}>
          <NoAiSlopNotice />
          <p style={{
            fontFamily: "'Outfit', system-ui, sans-serif",
            fontWeight: 300, fontSize: "0.75rem",
            color: "rgba(250,248,244,0.35)",
            marginTop: "0.75rem",
            lineHeight: 1.6,
          }}>
            © {year} <a href="https://beaconmomentum.com/" style={{ color: "inherit", textDecoration: "none" }}>{COMPANY_NAME}</a>{es ? " es una empresa de Wyoming dirigida por Bob Burr desde su laboratorio de IA en casa en Cheshire, Massachusetts. Sus sitios son Beacon Momentum, Digital Grandpa y Trusted Internet Marketing" : COMPANY_LINE.slice(COMPANY_NAME.length).replace(/\.$/, "")}. {es ? "Todos los derechos reservados." : "All rights reserved."}
          </p>
        </div>
      </div>
    </footer>
  );
}
