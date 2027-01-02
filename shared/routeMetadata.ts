import { WATCH_WEBINAR_EN_DESCRIPTION } from "./watchWebinarMetadata";
import { BRIEFING_DOWNLOADS } from "./briefingDownloads";
import { watchRateAt } from "./watchRate";
import { getFieldNote, getSignalArticle } from "./seoCatalog";
import { isNotFoundDocumentRoute, isWatchWebinarSpanishEnabled } from "./publicRoutes";
import {
  isWatchSpanishRoute,
  isWatchWebinarLanguagePairPath,
  watchSpanishMetadataFor,
  WATCH_HREFLANG_LINKS,
  WATCH_WEBINAR_ES_PATH,
  WATCH_WEBINAR_SPANISH_META_NAME,
} from "./watchWebinarSpanish";
import { pageStructuredDataScripts } from "./pageStructuredData";

export const BEACON_SITE_URL = "https://beaconmomentum.com";
export const BEACON_SITE_NAME = "Beacon Momentum";
export const DEFAULT_SOCIAL_IMAGE = `${BEACON_SITE_URL}/images/home/beacon-routeboard-hero.webp`;

export interface RouteMetadata {
  /** Title without the Beacon Momentum suffix. */
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  robots?: string;
}

const DEFAULT_METADATA: RouteMetadata = {
  title: "We Keep the Light. You Steer.",
  description:
    "Start with The Watch, Beacon Momentum's annual member practice for building clearer work, useful capacity, and human judgment kept visible in an AI-shaped world. Practical AI for the whole community, including Spanish-speaking families.",
  image: DEFAULT_SOCIAL_IMAGE,
};

