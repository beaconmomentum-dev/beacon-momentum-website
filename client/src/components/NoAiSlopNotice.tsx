const BADGE_ALT =
  'No AI slop: red prohibition circle over the words "AI slop". Our content is written or approved by Bob Burr.';

const DISCLOSURE =
  "Written or approved by Bob Burr, every word. AI tools help with research and production, and where you see Bob on video, it's his own digital avatar speaking words he approved.";

const HREF = "/about#how-i-use-ai";

export default function NoAiSlopNotice({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const onDark = tone === "dark";
  const color = onDark ? "rgba(250,248,244,0.88)" : "#2C2416";
  const underline = onDark ? "rgba(196,159,83,0.7)" : "rgba(44,36,22,0.45)";

  return (
    <a
      href={HREF}
      className="no-ai-slop-notice"
      aria-label={`${BADGE_ALT} Read how I use AI.`}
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
        alt={BADGE_ALT}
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
        {DISCLOSURE}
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
