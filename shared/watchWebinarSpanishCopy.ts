/**
 * Spanish copy for the Watch webinar funnel. Mexican / Latin American Spanish,
 * neutral, plain, and warm. Address form: "usted", used throughout.
 *
 * Draft for review by a native Spanish speaker before launch. Prices and
 * amounts are copied from the English pages and must not change.
 */

export const ES_WEBINAR = {
  lockupDescriptor: "The Watch · Webinar",
  eyebrow: "Webinar de Beacon Momentum",
  title: "Webinar de The Watch",
  lead: "Hágase miembro de The Watch: $997 por el año.",
  partnerIntro: (partnerName: string) =>
    `${partnerName} le envió esta invitación. Nuestro programa de socios funciona a través de Trusted Internet Marketing, una marca de Beacon. ${partnerName} puede recibir una comisión si compra.`,
  videoUnsupported: "Su navegador no puede reproducir videos integrados.",
  openRecording: "Abrir la grabación del webinar",
  spanishVideoPending:
    "La versión en español de este webinar estará disponible pronto. Mientras tanto, puede ver la grabación en inglés.",
  watchEnglishVideo: "Ver el webinar en inglés",
  videoComingSoon: "El video del webinar estará disponible pronto.",
  thumbnailAlt: "¿Qué hace ahora? Construya un laboratorio en casa y un negocio en marcha con IA",
  captionsLabel: "Español",
  offerTitle: "Únase a The Watch",
  offerBody:
    "La membresía de The Watch cuesta $997 por el año. El DIY Home Lab opcional da un total de $1,497. El DIY Home Lab opcional junto con construir agentes de forma segura da un total de $1,997. Elija una sola mejora, o ninguna. Las dos mejoras no se suman.",
  dfy: "¿Quiere la construcción hecha por nosotros? Empieza en $2,497 con la membresía de The Watch y no se cobra aquí. Únase primero, luego definimos la construcción con usted.",
  continueToEnrollment: "Continuar a la inscripción del webinar",
  paymentLine:
    "Aceptamos Apple Pay, Google Pay y todas las tarjetas de crédito principales. No ofrecemos financiamiento. No somos un banco.",
  annualLine:
    "Esta es una membresía anual. Cuando se une, todo está abierto, sin esperas y sin contenido por entregas. No ofrecemos planes mensuales ni trimestrales.",
  followThroughLine:
    "Damos la hoja de ruta y un camino comprobado hacia adelante. Sin su constancia, no hay garantía.",
  faqTitle: "Preguntas frecuentes",
} as const;

export const ES_WEBINAR_FAQ = [
  {
    question: "¿Qué es The Watch?",
    answer:
      "Es la membresía anual de habilidades de IA de Beacon Momentum, con clases prácticas, guías de campo y una práctica anual que mantiene visible su propio criterio.",
  },
  {
    question: "¿Cuánto cuesta?",
    answer:
      "La membresía de The Watch cuesta $997 por el año. Si agrega el DIY Home Lab, el total es $1,497. Si agrega el DIY Home Lab y construir agentes de forma segura, el total es $1,997. Puede elegir una sola mejora, o ninguna.",
  },
  {
    question: "¿Qué es la construcción hecha por nosotros?",
    answer:
      "Es una opción en la que el equipo hace la construcción por usted. Empieza en $2,497 con la membresía de The Watch y no se cobra en esta inscripción. Únase primero, luego definimos la construcción con usted.",
  },
  {
    question: "¿La membresía se renueva?",
    answer:
      "Sí. The Watch es una membresía anual que se renueva automáticamente a $997 por el año, a menos que cancele antes de la fecha de renovación. Las mejoras opcionales hágalo usted mismo son un cargo único y no se renuevan.",
  },
  {
    question: "¿Puedo cancelar o pedir un reembolso?",
    answer:
      "Puede cancelar una renovación futura antes de su fecha escribiendo a support@beaconmomentum.com. La cancelación detiene la renovación futura, pero no acorta el año que ya pagó. Los pagos de la membresía anual no son reembolsables después de completarse el pago, salvo que la ley aplicable lo exija o que Beacon Momentum indique otra cosa por escrito.",
  },
  {
    question: "¿Para quién es?",
    answer:
      "Para personas adultas que quieren una membresía práctica de habilidades de IA, no una prueba gratis ni una suscripción con varios niveles.",
  },
] as const;

