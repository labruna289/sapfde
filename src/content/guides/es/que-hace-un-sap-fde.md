---
title: ¿Qué hace realmente un SAP Forward Deployed Engineer?
seoTitle: "¿Qué hace un SAP FDE? Funciones y ejemplo práctico"
description: Descubre qué hace un SAP Forward Deployed Engineer, en qué se diferencia de consultores y arquitectos y qué habilidades técnicas importan más.
lang: es
slug: que-hace-un-sap-fde
translationKey: what-an-sap-fde-does
status: published
date: 2026-12-09
updated: 2026-12-15
author: editor
topic: careers
path: consultant
pathOrder: 1
readMinutes: 16
featured: true
leadDiagram: true
level: beginner
about:
  - "SAP Forward Deployed Engineer"
  - "Forward Deployed Engineering"
technologies:
  - "SAP BTP"
  - "CAP"
  - "S/4HANA APIs"
  - "SAP AI Core"
objectives:
  - "Describir el puesto de FDE a partir de lo que piden las ofertas de SAP, sin una definición rígida"
  - "Seguir un proyecto desde el discovery hasta el traspaso y saber qué produce cada paso"
  - "Ver cómo se configura un servicio CAP para leer una API remota de S/4HANA y qué peticiones envía"
references:
  - { title: "SAP News: New Industry AI portfolio (17 August 2026)", url: "https://news.sap.com/2026/08/new-industry-ai-portfolio-sap-tackles-challenges-enterprises-face/" }
  - { title: "SAP News: Industry AI and forward-deployed engineering (13 October 2026)", url: "https://news.sap.com/2026/10/industry-ai-deep-industry-knowledge-fde-measurable-value/" }
  - { title: "SAP Careers: Forward Deployed AI Engineer Expert / Senior (Múnich)", url: "https://jobs.sap.com/job/Garching-bei-M%C3%BCnchen-%28Munich%29-Forward-Deployed-AI-Engineer-Expert-Senior-%28fmd%29-85748/1421700833/" }
  - { title: "SAP Careers: Forward Deployed Data Engineering Expert (Bangalore)", url: "https://jobs.sap.com/job/Bangalore-Forward-Deployed-Data-Engineering-Expert-KA-560066/1398931533/" }
  - { title: "SAP Careers: Forward Deployed Application/ML Engineering Expert (Bangalore)", url: "https://jobs.sap.com/job/Bangalore-Forward-Deployed-ApplicationML-Engineering-Expert-KA-560066/1398927533/" }
  - { title: "SAP Business Accelerator Hub: Supplier Invoice (API_SUPPLIERINVOICE_PROCESS_SRV)", url: "https://api.sap.com/api/API_SUPPLIERINVOICE_PROCESS_SRV/overview" }
  - { title: "CAP: consumir servicios (Consuming Services)", url: "https://cap.cloud.sap/docs/guides/using-services" }
  - { title: "CAP: autorización basada en CDS", url: "https://cap.cloud.sap/docs/guides/security/authorization" }
  - { title: "Ejemplo de sapfde: invoice-review (CAP, probado)", url: "https://github.com/labruna289/sapfde/tree/main/examples/invoice-review" }
history:
  - date: 2026-12-15
    note: Añadidas fuentes oficiales de SAP sobre Industry AI y el modelo FDE.
  - date: 2026-12-10
    note: Reescrita. Quita la tabla fija de roles y la afirmación de los "tres tipos", describe el puesto a partir de las ofertas de SAP y añade el recorrido de un proyecto desde el discovery hasta el traspaso, con un caso sintético que incluye la configuración de una API remota.
  - date: 2026-12-09
    note: Primera publicación.
---

<aside class="note"><strong>SAP BTP</strong> es SAP Business Technology Platform, la plataforma cloud de SAP para extensiones, integraciones, datos y servicios de IA que se ejecutan fuera del ERP.</aside>

Un Forward Deployed Engineer trabaja dentro del problema de un cliente y entrega software que lo resuelve. El cliente suele tener SAP; el problema suele tocar datos o procesos de SAP; el software tiene que funcionar en producción y usarse. Más allá de eso, el puesto cambia mucho según la empresa, el equipo y el proyecto, y se entiende mejor por lo que hace la gente que lo ocupa que por una definición.

