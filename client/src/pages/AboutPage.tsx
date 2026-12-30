import { useEffect } from "react";
import { ArrowRight, Compass, HeartHandshake, Lightbulb, UsersRound } from "lucide-react";
import { Link, useLocation } from "wouter";
import SharedFooter from "@/components/SharedFooter";
import SharedNav from "@/components/SharedNav";
import LightSongs from "@/components/LightSongs";
import { usePageMeta } from "@/hooks/usePageMeta";
import SpanishCommunityCommitment from "@/components/SpanishCommunityCommitment";

const commitmentsEn = [
  {
    icon: Compass,
    title: "Start with the real question",
    body: "A new tool is not a plan. Beacon begins with the work, the people doing it, and the change that would actually make a difference.",
  },
  {
    icon: Lightbulb,
    title: "Make useful things understandable",
    body: "We explain what a tool or system can do in plain language, then help people decide whether it belongs in their own work.",
  },
  {
    icon: UsersRound,
    title: "Keep people in the picture",
    body: "Responsibility, care, context, creativity, and the final decision remain human work. Better technology should make those things easier to carry, not easier to ignore.",
  },
  {
    icon: HeartHandshake,
    title: "Leave people with something they own",
    body: "A good resource, lesson, or system should leave a person or team with a clearer practice they can understand, revise, and carry forward.",
  },
];

const commitmentsEs = [
  {
    icon: Compass,
    title: "Empiece por la pregunta real",
    body: "Una herramienta nueva no es un plan. Beacon empieza por el trabajo, las personas que lo realizan y el cambio que realmente marcaría la diferencia.",
  },
  {
    icon: Lightbulb,
    title: "Haga comprensible lo que es útil",
    body: "Explicamos en lenguaje claro lo que una herramienta o sistema puede hacer, y luego ayudamos a las personas a decidir si pertenece a su propio trabajo.",
  },
  {
    icon: UsersRound,
    title: "Mantenga a las personas en el centro",
    body: "La responsabilidad, el cuidado, el contexto, la creatividad y la decisión final siguen siendo trabajo humano. Una mejor tecnología debe facilitar llevarlos, no facilitar ignorarlos.",
  },
  {
    icon: HeartHandshake,
    title: "Deje a las personas algo que les pertenezca",
    body: "Un buen recurso, lección o sistema debe dejar a una persona o equipo con una práctica más clara que pueda comprender, revisar y llevar adelante.",
  },
];

const propertiesEn = [
  ["Beacon Momentum", "Public orientation, practical resources, and The Watch membership path.", "Start here"],
  ["The Watch", "Annual learning and member practice for people building a steadier way of working.", "Separate membership experience"],
  ["Beacon Labs", "A separate organization service for research, diagnostics, and practical systems work.", "Separate organization path"],
  ["Beacon Trading", "A separate education and practice destination for people studying markets with care.", "Separate education property"],
  ["Digital Grandpa", "A separate legacy and wisdom property grounded in hope, love, compassion, and direction.", "Separate legacy property"],
  ["Hollow Threads", "A separate retail property with its own products, orders, and customer support.", "Separate commerce property"],
];

const propertiesEs = [
  ["Beacon Momentum", "Orientación pública, recursos prácticos y el camino hacia la membresía de The Watch.", "Empiece aquí"],
  ["The Watch", "Aprendizaje anual y práctica para miembros que construyen una forma más estable de trabajar.", "Experiencia de membresía independiente"],
  ["Beacon Labs", "Un servicio independiente para organizaciones enfocado en investigación, diagnósticos y trabajo práctico de sistemas.", "Ruta independiente para organizaciones"],
  ["Beacon Trading", "Un espacio independiente de educación y práctica para quienes estudian los mercados con criterio.", "Propiedad educativa independiente"],
  ["Digital Grandpa", "Un proyecto independiente de legado y sabiduría basado en la esperanza, el amor, la compasión y la dirección.", "Propiedad de legado independiente"],
  ["Hollow Threads", "Una tienda independiente con sus propios productos, pedidos y atención al cliente.", "Propiedad comercial independiente"],
];

