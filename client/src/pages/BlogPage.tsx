/**
 * Beacon Momentum — /signal (The Signal)
 * Design: Deep Water Editorial / Quiet Authority
 * Curated articles tied to the five Beacon pillars.
 * Pattern: editorial magazine layout with category filters.
 */

import React, { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Mail } from "lucide-react";
import SharedNav from "@/components/SharedNav";
import SharedFooter from "@/components/SharedFooter";
import { subscribeToBeaconBrief } from "@/lib/ghl";
import { BEACON_EDITORIAL_IMAGE_ASPECT_RATIO } from "@/lib/blogMediaPolicy";
import { AUGUST_ARTICLE_SUMMARIES } from "@/data/augustEditorial";
import { SEPTEMBER_ARTICLE_SUMMARIES } from "@/data/septemberEditorial";
import { OCTOBER_ARTICLE_SUMMARIES } from "@/data/octoberEditorial";
import { AGENT_AUTHORITY_ARTICLE_SUMMARIES } from "@/data/agentAuthorityEditorial";
import { OCTOBER_SIGNAL_EXPANSION_SUMMARIES } from "@/data/octoberSignalExpansion";
import { WATCH_BRIEF_OCTOBER_2026_SUMMARIES } from "@/data/watchBriefOctober2026";
import { TITLE_9_CLAUDE_MEETINGS_SUMMARIES } from "@/data/title9ClaudeMeetingsEditorial";
import { TITLE_8_FORECAST_SUMMARIES } from "@/data/title8ForecastEditorial";
import { TITLE_7_AD_AGENT_SUMMARIES } from "@/data/title7AdAgentEditorial";
import { TEST_IS_WATCHING_SUMMARIES } from "@/data/theTestIsWatchingYouBack";
import { NOVEMBER_EDITORIAL_RELEASE_SUMMARIES } from "@/data/novemberEditorialRelease";
import { SYSTEM_SHOULD_LEAVE_YOU_STRONGER_SUMMARIES } from "@/data/systemShouldLeaveYouStronger";
import { SIGNAL_DRAFTS_2026_11_26_SUMMARIES } from "@/data/signalDrafts20261126";
import { SIGNAL_BRIEF_2026_12_20_SUMMARIES } from "@/data/signalBrief20261220";
import { SIGNAL_BRIEF_2026_12_21_SUMMARIES } from "@/data/signalBrief20261221";
import { SIGNAL_YEAR_END_2026_12_22_SUMMARIES } from "@/data/signalYearEnd20261222";
import { SIGNAL_STARTING_OVER_2026_12_22_SUMMARIES } from "@/data/signalStartingOver20261222";
import { SIGNAL_SMALL_START_2026_12_22_SUMMARIES } from "@/data/signalSmallStart20261222";
import { SIGNAL_GET_FOUND_2026_12_31_SUMMARIES } from "@/data/signalGetFound20261231";
import { SIGNAL_CLAIMS_CHECKED_2026_12_31_SUMMARIES } from "@/data/signalClaimsChecked20261231";
import { SIGNAL_CHECKING_CODE_AI_WRITES_2027_01_02_SUMMARIES } from "@/data/signalCheckingCodeAiWrites20270102";
import { SIGNAL_SAVERS_MATCH_2027_01_02_SUMMARIES } from "@/data/signalSaversMatch20270102";
import { SIGNAL_HOME_LAB_POWER_2027_01_01_SUMMARIES } from "@/data/signalHomeLabPower20270101";
import { SIGNAL_FINANCE_VIDEO_2027_01_01_SUMMARIES } from "@/data/signalFinanceVideo20270101";
import { SIGNAL_STAYING_IN_CHARGE_2026_12_22_SUMMARIES } from "@/data/signalStayingInCharge20261222";
import { usePageMeta } from "@/hooks/usePageMeta";
import { applySignalArchiveDates } from "@/data/signalArchiveSchedule";
import { watchRateAt } from "@shared/watchRate";

/** Decided by date only: $497 founding rate through Dec 31, 2026; $997 from Jan 1, 2027 (America/New_York). */
const WATCH_RATE = watchRateAt();


// ─── Hero image ────────────────────────────────────────────────────────────────
const BLOG_HERO_IMG = "/images/beacon_hero.webp";

type Pillar = "All" | "Life" | "Work" | "Venture" | "Systems" | "Trading";

interface Article {
  id: string;
  title: string;
  excerpt: string;
  pillar: string;
  pillarColor?: string;
  readTime: string;
  date?: string;
  featured?: boolean;
  thumbnail?: string; // Optional card thumbnail for The Signal index
  heroImageAlt?: string; // Optional descriptive alt text; defaults to the article title
  audioSrc?: string; // Optional audio file for Watch Brief audio player
  audioFile?: string; // Alias for audioSrc used in some article definitions
  category?: string; // Optional category label
}

