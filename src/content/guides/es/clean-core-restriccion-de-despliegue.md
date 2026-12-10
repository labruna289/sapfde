---
title: Clean Core es una restricción de despliegue
description: Qué significan los niveles clean core A a D de SAP para saber dónde puede vivir tu código, y cómo defender la opción correcta ante el cliente.
lang: es
slug: clean-core-restriccion-de-despliegue
translationKey: clean-core-deployment-constraint
status: published
date: 2026-12-09
author: editor
topic: clean-core
readMinutes: 7
level: intermediate
technologies:
  - "Clean Core"
  - "ABAP Cloud"
  - "SAP BTP"
prerequisites:
  - "Nociones básicas de extensiones en S/4HANA"
objectives:
  - "Explicar los niveles clean core de la A a la D"
  - "Elegir entre on-stack y side-by-side"
  - "Defender ante el cliente una opción segura para las actualizaciones"
references:
  - { title: "SAP: white paper de clean core extensibility", url: "https://www.sap.com/documents/2024/09/20aece06-d87e-0010-bca6-c68f7e60039b.html" }
  - { title: "SAP Learning: buenas prácticas de clean core extensibility (niveles A a D)", url: "https://learning.sap.com/courses/practicing-clean-core-extensibility-for-sap-s-4hana-cloud/explaining-extensibility-model-best-practices_e290f382-800e-40ef-a203-85a13115f487" }
  - { title: "SAP Learning: APIs liberadas (released APIs)", url: "https://learning.sap.com/courses/practicing-clean-core-extensibility-for-sap-s-4hana-cloud/exploring-released-apis_d80ce197-097e-4e7b-8696-b960738089c7" }
  - { title: "SAP Community: preguntas frecuentes sobre ABAP Cloud", url: "https://pages.community.sap.com/topics/abap/abap-cloud-faq" }
history:
  - date: 2026-12-09
    note: Primera publicación.
---

Muchos consultores oyen "clean core" como un eslogan. Para un FDE es algo más útil: una regla sobre dónde puede ejecutarse tu código. Si aciertas, tu trabajo sobrevive a la siguiente actualización del cliente. Si no, alguien lo borra.

## La idea en un párrafo

Un clean core es un sistema SAP lo más cercano posible al estándar. Se puede añadir lógica propia, pero tiene que estar fuera del código de SAP y comunicarse con él mediante interfaces estables y liberadas. A cambio, las actualizaciones no rompen tus extensiones.

## Los cuatro niveles

En agosto de 2025, SAP sustituyó su antiguo modelo de extensibilidad de tres niveles por cuatro niveles clean core, de la A a la D. Una extensión recibe la nota de la técnica peor valorada que use, así que un solo atajo puede bajar de nivel toda la extensión.

| Nivel | Qué significa | Para un FDE |
| --- | --- | --- |
| A | ABAP Cloud dentro del sistema, o SAP BTP en paralelo, con APIs liberadas | Donde debe ir el trabajo nuevo |
| B | ABAP clásico que sigue las buenas prácticas y usa APIs clásicas | Aceptable, sigue contando como clean |
| C | Usa objetos internos de SAP | Requiere gobierno; planifica moverlo |
| D | Modificaciones, escrituras en tablas SAP, técnicas no recomendadas | No es clean core. No construyas aquí |

<aside class="note"><strong>ATC</strong> es el ABAP Test Cockpit, la herramienta con la que los clientes revisan el código propio, también con reglas clean core.</aside>

Los clientes lo comprueban con el ABAP Test Cockpit y con su propio gobierno. Da por hecho que revisarán tu código.

## On-stack o side-by-side

El nivel A tiene dos casas, y elegir entre ellas es una decisión de diseño de verdad.

**On-stack** significa ABAP Cloud dentro de S/4HANA. Encaja cuando la extensión necesita ir muy acoplada: leer y escribir datos SAP en la misma transacción, o ampliar una app estándar.

**Side-by-side** significa una aplicación separada en SAP BTP, a menudo hecha con CAP en Node.js o Java. Habla con S/4HANA mediante APIs remotas y eventos. Encaja cuando la extensión está poco acoplada, necesita su propio ciclo de versiones o mezcla sistemas SAP y no SAP. La mayoría de agentes y productos de datos acaban aquí.

Una prueba sencilla: si la extensión tiene que bloquear y actualizar datos SAP en una sola transacción, empieza on-stack. Si lee, razona y después pide un cambio, empieza side-by-side.

## Defenderlo ante el cliente

Te encontrarás con presión para "añadir solo un campo a la tabla" o "cambiar solo el programa estándar". Suelen funcionar tres argumentos, en este orden:

1. **Coste de actualización.** El código de nivel C y D es el que se rompe o hay que volver a probar en cada actualización. Alguien lo paga todos los años.
2. **Responsable.** Cuando te vayas, ¿quién mantiene una modificación? Un servicio side-by-side tiene un responsable claro y su propio despliegue.
3. **Velocidad futura.** Las novedades de SAP, también las de IA, llegan antes a los sistemas limpios.

Lleva una tabla corta a la reunión: la opción que recomiendas, su nivel y lo que cuesta mantenerla tres años. Las decisiones de nivel son decisiones de arquitectura. Déjalas por escrito.

## Antes de entregar

- Cada objeto SAP que usas está liberado para el uso que le das.
- Nada escribe directamente en tablas SAP.
- Sabes decir de qué nivel es tu extensión y por qué.
