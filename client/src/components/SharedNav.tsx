/**
 * SharedNav — Beacon Momentum
 *
 * Clean top bar (Dec 20, 2026 front-door rewrite): no sister-brand strip;
 * sister brands live in the footer only. Readiness Map sits under Explore
 * with Resources. Supports staged Spanish navigation (/es/*) and an
 * English/Español switch when WATCH_WEBINAR_SPANISH_ENABLED is on.
 */
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useWatchSpanishEnabled } from "@/lib/watchLanguage";
import { ES_NAV } from "@shared/spanishPublicCopy";
import { ES_SWITCH } from "@shared/watchWebinarSpanishCopy";
import {
  isSpanishWatchLocation,
  WATCH_WEBINAR_ES_PATH,
  watchLanguageHref,
  watchSpanishRoutePairFor,
  type WatchLanguage,
} from "@shared/watchWebinarSpanish";

interface SharedNavProps { dark?: boolean; lang?: WatchLanguage; }
type NavigationLink = { label: string; href: string; external?: boolean; };

const PRIMARY_LINKS_EN: NavigationLink[] = [
  { label: "The Watch", href: "/the-watch" },
  { label: "Free Webinar", href: "/home-lab-webinar" },
  { label: "Start here", href: "/pricing" },
  { label: "Signal", href: "/signal" },
  { label: "About Bob", href: "/about" },
];

const EXPLORE_LINKS_EN: NavigationLink[] = [
  { label: "Resources", href: "/resources" },
  { label: "Readiness Map", href: "/ReadinessMap" },
];

const PRIMARY_LINKS_ES: NavigationLink[] = [
  { label: ES_NAV.theWatch, href: "/es/the-watch" },
  { label: ES_NAV.webinar, href: WATCH_WEBINAR_ES_PATH },
  { label: ES_NAV.assessment, href: "/es/assessment" },
  { label: ES_NAV.about, href: "/es/about" },
  { label: ES_NAV.contact, href: "/es/contact" },
];

const EXPLORE_LINKS_ES: NavigationLink[] = [
  { label: ES_NAV.fieldGuides, href: "/es/field-guides" },
  { label: ES_NAV.upgrades, href: "/es/home-lab-pack" },
  { label: ES_NAV.partners, href: "/es/partners/watch" },
];

const RAIL = { background: "#162433", elevated: "#223345", text: "#F5F3EC", muted: "#C7CFD2", line: "rgba(245, 243, 236, 0.18)", focus: "#C49F53", accent: "#C49F53" };

function NavAnchor({ link, onClick }: { link: NavigationLink; onClick?: () => void }) {
  const style: React.CSSProperties = { color: RAIL.muted, fontFamily: "var(--beacon-ui)", fontSize: "0.74rem", fontWeight: 600, letterSpacing: "0.04em", padding: "0.45rem 0", textDecoration: "none", minHeight: "44px", display: "flex", alignItems: "center" };
  if (link.external) return <a href={link.href} onClick={onClick} rel="noopener noreferrer" style={style} target="_blank">{link.label}</a>;
  return <Link href={link.href} onClick={onClick} style={style}>{link.label}</Link>;
}