const ROUTE_METADATA: Record<string, RouteMetadata> = {
  "/": DEFAULT_METADATA,
  "/about": {
    title: "About Beacon Momentum",
    description:
      "Learn how Beacon Momentum helps people and organizations make a clearer next move with AI—through useful practice, plain language, and human judgment. Language should not be the barrier to getting started.",
  },
  "/cookies": {
    title: "Cookie Policy",
    description:
      "Beacon Momentum's cookie notice explains how public-site preferences and essential site functions are handled.",
  },
  "/disclaimer": {
    title: "Public Disclaimer",
    description:
      "Important public-use, educational, and responsibility disclosures for Beacon Momentum materials.",
  },
  "/digital-grandpa": {
    title: "Digital Grandpa",
    description:
      "A separate legacy and wisdom property offering hope, direction, love, and compassionate companionship for the road ahead.",
  },
  "/digital-grandpa/library": {
    title: "The Porch Light Library",
    description:
      "The Porch Light Library by Digital Grandpa: seven books for reflection, purpose, and a meaningful next chapter. All seven are available now as digital editions, and the Volume 1–4 paperbacks are available on Amazon.",
  },
  "/field-notes": {
    title: "Digital Ramp-Up Field Notes",
    description:
      "Practical public notes on durable capability, evidence, human review, clear relationships, and accountable AI assistance.",
  },
  "/field-notes/choose-the-right-door": {
    title: "Choose the Right Door",
    description:
      "Clear public, membership, voluntary-support, and organization-service paths respect consent and keep promises specific.",
    type: "article",
    image: `${BEACON_SITE_URL}/images/field-notes/field-note-05-choose-right-door.jpg`,
  },
  "/field-notes/five-questions-keep-you-in-charge": {
    title: "Five Questions That Keep You in Charge",
    description:
      "Before an AI-assisted workflow earns more responsibility, ask five questions about scope, evidence, authority, stop controls, and human ownership.",
    type: "article",
    image: `${BEACON_SITE_URL}/images/editorial/hero-watch-brief-ai-safety-report-card-16x9.webp`,
  },
  "/field-notes/human-review-is-the-real-control-surface": {
    title: "Human Review Is the Real Control Surface",
    description:
      "A tool can prepare work, but a named person still owns the public claim, sensitive decision, and final release.",
    type: "article",
    image: `${BEACON_SITE_URL}/images/field-notes/field-note-04-human-review.jpg`,
  },
  "/field-notes/proof-before-output": {
    title: "Proof Before Output",
    description:
      "Before a public claim gains authority, make the source, context, permission, and human review visible.",
    type: "article",
    image: `${BEACON_SITE_URL}/images/field-notes/field-note-03-proof-before-output.jpg`,
  },
  "/field-notes/start-with-the-work-not-the-tool": {
    title: "Start With the Work, Not the Tool",
    description:
      "Capability begins by naming the repeated piece of work worth making clearer, more reliable, and easier to carry forward.",
    type: "article",
    image: `${BEACON_SITE_URL}/images/field-notes/field-note-01-start-with-work.jpg`,
  },
  "/field-notes/your-work-needs-a-memory": {
    title: "Your Work Needs a Memory",
    description:
      "Useful effort becomes cumulative when the source set, working notes, decision record, and approved result remain close to the work.",
    type: "article",
    image: `${BEACON_SITE_URL}/images/field-notes/field-note-02-work-needs-memory.jpg`,
  },
  "/foundation": {
    title: "Beacon Foundation",
    description:
      "A practical Beacon Momentum foundation for durable capability, long-horizon work, and careful public decision-making.",
  },
  "/foundation/founders-note": {
    title: "Foundation Founder's Note",
    description:
      "A note on the purpose, boundaries, and long-horizon work behind the Beacon Foundation.",
  },
  "/foundation/support": {
    title: "Support the Beacon Foundation",
    description:
      "Voluntary support for Beacon Momentum's public work, with clear boundaries and no investment or ownership claim.",
  },
  "/foundation/thank-you": {
    title: "Thank You for Supporting the Beacon Foundation",
    description:
      "Confirmation and next-step information for Beacon Foundation supporters.",
    robots: "noindex, follow",
  },
  "/how-beacon-works": {
    title: "How Beacon Works: Name the Work, Try One Step, Check It",
    description:
      "See how Beacon works in four plain steps: name the work, try one small improvement, check the result, and keep what helps. Start free.",
  },
  "/home-lab-webinar": {
    title: "Free Home-Lab Business Webinar, Jan 14, 2027",
    description:
      "Free home lab business webinar on Thursday, January 14, 2027, at 7:00 PM ET. A one-person business with local AI, from Beacon Momentum. Replay open through January 28.",
  },
  "/home-lab-webinar/thanks": {
    title: "You're in",
    description: "Your seat is saved for the Beacon Momentum home-lab webinar on January 14, 2027.",
    robots: "noindex, follow",
  },
  "/home-lab-webinar/replay": {
    title: "Home-lab webinar replay",
    description: "Replay of Build a one-person business from a home lab. Open through January 28, 2027.",
  },
  "/home-lab-webinar/worksheet": {
    title: "Lab Readiness Worksheet",
    description: "A free one-page first week for the Beacon Momentum home-lab webinar. No sign-up.",
  },
  "/home-lab-pack": {
    title: "Home-Lab Pack: One-Person Business Starter ($1,197 / $1,597)",
    description:
      "Home lab business starter package: Lab Starter at $1,197 or Lab and Plan at $1,597. One-person business plan options, charged once. 14-day refund.",
  },
  "/home-lab-pack/confirmation": {
    title: "Home-Lab Pack payment",
    description: "Your Home-Lab Pack payment was submitted to Beacon Momentum.",
    robots: "noindex, follow",
  },
  "/pricing": {
    title: "Start Here: Free Webinar, Beacon Brief, and Next Steps",
    description:
      "Start here with Beacon Momentum: the free January 14 home-lab webinar and weekly Beacon Brief, the $49 Full Signal Check, then The Watch, the Home-Lab Pack, or a Working Session.",
  },
  "/ReadinessMap": {
    title: "The Readiness Map",
    description:
      "A free printable worksheet to map one real job, set a boundary, keep human judgment visible, and choose a practical next step.",
  },
  "/readiness-map": {
    title: "The Readiness Map",
    description:
      "A free printable worksheet to map one real job, set a boundary, keep human judgment visible, and choose a practical next step.",
  },
  "/outage-plan": {
    title: BRIEFING_DOWNLOADS["outage-plan"].title,
    description: BRIEFING_DOWNLOADS["outage-plan"].description,
  },
  "/define-your-freedom": {
    title: BRIEFING_DOWNLOADS["define-your-freedom"].title,
    description: BRIEFING_DOWNLOADS["define-your-freedom"].description,
  },
  "/privacy": {
    title: "Privacy Policy",
    description:
      "Beacon Momentum's privacy policy explains what information is collected, how it is used, and how to contact us.",
  },
  "/refund": {
    title: "Refund and Cancellation Policy",
    description:
      "Beacon Momentum refund, cancellation, renewal, and payment-support policy for The Watch annual membership.",
  },
  "/resources": {
    title: "Beacon Momentum Resources",
    description:
      "Free Beacon Momentum resources, Signal articles, and clear next steps for people making sense of AI, work, and change.",
  },
  "/signal": {
    title: "The Signal",
    description:
      "Beacon Momentum's public editorial library of practical field intelligence on AI, human capability, work, and durable operating systems.",
  },
  "/signal/what-anthropic-ai-safety-incidents-actually-show": {
    title: "What Anthropic's AI-Safety Incidents Actually Show Us",
    description:
      "A careful look at Anthropic's reported AI-safety incidents: what failed in evaluations, what the model did, and why capability is not the same as authority.",
    type: "article",
    image: `${BEACON_SITE_URL}/images/editorial/what-anthropic-ai-safety-incidents-actually-show.svg`,
  },
  "/signal/the-cloud-has-a-seabed": {
    title: "The Cloud Has a Seabed",
    description:
      "A practical Beacon Signal brief on submarine cables, route diversity, repair capacity, and the physical dependencies beneath digital work.",
    type: "article",
    image: `${BEACON_SITE_URL}/images/editorial/the-cloud-has-a-seabed.svg`,
  },
  "/signal/the-cheap-part-that-can-stop-the-factory": {
    title: "The Cheap Part That Can Stop the Factory",
    description:
      "A careful Beacon Signal brief on semiconductor chokepoints, replaceability, export controls, and what the verified Nexperia record does and does not establish.",
    type: "article",
    image: `${BEACON_SITE_URL}/images/editorial/the-cheap-part-that-can-stop-the-factory.svg`,
  },
  "/signal/the-test-is-watching-you-back": {
    title: "Beacon Watch Brief: The Test Is Watching You Back",
    description:
      "A source-led look at reported AI agent activity, evaluation-origin incidents, controlled tests, and benchmark corrections—and what the evidence does and does not establish.",
    type: "article",
  },
  "/signal/can-it-do-it-or-may-it-do-it": {
    title: "Can It Do It—or May It Do It?",
    description:
      "A practical Beacon Signal framework for bounded AI jobs, explicit authority, least privilege, meaningful review, and safe stop paths.",
    type: "article",
  },
  "/signal/what-ai-demonstrations-prove-and-do-not": {
    title: "What a Demonstration Proves—and What It Does Not",
    description:
      "A practical checklist for reading AI benchmarks, simulations, and demos without claiming more certainty than the evidence supports.",
    type: "article",
  },
  "/signal/the-work-behind-ai-you-can-see": {
    title: "The Work Behind the AI You Can See",
    description:
      "A grounded guide to the equipment, energy, cooling, networks, people, and stewardship behind visible AI services.",
    type: "article",
  },
  "/signal/when-a-public-dashboard-is-not-intelligence": {
    title: "When a Public Dashboard Is Not Intelligence",
    description:
      "A practical guide to public-data provenance, coverage, timing, verification, privacy, and proportionate confidence.",
    type: "article",
  },
  "/signal/a-business-model-is-not-a-business": {
    title: "A Business Model Is Not a Business",
    description:
      "A human-centered guide to distinguishing AI capability, workflow demos, platform rules, and an accountable operating business.",
    type: "article",
  },
  "/signal/a-claim-is-not-evidence": {
    title: "A Claim Is Not Evidence",
    description:
      "A practical Beacon Signal guide for separating AI features, demonstrations, reported results, and claims that still need proof.",
    type: "article",
  },
  "/signal/can-this-agent-do-it-or-may-it-do-it": {
    title: "Can This Agent Do It—or May It Do It?",
    description:
      "Before an AI agent reads, drafts, or acts across connected tools, separate technical capability from permission, review, and responsibility.",
    type: "article",
  },
  "/signal/before-you-connect-an-app": {
    title: "Before You Connect an App",
    description:
      "A 15-minute Beacon Signal permission inventory for reviewing app access, scope, ownership, and revocation paths.",
    type: "article",
  },
  "/signal/a-disclosure-is-not-a-permission-slip": {
    title: "A Disclosure Is Not a Permission Slip",
    description:
      "Beacon Signal guidance on synthetic-media consent, provenance, disclosure, and accountable human review.",
    type: "article",
  },
  "/signal/what-an-ai-native-course-platform-has-to-prove": {
    title: "What an AI-Native Course Platform Has to Prove",
    description:
      "A vendor-neutral Beacon Signal framework for evaluating learning design, data practices, access, and portability in AI-native course platforms.",
    type: "article",
  },
  "/signal/young-adults-already-in-the-ai-conversation": {
    title: "Young Adults Are Already in the AI Conversation. Are We?",
    description:
      "A Beacon Signal reflection on how young adults are already living with AI and what responsible adults should notice before speaking for them.",
    type: "article",
  },
  "/signal/when-the-past-gains-new-light": {
    title: "When the Past Gains New Light",
    description:
      "A Beacon Signal essay on historical memory, new evidence, and the care required when technology changes what we can see.",
    type: "article",
  },
  "/signal/five-questions-keep-you-in-charge": {
    title: "Five Questions That Keep You in Charge",
    description:
      "A practical Beacon Signal checklist for keeping scope, evidence, authority, stop controls, and human ownership visible in AI-assisted work.",
    type: "article",
  },
  "/signal/ai-capability-needs-a-home": {
    title: "AI Capability Needs a Home",
    description:
      "A Beacon Signal guide to choosing the right place for AI-assisted work so useful capability remains understandable, reviewable, and recoverable.",
    type: "article",
  },
  "/signal/dependency-ladder-what-lives-closest-to-home": {
    title: "The Dependency Ladder: What Should Live Closest to Home?",
    description:
      "A Beacon Signal framework for deciding which AI dependencies belong close to the work, which may be shared, and which need a recovery path.",
    type: "article",
  },
  "/signal/what-17600-actions-teach-us-about-ai-control": {
    title: "What 17,600 Actions Teach Us About AI Control",
    description:
      "A Beacon Signal examination of action volume, authority boundaries, and why an agent’s control surface matters more than a single successful demo.",
    type: "article",
  },
  "/signal/rare-earth-lesson-for-a-small-team": {
    title: "The Rare-Earth Lesson for a Small Team",
    description:
      "A Beacon Signal note on concentrated dependencies, replaceability, and building resilient AI workflows with limited resources.",
    type: "article",
  },
  "/signal/provenance-is-the-new-professionalism": {
    title: "Provenance Is the New Professionalism",
    description:
      "A Beacon Signal guide to keeping sources, permissions, revisions, and evidence close to AI-assisted work.",
    type: "article",
  },
  "/signal/ai-work-you-should-not-automate": {
    title: "The AI Work You Should Not Automate",
    description:
      "A Beacon Signal framework for deciding which work needs human judgment, context, consent, or accountability rather than automatic execution.",
    type: "article",
  },
  "/signal/membership-is-not-a-shortcut-to-community": {
    title: "A Membership Is Not a Shortcut to Community",
    description:
      "A Beacon Signal reflection on belonging, participation, and the difference between access to a platform and a community people can trust.",
    type: "article",
  },
  "/signal/build-recovery-plan-before-you-need-it": {
    title: "Build the Recovery Plan Before You Need It",
    description:
      "A Beacon Signal guide to stop conditions, recovery paths, and keeping AI-assisted work useful when a dependency or workflow fails.",
    type: "article",
  },
  "/signal/quiet-advantage-of-a-system-you-can-explain": {
    title: "The Quiet Advantage of a System You Can Explain",
    description:
      "A Beacon Signal case for understandable systems, visible decisions, and durable AI capability that does not depend on mystery.",
    type: "article",
  },
  "/signal/the-ai-check-kite": {
    title: "The AI Check Kite — When the Music Stops",
    description:
      "A Beacon Signal field lesson on noticing when an AI-assisted workflow has lost its bearings and pausing before the error travels farther.",
    type: "article",
  },
  "/signal/65-percent-of-founders": {
    title: "65% of Founders Will Fail — Shortcuts vs. Levers",
    description:
      "A Beacon Signal examination of founder claims, business shortcuts, and the difference between leverage that compounds and promises that merely sound easy.",
    type: "article",
  },
  "/signal/the-collective-illusion": {
    title: "The Collective Illusion: Why Everyone Seems More Certain",
    description:
      "When everyone seems more certain than you are, it may be social proof, not truth. A plain reflection on shared uncertainty and making a clearer decision.",
    type: "article",
  },
  "/signal/300000-empty-seats": {
    title: "300,000 Empty Seats — The Architecture of Fragility",
    description:
      "A Beacon Signal brief on workforce gaps, brittle assumptions, and the systems required before automation can responsibly carry more work.",
    type: "article",
  },
  "/signal/starship-flight-15-catch-is-a-milestone-not-a-cost-curve": {
    title: "A Catch Is a Milestone. It Is Not Yet a Cost Curve.",
    description:
      "A source-led Beacon Signal brief on what SpaceX's Flight 15 record establishes—and what a first Starship catch does not yet prove about reuse, cadence, or cost.",
    type: "article",
  },
  "/signal/microsoft-faa-outages-what-records-establish": {
    title: "When Systems Fail: What the Microsoft and FAA Records Establish",
    description:
      "A source-led Beacon Signal brief separating the Microsoft Exchange Online incident from the FAA ground stop and extracting a resilience lesson without claiming a shared cause.",
    type: "article",
  },
  "/signal/what-still-holds-year-end": {
    title: "What Still Holds: A Year of Signals for People Starting Over",
    description:
      "As a year comes to a close, many of us look back and ask a quiet question: where do I go from here?",
    type: "article",
  },
  "/signal/starting-over-without-losing-yourself": {
    title: "Starting Over Without Losing Yourself",
    description:
      "If a job has ended, a business has closed, or a long season of your life has come to a finish, you may find yourself asking a question that is hard to say out loud: who am I now?",
    type: "article",
  },
  "/signal/savers-match-2027": {
    title: "The Saver's Match: What to Know Before You Save for Retirement in 2027",
    description: "Starting with 2027 contributions, the federal government will match up to 50% of the first $2,000 an eligible person saves for retirement, up to $1,000 per person per year.",
    type: "article",
    image: `${BEACON_SITE_URL}/images/editorial/hero-savers-match-2027-1200x630.webp`,
    imageAlt: "A wooden kitchen table lit by a brass lamp, with a glass jar of coins, a navy blue piggy bank, two blank sheets of paper, a pen, and a mug of coffee.",
  },
  "/signal/checking-the-code-ai-writes": {
    title: "Checking the Code AI Writes: Why the Final Judgment Still Belongs to Us",
    description: "AI is making it easier to write code, which puts more weight on the job that remains ours: deciding whether that code is right.",
    type: "article",
    image: `${BEACON_SITE_URL}/images/editorial/hero-checking-the-code-ai-writes-1200x630.webp`,
    imageAlt: "A wooden desk in warm brass lamplight, with a tablet showing soft blurred navy and amber shapes, a printed sheet of plain colored blocks, a checklist card with empty boxes and check marks, a brass pen, and a navy mug.",
  },
  "/signal/home-lab-power-outage": {
    title: "When the Power Goes Out: A Practical Plan for Your Home Lab",
    description:
      "A battery backup, a few files saved for offline use, and a copy of your work stored somewhere else will carry most home labs through a power outage.",
    type: "article",
    image: `${BEACON_SITE_URL}/images/editorial/hero-home-lab-power-outage-1200x630.webp`,
    imageAlt:
      "A small navy home server rack and two mini PCs, with a battery backup and glowing amber lights, beside a window showing ice-covered tree branches during a winter storm.",
  },
  "/signal/finance-video-facts-and-theories": {
    title: "When a Finance Video Gets the Facts Right: Separating Evidence from Theory",
    description:
      "A finance video can be mostly true and still lead you somewhere the facts don't go. Sort what you hear into checked facts, expert opinions, and theory.",
    type: "article",
    image: `${BEACON_SITE_URL}/images/editorial/hero-finance-video-facts-and-theories-1200x630.webp`,
    imageAlt:
      "A wooden desk in warm brass lamplight, with a tablet showing a blurred amber and navy image, an open blank notebook, an amber highlighter, and a magnifying glass resting on documents marked with plain colored blocks.",
  },
  "/signal/when-claims-get-checked": {
    title: "When Claims Get Checked",
    description:
      "AI made faking a chart cheap, and checking one nearly free. A calm brief on making only claims you can back up, with a simple three-claim exercise.",
    type: "article",
    image: `${BEACON_SITE_URL}/images/editorial/hero-when-claims-get-checked-1200x630.webp`,
    imageAlt:
      "A small-business owner sits at a wooden desk in warm light, comparing a printed page with a notebook and a folder of records.",
  },
  "/signal/helping-local-businesses-get-found-online": {
    title: "Helping Local Businesses Get Found Online",
    description:
      "Seven questions for offering or choosing a monthly website service: content approval, fees, control of the site, and how to cancel.",
    type: "article",
    image: `${BEACON_SITE_URL}/images/editorial/hero-helping-local-businesses-get-found-online-1200x630.webp`,
    imageAlt:
      "A local business owner and a helper sit together at a wooden shop counter, reviewing a simple website on a laptop in warm light.",
  },
  "/signal/a-small-honest-start": {
    title: "A Small, Honest Start",
    description:
      "If you are thinking about beginning something of your own, you may have seen videos that promise a business can be launched in a weekend, or that a new tool is all it takes.",
    type: "article",
  },
  "/signal/staying-in-charge-reading-set": {
    title: "Staying in Charge: A Reading Set for Using AI Without Handing Over the Decisions",
    description:
      "This reading set gathers five earlier Signal briefs about staying in charge of the decisions that matter.",
    type: "article",
  },
  "/signal/start-with-what-you-already-know": {
    title: "Start With What You Already Know",
    description:
      "A Beacon Signal brief on starting a new chapter from the experience you already have, letting today's AI tools carry the slow preparation, and keeping your own judgment in charge.",
    type: "article",
  },
  "/signal/purpose-and-judgment-in-the-ai-era": {
    title: "Purpose Is Bigger Than a Job Title—and What Matters Stays Human",
    description:
      "A Beacon Signal brief on AI headlines, purpose beyond a job title, and where human judgment, taste, and conversation stay ours as everyday tools change.",
    type: "article",
  },
  "/signal/who-signs-off-when-agents-do-the-work": {
    title: "Who Signs Off When the Agent Does the Work?",
    description:
      "A source-led Beacon Signal brief on Dario Amodei's free-will statement, Claude Ship approvals, and Anthropic's Rust migration record: why the checker must stay separate from the builder.",
    type: "article",
  },
  "/signal/owning-the-model-is-not-owning-the-method": {
    title: "Owning the Model Is Not the Same as Owning the Method",
    description:
      "A source-led Beacon Signal brief on Microsoft's MAI models, MAI Base 2, and licensed weights: what the record establishes about control, and why small businesses should own their method, data, and tests.",
    type: "article",
  },
  "/signal/an-avatar-can-perform-you-still-own-the-words": {
    title: "An Avatar Can Perform. You Still Own the Words.",
    description:
      "A source-led Beacon Signal brief on HeyGen Avatar 6: what the launch record and technical report establish, what the 84% figure measures, and practical disclosure rules for AI avatars.",
    type: "article",
  },
  "/signal/the-proof-was-checked-before-it-was-understood": {
    title: "The Proof Was Checked Before It Was Understood",
    description:
      "A source-led Beacon Signal brief on the Alpöge–Claude Riemann Hypothesis proof: what the Lean verification establishes, Clay's status and rules, and the lesson for anyone checking AI work.",
    type: "article",
  },
  "/signal/the-system-should-leave-you-stronger": {
    title: "The System Should Leave You Stronger",
    description:
      "A source-led Beacon Watch analysis of AI adoption, hidden work, trust, worker voice, and the operating conditions that help systems leave people stronger.",
    type: "article",
  },
  "/signal/founders-framework-america-250": {
    title:
      "The Founders’ Framework: What Jefferson’s Four Words Mean for Every Builder in 2026",
    description:
      "A Beacon Signal essay on Jefferson’s change from property to the pursuit of happiness, productive capability, and what builders ask an economy to make possible.",
    type: "article",
    image: `${BEACON_SITE_URL}/images/editorial/hero-founders-framework-16x9.webp`,
  },
  "/labs/the-model-rumor-is-not-the-model": {
    title: "The Model Rumor Is Not the Model",
    description:
      "A Beacon Labs media-literacy exercise for separating AI rumors, benchmarks, anecdotes, demonstrations, and evidence before making a tool decision.",
    type: "article",
  },
  "/storm-navigators-guide": {
    title: "The Storm Navigator’s Guide",
    description:
      "The Storm Navigator’s Guide, Volume 1 of the Porch Light Library by Digital Grandpa: a practical companion for taking stock and choosing one useful next step through change.",
    image: `${BEACON_SITE_URL}/images/owned/storm-navigators-guide-cover.webp`,
  },
  "/terms": {
    title: "Terms of Use",
    description:
      "Beacon Momentum's public website, membership, payment, and use terms.",
  },
  "/the-watch": {
    title: "The Watch: Annual AI Skills Membership",
    description:
      "The Watch is Beacon Momentum's annual AI skills membership for adults in transition: practical AI classes, field guides, and a yearly practice. Annual membership is $997 per year. Built for the whole community, including Spanish-speaking families.",
  },
  "/the-watch/checkout": {
    title: "The Watch Secure Enrollment",
    description:
      "Complete secure annual enrollment for The Watch, Beacon Momentum's annual membership.",
    robots: "noindex, follow",
  },
  // Linked from The Watch. Checkout stays noindex.
  "/the-watch/webinar": {
    title: "The Watch Webinar",
    description:
      WATCH_WEBINAR_EN_DESCRIPTION,
  },
  "/partners/watch": {
    title: "Watch webinar partner earnings",
    description:
      "Sign in to see Trusted Internet Marketing Watch webinar referrals, commissions, and release dates.",
    robots: "noindex, nofollow",
  },
  "/the-watch/webinar-checkout": {
    title: "The Watch Webinar Enrollment",
    description:
      "Complete annual Watch enrollment at $997 for the year, with optional DIY Home Lab builds.",
    robots: "noindex, follow",
  },
  "/the-watch/webinar-confirmation": {
    title: "The Watch Webinar Enrollment Confirmation",
    description:
      "Confirmation and next-step information for Watch webinar enrollment.",
    robots: "noindex, follow",
  },
  "/the-watch/confirmation": {
    title: "The Watch Enrollment Confirmation",
    description:
      "Confirmation and next-step information for The Watch annual membership.",
    robots: "noindex, follow",
  },
  "/the-watch/intake": {
    title: "The Watch Member Intake",
    description: "Complete your Beacon Momentum member intake.",
    robots: "noindex, follow",
  },
  "/the-watch/cohort": {
    title: "The Watch Member Cohort",
    description: "The Watch member cohort workspace.",
    robots: "noindex, follow",
  },
  // Public letter. Listed in sitemap.xml. Intentionally absent from SharedNav.
  "/year-in-the-home-lab-2026": {
    title: "A Year in Beacon's Home Lab, 2026",
    description:
      "Bob Burr's year-end letter from the home lab: what held in 2026, what had to be replaced, and why Beacon intends to keep the light in 2027.",
    type: "article",
    image: `${BEACON_SITE_URL}/images/year-in-the-home-lab-2026/01-desk-at-dusk.jpg`,
  },
  "/contact": {
    title: "Contact Beacon Momentum",
    description:
      "Write to Bob Burr at Beacon Momentum. Questions about the free webinar, The Watch, public resources, or organization work are read in writing.",
  },
  "/company": {
    title: "Company Information",
    description:
      "Beacon Momentum LLC company information, affiliated sites, and how to reach the practice.",
  },
  "/start": {
    title: "The Signal Starter Pack",
    description:
      "Request the free Signal Starter Pack from Beacon Momentum: a practical starting packet for clearer work with AI.",
  },
  "/field-guides": {
    title: "Practical AI Field Guides",
    description:
      "Beacon Momentum field guides for practical AI work: clear methods, human review, and a next step you can inspect.",
  },
  "/assessment": {
    title: "Beacon Pathfinder Assessment",
    description:
      "A career transition self assessment from Beacon Momentum. Find a clearer path and a practical next step.",
  },
  "/manifesto": {
    title: "Manifesto",
    description: "Beacon Momentum's public manifesto: against the noise, for useful work and visible judgment.",
  },
  "/manifesto/questions": {
    title: "Manifesto Questions",
    description: "Questions and answers on the Beacon Momentum manifesto.",
  },
  "/the-watch/controlled-ai-workflow-kit": {
    title: "Controlled AI Workflow Kit",
    description:
      "A Watch resource for defining a controlled AI workflow: owner, evidence, authority, stop condition, and recovery path.",
  },
  "/the-watch/controlled-workflow-pilots": {
    title: "Controlled AI Workflow Pilots",
    description:
      "A Watch resource for piloting a controlled AI workflow and inspecting the work before you automate it.",
  },
  "/pillar/life": {
    title: "Beacon Life",
    description: "Beacon Life is for people rebuilding capacity, confidence, and direction between chapters.",
  },
  "/pillar/work": {
    title: "Beacon Work",
    description: "Beacon Work helps people adapt skills and professional value for an AI-shaped workplace.",
  },
  "/pillar/venture": {
    title: "Beacon Venture",
    description: "Beacon Venture is for people building resilient income through careful, practical solopreneur work.",
  },
  "/pillar/systems": {
    title: "Beacon Systems",
    description: "Beacon Systems is the operating path for turning a promising tool into dependable, reviewable work.",
  },
  "/pillar/labs": {
    title: "Beacon Labs",
    description: "Beacon Labs is the organization path: Signal Check, working sessions, and scoped systems work.",
  },
  "/path/life": {
    title: "Beacon Life Path",
    description: "A shared Pathfinder result for Beacon Life.",
  },
  "/path/work": {
    title: "Beacon Work Path",
    description: "A shared Pathfinder result for Beacon Work.",
  },
  "/path/venture": {
    title: "Beacon Venture Path",
    description: "A shared Pathfinder result for Beacon Venture.",
  },
  "/path/systems": {
    title: "Beacon Systems Path",
    description: "A shared Pathfinder result for Beacon Systems.",
  },
  "/path/labs": {
    title: "Beacon Labs Path",
    description: "A shared Pathfinder result for Beacon Labs.",
  },
  "/404": {
    title: "Page not found",
    description: "This Beacon Momentum address is not a public page.",
    robots: "noindex, nofollow",
  },
};

