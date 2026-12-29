/**
 * Staged Spanish Watch Webinar Partner Portal (/es/partners/watch).
 * Uses the same watchAffiliate tRPC procedures with lang: "es" so approved
 * partners can sign in and view referral links and commissions in Spanish.
 * Commission rates and rules are unchanged.
 */
import { useEffect, useState, type FormEvent } from "react";
import NotFound from "@/pages/NotFound";
import SharedFooter from "@/components/SharedFooter";
import SharedNav from "@/components/SharedNav";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useDocumentLanguage, useWatchSpanishEnabled } from "@/lib/watchLanguage";
import { trpc } from "@/lib/trpc";
import { WATCH_WEBINAR_ES_METADATA } from "@shared/watchWebinarSpanish";
import { ES_PARTNERS_WATCH } from "@shared/spanishPublicCopy";

function formatUsd(cents: number): string {
  return "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function SpanishPartnerPortalPage() {
  const enabled = useWatchSpanishEnabled();
  useDocumentLanguage(enabled ? "es" : "en");
  usePageMeta({
    title: WATCH_WEBINAR_ES_METADATA.partnersWatch.title,
    description: WATCH_WEBINAR_ES_METADATA.partnersWatch.description,
    url: "/es/partners/watch",
    robots: "noindex, follow",
  });

  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const meQuery = trpc.watchAffiliate.me.useQuery(undefined, { enabled, retry: false });
  const requestLogin = trpc.watchAffiliate.requestLogin.useMutation();
  const consumeLogin = trpc.watchAffiliate.consumeLogin.useMutation();
  const logout = trpc.watchAffiliate.logout.useMutation();

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    if (!token) return;
    consumeLogin.mutate(
      { token },
      {
        onSuccess: () => {
          params.delete("token");
          const clean = window.location.pathname + (params.toString() ? "?" + params.toString() : "");
          window.history.replaceState({}, "", clean);
          void meQuery.refetch();
        },
        onError: () => {
          setError(ES_PARTNERS_WATCH.invalidToken);
        },
      },
    );
  }, [enabled]);

  if (!enabled) return <NotFound />;

  const session = meQuery.data;

  function onRequest(e: FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(ES_PARTNERS_WATCH.invalidEmail);
      return;
    }
    requestLogin.mutate(
      { email: email.trim(), lang: "es" },
      {
        onSuccess: () => setNotice(ES_PARTNERS_WATCH.requestSuccess),
        onError: () => setError(ES_PARTNERS_WATCH.requestError),
      },
    );
  }

  function copyLink(key: string, value: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  }

  const partner = session && "partner" in session ? (session as { partner?: { code?: string; name?: string } }).partner : null;
  const sales = session && "sales" in session ? ((session as { sales?: Array<{ id?: string; createdAt?: string; tier?: string; grossCents?: number; commissionCents?: number; status?: string }> }).sales ?? []) : [];
  const origin = typeof window !== "undefined" ? window.location.origin : "https://beaconmomentum.com";
  const enReferralUrl = partner?.code ? origin + "/the-watch/webinar?ref=" + encodeURIComponent(partner.code) : "";
  const esReferralUrl = partner?.code ? origin + "/es/the-watch/webinar?ref=" + encodeURIComponent(partner.code) : "";

  return (
    <div lang="es" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#FAF8F4", color: "#162433" }}>
      <SharedNav lang="es" />
      <main id="main-content" style={{ flex: 1 }}>
        <section style={{ background: "#0B1928", color: "#F5F0E8", padding: "3.5rem 0 3rem" }}>
          <div className="container" style={{ maxWidth: "880px", padding: "0 1.25rem" }}>
            <p style={{ color: "#C49F53", fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}>
              {ES_PARTNERS_WATCH.eyebrow}
            </p>
            <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.1rem, 4.2vw, 3.1rem)", margin: "0.5rem 0 0.85rem" }}>
              {ES_PARTNERS_WATCH.title}
            </h1>
            <p style={{ color: "rgba(245,243,236,0.82)", fontSize: "1.02rem", lineHeight: 1.7, maxWidth: "680px", margin: 0 }}>
              {ES_PARTNERS_WATCH.lead}
            </p>
          </div>
        </section>

        <section style={{ padding: "3rem 0" }}>
          <div className="container" style={{ maxWidth: "880px", padding: "0 1.25rem" }}>
            {consumeLogin.isPending && <p>{ES_PARTNERS_WATCH.signingIn}</p>}

            {!partner ? (
              <div style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.14)", padding: "1.75rem", maxWidth: "560px" }}>
                <form onSubmit={onRequest} noValidate style={{ display: "grid", gap: "1rem" }}>
                  <div>
                    <label htmlFor="es-partner-email" style={{ display: "block", fontSize: "0.88rem", fontWeight: 600, marginBottom: "0.4rem" }}>
                      {ES_PARTNERS_WATCH.emailLabel}
                    </label>
                    <input
                      id="es-partner-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={ES_PARTNERS_WATCH.emailPlaceholder}
                      style={{ width: "100%", padding: "0.75rem 0.9rem", border: "1px solid rgba(22,36,51,0.2)", fontSize: "0.95rem" }}
                    />
                  </div>
                  {error && <p role="alert" style={{ color: "#9B1C1C", margin: 0, fontSize: "0.9rem" }}>{error}</p>}
                  {notice && <p style={{ color: "#1B5E20", margin: 0, fontSize: "0.92rem" }}>{notice}</p>}
                  <button
                    type="submit"
                    disabled={requestLogin.isPending}
                    style={{ background: "#C49F53", color: "#0B1928", fontWeight: 800, padding: "0.85rem 1.25rem", border: 0, cursor: "pointer" }}
                  >
                    {requestLogin.isPending ? ES_PARTNERS_WATCH.requestingButton : ES_PARTNERS_WATCH.requestButton}
                  </button>
                </form>
                <p style={{ marginTop: "1.25rem", fontSize: "0.92rem", color: "#4F5D6B" }}>
                  {ES_PARTNERS_WATCH.notPartnerYet}{" "}
                  <a href="https://trustedinternetmarketing.com/partners/" target="_blank" rel="noopener noreferrer" style={{ color: "#162433", textDecoration: "underline" }}>
                    {ES_PARTNERS_WATCH.applyLinkText}
                  </a>
                </p>
              </div>
            ) : (
              <div style={{ display: "grid", gap: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
                  <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.9rem", margin: 0 }}>
                    {ES_PARTNERS_WATCH.signedInHeading}{partner.name ? " · " + partner.name : ""}
                  </h2>
                  <button
                    type="button"
                    onClick={() => logout.mutate(undefined, { onSuccess: () => void meQuery.refetch() })}
                    style={{ border: "1px solid #162433", background: "transparent", padding: "0.55rem 1rem", cursor: "pointer" }}
                  >
                    {ES_PARTNERS_WATCH.signOutButton}
                  </button>
                </div>

                <div style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.14)", padding: "1.4rem", display: "grid", gap: "1rem" }}>
                  <div>
                    <p style={{ fontSize: "0.85rem", fontWeight: 700, margin: "0 0 0.35rem" }}>{ES_PARTNERS_WATCH.spanishReferralLinkLabel}</p>
                    <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                      <code style={{ background: "#FAF8F4", padding: "0.5rem 0.75rem", flex: 1, wordBreak: "break-all" }}>{esReferralUrl}</code>
                      <button type="button" onClick={() => copyLink("es", esReferralUrl)} style={{ background: "#C49F53", color: "#0B1928", fontWeight: 700, border: 0, padding: "0.5rem 0.9rem", cursor: "pointer" }}>
                        {copiedKey === "es" ? ES_PARTNERS_WATCH.copiedButton : ES_PARTNERS_WATCH.copyButton}
                      </button>
                    </div>
                  </div>
                  <div>
                    <p style={{ fontSize: "0.85rem", fontWeight: 700, margin: "0 0 0.35rem" }}>{ES_PARTNERS_WATCH.referralLinkLabel}</p>
                    <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                      <code style={{ background: "#FAF8F4", padding: "0.5rem 0.75rem", flex: 1, wordBreak: "break-all" }}>{enReferralUrl}</code>
                      <button type="button" onClick={() => copyLink("en", enReferralUrl)} style={{ border: "1px solid #162433", background: "transparent", padding: "0.5rem 0.9rem", cursor: "pointer" }}>
                        {copiedKey === "en" ? ES_PARTNERS_WATCH.copiedButton : ES_PARTNERS_WATCH.copyButton}
                      </button>
                    </div>
                  </div>
                  <p style={{ color: "#4F5D6B", fontSize: "0.9rem", margin: 0 }}>{ES_PARTNERS_WATCH.commissionNote}</p>
                </div>

                <div style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.14)", padding: "1.4rem" }}>
                  <h3 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.5rem", margin: "0 0 0.75rem" }}>
                    {ES_PARTNERS_WATCH.commissionHeading}
                  </h3>
                  {sales.length === 0 ? (
                    <p style={{ color: "#4F5D6B", margin: 0 }}>{ES_PARTNERS_WATCH.noSalesYet}</p>
                  ) : (
                    <div style={{ overflowX: "auto" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                        <thead>
                          <tr>
                            <th style={{ textAlign: "left", padding: "0.5rem", borderBottom: "1px solid rgba(22,36,51,0.2)" }}>{ES_PARTNERS_WATCH.colDate}</th>
                            <th style={{ textAlign: "left", padding: "0.5rem", borderBottom: "1px solid rgba(22,36,51,0.2)" }}>{ES_PARTNERS_WATCH.colTier}</th>
                            <th style={{ textAlign: "left", padding: "0.5rem", borderBottom: "1px solid rgba(22,36,51,0.2)" }}>{ES_PARTNERS_WATCH.colAmount}</th>
                            <th style={{ textAlign: "left", padding: "0.5rem", borderBottom: "1px solid rgba(22,36,51,0.2)" }}>{ES_PARTNERS_WATCH.colCommission}</th>
                            <th style={{ textAlign: "left", padding: "0.5rem", borderBottom: "1px solid rgba(22,36,51,0.2)" }}>{ES_PARTNERS_WATCH.colStatus}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sales.map((s, idx) => (
                            <tr key={s.id ?? idx}>
                              <td style={{ padding: "0.5rem", borderBottom: "1px solid rgba(22,36,51,0.1)" }}>{s.createdAt ?? ""}</td>
                              <td style={{ padding: "0.5rem", borderBottom: "1px solid rgba(22,36,51,0.1)" }}>{s.tier ?? ""}</td>
                              <td style={{ padding: "0.5rem", borderBottom: "1px solid rgba(22,36,51,0.1)" }}>{typeof s.grossCents === "number" ? formatUsd(s.grossCents) : ""}</td>
                              <td style={{ padding: "0.5rem", borderBottom: "1px solid rgba(22,36,51,0.1)" }}>{typeof s.commissionCents === "number" ? formatUsd(s.commissionCents) : ""}</td>
                              <td style={{ padding: "0.5rem", borderBottom: "1px solid rgba(22,36,51,0.1)" }}>{s.status ?? ""}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <SharedFooter lang="es" />
    </div>
  );
}
