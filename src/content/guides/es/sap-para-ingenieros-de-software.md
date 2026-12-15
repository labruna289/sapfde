---
title: SAP para ingenieros de software
description: Las ideas que necesitas antes de tu primer proyecto SAP, explicadas para quien ya construye software. Generaciones y ediciones del ERP, HANA, el diccionario de datos y CDS, business objects, OData, RFC y BAPIs, BTP, seguridad, landscapes y transportes, con una primera llamada a una API.
seoTitle: "SAP para ingenieros de software: guía práctica"
seoDescription: "Aprende los fundamentos de SAP: S/4HANA, ABAP CDS, APIs, BTP, autorización, transportes y un ejemplo ilustrativo de llamada a una API."
lang: es
slug: sap-para-ingenieros-de-software
translationKey: sap-for-software-engineers
status: published
date: 2026-12-09
updated: 2026-12-10
author: editor
topic: integration
path: engineer
pathOrder: 1
readMinutes: 17
level: beginner
technologies:
  - "S/4HANA"
  - "OData"
  - "ABAP CDS"
  - "SAP BTP"
prerequisites:
  - "Experiencia construyendo servicios web"
objectives:
  - "Traducir el vocabulario de SAP a conceptos que ya conoces"
  - "Elegir entre una tabla, una API y una vista semántica para leer datos de SAP"
  - "Hacer una primera llamada a una API y saber cómo llegan los cambios a producción"
references:
  - { title: "SAP Business Accelerator Hub: API Business Partner (A2X)", url: "https://api.sap.com/api/API_BUSINESS_PARTNER" }
  - { title: "SAP Developers: usar la API de Business Partner y ampliar una aplicación", url: "https://developers.sap.com/tutorials/remote-service-extend" }
  - { title: "CAP: consumir servicios (remotos y APIs de S/4HANA)", url: "https://cap.cloud.sap/docs/guides/using-services" }
  - { title: "SAP Community: preguntas frecuentes sobre ABAP Cloud", url: "https://pages.community.sap.com/topics/abap/abap-cloud-faq" }
  - { title: "SAP Help: landscape de tres sistemas (desarrollo, calidad, producción)", url: "https://help.sap.com/SAPhelp_nw73/helpdata/en/de/6b0d84f34d11d3a6510000e835363f/content.htm" }
  - { title: "SAP Support: Change and Transport System", url: "https://support.sap.com/en/tools/software-logistics-tools/change-and-transport-system.html" }
  - { title: "SAP News: niveles clean core A a D (agosto de 2025)", url: "https://news.sap.com/2025/08/extend-sap-s4hana-cloud-right-way-clean-clear/" }
history:
  - date: 2026-12-10
    note: Ampliada. Añade ECC y S/4HANA, ediciones, HANA, el ABAP Dictionary y CDS, OData V2 y V4, RFC y BAPIs, autenticación y autorización, uso transaccional frente a analítico, una primera llamada a una API y cuándo usar una tabla, una API o una vista semántica.
  - date: 2026-12-09
    note: Primera publicación.
---

Si has construido servicios web, SAP te resultará familiar y extraño a la vez. Casi toda la extrañeza viene de unas pocas ideas que la gente de SAP usa sin explicar. Esta guía las traduce a cosas que ya conoces y termina con una primera llamada a una API.

## El sistema se organiza en torno a procesos de negocio

S/4HANA es el ERP de SAP. Ejecuta los procesos centrales de una empresa, y la gente los llama por su nombre: **order to cash** (vender y cobrar), **procure to pay** (comprar y pagar a proveedores), **record to report** (contabilidad y cierre). Cuando un cliente describa un problema, pregunta primero en qué proceso está. Es como preguntar a qué bounded context pertenece un bug.

## ECC y S/4HANA

**SAP ECC** es la generación anterior del ERP de SAP, y muchas empresas la siguen usando. Funciona sobre varias bases de datos y arrastra décadas de código propio. **SAP S/4HANA** es la generación actual. Solo funciona sobre SAP HANA, simplifica el modelo de datos en varias áreas y es donde SAP pone sus nuevas funciones, APIs y modelos de extensión. Muchos proyectos en los que entres forman parte de un paso de una a otra, así que oirás los dos nombres y verás código propio escrito para ECC.

## Cloud, private cloud y on-premise

S/4HANA tiene varias ediciones, y cambian lo que puedes hacer:

