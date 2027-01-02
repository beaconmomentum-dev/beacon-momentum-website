import { Link } from "wouter";
import {
  HOME_LAB_CHAPTERS,
  REPLAY_VIDEO_LABEL,
} from "@shared/homeLabCopy";
import { usePageMeta } from "@/hooks/usePageMeta";
import { trpc } from "@/lib/trpc";
import HomeLabLayout, { LAB } from "@/components/HomeLabLayout";
import WatchOfferForHomeLab from "@/components/WatchOfferForHomeLab";

export default function HomeLabReplayPage() {
  usePageMeta({
    title: "Home-lab webinar replay",
    description: "Replay of Build a one-person business from a home lab. Open through January 28, 2027.",
    url: "/home-lab-webinar/replay",
  });
  const config = trpc.homeLab.publicConfig.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const phase = config.data?.replayPhase;
  const videoUrl = config.data?.replayVideoUrl;

  return (
    <HomeLabLayout>
      <article className="container" data-testid="home-lab-replay" style={{ padding: "clamp(2.5rem, 6vw, 4.5rem) 1.25rem 3rem", maxWidth: "900px" }}>
        <p style={{ margin: 0, color: LAB.amber, letterSpacing: "0.12em", textTransform: "uppercase", fontSize: "0.75rem", fontWeight: 700 }}>
          Replay · open through Thursday, January 28, 2027
        </p>
        <h1 style={{ fontSize: "clamp(2rem, 4.5vw, 3.2rem)", lineHeight: 1.12 }}>Build a one-person business from a home lab — the replay.</h1>

        <div style={{ background: "#041019", border: `1px solid ${LAB.line}`, padding: "1rem", marginTop: "1.5rem" }}>
          {phase === "before" && <p>The replay opens after the January 14 session. The hour is 7:00–8:00 PM ET.</p>}
          {phase === "after" && <p>This replay window closed on Thursday, January 28, 2027.</p>}
          {phase !== "before" && phase !== "after" && videoUrl && (
            <video controls playsInline style={{ width: "100%", background: "#000" }} crossOrigin="anonymous">
              <source src={videoUrl} />
              {config.data?.replayCaptionsUrl && <track kind="captions" srcLang="en" label="English" src={config.data.replayCaptionsUrl} default />}
            </video>
          )}
          {phase !== "before" && phase !== "after" && !videoUrl && (
            <p style={{ margin: 0, lineHeight: 1.6 }}>The replay file will be published on this page after the January 14 session. Captions will be on. This space is not a placeholder video.</p>
          )}
          <p style={{ color: LAB.mist, marginBottom: 0 }}>{REPLAY_VIDEO_LABEL}</p>
        </div>

        <h2>Chapters</h2>
        <ol style={{ color: LAB.mist, lineHeight: 1.7, paddingLeft: "1.2rem" }}>
          {HOME_LAB_CHAPTERS.map((chapter) => <li key={chapter.time}><strong style={{ color: LAB.cream }}>{chapter.time}</strong> {chapter.label}</li>)}
        </ol>

        <p>
          <Link href="/home-lab-webinar/worksheet" style={{ color: LAB.amber, minHeight: "44px", display: "inline-flex", alignItems: "center" }}>
            The Lab Readiness Worksheet — your first week, one page. Free, no sign-up.
          </Link>
        </p>

        <details>
          <summary style={{ cursor: "pointer", minHeight: "44px", display: "flex", alignItems: "center" }}>Transcript</summary>
          <p style={{ color: LAB.mist, lineHeight: 1.65 }}>The full transcript will be posted with the replay. {REPLAY_VIDEO_LABEL}</p>
        </details>

        <WatchOfferForHomeLab heading="If you'd like help: join The Watch" />
      </article>
    </HomeLabLayout>
  );
}
