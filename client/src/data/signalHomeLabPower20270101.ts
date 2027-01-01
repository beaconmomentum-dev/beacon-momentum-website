/**
 * Beacon Signal, January 1, 2027: "When the Power Goes Out: A Practical Plan for Your Home Lab".
 * Route: /signal/home-lab-power-outage
 * Approved by Bob Burr for recording and publishing (January 1, 2027, 12:19 PM ET). English only.
 * Hero image supplied by Beacon Studio (checked: no text, logos, or claims).
 * Narration supplied by Beacon Studio uses Bob Burr's cloned voice, with captions and transcript.
 */

const HERO = "/images/editorial/hero-home-lab-power-outage-16x9.webp";

const BASE = {
  id: "home-lab-power-outage",
  title: "When the Power Goes Out: A Practical Plan for Your Home Lab",
  excerpt:
    "A battery backup, a few files saved for offline use, and a copy of your work stored somewhere else will carry most home labs through a power outage.",
  category: "Beacon Life",
  date: "January 1, 2027",
  readTime: "6 min",
  pillar: "Life",
  pillarColor: "#2A7F6F",
  featured: true,
  heroImageAlt:
    "A small navy home server rack and two mini PCs, with a battery backup and glowing amber lights, beside a window showing ice-covered tree branches during a winter storm.",
} as const;

