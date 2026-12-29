import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import BeaconRouteLockup from "@/components/BeaconRouteLockup";
import SharedFooter from "@/components/SharedFooter";
import { trpc } from "@/lib/trpc";
import { usePageMeta } from "@/hooks/usePageMeta";

const C = {
  deep: "#071523",
  water: "#0D263B",
  amber: "#D4A94D",
  cream: "#F7F1E5",
  mist: "rgba(247,241,229,0.72)",
  line: "rgba(212,169,77,0.28)",
};

function money(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

function statusLabel(status: string) {
  if (status === "pending_hold") return "Pending hold";
  if (status === "payable") return "Payable";
  if (status === "paid") return "Paid";
  if (status === "voided") return "Voided";
  if (status === "on_hold") return "On hold";
  return status;
}

function offerLabel(offer: string) {
  if (offer === "watch_only") return "Watch membership";
  if (offer === "watch_diy_lab") return "DIY Home Lab";
  if (offer === "watch_diy_lab_agents") return "DIY Home Lab + agents";
  if (offer === "done_for_you") return "Done-for-you";
  return offer;
}

export default function WatchAffiliatePortalPage() {
  usePageMeta({
    title: "Watch webinar partner earnings",
    description: "Sign in to see Trusted Internet Marketing Watch webinar referrals, commissions, and release dates.",
    url: "/partners/watch",
    robots: "noindex, nofollow",
  });

  const utils = trpc.useUtils();
  const me = trpc.watchAffiliate.me.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const dashboard = trpc.watchAffiliate.dashboard.useQuery(undefined, {
    enabled: me.data?.role === "partner",
    retry: false,
    refetchOnWindowFocus: false,
  });
  const leaderboard = trpc.watchAffiliate.leaderboard.useQuery(undefined, {
    enabled: Boolean(me.data),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const admin = trpc.watchAffiliate.adminOverview.useQuery(undefined, {
    enabled: me.data?.role === "admin",
    retry: false,
    refetchOnWindowFocus: false,
  });
  const requestLogin = trpc.watchAffiliate.requestLogin.useMutation();
  const consumeLogin = trpc.watchAffiliate.consumeLogin.useMutation();
  const logout = trpc.watchAffiliate.logout.useMutation();
  const attach = trpc.watchAffiliate.attachDoneForYou.useMutation();

  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [dfyEmail, setDfyEmail] = useState("");
  const [dfyAmount, setDfyAmount] = useState("2497");
  const [dfyRef, setDfyRef] = useState("");
  const [dfyPartner, setDfyPartner] = useState("");

  const token = useMemo(() => new URLSearchParams(window.location.search).get("token"), []);

  useEffect(() => {
    if (!token) return;
    consumeLogin.mutate(
      { token },
      {
        onSuccess: async () => {
          window.history.replaceState({}, "", "/partners/watch");
          await utils.watchAffiliate.invalidate();
        },
        onError: (err) => setError(err.message),
      },
    );
    // Consume the emailed token once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function sendLink(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      const result = await requestLogin.mutateAsync({ email });
      setNotice(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "We could not send a sign-in link.");
    }
  }

  async function signOut() {
    await logout.mutateAsync();
    await utils.watchAffiliate.invalidate();
  }

  async function attachDfy(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      const amountCents = Math.round(Number(dfyAmount) * 100);
      const result = await attach.mutateAsync({
        email: dfyEmail,
        amountCents,
        paymentRef: dfyRef,
        partnerCode: dfyPartner || undefined,
      });
      setNotice("Done-for-you result: " + result.action);
      await utils.watchAffiliate.invalidate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not attach that payment.");
    }
  }

  return (
    <main id="main-content" style={{ minHeight: "100vh", background: C.deep, color: C.cream, fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
      <header style={{ borderBottom: `1px solid ${C.line}`, background: "rgba(7,21,35,0.96)" }}>
        <div className="container" style={{ minHeight: "76px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <BeaconRouteLockup descriptor="Trusted Internet Marketing" href="/the-watch/webinar" textColor={C.cream} mutedColor={C.mist} compact />
          {me.data && (
            <button type="button" onClick={() => void signOut()} style={{ background: "transparent", color: C.amber, border: `1px solid ${C.line}`, minHeight: 44, padding: "0 1rem" }}>
              Sign out
            </button>
          )}
        </div>
      </header>

      <article className="container" style={{ maxWidth: 920, padding: "clamp(2rem, 5vw, 3.5rem) 1.25rem 3rem" }}>
        <p style={{ margin: 0, color: C.amber, letterSpacing: "0.14em", textTransform: "uppercase", fontSize: "0.75rem", fontWeight: 700 }}>
          Partner earnings
        </p>
        <h1 style={{ margin: "0.8rem 0 0", fontFamily: "Georgia, serif", fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 500 }}>
          Watch webinar referrals
        </h1>
        <p style={{ color: C.mist, lineHeight: 1.7 }}>
          Approved partners sign in with the email Bob put on the partner record. A one-time link opens only that partner&apos;s commissions.
        </p>

        {error && <p style={{ color: "#F5D9A0" }}>{error}</p>}
        {notice && <p style={{ color: C.amber }}>{notice}</p>}

        {!me.data && (
          <form onSubmit={(event) => void sendLink(event)} style={{ marginTop: "1.5rem", padding: "1.25rem", background: C.water, border: `1px solid ${C.line}` }}>
            <label style={{ display: "block", marginBottom: "0.75rem" }}>
              Partner email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                style={{ display: "block", width: "100%", marginTop: 8, minHeight: 44, padding: "0 0.75rem" }}
              />
            </label>
            <button type="submit" disabled={requestLogin.isPending} style={{ minHeight: 44, background: C.amber, color: C.deep, border: 0, padding: "0 1rem", fontWeight: 800 }}>
              Email me a sign-in link
            </button>
          </form>
        )}

        {me.data?.role === "partner" && dashboard.data && (
          <section style={{ marginTop: "1.75rem" }}>
            <p>
              Signed in as <strong>{me.data.partnerName}</strong> ({me.data.partnerCode}).
            </p>
            <p style={{ overflowWrap: "anywhere" }}>
              Your Watch webinar link:{" "}
              <a href={dashboard.data.partnerLink} style={{ color: C.amber }}>
                {dashboard.data.partnerLink}
              </a>
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "0.75rem", margin: "1rem 0 1.5rem" }}>
              <div style={{ background: C.water, border: `1px solid ${C.line}`, padding: "1rem" }}>Referred contacts<br /><strong>{dashboard.data.referredCount}</strong></div>
              <div style={{ background: C.water, border: `1px solid ${C.line}`, padding: "1rem" }}>Paid sales<br /><strong>{dashboard.data.salesCount}</strong></div>
              <div style={{ background: C.water, border: `1px solid ${C.line}`, padding: "1rem" }}>Pending hold<br /><strong>{money(dashboard.data.pendingCents)}</strong></div>
              <div style={{ background: C.water, border: `1px solid ${C.line}`, padding: "1rem" }}>Payable<br /><strong>{money(dashboard.data.payableCents)}</strong></div>
            </div>
            <p style={{ color: C.mist }}>
              Monthly payout starts when the payable balance is {dashboard.data.minPayoutLabel} or more.
              {dashboard.data.payoutReady ? " Your payable balance currently meets that minimum." : " Your payable balance is still under that minimum."}
            </p>
            <h2>Your commissions</h2>
            <div style={{ display: "grid", gap: "0.75rem" }}>
              {dashboard.data.commissions.map((row) => (
                <div key={row.id} style={{ background: C.water, border: `1px solid ${C.line}`, padding: "1rem" }}>
                  <strong>{offerLabel(row.offer)}</strong>
                  <p style={{ margin: "0.4rem 0 0", color: C.mist }}>Sale {row.createdAt.slice(0, 10)}</p>
                  <p style={{ margin: "0.25rem 0 0" }}>Commission {money(row.commissionCents)}</p>
                  {(row.bonusCommissionCents ?? 0) > 0 && (
                    <p style={{ margin: "0.25rem 0 0", color: C.mist }}>
                      Fixed {money(row.fixedCommissionCents ?? row.commissionCents - (row.bonusCommissionCents ?? 0))} + bonus {money(row.bonusCommissionCents ?? 0)}
                    </p>
                  )}
                  <p style={{ margin: "0.25rem 0 0" }}>Status: {statusLabel(row.status)}</p>
                  <p style={{ margin: "0.25rem 0 0" }}>Release date: {row.releaseAt.slice(0, 10)}</p>
                </div>
              ))}
            </div>
            {dashboard.data.commissions.length === 0 && <p style={{ color: C.mist }}>No commissions yet.</p>}
          </section>
        )}

        {me.data && leaderboard.data && (
          <section style={{ marginTop: "2rem" }}>
            <h2>Leaderboard</h2>
            <p style={{ color: C.mist }}>Shown to signed-in partners and Beacon admin. Buyer emails and payment details are not listed.</p>
            <div style={{ display: "grid", gap: "0.75rem" }}>
              {leaderboard.data.rows.map((row) => (
                <div key={row.partnerCode} style={{ background: C.water, border: `1px solid ${C.line}`, padding: "1rem" }}>
                  <strong>{row.partnerName}</strong>
                  <p style={{ margin: "0.4rem 0 0", color: C.mist }}>{row.referredSales} referred sale{row.referredSales === 1 ? "" : "s"}</p>
                  <p style={{ margin: "0.25rem 0 0" }}>Commissions {money(row.commissionCents)}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {me.data?.role === "admin" && admin.data && (
          <section style={{ marginTop: "2rem" }}>
            <h2>Admin commissions</h2>
            <p style={{ color: C.mist }}>
              Done-for-you is not sold on the webinar checkout. If a later done-for-you payment cannot be tied automatically, attach it here.
            </p>
            <form onSubmit={(event) => void attachDfy(event)} style={{ display: "grid", gap: "0.75rem", marginBottom: "1.25rem" }}>
              <input placeholder="Buyer email" value={dfyEmail} onChange={(e) => setDfyEmail(e.target.value)} required style={{ minHeight: 44, padding: "0 0.75rem" }} />
              <input placeholder="Amount paid in dollars" value={dfyAmount} onChange={(e) => setDfyAmount(e.target.value)} required style={{ minHeight: 44, padding: "0 0.75rem" }} />
              <input placeholder="Payment reference" value={dfyRef} onChange={(e) => setDfyRef(e.target.value)} required style={{ minHeight: 44, padding: "0 0.75rem" }} />
              <input placeholder="Partner code if needed" value={dfyPartner} onChange={(e) => setDfyPartner(e.target.value)} style={{ minHeight: 44, padding: "0 0.75rem" }} />
              <button type="submit" style={{ minHeight: 44, background: C.amber, color: C.deep, border: 0, fontWeight: 800 }}>Attach done-for-you payment</button>
            </form>
            <div style={{ display: "grid", gap: "0.75rem" }}>
              {admin.data.commissions.map((row) => (
                <div key={row.id} style={{ background: C.water, border: `1px solid ${C.line}`, padding: "1rem" }}>
                  <strong>{row.partnerCode}</strong>
                  <p style={{ margin: "0.4rem 0 0", color: C.mist }}>{row.buyerEmail}</p>
                  <p style={{ margin: "0.25rem 0 0" }}>{money(row.commissionCents)} · {statusLabel(row.status)}</p>
                  {(row.bonusCommissionCents ?? 0) > 0 && (
                    <p style={{ margin: "0.25rem 0 0", color: C.mist }}>
                      Fixed {money(row.fixedCommissionCents ?? row.commissionCents - (row.bonusCommissionCents ?? 0))} + bonus {money(row.bonusCommissionCents ?? 0)}
                    </p>
                  )}
                  <p style={{ margin: "0.25rem 0 0" }}>Release date: {row.releaseAt.slice(0, 10)}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <p style={{ marginTop: "2rem" }}>
          <Link href="/the-watch/webinar" style={{ color: C.amber }}>Back to the Watch webinar</Link>
        </p>
      </article>
      <SharedFooter />
    </main>
  );
}
