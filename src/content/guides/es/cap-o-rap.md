---
title: ¿CAP o RAP? Dónde debe vivir tu código
description: RAP en S/4HANA, RAP en SAP BTP ABAP environment, CAP con Node.js o Java. Qué cambia de verdad, una matriz de decisión y un mismo requisito construido de las dos formas, con código CAP probado.
seoTitle: "SAP CAP vs. RAP: arquitectura y ejemplos"
seoDescription: "Compara SAP CAP y RAP en S/4HANA y BTP con una matriz de decisión, un ejemplo CAP probado y código RAP ilustrativo."
lang: es
slug: cap-o-rap
translationKey: cap-or-rap
status: published
date: 2026-12-09
updated: 2026-12-10
author: editor
topic: extensions
featured: true
path: engineer
pathOrder: 2
readMinutes: 19
level: intermediate
technologies:
  - "CAP"
  - "RAP"
  - "ABAP Cloud"
  - "CDS"
  - "OData"
prerequisites:
  - "SAP para ingenieros de software, o experiencia equivalente"
  - "Saber leer JavaScript o ABAP a nivel básico"
objectives:
  - "Separar modelo de programación, lenguaje, runtime, ubicación, integración y transacciones al comparar CAP y RAP"
  - "Elegir entre RAP en S/4HANA, RAP en SAP BTP, CAP Node.js y CAP Java con una matriz de decisión"
  - "Leer el mismo requisito implementado en los dos y saber dónde termina la transacción en cada uno"
references:
  - { title: "CAP: primeros pasos (Getting Started)", url: "https://cap.cloud.sap/docs/get-started/" }
  - { title: "CAP: consumir servicios (Consuming Services)", url: "https://cap.cloud.sap/docs/guides/using-services" }
  - { title: "CAP Node.js: gestión de transacciones (cds.tx)", url: "https://cap.cloud.sap/docs/node.js/cds-tx" }
  - { title: "CAP Node.js: outbox con cds.outboxed", url: "https://cap.cloud.sap/docs/node.js/outbox" }
  - { title: "CAP: autorización basada en CDS", url: "https://cap.cloud.sap/docs/guides/security/authorization" }
  - { title: "SAP Community: ABAP RESTful Application Programming Model (RAP)", url: "https://pages.community.sap.com/topics/abap/rap" }
  - { title: "SAP Developers: tutorial de introducción a RAP", url: "https://developers.sap.com/tutorials/abap-environment-restful-programming-model" }
  - { title: "SAP Developers: crear un service consumption model (ABAP environment)", url: "https://developers.sap.com/tutorials/abap-environment-create-service-consumption-model" }
  - { title: "SAP Community: preguntas frecuentes sobre ABAP Cloud", url: "https://pages.community.sap.com/topics/abap/abap-cloud-faq" }
  - { title: "SAP News: niveles de clean core A a D (agosto de 2025)", url: "https://news.sap.com/2025/08/extend-sap-s4hana-cloud-right-way-clean-clear/" }
  - { title: "Ejemplo de sapfde: invoice-review (CAP, probado)", url: "https://github.com/labruna289/sapfde/tree/main/examples/invoice-review" }
history:
  - date: 2026-12-10
    note: Reescrita. Separa las seis dimensiones que se mezclan, corrige afirmaciones sobre transacciones, el alcance de RAP y los agentes de IA, compara cuatro opciones con una matriz de decisión y añade un mismo requisito en CAP (probado) y en RAP (ilustrativo).
  - date: 2026-12-09
    note: Primera publicación.
---

"¿CAP o RAP?" parece una sola pregunta. En la práctica son seis: qué modelo de programación, qué lenguaje, qué runtime, dónde se ejecuta el código, cómo habla con el sistema de negocio y dónde termina la transacción. Casi todas las malas decisiones vienen de responder una de ellas y dar por hecho que las otras cinco vienen solas.