function FieldLabel({ children, light = false }: { children: string; light?: boolean }) {
  return <p style={{ color: light ? "#D9B96D" : "#2E7A7D", fontFamily: "var(--beacon-mono)", fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.14em", margin: 0, textTransform: "uppercase" }}>{children}</p>;
}

export default function AboutPage() {
  const [location] = useLocation();
  const es = location === "/es/about" || location.startsWith("/es/about");
  const commitments = es ? commitmentsEs : commitmentsEn;
  const properties = es ? propertiesEs : propertiesEn;

  usePageMeta({
    title: es ? "Acerca de — Beacon Momentum" : "About — Beacon Momentum",
    description: es
      ? "Beacon Momentum es la práctica de Bob Burr para personas y organizaciones que atraviesan cambios en el trabajo, la tecnología y la vida diaria."
      : "Beacon Momentum is Bob Burr’s practice for people and organizations navigating change in work, technology, and daily life.",
    url: es ? "/es/about" : "/about",
  });

  useEffect(() => {
    if (window.location.hash !== "#how-i-use-ai") return;
    document.getElementById("how-i-use-ai")?.scrollIntoView({ block: "start" });
  }, []);

  return (
    <div data-about-v3="true" style={{ background: "var(--beacon-parchment)", color: "var(--beacon-charcoal)", minHeight: "100vh" }}>
      <SharedNav />
      <main id="main-content">
        <section className="about-hero">
          <img alt={es ? "Un faro al atardecer" : "A lighthouse at golden hour"} src="/images/owned/beacon-about-hero.png" />
          <div />
          <div className="container about-hero-content">
            <FieldLabel light>{es ? "La historia de Beacon" : "The Beacon story"}</FieldLabel>
            <h1>
              {es
                ? "Construido para personas que buscan un camino más claro hacia adelante."
                : "Built for people who want a clearer way forward."}
            </h1>
            <p>
              {es
                ? "Beacon Momentum es la práctica de Bob Burr para personas y organizaciones que atraviesan cambios en el trabajo, la tecnología y la vida diaria. El progreso debería hacer a las personas más capaces, no menos visibles."
                : "Beacon Momentum is Bob Burr’s practice for people and organizations navigating change in work, technology, and daily life. Progress should make people more capable, not less visible."}
            </p>
          </div>
        </section>

        <section className="about-founder" id="bob">
          <div className="container about-split">
            <div>
              <FieldLabel>{es ? "El fundador" : "The founder"}</FieldLabel>
              <h2>{es ? "Por qué construí Beacon." : "Why I built Beacon."}</h2>
              <img alt={es ? "Bob Burr, fundador de Beacon Momentum" : "Bob Burr, founder of Beacon Momentum"} className="about-founder-photo" loading="lazy" src="/images/founder/bob-burr.webp" />
            </div>
            <div>
              {es ? (
                <>
                  <p>Soy Bob Burr. Serví en la Marina de los Estados Unidos. Beacon es el trabajo que elegí: ayudar a personas y organizaciones a atravesar el cambio sin entregar su criterio a una herramienta.</p>
                  <p>Beacon Momentum LLC es una empresa de Wyoming dirigida por Bob Burr desde su laboratorio doméstico de IA en Cheshire, Massachusetts. Sus sitios son Beacon Momentum, Beacon Labs, Beacon Trading, Beacon Community, Trusted Internet Marketing, Digital Grandpa (el seudónimo de Bob Burr) y Hollow Threads.</p>
                  <p>Lo dirijo personalmente, desde un laboratorio privado de IA en mi casa en Cheshire, Massachusetts. Su trabajo permanece en mi propio equipo, con modelos locales. Prefiero mostrarle exactamente qué revisé antes que pedirle que confíe en una caja negra.</p>
                  <p>Todo sucede por escrito. Las personas se unen a The Watch. Las organizaciones comienzan con un Signal Check gratuito en Beacon Labs. Mis notas de mentoría y libros están en Digital Grandpa. Si algo aquí no es lo adecuado para usted, se lo diré con franqueza.</p>
                  <p>Beacon Momentum es un legado familiar, fundado por Bob Burr, quien escribe como Digital Grandpa. De 2017 a 2021, durante unos cinco años, vivió en Durham, Carolina del Norte, donde fundó GraceHouse (GraceHouse Transitional Ministries) como un ministerio 501(c)(3) para apoyar a la comunidad a la que servía en momentos de transición. Después construyó Beacon para personas que están comenzando de nuevo. Lea su historia completa en <a className="about-founder-link" href="https://digitalgrandpa.org/about#about-the-author">digitalgrandpa.org/about</a>.</p>
                  <p className="about-manifesto">Bob Burr, fundador</p>
                </>
              ) : (
                <>
                  <p>I'm Bob Burr. I served in the U.S. Navy. Beacon is the work I chose: helping people and organizations get through change without handing their judgment to a tool.</p>
                  <p>Beacon Momentum LLC is a Wyoming company run by Bob Burr from his home AI lab in Cheshire, Massachusetts. Its sites are Beacon Momentum, Beacon Labs, Beacon Trading, Beacon Community, Trusted Internet Marketing, Digital Grandpa (Bob Burr's pen name) and Hollow Threads.</p>
                  <p>I run it myself, from a private AI lab in my home in Cheshire, Massachusetts. Your work stays on my own equipment, with local models. I would rather show you exactly what I checked than ask you to trust a black box.</p>
                  <p>Everything happens in writing. Individuals join The Watch. Organizations start with a free Signal Check at Beacon Labs. My mentoring notes and books live at Digital Grandpa. If something here is not right for you, I will tell you so.</p>
                  <p>Beacon Momentum is a family legacy, founded by Bob Burr, who writes as Digital Grandpa. From 2017 through 2021, about five years, he lived in Durham, North Carolina, where he founded GraceHouse (GraceHouse Transitional Ministries) as a 501(c)(3) ministry to support the community it served through transition. He then built Beacon for people who are starting over. Read his full story at <a className="about-founder-link" href="https://digitalgrandpa.org/about#about-the-author">digitalgrandpa.org/about</a>.</p>
                  <p className="about-manifesto">Bob Burr, founder</p>
                </>
              )}
            </div>
          </div>
        </section>

        <LightSongs heading={es ? "El camino que nos trajo hasta aquí" : "The road that led here"} />

        <section className="about-gratitude" id="with-gratitude">
          <div className="container about-split">
            <div><h2>{es ? "Con gratitud" : "With gratitude"}</h2></div>
            <div>
              {es ? (
                <>
                  <p>Beacon no comenzó conmigo solo. Mi amigo de toda la vida Scott Ferero, mi hermano del alma, es una de las personas más fieles que conozco. Él lleva su propia luz y la compartió conmigo cuando gran parte de este trabajo era todavía solo una idea. Me respaldó moral, financiera y emocionalmente, y sin esa luz nada de esto existiría. También guió la música de las canciones de Porch Light.</p>
                  <p>Mi hijo, John Burr, ha sido mi lámpara. Desde que volví a casa, sus fieles visitas semanales nos ayudaron a reconstruir, y su luz me ayudó a encontrar la manera de construir Beacon.</p>
                  <p className="about-manifesto">— Bob Burr</p>
                </>
              ) : (
                <>
                  <p>Beacon didn't start with me alone. My lifelong friend Scott Ferero, my brother from another mother, is one of the most faithful people I know. He carries his own light, and he shared it with me when much of this work was still only an idea. He stood behind me morally, financially, and emotionally, and without that light, none of this would exist. He also guided the music for the Porch Light songs.</p>
                  <p>My son, John Burr, has been my lamp. Since I came home, his faithful weekly visits helped us rebuild, and his light helped me find the way to build Beacon.</p>
                  <p className="about-manifesto">— Bob Burr</p>
                </>
              )}
            </div>
          </div>
        </section>

        <section className="about-gratitude" id="how-i-use-ai" style={{ scrollMarginTop: "8.5rem" }}>
          <div className="container about-split">
            <div><h2>{es ? "Cómo uso la IA" : "How I use AI"}</h2></div>
            <div>
              <p>
                {es
                  ? "Soy Bob Burr, un emprendedor independiente que trabaja desde un laboratorio doméstico en las montañas de Cheshire, Massachusetts. Uso herramientas de IA para apoyar mi producción: investigación, ayuda con borradores, edición, video, música e imágenes. El contenido sigue siendo genuino, porque cada palabra nace de mi propia historia e ideas, y apruebo cada palabra antes de publicarla. Donde me ve en video, es mi propio rostro como avatar digital, con una versión digital de mi propia voz, diciendo palabras que yo escribí y aprobé. Las canciones de Digital Grandpa llevan mis letras, con música coescrita con Scott Ferero y producida con herramientas de IA, y los libros de Porch Light utilizan imágenes creadas con IA. Las herramientas me ayudan a hacer más. El criterio y la responsabilidad siguen siendo míos."
                  : "I'm Bob Burr, a sole entrepreneur working from a home lab in the mountains of Cheshire, Massachusetts. I use AI tools to help with my production: research, drafting help, editing, video, music, and images. The content is still genuine, because every word comes from my own story and ideas, and I approve every word before it's published. Where you see me on video, it's my own face as a digital avatar, with a digital version of my own voice, speaking words I wrote and approved. The Digital Grandpa songs carry my lyrics, with music co-written with Scott Ferero and produced with AI tools, and the Porch Light books use AI-made images. The tools help me do more. The judgment, and the responsibility, stay with me."}
              </p>
            </div>
          </div>
        </section>

        <section className="about-introduction">
          <div className="container about-split">
            <div>
              <FieldLabel>{es ? "Por qué existe Beacon" : "Why Beacon exists"}</FieldLabel>
              <h2>
                {es
                  ? "La IA seguirá cambiando el mundo. Las personas todavía necesitan un lugar para entenderla."
                  : "AI will keep changing the world. People still need a place to make sense of it."}
              </h2>
            </div>
            <div>
              {es ? (
                <>
                  <p>Cada generación se ha encontrado con una herramienta que cambió la forma en que las personas aprenden, generan ingresos, crean y se conectan. La IA es una de esas herramientas. Puede ayudar con el trabajo repetitivo, acelerar un primer borrador, acercar el conocimiento y dar nueva capacidad a equipos pequeños.</p>
                  <p>También puede crear presión para avanzar más rápido de lo que permite el buen criterio. Beacon existe para el camino intermedio: ni negación ni exageración. Ayudamos a las personas a ver para qué sirve una herramienta, probarla con cuidado y seguir siendo responsables del trabajo que resulta.</p>
                  <p className="about-manifesto">Use lo que sirve. Mantenga visible el criterio. Construya un trabajo que pueda continuar.</p>
                </>
              ) : (
                <>
                  <p>Every generation has met a tool that changed how people learn, earn, create, and connect. AI is one of those tools. It can help with repetitive work, speed up a first draft, make knowledge easier to reach, and give small teams new capacity.</p>
                  <p>It can also create pressure to move faster than good judgment allows. Beacon exists for the middle path: neither denial nor hype. We help people see what a tool is for, try it with care, and remain responsible for the work that follows.</p>
                  <p className="about-manifesto">Use what is useful. Keep judgment visible. Build work that can carry forward.</p>
                </>
              )}
            </div>
          </div>
        </section>

        <section className="about-commitments">
          <div className="container">
            <FieldLabel>{es ? "Cómo trabajamos" : "How we work"}</FieldLabel>
            <h2>
              {es
                ? "Primero el cuidado. Luego la claridad. Después, la acción útil."
                : "Care first. Clarity next. Useful action after that."}
            </h2>
            <div className="about-commitment-grid">
              {commitments.map(({ icon: Icon, title, body }, index) => (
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

        <SpanishCommunityCommitment id="about-english-and-spanish" tone="light" variant="about" />

        <section className="about-paths">
          <div className="container about-split">
            <div>
              <FieldLabel>{es ? "Una familia. Puertas claras." : "One family. Clear doors."}</FieldLabel>
              <h2>
                {es
                  ? "Relacionadas en propósito. Distintas en para qué sirve cada lugar."
                  : "Related in purpose. Distinct in what each place is for."}
              </h2>
            </div>
            <div>
              {es ? (
                <>
                  <p>Beacon Momentum hace visible la siguiente ruta. Cada propiedad tiene su propia audiencia, experiencia, términos, canal de soporte y decisiones sobre su información. Un enlace es una referencia, no una cuenta, membresía ni registro compartido por defecto.</p>
                  <p>Esa claridad importa porque las personas merecen saber a dónde van antes de continuar.</p>
                </>
              ) : (
                <>
                  <p>Beacon Momentum makes the next route visible. Each property has its own audience, experience, terms, support path, and information choices. A link is a referral—not an assumed shared account, membership, or record.</p>
                  <p>That clarity matters because people deserve to know where they are going before they continue.</p>
                </>
              )}
            </div>
          </div>
          <div className="container about-property-grid">
            {properties.map(([name, description, boundary], index) => (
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
            <FieldLabel light>{es ? "Empiece donde está el trabajo" : "Start where the work is"}</FieldLabel>
            <h2>
              {es
                ? "No tiene que tenerlo todo resuelto para dar un siguiente paso útil."
                : "You do not have to have everything figured out to take a useful next step."}
            </h2>
            <p>
              {es
                ? "Comience con el Readiness Map gratuito, lea un artículo de The Signal o explore The Watch cuando esté listo para una práctica más sostenida."
                : "Start with the free Readiness Map, read a Signal article, or explore The Watch when you are ready for a more sustained practice."}
            </p>
            <div>
              <Link className="about-primary-link" href={es ? "/es/the-watch" : "/the-watch"}>
                {es ? "Revisar The Watch" : "Review The Watch"} <ArrowRight size={16} />
              </Link>
              <Link className="about-text-link" href={es ? "/es/field-guides" : "/ReadinessMap"}>
                {es ? "Obtener el Readiness Map gratuito" : "Get the free Readiness Map"} <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SharedFooter />
      <style>{`
        [data-about-v3="true"] h1,[data-about-v3="true"] h2,[data-about-v3="true"] h3 { font-family: var(--beacon-display); font-weight: 500; letter-spacing: -0.025em; margin: 0; }
        [data-about-v3="true"] .about-hero { background: var(--beacon-deep-navy); color: var(--beacon-parchment); min-height: min(66svh, 580px); overflow: hidden; padding: clamp(5rem, 11vw, 8.5rem) 0 clamp(3.5rem, 7vw, 5.5rem); position: relative; }
        [data-about-v3="true"] .about-hero img { height: 100%; inset: 0; object-fit: cover; opacity: .34; position: absolute; width: 100%; }
        [data-about-v3="true"] .about-hero > div:first-of-type { background: linear-gradient(95deg,rgba(13,29,41,.92),rgba(13,29,41,.76) 58%,rgba(13,29,41,.42)); inset: 0; position: absolute; }
        [data-about-v3="true"] .about-hero-content { max-width: 1100px; position: relative; z-index: 1; }
        [data-about-v3="true"] h1 { font-size: clamp(2.85rem, 6.2vw, 5rem); line-height: 1.02; margin-top: 1rem; max-width: 760px; }
        [data-about-v3="true"] .about-hero p:not(:first-child) { color: rgba(245,243,236,.8); font-size: clamp(1.04rem, 1.35vw, 1.22rem); line-height: 1.75; margin: 1.5rem 0 0; max-width: 650px; }
        [data-about-v3="true"] .about-founder,[data-about-v3="true"] .about-gratitude,[data-about-v3="true"] .about-introduction,[data-about-v3="true"] .about-paths { border-bottom: 1px solid rgba(13,29,41,.1); padding: clamp(4.25rem, 8vw, 6.75rem) 0; }
        [data-about-v3="true"] .about-founder,[data-about-v3="true"] .about-gratitude { background: #FAF8F3; }
        [data-about-v3="true"] .about-founder-photo { border: 1px solid rgba(13,29,41,.12); display: block; margin-top: 1.6rem; max-width: 220px; width: 100%; }
        [data-about-v3="true"] .about-founder-link { color: #2E7A7D; text-decoration: underline; text-underline-offset: 3px; }
        [data-about-v3="true"] .about-split { display: grid; gap: clamp(2rem, 5vw, 5rem); grid-template-columns: minmax(0, .86fr) minmax(0, 1.14fr); max-width: 1100px; }
        [data-about-v3="true"] h2 { font-size: clamp(2.05rem, 4vw, 3.25rem); line-height: 1.08; margin-top: .85rem; }
        [data-about-v3="true"] .about-split p:not(:first-child),[data-about-v3="true"] .about-split > div:last-child p { color: rgba(34,51,69,.82); font-size: 1.04rem; line-height: 1.8; margin: 0 0 1.25rem; }
        [data-about-v3="true"] .about-manifesto { border-left: 2px solid var(--beacon-amber); color: var(--beacon-charcoal) !important; font-family: var(--beacon-display); font-size: 1.45rem !important; font-style: italic; line-height: 1.35 !important; padding-left: 1.1rem; }
        [data-about-v3="true"] .about-commitments { background: var(--beacon-sand); border-bottom: 1px solid rgba(13,29,41,.1); padding: clamp(4.25rem, 8vw, 6.75rem) 0; }
        [data-about-v3="true"] .about-commitments > .container { max-width: 1100px; }
        [data-about-v3="true"] .about-commitment-grid,[data-about-v3="true"] .about-property-grid { display: grid; gap: 1px; background: rgba(13,29,41,.12); border: 1px solid rgba(13,29,41,.12); grid-template-columns: repeat(2, minmax(0,1fr)); margin-top: 2.5rem; max-width: 1100px; }
        [data-about-v3="true"] .about-commitment-grid article,[data-about-v3="true"] .about-property-grid article { background: var(--beacon-parchment); padding: clamp(1.6rem, 3vw, 2.3rem); }
        [data-about-v3="true"] article span { color: var(--beacon-amber); display: block; font-family: var(--beacon-mono); font-size: .72rem; font-weight: 700; margin-bottom: .75rem; }
        [data-about-v3="true"] .about-commitment-grid svg { color: #2E7A7D; margin-bottom: .7rem; }
        [data-about-v3="true"] h3 { font-size: 1.55rem; line-height: 1.15; margin-bottom: .65rem; }
        [data-about-v3="true"] .about-commitment-grid p,[data-about-v3="true"] .about-property-grid p { color: rgba(34,51,69,.78); font-size: .96rem; line-height: 1.7; margin: 0; }
        [data-about-v3="true"] .about-property-grid small { color: #2E7A7D; display: block; font-family: var(--beacon-mono); font-size: .68rem; font-weight: 700; letter-spacing: .12em; margin-top: 1.15rem; text-transform: uppercase; }
        [data-about-v3="true"] .about-closing { background: linear-gradient(125deg,#223345,#162433); color: var(--beacon-parchment); padding: clamp(4.5rem,9vw,7.5rem) 0; }[data-about-v3="true"] .about-closing > .container { max-width: 1100px; }[data-about-v3="true"] .about-closing p:not(.about-manifesto) { color: rgba(245,243,236,.76); font-size: 1.05rem; line-height: 1.75; margin: 1.35rem 0 0; max-width: 680px; }[data-about-v3="true"] .about-closing > .container > div { align-items: center; display: flex; flex-wrap: wrap; gap: 1rem; margin-top: 2rem; }[data-about-v3="true"] .about-primary-link { align-items: center; background: var(--beacon-amber); color: var(--beacon-charcoal); display: inline-flex; font-family: var(--beacon-ui); font-size: .76rem; font-weight: 800; gap: .5rem; letter-spacing: .06em; padding: 1rem 1.15rem; text-decoration: none; text-transform: uppercase; }[data-about-v3="true"] .about-text-link { align-items: center; border-bottom: 1px solid rgba(245,243,236,.45); color: var(--beacon-parchment); display: inline-flex; font-size: .9rem; gap: .4rem; padding: .72rem 0; text-decoration: none; }
        @media(max-width:820px){[data-about-v3="true"] .about-split,[data-about-v3="true"] .about-commitment-grid,[data-about-v3="true"] .about-property-grid{grid-template-columns:1fr;}}
      `}</style>
    </div>
  );
}
