/**
 * Public Watch webinar page. The recording is loaded from a configured URL;
 * the video file is not in the repo.
 */
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import NotFound from "@/pages/NotFound";
import WatchLanguageSwitch, {
  useDocumentLanguage,
  useWatchSpanishEnabled,
  watchPathsFor,
} from "@/lib/watchLanguage";
import {
  ES_WEBINAR,
  ES_WEBINAR_FAQ,
} from "@shared/watchWebinarSpanishCopy";
import { WATCH_WEBINAR_ES_METADATA,
  WATCH_WEBINAR_ES_PATH, type WatchLanguage } from "@shared/watchWebinarSpanish";
import { WATCH_WEBINAR_EN_DESCRIPTION } from "@shared/watchWebinarMetadata";
import BeaconRouteLockup from "@/components/BeaconRouteLockup";
import SharedFooter from "@/components/SharedFooter";
import { usePageMeta } from "@/hooks/usePageMeta";
import { trpc } from "@/lib/trpc";
import {
  captureWatchPartnerRefFromLocation,
  forgetWatchPartnerRef,
  getWatchPartnerRef,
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
import WebinarPlayerWithOverlays from "@/components/WebinarPlayerWithOverlays";
import WatchReplayCaptureForm from "@/components/WatchReplayCaptureForm";

const C = {
  deep: "#071523",
  water: "#0D263B",
  amber: "#D4A94D",
  cream: "#F7F1E5",
  mist: "rgba(247,241,229,0.72)",
  line: "rgba(212,169,77,0.28)",
};

const APPROVED_THUMBNAIL = "/images/the-watch-webinar/what-do-you-do-now-1280x720.jpg";
const SPANISH_POSTER = "/images/the-watch-webinar/que-hace-ahora-1280x720.jpg";
const SPANISH_OG_IMAGE = "/images/the-watch-webinar/que-hace-ahora-1920x1080.jpg";
const INDEXABLE_ROBOTS = "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";

// Cache-bust the corrected December 30 Spanish recording and its captions.
function versionSpanishMedia(url: string): string {
  if (url.endsWith("/media/webinar/the-watch-webinar-es.mp4")) return url + "?v=bf48e4b4";
  if (url.endsWith("/media/webinar/the-watch-webinar-es.vtt")) return url + "?v=1df5030e";
  return url;
}

export default function TheWatchWebinarPage() {
  const [location] = useLocation();
  const spanishEnabled = useWatchSpanishEnabled();
  const isSpanishRoute = location.replace(/\/+$/, "") === WATCH_WEBINAR_ES_PATH;
  const lang: WatchLanguage = spanishEnabled && isSpanishRoute ? "es" : "en";
  useDocumentLanguage(lang);

  // ?lang=es on the English address goes to the stable Spanish address.
  useEffect(() => {
    if (!spanishEnabled || isSpanishRoute || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("lang") !== "es") return;
    params.delete("lang");
    const query = params.toString();
    window.location.replace(WATCH_WEBINAR_ES_PATH + (query ? "?" + query : ""));
  }, [spanishEnabled, isSpanishRoute]);

  if (isSpanishRoute && !spanishEnabled) {
    return <NotFound />;
  }
  return <WatchWebinarPageContent lang={lang} spanishEnabled={spanishEnabled} />;
}

function WatchWebinarPageContent({ lang, spanishEnabled }: { lang: WatchLanguage; spanishEnabled: boolean }) {
  const es = lang === "es";
  const paths = watchPathsFor(lang);
  usePageMeta(
    es
      ? {
          title: WATCH_WEBINAR_ES_METADATA.webinar.title,
          description: WATCH_WEBINAR_ES_METADATA.webinar.description,
          url: paths.webinar,
          image: SPANISH_OG_IMAGE,
          robots: INDEXABLE_ROBOTS,
        }
      : {
          title: "The Watch Webinar",
          description: WATCH_WEBINAR_EN_DESCRIPTION,
          url: "/the-watch/webinar",
        },
  );

  const config = trpc.watchWebinarCheckout.publicConfig.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });
  const englishVideoUrl = config.data?.videoUrl;
  const configuredSpanishVideoUrl = (config.data as { spanishVideoUrl?: string | null } | undefined)?.spanishVideoUrl || null;
  const spanishVideoUrl = configuredSpanishVideoUrl ? versionSpanishMedia(configuredSpanishVideoUrl) : null;
  const configuredSpanishCaptionsUrl = (config.data as { spanishCaptionsUrl?: string | null } | undefined)?.spanishCaptionsUrl || undefined;
  const videoUrl = es ? spanishVideoUrl : englishVideoUrl;
  const thumbnailUrl = es
    ? SPANISH_POSTER
    : config.data?.thumbnailUrl || APPROVED_THUMBNAIL;
  // Leave captions off unless a packaged-cut caption file is configured.
  // Draft 5 captions match the unpackaged cut and would need a +5s shift.
  const captionsUrl = es
    ? (configuredSpanishCaptionsUrl ? versionSpanishMedia(configuredSpanishCaptionsUrl) : undefined)
    : config.data?.captionsUrl;
  const noteReferral = trpc.watchAffiliate.noteReferral.useMutation();
  const [partnerName, setPartnerName] = useState<string | null>(null);
  const [partnerCode, setPartnerCode] = useState<string | null>(
    () => getWatchPartnerRef()?.code ?? readWatchPartnerRefFromLocation(),
  );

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
    // On the Spanish page, the English fallback player can still report completion.
    if (config.isLoading || videoUrl || (es && englishVideoUrl) || offerReached.current) return;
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
  }, [config.isLoading, videoUrl, englishVideoUrl, es]);

  return (
    <main id="main-content" style={{ minHeight: "100vh", background: C.deep, color: C.cream, fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
      <header style={{ borderBottom: `1px solid ${C.line}`, background: "rgba(7,21,35,0.96)" }}>
        <div className="container" style={{ minHeight: "76px", display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap", paddingTop: "0.5rem", paddingBottom: "0.5rem" }}>
          <BeaconRouteLockup descriptor={es ? ES_WEBINAR.lockupDescriptor : "The Watch · Webinar"} href={es ? "/es/the-watch" : "/the-watch"} textColor={C.cream} mutedColor={C.mist} compact />
          {spanishEnabled && (
            <div style={{ marginLeft: "auto" }}>
              <WatchLanguageSwitch lang={lang} page="webinar" partnerCode={partnerCode} />
            </div>
          )}
        </div>
      </header>

      <article className="container" style={{ maxWidth: "860px", padding: "clamp(2.5rem, 6vw, 4.5rem) 1.25rem 3rem" }}>
        <p style={{ margin: 0, color: C.amber, letterSpacing: "0.14em", textTransform: "uppercase", fontSize: "0.75rem", fontWeight: 700 }}>
          {es ? ES_WEBINAR.eyebrow : "Beacon Momentum webinar"}
        </p>
        <h1 style={{ margin: "0.8rem 0 0", fontFamily: "Georgia, serif", fontSize: "clamp(2.2rem, 5vw, 3.4rem)", lineHeight: 1.08, fontWeight: 500 }}>
          {es ? ES_WEBINAR.title : "The Watch webinar"}
        </h1>
        <p style={{ margin: "1rem 0 0", color: C.mist, fontSize: "1.08rem", lineHeight: 1.7 }}>
          {es ? ES_WEBINAR.lead : "Become a Watch member at $997 for the year."}
        </p>
        {partnerName && (
          <p style={{ margin: "0.85rem 0 0", color: C.amber, lineHeight: 1.6 }}>{es ? ES_WEBINAR.partnerIntro(partnerName) : partnerIntroductionLine(partnerName)}</p>
        )}

        <div style={{ background: "#041019", border: `1px solid ${C.line}`, padding: "1rem", marginTop: "1.75rem" }}>
          {es && !spanishVideoUrl ? (
            <SpanishVideoPlaceholder englishVideoUrl={englishVideoUrl} thumbnailUrl={thumbnailUrl} onStart={() => {
              if (videoStarted.current) return;
              videoStarted.current = true;
              trackWatchWebinarFunnelEvent(WATCH_WEBINAR_FUNNEL_EVENTS.videoStart);
            }} onComplete={() => {
              if (videoCompleted.current) return;
              videoCompleted.current = true;
              trackWatchWebinarFunnelEvent(WATCH_WEBINAR_FUNNEL_EVENTS.videoComplete);
            }} />
          ) : videoUrl ? (
            <WebinarPlayerWithOverlays lang={es ? "es" : "en"}>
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
              {captionsUrl && <track kind="captions" srcLang={es ? "es" : "en"} label={es ? ES_WEBINAR.captionsLabel : "English"} src={captionsUrl} default />}
              {es ? ES_WEBINAR.videoUnsupported : "Your browser does not support embedded video."}{" "}
              <a href={videoUrl} style={{ color: C.amber }}>
                {es ? ES_WEBINAR.openRecording : "Open the webinar recording"}
              </a>
            </video>
            </WebinarPlayerWithOverlays>
          ) : (
            <div>
              <img
                src={thumbnailUrl}
                alt={es ? ES_WEBINAR.thumbnailAlt : "What do you do now? Build a home lab and an operating business with AI"}
                style={{ width: "100%", display: "block", background: "#000" }}
              />
            </div>
          )}
          {es && spanishVideoUrl && captionsUrl && (
            <p style={{ margin: "0.75rem 0 0", fontSize: "0.9rem", lineHeight: 1.6 }}>
              <a
                href={captionsUrl}
                download="the-watch-webinar-es.vtt"
                type="text/vtt"
                hrefLang="es"
                style={{ color: C.amber, display: "inline-flex", alignItems: "center", minHeight: "44px", textDecoration: "underline" }}
              >
                Descargar transcripción del webinar (VTT)
              </a>
            </p>
          )}
          {!es && videoUrl && captionsUrl && (
            <div style={{ margin: "0.75rem 0 0", fontSize: "0.9rem", lineHeight: 1.6, display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center" }}>
              <a
                href="/media/webinar/the-watch-webinar-en.txt"
                target="_blank"
                rel="noreferrer"
                style={{ color: C.amber, display: "inline-flex", alignItems: "center", minHeight: "44px", textDecoration: "underline" }}
              >
                Read or download full English transcript (TXT)
              </a>
              <a
                href={captionsUrl}
                download="the-watch-webinar-en.vtt"
                type="text/vtt"
                hrefLang="en"
                style={{ color: C.mist, display: "inline-flex", alignItems: "center", minHeight: "44px", textDecoration: "underline" }}
              >
                Download English captions (VTT)
              </a>
            </div>
          )}
        </div>

        <WatchReplayCaptureForm lang={es ? "es" : "en"} />

        <section ref={offerRef} style={{ marginTop: "2rem", padding: "1.25rem", background: C.water, border: `1px solid ${C.line}` }}>
          <h2 style={{ margin: 0, fontSize: "1.25rem" }}>{es ? ES_WEBINAR.offerTitle : "Join The Watch"}</h2>
          <p style={{ color: C.mist, lineHeight: 1.65 }}>
            {es
              ? ES_WEBINAR.offerBody
              : "Watch membership is $997 for the year. Optional DIY Home Lab is a total of $1,497. Optional DIY Home Lab and building agents securely is a total of $1,997. Choose one upgrade, or none. The two upgrades do not stack."}
          </p>
          <p style={{ color: C.mist, lineHeight: 1.65 }}>{es ? ES_WEBINAR.dfy : WATCH_WEBINAR_DFY_LINE}</p>
          <Link
            href={partnerCode ? `${paths.checkout}?ref=${encodeURIComponent(partnerCode)}` : paths.checkout}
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
            {es ? ES_WEBINAR.continueToEnrollment : "Continue to webinar enrollment"}
          </Link>
        </section>

        <p style={{ fontWeight: 700, margin: "1.75rem 0 0.75rem" }}>{es ? ES_WEBINAR.paymentLine : WATCH_WEBINAR_PAYMENT_LINE}</p>
        <p style={{ color: C.mist, fontSize: "0.92rem", lineHeight: 1.6 }}>{es ? ES_WEBINAR.annualLine : WATCH_WEBINAR_ANNUAL_LINE}</p>
        <p style={{ color: C.mist, fontSize: "0.92rem", lineHeight: 1.6 }}>{es ? ES_WEBINAR.followThroughLine : WATCH_WEBINAR_FOLLOW_THROUGH_LINE}</p>

        {es && (
          <section aria-labelledby="watch-webinar-faq" style={{ marginTop: "2rem" }}>
            <h2 id="watch-webinar-faq" style={{ margin: "0 0 0.75rem", fontSize: "1.25rem" }}>{ES_WEBINAR.faqTitle}</h2>
            {ES_WEBINAR_FAQ.map((item) => (
              <details key={item.question} style={{ borderTop: `1px solid ${C.line}`, padding: "0.75rem 0" }}>
                <summary style={{ cursor: "pointer", fontWeight: 700, minHeight: "44px", display: "list-item" }}>{item.question}</summary>
                <p style={{ color: C.mist, lineHeight: 1.65, margin: "0.5rem 0 0" }}>{item.answer}</p>
              </details>
            ))}
          </section>
        )}
        {es && <SpanishPolicyLinks />}
        {!es && <SpanishCommunityCommitment id="webinar-english-and-spanish" tone="webinar" variant="webinar" />}
      </article>
      <SharedFooter lang={lang} />
    </main>
  );
}

function SpanishVideoPlaceholder({
  englishVideoUrl,
  thumbnailUrl,
  onStart,
  onComplete,
}: {
  englishVideoUrl?: string | null;
  thumbnailUrl: string;
  onStart: () => void;
  onComplete: () => void;
}) {
  const [showEnglish, setShowEnglish] = useState(false);
  if (showEnglish && englishVideoUrl) {
    return (
      <video
        controls
        autoPlay
        playsInline
        preload="metadata"
        poster={thumbnailUrl}
        lang="en"
        style={{ width: "100%", background: "#000" }}
        onPlay={onStart}
        onEnded={onComplete}
      >
        <source src={englishVideoUrl} type={englishVideoUrl.toLowerCase().includes(".mp4") ? "video/mp4" : undefined} />
        {ES_WEBINAR.videoUnsupported}{" "}
        <a href={englishVideoUrl} style={{ color: C.amber }} lang="en">
          {ES_WEBINAR.openRecording}
        </a>
      </video>
    );
  }
  return (
    <div data-testid="spanish-video-placeholder">
      <img src={thumbnailUrl} alt={ES_WEBINAR.thumbnailAlt} style={{ width: "100%", display: "block", background: "#000" }} />
      <p role="status" style={{ color: C.cream, lineHeight: 1.65, margin: "1rem 0 0.5rem" }}>
        {englishVideoUrl ? ES_WEBINAR.spanishVideoPending : ES_WEBINAR.videoComingSoon}
      </p>
      {englishVideoUrl && (
        <p style={{ margin: 0 }}>
          <button
            type="button"
            onClick={() => setShowEnglish(true)}
            style={{ background: "none", border: 0, padding: "0.6rem 0", minHeight: "44px", color: C.amber, textDecoration: "underline", cursor: "pointer", fontSize: "1rem" }}
          >
            {ES_WEBINAR.watchEnglishVideo}
          </button>{" "}
          <a href={englishVideoUrl} lang="en" style={{ color: C.amber, marginLeft: "0.75rem" }}>
            ({ES_WEBINAR.openRecording}, inglés)
          </a>
        </p>
      )}
    </div>
  );
}

export function SpanishPolicyLinks() {
  return (
    <p style={{ margin: "1.5rem 0 0", fontSize: "0.9rem", color: C.mist }}>
      <a href="/es/privacy" style={{ color: C.amber }}>Aviso de privacidad</a>
      {" · "}
      <a href="/es/terms" style={{ color: C.amber }}>Términos de uso</a>
      {" · "}
      <a href="/es/refund" style={{ color: C.amber }}>Política de reembolsos y cancelación</a>
    </p>
  );
}