<div class="landscape" role="img" aria-label="Sistemas SAP del cliente, luego la solución que construye el FDE, luego las personas que la usan">
<div><strong>Sistemas SAP del cliente</strong><span>S/4HANA, SuccessFactors, Ariba, BW. Se leen y se modifican con APIs, eventos y puntos de extensión liberados.</span></div>
<div class="focus"><strong>Lo que construye el FDE</strong><span>A menudo en SAP BTP: un servicio CAP, un agente, un pipeline de datos, una app Fiori. A veces en un hyperscaler, en Kubernetes o en el stack ABAP.</span></div>
<div><strong>Las personas que lo usan</strong><span>Compras, finanzas, planificación, otros sistemas. Que se use es lo que cuenta.</span></div>
</div>

SAP describió en [agosto de 2026](https://news.sap.com/2026/08/new-industry-ai-portfolio-sap-tackles-challenges-enterprises-face/) una plantilla FDE dedicada dentro de su oferta Industry AI. En [octubre](https://news.sap.com/2026/10/industry-ai-deep-industry-knowledge-fde-measurable-value/), explicó que los equipos desarrollan soluciones junto a clientes y convierten las que funcionan en capacidades reutilizables. Es la descripción de la estrategia de SAP, no una definición universal de todos los puestos FDE.

Nuestra [guía del programa FDE de SAP](/es/guias/programa-fde-de-sap/) explica cómo trabajan los equipos de SAP con los clientes y qué papel tienen los socios.

## Qué piden las ofertas de SAP

La fuente más útil es la web de empleo de la propia SAP. En diciembre de 2026 publicaba, entre otras, una oferta de Forward Deployed AI Engineer Expert / Senior en Múnich, otra de Forward Deployed Data Engineering Expert y otra de Forward Deployed Application/ML Engineering Expert en Bangalore, y una de Forward Deployed AI Engineer (Agent Engineering) en Palo Alto. Partners como Capgemini también anuncian puestos de FDE.

Leídas juntas, las ofertas siguen un patrón:

- **De cara al cliente y con las manos en el código a la vez.** La oferta de Múnich convierte al ingeniero en el principal asesor técnico de directivos y arquitectos del cliente, y además espera que diseñe y construya.
- **Más allá de BTP.** Menciona SAP AI Core, SAP BTP, Joule, Kubernetes, hyperscalers y servicios de integración. Una oferta de datos en Nueva York pide pipelines con SQL, Python y Spark, Docker, Kubernetes y CI/CD, y valora SAP Datasphere, HANA Cloud e Integration Suite.
- **Producción, no demos.** La oferta de agent engineering habla de sistemas de agentes listos para producción que gestionan procesos de negocio reales.
- **Aprendizaje de vuelta al producto.** Las ofertas senior piden llevar a los equipos de producto de SAP lo que se aprende en los clientes.

Las palabras "data", "AI", "agent" y "application" aparecen en los títulos, y es tentador clasificar los puestos en esos cajones. Tómalo como una lectura de títulos, no como una taxonomía oficial: SAP no publica ninguna, los títulos cambian y casi todos los proyectos necesitan un poco de cada cosa.

## En qué se diferencia de los roles vecinos

Las diferencias son de énfasis, no de quién puede hacer qué. Los consultores funcionales escriben cada vez más código, scripts y CDS; los arquitectos siguen implicados durante la construcción y la operación; muchos FDE configuran tanto como programan.

- Un **consultor funcional** responde de cómo funciona un proceso de negocio en el producto SAP: configuración, diseño de procesos, pruebas con usuarios. Un FDE necesita ese conocimiento, pero responde de un software que está funcionando.
- Un **arquitecto de soluciones** responde de la forma del landscape y de las decisiones caras de cambiar. Un FDE también toma decisiones de arquitectura, normalmente más pequeñas y más cerca del código, y convive con sus consecuencias en producción.
- Un **ingeniero de software** en una empresa de producto construye para muchos clientes a la vez. Un FDE construye para uno, en sus sistemas, con sus restricciones, y a menudo generaliza el resultado después.

## Cómo avanza un proyecto

Las fases se solapan y se repiten, pero cada una produce algo que puedes enseñar.

| Fase | Qué haces | Qué produce |
| --- | --- | --- |
| Discovery | Sentarte con quien hace el trabajo; seguir el proceso en el sistema; mirar volúmenes reales | Un planteamiento del problema con una línea base y los datos que necesita |
| Problema de negocio | Acordar qué significa "mejor" y quién decide | Una medida de éxito, un responsable y un criterio para parar |
| Arquitectura | Elegir dónde se ejecuta el código y a qué llama; comprobar qué APIs están liberadas y licenciadas | Un diseño de una página con los límites de transacción y seguridad dibujados |
| Prototipo | Construir la porción útil más estrecha, contra un mock o un sandbox | Algo a lo que los usuarios reaccionen en días, no en meses |
| Implementación | Convertir la porción en un servicio con tests | Código revisado en el repositorio del cliente |
| Integración | Conectar con los sistemas reales mediante destinations y communication arrangements | Llamadas que funcionan con usuarios técnicos o principal propagation |
| Seguridad | Roles, acceso a datos, secretos, registro de datos personales | Role collections y un concepto de autorizaciones que acepte el equipo de seguridad del cliente |
| Testing | Unitarias, de integración y de aceptación; primero los casos de fallo | Tests que se ejecutan en el pipeline y un acta de aceptación |
| Despliegue | Pipelines, entornos, proceso de transporte o de release | Un despliegue repetible que el cliente pueda ejecutar sin ti |
| Observabilidad | Logs, métricas, alertas, una forma de seguir una petición | Un dashboard y una alerta con alguien de guardia |
| Traspaso | Runbook, responsables, formación | Un equipo que puede operarlo y cambiarlo |
| Impacto | Medir contra la línea base del discovery | Un resultado que puedes contar con honestidad, incluido lo que no mejoró |

## Un caso sintético: excepciones de facturas

Todo en este caso está inventado para la guía: la empresa, los números y la configuración.

**Discovery.** Cuentas a pagar de un fabricante mediano revisa las facturas de proveedor que no cuadran con su pedido de compra. Cada mañana exportan una lista de S/4HANA, la comparan con el pedido en una hoja de cálculo y escriben un email al comprador. Las decisiones no quedan registradas en ningún sitio, así que responder a auditoría lleva días.

**Problema de negocio.** La responsable de finanzas acepta dos medidas: el porcentaje de excepciones con una decisión registrada y el tiempo desde la contabilización de la factura hasta la decisión. Los valores actuales se miden durante cuatro semanas antes de construir nada. El criterio para parar: si los revisores no usan la herramienta tras el mes piloto, se apaga.

**Arquitectura.** Las facturas se quedan en S/4HANA y se leen con la API estándar de facturas de proveedor. Las decisiones son datos nuevos que pertenecen al proceso de revisión, así que viven en un servicio CAP pequeño en SAP BTP con su propia base de datos. En la primera versión no se escribe nada en S/4HANA, lo que mantiene simple el límite de la transacción: una escritura local por decisión.

<aside class="note"><strong>Communication arrangement</strong> es la configuración de S/4HANA Cloud que expone un conjunto de APIs a un sistema externo con un usuario técnico. En S/4HANA Cloud Public Edition, la API de facturas de proveedor pertenece al communication scenario SAP_COM_0057.</aside>

**Integración.** Los metadatos de la API se descargan del SAP Business Accelerator Hub y se importan:

```bash
cds import API_SUPPLIERINVOICE_PROCESS_SRV.edmx --as cds
```

Eso genera un modelo CDS del servicio remoto en `srv/external/` y añade una entrada en `package.json`. El perfil de producción apunta a una destination de BTP, que crea el administrador de BTP del cliente con el usuario técnico del communication arrangement:

```json
"cds": {
  "requires": {
    "API_SUPPLIERINVOICE_PROCESS_SRV": {
      "kind": "odata-v2",
      "model": "srv/external/API_SUPPLIERINVOICE_PROCESS_SRV",
      "[production]": {
        "credentials": { "destination": "S4_SUPPLIER_INVOICE", "path": "/sap/opu/odata/sap/API_SUPPLIERINVOICE_PROCESS_SRV" }
      }
    }
  }
}
```

El código del servicio consulta la entidad remota con el mismo lenguaje de consultas que los datos locales. CAP convierte la consulta en una petición OData con `$select`, `$filter` y `$top`, la envía por la destination y devuelve la respuesta como objetos normales:

```js
const s4 = await cds.connect.to('API_SUPPLIERINVOICE_PROCESS_SRV')
const { A_SupplierInvoice } = s4.entities
const invoices = await s4.run(
  SELECT.from(A_SupplierInvoice)
    .columns('SupplierInvoice', 'FiscalYear', 'InvoicingParty', 'InvoiceGrossAmount', 'DocumentCurrency')
    .where({ FiscalYear: '2026', CompanyCode: '1010' })
    .limit(200)
)
```

<aside class="callout warning"><p><strong>Ejecutado en parte.</strong> El patrón de consulta, la traducción a OData y la transacción local se ejecutaron en el <a href="https://github.com/labruna289/sapfde/tree/main/examples/invoice-review">ejemplo invoice-review</a>, contra un mock sintético OData V4 (pasan 6 tests). Los fragmentos de arriba, que usan la API real de facturas de proveedor (OData V2), no se ejecutaron contra un sistema S/4HANA: el nombre de la destination, la sociedad y la lista de campos son ilustrativos, y conviene comprobar los campos de la entidad en el Business Accelerator Hub para tu versión.</p></aside>

**Prototipo e implementación.** La primera porción es una lista de excepciones con un botón para decidir, construida con un mock de la API y facturas sintéticas para que los revisores la prueben la primera semana. El servicio y sus tests se explican en [¿CAP o RAP?](/es/guias/cap-o-rap/).

**Seguridad.** Solo quien tiene el rol Reviewer puede registrar decisiones; cualquier usuario autenticado puede leer. En CAP son dos anotaciones (`@requires: 'authenticated-user'` en el servicio, `@requires: 'Reviewer'` en la acción), asociadas a una role collection de BTP que asigna el equipo de identidad del cliente. El usuario técnico del communication arrangement puede leer facturas y nada más.

**Testing y despliegue.** Los tests se ejecutan contra el mock en el pipeline; antes de cada release se ejecuta un test de integración contra el sistema de calidad del cliente. El despliegue usa el pipeline de BTP del cliente, no el portátil del FDE.

**Observabilidad.** Cada decisión registra el número de factura y el ID del revisor; las llamadas fallidas a la API se cuentan y generan una alerta a partir del umbral que elija el equipo de operaciones. La primera pregunta en producción casi siempre es "¿por qué falta esta factura?", así que registra lo suficiente para responderla.

**Traspaso e impacto.** El equipo de BTP del cliente recibe un runbook: cómo desplegar, cómo rotar las credenciales del usuario técnico, qué significa cada alerta. Tras el mes piloto, las dos medidas del discovery se comparan con la línea base y se cuentan tal como salen, incluidas las que no se movieron.

<aside class="callout best"><p><strong>Hazlo el primer día.</strong> Pide acceso a la API en un sandbox o sistema de calidad, el communication arrangement o la destination, y los roles que vas a necesitar. Esas peticiones pasan por el calendario de otros equipos, y la primera semana rara vez se atasca por el código.</p></aside>

## ¿Es para ti?

Si te gusta responder de un resultado de principio a fin, te sientes cómodo explicando una contabilización a una responsable de finanzas y una política de reintentos a un ingeniero el mismo día, y prefieres ver software en uso que software especificado, merece la pena probarlo.

[Elige tu ruta de lectura sobre SAP FDE](/es/#paths) según te dediques a la consultoría, al desarrollo de software o a la contratación. La ruta de consultoría continúa con un plan de aprendizaje de 90 días con proyectos para tu portfolio.
