import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "wouter";

/**
 * FrontDoorLadder — the approved 3-step front door (Dec 20, 2026).
 * Step 1 free entry (Jan 14 webinar + weekly Beacon Brief),
 * Step 2 low-friction paid ($49 Full Signal Check),
 * Step 3 core offers (The Watch, Home-Lab Pack, $297 Working Session).
 * Used on the homepage and on /pricing ("Start here").
 */
type LadderLink = { label: string; href: string; external?: boolean; note?: string };

const STEPS: { step: string; label: string; title: string; body: string; links: LadderLink[] }[] = [
  {
    step: "Step 1",
    label: "Free entry",
    title: "Start free",
    body: "Get a feel for how Beacon works before you spend anything.",
    links: [
      { label: "Save your seat for the free Jan 14 webinar", href: "/home-lab-webinar", note: "Thursday, January 14, 2027 · 7:00 PM ET · Free" },
      { label: "Get the free weekly Beacon Brief", href: "#free-brief", note: "One useful note a week, in plain language. Unsubscribe anytime." },
    ],
  },
  {
    step: "Step 2",
    label: "Low-friction paid",
    title: "$49 Full Signal Check",
    body: "A written look at how your business shows up, with what to do first. From Beacon Labs, in writing, no sales calls.",
    links: [{ label: "See the $49 Full Signal Check", href: "https://beaconlabs.ai/signal-check/full", external: true }],
  },
  {
    step: "Step 3",
    label: "Core offers",
    title: "Go deeper when you're ready",
    body: "Pick the one that fits the work in front of you. Every term is on the page before you pay.",
    links: [
      { label: "The Watch — annual membership", href: "/the-watch" },
      { label: "Home-Lab Pack", href: "/home-lab-pack", note: "Offered after the webinar." },
      { label: "$297 Working Session", href: "https://beaconlabs.ai/working-session/", external: true },
    ],
  },
];


const STEPS_ES: { step: string; label: string; title: string; body: string; links: LadderLink[] }[] = [
  {
    step: "Paso 1",
    label: "Entrada gratuita",
    title: "Empiece gratis",
    body: "Conozca cómo trabaja Beacon antes de gastar un solo dólar.",
    links: [
      { label: "Reserve su lugar para el webinar gratuito del 14 de enero", href: "/home-lab-webinar", note: "Jueves 14 de enero de 2027 · 7:00 PM ET · Gratis" },
      { label: "Reciba The Beacon Brief semanal gratuito", href: "#free-brief", note: "Una nota útil por semana, en lenguaje claro. Cancele cuando quiera." },
    ],
  },
  {
    step: "Paso 2",
    label: "Entrada de bajo costo",
    title: "Full Signal Check de $49",
    body: "Una revisión por escrito de cómo aparece su negocio y qué conviene atender primero. De Beacon Labs, por escrito y sin llamadas de ventas.",
    links: [{ label: "Ver el Full Signal Check de $49", href: "https://beaconlabs.ai/signal-check/full", external: true }],
  },
  {
    step: "Paso 3",
    label: "Opciones principales",
    title: "Profundice cuando esté listo",
    body: "Elija la opción que se ajuste al trabajo que tiene por delante. Cada condición aparece en la página antes de pagar.",
    links: [
      { label: "The Watch — membresía anual", href: "/es/the-watch" },
      { label: "Home-Lab Pack", href: "/es/home-lab-pack", note: "Disponible después del webinar." },
      { label: "Sesión de trabajo de $297", href: "https://beaconlabs.ai/working-session/", external: true },
    ],
  },
];

function LadderAction({ link }: { link: LadderLink }) {
  if (link.external) {
    return <a className="fdl-link" href={link.href} rel="noopener noreferrer" target="_blank">{link.label} <ArrowUpRight aria-hidden="true" size={15} /></a>;
  }
  if (link.href.startsWith("#")) {
    return <a className="fdl-link" href={link.href}>{link.label} <ArrowRight aria-hidden="true" size={15} /></a>;
  }
  return <Link className="fdl-link" href={link.href}>{link.label} <ArrowRight aria-hidden="true" size={15} /></Link>;
}

