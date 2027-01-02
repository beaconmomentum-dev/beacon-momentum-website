/**
 * Draft Spanish versions of the privacy, terms, and refund pages for the
 * Spanish Watch webinar funnel. Mexican / Latin American Spanish, "usted".
 * Draft for native-speaker review. The English versions remain authoritative.
 */

export type LegalBlock =
  | { kind: "p"; text: string }
  | { kind: "h2"; text: string }
  | { kind: "h3"; text: string }
  | { kind: "table"; headers: string[]; rows: string[][] }
  | { kind: "note"; label: string; text: string };

export interface LegalDocument {
  path: string;
  englishPath: string;
  eyebrow: string;
  title: string;
  updated: string;
  blocks: LegalBlock[];
}

export const ES_PRIVACY: LegalDocument = {
  path: "/es/privacy",
  englishPath: "/privacy",
  eyebrow: "Legal",
  title: "Aviso de privacidad",
  updated: "Última actualización: 13 de junio de 2026 · Vigente desde: 13 de junio de 2026",
  blocks: [
    {
      kind: "p",
      text: "Beacon Momentum (“Beacon”, “nosotros” o “nuestro”) se compromete a proteger su información personal. Este Aviso de privacidad explica qué datos recopilamos, por qué los recopilamos, cómo los usamos y cuáles son sus derechos sobre esos datos. Se aplica a todas las personas que visitan o usan beaconmomentum.com y cualquier sitio relacionado de Beacon.",
    },
    {
      kind: "p",
      text: "Si se encuentra en el Espacio Económico Europeo (EEE), el Reino Unido o Suiza, este aviso también describe cómo cumplimos con el Reglamento General de Protección de Datos (RGPD) y las leyes nacionales equivalentes. Aunque Beacon Momentum es una empresa de Estados Unidos que no hace mercadotecnia activa fuera de Estados Unidos, reconocemos que nuestro sitio web se puede visitar desde cualquier parte del mundo, y extendemos derechos equivalentes a los del RGPD a todas las personas usuarias, sin importar dónde se encuentren.",
    },
    { kind: "h2", text: "1. Quiénes somos" },
    {
      kind: "p",
      text: "Beacon Momentum LLC es el responsable del tratamiento de la información personal recopilada a través de este sitio web. Beacon Momentum LLC es una sociedad de responsabilidad limitada constituida conforme a las leyes del estado de Wyoming, con domicilio registrado en 1309 Coffeen Avenue, Suite 19387, Sheridan, Wyoming 82801, Estados Unidos. Nuestra dirección postal es PO Box 244, Cheshire, Massachusetts 01225. Puede comunicarse con nosotros sobre temas de privacidad de datos en support@beaconmomentum.com o llamando al (888) 437-7657.",
    },
    { kind: "h2", text: "2. Información que recopilamos" },
    { kind: "h3", text: "Información que nos da directamente" },
    {
      kind: "p",
      text: "Recopilamos la información que nos da voluntariamente cuando interactúa con Beacon, por ejemplo: su nombre y correo electrónico cuando se suscribe al boletín Beacon Brief; su correo electrónico y sus respuestas cuando completa la Pathfinder Assessment; su nombre, correo electrónico e información de pago cuando compra un programa o una membresía de Beacon; y cualquier información que incluya cuando se comunica con nosotros directamente. Si usted elige el formulario opcional para recibir la repetición por correo en la página del webinar de The Watch, también recopilamos su correo electrónico, su idioma y cualquier código de referido de socio del enlace por el que llegó, para que una compra posterior todavía pueda acreditar a ese socio. Primero le enviamos un correo de confirmación, y solo enviamos la repetición y los correos de seguimiento después de que usted confirme.",
    },
    { kind: "h3", text: "Información que se recopila automáticamente" },
    {
      kind: "p",
      text: "Cuando visita nuestro sitio web, recopilamos automáticamente cierta información técnica, como su dirección IP (anonimizada cuando es posible), el tipo y la versión de su navegador, su sistema operativo, la URL de referencia, las páginas que visita y el tiempo que pasa en ellas. Esta información se recopila mediante herramientas de analítica y se usa de forma agregada para entender cómo se usa nuestro contenido. No usamos estos datos para crear perfiles individuales con fines publicitarios.",
    },
    { kind: "h3", text: "Cookies y tecnologías similares" },
    {
      kind: "p",
      text: "Usamos un número limitado de cookies para operar y mejorar nuestro sitio web. Se describen en detalle en nuestra Política de cookies (en inglés). No usamos cookies publicitarias ni tecnologías de rastreo entre sitios.",
    },
    { kind: "h2", text: "3. Base legal para el tratamiento (RGPD)" },
    {
      kind: "p",
      text: "Para las personas usuarias en el EEE, el Reino Unido o Suiza, tratamos sus datos personales solo cuando tenemos una base legal para hacerlo conforme al artículo 6 del RGPD. La siguiente tabla describe la base de cada tipo de tratamiento:",
    },
    {
      kind: "table",
      headers: ["Actividad de tratamiento", "Base legal"],
      rows: [
        ["Envío del boletín Beacon Brief", "Consentimiento (art. 6(1)(a)): se suscribe de forma explícita"],
        ["Entrega de un programa o membresía que compró", "Ejecución de un contrato (art. 6(1)(b))"],
        ["Procesamiento del pago de una compra", "Ejecución de un contrato (art. 6(1)(b))"],
        ["Respuesta a sus consultas directas", "Interés legítimo (art. 6(1)(f)): responder a comunicaciones que usted inició"],
        ["Analítica del sitio web (anonimizada o agregada)", "Interés legítimo (art. 6(1)(f)): entender cómo se usa nuestro contenido"],
        ["Cumplimiento de obligaciones legales (por ejemplo, registros fiscales)", "Obligación legal (art. 6(1)(c))"],
      ],
    },
    { kind: "h2", text: "4. Cómo usamos su información" },
    {
      kind: "p",
      text: "Usamos la información que recopilamos para ofrecer y mejorar nuestros servicios, por ejemplo: enviar el Beacon Brief y las comunicaciones de programas a los que se suscribió; llevarle al camino de Beacon adecuado según los resultados de su Pathfinder Assessment; procesar pagos y completar inscripciones a programas; responder a sus preguntas y solicitudes de soporte; entender patrones de uso agregados para mejorar nuestro contenido; y cumplir con las leyes y regulaciones aplicables.",
    },
    {
      kind: "p",
      text: "No vendemos su información personal a terceros. No usamos sus datos para mostrarle anuncios en otras plataformas. No tomamos decisiones automatizadas que produzcan efectos legales o de importancia similar sin revisión humana.",
    },
    { kind: "h2", text: "5. Proveedores externos" },
    {
      kind: "p",
      text: "Compartimos sus datos solo con proveedores de servicios que los tratan en nuestro nombre y están obligados por acuerdos de tratamiento de datos. Nuestros principales proveedores son:",
    },
    {
      kind: "table",
      headers: ["Proveedor", "Propósito", "Datos compartidos"],
      rows: [
        ["Servidor propio de Beacon (DigitalOcean)", "Registros de clientes (CRM) alojados por Beacon, acceso de miembros y asignación de evaluaciones", "Nombre, correo electrónico, respuestas de evaluaciones, registros de pedidos"],
        ["SendGrid (Twilio)", "Correos transaccionales: recibos, descargas y acceso de miembros", "Nombre, correo electrónico"],
        ["Stripe", "Procesamiento de pagos", "Nombre, correo electrónico, datos de la tarjeta de pago (cumple con PCI)"],
        ["Cloudflare", "Seguridad del sitio web y entrega de contenido", "Dirección IP, datos técnicos de la solicitud"],
        ["Proveedor de analítica", "Analítica anonimizada del sitio web", "Solo datos de uso anonimizados o agregados"],
      ],
    },
    {
      kind: "p",
      text: "Cada proveedor está obligado por contrato a tratar sus datos solo según las instrucciones de Beacon Momentum y a mantener medidas de seguridad adecuadas. No autorizamos a ningún proveedor a usar sus datos para su propia mercadotecnia.",
    },
    { kind: "h2", text: "6. Transferencias internacionales de datos" },
    {
      kind: "p",
      text: "Beacon Momentum tiene su sede en Estados Unidos. Si se encuentra en el EEE, el Reino Unido o Suiza, sus datos personales se transferirán a Estados Unidos y se tratarán allí, donde el nivel de protección de datos puede no ser el mismo que en su país. Cuando ocurren esas transferencias, usamos las Cláusulas Contractuales Tipo (CCT) aprobadas por la Comisión Europea, o mecanismos de transferencia equivalentes, para asegurar una protección adecuada de sus datos. Puede pedir una copia del mecanismo de transferencia aplicable escribiendo a support@beaconmomentum.com.",
    },
    { kind: "h2", text: "7. Conservación de datos" },
    {
      kind: "p",
      text: "Conservamos sus datos personales solo durante el tiempo necesario para cumplir los fines para los que se recopilaron, o el tiempo que exija la ley. Nuestro calendario de conservación es el siguiente:",
    },
    {
      kind: "table",
      headers: ["Tipo de datos", "Periodo de conservación"],
      rows: [
        ["Datos de suscriptores del boletín", "Hasta que cancele la suscripción; después se eliminan en un plazo de 30 días"],
        ["Solicitudes de la repetición del webinar de The Watch por correo", "Hasta que cancele la suscripción; después se eliminan en un plazo de 30 días. Las solicitudes sin confirmar se eliminan después de 30 días"],
        ["Respuestas de la Pathfinder Assessment", "24 meses desde el envío, o hasta que se pida su eliminación"],
        ["Registros de inscripción a programas y compras", "7 años (requisitos fiscales y financieros de EE. UU.)"],
        ["Comunicaciones de soporte al cliente", "3 años desde la última interacción"],
        ["Datos de analítica anonimizados", "26 meses (periodo móvil)"],
      ],
    },
    { kind: "h2", text: "8. Sus derechos" },
    {
      kind: "p",
      text: "Sin importar dónde se encuentre, tiene los siguientes derechos sobre sus datos personales. Las personas usuarias en el EEE, el Reino Unido y Suiza tienen estos derechos conforme al RGPD; las personas usuarias en EE. UU. tienen derechos equivalentes conforme a las leyes estatales aplicables, cuando corresponda (incluida la Ley de Privacidad del Consumidor de California para residentes de California).",
    },
    { kind: "note", label: "Derecho de acceso.", text: "Puede pedir una copia de los datos personales que tenemos sobre usted, junto con información sobre cómo se tratan." },
    { kind: "note", label: "Derecho de rectificación.", text: "Puede pedir que corrijamos los datos personales inexactos o incompletos que tenemos sobre usted." },
    { kind: "note", label: "Derecho de supresión (“derecho al olvido”).", text: "Puede pedir que eliminemos sus datos personales cuando ya no tengamos una base legal para conservarlos. Tenga en cuenta que podemos estar obligados a conservar ciertos datos por razones legales o contractuales." },
    { kind: "note", label: "Derecho a la limitación del tratamiento.", text: "Puede pedir que limitemos el uso de sus datos en ciertas circunstancias, por ejemplo, mientras se resuelve una controversia sobre su exactitud." },
    { kind: "note", label: "Derecho a la portabilidad de los datos.", text: "Cuando el tratamiento se basa en su consentimiento o en un contrato y se realiza por medios automatizados, puede pedir una copia de sus datos en un formato estructurado y legible por máquina." },
    { kind: "note", label: "Derecho de oposición.", text: "Puede oponerse en cualquier momento al tratamiento basado en intereses legítimos. También puede oponerse en cualquier momento a recibir comunicaciones de mercadotecnia directa usando el enlace para cancelar la suscripción en cualquier correo de Beacon." },
    { kind: "note", label: "Derecho a retirar el consentimiento.", text: "Cuando el tratamiento se basa en su consentimiento, puede retirarlo en cualquier momento sin que eso afecte la legalidad del tratamiento anterior al retiro." },
    { kind: "note", label: "Derecho a no ser objeto de decisiones automatizadas.", text: "Tiene derecho a no ser objeto de decisiones basadas únicamente en un tratamiento automatizado que produzcan efectos legales o de importancia similar. Beacon no toma ese tipo de decisiones automatizadas." },
    {
      kind: "p",
      text: "Para ejercer cualquiera de estos derechos, escríbanos a support@beaconmomentum.com. Responderemos en un plazo de 30 días. Las personas usuarias del EEE y el Reino Unido también tienen derecho a presentar una queja ante su autoridad de control local si creen que se violaron sus derechos.",
    },
    { kind: "h2", text: "9. Seguridad" },
    {
      kind: "p",
      text: "Aplicamos medidas técnicas y organizativas adecuadas para proteger sus datos personales contra el acceso, la alteración, la divulgación o la destrucción no autorizados. Estas medidas incluyen la transmisión cifrada de datos (TLS), controles de acceso y revisiones de seguridad periódicas. Ningún método de transmisión por internet es completamente seguro, y no podemos garantizar una seguridad absoluta.",
    },
    { kind: "h2", text: "10. Privacidad de menores" },
    {
      kind: "p",
      text: "Los servicios de Beacon Momentum no están dirigidos a personas menores de 18 años. No recopilamos a sabiendas datos personales de menores. Si cree que recopilamos por error datos de un menor, comuníquese con nosotros de inmediato y los eliminaremos pronto.",
    },
    { kind: "h2", text: "11. Derechos de privacidad en California (CCPA)" },
    {
      kind: "p",
      text: "Los residentes de California tienen derechos adicionales conforme a la Ley de Privacidad del Consumidor de California (CCPA), como el derecho a saber qué información personal se recopila, el derecho a eliminar información personal, el derecho a optar por no participar en la venta de información personal (Beacon no vende información personal) y el derecho a no ser discriminados por ejercer sus derechos conforme a la CCPA. Para ejercer sus derechos de privacidad en California, escríbanos a support@beaconmomentum.com.",
    },
    { kind: "h2", text: "12. Cambios a este aviso" },
    {
      kind: "p",
      text: "Podemos actualizar este Aviso de privacidad a medida que evolucionen nuestros servicios o cuando lo exija la ley. Los cambios importantes se comunicarán a través del Beacon Brief y actualizando la fecha de “Última actualización” al inicio de esta página. Si sigue usando nuestros servicios después de esos cambios, se entiende que acepta el aviso actualizado.",
    },
    { kind: "h2", text: "13. Contacto" },
    {
      kind: "p",
      text: "Si tiene preguntas, inquietudes o solicitudes sobre este Aviso de privacidad o sus datos personales, comuníquese con nosotros:",
    },
    {
      kind: "p",
      text: "Beacon Momentum LLC, 1309 Coffeen Avenue, Suite 19387, Sheridan, Wyoming 82801. Dirección postal: PO Box 244, Cheshire, Massachusetts 01225. support@beaconmomentum.com. (888) 437-7657.",
    },
  ],
};

