# Auditoría editorial

Estado de la revisión editorial de cada guía publicada. Este archivo es interno: el lector nunca ve estados, solo guías publicadas.

## Modelo

- `status: draft`: la guía no está lista. No se construye, no sale en el buscador, el RSS ni el sitemap, y su URL no existe.
- `status: published`: la guía ha pasado la revisión editorial y es pública.

Una guía pasa a `published` cuando alguien ha comprobado los siete puntos de la lista de revisión de abajo. Quien la revise cambia su fila a **Revisada** con su nombre y la fecha.

## Por qué hay guías publicadas con la revisión pendiente

Las 14 guías (7 en inglés y 7 en español) ya eran públicas antes de este cambio, con una etiqueta pública de estado que ya no existe. Para no romper URLs ni perder posicionamiento siguen publicadas, pero **ninguna ha pasado todavía una revisión editorial completa por una persona con experiencia práctica**. Por eso:

- No se las marca como revisadas.
- La página de estándares editoriales describe el proceso sin afirmar que cada guía publicada ya lo ha superado.
- `npm run check:content` las lista mientras sigan como "Pendiente".

Si prefieres no tener nada publicado sin revisar, cambia `status: published` por `status: draft` en las que quieras retirar: dejarán de construirse y su URL devolverá 404.

## Lista de revisión

1. **Precisión técnica**: nombres de productos, APIs y capacidades comprobados en help.sap.com, api.sap.com o la documentación de CAP.
2. **Calidad de redacción**: claro, concreto, sin relleno ni lenguaje de marketing.
3. **Actualidad**: nada que SAP haya cambiado o retirado desde la fecha de la guía.
4. **Referencias fiables**: cada fuente enlazada es oficial y respalda lo que dice la guía.
5. **Utilidad práctica**: alguien que hace este trabajo aprende algo que puede aplicar.
6. **Coherencia**: no contradice otras guías del sitio; términos iguales en ambos idiomas.
7. **Ejemplos de código**: compilan o se ejecutan tal como están escritos (solo guías con código).

## Estado por guía

| slug | idioma | título | revisión | quién debería revisarla | código |
| --- | --- | --- | --- | --- | --- |
| cap-or-rap | en | CAP or RAP? Choosing where your code lives | Pendiente | Needs a developer who has shipped both CAP and RAP applications. | sí: CAP ejecutado (6 tests); RAP ilustrativo |
| clean-core-deployment-constraint | en | Clean core is more than a deployment constraint | Pendiente | Needs an architect who has run a clean core assessment. | no |
| consultant-to-fde-in-90-days | en | Consultant to FDE in 90 days | Pendiente | Needs someone who has made the move from SAP consultant to engineer. | no |
| do-you-need-an-fde | en | Do you need an FDE? | Pendiente | Needs a delivery manager or partner lead who has staffed FDE work. | no |
| joule-agent-two-weeks | en | Building your first SAP Joule agent: A practical implementation guide | Pendiente | Needs someone who has taken a Joule agent to production; validate the sections marked as needing tenant validation. | no |
| sap-for-software-engineers | en | SAP for software engineers | Pendiente | Needs an SAP architect to check the terms are explained correctly. | sí: curl al sandbox, no ejecutado |
| what-an-sap-fde-does | en | What an SAP Forward Deployed Engineer actually does | Pendiente | Needs an SAP FDE or delivery lead to check the role description. | sí: patrón ejecutado contra mock; API real no ejecutada |
| agente-joule-dos-semanas | es | Tu primer agente de SAP Joule: guía práctica de implementación | Pendiente | Busca a alguien que haya llevado un agente Joule a producción; valida las secciones marcadas. | no |
| cap-o-rap | es | ¿CAP o RAP? Dónde debe vivir tu código | Pendiente | Busca a un desarrollador que haya entregado aplicaciones con CAP y con RAP. | sí: CAP ejecutado; RAP ilustrativo |
| clean-core-restriccion-de-despliegue | es | Clean Core es más que una restricción de despliegue | Pendiente | Busca a un arquitecto que haya hecho una evaluación clean core. | no |
| de-consultor-a-fde-en-90-dias | es | De consultor a FDE en 90 días | Pendiente | Busca a alguien que haya pasado de consultor SAP a ingeniero. | no |
| necesitas-un-fde | es | ¿Necesitas un FDE? | Pendiente | Busca a un responsable de delivery o de partner que haya formado equipos FDE. | no |
| que-hace-un-sap-fde | es | Qué hace de verdad un SAP Forward Deployed Engineer | Pendiente | Busca a un FDE de SAP o un responsable de delivery que revise la descripción del puesto. | sí: patrón ejecutado contra mock; API real no ejecutada |
| sap-para-ingenieros-de-software | es | SAP para ingenieros de software | Pendiente | Busca a un arquitecto SAP que compruebe que los términos están bien explicados. | sí: curl al sandbox, no ejecutado |

