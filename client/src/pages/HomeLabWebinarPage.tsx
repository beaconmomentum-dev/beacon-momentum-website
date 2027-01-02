import { useState } from "react";
import { useLocation } from "wouter";
import { usePageMeta } from "@/hooks/usePageMeta";
import { trpc } from "@/lib/trpc";
import { getPartnerRef } from "@/lib/partnerRef";
import HomeLabLayout, { LAB } from "@/components/HomeLabLayout";
import WatchOfferForHomeLab from "@/components/WatchOfferForHomeLab";
import PlainAnswerFaq from "@/components/PlainAnswerFaq";
import {
  FIELD_NOTES_CHECKBOX,
  HOME_LAB_FAQ,
  HOME_LAB_HOST,
  HOME_LAB_HOUR,
  HOME_LAB_LEARN,
  HOME_LAB_NOT_FOR,
  REGISTRATION_CLOSED_MESSAGE,
  REGISTRATION_FORM_NOTE,
} from "@shared/homeLabCopy";

const fieldStyle: React.CSSProperties = {
  width: "100%",
  background: LAB.deep,
  border: "1px solid rgba(247,241,229,0.22)",
  color: LAB.cream,
  padding: "0.85rem",
  fontSize: "16px",
  minHeight: "44px",
  boxSizing: "border-box",
};