| Edición | Quién la opera | Qué significa para ti |
| --- | --- | --- |
| SAP S/4HANA Cloud Public Edition | SAP, software compartido entre muchos clientes | Actualizaciones frecuentes; solo se amplía con APIs liberadas, herramientas key-user y ABAP Cloud |
| SAP S/4HANA Cloud Private Edition | SAP o un proveedor, un sistema por cliente | Más libertad, incluido ABAP clásico; actualizaciones planificadas con el cliente |
| SAP S/4HANA on-premise | El cliente o su proveedor | La mayor libertad y la mayor responsabilidad; el cliente decide cuándo actualizar |

Pregunta en qué edición y versión trabajas antes que nada. Decide qué APIs existen y qué técnicas de extensión están permitidas. La [guía de Clean Core](/es/guias/clean-core-restriccion-de-despliegue/) explica las reglas.

## SAP HANA

**SAP HANA** es la base de datos de SAP, en memoria y orientada a columnas. Para ti significa dos cosas: S/4HANA puede lanzar consultas analíticas sobre los mismos datos que usa para las transacciones, y el trabajo de rendimiento se hace en la base de datos, cerca de los datos, y no en bucles en el código de aplicación.

## Business objects, el diccionario y CDS

<aside class="note"><strong>ABAP Dictionary</strong> es el catálogo central del sistema ABAP con tablas, tipos de datos y estructuras. Piensa en él como el registro de esquemas y las migraciones del mundo ABAP.</aside>

Por debajo, los datos viven en tablas de base de datos definidas en el **ABAP Dictionary**. Casi nunca deberías leer ni escribir esas tablas directamente desde fuera. SAP añade significado por encima:

- **Business objects** como pedido de venta, factura de proveedor, business partner o material. Cada uno tiene reglas sobre cómo se crea y se modifica: piensa en ellos como agregados con invariantes.
- **Vistas ABAP CDS**, que describen modelos de datos en un lenguaje declarativo: joins, asociaciones, campos calculados, anotaciones para interfaz y analítica, y control de acceso. Es lo más parecido a una capa semántica dentro del sistema. Muchas están liberadas para clientes y partners.
- **APIs liberadas**: servicios OData, eventos e interfaces ABAP que SAP se compromete a mantener estables entre actualizaciones.

<aside class="note"><strong>Liberado</strong> significa que SAP da un contrato de estabilidad para un uso del objeto. Los objetos no liberados pueden cambiar sin aviso en una actualización.</aside>

## OLTP y analítica

S/4HANA es ante todo un sistema transaccional: registra pedidos, contabilizaciones y movimientos de stock. También sirve analítica operativa con modelos analíticos CDS. La analítica pesada, histórica o que cruza sistemas suele ir a una plataforma aparte, como SAP BW/4HANA, SAP Datasphere o SAP Business Data Cloud, para no competir con las transacciones. Cuando alguien pida "un informe", pregunta si es sobre la operación de hoy o sobre tendencias de años.

## Cómo hablar con él

- **OData** es el principal protocolo de API HTTP de SAP. Muchas APIs liberadas antiguas usan **OData V2**; las nuevas usan cada vez más **OData V4**. Las dos ofrecen entity sets, `$filter`, `$select`, `$expand` y paginación, con formatos de respuesta y metadatos distintos. Mira qué versión usa una API antes de elegir librería cliente.
- **RFC** (remote function call) es el protocolo binario más antiguo de SAP para llamar a módulos de función. Las **BAPIs** son módulos de función que SAP publicó como interfaces estables de los business objects. Las verás en integraciones existentes y en ABAP clásico; en términos de Clean Core, algunas están clasificadas como APIs clásicas.
- **Eventos**: te avisan cuando algo cambia, para no tener que consultar en bucle.
- **SAP BTP** es la plataforma cloud de SAP, donde se ejecutan extensiones side-by-side, integraciones y agentes, con servicios de conectividad, identidad, bases de datos e IA.

## Autenticación y autorización

- **Autenticación**: en escenarios cloud suele pasar por **SAP Cloud Identity Services**, que se federa con el proveedor de identidad del cliente. Para llamadas entre sistemas se usan usuarios técnicos, certificados u OAuth, configurados en **communication arrangements** en S/4HANA Cloud y en **destinations** en BTP.
- **Autorización**: en S/4HANA es muy granular. Los roles contienen objetos de autorización con valores de campo, como qué sociedades o clases de documento puede tocar un usuario. Un usuario técnico solo ve lo que permiten sus roles. Conseguir los roles adecuados lleva tiempo, así que pídelos pronto.
- **Principal propagation** traslada la identidad del usuario final hasta S/4HANA, para que se apliquen las autorizaciones del propio ERP. La alternativa, un usuario técnico compartido, es más sencilla, pero obliga a tu aplicación a controlar quién ve qué.

