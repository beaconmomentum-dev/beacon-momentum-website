import { useState, type CSSProperties, type FormEvent } from "react";
import { Check, Download, LoaderCircle } from "lucide-react";
import SharedFooter from "@/components/SharedFooter";
import SharedNav from "@/components/SharedNav";
import { usePageMeta } from "@/hooks/usePageMeta";
import {
  BRIEFING_ATTRIBUTION,
  BRIEFING_DOWNLOADS,
  BRIEFING_UPDATES_LABEL,
  briefingDeliveryConfirmation,
  type BriefingSlug,
} from "@shared/briefingDownloads";

const C = {
  deep: "#17353c",
  deepest: "#0d262e",
  amber: "#d5b778",
  parchment: "#f5f1e8",
  ink: "#253537",
  muted: "#5d6664",
  rule: "#d8d0bf",
  white: "#ffffff",
};

type FormStatus = "idle" | "submitting" | "success" | "error";

export function OutagePlanPage() {
  return <BriefingDownloadPage slug="outage-plan" />;
}

export function DefineYourFreedomPage() {
  return <BriefingDownloadPage slug="define-your-freedom" />;
}

export default function BriefingDownloadPage({ slug }: { slug: BriefingSlug }) {
  const download = BRIEFING_DOWNLOADS[slug];
  usePageMeta({
    title: download.title,
    description: download.description,
    url: download.pagePath,
  });

  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [updates, setUpdates] = useState(false);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [emailed, setEmailed] = useState(false);
  const [error, setError] = useState("");
  const confirmation = briefingDeliveryConfirmation(download.title, emailed);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) {
      setStatus("error");
      setEmailed(false);
      setError(`Enter an email address so ${download.title} can be delivered.`);
      return;
    }

    setStatus("submitting");
    setEmailed(false);
    setError("");
    try {
      const response = await fetch("/api/readiness-map/briefing-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          download: slug,
          email: email.trim(),
          firstName: firstName.trim() || undefined,
          updates,
        }),
      });
      const body = (await response.json().catch(() => null)) as {
        ok?: boolean;
        emailed?: boolean;
        message?: string;
        downloadUrl?: string;
      } | null;
      if (!response.ok || body?.ok !== true || body.emailed !== true) {
        throw new Error(
          body?.message || "The download could not be sent right now.",
        );
      }
      setEmailed(true);
      setStatus("success");
    } catch (requestError) {
      setEmailed(false);
      setStatus("error");
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The download could not be sent right now. Please try again shortly or contact support@beaconmomentum.com.",
      );
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: C.parchment, color: C.ink }}>
      <SharedNav />
      <main id="main-content">
        <section
          style={{
            borderBottom: `1px solid ${C.rule}`,
            padding: "clamp(3.7rem, 8vw, 7rem) 0 clamp(3.8rem, 7vw, 6rem)",
          }}
        >
          <div className="container briefing-hero-grid" style={heroGrid}>
            <div style={{ maxWidth: "680px" }}>
              <p style={kicker}>{download.eyebrow}</p>
              <h1 style={titleStyle}>{download.headline}</h1>
              <div style={ledeStyle}>
                {download.lede.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>

            <section aria-labelledby={`${slug}-form-heading`} style={formCard}>
              {status === "success" ? (
                <div role="status" aria-live="polite">
                  <Check aria-hidden="true" size={28} color={C.amber} />
                  <h2 id={`${slug}-form-heading`} style={formHeading}>
                    {download.successHeading}
                  </h2>
                  {confirmation ? <p style={formBody}>{confirmation}</p> : null}
                  <a href={download.downloadPath} style={primaryButtonStyle}>
                    <Download size={16} /> Download the PDF
                  </a>
                  <p style={formNote}>
                    If the message does not arrive, contact{" "}
                    <a
                      href="mailto:support@beaconmomentum.com"
                      style={{ color: C.amber }}
                    >
                      support@beaconmomentum.com
                    </a>
                    .
                  </p>
                </div>
              ) : (
                <form onSubmit={submit} noValidate>
                  <h2 id={`${slug}-form-heading`} style={formHeading}>
                    {download.formHeading}
                  </h2>
                  <div style={{ marginTop: "1.65rem" }}>
                    <label htmlFor={`${slug}-first-name`} style={labelStyle}>
                      First name <span style={optionalMark}>(optional)</span>
                    </label>
                    <input
                      id={`${slug}-first-name`}
                      name="firstName"
                      autoComplete="given-name"
                      value={firstName}
                      onChange={(event) => setFirstName(event.target.value)}
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ marginTop: "1rem" }}>
                    <label htmlFor={`${slug}-email`} style={labelStyle}>
                      Email address{" "}
                      <span aria-hidden="true" style={{ color: C.amber }}>
                        *
                      </span>
                    </label>
                    <input
                      id={`${slug}-email`}
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      aria-describedby={`${slug}-notice ${slug}-error`}
                      style={inputStyle}
                    />
                  </div>
                  <p id={`${slug}-notice`} style={noticeStyle}>
                    We will use your email to send this download. Read the{" "}
                    <a href="/privacy" style={{ color: C.amber }}>
                      Privacy Policy
                    </a>{" "}
                    before submitting.
                  </p>
                  <label className="briefing-consent" style={consentStyle}>
                    <input
                      type="checkbox"
                      checked={updates}
                      onChange={(event) => setUpdates(event.target.checked)}
                      style={checkboxStyle}
                    />
                    <span>{BRIEFING_UPDATES_LABEL}</span>
                  </label>
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    style={{
                      ...primaryButtonStyle,
                      width: "100%",
                      justifyContent: "center",
                      border: 0,
                      cursor: status === "submitting" ? "wait" : "pointer",
                      opacity: status === "submitting" ? 0.72 : 1,
                    }}
                  >
                    {status === "submitting" ? (
                      <>
                        <LoaderCircle size={16} className="animate-spin" />{" "}
                        {download.sendingLabel}
                      </>
                    ) : (
                      download.submitLabel
                    )}
                  </button>
                  {status === "error" && (
                    <p id={`${slug}-error`} role="alert" style={errorStyle}>
                      {error}
                    </p>
                  )}
                  <p style={finePrint}>
                    A printable PDF. No membership is created by this request.
                  </p>
                </form>
              )}
            </section>
          </div>
        </section>

        <section
          style={{ background: C.white, padding: "clamp(3.6rem, 7vw, 6rem) 0" }}
        >
          <div className="container" style={{ maxWidth: "1120px" }}>
            <p style={eyebrowStyle}>What you will do</p>
            <h2 style={headingStyle}>{download.title}</h2>
            <div className="briefing-point-grid" style={pointGrid}>
              {download.points.map((point, index) => (
                <article key={point.title} style={pointCard}>
                  <p style={pointNumber}>
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 style={pointTitle}>{point.title}</h3>
                  <p style={pointText}>{point.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section style={{ padding: "clamp(3.6rem, 7vw, 6rem) 0" }}>
          <div className="container" style={{ maxWidth: "760px" }}>
            <p style={eyebrowStyle}>A clear boundary</p>
            <h2 style={headingStyle}>What this is not</h2>
            <ul style={listStyle}>
              {download.boundaries.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <p style={attributionStyle}>{BRIEFING_ATTRIBUTION}</p>
      </main>
      <SharedFooter />
      <style>{`@media (max-width: 780px) {.briefing-hero-grid,.briefing-point-grid { grid-template-columns: 1fr !important; }} input:focus-visible, a:focus-visible, button:focus-visible { outline: 3px solid ${C.amber}; outline-offset: 3px; }`}</style>
    </div>
  );
}

const heroGrid: CSSProperties = {
  maxWidth: "1120px",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) minmax(320px, 0.78fr)",
  alignItems: "start",
  gap: "clamp(2rem, 6vw, 6rem)",
};
const kicker: CSSProperties = {
  margin: 0,
  color: C.amber,
  fontFamily: "'Outfit', system-ui, sans-serif",
  fontSize: "0.72rem",
  fontWeight: 700,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
};
const titleStyle: CSSProperties = {
  margin: "1.05rem 0 1.2rem",
  color: C.deep,
  fontFamily: "'Cormorant Garamond', Georgia, serif",
  fontSize: "clamp(3rem, 6vw, 5.15rem)",
  fontWeight: 650,
  letterSpacing: "-0.042em",
  lineHeight: 0.96,
};
const ledeStyle: CSSProperties = {
  maxWidth: "650px",
  color: C.muted,
  fontFamily: "'Lora', Georgia, serif",
  fontSize: "1.03rem",
  lineHeight: 1.82,
};
const formCard: CSSProperties = {
  background: C.deep,
  color: "#f9f7f1",
  padding: "clamp(1.5rem, 4vw, 2.35rem)",
  boxShadow: "0 18px 42px rgba(24, 49, 55, 0.13)",
};
const formHeading: CSSProperties = {
  margin: "1rem 0 0.65rem",
  fontFamily: "'Cormorant Garamond', Georgia, serif",
  fontSize: "2.15rem",
  fontWeight: 650,
  lineHeight: 1.05,
};
const formBody: CSSProperties = {
  margin: 0,
  color: "rgba(249,247,241,0.78)",
  fontFamily: "'Lora', Georgia, serif",
  fontSize: "0.97rem",
  lineHeight: 1.7,
};
const formNote: CSSProperties = {
  margin: "1rem 0 0",
  color: "rgba(249,247,241,0.7)",
  fontFamily: "'Lora', Georgia, serif",
  fontSize: "0.84rem",
  lineHeight: 1.6,
};
const labelStyle: CSSProperties = {
  color: "rgba(249,247,241,0.88)",
  display: "block",
  fontFamily: "'Outfit', system-ui, sans-serif",
  fontSize: "0.7rem",
  fontWeight: 700,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
};
const optionalMark: CSSProperties = {
  color: "rgba(249,247,241,0.65)",
  fontWeight: 400,
  textTransform: "none",
};
const inputStyle: CSSProperties = {
  boxSizing: "border-box",
  width: "100%",
  marginTop: "0.45rem",
  border: "1px solid rgba(249,247,241,0.38)",
  borderRadius: 0,
  background: "rgba(255,255,255,0.06)",
  color: "#fff",
  fontFamily: "'Lora', Georgia, serif",
  fontSize: "1rem",
  lineHeight: 1.2,
  padding: "0.8rem 0.88rem",
};
const noticeStyle: CSSProperties = {
  margin: "1.15rem 0 0",
  color: "rgba(249,247,241,0.74)",
  fontFamily: "'Lora', Georgia, serif",
  fontSize: "0.83rem",
  lineHeight: 1.62,
};
const consentStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  gap: "0.7rem",
  marginTop: "1.25rem",
  color: "rgba(249,247,241,0.9)",
  cursor: "pointer",
  fontFamily: "'Lora', Georgia, serif",
  fontSize: "0.87rem",
  lineHeight: 1.55,
};
const checkboxStyle: CSSProperties = {
  accentColor: C.amber,
  width: "1rem",
  height: "1rem",
  marginTop: "0.16rem",
  flex: "0 0 auto",
};
const primaryButtonStyle: CSSProperties = {
  alignItems: "center",
  background: C.amber,
  color: C.deepest,
  display: "inline-flex",
  fontFamily: "'Outfit', system-ui, sans-serif",
  fontSize: "0.75rem",
  fontWeight: 800,
  gap: "0.5rem",
  justifyContent: "center",
  letterSpacing: "0.095em",
  marginTop: "1.45rem",
  minHeight: "48px",
  padding: "0.9rem 1.1rem",
  textDecoration: "none",
  textTransform: "uppercase",
};
const errorStyle: CSSProperties = {
  margin: "1rem 0 0",
  borderLeft: `3px solid ${C.amber}`,
  color: "#fff0e8",
  fontFamily: "'Lora', Georgia, serif",
  fontSize: "0.86rem",
  lineHeight: 1.55,
  paddingLeft: "0.75rem",
};
const finePrint: CSSProperties = {
  margin: "0.95rem 0 0",
  color: "rgba(249,247,241,0.62)",
  fontFamily: "'Outfit', system-ui, sans-serif",
  fontSize: "0.7rem",
  letterSpacing: "0.055em",
  lineHeight: 1.5,
  textAlign: "center",
  textTransform: "uppercase",
};
const eyebrowStyle: CSSProperties = {
  color: "#a97724",
  fontFamily: "'Outfit', system-ui, sans-serif",
  fontSize: "0.7rem",
  fontWeight: 800,
  letterSpacing: "0.15em",
  margin: 0,
  textTransform: "uppercase",
};
const headingStyle: CSSProperties = {
  color: C.deep,
  fontFamily: "'Cormorant Garamond', Georgia, serif",
  fontSize: "clamp(2.35rem, 4.7vw, 3.75rem)",
  fontWeight: 650,
  letterSpacing: "-0.032em",
  lineHeight: 1.02,
  margin: "0.72rem 0 0",
};
const pointGrid: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "1px",
  marginTop: "2.2rem",
  background: C.rule,
  border: `1px solid ${C.rule}`,
};
const pointCard: CSSProperties = {
  background: C.white,
  padding: "clamp(1.5rem, 3vw, 2.1rem)",
};
const pointNumber: CSSProperties = {
  margin: 0,
  color: C.amber,
  fontFamily: "'Outfit', system-ui, sans-serif",
  fontSize: "0.75rem",
  fontWeight: 700,
  letterSpacing: "0.12em",
};
const pointTitle: CSSProperties = {
  margin: "0.8rem 0 0.7rem",
  color: C.deep,
  fontFamily: "'Cormorant Garamond', Georgia, serif",
  fontSize: "1.85rem",
  fontWeight: 650,
  lineHeight: 1.05,
};
const pointText: CSSProperties = {
  margin: 0,
  color: C.muted,
  fontFamily: "'Lora', Georgia, serif",
  fontSize: "0.93rem",
  lineHeight: 1.72,
};
const listStyle: CSSProperties = {
  color: C.muted,
  display: "grid",
  fontFamily: "'Lora', Georgia, serif",
  fontSize: "0.95rem",
  gap: "0.85rem",
  lineHeight: 1.62,
  margin: "1.2rem 0 0",
  paddingLeft: "1.2rem",
};
const attributionStyle: CSSProperties = {
  margin: 0,
  padding: "1.4rem 1.5rem 1.8rem",
  borderTop: `1px solid ${C.rule}`,
  color: C.deep,
  fontFamily: "'Lora', Georgia, serif",
  fontSize: "0.95rem",
  fontStyle: "italic",
  textAlign: "center",
};
