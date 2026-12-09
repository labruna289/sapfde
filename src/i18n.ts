// Interface text and URL helpers for both languages.
// Guide text lives in src/content/guides; this file only holds the words around it.

export type Lang = 'en' | 'es';

export const ui = {
  en: {
    tagline: 'Field guides for SAP Forward Deployed Engineers',
    otherLang: 'Español',
    subscribe: 'Subscribe',
    sections: 'Sections',
    allGuides: 'All guides',
    jobs: 'Jobs',
    howWeVerify: 'How we verify',
    topics: {
      agents: 'Agents & Joule',
      data: 'Data & Datasphere',
      extensions: 'Extensions on BTP',
      integration: 'Integration',
      'clean-core': 'Clean Core',
      careers: 'Careers',
    },
    topicsShort: {
      agents: 'Agents & Joule',
      data: 'Data',
      extensions: 'Extensions',
      integration: 'Integration',
      'clean-core': 'Clean Core',
      careers: 'Careers',
    },
    paths: {
      consultant: "I'm an SAP consultant",
      engineer: "I'm an engineer new to SAP",
      hiring: "I'm hiring FDEs",
    },
    pathTitles: {
      consultant: 'For SAP consultants',
      engineer: 'For engineers new to SAP',
      hiring: 'For people hiring FDEs',
    },
    status: {
      DEV: 'DEV, open for comments',
      QAS: 'QAS, in review',
      PRD: 'PRD, checked',
    },
    statusLegend: 'DEV is a draft, QAS is in review, PRD is verified.',
    by: 'By',
    reviewedBy: 'reviewed by',
    minRead: 'minute read',
    nextInPath: 'Next in path',
    topGuides: 'More guides',
    inReview: 'In review this week',
    inReviewIntro: 'Know the area? Check a draft before it goes to PRD. Reviewers are credited.',
    suggestReview: 'Review this guide',
    newHere: 'New here? Pick a reading path:',
    fdeRoles: 'FDE roles',
    showAll: 'Show all',
    jobsIntro: 'Picked from public postings.',
    pay: 'Published US base pay runs from $90K–$198K (Data Engineer, New York) to $274K–$500K+ (Chief Expert, Palo Alto).',
    newsletter: 'Tuesday newsletter',
    newsletterIntro: 'What moved to PRD, what needs review, and new roles.',
    newsletterSoon: 'The newsletter starts soon.',
    email: 'Email address',
    subscribeButton: 'Subscribe',
    history: 'History of this guide',
    correction: 'Found something wrong or out of date?',
    correctionLink: 'Suggest a correction',
    writtenBy: 'Written by',
    reviewPending: 'Review pending',
    checkedAgainst: 'against current SAP docs',
    footerNote:
      'An independent publication, not affiliated with or endorsed by SAP SE. SAP, S/4HANA, SAP BTP and Joule are trademarks of SAP SE.',
    notFound: 'This page does not exist.',
    backHome: 'Back to the home page',
    topicDesc: {
      agents: 'Designing, grounding and shipping agents that act on SAP business data.',
      data: 'Pipelines and data products from S/4HANA to the models that use them.',
      extensions: 'Building on SAP BTP and ABAP Cloud without breaking upgrades.',
      integration: 'APIs, events and the SAP basics you need to connect anything.',
      'clean-core': 'Where your code may live, and how to keep the customer upgrade-safe.',
      careers: 'Roles, hiring and how to move into forward deployed work.',
    },
    latest: 'Latest',
    allLatest: 'All guides',
    updated: 'Updated',
    guideOf: (n: number, total: number, path: string) => `Guide ${n} of ${total} in ${path}`,
    onThisPage: 'On this page',
    search: 'Search',
    searchTitle: 'Search the guides',
    searchPlaceholder: 'Clean Core, CAP, Joule…',
    copy: 'Copy',
    copied: 'Copied',
    write: 'Write a guide',
    moreIn: 'More in',
    advertise: 'Advertise',
    postRole: 'Post a role',
    legal: 'Legal notice',
    sponsorLabel: 'Sponsor',
    featured: 'Featured',
    houseAdTitle: 'Reach the engineers who build on SAP',
    houseAdText: 'Sponsor the newsletter, feature a role or list your FDE practice.',
    houseAdCta: 'See options',
    diagram: [
      ["Customer's S/4HANA", 'Standard APIs. The core stays untouched.'],
      ['SAP BTP', "Where the FDE's service, agent or app runs."],
      ['The people who use it', 'Their adoption is the measure.'],
    ],
  },
  es: {
    tagline: 'Guías de campo para SAP Forward Deployed Engineers',
    otherLang: 'English',
    subscribe: 'Suscríbete',
    sections: 'Secciones',
    allGuides: 'Todas las guías',
    jobs: 'Empleo',
    howWeVerify: 'Cómo verificamos',
    topics: {
      agents: 'Agentes y Joule',
      data: 'Datos y Datasphere',
      extensions: 'Extensiones en BTP',
      integration: 'Integración',
      'clean-core': 'Clean Core',
      careers: 'Carrera',
    },
    topicsShort: {
      agents: 'Agentes y Joule',
      data: 'Datos',
      extensions: 'Extensiones',
      integration: 'Integración',
      'clean-core': 'Clean Core',
      careers: 'Carrera',
    },
    paths: {
      consultant: 'Soy consultor SAP',
      engineer: 'Soy ingeniero y SAP es nuevo para mí',
      hiring: 'Quiero contratar FDE',
    },
    pathTitles: {
      consultant: 'Para consultores SAP',
      engineer: 'Para ingenieros nuevos en SAP',
      hiring: 'Para quien contrata FDE',
    },
    status: {
      DEV: 'DEV, abierto a comentarios',
      QAS: 'QAS, en revisión',
      PRD: 'PRD, verificado el',
    },
    statusLegend: 'DEV es un borrador, QAS está en revisión y PRD está verificado.',
    by: 'Por',
    reviewedBy: 'revisado por',
    minRead: 'minutos de lectura',
    nextInPath: 'Siguiente en la ruta',
    topGuides: 'Más guías',
    inReview: 'En revisión esta semana',
    inReviewIntro: '¿Conoces el tema? Revisa un borrador antes de que pase a PRD. Los revisores aparecen en la guía.',
    suggestReview: 'Revisar esta guía',
    newHere: '¿Primera vez aquí? Elige una ruta de lectura:',
    fdeRoles: 'Ofertas FDE',
    showAll: 'Ver todas',
    jobsIntro: 'Seleccionadas de ofertas públicas.',
    pay: 'El salario base publicado en EE. UU. va de 90.000–198.000 $ (Data Engineer, Nueva York) a 274.000–500.000+ $ (Chief Expert, Palo Alto).',
    newsletter: 'La newsletter del martes',
    newsletterIntro: 'Qué ha pasado a PRD, qué necesita revisión y nuevas ofertas.',
    newsletterSoon: 'La newsletter empieza pronto.',
    email: 'Correo electrónico',
    subscribeButton: 'Suscribirme',
    history: 'Historial de esta guía',
    correction: '¿Algo está mal o desactualizado?',
    correctionLink: 'Propón una corrección',
    writtenBy: 'Escrito por',
    reviewPending: 'Revisión pendiente',
    checkedAgainst: 'con la documentación actual de SAP',
    footerNote:
      'Publicación independiente, sin relación con SAP SE ni respaldo de SAP SE. SAP, S/4HANA, SAP BTP y Joule son marcas registradas de SAP SE.',
    notFound: 'Esta página no existe.',
    backHome: 'Volver a la portada',
    topicDesc: {
      agents: 'Cómo diseñar, anclar y poner en producción agentes que actúan sobre datos de negocio SAP.',
      data: 'Pipelines y productos de datos, de S/4HANA a los modelos que los usan.',
      extensions: 'Construir sobre SAP BTP y ABAP Cloud sin romper las actualizaciones.',
      integration: 'APIs, eventos y lo básico de SAP para conectar cualquier cosa.',
      'clean-core': 'Dónde puede vivir tu código y cómo mantener al cliente a salvo en las actualizaciones.',
      careers: 'Puestos, contratación y cómo dar el salto al trabajo forward deployed.',
    },
    latest: 'Lo último',
    allLatest: 'Todas las guías',
    updated: 'Actualizada',
    guideOf: (n: number, total: number, path: string) => `Guía ${n} de ${total} de la ruta ${path.charAt(0).toLowerCase()}${path.slice(1)}`,
    onThisPage: 'En esta página',
    search: 'Buscar',
    searchTitle: 'Busca en las guías',
    searchPlaceholder: 'Clean Core, CAP, Joule…',
    copy: 'Copiar',
    copied: 'Copiado',
    write: 'Escribe una guía',
    moreIn: 'Más en',
    advertise: 'Anúnciate',
    postRole: 'Publica una oferta',
    legal: 'Aviso legal',
    sponsorLabel: 'Patrocinado',
    featured: 'Destacada',
    houseAdTitle: 'Llega a los ingenieros que construyen sobre SAP',
    houseAdText: 'Patrocina la newsletter, destaca una oferta o da a conocer tu práctica FDE.',
    houseAdCta: 'Ver opciones',
    diagram: [
      ['S/4HANA del cliente', 'APIs estándar. El núcleo no se toca.'],
      ['SAP BTP', 'Donde corre el servicio, agente o app del FDE.'],
      ['Quien lo usa', 'Su adopción es la medida del éxito.'],
    ],
  },
} as const;

