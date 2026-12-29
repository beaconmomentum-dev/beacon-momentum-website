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

