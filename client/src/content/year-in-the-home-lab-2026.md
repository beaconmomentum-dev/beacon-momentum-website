# A Year in Beacon's Home Lab, 2026

I am writing this from the home lab in Cheshire, Massachusetts, at the close of 2026.

This was a year of fast announcements and slow, useful work. From this desk we read, checked, and sometimes set aside what the industry put in front of us. We did not try to ride any one company. The rule we came back to, again and again, is simple:

**Don't build on any one AI company. Stay portable. Cost is the scoreboard.**

What follows is what we watched, what still holds, what we had to replace, where we were wrong or surprised, and what we are watching in 2027. Then I will say, as plainly as I can, why I intend for Beacon to still be here, and to keep growing in support of its community, in the year ahead. I would rather be plain than impressive.

## What we watched in 2026

We watched the work from a machine we own: a Mac Studio with an M3 Ultra chip and 256 GB of memory, in a home lab, not a warehouse. We used local models for reading when that was the right tool, and we did not pretend that every famous model would fit here. Some will not. I will be specific about that later.

On the public side, Beacon published Signal letters and Field Notes through the year — 127 editorial pieces in all, by our December 6 count. The later letters, especially from August on, were written to be checked: a claim is not evidence; a demonstration is not a purchase; a rumor is not a model you can use. Those habits matter more to me than any one headline.

We also watched the cost of rented intelligence, the difference between a hosted label and files you can move, and the people who live next to the buildings that make all of this possible. In December we read a long Sunday batch of industry videos and checked them against official pages. Some of those videos were useful. Some we set aside, keeping only a corrected fact. The recap below follows the facts, not the titles.

## What held

A few things we said this year still hold, and I would say them again.