## Revisión de referencias (10 de diciembre de 2026)

Se sustituyeron las referencias genéricas (portadas de capire, api.sap.com, SAP Developers) por páginas concretas que respaldan cada guía. Cada URL se comprobó que existe y trata del tema; la de SAP Business Accelerator Hub y la de SAP Help Portal no admiten lectura automática y se confirmaron por enlaces desde documentación de SAP.

| Guía | Referencias |
| --- | --- |
| cap-or-rap | CAP Getting Started, CAP Consuming Services, SAP Community RAP, tutorial RAP de SAP Developers, ABAP Cloud FAQ, SAP Learning niveles A–D |
| clean-core-deployment-constraint | White paper de clean core extensibility, SAP Learning niveles A–D, SAP Learning released APIs, ABAP Cloud FAQ |
| joule-agent-two-weeks | Joule Studio agent builder, documento "Building custom agents with Joule Studio in SAP Build", API Business Partner (A2X) |
| sap-for-software-engineers | SAP Help landscape de tres sistemas, SAP Support Change and Transport System, API Business Partner, tutorial de SAP Developers |
| consultant-to-fde-in-90-days | CAP Getting Started, CAP Consuming Services, tutorial de SAP Developers, ABAP Cloud FAQ |
| what-an-sap-fde-does | CAP Getting Started, white paper de clean core, Joule Studio agent builder |
| do-you-need-an-fde | Sin referencias técnicas: es una guía sobre el puesto |

Pendiente para la persona que revise cada guía: comprobar frase a frase que el texto dice lo mismo que la fuente (sobre todo licencias y disponibilidad de Joule Studio, que SAP cambia con frecuencia) y ejecutar los ejemplos de código.


## Reescritura técnica (10 de diciembre de 2026)

Las 14 guías publicadas se reescribieron para mejorar precisión y profundidad, manteniendo URLs, `translationKey` y fecha de publicación. Ninguna persona ha revisado todavía estas versiones: siguen "Pendiente".

### Errores corregidos

| Guía | Afirmación anterior | Corrección | Fuente |
| --- | --- | --- | --- |
| cap-or-rap | "In CAP you design for eventual consistency" | CAP gestiona transacciones ACID locales por petición; lo distribuido es otro problema | cap.cloud.sap/docs/node.js/cds-tx |
| cap-or-rap | RAP equiparado a on-stack | RAP también en SAP BTP ABAP environment | pages.community.sap.com/topics/abap/rap |
| cap-or-rap | CAP "easier to roll back" | Más fácil deshacer despliegues, no datos remotos | cds-tx, outbox |
| cap-or-rap | Agentes implican CAP | Los agentes necesitan APIs con autorización; CAP es una opción | — (argumento) |
| cap-or-rap | (omitido) RAP consume servicios externos | Service consumption model en ABAP Cloud | developers.sap.com abap-environment-create-service-consumption-model |
| what-an-sap-fde-does | Tabla rígida (consultor "Rarely" escribe código, arquitecto "Before the project") | Diferencias de énfasis, no de permiso | ofertas de jobs.sap.com |
| what-an-sap-fde-does | "Three groups" de puestos FDE en SAP | Lectura de títulos, no taxonomía oficial | ofertas de jobs.sap.com |
| what-an-sap-fde-does | FDE solo en BTP | Las ofertas piden también Kubernetes, hyperscalers, AI Core | oferta de Múnich |
| what-an-sap-fde-does | Snippet CDS "this small" sin configuración | Configuración de destination, `cds import` y consulta, con estado de ejecución | capire using-services; api.sap.com |
| joule-agent-two-weeks | "Two weeks" como promesa en el título | Título nuevo; dos semanas solo como estimación con supuestos | — |
| joule-agent-two-weeks | "Tools can include SAP APIs and MCP servers" | Herramientas según el tutorial (Joule skills, acciones, destinations); MCP no se afirma | developers.sap.com joulestudio-agent-create |
| joule-agent-two-weeks | Sin prerrequisitos | build_default, SAP Build Process Automation, Joule, Identity Services | learning.sap.com Joule Studio; architecture.learning.sap.com |
| clean-core-deployment-constraint | Clean core solo como restricción de despliegue | Estrategia con ocho dimensiones | news.sap.com 2025/08 |
| clean-core-deployment-constraint | Nivel D "Do not build here" sin matiz; C solo "plan to move" | Definiciones de SAP; C y D descritos como riesgo, no prohibición | news.sap.com 2025/08 |
| clean-core-deployment-constraint | Sin diferencias por edición | Public Edition solo ABAP Cloud; Private/on-premise A–D; ABAP Cloud desde 2022 | ABAP Cloud FAQ; SAP Learning |
| consultant-to-fde-in-90-days | "Ninety days … is enough to show it" (implica empleabilidad) | Plan de aprendizaje y portfolio sin garantía | — |
| consultant-to-fde-in-90-days | "Public or shareable repository" sin regla de datos | Solo datos sintéticos; nunca material de clientes | — |
| do-you-need-an-fde | "From idea to production in weeks" | Sin afirmaciones universales de tiempo o coste | — |