Esta guía las separa, corrige las generalizaciones que circulan por los proyectos, compara cuatro opciones concretas y construye dos veces el mismo requisito pequeño, para que veas la diferencia en código y no en eslóganes.

<aside class="note"><strong>CDS</strong> aparece en los dos lados, pero son lenguajes distintos. ABAP CDS define vistas y comportamiento en un sistema ABAP y lo activa el compilador ABAP. CAP CDS (CDL) lo compila el compilador de CAP a DDL de base de datos y metadatos de servicio. La sintaxis se parece; anotaciones, tipos y semántica no son intercambiables.</aside>

## Seis cosas que se mezclan

| Dimensión | RAP | CAP |
| --- | --- | --- |
| Modelo de programación | ABAP RESTful Application Programming Model: business objects con modelos CDS, behaviour definitions y servicios OData | SAP Cloud Application Programming Model: modelos CDS, servicios y event handlers |
| Lenguaje | ABAP for Cloud Development (ABAP Cloud) | JavaScript/TypeScript (Node.js) o Java |
| Runtime | Servidor de aplicaciones ABAP | Node.js o un runtime Java (Spring Boot) |
| Dónde se ejecuta | En el stack de S/4HANA, o en un sistema SAP BTP ABAP environment aparte | Donde se ejecute el runtime; en clientes SAP, normalmente SAP BTP (Cloud Foundry o Kyma) |
| Arquitectura de integración | En el stack de S/4HANA: acceso local, en el mismo proceso, a objetos liberados. En BTP ABAP environment: llamadas remotas, como cualquier app side-by-side | Llamadas remotas a S/4HANA (OData, SOAP, eventos); base de datos propia para sus datos |
| Modelo transaccional | Unidad lógica de trabajo de ABAP con la secuencia de grabación de RAP, bloqueos y ETags | Transacciones ACID sobre su propia base de datos en cada petición; las llamadas remotas van aparte |

Dos de esas filas explican casi toda la confusión. "RAP" se usa a menudo como sinónimo de "on-stack", pero RAP también se ejecuta en SAP BTP ABAP environment, donde es tan side-by-side como CAP. Y "CAP" se usa como sinónimo de "consistencia eventual", cuando CAP te da transacciones ACID normales sobre su propia base de datos; lo que no puede darte es una transacción que abarque su base de datos y un sistema remoto.

## Afirmaciones habituales, corregidas

**"RAP significa on-stack."** RAP está disponible en SAP BTP ABAP environment y en SAP S/4HANA, tanto en cloud como on-premise. On-stack es una opción de despliegue, no una propiedad de RAP.

**"CAP significa consistencia eventual."** Dentro de su propia base de datos, CAP gestiona transacciones ACID por ti: cada petición se ejecuta en una transacción raíz que se confirma si el handler termina bien y se deshace si falla. El ejemplo de abajo lo demuestra con un test.

**"Las transacciones distribuidas son transacciones más lentas."** Son otro problema. La documentación de CAP dice claramente que las transacciones anidadas hacia otros servicios se sincronizan en el commit o el rollback, pero no como una transacción atómica distribuida: un commit puede salir bien y otro fallar. Lo mismo vale para RAP en BTP ABAP environment llamando a S/4HANA por HTTP. Diseña para ello: operaciones remotas idempotentes, un paso de conciliación y un outbox para las llamadas que solo deben hacerse si tu transacción se confirma.

**"RAP no puede consumir servicios externos."** Sí puede. En ABAP Cloud generas un service consumption model a partir de los metadatos del servicio y lo llamas con el client proxy generado; la conexión se configura con communication arrangements. Las llamadas remotas desde RAP tienen los mismos límites de consistencia que desde CAP.

**"Con CAP el rollback es más fácil."** Con CAP es más fácil deshacer un despliegue, porque la app tiene su propio pipeline y se puede volver a desplegar sin tocar el ERP. Deshacer datos no es más fácil: cuando un sistema remoto ha aceptado un cambio, ni CAP ni RAP pueden revertirlo con un rollback de base de datos. Necesitas una acción compensatoria.