export const ES_TERMS: LegalDocument = {
  path: "/es/terms",
  englishPath: "/terms",
  eyebrow: "Legal",
  title: "Términos de uso",
  updated: "Última actualización: 5 de diciembre de 2026 · Vigente desde: 13 de junio de 2026",
  blocks: [
    {
      kind: "p",
      text: "Estos Términos de uso (“Términos”) rigen su acceso y uso del sitio web de Beacon Momentum ubicado en beaconmomentum.com y de todos los sitios, plataformas y servicios relacionados de Beacon (en conjunto, los “Servicios”). Al acceder o usar los Servicios, acepta quedar sujeto a estos Términos. Si no está de acuerdo, no debe usar los Servicios.",
    },
    {
      kind: "p",
      text: "Estos Términos constituyen un acuerdo legalmente vinculante entre usted y Beacon Momentum LLC, una sociedad de responsabilidad limitada constituida conforme a las leyes del estado de Wyoming (“Beacon Momentum”, “nosotros” o “nuestro”).",
    },
    { kind: "h2", text: "1. Requisitos" },
    {
      kind: "p",
      text: "Debe tener al menos 18 años para usar los Servicios. Al usar los Servicios, declara y garantiza que tiene al menos 18 años y capacidad legal para celebrar un acuerdo vinculante. Si accede a los Servicios en nombre de una organización, declara que tiene autoridad para obligar a esa organización a cumplir estos Términos.",
    },
    { kind: "h2", text: "2. Propósito educativo y aviso legal" },
    {
      kind: "p",
      text: "Beacon Momentum ofrece contenido educativo, herramientas, evaluaciones y programas diseñados para apoyar el desarrollo personal y profesional frente al cambio tecnológico. Todo el contenido de los Servicios, incluidos artículos, evaluaciones, materiales de cursos, lecciones de presentadores de IA, lecciones escritas y recursos de la comunidad, se ofrece solo con fines educativos e informativos.",
    },
    {
      kind: "p",
      text: "Nada en los Servicios constituye asesoría financiera, de inversión, legal, médica, psicológica o profesional de ningún tipo. Los resultados descritos en el contenido de Beacon reflejan experiencias individuales y no son garantías de resultados. Sus resultados dependerán de sus circunstancias personales, su esfuerzo y la forma en que aplique el material.",
    },
    {
      kind: "p",
      text: "Beacon Trading (beacontrading.ai) enseña conceptos de trading y permite a los miembros practicar con datos históricos reales del mercado. No se conecta a una casa de bolsa, no realiza operaciones ni guarda dinero de clientes, y no implica transacciones financieras reales, moneda real ni valores reales. El contenido de Beacon Trading no constituye asesoría de inversión ni una recomendación para comprar, vender o conservar ningún instrumento financiero. El rendimiento pasado no predice resultados futuros.",
    },
    {
      kind: "p",
      text: "Cualquier uso de herramientas de inteligencia artificial dentro del ecosistema de Beacon se ofrece como apoyo educativo. El contenido generado por IA puede contener errores y no debe usarse como sustituto del criterio profesional.",
    },
    { kind: "h2", text: "3. Propiedad intelectual" },
    { kind: "h3", text: "Contenido de Beacon" },
    {
      kind: "p",
      text: "Todo el contenido de los Servicios, incluidos textos, imágenes, evaluaciones, materiales de cursos, marcos de trabajo, logotipos, marcas y software, es propiedad exclusiva de Beacon Momentum LLC o de sus licenciantes, y está protegido por las leyes de derechos de autor, marcas y otra propiedad intelectual de Estados Unidos e internacionales. Todos los derechos reservados.",
    },
    { kind: "h3", text: "Uso permitido" },
    {
      kind: "p",
      text: "Puede acceder y usar los Servicios para sus propios fines personales y no comerciales. Puede compartir enlaces al contenido de Beacon y mencionar conceptos de Beacon con la atribución adecuada. No puede reproducir, distribuir, modificar, crear obras derivadas, exhibir públicamente ni explotar comercialmente ningún contenido de Beacon sin el permiso previo por escrito de Beacon Momentum LLC.",
    },
    { kind: "h3", text: "Su contenido" },
    {
      kind: "p",
      text: "Si envía contenido a Beacon mediante evaluaciones, plataformas de la comunidad u otras funciones interactivas, otorga a Beacon Momentum una licencia no exclusiva y libre de regalías para usar, reproducir y mostrar ese contenido en relación con la operación y mejora de los Servicios. Conserva la propiedad de su contenido y puede pedir que se elimine en cualquier momento.",
    },
    { kind: "h2", text: "4. Uso aceptable" },
    {
      kind: "p",
      text: "Acepta no usar los Servicios para: violar cualquier ley o regulación aplicable; infringir los derechos de propiedad intelectual de Beacon Momentum o de terceros; transmitir contenido ilegal, acosador, difamatorio, obsceno o de otro modo ofensivo; intentar obtener acceso no autorizado a cualquier parte de los Servicios o a sistemas conectados; usar herramientas automatizadas para extraer datos de los Servicios sin permiso por escrito; hacerse pasar por otra persona o entidad; o interferir con la seguridad o integridad de los Servicios.",
    },
    {
      kind: "p",
      text: "Beacon Momentum se reserva el derecho de suspender o cancelar el acceso a los Servicios de cualquier persona que viole estos Términos o tenga una conducta que, a nuestro exclusivo criterio, sea dañina para otras personas usuarias, para Beacon Momentum o para la integridad de los Servicios.",
    },
    { kind: "h2", text: "5. Compras y pagos" },
    {
      kind: "p",
      text: "Algunos programas, membresías y recursos de Beacon están disponibles para compra. Todos los precios se indican en dólares de Estados Unidos. El pago se procesa a través de Stripe, un procesador de pagos que cumple con PCI. Beacon Momentum no guarda la información de su tarjeta de pago.",
    },
    {
      kind: "p",
      text: "Todas las ventas son finales, salvo que se indique otra cosa al momento de la compra. Si un programa tiene una política de reembolso específica, se informará en la página de compra de ese programa. Las disputas de cargo iniciadas sin comunicarse primero con Beacon Momentum pueden causar la suspensión del acceso a los Servicios.",
    },
    { kind: "h2", text: "6. Enlaces y servicios de terceros" },
    {
      kind: "p",
      text: "Los Servicios pueden contener enlaces a sitios web, herramientas y recursos de terceros. Estos enlaces se ofrecen por comodidad y no significan que respaldemos el contenido o los servicios enlazados. Beacon Momentum no controla ni asume responsabilidad por el contenido, las prácticas de privacidad o los términos de ningún sitio de terceros. Accede a sitios de terceros bajo su propio riesgo.",
    },
    { kind: "h2", text: "7. Exclusión de garantías" },
    {
      kind: "p",
      text: "LOS SERVICIOS SE OFRECEN “TAL CUAL” Y “SEGÚN DISPONIBILIDAD”, SIN GARANTÍAS DE NINGÚN TIPO, EXPRESAS O IMPLÍCITAS, INCLUIDAS, ENTRE OTRAS, LAS GARANTÍAS DE COMERCIABILIDAD, IDONEIDAD PARA UN FIN DETERMINADO, TITULARIDAD Y NO INFRACCIÓN. BEACON MOMENTUM NO GARANTIZA QUE LOS SERVICIOS SEAN ININTERRUMPIDOS, LIBRES DE ERRORES O LIBRES DE VIRUS U OTROS COMPONENTES DAÑINOS. USE LOS SERVICIOS BAJO SU PROPIO RIESGO.",
    },
    { kind: "h2", text: "8. Limitación de responsabilidad" },
    {
      kind: "p",
      text: "EN LA MÁXIMA MEDIDA PERMITIDA POR LA LEY APLICABLE, BEACON MOMENTUM LLC Y SUS MIEMBROS, GERENTES, EMPLEADOS, CONTRATISTAS Y AGENTES NO SERÁN RESPONSABLES DE NINGÚN DAÑO INDIRECTO, INCIDENTAL, ESPECIAL, CONSECUENTE O PUNITIVO QUE SURJA DE SU USO O DE LA IMPOSIBILIDAD DE USAR LOS SERVICIOS, O QUE SE RELACIONE CON ELLO, AUNQUE SE HAYA ADVERTIDO A BEACON MOMENTUM DE LA POSIBILIDAD DE TALES DAÑOS.",
    },
    {
      kind: "p",
      text: "EN NINGÚN CASO LA RESPONSABILIDAD TOTAL DE BEACON MOMENTUM FRENTE A USTED POR TODAS LAS RECLAMACIONES QUE SURJAN DE ESTOS TÉRMINOS O DE LOS SERVICIOS, O QUE SE RELACIONEN CON ELLOS, SUPERARÁ LA CANTIDAD MAYOR ENTRE (A) LO QUE PAGÓ A BEACON MOMENTUM EN LOS DOCE MESES ANTERIORES A LA RECLAMACIÓN, O (B) CIEN DÓLARES ($100).",
    },
    {
      kind: "p",
      text: "Algunas jurisdicciones no permiten excluir o limitar ciertas garantías o responsabilidades. En esas jurisdicciones, las limitaciones anteriores se aplican en la máxima medida permitida por la ley.",
    },
    { kind: "h2", text: "9. Indemnización" },
    {
      kind: "p",
      text: "Acepta indemnizar, defender y mantener sin responsabilidad a Beacon Momentum LLC y a sus miembros, gerentes, empleados, contratistas y agentes frente a cualquier reclamación, responsabilidad, daño, pérdida y gasto (incluidos honorarios razonables de abogados) que surja de su uso de los Servicios, de su incumplimiento de estos Términos o de su violación de derechos de terceros, o que se relacione con ello.",
    },
    { kind: "h2", text: "10. Privacidad" },
    {
      kind: "p",
      text: "Su uso de los Servicios también se rige por nuestro Aviso de privacidad, que se incorpora a estos Términos por referencia. Al usar los Servicios, acepta las prácticas de datos descritas en el Aviso de privacidad.",
    },
    { kind: "h2", text: "11. Ley aplicable y resolución de controversias" },
    {
      kind: "p",
      text: "Estos Términos se rigen e interpretan conforme a las leyes del estado de Wyoming, sin considerar sus principios sobre conflictos de leyes. Cualquier controversia que surja de estos Términos o de los Servicios, o que se relacione con ellos, se resolverá exclusivamente en los tribunales estatales o federales ubicados en el condado de Sheridan, Wyoming, y acepta la jurisdicción personal de esos tribunales.",
    },
    {
      kind: "p",
      text: "Sin perjuicio de lo anterior, Beacon Momentum se reserva el derecho de solicitar medidas cautelares u otras medidas equitativas en cualquier tribunal competente para evitar la infracción real o inminente de sus derechos de propiedad intelectual.",
    },
    { kind: "h2", text: "12. Ley de Privacidad del Consumidor de California (CCPA)" },
    {
      kind: "p",
      text: "Los residentes de California tienen derechos específicos conforme a la CCPA, como el derecho a saber qué información personal se recopila, el derecho a pedir la eliminación de información personal y el derecho a optar por no participar en la venta de información personal. Beacon Momentum no vende información personal. Para ejercer sus derechos de privacidad en California, escríbanos a support@beaconmomentum.com.",
    },
    { kind: "h2", text: "13. No discriminación e igualdad de acceso" },
    {
      kind: "p",
      text: "Beacon Momentum LLC se compromete a ofrecer igualdad de acceso a sus Servicios sin importar la raza, el color, el origen nacional, el sexo, la edad, la discapacidad, la religión, la orientación sexual, la identidad de género o cualquier otra característica protegida por la ley aplicable. No discriminamos al ofrecer nuestros Servicios y no toleramos el acoso ni la conducta discriminatoria en ninguna comunidad o plataforma de Beacon. A cualquier persona usuaria que tenga una conducta discriminatoria o de acoso se le puede suspender o cancelar el acceso a los Servicios.",
    },
    { kind: "h2", text: "14. Modificaciones a estos Términos" },
    {
      kind: "p",
      text: "Beacon Momentum se reserva el derecho de modificar estos Términos en cualquier momento. Le avisaremos de los cambios importantes actualizando la fecha de “Última actualización” al inicio de esta página y, cuando corresponda, enviando un aviso a los suscriptores del Beacon Brief. Si sigue usando los Servicios después de cualquier modificación, se entiende que acepta los Términos actualizados. Si no está de acuerdo con los Términos modificados, debe dejar de usar los Servicios.",
    },
    { kind: "h2", text: "15. Divisibilidad y acuerdo completo" },
    {
      kind: "p",
      text: "Si alguna disposición de estos Términos se considera inaplicable, esa disposición se modificará lo mínimo necesario para que sea aplicable, y las demás disposiciones seguirán vigentes. Estos Términos, junto con el Aviso de privacidad y la Política de cookies, constituyen el acuerdo completo entre usted y Beacon Momentum LLC respecto a los Servicios y sustituyen todos los acuerdos y entendimientos anteriores.",
    },
    { kind: "h2", text: "16. Contacto" },
    { kind: "p", text: "Las preguntas sobre estos Términos deben dirigirse a:" },
    {
      kind: "p",
      text: "Beacon Momentum LLC, 1309 Coffeen Avenue, Suite 19387, Sheridan, Wyoming 82801. Dirección postal: PO Box 244, Cheshire, Massachusetts 01225. support@beaconmomentum.com. (888) 437-7657.",
    },
  ],
};

