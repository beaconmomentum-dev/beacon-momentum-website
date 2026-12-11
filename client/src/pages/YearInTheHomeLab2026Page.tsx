/**
 * Year letter: /year-in-the-home-lab-2026
 * Wording comes from the public recap.
 * Fraunces and Manrope are the fonts already loaded by client/index.html.
 * This route is listed in sitemap.xml and intentionally absent from SharedNav.
 */

import { Fragment } from "react";
import NoAiSlopNotice from "@/components/NoAiSlopNotice";
import SharedNav from "@/components/SharedNav";
import letterSource from "../content/year-in-the-home-lab-2026.md?raw";
import {
  inlineText,
  parseYearLetter,
  type Inline,
  type LetterBlock,
  type LetterFigureId,
} from "@/lib/yearInTheHomeLab2026";

const FIGURES: Record<
  LetterFigureId,
  { src: string; alt: string; loading: "eager" | "lazy"; fetchPriority?: "high" }
> = {
  desk: {
    src: "/images/year-in-the-home-lab-2026/01-desk-at-dusk.jpg",
    alt: "Illustration of a lamp-lit wooden desk at dusk, with a closed book, a mug, and a window onto a dark neighborhood.",
    loading: "eager",
    fetchPriority: "high",
  },
  lab: {
    src: "/images/year-in-the-home-lab-2026/02-home-lab-studio-and-nas.jpg",
    alt: "Illustration of a desk with an Apple desktop computer and a Synology storage unit beside a monitor, keyboard, and lamp.",
    loading: "lazy",
  },
  porch: {
    src: "/images/year-in-the-home-lab-2026/03-porch-at-dusk.jpg",
    alt: "Illustration of a porch at dusk, with a lit lantern beside a dark door, white columns, and wooded hills beyond.",
    loading: "lazy",
  },
};

const OFFERS_LINE =
  "At the close of this founding year, here is what is offered, as it stands:";

function Inlines({ nodes }: { nodes: Inline[] }) {
  return nodes.map((node, index) => {
    if (node.type === "text") return <Fragment key={index}>{node.text}</Fragment>;
    if (node.type === "break") return <br key={index} />;
    if (node.type === "strong") {
      return (
        <strong key={index}>
          <Inlines nodes={node.children} />
        </strong>
      );
    }
    if (node.type === "em") {
      return (
        <em key={index}>
          <Inlines nodes={node.children} />
        </em>
      );
    }
    const external = /^https?:\/\//i.test(node.href);
    return (
      <a
        key={index}
        href={node.href}
        {...(external ? { rel: "noopener noreferrer" } : {})}
      >
        <Inlines nodes={node.children} />
      </a>
    );
  });
}

function Figure({ id }: { id: LetterFigureId }) {
  const figure = FIGURES[id];
  return (
    <figure className="year-letter-figure">
      <img
        src={figure.src}
        alt={figure.alt}
        width={1536}
        height={864}
        loading={figure.loading}
        decoding="async"
        fetchPriority={figure.fetchPriority}
      />
    </figure>
  );
}

function BlockView({ block }: { block: LetterBlock }) {
  if (block.type === "figure") return <Figure id={block.id} />;
  if (block.type === "footer") return null;
  if (block.type === "h1") {
    return (
      <h1>
        <Inlines nodes={block.inlines} />
      </h1>
    );
  }
  if (block.type === "h2") {
    return (
      <h2>
        <Inlines nodes={block.inlines} />
      </h2>
    );
  }
  if (block.type === "ul") {
    return (
      <ul>
        {block.items.map((item, index) => (
          <li key={index}>
            <Inlines nodes={item} />
          </li>
        ))}
      </ul>
    );
  }
  const text = inlineText(block.inlines);
  const className = [
    text === "Don't build on any one AI company. Stay portable. Cost is the scoreboard."
      ? "year-letter-thesis"
      : "",
    text.startsWith("Bob Burr\n") ? "year-letter-signoff" : "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <>
      {text === OFFERS_LINE ? (
        <div className="year-letter-mark">
          <img
            src="/brand/beacon-mark.svg"
            alt=""
            width={40}
            height={40}
          />
        </div>
      ) : null}
      <p className={className || undefined}>
        <Inlines nodes={block.inlines} />
      </p>
    </>
  );
}

