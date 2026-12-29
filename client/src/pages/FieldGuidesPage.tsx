import { useState } from "react";
import { Link, useLocation } from "wouter";
import { BookOpen, Headphones, ArrowRight, ShieldCheck } from "lucide-react";
import SharedFooter from "@/components/SharedFooter";
import SharedNav from "@/components/SharedNav";
import { usePageMeta } from "@/hooks/usePageMeta";

const GUIDES = [
  {
    slug: "machine-layer-method",
    brand: "Beacon Momentum",
    title: "The Machine-Layer Method",
    subtitle: "Calm systems thinking for practical AI use.",
    subtitleEs: "Pensamiento sistémico sereno para el uso práctico de la IA.",
    description: "A practical guide to identifying where AI can remove friction without outsourcing judgment, attention, or responsibility.",
    descriptionEs: "Una guía práctica para identificar dónde la IA puede reducir la fricción sin delegar el criterio, la atención ni la responsabilidad.",
    thumbnail: "/images/field-guides/machine-layer-method-thumbnail.png",
    cover: "/images/field-guides/machine-layer-method-cover.png",
  },
  {
    slug: "thoughtful-automation-map",
    brand: "Beacon Momentum",
    title: "The Thoughtful Automation Map",
    subtitle: "Low-risk systems for reducing repeated friction.",
    subtitleEs: "Sistemas de bajo riesgo para reducir la fricción repetitiva.",
    description: "A grounded method for selecting, designing, and reviewing automations that create momentum without making life more brittle.",
    descriptionEs: "Un método realista para elegir, diseñar y revisar automatizaciones que generen avance sin volver su vida más frágil.",
    thumbnail: "/images/field-guides/thoughtful-automation-map-thumbnail.png",
    cover: "/images/field-guides/thoughtful-automation-map-cover.png",
  },
  {
    slug: "evidence-layer",
    brand: "Beacon Momentum",
    title: "The Evidence Layer",
    subtitle: "Trust, proof, and public credibility.",
    subtitleEs: "Confianza, pruebas y credibilidad pública.",
    description: "Build a useful public record of how you think, what you have learned, and why people can trust your work.",
    descriptionEs: "Construya un registro público útil de cómo piensa, qué ha aprendido y por qué las personas pueden confiar en su trabajo.",
    thumbnail: "/images/field-guides/evidence-layer-thumbnail.png",
    cover: "/images/field-guides/evidence-layer-cover.png",
  },
  {
    slug: "ethical-architect",
    brand: "Beacon Momentum",
    title: "The Ethical Architect",
    subtitle: "Responsible AI-assisted independent work.",
    subtitleEs: "Trabajo independiente responsable con apoyo de IA.",
    description: "A practical decision framework for using AI in independent work while protecting people, privacy, and your own standards.",
    descriptionEs: "Un marco práctico de decisión para usar la IA en el trabajo independiente protegiendo a las personas, la privacidad y sus propios estándares.",
    thumbnail: "/images/field-guides/ethical-architect-thumbnail.png",
    cover: "/images/field-guides/ethical-architect-cover.png",
  },
  {
    slug: "clear-website-protocol",
    brand: "Beacon Momentum",
    title: "The Clear Website Protocol",
    subtitle: "Website clarity, trust, and next-step design.",
    subtitleEs: "Claridad web, confianza y diseño del siguiente paso.",
    description: "A useful framework for making a website easier to understand, easier to trust, and easier for the right visitor to act on.",
    descriptionEs: "Un marco útil para lograr que un sitio web sea más fácil de entender, más confiable y más claro para que el visitante adecuado actúe.",
    thumbnail: "/images/field-guides/clear-website-protocol-thumbnail.png",
    cover: "/images/field-guides/clear-website-protocol-cover.png",
  },
  {
    slug: "ai-without-fear",
    brand: "Digital Grandpa",
    title: "AI Without Fear",
    subtitle: "A calm guide to safety, confidence, and connection.",
    subtitleEs: "Una guía serena sobre seguridad, confianza y conexión.",
    description: "A human-centered introduction to AI that emphasizes good judgment, privacy, scam awareness, and staying connected to the people who matter.",
    descriptionEs: "Una introducción centrada en las personas que pone el foco en el buen criterio, la privacidad, la prevención de estafas y el vínculo con quienes importan.",
    thumbnail: "/images/field-guides/ai-without-fear-thumbnail.png",
    cover: "/images/field-guides/ai-without-fear-cover.png",
  },
];

