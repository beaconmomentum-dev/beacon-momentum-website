/**
 * Spanish copy for the Watch webinar funnel. Mexican / Latin American Spanish,
 * neutral, plain, and warm. Address form: "tú", used throughout.
 *
 * Draft for review by a native Spanish speaker before launch. Prices and
 * amounts are copied from the English pages and must not change.
 */

export const ES_WEBINAR = {
  lockupDescriptor: "The Watch · Webinar",
  eyebrow: "Webinar de Beacon Momentum",
  title: "Webinar de The Watch",
  lead: "Hazte miembro de The Watch por $997 al año.",
  partnerIntro: (partnerName: string) =>
    `${partnerName} te invitó. Nuestro programa de socios funciona a través de Trusted Internet Marketing, una marca de Beacon. ${partnerName} puede recibir una comisión si compras.`,
  videoUnsupported: "Tu navegador no puede reproducir videos integrados.",
  openRecording: "Abrir la grabación del webinar",
  spanishVideoPending:
    "La versión en español de este webinar estará disponible pronto. Mientras tanto, puedes ver la grabación en inglés.",
  watchEnglishVideo: "Ver el webinar en inglés",
  videoComingSoon: "El video del webinar estará disponible pronto.",
  thumbnailAlt: "¿Y ahora qué haces? Crea un home lab y un negocio en marcha con IA",
  captionsLabel: "Español",
  offerTitle: "Únete a The Watch",
  offerBody:
    "La membresía de The Watch cuesta $997 al año. El Home Lab DIY opcional da un total de $1,497. El Home Lab DIY opcional con creación segura de agentes da un total de $1,997. Elige una sola mejora, o ninguna. Las dos mejoras no se suman.",
  dfy: "¿Quieres que hagamos la construcción por ti? Empieza en $2,497 con la membresía de The Watch y no se cobra aquí. Primero hazte miembro, y la construcción se define contigo.",
  continueToEnrollment: "Continuar a la inscripción del webinar",
  paymentLine:
    "Aceptamos Apple Pay, Google Pay y todas las tarjetas de crédito principales. No ofrecemos financiamiento. No somos un banco.",
  annualLine:
    "Esta es una membresía anual. Cuando te unes, todo está abierto, sin esperas y sin contenido por entregas. No ofrecemos planes mensuales ni trimestrales.",
  followThroughLine:
    "Te damos la hoja de ruta y un camino comprobado para avanzar. Sin tu constancia, no hay garantía.",
  faqTitle: "Preguntas frecuentes",
} as const;

export const ES_WEBINAR_FAQ = [
  {
    question: "¿Qué es The Watch?",
    answer:
      "Es la membresía anual de habilidades de IA de Beacon Momentum, con clases prácticas, guías de campo y una práctica anual que mantiene visible tu propio criterio.",
  },
  {
    question: "¿Cuánto cuesta?",
    answer:
      "La membresía de The Watch cuesta $997 al año. Si agregas el Home Lab DIY, el total es $1,497. Si agregas el Home Lab DIY con creación segura de agentes, el total es $1,997. Puedes elegir una sola mejora, o ninguna.",
  },
  {
    question: "¿Qué es la construcción hecha por ustedes?",
    answer:
      "Es una opción en la que el equipo hace la construcción por ti. Empieza en $2,497 con la membresía de The Watch y no se cobra en esta inscripción. Primero te haces miembro, y la construcción se define contigo.",
  },
  {
    question: "¿La membresía se renueva?",
    answer:
      "Sí. The Watch es una membresía anual que se renueva automáticamente a $997 al año, a menos que canceles antes de la fecha de renovación. Las mejoras DIY opcionales son un cargo único y no se renuevan.",
  },
  {
    question: "¿Puedo cancelar o pedir un reembolso?",
    answer:
      "Puedes cancelar una renovación futura antes de su fecha escribiendo a support@beaconmomentum.com. La cancelación detiene la renovación futura, pero no acorta el año que ya pagaste. Los pagos de la membresía anual no son reembolsables después de completarse el pago, salvo que la ley aplicable lo exija o que Beacon Momentum indique otra cosa por escrito.",
  },
  {
    question: "¿Para quién es?",
    answer:
      "Para personas adultas que quieren una membresía práctica de habilidades de IA, no una prueba gratis ni una suscripción con varios niveles.",
  },
] as const;