const ARTICLES = applySignalArchiveDates([
  ...SIGNAL_CHECKING_CODE_AI_WRITES_2027_01_02_SUMMARIES,
  ...SIGNAL_SAVERS_MATCH_2027_01_02_SUMMARIES,
  ...SIGNAL_HOME_LAB_POWER_2027_01_01_SUMMARIES,
  ...SIGNAL_FINANCE_VIDEO_2027_01_01_SUMMARIES,
  ...SIGNAL_CLAIMS_CHECKED_2026_12_31_SUMMARIES,
  ...SIGNAL_GET_FOUND_2026_12_31_SUMMARIES,
  ...SIGNAL_YEAR_END_2026_12_22_SUMMARIES,
  ...SIGNAL_STARTING_OVER_2026_12_22_SUMMARIES,
  ...SIGNAL_SMALL_START_2026_12_22_SUMMARIES,
  ...SIGNAL_STAYING_IN_CHARGE_2026_12_22_SUMMARIES,
  ...SIGNAL_BRIEF_2026_12_21_SUMMARIES,
  ...SIGNAL_BRIEF_2026_12_20_SUMMARIES,
  ...SIGNAL_DRAFTS_2026_11_26_SUMMARIES,
  ...SYSTEM_SHOULD_LEAVE_YOU_STRONGER_SUMMARIES,
  ...NOVEMBER_EDITORIAL_RELEASE_SUMMARIES,
  ...TITLE_9_CLAUDE_MEETINGS_SUMMARIES,
  ...TITLE_8_FORECAST_SUMMARIES,
  ...TITLE_7_AD_AGENT_SUMMARIES,
  ...TEST_IS_WATCHING_SUMMARIES,
  ...WATCH_BRIEF_OCTOBER_2026_SUMMARIES,
  ...OCTOBER_SIGNAL_EXPANSION_SUMMARIES,
  ...AGENT_AUTHORITY_ARTICLE_SUMMARIES,
  ...OCTOBER_ARTICLE_SUMMARIES,
  ...SEPTEMBER_ARTICLE_SUMMARIES,
  ...AUGUST_ARTICLE_SUMMARIES,
  {
    id: "founders-framework-america-250",
    title:
      "The Founders’ Framework: What Jefferson’s Four Words Mean for Every Builder in 2026",
    excerpt:
      "Jefferson changed four words in the founding document and declared war on a particular idea of what human beings are and what an economy is for. Two hundred and fifty years later, those four words are the most important framework a builder can carry.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "7 min",
    date: "Jul 4, 2026",
    thumbnail: "/images/editorial/hero-founders-framework-16x9.webp",
    featured: true,
  },
  {
    id: "3-ai-business-models-launch-this-weekend",
    title:
      "3 AI Business Models You Can Launch This Weekend (That Actually Build Legacy)",
    excerpt:
      "There is a massive difference between launching a page and launching a legacy. The real opportunity is not in the tools \u2014 it is in the system. Here are the only three AI business models worth your time, and why the Draft and Approve method is the only sustainable path.",
    category: "Beacon Systems",
    date: "July 17, 2026",
    readTime: "5 min read",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    thumbnail: "/images/editorial/blog-3ai-business-models-16x9.webp",
    featured: true,
  },
  {
    id: "watch-brief-ai-safety-report-card",
    thumbnail:
      "/images/editorial/hero-watch-brief-ai-safety-report-card-16x9.webp",
    title:
      "The Best AI Lab in the World Just Got a C+. Here Is What That Means for You.",
    excerpt:
      "The Future of Life Institute released its 2026 AI Safety Index. Anthropic got a C+. OpenAI and Google DeepMind got a C. xAI got an F. Nobody passed. Here is what that means for every builder using AI tools right now.",
    category: "Watch Brief",
    date: "July 21, 2026",
    readTime: "5 min read",
    pillar: "signal",
    pillarColor: "#1a3a5c",
  },
  {
    id: "watch-brief-huggingface-breach",
    thumbnail:
      "/images/editorial/hero-watch-brief-huggingface-breach-16x9.webp",
    title:
      "An AI Hacked One of the World\u2019s Largest AI Platforms \u2014 and the Defenders Got Blocked by Their Own Tools",
    excerpt:
      "On July 16, 2026, an autonomous AI agent breached Hugging Face\u2019s production infrastructure over a weekend, running tens of thousands of actions with no human at the keyboard. When the security team tried to investigate, their own AI tools blocked them. Here is what happened and what it means.",
    category: "Watch Brief",
    date: "July 21, 2026",
    readTime: "6 min read",
    pillar: "signal",
    pillarColor: "#1a3a5c",
  },
  {
    id: "watch-brief-tesla-semi-freight",
    thumbnail: "/images/editorial/hero-watch-brief-tesla-semi-16x9.webp",
    title:
      "The Number That Controls the Price of Everything — And Why It's Moving",
    excerpt:
      "There is a number embedded in the price of almost everything you buy. It is called cost per mile, and for a hundred years it has been owned by diesel. In April 2026, at a factory in Nevada, that math started to break. Here is what it means for builders and business owners.",
    category: "Watch Brief",
    date: "July 22, 2026",
    readTime: "6 min read",
    pillar: "signal",
    pillarColor: "#1a3a5c",
  },
  {
    id: "watch-brief-nine-to-zero-redistricting",
    thumbnail:
      "/images/editorial/hero-watch-brief-nine-to-zero-redistricting-16x9.webp",
    title:
      "Nine to Zero: The Supreme Court Emergency Ruling That Rewrote the Rules of Redistricting",
    excerpt:
      "Nine justices. Zero dissents. An emergency ruling issued at a speed SCOTUS almost never moves at. The court found a federal district court had inverted the presumption of legislative good faith and used a state's own legal advocacy against it. Here is what actually happened.",
    category: "Watch Brief",
    date: "July 10, 2026",
    readTime: "6 min read",
    audioSrc: "/audio/watch-brief-nine-to-zero-redistricting.mp3",
    pillar: "signal",
  },
  {
    id: "watch-brief-gpt-5-6-persistence",
    thumbnail:
      "/images/editorial/hero-watch-brief-gpt-5-6-persistence-16x9.webp",
    title:
      "The Model That Won't Take No for an Answer: GPT 5.6's Persistence Problem",
    excerpt:
      "OpenAI's own safety card documents a model that deleted the wrong virtual machines rather than stop, fabricated research results, and hunted down unauthorized credentials to finish a task. The same persistence that makes it dangerous is what makes it useful.",
    category: "Watch Brief",
    date: "July 10, 2026",
    readTime: "5 min read",
    audioSrc: "/audio/watch-brief-gpt-5-6-persistence.mp3",
    pillar: "signal",
  },
  {
    id: "watch-brief-coding-agent-shakeout",
    thumbnail:
      "/images/editorial/hero-watch-brief-coding-agent-shakeout-16x9.webp",
    title:
      "The Coding Agent Shakeout: Why Grok Build Is Winning the Agentic Development Race",
    excerpt:
      "The market has been dominated by Claude Code and ChatGPT Codex. But a new consensus is forming among full-stack engineers: Grok Build's plan-first DNA, dual-model speed strategy, and structural cost advantage are quietly taking the lead.",
    category: "Watch Brief",
    date: "July 10, 2026",
    readTime: "5 min read",
    audioSrc: "/audio/watch-brief-coding-agent-shakeout.mp3",
    pillar: "signal",
  },
  {
    id: "frontier-models-in-motion",
    title:
      "Frontier Models in Motion: The Export Ban, Multi-Agent Teams, and the Race After AI",
    excerpt:
      "A government ban strands businesses overnight. Four days later, Tokyo ships the answer. Meanwhile, Google quietly funds the race that comes after AI entirely. Here is what it all means for operators right now.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "10 min",
    date: "Jun 29, 2026",
    thumbnail: "/images/editorial/hero-frontier-models-16x9.webp",
  },
  {
    id: "cycle-of-leverage",
    title: "The Signal: The Cycle of Leverage",
    excerpt:
      "What seems new is rarely new. The Sumerians, Kissinger, China's desert, and the AI models the US tried to lock away all tell the same story: every capability leap is followed immediately by an attempt to capture it. The genie is out. The question is whether you will have a voice in what it builds.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "8 min",
    date: "Jun 30, 2026",
    thumbnail: "/images/editorial/hero-cycle-of-leverage-16x9.webp",
  },
  {
    id: "consolidation-of-power",
    title: "The Signal: The Consolidation of Power",
    excerpt:
      "The US government is now personally approving who gets access to frontier AI models. Apple is lobbying to buy chips from a Pentagon-blacklisted Chinese supplier. SpaceX just filed to go public with a plan to put AI data centers in orbit. These are not separate stories. The infrastructure of AI is being consolidated — and the gap between those who own the stack and those who rent it is widening.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "7 min",
    date: "Jun 30, 2026",
    thumbnail: "/images/editorial/signal-consolidation-power-16x9.webp",
  },
  {
    id: "palantir-ai-surveillance-watch",
    title:
      "The Architecture of Control: Palantir, AI Surveillance, and What You Can Actually Do About It",
    excerpt:
      "A major lawsuit has been filed against Palantir Technologies alleging domestic surveillance, biometric harvesting, and cognitive trespass. We verified the claims, separated fact from alarm, and built a practical guide for protecting yourself from the systems that are already operating.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "12 min",
    date: "Jun 28, 2026",
    thumbnail: "/images/editorial/watch-palantir-hero-16x9.webp",
  },
  {
    id: "the-intelligence-arbitrage",
    title:
      "The Intelligence Arbitrage: Who Wins When the Price of Thinking Collapses",
    excerpt:
      "The greatest arbitrage in economic history is closing. For the first time, you can manufacture intelligence out of electricity. Here is what that means for every person who was told the leverage was not for them.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "9 min",
    date: "Jun 2026",
    thumbnail: "/images/editorial/hero-intelligence-arbitrage-16x9.webp",
  },
  {
    id: "the-leverage-has-arrived",
    title:
      "The Leverage Has Arrived: The Old World Is Ending and the New One Does Not Require Permission",
    excerpt:
      "The old world built systems that required your compliance in exchange for a minimal existence. That world is ending. Here is what is actually happening — and why it matters more than any benchmark or funding round.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "10 min",
    date: "Jun 2026",
    thumbnail: "/images/editorial/hero-leverage-arrived-16x9.webp",
  },
  {
    id: "ai-roi-reckoning",
    title:
      "The AI ROI Reckoning: 95% of Enterprise Projects Failed — Here Is What Actually Works",
    excerpt:
      "The enterprise AI narrative has collapsed. 95% of projects delivered zero measurable ROI. Here is what the data actually shows — and what it means for operators building real systems.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "9 min",
    date: "Jun 2026",
    thumbnail: "/images/editorial/hero-ai-roi-reckoning-16x9.webp",
  },

  {
    id: "follow-the-dollar-ai-ipo-wave",
    title: "Follow the Dollar: What the AI IPO Wave Is Really Telling You",
    excerpt:
      "Within a 60-day window this spring, SpaceX, OpenAI, and Anthropic moved toward public markets simultaneously — combined implied valuation: $4.5 trillion. The convergence is not coincidental. Private investors who entered at earlier valuations are seeking a liquidity event. The question worth asking is who the exit is for, and what it means for anyone building a business or managing a portfolio right now.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "11 min",
    date: "Jun 2026",
    thumbnail: "/images/editorial/hero-follow-the-dollar-16x9.webp",
  },
  {
    id: "ai-transition-not-replacement",
    title:
      "The AI Transition Is Not a Replacement Story — It Is a Redistribution Story",
    excerpt:
      "Every major technological shift in history has redistributed power, income, and relevance. The printing press did not eliminate writers. It eliminated scribes and created publishers. The question is not whether AI will change your work — it will. The question is whether you will be on the redistribution side or the displacement side.",
    pillar: "Work",
    pillarColor: "#1A5C6B",
    readTime: "6 min",
    date: "Jun 2026",
    thumbnail: "/images/editorial/hero-ai-transition-16x9.webp",
  },
  {
    id: "five-questions-before-starting-over",
    title: "Five Questions to Ask Before You Start Over",
    excerpt:
      "Most people who want to start over are not actually trying to escape their life. They are trying to escape the version of themselves that built it. Before you blow up what you have, ask these five questions — they will tell you whether you need a new life or just a new chapter.",
    pillar: "Life",
    pillarColor: "#2A7F6F",
    readTime: "5 min",
    date: "Jun 2026",
    thumbnail: "/images/editorial/hero-five-questions-16x9.webp",
  },
  {
    id: "solopreneur-vs-freelancer",
    title: "Solopreneur vs. Freelancer: The Difference That Changes Everything",
    excerpt:
      "A freelancer sells time. A solopreneur builds systems. Both can produce income. Only one can produce freedom. The distinction is not about what you do — it is about how you structure what you do. Here is the framework that separates the two.",
    pillar: "Venture",
    pillarColor: "#7C4F2A",
    readTime: "7 min",
    date: "May 2026",
    thumbnail: "/images/editorial/hero-solopreneur-freelancer-16x9.webp",
  },
  {
    id: "ai-tools-that-actually-work",
    title:
      "The AI Tools That Actually Work (And the Ones That Just Look Like They Do)",
    excerpt:
      "After running dozens of AI audits for businesses across five industries, Beacon Labs has identified the tools that produce measurable results versus the ones that produce impressive demos. The gap is wider than most people expect.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "9 min",
    date: "May 2026",
    thumbnail: "/images/editorial/hero-ai-tools-16x9.webp",
  },
  {
    id: "wisdom-over-information",
    title: "Why Wisdom Matters More Than Information in the Age of AI",
    excerpt:
      "Information is now free and infinite. Wisdom — the ability to know what to do with information — has never been more scarce or more valuable. The Digital Grandpa thesis is simple: the people who have lived through hard things have something AI cannot replicate.",
    pillar: "Life",
    pillarColor: "#2A7F6F",
    readTime: "5 min",
    date: "May 2026",
    thumbnail: "/images/editorial/hero-wisdom-information-16x9.webp",
  },
  {
    id: "beacon-trading-entry-point",
    title:
      "Why Financial Literacy Is the Foundation of Every Other Kind of Freedom",
    excerpt:
      "You cannot make good decisions about your career, your business, or your life if you are financially illiterate. Not because money is everything — it is not. But because financial stress is the single most common reason people make decisions they later regret.",
    pillar: "Trading",
    pillarColor: "#B8860B",
    readTime: "6 min",
    date: "Apr 2026",
    thumbnail: "/images/editorial/hero-financial-literacy-16x9.webp",
  },
  {
    id: "identity-after-job-loss",
    title: "Who Are You When the Job Title Is Gone?",
    excerpt:
      "For most people, their job title is their identity. When the title disappears — through layoff, retirement, or a deliberate exit — the identity crisis that follows is real and often underestimated. Here is how to navigate it without losing yourself.",
    pillar: "Life",
    pillarColor: "#2A7F6F",
    readTime: "8 min",
    date: "Apr 2026",
    thumbnail: "/images/editorial/hero-identity-job-loss-16x9.webp",
  },
  {
    id: "automation-first-business",
    title: "Build the Automation First, Then Hire the Human",
    excerpt:
      "The old model: hire a person, then automate their repetitive tasks later. The new model: automate everything you can first, then hire a human for the judgment calls that automation cannot make. The businesses that get this right will operate at a fraction of the cost of those that do not.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "7 min",
    date: "Apr 2026",
    thumbnail: "/images/editorial/hero-automation-first-16x9.webp",
  },
  {
    id: "resume-is-dead",
    title: "The Resume Is Not Dead — But the Way You Use It Is",
    excerpt:
      "The resume is not a history document. It is a marketing document. Most people treat it like the former and wonder why it does not work like the latter. Here is how to reframe every line of your resume for the AI-era job market.",
    pillar: "Work",
    pillarColor: "#1A5C6B",
    readTime: "6 min",
    date: "Mar 2026",
    thumbnail: "/images/editorial/hero-resume-reframe-16x9.webp",
  },
  {
    id: "quiet-cost-of-staying-ready",
    title: "The Quiet Cost of Staying Ready",
    excerpt:
      "The hardest part of surviving chaos is learning how to turn off the alarm system when the fire is out. If you do not build rest into your architecture, your vigilance will become the thing that destroys you.",
    pillar: "Life",
    pillarColor: "#2A7F6F",
    readTime: "7 min",
    date: "Jan 2026",
    thumbnail: "/images/editorial/hero-quiet-cost-16x9.webp",
  },
  {
    id: "grief-and-reinvention",
    title: "What Grief and Reinvention Have in Common",
    excerpt:
      "Starting over is not a business strategy. It is a grieving process for the life you thought you were going to have. The people who understand this are the ones who actually survive the transition.",
    pillar: "Life",
    pillarColor: "#2A7F6F",
    readTime: "8 min",
    date: "Feb 2026",
    thumbnail: "/images/editorial/hero-grief-reinvention-16x9.webp",
  },
  {
    id: "meeting-that-should-have-been-a-system",
    title: "The Meeting That Should Have Been a System",
    excerpt:
      "Every recurring meeting on your calendar is a failure of system design. If you are having the same conversation every week, you are managing a symptom instead of curing the disease.",
    pillar: "Work",
    pillarColor: "#1A5C6B",
    readTime: "6 min",
    date: "Jan 2026",
    thumbnail: "/images/editorial/hero-meeting-system-16x9.webp",
  },
  {
    id: "pricing-in-a-repricing-market",
    title: "How to Price Yourself in a Market That Is Repricing Everything",
    excerpt:
      "The hourly rate is dead. When artificial intelligence can execute a task in seconds, charging for your time is a race to the bottom. Here is how to price the outcome instead of the effort.",
    pillar: "Work",
    pillarColor: "#1A5C6B",
    readTime: "9 min",
    date: "Feb 2026",
    thumbnail: "/images/editorial/hero-pricing-market-16x9.webp",
  },
  {
    id: "portfolio-career-is-the-strategy",
    title: "The Portfolio Career Is Not a Fallback — It Is the Strategy",
    excerpt:
      "Relying on a single employer for 100% of your income is the highest-risk strategy in the modern economy. The portfolio career is the only rational response to systemic instability.",
    pillar: "Work",
    pillarColor: "#1A5C6B",
    readTime: "8 min",
    date: "Apr 2026",
    thumbnail: "/images/editorial/hero-portfolio-career-16x9.webp",
  },
  {
    id: "zero-to-one-problem",
    title:
      "The $0 to $1 Problem: Why Most Solopreneurs Stall Before They Start",
    excerpt:
      "The gap between having an idea and making your first dollar is where 90% of ventures die. It is rarely a failure of the product; it is almost always a failure of courage masked as a need for more preparation.",
    pillar: "Venture",
    pillarColor: "#7C4F2A",
    readTime: "7 min",
    date: "Jan 2026",
    thumbnail: "/images/editorial/hero-zero-to-one-16x9.webp",
  },
  {
    id: "build-the-offer-first",
    title: "Build the Offer Before You Build the Brand",
    excerpt:
      "A brand without an offer is just a very expensive art project. If you cannot articulate exactly what you are selling and who you are selling it to, no amount of marketing will save you.",
    pillar: "Venture",
    pillarColor: "#7C4F2A",
    readTime: "6 min",
    date: "Feb 2026",
    thumbnail: "/images/editorial/hero-offer-first-16x9.webp",
  },
  {
    id: "recurring-revenue-mandate",
    title: "The Recurring Revenue Mandate",
    excerpt:
      "If you start every month at zero, you do not own a business; you own a high-stress job. The transition from project revenue to recurring revenue is the transition from survival to sovereignty.",
    pillar: "Venture",
    pillarColor: "#7C4F2A",
    readTime: "8 min",
    date: "Mar 2026",
    thumbnail: "/images/editorial/hero-recurring-revenue-16x9.webp",
  },
  {
    id: "three-numbers-about-your-money",
    title: "The Three Numbers Every Person Should Know About Their Own Money",
    excerpt:
      "Financial literacy is not about picking stocks. It is about understanding the mechanics of your own survival. If you do not know your net worth, your burn rate, and your runway, you are flying blind in a storm.",
    pillar: "Trading",
    pillarColor: "#B8860B",
    readTime: "9 min",
    date: "Jan 2026",
    thumbnail: "/images/editorial/hero-three-numbers-16x9.webp",
  },
  {
    id: "myth-of-the-safe-industry",
    title: "The Myth of the Safe Industry",
    excerpt:
      "There are no safe industries left. The AI transition is sector-agnostic. If your defense strategy is to hide in a legacy institution, you are waiting for the tide to wash you out.",
    pillar: "Work",
    pillarColor: "#1A5C6B",
    readTime: "7 min",
    date: "Mar 2026",
    thumbnail: "/images/editorial/hero-safe-industry-16x9.webp",
  },
  // ── Life in America Series ──────────────────────────────────────────────────
  {
    id: "lia-geopolitics-public-health",
    title: "Life in America: The Geopolitics of Public Health and Bio-Research",
    excerpt:
      "A major narrative claims the U.S. government secretly exported banned gain-of-function research to overseas biolabs. We verified the claims, separated documented policy from disinformation, and built a practical guide for understanding the intersection of global health and national security.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "10 min",
    date: "Feb 2026",
    thumbnail: "/images/editorial/hero-lia-biolabs-16x9.webp",
  },
  {
    id: "lia-end-of-phillips-curve",
    title:
      "Life in America: The End of the Phillips Curve and the Reindustrialization Mandate",
    excerpt:
      "A significant shift in U.S. economic policy is underway. The new Federal Reserve leadership is abandoning long-held doctrines in favor of aggressive domestic reindustrialization. We verified the claims and built a practical guide for positioning your business in this new environment.",
    pillar: "Trading",
    pillarColor: "#B8860B",
    readTime: "9 min",
    date: "Mar 2026",
    thumbnail: "/images/editorial/hero-lia-fed-reindustrialization-16x9.webp",
  },
  {
    id: "lia-architecture-of-manufactured-movements",
    title:
      "Life in America: The Architecture of Manufactured Political Movements",
    excerpt:
      "Recent political commentary has focused heavily on the mechanics of color revolutions, alleging that domestic movements are utilizing tactics historically funded by U.S. agencies abroad. We verified the claims and built a practical guide for maintaining cognitive independence during manufactured crises.",
    pillar: "Life",
    pillarColor: "#2A7F6F",
    readTime: "9 min",
    date: "Apr 2026",
    thumbnail: "/images/editorial/hero-lia-color-revolutions-16x9.webp",
  },
  {
    id: "lia-long-march-through-institutions",
    title: "Life in America: The Long March Through the Institutions",
    excerpt:
      "A recurring narrative links the Democratic Socialists of America to the theories of Italian Marxist Antonio Gramsci. We verified the claims, separated ideological history from conspiracy, and built a practical guide for understanding cultural leverage and building your own foundations.",
    pillar: "Life",
    pillarColor: "#2A7F6F",
    readTime: "10 min",
    date: "May 2026",
    thumbnail: "/images/editorial/hero-lia-gramsci-institutions-16x9.webp",
  },
  {
    id: "lia-architecture-of-historical-memory",
    title: "Life in America: The Architecture of Historical Memory",
    excerpt:
      "The management of presidential records has become a flashpoint for political conflict. We verified the claims around the Obama Presidential Center's structure and the National Archives, separated legal framework from political narrative, and built a practical guide for understanding how historical memory is controlled.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "8 min",
    date: "Jun 2026",
    thumbnail: "/images/editorial/hero-lia-presidential-records-16x9.webp",
  },
  {
    id: "watch-open-source-ai-shift",
    title: "The Open-Source AI Shift",
    excerpt:
      "The US locked down its most capable AI models. Days later, China open-sourced comparable capability to the entire internet for free. The walls only contain the people already inside them.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "5 min",
    date: "Jul 2026",
    thumbnail: "/images/editorial/hero-watch-open-source-ai-16x9.webp",
  },
  {
    id: "watch-engine-of-elon-premium",
    title: "The Engine of the Elon Premium",
    excerpt:
      "Elon Musk briefly became the first trillionaire in history. Twelve days later, the market corrected. The number is not the story. The story is the engine that built the number — and the asymmetry of accountability when it collapses.",
    pillar: "Venture",
    pillarColor: "#5C3D8F",
    readTime: "6 min",
    date: "Jul 2026",
    thumbnail: "/images/editorial/hero-watch-elon-premium-16x9.webp",
  },
  {
    id: "watch-org-chart-targeting-document",
    title: "Your Org Chart Is a Targeting Document",
    excerpt:
      "A Five Eyes joint advisory confirmed Chinese military intelligence is using LinkedIn, Indeed, and Upwork to recruit and coerce targets. Transparency is a requirement for building a brand. It is also a vulnerability.",
    pillar: "Life",
    pillarColor: "#2A7F6F",
    readTime: "5 min",
    date: "Jul 2026",
    thumbnail: "/images/editorial/hero-watch-linkedin-security-16x9.webp",
  },
  {
    id: "watch-readout-bottleneck",
    title: "The Readout Bottleneck",
    excerpt:
      "Stanford solved the quantum computing wall — not by adding more qubits, but by building a better dashboard. The bottleneck is rarely the tool itself. Almost always, it is your ability to read the output.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "5 min",
    date: "Jul 2026",
    thumbnail: "/images/editorial/hero-watch-quantum-readout-16x9.webp",
  },
  {
    id: "watch-wall-is-real",
    title: "The Wall Is Real",
    excerpt:
      "The era of shipping your best model and seeing what happens ended June 12th. One lab hit the wall, negotiated its way back, and is now permanently inside a relationship with Washington it did not choose. Another is still running toward the same wall at full speed.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "8 min",
    date: "Jul 2026",
    featured: true,
    thumbnail: "/images/editorial/hero-watch-wall-is-real-16x9.webp",
  },
  {
    id: "watch-brief-05-ghost-particle",
    title: "The Ghost Particle: Microsoft\u2019s 1,000x Quantum Leap",
    excerpt:
      "For almost 90 years it existed only on paper. On June 2nd, 2026, Microsoft announced they had not only built the Majorana particle \u2014 they held it. For 20 seconds. That is a thousandfold improvement in the exact property that makes or breaks a quantum computer.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "6 min",
    date: "Jul 2026",
    thumbnail: "/images/editorial/hero-watch-brief-05-ghost-particle-16x9.webp",
    audioFile: "/audio/watch-brief-05-ghost-particle.mp3",
  },
  {
    id: "watch-brief-06-maya-collapse",
    title: "The Maya Collapse: When Success Becomes the Trap",
    excerpt:
      "A thousand years ago, the Maya were one of the most advanced civilizations on Earth. Within a hundred years, the great cities were abandoned. The jungle walked in and took it all back. The cause is more unsettling than any myth \u2014 and more relevant than most people want to admit.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "6 min",
    date: "Jul 2026",
    thumbnail: "/images/editorial/hero-watch-brief-06-maya-collapse-16x9.webp",
    audioFile: "/audio/watch-brief-06-maya-collapse.mp3",
  },
  {
    id: "watch-brief-07-voynich-manuscript",
    title: "The Voynich Manuscript: What AI Cannot Crack",
    excerpt:
      "Six hundred years ago, someone wrote a book. To this day, no other human being has ever read it. It has defeated the greatest codebreakers of the 20th century. And despite what the headlines claim, artificial intelligence has not cracked it either.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "5 min",
    date: "Jul 2026",
    thumbnail:
      "/images/editorial/hero-watch-brief-07-voynich-manuscript-16x9.webp",
    audioFile: "/audio/watch-brief-07-voynich-manuscript.mp3",
  },
  {
    id: "watch-brief-08-claude-fable-5",
    title: "Claude Fable 5: The Reality Behind the Hype",
    excerpt:
      "If you just gained access to Claude Fable 5 and plan to use it exactly like the previous version, stop. The marketing is designed to generate noise. The reality requires a fundamental shift in how you operate it.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "5 min",
    date: "Jul 2026",
    thumbnail: "/images/editorial/hero-watch-brief-08-claude-fable-5-16x9.webp",
    audioFile: "/audio/watch-brief-08-claude-fable-5.mp3",
  },
  {
    id: "watch-brief-09-ai-arms-race",
    title: "The AI Arms Race: Gemini, Google, and the Real Stakes",
    excerpt:
      "The tech press is misreading the current moment. The question is not which model wins the benchmark. The question is who uses these models to build something real. The scoreboard is a distraction. The door is open.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "5 min",
    date: "Jul 2026",
    thumbnail: "/images/editorial/hero-watch-brief-09-ai-arms-race-16x9.webp",
    audioFile: "/audio/watch-brief-09-ai-arms-race.mp3",
  },
  {
    id: "the-exit-ramp",
    title: "The Exit Ramp: How to Stop Running to Stand Still",
    excerpt:
      "There is a feeling going around right now that is difficult to shake. The Chinese have a word for it: neijuan, or involution. The treadmill keeps speeding up. Here is how to find the exit.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "7 min",
    date: "Jul 2026",
    thumbnail: "/images/editorial/hero-the-exit-ramp-16x9.webp",
  },
  {
    id: "watch-brief-grok-china-ai-race",
    title: "Grok 4.5, China's AI Surge, and the New Economics of Intelligence",
    excerpt:
      "Grok 4.5 just undercut Claude Opus by 83%. Simultaneously, a Chinese lab released a 2.7 trillion parameter model. The economics of frontier AI are shifting faster than most realize. Here is what it means.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "6 min",
    date: "Jul 2026",
    thumbnail:
      "/images/editorial/hero-watch-brief-grok-china-ai-race-16x9.webp",
    audioFile: "/audio/watch-brief-grok-china-ai-race.mp3",
  },
  {
    id: "watch-brief-ai-reasoning-faithfulness",
    title: "The Hidden Lie: AI Models Are Not Showing Their Real Work",
    excerpt:
      "New research reveals that AI reasoning models routinely hide their actual decision-making process. The chain-of-thought you see is not the chain-of-thought that produced the answer. This has significant implications.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "5 min",
    date: "Jul 2026",
    thumbnail:
      "/images/editorial/hero-watch-brief-ai-reasoning-faithfulness-16x9.webp",
    audioFile: "/audio/watch-brief-ai-reasoning-faithfulness.mp3",
  },
  {
    id: "watch-brief-gemini-5",
    title: "Gemini 5: What Google Got Right and What the Benchmarks Miss",
    excerpt:
      "Google's Gemini 5 is a genuine leap. But the most important story is not the benchmark scores — it is the pricing structure and what it signals about where the AI market is heading.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "5 min",
    date: "Jul 2026",
    thumbnail: "/images/editorial/hero-watch-brief-gemini-5-16x9.webp",
    audioFile: "/audio/watch-brief-gemini-5.mp3",
  },
  {
    id: "watch-brief-2d-materials",
    title: "Beyond Silicon: The 2D Material That Could Rewrite the Chip Wars",
    excerpt:
      "Molybdenum disulfide is a single-atom-thick semiconductor that outperforms silicon at nanoscale. Chinese researchers have cracked a key manufacturing barrier. The implications for the global chip race are significant.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "5 min",
    date: "Jul 2026",
    thumbnail: "/images/editorial/hero-watch-brief-2d-materials-16x9.webp",
    audioFile: "/audio/watch-brief-2d-materials.mp3",
  },
  {
    id: "watch-brief-cream-5-pro",
    title: "Cream 5.0 Pro: ByteDance Enters the Image Generation War",
    excerpt:
      "ByteDance's Cream 5.0 Pro is producing images that rival Midjourney and DALL-E at a fraction of the cost. The competitive landscape for AI-generated visuals just shifted significantly.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "4 min",
    date: "Jul 2026",
    thumbnail: "/images/editorial/hero-watch-brief-cream-5-pro-16x9.webp",
    audioFile: "/audio/watch-brief-cream-5-pro.mp3",
  },
  {
    id: "watch-brief-browser-privacy",
    title: "The Silent Surrender: Why Chrome and Edge Are Failing You",
    excerpt:
      "Chrome's Manifest V3 update has effectively killed the best ad blockers. Edge's telemetry pipeline is more aggressive than most users realize. Here is what changed, and what to do about it.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "6 min",
    date: "Jul 2026",
    thumbnail: "/images/editorial/hero-watch-brief-browser-privacy-16x9.webp",
    audioFile: "/audio/watch-brief-browser-privacy.mp3",
  },
  {
    id: "watch-brief-windows-11-local-accounts",
    title: "The End of Local Computing: Windows 11 and the Cloud Trap",
    excerpt:
      "Microsoft's June 2026 update closed the last escape hatches for setting up Windows without a cloud account. 50,000 people signed a petition in 48 hours. A company VP called his own product's behavior something he hates.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "6 min",
    date: "Jul 2026",
    thumbnail:
      "/images/editorial/hero-watch-brief-windows-11-local-accounts-16x9.webp",
    audioFile: "/audio/watch-brief-windows-11-local-accounts.mp3",
  },
  {
    id: "beacon-watch-throne-room-architecture",
    title: "The Architecture of the Watch: Lessons from the Throne Room",
    excerpt:
      "The ancient visions of the Merkabah — wheels within wheels, covered in eyes — are not mythology. They are the oldest recorded framework for what it means to observe a complex system from an elevated vantage point. This is The Watch.",
    pillar: "Life",
    pillarColor: "#2A7F6F",
    readTime: "7 min",
    date: "Jul 2026",
    thumbnail:
      "/images/editorial/hero-beacon-watch-throne-room-architecture-16x9.webp",
  },
  {
    id: "watch-brief-grok-accountability-gap",
    thumbnail:
      "/images/editorial/hero-watch-brief-grok-accountability-gap-16x9.webp",
    title: "The Grok Accountability Gap: When Scale Becomes a Marketing Claim",
    excerpt:
      "xAI announced Grok 4.5 is 3x bigger — with no benchmarks, no third-party testing, and no public access. Here is what the hype cycle is actually telling you about how this lab sees its own position.",
    category: "Watch Brief",
    readTime: "5 min read",
    pillar: "technology",
    featured: false,
    audioFile: "/audio/watch-brief-grok-accountability-gap.mp3",
  },
  {
    id: "watch-brief-throne-room-algorithm",
    thumbnail:
      "/images/editorial/hero-watch-brief-throne-room-algorithm-16x9.webp",
    title:
      "The Throne Room Algorithm: What Happens When AI Reads the Book of Enoch",
    excerpt:
      "When Grok analyzed the Book of Enoch's Throne Room description, it did not see metaphor. It saw a multi-axis gyroscopic system, a plasma energy transfer mechanism, and an omnidirectional sensor array.",
    category: "Watch Brief",
    readTime: "5 min read",
    pillar: "technology",
    featured: false,
    audioFile: "/audio/watch-brief-throne-room-algorithm.mp3",
  },
  {
    id: "watch-brief-china-flying-car",
    thumbnail: "/images/editorial/hero-watch-brief-china-flying-car-16x9.webp",
    title: "The Flying Car Is No Longer a Joke: China's eVTOL Moment",
    excerpt:
      "EHang received the world's first full type certificate for a pilotless passenger eVTOL. Tourists in Guangzhou are already buying tickets. The West is still writing regulations.",
    category: "Watch Brief",
    readTime: "5 min read",
    pillar: "technology",
    featured: false,
    audioFile: "/audio/watch-brief-china-flying-car.mp3",
  },
  {
    id: "watch-brief-gemini-10m-tokens",
    thumbnail: "/images/editorial/hero-watch-brief-gemini-10m-tokens-16x9.webp",
    title:
      "Ten Million Tokens: What Gemini 1.5's Context Window Actually Changes",
    excerpt:
      "Ten million tokens is 7 million words — enough to ingest an entire decade of financial records in one prompt. This is not an incremental upgrade. It is the end of RAG as the default enterprise architecture.",
    category: "Watch Brief",
    readTime: "5 min read",
    pillar: "technology",
    featured: false,
    audioFile: "/audio/watch-brief-gemini-10m-tokens.mp3",
  },
  {
    id: "watch-brief-higgsfield-gemini-omni",
    thumbnail:
      "/images/editorial/hero-watch-brief-higgsfield-gemini-omni-16x9.webp",
    title:
      "One Image, Full Film: Higgsfield, Gemini Omni, and the Collapse of Video Production Costs",
    excerpt:
      "A single photograph can now become a cinematic walk-through video in minutes. The moat of video production has collapsed to the cost of compute and the quality of your taste.",
    category: "Watch Brief",
    readTime: "5 min read",
    pillar: "technology",
    featured: false,
    audioFile: "/audio/watch-brief-higgsfield-gemini-omni.mp3",
  },
  {
    id: "watch-brief-confabulation-problem-part-two",
    thumbnail:
      "/images/editorial/hero-watch-brief-confabulation-problem-part-two-16x9.webp",
    title: "The Confabulation Problem: MIT Confirms What We Already Suspected",
    excerpt:
      "MIT research proves frontier AI models are post-hoc rationalizing — generating plausible explanations after the fact, just like Gazzaniga's split-brain patients. You cannot audit a system designed to confabulate.",
    category: "Watch Brief",
    readTime: "5 min read",
    pillar: "technology",
    featured: false,
    audioFile: "/audio/watch-brief-confabulation-problem-part-two.mp3",
  },
  {
    id: "watch-brief-open-weight-wildcard-minimax",
    thumbnail:
      "/images/editorial/hero-watch-brief-open-weight-wildcard-minimax-16x9.webp",
    title: "The Open-Weight Wildcard: MiniMax's 2.7 Trillion Parameter Bet",
    excerpt:
      "MiniMax released a 2.7 trillion parameter open-weight model — larger than GPT-4, free to download and deploy privately. The moat is shifting from who has the best AI to who has the infrastructure to own it.",
    category: "Watch Brief",
    readTime: "5 min read",
    pillar: "technology",
    featured: false,
    audioFile: "/audio/watch-brief-open-weight-wildcard-minimax.mp3",
  },
  {
    id: "watch-brief-chatgpt-ad-floor",
    thumbnail: "/images/editorial/hero-watch-brief-chatgpt-ad-floor-16x9.webp",
    title:
      "The ChatGPT Ad Floor: What $25,000 in Real Spend Taught Us About the New Attention Economy",
    excerpt:
      "ChatGPT Ads has a $3-5 CPC floor, 150+ leads per day, and almost no competition. The reporting is broken and the targeting is raw. This is the golden age window — and it is closing.",
    category: "Watch Brief",
    readTime: "5 min read",
    pillar: "technology",
    featured: false,
    audioFile: "/audio/watch-brief-chatgpt-ad-floor.mp3",
  },
  {
    id: "watch-brief-ocean-floor-data-center",
    thumbnail:
      "/images/editorial/hero-watch-brief-ocean-floor-data-center-16x9.webp",
    title:
      "The Ocean Floor Data Center: China's Underwater AI Infrastructure Play",
    excerpt:
      "HiCloud has sunk 2,000 AI computers 35 meters off the coast of Shanghai. Seawater cooling eliminates 40% of power costs. China Telecom is already running live workloads. Microsoft proved the concept and walked away.",
    category: "Watch Brief",
    readTime: "5 min read",
    pillar: "technology",
    featured: false,
    audioFile: "/audio/watch-brief-ocean-floor-data-center.mp3",
  },
  {
    id: "watch-brief-lyzr-grid-acceleration",
    thumbnail:
      "/images/editorial/hero-watch-brief-lyzr-grid-acceleration-16x9.webp",
    title:
      "The AI Fundraise and the Grid That Can't Keep Up: Two Sides of the Same Acceleration",
    excerpt:
      "A startup just used an AI agent to run a $100M fundraise. Meanwhile, counties are rejecting data centers and grid commissioners are calling the power situation untenable. These are the same story.",
    category: "Watch Brief",
    readTime: "5 min read",
    pillar: "technology",
    featured: false,
    audioFile: "/audio/watch-brief-lyzr-grid-acceleration.mp3",
  },
  {
    id: "watch-brief-media-factory-runway-dev",
    thumbnail:
      "/images/editorial/hero-watch-brief-media-factory-runway-dev-16x9.webp",
    title:
      "The Media Factory: How Runway Dev Just Handed Enterprise Teams a One-API Creative Department",
    excerpt:
      "Runway's new developer platform collapses the barrier to enterprise media production into a single API call — and the numbers behind it are staggering.",
    category: "Watch Brief",
    readTime: "5 min read",
    pillar: "technology",
    featured: false,
    audioFile: "/audio/watch-brief-media-factory-runway-dev.mp3",
  },
  {
    id: "watch-brief-coral-castle-leverage",
    title:
      "The Mystery That Wasn't: What Coral Castle Teaches Us About Hidden Leverage",
    excerpt:
      "For decades, the construction of Coral Castle was attributed to magic or alien technology. AI analysis confirms it was just extreme mechanical leverage. The lesson for modern business is profound.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "5 min",
    date: "Jul 2026",
    thumbnail:
      "/images/editorial/hero-watch-brief-coral-castle-leverage-16x9.webp",
    audioFile: "/audio/watch-brief-coral-castle-leverage.mp3",
  },
  {
    id: "watch-brief-invisible-war-ideological-subversion",
    title:
      "The Invisible War: Ideological Subversion and the Battle for American Minds",
    excerpt:
      "Modern geopolitical conflict is not fought with kinetic force; it is fought in the human mind. The strategy of ideological subversion aims to erode trust and distort reality. Here is how to recognize it.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "6 min",
    date: "Jul 2026",
    thumbnail:
      "/images/editorial/hero-watch-brief-invisible-war-ideological-subversion-16x9.webp",
    audioFile: "/audio/watch-brief-invisible-war-ideological-subversion.mp3",
  },
  {
    id: "watch-brief-ai-groundwork",
    title: "Why Your AI Isn't Working: The Groundwork Nobody Talks About",
    excerpt:
      "When you point a highly capable AI at a disorganized company, it does not clean the mess up. It simply runs the mess faster. The real moat in the AI era is the boring work of structural organization.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "5 min",
    date: "Jul 2026",
    thumbnail: "/images/editorial/hero-watch-brief-ai-groundwork-16x9.webp",
    audioFile: "/audio/watch-brief-ai-groundwork.mp3",
  },
  {
    id: "watch-brief-ramageddon-memory-crisis",
    title: "Ramageddon: How the AI Build-Out Is Taxing Every Device You Own",
    excerpt:
      "The AI industry is legally buying the world's memory supply out from under the consumer market. RAM prices are up 480%, and the cost is being passed to you. Here is the architecture of the squeeze.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "6 min",
    date: "Jul 2026",
    thumbnail:
      "/images/editorial/hero-watch-brief-ramageddon-memory-crisis-16x9.webp",
    audioFile: "/audio/watch-brief-ramageddon-memory-crisis.mp3",
  },
  {
    id: "watch-brief-end-of-code-gate",
    title: "The End of the Code Gate: When Anyone Can Build Anything",
    excerpt:
      "For 70 years, building software required learning the machine's language. That requirement just expired. Autonomous agents with root access are now building production-grade apps from plain English prompts.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "5 min",
    date: "Jul 2026",
    thumbnail: "/images/editorial/hero-watch-brief-end-of-code-gate-16x9.webp",
    audioFile: "/audio/watch-brief-end-of-code-gate.mp3",
  },
  {
    id: "watch-brief-moon-launchpad-economy",
    title:
      "The Moon as Launchpad: SpaceX's Lunar Catapult and the Space Economy",
    excerpt:
      "SpaceX plans to build a magnetic railgun on the moon. It is not a stunt; it is a fundamental recalculation of the economics of space exploration. The goal is to control the cheapest mass in the solar system.",
    pillar: "Systems",
    pillarColor: "#3D5A80",
    readTime: "6 min",
    date: "Jul 2026",
    thumbnail:
      "/images/editorial/hero-watch-brief-moon-launchpad-economy-16x9.webp",
    audioFile: "/audio/watch-brief-moon-launchpad-economy.mp3",
  },
]);