export default function SharedNav({ lang }: SharedNavProps) {
  const [location] = useLocation();
  const spanishEnabled = useWatchSpanishEnabled();
  const search = typeof window !== "undefined" ? window.location.search : "";
  const es = spanishEnabled && (lang === "es" || isSpanishWatchLocation(location, search));
  const pair = spanishEnabled ? watchSpanishRoutePairFor(location) : null;

  const [menuOpen, setMenuOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const closeMenus = () => { setMenuOpen(false); setExploreOpen(false); };

  const primaryLinks = es ? PRIMARY_LINKS_ES : PRIMARY_LINKS_EN;
  const exploreLinks = es ? EXPLORE_LINKS_ES : EXPLORE_LINKS_EN;

  const switchPill = pair ? (
    <span aria-label={es ? ES_SWITCH.label : "Language"} style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", border: `1px solid ${RAIL.line}`, padding: "0.2rem 0.45rem", fontSize: "0.7rem", fontFamily: "var(--beacon-ui)" }}>
      <Link href={watchLanguageHref(pair.en, search)} onClick={closeMenus} lang="en" aria-current={!es ? "page" : undefined} style={{ color: !es ? RAIL.accent : RAIL.muted, fontWeight: !es ? 800 : 500, textDecoration: "none" }}>
        {ES_SWITCH.english}
      </Link>
      <span aria-hidden="true" style={{ color: RAIL.line }}>|</span>
      <Link href={watchLanguageHref(pair.es, search)} onClick={closeMenus} lang="es" aria-current={es ? "page" : undefined} style={{ color: es ? RAIL.accent : RAIL.muted, fontWeight: es ? 800 : 500, textDecoration: "none" }}>
        {ES_SWITCH.spanish}
      </Link>
    </span>
  ) : null;

  return <header style={{ background: RAIL.background, borderBottom: `1px solid ${RAIL.line}`, position: "sticky", top: 0, zIndex: 200 }}>
    <nav aria-label={es ? ES_NAV.primaryAria : "Primary"} style={{ background: RAIL.background }}><div className="container" style={{ alignItems: "center", display: "flex", height: "68px", justifyContent: "space-between" }}>
      <Link aria-label={es ? ES_NAV.homeAria : "Beacon Momentum home"} href={es ? "/es" : "/"} style={{ alignItems: "center", display: "flex", gap: "0.625rem", textDecoration: "none" }}><img alt="Beacon Momentum LLC" src="/brand/beacon-mark.svg" style={{ flexShrink: 0, height: "2.75rem", width: "2.75rem" }}/><span style={{ display: "flex", flexDirection: "column", gap: "0.12rem" }}><span style={{ color: RAIL.text, fontFamily: "var(--beacon-display)", fontSize: "1.1rem", fontWeight: 600, letterSpacing: "-0.01em", lineHeight: 1 }}>Beacon Momentum</span><span style={{ color: RAIL.muted, fontFamily: "var(--beacon-ui)", fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.12em", lineHeight: 1, textTransform: "uppercase" }}>{es ? ES_NAV.tagline : "Founded by Bob Burr"}</span></span></Link>
      <div className="nav-desktop" style={{ alignItems: "center", display: "flex", gap: "clamp(0.7rem, 1.2vw, 1.25rem)" }}>{primaryLinks.map((link) => <NavAnchor key={link.label} link={link}/>)}<div className="nav-explore" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setExploreOpen(false); }} style={{ position: "relative" }}><button aria-controls="beacon-explore-menu" aria-expanded={exploreOpen} onClick={() => setExploreOpen((open) => !open)} style={{ background: "transparent", border: 0, color: RAIL.muted, cursor: "pointer", fontFamily: "var(--beacon-ui)", fontSize: "0.74rem", fontWeight: 600, letterSpacing: "0.04em", padding: "0.45rem 0" }} type="button">{es ? ES_NAV.explore : "Explore"} <span aria-hidden="true">{exploreOpen ? "−" : "+"}</span></button>{exploreOpen && <div aria-label={es ? ES_NAV.exploreAria : "Explore related Beacon properties"} id="beacon-explore-menu" role="menu" style={{ background: RAIL.elevated, border: `1px solid ${RAIL.line}`, display: "grid", gap: "0.1rem", minWidth: "220px", padding: "0.6rem 0.85rem", position: "absolute", right: 0, top: "calc(100% + 0.6rem)" }}><p style={{ color: RAIL.muted, fontFamily: "var(--beacon-ui)", fontSize: "0.58rem", letterSpacing: "0.12em", margin: "0.15rem 0 0.35rem", textTransform: "uppercase" }}>{es ? ES_NAV.morePaths : "More public paths"}</p>{exploreLinks.map((link) => <NavAnchor key={link.label} link={link} onClick={() => setExploreOpen(false)}/>)}</div>}</div>{switchPill}<Link href={es ? "/es/the-watch" : "/the-watch"} style={{ background: RAIL.accent, color: RAIL.background, fontFamily: "var(--beacon-ui)", fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.05em", padding: "0.65rem 0.85rem", textDecoration: "none" }}>{es ? ES_NAV.reviewWatch : "Review The Watch"}</Link></div>
      <button aria-controls="momentum-mobile-navigation" aria-expanded={menuOpen} aria-label={menuOpen ? (es ? ES_NAV.closeMenu : "Close navigation menu") : (es ? ES_NAV.openMenu : "Open navigation menu")} className="nav-hamburger" onClick={() => setMenuOpen((open) => !open)} style={{ background: "none", border: `1px solid ${RAIL.line}`, color: RAIL.text, cursor: "pointer", display: "none", height: "44px", justifyContent: "center", padding: "0.5rem", width: "44px" }} type="button">{menuOpen ? "×" : "☰"}</button>
    </div></nav>
    <nav aria-label={es ? ES_NAV.mobileAria : "Mobile"} id="momentum-mobile-navigation" style={{ background: RAIL.elevated, borderTop: `1px solid ${RAIL.line}`, display: menuOpen ? "block" : "none", padding: "1rem max(1rem, calc((100vw - 1200px) / 2)) 1.5rem" }}>{primaryLinks.map((link) => <NavAnchor key={link.label} link={link} onClick={closeMenus}/>)}<div style={{ borderTop: `1px solid ${RAIL.line}`, marginTop: "0.6rem", paddingTop: "0.7rem" }}><p style={{ color: RAIL.muted, fontFamily: "var(--beacon-ui)", fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.12em", margin: "0 0 0.3rem", textTransform: "uppercase" }}>{es ? ES_NAV.morePaths : "More public paths"}</p>{exploreLinks.map((link) => <NavAnchor key={link.label} link={link} onClick={closeMenus}/>)}</div>{switchPill && <div style={{ marginTop: "0.75rem" }}>{switchPill}</div>}<Link href={es ? "/es/the-watch" : "/the-watch"} onClick={closeMenus} style={{ background: RAIL.accent, color: RAIL.background, display: "block", fontFamily: "var(--beacon-ui)", fontSize: "0.74rem", fontWeight: 800, letterSpacing: "0.05em", marginTop: "0.9rem", padding: "0.8rem 1rem", textAlign: "center", textDecoration: "none" }}>{es ? ES_NAV.reviewWatch : "Review The Watch"}</Link></nav>
    <style>{`header a:focus-visible,header button:focus-visible{outline:2px solid ${RAIL.focus};outline-offset:3px}@media (max-width:1020px){.nav-desktop{display:none!important}.nav-hamburger{align-items:center;display:flex!important}}@media (min-width:1021px){#momentum-mobile-navigation{display:none!important}}`}</style>
  </header>;
}
