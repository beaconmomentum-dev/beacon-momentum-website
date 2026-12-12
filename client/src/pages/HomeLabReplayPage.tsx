import { Link } from "wouter";
import { formatUsd, HOME_LAB_PACKAGES } from "@shared/homeLab";
import {
  HOME_LAB_CHAPTERS,
  HOME_LAB_PLAN_INCLUDES,
  HOME_LAB_STARTER_INCLUDES,
  HOME_LAB_TERMS,
  REPLAY_VIDEO_LABEL,
} from "@shared/homeLabCopy";
import { usePageMeta } from "@/hooks/usePageMeta";
import { trpc } from "@/lib/trpc";
import HomeLabLayout, { LAB } from "@/components/HomeLabLayout";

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

        <h2 style={{ marginTop: "2.5rem" }}>If you'd like help: the Home-Lab Pack</h2>
        <div className="home-lab-packages" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <section style={{ border: `1px solid ${LAB.line}`, padding: "1rem" }}>
            <h3 style={{ marginTop: 0 }}>Lab Starter — {formatUsd(HOME_LAB_PACKAGES.starter.amountCents)}</h3>
            <ul style={{ color: LAB.mist, lineHeight: 1.55, paddingLeft: "1.1rem" }}>{HOME_LAB_STARTER_INCLUDES.map((item) => <li key={item}>{item}</li>)}</ul>
            <Link href="/home-lab-pack?package=starter" style={{ color: LAB.deep, background: LAB.amber, display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0.6rem 0.9rem", textDecoration: "none", fontWeight: 800 }}>Choose Lab Starter</Link>
          </section>
          <section style={{ border: `1px solid ${LAB.line}`, padding: "1rem" }}>
            <h3 style={{ marginTop: 0 }}>Lab and Plan — {formatUsd(HOME_LAB_PACKAGES.plan.amountCents)}</h3>
            <ul style={{ color: LAB.mist, lineHeight: 1.55, paddingLeft: "1.1rem" }}>{HOME_LAB_PLAN_INCLUDES.map((item) => <li key={item}>{item}</li>)}</ul>
            <Link href="/home-lab-pack?package=plan" style={{ color: LAB.deep, background: LAB.amber, display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0.6rem 0.9rem", textDecoration: "none", fontWeight: 800 }}>Choose Lab and Plan</Link>
          </section>
        </div>
        <p style={{ color: LAB.mist }}><strong style={{ color: LAB.cream }}>What's not included:</strong> a promise of income, phone time, or done-for-you setup.</p>
        <p style={{ color: LAB.mist }}><strong style={{ color: LAB.cream }}>Who shouldn't buy:</strong> if you can already build and run your own lab, skip it and take the free worksheet.</p>
        <h2>Terms, stated before you pay</h2>
        <ul style={{ color: LAB.mist, lineHeight: 1.6, paddingLeft: "1.1rem" }}>{HOME_LAB_TERMS.map((term) => <li key={term} style={{ marginBottom: "0.55rem" }}>{term}</li>)}</ul>
      </article>
    </HomeLabLayout>
  );
}