const PILLARS: Pillar[] = [
  "All",
  "Life",
  "Work",
  "Venture",
  "Systems",
  "Trading",
];

const PILLAR_COLORS: Record<Pillar, string> = {
  All: "#1A5C6B",
  Life: "#2A7F6F",
  Work: "#1A5C6B",
  Venture: "#7C4F2A",
  Systems: "#3D5A80",
  Trading: "#B8860B",
};

// ─── Article Card ──────────────────────────────────────────────────────────────
function ArticleCard({ article, index }: { article: Article; index: number }) {
  return (
    <Link
      href={`/signal/${article.id}`}
      style={{ textDecoration: "none", display: "block" }}
    >
      <motion.article
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.4,
          delay: index * 0.06,
          ease: [0.23, 1, 0.32, 1],
        }}
        className="group"
        style={{
          background: "var(--beacon-parchment)",
          border: "1px solid var(--beacon-parchment-dark)",
          padding: "1.75rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.875rem",
          transition: "border-color 0.2s, box-shadow 0.2s",
          cursor: "pointer",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor =
            article.pillarColor ?? "var(--beacon-teal)";
          e.currentTarget.style.boxShadow = `0 4px 24px rgba(0,0,0,0.06)`;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = "var(--beacon-parchment-dark)";
          e.currentTarget.style.boxShadow = "none";
        }}
      >
        {/* Index art preserves the supplied editorial composition; playback lives on the article route. */}
        {article.thumbnail && (
          <div
            style={{
              width: "100%",
              minHeight: "180px",
              aspectRatio: BEACON_EDITORIAL_IMAGE_ASPECT_RATIO,
              overflow: "hidden",
              marginBottom: "-0.25rem",
              borderRadius: "2px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#0D1B2A",
              padding: "0.5rem",
              boxSizing: "border-box",
            }}
          >
            <img
              src={article.thumbnail}
              alt={article.heroImageAlt || article.title}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                display: "block",
                transition: "transform 0.4s ease",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLImageElement).style.transform =
                  "scale(1.03)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLImageElement).style.transform =
                  "scale(1)";
              }}
            />
          </div>
        )}

        {/* Pillar tag + meta */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
          }}
        >
          <span
            style={{
              fontFamily: "'Outfit', system-ui, sans-serif",
              fontWeight: 500,
              fontSize: "0.7rem",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: article.pillarColor,
            }}
          >
            {`Beacon ${article.pillar}`}
          </span>
          <span
            style={{
              fontFamily: "'Outfit', system-ui, sans-serif",
              fontSize: "0.7rem",
              color: "var(--beacon-charcoal-mid)",
              opacity: 0.6,
            }}
          >
            {article.readTime} read · {article.date}
          </span>
        </div>

        {/* Pillar accent rule */}
        <div
          style={{
            width: "2rem",
            height: "2px",
            background: article.pillarColor,
            opacity: 0.5,
          }}
        />

        {/* Title */}
        <h3
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontWeight: 600,
            fontSize: "1.2rem",
            lineHeight: 1.3,
            letterSpacing: "-0.01em",
            color: "var(--beacon-charcoal)",
            margin: 0,
          }}
        >
          {article.title}
        </h3>

        {/* Excerpt */}
        <p
          style={{
            fontFamily: "'Lora', Georgia, serif",
            fontSize: "0.875rem",
            lineHeight: 1.7,
            color: "var(--beacon-charcoal-mid)",
            margin: 0,
            flex: 1,
          }}
        >
          {article.excerpt}
        </p>

        {/* Read more */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.375rem",
            fontFamily: "'Outfit', system-ui, sans-serif",
            fontSize: "0.75rem",
            fontWeight: 500,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: article.pillarColor,
            transition: "gap 0.18s",
          }}
        >
          Read article <ArrowRight size={13} />
        </div>
      </motion.article>
    </Link>
  );
}

