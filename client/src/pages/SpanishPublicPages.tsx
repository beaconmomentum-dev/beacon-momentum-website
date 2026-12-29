/**
 * Staged Spanish public pages for Beacon Momentum (/es, /es/the-watch,
 * /es/about, /es/contact, /es/field-guides, /es/home-lab-pack,
 * /es/home-lab-webinar/worksheet).
 *
 * Faithful, full-content translations of Home.tsx, TheWatchPage.tsx,
 * AboutPage.tsx, and ContactPage.tsx in neutral Latin American Spanish with
 * formal "usted". Kept separate from English page components so PR #74 and
 * English edits never conflict. All routes render NotFound when
 * WATCH_WEBINAR_SPANISH_ENABLED is off.
 */
import { useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  FileText,
  HeartHandshake,
  Lightbulb,
  UsersRound,
} from "lucide-react";
import { Link } from "wouter";
import NotFound from "@/pages/NotFound";
import BeaconRouteLockup from "@/components/BeaconRouteLockup";
import HomeLabLayout, { LAB } from "@/components/HomeLabLayout";
import { HOME_LAB_PACKAGES, formatUsd } from "@shared/homeLab";
import FrontDoorLadder from "@/components/FrontDoorLadder";
import HomeEmailCapture from "@/components/HomeEmailCapture";
import LightSongs from "@/components/LightSongs";
import PlainAnswerFaq from "@/components/PlainAnswerFaq";
import SharedFooter from "@/components/SharedFooter";
import SharedNav from "@/components/SharedNav";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useDocumentLanguage, useWatchSpanishEnabled } from "@/lib/watchLanguage";
import { watchRateAt } from "@shared/watchRate";
import { WATCH_WEBINAR_ES_METADATA } from "@shared/watchWebinarSpanish";
import {
  ES_CONTACT,
  ES_FIELD_GUIDES,
  ES_HOME_LAB_UPGRADES,
} from "@shared/spanishPublicCopy";
const EsShell = SpanishShell;
const ES_HOME_LAB_PACK = ES_HOME_LAB_UPGRADES;

const WATCH_RATE = watchRateAt();

const WATCH_RATE_LINE_ES = WATCH_RATE.founding
  ? "La tarifa de Año Fundador es de $497 al año hasta el 31 de diciembre de 2026; a partir del 1 de enero de 2027 pasa a $997 al año."
  : "La membresía anual de The Watch es de $997 al año.";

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

const WATCH_COLORS = {
  deep: "#162433",
  water: "#223345",
  teal: "#2E7A7D",
  brass: "#C49F53",
  parchment: "#F5F3EC",
  mist: "rgba(245, 243, 236, 0.76)",
  line: "rgba(196, 159, 83, 0.28)",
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

const btnOutlineLight: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  border: "1px solid rgba(245, 243, 236, 0.45)",
  color: C.cream,
  fontWeight: 700,
  fontSize: "0.85rem",
  padding: "0.85rem 1.25rem",
  textDecoration: "none",
};

const btnOutlineDark: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  border: "1px solid " + C.ink,
  color: C.ink,
  fontWeight: 700,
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
  const spanishEnabled = useWatchSpanishEnabled();
  useDocumentLanguage("es");
  usePageMeta({
    title: meta.title,
    description: meta.description,
    url,
    robots: meta.robots ?? "noindex, follow",
  });
  if (!spanishEnabled) return <NotFound />;
  return (
    <div style={{ background: C.parchment, color: C.ink, minHeight: "100vh" }}>
      <SharedNav />
      <main id="main-content">{children}</main>
      <SharedFooter />
    </div>
  );
}

function HomeSignalLine({ label, coordinates = false }: { label: string; coordinates?: boolean }) {
  return (
    <div className="home-signal-line" aria-hidden="true">
      <span />
      <span />
      <span>{label}</span>
      <i />
      {coordinates && <span className="home-signal-coordinates">42°34′ N / 73°09′ W · Cheshire, MA</span>}
    </div>
  );
}

function HomePrimaryLink({
  href,
  children,
  external = false,
  inverted = false,
}: {
  href: string;
  children: string;
  external?: boolean;
  inverted?: boolean;
}) {
  const className = inverted ? "home-primary-link home-primary-link-inverted" : "home-primary-link";
  if (external) {
    return (
      <a className={className} href={href} rel="noopener noreferrer" target="_blank">
        {children}
        <ArrowUpRight size={16} />
      </a>
    );
  }
  return (
    <Link className={className} href={href}>
      {children}
      <ArrowRight size={16} />
    </Link>
  );
}

function AboutFieldLabel({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <p
      style={{
        color: light ? "#D9B96D" : "#2E7A7D",
        fontFamily: "var(--beacon-mono)",
        fontSize: "0.68rem",
        fontWeight: 700,
        letterSpacing: "0.14em",
        margin: 0,
        textTransform: "uppercase",
      }}
    >
      {children}
    </p>
  );
}

function WatchFieldLabel({ children }: { children: string }) {
  return (
    <p
      style={{
        color: WATCH_COLORS.brass,
        fontFamily: "var(--beacon-mono)",
        fontSize: "0.68rem",
        fontWeight: 700,
        letterSpacing: "0.14em",
        margin: 0,
        textTransform: "uppercase",
      }}
    >
      {children}
    </p>
  );
}

const HOME_WATCH_BENEFITS_ES = [
  {
    number: "01",
    title: "Una práctica más constante",
    body: "Guías de campo, rutas prácticas de aprendizaje y un lugar para convertir una idea útil en una forma repetible de trabajar.",
  },
  {
    number: "02",
    title: "Información útil",
    body: "Notas claras basadas en fuentes y recursos para miembros que le ayudan a hacer mejores preguntas antes de que una herramienta nueva se vuelva otra distracción.",
  },
  {
    number: "03",
    title: "Un ritmo humano",
    body: "Un entorno para miembros hecho para avanzar con calma, sin urgencia constante, productividad de escaparate ni presión por estar siempre visible.",
  },
];

const HOME_SIGNAL_CARDS_ES = [
  {
    title: "Una afirmación no es prueba",
    body: "Una forma práctica de separar una función bien pulida, una demostración, un resultado reportado y una afirmación que todavía necesita pruebas.",
    href: "/signal/a-claim-is-not-evidence",
  },
  {
    title: "¿Puede hacerlo este agente, o tiene permiso para hacerlo?",
    body: "Un marco en lenguaje claro para decidir qué debería poder leer, preparar o pasar a una persona un agente de IA.",
    href: "/signal/can-this-agent-do-it-or-may-it-do-it",
  },
  {
    title: "Antes de conectar una aplicación",
    body: "Un inventario breve de permisos para revisar qué puede ver, cambiar y conservar una herramienta nueva antes de conectarla.",
    href: "/signal/before-you-connect-an-app",
  },
];

