/**
 * Staged Spanish Pathfinder Assessment (/es/assessment).
 * Matches Assessment.tsx behavior: 5 questions, pillar scoring, sessionStorage
 * persistence (bm_pathfinder_progress), email capture via submitPathfinderResult,
 * and share link copy. Formal "usted", gated by WATCH_WEBINAR_SPANISH_ENABLED.
 */
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "wouter";
import NotFound from "@/pages/NotFound";
import SharedFooter from "@/components/SharedFooter";
import SharedNav from "@/components/SharedNav";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useDocumentLanguage, useWatchSpanishEnabled } from "@/lib/watchLanguage";
import { submitPathfinderResult } from "@/lib/ghl";
import { WATCH_WEBINAR_ES_METADATA } from "@shared/watchWebinarSpanish";
import { ES_ASSESSMENT } from "@shared/spanishPublicCopy";

const STORAGE_KEY = "bm_pathfinder_progress_es";

const PILLAR_LABELS: Record<string, string> = {
  life: "Beacon Life",
  work: "Beacon Work",
  venture: "Beacon Venture",
  systems: "Beacon Systems",
  labs: "Beacon Labs",
};
const PILLAR_COLORS: Record<string, string> = {
  life: "#2E7D6B",
  work: "#1A5C6B",
  venture: "#8B5E3C",
  systems: "#3D4F6B",
  labs: "#5C3D6B",
};

function scorePillar(answers: string[]): { primary: string; breakdown: Record<string, number> } {
  const breakdown: Record<string, number> = { life: 0, work: 0, venture: 0, systems: 0, labs: 0 };
  answers.forEach((ans, idx) => {
    const q = ES_ASSESSMENT.questions[idx];
    const opt = q?.options.find((o) => o.value === ans);
    if (opt) breakdown[opt.pillar] = (breakdown[opt.pillar] || 0) + 1;
  });
  const primary = Object.entries(breakdown).sort((a, b) => b[1] - a[1])[0][0];
  return { primary, breakdown };
}