**"Para construir agentes de IA necesitas CAP."** Necesitas APIs que el agente pueda llamar, con la autorización adecuada. Pueden ser APIs OData estándar de S/4HANA, un servicio RAP, un servicio CAP, un iFlow o un servidor MCP. CAP es una forma cómoda de agrupar varias llamadas en una herramienta con tu lógica y tus tests, no un requisito.

## Las cuatro opciones

**1. RAP en SAP S/4HANA (on-stack, ABAP Cloud).** El código se ejecuta junto a los datos y la lógica de negocio. Usas vistas CDS liberadas, APIs locales liberadas (incluidas las interfaces de business objects RAP liberadas) y puntos de extensión liberados. Las altas y modificaciones pueden ir en la misma unidad lógica de trabajo que tus propios datos, con los bloqueos y comprobaciones de SAP. El modelo de desarrollo ABAP Cloud completo está disponible en SAP S/4HANA Cloud Public Edition y, desde la versión 2022, en Private Edition y on-premise. Los límites son la versión del cliente, qué APIs están liberadas en ella y que tu código se transporta y se actualiza con el ERP.

**2. RAP en SAP BTP ABAP environment.** El mismo modelo y el mismo lenguaje, en otro sitio. El sistema está separado de S/4HANA, así que los datos de S/4HANA llegan por APIs remotas o eventos, configurados con communication arrangements. Ganas un ciclo de vida independiente y las herramientas de un equipo ABAP, sin acceso on-stack a los business objects de S/4HANA.

**3. CAP con Node.js.** Rápido de arrancar, servicios pequeños, un ecosistema enorme. Las APIs remotas de S/4HANA se importan como modelos CDS y se consultan con el mismo lenguaje de consultas que los datos locales; CAP traduce las consultas a OData. Encaja en orquestación, herramientas para agentes, interfaces que combinan varios sistemas y equipos que ya trabajan en JavaScript o TypeScript.

**4. CAP con Java.** Los mismos modelos CDS y conceptos de servicio sobre Spring Boot. Encaja en organizaciones con equipos de plataforma Java, librerías Java propias y estándares de operación. Más pesado de arrancar que Node.js; a menudo se prefiere para servicios grandes y de larga vida.

## Matriz de decisión

La matriz compara puntos fuertes típicos. No es una puntuación: una sola restricción dura (no hay subaccount de BTP, no hay equipo ABAP, una API no está liberada) pesa más que todo lo demás.

| Criterio | RAP en S/4HANA | RAP en BTP ABAP env. | CAP Node.js | CAP Java |
| --- | --- | --- | --- | --- |
| Proximidad a los datos de S/4HANA | Mismo sistema | Remoto | Remoto | Remoto |
| Transacciones con cambios en S/4HANA | Misma LUW posible | Aparte, por llamada remota | Aparte, por llamada remota | Aparte, por llamada remota |
| Acceso a business objects | Vistas CDS liberadas, interfaces de BO RAP, APIs locales | APIs remotas y eventos | APIs remotas y eventos | APIs remotas y eventos |
| Depende de APIs liberadas | Sí, on-stack | Sí, remotas | Sí, remotas | Sí, remotas |
| Extensibilidad propia | Extensibilidad de BO RAP en ABAP Cloud | Igual | Extensiones CDS, plugins | Extensiones CDS, plugins |
| Modelo de seguridad | Autorizaciones ABAP, control de acceso CDS (DCL) | Igual, más communication arrangements | Anotaciones CDS (`@requires`, `@restrict`), identidad de BTP, destinations | Igual que Node.js |
| Escalado | Escala con el ERP | Escala con el ABAP environment | Escala por separado | Escala por separado |
| Latencia hacia S/4HANA | En proceso | Red | Red | Red |
| Coste de operación | Dentro de la operación del ERP | Otro sistema que operar y pagar | Runtime de BTP, base de datos, conectividad | Igual que Node.js, más memoria |
| Competencias del equipo | ABAP Cloud | ABAP Cloud | JavaScript/TypeScript | Java |
| Ciclo de despliegue | Transportes y calendario del ERP | Independiente del ERP | Independiente, CI/CD | Independiente, CI/CD |
| Mantenimiento | Equipo del ERP; las actualizaciones siguen a S/4HANA | Equipo ABAP; actualizaciones aparte | Equipo de la app; actualizar dependencias | Equipo de la app; actualizar dependencias |

