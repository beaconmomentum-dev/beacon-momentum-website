/**
 * Parses the 2026 home-lab letter without changing its wording.
 * Figures are inserted around the existing text; they add no words.
 */

export type LetterFigureId = "desk" | "lab" | "porch";

export type Inline =
  | { type: "text"; text: string }
  | { type: "break" }
  | { type: "strong"; children: Inline[] }
  | { type: "em"; children: Inline[] }
  | { type: "link"; href: string; children: Inline[] };

export type LetterBlock =
  | { type: "h1" | "h2" | "p" | "footer"; inlines: Inline[] }
  | { type: "ul"; items: Inline[][] }
  | { type: "figure"; id: LetterFigureId };

const THESIS =
  "Don't build on any one AI company. Stay portable. Cost is the scoreboard.";
const HOME_LAB_HEADING = "The home lab: investment, models, and cost";
const LOOKING_AHEAD_HEADING = "Looking toward 2027";
const FOOTER_LINE = "Beacon Momentum LLC, Sheridan, Wyoming";

export function inlineText(inlines: Inline[]): string {
  return inlines
    .map((inline) => {
      if (inline.type === "text") return inline.text;
      if (inline.type === "break") return "\n";
      return inlineText(inline.children);
    })
    .join("");
}

export function letterPlainText(blocks: LetterBlock[]): string {
  return blocks
    .filter((block) => block.type !== "figure")
    .map((block) =>
      block.type === "ul"
        ? block.items.map((item) => inlineText(item)).join("\n")
        : inlineText(block.inlines),
    )
    .join("\n\n");
}

export function letterLinks(
  blocks: LetterBlock[],
): Array<{ label: string; href: string }> {
  const links: Array<{ label: string; href: string }> = [];
  const walk = (inlines: Inline[]) => {
    for (const inline of inlines) {
      if (inline.type === "link") {
        links.push({ label: inlineText(inline.children), href: inline.href });
        continue;
      }
      if (inline.type === "strong" || inline.type === "em") walk(inline.children);
    }
  };
  for (const block of blocks) {
    if (block.type === "ul") block.items.forEach(walk);
    else if (block.type !== "figure") walk(block.inlines);
  }
  return links;
}

function pushText(nodes: Inline[], text: string) {
  if (!text) return;
  const last = nodes[nodes.length - 1];
  if (last?.type === "text") last.text += text;
  else nodes.push({ type: "text", text });
}

function parseInlines(input: string): Inline[] {
  const nodes: Inline[] = [];
  let index = 0;
  while (index < input.length) {
    if (input.startsWith("**", index)) {
      const end = input.indexOf("**", index + 2);
      if (end !== -1) {
        nodes.push({
          type: "strong",
          children: parseInlines(input.slice(index + 2, end)),
        });
        index = end + 2;
        continue;
      }
    }
    if (input[index] === "*" && input[index + 1] !== "*") {
      const end = input.indexOf("*", index + 1);
      if (end !== -1) {
        nodes.push({
          type: "em",
          children: parseInlines(input.slice(index + 1, end)),
        });
        index = end + 1;
        continue;
      }
    }
    if (input[index] === "[") {
      const labelEnd = input.indexOf("]", index + 1);
      if (labelEnd !== -1 && input[labelEnd + 1] === "(") {
        const hrefEnd = input.indexOf(")", labelEnd + 2);
        if (hrefEnd !== -1) {
          nodes.push({
            type: "link",
            href: input.slice(labelEnd + 2, hrefEnd),
            children: parseInlines(input.slice(index + 1, labelEnd)),
          });
          index = hrefEnd + 1;
          continue;
        }
      }
    }
    pushText(nodes, input[index] ?? "");
    index += 1;
  }
  return nodes;
}

function parseLines(lines: string[]): Inline[] {
  const nodes: Inline[] = [];
  lines.forEach((line, lineIndex) => {
    const hardBreak = line.endsWith("  ");
    nodes.push(...parseInlines(line.replace(/ +$/, "")));
    if (lineIndex < lines.length - 1) {
      if (hardBreak) nodes.push({ type: "break" });
      else pushText(nodes, " ");
    }
  });
  return nodes;
}

function parseRawBlocks(markdown: string): LetterBlock[] {
  const lines = markdown.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n");
  const groups: string[][] = [];
  let current: string[] = [];
  const flush = () => {
    if (current.length > 0) groups.push(current);
    current = [];
  };
  for (const line of lines) {
    if (line.trim() === "") flush();
    else current.push(line);
  }
  flush();

  return groups.map((group) => {
    if (group.length === 1 && group[0].startsWith("## ")) {
      return { type: "h2", inlines: parseInlines(group[0].slice(3)) };
    }
    if (group.length === 1 && group[0].startsWith("# ")) {
      return { type: "h1", inlines: parseInlines(group[0].slice(2)) };
    }
    if (group.every((line) => line.startsWith("- "))) {
      return {
        type: "ul",
        items: group.map((line) => parseInlines(line.slice(2))),
      };
    }
    const inlines = parseLines(group);
    if (inlineText(inlines) === FOOTER_LINE) return { type: "footer", inlines };
    return { type: "p", inlines };
  });
}

export function parseYearLetter(markdown: string): LetterBlock[] {
  const blocks: LetterBlock[] = [];
  for (const block of parseRawBlocks(markdown)) {
    blocks.push(block);
    if (block.type === "p" && inlineText(block.inlines) === THESIS) {
      blocks.push({ type: "figure", id: "desk" });
    }
    if (block.type === "h2" && inlineText(block.inlines) === HOME_LAB_HEADING) {
      blocks.push({ type: "figure", id: "lab" });
    }
    if (block.type === "h2" && inlineText(block.inlines) === LOOKING_AHEAD_HEADING) {
      blocks.push({ type: "figure", id: "porch" });
    }
  }
  return blocks;
}
