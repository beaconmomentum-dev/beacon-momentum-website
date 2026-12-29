/**
 * LightSongs: Bob Burr's three original songs, self-hosted on beaconmomentum.com
 * (DigitalOcean, /media/songs/) and played with the native HTML5 <video> player.
 * Dec 20, 2026: replaced the Vimeo iframes, whose player began returning HTTP 401
 * (Vimeo bot check) and tripped the site's report-only CSP frame-src.
 * preload="metadata" loads only the header, so each player is ready without
 * downloading the full film; byte-range streaming serves the rest on play.
 */
const SONGS = [
  { part: "Part 1", file: "where-the-light-finds-you", title: "Where the Light Finds You", length: "6:05", href: "https://vimeo.com/digitalgrandpa/wherethelightfindsyou" },
  { part: "Part 2", file: "porch-light", title: "Porch Light", length: "5:29", href: "https://vimeo.com/digitalgrandpa/porchlight" },
  { part: "Part 3", file: "the-light-kept-traveling", title: "The Light Kept Traveling", length: "5:17", href: "https://vimeo.com/digitalgrandpa/thelightkepttraveling" },
];

export default function LightSongs({ heading, dark = false, lang = "en" }: { heading?: string; dark?: boolean; lang?: "en" | "es" }) {
  const es = lang === "es";
  const resolvedHeading = heading ?? (es ? "De dónde viene la luz" : "Where the light comes from");
  const ink = dark ? "var(--beacon-parchment)" : "var(--beacon-charcoal)";
  const muted = dark ? "rgba(245,243,236,.72)" : "rgba(22,36,51,.72)";
  return (
    <section aria-labelledby="light-songs-heading" className="light-songs" style={{ color: ink }}>
      <div className="container" style={{ maxWidth: 1100 }}>
        <p className="home-eyebrow">{es ? "Nuestra historia" : "Our story"}</p>
        <h2 id="light-songs-heading" style={{ fontSize: "clamp(2rem,4vw,3rem)", lineHeight: 1.08, margin: "0.6rem 0 0" }}>{resolvedHeading}</h2>
        <p style={{ color: muted, fontSize: "1.05rem", lineHeight: 1.75, margin: "1.1rem 0 0", maxWidth: 680 }}>
          {es ? "Tres canciones originales de mi propia vida, sobre el camino que me llevó a escribir como Digital Grandpa y a servir a través de Beacon Momentum." : "Three original songs from my own life, about the road that led me to write as Digital Grandpa and to serve through Beacon Momentum."}
        </p>
        <div className="light-songs-grid">
          {SONGS.map((s) => (
            <figure key={s.file} style={{ margin: 0 }}>
              <div style={{ aspectRatio: "16 / 9", background: "#0d1a26", border: "1px solid rgba(127,127,127,.25)", overflow: "hidden" }}>
                <video
                  className="light-song-video"
                  controls
                  playsInline
                  preload="metadata"
                  poster={`/media/songs/${s.file}.jpg`}
                  width={1280}
                  height={720}
                  style={{ border: 0, display: "block", height: "100%", width: "100%", objectFit: "contain", background: "#0d1a26" }}
                  aria-label={`${s.part}: ${s.title}, an original song by Bob Burr`}
                >
                  <source src={`/media/songs/${s.file}.mp4`} type="video/mp4" />
                  {es ? "Su navegador no admite video integrado." : "Your browser does not support embedded video."}{" "}
                  <a href={`/media/songs/${s.file}.mp4`}>Watch {s.title}</a>
                </video>
              </div>
              <figcaption style={{ fontFamily: "var(--beacon-ui)", fontSize: ".85rem", marginTop: ".7rem" }}>
                <span style={{ color: muted, display: "block", fontSize: ".72rem", letterSpacing: ".12em", textTransform: "uppercase" }}>{s.part}</span>
                <a href={s.href} rel="noopener noreferrer" style={{ color: ink, fontWeight: 700 }} target="_blank">{s.title}</a>
                <span style={{ color: muted }}> · {s.length}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <style>{`.light-songs{padding:clamp(4.5rem,9vw,7rem) 0;}.light-songs-grid{display:grid;gap:1.5rem;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:2.4rem}@media(max-width:820px){.light-songs-grid{grid-template-columns:1fr}}`}</style>
    </section>
  );
}
