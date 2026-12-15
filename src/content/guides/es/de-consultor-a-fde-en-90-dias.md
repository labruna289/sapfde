---
title: De consultor a FDE en 90 días
description: "Un plan de aprendizaje y portfolio de 90 días, con un camino para cada perfil de partida: funcional, ABAP, BW/4HANA, analítica, desarrollador BTP, arquitecto de soluciones e ingeniero de software."
seoTitle: "De consultor SAP a FDE: plan de 90 días"
seoDescription: "Prepara un plan de aprendizaje y portfolio de 90 días para evolucionar hacia el rol de SAP Forward Deployed Engineer desde tu perfil."
lang: es
slug: de-consultor-a-fde-en-90-dias
translationKey: consultant-to-fde-in-90-days
status: published
date: 2026-12-09
updated: 2026-12-10
author: editor
topic: careers
path: consultant
pathOrder: 2
readMinutes: 17
level: beginner
technologies:
  - "Python"
  - "Git"
  - "CAP"
  - "ABAP Cloud"
  - "SAP BTP"
prerequisites:
  - "Experiencia en un puesto SAP o de software"
  - "¿Qué hace realmente un SAP Forward Deployed Engineer?"
objectives:
  - "Elegir el camino que parte de tu perfil y saber qué añadir"
  - "Construir dos o tres proyectos de portfolio con datos sintéticos"
  - "Medir tu progreso con criterios concretos, no con horas dedicadas"
references:
  - { title: "CAP: primeros pasos (Getting Started)", url: "https://cap.cloud.sap/docs/get-started/" }
  - { title: "CAP: consumir servicios (remotos y APIs de S/4HANA)", url: "https://cap.cloud.sap/docs/guides/using-services" }
  - { title: "SAP Developers: usar la API de Business Partner y ampliar una aplicación", url: "https://developers.sap.com/tutorials/remote-service-extend" }
  - { title: "SAP Developers: introducción a RAP", url: "https://developers.sap.com/tutorials/abap-environment-restful-programming-model" }
  - { title: "SAP Developers: crear un agente Joule en Joule Studio", url: "https://developers.sap.com/tutorials/joulestudio-agent-create.html" }
  - { title: "SAP Business Accelerator Hub", url: "https://api.sap.com/" }
  - { title: "SAP Learning", url: "https://learning.sap.com/" }
  - { title: "SAP Community: preguntas frecuentes sobre ABAP Cloud", url: "https://pages.community.sap.com/topics/abap/abap-cloud-faq" }
history:
  - date: 2026-12-10
    note: Reescrita como plan de aprendizaje y portfolio. Añade caminos para siete perfiles de partida con competencias que ya tienes, competencias que añadir, recursos, ejercicios, proyectos de portfolio y criterios de progreso, y reglas sobre datos sintéticos.
  - date: 2026-12-09
    note: Primera publicación.
---

Noventa días bastan para aprender los hábitos que piden los puestos de FDE y demostrarlos en un portfolio pequeño. Si todavía estás decidiendo si el trabajo encaja contigo, empieza por [qué hace realmente un SAP Forward Deployed Engineer](/es/guias/que-hace-un-sap-fde/). No es una promesa de empleo: contratar depende del mercado, de dónde vivas, de tu experiencia y de los puestos abiertos en ese momento. Lo que sí promete el plan es que, al final, podrás enseñar software que funciona, construido por ti, y explicar cada decisión que hay dentro.

El plan cuenta con una hora al día entre semana y una sesión más larga el fin de semana. Ajusta el ritmo; mantén el orden.

## Dos reglas antes de empezar

<aside class="callout warning"><p><strong>Solo datos sintéticos.</strong> Nunca pongas en un portfolio código de clientes, nombres de sistemas, configuración, capturas, documentos reales ni datos de negocio reales, aunque los hayas anonimizado a mano. Genera tus propios datos (un script que escriba 200 proveedores y facturas inventados es un buen primer ejercicio) y usa los sandboxes públicos y los sistemas trial de SAP.</p></aside>

1. **Todo va en un repositorio Git con un README.** El README dice qué problema resuelve el proyecto, cómo ejecutarlo, qué se ha probado y qué harías después.
2. **Cada proyecto es pequeño y está terminado.** Dos proyectos terminados con tests valen más que cinco a medias.

## La base común

Partas de donde partas, estas son las competencias que más piden las ofertas de FDE, y todos los caminos las trabajan:

