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
  const rate = watchRateAt();
  const rateLineEs = rate.founding
    ? "Tarifa del año fundador: $497 por el año, hasta el 31 de diciembre de 2026. Desde el 1 de enero de 2027 es $997."
    : "The Watch cuesta $997 por el año. Los miembros fundadores que se unieron hasta el 31 de diciembre de 2026 conservan su renovación de $497 mientras permanezcan activos y al día.";

  const commitments = [
    {
      number: "01",
      title: "Una membresía anual clara",
      body: rateLineEs + " Es una compra de membresía, no una inversión, participación ni promesa de resultados financieros.",
    },
    {
      number: "02",
      title: "Un lugar práctico para trabajar",
      body: "Comience con guías de campo, clases paso a paso, una biblioteca de recursos y una comunidad diseñada para poner en práctica una idea útil a la vez.",
    },
    {
      number: "03",
      title: "Progreso que usted gana",
      body: "Cada miembro comienza como Sentinel. Navigator y Quartermaster son reconocimientos por participación y aporte, no planes adicionales ni insignias a la venta.",
    },
  ];

  const faqItems = [
    {
      question: "¿Qué incluye la membresía?",
      answer: "The Watch incluye clases en video impartidas por Carlos, un presentador de IA (en inglés y dobladas al español), con kits iniciales que usted conserva, guías de campo para cinco rutas, el Pathfinder Assessment, The Dock donde los miembros comparten notas, The Keeper's Log cada mes y Harbor Hour, donde Bob responde sus preguntas en video. Las lecciones son escritas y revisadas en el laboratorio de Beacon en Cheshire, Massachusetts.",
    },
    {
      question: rate.founding ? "¿Qué ocurre después del período del año fundador?" : "¿Qué pagan los miembros del año fundador?",
      answer: rateLineEs + " Un miembro fundador que permanece continuamente activo y al día conserva la tarifa de renovación de $497.",
    },
    {
      question: "¿Cuándo se renueva?",
      answer: "Es una membresía anual. Los miembros fundadores que se mantienen continuamente activos y al día conservan la tarifa anual de $497 conforme a los términos publicados.",
    },
    {
      question: "¿Ofrecen planes mensuales o trimestrales?",
      answer: "No. The Watch es únicamente una membresía anual; al unirse, todo queda abierto de inmediato sin esperas ni entregas por goteo.",
    },
    {
      question: "¿Cuál es la política de reembolso?",
      answer: "Los términos completos de reembolso y cancelación se muestran antes de pagar en /es/refund y /es/terms.",
    },
  ];

  return (
    <EsShell meta={WATCH_WEBINAR_ES_METADATA.theWatch} url="/es/the-watch">
      <section style={{ background: C.deep, color: C.cream, padding: "4rem 0 3.25rem" }}>
        <div className="container" style={{ maxWidth: "960px", padding: "0 1.25rem" }}>
          <p style={{ color: C.amber, fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", margin: 0 }}>
            {rate.founding ? "The Watch · Año fundador" : "The Watch"}
          </p>
          <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.2rem, 4.5vw, 3.4rem)", margin: "0.5rem 0 1rem" }}>
            {ES_THE_WATCH.title}
          </h1>
          <p style={{ color: C.mist, fontSize: "1.06rem", lineHeight: 1.7, maxWidth: "700px", margin: "0 0 1.25rem" }}>
            {ES_THE_WATCH.lead}
          </p>
          <p style={{ color: C.amber, fontWeight: 700, fontSize: "1.1rem", margin: "0 0 1.5rem" }}>
            {rate.price} USD / año — {rateLineEs}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem" }}>
            <Link href="/es/the-watch/webinar" style={{ background: C.amber, color: C.deep, fontWeight: 800, padding: "0.9rem 1.4rem", textDecoration: "none" }}>
              Ver el webinar gratis
            </Link>
            <Link href="/es/the-watch/webinar-checkout" style={{ border: "1px solid " + C.amber, color: C.cream, fontWeight: 700, padding: "0.9rem 1.4rem", textDecoration: "none" }}>
              {rate.founding ? "Revisar inscripción del año fundador" : "Revisar inscripción en The Watch"}
            </Link>
          </div>
        </div>
      </section>

      <section style={{ padding: "3.25rem 0" }}>
        <div className="container" style={{ maxWidth: "960px", padding: "0 1.25rem", display: "grid", gap: "2rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.25rem" }}>
            {commitments.map((item) => (
              <div key={item.number} style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.14)", padding: "1.5rem" }}>
                <div style={{ color: C.amber, fontWeight: 800, fontSize: "0.85rem" }}>{item.number}</div>
                <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.55rem", margin: "0.35rem 0 0.6rem" }}>{item.title}</h2>
                <p style={{ color: "#3A4958", lineHeight: 1.65, margin: 0 }}>{item.body}</p>
              </div>
            ))}
          </div>

          <div style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.14)", padding: "1.75rem" }}>
            <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.8rem", marginTop: 0 }}>Preguntas frecuentes</h2>
            <PlainAnswerFaq items={faqItems} />
          </div>
        </div>
      </section>
    </EsShell>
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

