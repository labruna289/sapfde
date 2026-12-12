// Engineering roadmaps. Each one is a set of steps (modules) with dependencies.
// Add a roadmap only when its steps are backed by real guides or real practice projects.
// Roadmaps with `published: false` are prepared but not built: they go live only when most of their
// steps have published guides. `backlog` on a step lists the EDITORIAL-BACKLOG.md numbers it still needs.

import type { Lang } from '../i18n';

type L = Record<Lang, string>;
type LL = Record<Lang, string[]>;

export interface RoadmapModule {
  id: string;
  title: L;
  summary: L;
  /** ids of modules that should come first */
  after: string[];
  skills: LL;
  /** translationKey of guides that cover this step */
  guides: string[];
  project?: L;
  /** rough effort in weeks at about an hour a day */
  weeks: number;
  /** EDITORIAL-BACKLOG.md numbers this step still needs before the roadmap can go live */
  backlog?: number[];
}

export interface Roadmap {
  slug: Record<Lang, string>;
  title: L;
  summary: L;
  audience: L;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  modules: RoadmapModule[];
  /** false: prepared internally, not built, not listed */
  published?: boolean;
  /** the job this roadmap prepares you for */
  goal?: L;
  prerequisites?: LL;
  /** official documentation behind the roadmap as a whole */
  references?: { title: string; url: string }[];
}

