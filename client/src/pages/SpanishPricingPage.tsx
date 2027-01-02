import { Link } from "wouter";
import NotFound from "@/pages/NotFound";
import PlainAnswerFaq from "@/components/PlainAnswerFaq";
import SharedFooter from "@/components/SharedFooter";
import SharedNav from "@/components/SharedNav";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useDocumentLanguage, useWatchSpanishEnabled } from "@/lib/watchLanguage";
import { watchRateAt } from "@shared/watchRate";
import { WATCH_WEBINAR_ES_METADATA } from "@shared/watchWebinarSpanish";

const WATCH_RATE = watchRateAt();

const C = {
  deep: "#162433",
  teal: "#2E7A7D",
  brass: "#C49F53",
  parchment: "#F5F3EC",
  line: "rgba(22, 36, 51, 0.16)",
  muted: "#586B7D",
  ink: "#1E293B",
};

const faqs = [
  {
    question: "¿Dónde conviene empezar?",
    answer: "Empiece gratis. Puede ver el webinar de The Watch, responder el Pathfinder Assessment en español o recibir el Beacon Brief semanal sin costo.",
  },
  {
    question: "¿The Watch tiene varios niveles de pago?",
    answer: "No. The Watch es una sola membresía anual de " + WATCH_RATE.price + " al año. Sentinel, Navigator y Quartermaster son etapas de participación que se obtienen con la práctica, no planes separados para comparar ni comprar.",
  },
  {
    question: "¿Qué pasa si todavía no desea comprar nada?",
    answer: "No pasa nada. Puede leer las guías en español, responder el Pathfinder Assessment o usar el Beacon Brief todo el tiempo que necesite antes de decidir.",
  },
  {
    question: "¿Cuál es la diferencia entre Beacon Momentum y Beacon Labs?",
    answer: "Beacon Momentum y The Watch son el espacio de formación y práctica para personas y operadores que desean dominar la IA sin perder su propio criterio. Beacon Labs ofrece revisiones e implementaciones para negocios locales, comenzando por el Full Signal Check ($49) y la Working Session ($297).",
  },
  {
    question: "¿Los precios incluyen financiamiento?",
    answer: "No. Aceptamos tarjeta de crédito o débito (y Apple Pay o Google Pay donde estén disponibles). No ofrecemos financiamiento.",
  },
];

