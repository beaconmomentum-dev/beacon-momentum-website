import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { subscribeToBeaconBrief } from "@/lib/ghl";

type Status = "idle" | "sending" | "success" | "error";

/**
 * Homepage email capture. Posts to the same same-origin capture relay
 * (/api/trpc/capture.submit, event newsletter_signup) that the Signal
 * "Join the Brief" form uses.
 */
export default function HomeEmailCapture({ lang = "en" }: { lang?: "en" | "es" } = {}) {
  const es = lang === "es";
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    if (!value) return;
    setStatus("sending");
    try {
      const accepted = await subscribeToBeaconBrief(value);
      setStatus(accepted ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section aria-labelledby="home-email-capture-heading" className="home-email-capture" id="free-brief">
      <div className="container home-email-capture-grid">
        <div>
          <p className="home-eyebrow">{es ? "Gratis · The Beacon Brief" : "Free · The Beacon Brief"}</p>
          <h2 id="home-email-capture-heading">{es ? "Reciba una nota útil por semana, en lenguaje claro." : "Get one useful note a week, in plain language."}</h2>
          <p className="home-email-capture-copy">
            {es ? "The Beacon Brief es un correo semanal gratuito: lo más útil de The Signal, lo que estoy aprendiendo en mi laboratorio en casa y un paso práctico que usted puede probar. Escrito o aprobado por mí, palabra por palabra. Puede cancelar su suscripción cuando quiera." : "The Beacon Brief is a free weekly email: the most useful public Signal writing, what I am learning in my home lab, and one practical thing you can try. Written or approved by me, every word. Unsubscribe anytime."}
          </p>
        </div>
        <div className="home-email-capture-form-wrap">
          {status === "success" ? (
            <p className="home-email-capture-success" role="status">
              {es ? "Gracias. Su correo me llegó y ya está en la lista de The Beacon Brief gratuito." : "Thank you. Your email reached me, and you are on the list for the free Beacon Brief."}
            </p>
          ) : (
            <form className="home-email-capture-form" onSubmit={onSubmit}>
              <label htmlFor="home-email-capture-input">{es ? "Correo electrónico" : "Email address"}</label>
              <div className="home-email-capture-row">
                <input
                  autoComplete="email"
                  id="home-email-capture-input"
                  inputMode="email"
                  name="email"
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={es ? "usted@ejemplo.com" : "you@example.com"}
                  required
                  type="email"
                  value={email}
                />
                <button disabled={status === "sending"} type="submit">
                  {status === "sending" ? (es ? "Enviando…" : "Sending…") : (es ? "Enviarme el Brief" : "Send me the Brief")}
                  <ArrowRight aria-hidden="true" size={15} />
                </button>
              </div>
              {status === "error" && (
                <p className="home-email-capture-error" role="alert">
                  {es ? "No pudimos enviar su solicitud. Intente de nuevo en unos minutos o escriba a support@beaconmomentum.com." : "That did not go through. Please try again in a few minutes, or write to support@beaconmomentum.com."}
                </p>
              )}
            </form>
          )}
          <p className="home-email-capture-fine">
            {es ? <>Gratis. Sin correo basura. Consulte la <Link href="/es/privacy">política de privacidad</Link>.</> : <>Free. No spam. See the <Link href="/privacy">privacy policy</Link>.</>}
          </p>
        </div>
      </div>
      <style>{`
        .home-email-capture { background: #F5F3EC; border-bottom: 1px solid rgba(22,36,51,.1); color: #162433; padding: clamp(2.6rem,5vw,4rem) 0; }
        .home-email-capture-grid { align-items: center; display: grid; gap: clamp(1.6rem,4vw,3.5rem); grid-template-columns: minmax(0,1.15fr) minmax(0,.85fr); max-width: 1100px; }
        .home-email-capture h2 { font-family: var(--beacon-display); font-size: clamp(1.7rem,3.2vw,2.4rem); line-height: 1.1; margin: .7rem 0 0; }
        .home-email-capture-copy { color: rgba(22,36,51,.78); font-size: 1rem; line-height: 1.7; margin: .9rem 0 0; max-width: 600px; }
        .home-email-capture-form label { color: #162433; display: block; font-family: var(--beacon-ui); font-size: .74rem; font-weight: 700; letter-spacing: .08em; margin-bottom: .5rem; text-transform: uppercase; }
        .home-email-capture-row { display: flex; flex-wrap: wrap; gap: .6rem; }
        .home-email-capture-row input { background: #fff; border: 1.5px solid rgba(22,36,51,.3); color: #162433; flex: 1 1 200px; font-size: 1rem; min-width: 0; padding: .85rem 1rem; }
        .home-email-capture-row input:focus { border-color: #C49F53; outline: 2px solid rgba(196,159,83,.45); outline-offset: 1px; }
        .home-email-capture-row button { align-items: center; background: #162433; border: 0; color: #F5F3EC; cursor: pointer; display: inline-flex; font-family: var(--beacon-ui); font-size: .76rem; font-weight: 800; gap: .45rem; letter-spacing: .06em; padding: .9rem 1.15rem; text-transform: uppercase; }
        .home-email-capture-row button:hover { background: #223345; }
        .home-email-capture-row button[disabled] { cursor: wait; opacity: .7; }
        .home-email-capture-fine { color: rgba(22,36,51,.62); font-size: .8rem; margin: .7rem 0 0; }
        .home-email-capture-fine a { color: #162433; }
        .home-email-capture-success { background: rgba(46,125,107,.1); border: 1px solid rgba(46,125,107,.4); color: #162433; font-size: .98rem; line-height: 1.6; margin: 0; padding: 1rem 1.2rem; }
        .home-email-capture-error { color: #8a2b1f; font-size: .88rem; margin: .6rem 0 0; }
        @media (max-width: 820px) { .home-email-capture-grid { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}