- **Programar a diario** en al menos un lenguaje de propósito general: JavaScript/TypeScript, Python o Java. ABAP cuenta, pero añade uno de los otros.
- **Git y un pipeline**: ramas, pull requests, tests en cada push.
- **APIs**: leer la documentación de una API OData o REST, llamarla, gestionar errores y paginación.
- **Un modelo de extensión de principio a fin**: CAP o RAP, del modelo al servicio desplegado con tests.
- **Un agente o un producto de datos**: algo que use tu servicio, con una evaluación o un control de calidad de datos.
- **Escribir**: una nota de diseño de una página y un runbook para cada proyecto.

## Caminos según tu perfil

Elige el más cercano a ti. Cada uno recoge lo que ya tienes, lo que te falta, dónde aprenderlo, ejercicios, un proyecto de portfolio y cómo saber que avanzas.

### Consultor funcional

- **Ya tienes:** conocimiento de procesos (order to cash, procure to pay, record to report), configuración, talleres, guiones de prueba, trato con usuarios de negocio.
- **Añade:** programar a diario, Git, llamar a APIs, un modelo de extensión (CAP es el camino más corto), conceptos básicos de seguridad.
- **Aprende con:** la guía de primeros pasos de CAP; el tutorial de SAP Developers que amplía una aplicación con la API de Business Partner; el sandbox del SAP Business Accelerator Hub.
- **Ejercicios:** escribe un script que genere partidas abiertas sintéticas y encuentre las vencidas; llama a una API del sandbox desde un script e imprime cinco registros; añade un test que falle y luego arregla el código.
- **Proyecto de portfolio:** un servicio CAP sobre una API del sandbox para un proceso que conozcas, con una lectura, una acción y un test por cada regla de negocio. Añade una nota de una página que explique por qué es clean core nivel A.
- **Criterios de progreso:** puedes explicar cada línea de tu servicio; tus tests se ejecutan en un pipeline; sabes describir qué pasa cuando la API devuelve un error.

### Desarrollador ABAP

- **Ya tienes:** modelos de datos de SAP, ABAP, depuración, sensibilidad al rendimiento, transportes.
- **Añade:** ABAP Cloud y RAP, APIs liberadas, un segundo lenguaje para el trabajo side-by-side, flujos con Git, tests unitarios como costumbre.
- **Aprende con:** los tutoriales de RAP de SAP Developers (funcionan en el trial de SAP BTP ABAP environment); las preguntas frecuentes de ABAP Cloud; la guía de primeros pasos de CAP para la parte side-by-side.
- **Ejercicios:** reconstruye un report clásico que conozcas como servicio RAP de solo lectura sobre una tabla sintética; escribe tests ABAP Unit para una validación; escribe la misma validación en un servicio CAP pequeño y compara.
- **Proyecto de portfolio:** un business object RAP managed con validaciones, una acción y tests, más una comparación breve con una versión CAP de la misma regla (la guía [¿CAP o RAP?](/es/guias/cap-o-rap/) muestra la forma).
- **Criterios de progreso:** tu código pasa las comprobaciones de lenguaje de ABAP Cloud; sabes encontrar en ADT un objeto liberado para una necesidad; has desplegado algo fuera del stack ABAP.

### Consultor de BW/4HANA

- **Ya tienes:** modelado de datos, extracción, transformaciones, calidad de datos, requisitos de reporting.
- **Añade:** SQL y Python para datos, productos de datos modernos, modelos analíticos con CDS, cómo posicionan SAP Datasphere y SAP Business Data Cloud los productos de datos.
- **Aprende con:** los cursos de SAP Learning sobre SAP Datasphere y sobre modelos analíticos CDS; las páginas de producto de SAP Business Data Cloud para la arquitectura vigente.
- **Ejercicios:** carga un conjunto de ventas sintético en una base de datos local y escribe el mismo informe en SQL y en Python; escribe tests de calidad de datos; esboza el mismo modelo como cubo y query CDS.
- **Proyecto de portfolio:** un pipeline pequeño que ingiere datos sintéticos con forma de SAP, los modela en una tabla de hechos y dos dimensiones, comprueba la calidad y publica un conjunto de datos documentado.
- **Criterios de progreso:** tu pipeline se reproduce con un solo comando; los controles de calidad fallan cuando corrompes los datos; sabes explicar dónde viviría el mismo modelo en un landscape con BW, Datasphere o Business Data Cloud.

### Consultor de analítica (SAP Analytics Cloud y similares)

- **Ya tienes:** las preguntas de negocio, KPIs, dashboards, contar historias con datos.
- **Añade:** la capa de datos bajo el dashboard, APIs, código para transformaciones, evaluar respuestas cuando un agente sustituye a una pregunta de dashboard.
- **Aprende con:** los cursos de analítica de SAP Learning; la guía de CAP para un servicio pequeño; el tutorial de Joule Studio para lo básico de agentes.
- **Ejercicios:** define cinco KPIs sobre un conjunto sintético y calcúlalos en SQL; construye un servicio que los devuelva; escribe 20 preguntas de negocio con sus respuestas esperadas.
- **Proyecto de portfolio:** un prototipo de preguntas y respuestas sobre tu servicio de KPIs, con un conjunto de evaluación y un informe de qué preguntas falla y por qué.
- **Criterios de progreso:** cada KPI tiene una definición probada; tu conjunto de evaluación se ejecuta solo; puedes enseñar un fallo y cómo lo arreglaste.