## ¿Tabla, API o vista semántica?

Supón que necesitas los nombres de los business partners y su país. Hay tres formas de obtenerlos:

| Enfoque | Ejemplo | Cuándo es lo correcto |
| --- | --- | --- |
| Leer la tabla de base de datos | La tabla del ABAP Dictionary con los datos generales del business partner | Casi nunca desde fuera. Dentro de ABAP clásico funciona, pero en términos de Clean Core es nivel C o D y se rompe cuando SAP cambia la tabla |
| Llamar a una API liberada | `API_BUSINESS_PARTNER`, entidad `A_BusinessPartner`, por OData | Desde otro sistema o desde BTP. Estable, documentada, autorizada por communication arrangement |
| Leer una vista CDS liberada | Una vista liberada de business partner, que encuentras en el árbol Released Objects de ADT | Dentro del stack ABAP en ABAP Cloud, o como base de tu propio modelo analítico |

La regla práctica: desde fuera, una API liberada; desde dentro, una vista CDS liberada; las tablas, para SAP.

## Una primera llamada a una API

El SAP Business Accelerator Hub recoge las APIs que publica SAP. Muchas tienen un sandbox al que puedes llamar con una API key de tu cuenta en la web. Una primera llamada a la API de Business Partner tiene este aspecto:

```bash
curl -s \
  -H "APIKey: $SAP_API_KEY" \
  -H "Accept: application/json" \
  "https://sandbox.api.sap.com/s4hanacloud/sap/opu/odata/sap/API_BUSINESS_PARTNER/A_BusinessPartner?\$top=5&\$select=BusinessPartner,BusinessPartnerFullName,BusinessPartnerCategory"
```

<aside class="callout note"><p><strong>No ejecutado aquí.</strong> La petición sigue el patrón de URL del sandbox y la cabecera de API key que muestra el Business Accelerator Hub, pero no se ha ejecutado para esta guía. Copia la URL exacta de la página "Try out" de la API, porque las rutas del sandbox pueden cambiar. Guarda la clave en una variable de entorno, nunca en el código.</p></aside>

Fíjate en la respuesta: los nombres de campo son largos y en inglés, las claves son cadenas con ceros a la izquierda, y la API devuelve solo lo que pides en `$select`. En un landscape real, la misma petición va al sistema del cliente a través de una destination, con un usuario técnico o principal propagation. La guía [¿CAP o RAP?](/es/guias/cap-o-rap/) muestra cómo hace un servicio CAP ese mismo tipo de llamada y qué peticiones envía.

## Landscapes, mandantes y transportes

Un **mandante** (client, en inglés) es un conjunto separado de datos de negocio dentro de un sistema SAP, identificado por un número de tres cifras. Un sistema puede tener varios, por ejemplo uno de pruebas y otro de formación.

Un **landscape** es la cadena de sistemas por la que pasa un cambio, normalmente desarrollo, calidad y producción. Construyes en desarrollo, el negocio prueba en calidad y solo los cambios aprobados llegan a producción.

Los cambios de código ABAP y de configuración pasan de un sistema a otro en **transportes**, que liberan personas concretas en momentos acordados. Piensa en un transporte como un conjunto de cambios desplegable con un camino de promoción estricto. Si tu trabajo incluye código on-stack, averigua pronto quién libera los transportes y cuándo. El código side-by-side en BTP suele tener su propio pipeline, pero su configuración en S/4HANA sigue viajando en transportes.

## Gente con la que te vas a encontrar

- Los **consultores funcionales** conocen un proceso y cómo está configurado.
- El equipo de **Basis** opera los sistemas SAP, los usuarios y los transportes.
- Los **key users** son personas de negocio que saben cómo funciona de verdad el proceso en el día a día. Habla con ellos pronto.

Si entras como [SAP Forward Deployed Engineer](/es/guias/que-hace-un-sap-fde/), trabajarás con todos ellos: el puesto está entre el proceso del cliente y el código que entregas.

## Tu primera semana

1. Pregunta en qué proceso está el problema, quién es el key user y en qué edición y versión trabajas.
2. Localiza los business objects implicados y sus APIs o vistas CDS liberadas.
3. Consigue un mandante de sandbox, acceso a las APIs y las autorizaciones que necesitas.
4. Dibuja el landscape: qué sistemas, qué mandantes, cómo llegan los cambios a producción.

La siguiente guía de este itinerario te ayuda a elegir entre las dos formas principales de construir: CAP y RAP.
