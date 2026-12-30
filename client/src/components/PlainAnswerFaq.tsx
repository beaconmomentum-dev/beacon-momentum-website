import { useLocation } from "wouter";
export interface PlainFaqItem {
  question: string;
  answer: string;
}

export default function PlainAnswerFaq({
  heading = "The plain answer",
  answer,
  faqs,
  tone = "dark",
}: {
  heading?: string;
  answer: string;
  faqs: PlainFaqItem[];
  tone?: "dark" | "light";
}) {
  const [location] = useLocation();
  const resolvedHeading = (location === "/es" || location.startsWith("/es/")) && heading === "The plain answer" ? "La respuesta directa" : heading;
  const text = tone === "dark" ? "rgba(247,241,229,0.82)" : "rgba(22,36,51,0.8)";
  const headingColor = tone === "dark" ? "#F7F1E5" : "#162433";
  const line = tone === "dark" ? "rgba(212,169,77,0.28)" : "rgba(22,36,51,0.14)";

  return (
    <section data-plain-answer="true" style={{ padding: "0 0 2.5rem" }}>
      <h2 style={{ margin: "0 0 0.8rem", color: headingColor, fontSize: "1.45rem" }}>{resolvedHeading}</h2>
      <p style={{ margin: 0, color: text, lineHeight: 1.7, maxWidth: "46rem" }}>{answer}</p>
      <h2 style={{ margin: "1.6rem 0 0.4rem", color: headingColor, fontSize: "1.25rem" }}>FAQ</h2>
      {faqs.map((item) => (
        <details key={item.question} style={{ borderTop: `1px solid ${line}`, padding: "0.75rem 0" }}>
          <summary style={{ cursor: "pointer", minHeight: "44px", display: "flex", alignItems: "center", color: headingColor }}>
            {item.question}
          </summary>
          <p style={{ color: text, lineHeight: 1.65, margin: "0.4rem 0 0" }}>{item.answer}</p>
        </details>
      ))}
    </section>
  );
}