const allRoadmaps: Roadmap[] = [
  {
    slug: { en: 'sap-consultant-to-fde', es: 'de-consultor-sap-a-fde' },
    title: { en: 'SAP Consultant to FDE', es: 'De consultor SAP a FDE' },
    summary: {
      en: 'Keep your process knowledge and add the engineering habits FDE roles ask for: code, APIs, a deployed service and a first agent.',
      es: 'Conserva tu conocimiento de procesos y añade los hábitos de ingeniería que piden los puestos FDE: código, APIs, un servicio desplegado y un primer agente.',
    },
    audience: { en: 'Functional or technical SAP consultants', es: 'Consultores SAP funcionales o técnicos' },
    difficulty: 'intermediate',
    modules: [
      {
        id: 'role', after: [], weeks: 1,
        title: { en: 'Understand the FDE role', es: 'Entiende el puesto FDE' },
        summary: { en: 'What an FDE delivers, how it differs from consulting, and the three kinds of FDE roles.', es: 'Qué entrega un FDE, en qué se diferencia de la consultoría y los tres tipos de puesto FDE.' },
        skills: { en: ['Role scope', 'Delivery vs design'], es: ['Alcance del puesto', 'Entregar frente a diseñar'] },
        guides: ['what-an-sap-fde-does'],
      },
      {
        id: 'code', after: ['role'], weeks: 4,
        title: { en: 'Write code every day', es: 'Escribe código todos los días' },
        summary: { en: 'Python basics with SAP-shaped problems, Git every day, a README for each small project.', es: 'Python básico con problemas con forma de SAP, Git a diario y un README por proyecto.' },
        skills: { en: ['Python', 'Git', 'Reading data exports'], es: ['Python', 'Git', 'Leer exportaciones de datos'] },
        guides: ['consultant-to-fde-in-90-days'],
        project: { en: 'Read a CSV export of open items, group by vendor and list the overdue ones.', es: 'Lee una exportación CSV de partidas abiertas, agrupa por proveedor y lista las vencidas.' },
      },
      {
        id: 'apis', after: ['code'], weeks: 1,
        title: { en: 'Call SAP APIs from code', es: 'Llama a APIs de SAP desde código' },
        summary: { en: 'Find a standard S/4HANA API on the SAP Business Accelerator Hub and call its sandbox from a script.', es: 'Busca una API estándar de S/4HANA en el SAP Business Accelerator Hub y llama a su sandbox desde un script.' },
        skills: { en: ['OData', 'Business objects', 'Authorisations'], es: ['OData', 'Objetos de negocio', 'Autorizaciones'] },
        guides: ['sap-for-software-engineers'],
        project: { en: 'Fetch supplier invoices from an API sandbox and summarise them.', es: 'Saca facturas de proveedor del sandbox de una API y resúmelas.' },
      },
      {
        id: 'clean-core', after: ['apis'], weeks: 1,
        title: { en: 'Learn where code may live', es: 'Aprende dónde puede vivir el código' },
        summary: { en: 'Clean core levels A to D, on-stack versus side-by-side, and how to choose between CAP and RAP.', es: 'Niveles clean core de la A a la D, on-stack frente a side-by-side y cómo elegir entre CAP y RAP.' },
        skills: { en: ['Clean core levels', 'CAP vs RAP'], es: ['Niveles clean core', 'CAP frente a RAP'] },
        guides: ['clean-core-deployment-constraint', 'cap-or-rap'],
      },
      {
        id: 'service', after: ['clean-core'], weeks: 3,
        title: { en: 'Build and deploy a CAP service', es: 'Construye y despliega un servicio CAP' },
        summary: { en: 'On a SAP BTP trial, a small CAP service over the API you used, with tests and an architecture note.', es: 'En una cuenta de prueba de SAP BTP, un servicio CAP pequeño sobre la API que usaste, con tests y una nota de arquitectura.' },
        skills: { en: ['CAP', 'SAP BTP', 'Testing', 'Deployment'], es: ['CAP', 'SAP BTP', 'Tests', 'Despliegue'] },
        guides: ['consultant-to-fde-in-90-days', 'cap-or-rap'],
        project: { en: 'A CAP service with one read and one action, deployed, broken on purpose and fixed.', es: 'Un servicio CAP con una lectura y una acción, desplegado, roto a propósito y arreglado.' },
      },
      {
        id: 'agent', after: ['service'], weeks: 2,
        title: { en: 'Add a first agent', es: 'Añade un primer agente' },
        summary: { en: 'One agent on top of your service, with a clear task and an evaluation set of real questions.', es: 'Un agente sobre tu servicio, con una tarea clara y un conjunto de evaluación con preguntas reales.' },
        skills: { en: ['Agent design', 'Evaluation', 'Human approval'], es: ['Diseño de agentes', 'Evaluación', 'Aprobación humana'] },
        guides: ['joule-agent-two-weeks'],
        project: { en: 'An agent with a 20-question evaluation set, measured and improved.', es: 'Un agente con un conjunto de evaluación de 20 preguntas, medido y mejorado.' },
      },
      {
        id: 'story', after: ['agent'], weeks: 1,
        title: { en: 'Tell the story', es: 'Cuenta la historia' },
        summary: { en: 'A one-page write-up of the project and how your consulting years make you a better FDE.', es: 'Una página sobre el proyecto y sobre cómo tus años de consultor te hacen mejor FDE.' },
        skills: { en: ['Write-ups', 'Interviews'], es: ['Documentar', 'Entrevistas'] },
        guides: ['consultant-to-fde-in-90-days', 'do-you-need-an-fde'],
      },
    ],
  },
  {
    slug: { en: 'software-engineer-to-sap-engineer', es: 'de-ingeniero-de-software-a-ingeniero-sap' },
    title: { en: 'Software Engineer to SAP Engineer', es: 'De ingeniero de software a ingeniero SAP' },
    summary: {
      en: 'You already ship software. Learn the SAP vocabulary, the rules about where code may live, and ship a first side-by-side extension.',
      es: 'Ya entregas software. Aprende el vocabulario SAP, las reglas sobre dónde puede vivir el código y entrega una primera extensión side-by-side.',
    },
    audience: { en: 'Developers new to SAP', es: 'Desarrolladores nuevos en SAP' },
    difficulty: 'beginner',
    modules: [
      {
        id: 'vocabulary', after: [], weeks: 1,
        title: { en: 'Learn the SAP vocabulary', es: 'Aprende el vocabulario SAP' },
        summary: { en: 'Business processes, business objects, clients, landscapes and transports.', es: 'Procesos de negocio, objetos de negocio, mandantes, landscapes y transportes.' },
        skills: { en: ['Order to cash', 'Business objects', 'System landscape and transports'], es: ['Order to cash', 'Objetos de negocio', 'Landscape de sistemas y transportes'] },
        guides: ['sap-for-software-engineers', 'what-an-sap-fde-does'],
      },
      {
        id: 'read-api', after: ['vocabulary'], weeks: 1,
        title: { en: 'Read a standard S/4HANA API', es: 'Lee una API estándar de S/4HANA' },
        summary: { en: 'Pick a released API on the SAP Business Accelerator Hub, read its documentation and call the sandbox.', es: 'Elige una API liberada en el SAP Business Accelerator Hub, lee su documentación y llama al sandbox.' },
        skills: { en: ['OData', 'Released APIs'], es: ['OData', 'APIs liberadas'] },
        guides: ['sap-for-software-engineers'],
        project: { en: 'A script that lists sales orders from the API sandbox.', es: 'Un script que lista pedidos de venta desde el sandbox de la API.' },
      },
      {
        id: 'clean-core', after: ['vocabulary'], weeks: 1,
        title: { en: 'Respect the clean core', es: 'Respeta el clean core' },
        summary: { en: 'Why customers protect their core, and what levels A to D mean for your design.', es: 'Por qué los clientes protegen su núcleo y qué significan los niveles A a D para tu diseño.' },
        skills: { en: ['Clean core levels', 'Upgrade safety'], es: ['Niveles clean core', 'Seguridad en actualizaciones'] },
        guides: ['clean-core-deployment-constraint'],
      },
      {
        id: 'choose', after: ['read-api', 'clean-core'], weeks: 1,
        title: { en: 'Choose CAP or RAP', es: 'Elige CAP o RAP' },
        summary: { en: 'The questions that decide between ABAP Cloud on the stack and CAP side by side.', es: 'Las preguntas que deciden entre ABAP Cloud dentro del sistema y CAP en paralelo.' },
        skills: { en: ['CAP', 'RAP', 'CDS'], es: ['CAP', 'RAP', 'CDS'] },
        guides: ['cap-or-rap'],
      },
      {
        id: 'ship', after: ['choose'], weeks: 2,
        title: { en: 'Ship a side-by-side extension', es: 'Entrega una extensión side-by-side' },
        summary: { en: 'A small CAP service on a SAP BTP trial that reads from the API you used.', es: 'Un servicio CAP pequeño en una cuenta de prueba de SAP BTP que lee de la API que usaste.' },
        skills: { en: ['SAP BTP', 'CAP', 'Deployment'], es: ['SAP BTP', 'CAP', 'Despliegue'] },
        guides: ['cap-or-rap'],
        project: { en: 'A deployed CAP service with tests and a short architecture note.', es: 'Un servicio CAP desplegado, con tests y una nota de arquitectura breve.' },
      },
      {
        id: 'agents', after: ['ship'], weeks: 2,
        title: { en: 'Put an agent on SAP data', es: 'Pon un agente sobre datos SAP' },
        summary: { en: 'A first agent with read-only tools, an evaluation set and a human approval step for writes.', es: 'Un primer agente con herramientas de solo lectura, un conjunto de evaluación y aprobación humana para escribir.' },
        skills: { en: ['Joule Studio', 'Evaluation'], es: ['Joule Studio', 'Evaluación'] },
        guides: ['joule-agent-two-weeks'],
      },
    ],
  },
  ...prepared(),
];

