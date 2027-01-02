import { useState, type FormEvent } from "react";
import { trpc } from "@/lib/trpc";
import { getWatchPartnerRef, readWatchPartnerRefFromLocation } from "@/lib/watchPartnerRef";
import { trackWatchWebinarFunnelEvent, WATCH_WEBINAR_FUNNEL_EVENTS } from "@/lib/watchWebinarFunnel";
import { WATCH_REPLAY_FORM_COPY, watchReplayPrivacyPath, type WatchReplayLanguage } from "@shared/watchReplayCapture";

const C = {
  deep: "#071523",
  water: "#0D263B",
  amber: "#D4A94D",
  cream: "#F7F1E5",
  mist: "rgba(247,241,229,0.72)",
  line: "rgba(212,169,77,0.28)",
};

/**
 * Optional "email me the replay" form under the Watch webinar player.
 * It never touches the player. It renders nothing unless the server has the
 * feature switched on (WATCH_REPLAY_CAPTURE_ENABLED=1).
 */
export default function WatchReplayCaptureForm({ lang }: { lang: WatchReplayLanguage }) {
  const copy = WATCH_REPLAY_FORM_COPY[lang];
  const status = trpc.watchReplayCapture.status.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const request = trpc.watchReplayCapture.request.useMutation();
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  if (!status.data?.enabled) return null;

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setError(copy.invalid);
      return;
    }
    setState("sending");
    const partnerCode = getWatchPartnerRef()?.code ?? readWatchPartnerRefFromLocation() ?? undefined;
    try {
      await request.mutateAsync({ email: value, lang, partnerCode, website: website || undefined });
      setState("done");
      // Counted only after the server accepted the request, and only under the
      // site's existing analytics consent rules.
      trackWatchWebinarFunnelEvent(WATCH_WEBINAR_FUNNEL_EVENTS.emailCapture, lang);
    } catch (err) {
      setState("idle");
      const code = (err as { data?: { code?: string } } | null)?.data?.code;
      setError(code === "TOO_MANY_REQUESTS" ? copy.rateLimited : code === "BAD_REQUEST" ? copy.invalid : copy.error);
    }
  };

  const id = "watch-replay-email-" + lang;
  return (
    <section
      aria-labelledby={id + "-line"}
      data-testid="watch-replay-capture"
      style={{ marginTop: "1rem", padding: "1rem 1.25rem", background: C.water, border: "1px solid " + C.line }}
    >
      <p id={id + "-line"} style={{ margin: 0, fontWeight: 600, lineHeight: 1.5 }}>
        {copy.line}
      </p>
      {state === "done" ? (
        <p role="status" data-testid="watch-replay-capture-done" style={{ margin: "0.6rem 0 0", color: C.mist, lineHeight: 1.6 }}>
          {copy.success}
        </p>
      ) : (
        <form onSubmit={onSubmit} noValidate style={{ marginTop: "0.6rem" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", alignItems: "center" }}>
            <label htmlFor={id} style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
              {copy.label}
            </label>
            <input
              id={id}
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              placeholder={copy.placeholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                flex: "1 1 240px",
                minHeight: "44px",
                padding: "0.6rem 0.75rem",
                fontSize: "1rem",
                color: C.cream,
                background: C.deep,
                border: "1px solid " + C.line,
              }}
            />
            {/* Honeypot: hidden from people and screen readers. */}
            <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
              <label htmlFor={id + "-website"}>Website</label>
              <input
                id={id + "-website"}
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={state === "sending"}
              style={{
                minHeight: "44px",
                padding: "0.6rem 1rem",
                background: "transparent",
                color: C.amber,
                border: "1px solid " + C.amber,
                fontWeight: 700,
                fontSize: "0.85rem",
                letterSpacing: "0.04em",
                cursor: state === "sending" ? "wait" : "pointer",
              }}
            >
              {state === "sending" ? copy.sending : copy.button}
            </button>
          </div>
          {error && (
            <p role="alert" style={{ margin: "0.5rem 0 0", color: "#F2B8A0", lineHeight: 1.5 }}>
              {error}
            </p>
          )}
        </form>
      )}
      <p style={{ margin: "0.6rem 0 0", fontSize: "0.88rem", color: C.mist, lineHeight: 1.5 }}>
        {copy.privacyBefore}
        <a href={watchReplayPrivacyPath(lang)} style={{ color: C.amber, textDecoration: "underline" }}>
          {copy.privacyLink}
        </a>
        {copy.privacyAfter}
      </p>
    </section>
  );
}
