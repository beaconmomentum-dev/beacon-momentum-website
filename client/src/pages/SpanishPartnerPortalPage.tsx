/**
 * Staged Spanish Watch Webinar Partner Portal (/es/partners/watch).
 * Uses the exact same watchAffiliate tRPC procedures as WatchAffiliatePortalPage
 * (me, dashboard, leaderboard, adminOverview, requestLogin with lang: "es",
 * consumeLogin, logout). Commission rates and rules are unchanged.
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
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

function statusLabelEs(status: string): string {
  if (status === "pending_hold") return "En retención (30 días)";
  if (status === "payable") return "Disponible para pago";
  if (status === "paid") return "Pagada";
  if (status === "voided") return "Anulada";
  if (status === "on_hold") return "Retenida";
  return status;
}

function offerLabelEs(offer: string): string {
  if (offer === "watch_only") return "Membresía de The Watch";
  if (offer === "watch_diy_lab") return "DIY Home Lab";
  if (offer === "watch_diy_lab_agents") return "DIY Home Lab + agentes";
  if (offer === "done_for_you") return "Construcción hecha por nosotros";
  return offer;
}

export default function SpanishPartnerPortalPage() {
  const enabled = useWatchSpanishEnabled();
  useDocumentLanguage(enabled ? "es" : "en");
  usePageMeta({
    title: WATCH_WEBINAR_ES_METADATA.partnersWatch.title,
    description: WATCH_WEBINAR_ES_METADATA.partnersWatch.description,
    url: "/es/partners/watch",
    robots: "noindex, nofollow",
  });

  const utils = trpc.useUtils();
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const me = trpc.watchAffiliate.me.useQuery(undefined, { enabled, retry: false, refetchOnWindowFocus: false });
  const dashboard = trpc.watchAffiliate.dashboard.useQuery(undefined, {
    enabled: enabled && me.data?.role === "partner",
    retry: false,
    refetchOnWindowFocus: false,
  });
  const leaderboard = trpc.watchAffiliate.leaderboard.useQuery(undefined, {
    enabled: enabled && Boolean(me.data),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const admin = trpc.watchAffiliate.adminOverview.useQuery(undefined, {
    enabled: enabled && me.data?.role === "admin",
    retry: false,
    refetchOnWindowFocus: false,
  });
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
          void utils.watchAffiliate.me.invalidate();
          void utils.watchAffiliate.dashboard.invalidate();
          void utils.watchAffiliate.leaderboard.invalidate();
        },
        onError: () => setError("El enlace de acceso venció o no es válido. Solicite uno nuevo."),
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  if (!enabled) return <NotFound />;

  async function onRequestLogin(e: FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!email.trim()) return;
    try {
      await requestLogin.mutateAsync({ email: email.trim(), lang: "es" });
      setNotice("Si ese correo corresponde a un socio aprobado de The Watch, le enviamos un enlace de acceso de un solo uso válido por 20 minutos.");
    } catch {
      setError("No se pudo enviar el enlace de acceso en este momento. Inténtelo de nuevo.");
    }
  }

  async function onLogout() {
    await logout.mutateAsync();
    await utils.watchAffiliate.me.invalidate();
    await utils.watchAffiliate.dashboard.invalidate();
  }

  function copyLink(key: string, value: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "https://beaconmomentum.com";
  const partnerCode = dashboard.data?.partnerCode ?? "";
  const esReferralUrl = partnerCode ? origin + "/es/the-watch/webinar?ref=" + encodeURIComponent(partnerCode) : "";
  const enReferralUrl = partnerCode ? origin + "/the-watch/webinar?ref=" + encodeURIComponent(partnerCode) : "";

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

            {!me.data ? (
              <div style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.14)", padding: "2rem", maxWidth: "560px" }}>
                <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.8rem", marginTop: 0 }}>
                  {ES_PARTNERS_WATCH.title}
                </h2>
                <p style={{ color: "#4F5D6B", lineHeight: 1.65 }}>{ES_PARTNERS_WATCH.lead}</p>
                <form onSubmit={onRequestLogin} style={{ display: "grid", gap: "0.9rem", marginTop: "1.25rem" }}>
                  <label style={{ fontWeight: 700, fontSize: "0.9rem" }}>
                    {ES_PARTNERS_WATCH.emailLabel}
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="socio@ejemplo.com"
                      style={{ display: "block", width: "100%", padding: "0.75rem", marginTop: "0.35rem", border: "1px solid rgba(22,36,51,0.25)" }}
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={requestLogin.isPending}
                    style={{ background: "#C49F53", color: "#0B1928", fontWeight: 800, padding: "0.85rem 1.25rem", border: 0, cursor: "pointer", justifySelf: "start" }}
                  >
                    {requestLogin.isPending ? ES_PARTNERS_WATCH.requestingButton : ES_PARTNERS_WATCH.requestButton}
                  </button>
                </form>
                {notice && <p role="status" style={{ marginTop: "1rem", color: "#1E5E4F", fontWeight: 600 }}>{notice}</p>}
                {error && <p role="alert" style={{ marginTop: "1rem", color: "#9B2C2C", fontWeight: 600 }}>{error}</p>}
                <p style={{ marginTop: "1.5rem", fontSize: "0.88rem", color: "#4F5D6B" }}>
                  ¿Aún no es socio aprobado? Postúlese en{" "}
                  <a href="https://trustedinternetmarketing.com/es/partners" style={{ color: "#1A5C6B", fontWeight: 700 }}>
                    Trusted Internet Marketing
                  </a>.
                </p>
              </div>
            ) : me.data.role === "partner" && dashboard.data ? (
              <div style={{ display: "grid", gap: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
                  <div>
                    <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "2rem", margin: 0 }}>
                      {dashboard.data.partnerCode}
                    </h2>
                    <p style={{ margin: "0.25rem 0 0", color: "#4F5D6B" }}>
                      Código de socio: <strong>{dashboard.data.partnerCode}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void onLogout()}
                    style={{ background: "transparent", border: "1px solid rgba(22,36,51,0.3)", padding: "0.6rem 1rem", cursor: "pointer" }}
                  >
                    {ES_PARTNERS_WATCH.signOutButton}
                  </button>
                </div>

                <div style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.14)", padding: "1.5rem", display: "grid", gap: "0.9rem" }}>
                  <h3 style={{ margin: 0 }}>Sus enlaces de referido</h3>
                  <div>
                    <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#4F5D6B" }}>Webinar en español</div>
                    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginTop: "0.25rem", flexWrap: "wrap" }}>
                      <code style={{ background: "#FAF8F4", padding: "0.45rem 0.65rem", border: "1px solid rgba(22,36,51,0.12)" }}>{esReferralUrl}</code>
                      <button type="button" onClick={() => copyLink("es", esReferralUrl)} style={{ padding: "0.45rem 0.85rem", cursor: "pointer" }}>
                        {copiedKey === "es" ? "Copiado" : "Copiar"}
                      </button>
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#4F5D6B" }}>Webinar en inglés</div>
                    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginTop: "0.25rem", flexWrap: "wrap" }}>
                      <code style={{ background: "#FAF8F4", padding: "0.45rem 0.65rem", border: "1px solid rgba(22,36,51,0.12)" }}>{enReferralUrl}</code>
                      <button type="button" onClick={() => copyLink("en", enReferralUrl)} style={{ padding: "0.45rem 0.85rem", cursor: "pointer" }}>
                        {copiedKey === "en" ? "Copiado" : "Copiar"}
                      </button>
                    </div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
                  <div style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.14)", padding: "1.25rem" }}>
                    <div style={{ color: "#4F5D6B", fontSize: "0.85rem" }}>En retención (30 días)</div>
                    <strong style={{ fontSize: "1.5rem" }}>{formatUsd(dashboard.data.pendingCents)}</strong>
                  </div>
                  <div style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.14)", padding: "1.25rem" }}>
                    <div style={{ color: "#4F5D6B", fontSize: "0.85rem" }}>Disponible para pago</div>
                    <strong style={{ fontSize: "1.5rem" }}>{formatUsd(dashboard.data.payableCents)}</strong>
                  </div>
                </div>

                <p style={{ color: "#4F5D6B", margin: 0 }}>
                  El pago mensual comienza cuando su saldo disponible es de {dashboard.data.minPayoutLabel} o más.{" "}
                  {dashboard.data.payoutReady
                    ? "Su saldo disponible ya alcanza ese mínimo."
                    : "Su saldo disponible todavía está por debajo de ese mínimo."}
                </p>

                <div>
                  <h3 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.65rem" }}>Sus comisiones</h3>
                  {dashboard.data.commissions.length === 0 ? (
                    <p style={{ color: "#4F5D6B" }}>Todavía no hay comisiones registradas.</p>
                  ) : (
                    <div style={{ display: "grid", gap: "0.75rem" }}>
                      {dashboard.data.commissions.map((row) => (
                        <div key={row.id} style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.14)", padding: "1rem" }}>
                          <strong>{offerLabelEs(row.offer)}</strong>
                          <p style={{ margin: "0.35rem 0 0", color: "#4F5D6B" }}>Venta: {row.createdAt.slice(0, 10)}</p>
                          <p style={{ margin: "0.25rem 0 0" }}>Comisión: <strong>{formatUsd(row.commissionCents)}</strong></p>
                          {(row.bonusCommissionCents ?? 0) > 0 && (
                            <p style={{ margin: "0.25rem 0 0", color: "#4F5D6B" }}>
                              Fija {formatUsd(row.fixedCommissionCents ?? row.commissionCents - (row.bonusCommissionCents ?? 0))} + bono {formatUsd(row.bonusCommissionCents ?? 0)}
                            </p>
                          )}
                          <p style={{ margin: "0.25rem 0 0" }}>Estado: {statusLabelEs(row.status)}</p>
                          <p style={{ margin: "0.25rem 0 0" }}>Fecha de liberación: {row.releaseAt.slice(0, 10)}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {leaderboard.data && leaderboard.data.rows.length > 0 && (
                  <div>
                    <h3 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.65rem" }}>Tabla de socios</h3>
                    <div style={{ display: "grid", gap: "0.5rem" }}>
                      {leaderboard.data.rows.map((entry, i) => (
                        <div key={entry.partnerCode + i} style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.12)", padding: "0.75rem 1rem", display: "flex", justifyContent: "space-between" }}>
                          <span>#{i + 1} {entry.partnerName}</span>
                          <span>{entry.referredSales} ventas · {formatUsd(entry.commissionCents)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : me.data.role === "admin" && admin.data ? (
              <div style={{ background: "#fff", border: "1px solid rgba(22,36,51,0.14)", padding: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h2 style={{ margin: 0 }}>Vista de administración</h2>
                  <button type="button" onClick={() => void onLogout()} style={{ padding: "0.5rem 0.9rem", cursor: "pointer" }}>
                    {ES_PARTNERS_WATCH.signOutButton}
                  </button>
                </div>
                <p style={{ color: "#4F5D6B" }}>
                  Sesión de administrador activa. Para gestionar comisiones hechas por nosotros o revisar la lista completa, utilice también{" "}
                  <a href="/partners/watch" style={{ color: "#1A5C6B", fontWeight: 700 }}>/partners/watch</a>.
                </p>
              </div>
            ) : (
              <p style={{ color: "#4F5D6B" }}>Cargando su información de socio…</p>
            )}
          </div>
        </section>
      </main>
      <SharedFooter lang="es" />
    </div>
  );
}