const NOT_FOUND_METADATA: RouteMetadata = {
  title: "Page not found",
  description: "This Beacon Momentum address is not a public page.",
  robots: "noindex, nofollow",
};

function normalizePath(pathname: string): string {
  const path = pathname.split("?")[0].split("#")[0] || "/";
  if (path.length > 1 && path.endsWith("/")) return path.slice(0, -1);
  return path.startsWith("/") ? path : `/${path}`;
}

function fallbackMetadata(path: string): RouteMetadata {
  if (path.startsWith("/signal/")) {
    const article = getSignalArticle(path.slice("/signal/".length));
    if (article) {
      return {
        title: article.title,
        description: article.description,
        type: "article",
        image: article.image
          ? article.image.startsWith("http")
            ? article.image
            : `${BEACON_SITE_URL}${article.image}`
          : DEFAULT_SOCIAL_IMAGE,
      };
    }
    return NOT_FOUND_METADATA;
  }
  if (path.startsWith("/field-notes/")) {
    const note = getFieldNote(path.slice("/field-notes/".length));
    if (note) {
      return {
        title: note.title,
        description: note.description,
        type: "article",
        image: note.image ? `${BEACON_SITE_URL}${note.image}` : DEFAULT_SOCIAL_IMAGE,
      };
    }
    return NOT_FOUND_METADATA;
  }
  if (path.startsWith("/_ops/")) {
    return {
      title: "Beacon Operations",
      description: "Authorized Beacon Momentum operations route.",
      robots: "noindex, nofollow",
    };
  }
  if (isNotFoundDocumentRoute(path)) return NOT_FOUND_METADATA;
  return DEFAULT_METADATA;
}

