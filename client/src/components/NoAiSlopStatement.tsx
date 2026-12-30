import { useLocation } from "wouter";
import { ES_NO_AI_SLOP, NO_AI_SLOP } from "@shared/homeLabCopy";

/** Red prohibition mark with the words "AI slop" behind it, beside Bob's statement. */
export default function NoAiSlopStatement({ lang }: { lang?: "en" | "es" } = {}) {
  const [location] = useLocation();
  const es = lang === "es" || (lang !== "en" && (location === "/es" || location.startsWith("/es/")));

  return (
    <aside
      aria-label={es ? "Sin contenido basura de IA" : "No AI slop"}
      data-testid="no-ai-slop"
      className="no-ai-slop"
      style={{
        display: "grid",
        gridTemplateColumns: "auto minmax(0, 1.2fr) minmax(0, 0.8fr)",
        gap: "1.25rem",
        alignItems: "center",
        margin: "0 auto",
        maxWidth: "1100px",
        padding: "1.5rem",
        border: "1px solid rgba(196, 56, 45, 0.45)",
        background: "rgba(196, 56, 45, 0.08)",
      }}
    >
      <svg aria-hidden="true" viewBox="0 0 88 88" width="88" height="88" style={{ display: "block" }}>
        <text x="44" y="48" textAnchor="middle" fill="#8A8175" fontFamily="ui-sans-serif, system-ui, sans-serif" fontSize="13" fontWeight="700">
          AI slop
        </text>
        <circle cx="44" cy="44" r="32" fill="none" stroke="#C4382D" strokeWidth="6" />
        <line x1="22" y1="66" x2="66" y2="22" stroke="#C4382D" strokeWidth="6" strokeLinecap="round" />
      </svg>
      <p style={{ margin: 0, lineHeight: 1.6, color: "#F7F1E5" }}>
        <strong>{es ? ES_NO_AI_SLOP.heading : "No AI slop."}</strong>{" "}
        {es ? ES_NO_AI_SLOP.lead : NO_AI_SLOP.lead.replace(/^No AI slop\.\s*/, "")} — {es ? ES_NO_AI_SLOP.signature : NO_AI_SLOP.signature}
      </p>
      <p style={{ margin: 0, lineHeight: 1.6, color: "rgba(247,241,229,0.86)" }}>
        {es ? ES_NO_AI_SLOP.avatar : NO_AI_SLOP.avatar}
      </p>
    </aside>
  );
}