const ES_FREE_PDFS = [
  { slug: "readiness-map", title: "The Readiness Map — Hoja de trabajo imprimible (PDF)" },
  { slug: "define-your-freedom", title: "Defina su libertad — Informe y hoja de trabajo (PDF)" },
  { slug: "outage-plan", title: "El Plan de Contingencia de Una Página + «Cuando parpadean las luces» (PDF)" },
  { slug: "signal-starter-pack", title: "The Signal Starter Pack — 5 informes fundamentales (PDF)" },
  { slug: "founder-letter", title: "Carta del fundador: La visión que mantuvimos, lo que construimos y lo que sigue (PDF)" },
] as const;

export default function FieldGuidesPage() {
  const [location] = useLocation();
  const es = location === "/es/field-guides" || location.startsWith("/es/field-guides");

  usePageMeta({
    title: es ? "Guías de campo — Beacon Momentum" : "Field Guides — Beacon Momentum",
    description: es
      ? "Seis guías enfocadas para quienes buscan sistemas útiles, criterio sereno y una relación más responsable con la IA, además de cinco PDFs gratuitos en español por correo."
      : "Six focused guides for people who want useful systems, calmer judgment, and a more responsible relationship with AI.",
    url: es ? "/es/field-guides" : "/field-guides",
  });

  const [selectedSlug, setSelectedSlug] = useState<string>(ES_FREE_PDFS[0].slug);
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [updates, setUpdates] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");

  async function requestPdf(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setDownloadUrl("");
    try {
      const res = await fetch("/api/readiness-map/es-pdf-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: selectedSlug, email, firstName, updates }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "No pudimos enviar el PDF en este momento. Intente de nuevo.");
        return;
      }
      setDownloadUrl(data.downloadUrl || "");
    } catch {
      setError("No pudimos conectar con el servidor. Intente de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#102337]">
      <SharedNav />
      <main id="main-content">
        <section className="bg-[#102337] px-6 pb-20 pt-28 text-white">
          <div className="mx-auto max-w-6xl">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#D8A94A]">
              {es ? "Guías de campo de Beacon Momentum" : "Beacon Momentum Field Guides"}
            </p>
            <h1 className="max-w-4xl font-ui text-4xl font-bold leading-tight md:text-6xl">
              {es
                ? "Orientación práctica para el trabajo que tiene por delante."
                : "Practical guidance for the work in front of you."}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70">
              {es
                ? "Seis guías enfocadas para personas que buscan sistemas útiles, un criterio más sereno y una relación más responsable con la IA. Cada edición se produce de forma independiente, se aloja en nuestro propio sitio y está pensada para usarse, no solo para leerse."
                : "Six focused guides for people who want useful systems, calmer judgment, and a more responsible relationship with AI. Each release is independently produced, self-hosted, and built to be used—not merely read."}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-14">
          <div className="mb-10 grid gap-6 border-b border-[#102337]/15 pb-10 md:grid-cols-[1.25fr_.75fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1A5C6B]">
                {es ? "Estructura simple de compra" : "Simple retail structure"}
              </p>
              <h2 className="mt-3 font-ui text-3xl font-bold">
                {es ? "Elija el formato que mejor se adapte a su vida." : "Choose the format that fits your life."}
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="border border-[#1A5C6B]/30 bg-white p-4">
                <BookOpen className="mb-3 h-5 w-5 text-[#1A5C6B]" />
                <strong className="block text-xl">$27</strong>
                <span className="text-[#4E6670]">{es ? "Guía imprimible (en inglés)" : "Printable guide"}</span>
              </div>
              <div className="border border-[#D8A94A]/50 bg-[#FFF9E9] p-4">
                <Headphones className="mb-3 h-5 w-5 text-[#A7731E]" />
                <strong className="block text-xl">$34</strong>
                <span className="text-[#6E5A30]">{es ? "Guía + audio MP3 con la voz de Bob (en inglés)" : "Guide + Bob-voice MP3"}</span>
              </div>
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {GUIDES.map((guide) => (
              <article key={guide.slug} className="overflow-hidden border border-[#102337]/15 bg-white">
                <div className="grid grid-cols-[1.65fr_.85fr] gap-0 bg-[#0F2237]">
                  <img src={guide.thumbnail} alt={es ? `Ilustración de ${guide.title}` : `${guide.title} artwork`} className="h-52 w-full object-cover" />
                  <img src={guide.cover} alt={es ? `Portada de ${guide.title}` : `${guide.title} book cover`} className="h-52 w-full object-contain p-4" />
                </div>
                <div className="p-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#1A5C6B]">{guide.brand}</p>
                  <h2 className="mt-2 font-ui text-2xl font-bold">{guide.title}</h2>
                  <p className="mt-1 font-medium text-[#A7731E]">{es ? guide.subtitleEs : guide.subtitle}</p>
                  <p className="mt-4 text-sm leading-relaxed text-[#4E6670]">{es ? guide.descriptionEs : guide.description}</p>
                  <div className="mt-6 flex items-center justify-between border-t border-[#102337]/10 pt-5">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#315760]">
                      <ShieldCheck className="h-4 w-4" />
                      {es ? "Entrega directa desde nuestro sitio" : "Owned-site delivery"}
                    </span>
                    {guide.brand === "Digital Grandpa" ? (
                      <Link href="/digital-grandpa/library" className="inline-flex items-center gap-2 text-sm font-semibold text-[#1A5C6B]">
                        {es ? "Explorar Digital Grandpa" : "Explore Digital Grandpa"} <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <Link href={es ? "/es/contact" : "/contact"} className="inline-flex items-center gap-2 text-sm font-semibold text-[#1A5C6B]">
                        {es ? "Solicitar enlace de compra" : "Request release link"} <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {es && (
            <section className="mt-14 border border-[#102337]/15 bg-white p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1A5C6B]">
                PDFs gratuitos en español por correo electrónico
              </p>
              <h2 className="mt-2 font-ui text-2xl font-bold">
                Solicite cualquiera de los 5 PDFs gratuitos en español
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4E6670]">
                Elija el documento que desea recibir e ingrese su correo electrónico. Le enviaremos el enlace de descarga en español directamente a su bandeja de entrada.
              </p>
              <form onSubmit={requestPdf} className="mt-6 grid gap-4">
                <label className="grid gap-1 text-sm font-semibold">
                  Documento PDF en español
                  <select
                    value={selectedSlug}
                    onChange={(e) => setSelectedSlug(e.target.value)}
                    className="min-h-11 border border-[#102337]/25 bg-[#FAF8F4] px-3 py-2 text-sm font-normal"
                  >
                    {ES_FREE_PDFS.map((pdf) => (
                      <option key={pdf.slug} value={pdf.slug}>
                        {pdf.title}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="grid gap-1 text-sm font-semibold">
                    Nombre (opcional)
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Su nombre"
                      className="min-h-11 border border-[#102337]/25 bg-[#FAF8F4] px-3 py-2 text-sm font-normal"
                    />
                  </label>
                  <label className="grid gap-1 text-sm font-semibold">
                    Correo electrónico *
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="usted@ejemplo.com"
                      className="min-h-11 border border-[#102337]/25 bg-[#FAF8F4] px-3 py-2 text-sm font-normal"
                    />
                  </label>
                </div>
                <label className="flex items-start gap-2 text-sm text-[#4E6670]">
                  <input
                    type="checkbox"
                    checked={updates}
                    onChange={(e) => setUpdates(e.target.checked)}
                    className="mt-1"
                  />
                  <span>
                    Sí, deseo recibir notas ocasionales de Beacon Momentum en español por correo electrónico. Puedo darme de baja en cualquier momento.
                  </span>
                </label>
                {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
                {downloadUrl && (
                  <p role="status" className="text-sm font-medium text-[#1A5C6B]">
                    Enviamos el enlace a su correo. También puede{" "}
                    <a href={downloadUrl} className="font-bold underline">descargar el PDF aquí</a>.
                  </p>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex min-h-11 w-fit items-center bg-[#102337] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#1A5C6B] disabled:opacity-60"
                >
                  {busy ? "Enviando enlace…" : "Recibir PDF en español por correo"}
                </button>
              </form>
            </section>
          )}
        </section>
      </main>
      <SharedFooter />
    </div>
  );
}