export default function SpanishPricingPage() {
  const spanishEnabled = useWatchSpanishEnabled();
  useDocumentLanguage("es");
  usePageMeta({
    title: WATCH_WEBINAR_ES_METADATA.pricing.title,
    description: WATCH_WEBINAR_ES_METADATA.pricing.description,
    url: "/es/pricing",
    robots: spanishEnabled ? WATCH_WEBINAR_ES_METADATA.pricing.robots : "noindex, follow",
  });
  if (!spanishEnabled) return <NotFound />;

  return (
    <div lang="es" style={{ background: C.parchment, color: C.ink, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <SharedNav />
      <main id="main-content" style={{ flex: 1 }}>
        <section style={{ background: C.deep, color: C.parchment, padding: "4.5rem 1.25rem 3.5rem" }}>
          <div style={{ maxWidth: 1040, margin: "0 auto" }}>
            <p style={{ color: C.brass, fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: "0.9rem" }}>
              Precios vigentes · Beacon Momentum
            </p>
            <h1 style={{ fontFamily: "Georgia, serif", fontSize: "clamp(2rem, 4.5vw, 3.1rem)", lineHeight: 1.12, margin: "0 0 1.15rem", maxWidth: 780 }}>
              Comience gratis. Pague solo cuando un programa le resuelva algo concreto.
            </h1>
            <p style={{ color: "rgba(245,243,236,0.84)", fontSize: "1.06rem", lineHeight: 1.68, maxWidth: 700, margin: 0 }}>
              Cada opción tiene un precio claro en dólares estadounidenses (USD), sin niveles ocultos ni presión. Aquí puede ver qué es gratuito, qué incluye The Watch y cuáles son los servicios de Beacon Labs para negocios.
            </p>
          </div>
        </section>

        <section style={{ padding: "3.5rem 1.25rem", maxWidth: 1040, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem" }}>
            <article style={{ background: "#FFFFFF", border: "1px solid " + C.line, padding: "1.75rem", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <p style={{ color: C.teal, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", margin: "0 0 0.5rem" }}>Primer paso</p>
                <h2 style={{ fontFamily: "Georgia, serif", fontSize: "1.45rem", color: C.deep, margin: "0 0 0.4rem" }}>Inicio gratuito</h2>
                <p style={{ fontSize: "1.65rem", fontWeight: 800, color: C.deep, margin: "0 0 1rem" }}>$0</p>
                <p style={{ color: C.muted, fontSize: "0.95rem", lineHeight: 1.65, margin: "0 0 1rem" }}>
                  Explore Beacon Momentum antes de gastar un dólar: el webinar de The Watch, el Pathfinder Assessment de cinco preguntas, las guías de campo y el boletín semanal Beacon Brief.
                </p>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", marginTop: "1rem" }}>
                <Link href="/es/the-watch/webinar" style={{ background: C.deep, color: C.parchment, padding: "0.7rem 1rem", textDecoration: "none", fontSize: "0.82rem", fontWeight: 700 }}>Ver el webinar</Link>
                <Link href="/es/assessment" style={{ border: "1px solid " + C.deep, color: C.deep, padding: "0.7rem 1rem", textDecoration: "none", fontSize: "0.82rem", fontWeight: 700 }}>Pathfinder Assessment</Link>
              </div>
            </article>

            <article style={{ background: "#FFFFFF", border: "2px solid " + C.brass, padding: "1.75rem", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <p style={{ color: C.teal, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", margin: "0 0 0.5rem" }}>Membresía anual</p>
                <h2 style={{ fontFamily: "Georgia, serif", fontSize: "1.45rem", color: C.deep, margin: "0 0 0.4rem" }}>The Watch</h2>
                <p style={{ fontSize: "1.65rem", fontWeight: 800, color: C.deep, margin: "0 0 0.25rem" }}>
                  {WATCH_RATE.price} <span style={{ fontSize: "0.9rem", fontWeight: 600, color: C.muted }}>/ año</span>
                </p>
                <p style={{ color: C.muted, fontSize: "0.84rem", margin: "0 0 1rem" }}>Una sola membresía anual. Sin niveles ocultos.</p>
                <p style={{ color: C.muted, fontSize: "0.95rem", lineHeight: 1.65, margin: "0 0 1rem" }}>
                  Clases en video con kits iniciales, guías de campo, Pathfinder Assessment, The Dock, sesiones de Harbor Hour y The Keeper&apos;s Log para construir su práctica real con IA.
                </p>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", marginTop: "1rem" }}>
                <Link href="/es/the-watch" style={{ background: C.brass, color: C.deep, padding: "0.7rem 1rem", textDecoration: "none", fontSize: "0.82rem", fontWeight: 800 }}>Conocer The Watch</Link>
                <Link href="/es/the-watch/checkout" style={{ border: "1px solid " + C.deep, color: C.deep, padding: "0.7rem 1rem", textDecoration: "none", fontSize: "0.82rem", fontWeight: 700 }}>Inscribirse ahora</Link>
              </div>
            </article>

            <article style={{ background: "#FFFFFF", border: "1px solid " + C.line, padding: "1.75rem", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <p style={{ color: C.teal, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", margin: "0 0 0.5rem" }}>Mejora opcional</p>
                <h2 style={{ fontFamily: "Georgia, serif", fontSize: "1.45rem", color: C.deep, margin: "0 0 0.4rem" }}>DIY Home Lab</h2>
                <p style={{ fontSize: "1.65rem", fontWeight: 800, color: C.deep, margin: "0 0 0.25rem" }}>
                  total $1,497 <span style={{ fontSize: "0.9rem", fontWeight: 600, color: C.muted }}>o total $1,997 con Building Agents Securely</span>
                </p>
                <p style={{ color: C.muted, fontSize: "0.84rem", margin: "0 0 1rem" }}>Su año de The Watch está incluido en el total. Elija una sola mejora, o ninguna.</p>
                <p style={{ color: C.muted, fontSize: "0.95rem", lineHeight: 1.65, margin: "0 0 1rem" }}>
                  Guía paso a paso para armar su propio DIY Home Lab y construir agentes de forma segura en equipo que usted controla.
                </p>
              </div>
              <div style={{ marginTop: "1rem" }}>
                <Link href="/es/the-watch/webinar-checkout" style={{ border: "1px solid " + C.deep, color: C.deep, padding: "0.7rem 1rem", textDecoration: "none", fontSize: "0.82rem", fontWeight: 700, display: "inline-block" }}>Ver las opciones de The Watch</Link>
              </div>
            </article>
          </div>

          <div style={{ marginTop: "2.5rem", background: "#FFFFFF", border: "1px solid " + C.line, padding: "2rem" }}>
            <p style={{ color: C.teal, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", margin: "0 0 0.5rem" }}>Servicios para negocios · Beacon Labs</p>
            <h2 style={{ fontFamily: "Georgia, serif", fontSize: "1.55rem", color: C.deep, margin: "0 0 0.85rem" }}>
              Si busca visibilidad local o implementación para su empresa
            </h2>
            <p style={{ color: C.muted, fontSize: "0.96rem", lineHeight: 1.68, maxWidth: 760, margin: "0 0 1.25rem" }}>
              Beacon Labs es nuestro estudio técnico en <a href="https://beaconlabs.ai/" style={{ color: C.teal, fontWeight: 700 }}>beaconlabs.ai</a>. Puede empezar con un diagnóstico concreto antes de comprometerse con un proyecto mayor:
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem" }}>
              <div style={{ border: "1px solid " + C.line, padding: "1.1rem", background: C.parchment }}>
                <strong style={{ color: C.deep }}>Full Signal Check — $49</strong>
                <p style={{ color: C.muted, fontSize: "0.9rem", lineHeight: 1.55, margin: "0.45rem 0 0.75rem" }}>
                  Revisión escrita de cómo aparece su negocio en buscadores y respuestas de IA, con sus tres prioridades inmediatas.
                </p>
                <a href="https://beaconlabs.ai/signal-check/full" style={{ color: C.teal, fontSize: "0.85rem", fontWeight: 700 }}>Ver Full Signal Check →</a>
              </div>
              <div style={{ border: "1px solid " + C.line, padding: "1.1rem", background: C.parchment }}>
                <strong style={{ color: C.deep }}>Working Session — $297</strong>
                <p style={{ color: C.muted, fontSize: "0.9rem", lineHeight: 1.55, margin: "0.45rem 0 0.75rem" }}>
                  Sesión de trabajo directa de 60 minutos para revisar su operación, sitio o automatización y salir con un plan claro.
                </p>
                <a href="https://beaconlabs.ai/working-session" style={{ color: C.teal, fontSize: "0.85rem", fontWeight: 700 }}>Ver Working Session →</a>
              </div>
            </div>
          </div>

          <div style={{ marginTop: "2.5rem", fontSize: "0.9rem", color: C.muted, display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <Link href="/es/refund" style={{ color: C.teal, fontWeight: 600 }}>Política de reembolsos y cancelación</Link>
            <Link href="/es/terms" style={{ color: C.teal, fontWeight: 600 }}>Términos de uso</Link>
            <Link href="/es/privacy" style={{ color: C.teal, fontWeight: 600 }}>Aviso de privacidad</Link>
            <Link href="/es/contact" style={{ color: C.teal, fontWeight: 600 }}>Contacto</Link>
          </div>
        </section>

        <PlainAnswerFaq
          heading="Preguntas frecuentes sobre precios"
          answer={`Comience gratis con el webinar de The Watch, el Pathfinder Assessment o el Beacon Brief. The Watch cuesta ${WATCH_RATE.price} al año en una sola membresía anual sin niveles ocultos.`}
          faqs={faqs}
        />
      </main>
      <SharedFooter />
    </div>
  );
}
