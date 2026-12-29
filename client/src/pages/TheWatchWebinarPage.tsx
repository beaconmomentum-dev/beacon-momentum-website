/**
 * Public Watch webinar page. The recording is loaded from a configured URL;
 * the video file is not in the repo.
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import BeaconRouteLockup from "@/components/BeaconRouteLockup";
import SharedFooter from "@/components/SharedFooter";
import { usePageMeta } from "@/hooks/usePageMeta";
import { trpc } from "@/lib/trpc";
import {
  captureWatchPartnerRefFromLocation,
  forgetWatchPartnerRef,
  readWatchPartnerRefFromLocation,
  rememberWatchPartnerRef,
} from "@/lib/watchPartnerRef";
import { partnerIntroductionLine } from "@shared/homeLab";
import {
  trackWatchWebinarFunnelEvent,
  WATCH_WEBINAR_FUNNEL_EVENTS,
} from "@/lib/watchWebinarFunnel";
import {
  WATCH_WEBINAR_ANNUAL_LINE,
  WATCH_WEBINAR_DFY_LINE,
  WATCH_WEBINAR_FOLLOW_THROUGH_LINE,
  WATCH_WEBINAR_PAYMENT_LINE,
} from "@shared/watchWebinarOffer";
import SpanishCommunityCommitment from "@/components/SpanishCommunityCommitment";

const C = {
  deep: "#071523",
  water: "#0D263B",
  amber: "#D4A94D",
  cream: "#F7F1E5",
  mist: "rgba(247,241,229,0.72)",
  line: "rgba(212,169,77,0.28)",
};

const APPROVED_THUMBNAIL = "/images/the-watch-webinar/what-do-you-do-now-1280x720.jpg";

export default function TheWatchWebinarPage() {
  usePageMeta({
    title: "The Watch Webinar",
    description: "Watch the approved Beacon Momentum webinar, then enroll in The Watch annual membership at $997 for the year. Beacon is committed to serving its community in English and Spanish.",
    url: "/the-watch/webinar",
  });

  const config = trpc.watchWebinarCheckout.publicConfig.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });
  const videoUrl = config.data?.videoUrl;
  const thumbnailUrl = config.data?.thumbnailUrl || APPROVED_THUMBNAIL;
  // Leave captions off unless a packaged-cut caption file is configured.
  // Draft 5 captions match the unpackaged cut and would need a +5s shift.
  const captionsUrl = config.data?.captionsUrl;
  const noteReferral = trpc.watchAffiliate.noteReferral.useMutation();
  const [partnerName, setPartnerName] = useState<string | null>(null);
  const [partnerCode, setPartnerCode] = useState<string | null>(null);

  useEffect(() => {
    const stored = captureWatchPartnerRefFromLocation() ?? undefined;
    const urlCode = readWatchPartnerRefFromLocation() ?? undefined;
    const requested = stored ?? urlCode;
    setPartnerCode(requested ?? null);
    const applyCapture = (result: { captured: boolean; code: string | null; partnerName: string | null }) => {
      if (result.captured && result.code) {
        rememberWatchPartnerRef(result.code);
        setPartnerCode(result.code);
        setPartnerName(result.partnerName);
        return true;
      }
      return false;
    };
    noteReferral.mutate(
      { code: requested },
      {
        onSuccess: (result) => {
          if (applyCapture(result)) return;
          forgetWatchPartnerRef();
          if (urlCode && urlCode !== requested) {
            noteReferral.mutate(
              { code: urlCode },
              {
                onSuccess: (next) => {
                  if (applyCapture(next)) return;
                  setPartnerCode(null);
                  setPartnerName(null);
                },
              },
            );
            return;
          }
          setPartnerCode(null);
          setPartnerName(null);
        },
      },
    );
    // First partner wins. A later render must not replace that click.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const offerRef = useRef<HTMLElement | null>(null);
  const pageLoadSent = useRef(false);
  const videoStarted = useRef(false);
  const videoCompleted = useRef(false);
  const offerReached = useRef(false);

  useEffect(() => {
    if (pageLoadSent.current) return;
    pageLoadSent.current = true;
    trackWatchWebinarFunnelEvent(WATCH_WEBINAR_FUNNEL_EVENTS.pageLoad);
  }, []);

  useEffect(() => {
    // Native video reports completion. Record offer reach only when the
    // recording URL is missing and the player cannot report an ended event.
    if (config.isLoading || videoUrl || offerReached.current) return;
    const offer = offerRef.current;
    if (!offer) return;

    const markOfferReached = () => {
      if (offerReached.current) return;
      offerReached.current = true;
      trackWatchWebinarFunnelEvent(WATCH_WEBINAR_FUNNEL_EVENTS.offerReach);
    };

    if (typeof IntersectionObserver === "undefined") {
      markOfferReached();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          markOfferReached();
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(offer);
    return () => observer.disconnect();
  }, [config.isLoading, videoUrl]);

  return (
    <main id="main-content" style={{ minHeight: "100vh", background: C.deep, color: C.cream, fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
      <header style={{ borderBottom: `1px solid ${C.line}`, background: "rgba(7,21,35,0.96)" }}>
        <div className="container" style={{ minHeight: "76px", display: "flex", alignItems: "center" }}>
          <BeaconRouteLockup descriptor="The Watch · Webinar" href="/the-watch" textColor={C.cream} mutedColor={C.mist} compact />
        </div>
      </header>

      <article className="container" style={{ maxWidth: "860px", padding: "clamp(2.5rem, 6vw, 4.5rem) 1.25rem 3rem" }}>
        <p style={{ margin: 0, color: C.amber, letterSpacing: "0.14em", textTransform: "uppercase", fontSize: "0.75rem", fontWeight: 700 }}>
          Beacon Momentum webinar
        </p>
        <h1 style={{ margin: "0.8rem 0 0", fontFamily: "Georgia, serif", fontSize: "clamp(2.2rem, 5vw, 3.4rem)", lineHeight: 1.08, fontWeight: 500 }}>
          The Watch webinar
        </h1>
        <p style={{ margin: "1rem 0 0", color: C.mist, fontSize: "1.08rem", lineHeight: 1.7 }}>
          Become a Watch member at $997 for the year.
        </p>
        <SpanishCommunityCommitment id="webinar-english-and-spanish" tone="webinar" variant="webinar" />
        {partnerName && (
          <p style={{ margin: "0.85rem 0 0", color: C.amber, lineHeight: 1.6 }}>{partnerIntroductionLine(partnerName)}</p>
        )}

        <div style={{ background: "#041019", border: `1px solid ${C.line}`, padding: "1rem", marginTop: "1.75rem" }}>
          {videoUrl ? (
            <video
              controls
              playsInline
              preload="metadata"
              poster={thumbnailUrl}
              style={{ width: "100%", background: "#000" }}
              {...(captionsUrl ? { crossOrigin: "anonymous" as const } : {})}
              onPlay={() => {
                if (videoStarted.current) return;
                videoStarted.current = true;
                trackWatchWebinarFunnelEvent(WATCH_WEBINAR_FUNNEL_EVENTS.videoStart);
              }}
              onEnded={() => {
                if (videoCompleted.current) return;
                videoCompleted.current = true;
                trackWatchWebinarFunnelEvent(WATCH_WEBINAR_FUNNEL_EVENTS.videoComplete);
              }}
            >
              <source src={videoUrl} type={videoUrl.toLowerCase().includes(".mp4") ? "video/mp4" : undefined} />
              {captionsUrl && <track kind="captions" srcLang="en" label="English" src={captionsUrl} default />}
              Your browser does not support embedded video.{" "}
              <a href={videoUrl} style={{ color: C.amber }}>
                Open the webinar recording
              </a>
            </video>
          ) : (
            <div>
              <img
                src={thumbnailUrl}
                alt="What do you do now? Build a home lab and an operating business with AI"
                style={{ width: "100%", display: "block", background: "#000" }}
              />
            </div>
          )}
        </div>

        <section ref={offerRef} style={{ marginTop: "2rem", padding: "1.25rem", background: C.water, border: `1px solid ${C.line}` }}>
          <h2 style={{ margin: 0, fontSize: "1.25rem" }}>Join The Watch</h2>
          <p style={{ color: C.mist, lineHeight: 1.65 }}>
            Watch membership is $997 for the year. Optional DIY Home Lab is a total of $1,497. Optional DIY Home Lab and building agents securely is a total of $1,997. Choose one upgrade, or none. The two upgrades do not stack.
          </p>
          <p style={{ color: C.mist, lineHeight: 1.65 }}>{WATCH_WEBINAR_DFY_LINE}</p>
          <Link
            href={partnerCode ? `/the-watch/webinar-checkout?ref=${encodeURIComponent(partnerCode)}` : "/the-watch/webinar-checkout"}
            style={{
              display: "inline-flex",
              alignItems: "center",
              minHeight: "44px",
              marginTop: "0.5rem",
              background: C.amber,
              color: C.deep,
              padding: "0.85rem 1.15rem",
              textDecoration: "none",
              fontWeight: 800,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              fontSize: "0.78rem",
            }}
          >
            Continue to webinar enrollment
          </Link>
        </section>

        <p style={{ fontWeight: 700, margin: "1.75rem 0 0.75rem" }}>{WATCH_WEBINAR_PAYMENT_LINE}</p>
        <p style={{ color: C.mist, fontSize: "0.92rem", lineHeight: 1.6 }}>{WATCH_WEBINAR_ANNUAL_LINE}</p>
        <p style={{ color: C.mist, fontSize: "0.92rem", lineHeight: 1.6 }}>{WATCH_WEBINAR_FOLLOW_THROUGH_LINE}</p>
      </article>
      <SharedFooter />
    </main>
  );
}
