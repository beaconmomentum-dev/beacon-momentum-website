import { Link } from "wouter";
import { homeLabGoogleCalendarUrl } from "@shared/homeLab";
import { usePageMeta } from "@/hooks/usePageMeta";
import HomeLabLayout, { LAB } from "@/components/HomeLabLayout";

export default function HomeLabThanksPage() {
  usePageMeta({
    title: "You're in",
    description: "Your seat is saved for the Beacon Momentum home-lab webinar on January 14, 2027.",
    url: "/home-lab-webinar/thanks",
    robots: "noindex, follow",
  });

  return (
    <HomeLabLayout>
      <section className="container" data-testid="home-lab-thanks" style={{ padding: "clamp(2.5rem, 6vw, 5rem) 1.25rem 3rem", maxWidth: "760px" }}>
        <h1 style={{ fontSize: "clamp(2.2rem, 5vw, 3.4rem)", lineHeight: 1.1, marginTop: 0 }}>You're in. Check your email.</h1>
        <p style={{ color: LAB.mist, lineHeight: 1.7, fontSize: "1.05rem" }}>
          I've sent a confirmation to the address you gave, with the date, the link, and a calendar file. If you don't see it in a few minutes, check your spam folder, or write to support@beaconmomentum.com.
        </p>
        <p style={{ color: LAB.mist, lineHeight: 1.7 }}>While you wait, two free things you can use today, with no strings attached:</p>
        <ul style={{ color: LAB.cream, lineHeight: 1.7 }}>
          <li><a href="https://beaconmomentum.com/outage-plan" style={{ color: LAB.amber }}>The One-Page Outage Plan</a></li>
          <li><Link href="/readiness-map" style={{ color: LAB.amber }}>The Readiness Map</Link></li>
        </ul>
        <p style={{ color: LAB.cream }}>Thursday, January 14, 2027 · 7:00–8:00 PM ET</p>
        <p style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
          <a href={homeLabGoogleCalendarUrl()} style={{ minHeight: "44px", display: "inline-flex", alignItems: "center", background: LAB.amber, color: LAB.deep, textDecoration: "none", padding: "0.7rem 1rem", fontWeight: 800 }}>Add to Google Calendar</a>
          <a href="/downloads/home-lab-webinar-2027-01-14.ics" download style={{ minHeight: "44px", display: "inline-flex", alignItems: "center", border: `1px solid ${LAB.amber}`, color: LAB.amber, textDecoration: "none", padding: "0.7rem 1rem" }}>Download .ics</a>
        </p>
        <p style={{ color: LAB.mist, fontSize: "0.9rem", lineHeight: 1.6 }}>
          You'll get a confirmation, a reminder the day before, a reminder an hour before, and the replay link. Field notes only if you checked the box. Every email has a one-click unsubscribe link at the bottom.
        </p>
      </section>
    </HomeLabLayout>
  );
}