export const ES_REFUND: LegalDocument = {
  path: "/es/refund",
  englishPath: "/refund",
  eyebrow: "Beacon Momentum LLC",
  title: "Política de reembolsos y cancelación",
  updated: "Última actualización: 1 de diciembre de 2026",
  blocks: [
    {
      kind: "p",
      text: "Términos claros para la inscripción a The Watch, la renovación anual, la cancelación y la ayuda con pagos.",
    },
    { kind: "h2", text: "1. Alcance de esta política" },
    {
      kind: "p",
      text: "Esta Política de reembolsos y cancelación se aplica a las compras hechas directamente a Beacon Momentum LLC a través de beaconmomentum.com. Los Términos de servicio de Beacon Momentum siguen siendo parte de esta política y prevalecen si hay algún conflicto.",
    },
    { kind: "h2", text: "2. Membresía anual de The Watch" },
    {
      kind: "p",
      text: "The Watch es una membresía anual sin prueba gratis. The Watch cuesta $997 por el año. Los miembros fundadores conservan su renovación de $497 mientras sigan activos y al corriente en sus pagos. Un pago exitoso compra el acceso por el año en curso. Salvo que la ley aplicable lo exija o que Beacon Momentum indique otra cosa por escrito para una oferta específica, los pagos de la membresía anual no son reembolsables después de completarse el pago.",
    },
    { kind: "h2", text: "3. Cancelación y renovación futura" },
    {
      kind: "p",
      text: "Puede cancelar una renovación futura de The Watch antes de su fecha de renovación escribiendo a support@beaconmomentum.com desde el correo electrónico que usó para inscribirse. La cancelación detiene una renovación futura; no acorta el año que ya pagó. Su acceso sigue disponible hasta el final del año pagado, sujeto a los Términos de servicio.",
    },
    { kind: "h2", text: "4. Problemas de pago y cargos duplicados" },
    {
      kind: "p",
      text: "Si cree que se hizo un cobro por error, que parece duplicado, o si necesita ayuda con un pago fallido, escriba a support@beaconmomentum.com antes de iniciar una disputa con su banco. Incluya el correo electrónico de su inscripción, la fecha del cobro y los últimos cuatro dígitos del método de pago, si los tiene. Beacon Momentum revisará la solicitud y responderá usando los datos de contacto asociados a la inscripción.",
    },
    { kind: "h2", text: "5. Disputas de cargo y acceso a la cuenta" },
    {
      kind: "p",
      text: "Una disputa de cargo iniciada sin comunicarse primero con Beacon Momentum puede causar la suspensión del acceso a la membresía mientras se revisa el caso, como se describe en los Términos de servicio. Esto no limita ningún derecho del consumidor que no se pueda renunciar y que se aplique a su compra.",
    },
    { kind: "h2", text: "6. Contacto" },
    {
      kind: "p",
      text: "Para preguntas sobre cancelación, la política de reembolsos o pagos, escriba a support@beaconmomentum.com. Use el asunto “The Watch enrollment support” e incluya el correo electrónico que usó para inscribirse.",
    },
  ],
};
