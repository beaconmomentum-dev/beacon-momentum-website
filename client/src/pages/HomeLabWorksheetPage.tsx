import { useLocation } from "wouter";
import { ES_LAB_READINESS_PROMPTS, LAB_READINESS_PROMPTS } from "@shared/homeLabCopy";
import { usePageMeta } from "@/hooks/usePageMeta";
import HomeLabLayout, { LAB } from "@/components/HomeLabLayout";

export default function HomeLabWorksheetPage() {
  const [location] = useLocation();
  const es = location === "/es/home-lab-webinar/worksheet" || location.startsWith("/es/home-lab-webinar/worksheet");
  const prompts = es ? ES_LAB_READINESS_PROMPTS : LAB_READINESS_PROMPTS;

  usePageMeta({
    title: es ? "Hoja de trabajo de preparación del laboratorio" : "Lab Readiness Worksheet",
    description: es
      ? "Una primera semana gratuita de una página para el seminario web de laboratorio doméstico de Beacon Momentum. Sin registro."
      : "A free one-page first week for the Beacon Momentum home-lab webinar. No sign-up.",
    url: es ? "/es/home-lab-webinar/worksheet" : "/home-lab-webinar/worksheet",
  });

  return (
    <HomeLabLayout>
      <article className="container" data-testid="home-lab-worksheet" style={{ padding: "clamp(2.5rem, 6vw, 4.5rem) 1.25rem 3rem", maxWidth: "760px" }}>
        <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 1.1 }}>
          {es ? "Hoja de trabajo de preparación del laboratorio" : "Lab Readiness Worksheet"}
        </h1>
        <p style={{ color: LAB.mist, lineHeight: 1.65 }}>
          {es
            ? "Su primera semana, en una sola página. Gratis. Sin registro. Escriba en los espacios en blanco. No tiene que comprar nada para usarla."
            : "Your first week, one page. Free. No sign-up. Write in the blanks. You don't have to buy anything to use this."}
        </p>
        <button type="button" onClick={() => window.print()} style={{ minHeight: "44px", border: `1px solid ${LAB.amber}`, background: "transparent", color: LAB.amber, padding: "0.6rem 1rem", cursor: "pointer" }}>
          {es ? "Imprimir o guardar esta página" : "Print or save this page"}
        </button>
        <ol style={{ paddingLeft: "1.2rem" }}>
          {prompts.map((item) => (
            <li key={item.title} style={{ margin: "1.4rem 0" }}>
              <h2 style={{ fontSize: "1.15rem", margin: "0 0 0.35rem" }}>{item.title}</h2>
              <p style={{ margin: "0 0 0.7rem", color: LAB.mist }}>{item.prompt}</p>
              <div style={{ borderBottom: `1px solid ${LAB.line}`, height: "2.2rem" }} />
              <div style={{ borderBottom: `1px solid ${LAB.line}`, height: "2.2rem" }} />
            </li>
          ))}
        </ol>
      </article>
    </HomeLabLayout>
  );
}
