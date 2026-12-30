import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  activeWebinarOverlayCue,
  webinarOverlaysFor,
  type WebinarOverlayCue,
} from "@shared/watchWebinarOverlays";

/**
 * Wraps a webinar <video> and lays clickable links over the URLs painted into
 * the recording while their slide is on screen. Links are real anchors, so they
 * are keyboard reachable and open in the same tab. The link text is the visible
 * URL, drawn transparently so the painted URL stays readable; keyboard focus
 * draws a visible outline. No analytics events are sent from the overlays.
 */
export default function WebinarPlayerWithOverlays({
  lang,
  enabled = true,
  children,
}: {
  lang: "en" | "es";
  /** False for the English fallback player on the Spanish page. */
  enabled?: boolean;
  children: ReactNode;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [cue, setCue] = useState<WebinarOverlayCue | null>(null);
  const [videoBox, setVideoBox] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !enabled) {
      setCue(null);
      return;
    }
    const video = wrap.querySelector("video");
    if (!video) return;
    const cues = webinarOverlaysFor(lang);

    const update = () => {
      const next = activeWebinarOverlayCue(cues, video.currentTime);
      setCue((prev) => (prev?.id === next?.id ? prev : next));
      if (video.videoWidth && video.videoHeight) {
        setVideoBox((prev) =>
          prev && prev.width === video.videoWidth && prev.height === video.videoHeight
            ? prev
            : { width: video.videoWidth, height: video.videoHeight },
        );
      }
    };
    const events = ["timeupdate", "seeked", "seeking", "loadedmetadata", "play", "pause", "ended", "emptied"];
    events.forEach((name) => video.addEventListener(name, update));
    update();
    return () => events.forEach((name) => video.removeEventListener(name, update));
  }, [lang, enabled]);

  // Match the overlay layer to the picture, not the element, in case of letterboxing.
  const layerStyle: CSSProperties = { position: "absolute", inset: 0, pointerEvents: "none" };

  return (
    <div ref={wrapRef} style={{ position: "relative" }} data-webinar-player={lang}>
      {children}
      {cue && lang === "es" && (
        <nav
          aria-label="Enlaces que aparecen en el video"
          lang="es"
          data-testid="webinar-overlays"
          data-cue={cue.id}
          data-video={videoBox ? videoBox.width + "x" + videoBox.height : undefined}
          style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.75rem" }}
        >
          {cue.links.map((link) => (
            <a
              key={link.id}
              href={link.href}
              aria-label={link.label}
              className="webinar-overlay-link webinar-overlay-link-below"
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: "44px",
                maxWidth: "100%",
                padding: "0.5rem 0.75rem",
                border: "1px solid rgba(212,169,77,0.6)",
                borderRadius: "4px",
                color: "#D4A94D",
                textDecoration: "underline",
                overflowWrap: "anywhere",
                outlineOffset: "2px",
                fontSize: "0.9rem",
              }}
            >
              {link.text}
            </a>
          ))}
        </nav>
      )}
      {cue && lang !== "es" && (
        <div style={layerStyle} data-testid="webinar-overlays" data-cue={cue.id} data-video={videoBox ? `${videoBox.width}x${videoBox.height}` : undefined}>
          <nav
            aria-label={lang === "es" ? "Enlaces que aparecen en el video" : "Links shown in the video"}
            lang={lang}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            {cue.links.map((link) => (
              <a
                key={link.id}
                href={link.href}
                aria-label={link.label}
                className="webinar-overlay-link"
                style={{
                  position: "absolute",
                  left: `${link.left}%`,
                  top: `${link.top}%`,
                  width: `${link.width}%`,
                  height: `${link.height}%`,
                  pointerEvents: "auto",
                  color: "transparent",
                  textDecoration: "none",
                  cursor: "pointer",
                  borderRadius: "4px",
                  outlineOffset: "2px",
                }}
              >
                <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}>
                  {link.text}
                </span>
              </a>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}