export const SIGNAL_HOME_LAB_POWER_2027_01_01_CONTENT = [
  {
    ...BASE,
    heroImage: HERO,
    audioSrc: "/audio/signal/home-lab-power-outage.mp3",
    transcriptSrc: "/audio/signal/transcripts/home-lab-power-outage.txt",
    captionSrc: "/audio/signal/captions/home-lab-power-outage.vtt",
    audioDisclosure: "AI-generated narration in a clone of Bob Burr's voice.",
    body: `
<p><strong>A battery backup, a few files saved for offline use, and a copy of your work stored somewhere else will carry most home labs through a power outage.</strong></p>
<p>A private home lab may hold client files, family records, and local AI models on a small server or computer, with a network storage device (NAS) holding the files. Here is how to prepare for outages of different lengths.</p>
<h2>1. Why the Power Goes Out</h2>
<p>The sun occasionally sends out bursts of solar material that disturb Earth's magnetic field. During the Carrington Event of September 1859, one such disturbance disrupted telegraph lines in Europe and North America. <sup><a href="#source-1">1</a></sup> In March 1989, a geomagnetic storm shut down Hydro-Québec's power grid in about 90 seconds, and more than six million people were without power for nine hours. <sup><a href="#source-1">1</a></sup> <sup><a href="#source-2">2</a></sup> On July 23, 2012, another powerful solar eruption crossed Earth's orbit and missed our planet. <sup><a href="#source-3">3</a></sup> In May 2024, the Gannon storm spread auroras to places where they are rarely seen, and NASA reported that it caused no catastrophic damage. <sup><a href="#source-4">4</a></sup> <sup><a href="#source-5">5</a></sup></p>
<p>Power outages from solar storms are uncommon. More familiar causes are winter storms, ice, hurricanes, extreme heat, and failed equipment. <sup><a href="#source-6">6</a></sup> <sup><a href="#source-7">7</a></sup> <sup><a href="#source-8">8</a></sup> <sup><a href="#source-9">9</a></sup> In New England, ice storms and nor'easters are the usual ones to plan for. Ice and wind bring down trees and power lines. <sup><a href="#source-8">8</a></sup> <sup><a href="#source-10">10</a></sup> <sup><a href="#source-11">11</a></sup></p>
<h2>2. Minutes to Hours: Shut Down Safely</h2>
<p>An uninterruptible power supply (UPS) is a battery that keeps your equipment running for a short time when the power fails, so you can save your work and shut down cleanly.</p>
<ol>
<li><strong>Size it to your gear.</strong> Use a plug-in power meter to measure the watts used by your computer or server, your NAS, and your router. Choose a UPS rated above that total, with room to spare, and check its runtime chart to confirm there is enough time to shut down.</li>
<li><strong>Set up automatic shutdown.</strong> Connect the UPS to your computer or NAS with its USB data cable, then turn on automatic shutdown in your operating system's or NAS's settings. If one UPS serves several machines, the free software Network UPS Tools can monitor it for all of them. <sup><a href="#source-12">12</a></sup> Run one test while you are there to watch.</li>
<li><strong>Add surge protection.</strong> Use a UPS with built-in surge protection, or a surge protector for other equipment. Power can return with brief surges or spikes; a plain power strip does not necessarily protect against them. <sup><a href="#source-13">13</a></sup></li>
</ol>
<h2>3. A Day or More: Work With What You Have</h2>
<p>When a storm is forecast, charge your phone, a small laptop, and a couple of portable power banks. During an outage, use battery saver and dim the screen. A car charger helps too.</p>
<p>If your devices still have power, local AI models that are already downloaded will keep working without internet, as will documents saved on the device itself. If your router also has power, your home devices can still reach each other over the local network.</p>
<p>Cloud AI tools, cloud-only files, and file syncing need an internet connection. Mobile service may also fail in a wide outage. Before a storm, save needed documents locally and try your local model once with the internet disconnected.</p>
<p>A portable battery power station or a generator can give you more time. Both are optional.</p>
<p><strong>If you use a fuel-powered generator, keep it outdoors.</strong> It produces carbon monoxide, a poisonous gas you cannot see or smell. Never run one inside a home or garage, even with doors and windows open. Place it at least 20 feet from the house, with the exhaust facing away, and use carbon monoxide alarms with battery backup. <sup><a href="#source-14">14</a></sup></p>
<h2>4. A Week or Longer: Protect Your Files</h2>
<p>Follow the 3-2-1 backup rule: keep <strong>3 copies</strong> of important files, on <strong>2 different kinds of storage</strong>, with <strong>1 copy offsite</strong>. <sup><a href="#source-15">15</a></sup> For example, your working files can be on your computer, a backup on an external drive, and another backup in cloud storage or on a drive kept elsewhere.</p>
<p>If a storm, a burst pipe, or an electrical surge damages everything in one room, an offsite copy keeps your work recoverable. You will need internet to reach cloud storage, so keep a local backup too. Beacon's own lab keeps local copies plus an offsite copy. Syncing alone is not a backup, because a deletion or a damaged file can sync to your other devices.</p>
<p>Print a recovery sheet and store it securely. Include account recovery information, encryption recovery keys, key contacts such as your electric utility and internet provider, and the steps for shutting down and restarting your system.</p>
<p>Every few months, restore a few files from a backup and open them. A backup is only useful if you can get your files back.</p>
<p>Sign up for email alerts from <a href="https://www.swpc.noaa.gov/content/subscription-services" target="_blank" rel="noreferrer">NOAA's Space Weather Prediction Center</a> and for outage alerts through your account with your local electric utility. <sup><a href="#source-16">16</a></sup></p>
<p><strong>What to do this week</strong></p>
<ol>
<li>List your home lab equipment and how much power each piece uses.</li>
<li>Check your UPS settings and run one supervised shutdown test.</li>
<li>Download essential documents and confirm your local AI model works offline.</li>
<li>Charge your power banks, and restore a file from each backup to test it.</li>
<li>Print your recovery sheet, and sign up for space weather and utility alerts.</li>
</ol>
<h2>About Beacon Momentum</h2>
<p>If you are walking through a season of transition, rethinking your work, starting over, or trying to make sense of new tools without losing your footing, that is why we built Beacon Momentum.</p>
<p>We write and teach in plain language, with no hype, no pressure, and no fear-selling. Our focus is helping you use today's tools with clear judgment, so you have more time and dignity for what is truly of value: your family, your experience, and the people you serve.</p>
<p>If this brief spoke to where you are today, you can learn more about Beacon and what we do, at your own pace, at <a href="https://beaconmomentum.com" target="_blank" rel="noreferrer">beaconmomentum.com</a>.</p>
<h2>Sources</h2>
<p>This brief is general educational information. Follow your equipment manufacturer's instructions and your local authorities' guidance during an outage.</p>
<ol class="beacon-source-list">
<li id="source-1">North American Electric Reliability Corporation (NERC), <a href="https://www.nerc.com/globalassets/programs/rapa/ra/2012gmd.pdf" target="_blank" rel="noreferrer">2012 Special Reliability Assessment Interim Report: Effects of Geomagnetic Disturbances on the Bulk Power System</a></li>
<li id="source-2">NOAA Space Weather Prediction Center, <a href="https://www.swpc.noaa.gov/sites/default/files/images/u33/swx_booklet.pdf" target="_blank" rel="noreferrer">Space Weather: Storms from the Sun</a></li>
<li id="source-3">NASA, <a href="https://science.nasa.gov/science-research/planetary-science/23jul_superstorm/" target="_blank" rel="noreferrer">Near Miss: The Solar Superstorm of July 2012</a></li>
<li id="source-4">NOAA National Environmental Satellite, Data, and Information Service, <a href="https://www.nesdis.noaa.gov/news/northern-lights-over-the-north-pole" target="_blank" rel="noreferrer">Northern Lights From Over the North Pole</a></li>
<li id="source-5">NASA Scientific Visualization Studio, <a href="https://svs.gsfc.nasa.gov/14835/" target="_blank" rel="noreferrer">What Happened During the Biggest Geomagnetic Storm in Over 20 Years</a>, and NASA Community Coordinated Modeling Center, <a href="https://ccmc.gsfc.nasa.gov/TP/2024-05-TP-02/" target="_blank" rel="noreferrer">May 2024 Storm</a></li>
<li id="source-6">U.S. Energy Information Administration, <a href="https://www.eia.gov/todayinenergy/detail.php?id=66744" target="_blank" rel="noreferrer">Hurricanes in 2024 led to the most hours without power in the United States in 10 years</a></li>
<li id="source-7">Congressional Research Service, <a href="https://www.congress.gov/crs_external_products/R/PDF/R42696/R42696.4.pdf" target="_blank" rel="noreferrer">Weather-Related Power Outages and Electric System Resiliency</a></li>
<li id="source-8">Ready.gov, <a href="https://www.ready.gov/winter-weather" target="_blank" rel="noreferrer">Winter Weather</a>, and National Weather Service, <a href="https://www.weather.gov/lsx/winterweathersafety" target="_blank" rel="noreferrer">Winter Weather Safety</a></li>
<li id="source-9">U.S. Energy Information Administration, <a href="https://www.eia.gov/todayinenergy/detail.php?id=56920" target="_blank" rel="noreferrer">Two-thirds of North America is at risk of energy shortfalls in high summer heat, NERC says</a></li>
<li id="source-10">National Weather Service, <a href="https://www.weather.gov/safety/winter-noreaster" target="_blank" rel="noreferrer">What is a Nor'easter?</a></li>
<li id="source-11">National Weather Service Burlington, <a href="https://www.weather.gov/btv/25th-Anniversary-of-the-Devastating-1998-Ice-Storm-in-the-Northeast" target="_blank" rel="noreferrer">25th Anniversary of the Devastating 1998 Ice Storm in the Northeast</a></li>
<li id="source-12"><a href="https://networkupstools.org/" target="_blank" rel="noreferrer">Network UPS Tools</a></li>
<li id="source-13">Ready.gov, <a href="https://www.ready.gov/power-outages" target="_blank" rel="noreferrer">Power Outages</a></li>
<li id="source-14">U.S. Consumer Product Safety Commission, <a href="https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Carbon-Monoxide-Information-Center" target="_blank" rel="noreferrer">Carbon Monoxide</a></li>
<li id="source-15">Cybersecurity and Infrastructure Security Agency (CISA), <a href="https://www.cisa.gov/audiences/state-local-tribal-and-territorial-government/secure-us-sltt/back-government-data" target="_blank" rel="noreferrer">Back Up Government Data</a></li>
<li id="source-16">NOAA Space Weather Prediction Center, <a href="https://www.swpc.noaa.gov/content/subscription-services" target="_blank" rel="noreferrer">Subscription Services</a></li>
</ol>
    `,
  },
] as const;

export const SIGNAL_HOME_LAB_POWER_2027_01_01_SUMMARIES = SIGNAL_HOME_LAB_POWER_2027_01_01_CONTENT.map(
  ({ body: _body, ...summary }) => ({ ...summary, thumbnail: HERO }),
);
