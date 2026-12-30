import { useLocation } from "wouter";

const BADGE_ALT_EN =
  'No AI slop: red prohibition circle over the words "AI slop". Our content is written or approved by Bob Burr.';
const BADGE_ALT_ES =
  'Sin contenido basura de IA: círculo rojo de prohibición sobre las palabras "AI slop". Todo nuestro contenido es escrito o aprobado por Bob Burr.';

const DISCLOSURE_EN =
  "Written or approved by Bob Burr, every word. AI tools help with research and production, and where you see Bob on video, it's his own digital avatar speaking words he approved.";
const DISCLOSURE_ES =
  "Escrito o aprobado por Bob Burr, palabra por palabra. Las herramientas de IA ayudan con la investigación y la producción, y donde ve a Bob en video, es su propio avatar digital diciendo palabras que él aprobó.";

export default function NoAiSlopNotice({ tone = "dark", lang }: { tone?: "dark" | "light"; lang?: "en" | "es" } = {}) {
  const [location] = useLocation();
  const onDark = tone === "dark";
  const es = lang === "es" || (lang !== "en" && (location === "/es" || location.startsWith("/es/")));
  const color = onDark ? "rgba(250,248,244,0.88)" : "#2C2416";
  const underline = onDark ? "rgba(196,159,83,0.7)" : "rgba(44,36,22,0.45)";
  const badgeAlt = es ? BADGE_ALT_ES : BADGE_ALT_EN;
  const disclosure = es ? DISCLOSURE_ES : DISCLOSURE_EN;
  const href = es ? "/es/about#how-i-use-ai" : "/about#how-i-use-ai";

  return (
    <a
      href={href}
      className="no-ai-slop-notice"
      aria-label={`${badgeAlt} ${es ? "Lea cómo uso la IA." : "Read how I use AI."}`}
      style={{
        alignItems: "center",
        color,
        display: "flex",
        gap: "0.9rem",
        margin: "0 0 1rem",
        maxWidth: "72rem",
        textDecoration: "underline",
        textDecorationColor: underline,
        textUnderlineOffset: "0.18em",
      }}
    >
      <img
        src="/no-ai-slop-badge.svg"
        alt={badgeAlt}
        width={60}
        height={60}
        style={{ flexShrink: 0, height: 60, width: 60 }}
      />
      <span className="no-ai-slop-line" style={{
        flex: "1 1 auto",
        fontFamily: "'Outfit', system-ui, sans-serif",
        fontSize: "0.84rem",
        fontWeight: 400,
        letterSpacing: "0.01em",
        lineHeight: 1.45,
        minWidth: 0,
      }}>
        {disclosure}
      </span>
      <style>{`
        .no-ai-slop-notice:focus-visible {
          outline: 3px solid #C49F53;
          outline-offset: 4px;
        }
        @media (max-width: 640px) {
          .no-ai-slop-notice {
            align-items: flex-start !important;
            flex-direction: column !important;
          }
          .no-ai-slop-notice .no-ai-slop-line {
            max-width: 100%;
            width: 100%;
          }
        }
      `}</style>
    </a>
  );
}
