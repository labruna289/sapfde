---
title: Conectar agentes de IA a datos de negocio SAP
description: "Las formas en que un agente puede llegar a los datos de S/4HANA y cómo elegir: APIs liberadas como herramientas, una capa de servicio propia, Joule skills y datos analíticos o replicados. Con identidad, autorización, escrituras seguras y evaluación."
lang: es
slug: conectar-agentes-ia-a-datos-sap
translationKey: connecting-ai-agents-to-sap-data
status: published
date: 2026-12-15
author: editor
topic: agents
readMinutes: 13
level: intermediate
technologies:
  - "S/4HANA APIs"
  - "CAP"
  - "Joule Studio"
  - "SAP BTP"
prerequisites:
  - "SAP para ingenieros de software"
  - "¿CAP o RAP? Dónde debe vivir tu código"
objectives:
  - "Elegir entre herramientas directas sobre APIs, una capa de servicio y datos replicados para un agente"
  - "Decidir con qué identidad actúa el agente y qué puede cambiar"
  - "Diseñar herramientas que mantengan bajo control las transacciones, el volumen y los errores"
references:
  - { title: "SAP Business Accelerator Hub", url: "https://api.sap.com/" }
  - { title: "CAP: consumir servicios (Consuming Services)", url: "https://cap.cloud.sap/docs/guides/using-services" }
  - { title: "CAP Node.js: outbox con cds.outboxed", url: "https://cap.cloud.sap/docs/node.js/outbox" }
  - { title: "SAP Developers: crear un agente Joule en Joule Studio", url: "https://developers.sap.com/tutorials/joulestudio-agent-create.html" }
  - { title: "SAP Architecture Center: ampliar Joule con Joule Studio", url: "https://architecture.learning.sap.com/docs/ref-arch/ff07b1" }
  - { title: "Ejemplo de sapfde: invoice-review (CAP, probado)", url: "https://github.com/labruna289/sapfde/tree/main/examples/invoice-review" }
history:
  - date: 2026-12-10
    note: Primer borrador.
---

Un agente es tan útil como los datos a los que llega y tan seguro como las acciones que puede ejecutar. Con sistemas SAP, la pregunta no es si un agente puede llamar a una API, sino a qué API, como quién, sobre cuántos datos y qué pasa cuando se equivoca. Esta guía recoge las opciones y las decisiones que trae cada una.

## Cuatro formas de entrar

<figure class="flow-fig">
<div class="flow" role="img" aria-label="Un agente llega a los datos SAP por una de cuatro capas: APIs liberadas directamente, una capa de servicio propia, Joule skills, o datos analíticos y replicados">
<div data-k="ai"><strong>Agente</strong><span>Elige herramientas por su descripción</span></div>
<i aria-hidden="true">→</i>
<div data-k="build"><strong>Capa de herramientas</strong><span>API liberada, tu propio servicio, una Joule skill o una fuente analítica</span></div>
<i aria-hidden="true">→</i>
<div data-k="int"><strong>Conectividad</strong><span>Destination, communication arrangement, identidad</span></div>
<i aria-hidden="true">→</i>
<div data-k="core"><strong>Sistema SAP</strong><span>S/4HANA, o una plataforma de datos alimentada desde él</span></div>
</div>
<figcaption>Elijas el camino que elijas, el agente debe llamar a herramientas estrechas, nunca a la base de datos.</figcaption>
</figure>

| Opción | A qué llama el agente | Sirve para | Cuidado con |
| --- | --- | --- | --- |
| APIs liberadas como herramientas | Una API OData estándar de S/4HANA, envuelta como herramienta con una operación y unos campos fijos | Consultas de un registro; prototipos rápidos | Respuestas grandes, muchos campos que el modelo puede malinterpretar, sin lógica de negocio propia |
| Una capa de servicio propia | Un servicio CAP o RAP que combina llamadas, aplica reglas y devuelve exactamente lo que necesita la tarea | La mayoría de agentes en producción | Un componente más que construir, probar y operar |
| Joule skills y acciones | Skills tipadas en SAP Build que llaman a acciones sobre APIs, usadas por un agente Joule | Agentes que viven en Joule, construidos con SAP Build | Depende de la edición de Joule Studio y de la configuración de tu tenant |
| Datos analíticos o replicados | Queries analíticas CDS, o un producto de datos en otra plataforma | Preguntas sobre tendencias, totales, histórico | La frescura y una segunda copia de los datos que gobernar |

