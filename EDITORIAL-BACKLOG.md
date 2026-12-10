# Backlog editorial

Lista interna de guías posibles. Nada de esto está publicado. Las filas marcadas como **Borrador** ya tienen un `status: draft` en el repositorio. Cada guía se escribe como `status: draft`, pasa la lista de revisión de `EDITORIAL-AUDIT.md` y solo entonces el propietario la publica. No se publican guías en bloque.

Reglas para todas:

- Ejemplos originales o sintéticos. Nunca casos de clientes, código propietario, nombres de sistemas, identificadores, importes ni datos internos.
- Cada afirmación sobre un producto SAP se apoya en documentación oficial enlazada en `references`.
- Explicar límites y licencias cuando condicionan la decisión.
- Diagramas propios, en el estilo de los existentes.

Prioridad: **P1** primeras diez (orden de trabajo), **P2** siguiente tanda, **P3** cuando haya base publicada.
Dificultad: B inicial, I intermedia, A avanzada. Las dependencias usan el número de la guía.

## Áreas editoriales

| Área | Categoría en el sitio |
| --- | --- |
| Data & Analytics | `data` (Datos y Datasphere) |
| ABAP & Cloud Development | `abap-cloud` y `clean-core` |
| Performance Engineering | `abap-cloud` (hasta que haya volumen para una categoría propia) |
| Business AI | `agents` |
| BTP & Integration | `extensions` e `integration` |
| Forward Deployed Engineering | `careers` |

## Backlog

| # | Título de trabajo | Área | Dif. | Prioridad | Depende de | Notas |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | SAP Business Data Cloud: a practical architecture guide | Data & Analytics | I | P1 | — | Qué incluye BDC, dónde encajan Datasphere, SAP Analytics Cloud y los data products. Comprobar el alcance actual del producto en help.sap.com antes de escribir. |
| 2 | BW/4HANA to Datasphere: migration patterns | Data & Analytics | A | P1 | 1 | Patrones de migración y coexistencia; solo herramientas documentadas por SAP. |
| 3 | Understanding ABAP CDS analytical queries | ABAP & Cloud | I | P1 | — | **Borrador** `cds-analytical-queries` (10-dic-2026). Código ilustrativo: falta activarlo en un ABAP environment. |
| 4 | Debugging SAP CDS performance with PlanViz | Performance | A | P1 | 3, 6 | Capturas propias de un sistema de pruebas; nada de planes de clientes. |
| 5 | SQL performance analysis with DBA Cockpit | Performance | A | P1 | — | Expensive statements, SQL cache; indicar en qué despliegues está disponible. |
| 6 | CDS associations vs. joins | ABAP & Cloud | I | P1 | 3 | Cuándo se materializa una asociación y qué cambia en el plan. |
| 7 | SAP Joule Studio: from concept to deployment | Business AI | I | P1 | — | Cubierto en gran parte por la reescritura de `joule-agent-two-weeks` (10-dic-2026). Queda: validar en un tenant real y cubrir el nuevo Joule Studio cuando SAP publique disponibilidad. |
| 8 | Connecting AI agents to SAP business data | Business AI | A | P1 | 7, 1 | **Borrador** `connecting-ai-agents-to-sap-data` (10-dic-2026). |
| 9 | Building a production-ready CAP application | BTP & Integration | I | P1 | — | **Borrador** `building-a-cap-app-from-scratch` (10-dic-2026), código ejecutado. Falta: despliegue real en BTP, logging y multitenancy en una segunda guía. |
| 10 | SAP analytics: BW/4HANA vs. Datasphere vs. BDC | Data & Analytics | I | P1 | 1, 2 | Guía de decisión con tabla comparativa y límites de cada opción. |
| 11 | Data products in SAP Business Data Cloud | Data & Analytics | I | P2 | 1 | Qué es un data product, quién lo publica y cómo se consume. |
| 12 | Data modelling in SAP Datasphere | Data & Analytics | I | P2 | 1 | Capas, vistas, modelos analíticos. |
| 13 | HANA SQL for engineers coming from other databases | Data & Analytics | I | P2 | — | Diferencias que importan: columnar, calculation views, tipos. |
| 14 | SAP Analytics Cloud for engineers | Data & Analytics | B | P3 | 12 | Dónde termina el modelado y empieza la historia. |
| 15 | RAP business objects step by step | ABAP & Cloud | I | P2 | 3 | Managed vs. unmanaged, behaviour definitions. |
| 16 | Released APIs: finding, wrapping and requesting them | ABAP & Cloud | I | P2 | — | Released Objects tree, wrappers en nivel B, solicitudes a SAP. |
| 17 | ABAP Cloud on-stack extensibility in S/4HANA private cloud | ABAP & Cloud | A | P2 | 16 | Restricciones de lenguaje y ATC. |
| 18 | Key user vs. developer extensibility | ABAP & Cloud | B | P2 | — | Qué se resuelve sin código. |
| 19 | Reading an SAP HANA execution plan | Performance | A | P2 | 4 | Operadores, cardinalidades, señales de alarma. |
| 20 | Performance troubleshooting playbook for CDS-based apps | Performance | A | P3 | 4, 5, 19 | Lista de comprobación de principio a fin. |
| 21 | SAP AI Core and the generative AI hub | Business AI | I | P2 | — | Qué ofrece cada uno y cuándo se usa cada uno. |
| 22 | Grounding with business data: patterns and limits | Business AI | A | P2 | 8 | Recuperación, permisos, frescura de los datos. |
| 23 | Enterprise AI architecture on SAP BTP | Business AI | A | P3 | 21, 22 | Arquitectura de referencia propia, con decisiones justificadas. |
| 24 | SAP Integration Suite for developers | BTP & Integration | I | P2 | — | iFlows, adaptadores, monitorización. |
| 25 | Event-driven architecture with SAP S/4HANA events | BTP & Integration | I | P2 | 24 | Eventos estándar, Event Mesh o Advanced Event Mesh. |
| 26 | OData V2 vs. V4 in practice | BTP & Integration | I | P2 | — | Qué cambia para quien consume y para quien publica. |
| 27 | Authentication and authorisation on SAP BTP | BTP & Integration | A | P2 | 9 | XSUAA, IAS, principal propagation. |
| 28 | API management for SAP landscapes | BTP & Integration | I | P3 | 24 | Políticas, versiones, límites. |
| 29 | SAP BTP account model and landscape design | BTP & Integration | I | P2 | — | Global account, subaccounts, entornos DEV/QAS/PRD de un proyecto. |
| 30 | Technical discovery in the first week on site | Forward Deployed Eng. | I | P1 | — | Preguntas, artefactos y señales de riesgo; sin datos de clientes. |
| 31 | An engineering decision framework for SAP extensions | Forward Deployed Eng. | I | P2 | 6 (CAP o RAP) | Generaliza la guía de CAP o RAP. |
| 32 | Customer-facing engineering: demos, scoping and saying no | Forward Deployed Eng. | B | P2 | — | Prácticas de trabajo, no ventas. |
| 33 | Solution architecture documents that people read | Forward Deployed Eng. | I | P3 | 31 | Plantilla propia. |
| 34 | Delivery methodologies for small engineering teams in SAP projects | Forward Deployed Eng. | I | P3 | — | Cómo convive con SAP Activate. |
| 35 | Real-world implementation patterns: a catalogue | Forward Deployed Eng. | A | P3 | 9, 16, 24 | Patrones anonimizados y sintéticos. |