export const ES_CHECKOUT = {
  lockupDescriptor: "The Watch · Inscripción al webinar",
  title: "Hágase miembro de The Watch",
  lead: "Primero va la membresía. Usted elige su camino cuando ya está dentro.",
  membershipLabel: "Membresía de The Watch",
  membershipBody: "Un año de The Watch, con las clases incluidas.",
  membershipPrice: "$997",
  upgradesHeading: "Agregue una construcción (opcional, elija una)",
  diyLabLabel: "Agregar el DIY Home Lab",
  diyLabBody:
    "Construya el laboratorio en casa con la hoja de ruta. Su año de The Watch está incluido en el total.",
  diyLabPrice: "total $1,497",
  diyLabAgentsLabel: "Agregar el DIY Home Lab y construir agentes de forma segura",
  diyLabAgentsBody:
    "Todo lo del DIY Home Lab, más el laboratorio sobre construir agentes de forma segura. Su año de The Watch está incluido en el total.",
  diyLabAgentsPrice: "total $1,997",
  totalToday: "Su total hoy",
  fullName: "Nombre completo",
  email: "Correo electrónico",
  nameRequired: "Escriba su nombre completo.",
  emailRequired: "Escriba su correo electrónico.",
  emailInvalid: "Escriba un correo electrónico válido, como nombre@ejemplo.com.",
  termsCheckbox:
    "He revisado los términos de membresía anual, renovación, cancelación y reembolso que aparecen abajo.",
  termsRequired: "Confirme que revisó los términos de renovación anual y reembolso.",
  continueToPayment: "Continuar al pago",
  preparingPayment: "Preparando el pago seguro…",
  configurationPending: "La configuración de la inscripción está pendiente",
  confirmingPayment: "Confirmando el pago seguro…",
  confirmEnrollment: (amount: string) => `Confirmar inscripción de ${amount}`,
  reviewPaymentDetails: "Revise los datos de pago.",
  paymentFailed:
    "No se pudo completar el pago. Revise los datos e inténtelo de nuevo.",
  paymentNeedsStep:
    "Su pago necesita un paso más. Siga las instrucciones de autenticación o escriba a support@beaconmomentum.com.",
  prepareFailed:
    "No pudimos preparar el pago seguro. Inténtelo de nuevo.",
  prepareFailedContact:
    "No pudimos preparar el pago seguro. Inténtelo de nuevo o escriba a support@beaconmomentum.com.",
  notConfigured:
    "La inscripción al webinar de The Watch todavía no está configurada. Escriba a support@beaconmomentum.com.",
  buildNotConfigured:
    "Esta opción de construcción todavía no está configurada. Escriba a support@beaconmomentum.com.",
  contactSupport: "Escriba a support@beaconmomentum.com para completar su inscripción.",
  genericError: "Algo salió mal. Inténtelo de nuevo o escriba a support@beaconmomentum.com.",
  stripeNote:
    "Los datos de pago se ingresan en los campos seguros de Stripe. Beacon Momentum nunca recibe ni guarda los datos completos de su tarjeta.",
  termsTitle: "Términos de renovación, cancelación y reembolso",
  renewalLabel: "Membresía anual y renovación:",
  renewalBody:
    "The Watch es una membresía anual ($997 por el año) sin prueba gratis. Su membresía de The Watch se renueva automáticamente a $997 por el año, a menos que cancele antes de la fecha de renovación. Cualquier mejora opcional hágalo usted mismo que elija arriba es un cargo único que se hace hoy y no se renueva.",
  refundLabel: "Política de reembolsos:",
  refundBody:
    "Un pago exitoso compra el acceso por el año en curso. Salvo que la ley aplicable lo exija o que Beacon Momentum indique otra cosa por escrito para una oferta específica, los pagos de la membresía anual no son reembolsables después de completarse el pago.",
  cancellationLabel: "Cancelación:",
  cancellationBefore: "Para cancelar una renovación futura de The Watch antes de su fecha de renovación, escriba a",
  cancellationAfter:
    "desde el correo electrónico que usó para inscribirse (asunto: “The Watch enrollment support”). La cancelación detiene una renovación futura; no acorta el año que ya pagó, y su acceso sigue disponible hasta el final del año pagado, sujeto a los Términos de servicio.",
  supportLabel: "Ayuda con pagos:",
  supportBefore:
    "Si hay errores de cobro, cargos duplicados o pagos fallidos, escriba a",
  supportAfter: "antes de iniciar una disputa con su banco. Políticas completas:",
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
  succeededTitle: "Su pago está confirmado.",
  succeededBody:
    "Beacon Momentum LLC recibió su inscripción anual a The Watch. Guarde el correo con su recibo. Las instrucciones de inscripción y acceso se enviarán al correo que usó al pagar, cuando termine el proceso de alta en Beacon Community.",
  processingTitle: "Su pago se está procesando.",
  processingBody:
    "Estamos esperando la confirmación final del procesador de pagos. No envíe otro pago. Revise su correo en un momento o escriba a soporte si no recibe una confirmación.",
  failedTitle: "No pudimos confirmar el pago.",
  failedBody:
    "Esta pantalla no indica que tenga acceso activo. Vuelva a la inscripción del webinar para revisar los datos de pago o escriba a soporte para recibir ayuda.",
  unavailableTitle: "Confirme el estado de su inscripción.",
  unavailableBody:
    "No podemos verificar un pago desde esta sesión del navegador. Revise el correo que usó al pagar o escriba a soporte de Beacon con los datos de su recibo.",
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
  body: "¿Permite que Beacon use analítica propia, alojada en sus servidores y respetuosa de su privacidad, para saber qué páginas públicas son útiles? No usamos píxeles publicitarios, rastreo entre sitios ni perfiles personales.",
  learnMore: "Conozca cómo funciona",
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
  "Esta es una traducción al español para su comodidad. Si hay alguna diferencia, prevalece la versión en inglés.";
export const ES_LEGAL_ENGLISH_LINK = "Ver la versión en inglés";
