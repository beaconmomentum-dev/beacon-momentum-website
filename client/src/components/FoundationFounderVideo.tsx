import { useEffect, useRef, useState } from "react";

// The approved recording has burned-in captions. The optional track is off by default.
// Overlay coordinates are from the approved 1920 x 1080 recording.
const percent = (value: number, total: number) => `${(value / total) * 100}%`;

export default function FoundationFounderVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [linkVisible, setLinkVisible] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let frame = 0;
    const update = () => {
      const time = video.currentTime;
      setLinkVisible(time >= 61.2 && time < 71.25);
    };
    const tick = () => {
      update();
      frame = video.paused || video.ended ? 0 : requestAnimationFrame(tick);
    };
    const start = () => {
      update();
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      update();
    };
    const events = ["timeupdate", "seeked", "seeking", "loadedmetadata"];
    events.forEach((name) => video.addEventListener(name, update));
    video.addEventListener("play", start);
    video.addEventListener("playing", start);
    video.addEventListener("pause", stop);
    video.addEventListener("ended", stop);
    video.addEventListener("emptied", stop);
    for (const track of Array.from(video.textTracks)) {
      track.mode = "disabled";
    }
    update();
    return () => {
      if (frame) cancelAnimationFrame(frame);
      events.forEach((name) => video.removeEventListener(name, update));
      video.removeEventListener("play", start);
      video.removeEventListener("playing", start);
      video.removeEventListener("pause", stop);
      video.removeEventListener("ended", stop);
      video.removeEventListener("emptied", stop);
    };
  }, []);

  return (
    <figure style={{ margin: "2.5rem 0 0", minWidth: 0 }}>
      <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9", background: "#0b1624", lineHeight: 0 }}>
        <video
          ref={videoRef}
          data-testid="foundation-founder-video"
          controls
          playsInline
          preload="metadata"
          width={1920}
          height={1080}
          poster="/media/foundation/founder-video-poster.jpg"
          aria-label="A note from the founder, Bob Burr"
          style={{ display: "block", width: "100%", height: "100%", objectFit: "contain", border: 0 }}
        >
          <source src="/media/foundation/founder-video.mp4" type="video/mp4" />
          <track kind="captions" src="/media/foundation/founder-video.vtt" srcLang="en" label="English" />
          Your browser does not support embedded video.{" "}
          <a href="/media/foundation/founder-video.mp4">Watch the founder video</a>
        </video>
        <a
          data-testid="foundation-founder-video-link"
          href="https://beaconmomentum.com/the-watch/webinar"
          aria-label="Watch the free Watch webinar at beaconmomentum.com/the-watch/webinar"
          className="foundation-video-link"
          hidden={!linkVisible}
          style={{
            position: "absolute",
            left: percent(90, 1920),
            top: percent(438, 1080),
            width: percent(774, 1920),
            height: percent(115, 1080),
            borderRadius: "4px",
            cursor: "pointer",
            zIndex: 1,
          }}
        />
      </div>
      <figcaption style={{ marginTop: "0.9rem", color: "rgba(250,248,244,0.76)", fontFamily: "'Lora', Georgia, serif", fontSize: "0.9rem", lineHeight: 1.6 }}>
        1 minute 13 seconds, with English captions.{" "}
        <a href="/the-watch/webinar" style={{ color: "var(--beacon-amber-light)", textDecoration: "underline" }}>Watch the free Watch webinar</a>
      </figcaption>
      <style>{`.foundation-video-link:focus-visible{outline:3px solid #FAF8F4;outline-offset:2px;} .foundation-video-link[hidden]{display:none!important;}`}</style>
    </figure>
  );
}