export const ES_CHECKOUT = {
  lockupDescriptor: "The Watch · Inscripción al webinar",
  title: "Hazte miembro de The Watch",
  lead: "Primero va la membresía. Tú eliges tu camino cuando ya estás dentro.",
  membershipLabel: "Membresía de The Watch",
  membershipBody: "Un año de The Watch, con las clases incluidas.",
  membershipPrice: "$997",
  upgradesHeading: "Agrega una construcción (opcional, elige una)",
  diyLabLabel: "Agregar el Home Lab DIY",
  diyLabBody:
    "Construye el laboratorio tú mismo, con la hoja de ruta. Tu año de The Watch está incluido en el total.",
  diyLabPrice: "total $1,497",
  diyLabAgentsLabel: "Agregar el Home Lab DIY y la creación segura de agentes",
  diyLabAgentsBody:
    "Todo lo del Home Lab DIY, más el laboratorio sobre creación segura de agentes. Tu año de The Watch está incluido en el total.",
  diyLabAgentsPrice: "total $1,997",
  totalToday: "Tu total hoy",
  fullName: "Nombre completo",
  email: "Correo electrónico",
  nameRequired: "Escribe tu nombre completo.",
  emailRequired: "Escribe tu correo electrónico.",
  emailInvalid: "Escribe un correo electrónico válido, como nombre@ejemplo.com.",
  termsCheckbox:
    "He revisado los términos de membresía anual, renovación, cancelación y reembolso que aparecen abajo.",
  termsRequired: "Confirma que revisaste los términos de renovación anual y reembolso.",
  continueToPayment: "Continuar al pago",
  preparingPayment: "Preparando el pago seguro…",
  configurationPending: "La configuración de la inscripción está pendiente",
  confirmingPayment: "Confirmando el pago seguro…",
  confirmEnrollment: (amount: string) => `Confirmar inscripción de ${amount}`,
  reviewPaymentDetails: "Revisa los datos de pago.",
  paymentFailed:
    "No se pudo completar el pago. Revisa los datos e inténtalo de nuevo.",
  paymentNeedsStep:
    "Tu pago necesita un paso más. Sigue las instrucciones de autenticación o escribe a support@beaconmomentum.com.",
  prepareFailed:
    "No pudimos preparar el pago seguro. Inténtalo de nuevo.",
  prepareFailedContact:
    "No pudimos preparar el pago seguro. Inténtalo de nuevo o escribe a support@beaconmomentum.com.",
  notConfigured:
    "La inscripción al webinar de The Watch todavía no está configurada. Escribe a support@beaconmomentum.com.",
  buildNotConfigured:
    "Esta opción de construcción todavía no está configurada. Escribe a support@beaconmomentum.com.",
  contactSupport: "Escribe a support@beaconmomentum.com para completar tu inscripción.",
  genericError: "Algo salió mal. Inténtalo de nuevo o escribe a support@beaconmomentum.com.",
  stripeNote:
    "Los datos de pago se ingresan en los campos seguros de Stripe. Beacon Momentum nunca recibe ni guarda los datos completos de tu tarjeta.",
  termsTitle: "Términos de renovación, cancelación y reembolso",
  renewalLabel: "Membresía anual y renovación:",
  renewalBody:
    "The Watch es una membresía anual ($997 al año) sin prueba gratis. Tu membresía de The Watch se renueva automáticamente a $997 al año, a menos que canceles antes de la fecha de renovación. Cualquier mejora DIY opcional que elijas arriba es un cargo único que se hace hoy y no se renueva.",
  refundLabel: "Política de reembolsos:",
  refundBody:
    "Un pago exitoso compra el acceso por el año en curso. Salvo que la ley aplicable lo exija o que Beacon Momentum indique otra cosa por escrito para una oferta específica, los pagos de la membresía anual no son reembolsables después de completarse el pago.",
  cancellationLabel: "Cancelación:",
  cancellationBefore: "Para cancelar una renovación futura de The Watch antes de su fecha de renovación, escribe a",
  cancellationAfter:
    "desde el correo electrónico que usaste para inscribirte (asunto: “The Watch enrollment support”). La cancelación detiene una renovación futura; no acorta el año que ya pagaste, y tu acceso sigue disponible hasta el final del año pagado, sujeto a los Términos de servicio.",
  supportLabel: "Ayuda con pagos:",
  supportBefore:
    "Si hay errores de cobro, cargos duplicados o pagos fallidos, escribe a",
  supportAfter: "antes de iniciar una disputa con tu banco. Políticas completas:",
  refundPolicyLink: "Política de reembolsos y cancelación",
  refundPolicyUpdated: "(última actualización: 1 de diciembre de 2026)",
  and: "y",
  termsLink: "Términos de servicio",
} as const;