## Un requisito, construido de las dos formas

El requisito, inventado para esta guía: *Cuentas a pagar quiere revisar las facturas de proveedor cuyo importe se desvía más de un 5% del pedido de compra y registrar una decisión de aprobar o rechazar. Un rechazo necesita un motivo. Solo quien tenga el rol de revisor puede decidir. Cada factura tiene una sola decisión.*

### Versión CAP (Node.js)

<figure class="flow-fig">
<div class="flow" role="img" aria-label="Revisor, luego un servicio CAP en SAP BTP con su propia base de datos, que lee facturas de la API remota de facturas">
<div><strong>Revisor</strong><span>Interfaz Fiori elements o cualquier cliente OData</span></div>
<i aria-hidden="true">→</i>
<div data-k="build"><strong>Servicio CAP</strong><span>Exceptions (calculada), Reviews, acción decide. Base de datos propia para las decisiones.</span></div>
<i aria-hidden="true">→</i>
<div data-k="int"><strong>API de facturas</strong><span>OData remoto, a través de una destination de BTP. Solo lectura.</span></div>
</div>
<figcaption>La decisión se graba en la base de datos de CAP. La factura se queda en el sistema remoto y solo se lee.</figcaption>
</figure>

La API remota se declara como un modelo CDS. En un proyecto real importarías los metadatos del proveedor con `cds import`; aquí es una definición sintética pequeña para que el ejemplo funcione en cualquier sitio.

```cds
// srv/external/InvoiceAPI.cds: synthetic stand-in for a remote invoice API
@cds.external
service InvoiceAPI {
  entity Invoices {
    key ID          : String(10);
        supplier    : String(40);
        poNumber    : String(10);
        poAmount    : Decimal(15, 2);
        amount      : Decimal(15, 2);
        currency    : String(3);
        postingDate : Date;
  }
}
```

Los datos y el servicio de la aplicación:

```cds
// db/schema.cds
namespace review;
using { cuid, managed } from '@sap/cds/common';

entity Reviews : cuid, managed {
  invoiceID : String(10) @mandatory;
  decision  : String(10) @mandatory @assert.range enum { approve; reject; };
  reason    : String(500);
}
```

```cds
// srv/review-service.cds
using { review } from '../db/schema';
using { InvoiceAPI } from './external/InvoiceAPI';

@requires: 'authenticated-user'
service ReviewService {
  @readonly entity Exceptions as projection on InvoiceAPI.Invoices {
    ID, supplier, poNumber, poAmount, amount, currency, postingDate,
    null as deviationPct : Decimal(5, 2)
  };
  @readonly entity Reviews as projection on review.Reviews;

  @requires: 'Reviewer'
  action decide(invoiceID : String(10), decision : String(10), reason : String(500)) returns Reviews;
}
```

El handler lee los datos remotos con la misma API de consultas que usa para los locales, y graba la decisión en local:

```js
// srv/review-service.js
const cds = require('@sap/cds')
const THRESHOLD = 0.05

module.exports = class ReviewService extends cds.ApplicationService {
  async init() {
    const remote = await cds.connect.to('InvoiceAPI')
    const { Invoices } = remote.entities
    const { Reviews } = cds.entities('review')

    this.on('READ', 'Exceptions', async () => {
      const invoices = await remote.run(SELECT.from(Invoices).columns('ID', 'supplier', 'poNumber', 'poAmount', 'amount', 'currency', 'postingDate'))
      return invoices
        .map((i) => ({ ...i, deviationPct: Number((((i.amount - i.poAmount) / i.poAmount) * 100).toFixed(2)) }))
        .filter((i) => Math.abs(i.deviationPct) > THRESHOLD * 100)
    })

    this.on('decide', async (req) => {
      const { invoiceID, decision, reason } = req.data
      if (decision === 'reject' && !reason) return req.error(400, 'A rejection needs a reason.')

      // Remote read: not part of the local transaction.
      const invoice = await remote.run(SELECT.one.from(Invoices).where({ ID: invoiceID }))
      if (!invoice) return req.error(404, `Invoice ${invoiceID} not found in the invoice API.`)

      // Local write: committed only if the whole handler succeeds.
      await INSERT.into(Reviews).entries({ invoiceID, decision, reason })

      const count = await SELECT.one`count(*) as n`.from(Reviews).where({ invoiceID })
      if (count.n > 1) return req.reject(409, `Invoice ${invoiceID} already has a decision.`)

      return SELECT.one.from(Reviews).where({ invoiceID })
    })

    return super.init()
  }
}
```

La conexión con el sistema remoto es configuración, no código. En producción, el servicio Destination de SAP BTP resuelve el nombre de la destination:

```json
"cds": {
  "requires": {
    "InvoiceAPI": {
      "kind": "odata",
      "model": "srv/external/InvoiceAPI",
      "[production]": { "credentials": { "destination": "INVOICE_API", "path": "/sap/opu/odata4/invoice/v1" } }
    }
  }
}
```

<aside class="callout note"><p><strong>Qué se ha ejecutado.</strong> Este código CAP se ejecutó con Node.js 22, <code>@sap/cds</code> 10.2.2 y SQLite el 10 de diciembre de 2026. Pasan seis tests: el filtro de excepciones, la comprobación de rol, una decisión válida, un rechazo sin motivo, una factura inexistente y el rollback que se explica abajo. La API remota era un mock de CAP, no un sistema SAP; el nombre de la destination y la ruta del perfil de producción son de ejemplo. El proyecto completo está en la <a href="https://github.com/labruna289/sapfde/tree/main/examples/invoice-review">carpeta de ejemplos en GitHub</a>.</p></aside>

**Cómo se ejecutan las consultas remotas.** Con el mock como servidor OData aparte y `DEBUG=remote`, CAP registró las peticiones que enviaba. Leer las excepciones produjo `GET …/Invoices?$select=ID,supplier,poNumber,poAmount,amount,currency,postingDate`, y la comprobación de existencia de `decide` produjo `GET …/Invoices?$top=1&$filter=ID eq '5100000004'`. CAP tradujo las consultas CQL a OData; el filtro de desviación no se pudo delegar, porque la API remota no tiene ese campo, así que se aplica en la app después de leer. Con muchas facturas es lo primero que hay que cambiar: filtrar por fecha de contabilización o sociedad en la consulta remota, o pedir al dueño de la API un filtro en servidor.

**Dónde termina la transacción.** El test más importante envía una segunda decisión para la misma factura. El handler inserta la fila, después falla la comprobación de unicidad y la petición se rechaza. El test lee entonces la tabla: solo está la primera decisión. La inserción se deshizo con la petición. La lectura remota del mismo handler nunca formó parte de esa transacción, y aquí no importa porque no cambia nada. Si `decide` también tuviera que contabilizar algo en S/4HANA, esa llamada sería otro commit; el patrón habitual es grabar la decisión, poner la llamada remota en el outbox persistente de CAP para que solo se envíe después de tu commit, y hacer idempotente la operación remota para que un reintento no contabilice dos veces.

### Versión RAP (ABAP Cloud)

