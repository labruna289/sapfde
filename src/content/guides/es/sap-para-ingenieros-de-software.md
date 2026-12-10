---
title: SAP para ingenieros de software
description: Las ideas que necesitas antes de tu primer proyecto SAP, explicadas para quien ya construye software. Objetos de negocio, mandantes, landscapes, transportes y APIs.
lang: es
slug: sap-para-ingenieros-de-software
translationKey: sap-for-software-engineers
status: published
date: 2026-12-09
author: editor
topic: integration
path: engineer
pathOrder: 1
readMinutes: 8
level: beginner
technologies:
  - "S/4HANA"
  - "OData"
  - "SAP BTP"
prerequisites:
  - "Experiencia construyendo servicios web"
objectives:
  - "Entender objetos de negocio, mandantes y landscapes"
  - "Saber cómo llegan los cambios a producción"
  - "Planificar tu primera semana en un proyecto SAP"
references:
  - { title: "SAP Help: landscape de tres sistemas (desarrollo, calidad, producción)", url: "https://help.sap.com/SAPhelp_nw73/helpdata/en/de/6b0d84f34d11d3a6510000e835363f/content.htm" }
  - { title: "SAP Support: Change and Transport System", url: "https://support.sap.com/en/tools/software-logistics-tools/change-and-transport-system.html" }
  - { title: "SAP Business Accelerator Hub: API Business Partner (A2X)", url: "https://api.sap.com/api/API_BUSINESS_PARTNER" }
  - { title: "SAP Developers: usar la API Business Partner para extender una aplicación", url: "https://developers.sap.com/tutorials/remote-service-extend" }
history:
  - date: 2026-12-09
    note: Primera publicación.
---

Si has construido servicios web, SAP te parecerá familiar y extraño a la vez. Casi toda la extrañeza viene de un puñado de ideas que la gente de SAP usa sin explicarlas. Apréndetelas y las primeras reuniones dejarán de ser confusas.

## El sistema se organiza en procesos de negocio

S/4HANA es el ERP de SAP. Lleva los procesos centrales de una empresa, y la gente habla de ellos por su nombre: **order to cash** (vender y cobrar), **procure to pay** (comprar y pagar a proveedores), **record to report** (contabilidad y cierre). Cuando un cliente te describa un problema, pregunta primero en qué proceso vive.

## Objetos de negocio, no tablas

Los datos se organizan en **objetos de negocio**: pedido de venta, factura de proveedor, interlocutor comercial, material. Cada uno tiene reglas sobre cómo se crea y se modifica. Casi nunca deberías leer ni escribir directamente en las tablas de SAP. Trabaja con las APIs y vistas de datos que SAP libera para cada objeto.

<aside class="note"><strong>Liberado</strong> significa que SAP garantiza que la API o el objeto se mantiene estable entre actualizaciones. Los objetos no liberados pueden cambiar sin aviso.</aside>

## Mandantes, sistemas y el landscape

Un **mandante** (client) es un conjunto separado de datos de negocio dentro de un sistema SAP, identificado con un número de tres cifras. Un sistema puede tener varios, por ejemplo uno de pruebas y otro de formación.

El **landscape** es la cadena de sistemas por la que pasa un cambio, normalmente **DEV** (desarrollo), **QAS** (calidad) y **PRD** (producción). Construyes en DEV, el negocio prueba en QAS y solo los cambios aprobados llegan a PRD.

## Transportes

Los cambios en código ABAP y configuración pasan de un sistema a otro en **órdenes de transporte**. Las liberan personas concretas en momentos acordados. Si tu trabajo incluye código on-stack, averigua pronto quién libera los transportes y cuándo.

## Cómo se habla con él

- Las **APIs OData** sobre HTTP son la vía de entrada más habitual. SAP las publica en el SAP Business Accelerator Hub (api.sap.com), muchas con sandbox.
- Los **eventos** te avisan cuando algo cambia, para que no tengas que consultar una y otra vez.
- **SAP BTP** es la plataforma cloud de SAP, donde corren las extensiones side-by-side, las integraciones y los agentes.
- Las **autorizaciones** deciden qué puede ver y hacer un usuario, también tu usuario técnico. Son muy finas, y conseguir las correctas lleva tiempo.

## A quién vas a conocer

- Los **consultores funcionales** conocen un proceso y cómo está configurado.
- El equipo de **Basis** gestiona los sistemas SAP, los usuarios y los transportes.
- Los **key users** son personas de negocio que saben cómo funciona de verdad el proceso en el día a día. Habla con ellos pronto.

## Tu primera semana

1. Pregunta en qué proceso está el problema y quién es el key user.
2. Localiza los objetos de negocio implicados y sus APIs liberadas.
3. Consigue un mandante de sandbox y las autorizaciones que necesitas.
4. Dibuja el landscape: qué sistemas, qué mandantes y cómo llegan los cambios a producción.

La siguiente guía de esta ruta te ayuda a elegir entre las dos formas principales de construir: CAP y RAP.