export function getRouteMetadata(pathname: string): RouteMetadata {
  const path = normalizePath(pathname);
  if (isNotFoundDocumentRoute(path) && !path.startsWith("/_ops/")) {
    return { ...NOT_FOUND_METADATA };
  }
  if (isWatchSpanishRoute(path)) {
    const spanish = watchSpanishMetadataFor(path);
    if (spanish) return { ...DEFAULT_METADATA, ...spanish };
  }
  return {
    ...DEFAULT_METADATA,
    ...(ROUTE_METADATA[path] ?? fallbackMetadata(path)),
  };
}

export function getCanonicalUrl(pathname: string): string {
  return `${BEACON_SITE_URL}${normalizePath(pathname)}`;
}

export function getAbsoluteAssetUrl(asset?: string): string {
  const value = asset || DEFAULT_SOCIAL_IMAGE;
  if (/^https?:\/\//i.test(value)) return value;
  return `${BEACON_SITE_URL}${value.startsWith("/") ? value : `/${value}`}`;
}

export function getDocumentTitle(title: string): string {
  return title.includes(BEACON_SITE_NAME)
    ? title
    : `${title} — ${BEACON_SITE_NAME}`;
}

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>'"]/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#39;",
        '"': "&quot;",
      })[character] || character,
  );
}