export default function SpanishAssessmentPage() {
  const enabled = useWatchSpanishEnabled();
  useDocumentLanguage(enabled ? "es" : "en");
  usePageMeta({
    title: WATCH_WEBINAR_ES_METADATA.assessment.title,
    description: WATCH_WEBINAR_ES_METADATA.assessment.description,
    url: "/es/assessment",
    robots: "noindex, follow",
  });

  const [step, setStep] = useState<"intro" | "quiz" | "result">("intro");
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [result, setResult] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sendErr, setSendErr] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as { step?: "intro" | "quiz" | "result"; currentQ?: number; answers?: string[]; result?: string | null };
      if (saved.step) setStep(saved.step);
      if (typeof saved.currentQ === "number") setCurrentQ(saved.currentQ);
      if (Array.isArray(saved.answers)) setAnswers(saved.answers);
      if (saved.result) setResult(saved.result);
    } catch { /* ignore storage errors */ }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ step, currentQ, answers, result }));
    } catch { /* ignore storage errors */ }
  }, [step, currentQ, answers, result]);

  if (!enabled) return <NotFound />;

  const total = ES_ASSESSMENT.questions.length;
  const question = ES_ASSESSMENT.questions[currentQ];

  function choose(value: string) {
    const next = [...answers];
    next[currentQ] = value;
    setAnswers(next);
    if (currentQ + 1 < total) {
      setCurrentQ(currentQ + 1);
    } else {
      const scored = scorePillar(next);
      setResult(scored.primary);
      setStep("result");
    }
  }

  function restart() {
    setStep("intro");
    setCurrentQ(0);
    setAnswers([]);
    setResult(null);
    setSent(false);
    setSendErr("");
    try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
  }

  async function onCapture(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !result) return;
    setSending(true);
    setSendErr("");
    try {
      await submitPathfinderResult(email.trim(), result, Object.fromEntries(answers.map((a, i) => [String(i + 1), a])), firstName.trim() || undefined);
      setSent(true);
    } catch {
      setSendErr("No pudimos guardar su resultado en este momento. Puede escribir a support@beaconmomentum.com.");
    } finally {
      setSending(false);
    }
  }

  function shareResult() {
    if (!result || typeof window === "undefined") return;
    const shareUrl = window.location.origin + "/path/" + result;
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  const pillarKey = result as keyof typeof ES_ASSESSMENT.pillarTaglines | null;
  const pillarCopy = pillarKey ? { name: pillarKey.toUpperCase(), tagline: ES_ASSESSMENT.pillarTaglines[pillarKey], description: ES_ASSESSMENT.pillarDescriptions[pillarKey] } : null;
  const pillarColor = result ? PILLAR_COLORS[result] ?? "#1A5C6B" : "#1A5C6B";

  return (
    <div lang="es" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#FAF8F4", color: "#162433" }}>
      <SharedNav lang="es" />
      <main id="main-content" style={{ flex: 1 }}>
        <section style={{ background: "#0B1928", color: "#F5F0E8", padding: "3.5rem 0 3rem" }}>
          <div className="container" style={{ maxWidth: "760px", padding: "0 1.25rem" }}>
            <p style={{ color: "#C49F53", fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}>
              {ES_ASSESSMENT.eyebrow}
            </p>
            <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.1rem, 4.2vw, 3.2rem)", margin: "0.5rem 0 0.85rem" }}>
              {ES_ASSESSMENT.title}
            </h1>
            <p style={{ color: "rgba(245,243,236,0.82)", fontSize: "1.02rem", lineHeight: 1.7, margin: 0 }}>
              {ES_ASSESSMENT.lead}
            </p>
          </div>
        </section>

        <section style={{ padding: "3rem 0" }}>
          <div className="container" style={{ maxWidth: "760px", padding: "0 1.25rem" }}>
            {step === "intro" && (
              <div style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.14)", padding: "2rem" }}>
                <p style={{ color: "#4F5D6B", lineHeight: 1.7, marginTop: 0 }}>
                  Cinco preguntas breves, sin cuenta obligatoria. Al finalizar verá cuál de los cinco pilares de Beacon Momentum se ajusta mejor a su momento actual.
                </p>
                <button
                  type="button"
                  onClick={() => setStep("quiz")}
                  style={{ background: "#C49F53", color: "#0B1928", fontWeight: 800, padding: "0.9rem 1.4rem", border: 0, cursor: "pointer" }}
                >
                  {ES_ASSESSMENT.startButton}
                </button>
              </div>
            )}

            {step === "quiz" && question && (
              <div style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.14)", padding: "2rem" }}>
                <p style={{ color: "#4F5D6B", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.5rem" }}>
                  {ES_ASSESSMENT.questionOf(currentQ + 1, total)}
                </p>
                <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.9rem", margin: "0 0 0.5rem" }}>
                  {question.text}
                </h2>
                {"subtext" in question && question.subtext && (
                  <p style={{ color: "#4F5D6B", marginBottom: "1.25rem" }}>{question.subtext}</p>
                )}
                <div style={{ display: "grid", gap: "0.75rem", marginTop: "1.25rem" }}>
                  {question.options.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => choose(opt.value)}
                      style={{
                        textAlign: "left",
                        padding: "1rem 1.15rem",
                        background: answers[currentQ] === opt.value ? "#F3EBDC" : "#FAF8F4",
                        border: "1px solid rgba(22,36,51,0.18)",
                        color: "#162433",
                        fontSize: "0.96rem",
                        lineHeight: 1.5,
                        cursor: "pointer",
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {currentQ > 0 && (
                  <button
                    type="button"
                    onClick={() => setCurrentQ(currentQ - 1)}
                    style={{ marginTop: "1.25rem", background: "transparent", border: 0, color: "#1A5C6B", fontWeight: 700, cursor: "pointer" }}
                  >
                    ← Pregunta anterior
                  </button>
                )}
              </div>
            )}

            {step === "result" && result && pillarCopy && (
              <div style={{ background: "#fff", border: "2px solid " + pillarColor, padding: "2rem", display: "grid", gap: "1.25rem" }}>
                <div>
                  <p style={{ color: pillarColor, fontSize: "0.8rem", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", margin: 0 }}>
                    {ES_ASSESSMENT.resultEyebrow}
                  </p>
                  <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "2.2rem", margin: "0.4rem 0 0.5rem" }}>
                    {PILLAR_LABELS[result]} — {pillarCopy.tagline}
                  </h2>
                  <p style={{ color: "#2C2416", lineHeight: 1.7, margin: 0 }}>{pillarCopy.description}</p>
                </div>

                {!sent ? (
                  <form onSubmit={onCapture} style={{ background: "#FAF8F4", padding: "1.25rem", border: "1px solid rgba(22,36,51,0.12)", display: "grid", gap: "0.75rem" }}>
                    <h3 style={{ margin: 0, fontSize: "1.05rem" }}>Reciba su resumen por correo (opcional)</h3>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Nombre (opcional)"
                        style={{ padding: "0.7rem", border: "1px solid rgba(22,36,51,0.2)" }}
                      />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Correo electrónico"
                        style={{ padding: "0.7rem", border: "1px solid rgba(22,36,51,0.2)" }}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={sending}
                      style={{ background: pillarColor, color: "#fff", fontWeight: 700, padding: "0.75rem 1.15rem", border: 0, cursor: "pointer", justifySelf: "start" }}
                    >
                      {sending ? "Guardando…" : "Enviar mi resultado"}
                    </button>
                    {sendErr && <p role="alert" style={{ color: "#9B2C2C", margin: 0 }}>{sendErr}</p>}
                  </form>
                ) : (
                  <p role="status" style={{ color: "#1E5E4F", fontWeight: 700, margin: 0 }}>
                    Resultado guardado. Gracias por completar el Pathfinder Assessment.
                  </p>
                )}

                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
                  <Link
                    href="/es/the-watch/webinar"
                    style={{ background: "#C49F53", color: "#0B1928", fontWeight: 800, padding: "0.85rem 1.25rem", textDecoration: "none" }}
                  >
                    {ES_ASSESSMENT.webinarCta}
                  </Link>
                  <Link
                    href="/es/the-watch"
                    style={{ border: "1px solid #162433", color: "#162433", fontWeight: 700, padding: "0.85rem 1.25rem", textDecoration: "none" }}
                  >
                    {ES_ASSESSMENT.watchCta}
                  </Link>
                  <button type="button" onClick={shareResult} style={{ background: "transparent", border: "1px solid rgba(22,36,51,0.25)", padding: "0.8rem 1rem", cursor: "pointer" }}>
                    {copied ? "Enlace copiado" : "Compartir resultado"}
                  </button>
                  <button type="button" onClick={restart} style={{ background: "transparent", border: 0, color: "#4F5D6B", cursor: "pointer", textDecoration: "underline" }}>
                    {ES_ASSESSMENT.restartButton}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <SharedFooter lang="es" />
    </div>
  );
}
