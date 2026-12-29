/**
 * Staged Spanish Pathfinder Assessment (/es/assessment).
 * Mirrors the 5-question Pathfinder Assessment in neutral Latin American
 * Spanish using formal "usted". Gated by WATCH_WEBINAR_SPANISH_ENABLED.
 */
import { useState } from "react";
import { Link } from "wouter";
import NotFound from "@/pages/NotFound";
import SharedFooter from "@/components/SharedFooter";
import SharedNav from "@/components/SharedNav";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useDocumentLanguage, useWatchSpanishEnabled } from "@/lib/watchLanguage";
import { WATCH_WEBINAR_ES_METADATA } from "@shared/watchWebinarSpanish";
import { ES_ASSESSMENT } from "@shared/spanishPublicCopy";

const PILLAR_ORDER = ["life", "work", "venture", "systems", "labs"] as const;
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

  if (!enabled) return <NotFound />;

  const total = ES_ASSESSMENT.questions.length;
  const question = ES_ASSESSMENT.questions[currentQ];
  const scored = step === "result" ? scorePillar(answers) : null;

  function choose(value: string) {
    const next = [...answers];
    next[currentQ] = value;
    setAnswers(next);
    if (currentQ + 1 < total) {
      setCurrentQ(currentQ + 1);
    } else {
      setStep("result");
    }
  }

  return (
    <div lang="es" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#FAF8F4", color: "#162433" }}>
      <SharedNav lang="es" />
      <main id="main-content" style={{ flex: 1 }}>
        <section style={{ background: "#0B1928", color: "#F5F0E8", padding: "3.5rem 0 3rem" }}>
          <div className="container" style={{ maxWidth: "820px", padding: "0 1.25rem" }}>
            <p style={{ color: "#C49F53", fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}>
              {ES_ASSESSMENT.eyebrow}
            </p>
            <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.2rem, 4.5vw, 3.2rem)", margin: "0.5rem 0 0.85rem" }}>
              {ES_ASSESSMENT.title}
            </h1>
            <p style={{ color: "rgba(245,243,236,0.82)", fontSize: "1.05rem", lineHeight: 1.7, margin: 0 }}>
              {ES_ASSESSMENT.lead}
            </p>
          </div>
        </section>

        <section style={{ padding: "3rem 0" }}>
          <div className="container" style={{ maxWidth: "760px", padding: "0 1.25rem" }}>
            {step === "intro" && (
              <div style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.14)", padding: "2rem" }}>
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
                        background: "#FAF8F4",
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
                    style={{ marginTop: "1.25rem", background: "transparent", border: 0, color: "#4F5D6B", textDecoration: "underline", cursor: "pointer" }}
                  >
                    ← {ES_ASSESSMENT.backButton}
                  </button>
                )}
              </div>
            )}

            {step === "result" && scored && (
              <div style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.14)", padding: "2rem" }}>
                <p style={{ color: PILLAR_COLORS[scored.primary], fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em" }}>
                  {ES_ASSESSMENT.resultEyebrow}
                </p>
                <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "2.2rem", margin: "0.4rem 0 0.75rem" }}>
                  {PILLAR_LABELS[scored.primary]}
                </h2>
                <p style={{ fontWeight: 600, marginBottom: "0.75rem" }}>{ES_ASSESSMENT.pillarTaglines[scored.primary]}</p>
                <p style={{ color: "#4F5D6B", lineHeight: 1.7, marginBottom: "1.5rem" }}>
                  {ES_ASSESSMENT.pillarDescriptions[scored.primary]}
                </p>

                <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.75rem" }}>{ES_ASSESSMENT.breakdownHeading}</h3>
                <div style={{ display: "grid", gap: "0.65rem", marginBottom: "1.75rem" }}>
                  {PILLAR_ORDER.map((pillar) => {
                    const count = scored.breakdown[pillar] ?? 0;
                    const pct = Math.round((count / total) * 100);
                    return (
                      <div key={pillar}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", marginBottom: "0.2rem" }}>
                          <span>{PILLAR_LABELS[pillar]}</span>
                          <span>{pct}%</span>
                        </div>
                        <div style={{ height: "8px", background: "#E8E4DC" }}>
                          <div style={{ width: pct + "%", height: "100%", background: PILLAR_COLORS[pillar] }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.75rem" }}>{ES_ASSESSMENT.nextStepsHeading}</h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem", alignItems: "center" }}>
                  <Link href="/es/the-watch" style={{ background: "#C49F53", color: "#0B1928", fontWeight: 800, padding: "0.85rem 1.25rem", textDecoration: "none" }}>
                    {ES_ASSESSMENT.watchCta}
                  </Link>
                  <Link href="/es/the-watch/webinar" style={{ border: "1px solid #162433", color: "#162433", fontWeight: 600, padding: "0.8rem 1.2rem", textDecoration: "none" }}>
                    {ES_ASSESSMENT.webinarCta}
                  </Link>
                  <button
                    type="button"
                    onClick={() => { setAnswers([]); setCurrentQ(0); setStep("intro"); }}
                    style={{ background: "transparent", border: 0, color: "#4F5D6B", textDecoration: "underline", cursor: "pointer" }}
                  >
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