export default function HomeLabWebinarPage() {
  usePageMeta({
    title: "Free Home-Lab Business Webinar, Jan 14, 2027",
    description: "Free home lab business webinar on Thursday, January 14, 2027, at 7:00 PM ET. A one-person business with local AI, from Beacon Momentum. Replay open through January 28.",
    url: "/home-lab-webinar",
  });

  const [, navigate] = useLocation();
  const config = trpc.homeLab.publicConfig.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const register = trpc.homeLab.register.useMutation();
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [question, setQuestion] = useState("");
  const [fieldNotesConsent, setFieldNotesConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const registrationOpen = config.data?.registrationOpen === true;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!registrationOpen || register.isPending) return;
    setError("");
    try {
      const requestedCode = new URLSearchParams(window.location.search).get("ref") ?? getPartnerRef() ?? undefined;
      await register.mutateAsync({
        email,
        firstName: firstName.trim() || undefined,
        question: question.trim() || undefined,
        fieldNotesConsent,
        requestedCode,
        website: website || undefined,
        consentVersion: "home-lab-webinar-v1",
      });
      navigate("/home-lab-webinar/thanks");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We could not save your seat. Please write to support@beaconmomentum.com.");
    }
  }

  return (
    <HomeLabLayout>
      <section className="container" data-testid="home-lab-registration" style={{ padding: "clamp(2.5rem, 6vw, 5rem) 1.25rem 2rem", maxWidth: "860px" }}>
        <p style={{ margin: 0, color: LAB.amber, letterSpacing: "0.14em", textTransform: "uppercase", fontSize: "0.75rem", fontWeight: 700 }}>
          A free Beacon Momentum webinar
        </p>
        <h1 style={{ margin: "0.8rem 0 0", fontSize: "clamp(2.2rem, 5vw, 3.6rem)", lineHeight: 1.08, fontWeight: 560 }}>
          Free Home-Lab Business Webinar, Jan 14, 2027
        </h1>
        <p style={{ margin: "0.85rem 0 0", color: LAB.cream, fontSize: "1.15rem" }}>
          Build a one-person business from a home lab.
        </p>
        <p style={{ margin: "1.25rem 0 0", color: LAB.mist, fontSize: "1.08rem", lineHeight: 1.7, maxWidth: "42rem" }}>
          One hour. I'll show you how I run Beacon from a private AI lab in my home on a mountain in Cheshire, Massachusetts — what runs locally, what I rent on purpose, how I check the work, and a first week you can start at any budget.
        </p>
        <p style={{ margin: "1rem 0 0", color: LAB.cream }}>Thursday, January 14, 2027 · 7:00 PM ET · Free · Replay open through January 28.</p>
      </section>

      <section className="container home-lab-grid" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(280px, 0.9fr)", gap: "2rem", padding: "0 1.25rem 3rem", maxWidth: "1100px" }}>
        <div>
          <h2 style={{ fontSize: "1.4rem" }}>What you'll learn</h2>
          <ul style={{ color: LAB.mist, lineHeight: 1.6, paddingLeft: "1.2rem" }}>
            {HOME_LAB_LEARN.map((item) => <li key={item} style={{ marginBottom: "0.7rem" }}>{item}</li>)}
          </ul>
          <h2 style={{ fontSize: "1.4rem" }}>Who it's for</h2>
          <p style={{ color: LAB.mist, lineHeight: 1.65 }}>Anyone who wants to build something of their own with a small, private computer setup and their own judgment still in charge. Wherever you're starting from.</p>
          <h2 style={{ fontSize: "1.4rem" }}>Who it's not for</h2>
          <ul style={{ color: LAB.mist, lineHeight: 1.6, paddingLeft: "1.2rem" }}>
            {HOME_LAB_NOT_FOR.map((item) => <li key={item} style={{ marginBottom: "0.5rem" }}>{item}</li>)}
          </ul>
          <h2 style={{ fontSize: "1.4rem" }}>Your host</h2>
          <p style={{ color: LAB.mist, lineHeight: 1.65 }}>{HOME_LAB_HOST}</p>
          <h2 style={{ fontSize: "1.4rem" }}>How the hour works</h2>
          <ul style={{ color: LAB.mist, lineHeight: 1.6, paddingLeft: "1.2rem" }}>
            {HOME_LAB_HOUR.map((item) => <li key={item} style={{ marginBottom: "0.7rem" }}>{item}</li>)}
          </ul>
          <p style={{ color: LAB.mist, lineHeight: 1.65 }}>
            After the webinar, you can join <a href="/the-watch" style={{ color: LAB.amber }}>The Watch</a>. Watch membership is $997 for the year. Optional DIY Home Lab is a total of $1,497. Optional DIY Home Lab and building agents securely is a total of $1,997. Choose one upgrade, or none.
          </p>
          <p style={{ color: LAB.mist, lineHeight: 1.65 }}>
            Creators can review the <a href="https://trustedinternetmarketing.com/partners" target="_blank" rel="noopener noreferrer" style={{ color: LAB.amber }}>Trusted Internet Marketing partner program</a>.
          </p>
        </div>

        <form data-testid="home-lab-register-form" onSubmit={submit} style={{ background: LAB.water, border: `1px solid ${LAB.line}`, padding: "1.25rem", display: "grid", gap: "0.9rem", alignSelf: "start" }}>
          <h2 style={{ margin: 0, fontSize: "1.35rem" }}>Save my seat</h2>
          {!config.isLoading && !registrationOpen && <p role="status">{REGISTRATION_CLOSED_MESSAGE}</p>}
          <label style={{ display: "grid", gap: "0.35rem" }}>
            Email
            <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} style={fieldStyle} />
          </label>
          <label style={{ display: "grid", gap: "0.35rem" }}>
            First name (optional)
            <input autoComplete="given-name" value={firstName} onChange={(event) => setFirstName(event.target.value)} style={fieldStyle} />
          </label>
          <label style={{ display: "grid", gap: "0.35rem" }}>
            A question you'd like me to answer (optional)
            <textarea value={question} onChange={(event) => setQuestion(event.target.value)} rows={4} style={{ ...fieldStyle, minHeight: "120px", resize: "vertical" }} />
          </label>
          <label style={{ display: "flex", gap: "0.7rem", alignItems: "flex-start", lineHeight: 1.5 }}>
            <input type="checkbox" checked={fieldNotesConsent} onChange={(event) => setFieldNotesConsent(event.target.checked)} style={{ marginTop: "0.3rem", width: "1.1rem", height: "1.1rem" }} />
            <span>{FIELD_NOTES_CHECKBOX}</span>
          </label>
          <label aria-hidden="true" style={{ position: "absolute", left: "-10000px", height: 0, overflow: "hidden" }}>
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
          </label>
          {error && <p role="alert" style={{ margin: 0, color: "#F4B7A3" }}>{error}</p>}
          <button type="submit" disabled={!registrationOpen || register.isPending} style={{ minHeight: "48px", border: 0, background: registrationOpen ? LAB.amber : "rgba(212,169,77,0.4)", color: LAB.deep, fontWeight: 800, letterSpacing: "0.04em", cursor: registrationOpen ? "pointer" : "not-allowed" }}>
            {register.isPending ? "Saving your seat…" : "Save my seat"}
          </button>
          <p style={{ margin: 0, color: LAB.mist, fontSize: "0.86rem", lineHeight: 1.55 }}>{REGISTRATION_FORM_NOTE}</p>
        </form>
      </section>

      <div className="container" style={{ padding: "0 1.25rem 1rem", maxWidth: "860px" }}>
        <WatchOfferForHomeLab heading="After the webinar: join The Watch" />
      </div>

      <section className="container" style={{ padding: "0 1.25rem 3rem", maxWidth: "860px" }}>
        <PlainAnswerFaq
          answer="This is a free Beacon Momentum webinar, Build a one-person business from a home lab, on Thursday, January 14, 2027, at 7:00 PM ET. Replay stays open through January 28. Bob Burr runs it from his home AI lab in Cheshire, Massachusetts. There is no charge to attend, and joining The Watch afterward is a separate, optional choice."
          faqs={[
            { question: "What is it?", answer: "A free one-hour webinar on running a one-person business from a private home AI lab." },
            { question: "What does it cost?", answer: "It is free. Replay is included through January 28, 2027." },
            { question: "Who is it for?", answer: "Anyone who wants to build something of their own with a small private setup and their own judgment still in charge." },
            { question: "When is it?", answer: "Thursday, January 14, 2027, at 7:00 PM ET." },
            { question: "Is there a refund?", answer: "The webinar is free. See the refund and cancellation policy for The Watch." },
            { question: "Who runs it?", answer: "Bob Burr of Beacon Momentum LLC." },
            ...HOME_LAB_FAQ,
          ]}
        />
      </section>
    </HomeLabLayout>
  );
}