### Desarrollador BTP

- **Ya tienes:** CAP o Fiori, servicios de BTP, despliegue.
- **Añade:** acotar alcance con el cliente, preocupaciones de producción (observabilidad, revisiones de seguridad, runbooks), cargas de datos e IA, más profundidad en los procesos de S/4HANA.
- **Aprende con:** las guías de CAP sobre servicios, seguridad y outbox; el material de Clean Core de SAP; el tutorial de Joule Studio.
- **Ejercicios:** añade autorización por roles y tests a un servicio existente; añade logs estructurados y un health check; escribe un runbook para que otra persona lo despliegue.
- **Proyecto de portfolio:** un servicio con una API remota, una base de datos local, un outbox para una llamada remota, tests de los casos de fallo y un runbook, más un agente o una interfaz que lo use.
- **Criterios de progreso:** otra persona puede desplegar tu proyecto siguiendo el README; tus tests cubren un fallo remoto; sabes explicar dónde termina la transacción.

### Arquitecto de soluciones

- **Ya tienes:** diseño de landscapes, compromisos, gobierno, gestión de interlocutores.
- **Añade:** volver a construir, aunque sean cosas pequeñas; las herramientas actuales; responder de un software en marcha, no solo de su diseño.
- **Aprende con:** los tutoriales de CAP y RAP, hechos por ti, no solo leídos; el material de Clean Core y las arquitecturas de referencia de SAP.
- **Ejercicios:** construye la versión mínima de una arquitectura que hayas diseñado hace poco, con datos sintéticos; mide una latencia y un modo de fallo; escribe el registro de la decisión.
- **Proyecto de portfolio:** una implementación de referencia que funcione de un patrón de integración (por ejemplo, una extensión side-by-side con un evento o un outbox), con su registro de decisión y tests.
- **Criterios de progreso:** tus diagramas coinciden con tu código en marcha; puedes enseñar un fallo y la recuperación; has revisado y fusionado la pull request de otra persona.

### Ingeniero de software que llega a SAP

- **Ya tienes:** programación, testing, pipelines, cloud, a menudo herramientas de IA.
- **Añade:** el modelo de datos y los procesos de SAP, APIs liberadas, transportes y landscapes, el vocabulario para hablar con equipos SAP.
- **Aprende con:** [SAP para ingenieros de software](/es/guias/sap-para-ingenieros-de-software/) en esta web; el SAP Business Accelerator Hub; los tutoriales de CAP y RAP.
- **Ejercicios:** dibuja el proceso procure to pay con los business objects y la API de cada paso; llama a tres APIs del sandbox; explícale un transporte a un compañero.
- **Proyecto de portfolio:** un servicio sobre una API del sandbox de SAP que resuelva un problema de un proceso, con un README escrito para un usuario de negocio de SAP, no para un ingeniero.
- **Criterios de progreso:** sabes nombrar los business objects de tu proceso; sabes qué API usaste y si está liberada; un consultor funcional puede seguir tu README.

## La forma de los 90 días

| Semanas | Foco | Resultado |
| --- | --- | --- |
| 1–4 | Base común y primeros ejercicios de tu camino | Scripts y tests pequeños en un repositorio; una llamada a una API del sandbox |
| 5–8 | El proyecto de portfolio de tu camino | Un servicio o pipeline desplegado, con tests y README |
| 9–12 | Un segundo proyecto, más pequeño: un agente, un control de datos o el otro modelo de extensión | Un segundo repositorio; una página que cuente cada proyecto |
| 13 | Revisión | Una página de portfolio que enlace los dos y una lista de qué harías después |

## Qué conservar de tu puesto actual

No escondas tu experiencia. El trabajo de FDE pone a prueba si sabes trabajar con la gente del cliente, dirigir un taller, convertir una petición vaga en un alcance y decir que no con un motivo. A muchos ingenieros eso les cuesta más que el código. Ponlo junto al repositorio, contado con el mismo cuidado.

## Señales de que vas bien

- Puedes explicar línea a línea el código de tus proyectos, incluidas las partes que generó una herramienta.
- Has desplegado algo, lo has roto a propósito y lo has arreglado.
- Sabes decir qué partes de tu proyecto tienen tests, cuáles no y por qué.
- Sabes rechazar una petición y explicar el compromiso.
