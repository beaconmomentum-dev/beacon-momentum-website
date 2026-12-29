/**
 * Staged Spanish public pages for Beacon Momentum (/es, /es/the-watch,
 * /es/about, /es/contact, /es/field-guides, /es/home-lab-pack,
 * /es/home-lab-webinar/worksheet).
 *
 * Kept separate from the English page components so PR #74 and English edits
 * never conflict. All routes render NotFound when WATCH_WEBINAR_SPANISH_ENABLED
 * is off.
 */
import { useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Link } from "wouter";
import NotFound from "@/pages/NotFound";
import SharedFooter from "@/components/SharedFooter";
import SharedNav from "@/components/SharedNav";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useDocumentLanguage, useWatchSpanishEnabled } from "@/lib/watchLanguage";
import { watchRateAt } from "@shared/watchRate";
import { WATCH_WEBINAR_ES_METADATA } from "@shared/watchWebinarSpanish";
import {
  ES_ABOUT,
  ES_CONTACT,
  ES_FIELD_GUIDES,
  ES_HOME,
  ES_HOME_LAB_UPGRADES,
  ES_THE_WATCH,
} from "@shared/spanishPublicCopy";

const WATCH_RATE = watchRateAt();

const C = {
  deep: "#0B1928",
  panel: "#142638",
  parchment: "#FAF8F4",
  cream: "#F5F0E8",
  ink: "#162433",
  muted: "#4F5D6B",
  mist: "rgba(245, 243, 236, 0.82)",
  amber: "#C49F53",
  line: "rgba(22, 36, 51, 0.14)",
  darkLine: "rgba(245, 243, 236, 0.16)",
};

const btnPrimary: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  background: C.amber,
  color: C.deep,
  fontWeight: 800,
  fontSize: "0.85rem",
  letterSpacing: "0.04em",
  padding: "0.85rem 1.25rem",
  textDecoration: "none",
  border: 0,
  cursor: "pointer",
};

const btnOutlineDark: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  border: "1px solid " + C.darkLine,
  color: C.cream,
  fontWeight: 600,
  fontSize: "0.85rem",
  padding: "0.85rem 1.25rem",
  textDecoration: "none",
};

const btnOutlineLight: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  border: "1px solid " + C.ink,
  color: C.ink,
  fontWeight: 600,
  fontSize: "0.85rem",
  padding: "0.8rem 1.2rem",
  textDecoration: "none",
};

function SpanishShell({
  meta,
  url,
  children,
}: {
  meta: { title: string; description: string; robots?: string };
  url: string;
  children: ReactNode;
}) {
  const enabled = useWatchSpanishEnabled();
  useDocumentLanguage(enabled ? "es" : "en");
  usePageMeta({ title: meta.title, description: meta.description, url, robots: meta.robots ?? "noindex, follow" });
  if (!enabled) return <NotFound />;
  return (
    <div lang="es" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: C.parchment, color: C.ink }}>
      <SharedNav lang="es" />
      <main id="main-content" style={{ flex: 1 }}>
        {children}
      </main>
      <SharedFooter lang="es" />
    </div>
  );
}