## Itinerarios que dependen de este backlog

Los cuatro itinerarios preparados en `src/data/roadmaps.ts` (SAP Data Engineer, SAP Business AI Engineer, ABAP Cloud Developer, SAP BTP Architect) no se publican hasta que la mayoría de sus pasos tengan una guía publicada. Cada paso indica qué guías del backlog necesita.

## Prioridad acordada el 10 de diciembre de 2026

Orden de trabajo de las diez primeras, según la petición del propietario, con su estado:

| Orden | Guía | Backlog | Estado | Qué hace falta para avanzar |
| --- | --- | --- | --- | --- |
| 1 | BDC architecture | 1 | Pendiente | Leer la documentación vigente de SAP Business Data Cloud (componentes, data products, BDC Connect) y separar GA de anunciado |
| 2 | BW/4HANA vs Datasphere vs BDC | 10 | Pendiente | Depende de 1 |
| 3 | CDS analytical queries | 3 | Borrador | Activar el código en un ABAP environment |
| 4 | CDS associations vs joins | 6 | Pendiente | Necesita un sistema ABAP para mostrar SQL generado y planes reales |
| 5 | Debugging CDS performance | 4 | Pendiente | Necesita sistema con SAP HANA y datos sintéticos de volumen; metodología reproducible |
| 6 | DBA Cockpit expensive statements | 5 | Pendiente | Necesita sistema on-premise o Private Edition con acceso a DBA Cockpit |
| 7 | HANA execution plans | 19 | Pendiente | Necesita SAP HANA y PlanViz; no usar planes de clientes |
| 8 | Analytical cubes and queries with ABAP CDS | 3 | Borrador (fusionado con 3) | Si se separa, ampliar con medidas restringidas, filtros y conversión de moneda |
| 9 | Building a CAP app from scratch | 9 | Borrador | Revisión |
| 10 | Connecting AI agents to SAP business data | 8 | Borrador | Revisión |

Las guías 4 a 7 no se escriben sin un sistema donde medir: los artículos de rendimiento necesitan metodología reproducible y números propios, nunca inventados.

## Catálogo de temas futuros (sin priorizar)

Data & Analytics: data products en BDC, Delta Sharing y BDC Connect, SAP Databricks en BDC, modelado semántico en Datasphere, replicación desde S/4HANA, calidad de datos.
ABAP & Cloud: RAP unmanaged, extensibilidad de BOs RAP, ABAP Unit y test doubles para CDS, wrappers de APIs clásicas, ATC en CI, abapGit y gCTS.
Performance: estrategias de índices en HANA, CDS con parámetros, paginación en OData, buffer de tablas y CDS, carga masiva en RAP.
Business AI: SAP AI Core y generative AI hub, evaluación de agentes, RAG con permisos, observabilidad de agentes, coste por consulta.
BTP & Integration: Integration Suite, eventos de S/4HANA, Cloud Connector, principal propagation, multitenancy en CAP, Kyma frente a Cloud Foundry.
Forward Deployed Engineering: discovery técnico, documentos de decisión, demos honestas, traspaso y runbooks, métricas de impacto.

## Itinerarios preparados

Además de los cuatro anteriores, desde el 10 de diciembre de 2026 hay un quinto itinerario preparado sin publicar: **SAP Performance Engineer** (`sap-performance-engineer`), que depende de las guías 3, 4, 5, 6, 13, 19 y 20.
