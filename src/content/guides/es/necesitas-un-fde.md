---
title: ¿Necesitas un FDE?
description: Para responsables y partners. Cómo se compara un FDE con consultores funcionales, desarrolladores ABAP, arquitectos e ingenieros de datos, IA y plataforma, con casos de uso, composición de equipos, criterios de aceptación, métricas y los límites del puesto.
seoTitle: "¿Cuándo contratar un SAP Forward Deployed Engineer?"
seoDescription: "Compara los SAP FDE con consultores, arquitectos e ingenieros. Identifica cuándo contratar uno, qué competencias buscar y cómo medir la entrega."
lang: es
slug: necesitas-un-fde
translationKey: do-you-need-an-fde
status: published
date: 2026-12-09
updated: 2026-12-10
author: editor
topic: careers
path: hiring
pathOrder: 1
readMinutes: 14
level: beginner
technologies:
  - "SAP BTP"
  - "S/4HANA APIs"
prerequisites:
  - "¿Qué hace realmente un SAP Forward Deployed Engineer?"
objectives:
  - "Decidir qué rol, o qué combinación de roles, encaja en un problema concreto"
  - "Definir criterios de aceptación, métricas y dependencias antes de que empiece un FDE"
  - "Reconocer lo que un FDE no puede arreglar"
references:
  - { title: "SAP Careers: Forward Deployed AI Engineer Expert / Senior (Múnich)", url: "https://jobs.sap.com/job/Garching-bei-M%C3%BCnchen-%28Munich%29-Forward-Deployed-AI-Engineer-Expert-Senior-%28fmd%29-85748/1421700833/" }
  - { title: "SAP Careers: Forward Deployed Data Engineering Expert (Bangalore)", url: "https://jobs.sap.com/job/Bangalore-Forward-Deployed-Data-Engineering-Expert-KA-560066/1398931533/" }
  - { title: "SAP News: niveles clean core A a D (agosto de 2025)", url: "https://news.sap.com/2025/08/extend-sap-s4hana-cloud-right-way-clean-clear/" }
history:
  - date: 2026-12-10
    note: Reescrita. Añade una comparación con seis roles vecinos, casos de uso, composición de equipos, responsabilidades, criterios de aceptación, métricas, riesgos, dependencias y los límites del puesto de FDE. Quita afirmaciones generales sobre velocidad y coste.
  - date: 2026-12-09
    note: Primera publicación.
---

Un FDE es útil cuando un problema de negocio necesita software que funcione, construido dentro de tu landscape, y alguien tiene que responder de él desde el discovery hasta el traspaso. Es un caso más estrecho que "tenemos un problema con SAP". Para ver el trabajo desde el lado del ingeniero, lee [qué hace un SAP Forward Deployed Engineer en el día a día](/es/guias/que-hace-un-sap-fde/). Esta guía te ayuda a decidir si es tu caso, qué otros roles necesitas al lado y qué tener listo antes de que nadie empiece.

## Roles comparados

Los límites entre estos roles son difusos, y la gente buena los cruza. La tabla muestra dónde suele estar la responsabilidad principal de cada uno.

| Rol | Responsabilidad principal | Resultado típico | Elígelo cuando |
| --- | --- | --- | --- |
| Consultor funcional | Cómo funciona un proceso de negocio en el producto SAP | Configuración, diseño de procesos, casos de prueba | Una función estándar o la configuración lo resuelven |
| Desarrollador ABAP | Lógica propia en el stack ABAP | Código ABAP Cloud o clásico, servicios RAP | La lógica pertenece al stack, junto a los datos de SAP |
| Arquitecto de soluciones | La forma del landscape y las decisiones caras | Arquitectura objetivo, registros de decisión, roadmaps | Afecta a varios sistemas y equipos, o la decisión es difícil de deshacer |
| Ingeniero de datos | Movimiento, modelado y calidad de datos | Pipelines, productos de datos, modelos semánticos | El problema es que lleguen datos fiables a donde se usan |
| Ingeniero de IA | Modelos, recuperación, agentes y su evaluación | Agentes, pipelines RAG, conjuntos de evaluación | La dificultad principal es el comportamiento del modelo, no la integración |
| Ingeniero de plataforma | El runtime en el que despliegan los demás | Entornos, pipelines, observabilidad, bases de seguridad | Los equipos no pueden desplegar u operar con seguridad |
| FDE | Un resultado de negocio concreto entregado como software en marcha | Un servicio, agente o producto de datos desplegado, con traspaso | El problema cruza proceso, datos, integración y código, y necesita un único responsable cerca de los usuarios |

Un FDE se solapa con casi todas las filas. Esa es la gracia del puesto y también su riesgo: una persona no puede ser experta en todo.

## Casos de uso en los que encaja un FDE

