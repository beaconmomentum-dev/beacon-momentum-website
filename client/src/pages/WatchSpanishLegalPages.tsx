/** Draft Spanish privacy, terms, and refund pages for the Spanish Watch funnel. */
import type { CSSProperties } from "react";
import { Link } from "wouter";
import NotFound from "@/pages/NotFound";
import SharedFooter from "@/components/SharedFooter";
import SharedNav from "@/components/SharedNav";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useDocumentLanguage, useWatchSpanishEnabled } from "@/lib/watchLanguage";
import { ES_LEGAL_ENGLISH_LINK, ES_LEGAL_NOTICE } from "@shared/watchWebinarSpanishCopy";
import { ES_PRIVACY, ES_REFUND, ES_TERMS, type LegalDocument } from "@shared/watchSpanishLegal";
import { WATCH_WEBINAR_ES_METADATA } from "@shared/watchWebinarSpanish";

const h2Style: CSSProperties = {
  fontFamily: "'Cormorant Garamond', Georgia, serif",
  fontWeight: 600,
  fontSize: "1.5rem",
  marginBottom: "1rem",
  marginTop: "2.75rem",
};
const h3Style: CSSProperties = { ...h2Style, fontSize: "1.15rem", marginTop: "1.75rem", marginBottom: "0.75rem" };
const pStyle: CSSProperties = { marginBottom: "1.5rem", lineHeight: 1.7 };

function linkify(text: string) {
  const parts = text.split(/(support@beaconmomentum\.com)/g);
  return parts.map((part, index) =>
    part === "support@beaconmomentum.com" ? (
      <a key={index} href="mailto:support@beaconmomentum.com" style={{ textDecoration: "underline" }}>
        {part}
      </a>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

function SpanishLegalPage({ doc, meta }: { doc: LegalDocument; meta: { title: string; description: string; robots: string } }) {
  const enabled = useWatchSpanishEnabled();
  useDocumentLanguage(enabled ? "es" : "en");
  usePageMeta({ title: meta.title, description: meta.description, url: doc.path, robots: enabled ? meta.robots : "noindex, follow" });
  if (!enabled) return <NotFound />;
  return (
    <div lang="es" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <SharedNav />
      <main id="main-content" style={{ flex: 1 }}>
        <article className="container" style={{ maxWidth: "820px", padding: "3rem 1.25rem 4rem" }}>
          <p style={{ textTransform: "uppercase", letterSpacing: "0.14em", fontSize: "0.75rem", fontWeight: 700 }}>{doc.eyebrow}</p>
          <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 600, fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 1.1 }}>
            {doc.title}
          </h1>
          <p>{doc.updated}</p>
          <p style={{ ...pStyle, padding: "0.9rem 1rem", border: "1px solid rgba(0,0,0,0.15)" }}>
            {ES_LEGAL_NOTICE}{" "}
            <a href={doc.englishPath} lang="en" style={{ textDecoration: "underline" }}>
              {ES_LEGAL_ENGLISH_LINK}
            </a>
          </p>
          {doc.blocks.map((block, index) => {
            if (block.kind === "h2") return <h2 key={index} style={h2Style}>{block.text}</h2>;
            if (block.kind === "h3") return <h3 key={index} style={h3Style}>{block.text}</h3>;
            if (block.kind === "note") {
              return (
                <p key={index} style={pStyle}>
                  <strong>{block.label}</strong> {linkify(block.text)}
                </p>
              );
            }
            if (block.kind === "table") {
              return (
                <div key={index} style={{ overflowX: "auto", marginBottom: "1.5rem" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
                    <thead>
                      <tr>
                        {block.headers.map((header) => (
                          <th key={header} scope="col" style={{ textAlign: "left", borderBottom: "2px solid currentColor", padding: "0.5rem" }}>
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, rowIndex) => (
                        <tr key={rowIndex}>
                          {row.map((cell, cellIndex) => (
                            <td key={cellIndex} style={{ borderBottom: "1px solid rgba(0,0,0,0.15)", padding: "0.5rem", verticalAlign: "top" }}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            }
            return <p key={index} style={pStyle}>{linkify(block.text)}</p>;
          })}
          <p style={pStyle}>
            <Link href="/es/privacy">Aviso de privacidad</Link>
            {" · "}
            <Link href="/es/terms">Términos de uso</Link>
            {" · "}
            <Link href="/es/refund">Política de reembolsos y cancelación</Link>
            {" · "}
            <Link href="/es/the-watch/webinar">Volver al webinar de The Watch</Link>
          </p>
        </article>
      </main>
      <SharedFooter lang="es" />
    </div>
  );
}

export function SpanishPrivacyPage() {
  return <SpanishLegalPage doc={ES_PRIVACY} meta={WATCH_WEBINAR_ES_METADATA.privacy} />;
}
export function SpanishTermsPage() {
  return <SpanishLegalPage doc={ES_TERMS} meta={WATCH_WEBINAR_ES_METADATA.terms} />;
}
export function SpanishRefundPage() {
  return <SpanishLegalPage doc={ES_REFUND} meta={WATCH_WEBINAR_ES_METADATA.refund} />;
}