export default function YearInTheHomeLab2026Page() {
  const blocks = parseYearLetter(letterSource);
  const footer = blocks.find((block) => block.type === "footer");

  return (
    <div className="year-letter">
      <SharedNav />
      <main id="main-content" className="year-letter-main">
        <article className="year-letter-article">
          {blocks.map((block, index) => (
            <BlockView key={index} block={block} />
          ))}
        </article>
      </main>
      <footer className="year-letter-footer">
        <NoAiSlopNotice tone="light" />
        <p>
          {footer && footer.type === "footer" ? (
            <Inlines nodes={footer.inlines} />
          ) : null}
        </p>
      </footer>
      <style>{`
        .year-letter {
          background: #F5F3EC;
          color: #162433;
          min-height: 100vh;
        }
        .year-letter-main {
          padding: clamp(2.25rem, 6vw, 4.75rem) 1.15rem 1rem;
        }
        .year-letter-article,
        .year-letter-footer {
          margin: 0 auto;
          max-width: 42rem;
        }
        .year-letter-article {
          overflow-wrap: break-word;
        }
        .year-letter h1,
        .year-letter h2 {
          color: #162433;
          font-family: var(--beacon-display);
        }
        .year-letter h1 {
          font-size: clamp(2rem, 6vw, 3.35rem);
          font-weight: 560;
          letter-spacing: -0.03em;
          line-height: 1.12;
          margin: 0 0 1.6rem;
          text-wrap: balance;
        }
        .year-letter h2 {
          border-top: 1px solid #C49F53;
          font-size: clamp(1.45rem, 4vw, 2.05rem);
          font-weight: 560;
          letter-spacing: -0.02em;
          line-height: 1.2;
          margin: 2.75rem 0 1.1rem;
          padding-top: 1.05rem;
          text-wrap: balance;
        }
        .year-letter p,
        .year-letter li {
          color: #162433;
          font-family: var(--beacon-ui);
          font-size: 1.0625rem;
          line-height: 1.75;
        }
        .year-letter p { margin: 0 0 1.15rem; }
        .year-letter ul {
          margin: 0 0 1.25rem;
          padding-left: 1.2rem;
        }
        .year-letter li { margin: 0 0 0.85rem; }
        .year-letter li::marker { color: #162433; }
        .year-letter a {
          color: #162433;
          text-decoration-color: #C49F53;
          text-decoration-line: underline;
          text-decoration-thickness: 2px;
          text-underline-offset: 0.18em;
        }
        .year-letter a:hover { text-decoration-color: #162433; }
        .year-letter a:focus-visible {
          outline: 3px solid #162433;
          outline-offset: 3px;
        }
        .year-letter-thesis {
          border-left: 3px solid #C49F53;
          margin: 1.6rem 0 1.4rem;
          padding-left: 1rem;
        }
        .year-letter-figure { margin: 0.4rem 0 1.7rem; }
        .year-letter-figure img {
          display: block;
          height: auto;
          width: 100%;
        }
        .year-letter-mark { margin: 2.4rem 0 0.85rem; }
        .year-letter-mark img {
          display: block;
          height: 2.5rem;
          width: 2.5rem;
        }
        .year-letter-signoff { margin-top: 2.4rem; }
        .year-letter-footer {
          border-top: 1px solid #C49F53;
          padding: 1.35rem 1.15rem 3rem;
        }
        .year-letter-footer p {
          margin: 0;
          font-size: 0.98rem;
        }
        @media (min-width: 768px) {
          .year-letter-main { padding-left: 2rem; padding-right: 2rem; }
          .year-letter-footer { padding-left: 0; padding-right: 0; }
        }
      `}</style>
    </div>
  );
}
