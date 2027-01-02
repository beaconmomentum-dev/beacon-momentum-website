/**
 * Optional "email me the replay" capture on the Watch webinar pages.
 *
 * Copy, chapters and timing for the double opt-in and the three follow-ups.
 * Draft copy for Bob's review. The Spanish needs native-speaker review.
 * Nothing here sends mail; the server module does that only when enabled.
 */

export type WatchReplayLanguage = "en" | "es";

export const WATCH_REPLAY_CONFIRM_TTL_MS = 48 * 60 * 60 * 1000;
export const WATCH_REPLAY_DAY_MS = 24 * 60 * 60 * 1000;
/** Follow-ups after confirmation: day 0 right away, then about day 2 and day 5. */
export const WATCH_REPLAY_FOLLOWUP_DELAYS_MS = {
  day0: 0,
  day2: 2 * WATCH_REPLAY_DAY_MS,
  day5: 5 * WATCH_REPLAY_DAY_MS,
} as const;
export type WatchReplayFollowup = keyof typeof WATCH_REPLAY_FOLLOWUP_DELAYS_MS;
export const WATCH_REPLAY_FOLLOWUPS: WatchReplayFollowup[] = ["day0", "day2", "day5"];

/** Unconfirmed requests are dropped after this long. */
export const WATCH_REPLAY_PENDING_KEEP_MS = 30 * WATCH_REPLAY_DAY_MS;
/** Unsubscribed records keep only the email, so a later request is not mailed by mistake, then are dropped. */
export const WATCH_REPLAY_UNSUBSCRIBED_KEEP_MS = 30 * WATCH_REPLAY_DAY_MS;

export const WATCH_REPLAY_POSTAL_ADDRESS = "PO Box 244, Cheshire, MA 01225";

export const WATCH_REPLAY_PATHS = {
  confirm: "/the-watch/webinar/replay-email/confirm",
  unsubscribe: "/the-watch/webinar/replay-email/unsubscribe",
} as const;

export function watchReplayPageUrl(lang: WatchReplayLanguage): string {
  return lang === "es"
    ? "https://beaconmomentum.com/es/the-watch/webinar"
    : "https://beaconmomentum.com/the-watch/webinar";
}

export function watchReplayCheckoutUrl(lang: WatchReplayLanguage): string {
  return lang === "es"
    ? "https://beaconmomentum.com/es/the-watch/webinar-checkout"
    : "https://beaconmomentum.com/the-watch/webinar-checkout";
}

export function watchReplayPrivacyPath(lang: WatchReplayLanguage): string {
  return lang === "es" ? "/es/privacy" : "/privacy";
}

/**
 * Chapters follow the section changes in the recordings' own caption files
 * (/media/webinar/the-watch-webinar-en.vtt and -es.vtt). The Spanish recording
 * runs longer, so its times differ.
 */
export const WATCH_REPLAY_CHAPTERS: Record<WatchReplayLanguage, Array<{ time: string; title: string }>> = {
  en: [
    { time: "0:00", title: "Welcome: What do I do now?" },
    { time: "11:08", title: "The road for this hour, and is it too late to start over?" },
    { time: "12:32", title: "Will AI replace me, or can I use it and keep my judgment?" },
    { time: "23:06", title: "Can I learn this if I'm not technical?" },
    { time: "29:36", title: "What should I do next?" },
    { time: "39:00", title: "Turning one useful thing into something real" },
    { time: "42:40", title: "Feeding your family while you build" },
    { time: "52:56", title: "The part most teaching leaves out: keeping going with people" },
    { time: "1:09:14", title: "Before we close" },
  ],
  es: [
    { time: "0:00", title: "Bienvenida: ¿Qué hago ahora?" },
    { time: "12:21", title: "El recorrido de esta hora, y ¿es demasiado tarde para empezar de nuevo?" },
    { time: "13:48", title: "¿La IA me reemplazará, o puedo usarla y conservar mi criterio?" },
    { time: "24:51", title: "¿Puedo aprender esto si no soy una persona técnica?" },
    { time: "31:44", title: "¿Qué debo hacer ahora?" },
    { time: "41:55", title: "Cómo convertir esa cosa útil en algo real" },
    { time: "45:47", title: "Alimentar a su familia mientras construye" },
    { time: "56:35", title: "La parte que la mayoría de las enseñanzas deja fuera: seguir adelante con otras personas" },
    { time: "1:13:45", title: "Antes de cerrar" },
  ],
};

