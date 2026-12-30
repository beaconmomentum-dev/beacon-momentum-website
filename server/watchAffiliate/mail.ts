import { CAPTURE_FROM_EMAIL, CAPTURE_FROM_NAME } from "../captureEmail";
import { deliverHomeLabMail, HOME_LAB_TRACKING_OFF, type HomeLabMailClient, type HomeLabOutboundMail } from "../homeLab/mail";
import { ES_PARTNER_EMAIL } from "../../shared/spanishPublicCopy";

export function buildWatchAffiliateLoginMail(input: {
  email: string;
  loginUrl: string;
  lang?: "en" | "es";
}): HomeLabOutboundMail {
  const isEs = input.lang === "es";
  const text = isEs
    ? [
        ES_PARTNER_EMAIL.text(input.loginUrl),
        "",
        "Beacon Momentum LLC",
        "support@beaconmomentum.com",
      ].join("\n")
    : [
        "Use this one-time link to open your Trusted Internet Marketing partner earnings.",
        "",
        input.loginUrl,
        "",
        "The link expires in 20 minutes and can be used once.",
        "If you did not ask for this, you can ignore the message.",
        "",
        "Beacon Momentum LLC",
        "support@beaconmomentum.com",
      ].join("\n");
  return {
    to: input.email,
    from: { email: CAPTURE_FROM_EMAIL, name: CAPTURE_FROM_NAME },
    subject: isEs ? ES_PARTNER_EMAIL.subject : "Your Watch webinar partner sign-in link",
    text,
    html: `<pre style="font-family:Menlo,monospace;font-size:13px;white-space:pre-wrap">${text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")}</pre>`,
    trackingSettings: HOME_LAB_TRACKING_OFF,
  };
}

export async function deliverWatchAffiliateMail(
  mail: HomeLabOutboundMail,
  options: { apiKey?: string; client?: HomeLabMailClient } = {},
): Promise<boolean> {
  return deliverHomeLabMail(mail, options);
}