### Código: qué se ha ejecutado

| Código | Estado | Dónde |
| --- | --- | --- |
| examples/invoice-review (CAP, mock remoto, rollback, roles) | Ejecutado: 6 tests, @sap/cds 10.2.2, Node 22 | cap-or-rap, what-an-sap-fde-does |
| Peticiones OData salientes de CAP | Ejecutado con `DEBUG=remote` contra el mock | cap-or-rap |
| examples/purchase-requests (CAP completo) | Ejecutado: 7 tests, curl, `cds build --production` | building-a-cap-app-from-scratch (borrador) |
| RAP (tabla, vista, BDEF, handler) | Ilustrativo, no activado | cap-or-rap |
| Configuración de `API_SUPPLIERINVOICE_PROCESS_SRV` y consulta CQL | Ilustrativo: el patrón se ejecutó contra mock, la API real no | what-an-sap-fde-does |
| curl al sandbox de Business Partner | No ejecutado (el entorno no llega a api.sap.com) | sap-for-software-engineers |
| Cubo, dimensión y query analítica CDS | Ilustrativo, no activado | cds-analytical-queries (borrador) |

Necesitan un sistema SAP para validarse: todo el código RAP y ABAP CDS, la API real de facturas, el sandbox, y los pasos de Joule Studio marcados como "Needs validation in your tenant".

## Borradores nuevos (10 de diciembre de 2026)

No se construyen. Pasan la lista de revisión antes de publicarse.

| translationKey | en | es | código | pendiente |
| --- | --- | --- | --- | --- |
| building-a-cap-app-from-scratch | building-a-cap-app-from-scratch | crear-una-app-cap-desde-cero | Ejecutado (7 tests) | Revisión; despliegue real en BTP opcional |
| cds-analytical-queries | cds-analytical-queries | queries-analiticas-cds | Ilustrativo | Activar en un ABAP environment y corregir lo que haga falta |
| connecting-ai-agents-to-sap-data | connecting-ai-agents-to-sap-data | conectar-agentes-ia-a-datos-sap | Sin código propio; remite al ejemplo ejecutado | Revisión por alguien con un agente en producción |

## Borrador nuevo (15 de diciembre de 2026)

| translationKey | en | es | código | pendiente |
| --- | --- | --- | --- | --- |
| sap-fde-program | sap-fde-program | programa-fde-de-sap | Sin código | Revisión por alguien de un equipo FDE de SAP o de un partner; ver notas |

Responde a la búsqueda "sap fde program" (6 impresiones, posición 7,3 en Search Console, 8–14 dic 2026). Fuentes comprobadas el 15 de diciembre de 2026:

- SAP News, portfolio Industry AI (17 ago 2026): plantilla FDE dedicada, quién se integra, productización, paquete y precio, sectores, Dominik Metzger.
- Accenture Newsroom (8 jun 2026): programa FDE con SAP, fases, ejemplo de órdenes de trabajo (S/4HANA Cloud Private, Business AI Platform, SAP AI Core).
- Investing.com vía Yahoo Finance (18 mar 2026), que cita a Bloomberg: equipos desde julio, consultores y desarrolladores, precios por consumo.
- SAPinsider (28 ago 2026): inicio con clientes seleccionados de ECC y private cloud.
- Ofertas: las de Bangalore (SAP Careers) y Múnich ya citadas en otras guías; Nueva York (AI engineer) cerrada al comprobarla; Palo Alto y Nueva York (data engineer) vistas en portales de empleo que recogen ofertas de SAP. Las áreas de requisitos (LLM, RAG, tool calling, MCP, BTP, Kubernetes) salen de esas ofertas tal como las reproducen los portales; contrastarlas con una oferta abierta en jobs.sap.com antes de publicar.

Antes de publicar: enlaza a `building-a-cap-app-from-scratch` / `crear-una-app-cap-desde-cero`, que sigue en borrador. Publica esa guía antes o quita el enlace; `npm test` falla si una página publicada enlaza a una que no existe.


## Revisión documental asistida por IA — 15 de diciembre de 2026

El propietario no tiene que revisar personalmente el contenido. Esta revisión independiente asistida por IA contrasta afirmaciones concretas con fuentes primarias, no sustituye pruebas de activación en sistemas SAP ni equivale a experiencia de producción. Las marcas históricas «Pendiente» se conservan hasta completar la revisión integral de cada guía.

| Tema (EN y ES) | Evidencia contrastada | Resultado |
| --- | --- | --- |
| CAP/RAP | https://cap.cloud.sap/docs/node.js/cds-tx ; https://help.sap.com/docs/abap-cloud/abap-rap/abap-restful-application-programming-model | Confirmados ACID local, ausencia de atomicidad distribuida y RAP en BTP ABAP environment. Código RAP no activado. |
| Clean Core | https://learning.sap.com/courses/practicing-clean-core-extensibility-for-sap-s-4hana-cloud/explaining-extensibility-model-best-practices_e290f382-800e-40ef-a203-85a13115f487 ; https://learning.sap.com/courses/practicing-clean-core-extensibility-for-sap-s-4hana-cloud/creating-tier-2-cloud-apis_a75bf2cd-815c-42bb-8d3b-2bba4931ecad | Confirmados niveles A–D y variantes ATC. |
| FDE y programa FDE | https://news.sap.com/2026/08/new-industry-ai-portfolio-sap-tackles-challenges-enterprises-face/ ; https://news.sap.com/2026/10/industry-ai-deep-industry-knowledge-fde-measurable-value/ ; https://newsroom.accenture.com/blogs/2026/accenture-launches-forward-deployed-engineering-program-with-sap | Confirmados equipos FDE y programa del partner; diferenciados los anuncios empresariales de una vía pública de formación. |
| Joule | https://developers.sap.com/tutorials/joulestudio-agent-create ; https://news.sap.com/2026/05/new-joule-studio-enterprise-scale-agentic-development/ ; https://news.sap.com/2026/10/sap-teched-ai-developers-build-what-matters-autonomous-execution/ | Aclarada la edición clásica y actualizada la promoción de runtime para clientes seleccionados. No se ha ejecutado un tenant. |
| CDS analítico (borrador) | https://learning.sap.com/courses/developing-analytical-models-with-cds-based-analytical-projection-views/creating-your-first-analytical-query ; https://developers.sap.com/tutorials/abap-environment-analytics | Confirmado el enfoque de query analítica e InA para SAC. Código concreto no activado. |
| SAP para ingenieros | https://developers.sap.com/tutorials/s4sdk-odata-service-cloud-foundry/ | Confirmada la necesidad de API key para el sandbox Business Partner. Petición propia no ejecutada. |

Las guías de carrera contienen recomendaciones editoriales, no garantías de contratación. Los cuatro temas en borrador conservan su estado; no se ha certificado su ejecución ni se ha completado una revisión frase a frase de todos los artículos.

## 15 December 2026 — AI-assisted release candidates

