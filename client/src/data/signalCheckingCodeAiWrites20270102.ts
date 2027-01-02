/**
 * Beacon Signal, January 2, 2027.
 * Route: /signal/checking-the-code-ai-writes
 * Approved by Bob Burr for recording and publishing (January 2, 2027, 12:33 AM ET). English only.
 * Narration supplied by Beacon Studio uses Bob Burr's cloned voice, with captions and transcript.
 */

const HERO = "/images/editorial/hero-checking-the-code-ai-writes-16x9.webp";

const BASE = {
  id: "checking-the-code-ai-writes",
  title: "Checking the Code AI Writes: Why the Final Judgment Still Belongs to Us",
  excerpt: "AI is making it easier to write code, which puts more weight on the job that remains ours: deciding whether that code is right.",
  category: "Beacon Life",
  date: "January 2, 2027",
  readTime: "4 min",
  pillar: "Life",
  pillarColor: "#2A7F6F",
  featured: true,
  heroImageAlt: "A wooden desk in warm brass lamplight, with a tablet showing soft blurred navy and amber shapes, a printed sheet of plain colored blocks, a checklist card with empty boxes and check marks, a brass pen, and a navy mug.",
} as const;

export const SIGNAL_CHECKING_CODE_AI_WRITES_2027_01_02_CONTENT = [
  {
    ...BASE,
    heroImage: HERO,
    audioSrc: "/audio/signal/checking-the-code-ai-writes.mp3",
    transcriptSrc: "/audio/signal/transcripts/checking-the-code-ai-writes.txt",
    captionSrc: "/audio/signal/captions/checking-the-code-ai-writes.vtt",
    audioDisclosure: "AI-generated narration in a clone of Bob Burr's voice.",
    body: `
<p><strong>AI is making it easier to write code, which puts more weight on the job that remains ours: deciding whether that code is right.</strong></p>
<p>In <a href="https://beaconmomentum.com/signal/when-claims-get-checked" target="_blank" rel="noreferrer">When Claims Get Checked</a>, we looked at AI tools that find suspicious data in science papers. A person still had to examine each case. AI-written code needs the same care. On December 31, 2026, SpaceX Super Intelligence, formerly xAI, launched Grok 5 in beta. <sup><a href="#source-1">1</a></sup> This brief draws on <a href="https://www.youtube.com/watch?v=nTFVWDTNiaQ" target="_blank" rel="noreferrer">BitBiasedAI's review of that launch</a>. <sup><a href="#source-2">2</a></sup></p>
<h2>1. The Human Problem</h2>
<p>You may want a simple business tool: a booking form, a price calculator, or a way to keep track of customer requests. AI can now help you build one. The harder question comes afterward. Does it calculate the right price, save every request, and keep working next week?</p>
<h2>2. How We Handled It in My Lifetime</h2>
<p>A builder doesn't hand over a house because the front looks good. The wiring gets tested, the plumbing gets checked, and someone responsible signs off. Software deserves the same care, whoever or whatever wrote it.</p>
<h2>3. How Today's Technology Frees Us—and Where to Draw the Line</h2>
<p><strong>SpaceX's own account.</strong> SpaceX says Grok 5 has 1.8 trillion parameters, fewer than Grok 4.7's 2.1 trillion, and uses a design it calls a "looped transformer." It says training used 220,000 NVIDIA GPUs for 11 days. On SpaceX's own rocket guidance test, Grok 5 scored 94.8%, against 33.1% for Grok 4.7. On TeslaBench, SpaceX reports 85.3%, ahead of Claude Opus 5.6 at 82.7% and GPT-6.3 Astra at 82%. <sup><a href="#source-1">1</a></sup></p>
<p>SpaceX also says Grok 5 built a playable Manhattan using 29,000 AI agents and 4.5 million lines of code, along with a San Francisco racing game, a 3D office made from 82 seconds of phone video, and a recreation of a Starship photo. A line count measures volume, not quality. The launch page doesn't give the prompts, cost, time, or amount of human direction behind these demos. <sup><a href="#source-1">1</a></sup> A Sulat reviewer, using an older graphics chip, saw about 8 frames per second in Manhattan and 5 in San Francisco. <sup><a href="#source-3">3</a></sup></p>
<p><strong>Independent tests.</strong> Artificial Analysis scores Grok 5 at 60 on its Intelligence Index, up from 34 for Grok 4.7. Ahead of it are Claude Opus 5.6 (65), Claude Fable 5.2 (62), and GPT-6.3 Astra (61). On Terminal-Bench, a test of tasks done at a command line, Grok 5 scored 68% and Opus 5.6 scored 74%. <sup><a href="#source-4">4</a></sup> <sup><a href="#source-5">5</a></sup> Grok 5 also ranked first in Artificial Analysis's test of office projects. <sup><a href="#source-4">4</a></sup></p>
<p>On the same firm's knowledge test, Grok 5 answered about 49% of questions correctly, against 76% for Opus 5.6. On the remaining questions, it invented an answer about 6% of the time, one of the lowest rates the firm measured. <sup><a href="#source-4">4</a></sup> <sup><a href="#source-5">5</a></sup></p>
<p>Another coding test, CodeBench, publishes its leaderboard on SpaceX's own Grok site. Sulat reports that its results match CursorBench, from Cursor, which SpaceX bought in 2026. <sup><a href="#source-3">3</a></sup> <sup><a href="#source-6">6</a></sup> Its results may be fair, but readers should know who keeps score.</p>
<p>Grok 5 is a limited beta, available to $200-a-month Ultra subscribers and approved applicants. <sup><a href="#source-7">7</a></sup> Its standard API price is $2 per million input tokens and $6 per million output tokens, halved during the beta. <sup><a href="#source-1">1</a></sup></p>
<h2>4. A Better Tomorrow—for Ourselves, Our Families, and Humanity</h2>
<p>These tools give more people the chance to build what they and their customers need.</p>
<h3>What to do</h3>
<ol>
<li><strong>Treat AI output as a first draft</strong>, whether it is code, a spreadsheet, or a customer email.</li>
<li><strong>Test it before trusting it.</strong> Decide beforehand what the tool should do, then try normal use and bad input with sample data.</li>
<li><strong>Keep one person accountable</strong> for approving the work and fixing it when something goes wrong.</li>
<li><strong>Stay portable.</strong> Don't build on any one AI company. Keep your code, data, and instructions in common formats you control, and test that another tool can take over.</li>
<li><strong>Look for independent results.</strong> Compare outside tests with company charts, and then run your own small test.</li>
</ol>
<p>If an AI tool gave you 4.5 million lines of code tomorrow, what evidence would you ask for before you trusted it with your business?</p>
<h2>About Beacon Momentum</h2>
<p>If you are walking through a season of transition, rethinking your work, or starting over, that is why we built Beacon Momentum. We write and teach in plain language, with no hype, no pressure, and no fear-selling. You can learn more at <a href="https://beaconmomentum.com" target="_blank" rel="noreferrer">beaconmomentum.com</a>.</p>
<h2>Sources</h2>
<p>This brief is general educational information, not technical or legal advice. Details reflect the Grok 5 beta as of January 1, 2027.</p>
<ol class="beacon-source-list">
<li id="source-1">SpaceX Super Intelligence, <a href="https://spacexsi.com/news/grok-5" target="_blank" rel="noreferrer">Introducing Grok 5</a> (December 31, 2026)</li>
<li id="source-2">BitBiasedAI, <a href="https://www.youtube.com/watch?v=nTFVWDTNiaQ" target="_blank" rel="noreferrer">Grok 5: Elon Musk's Most Powerful Coding Model Yet</a> (YouTube, January 1, 2027)</li>
<li id="source-3">Sulat AI &amp; Tech News, <a href="https://news.sulat.com/2027/01/01/grok-5/" target="_blank" rel="noreferrer">Grok 5: price, test scores and how to get it</a> (January 1, 2027)</li>
<li id="source-4">Artificial Analysis, <a href="https://artificialanalysis.ai/articles/grok-5" target="_blank" rel="noreferrer">Grok 5 scores 60 on the Artificial Analysis Intelligence Index</a> (December 31, 2026), and its <a href="https://artificialanalysis.ai/models/grok-5" target="_blank" rel="noreferrer">Grok 5 results</a> and <a href="https://artificialanalysis.ai/models/grok-4-7" target="_blank" rel="noreferrer">Grok 4.7 results</a></li>
<li id="source-5">Artificial Analysis, <a href="https://artificialanalysis.ai/leaderboards/models" target="_blank" rel="noreferrer">LLM leaderboard</a> and <a href="https://artificialanalysis.ai/models/claude-opus-5-6" target="_blank" rel="noreferrer">Claude Opus 5.6 results</a></li>
<li id="source-6">Grok, <a href="https://grok.com/evals" target="_blank" rel="noreferrer">CodeBench: Coding Agent Evals</a>; TechCrunch, <a href="https://techcrunch.com/2026/08/15/spacex-officially-closes-its-cursor-acquisition/" target="_blank" rel="noreferrer">SpaceX officially closes its Cursor acquisition</a> (August 15, 2026)</li>
<li id="source-7">SiliconANGLE, <a href="https://siliconangle.com/2026/12/31/spacexsi-opens-grok-5-beta-claiming-top-results-on-spacex-and-tesla-engineering-tests/" target="_blank" rel="noreferrer">SpaceXSI opens Grok 5 beta, claiming top results on SpaceX and Tesla engineering tests</a> (December 31, 2026)</li>
</ol>
    `,
  },
] as const;

export const SIGNAL_CHECKING_CODE_AI_WRITES_2027_01_02_SUMMARIES = SIGNAL_CHECKING_CODE_AI_WRITES_2027_01_02_CONTENT.map(
  ({ body: _body, ...summary }) => ({ ...summary, thumbnail: HERO }),
);