Empieza por la pregunta que tiene que responder el agente y elige el camino más estrecho que la responda.

## Por qué suele ganar una capa de servicio

El ejemplo de excepciones de facturas de [¿CAP o RAP?](/es/guias/cap-o-rap/) es un servicio del tamaño de una herramienta: lee facturas de una API remota, calcula la desviación, filtra las excepciones y registra una decisión con validación y comprobación de rol. Un agente que llama a `Exceptions` y a `decide` obtiene:

- **Respuestas pequeñas y con la forma de la tarea.** Siete campos por excepción, no la entidad de factura completa.
- **Reglas en código, con tests.** El umbral del 5%, el motivo de los rechazos y una decisión por factura se aplican y se prueban, no se dejan en las instrucciones del modelo.
- **Un límite de transacción claro.** La decisión es una escritura local; una petición rechazada se deshace.
- **Un único sitio para registrar y limitar** lo que hace el agente.

El coste es un componente que operar. Para un primer prototipo de solo lectura, una herramienta directa sobre la API vale; pasa a una capa de servicio antes de dejar que el agente escriba.

## ¿Con qué identidad?

- **La del usuario final, con principal propagation.** Se aplican las autorizaciones del propio S/4HANA, así que el agente no puede enseñar a nadie lo que esa persona no podría ver por sí misma. Es la opción más segura por defecto para leer datos de negocio.
- **Un usuario técnico.** Más fácil de configurar, pero el agente ve todo lo que ve ese usuario, para cualquiera que hable con él. Limítalo a roles de solo lectura exactamente sobre las APIs que llaman las herramientas, y añade comprobaciones de autorización en tu capa de servicio.

Elijas la que elijas, déjala por escrito en el diseño y que la revise el equipo de seguridad del cliente.

## Leer con seguridad

- **Filtra en el origen.** Pasa la sociedad, el rango de fechas o el número de documento a la consulta de la API. No traigas miles de registros para que el modelo los ordene.
- **Selecciona pocos campos.** Menos campos, menos malentendidos, prompts más pequeños.
- **Pagina y pon límites.** Cada herramienta tiene un tamaño máximo de resultado, y lo dice en su descripción.
- **Devuelve errores que el agente pueda transmitir.** "Proveedor no encontrado" sirve; un stack trace, no.

## Escribir con seguridad

- **Proponer y luego confirmar.** El agente prepara un cambio con los datos que ha usado; una persona con nombre lo confirma; entonces la herramienta escribe.
- **Una operación de negocio por herramienta.** "Contabilizar la entrada de mercancías de esta posición de pedido", no una actualización genérica.
- **Idempotencia.** Un reintento no puede contabilizar dos veces. Usa una clave generada por el cliente o comprueba si ya existe el documento antes de crearlo.
- **Después de tu commit.** Si la acción del agente escribe también en tu base de datos, envía la llamada remota por un outbox para que solo ocurra tras tu commit, y diseña una acción compensatoria para cuando falle el lado remoto.

## Evaluar el camino de los datos

Evalúa las herramientas antes que el agente. Para cada herramienta, prueba el caso normal, sin datos, demasiados datos, un error de permisos y un timeout. Después evalúa el agente con entre 20 y 30 preguntas reales y las respuestas que acepta el negocio, y comprueba en cada una que llamó a la herramienta correcta con las entradas correctas. Una respuesta equivocada por una llamada a la herramienta equivocada es un problema de la descripción de la herramienta, no del modelo.

<aside class="callout note"><p><strong>Alcance de la validación.</strong> El ejemplo de capa de servicio al que se refiere está ejecutado y probado. Los patrones de integración con Joule skills siguen el tutorial y la arquitectura de referencia de SAP, pero no se han ejecutado en un tenant de Joule para esta guía. Los protocolos para conectar agentes con herramientas, como MCP, cambian deprisa; consulta la documentación vigente de SAP antes de elegir uno.</p></aside>
