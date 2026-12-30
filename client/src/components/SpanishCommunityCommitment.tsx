import { Link } from "wouter";
import {
  SPANISH_COMMUNITY_COPY,
  SPANISH_COMMUNITY_HOME_ID,
} from "@shared/spanishCommunityCopy";

type Tone = "light" | "dark" | "webinar";
type Variant = "full" | "watch" | "webinar" | "about";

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

export function BilingualHeroLine({
  children,
  tone = "dark",
}: {
  children: string;
  tone?: Tone;
}) {
  const colors = TONES[tone];
  return (
    <p
      style={{
        color: colors.muted,
        fontSize: "0.98rem",
        lineHeight: 1.65,
        margin: "1.15rem 0 0",
        maxWidth: "640px",
      }}
    >
      {children}
    </p>
  );
}

export default function SpanishCommunityCommitment({
  tone = "light",
  variant = "full",
  id = SPANISH_COMMUNITY_HOME_ID,
  offerHref,
  offerLabel,
}: {
  tone?: Tone;
  variant?: Variant;
  id?: string;
  offerHref?: string;
  offerLabel?: string;
}) {
  const colors = TONES[tone];
  const eyebrow =
    variant === "watch"
      ? SPANISH_COMMUNITY_COPY.watchEyebrow
      : variant === "about"
        ? SPANISH_COMMUNITY_COPY.aboutEyebrow
        : SPANISH_COMMUNITY_COPY.homepageEyebrow;
  const title =
    variant === "watch"
      ? SPANISH_COMMUNITY_COPY.watchTitle
      : variant === "about"
        ? SPANISH_COMMUNITY_COPY.aboutTitle
        : SPANISH_COMMUNITY_COPY.homepageTitle;
  const englishBody =
    variant === "watch"
      ? SPANISH_COMMUNITY_COPY.watchEnglish
      : variant === "webinar"
        ? SPANISH_COMMUNITY_COPY.webinarEnglish
        : variant === "about"
          ? SPANISH_COMMUNITY_COPY.aboutEnglish
          : SPANISH_COMMUNITY_COPY.homepageEnglish;
  const spanishBody =
    variant === "watch"
      ? SPANISH_COMMUNITY_COPY.watchSpanish
      : variant === "webinar"
        ? SPANISH_COMMUNITY_COPY.webinarSpanish
        : variant === "about"
          ? SPANISH_COMMUNITY_COPY.aboutSpanish
          : SPANISH_COMMUNITY_COPY.homepageSpanish;
  const status =
    variant === "watch"
      ? SPANISH_COMMUNITY_COPY.watchStatus
      : variant === "full"
        ? SPANISH_COMMUNITY_COPY.homepageStatus
        : null;
  const statusLink =
    variant === "watch"
      ? SPANISH_COMMUNITY_COPY.watchStatusLink
      : SPANISH_COMMUNITY_COPY.homepageStatusLink;
  const statusLinkSpanish =
    variant === "watch"
      ? SPANISH_COMMUNITY_COPY.watchStatusLinkSpanish
      : SPANISH_COMMUNITY_COPY.homepageStatusLinkSpanish;
  const statusSpanish =
    variant === "watch"
      ? SPANISH_COMMUNITY_COPY.watchStatusSpanish
      : variant === "full"
        ? SPANISH_COMMUNITY_COPY.homepageStatusSpanish
        : null;

  if (variant === "webinar") {
    return (
      <aside
        aria-label="English and Spanish welcome"
        data-spanish-community="webinar"
        id={id}
        style={{
          borderTop: `1px solid ${colors.border}`,
          color: colors.color,
          marginTop: "1.75rem",
          paddingTop: "1.15rem",
        }}
      >
        <p style={{ color: colors.muted, fontSize: "0.95rem", lineHeight: 1.65, margin: 0 }}>
          {englishBody}{" "}
          <Link href={SPANISH_COMMUNITY_COPY.spanishWebinarHref} style={{ color: colors.accent, textDecoration: "underline" }}>
            {SPANISH_COMMUNITY_COPY.webinarLinkLabel}
          </Link>
        </p>
        <p lang="es" style={{ color: colors.color, fontSize: "0.95rem", lineHeight: 1.65, margin: "0.55rem 0 0" }}>
          {spanishBody}{" "}
          <Link href={SPANISH_COMMUNITY_COPY.spanishWebinarHref} lang="es" style={{ color: colors.accent, textDecoration: "underline" }}>
            {SPANISH_COMMUNITY_COPY.webinarLinkLabel}
          </Link>
        </p>
      </aside>
    );
  }

  return (
    <section
      aria-labelledby={`${id}-heading`}
      data-spanish-community={variant}
      id={id}
      style={{
        background: colors.background,
        borderTop: `1px solid ${colors.border}`,
        color: colors.color,
        padding: "clamp(3.5rem, 8vw, 6.5rem) 0",
      }}
    >
      <div className="container">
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
          {eyebrow}
        </p>
        <h2
          id={`${id}-heading`}
          style={{
            fontFamily: "var(--beacon-display)",
            fontSize: "clamp(2.1rem, 4.4vw, 3.6rem)",
            fontWeight: 600,
            lineHeight: 1.08,
            margin: "0.9rem 0 0",
            maxWidth: "780px",
          }}
        >
          {title}
        </h2>
        <p style={{ color: colors.muted, fontSize: "1.05rem", lineHeight: 1.75, margin: "1.2rem 0 0", maxWidth: "720px" }}>
          {englishBody}
        </p>
        <p lang="es" style={{ color: colors.color, fontSize: "1.02rem", lineHeight: 1.75, margin: "1rem 0 0", maxWidth: "720px" }}>
          {spanishBody}
        </p>
        {status && (
          <p style={{ color: colors.muted, fontSize: "0.98rem", lineHeight: 1.7, margin: "1rem 0 0", maxWidth: "720px" }}>
            {status}{" "}
            <span lang="es">{statusSpanish}</span>{" "}
            <Link href={SPANISH_COMMUNITY_COPY.spanishWebinarHref} style={{ color: colors.accent, textDecoration: "underline" }}>
              {statusLink}
            </Link>{" "}
            <span lang="es">
              (
              <Link href={SPANISH_COMMUNITY_COPY.spanishWebinarHref} lang="es" style={{ color: colors.accent, textDecoration: "underline" }}>
                {statusLinkSpanish}
              </Link>
              )
            </span>
          </p>
        )}
        {offerHref && offerLabel && (
          <p style={{ margin: "1.35rem 0 0" }}>
            <Link
              href={offerHref}
              style={{
                background: colors.accent,
                color: tone === "light" ? "#F5F3EC" : "#162433",
                display: "inline-block",
                fontFamily: "var(--beacon-ui)",
                fontSize: "0.76rem",
                fontWeight: 800,
                letterSpacing: "0.06em",
                padding: "0.9rem 1.15rem",
                textDecoration: "none",
                textTransform: "uppercase",
              }}
            >
              {offerLabel}
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