const ES_GUIDES = [
  {
    slug: "machine-layer-method",
    title: "The Machine-Layer Method",
    subtitle: "Pensamiento sistémico sereno para el uso práctico de la IA.",
    description: "Una guía práctica para identificar dónde la IA puede eliminar fricción sin ceder su criterio, su atención ni su responsabilidad.",
    thumbnail: "/images/field-guides/machine-layer-method-thumbnail.png",
  },
  {
    slug: "thoughtful-automation-map",
    title: "The Thoughtful Automation Map",
    subtitle: "Sistemas de bajo riesgo para reducir fricción repetitiva.",
    description: "Un método realista para elegir, diseñar y revisar automatizaciones que generen impulso sin volver más frágil su vida ni su operación.",
    thumbnail: "/images/field-guides/thoughtful-automation-map-thumbnail.png",
  },
  {
    slug: "evidence-layer",
    title: "The Evidence Layer",
    subtitle: "Confianza, pruebas y credibilidad pública.",
    description: "Construya un registro público útil de cómo piensa, qué ha aprendido y por qué las personas pueden confiar en su trabajo.",
    thumbnail: "/images/field-guides/evidence-layer-thumbnail.png",
  },
  {
    slug: "ethical-architect",
    title: "The Ethical Architect",
    subtitle: "Trabajo independiente responsable asistido por IA.",
    description: "Un marco práctico de decisión para usar la IA en el trabajo independiente mientras protege a las personas, la privacidad y sus propios estándares.",
    thumbnail: "/images/field-guides/ethical-architect-thumbnail.png",
  },
  {
    slug: "clear-website-protocol",
    title: "The Clear Website Protocol",
    subtitle: "Claridad web, confianza y diseño del siguiente paso.",
    description: "Un marco útil para lograr que un sitio web sea más fácil de entender, más confiable y más claro para que el visitante adecuado actúe.",
    thumbnail: "/images/field-guides/clear-website-protocol-thumbnail.png",
  },
];

export function SpanishFieldGuidesPage() {
  return (
    <EsShell meta={WATCH_WEBINAR_ES_METADATA.fieldGuides} url="/es/field-guides">
      <section style={{ background: C.deep, color: C.cream, padding: "3.5rem 0 2.75rem" }}>
        <div className="container" style={{ maxWidth: "960px", padding: "0 1.25rem" }}>
          <p style={{ color: C.amber, fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", margin: 0 }}>
            {ES_FIELD_GUIDES.eyebrow}
          </p>
          <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.1rem, 4.2vw, 3.2rem)", margin: "0.5rem 0 0.85rem" }}>
            {ES_FIELD_GUIDES.title}
          </h1>
          <p style={{ color: C.mist, lineHeight: 1.7, maxWidth: "680px", margin: 0 }}>{ES_FIELD_GUIDES.lead}</p>
        </div>
      </section>

      <section style={{ padding: "3rem 0" }}>
        <div className="container" style={{ maxWidth: "960px", padding: "0 1.25rem", display: "grid", gap: "1.5rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.25rem" }}>
            {ES_GUIDES.map((g) => (
              <article key={g.slug} style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.14)", padding: "1.25rem", display: "grid", gap: "0.65rem" }}>
                <img src={g.thumbnail} alt={g.title} style={{ width: "100%", height: "160px", objectFit: "cover", background: "#0B1928" }} />
                <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.5rem", margin: 0 }}>{g.title}</h2>
                <p style={{ color: "#1A5C6B", fontWeight: 600, fontSize: "0.9rem", margin: 0 }}>{g.subtitle}</p>
                <p style={{ color: "#3A4958", lineHeight: 1.6, margin: 0 }}>{g.description}</p>
              </article>
            ))}
          </div>
          <div style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.14)", padding: "1.5rem" }}>
            <p style={{ margin: "0 0 1rem", color: "#3A4958", lineHeight: 1.65 }}>
              Las ediciones descargables en PDF y audio se entregan en inglés por el momento; las traducciones al español se programarán tras la revisión de Bob. Los miembros de The Watch acceden a las guías desde su cuenta.
            </p>
            <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap" }}>
              <Link href="/field-guides" style={{ background: C.amber, color: C.deep, fontWeight: 800, padding: "0.8rem 1.2rem", textDecoration: "none" }}>
                Ver tienda de Field Guides (EN)
              </Link>
              <Link href="/es/the-watch" style={{ border: "1px solid " + C.deep, color: C.deep, fontWeight: 700, padding: "0.8rem 1.2rem", textDecoration: "none" }}>
                Explorar The Watch
              </Link>
            </div>
          </div>
        </div>
      </section>
    </EsShell>
  );
}