/** Maps the English server messages from the webinar checkout to Spanish. */
export function spanishCheckoutError(message: string): string {
  const text = message.trim();
  if (/not configured yet\. Please contact/i.test(text) && /build option/i.test(text)) {
    return ES_CHECKOUT.buildNotConfigured;
  }
  if (/not configured yet/i.test(text)) return ES_CHECKOUT.notConfigured;
  if (/Please contact support@beaconmomentum\.com to complete enrollment/i.test(text)) {
    return ES_CHECKOUT.contactSupport;
  }
  if (/could not prepare secure payment entry/i.test(text)) {
    return /contact/i.test(text) ? ES_CHECKOUT.prepareFailedContact : ES_CHECKOUT.prepareFailed;
  }
  // Validation errors from the server arrive as JSON or English text.
  if (/email/i.test(text)) return ES_CHECKOUT.emailInvalid;
  if (/name/i.test(text)) return ES_CHECKOUT.nameRequired;
  return ES_CHECKOUT.genericError;
}

export const ES_CONFIRMATION = {
  eyebrow: "The Watch · Estado de la inscripción al webinar",
  succeededTitle: "Tu pago está confirmado.",
  succeededBody:
    "Beacon Momentum LLC recibió tu inscripción anual a The Watch. Guarda el correo con tu recibo. Las instrucciones de inscripción y acceso se enviarán al correo que usaste al pagar, cuando termine el proceso de alta en Beacon Community.",
  processingTitle: "Tu pago se está procesando.",
  processingBody:
    "Estamos esperando la confirmación final del procesador de pagos. No envíes otro pago. Revisa tu correo en un momento o escribe a soporte si no recibes una confirmación.",
  failedTitle: "No pudimos confirmar el pago.",
  failedBody:
    "Esta pantalla no indica que tengas acceso activo. Vuelve a la inscripción del webinar para revisar los datos de pago o escribe a soporte para recibir ayuda.",
  unavailableTitle: "Confirma el estado de tu inscripción.",
  unavailableBody:
    "No podemos verificar un pago desde esta sesión del navegador. Revisa el correo que usaste al pagar o escribe a soporte de Beacon con los datos de tu recibo.",
  returnToCheckout: "Volver a la inscripción del webinar",
  returnToWebinar: "Volver al webinar",
  contactSupport: "Contactar a soporte",
} as const;

export const ES_SWITCH = {
  label: "Idioma",
  english: "English",
  spanish: "Español",
} as const;

export const ES_CONSENT = {
  ariaLabel: "Preferencia de analítica",
  body: "¿Permites que Beacon use analítica propia, alojada en sus servidores y respetuosa de tu privacidad, para saber qué páginas públicas son útiles? No usamos píxeles publicitarios, rastreo entre sitios ni perfiles personales.",
  learnMore: "Conoce cómo funciona",
  learnMoreEnglishNote: "(en inglés)",
  allow: "Permitir analítica",
  decline: "Rechazar",
} as const;

export const ES_FOOTER_LABELS: Record<string, string> = {
  Support: "Soporte",
  Privacy: "Privacidad",
  "Terms of Use": "Términos de uso",
  "Refund & cancellation policy": "Política de reembolsos y cancelación",
  "The Watch membership information": "Información de la membresía de The Watch",
  "Education & practice boundary": "Límites de educación y práctica",
  Accessibility: "Accesibilidad",
  "The Watch": "The Watch",
  "Free Webinar": "Webinar gratis",
};

export const ES_SKIP_LINK = "Saltar al contenido principal";
export const ES_LOADING = "Cargando Beacon Momentum…";

export const ES_LEGAL_NOTICE =
  "Esta es una traducción al español para tu comodidad. Si hay alguna diferencia, prevalece la versión en inglés.";
export const ES_LEGAL_ENGLISH_LINK = "Ver la versión en inglés";