function replaceTag(
  template: string,
  pattern: RegExp,
  replacement: string,
): string {
  return template.replace(pattern, replacement);
}

/**
 * The static entry document keeps the founding offer with priceValidUntil
 * 2026-12-31. Document HTML is rendered per request, so after the New York
 * switch the same offer is rewritten to the $997 annual price and the expired
 * founding validity date is removed.
 */
export function applyWatchOfferStructuredData(
  template: string,
  now?: number,
): string {
  const rate = watchRateAt(now);
  if (rate.founding) return template;
  return template.replace(
    /"name": "Beacon Momentum Membership",\s*"price": "497",\s*"priceCurrency": "USD",\s*"priceValidUntil": "2026-12-31",/,
    `"name": "Beacon Momentum Membership",\n        "price": "997",\n        "priceCurrency": "USD",`,
  );
}

/**
 * Injects route metadata into the initial server response so non-JavaScript
 * crawlers receive self-referential SEO and social metadata before hydration.
 */
export function renderRouteMetadata(
  template: string,
  pathname: string,
  now?: number,
  options?: { spanishEnabled?: boolean },
): string {
  const path = normalizePath(pathname);
  const metadata = getRouteMetadata(path);
  const title = getDocumentTitle(metadata.title);
  const description = metadata.description;
  const canonical = getCanonicalUrl(path);
  const image = getAbsoluteAssetUrl(metadata.image);
  const robots =
    metadata.robots ||
    "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";
  const type = metadata.type || "website";
  const notFound = metadata.robots === "noindex, nofollow" && metadata.title === "Page not found";

  let html = template;
  html = replaceTag(
    html,
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(title)}</title>`,
  );
  html = replaceTag(
    html,
    /<meta name="description" content="[^"]*"\s*\/>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`,
  );
  html = replaceTag(
    html,
    /<meta name="robots" content="[^"]*"\s*\/>/i,
    `<meta name="robots" content="${escapeHtml(robots)}" />`,
  );
  html = replaceTag(
    html,
    /<meta property="og:type" content="[^"]*"\s*\/>/i,
    `<meta property="og:type" content="${type}" />`,
  );
  html = replaceTag(
    html,
    /<meta property="og:url" content="[^"]*"\s*\/>/i,
    `<meta property="og:url" content="${canonical}" />`,
  );
  html = replaceTag(
    html,
    /<meta property="og:title" content="[^"]*"\s*\/>/i,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
  );
  html = replaceTag(
    html,
    /<meta property="og:description" content="[^"]*"\s*\/>/i,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
  );
  html = replaceTag(
    html,
    /<meta property="og:image" content="[^"]*"\s*\/>/i,
    `<meta property="og:image" content="${image}" />`,
  );
  html = replaceTag(
    html,
    /<meta property="og:image:alt" content="[^"]*"\s*\/>/i,
    `<meta property="og:image:alt" content="${escapeHtml(metadata.imageAlt || title)}" />`,
  );
  html = replaceTag(
    html,
    /<meta name="twitter:title" content="[^"]*"\s*\/>/i,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
  );
  html = replaceTag(
    html,
    /<meta name="twitter:description" content="[^"]*"\s*\/>/i,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  );
  html = replaceTag(
    html,
    /<meta name="twitter:image" content="[^"]*"\s*\/>/i,
    `<meta name="twitter:image" content="${image}" />`,
  );
  if (notFound) {
    html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/>/i, "");
  } else {
    html = replaceTag(
      html,
      /<link rel="canonical" href="[^"]*"\s*\/>/i,
      `<link rel="canonical" href="${canonical}" />`,
    );
  }
  html = applyWatchSpanishHead(html, path, options?.spanishEnabled ?? isWatchWebinarSpanishEnabled());
  const extraSchema = pageStructuredDataScripts(path, now);
  if (extraSchema) {
    html = html.replace("</head>", `    ${extraSchema}\n  </head>`);
  }
  return applyWatchOfferStructuredData(html, now);
}