export default function FrontDoorLadder({ briefHref = "#free-brief", headingLevel = "h2", lang = "en" }: { briefHref?: string; headingLevel?: "h2" | "h3"; lang?: "en" | "es" }) {
  const es = lang === "es";
  const steps = es ? STEPS_ES : STEPS;
  const Heading = headingLevel;
  return (
    <section aria-labelledby="front-door-ladder-heading" className="front-door-ladder" id="start-here">
      <div className="container">
        <p className="fdl-eyebrow">{es ? "Empiece aquí · Tres pasos" : "Start here · Three steps"}</p>
        <Heading className="fdl-heading" id="front-door-ladder-heading">{es ? "Empiece gratis y avance solo hasta donde su trabajo se lo pida." : "Start free, then go only as far as the work asks."}</Heading>
        <ol className="fdl-grid">
          {steps.map((s) => (
            <li className="fdl-card" key={s.step}>
              <p className="fdl-step"><span>{s.step}</span> · {s.label}</p>
              <h3 className="fdl-title">{s.title}</h3>
              <p className="fdl-body">{s.body}</p>
              <ul className="fdl-links">
                {s.links.map((l) => {
                  const link = l.href === "#free-brief" ? { ...l, href: briefHref } : l;
                  return (
                    <li key={l.label}>
                      <LadderAction link={link} />
                      {l.note && <span className="fdl-note">{l.note}</span>}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
      </div>
      <style>{`
        .front-door-ladder { background: #F5F3EC; color: #162433; padding: clamp(3.2rem,7vw,5.5rem) 0; border-top: 1px solid rgba(22,36,51,.1); border-bottom: 1px solid rgba(22,36,51,.1); }
        .front-door-ladder .container { max-width: 1100px; }
        .fdl-eyebrow { color: #8A6A2A; font-family: var(--beacon-ui); font-size: .7rem; font-weight: 800; letter-spacing: .14em; margin: 0; text-transform: uppercase; }
        .front-door-ladder .fdl-heading { font-family: var(--beacon-display); font-size: clamp(1.9rem,4vw,3rem); line-height: 1.08; margin: .8rem 0 2rem; max-width: 760px; }
        .fdl-grid { display: grid; gap: 1.25rem; grid-template-columns: repeat(3, minmax(0, 1fr)); list-style: none; margin: 0; padding: 0; }
        .fdl-card { background: #fff; border: 1px solid rgba(22,36,51,.14); border-top: 4px solid #C49F53; display: flex; flex-direction: column; padding: 1.5rem 1.4rem; }
        .fdl-step { color: #2F5D62; font-family: var(--beacon-ui); font-size: .72rem; font-weight: 800; letter-spacing: .12em; margin: 0; text-transform: uppercase; }
        .fdl-card .fdl-title { font-family: var(--beacon-display); font-size: 1.55rem; line-height: 1.15; margin: .6rem 0 0; }
        .fdl-body { color: rgba(22,36,51,.78); font-size: .95rem; line-height: 1.65; margin: .7rem 0 1.1rem; }
        .fdl-links { display: grid; gap: .9rem; list-style: none; margin: auto 0 0; padding: 0; }
        .fdl-link { align-items: center; color: #162433; display: inline-flex; font-family: var(--beacon-ui); font-size: .86rem; font-weight: 800; gap: .4rem; line-height: 1.35; min-height: 44px; text-decoration: underline; text-decoration-color: #C49F53; text-underline-offset: .25rem; }
        .fdl-link:focus-visible { outline: 3px solid #C49F53; outline-offset: 3px; }
        .fdl-note { color: rgba(22,36,51,.66); display: block; font-size: .82rem; line-height: 1.5; }
        @media (max-width: 860px) { .fdl-grid { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}