export function SpanishHomePage() {
  return (
    <SpanishShell meta={WATCH_WEBINAR_ES_METADATA.home} url="/es">
      <section style={{ background: C.deep, color: C.cream, padding: "4.5rem 0 4rem" }}>
        <div className="container" style={{ maxWidth: "1040px", padding: "0 1.25rem" }}>
          <p style={{ color: C.amber, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: "0.75rem" }}>
            {ES_HOME.signalLabel}
          </p>
          <p style={{ color: C.mist, fontSize: "0.95rem", marginBottom: "0.75rem" }}>{ES_HOME.eyebrow}</p>
          <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.4rem, 5vw, 4.1rem)", lineHeight: 1.05, margin: "0 0 1.25rem" }}>
            {ES_HOME.headlineLine1}
            <br />
            <em style={{ color: C.amber }}>{ES_HOME.headlineLine2}</em>
          </h1>
          <p style={{ color: C.mist, fontSize: "1.1rem", lineHeight: 1.7, maxWidth: "680px", marginBottom: "2rem" }}>
            {ES_HOME.heroCopy}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.9rem" }}>
            <Link href="/es/the-watch" style={btnPrimary}>{ES_HOME.primaryCta}</Link>
            <Link href="/es/the-watch/webinar" style={btnOutlineDark}>{ES_HOME.secondaryCta}</Link>
            <Link href="/es/assessment" style={btnOutlineDark}>{ES_HOME.assessmentCta}</Link>
          </div>
        </div>
      </section>

      <section style={{ padding: "3.75rem 0", borderBottom: "1px solid " + C.line }}>
        <div className="container" style={{ maxWidth: "1040px", padding: "0 1.25rem" }}>
          <p style={{ color: C.muted, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" }}>
            {ES_HOME.watchEyebrow}
          </p>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(1.85rem, 3.5vw, 2.75rem)", margin: "0.5rem 0 1rem" }}>
            {ES_HOME.watchTitle}
          </h2>
          <p style={{ color: C.muted, lineHeight: 1.7, maxWidth: "740px", marginBottom: "2rem" }}>
            {ES_HOME.watchBody}
          </p>
          <div style={{ display: "grid", gap: "1.25rem", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
            {ES_HOME.watchBenefits.map((item) => (
              <div key={item.number} style={{ background: "#fff", border: "1px solid " + C.line, padding: "1.5rem" }}>
                <p style={{ color: C.amber, fontWeight: 700, fontSize: "0.8rem", margin: "0 0 0.5rem" }}>{item.number}</p>
                <h3 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.4rem", margin: "0 0 0.5rem" }}>{item.title}</h3>
                <p style={{ color: C.muted, lineHeight: 1.65, margin: 0 }}>{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: "3.75rem 0", background: C.cream, borderBottom: "1px solid " + C.line }}>
        <div className="container" style={{ maxWidth: "1040px", padding: "0 1.25rem" }}>
          <p style={{ color: C.muted, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" }}>
            {ES_HOME.doorsEyebrow}
          </p>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(1.75rem, 3vw, 2.4rem)", margin: "0.5rem 0 1.75rem" }}>
            {ES_HOME.doorsTitle}
          </h2>
          <div style={{ display: "grid", gap: "1.25rem", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            {ES_HOME.doors.map((door) => (
              <div key={door.href} style={{ background: "#fff", border: "1px solid " + C.line, padding: "1.4rem", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "1rem" }}>
                <div>
                  <h3 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.35rem", margin: "0 0 0.5rem" }}>{door.title}</h3>
                  <p style={{ color: C.muted, lineHeight: 1.6, margin: 0 }}>{door.body}</p>
                </div>
                <Link href={door.href} style={{ color: C.ink, fontWeight: 700, textDecoration: "underline", textUnderlineOffset: "0.2rem" }}>
                  {door.cta} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: "3.25rem 0" }}>
        <div className="container" style={{ maxWidth: "1040px", padding: "0 1.25rem" }}>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.9rem", margin: "0 0 0.75rem" }}>
            {ES_HOME.closingTitle}
          </h2>
          <p style={{ color: C.muted, lineHeight: 1.7, maxWidth: "660px", marginBottom: "1.5rem" }}>
            {ES_HOME.closingBody}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.9rem" }}>
            <Link href="/es/about" style={btnOutlineLight}>{ES_HOME.closingAbout}</Link>
            <Link href="/es/contact" style={btnPrimary}>{ES_HOME.closingContact}</Link>
          </div>
        </div>
      </section>
    </SpanishShell>
  );
}

export function SpanishTheWatchPage() {
  return (
    <SpanishShell meta={WATCH_WEBINAR_ES_METADATA.theWatch} url="/es/the-watch">
      <section style={{ background: C.deep, color: C.cream, padding: "4rem 0" }}>
        <div className="container" style={{ maxWidth: "980px", padding: "0 1.25rem" }}>
          <p style={{ color: C.amber, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}>
            {ES_THE_WATCH.eyebrow}
          </p>
          <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.5rem, 5vw, 4rem)", margin: "0.5rem 0 1rem" }}>
            {ES_THE_WATCH.title}
          </h1>
          <p style={{ color: C.mist, fontSize: "1.1rem", lineHeight: 1.7, maxWidth: "700px", marginBottom: "1.75rem" }}>
            {ES_THE_WATCH.lead}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.9rem", alignItems: "center" }}>
            <Link href="/es/the-watch/webinar" style={btnPrimary}>{ES_THE_WATCH.heroPrimaryCta}</Link>
            <Link href="/es/the-watch/webinar-checkout" style={btnOutlineDark}>{ES_THE_WATCH.heroSecondaryCta}</Link>
            <Link href="/es/assessment" style={{ color: C.amber, textDecoration: "underline", fontSize: "0.92rem" }}>
              {ES_THE_WATCH.assessmentLink}
            </Link>
          </div>
          <div style={{ marginTop: "2rem", padding: "1.25rem", background: C.panel, border: "1px solid " + C.darkLine, maxWidth: "680px" }}>
            <p style={{ color: C.amber, fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", margin: "0 0 0.35rem" }}>
              {ES_THE_WATCH.pricingEyebrow}
            </p>
            <p style={{ fontSize: "1.25rem", fontWeight: 700, margin: "0 0 0.35rem" }}>
              {WATCH_RATE.price} / año
            </p>
            <p style={{ color: C.mist, fontSize: "0.92rem", lineHeight: 1.6, margin: 0 }}>{ES_THE_WATCH.pricingNote}</p>
          </div>
        </div>
      </section>

      <section style={{ padding: "3.5rem 0", borderBottom: "1px solid " + C.line }}>
        <div className="container" style={{ maxWidth: "980px", padding: "0 1.25rem" }}>
          <p style={{ color: C.muted, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" }}>
            {ES_THE_WATCH.includedEyebrow}
          </p>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "2.1rem", margin: "0.5rem 0 1.5rem" }}>
            {ES_THE_WATCH.includedTitle}
          </h2>
          <div style={{ display: "grid", gap: "1.15rem", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
            {ES_THE_WATCH.includedItems.map((item) => (
              <div key={item.title} style={{ background: "#fff", border: "1px solid " + C.line, padding: "1.35rem" }}>
                <h3 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.3rem", margin: "0 0 0.45rem" }}>{item.title}</h3>
                <p style={{ color: C.muted, lineHeight: 1.65, margin: 0 }}>{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: "3.25rem 0", background: C.cream, borderBottom: "1px solid " + C.line }}>
        <div className="container" style={{ maxWidth: "980px", padding: "0 1.25rem" }}>
          <p style={{ color: C.muted, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" }}>
            {ES_THE_WATCH.upgradesEyebrow}
          </p>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "2rem", margin: "0.5rem 0 0.9rem" }}>
            {ES_THE_WATCH.upgradesTitle}
          </h2>
          <p style={{ color: C.muted, lineHeight: 1.7, maxWidth: "760px", marginBottom: "1.4rem" }}>
            {ES_THE_WATCH.upgradesBody}
          </p>
          <Link href="/es/home-lab-pack" style={btnOutlineLight}>{ES_THE_WATCH.upgradesCta}</Link>
        </div>
      </section>

      <section style={{ padding: "3.5rem 0" }}>
        <div className="container" style={{ maxWidth: "840px", padding: "0 1.25rem" }}>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "2rem", margin: "0 0 1.5rem" }}>
            {ES_THE_WATCH.faqTitle}
          </h2>
          <div style={{ display: "grid", gap: "1rem" }}>
            {ES_THE_WATCH.faq.map((item) => (
              <div key={item.question} style={{ background: "#fff", border: "1px solid " + C.line, padding: "1.25rem" }}>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: "0 0 0.45rem" }}>{item.question}</h3>
                <p style={{ color: C.muted, lineHeight: 1.65, margin: 0 }}>{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </SpanishShell>
  );
}

export function SpanishAboutPage() {
  return (
    <SpanishShell meta={WATCH_WEBINAR_ES_METADATA.about} url="/es/about">
      <section style={{ background: C.deep, color: C.cream, padding: "4rem 0 3.5rem" }}>
        <div className="container" style={{ maxWidth: "860px", padding: "0 1.25rem" }}>
          <p style={{ color: C.amber, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}>
            {ES_ABOUT.eyebrow}
          </p>
          <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.2rem, 4.5vw, 3.4rem)", margin: "0.5rem 0 1rem" }}>
            {ES_ABOUT.title}
          </h1>
          <p style={{ color: C.mist, fontSize: "1.08rem", lineHeight: 1.7, margin: 0 }}>{ES_ABOUT.lead}</p>
        </div>
      </section>

      <section style={{ padding: "3.5rem 0", borderBottom: "1px solid " + C.line }}>
        <div className="container" style={{ maxWidth: "820px", padding: "0 1.25rem" }}>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "2rem", margin: "0 0 1.25rem" }}>
            {ES_ABOUT.storyTitle}
          </h2>
          {ES_ABOUT.storyParagraphs.map((paragraph) => (
            <p key={paragraph} style={{ color: C.muted, lineHeight: 1.75, marginBottom: "1.15rem", fontSize: "1.02rem" }}>
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section style={{ padding: "3.5rem 0" }}>
        <div className="container" style={{ maxWidth: "920px", padding: "0 1.25rem" }}>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "2rem", margin: "0 0 1.5rem" }}>
            {ES_ABOUT.commitmentsTitle}
          </h2>
          <div style={{ display: "grid", gap: "1.25rem", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", marginBottom: "2rem" }}>
            {ES_ABOUT.commitments.map((item) => (
              <div key={item.title} style={{ background: "#fff", border: "1px solid " + C.line, padding: "1.4rem" }}>
                <h3 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.35rem", margin: "0 0 0.5rem" }}>{item.title}</h3>
                <p style={{ color: C.muted, lineHeight: 1.65, margin: 0 }}>{item.body}</p>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.9rem" }}>
            <Link href="/es/the-watch" style={btnPrimary}>{ES_ABOUT.ctaWatch}</Link>
            <Link href="/es/contact" style={btnOutlineLight}>{ES_ABOUT.ctaContact}</Link>
          </div>
        </div>
      </section>
    </SpanishShell>
  );
}

export function SpanishContactPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<string>(ES_CONTACT.topics[0].value);
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorText, setErrorText] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorText("");
    if (!firstName.trim() || !email.trim() || !message.trim()) {
      setErrorText(ES_CONTACT.requiredError);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorText(ES_CONTACT.invalidEmailError);
      return;
    }
    setStatus("submitting");
    try {
      const res = await fetch("/api/trpc/capture.submit?batch=1", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          "0": {
            json: {
              source: "contact_es",
              firstName: firstName.trim(),
              lastName: lastName.trim(),
              email: email.trim(),
              pillar: topic,
              message: message.trim(),
              website: honeypot,
              language: "es",
              consentVersion: "beacon-contact-es-v1",
            },
          },
        }),
      });
      if (!res.ok) throw new Error("request_failed");
      setStatus("success");
    } catch {
      setStatus("error");
      setErrorText(ES_CONTACT.errorMessage);
    }
  }

  const inputStyle: CSSProperties = {
    width: "100%",
    padding: "0.75rem 0.9rem",
    border: "1px solid " + C.line,
    background: "#fff",
    fontSize: "0.95rem",
    color: C.ink,
  };

  return (
    <SpanishShell meta={WATCH_WEBINAR_ES_METADATA.contact} url="/es/contact">
      <section style={{ background: C.deep, color: C.cream, padding: "3.75rem 0 3.25rem" }}>
        <div className="container" style={{ maxWidth: "920px", padding: "0 1.25rem" }}>
          <p style={{ color: C.amber, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}>
            {ES_CONTACT.eyebrow}
          </p>
          <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.2rem, 4.5vw, 3.2rem)", margin: "0.5rem 0 0.85rem" }}>
            {ES_CONTACT.title}
          </h1>
          <p style={{ color: C.mist, fontSize: "1.05rem", lineHeight: 1.7, maxWidth: "680px", margin: 0 }}>
            {ES_CONTACT.lead}
          </p>
        </div>
      </section>

      <section style={{ padding: "3.25rem 0" }}>
        <div className="container" style={{ maxWidth: "920px", padding: "0 1.25rem", display: "grid", gap: "2rem", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
          <div style={{ background: "#fff", border: "1px solid " + C.line, padding: "1.6rem" }}>
            <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.6rem", margin: "0 0 1rem" }}>
              {ES_CONTACT.formHeading}
            </h2>
            {status === "success" ? (
              <div>
                <p style={{ fontWeight: 700, marginBottom: "0.5rem" }}>{ES_CONTACT.successTitle}</p>
                <p style={{ color: C.muted, lineHeight: 1.65, marginBottom: "1.25rem" }}>{ES_CONTACT.successBody}</p>
                <button
                  type="button"
                  style={btnOutlineLight}
                  onClick={() => {
                    setFirstName("");
                    setLastName("");
                    setEmail("");
                    setMessage("");
                    setStatus("idle");
                  }}
                >
                  {ES_CONTACT.sendAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate style={{ display: "grid", gap: "1rem" }}>
                <div style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", overflow: "hidden" }} aria-hidden="true">
                  <label htmlFor="es-contact-website">Sitio web</label>
                  <input id="es-contact-website" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" />
                </div>
                <div style={{ display: "grid", gap: "0.85rem", gridTemplateColumns: "1fr 1fr" }}>
                  <div>
                    <label htmlFor="es-first-name" style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                      {ES_CONTACT.firstNameLabel}
                    </label>
                    <input id="es-first-name" style={inputStyle} value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder={ES_CONTACT.firstNamePlaceholder} required />
                  </div>
                  <div>
                    <label htmlFor="es-last-name" style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                      {ES_CONTACT.lastNameLabel}
                    </label>
                    <input id="es-last-name" style={inputStyle} value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder={ES_CONTACT.lastNamePlaceholder} />
                  </div>
                </div>
                <div>
                  <label htmlFor="es-email" style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                    {ES_CONTACT.emailInputLabel}
                  </label>
                  <input id="es-email" type="email" style={inputStyle} value={email} onChange={(e) => setEmail(e.target.value)} placeholder={ES_CONTACT.emailPlaceholder} required />
                </div>
                <div>
                  <label htmlFor="es-topic" style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                    {ES_CONTACT.topicLabel}
                  </label>
                  <select id="es-topic" style={inputStyle} value={topic} onChange={(e) => setTopic(e.target.value)}>
                    {ES_CONTACT.topics.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="es-message" style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                    {ES_CONTACT.messageLabel}
                  </label>
                  <textarea id="es-message" rows={5} style={inputStyle} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={ES_CONTACT.messagePlaceholder} required />
                </div>
                {errorText && <p role="alert" style={{ color: "#9B1C1C", fontSize: "0.9rem", margin: 0 }}>{errorText}</p>}
                <button type="submit" disabled={status === "submitting"} style={btnPrimary}>
                  {status === "submitting" ? ES_CONTACT.submittingButton : ES_CONTACT.submitButton}
                </button>
              </form>
            )}
          </div>

          <div style={{ background: C.cream, border: "1px solid " + C.line, padding: "1.6rem", alignSelf: "start" }}>
            <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.6rem", margin: "0 0 1rem" }}>
              {ES_CONTACT.directHeading}
            </h2>
            <p style={{ marginBottom: "0.85rem" }}>
              <strong>{ES_CONTACT.emailLabel}:</strong>{" "}
              <a href="mailto:support@beaconmomentum.com" style={{ color: C.ink, textDecoration: "underline" }}>
                support@beaconmomentum.com
              </a>
            </p>
            <p style={{ marginBottom: "0.85rem" }}>
              <strong>{ES_CONTACT.phoneLabel}:</strong> (888) 437-7657
            </p>
            <p style={{ marginBottom: "1rem", color: C.muted, lineHeight: 1.6 }}>
              <strong style={{ color: C.ink }}>{ES_CONTACT.addressLabel}:</strong> {ES_CONTACT.addressValue}
            </p>
            <p style={{ color: C.muted, fontSize: "0.92rem", margin: 0 }}>{ES_CONTACT.hoursNote}</p>
          </div>
        </div>
      </section>
    </SpanishShell>
  );
}

export function SpanishFieldGuidesPage() {
  return (
    <SpanishShell meta={WATCH_WEBINAR_ES_METADATA.fieldGuides} url="/es/field-guides">
      <section style={{ background: C.deep, color: C.cream, padding: "3.75rem 0 3.25rem" }}>
        <div className="container" style={{ maxWidth: "920px", padding: "0 1.25rem" }}>
          <p style={{ color: C.amber, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}>
            {ES_FIELD_GUIDES.eyebrow}
          </p>
          <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.2rem, 4.5vw, 3.2rem)", margin: "0.5rem 0 0.85rem" }}>
            {ES_FIELD_GUIDES.title}
          </h1>
          <p style={{ color: C.mist, fontSize: "1.05rem", lineHeight: 1.7, maxWidth: "700px", margin: 0 }}>
            {ES_FIELD_GUIDES.lead}
          </p>
        </div>
      </section>
      <section style={{ padding: "3rem 0" }}>
        <div className="container" style={{ maxWidth: "920px", padding: "0 1.25rem" }}>
          <p style={{ background: C.cream, border: "1px solid " + C.line, padding: "1rem 1.25rem", marginBottom: "2rem", lineHeight: 1.65 }}>
            {ES_FIELD_GUIDES.statusNotice}
          </p>
          <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", marginBottom: "2rem" }}>
            {ES_FIELD_GUIDES.pathways.map((p) => (
              <div key={p.name} style={{ background: "#fff", border: "1px solid " + C.line, padding: "1.35rem" }}>
                <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.35rem", margin: "0 0 0.45rem" }}>{p.name}</h2>
                <p style={{ color: C.muted, lineHeight: 1.65, margin: 0 }}>{p.summary}</p>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.9rem" }}>
            <Link href="/es/the-watch" style={btnPrimary}>{ES_FIELD_GUIDES.watchCta}</Link>
            <Link href="/es/assessment" style={btnOutlineLight}>{ES_FIELD_GUIDES.assessmentCta}</Link>
          </div>
        </div>
      </section>
    </SpanishShell>
  );
}

export function SpanishHomeLabPackPage() {
  return (
    <SpanishShell meta={WATCH_WEBINAR_ES_METADATA.homeLabPack} url="/es/home-lab-pack">
      <section style={{ background: C.deep, color: C.cream, padding: "3.75rem 0 3.25rem" }}>
        <div className="container" style={{ maxWidth: "940px", padding: "0 1.25rem" }}>
          <p style={{ color: C.amber, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}>
            {ES_HOME_LAB_UPGRADES.eyebrow}
          </p>
          <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.2rem, 4.5vw, 3.2rem)", margin: "0.5rem 0 0.85rem" }}>
            {ES_HOME_LAB_UPGRADES.title}
          </h1>
          <p style={{ color: C.mist, fontSize: "1.05rem", lineHeight: 1.7, maxWidth: "720px", margin: 0 }}>
            {ES_HOME_LAB_UPGRADES.lead}
          </p>
        </div>
      </section>
      <section style={{ padding: "3.25rem 0" }}>
        <div className="container" style={{ maxWidth: "940px", padding: "0 1.25rem" }}>
          <div style={{ display: "grid", gap: "1.25rem", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", marginBottom: "2.25rem" }}>
            {ES_HOME_LAB_UPGRADES.tiers.map((tier) => (
              <div key={tier.name} style={{ background: "#fff", border: "1px solid " + C.line, padding: "1.5rem" }}>
                <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.45rem", margin: "0 0 0.4rem" }}>{tier.name}</h2>
                <p style={{ color: C.amber, fontWeight: 700, margin: "0 0 0.75rem" }}>{tier.price}</p>
                <p style={{ color: C.muted, lineHeight: 1.65, margin: 0 }}>{tier.body}</p>
              </div>
            ))}
          </div>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.8rem", margin: "0 0 1rem" }}>
            {ES_HOME_LAB_UPGRADES.learnHeading}
          </h2>
          <ul style={{ color: C.muted, lineHeight: 1.75, paddingLeft: "1.25rem", marginBottom: "1.75rem" }}>
            {ES_HOME_LAB_UPGRADES.learnItems.map((item) => (
              <li key={item} style={{ marginBottom: "0.55rem" }}>{item}</li>
            ))}
          </ul>
          <p style={{ background: C.cream, border: "1px solid " + C.line, padding: "1rem 1.25rem", marginBottom: "1.75rem", lineHeight: 1.65 }}>
            {ES_HOME_LAB_UPGRADES.languageNote}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.9rem" }}>
            <Link href="/es/the-watch/webinar-checkout" style={btnPrimary}>{ES_HOME_LAB_UPGRADES.enrollCta}</Link>
            <Link href="/es/home-lab-webinar/worksheet" style={btnOutlineLight}>{ES_HOME_LAB_UPGRADES.worksheetCta}</Link>
          </div>
        </div>
      </section>
    </SpanishShell>
  );
}

export function SpanishHomeLabWorksheetPage() {
  return (
    <SpanishShell meta={WATCH_WEBINAR_ES_METADATA.homeLabWorksheet} url="/es/home-lab-webinar/worksheet">
      <section style={{ padding: "3.5rem 0" }}>
        <div className="container" style={{ maxWidth: "780px", padding: "0 1.25rem" }}>
          <p style={{ color: C.muted, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}>
            {ES_HOME_LAB_UPGRADES.worksheetEyebrow}
          </p>
          <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2rem, 4vw, 3rem)", margin: "0.5rem 0 0.85rem" }}>
            {ES_HOME_LAB_UPGRADES.worksheetTitle}
          </h1>
          <p style={{ color: C.muted, lineHeight: 1.7, marginBottom: "2rem" }}>
            {ES_HOME_LAB_UPGRADES.worksheetLead}
          </p>
          <div style={{ display: "grid", gap: "1.5rem", marginBottom: "2rem" }}>
            {ES_HOME_LAB_UPGRADES.worksheetPrompts.map((prompt) => (
              <div key={prompt} style={{ background: "#fff", border: "1px solid " + C.line, padding: "1.25rem" }}>
                <p style={{ fontWeight: 600, margin: "0 0 1.25rem", lineHeight: 1.6 }}>{prompt}</p>
                <div style={{ borderBottom: "1px solid " + C.line, minHeight: "2.4rem" }} />
              </div>
            ))}
          </div>
          <Link href="/es/home-lab-pack" style={btnOutlineLight}>{ES_HOME_LAB_UPGRADES.backToUpgrades}</Link>
        </div>
      </section>
    </SpanishShell>
  );
}
