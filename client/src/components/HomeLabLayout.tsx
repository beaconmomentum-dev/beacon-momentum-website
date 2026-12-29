import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { partnerIntroductionLine } from "@shared/homeLab";
import { trpc } from "@/lib/trpc";
import SharedFooter from "@/components/SharedFooter";
import SharedNav from "@/components/SharedNav";
import NoAiSlopStatement from "@/components/NoAiSlopStatement";

export const LAB = {
  deep: "#071523",
  water: "#0D263B",
  amber: "#D4A94D",
  cream: "#F7F1E5",
  mist: "rgba(247,241,229,0.74)",
  line: "rgba(212,169,77,0.28)",
};

export function useHomeLabPartner(): string | null {
  const [partnerName, setPartnerName] = useState<string | null>(null);
  const noteReferral = trpc.homeLab.noteReferral.useMutation();

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("ref") ?? undefined;
    noteReferral.mutate({ code }, { onSuccess: (result) => setPartnerName(result.partnerName) });
    // Capture the landing ?ref= once. A later render must not overwrite the first partner.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return partnerName;
}

export default function HomeLabLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const es = location === "/es" || location.startsWith("/es/");
  const partnerName = useHomeLabPartner();
  const year = 2026;

  return (
    <div style={{ minHeight: "100vh", background: LAB.deep, color: LAB.cream }}>
      <SharedNav />
      <main id="main-content">
        {partnerName && (
          <p data-testid="partner-line" className="container" style={{ margin: "1rem auto 0", color: LAB.amber, lineHeight: 1.55, maxWidth: "760px" }}>
            {partnerIntroductionLine(partnerName)}
          </p>
        )}
        {children}
        <div className="container" style={{ paddingBottom: "3rem" }}>
          {es ? (
            <p style={{ margin: "0 0 1rem", color: "rgba(247,241,229,0.8)", fontSize: "0.9rem", lineHeight: 1.6 }}>
              Escrito o aprobado por Bob Burr, palabra por palabra. Trabajo como emprendedor independiente desde un laboratorio doméstico en la montaña; uso herramientas de IA para apoyar la producción, pero el criterio y el contenido son míos.
            </p>
          ) : (
            <NoAiSlopStatement />
          )}
          <p style={{ margin: "1.25rem 0 0", color: "rgba(247,241,229,0.62)", fontSize: "0.86rem", lineHeight: 1.6 }}>
            © {year} Beacon Momentum LLC · <Link href={es ? "/es/terms" : "/terms"} style={{ color: LAB.amber }}>{es ? "Términos" : "Terms"}</Link> ·{" "}
            <Link href={es ? "/es/privacy" : "/privacy"} style={{ color: LAB.amber }}>{es ? "Privacidad" : "Privacy"}</Link> ·{" "}
            <Link href={es ? "/es/refund" : "/refund"} style={{ color: LAB.amber }}>{es ? "Política de reembolsos" : "Refund policy"}</Link> ·{" "}
            <a href="mailto:support@beaconmomentum.com" style={{ color: LAB.amber }}>support@beaconmomentum.com</a>
          </p>
        </div>
      </main>
      <SharedFooter />
      <style>{`
        .home-lab-grid, .home-lab-packages, .no-ai-slop { }
        @media (max-width: 800px) {
          .home-lab-grid, .home-lab-packages, .no-ai-slop { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