<figure class="flow-fig">
<div class="flow" role="img" aria-label="Revisor, luego un business object RAP en S/4HANA que guarda las decisiones en una tabla propia y lee las facturas a través de una vista CDS liberada">
<div><strong>Revisor</strong><span>App Fiori elements a partir del service binding</span></div>
<i aria-hidden="true">→</i>
<div data-k="build"><strong>Business object RAP</strong><span>BO managed con validaciones, tabla propia para las decisiones</span></div>
<i aria-hidden="true">→</i>
<div data-k="core"><strong>Datos de facturas</strong><span>On-stack: vista CDS liberada. En BTP ABAP env.: API remota con service consumption model</span></div>
</div>
<figcaption>En el stack de S/4HANA, leer la factura y grabar la decisión pueden compartir una unidad lógica de trabajo.</figcaption>
</figure>

Un business object RAP managed para la decisión. La tabla, la vista y la behaviour definition siguen la sintaxis documentada para ABAP Cloud.

```abap-cds
@EndUserText.label : 'Invoice review decisions'
@AbapCatalog.enhancement.category : #NOT_EXTENSIBLE
@AbapCatalog.tableCategory : #TRANSPARENT
@AbapCatalog.deliveryClass : #A
@AbapCatalog.dataMaintenance : #RESTRICTED
define table zinv_review {
  key client      : abap.clnt not null;
  key review_uuid : sysuuid_x16 not null;
  invoice_id      : abap.char(10) not null;
  decision        : abap.char(10);
  reason          : abap.char(500);
  created_by      : abp_creation_user;
  created_at      : abp_creation_tstmpl;
  last_changed_at : abp_lastchange_tstmpl;
}
```

```abap-cds
@AccessControl.authorizationCheck: #CHECK
@EndUserText.label: 'Invoice review decision'
define root view entity ZI_InvoiceReview
  as select from zinv_review
{
  key review_uuid     as ReviewUUID,
      invoice_id      as InvoiceID,
      decision        as Decision,
      reason          as Reason,
      @Semantics.user.createdBy: true
      created_by      as CreatedBy,
      @Semantics.systemDateTime.createdAt: true
      created_at      as CreatedAt,
      @Semantics.systemDateTime.lastChangedAt: true
      last_changed_at as LastChangedAt
}
```

```rap-bdl
managed implementation in class zbp_i_invoicereview unique;
strict ( 2 );

define behavior for ZI_InvoiceReview alias Review
persistent table zinv_review
lock master
authorization master ( global )
etag master LastChangedAt
{
  create;
  field ( numbering : managed, readonly ) ReviewUUID;
  field ( mandatory ) InvoiceID, Decision;
  field ( readonly ) CreatedBy, CreatedAt, LastChangedAt;

  validation validateReason on save { create; field Decision, Reason; }

  mapping for zinv_review corresponding
  {
    ReviewUUID    = review_uuid;
    InvoiceID     = invoice_id;
    Decision      = decision;
    Reason        = reason;
    CreatedBy     = created_by;
    CreatedAt     = created_at;
    LastChangedAt = last_changed_at;
  }
}
```

```abap
CLASS lhc_review DEFINITION INHERITING FROM cl_abap_behavior_handler.
  PRIVATE SECTION.
    METHODS get_global_authorizations FOR GLOBAL AUTHORIZATION
      IMPORTING REQUEST requested_authorizations FOR Review RESULT result.
    METHODS validateReason FOR VALIDATE ON SAVE
      IMPORTING keys FOR Review~validateReason.
ENDCLASS.

CLASS lhc_review IMPLEMENTATION.

  METHOD get_global_authorizations.
    " Check the reviewer's authorization object here and set result-%create.
  ENDMETHOD.

  METHOD validateReason.
    READ ENTITIES OF zi_invoicereview IN LOCAL MODE
      ENTITY Review FIELDS ( Decision Reason ) WITH CORRESPONDING #( keys )
      RESULT DATA(reviews).

    LOOP AT reviews INTO DATA(review) WHERE Decision = 'reject' AND Reason IS INITIAL.
      APPEND VALUE #( %tky = review-%tky ) TO failed-review.
      APPEND VALUE #( %tky = review-%tky
                      %msg = new_message_with_text( severity = if_abap_behv_message=>severity-error
                                                    text     = 'A rejection needs a reason.' )
                      %element-Reason = if_abap_behv=>mk-on ) TO reported-review.
    ENDLOOP.
  ENDMETHOD.

ENDCLASS.
```

