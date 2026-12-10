---
title: De consultor a FDE en 90 días
description: Un plan de estudio que conserva tu conocimiento de procesos SAP y añade los hábitos de ingeniería que piden los puestos FDE.
lang: es
slug: de-consultor-a-fde-en-90-dias
translationKey: consultant-to-fde-in-90-days
status: published
date: 2026-12-09
author: editor
topic: careers
path: consultant
pathOrder: 2
readMinutes: 7
level: beginner
technologies:
  - "Python"
  - "Git"
  - "CAP"
  - "SAP BTP"
prerequisites:
  - "Experiencia como consultor SAP"
objectives:
  - "Seguir un plan de 90 días, del primer script a un servicio desplegado"
  - "Construir un repositorio para tu portfolio"
  - "Presentar tu experiencia de consultor como una ventaja"
references:
  - { title: "CAP: primeros pasos (Getting Started)", url: "https://cap.cloud.sap/docs/get-started/" }
  - { title: "CAP: consumir servicios remotos y APIs de S/4HANA (Consuming Services)", url: "https://cap.cloud.sap/docs/guides/using-services" }
  - { title: "SAP Developers: usar la API Business Partner para extender una aplicación", url: "https://developers.sap.com/tutorials/remote-service-extend" }
  - { title: "SAP Community: preguntas frecuentes sobre ABAP Cloud", url: "https://pages.community.sap.com/topics/abap/abap-cloud-faq" }
history:
  - date: 2026-12-09
    note: Primera publicación.
---

Ya tienes la mitad más difícil del trabajo de un FDE: sabes cómo funcionan order to cash, procure to pay y record to report, y sabes hablar con quienes los llevan. Lo que te falta es el hábito de construir software y hacerte cargo de él. Noventa días de práctica constante, alrededor de una hora al día, bastan para demostrarlo.

El plan tiene una regla: todo lo que construyas va a un repositorio Git público o que puedas compartir. Ese repositorio es lo que enseñarás en las entrevistas.

## Días 1–30: escribe código todos los días

- **Python básico,** con problemas con forma de SAP: lee una exportación CSV de partidas abiertas, agrupa por proveedor y encuentra las vencidas.
- **Git:** haz un commit cada día y escribe un README para cada proyecto pequeño.
- **APIs:** busca una API estándar de S/4HANA en el SAP Business Accelerator Hub, lee su documentación y llama a su sandbox desde un script.

En el día 30 deberías poder sacar datos SAP de una API y convertirlos en algo que un usuario de negocio querría.

<aside class="note"><strong>SAP Business Accelerator Hub</strong> (api.sap.com) recoge las APIs publicadas por SAP, muchas con un sandbox para hacer pruebas.</aside>

## Días 31–60: construye y despliega un servicio de verdad

- Abre una cuenta de **prueba de SAP BTP**.
- Construye un servicio **CAP** pequeño en Node.js sobre la API que usaste, con una lectura y una acción.
- Despliégalo en BTP. Añade tests. Rómpelo a propósito y arréglalo.
- Escribe una nota de arquitectura corta: qué hace, a qué llama y por qué es clean core nivel A.

## Días 61–90: un agente y una historia

- Añade un **agente** sobre tu servicio, con una tarea clara y un conjunto de evaluación de 20 preguntas.
- Mídelo. Mejora las instrucciones, no las preguntas.
- Escribe la historia del proyecto en una página: el problema de negocio, lo que construiste, lo que salió mal y lo que harías después.

## Qué conservar de la consultoría

No escondas tus años de consultor. Las entrevistas FDE comprueban si sabes trabajar con la gente del cliente, llevar un taller, escribir un guion de pruebas y convertir una petición difusa en un alcance. A la mayoría de ingenieros eso les cuesta más que el código. Ponlo arriba en tu CV, junto al repositorio.

## Señales de que estás listo

- Puedes explicar el código de tu servicio línea a línea.
- Has desplegado algo, lo has roto y lo has arreglado.
- Sabes decir que no a una petición y explicar lo que se gana y se pierde.