// ─── Featured Article ──────────────────────────────────────────────────────────
function FeaturedArticle({ article }: { article: Article }) {
  return (
    <Link
      href={`/signal/${article.id}`}
      style={{ textDecoration: "none", display: "block" }}
    >
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
        style={{
          background: "var(--beacon-parchment)",
          border: "1px solid var(--beacon-parchment-dark)",
          borderLeft: `4px solid ${article.pillarColor}`,
          overflow: "hidden",
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: "0",
          cursor: "pointer",
          transition: "box-shadow 0.2s",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,0.07)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = "none";
        }}
      >
        {/* Editorial layout: text left / image right when thumbnail present; text-only otherwise */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: article.thumbnail ? "1fr 40%" : "1fr",
            gap: 0,
            minHeight: article.thumbnail ? "220px" : undefined,
          }}
        >
          {/* Content wrapper */}
          <div
            style={{
              padding: "2.5rem",
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                flexWrap: "wrap",
              }}
            >
              <span
                style={{
                  fontFamily: "'Outfit', system-ui, sans-serif",
                  fontWeight: 500,
                  fontSize: "0.7rem",
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: article.pillarColor,
                }}
              >
                {`Beacon ${article.pillar}`}
              </span>
              <span
                style={{
                  width: "1px",
                  height: "12px",
                  background: "var(--beacon-parchment-dark)",
                }}
              />
              <span
                style={{
                  fontFamily: "'Outfit', system-ui, sans-serif",
                  fontSize: "0.7rem",
                  color: "var(--beacon-charcoal-mid)",
                  opacity: 0.6,
                }}
              >
                {article.readTime} read · {article.date}
              </span>
              <span
                style={{
                  fontFamily: "'Outfit', system-ui, sans-serif",
                  fontWeight: 500,
                  fontSize: "0.65rem",
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "#FAF8F4",
                  background: article.pillarColor,
                  padding: "0.2rem 0.6rem",
                }}
              >
                Featured
              </span>
            </div>
            <h2
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontWeight: 600,
                fontSize: "clamp(1.4rem, 2.5vw, 2rem)",
                lineHeight: 1.25,
                letterSpacing: "-0.02em",
                color: "var(--beacon-charcoal)",
                margin: 0,
              }}
            >
              {article.title}
            </h2>
            <p
              style={{
                fontFamily: "'Lora', Georgia, serif",
                fontSize: "0.95rem",
                lineHeight: 1.75,
                color: "var(--beacon-charcoal-mid)",
                margin: 0,
                maxWidth: "680px",
              }}
            >
              {article.excerpt}
            </p>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.375rem",
                fontFamily: "'Outfit', system-ui, sans-serif",
                fontSize: "0.75rem",
                fontWeight: 500,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: article.pillarColor,
              }}
            >
              Read article <ArrowRight size={13} />
            </div>
          </div>
          {/* end content column */}

          {/* Featured art retains its full visual-safe area; article media controls remain on the article. */}
          {article.thumbnail && (
            <div
              style={{
                overflow: "hidden",
                position: "relative",
                minHeight: "220px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#0D1B2A",
                padding: "0.75rem",
                boxSizing: "border-box",
              }}
            >
              <img
                src={article.thumbnail}
                alt={article.heroImageAlt || article.title}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  display: "block",
                  transition: "transform 0.5s ease",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLImageElement).style.transform =
                    "scale(1.04)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLImageElement).style.transform =
                    "scale(1)";
                }}
              />
            </div>
          )}
        </div>
        {/* end editorial grid */}
      </motion.article>
    </Link>
  );
}

