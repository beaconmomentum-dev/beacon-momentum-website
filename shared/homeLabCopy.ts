/**
 * Approved Home-Lab webinar copy (SB-112). Pages render these strings.
 * GraceHouse stays one word. Public copy does not state Bob's age.
 */

export const NO_AI_SLOP = {
  lead:
    "No AI slop. I'm a sole entrepreneur working from a home lab on the side of a mountain. I use AI to assist in production, but the content is 100% genuine. My face is my own. My voice is my own, and I approve every word.",
  avatar:
    "When you see me on video, it's my own face as a digital avatar, with a digital version of my own voice, speaking words I wrote and approved.",
  signature: "Bob Burr",
} as const;

export const HOME_LAB_FAQ = [
  { question: "Is it free?", answer: "Yes. There's one optional offer near the end." },
  { question: "Do I have to watch live?", answer: "No. The replay is open through January 28, 2027." },
  {
    question: "Is the avatar really you?",
    answer: "It's my face and a digital version of my voice, speaking words I wrote and approved. The Q&A is me, live.",
  },
  {
    question: "Will you sign me up for The Watch?",
    answer:
      "No. The Watch is its own annual membership with its own terms. Nothing signs you up for it unless you choose it, and nothing is pre-checked.",
  },
  {
    question: "Is this advice?",
    answer: "No. General education — not financial, legal, tax, or security advice.",
  },
  { question: "Who do I contact?", answer: "support@beaconmomentum.com. Please name the page." },
] as const;

export const HOME_LAB_LEARN = [
  "The five-part method I use every day: name the work, right-size the machine, local first and frontier on purpose, check before it ships, and own your method.",
  "How to keep private work private, and why anything a customer touches belongs on a public server, not in your house.",
  "One real task from my lab, start to finish — including the spot where the tool got it wrong.",
  "A first-week plan you can use without buying anything.",
] as const;

export const HOME_LAB_NOT_FOR = [
  "Anyone looking for a get-rich-quick plan. There isn't one here.",
  "Anyone who already runs their own models and could build all of this unaided.",
] as const;

export const HOME_LAB_HOUR = [
  "The teaching is recorded. You'll see my digital avatar, with a digital version of my own voice, saying words I wrote and approved. The questions at the end are live, and that's me.",
  "Near the end I'll make one optional offer, with every term stated before anyone pays. There's a free worksheet for everyone either way.",
  "Beacon is education and practice. Nothing here is an investment, a business opportunity, or a promise of income.",
] as const;

export const HOME_LAB_HOST =
  "I'm Bob Burr, a Navy veteran and founder of Beacon Momentum LLC in Cheshire, Massachusetts, where I build and run practical local-AI systems every day from a private AI lab in my home. Member and client work stays on my own equipment, with local AI models. I work in writing, on your schedule. No hype, no promised results.";

export const HOME_LAB_CHAPTERS = [
  { time: "0:00", label: "A morning in the lab" },
  { time: "3:00", label: "Plain terms" },
  { time: "6:00", label: "Why I built it" },
  { time: "11:00", label: "Part 1 Name the work" },
  { time: "15:00", label: "Part 2 Right-size the machine" },
  { time: "20:00", label: "Part 3 Local first, frontier on purpose" },
  { time: "26:00", label: "Part 4 Check before it ships (demo)" },
  { time: "35:00", label: "Part 5 Own your method" },
  { time: "39:00", label: "Your first week" },
  { time: "42:00", label: "The offer" },
  { time: "46:00", label: "Honest answers" },
  { time: "48:00", label: "Live Q&A" },
] as const;

export const HOME_LAB_STARTER_INCLUDES = [
  "A year of The Watch, Beacon's annual membership, with every class (its own terms: beaconmomentum.com/the-watch)",
  "The Home-Lab Starter Guide",
  "The Lab Readiness Worksheet",
  "This replay",
] as const;

export const HOME_LAB_PLAN_INCLUDES = [
  "Everything in Lab Starter",
  "A written 30/60/90 plan for your one-person business, reviewed by me. Written, not a call.",
] as const;

export const HOME_LAB_TERMS = [
  "Seller: Beacon Momentum LLC (a Wyoming company). Charged once, in US dollars.",
  "Refund: 14 days from purchase on the pack, full refund, by emailing support@beaconmomentum.com. Because The Watch is inside the pack, a pack refund also ends that Watch access.",
  "The Watch: included only because you chose the pack. It does not renew automatically unless you choose that separately.",
  "Nothing pre-checked. No other product, membership, or Digital Grandpa title is added at checkout.",
  "Education only. Not financial, legal, tax, or security advice. No income or results promised.",
  "Partner disclosure: if a partner introduced you, they may earn a commission through Trusted Internet Marketing, a Beacon brand. It doesn't change your price.",
  "Offer window: open through Thursday, January 28, 2027, 11:59 PM ET. No countdown timers.",
] as const;

export const HOME_LAB_WATCH_TERMS =
  "The Watch is Beacon's annual membership, with its own terms at beaconmomentum.com/the-watch. It is inside a pack only when you choose that pack. It does not renew automatically unless you choose that separately. Nothing on this page adds The Watch by itself, and nothing is pre-checked.";

export const LAB_READINESS_PROMPTS = [
  { title: "Name the work", prompt: "What is the one piece of work you want this lab to help you do?" },
  { title: "Right-size the machine", prompt: "What is the smallest setup that can do that work?" },
  {
    title: "Local first, frontier on purpose",
    prompt: "What stays on your own machine, and what would you rent on purpose?",
  },
  { title: "Check before it ships", prompt: "How will you check the work before anyone else relies on it?" },
  {
    title: "Own your method",
    prompt: "What will you keep doing the same way next week, with your judgment still in charge?",
  },
] as const;

export const REPLAY_VIDEO_LABEL =
  "The teaching is recorded with Bob's digital avatar and cloned voice. The Q&A is Bob, live.";

export const REGISTRATION_FORM_NOTE =
  "You'll get a confirmation, two reminders about this webinar, and the replay link. Field notes only if you check the box.";

export const FIELD_NOTES_CHECKBOX =
  "Yes, send me occasional Beacon Momentum field notes by email. I can unsubscribe at any time.";

export const ORDERS_CLOSED_MESSAGE =
  "The Home-Lab Pack takes orders starting Thursday, January 14, 2027, at 7:00 PM ET, and stays open through January 28, 2027. It is not offered beside The Watch's current rate.";

export const REGISTRATION_CLOSED_MESSAGE =
  "Registration isn't open right now. Write to support@beaconmomentum.com and I'll save you a seat.";