/**
 * Spanish Watch webinar staging flag. When the flag is off, only the flag
 * marker is absent and the HTML is unchanged. When on, the
 * Spanish pages declare lang="es", and the English and Spanish webinar pages
 * carry hreflang en, es, and x-default.
 */
function applyWatchSpanishHead(html: string, path: string, enabled: boolean): string {
  const marker = `<meta name="${WATCH_WEBINAR_SPANISH_META_NAME}" content="${enabled ? "on" : "off"}" />`;
  if (!enabled) return html;
  let out = html.replace(/<meta name="beacon-watch-spanish" content="[^"]*"\s*\/>\s*/i, "");
  out = out.replace("</head>", `  ${marker}\n  </head>`);
  if (isWatchSpanishRoute(path)) {
    out = out.replace(/<html lang="en">/i, '<html lang="es">');
    out = out.replace(
      /<meta property="og:locale" content="[^"]*"\s*\/>/i,
      '<meta property="og:locale" content="es_MX" />',
    );
  }
  if (isWatchWebinarLanguagePairPath(path)) {
    const links = WATCH_HREFLANG_LINKS.map(
      (link) => `<link rel="alternate" hreflang="${link.hreflang}" href="${link.href}" />`,
    ).join("\n    ");
    out = out.replace("</head>", `    ${links}\n  </head>`);
  }
  return out;
}

export { WATCH_WEBINAR_ES_PATH };