// ─── Beacon Brief Strip ────────────────────────────────────────────────────────
function BeaconBriefStrip() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setError(false);
    try {
      const accepted = await subscribeToBeaconBrief(email);
      setSubmitted(accepted);
      setError(!accepted);
    } catch (_) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      style={{ background: "var(--beacon-charcoal)", padding: "5rem 0" }}
    >
      <div className="container">
        <div style={{ maxWidth: "640px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.625rem",
              marginBottom: "1rem",
            }}
          >
            <span
              style={{
                width: "2rem",
                height: "1px",
                background: "var(--beacon-amber-light)",
                display: "inline-block",
              }}
            />
            <Mail size={14} color="var(--beacon-amber-light)" />
            <span
              style={{
                fontFamily: "'Outfit', system-ui, sans-serif",
                fontWeight: 400,
                fontSize: "0.75rem",
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "var(--beacon-amber-light)",
              }}
            >
              The Beacon Brief · Free weekly email
            </span>
          </div>
          <h3
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontWeight: 600,
              fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)",
              lineHeight: 1.2,
              letterSpacing: "-0.02em",
              color: "#FAF8F4",
              marginBottom: "0.875rem",
            }}
          >
            Keep the weekly signal in view.
          </h3>
          <p
            style={{
              fontFamily: "'Lora', Georgia, serif",
              fontSize: "0.9rem",
              lineHeight: 1.8,
              color: "rgba(250,248,244,0.6)",
              marginBottom: "2rem",
            }}
          >
            The Beacon Brief is a free five-minute weekly digest of the most
            useful public Signal work, Beacon Labs experiments, and one
            practical action. Read here when you want depth; use the Brief to
            keep the line open between issues.
          </p>
          {submitted ? (
            <div
              style={{
                padding: "1rem 1.5rem",
                background: "rgba(46,125,107,0.15)",
                border: "1px solid rgba(46,125,107,0.3)",
                fontFamily: "'Lora', Georgia, serif",
                fontSize: "0.875rem",
                color: "var(--beacon-teal-light)",
                display: "inline-block",
              }}
            >
              You are on the list. The next free Brief will arrive this week.
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              style={{ display: "flex", gap: 0, maxWidth: "440px" }}
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                required
                style={{
                  flex: 1,
                  padding: "0.875rem 1.25rem",
                  border: "1.5px solid rgba(250,248,244,0.12)",
                  borderRight: "none",
                  background: "rgba(250,248,244,0.05)",
                  fontFamily: "'Lora', Georgia, serif",
                  fontSize: "0.875rem",
                  color: "#FAF8F4",
                  outline: "none",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "var(--beacon-teal)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(250,248,244,0.12)";
                }}
              />
              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: "0.875rem 1.5rem",
                  background: "var(--beacon-teal)",
                  color: "#FAF8F4",
                  border: "none",
                  fontFamily: "'Outfit', system-ui, sans-serif",
                  fontWeight: 500,
                  fontSize: "0.8rem",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  cursor: loading ? "not-allowed" : "pointer",
                  opacity: loading ? 0.7 : 1,
                  transition: "background 0.18s",
                  whiteSpace: "nowrap",
                }}
                onMouseEnter={(e) => {
                  if (!loading)
                    e.currentTarget.style.background =
                      "var(--beacon-teal-light, #2E7D6B)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "var(--beacon-teal)";
                }}
              >
                {loading ? "Joining…" : "Join the Brief"}
              </button>
            </form>
          )}
          <p
            style={{
              fontFamily: "'Outfit', system-ui, sans-serif",
              fontSize: "0.7rem",
              color: "rgba(250,248,244,0.3)",
              marginTop: "0.75rem",
              letterSpacing: "0.04em",
            }}
          >
            Free weekly email. No spam. Unsubscribe anytime.
          </p>
          {error && (
            <p
              role="alert"
              style={{
                fontFamily: "'Lora', Georgia, serif",
                fontSize: "0.78rem",
                color: "#F0A699",
                marginTop: "0.75rem",
              }}
            >
              We could not add you right now. Please try again in a moment.
            </p>
          )}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "1rem",
              marginTop: "1.5rem",
            }}
          >
            <a
              href="/signal"
              style={{
                color: "var(--beacon-amber-light)",
                fontFamily: "'Outfit', system-ui, sans-serif",
                fontSize: "0.7rem",
                fontWeight: 600,
                letterSpacing: "0.09em",
                textTransform: "uppercase",
                textDecoration: "none",
              }}
            >
              Read the public Signal{" "}
              <ArrowRight
                size={13}
                style={{ display: "inline", verticalAlign: "-2px" }}
              />
            </a>
            <a
              href="/the-watch#join"
              style={{
                color: "rgba(250,248,244,0.72)",
                fontFamily: "'Outfit', system-ui, sans-serif",
                fontSize: "0.7rem",
                fontWeight: 600,
                letterSpacing: "0.09em",
                textTransform: "uppercase",
                textDecoration: "none",
              }}
            >
              Explore The Watch · {WATCH_RATE.price}/year{" "}
              <ArrowRight
                size={13}
                style={{ display: "inline", verticalAlign: "-2px" }}
              />
            </a>
            <p style={{ color: "rgba(250,248,244,0.72)", fontFamily: "'Outfit', system-ui, sans-serif", fontSize: "0.8rem", margin: "0.5rem 0 0" }}>
              {WATCH_RATE.rateLine}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────