- **Un proceso de excepciones con trabajo manual** alrededor de datos de S/4HANA, como excepciones de facturas, entregas o bloqueos de crédito, en el que hoy los usuarios exportan a hojas de cálculo.
- **Un primer agente** que responde a una pregunta operativa concreta con datos en vivo y propone cambios, pero no los ejecuta.
- **Un producto de datos para una decisión**, como una vista de riesgo de proveedores que combina datos SAP y no SAP, con un responsable que la vaya a usar.
- **Un piloto de una capacidad nueva de SAP** en el landscape del cliente, donde las incógnitas son la integración y la seguridad.

## Casos en los que no

- **Existe una función estándar.** La configuración es más barata de construir y de mantener.
- **Necesitas una arquitectura objetivo o un roadmap.** Es trabajo de un arquitecto; un FDE puede prototipar partes.
- **Los datos no están.** Si los datos de origen están incompletos o sin gobierno, empieza por la ingeniería de datos y por quién es dueño de esos datos.
- **No hay responsable.** Sin alguien que use y defienda el resultado, se apagará.
- **El acceso va a tardar meses.** Un FDE sin acceso a los sistemas no puede hacer la parte del trabajo que importa.

## Formas de equipo

- **FDE más responsable de negocio.** Para un piloto acotado con buenas APIs. El responsable de negocio dedica tiempo cada semana.
- **FDE, consultor funcional y administrador de Basis o BTP.** La forma habitual para cualquier cosa que toque procesos y accesos de S/4HANA.
- **FDE, ingeniero de datos e ingeniero de IA.** Para agentes o analítica que necesitan productos de datos nuevos.
- **Arquitecto, varios FDE y un ingeniero de plataforma.** Cuando varios casos de uso comparten plataforma y patrones.

## Quién responde de qué

| Responsabilidad | Suele ser de |
| --- | --- |
| El problema de negocio, la medida de éxito y la aceptación | Responsable de negocio |
| Diseño de procesos y configuración | Consultor funcional |
| Accesos, communication arrangements, destinations | Administración de Basis o BTP |
| Concepto de seguridad y asignación de roles | Equipo de seguridad del cliente |
| Diseño, código, tests, pipeline de despliegue, runbook | FDE |
| Operación tras el traspaso | Un equipo del cliente con nombre |

Escribe esta tabla para tu proyecto, con nombres.

## Qué competencias buscar

- Escribe y prueba código en al menos un lenguaje de propósito general, y lee ABAP o CDS.
- Sabe usar APIs liberadas, destinations e identidad en SAP BTP, o las aprende rápido.
- Entiende el proceso de negocio lo bastante para hablar con los usuarios sin traductor.
- Escribe notas de decisión y runbooks breves y claros.
- Sabe decir que no, o todavía no, con un motivo.

## Criterios de aceptación que acordar antes de empezar

- **Un planteamiento del problema** en un párrafo, con el nombre del responsable de negocio.
- **Una línea base** medida antes de construir: los valores actuales de las métricas de abajo.
- **Una definición de terminado**: qué tiene que funcionar, dónde, para quién y con qué tests en verde.
- **Un criterio para parar**: qué resultado tras el piloto significa que se apaga.

## Métricas

Elige dos o tres que le importen al responsable de negocio y que se puedan medir antes y después. Por ejemplo:

- Porcentaje de casos gestionados en la herramienta nueva sobre el total.
- Tiempo desde un evento (contabilización, bloqueo, solicitud) hasta una decisión.
- Pasos manuales eliminados por caso, contados con los usuarios.
- Incidencias y ejecuciones fallidas por semana tras la puesta en producción.

No fijes objetivos de velocidad o productividad a partir de historias de otras empresas. Mide primero tu propia línea base.

## Riesgos y dependencias

- **Acceso.** Sandbox, credenciales de API, communication arrangements y autorizaciones dependen de otros equipos. Pídelos antes de que empiece el FDE.
- **APIs liberadas.** La API que necesitas puede no existir o no estar liberada en tu edición y versión. Compruébalo pronto en el SAP Business Accelerator Hub y en ADT.
- **Licencias.** Los servicios de BTP, las AI units y los entitlements de Joule son cuestiones de contrato. Confírmalas con tu equipo de cuenta de SAP.
- **Responsable tras el traspaso.** Si ningún equipo va a operar el resultado, no empieces.
- **Dependencia de una persona.** Que un solo FDE tenga todo el conocimiento es un riesgo. Exige revisiones de código, documentación y un traspaso.

## Lo que un FDE no puede arreglar

- Una propiedad de negocio confusa o un proceso en el que nadie se pone de acuerdo.
- Datos de origen que faltan o son de mala calidad.
- Un gobierno que prohíbe todas las opciones sin ofrecer ninguna.
- Un landscape sin los servicios de plataforma que necesita la solución.

## Contratar, recurrir a un partner o las dos cosas

Montar tu propio equipo de FDE tiene sentido si esperas un flujo constante de problemas así y puedes dar a los ingenieros acceso y responsabilidad. Para un primer proyecto, un partner con experiencia relevante puede empezar antes, siempre que su ingeniero trabaje en tus sistemas, con tu gente, y haga el traspaso a un equipo con nombre. En los dos casos, mantén al responsable de negocio de tu lado de la mesa.