export const routes = {
  en: { home: '/', guide: '/guides/', topic: '/topics/', path: '/paths/', jobs: '/jobs/', verify: '/how-we-verify/', advertise: '/advertise/', postRole: '/post-a-role/', legal: '/legal/', search: '/search/', write: '/write/' },
  es: { home: '/es/', guide: '/es/guias/', topic: '/es/temas/', path: '/es/rutas/', jobs: '/es/empleo/', verify: '/es/como-verificamos/', advertise: '/es/anunciate/', postRole: '/es/publicar-oferta/', legal: '/es/aviso-legal/', search: '/es/buscar/', write: '/es/escribe/' },
} as const;

export const guideUrl = (lang: Lang, slug: string) => `${routes[lang].guide}${slug}/`;
export const topicUrl = (lang: Lang, topic: string) => `${routes[lang].topic}${topic}/`;
export const pathUrl = (lang: Lang, path: string) => `${routes[lang].path}${path}/`;

export function formatDate(d: Date, lang: Lang, short = false) {
  return d.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB', {
    day: 'numeric',
    month: short ? 'short' : 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

// Settings you can change without touching templates.
export const site = {
  // Paste your newsletter provider's form URL here (Buttondown, Beehiiv, etc.) to turn the form on.
  newsletterAction: '',
  // Where "Suggest a correction" sends people. A GitHub issues URL works well.
  correctionsUrl: 'mailto:[YOUR EMAIL]',

  // ---- Money ----
  // Where sponsors and partners write to you.
  salesEmail: '[YOUR EMAIL]',
  // Stripe Payment Links (dashboard.stripe.com → Payment Links). Leave empty to fall back to email.
  checkout: {
    jobStandard: '',
    jobFeatured: '',
  },
  // Prices shown on the site. Keep them in sync with Stripe.
  prices: {
    jobStandard: '[PRICE]',
    jobFeatured: '[PRICE]',
    newsletterSponsor: '[PRICE]',
    siteSponsor: '[PRICE]',
    partnerListing: '[PRICE]',
  },
  // Cloudflare Web Analytics token (no cookies, no banner needed). Dashboard → Analytics & Logs → Web Analytics.
  analyticsToken: '',
};

export const salesMailto = (subject: string) =>
  `mailto:${site.salesEmail}?subject=${encodeURIComponent(subject)}`;
