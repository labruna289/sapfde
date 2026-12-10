# Backlog editorial

Lista interna de guías posibles. Nada de esto está publicado ni escrito. Cada guía se escribe como `status: draft`, pasa la lista de revisión de `EDITORIAL-AUDIT.md` y solo entonces el propietario la publica. No se publican guías en bloque.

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
| 3 | Understanding ABAP CDS analytical queries | ABAP & Cloud | I | P1 | — | Cubos, dimensiones y queries con anotaciones; ejemplo sintético con datos de vuelos. |
| 4 | Debugging SAP CDS performance with PlanViz | Performance | A | P1 | 3, 6 | Capturas propias de un sistema de pruebas; nada de planes de clientes. |
| 5 | SQL performance analysis with DBA Cockpit | Performance | A | P1 | — | Expensive statements, SQL cache; indicar en qué despliegues está disponible. |
| 6 | CDS associations vs. joins | ABAP & Cloud | I | P1 | 3 | Cuándo se materializa una asociación y qué cambia en el plan. |
| 7 | SAP Joule Studio: from concept to deployment | Business AI | I | P1 | — | Amplía la guía del agente en dos semanas; incluir licencias y disponibilidad por región. |
| 8 | Connecting AI agents to SAP business data | Business AI | A | P1 | 7, 1 | Grounding, APIs liberadas, permisos; qué datos no debe ver un agente. |
| 9 | Building a production-ready CAP application | BTP & Integration | I | P1 | — | Autenticación, multitenancy si aplica, logging, despliegue; enlazar capire. |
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