export const WATCH_REPLAY_FORM_COPY = {
  en: {
    line: "Optional: email me the replay link and a few follow-up notes.",
    label: "Email address",
    placeholder: "you@example.com",
    button: "Email me the replay",
    sending: "Sending…",
    privacyBefore: "We'll email you a link to confirm first. See our ",
    privacyLink: "privacy policy",
    privacyAfter: ".",
    success: "Thank you. Please check your email and click the confirmation link. Nothing else is sent until you confirm.",
    invalid: "Please enter a valid email address.",
    rateLimited: "Too many requests. Please wait a few minutes and try again.",
    error: "We couldn't take your request just now. Please try again later.",
  },
  es: {
    line: "Opcional: envíeme por correo el enlace de la repetición y algunas notas de seguimiento.",
    label: "Correo electrónico",
    placeholder: "sucorreo@example.com",
    button: "Envíeme la repetición",
    sending: "Enviando…",
    privacyBefore: "Primero le enviaremos un enlace para confirmar. Consulte nuestro ",
    privacyLink: "aviso de privacidad",
    privacyAfter: ".",
    success: "Gracias. Revise su correo y haga clic en el enlace de confirmación. No se envía nada más hasta que usted confirme.",
    invalid: "Escriba un correo electrónico válido.",
    rateLimited: "Demasiadas solicitudes. Espere unos minutos e inténtelo de nuevo.",
    error: "No pudimos recibir su solicitud en este momento. Inténtelo de nuevo más tarde.",
  },
} as const;

export interface WatchReplayEmail {
  subject: string;
  text: string;
}

function chapterLines(lang: WatchReplayLanguage): string[] {
  return WATCH_REPLAY_CHAPTERS[lang].map((c) => c.time + "  " + c.title);
}

function footer(lang: WatchReplayLanguage, unsubscribeUrl: string, kind: "confirm" | "followup"): string[] {
  if (lang === "es") {
    return [
      "",
      "Bob Burr",
      "Beacon Momentum LLC",
      "https://beaconmomentum.com",
      "",
      kind === "confirm"
        ? "Recibió este correo porque alguien pidió la repetición del webinar de The Watch con esta dirección. Si no fue usted, ignórelo y no le enviaremos nada."
        : "Recibe este correo porque pidió la repetición del webinar de The Watch y confirmó su dirección.",
      "Cancelar la suscripción con un clic: " + unsubscribeUrl,
      "",
      "Beacon Momentum LLC, " + WATCH_REPLAY_POSTAL_ADDRESS,
    ];
  }
  return [
    "",
    "Bob Burr",
    "Beacon Momentum LLC",
    "https://beaconmomentum.com",
    "",
    kind === "confirm"
      ? "You got this email because someone asked for the Watch webinar replay with this address. If that wasn't you, ignore it and we won't send anything."
      : "You're getting this because you asked for the Watch webinar replay and confirmed your address.",
    "Unsubscribe in one click: " + unsubscribeUrl,
    "",
    "Beacon Momentum LLC, " + WATCH_REPLAY_POSTAL_ADDRESS,
  ];
}

export function buildWatchReplayConfirmEmail(input: {
  lang: WatchReplayLanguage;
  confirmUrl: string;
  unsubscribeUrl: string;
}): WatchReplayEmail {
  const { lang } = input;
  const lines =
    lang === "es"
      ? [
          "Hola:",
          "",
          "Usted pidió que le enviáramos por correo la repetición del webinar de The Watch.",
          "",
          "Confirme su correo con este enlace:",
          input.confirmUrl,
          "",
          "El enlace vence en 48 horas. Después de confirmar, le enviaremos el enlace de la repetición con los capítulos del video, y luego dos notas más, unos dos y cinco días después. Puede cancelar la suscripción cuando quiera.",
        ]
      : [
          "Hello,",
          "",
          "You asked us to email you the replay of The Watch webinar.",
          "",
          "Please confirm your email with this link:",
          input.confirmUrl,
          "",
          "The link expires in 48 hours. After you confirm, we'll send the replay link with the video chapters, and then two more notes, about two and five days later. You can unsubscribe at any time.",
        ];
  return {
    subject:
      lang === "es"
        ? "Confirme su correo para recibir la repetición del webinar de The Watch"
        : "Please confirm your email for The Watch webinar replay",
    text: [...lines, ...footer(lang, input.unsubscribeUrl, "confirm")].join("\n"),
  };
}