La comprobación de la factura va en una segunda validación. En el stack de S/4HANA lee la vista CDS liberada o la API liberada de facturas de proveedor que ofrezca tu versión; búscala en el árbol Released Objects de ABAP Development Tools en vez de fiarte de un nombre leído en un blog, porque lo liberado cambia según edición y versión. En BTP ABAP environment, la misma comprobación llama a la API remota con un service consumption model, y se aplican los límites de consistencia de la sección de CAP.

<aside class="callout warning"><p><strong>No ejecutado.</strong> El código RAP es ilustrativo. Está escrito según la sintaxis de RAP documentada por SAP, pero no se ha activado ni probado en un sistema ABAP para esta guía. Se omiten, por extensión, la projection view, la service definition y el binding, la validación de unicidad y la comprobación de autorización global.</p></aside>

### Qué cambia de verdad

**Límite de la transacción.** En RAP sobre S/4HANA, leer la factura por una vista liberada y grabar la decisión ocurren en el mismo sistema, y la secuencia de grabación de RAP confirma tus datos con los bloqueos de SAP en su sitio. En CAP, y en RAP sobre BTP ABAP environment, la factura vive en otro sitio: tu escritura es atómica, el lado remoto no forma parte de ella.

**Autorización.** CAP expresa los roles en el modelo (`@requires`, `@restrict`) y obtiene usuarios y roles de los servicios de identidad de SAP BTP. RAP usa objetos de autorización ABAP en la implementación de autorizaciones y control de acceso CDS (DCL) para la lectura. On-stack puedes reutilizar los roles ABAP que ya tiene el cliente; side-by-side gestionas además usuarios técnicos o principal propagation hacia el sistema remoto.

**Testing.** Los tests de CAP de arriba se ejecutan en menos de un segundo en un portátil, con un mock de la API remota. El código RAP se prueba con ABAP Unit en un sistema ABAP, usando los frameworks de test doubles de SAP para CDS y RAP para aislar el acceso a base de datos. Los dos se pueden probar; cambian el ciclo de feedback y el entorno que necesitas.

**Ciclo de vida.** RAP on-stack se mueve con los transportes y el calendario de versiones del ERP. CAP y BTP ABAP environment se despliegan a su ritmo, lo que ayuda cuando la extensión cambia a menudo, y te cuesta otro sistema que operar.

## Recomendaciones

- Si la extensión tiene que cambiar datos de negocio de S/4HANA junto con los suyos, y la versión del cliente ofrece las APIs liberadas que necesitas, empieza por RAP on-stack.
- Si la lógica orquesta varios sistemas, sirve a un agente o a una interfaz que combina fuentes, o tiene que salir a su propio ritmo, empieza por CAP, y elige Node.js o Java según el equipo que la va a operar.
- Elige BTP ABAP environment cuando el equipo es ABAP y el ciclo de vida debe ser independiente del ERP. No lo elijas para tener acceso on-stack a los datos: no te lo da.
- Elijas lo que elijas, escribe dónde termina cada transacción y qué pasa si la llamada remota falla después de tu commit. Ese párrafo evita más incidencias que la elección del framework.
- Combinar es habitual y razonable: un servicio RAP pequeño on-stack expone exactamente la operación que necesita el negocio, con las comprobaciones de SAP, y un servicio CAP o un agente en BTP lo llama.

Para entender las restricciones de arquitectura, consulta [SAP Clean Core y extensibilidad](/es/guias/clean-core-restriccion-de-despliegue/) y [el landscape SAP para ingenieros de software](/es/guias/sap-para-ingenieros-de-software/).
