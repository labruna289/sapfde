---
title: Un primer agente Joule sobre S/4HANA en dos semanas
description: Un plan de dos semanas para un primer agente con Joule Studio, las preguntas que cerrar antes de construir y las tres cosas que suelen frenar la puesta en producción.
lang: es
slug: agente-joule-dos-semanas
translationKey: joule-agent-two-weeks
status: published
date: 2026-12-09
author: editor
topic: agents
featured: true
readMinutes: 8
level: intermediate
technologies:
  - "Joule Studio"
  - "SAP Build"
  - "APIs de S/4HANA"
prerequisites:
  - "El cliente tiene SAP BTP y acceso a Joule Studio"
  - "Un problema de negocio acotado"
objectives:
  - "Planificar un primer agente en dos semanas"
  - "Construir un conjunto de evaluación con preguntas reales"
  - "Evitar los tres bloqueos habituales antes de producción"
references:
  - { title: "SAP: Joule Studio, agent builder", url: "https://www.sap.com/products/technology-platform/joule-studio-agent-builder.html" }
  - { title: "SAP: crear agentes propios con Joule Studio en SAP Build", url: "https://www.sap.com/documents/2025/10/820a9c8e-287f-0010-bca6-c68f7e60039b.html" }
  - { title: "SAP Business Accelerator Hub: API Business Partner (A2X)", url: "https://api.sap.com/api/API_BUSINESS_PARTNER" }
history:
  - date: 2026-12-09
    note: Primera publicación.
---

Dos semanas dan para un primer agente que haga bien una cosa útil. No dan para un agente que lo haga todo. Este plan supone que el cliente ya tiene SAP BTP y acceso a Joule Studio, y que has elegido un problema de negocio acotado.

<aside class="note"><strong>Joule Studio</strong> forma parte de SAP Build. Su agent builder es donde se definen los agentes Joule, se les dan herramientas y se anclan a los datos de negocio.</aside>

## Con qué construyes

Joule Studio te permite describir el objetivo del agente en lenguaje natural, elegir el modelo con el que razona, darle herramientas y anclarlo a los datos y documentos del cliente y al grafo de conocimiento de SAP sobre objetos de negocio. Entre las herramientas puede haber APIs de SAP y servidores MCP. Los propios tutoriales de SAP mantienen un paso de aprobación humana antes de que el agente escriba nada en S/4HANA. Haz lo mismo.

<aside class="callout warning"><p>Los nombres de producto, las funciones y las licencias cambian a menudo en este terreno. Revisa la documentación actual de Joule Studio en help.sap.com antes de prometerle nada al cliente.</p></aside>

## Antes del primer día

Cierra cuatro cosas por escrito:

1. **Una pregunta o tarea.** "Explica por qué está bloqueada esta factura de proveedor y propón la solución" es un buen primer agente. "Ayuda a finanzas" no lo es.
2. **Qué puede leer.** Qué APIs, qué sociedades, qué documentos.
3. **Qué puede cambiar, si algo.** En un primer agente, la respuesta suele ser "nada sin aprobación".
4. **Quién es el responsable** cuando te vayas, con nombre y apellidos.

## Primera semana: leer y responder

- **Días 1–2.** Accesos. Consigue un mandante de sandbox, las credenciales de las APIs y las autorizaciones. De aquí vienen casi todos los retrasos, así que pídelo el primer día.
- **Día 3.** Construye el camino de lectura. Llama a las APIs estándar que necesitas y comprueba que los datos son los que esperas, primero fuera del agente.
- **Días 4–5.** Define el agente en Joule Studio solo con herramientas de lectura. Escribe entre 20 y 30 preguntas reales de los usuarios de negocio, con las respuestas que darían por buenas. Esa lista es tu conjunto de evaluación.

## Segunda semana: actuar, probar, entregar

- **Días 6–7.** Si el agente debe actuar, añade una sola acción, detrás de un paso de aprobación humana.
- **Día 8.** Pasa el conjunto de evaluación. Corrige las instrucciones y las herramientas, no las preguntas.
- **Día 9.** Pruébalo con dos o tres usuarios reales en su trabajo real. Obsérvalos; no les hagas una demo.
- **Día 10.** Entrega: el conjunto de evaluación, los límites conocidos, cómo apagarlo y a quién llamar.

## Qué suele frenar la puesta en producción

**Autorizaciones.** El usuario técnico del agente necesita exactamente los roles correctos. Eso lo gestionan los equipos de Basis y de seguridad, y su cola es larga.

**Volumen de datos.** Las APIs estándar van bien para una factura cada vez. Un agente que recorre miles de registros puede cargar el sistema. Diseña las preguntas para que el agente trabaje con conjuntos pequeños y filtrados.

**Sin responsable.** Un agente sin responsable se apaga a la primera respuesta equivocada. Acuerda quién es antes de construir, no después.

## Terminado significa

- El conjunto de evaluación pasa con el nivel que acordó el responsable de negocio.
- Toda escritura pasa por una persona.
- Alguien que no eres tú sabe explicar qué hace el agente y cómo pararlo.
