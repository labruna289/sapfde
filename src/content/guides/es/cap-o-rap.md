---
title: ¿CAP o RAP? Dónde debe vivir tu código
description: Los dos usan CDS y los dos son clean core nivel A. Una guía corta de decisión, con las preguntas que hacer antes de escribir la primera línea.
lang: es
slug: cap-o-rap
translationKey: cap-or-rap
status: DEV
author: editor
topic: extensions
featured: true
path: engineer
pathOrder: 2
readMinutes: 6
reviewAsk: Busca a un desarrollador que haya entregado aplicaciones con CAP y con RAP.
level: intermediate
technologies:
  - "CAP"
  - "RAP"
  - "ABAP Cloud"
  - "CDS"
prerequisites:
  - "SAP para ingenieros de software, o experiencia equivalente"
objectives:
  - "Saber cuándo encaja RAP y cuándo CAP"
  - "Hacer las cinco preguntas que lo deciden"
  - "Reconocer el patrón combinado RAP + CAP"
references:
  - { title: "Documentación de CAP (capire)", url: "https://cap.cloud.sap/docs/" }
history:
  - date: 2026-12-09
    status: DEV
    note: Primer borrador publicado para recibir comentarios.
---

SAP ofrece dos modelos de programación modernos para construir extensiones. Se parecen, porque los dos describen datos y servicios con CDS, y los dos cuentan como clean core nivel A si se usan bien. Pero no son intercambiables.

<aside class="note"><strong>CDS</strong> es Core Data Services, el lenguaje de SAP para definir modelos de datos y servicios. CAP y RAP usan cada uno su propia variante.</aside>

## La versión corta

**RAP**, el ABAP RESTful Application Programming Model, es para ABAP Cloud. Se ejecuta en el propio S/4HANA o en el entorno ABAP de SAP BTP.

**CAP**, el SAP Cloud Application Programming Model, es para Node.js o Java en SAP BTP. Se ejecuta en paralelo y habla con S/4HANA mediante APIs remotas y eventos.

## Preguntas que hacer primero

| Pregunta | Apunta a RAP | Apunta a CAP |
| --- | --- | --- |
| ¿La extensión debe actualizar datos SAP en la misma transacción? | Sí | No |
| ¿Quién la mantendrá cuando te vayas? | Un equipo ABAP | Un equipo JavaScript o Java |
| ¿Combina SAP con sistemas no SAP o servicios de IA? | Pocas veces | A menudo |
| ¿Necesita su propio ciclo de versiones, separado de S/4HANA? | No | Sí |
| ¿El S/4HANA del cliente es on-premise o private cloud, sin BTP todavía? | Probablemente | Solo cuando haya BTP |

Si la mayoría de respuestas apuntan a un lado, ve por ahí. Si se reparten, suele decidir la pregunta del mantenimiento: construye para el equipo que se va a quedar con ella.

## Qué cambia en la práctica

**Acceso a datos.** RAP trabaja directamente con las vistas CDS y los objetos de negocio liberados por SAP. CAP consume S/4HANA mediante APIs OData o eventos, así que dependes de lo que expone el sistema del cliente y de la red entre ambos.

**Transacciones.** RAP te da el comportamiento transaccional de SAP, bloqueos incluidos. En CAP diseñas para consistencia eventual: lees, decides, llamas a una API para cambiar algo y gestionas los fallos.

**Despliegue.** El código RAP viaja por las órdenes de transporte del landscape ABAP del cliente. Las apps CAP se despliegan en BTP con su propio pipeline, que es más rápido de cambiar y más fácil de revertir.

**IA y agentes.** Los agentes suelen vivir en paralelo. Si la extensión es sobre todo el conjunto de herramientas de un agente, CAP encaja de forma natural.

## Un patrón habitual

Muchos equipos usan los dos: un servicio RAP pequeño dentro del sistema expone justo la operación de negocio necesaria, con las reglas de SAP aplicadas, y una app CAP o un agente en BTP lo llama. Cada parte queda donde mejor encaja.

## Antes de decidir

- Comprueba qué APIs expone y libera de verdad el sistema del cliente.
- Pregunta quién es responsable de BTP en la organización del cliente, si es que hay alguien.
- Deja la decisión y el motivo en las notas de arquitectura del proyecto.