export function SpanishHomePage() {
  const spanishEnabled = useWatchSpanishEnabled();
  useDocumentLanguage("es");
  usePageMeta({
    title: WATCH_WEBINAR_ES_METADATA.home.title,
    description: WATCH_WEBINAR_ES_METADATA.home.description,
    url: "/es",
    robots: WATCH_WEBINAR_ES_METADATA.home.robots ?? "noindex, follow",
  });
  if (!spanishEnabled) return <NotFound />;

  return (
    <div className="home-v3" id="top">
      <SharedNav />
      <main id="main-content">
        <section className="home-hero">
          <img
            alt=""
            aria-hidden="true"
            className="home-hero-image"
            decoding="async"
            fetchPriority="high"
            loading="eager"
            src="/images/home/beacon-routeboard-hero.webp"
          />
          <div className="home-hero-scrim" />
          <div className="container home-hero-content">
            <HomeSignalLine coordinates label="BEACON MOMENTUM · FUNDADO POR BOB BURR" />
            <div className="home-hero-grid">
              <div>
                <p className="home-eyebrow">Para personas que quieren un camino sensato con la IA</p>
                <h1>
                  Construya un trabajo que
                  <br />
                  <em>siga sintiéndose suyo.</em>
                </h1>
                <p className="home-hero-copy">
                  La IA puede hacer que el buen trabajo sea más fácil de empezar, más fácil de repetir y más fácil de sostener. También puede volver el ruido más fuerte. Beacon le ayuda a separar lo útil de lo urgente, mantener su criterio cerca y elegir un siguiente paso con el que de verdad pueda vivir.
                </p>
                <p className="home-hero-copy">
                  Hecho para veteranos, personas que regresan a casa, familias neurodivergentes y cualquiera que busque un camino más firme entre el trabajo, la tecnología y el cambio.
                </p>
                <div className="home-hero-actions">
                  <HomePrimaryLink href="/home-lab-webinar">Reserve su lugar para el webinar gratuito de Home Lab del 14 de enero (en inglés)</HomePrimaryLink>
                  <a className="home-text-link" href="#free-brief">
                    Recibir The Beacon Brief semanal gratuito <ArrowRight size={15} />
                  </a>
                </div>
              </div>
              <aside className="home-hero-aside">
                <p>WEBINAR GRATUITO EN VIVO · JUEVES 14 DE ENERO DE 2027 · 7:00 PM ET</p>
                <h2>Construya un negocio unipersonal desde un laboratorio en casa.</h2>
                <div>
                  <span>Gratis</span>
                  <small>webinar en vivo</small>
                </div>
                <p>
                  Una hora con Bob Burr desde Cheshire, MA: qué corre de forma local, qué rentamos a propósito y una primera semana que usted puede empezar con cualquier presupuesto.
                </p>
                <Link href="/home-lab-webinar">
                  Reserve su lugar para el webinar gratuito de Home Lab del 14 de enero (en inglés) <ArrowRight size={15} />
                </Link>
              </aside>
            </div>
          </div>
        </section>

        <HomeEmailCapture lang="es" />

        <section className="home-introduction">
          <div className="container home-introduction-grid">
            <div>
              <HomeSignalLine label="EL ENFOQUE DE BEACON" />
              <h2>La IA ya está aquí. La pregunta es cómo la lleva usted a su vida y a su trabajo.</h2>
            </div>
            <div>
              <p>
                Beacon no está aquí para venderle un atajo, una historia de miedo ni la idea de que una herramienta puede hacerse responsable de su vida. Estamos aquí para ayudar a personas y equipos a hacer el trabajo más claro, ahorrar esfuerzo donde sea seguro hacerlo y seguir siendo responsables de lo que importa.
              </p>
              <p>
                Eso significa empezar por el trabajo mismo. Nombrar qué necesita atención. Probar un paso pequeño y útil. Revisar el resultado. Conservar lo que ayuda. Cambiar lo que no.
              </p>
              <p className="home-promise">Use lo que sirve. Mantenga visible su criterio. Construya trabajo que pueda sostenerse.</p>
            </div>
          </div>
        </section>

        <section className="home-founder" id="bob">
          <div className="container home-founder-grid">
            <img
              alt="Bob Burr, fundador de Beacon Momentum"
              className="home-founder-photo"
              decoding="async"
              loading="lazy"
              src="/images/founder/bob-burr.webp"
            />
            <div>
              <HomeSignalLine label="CON QUIÉN VA A TRABAJAR" />
              <h2>Soy Bob Burr. Yo mismo dirijo Beacon.</h2>
              <p>
                Soy veterano de la Marina de los Estados Unidos y dirijo Beacon desde un laboratorio privado de IA en mi casa en Cheshire, Massachusetts. El trabajo de miembros y clientes se queda en mi propio equipo, con modelos locales de IA. Nada se pega en servicios públicos de IA.
              </p>
              <p>
                Trabajo por escrito, en su horario. Sin llamadas de ventas, sin exageraciones, sin prometer resultados. El método es sencillo: nombrar el trabajo, probar un paso pequeño y útil, revisar el resultado y conservar lo que ayuda.
              </p>
              <Link className="home-text-link home-founder-link" href="/es/about">
                Más sobre mí <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>

        <div style={{ background: "var(--beacon-parchment)" }}>
          <LightSongs lang="es" />
        </div>

        <section
          aria-label="Libros de Digital Grandpa"
          className="home-dg-books"
          style={{ background: "var(--beacon-parchment)", color: "var(--beacon-charcoal)", padding: "0 0 clamp(3rem,6vw,4.5rem)" }}
        >
          <div className="container" style={{ maxWidth: 1100 }}>
            <p style={{ borderTop: "1px solid rgba(22,36,51,.14)", fontSize: "1rem", lineHeight: 1.75, margin: 0, maxWidth: 760, paddingTop: "1.6rem" }}>
              El mismo camino recorre mis libros. The Porch Light Library de Digital Grandpa son siete libros para personas entre un capítulo de la vida y el siguiente. El{" "}
              <a
                href="https://digitalgrandpa.org/founding-year.html"
                rel="noopener noreferrer"
                style={{ color: "var(--beacon-charcoal)", fontWeight: 700, textUnderlineOffset: "0.2rem" }}
                target="_blank"
              >
                paquete digital del año fundador por $99
              </a>{" "}
              incluye los siete, hasta el 31 de diciembre de 2026. Las condiciones están en la página de Digital Grandpa antes de que usted pague.
            </p>
          </div>
        </section>

        <section className="home-watch" id="watch">
          <div className="container">
            <HomeSignalLine label="THE WATCH · CAMPO DE MIEMBROS" />
            <div className="home-watch-grid">
              <div>
                <p className="home-eyebrow">Un lugar práctico para seguir avanzando</p>
                <h2>
                  El faro está encendido.
                  <br />
                  <em>Tome su puesto para el año que viene.</em>
                </h2>
                <p className="home-watch-copy">
                  The Watch es la membresía anual de Beacon para personas que quieren más que un artículo ocasional o una biblioteca genérica de cursos. Le da un lugar práctico para aprender, ordenar lo que importa y construir un ritmo de trabajo que siga siendo humano.
                </p>
                <HomePrimaryLink href="/es/the-watch" inverted>
                  {WATCH_RATE.founding ? "Revisar inscripción del Año Fundador" : "Revisar inscripción de The Watch"}
                </HomePrimaryLink>
              </div>
              <div className="home-watch-benefits">
                {HOME_WATCH_BENEFITS_ES.map((benefit) => (
                  <article key={benefit.number}>
                    <span>{benefit.number}</span>
                    <h3>{benefit.title}</h3>
                    <p>{benefit.body}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <FrontDoorLadder lang="es" />

        <section className="home-signal">
          <div className="container">
            <HomeSignalLine label="THE SIGNAL · INFORMACIÓN PÚBLICA" />
            <div className="home-section-heading home-section-heading-light">
              <div>
                <p className="home-eyebrow">Útil antes que persuasivo</p>
                <h2>La buena información debe dejarlo más firme, no más confundido.</h2>
              </div>
              <p>
                The Signal es la biblioteca editorial pública de Beacon para personas que quieren examinar una afirmación, una herramienta o un cambio en el mundo del trabajo con un poco más de cuidado.
              </p>
            </div>
            <div className="home-signal-grid">
              {HOME_SIGNAL_CARDS_ES.map((card) => (
                <Link className="home-signal-card" href={card.href} key={card.title}>
                  <FileText aria-hidden="true" size={19} />
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                  <span>
                    Leer en The Signal <ArrowRight size={15} />
                  </span>
                </Link>
              ))}
            </div>
            <Link className="home-signal-all" href="/signal">
              <BookOpen size={17} />
              Ver todos los artículos de The Signal <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        <section className="home-closing">
          <div className="container">
            <p className="home-eyebrow">Sin presión, sin embudos</p>
            <h2>Empiece donde está. Construya desde ahí.</h2>
            <p>
              Cada ruta aquí le dice para qué sirve, cuánto cuesta y qué pasa después. Empiece gratis con el webinar del laboratorio en casa del 14 de enero o con The Beacon Brief semanal. Si primero tiene una pregunta, escríbame a support@beaconmomentum.com.
            </p>
            <div className="home-closing-actions">
              <HomePrimaryLink href="/home-lab-webinar">Reserve su lugar para el webinar gratuito de Home Lab del 14 de enero (en inglés)</HomePrimaryLink>
              <Link className="home-text-link" href="/es/field-guides">
                Explorar recursos públicos (en inglés) <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SharedFooter />
      <style>{`
        .home-v3 { background: var(--beacon-parchment); color: var(--beacon-charcoal); overflow-x: clip; }
        .home-v3 .home-signal-line { align-items: center; border-bottom: 1px solid currentColor; color: rgba(245,243,236,0.35); display: flex; font-family: var(--beacon-mono); font-size: 0.6rem; gap: 0.75rem; letter-spacing: 0.12em; padding-bottom: 0.8rem; }
        .home-v3 .home-signal-line > span:first-child { background: var(--beacon-amber); height: 1px; width: 2rem; }.home-v3 .home-signal-line > span:nth-child(2) { background: var(--beacon-teal-light); height: 1px; width: 1rem; }.home-v3 .home-signal-line i { flex: 1; }.home-v3 .home-signal-coordinates { white-space: nowrap; }
        .home-hero { background: var(--beacon-charcoal); color: var(--beacon-parchment); min-height: 760px; overflow: hidden; padding: clamp(9rem, 16vw, 13rem) 0 clamp(5rem, 9vw, 7rem); position: relative; }.home-hero-image,.home-hero-scrim { height: 100%; inset: 0; position: absolute; width: 100%; }.home-hero-image { object-fit: cover; object-position: center; }.home-hero-scrim { background: linear-gradient(90deg, rgba(22,36,51,.98) 0%, rgba(22,36,51,.92) 43%, rgba(22,36,51,.62) 72%, rgba(22,36,51,.72) 100%); }.home-hero-content { position: relative; }.home-hero-grid { align-items: end; display: grid; gap: clamp(2.5rem, 7vw, 7rem); grid-template-columns: minmax(0, 1.3fr) minmax(250px, .55fr); margin-top: clamp(2.5rem, 7vw, 5rem); }.home-eyebrow { color: var(--beacon-amber); font-family: var(--beacon-mono); font-size: .68rem; font-weight: 700; letter-spacing: .14em; margin: 0; text-transform: uppercase; }.home-hero h1 { font-size: clamp(3.25rem, 7.5vw, 7rem); letter-spacing: -.06em; line-height: .93; margin: 1.05rem 0 0; max-width: 820px; }.home-hero h1 em,.home-watch h2 em { color: rgba(245,243,236,.78); font-weight: 500; }.home-hero-copy { color: rgba(245,243,236,.8); font-size: clamp(1.04rem,1.65vw,1.22rem); line-height: 1.77; margin: 1.75rem 0 0; max-width: 680px; }.home-hero-actions,.home-closing-actions { align-items: center; display: flex; flex-wrap: wrap; gap: 1rem; margin-top: 2.2rem; }.home-primary-link { align-items: center; background: var(--beacon-amber); color: var(--beacon-charcoal); display: inline-flex; font-family: var(--beacon-ui); font-size: .76rem; font-weight: 800; gap: .55rem; letter-spacing: .06em; padding: 1rem 1.15rem; text-decoration: none; text-transform: uppercase; }.home-primary-link:hover { background: var(--beacon-amber-light); }.home-primary-link-inverted { background: var(--beacon-amber); }.home-text-link { align-items: center; border-bottom: 1px solid rgba(245,243,236,.44); color: var(--beacon-parchment); display: inline-flex; font-size: .9rem; gap: .4rem; padding: .72rem 0; text-decoration: none; }.home-boundary-note { color: rgba(245,243,236,.58); font-size: .78rem; line-height: 1.6; margin: 1.1rem 0 0; max-width: 650px; }.home-hero-aside { border-left: 1px solid rgba(196,159,83,.65); color: rgba(245,243,236,.8); padding-left: 1.5rem; }.home-hero-aside > p:first-child { color: var(--beacon-amber); font-family: var(--beacon-mono); font-size: .65rem; font-weight: 700; letter-spacing: .13em; margin: 0; }.home-hero-aside h2 { font-family: var(--beacon-display); font-size: 2rem; line-height: 1.1; margin: 1.15rem 0 0; }.home-hero-aside div { align-items: end; display: flex; gap: .55rem; margin-top: 1.65rem; }.home-hero-aside div span { color: var(--beacon-parchment); font-family: var(--beacon-display); font-size: 3.6rem; font-weight: 600; line-height: .9; letter-spacing: -.06em; }.home-hero-aside div small { font-family: var(--beacon-mono); font-size: .65rem; letter-spacing: .1em; margin-bottom: .35rem; text-transform: uppercase; }.home-hero-aside > p:nth-of-type(2) { border-top: 1px solid rgba(245,243,236,.18); font-size: .85rem; line-height: 1.65; margin: 1.3rem 0 0; padding-top: 1rem; }.home-hero-aside a { align-items: center; color: var(--beacon-parchment); display: inline-flex; font-size: .82rem; gap: .4rem; margin-top: 1rem; text-underline-offset: .25rem; }
        .home-introduction { background: var(--beacon-parchment); padding: clamp(4.5rem,9vw,8rem) 0; }.home-introduction .home-signal-line,.home-routes .home-signal-line,.home-closing .home-signal-line { color: rgba(22,36,51,.25); }.home-introduction-grid { display: grid; gap: clamp(2.5rem,9vw,8rem); grid-template-columns: minmax(0,.9fr) minmax(0,1.1fr); }.home-introduction h2,.home-section-heading h2,.home-closing h2 { font-size: clamp(2.35rem,4.8vw,4.85rem); line-height: 1.02; margin: 1.1rem 0 0; }.home-introduction-grid > div:nth-child(2) { color: rgba(22,36,51,.78); font-size: 1.06rem; line-height: 1.8; }.home-introduction-grid > div:nth-child(2) p { margin: 0 0 1.25rem; }.home-introduction-grid .home-promise { color: var(--beacon-charcoal); font-family: var(--beacon-display); font-size: 1.8rem; font-weight: 600; line-height: 1.25; }
        .home-watch { background: linear-gradient(135deg, #162433, #223345); color: var(--beacon-parchment); padding: clamp(4.5rem,9vw,8rem) 0; }.home-watch-grid { align-items: start; display: grid; gap: clamp(2.5rem,8vw,7.5rem); grid-template-columns: minmax(0,1fr) minmax(0,.9fr); margin-top: 3rem; }.home-watch h2 { font-size: clamp(2.7rem,5.5vw,5.8rem); line-height: .98; margin: 1rem 0 0; }.home-watch-copy { color: rgba(245,243,236,.78); font-size: 1.07rem; line-height: 1.78; margin: 1.55rem 0 0; max-width: 620px; }.home-watch .home-primary-link { margin-top: 2rem; }.home-watch-benefits { border-top: 1px solid rgba(196,159,83,.38); }.home-watch-benefits article { border-bottom: 1px solid rgba(196,159,83,.38); padding: 1.45rem 0 1.5rem 3rem; position: relative; }.home-watch-benefits article > span { color: var(--beacon-amber); font-family: var(--beacon-mono); font-size: .65rem; font-weight: 700; left: 0; letter-spacing: .14em; position: absolute; top: 1.65rem; }.home-watch-benefits h3 { font-family: var(--beacon-ui); font-size: 1.05rem; font-weight: 750; letter-spacing: 0; margin: 0; }.home-watch-benefits p { color: rgba(245,243,236,.7); font-size: .92rem; line-height: 1.7; margin: .6rem 0 0; }
        .home-routes { background: #E3F0EE; padding: clamp(4.5rem,9vw,8rem) 0; }.home-section-heading { align-items: end; display: grid; gap: clamp(2rem,8vw,7rem); grid-template-columns: minmax(0,1fr) minmax(0,.75fr); margin: 3rem 0; }.home-section-heading > p { color: var(--beacon-charcoal-mid); font-size: .99rem; line-height: 1.75; margin: 0; }.home-route-grid { display: grid; gap: 1px; grid-template-columns: repeat(3,minmax(0,1fr)); }.home-route-card { background: var(--beacon-parchment); border: 1px solid rgba(22,36,51,.14); display: flex; flex-direction: column; min-height: 340px; padding: clamp(1.4rem,3vw,2.25rem); }.home-route-card-primary { background: #F7F0DE; border-color: rgba(196,159,83,.75); }.home-route-card svg { color: var(--beacon-teal); }.home-route-card > p { color: var(--beacon-teal); font-family: var(--beacon-mono); font-size: .64rem; font-weight: 700; letter-spacing: .12em; margin: 2.1rem 0 0; text-transform: uppercase; }.home-route-card h3 { font-size: 2rem; margin: .8rem 0 0; }.home-route-card > span { color: var(--beacon-charcoal-mid); font-size: .92rem; line-height: 1.7; margin-top: .95rem; }.home-route-card a { align-items: center; color: var(--beacon-charcoal); display: inline-flex; font-family: var(--beacon-ui); font-size: .76rem; font-weight: 800; gap: .45rem; letter-spacing: .05em; margin-top: auto; padding-top: 1.75rem; text-decoration: underline; text-underline-offset: .25rem; text-transform: uppercase; }.home-route-boundary { border-left: 2px solid var(--beacon-amber); color: var(--beacon-charcoal-mid); font-size: .86rem; line-height: 1.65; margin: 2rem 0 0; max-width: 780px; padding-left: 1rem; }
        .home-signal { background: var(--beacon-charcoal); color: var(--beacon-parchment); padding: clamp(4.5rem,9vw,8rem) 0; }.home-section-heading-light > p { color: rgba(245,243,236,.7); }.home-signal-grid { display: grid; gap: 1px; grid-template-columns: repeat(3,minmax(0,1fr)); }.home-signal-card { background: rgba(245,243,236,.04); border: 1px solid rgba(245,243,236,.16); color: var(--beacon-parchment); display: flex; flex-direction: column; min-height: 290px; padding: clamp(1.4rem,2.7vw,2rem); text-decoration: none; }.home-signal-card:hover { background: rgba(245,243,236,.09); }.home-signal-card svg { color: var(--beacon-amber); }.home-signal-card h3 { font-size: 1.55rem; margin: 1.55rem 0 0; }.home-signal-card p { color: rgba(245,243,236,.72); font-size: .91rem; line-height: 1.7; margin: .85rem 0 0; }.home-signal-card span { align-items: center; color: var(--beacon-amber-light); display: inline-flex; font-family: var(--beacon-ui); font-size: .73rem; font-weight: 800; gap: .4rem; letter-spacing: .05em; margin-top: auto; padding-top: 1.4rem; text-transform: uppercase; }.home-signal-all { align-items: center; color: var(--beacon-parchment); display: inline-flex; font-family: var(--beacon-ui); font-size: .78rem; font-weight: 800; gap: .5rem; letter-spacing: .05em; margin-top: 2rem; text-decoration: underline; text-underline-offset: .28rem; text-transform: uppercase; }
        .home-founder { background: var(--beacon-parchment); color: var(--beacon-charcoal); padding: clamp(4.5rem,9vw,7.5rem) 0; border-top: 1px solid rgba(22,36,51,.08); }.home-founder-grid { align-items: center; display: grid; gap: clamp(2.5rem,7vw,6rem); grid-template-columns: minmax(0,.7fr) minmax(0,1.3fr); max-width: 1100px; }.home-founder-photo { aspect-ratio: 4/5; border: 1px solid rgba(22,36,51,.14); box-shadow: 0 24px 60px rgba(22,36,51,.16); object-fit: cover; object-position: center 20%; width: 100%; }.home-founder h2 { font-size: clamp(2.1rem,4.4vw,3.3rem); line-height: 1.05; margin: 1.2rem 0 0; }.home-founder p { font-size: 1.05rem; line-height: 1.75; margin: 1.2rem 0 0; max-width: 620px; }.home-founder .home-founder-link { color: var(--beacon-charcoal); margin-top: 1.6rem; }
        @media (max-width: 820px) { .home-founder-grid { grid-template-columns: 1fr; }.home-founder-photo { max-width: 320px; } }
        .home-closing { background: linear-gradient(125deg, #223345, #162433); color: var(--beacon-parchment); padding: clamp(4.5rem,9vw,7.5rem) 0; }.home-closing > .container { max-width: 1100px; }.home-closing > .container > p:not(.home-eyebrow) { color: rgba(245,243,236,.76); font-size: 1.05rem; line-height: 1.75; margin: 1.35rem 0 0; max-width: 680px; }.home-closing .home-text-link { color: var(--beacon-parchment); }
        @media (max-width: 820px) { .home-hero { min-height: 0; }.home-hero-grid,.home-introduction-grid,.home-watch-grid,.home-section-heading,.home-route-grid,.home-signal-grid { grid-template-columns: 1fr; }.home-hero-aside { max-width: 440px; }.home-section-heading { margin: 2.3rem 0; }.home-v3 .home-signal-line { align-items: flex-start; flex-wrap: wrap; }.home-v3 .home-signal-line i { display: none; }.home-signal-coordinates { width: 100%; }.home-route-card,.home-signal-card { min-height: 0; } }
      `}</style>
    </div>
  );
}

const WATCH_COMMITMENTS_ES = [
  {
    number: "01",
    title: "Una membresía anual clara",
    body: `${WATCH_RATE_LINE_ES} Es la compra de una membresía, no una inversión, participación societaria ni promesa de resultados financieros.`,
  },
  {
    number: "02",
    title: "Un lugar práctico para trabajar",
    body: "Empiece con guías de campo, plan de estudios, una biblioteca de recursos y un entorno comunitario diseñado para ayudarle a poner en práctica una idea útil a la vez.",
  },
  {
    number: "03",
    title: "Progreso que usted se gana",
    body: "Cada miembro empieza como Sentinel. Navigator y Quartermaster son reconocimientos por participación y aporte, no planes adicionales ni insignias en venta.",
  },
];

const WATCH_QUESTIONS_ES = [
  {
    question: "¿Qué incluye la membresía?",
    answer:
      "The Watch incluye clases en video impartidas por Carlos, un presentador de IA, con kits iniciales que usted conserva, guías de campo para cinco caminos, las preguntas de Pathfinder Assessment, The Dock donde los miembros comparten notas, The Keeper's Log cada mes con una nota solo para miembros, y Harbor Hour, donde Bob responde su pregunta en video. Carlos es un presentador de IA para las clases de Beacon. Las lecciones se escriben y revisan en el laboratorio de Beacon en Cheshire, Massachusetts. La experiencia exacta del miembro se muestra antes de la inscripción segura.",
  },
  {
    question: WATCH_RATE.founding ? "¿Qué pasa después del periodo de Año Fundador?" : "¿Qué pagan los miembros del Año Fundador?",
    answer: `${WATCH_RATE_LINE_ES} Un miembro fundador que se mantenga activo y al corriente de pago de manera continua conserva la tarifa de renovación de $497.`,
  },
  {
    question: "¿Es The Watch una inversión o una oportunidad de negocio?",
    answer:
      "No. The Watch es una membresía anual de aprendizaje y comunidad. No crea una inversión, un préstamo, capital, reparto de ingresos, deducción fiscal ni un resultado financiero esperado.",
  },
  {
    question: "¿Puedo cancelar?",
    answer:
      "La cancelación detiene una renovación futura conforme a los términos publicados. El acceso continúa disponible durante todo el periodo anual pagado, y cualquier reinscripción posterior sigue los términos y la tarifa vigentes en ese momento.",
  },
];

export function SpanishTheWatchPage() {
  const spanishEnabled = useWatchSpanishEnabled();
  useDocumentLanguage("es");
  usePageMeta({
    title: WATCH_WEBINAR_ES_METADATA.theWatch.title,
    description: WATCH_WEBINAR_ES_METADATA.theWatch.description,
    url: "/es/the-watch",
    robots: WATCH_WEBINAR_ES_METADATA.theWatch.robots ?? "noindex, follow",
  });
  if (!spanishEnabled) return <NotFound />;

  return (
    <div
      data-design-system="foundation-v2"
      style={{
        background: WATCH_COLORS.deep,
        color: WATCH_COLORS.parchment,
        minHeight: "100vh",
      }}
    >
      <SharedNav />
      <main id="main-content">
        <section
          aria-label="Identidad de The Watch"
          style={{ background: "rgba(22, 36, 51, 0.97)", borderBottom: `1px solid ${WATCH_COLORS.line}` }}
        >
          <div
            className="container"
            style={{
              alignItems: "center",
              display: "flex",
              gap: "1rem",
              justifyContent: "space-between",
              minHeight: "76px",
            }}
          >
            <BeaconRouteLockup
              compact
              descriptor={WATCH_RATE.founding ? "The Watch · Año Fundador" : "The Watch"}
              mutedColor={WATCH_COLORS.mist}
              textColor={WATCH_COLORS.parchment}
            />
            <Link
              href="/es/the-watch/checkout"
              style={{
                background: WATCH_COLORS.brass,
                color: WATCH_COLORS.deep,
                fontFamily: "var(--beacon-ui)",
                fontSize: "0.72rem",
                fontWeight: 800,
                letterSpacing: "0.06em",
                padding: "0.72rem 0.95rem",
                textDecoration: "none",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
              }}
            >
              Revisar inscripción
            </Link>
          </div>
        </section>

        <section
          style={{
            background:
              "radial-gradient(ellipse 52% 78% at 88% 12%, rgba(196,159,83,0.18), transparent 55%), radial-gradient(ellipse 42% 60% at 70% 38%, rgba(46,122,125,0.23), transparent 62%), linear-gradient(125deg, #162433 0%, #223345 58%, #162433 100%)",
            borderBottom: `1px solid ${WATCH_COLORS.line}`,
            padding: "clamp(5rem, 11vw, 9.5rem) 0 clamp(4.5rem, 9vw, 8rem)",
          }}
        >
          <div className="container">
            <div style={{ maxWidth: "850px" }}>
              <div className="watch-signal-strip" aria-hidden="true">
                <span />
                <span />
                <span>THE WATCH · CAMPO DE MIEMBROS 01</span>
                <span>42°34′ N / 73°09′ W · Cheshire, MA</span>
              </div>
              <div style={{ marginTop: "2.25rem" }}>
                <WatchFieldLabel>{WATCH_RATE.founding ? "The Watch · Año Fundador" : "The Watch"}</WatchFieldLabel>
                <h1
                  style={{
                    fontFamily: "var(--beacon-display)",
                    fontSize: "clamp(3.35rem, 8vw, 7rem)",
                    fontWeight: 600,
                    letterSpacing: "-0.06em",
                    lineHeight: 0.94,
                    margin: "1.1rem 0 0",
                    maxWidth: "800px",
                  }}
                >
                  El faro está encendido.
                  <br />
                  <em style={{ color: "rgba(245,243,236,0.78)", fontWeight: 500 }}>
                    Tome su puesto para el año que viene.
                  </em>
                </h1>
                <p
                  style={{
                    color: WATCH_COLORS.mist,
                    fontSize: "clamp(1.05rem, 1.75vw, 1.25rem)",
                    lineHeight: 1.75,
                    margin: "1.75rem 0 0",
                    maxWidth: "670px",
                  }}
                >
                  The Watch es un entorno práctico de aprendizaje y comunidad para personas que buscan una forma más firme de navegar el trabajo, la tecnología y el cambio. Empieza con un compromiso claro: hacer trabajo útil, mantener visible su criterio y construir un ritmo de operación que pueda sostenerse.
                </p>
                <div style={{ marginTop: "1.75rem", maxWidth: "670px" }}>
                  <PlainAnswerFaq
                    answer={`The Watch es la membresía anual de habilidades de IA de Beacon Momentum. ${WATCH_RATE_LINE_ES} Es para adultos que quieren clases prácticas, guías de campo y una práctica anual que mantenga visible el criterio humano. La inscripción es anual. La cancelación detiene una renovación futura; los pagos de The Watch no son reembolsables después de un cobro exitoso salvo cuando la política de reembolsos publicada o la ley exijan otra cosa. Bob Burr dirige Beacon Momentum LLC desde su laboratorio privado de IA en Cheshire, Massachusetts.`}
                    faqs={[
                      {
                        question: "¿Qué es?",
                        answer:
                          "Una membresía anual de habilidades de IA con clases, guías de campo, preguntas de Pathfinder Assessment, The Dock, The Keeper's Log y Harbor Hour.",
                      },
                      { question: "¿Cuánto cuesta?", answer: WATCH_RATE_LINE_ES },
                      {
                        question: "¿Para quién es?",
                        answer:
                          "Para adultos en transición que buscan una membresía práctica de habilidades de IA, no una prueba gratuita ni una suscripción con niveles confusos.",
                      },
                      {
                        question: "¿Cuándo se renueva?",
                        answer:
                          "Es una membresía anual. Los miembros del Año Fundador que se mantengan activos y al corriente de pago de manera continua conservan la tarifa de renovación de $497.",
                      },
                      {
                        question: "¿Cuál es la política de reembolso?",
                        answer:
                          "Consulte la política de reembolsos y cancelaciones. La cancelación detiene una renovación futura y no acorta el periodo anual ya pagado.",
                      },
                      { question: "¿Quién lo dirige?", answer: "Bob Burr, de Beacon Momentum LLC." },
                    ]}
                  />
                </div>
                <div className="watch-actions" style={{ display: "flex", flexWrap: "wrap", gap: "0.9rem", marginTop: "2.4rem" }}>
                  <Link
                    href="/es/the-watch/checkout"
                    style={{
                      background: WATCH_COLORS.brass,
                      color: WATCH_COLORS.deep,
                      fontFamily: "var(--beacon-ui)",
                      fontSize: "0.78rem",
                      fontWeight: 800,
                      letterSpacing: "0.06em",
                      padding: "1rem 1.25rem",
                      textDecoration: "none",
                      textTransform: "uppercase",
                    }}
                  >
                    {WATCH_RATE.founding ? "Revisar inscripción del Año Fundador" : "Revisar inscripción de The Watch"}
                  </Link>
                  <a
                    href="#membership"
                    style={{
                      borderBottom: "1px solid rgba(245,243,236,0.42)",
                      color: WATCH_COLORS.parchment,
                      fontSize: "0.86rem",
                      padding: "1rem 0.25rem",
                      textDecoration: "none",
                    }}
                  >
                    Ver qué incluye la membresía ↓
                  </a>
                  <Link
                    href="/es/the-watch/webinar"
                    style={{
                      borderBottom: "1px solid rgba(245,243,236,0.42)",
                      color: WATCH_COLORS.parchment,
                      fontSize: "0.86rem",
                      padding: "1rem 0.25rem",
                      textDecoration: "none",
                    }}
                  >
                    Ver la grabación del webinar
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="membership" style={{ background: WATCH_COLORS.parchment, color: WATCH_COLORS.deep, padding: "clamp(4.5rem, 9vw, 8rem) 0" }}>
          <div className="container">
            <div className="watch-intro-grid">
              <div>
                <WatchFieldLabel>Membresía sin laberintos</WatchFieldLabel>
                <h2 style={{ fontSize: "clamp(2.3rem, 4.6vw, 4.7rem)", lineHeight: 1.01, margin: "1rem 0 0", maxWidth: "610px" }}>
                  Una compra clara.
                  <br />
                  <em style={{ color: "var(--beacon-teal)", fontWeight: 500 }}>Una práctica viva.</em>
                </h2>
              </div>
              <div style={{ alignSelf: "end" }}>
                <p style={{ color: "rgba(22,36,51,0.78)", fontSize: "1.08rem", lineHeight: 1.8, margin: 0 }}>
                  {WATCH_RATE_LINE_ES} Exponemos la membresía, el acceso, las condiciones de renovación y los límites con claridad antes de que usted se inscriba, porque una buena decisión no necesita presión.
                </p>
                <p style={{ color: "rgba(22,36,51,0.7)", fontSize: "0.94rem", lineHeight: 1.7, margin: "1.15rem 0 0" }}>
                  Un miembro del Año Fundador que se mantenga activo y al corriente de pago de manera continua conserva la tarifa anual de renovación de $497 bajo los términos publicados.
                </p>
              </div>
            </div>
            <div style={{ marginTop: "clamp(3rem, 6vw, 4.5rem)", maxWidth: "760px" }}>
              <WatchFieldLabel>Qué incluye la membresía</WatchFieldLabel>
              <ul style={{ color: "rgba(22,36,51,0.78)", fontSize: "1rem", lineHeight: 1.7, margin: "1.25rem 0 0", paddingLeft: "1.2rem" }}>
                <li>
                  Clases en video impartidas por Carlos, un presentador de IA, con un kit inicial que usted conserva. Las lecciones se escriben y revisan en el laboratorio de Beacon en Cheshire, Massachusetts.
                </li>
                <li>Guías de campo para cinco caminos: Life, Work, Venture, Systems y Labs</li>
                <li>Las preguntas de Pathfinder Assessment</li>
                <li>
                  The Dock, donde los miembros comparten notas. Bob lee cada presentación.
                  <span style={{ display: "block", marginTop: "0.35rem" }}>
                    Harbor Guide, el guía de IA de Beacon, responde las publicaciones nuevas para que nadie publique en el silencio. Es una IA, y lo dice abiertamente.
                  </span>
                </li>
                <li>The Keeper's Log cada mes, con una nota solo para miembros</li>
                <li>
                  Harbor Hour: los miembros publican una pregunta en The Dock antes del día 15, y Bob responde en video antes de fin de mes.
                  <span style={{ display: "block", marginTop: "0.35rem" }}>
                    Bob responde en video, como su avatar de IA con su propia voz clonada. Él aprueba cada palabra.
                  </span>
                </li>
              </ul>
              <div style={{ marginTop: "2.5rem" }}>
                <WatchFieldLabel>Clases incluidas</WatchFieldLabel>
                <p style={{ color: "rgba(22,36,51,0.78)", fontSize: "1rem", lineHeight: 1.7, margin: "1rem 0 0" }}>
                  Dos clases ya están programadas en el camino de The Watch:
                </p>
                <ul style={{ color: "rgba(22,36,51,0.78)", fontSize: "1rem", lineHeight: 1.7, margin: "0.85rem 0 0", paddingLeft: "1.2rem" }}>
                  <li>Build Your Own Backtesting Bot: disponible ahora</li>
                  <li>One Week, One Offer: disponible en diciembre</li>
                </ul>
                <p style={{ color: "rgba(22,36,51,0.7)", fontSize: "0.95rem", lineHeight: 1.7, margin: "0.85rem 0 0" }}>
                  Hay cuatro más planeadas hasta abril. Le avisaremos cuando cada una esté lista.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section style={{ background: WATCH_COLORS.water, padding: "clamp(4.5rem, 9vw, 8rem) 0" }}>
          <div className="container">
            <WatchFieldLabel>Lo que empieza aquí</WatchFieldLabel>
            <h2 style={{ fontSize: "clamp(2.35rem, 4.7vw, 4.8rem)", lineHeight: 1.02, margin: "1rem 0 3rem", maxWidth: "780px" }}>
              Empiece con un kit de campo.
              <br />
              <em style={{ color: "rgba(245,243,236,0.72)", fontWeight: 500 }}>Quédese por el ritmo de trabajo.</em>
            </h2>
            <div className="watch-commitment-grid">
              {WATCH_COMMITMENTS_ES.map((commitment) => (
                <article
                  key={commitment.number}
                  style={{
                    background: "rgba(22,36,51,0.35)",
                    border: `1px solid ${WATCH_COLORS.line}`,
                    minHeight: "275px",
                    padding: "clamp(1.5rem, 3vw, 2.25rem)",
                  }}
                >
                  <p style={{ color: WATCH_COLORS.brass, fontFamily: "var(--beacon-mono)", fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.14em", margin: 0 }}>
                    {commitment.number}
                  </p>
                  <h3 style={{ fontSize: "1.78rem", margin: "2.4rem 0 0" }}>{commitment.title}</h3>
                  <p style={{ color: WATCH_COLORS.mist, fontSize: "0.95rem", lineHeight: 1.75, margin: "0.85rem 0 0" }}>{commitment.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section style={{ background: WATCH_COLORS.deep, padding: "clamp(4.5rem, 9vw, 8rem) 0" }}>
          <div className="container watch-intro-grid">
            <div>
              <WatchFieldLabel>Condiciones claras, a la vista</WatchFieldLabel>
              <h2 style={{ fontSize: "clamp(2.25rem, 4.2vw, 4.25rem)", lineHeight: 1.03, margin: "1rem 0 0" }}>
                Las preguntas merecen
                <br />
                <em style={{ color: "rgba(245,243,236,0.72)", fontWeight: 500 }}>respuestas directas.</em>
              </h2>
            </div>
            <div style={{ borderTop: `1px solid ${WATCH_COLORS.line}` }}>
              {WATCH_QUESTIONS_ES.map(({ question, answer }) => (
                <article key={question} style={{ borderBottom: `1px solid ${WATCH_COLORS.line}`, padding: "1.35rem 0" }}>
                  <h3 style={{ color: WATCH_COLORS.parchment, fontFamily: "var(--beacon-ui)", fontSize: "1rem", fontWeight: 750, letterSpacing: 0, margin: 0 }}>
                    {question}
                  </h3>
                  <p style={{ color: WATCH_COLORS.mist, fontSize: "0.93rem", lineHeight: 1.72, margin: "0.65rem 0 0" }}>{answer}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section style={{ background: "linear-gradient(130deg, #223345, #162433)", padding: "clamp(4.5rem, 9vw, 8rem) 0" }}>
          <div className="container" style={{ maxWidth: "1100px" }}>
            <WatchFieldLabel>{WATCH_RATE.founding ? "Inscripción del Año Fundador" : "Inscripción de The Watch"}</WatchFieldLabel>
            <h2 style={{ fontSize: "clamp(2.4rem, 5vw, 5.2rem)", lineHeight: 1.02, margin: "1rem 0 0", maxWidth: "860px" }}>
              Si este trabajo le resulta útil, elija su puesto para el año que viene.
            </h2>
            <p style={{ color: WATCH_COLORS.mist, fontSize: "1.08rem", lineHeight: 1.75, margin: "1.35rem 0 0", maxWidth: "680px" }}>
              Revise el acceso, las condiciones de renovación anual y los detalles de pago antes de inscribirse. The Watch existe para una práctica constante, no para apresurarlo hacia un pago.
            </p>
            <Link
              href="/es/the-watch/checkout"
              style={{
                background: WATCH_COLORS.brass,
                color: WATCH_COLORS.deep,
                display: "inline-block",
                fontFamily: "var(--beacon-ui)",
                fontSize: "0.78rem",
                fontWeight: 800,
                letterSpacing: "0.07em",
                marginTop: "2rem",
                padding: "1rem 1.25rem",
                textDecoration: "none",
                textTransform: "uppercase",
              }}
            >
              Continuar a la inscripción segura
            </Link>
          </div>
        </section>
      </main>
      <SharedFooter />
      <style>{`
        .watch-signal-strip { align-items: center; border-bottom: 1px solid rgba(245,243,236,0.17); color: rgba(245,243,236,0.56); display: flex; font-family: var(--beacon-mono); font-size: 0.62rem; gap: 0.85rem; letter-spacing: 0.09em; padding-bottom: 0.8rem; }
        .watch-signal-strip span:first-child { background: var(--beacon-amber); height: 1px; width: 2rem; }
        .watch-signal-strip span:nth-child(2) { background: var(--beacon-teal-light); height: 1px; width: 1rem; }
        .watch-signal-strip span:last-child { margin-left: auto; white-space: nowrap; }
        .watch-intro-grid { align-items: start; display: grid; gap: clamp(2rem, 8vw, 7rem); grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); }
        .watch-commitment-grid { display: grid; gap: 1px; grid-template-columns: repeat(3, minmax(0, 1fr)); }
        @media (max-width: 760px) {
          .watch-intro-grid, .watch-commitment-grid { grid-template-columns: 1fr; }
          .watch-signal-strip { align-items: flex-start; flex-wrap: wrap; }
          .watch-signal-strip span:last-child { margin-left: 0; width: 100%; }
        }
      `}</style>
    </div>
  );
}

const ABOUT_COMMITMENTS_ES = [
  {
    icon: Compass,
    title: "Empezar por la pregunta real",
    body: "Una herramienta nueva no es un plan. Beacon empieza por el trabajo, las personas que lo hacen y el cambio que de verdad marcaría la diferencia.",
  },
  {
    icon: Lightbulb,
    title: "Hacer comprensible lo útil",
    body: "Explicamos qué puede hacer una herramienta o un sistema en lenguaje claro, y luego ayudamos a las personas a decidir si pertenece a su propio trabajo.",
  },
  {
    icon: UsersRound,
    title: "Mantener a las personas al centro",
    body: "La responsabilidad, el cuidado, el contexto, la creatividad y la decisión final siguen siendo trabajo humano. Una mejor tecnología debe hacer esas cosas más fáciles de llevar, no más fáciles de ignorar.",
  },
  {
    icon: HeartHandshake,
    title: "Dejar a las personas con algo propio",
    body: "Un buen recurso, lección o sistema debe dejar a una persona o equipo con una práctica más clara que pueda entender, revisar y llevar adelante.",
  },
];

const ABOUT_PROPERTIES_ES: [string, string, string][] = [
  ["Beacon Momentum", "Orientación pública, recursos prácticos y el camino a la membresía de The Watch.", "Empiece aquí"],
  ["The Watch", "Aprendizaje anual y práctica de miembros para personas que construyen una forma más firme de trabajar.", "Experiencia de membresía separada"],
  ["Beacon Labs", "Un servicio independiente para organizaciones enfocado en investigación, diagnóstico y trabajo práctico de sistemas.", "Ruta separada para organizaciones"],
  ["Beacon Trading", "Un destino independiente de educación y práctica para personas que estudian los mercados con cuidado.", "Propiedad educativa separada"],
  ["Digital Grandpa", "Una propiedad independiente de legado y sabiduría basada en esperanza, amor, compasión y dirección.", "Propiedad de legado separada"],
  ["Hollow Threads", "Una tienda independiente con sus propios productos, pedidos y soporte al cliente.", "Propiedad comercial separada"],
];

export function SpanishAboutPage() {
  const spanishEnabled = useWatchSpanishEnabled();
  useDocumentLanguage("es");
  usePageMeta({
    title: WATCH_WEBINAR_ES_METADATA.about.title,
    description: WATCH_WEBINAR_ES_METADATA.about.description,
    url: "/es/about",
    robots: WATCH_WEBINAR_ES_METADATA.about.robots ?? "noindex, follow",
  });

  useEffect(() => {
    if (window.location.hash !== "#how-i-use-ai") return;
    document.getElementById("how-i-use-ai")?.scrollIntoView({ block: "start" });
  }, []);

  if (!spanishEnabled) return <NotFound />;

  return (
    <div data-about-v3="true" style={{ background: "var(--beacon-parchment)", color: "var(--beacon-charcoal)", minHeight: "100vh" }}>
      <SharedNav />
      <main id="main-content">
        <section className="about-hero">
          <img alt="Un faro al atardecer" src="/images/owned/beacon-about-hero.png" />
          <div className="about-hero-scrim" />
          <div className="container about-hero-content">
            <AboutFieldLabel light>Acerca de Beacon Momentum</AboutFieldLabel>
            <h1>
              Tecnología con firmeza.
              <br />
              <em>Criterio que sigue siendo humano.</em>
            </h1>
            <p>
              Beacon Momentum existe para ayudar a personas y organizaciones a navegar el cambio práctico de la IA sin hype, pánico ni trucos de presión.
            </p>
          </div>
        </section>

        <section className="about-founder" id="bob">
          <div className="container about-split">
            <div>
              <AboutFieldLabel>El fundador</AboutFieldLabel>
              <h2>Soy Bob Burr. Yo mismo dirijo Beacon.</h2>
            </div>
            <div>
              <p>
                Soy veterano de la Marina de los Estados Unidos y pasé años aprendiendo cómo la gente reconstruye después de la pérdida, el cambio y los tropiezos. Creé Beacon Momentum porque la mayoría de las conversaciones sobre IA dejan afuera a la persona que realmente tiene que hacer el trabajo.
              </p>
              <p>
                Yo mismo lo dirijo, desde un laboratorio privado de IA en mi casa en Cheshire, Massachusetts. Su trabajo se queda en mi propio equipo, con modelos locales. Prefiero mostrarle exactamente qué revisé antes que pedirle que confíe en una caja negra.
              </p>
              <p>
                Todo ocurre por escrito. Las personas se unen a The Watch. Las organizaciones empiezan con un Signal Check gratuito en Beacon Labs. Mis notas de mentoría y libros viven en Digital Grandpa. Si algo aquí no es lo adecuado para usted, se lo diré con franqueza.
              </p>
              <p>
                Beacon Momentum es un legado familiar, fundado por Bob Burr, quien escribe como Digital Grandpa. De 2017 a 2021, cerca de cinco años, vivió en Durham, Carolina del Norte, donde fundó GraceHouse (GraceHouse Transitional Ministries) como un ministerio 501(c)(3) para apoyar a la comunidad a la que servía durante sus transiciones. Después construyó Beacon para personas que están empezando de nuevo. Lea su historia completa en{" "}
                <a className="about-founder-link" href="https://digitalgrandpa.org/about#about-the-author">
                  digitalgrandpa.org/about
                </a>
                .
              </p>
              <p className="about-manifesto">Bob Burr, fundador</p>
            </div>
          </div>
        </section>

        <LightSongs heading="El camino que me trajo hasta aquí" lang="es" />

        <section className="about-gratitude" id="with-gratitude">
          <div className="container about-split">
            <div>
              <h2>Con gratitud</h2>
            </div>
            <div>
              <p>
                Beacon no empezó solo conmigo. Mi amigo de toda la vida Scott Ferero, mi hermano de otra madre, es una de las personas más fieles que conozco. Él lleva su propia luz y la compartió conmigo cuando gran parte de este trabajo era apenas una idea. Me respaldó moral, financiera y emocionalmente, y sin esa luz nada de esto existiría. También guió la música de las canciones de Porch Light.
              </p>
              <p>
                Mi hijo, John Burr, ha sido mi lámpara. Desde que regresé a casa, sus fieles visitas semanales nos ayudaron a reconstruir, y su luz me ayudó a encontrar el camino para construir Beacon.
              </p>
            </div>
          </div>
        </section>

        <section className="about-why" id="how-i-use-ai">
          <div className="container about-split">
            <div>
              <AboutFieldLabel>Por qué existe Beacon</AboutFieldLabel>
              <h2>Las buenas herramientas deben fortalecer a las personas, no reemplazarlas.</h2>
            </div>
            <div>
              <p>
                Cada generación ha encontrado una herramienta que cambió cómo la gente aprende, gana su sustento, crea y se conecta. La IA es una de esas herramientas. Puede ayudar con el trabajo repetitivo, acelerar un primer borrador, hacer más accesible el conocimiento y dar a los equipos pequeños nueva capacidad.
              </p>
              <p>
                También puede crear presión para avanzar más rápido de lo que permite el buen criterio. Beacon existe para el camino del medio: ni negación ni exageración. Ayudamos a las personas a ver para qué sirve una herramienta, probarla con cuidado y seguir siendo responsables del trabajo que sigue.
              </p>
              <p className="about-manifesto">Use lo que sirve. Mantenga visible su criterio. Construya trabajo que pueda sostenerse.</p>
            </div>
          </div>
        </section>

        <section className="about-commitments">
          <div className="container">
            <AboutFieldLabel light>Con qué estamos comprometidos</AboutFieldLabel>
            <h2>Primero el cuidado. Luego la claridad. Después, la acción útil.</h2>
            <div className="about-commitment-grid">
              {ABOUT_COMMITMENTS_ES.map(({ icon: Icon, title, body }, index) => (
                <article key={title}>
                  <span>{`0${index + 1}`}</span>
                  <Icon aria-hidden="true" size={22} />
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="about-paths">
          <div className="container about-split">
            <div>
              <AboutFieldLabel>Una familia. Puertas claras.</AboutFieldLabel>
              <h2>Relacionadas en propósito. Distintas en para qué sirve cada lugar.</h2>
            </div>
            <div>
              <p>
                Beacon Momentum hace visible la siguiente ruta. Cada propiedad tiene su propia audiencia, experiencia, términos, soporte y opciones de información. Un enlace es una referencia, no una cuenta, membresía ni registro compartido por defecto.
              </p>
              <p>Esa claridad importa porque las personas merecen saber hacia dónde van antes de continuar.</p>
            </div>
          </div>
          <div className="container about-property-grid">
            {ABOUT_PROPERTIES_ES.map(([name, description, boundary], index) => (
              <article key={name}>
                <span>{`0${index + 1}`}</span>
                <h3>{name}</h3>
                <p>{description}</p>
                <small>{boundary}</small>
              </article>
            ))}
          </div>
        </section>

        <section className="about-closing">
          <div className="container">
            <AboutFieldLabel light>Empiece donde está el trabajo</AboutFieldLabel>
            <h2>No tiene que tenerlo todo resuelto para dar un siguiente paso útil.</h2>
            <p>
              Empiece con el Mapa de Preparación gratuito, lea un artículo de The Signal o explore The Watch cuando esté listo para una práctica más sostenida.
            </p>
            <div>
              <Link className="about-primary-link" href="/es/the-watch">
                Revisar The Watch <ArrowRight size={16} />
              </Link>
              <Link className="about-text-link" href="/es/field-guides">
                Obtener el Mapa de Preparación gratuito <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SharedFooter />
      <style>{`
        [data-about-v3="true"] .about-hero { color: var(--beacon-parchment); min-height: 620px; overflow: hidden; padding: clamp(9rem,14vw,12rem) 0 5rem; position: relative; }[data-about-v3="true"] .about-hero img,[data-about-v3="true"] .about-hero > div:nth-child(2) { height: 100%; inset: 0; position: absolute; width: 100%; }[data-about-v3="true"] .about-hero img { object-fit: cover; object-position: center; }[data-about-v3="true"] .about-hero > div:nth-child(2) { background: linear-gradient(90deg,rgba(22,36,51,.96),rgba(22,36,51,.78) 52%,rgba(22,36,51,.35)); }[data-about-v3="true"] .about-hero-content { max-width: 790px; position: relative; }[data-about-v3="true"] .about-hero h1 { font-size: clamp(3.2rem,7vw,6.5rem); line-height: .95; margin: 1rem 0 0; }[data-about-v3="true"] .about-hero p { color: rgba(245,243,236,.81); font-size: 1.1rem; line-height: 1.8; margin: 1.55rem 0 0; max-width: 650px; }
        [data-about-v3="true"] .about-introduction,[data-about-v3="true"] .about-paths,[data-about-v3="true"] .about-gratitude { padding: clamp(4.5rem,9vw,8rem) 0; }[data-about-v3="true"] .about-split { display: grid; gap: clamp(2.5rem,9vw,8rem); grid-template-columns: minmax(0,.92fr) minmax(0,1.08fr); }[data-about-v3="true"] .about-split h2,[data-about-v3="true"] .about-commitments h2,[data-about-v3="true"] .about-closing h2 { font-size: clamp(2.3rem,4.7vw,4.8rem); line-height: 1.02; margin: 1rem 0 0; }[data-about-v3="true"] .about-split > div:nth-child(2) { color: rgba(22,36,51,.78); font-size: 1.06rem; line-height: 1.82; }[data-about-v3="true"] .about-split > div:nth-child(2) p { margin: 0 0 1.2rem; }[data-about-v3="true"] .about-manifesto { color: var(--beacon-charcoal); font-family: var(--beacon-display); font-size: 1.8rem; font-weight: 600; line-height: 1.28; }[data-about-v3="true"] .about-gratitude { border-top: 1px solid rgba(22,36,51,.08); }[data-about-v3="true"] .about-gratitude h2 { margin-top: 0; }
        [data-about-v3="true"] .about-founder { padding: clamp(4.5rem,9vw,8rem) 0; border-bottom: 1px solid rgba(22,36,51,.08); }[data-about-v3="true"] .about-founder p { font-feature-settings: "calt" 0, "liga" 0; font-size: 1.05rem; font-variant-ligatures: no-common-ligatures no-contextual; line-height: 1.75; margin: 0 0 1.2rem; }[data-about-v3="true"] .about-founder .about-founder-link { color: inherit; display: inline; padding: 0; text-decoration: underline; text-underline-offset: 0.18em; }[data-about-v3="true"] .about-founder-photo { aspect-ratio: 4/5; border: 1px solid rgba(22,36,51,.14); margin-top: 2rem; max-width: 340px; object-fit: cover; object-position: center 20%; width: 100%; }
        [data-about-v3="true"] .about-commitments { background: var(--beacon-charcoal); color: var(--beacon-parchment); padding: clamp(4.5rem,9vw,8rem) 0; }[data-about-v3="true"] .about-commitment-grid { display: grid; gap: 1px; grid-template-columns: repeat(4,minmax(0,1fr)); margin-top: 3rem; }[data-about-v3="true"] .about-commitment-grid article { background: rgba(245,243,236,.05); border: 1px solid rgba(196,159,83,.3); min-height: 300px; padding: clamp(1.4rem,2.5vw,2rem); }[data-about-v3="true"] .about-commitment-grid article > span { color: var(--beacon-amber); display: block; font-family: var(--beacon-mono); font-size: .65rem; font-weight: 700; letter-spacing: .14em; margin-bottom: 2rem; }[data-about-v3="true"] .about-commitment-grid svg { color: var(--beacon-amber); }[data-about-v3="true"] .about-commitment-grid h3 { font-size: 1.45rem; margin: 1.2rem 0 0; }[data-about-v3="true"] .about-commitment-grid p { color: rgba(245,243,236,.72); font-size: .9rem; line-height: 1.72; margin: .75rem 0 0; }
        [data-about-v3="true"] .about-paths { background: var(--beacon-teal-pale); }[data-about-v3="true"] .about-property-grid { display: grid; gap: 1px; grid-template-columns: repeat(3,minmax(0,1fr)); margin-top: 3.5rem; }[data-about-v3="true"] .about-property-grid article { background: var(--beacon-parchment); border: 1px solid rgba(22,36,51,.13); min-height: 230px; padding: 1.6rem; }[data-about-v3="true"] .about-property-grid article > span { color: var(--beacon-teal); font-family: var(--beacon-mono); font-size: .64rem; font-weight: 700; letter-spacing: .12em; }[data-about-v3="true"] .about-property-grid h3 { font-size: 1.45rem; margin: 1.5rem 0 0; }[data-about-v3="true"] .about-property-grid p { color: var(--beacon-charcoal-mid); font-size: .88rem; line-height: 1.65; margin: .65rem 0 0; }[data-about-v3="true"] .about-property-grid small { color: var(--beacon-teal); display: block; font-family: var(--beacon-mono); font-size: .59rem; font-weight: 700; letter-spacing: .09em; margin-top: 1rem; text-transform: uppercase; }
        [data-about-v3="true"] .about-closing { background: linear-gradient(125deg,#223345,#162433); color: var(--beacon-parchment); padding: clamp(4.5rem,9vw,7.5rem) 0; }[data-about-v3="true"] .about-closing > .container { max-width: 1100px; }[data-about-v3="true"] .about-closing p:not(.about-manifesto) { color: rgba(245,243,236,.76); font-size: 1.05rem; line-height: 1.75; margin: 1.35rem 0 0; max-width: 680px; }[data-about-v3="true"] .about-closing > .container > div { align-items: center; display: flex; flex-wrap: wrap; gap: 1rem; margin-top: 2rem; }[data-about-v3="true"] .about-primary-link { align-items: center; background: var(--beacon-amber); color: var(--beacon-charcoal); display: inline-flex; font-family: var(--beacon-ui); font-size: .76rem; font-weight: 800; gap: .5rem; letter-spacing: .06em; padding: 1rem 1.15rem; text-decoration: none; text-transform: uppercase; }[data-about-v3="true"] .about-text-link { align-items: center; border-bottom: 1px solid rgba(245,243,236,.45); color: var(--beacon-parchment); display: inline-flex; font-size: .9rem; gap: .4rem; padding: .72rem 0; text-decoration: none; }
        @media(max-width:820px){[data-about-v3="true"] .about-split,[data-about-v3="true"] .about-commitment-grid,[data-about-v3="true"] .about-property-grid{grid-template-columns:1fr;}}
      `}</style>
    </div>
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

const ES_RETAIL_FIELD_GUIDES = [
  {
    slug: "machine-layer-method",
    brand: "Beacon Momentum",
    title: "The Machine-Layer Method",
    subtitle: "Pensamiento sistémico sereno para el uso práctico de la IA.",
    description:
      "Una guía práctica para identificar dónde la IA puede eliminar fricción sin delegar el criterio, la atención ni la responsabilidad.",
    thumbnail: "/images/field-guides/machine-layer-method-thumbnail.png",
    cover: "/images/field-guides/machine-layer-method-cover.png",
  },
  {
    slug: "thoughtful-automation-map",
    brand: "Beacon Momentum",
    title: "The Thoughtful Automation Map",
    subtitle: "Sistemas de bajo riesgo para reducir fricción repetitiva.",
    description:
      "Un método fundamentado para elegir, diseñar y revisar automatizaciones que generen impulso sin volver su vida más frágil.",
    thumbnail: "/images/field-guides/thoughtful-automation-map-thumbnail.png",
    cover: "/images/field-guides/thoughtful-automation-map-cover.png",
  },
  {
    slug: "evidence-layer",
    brand: "Beacon Momentum",
    title: "The Evidence Layer",
    subtitle: "Confianza, pruebas y credibilidad pública.",
    description:
      "Construya un registro público útil de cómo piensa, qué ha aprendido y por qué las personas pueden confiar en su trabajo.",
    thumbnail: "/images/field-guides/evidence-layer-thumbnail.png",
    cover: "/images/field-guides/evidence-layer-cover.png",
  },
  {
    slug: "ethical-architect",
    brand: "Beacon Momentum",
    title: "The Ethical Architect",
    subtitle: "Trabajo independiente asistido por IA con responsabilidad.",
    description:
      "Un marco práctico de decisión para usar la IA en el trabajo independiente mientras protege a las personas, la privacidad y sus propios estándares.",
    thumbnail: "/images/field-guides/ethical-architect-thumbnail.png",
    cover: "/images/field-guides/ethical-architect-cover.png",
  },
  {
    slug: "clear-website-protocol",
    brand: "Beacon Momentum",
    title: "The Clear Website Protocol",
    subtitle: "Claridad web, confianza y diseño del siguiente paso.",
    description:
      "Un marco útil para hacer que un sitio web sea más fácil de entender, más fácil de confiar y más fácil de usar para el visitante adecuado.",
    thumbnail: "/images/field-guides/clear-website-protocol-thumbnail.png",
    cover: "/images/field-guides/clear-website-protocol-cover.png",
  },
  {
    slug: "ai-without-fear",
    brand: "Digital Grandpa",
    title: "AI Without Fear",
    subtitle: "Una guía serena sobre seguridad, confianza y conexión.",
    description:
      "Una introducción a la IA centrada en las personas, enfocada en el buen criterio, la privacidad, la prevención de estafas y el vínculo con quienes importan.",
    thumbnail: "/images/field-guides/ai-without-fear-thumbnail.png",
    cover: "/images/field-guides/ai-without-fear-cover.png",
  },
] as const;

const ES_FREE_PDFS = [
  { slug: "readiness-map", label: "The Readiness Map — Hoja de trabajo imprimible (PDF)" },
  { slug: "define-your-freedom", label: "Defina su libertad — Informe y hoja de trabajo (PDF)" },
  { slug: "outage-plan", label: "El Plan de Contingencia de Una Página + «Cuando parpadean las luces» (PDF)" },
  { slug: "signal-starter-pack", label: "The Signal Starter Pack — 5 informes fundamentales (PDF)" },
  { slug: "founder-letter", label: "Carta del fundador: La visión que mantuvimos, lo que construimos y lo que sigue (PDF)" },
] as const;

export function SpanishFieldGuidesPage() {
  usePageMeta({
    title: "Guías de campo — Beacon Momentum",
    description:
      "Seis guías enfocadas para quienes buscan sistemas útiles, criterio sereno y una relación más responsable con la IA, además de cinco PDFs gratuitos en español por correo.",
    url: "/es/field-guides",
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
              Guías de campo de Beacon Momentum
            </p>
            <h1 className="max-w-4xl font-ui text-4xl font-bold leading-tight md:text-6xl">
              Orientación práctica para el trabajo que tiene por delante.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70">
              Seis guías enfocadas para personas que buscan sistemas útiles, un criterio más sereno y una relación más responsable con la IA. Cada edición se produce de forma independiente, se aloja en nuestro propio sitio y está pensada para usarse, no solo para leerse.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-14">
          <div className="mb-10 grid gap-6 border-b border-[#102337]/15 pb-10 md:grid-cols-[1.25fr_.75fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1A5C6B]">
                Estructura simple de compra
              </p>
              <h2 className="mt-3 font-ui text-3xl font-bold">
                Elija el formato que mejor se adapte a su vida.
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="border border-[#1A5C6B]/30 bg-white p-4">
                <strong className="block text-xl">$27</strong>
                <span className="text-[#4E6670]">Guía imprimible (en inglés)</span>
              </div>
              <div className="border border-[#D8A94A]/50 bg-[#FFF9E9] p-4">
                <strong className="block text-xl">$34</strong>
                <span className="text-[#6E5A30]">Guía + audio MP3 con la voz de Bob (en inglés)</span>
              </div>
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {ES_RETAIL_FIELD_GUIDES.map((guide) => (
              <article key={guide.slug} className="overflow-hidden border border-[#102337]/15 bg-white">
                <div className="grid grid-cols-[1.65fr_.85fr] gap-0 bg-[#0F2237]">
                  <img src={guide.thumbnail} alt={`Ilustración de ${guide.title}`} className="h-52 w-full object-cover" />
                  <img src={guide.cover} alt={`Portada de ${guide.title}`} className="h-52 w-full object-contain p-4" />
                </div>
                <div className="p-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#1A5C6B]">{guide.brand}</p>
                  <h2 className="mt-2 font-ui text-2xl font-bold">{guide.title}</h2>
                  <p className="mt-1 font-medium text-[#A7731E]">{guide.subtitle}</p>
                  <p className="mt-4 text-sm leading-relaxed text-[#4E6670]">{guide.description}</p>
                  <div className="mt-6 flex items-center justify-between border-t border-[#102337]/10 pt-5">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#315760]">
                      Entrega directa desde nuestro sitio
                    </span>
                    {guide.brand === "Digital Grandpa" ? (
                      <Link href="/digital-grandpa/library" className="inline-flex items-center gap-2 text-sm font-semibold text-[#1A5C6B]">
                        Explorar Digital Grandpa (en inglés) <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <Link href="/es/contact" className="inline-flex items-center gap-2 text-sm font-semibold text-[#1A5C6B]">
                        Solicitar enlace de publicación <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <section className="mt-14 border border-[#102337]/15 bg-white p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1A5C6B]">
              Recursos gratuitos en español (entrega por correo)
            </p>
            <h2 className="mt-2 font-ui text-2xl font-bold">
              Solicite cualquiera de los 5 PDFs gratuitos en español
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4E6670]">
              Al igual que nuestras guías gratuitas en inglés, estos cinco PDFs en español se envían a su correo electrónico para que pueda guardarlos y descargarlos cuando guste.
            </p>
            <form onSubmit={requestPdf} className="mt-6 grid max-w-xl gap-4">
              <label className="grid gap-1.5 text-sm font-semibold">
                Elija el PDF que desea recibir
                <select
                  value={selectedSlug}
                  onChange={(e) => setSelectedSlug(e.target.value)}
                  className="min-h-11 border border-[#102337]/25 bg-[#F7F4EE] px-3 py-2 text-sm font-normal"
                >
                  {ES_FREE_PDFS.map((pdf) => (
                    <option key={pdf.slug} value={pdf.slug}>{pdf.label}</option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1.5 text-sm font-semibold">
                Nombre (opcional)
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Su nombre"
                  className="min-h-11 border border-[#102337]/25 bg-white px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1.5 text-sm font-semibold">
                Correo electrónico
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usted@ejemplo.com"
                  className="min-h-11 border border-[#102337]/25 bg-white px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#4E6670]">
                <input
                  type="checkbox"
                  checked={updates}
                  onChange={(e) => setUpdates(e.target.checked)}
                  className="mt-1"
                />
                <span>Sí, envíeme notas ocasionales de Beacon Momentum. Puedo darme de baja en cualquier momento.</span>
              </label>
              {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
              {downloadUrl && (
                <p role="status" className="border border-[#1A5C6B]/30 bg-[#F7F4EE] p-4 text-sm text-[#102337]">
                  Listo. Enviamos el enlace en español a su correo. También puede{' '}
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
        </section>
      </main>
      <SharedFooter />
    </div>
  );
}

const ES_HOME_LAB_TERMS = [
  "Vendedor: Beacon Momentum LLC, Cheshire, Massachusetts. Soporte: support@beaconmomentum.com.",
  "Pago único por el paquete elegido (Lab Starter $297 o Lab + Plan 30/60/90 $597). Incluye un año de acceso a The Watch según los términos publicados.",
  "Solo con fines educativos y de práctica. Sin promesas de ingresos, sin corretaje y sin asesoría financiera ni legal.",
  "Reembolso y cancelación conforme a nuestra política publicada en beaconmomentum.com/es/refund.",
] as const;

export function SpanishHomeLabPackPage() {
  usePageMeta({
    title: "Home-Lab Pack — Beacon Momentum",
    description:
      "Elija su paquete de Home-Lab Pack: Lab Starter ($297) o Lab + Plan 30/60/90 ($597), con términos claros antes de pagar.",
    url: "/es/home-lab-pack",
  });

  return (
    <div style={{ minHeight: "100vh", background: "#071523", color: "#F7F1E5" }}>
      <SharedNav />
      <main id="main-content" className="container" style={{ maxWidth: "1040px", padding: "clamp(3rem, 6vw, 4.5rem) 1.5rem" }}>
        <p style={{ margin: 0, color: "#D4A94D", textTransform: "uppercase", letterSpacing: "0.16em", fontSize: "0.75rem", fontWeight: 700 }}>
          Home-Lab Pack · Beacon Momentum
        </p>
        <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.2rem, 5vw, 3.6rem)", lineHeight: 1.08, margin: "0.75rem 0 1rem" }}>
          Home-Lab Pack
        </h1>
        <p style={{ color: "rgba(247,241,229,0.78)", lineHeight: 1.7, maxWidth: "68ch", fontSize: "1.02rem" }}>
          Dos paquetes claros para poner en práctica su propio laboratorio doméstico con criterio humano. Los creadores pueden revisar el{" "}
          <a href="https://trustedinternetmarketing.com/es/partners" target="_blank" rel="noopener noreferrer" style={{ color: "#D4A94D" }}>
            programa de socios de Trusted Internet Marketing
          </a>.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem", marginTop: "2rem" }}>
          <div style={{ border: "1px solid rgba(212,169,77,0.28)", background: "#0D263B", padding: "1.5rem" }}>
            <h2 style={{ margin: "0 0 0.5rem", fontSize: "1.35rem" }}>Lab Starter — $297</h2>
            <p style={{ color: "rgba(247,241,229,0.78)", lineHeight: 1.65, margin: 0 }}>
              Un año de The Watch, la Guía inicial (Starter Guide), la hoja de trabajo y la repetición del webinar de Home Lab.
            </p>
          </div>
          <div style={{ border: "1px solid rgba(212,169,77,0.28)", background: "#0D263B", padding: "1.5rem" }}>
            <h2 style={{ margin: "0 0 0.5rem", fontSize: "1.35rem" }}>Lab + Plan 30/60/90 — $597</h2>
            <p style={{ color: "rgba(247,241,229,0.78)", lineHeight: 1.65, margin: 0 }}>
              Todo lo incluido en Lab Starter, más un plan escrito de 30/60/90 días revisado por Bob.
            </p>
          </div>
        </div>

        <section style={{ marginTop: "2.25rem", maxWidth: "70ch" }}>
          <h2 style={{ fontSize: "1.35rem", marginBottom: "0.75rem" }}>The Watch, bajo sus propios términos</h2>
          <p style={{ color: "rgba(247,241,229,0.78)", lineHeight: 1.7 }}>
            The Watch es nuestra membresía anual de práctica y comunidad. Puede revisar todos los detalles antes de inscribirse.
          </p>
          <p>
            <Link href="/es/the-watch" style={{ color: "#D4A94D", fontWeight: 700 }}>
              Leer los términos de la membresía de The Watch
            </Link>
          </p>

          <h2 style={{ fontSize: "1.35rem", marginTop: "2rem", marginBottom: "0.75rem" }}>Términos expuestos antes de pagar</h2>
          <ul style={{ color: "rgba(247,241,229,0.78)", lineHeight: 1.7, paddingLeft: "1.2rem" }}>
            {ES_HOME_LAB_TERMS.map((term) => (
              <li key={term} style={{ marginBottom: "0.5rem" }}>{term}</li>
            ))}
          </ul>
          <p style={{ color: "rgba(247,241,229,0.78)", lineHeight: 1.65 }}>
            Lo que no está incluido: promesas de ingresos, sesiones telefónicas privadas ni instalación hecha por nosotros.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", marginTop: "1.75rem" }}>
            <Link href="/home-lab-pack" style={{ background: "#D4A94D", color: "#071523", fontWeight: 800, padding: "0.85rem 1.25rem", textDecoration: "none" }}>
              Continuar al pago de Home-Lab Pack (en inglés)
            </Link>
            <Link href="/es/home-lab-webinar/worksheet" style={{ border: "1px solid #D4A94D", color: "#D4A94D", fontWeight: 700, padding: "0.85rem 1.25rem", textDecoration: "none" }}>
              Abrir la hoja de trabajo
            </Link>
          </div>
        </section>
      </main>
      <SharedFooter />
    </div>
  );
}

const ES_LAB_READINESS_PROMPTS = [
  { title: "1. El trabajo real que quiere aliviar", prompt: "Nombre una sola tarea repetitiva o costosa que hoy le quita horas cada semana." },
  { title: "2. El límite visible", prompt: "Defina qué datos pueden pasar por una herramienta y cuáles deben quedarse únicamente en su equipo." },
  { title: "3. El criterio humano al mando", prompt: "Escriba en qué punto usted revisa, aprueba o detiene cualquier resultado antes de publicarlo o enviarlo." },
  { title: "4. El plan cuando algo falla", prompt: "Anote qué hará si la herramienta entrega una respuesta incorrecta o queda fuera de servicio por una semana." },
] as const;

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
