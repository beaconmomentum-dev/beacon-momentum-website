/**
 * DRAFT — Beacon Signal brief for December 21, 2026: "Start With What You Already Know".
 * Route: /signal/start-with-what-you-already-know
 * For Bob's review only. Not merged, not published.
 * Prose is taken from the approved-for-review markdown draft without wording changes.
 * Narration uses Bob Burr's cloned voice (local Qwen3-TTS), matching the December 20 brief's disclosure style.
 */

const HERO = "/images/editorial/hero-start-with-what-you-already-know-16x9.webp";

const BASE = {
  id: "start-with-what-you-already-know",
  title: "Start With What You Already Know",
  excerpt:
    "If you follow the news about AI, you have probably heard two loud messages: keep up, or be left behind. Everyday life is quieter than either headline, and many good people are simply asking: if I need a new chapter, where do I begin?",
  category: "Beacon Signal",
  date: "December 21, 2026",
  readTime: "5 min",
  pillar: "Life",
  pillarColor: "#2A7F6F",
  featured: true,
} as const;

export const SIGNAL_BRIEF_2026_12_21_CONTENT = [
  {
    ...BASE,
    heroImage: HERO,
    audioSrc: "/audio/signal/start-with-what-you-already-know.mp3",
    transcriptSrc: "/audio/signal/transcripts/start-with-what-you-already-know.txt",
    captionSrc: "/audio/signal/captions/start-with-what-you-already-know.vtt",
    audioDisclosure:
      "AI-generated narration in a clone of Bob Burr's voice (5:52).",
    body: `
<p>If you follow the news about AI, you have probably heard two loud messages: keep up, or be left behind. Everyday life is quieter than either headline, and many good people are simply asking: if I need a new chapter, where do I begin?</p>
<p>Many of us in transition feel as if we are starting from zero, as if everything we built no longer counts. I don't believe that. I think most of us are starting with far more than we realize.</p>
<p>Three recent conversations point to one steady idea: start with what you already know, let today's tools carry the slow preparation, and stay in charge of the decisions that matter.</p>
<h2>1. The Human Problem</h2>
<p>It is easy to feel stuck, as if you are on a treadmill that keeps moving while you stay in place. When things change, the advice can sound like "start over" or "learn everything new." That can feel discouraging, especially for someone who has spent many years working, raising a family, or caring for others.</p>
<p>There is also a quieter worry: that our experience belongs to the past.</p>
<h2>2. How We Handled It in My Lifetime</h2>
<p>In my view, for much of the last century many of us tied our worth to one job or one company. That gave many people structure, pride, and a paycheck, but it also made it easy to measure a life by a title.</p>
<p>When we do that, everything else we lived and learned can go uncounted: judgment built from hard decisions, patience learned from caring for family, the skill of calming a difficult customer. Those are real strengths. They just don't always show up on paper.</p>
<p>In a conversation on The Diary Of A CEO, one of the guests put it this way:</p>
<blockquote>"Your like lived experience especially if it's an interesting one" … "is a moat in a weird way."</blockquote>
<p>Your experience is hard for anyone else to copy, and that includes AI.</p>
<h2>3. How Today's Technology Frees Us—and Where to Draw the Line</h2>
<p>Today's AI tools are good at slow, repetitive preparation: looking things up, organizing information, and writing a first draft. A roundup from Your AI Guy described where AI tends to help first:</p>
<blockquote>"in the dull work nobody wants to do"</blockquote>
<p>It also described a sales team where bots prepared research before calls:</p>
<blockquote>"They handled the research and the preparation, the slow part of sales. The human still decided who was worth calling and actually had the conversations."</blockquote>
<p>The tool can carry the preparation. The person still decides and still has the conversations.</p>
<p>This matters for anyone testing a small, honest idea. You no longer need a big staff or a large budget to look into an idea, sort out the details, or draft a simple plan. In the Diary Of A CEO conversation, one guest described a short, low-risk trial: no more than 90 days, with a budget of no more than $1,000, done simply "to have a go." The point is the habit of testing something small before risking savings.</p>
<p>The same conversation offered a clear line about AI itself:</p>
<blockquote>"AI should be our business partner, not our brain."</blockquote>
<p>It also described the wing walker's code, from the performers who walk on airplane wings at air shows:</p>
<blockquote>"you never let go of one railing until you're holding on to the other"</blockquote>
<p>You can keep one hand on what is steady today while you build the next step.</p>
<p><strong>Where to draw the line</strong></p>
<p>AI can also make mistakes or get distracted, so a few calm habits help:</p>
<ul>
<li><strong>Let AI prepare; you approve.</strong> Tech Unfiltered summed it up well: "use agents for low stakes work, keep a human approval step for money, messages, and deletions".</li>
<li><strong>Set permissions in the settings.</strong> As Your AI Guy noted: "Telling a bot something in chat isn't the same as changing its permissions."</li>
<li><strong>Welcome honest feedback.</strong> In the Diary Of A CEO conversation, a guest said, "Criticism is free consulting". Plain feedback can save you time and worry.</li>
</ul>
<p>Let the tools carry the busywork. Keep your judgment, your money, your messages, and your relationships in your own hands.</p>
<h2>4. A Better Tomorrow—for Ourselves, Our Families, and Humanity</h2>
<p>A better tomorrow doesn't have to mean starting from zero. It can mean starting from what you already know.</p>
<p>Here is a simple exercise to try this week:</p>
<ol>
<li>Write down three problems you have helped solve in your life, at work, at home, or for a neighbor.</li>
<li>Next to each one, note what you learned from it.</li>
<li>Circle the one you would most enjoy helping someone with again.</li>
<li>If you want to test an idea, choose one small step with a limit on time and spending, and ask someone you trust for honest feedback.</li>
</ol>
<p>Starting from what we already know, and keeping one hand on the current railing while building the next, gives us something steady to pass on to our children and grandchildren: the wisdom and steadiness of people who have lived through change before.</p>
<p>Near the end of that Diary Of A CEO conversation, one of the guests offered a line worth keeping:</p>
<blockquote>"pessimists always sound smart. Optimists actually win the game."</blockquote>
<h2>About Beacon Momentum</h2>
<p>If you are walking through a season of transition, rethinking your work, starting over, or trying to make sense of new tools without losing your footing, that is why we built Beacon Momentum.</p>
<p>We write and teach in plain language, with no hype, no pressure, and no fear-selling. Our focus is helping you use today's tools with clear judgment, so you have more time and dignity for what is truly of value: your family, your experience, and the people you serve.</p>
<p>If this brief spoke to where you are today, you can learn more about Beacon and what we do, at your own pace, at beaconmomentum.com.</p>
<h2>Sources</h2>
<ul class="beacon-article-sources">
<li>Daniel Priestley and Chris Koerner on The Diary Of A CEO (<a href="https://www.youtube.com/watch?v=xxu6uc6Xxdc" target="_blank" rel="noreferrer">YouTube</a>)</li>
<li>Your AI Guy, roundup on Grok Bot updates (<a href="https://www.youtube.com/watch?v=sDUJ9vCwt1o" target="_blank" rel="noreferrer">YouTube</a>)</li>
<li>Tech Unfiltered, on AI agents and trust (<a href="https://www.youtube.com/watch?v=8kq0ugzRya4" target="_blank" rel="noreferrer">YouTube</a>)</li>
</ul>
    `,
  },
] as const;

export const SIGNAL_BRIEF_2026_12_21_SUMMARIES = SIGNAL_BRIEF_2026_12_21_CONTENT.map(
  ({ body: _body, ...summary }) => ({ ...summary, thumbnail: HERO }),
);