const ES_HOME_LAB_TERMS = [
  "Vendedor: Beacon Momentum LLC (empresa de Wyoming). Cobro único en dólares estadounidenses.",
  "Reembolso: 14 días desde la compra del paquete, reembolso completo escribiendo a support@beaconmomentum.com. Como The Watch está incluido en el paquete, el reembolso también finaliza ese acceso a The Watch.",
  "The Watch: incluido únicamente porque usted eligió el paquete. No se renueva automáticamente salvo que usted elija esa opción por separado.",
  "Nada preseleccionado. No se agrega ningún otro producto ni membresía al pagar.",
  "Solo educación. No es asesoría financiera, legal, fiscal ni de seguridad. No se prometen ingresos ni resultados.",
  "Divulgación de socios: si un socio lo presentó, puede ganar una comisión a través de Trusted Internet Marketing, una marca de Beacon. Eso no modifica su precio.",
];

const ES_HOME_LAB_FAQ = [
  { question: "¿Es obligatorio para miembros de The Watch?", answer: "No. Las mejoras son completamente opcionales y usted elige una o ninguna." },
  { question: "¿Se acumulan las dos mejoras?", answer: "No. En el webinar de The Watch usted elige DIY Home Lab ($1,497 en total con The Watch) o DIY Home Lab + construir agentes de forma segura ($1,997 en total con The Watch)." },
  { question: "¿Y la construcción hecha por nosotros?", answer: "Empieza en $2,497 con la membresía de The Watch y no se cobra en el pago del webinar. Primero se une como miembro y luego se define el alcance con usted." },
  { question: "¿A quién puedo escribir si tengo dudas?", answer: "Escriba a support@beaconmomentum.com indicando el nombre de la página." },
];

