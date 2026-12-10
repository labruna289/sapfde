// Engineering roadmaps. Each one is a set of steps (modules) with dependencies.
// Add a roadmap only when its steps are backed by real guides or real practice projects.
// Planned roadmaps (not published until they have content): ABAP Developer to FDE,
// BW/4HANA Consultant to Data Engineer, Datasphere & Business Data Cloud Engineer,
// SAP BTP Engineer, SAP Business AI Engineer, SAP Solution Architect.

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
}

export interface Roadmap {
  slug: Record<Lang, string>;
  title: L;
  summary: L;
  audience: L;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  modules: RoadmapModule[];
}

export const roadmaps: Roadmap[] = [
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
        guides: ['sap-for-software-engineers'],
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
];

export const totalWeeks = (r: Roadmap) => r.modules.reduce((a, m) => a + m.weeks, 0);
