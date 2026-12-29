import { Link } from "wouter";
import {
  SPANISH_COMMUNITY_COPY,
  SPANISH_COMMUNITY_HOME_HREF,
  SPANISH_COMMUNITY_HOME_ID,
} from "@shared/spanishCommunityCopy";

type Tone = "light" | "dark" | "webinar";
type Variant = "full" | "watch" | "webinar" | "about" | "signpost";

const TONES: Record<
  Tone,
  {
    background: string;
    color: string;
    muted: string;
    accent: string;
    border: string;
  }
> = {
  light: {
    background: "var(--beacon-parchment)",
    color: "var(--beacon-charcoal)",
    muted: "rgba(22,36,51,0.78)",
    accent: "var(--beacon-teal)",
    border: "rgba(22,36,51,0.12)",
  },
  dark: {
    background: "linear-gradient(135deg, #162433, #223345)",
    color: "var(--beacon-parchment)",
    muted: "rgba(245,243,236,0.78)",
    accent: "var(--beacon-amber)",
    border: "rgba(196,159,83,0.28)",
  },
  webinar: {
    background: "#0D263B",
    color: "#F7F1E5",
    muted: "rgba(247,241,229,0.78)",
    accent: "#D4A94D",
    border: "rgba(212,169,77,0.28)",
  },
};

export function SpanishSignpost({
  tone = "dark",
  href = SPANISH_COMMUNITY_HOME_HREF,
}: {
  tone?: Tone;
  href?: string;
}) {
  const colors = TONES[tone];
  return (
    <a
      href={href}
      style={{
        borderBottom: `1px solid ${colors.border}`,
        color: colors.muted,
        display: "inline-block",
        fontSize: "0.95rem",
        lineHeight: 1.65,
        margin: "1.15rem 0 0",
        maxWidth: "640px",
        paddingBottom: "0.15rem",
        textDecoration: "none",
      }}
    >
      <span lang="es">{SPANISH_COMMUNITY_COPY.spanishSignpost}</span>
    </a>
  );
}

export default function SpanishCommunityCommitment({
  tone = "light",
  variant = "full",
  id = SPANISH_COMMUNITY_HOME_ID,
}: {
  tone?: Tone;
  variant?: Variant;
  id?: string;
}) {
  const colors = TONES[tone];
  const englishBody =
    variant === "watch"
      ? SPANISH_COMMUNITY_COPY.englishWatch
      : variant === "webinar"
        ? SPANISH_COMMUNITY_COPY.englishWebinar
        : variant === "about"
          ? SPANISH_COMMUNITY_COPY.englishAbout
          : SPANISH_COMMUNITY_COPY.englishLead;
  const spanishBody =
    variant === "watch"
      ? `${SPANISH_COMMUNITY_COPY.spanishSignpost} ${SPANISH_COMMUNITY_COPY.spanishWatch}`
      : variant === "webinar"
        ? `${SPANISH_COMMUNITY_COPY.spanishSignpost} ${SPANISH_COMMUNITY_COPY.spanishWebinar}`
        : SPANISH_COMMUNITY_COPY.spanishSignpost;

  if (variant === "signpost") {
    return <SpanishSignpost tone={tone} />;
  }

  return (
    <section
      aria-labelledby={`${id}-heading`}
      data-spanish-community={variant}
      id={id}
      style={{
        background: colors.background,
        border: variant === "webinar" ? `1px solid ${colors.border}` : undefined,
        borderTop: variant === "webinar" ? undefined : `1px solid ${colors.border}`,
        color: colors.color,
        marginTop: variant === "webinar" ? "1.35rem" : undefined,
        padding: variant === "webinar" ? "1.35rem 1.25rem" : "clamp(3.5rem, 8vw, 6.5rem) 0",
      }}
    >
      <div className={variant === "webinar" ? undefined : "container"} style={variant === "webinar" ? { maxWidth: "860px", margin: "0 auto" } : undefined}>
        <p
          style={{
            color: colors.accent,
            fontFamily: "var(--beacon-mono)",
            fontSize: "0.68rem",
            fontWeight: 700,
            letterSpacing: "0.14em",
            margin: 0,
            textTransform: "uppercase",
          }}
        >
          {SPANISH_COMMUNITY_COPY.eyebrow}
        </p>
        <h2
          id={`${id}-heading`}
          style={{
            fontFamily: "var(--beacon-display)",
            fontSize: variant === "webinar" ? "clamp(1.45rem, 3vw, 1.9rem)" : "clamp(2.1rem, 4.4vw, 3.6rem)",
            fontWeight: 600,
            lineHeight: 1.08,
            margin: "0.9rem 0 0",
            maxWidth: "780px",
          }}
        >
          {SPANISH_COMMUNITY_COPY.title}
        </h2>
        <p style={{ color: colors.muted, fontSize: "1.05rem", lineHeight: 1.75, margin: "1.2rem 0 0", maxWidth: "720px" }}>
          {englishBody}
        </p>
        <p lang="es" style={{ color: colors.color, fontSize: "1.02rem", lineHeight: 1.75, margin: "1rem 0 0", maxWidth: "720px" }}>
          {spanishBody}
        </p>
        {variant !== "webinar" && variant !== "full" && (
          <p style={{ margin: "1.15rem 0 0" }}>
            <Link
              href={SPANISH_COMMUNITY_HOME_HREF}
              style={{
                borderBottom: `1px solid ${colors.border}`,
                color: colors.color,
                fontSize: "0.9rem",
                textDecoration: "none",
              }}
            >
              See the English and Spanish commitment
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