/** Roadmaps readers can see. */
export const roadmaps = allRoadmaps.filter((r) => r.published !== false);
/** Prepared roadmaps waiting for content (internal). */
export const preparedRoadmaps = allRoadmaps.filter((r) => r.published === false);


function m(id: string, after: string[], weeks: number, en: [string, string, string[]], es: [string, string, string[]], guides: string[], backlog: number[], project?: L): RoadmapModule {
  return { id, after, weeks, title: { en: en[0], es: es[0] }, summary: { en: en[1], es: es[1] }, skills: { en: en[2], es: es[2] }, guides, backlog, ...(project && { project }) };
}

function prepared(): Roadmap[] {
  const REF = {
    dsp: { title: 'SAP Datasphere (SAP Help Portal)', url: 'https://help.sap.com/docs/SAP_DATASPHERE' },
    cap: { title: 'CAP documentation', url: 'https://cap.cloud.sap/docs/get-started/' },
    capSvc: { title: 'CAP: Consuming services', url: 'https://cap.cloud.sap/docs/guides/using-services' },
    rap: { title: 'SAP Community: RAP', url: 'https://pages.community.sap.com/topics/abap/rap' },
    abapCloud: { title: 'SAP Community: ABAP Cloud FAQ', url: 'https://pages.community.sap.com/topics/abap/abap-cloud-faq' },
    cleanCore: { title: 'SAP: Clean core extensibility white paper', url: 'https://www.sap.com/documents/2024/09/20aece06-d87e-0010-bca6-c68f7e60039b.html' },
    joule: { title: 'SAP: Joule Studio, agent builder', url: 'https://www.sap.com/products/technology-platform/joule-studio-agent-builder.html' },
  };
  return [
    {
      published: false,
      slug: { en: 'sap-data-engineer', es: 'ingeniero-de-datos-sap' },
      title: { en: 'SAP Data Engineer', es: 'Ingeniero de datos SAP' },
      summary: { en: 'Model, move and serve SAP business data for analytics and AI.', es: 'Modela, mueve y sirve datos de negocio SAP para analítica e IA.' },
      audience: { en: 'BW consultants and data engineers', es: 'Consultores BW e ingenieros de datos' },
      goal: { en: 'Own the data layer of an SAP analytics or AI project.', es: 'Responsabilizarte de la capa de datos de un proyecto de analítica o IA en SAP.' },
      prerequisites: { en: ['SQL', 'Basic SAP business objects'], es: ['SQL', 'Objetos de negocio SAP básicos'] },
      difficulty: 'intermediate',
      references: [REF.dsp],
      modules: [
        m('bdc', [], 2, ['Business Data Cloud architecture', 'What the product includes and where each piece fits.', ['Business Data Cloud', 'Data products']], ['Arquitectura de Business Data Cloud', 'Qué incluye el producto y dónde encaja cada pieza.', ['Business Data Cloud', 'Data products']], [], [1, 11]),
        m('model', ['bdc'], 3, ['Model data in SAP Datasphere', 'Layers, views and analytic models.', ['SAP Datasphere', 'Modelling']], ['Modela datos en SAP Datasphere', 'Capas, vistas y modelos analíticos.', ['SAP Datasphere', 'Modelado']], [], [12]),
        m('sql', [], 2, ['HANA SQL in practice', 'The differences that matter when you come from another database.', ['HANA SQL']], ['HANA SQL en la práctica', 'Las diferencias que importan si vienes de otra base de datos.', ['HANA SQL']], [], [13]),
        m('migrate', ['model'], 3, ['Plan a BW/4HANA migration', 'Coexistence and migration patterns.', ['BW/4HANA', 'Migration']], ['Planifica una migración desde BW/4HANA', 'Patrones de coexistencia y migración.', ['BW/4HANA', 'Migración']], [], [2, 10]),
        m('serve', ['model', 'sql'], 2, ['Serve data to analytics and agents', 'Analytical queries and grounding for AI use cases.', ['CDS analytical queries', 'Grounding']], ['Sirve datos a analítica y agentes', 'Queries analíticas y grounding para casos de IA.', ['Queries analíticas CDS', 'Grounding']], [], [3, 8],
          { en: 'A data product with a documented model, a query on top and a short decision record.', es: 'Un data product con el modelo documentado, una query encima y un registro breve de decisiones.' }),
      ],
    },
    {
      published: false,
      slug: { en: 'sap-business-ai-engineer', es: 'ingeniero-de-business-ai-sap' },
      title: { en: 'SAP Business AI Engineer', es: 'Ingeniero de Business AI en SAP' },
      summary: { en: 'Build agents and AI features that act on SAP data safely.', es: 'Construye agentes y funciones de IA que actúan sobre datos SAP de forma segura.' },
      audience: { en: 'Engineers with some SAP BTP experience', es: 'Ingenieros con algo de experiencia en SAP BTP' },
      goal: { en: 'Design, ground and ship an agent on SAP data to production.', es: 'Diseñar un agente sobre datos SAP, darle contexto y llevarlo a producción.' },
      prerequisites: { en: ['SAP BTP basics', 'APIs and OData'], es: ['Nociones de SAP BTP', 'APIs y OData'] },
      difficulty: 'advanced',
      references: [REF.joule],
      modules: [
        m('landscape', [], 1, ['The SAP AI landscape', 'Joule, Joule Studio, SAP AI Core and the generative AI hub: what each is for.', ['Joule', 'SAP AI Core']], ['El landscape de IA de SAP', 'Joule, Joule Studio, SAP AI Core y el generative AI hub: para qué sirve cada uno.', ['Joule', 'SAP AI Core']], [], [21]),
        m('first', ['landscape'], 2, ['A first agent in Joule Studio', 'Read-only tools, an evaluation set and human approval for writes.', ['Joule Studio', 'Evaluation']], ['Un primer agente en Joule Studio', 'Herramientas de solo lectura, conjunto de evaluación y aprobación humana para escribir.', ['Joule Studio', 'Evaluación']], ['joule-agent-two-weeks'], [7]),
        m('data', ['first'], 3, ['Connect agents to business data', 'Released APIs, permissions and what an agent must not see.', ['Grounding', 'Authorisation']], ['Conecta agentes a datos de negocio', 'APIs liberadas, permisos y lo que un agente no debe ver.', ['Grounding', 'Autorización']], [], [8, 22]),
        m('arch', ['data'], 2, ['Enterprise AI architecture', 'Where agents run, how they are governed and how they fail safely.', ['Architecture', 'Governance']], ['Arquitectura de IA empresarial', 'Dónde se ejecutan los agentes, cómo se gobiernan y cómo fallan sin riesgo.', ['Arquitectura', 'Gobierno']], [], [23],
          { en: 'An agent with an evaluation report and a one-page architecture decision record.', es: 'Un agente con su informe de evaluación y un registro de decisión de arquitectura de una página.' }),
      ],
    },
    {
      published: false,
      slug: { en: 'abap-cloud-developer', es: 'desarrollador-abap-cloud' },
      title: { en: 'ABAP Cloud Developer', es: 'Desarrollador ABAP Cloud' },
      summary: { en: 'Build upgrade-safe extensions with CDS, RAP and released APIs.', es: 'Construye extensiones seguras ante actualizaciones con CDS, RAP y APIs liberadas.' },
      audience: { en: 'Classic ABAP developers', es: 'Desarrolladores de ABAP clásico' },
      goal: { en: 'Deliver clean core level A extensions on S/4HANA or SAP BTP ABAP environment.', es: 'Entregar extensiones de nivel A de clean core en S/4HANA o en SAP BTP ABAP environment.' },
      prerequisites: { en: ['ABAP', 'Basic SQL'], es: ['ABAP', 'SQL básico'] },
      difficulty: 'intermediate',
      references: [REF.abapCloud, REF.rap, REF.cleanCore],
      modules: [
        m('core', [], 1, ['Clean core levels', 'Why level A matters and what moves code down a level.', ['Clean Core']], ['Niveles de clean core', 'Por qué importa el nivel A y qué hace bajar de nivel el código.', ['Clean Core']], ['clean-core-deployment-constraint'], []),
        m('cds', ['core'], 2, ['ABAP CDS for data models', 'Views, associations and analytical queries.', ['ABAP CDS']], ['ABAP CDS para modelos de datos', 'Vistas, asociaciones y queries analíticas.', ['ABAP CDS']], [], [3, 6]),
        m('rap', ['cds'], 3, ['RAP business objects', 'Managed and unmanaged implementations, behaviour definitions.', ['RAP']], ['Business objects con RAP', 'Implementaciones managed y unmanaged, behaviour definitions.', ['RAP']], ['cap-or-rap'], [15]),
        m('apis', ['core'], 2, ['Released APIs', 'Find them, wrap what is missing and request new ones.', ['Released APIs', 'ATC']], ['APIs liberadas', 'Encuéntralas, envuelve lo que falta y pide las nuevas.', ['APIs liberadas', 'ATC']], [], [16, 17]),
        m('perf', ['cds'], 2, ['Performance basics', 'Read a plan and fix the usual CDS performance problems.', ['PlanViz', 'SQL']], ['Rendimiento básico', 'Lee un plan y corrige los problemas habituales de rendimiento en CDS.', ['PlanViz', 'SQL']], [], [4, 19],
          { en: 'A RAP application on released APIs that passes the ATC clean core checks.', es: 'Una aplicación RAP sobre APIs liberadas que pasa las comprobaciones de clean core del ATC.' }),
      ],
    },
    {
      published: false,
      slug: { en: 'sap-btp-architect', es: 'arquitecto-sap-btp' },
      title: { en: 'SAP BTP Architect', es: 'Arquitecto de SAP BTP' },
      summary: { en: 'Design SAP BTP landscapes, integrations and extensions that last.', es: 'Diseña landscapes, integraciones y extensiones en SAP BTP que duren.' },
      audience: { en: 'Senior engineers and solution architects', es: 'Ingenieros sénior y arquitectos de soluciones' },
      goal: { en: 'Own the technical design of an SAP BTP programme.', es: 'Responsabilizarte del diseño técnico de un programa en SAP BTP.' },
      prerequisites: { en: ['A shipped CAP or RAP application', 'Integration basics'], es: ['Una aplicación CAP o RAP en producción', 'Nociones de integración'] },
      difficulty: 'advanced',
      references: [REF.cap, REF.capSvc, REF.cleanCore],
      modules: [
        m('account', [], 1, ['Account model and landscape', 'Global accounts, subaccounts and environments.', ['SAP BTP']], ['Modelo de cuentas y landscape', 'Global accounts, subaccounts y entornos.', ['SAP BTP']], [], [29]),
        m('cap', ['account'], 3, ['Production-ready CAP', 'Security, logging and deployment of a real service.', ['CAP']], ['CAP listo para producción', 'Seguridad, logging y despliegue de un servicio real.', ['CAP']], ['cap-or-rap'], [9]),
        m('auth', ['account'], 2, ['Authentication and authorisation', 'Identity services and principal propagation.', ['Security']], ['Autenticación y autorización', 'Servicios de identidad y principal propagation.', ['Seguridad']], [], [27]),
        m('integration', ['cap'], 3, ['Integration and events', 'Integration Suite, events and API management.', ['Integration Suite', 'Events']], ['Integración y eventos', 'Integration Suite, eventos y API management.', ['Integration Suite', 'Eventos']], [], [24, 25, 28]),
        m('decide', ['integration', 'auth'], 2, ['Decide and document', 'Decision frameworks and architecture documents people read.', ['Architecture']], ['Decide y documenta', 'Marcos de decisión y documentos de arquitectura que la gente lee.', ['Arquitectura']], [], [31, 33],
          { en: 'A reference architecture for a fictional customer, with decision records.', es: 'Una arquitectura de referencia para un cliente ficticio, con registros de decisión.' }),
      ],
    },
    {
      published: false,
      slug: { en: 'sap-performance-engineer', es: 'ingeniero-de-rendimiento-sap' },
      title: { en: 'SAP Performance Engineer', es: 'Ingeniero de rendimiento SAP' },
      summary: { en: 'Find and fix slow CDS views, SQL and APIs with a method you can repeat.', es: 'Encuentra y corrige vistas CDS, SQL y APIs lentas con un método que se puede repetir.' },
      audience: { en: 'ABAP developers, Basis and data engineers', es: 'Desarrolladores ABAP, Basis e ingenieros de datos' },
      goal: { en: 'Diagnose a performance problem from symptom to root cause and prove the fix with measurements.', es: 'Diagnosticar un problema de rendimiento desde el síntoma hasta la causa y demostrar la corrección con mediciones.' },
      prerequisites: { en: ['ABAP CDS', 'SQL', 'Access to a test system with SAP HANA'], es: ['ABAP CDS', 'SQL', 'Acceso a un sistema de pruebas con SAP HANA'] },
      difficulty: 'advanced',
      references: [REF.abapCloud],
      modules: [
        m('method', [], 1, ['A repeatable method', 'Baseline, one change at a time, same data and the same cache state.', ['Measurement']], ['Un método repetible', 'Línea base, un cambio cada vez, los mismos datos y el mismo estado de caché.', ['Medición']], [], [20]),
        m('cds', ['method'], 2, ['CDS models and their cost', 'Associations, joins, calculated fields and analytical queries.', ['ABAP CDS']], ['Modelos CDS y su coste', 'Asociaciones, joins, campos calculados y queries analíticas.', ['ABAP CDS']], [], [3, 6]),
        m('sql', ['method'], 2, ['Find expensive SQL', 'SQL cache and expensive statements, and where each tool is available.', ['DBA Cockpit', 'SQL']], ['Encuentra el SQL caro', 'SQL cache y expensive statements, y dónde está disponible cada herramienta.', ['DBA Cockpit', 'SQL']], [], [5, 13]),
        m('plans', ['cds', 'sql'], 3, ['Read execution plans', 'Operators, cardinalities and the signals that matter, with PlanViz.', ['PlanViz', 'SAP HANA']], ['Lee planes de ejecución', 'Operadores, cardinalidades y las señales que importan, con PlanViz.', ['PlanViz', 'SAP HANA']], [], [4, 19]),
        m('playbook', ['plans'], 2, ['Troubleshooting playbook', 'From a slow Fiori app to the statement, the plan and the fix.', ['Troubleshooting']], ['Guía de diagnóstico', 'De una app Fiori lenta a la sentencia, el plan y la corrección.', ['Diagnóstico']], [], [20],
          { en: 'A written performance investigation on a synthetic dataset, with before and after measurements and the method to reproduce them.', es: 'Una investigación de rendimiento por escrito sobre datos sintéticos, con mediciones antes y después y el método para reproducirlas.' }),
      ],
    },
  ];
}

export const totalWeeks = (r: Roadmap) => r.modules.reduce((a, m) => a + m.weeks, 0);