export function buildWatchReplayFollowupEmail(input: {
  lang: WatchReplayLanguage;
  step: WatchReplayFollowup;
  unsubscribeUrl: string;
}): WatchReplayEmail {
  const { lang, step } = input;
  const replay = watchReplayPageUrl(lang);
  const checkout = watchReplayCheckoutUrl(lang);
  let subject: string;
  let lines: string[];
  if (lang === "es") {
    if (step === "day0") {
      subject = "La repetición del webinar de The Watch";
      lines = [
        "Hola:",
        "",
        "Gracias por confirmar. Aquí está la repetición del webinar de The Watch:",
        replay,
        "",
        "Capítulos:",
        ...chapterLines(lang),
        "",
        "Puede verla cuando le convenga y volver a las partes que quiera repasar.",
      ];
    } else if (step === "day2") {
      subject = "Una práctica sencilla del webinar de The Watch";
      lines = [
        "Hola:",
        "",
        "En el webinar le pedí que tomara una hoja y terminara esta frase con sus propias palabras: \"El próximo capítulo es para...\"",
        "",
        "Si todavía no lo ha hecho, puede hacerlo hoy. Luego escriba una cosa útil que podría hacer, y para quién. No tiene que ser grande. Algo pequeño que pueda mostrarle a una persona real es un buen comienzo.",
        "",
        "Si quiere volver a ver esa parte, está en el capítulo \"Antes de cerrar\", cerca del minuto 1:13:",
        replay,
        "",
        "Y si tiene una pregunta, responda a este correo. Lo leo.",
      ];
    } else {
      subject = "Seguir adelante, y qué incluye The Watch";
      lines = [
        "Hola:",
        "",
        "Una idea del webinar: lo que a muchas personas les cuesta hacer solas es seguir adelante después del primer intento, la primera pantalla confusa y la primera semana tranquila. The Watch existe para eso: una hoja de ruta y personas que notan si usted se detiene.",
        "",
        "La membresía de The Watch cuesta $997 por el año. El DIY Home Lab opcional da un total de $1,497. El DIY Home Lab opcional junto con construir agentes de forma segura da un total de $1,997. Elija una sola mejora, o ninguna.",
        "",
        "Aceptamos Apple Pay, Google Pay y todas las tarjetas de crédito principales. No ofrecemos financiamiento. No somos un banco.",
        "",
        "Si quiere ver los detalles:",
        checkout,
        "",
        "Y si todavía no ha visto la repetición, aquí está:",
        replay,
        "",
        "Damos la hoja de ruta y un camino comprobado hacia adelante. Sin su constancia, no hay garantía.",
        "",
        "Esta es la última nota de esta serie.",
      ];
    }
  } else if (step === "day0") {
    subject = "Your Watch webinar replay";
    lines = [
      "Hello,",
      "",
      "Thank you for confirming. Here is the replay of The Watch webinar:",
      replay,
      "",
      "Chapters:",
      ...chapterLines(lang),
      "",
      "You can watch it whenever it suits you, and come back to any part you want to see again.",
    ];
  } else if (step === "day2") {
    subject = "One small practice from The Watch webinar";
    lines = [
      "Hello,",
      "",
      "In the webinar I asked you to take a sheet of paper and finish this sentence in your own words: \"The next chapter is for...\"",
      "",
      "If you haven't done that yet, today is a fine time. Then write down one useful thing you could do, and who it is for. It doesn't have to be big. Something small that you can show to one real person is a good start.",
      "",
      "If you'd like to watch that part again, it's in the chapter \"Before we close,\" near 1:09:",
      replay,
      "",
      "And if you have a question, reply to this email. I read them.",
    ];
  } else {
    subject = "Keeping going, and what The Watch includes";
    lines = [
      "Hello,",
      "",
      "One idea from the webinar: what most people cannot do alone is keep going after the first try, the first confusing screen, and the first quiet week. The Watch is there for that: a roadmap, and people who notice if you stall.",
      "",
      "Watch membership is $997 for the year. Optional DIY Home Lab is a total of $1,497. Optional DIY Home Lab and building agents securely is a total of $1,997. Choose one upgrade, or none.",
      "",
      "We take Apple Pay, Google Pay, and all major credit cards. We do not offer financing. We are not a bank.",
      "",
      "If you'd like to see the details:",
      checkout,
      "",
      "And if you haven't watched the replay yet, here it is:",
      replay,
      "",
      "We provide the roadmap and a proven path forward. Without your follow-through, there is no guarantee.",
      "",
      "This is the last note in this series.",
    ];
  }
  return { subject, text: [...lines, ...footer(lang, input.unsubscribeUrl, "followup")].join("\n") };
}