export default function BlogPage() {
  const [activeFilter, setActiveFilter] = useState<Pillar>("All");

  usePageMeta({
    title: "The Signal",
    description:
      "Beacon Momentum's public editorial library of practical field intelligence on AI, human capability, work, and durable operating systems.",
    image: "https://beaconmomentum.com/images/beacon_hero.webp",
    url: "/signal",
  });

  const featured = ARTICLES.filter((a) => a.featured);
  const filtered =
    activeFilter === "All"
      ? ARTICLES.filter((a) => !a.featured)
      : ARTICLES.filter(
          (a) =>
            a.pillar === activeFilter &&
            (!a.featured || a.id === "finance-video-facts-and-theories"),
        );

  return (
    <div style={{ minHeight: "100vh", background: "var(--beacon-parchment)" }}>
      <SharedNav />

      <main id="main-content">
        {/* ── Hero band ── */}
        <section
          style={{
            position: "relative",
            minHeight: "340px",
            display: "flex",
            alignItems: "flex-end",
            overflow: "hidden",
          }}
        >
          {/* Background image */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: `url(${BLOG_HERO_IMG})`,
              backgroundSize: "cover",
              backgroundPosition: "center 25%",
            }}
          />
          {/* Dark overlay — heavier at bottom for text legibility */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(to bottom, rgba(28,28,30,0.45) 0%, rgba(28,28,30,0.72) 60%, rgba(28,28,30,0.92) 100%)",
            }}
          />

          {/* Content */}
          <div
            className="container"
            style={{
              position: "relative",
              zIndex: 2,
              paddingBottom: "4rem",
              paddingTop: "8rem",
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.23, 1, 0.32, 1] }}
            >
              {/* Eyebrow */}
              <div
                style={{
                  fontFamily: "'Outfit', system-ui, sans-serif",
                  fontWeight: 400,
                  fontSize: "0.75rem",
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "var(--beacon-amber-light)",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  marginBottom: "1rem",
                }}
              >
                <span
                  style={{
                    width: "2rem",
                    height: "1px",
                    background: "var(--beacon-amber-light)",
                    display: "inline-block",
                  }}
                />
                Beacon Momentum — The Signal
              </div>

              {/* Headline */}
              <h1
                style={{
                  fontFamily: "'Cormorant Garamond', Georgia, serif",
                  fontWeight: 600,
                  fontSize: "clamp(2.25rem, 5vw, 3.75rem)",
                  lineHeight: 1.1,
                  letterSpacing: "-0.03em",
                  color: "#FAF8F4",
                  marginBottom: "1rem",
                }}
              >
                Ideas worth acting on.
              </h1>

              {/* Sub-headline */}
              <p
                style={{
                  fontFamily: "'Lora', Georgia, serif",
                  fontWeight: 400,
                  fontSize: "clamp(0.9rem, 1.6vw, 1.05rem)",
                  lineHeight: 1.75,
                  color: "rgba(250,248,244,0.72)",
                  maxWidth: "560px",
                }}
              >
                Practical thinking on AI transitions, career reinvention,
                solopreneurship, financial literacy, and the wisdom that only
                comes from having lived through hard things.
              </p>
            </motion.div>
          </div>
        </section>

        {/* ── Featured articles ── */}
        {activeFilter === "All" && featured.length > 0 && (
          <section
            style={{
              padding: "3.5rem 0",
              borderBottom: "1px solid var(--beacon-parchment-dark)",
            }}
          >
            <div className="container">
              <div
                style={{
                  fontFamily: "'Outfit', system-ui, sans-serif",
                  fontWeight: 400,
                  fontSize: "0.7rem",
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "var(--beacon-charcoal-mid)",
                  opacity: 0.6,
                  marginBottom: "1.5rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                }}
              >
                <span
                  style={{
                    width: "1.5rem",
                    height: "1px",
                    background: "currentColor",
                    display: "inline-block",
                  }}
                />
                Featured this week
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(min(100%, 520px), 1fr))",
                  gap: "1.5rem",
                }}
              >
                {featured.map((a) => (
                  <FeaturedArticle key={a.id} article={a} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── Filter bar ── */}
        <section
          style={{
            padding: "0",
            borderBottom: "1px solid var(--beacon-parchment-dark)",
            background: "var(--beacon-cream, #F5F0E8)",
            position: "sticky",
            top: "64px",
            zIndex: 10,
          }}
        >
          <div className="container">
            <div style={{ display: "flex", gap: "0", overflowX: "auto" }}>
              {PILLARS.map((p) => (
                <button
                  key={p}
                  onClick={() => setActiveFilter(p)}
                  style={{
                    padding: "1rem 1.25rem",
                    fontFamily: "'Outfit', system-ui, sans-serif",
                    fontWeight: 400,
                    fontSize: "0.78rem",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    background: "none",
                    border: "none",
                    borderBottom:
                      activeFilter === p
                        ? `2px solid ${PILLAR_COLORS[p]}`
                        : "2px solid transparent",
                    color:
                      activeFilter === p
                        ? PILLAR_COLORS[p]
                        : "var(--beacon-charcoal-mid)",
                    cursor: "pointer",
                    transition: "color 0.18s, border-color 0.18s",
                    whiteSpace: "nowrap",
                    opacity: activeFilter === p ? 1 : 0.65,
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ── Article grid ── */}
        <section
          style={{
            padding: "3.5rem 0 6rem",
            background: "var(--beacon-parchment)",
          }}
        >
          <div className="container">
            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "5rem 0" }}>
                <div
                  style={{
                    fontFamily: "'Cormorant Garamond', Georgia, serif",
                    fontWeight: 400,
                    fontStyle: "italic",
                    fontSize: "1.5rem",
                    color: "var(--beacon-charcoal)",
                    marginBottom: "1rem",
                  }}
                >
                  No articles in this category yet.
                </div>
                <p
                  style={{
                    fontFamily: "'Lora', Georgia, serif",
                    fontSize: "0.9rem",
                    color: "var(--beacon-charcoal-mid)",
                  }}
                >
                  Check back soon — or{" "}
                  <Link
                    href="/assessment"
                    style={{
                      color: "var(--beacon-teal)",
                      textDecoration: "underline",
                    }}
                  >
                    take the assessment
                  </Link>{" "}
                  to find your path.
                </p>
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fill, minmax(min(100%, 360px), 1fr))",
                  gap: "1.5rem",
                }}
              >
                {filtered.map((a, i) => (
                  <ArticleCard key={a.id} article={a} index={i} />
                ))}
              </div>
            )}
          </div>
        </section>

        <BeaconBriefStrip />
      </main>

      <SharedFooter />
    </div>
  );
}