The four bilingual topics are now marked published on the isolated audit branch. Publication on main is not performed here. The FDE programme article was rewritten around three primary announcements (SAP News 17 August and 13 October; Accenture 8 June); unsupported recruitment and staffing details were removed. The CAP guide now links to the current /guides/deploy/to-cf documentation. The analytical CDS guide corrects the currency semantics and explicitly omits table definitions and DCL implementation; its code remains illustrative, not activated. The agent integration guide retains its existing disclosure of untested tenant integration. Publication status is not a claim of human review or successful SAP tenant execution. Existing full-review pending entries remain accurate. New CAP CI checks are configured; inspect their results before merging. New guides use the existing site social image fallback until individual images are generated.

## 25 December 2026 — FDE program and European vacancies

Reviewed both versions against [SAP Industry AI careers](https://jobs.sap.com/en/campaigns/industry-ai-careers/) and [SAP Careers, 16 December](https://jobs.sap.com/en/blog/career-tips/what-it-takes-to-be-a-forward-deployed-ai-engineer-at-sap/). SAP describes three hubs in formation and also recruits in London. The 90 days refer to a typical customer engagement. The portfolio exercise is editorial.

The SAP campaign, detail pages and matching SmartRecruiters application pages agreed on the London roles REF6081M, REF6187Y and REF6162S. All three are hybrid and full-time. Full-time alone does not establish a permanent contract. All three SAP JobPosting records give 17 December 2026 as datePosted. The listings do not specify salary. The old Munich junior link led to a general search.

Capgemini 1434349533 reported the position filled despite HTTP 200. The two US aggregator listings returned HTTP 403. The Bangalore link now sends visitors to a general job search. They retain their last check date and remain hidden pending a working application link. A blocked request alone does not establish closure.

## 28 December 2026 — SAP, Pigment and planning data freshness

ChatGPT reviewed `sap-pigment-ai-planning-data` (EN) and `sap-pigment-datos-planificacion-ia` (ES), including a separate technical and editorial pass. The [English announcement](https://news.sap.com/2026/12/sap-to-acquire-pigment-deliver-autonomous-enterprise-planning/) and [Spanish announcement](https://news.sap.com/latinamerica/2026/12/sap-inicia-negociaciones-exclusivas-para-adquirir-pigment/) dated 22 December document exclusive talks, conditions for closing and SAP’s plans for SAC and IBP. [Monitoring Flows](https://help.sap.com/docs/SAP_DATASPHERE/c8a54ee704e94e15926551293243fd1d/b661ea0766a24c7d839df950330a89fd.html) supports the monitor fields and the meaning of Active. A17 and B18 are fictional test data. The example checks open units before and after a cancellation and keeps an unchanged order as a control. No SAP or Pigment tenant was used.

## Guía nueva (31 de diciembre de 2026)

| slug | idioma | título | revisión | quién debería revisarla | código |
| --- | --- | --- | --- | --- | --- |
| bw-datasphere-reconciliation-agent | en | Can we switch off the BW report? An agent that checks the evidence | Pendiente | Needs someone who has reconciled reports in a BW to Datasphere migration. | sí: ejecutado (9 tests) |
| agente-conciliacion-bw-datasphere | es | ¿Podemos apagar el informe de BW? Un agente que comprueba la evidencia | Pendiente | Busca a alguien que haya conciliado informes en una migración de BW a Datasphere. | sí: ejecutado (9 tests) |

Publicada por encargo del propietario tras una revisión crítica asistida por IA. No equivale a una revisión por una persona con experiencia práctica.

Corregido en esa revisión: faltaba tratar la fecha de corte ausente, se usaba la hora de carga, se aceptaban cambios de otra sociedad o sin aprobar, y la guía no decía qué más comprobar antes de retirar un informe.

Fuentes, 31 de diciembre de 2026:

- SAP Learning «Working with Data Access Controls»: página consultada. Filtro de filas por usuario, aplicado al compartir con otro space o consumir fuera del suyo.
- SAP Help «Creating an OData Query» (BW/4HANA) y «Consuming Data via the OData API» (Datasphere): SAP Help no permite lectura automática; se contrastaron los extractos del buscador, no las páginas completas.

No se han probado en un tenant el agente, la query de BW ni la conexión con Datasphere.
