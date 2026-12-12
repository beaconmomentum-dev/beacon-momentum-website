import { LAB_READINESS_PROMPTS } from "@shared/homeLabCopy";
import { usePageMeta } from "@/hooks/usePageMeta";
import HomeLabLayout, { LAB } from "@/components/HomeLabLayout";

export default function HomeLabWorksheetPage() {
  usePageMeta({
    title: "Lab Readiness Worksheet",
    description: "A free one-page first week for the Beacon Momentum home-lab webinar. No sign-up.",
    url: "/home-lab-webinar/worksheet",
  });

  return (
    <HomeLabLayout>
      <article className="container" data-testid="home-lab-worksheet" style={{ padding: "clamp(2.5rem, 6vw, 4.5rem) 1.25rem 3rem", maxWidth: "760px" }}>
        <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 1.1 }}>Lab Readiness Worksheet</h1>
        <p style={{ color: LAB.mist, lineHeight: 1.65 }}>Your first week, one page. Free. No sign-up. Write in the blanks. You don't have to buy anything to use this.</p>
        <button type="button" onClick={() => window.print()} style={{ minHeight: "44px", border: `1px solid ${LAB.amber}`, background: "transparent", color: LAB.amber, padding: "0.6rem 1rem", cursor: "pointer" }}>
          Print or save this page
        </button>
        <ol style={{ paddingLeft: "1.2rem" }}>
          {LAB_READINESS_PROMPTS.map((item) => (
            <li key={item.title} style={{ margin: "1.4rem 0" }}>
              <h2 style={{ fontSize: "1.2rem", marginBottom: "0.35rem" }}>{item.title}</h2>
              <p style={{ color: LAB.mist, marginTop: 0 }}>{item.prompt}</p>
              <div style={{ borderBottom: `1px solid ${LAB.line}`, minHeight: "2.4rem" }} />
              <div style={{ borderBottom: `1px solid ${LAB.line}`, minHeight: "2.4rem" }} />
            </li>
          ))}
        </ol>
        <h2 style={{ fontSize: "1.2rem" }}>A first week without buying anything</h2>
        <p style={{ color: LAB.mist }}>One thing I can start this week:</p>
        <div style={{ borderBottom: `1px solid ${LAB.line}`, minHeight: "2.4rem" }} />
      </article>
    </HomeLabLayout>
  );
}