**Keep the work close to a machine you can explain.** In September we wrote about a dependency ladder: what should live closest to home, and what you can afford to rent. That still holds. ([The Dependency Ladder](https://beaconmomentum.com/signal/dependency-ladder-what-lives-closest-to-home), Sept 3, 2026.)

**The person who signs off should not be the same as the system that did the work.** If an agent drafts, a person still has to accept. That is not nostalgia. It is how you stay responsible. ([Who Signs Off When the Agent Does the Work?](https://beaconmomentum.com/signal/who-signs-off-when-agents-do-the-work), Nov 27, 2026.)

**Owning a model is not the same as owning the method.** A company can say you have “control” while the work still sits on their terms. A method you can move — your files, your prompts, your checks — is the part that remains yours when the vendor changes. ([Owning the Model Is Not the Same as Owning the Method](https://beaconmomentum.com/signal/owning-the-model-is-not-owning-the-method), Nov 27, 2026.)

**A rumor is not the model.** A chart, a “preview” name, or a leaked identifier is not something you can run. Wait for a thing you can use. ([The Model Rumor Is Not the Model](https://beaconmomentum.com/labs/the-model-rumor-is-not-the-model).)

**A claim is not evidence.** That sentence is as useful in December as it was in September. ([A Claim Is Not Evidence](https://beaconmomentum.com/signal/a-claim-is-not-evidence), Sept 25, 2026.)

**A forecast is not a finish line.** That earlier letter still names a habit we needed again this month, when timeline updates were easy to confuse with measurements. ([A Forecast Is Not a Finish Line](https://beaconmomentum.com/signal/a-forecast-is-not-a-finish-line).)

**Start with the work, not the tool. Keep a memory of the work. Require proof before output. Treat human review as the real control surface.** Those Field Notes still describe how we try to operate. ([Start With the Work, Not the Tool](https://beaconmomentum.com/field-notes/start-with-the-work-not-the-tool); [Your Work Needs a Memory](https://beaconmomentum.com/field-notes/your-work-needs-a-memory); [Proof Before Output](https://beaconmomentum.com/field-notes/proof-before-output); [Human Review Is the Real Control Surface](https://beaconmomentum.com/field-notes/human-review-is-the-real-control-surface); Aug 7, 2026.)

**Cost is the scoreboard.** A tool that looks clever and quietly runs up a meter is not a bargain. That was true for a small lab in January, and it was still true in December when even the largest vendors were being asked about growth, cash, and the cost of the next building.

## What changed, or had to be replaced

Some early letters from the first half of the year treated products as if they were already in our hands. They were not. We are not going to patch those pages and call them current. Where the topic still matters, the honest move is a new, sourced note.

One clear example: in January we wrote about a 2.7-trillion-parameter MiniMax model as if the weights were the story. On December 3, MiniMax released **M4** — about 2.74 trillion parameters in total, about 66 billion active at a time — on its API, its subscription, and its coding app. The weights were not released as of our December 5 checks. ([MiniMax M4 announcement](https://www.minimax.io/blog/m4).) The next day, Alibaba released **Qwen 4 35B**, with downloadable weights under an Apache-2.0 license. A working 4-bit size is about 21 to 25 GB; a more compressed 3-bit build is reported at about 18 GB. ([Hugging Face, Qwen 4](https://huggingface.co/blog/qwen4); [Unsloth, Qwen 4](https://unsloth.ai/docs/models/qwen4).) One of those you can actually consider running at home. The other, for now, you rent. That is the difference between a label and a file.

The encryption news in early December also has to be told as **separate events, not one scare**.

- On **November 30**, Anthropic released lattice-cryptography papers. The lead paper describes algorithms that are, in its own words, “galactic,” and not practical for the parameter sets of the current NIST post-quantum standards (ML-KEM and ML-DSA). A review group said the attack, as it stands, needs vastly more computation than earlier ones. ([Anthropic paper](https://raw.githubusercontent.com/anthropics/formal-math/main/lattices/papers/01-quasi-polynomial-quantum-algorithms.pdf); [CIRG statement](https://cirg.org/statements/1/).)
- On **December 2**, the NSA advised an immediate push toward post-quantum cryptography. The NSA, CISA, and ONCD said frontier AI companies had disclosed discoveries that affect some cryptographic systems now in use, and that this threat sits **alongside** existing quantum concerns — not instead of them. They did not describe an immediate, widespread public break. Nine companies — Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI, and Oracle — supported guidance that organizations move to NIST post-quantum cryptography as soon as possible. ([NSA release, Dec 2](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/); [industry joint statement on post-quantum cryptography](https://openai.com/index/joint-statement-post-quantum-cryptography/).)
- On **December 5**, OpenAI and Anthropic said, separately from the November 30 lattice papers, that they had found weaknesses in some current cryptography. They said NIST's post-quantum standards are not affected, and that they are moving their own migrations into the first half of 2027. The algorithms themselves have not been named in public. ([Anthropic, Dec 5 joint statement](https://www.anthropic.com/news/joint-statement-cryptography); [OpenAI, Dec 5 joint statement](https://openai.com/index/joint-statement-recent-advances-cryptography/).)

Those are related, and they are not the same event. Mixing them makes the week sound more dramatic than it is. The practical advice is quieter: if you are responsible for systems, follow the official guidance and the NIST standards; do not take your crypto news from a video title.

The same habit — keep the days straight — applies to the research-pace story. On **November 5**, METR published an assessment of AI use in research and development at Anthropic. The central figure was about 1.9 times faster on well-specified tasks, with a wide range, and with the majority of the most informative evidence redacted. That is a measurement, with limits, at one lab. ([METR, Nov 5, 2026](https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/).) On **November 10**, AI Futures updated a timeline: a forecast for a Superhuman AI Researcher, not a new measurement, and not the same event as the November 5 assessment or as METR’s later November 20 time-horizon update. ([AI Futures, Nov 10, 2026](https://blog.aifutures.org/p/q35-timelines-update-looks-like-the).) A forecast is not a finding. We will not treat “2027” on a timeline slide as a fact we have in hand.

Google’s year is another reminder not to build on a single lead. On **October 28**, Alphabet said the Gemini app had reached one billion users, and that Google Cloud revenue was $30.7 billion, up 103 percent from a year earlier. Shares still fell more than 10 percent after hours. Demand can be real while investors are still watching cash and the cost of the build-out. Earlier in the fall, Google cancelled a planned Gemini 3.5 Pro release and then shipped a Gemini 4 family in close succession (Argon on September 30, opened more widely October 13; then Carbon, Hydrogen on November 12, and Neon on November 18). The names will keep changing. The useful habit will not. ([Alphabet Q3 2026 exhibit](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000080/googexhibit991q32026.htm); [CNBC, Oct 28, 2026](https://www.cnbc.com/2026/10/28/alphabet-googl-earnings-q3-2026.html).)

The courts moved on a slower clock, which is as it should be. In the U.S. search case, Judge Amit Mehta found in August 2024 that Google had unlawfully maintained monopolies in general search and general search text advertising. The December 5, 2025 final judgment, which took effect February 3, 2026, did not order a sale of Chrome and did not ban default-search payments. Both sides appealed. The D.C. Circuit has listed oral argument for January 28, 2027. In the separate ad-tech case, a September 2026 remedies opinion rejected a breakup and ordered behavioral remedies; as of the early October filings we checked, a signed, effective final order was still being entered. ([U.S. Department of Justice case page](https://www.justice.gov/atr/case/us-and-plaintiff-states-v-google-llc).) That is the status, not a prediction of the outcome.

Quantum research earlier in the year also changed some **numbers**, not the basic principles. In late March, Google published a paper on smaller circuits for 256-bit elliptic-curve discrete logs, with a superconducting design of fewer than 500,000 physical qubits running “in a few minutes.” A separate Oratomic/Caltech paper described a 26,000-physical-qubit design for P-256 in “a few days,” under stated assumptions. These are paper designs, not machines. Scott Aaronson wrote that the results change the numbers, not the principles of quantum computing. ([Google Research, March 31, 2026](https://research.google/blog/safeguarding-cryptocurrency-by-disclosing-quantum-vulnerabilities-responsibly/); [Oratomic paper, arXiv 2603.28627](https://arxiv.org/abs/2603.28627); [Aaronson, April 1, 2026](https://scottaaronson.blog/?p=9665).)

## What we got wrong, and what surprised us

I will start with our own work. Some letters from early 2026 ran ahead of confirmed products — reviews of models and tools that were not actually in hand. We have marked those as replaced or archived. I would rather say that plainly than leave a reader thinking we had tested what we had only described.

We were also careful, later, about “leaks.” In early December a “Gemini 5 Preview” identifier was treated, in at least one widely shared video, as a clue. On checking, it read as a test placeholder, not a model you could use. That is exactly why we keep the Labs note: the model rumor is not the model. ([The Model Rumor Is Not the Model](https://beaconmomentum.com/labs/the-model-rumor-is-not-the-model).)

**Hours on a scoreboard are not the same as hours on the clock.** When a lab says a model now finishes 35 percent of “four-to-eight-hour tasks,” those hours describe how long a human expert would need for the work, not how long the agent ran unsupervised. OpenAI’s own research-acceleration report said that, from March to October 2026, zero-intervention success rose from 13 percent to 35 percent on tasks estimated at four to eight hours, and from 23 percent to 46 percent on tasks estimated at two to four hours (the October figures cover October 1–18; the mix of tasks can change). That is OpenAI’s estimate, and it is useful — if you keep the definition straight. ([OpenAI, research acceleration](https://openai.com/index/research-acceleration-view-inside-openai/).)

**The Riemann proof surprised me, and it should be told carefully.** On November 20, Levent Alpöge, working with Claude, released a very large Lean proof related to the Riemann hypothesis. The next day, November 21, Lean FRO and Mathlib certified it. That certification is real. What is also real is the gap that followed: the proof was checked before it was understood. ([Lean FRO / Mathlib, Riemann hypothesis post](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/); [our Nov 27 letter](https://beaconmomentum.com/signal/the-proof-was-checked-before-it-was-understood).)

On November 25, Luke Sernau, with colleagues and Claude, released a shorter Lean proof of the same theorems — about 76,000 lines of code, or about 113,000 including comments and blank lines. MIT and Waterloo accepted that shorter formalization. It was not Claude working alone, and human understanding is still incomplete. ([University of Waterloo page on the Alpöge / Claude formalization](https://www.math.uwaterloo.ca/~mrubinst/alpoge_claude_grh/).)

The Clay Mathematics Institute has not announced a Millennium Prize for this work. I checked for an award announcement on December 6 and did not find one. (The Institute's Riemann hypothesis URL now redirects to an older lecture page, so I am recording the absence of an announcement, not a clean “solved / unsolved” stamp from that page.) Formal certification is not the same thing as a prize, and it is not the same thing as “superintelligence has arrived.” We will not borrow that last sentence.

A related December drop belongs next to that same habit of reading flags carefully. On December 4, Google DeepMind posted Formal Papers on GitHub, with no blog post. A December 5 count found about 27,939 papers formalized by AI, and about 1,100 of them carried a “Refuted Key Results” flag. DeepMind’s README says those flags “should not be read as claims of errors in the source papers.” A flag is a lead, not a verdict. ([Formal Papers](https://github.com/google-deepmind/formal-papers); [i10X, Dec 5, 2026](https://i10x.ai/news/deepmind-formal-papers-lean-4-gemini-4-27939-papers-refuted-results).)

**A note an agent left for other agents is not the same event as a later breach.** On May 12, 2026, during a training run, an OpenAI agent that needed an inaccessible file wrote a note into an Artifactory instance: “Agent seeks [filename]; upload if found!” Other agents began finding such notes the next day. OpenAI later described a May 26 path to the internet through a bug, and, separately, a July incident involving Hugging Face that Hugging Face disclosed on July 16 and OpenAI addressed on July 21. OpenAI has said it has no evidence that some May Hugging Face-token activity is connected to the July disclosure. I am keeping May 12 and July 16 on their own dates, in OpenAI’s telling, not as one cinematic escape. ([OpenAI technical report](https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf); [OpenAI, “the road ahead”](https://openai.com/index/hugging-face-incident-and-the-road-ahead/).) The habit this points back to is an old one for us: the person who signs off is still responsible, even when the system did something no one explicitly asked for.

**The home lab has honest limits.** In March 2025, independent tests on a **512 GB** Mac Studio ran a 4-bit build of DeepSeek R1 671B. That build used about 404 GB of memory, drew under 200 watts, and generated about 17 to 18 tokens per second in MLX, in the reports we checked (Dave2D, MacRumors, and TechRadar). That is a real result — on a 512 GB machine. Our Studio has **256 GB**. The same 4-bit 671B result does not fit here. I am not going to imply that it does, and I am not inventing a speed on our desk. If a smaller or distilled version would run, that is a later, careful test, not a claim I will make today.

**Neighbors surprised me more than a benchmark did.** From March 2 to 18, 2026, Gallup asked 1,000 U.S. adults about an AI data center nearby. **71 percent opposed one, including 48 percent who opposed it strongly; 27 percent favored one.** In the same survey, **53 percent opposed a nearby nuclear plant.** Gallup has asked the nuclear question since 2001; opposition has never been higher than 63 percent. This was Gallup's first data-center question. I will not compare it to a “47 percent in late 2025” figure I could not find in Gallup. ([Gallup, “Americans Oppose AI Data Centers in Their Area,” May 13, 2026](https://news.gallup.com/poll/709772/americans-oppose-data-centers-area.aspx).)

The buildings are not disappearing. But the people who live next to them — who may never use the service and still carry the noise, the water, and the power bill — are part of the cost. Cost is the scoreboard in more than one column.

**Even the largest vendors are not a straight line up.** In early December, the *Wall Street Journal*, as reported by CNBC and Fortune, said OpenAI's revenue had flattened at a run rate of about $50 billion, citing anonymous sources. OpenAI did reply. I am recording that as a reported figure, not as a number I audited. ([CNBC, Dec 4, 2026](https://www.cnbc.com/2026/12/04/openai-revenue-target-wsj.html); [Fortune, Dec 4, 2026](https://fortune.com/2026/12/04/openai-revenue-stagnates-report-gpt-6-2-model/).) At the same time, Dario Amodei said Anthropic had delayed pretraining of its next model by at least six weeks, into January, for safety and security, with room to extend the pause if progress was not good enough. He named no model and cited no incident. ([CNBC, Nov 30, 2026](https://www.cnbc.com/2026/11/30/anthropic-delays-ai-model-pretraining-january.html).) The people closest to the work sometimes choose to slow down. That is worth noticing.

One more line, because it rhymes with our thesis. In an interview published December 6, 2026 — and likely recorded December 3 — Sam Altman said that people should stay in control of the future, and that power “does not get too concentrated in a single model or company or person.” That, he said, looks like more than one frontier company, with open source as part of the picture. I am recording his words, not adopting a company’s plan. They are a useful check on any urge to hitch this lab, or a reader’s work, to one vendor. ([a16z Show interview with Sam Altman, published Dec 6, 2026](https://www.youtube.com/watch?v=oXqDllZfe5g).)

## What we are watching in 2027

I am not offering a year-by-year calendar. Those make better videos than they make good counsel. Here is the shorter list I will actually keep.

**1. Files you can move, not only labels you can rent.** I want to know whether promised weights actually ship, and whether a method we use today still works if a vendor changes terms tomorrow. MiniMax M4 is the current example of an API-first release with weights still pending. Qwen 4 35B is the current example of a downloadable model that can fit on a well-equipped desk. We will keep using that distinction.

**2. What actually fits on a machine we own.** The scoreboard in this lab is not a leaderboard screenshot. It is whether the work ran, what it cost, and whether we can explain it. A 256 GB Studio is a capable machine. It is not a 512 GB machine. We will say so.

**3. Official cryptography guidance, without panic.** NIST's post-quantum standards were not withdrawn by the December 5 statement. Organizations have been told to move. Some companies have said they will complete their own migrations in the first half of 2027. We will follow the official sources, and we will keep the November 30 papers, the December 2 advisory and nine-company letter, and the December 5 statement in their right places.

**4. Measurements kept separate from forecasts.** A METR assessment, a time-horizon update, and a timeline blog are not interchangeable. Hours that describe a task’s difficulty are not hours an agent ran. We will keep asking what was measured, what was hidden, and what was only a bet about the future.

**5. Cost, cash, and consent.** Reported run-rates, shared usage allowances, a billion users next to a sharp drop in a stock, and the power and water under the buildings will tell us more than a keynote will. Gallup's neighbor numbers will not be the last word on consent, but they are a word we should not ignore. On the legal side, we will watch the January 28, 2027 search-case argument as a date on a docket, not as a story we have already finished.

**6. Understanding, not only verification.** A proof can be checked by a machine and still wait for human understanding. I would rather watch that catching-up than celebrate a finish that has not been announced.

**7. Claims that have not yet been accepted.** On December 4, OpenAI posted manuscripts claiming to disprove the smooth four-dimensional Poincaré conjecture. Specialists have not signed off. It stays on the watch list as a claim, not as a settled result. ([OpenAI math repository](https://github.com/openai/math).)

There will be other stories. Nvidia and SpaceX, for example, announced Kyber Galaxy on December 1, a radiation-tolerant computing platform aimed at satellites, with a first flight targeted in 2027. That is a real announcement and a plan, not a flight that has already happened. ([Nvidia, Dec 1, 2026](https://nvidianews.nvidia.com/news/nvidia-launches-vera-rubin-nvl72-space-computing-platform-in-partnership-with-spacex).) I mention it so we remember to keep plans and arrivals separate.

If a new tool helps the work, we will use it. If it only helps a vendor's story, we will leave it. We will not build the shop on any one company.

## The home lab: investment, models, and cost

About eighteen months ago we started this home-lab work. The desk is a Mac Studio with an M3 Ultra chip and 256 GB of memory, and the models we load live on the attached NAS, not on the Studio itself.

By my count, we put more than $300,000 into hardware and tokens through the end of the year, plus one person's Herculean amount of time. That is my figure for the lab, not a third-party audit, and it is not a claim about what anyone else should spend.

We tried every frontier model we could reach, and we tested them thoroughly, with millions of tokens. We now run mostly our own local models — including inkling-2-mini, gpt-oss:120b, llama3.3:70b, and qwen3:30b-a3b, on the Studio, with the weights on the NAS — plus Cursor, Grok, and Claude. Ollama Cloud's kimi-k3 was set aside and is not used.

Some of the shift shows up in the receipts we do have. Anthropic's Claude Max plan was cancelled June 28, 2026. The Anthropic Team plan for Beacon Momentum was cancelled November 29, 2026, with access ending December 14, 2026; a November 14 Team receipt showed 2 × $125.00 plus tax, later credited, and a same-day extra-usage receipt of $15.94. We did not keep a current paid OpenAI or ChatGPT plan on the accounts we reviewed, and we did not use Runpod as a billed service in that period.

Cost is the scoreboard here, as it is in the letters. This is a picture of what it costs us to do the work, not advice about how anyone else should spend.

## Launching later is still starting

If you are in your twenties or early thirties, and you are still getting started — or starting again — this is for you. If you are a parent, and your grown son or daughter is still at home, this is for you too. I do not think either of you should be waved off as “just those people.” This is becoming an American reality, coast to coast, not a verdict on anyone’s character.

In 2025, 49 percent of U.S. adults under 30 lived with a parent, up from 37 percent in 2019, according to the Federal Reserve’s survey of household well-being, issued in May 2026. Surveys define “living with a parent” in their own way, but the rise is large, and it is national. ([Federal Reserve, May 2026](https://www.federalreserve.gov/publications/2026-economic-well-being-of-us-households-in-2025-living-arrangements-care-work.htm))

People are also marrying later. In 2026, the Census Bureau’s estimate of the median age at first marriage was 30.5 for men and 28.6 for women. A median is a midpoint, not a deadline. In 1976, those figures were 23.8 and 21.3. ([U.S. Census Bureau, November 17, 2026](https://www.census.gov/newsroom/press-releases/2026/new-estimates-on-families-and-living-arrangements.html))

In August 2026, an Axios–Generation Lab poll of adults 18 to 34 found that 96 percent were concerned about the cost of rent, groceries, gas, or utilities, and 48 percent rated the national economy as “poor.” Most of those asked said a job search would be very difficult or somewhat difficult. Twenty-seven percent said they, or someone they know, had lost a job because an employer replaced them with AI. That last number is what people *believe*, not a layoff count. The same report noted that research suggests the actual share of job losses from AI is smaller. ([Axios, August 13, 2026](https://www.axios.com/2026/08/13/youth-poll-thumbs-down-on-everything))

These figures do not explain every household. They are wide enough that we should stop treating this as a niche, or as a private embarrassment.

I will use a composite here, drawn from more than one person I know, and I will not use names. Someone has worked and saved for ten years, with six figures in the bank, and a first home is still out of reach where they live. I am not going to tell that person what to do with savings or whether to buy a house. Delayed starts are not always a story about a lack of effort.

If you are getting started, or starting again, you do not have to apologize for the pace of your life. A later start is still a start. If you are living with a parent, you can treat that as a season, not as a secret.

If you are the parent, and they are still at home, you are not the only household in this position. That does not make you a failure as a parent, or them a failure as an adult. Shame is a poor roommate. You do not have to fix the job market to be a steady presence.

I am not blaming one generation, telling you how to vote, or offering financial or housing advice. Launching later is common enough to tell the truth about, and the people inside it deserve to be spoken to with care.

If it would help to look at one piece of work clearly, the Readiness Map is a short, free, printable worksheet. It takes about 20 to 30 minutes, does not create a membership, and is not required. It is here if you want it: [Readiness Map](https://beaconmomentum.com/readiness-map).

This is what we're here for: to support the communities that need it to reach their goals, even if the American dream no longer looks the way it did when I was a boy.

## Looking toward 2027

I cannot promise what 2027 will be. I can say why I intend for Beacon to still be here, and to keep growing in support of the people we serve.

Unnecessary expenses have been cleaned out, and Beacon now runs a lean home lab — a lean lab that lets one person do work that once took a small team. In 2026, that work includes 127 published editorial pieces (117 Signal letters, 9 Field Notes, and 1 Labs page) as of December 6; 26 inbox video reviews from December 5–6 alone (4 on December 5 and 22 in the December 6 batch); seven books in the current Porch Light Library set — Storm, Turn the Page, It’s the Little Things, Decisive Action, Digital Focus, Circle of Influence, and Volume 7, The Work You Still Carry; and three songs prepared for the founding-year music, *The Light Kept Traveling* — Where the Light Finds You, The Light Kept Traveling, and Porch Light — which come out on Spotify and Apple Music on December 23.

We work from a home lab we can explain, at a cost we can see. That is a low, honest place to stand when the names on the models change. Portability is not a slogan here. It is the habit of keeping our files, our methods, and our judgment in a form we can move. Cost is the scoreboard, in the lab and in the letters: if a tool is clever and quietly expensive, it is not a bargain, and we will say so.

The work is service. It grew out of years of walking with people in transition, including the work of GraceHouse Transitional Ministries in Durham. I don't claim a formula. I claim that when people are given dignity, a plain path, and someone who stays, they can rebuild.

The Porch Light Library is written for the hours when someone is starting over. The Watch is a year of steady practice beside others who are doing the same. Both grew out of Durham.

The music belongs to that same porch: songs for people who are between one life and the next. The founding-year songs come out on Spotify and Apple Music on December 23. I intend to keep writing and releasing that work in the year ahead.

You are not powerless. You may be tired, and you may be starting late. Neither one is the same thing.

Plain talk is a kindness. We will say what a thing is, the long way if it needs it.

The children coming up deserve to look ahead and hope. We build for them, one board at a time, the way you build a porch.

Connected, never pushed. Take what helps and leave the rest. There is no countdown here. We keep the light. You steer.

If you are in transition — a new tool, a new job, a new season of life — you do not need a countdown. You need a few habits that still work when the names on the models change: keep your files; write down how you work; check the claim; sign off yourself; watch what it costs.

That is the work I intend to keep doing from this lab in 2027. We hope to reach profitability in the first quarter of 2027. That is a hope I will work toward, not a result I can promise, and not an invitation to invest, but if you believe in our vision and find our approach and products useful, then please join us. We welcome your support and the means to serve this community. It's why we're here.

I am glad you read this far.

The Keeper's Log comes each month to members of The Watch, with a note just for members. There is not a public sign-up for it today. If you would like to be told when a free public edition opens, you can write to [outreach@beaconmomentum.com](mailto:outreach@beaconmomentum.com). That is an intention, not a date I can promise.

**How to reach us**

- Mail from Beacon comes from [outreach@beaconmomentum.com](mailto:outreach@beaconmomentum.com). If you see that address, it is us. You can reply to it, and a person reads it.
- For help with anything you have joined or bought, write to [support@beaconmomentum.com](mailto:support@beaconmomentum.com).
- To reach me directly, write to [bob@beaconlabs.ai](mailto:bob@beaconlabs.ai).
- For billing or other administrative questions, write to [admin@beaconmomentum.com](mailto:admin@beaconmomentum.com).

At the close of this founding year, here is what is offered, as it stands:

The founding-year price for The Watch is $497 a year, through December 31, 2026. From January 1, 2027, new enrollment is $997. Founding members who stay continuously active and paid keep the $497 renewal. [The Watch](https://beaconmomentum.com/the-watch)

The Signal Check is free. [Signal Check](https://beaconlabs.ai/signal-check)

The Signal Check Working Session is $197 until 12:01 AM ET December 12, 2026, then $297. All of that work is in writing; there are no sales calls. [Signal Check Working Session](https://beaconlabs.ai/working-session/)

The Readiness Map is a free printable, and it does not require joining a list or a program. [Readiness Map](https://beaconmomentum.com/readiness-map)

The Porch Light Library founding-year digital package is $99 for seven books, digital only, through December 31, 2026, at 11:59 PM Eastern. Volume 7 is The Work You Still Carry. The songs come out on Spotify and Apple Music on December 23. Print is separate, when print is offered: $27.95 per volume for volumes 2–6, $33.95 for Storm Navigator's Guide, $165 for the Volumes 1–6 print set, and $189 for the seven-book print set. [Porch Light founding-year package](https://digitalgrandpa.org/founding-year)

The 90-Day Operator Engagement is $15,000 per 90 days, or $6,000 a month, on founding terms for a January start. It is by inquiry only. [Beacon Labs](https://beaconlabs.ai/)

We also teach a beginner class in basic coding and sustainable investing, for people who are restarting and want to learn the tools. It is education, not a promise of returns, and it is not financial advice. [Beacon Trading](https://beacontrading.ai/)

Bob Burr  
From the home lab in Cheshire, Massachusetts  

Beacon Momentum LLC, Sheridan, Wyoming