export function SpanishHomeLabPackPage() {
  const enabled = useWatchSpanishEnabled();
  useDocumentLanguage(enabled ? "es" : "en");
  usePageMeta({
    title: WATCH_WEBINAR_ES_METADATA.homeLabPack.title,
    description: WATCH_WEBINAR_ES_METADATA.homeLabPack.description,
    url: "/es/home-lab-pack",
    robots: "noindex, follow",
  });
  if (!enabled) return <NotFound />;

  return (
    <HomeLabLayout>
      <section className="container" style={{ padding: "clamp(2.5rem, 6vw, 4.5rem) 1.25rem 3.5rem", maxWidth: "880px" }}>
        <p style={{ color: LAB.amber, fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}>
          {ES_HOME_LAB_PACK.eyebrow}
        </p>
        <h1 style={{ fontSize: "clamp(2rem, 4.2vw, 3.1rem)", lineHeight: 1.12 }}>{ES_HOME_LAB_PACK.title}</h1>
        <p style={{ color: LAB.mist, lineHeight: 1.7, maxWidth: "680px" }}>{ES_HOME_LAB_PACK.lead}</p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.25rem", margin: "2rem 0" }}>
          {Object.values(HOME_LAB_PACKAGES).map((pkg) => (
            <div key={pkg.tier} style={{ background: LAB.water, border: "1px solid " + LAB.line, padding: "1.5rem" }}>
              <h2 style={{ marginTop: 0, fontSize: "1.35rem" }}>{pkg.name}</h2>
              <p style={{ color: LAB.amber, fontWeight: 800, fontSize: "1.4rem", margin: "0.25rem 0 0.75rem" }}>{formatUsd(pkg.amountCents)}</p>
              <p style={{ color: LAB.mist, lineHeight: 1.6 }}>{pkg.summary}</p>
            </div>
          ))}
        </div>

        <div style={{ background: LAB.water, border: "1px solid " + LAB.line, padding: "1.5rem", marginBottom: "2rem" }}>
          <h2 style={{ marginTop: 0, fontSize: "1.35rem" }}>Opciones disponibles en el webinar de The Watch</h2>
          <ul style={{ color: LAB.mist, lineHeight: 1.75, paddingLeft: "1.25rem" }}>
            <li><strong>Membresía de The Watch:</strong> $997 por el año.</li>
            <li><strong>DIY Home Lab:</strong> $1,497 en total (incluye The Watch).</li>
            <li><strong>DIY Home Lab y construir agentes de forma segura:</strong> $1,997 en total (incluye The Watch).</li>
            <li><strong>Construcción hecha por nosotros:</strong> desde $2,497 (se define después de unirse como miembro).</li>
          </ul>
          <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap", marginTop: "1rem" }}>
            <Link href="/es/the-watch/webinar-checkout" style={{ background: LAB.amber, color: "#071523", fontWeight: 800, padding: "0.8rem 1.2rem", textDecoration: "none" }}>
              Ir al pago en español
            </Link>
            <Link href="/es/home-lab-webinar/worksheet" style={{ border: "1px solid " + LAB.amber, color: LAB.amber, fontWeight: 700, padding: "0.8rem 1.2rem", textDecoration: "none" }}>
              Abrir hoja de trabajo gratuita
            </Link>
            <Link href="/home-lab-pack" style={{ color: LAB.mist, padding: "0.8rem 0.5rem" }}>
              Ver formulario Home-Lab Pack (EN)
            </Link>
          </div>
        </div>

        <h2 style={{ fontSize: "1.35rem" }}>Términos claros</h2>
        <ul style={{ color: LAB.mist, lineHeight: 1.7, paddingLeft: "1.25rem", marginBottom: "2rem" }}>
          {ES_HOME_LAB_TERMS.map((t) => <li key={t} style={{ marginBottom: "0.5rem" }}>{t}</li>)}
        </ul>

        <h2 style={{ fontSize: "1.35rem" }}>Preguntas frecuentes</h2>
        <PlainAnswerFaq items={ES_HOME_LAB_FAQ} />
      </section>
    </HomeLabLayout>
  );
}

const ES_LAB_READINESS_PROMPTS = [
  { title: "Nombre el trabajo", prompt: "¿Cuál es la única tarea concreta con la que desea que este laboratorio le ayude?" },
  { title: "Ajuste el equipo al tamaño real", prompt: "¿Cuál es la configuración más pequeña capaz de hacer ese trabajo?" },
  { title: "Local primero, frontera a propósito", prompt: "¿Qué permanece en su propio equipo y qué alquilaría a propósito?" },
  { title: "Revise antes de entregar", prompt: "¿Cómo verificará el trabajo antes de que otra persona dependa de él?" },
  { title: "Sea dueño de su método", prompt: "¿Qué seguirá haciendo de la misma manera la próxima semana, manteniendo su criterio al mando?" },
];

export function SpanishHomeLabWorksheetPage() {
  const enabled = useWatchSpanishEnabled();
  useDocumentLanguage(enabled ? "es" : "en");
  usePageMeta({
    title: WATCH_WEBINAR_ES_METADATA.homeLabWorksheet.title,
    description: WATCH_WEBINAR_ES_METADATA.homeLabWorksheet.description,
    url: "/es/home-lab-webinar/worksheet",
    robots: "noindex, follow",
  });
  if (!enabled) return <NotFound />;

  return (
    <HomeLabLayout>
      <article className="container" data-testid="home-lab-worksheet-es" style={{ padding: "clamp(2.5rem, 6vw, 4.5rem) 1.25rem 3rem", maxWidth: "760px" }}>
        <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 1.1 }}>Hoja de trabajo de preparación para Home Lab</h1>
        <p style={{ color: LAB.mist, lineHeight: 1.65 }}>
          Su primera semana, en una sola página. Gratis. Sin registro. Escriba en los espacios. No tiene que comprar nada para usarla.
        </p>
        <button
          type="button"
          onClick={() => window.print()}
          style={{ minHeight: "44px", border: "1px solid " + LAB.amber, background: "transparent", color: LAB.amber, padding: "0.6rem 1rem", cursor: "pointer" }}
        >
          Imprimir o guardar esta página
        </button>
        <ol style={{ paddingLeft: "1.2rem" }}>
          {ES_LAB_READINESS_PROMPTS.map((item) => (
            <li key={item.title} style={{ margin: "1.4rem 0" }}>
              <h2 style={{ fontSize: "1.2rem", marginBottom: "0.35rem" }}>{item.title}</h2>
              <p style={{ color: LAB.mist, marginTop: 0 }}>{item.prompt}</p>
              <div style={{ borderBottom: "1px solid " + LAB.line, minHeight: "2.4rem" }} />
              <div style={{ borderBottom: "1px solid " + LAB.line, minHeight: "2.4rem" }} />
            </li>
          ))}
        </ol>
        <h2 style={{ fontSize: "1.2rem" }}>Una primera semana sin comprar nada</h2>
        <p style={{ color: LAB.mist }}>Una cosa que puedo comenzar esta semana:</p>
        <div style={{ borderBottom: "1px solid " + LAB.line, minHeight: "2.4rem" }} />
      </article>
    </HomeLabLayout>
  );
}
