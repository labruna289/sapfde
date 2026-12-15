---
title: Queries analíticas con ABAP CDS
description: "Cómo encajan dimensiones, cubos y queries analíticas en ABAP CDS, con un ejemplo sobre tablas sintéticas: el cubo, la query como projection view transitoria, el control de acceso y cómo se consume."
lang: es
slug: queries-analiticas-cds
translationKey: cds-analytical-queries
status: published
date: 2026-12-15
author: editor
topic: data
readMinutes: 14
level: intermediate
technologies:
  - "ABAP CDS"
  - "ABAP Cloud"
  - "SAP Analytics Cloud"
prerequisites:
  - "SAP para ingenieros de software, o experiencia equivalente"
  - "Saber leer view entities de ABAP CDS"
objectives:
  - "Explicar las capas de dimensión, cubo y query de un modelo analítico CDS"
  - "Escribir un cubo y una query analítica como projection view transitoria"
  - "Saber dónde va el control de acceso y cómo se consume la query"
references:
  - { title: "SAP Learning: el papel de una CDS analytical projection view", url: "https://learning.sap.com/courses/developing-analytical-models-with-cds-based-analytical-projection-views/describing-the-role-of-a-cds-analytical-projection-view" }
  - { title: "SAP Learning: crear una query analítica sencilla", url: "https://learning.sap.com/courses/developing-analytical-models-with-cds-based-analytical-projection-views/creating-your-first-analytical-query" }
  - { title: "SAP Learning: trabajar con cube views", url: "https://learning.sap.com/courses/developing-analytical-models-with-cds-based-analytical-projection-views/working-with-cube-views" }
  - { title: "SAP Developers: desarrollar y consumir queries en SAP Analytics Cloud", url: "https://developers.sap.com/tutorials/abap-environment-analytics.html" }
  - { title: "SAP Community: CDS projection views in ABAP CDS, what's your flavor?", url: "https://blogs.sap.com/2022/07/04/cds-projection-views-in-abap-cds-whats-your-flavor/" }
history:
  - date: 2026-12-10
    note: Primer borrador.
---

S/4HANA puede responder muchas preguntas analíticas directamente sobre sus datos transaccionales, sin copiarlos antes a un data warehouse. El mecanismo es una pila de vistas ABAP CDS con anotaciones analíticas: las dimensiones describen datos maestros, un cubo describe hechos y medidas, y una query analítica encima describe lo que muestra un informe. Esta guía monta esa pila sobre tablas sintéticas.

<aside class="callout warning"><p><strong>Código ilustrativo.</strong> El CDS de abajo sigue la sintaxis del material de formación y el tutorial de SAP para analytical projection views, pero no se ha activado en un sistema ABAP para esta guía. Las tablas y los nombres son inventados. Utiliza un SAP BTP ABAP environment con licencia adecuada o un sistema de desarrollo que soporte analytical projection views. No se incluyen las definiciones de tablas ni el DCL. Comprueba sintaxis, activación, autorización y resultados en tu versión antes de utilizar el ejemplo.</p></aside>

## Las tres capas

<figure class="flow-fig">
<div class="flow" role="img" aria-label="Vistas de dimensión y una vista de cubo alimentan una query analítica, que consume SAP Analytics Cloud u otros clientes analíticos">
<div data-k="data"><strong>Dimensiones</strong><span>Datos maestros: proveedor, material, sociedad. Claves, textos, jerarquías</span></div>
<i aria-hidden="true">→</i>
<div data-k="data"><strong>Cubo</strong><span>Hechos con medidas y asociaciones a las dimensiones. Lleva el control de acceso</span></div>
<i aria-hidden="true">→</i>
<div data-k="data"><strong>Query analítica</strong><span>Proyección transitoria sobre el cubo: ejes, filtros, cálculos</span></div>
<i aria-hidden="true">→</i>
<div><strong>Clientes</strong><span>SAP Analytics Cloud, apps analíticas Fiori, otros clientes InA</span></div>
</div>
<figcaption>La query es la cima de la pila y siempre se construye sobre un cubo.</figcaption>
</figure>

- Una vista de **dimensión** (`@Analytics.dataCategory: #DIMENSION`) describe un tipo de dato maestro con una clave representativa y textos.
- Una vista de **cubo** (`@Analytics.dataCategory: #CUBE`) contiene los hechos: una fila por posición, con medidas que saben cómo agregarse y asociaciones a las dimensiones.
- Una **query analítica** es una CDS analytical projection view: `define transient view entity … provider contract analytical_query as projection on <cubo>`. Decide qué campos van en filas y columnas, qué filtros se aplican y qué medidas calculadas existen.

Esta guía utiliza el patrón moderno de analytical projection view. Los sistemas existentes también pueden contener queries definidas con `@Analytics.query: true`; consulta la documentación de tu versión antes de migrarlas.

## Los datos sintéticos

Dos tablas propias, inventadas para esta guía: proveedores (`zsupplier`: `supplier_id`, `supplier_name`, `country`) y posiciones de pedido (`zpo_item`: `po_id`, `po_item`, `supplier_id`, `order_date`, `currency`, `net_amount`). En un S/4HANA real construirías sobre vistas CDS liberadas de compras en vez de sobre tablas; búscalas en el árbol Released Objects de ADT para tu versión.

## Una dimensión

```abap-cds
@AccessControl.authorizationCheck: #NOT_REQUIRED
@EndUserText.label: 'Supplier'
@Analytics.dataCategory: #DIMENSION
@ObjectModel.representativeKey: 'SupplierId'
define view entity ZI_SupplierDim
  as select from zsupplier
{
      @ObjectModel.text.element: ['SupplierName']
  key supplier_id   as SupplierId,
      @Semantics.text: true
      supplier_name as SupplierName,
      country       as Country
}
```

La clave representativa indica al motor analítico qué campo identifica a un proveedor; el elemento de texto, qué mostrar junto a la clave.

## El cubo

```abap-cds
@AccessControl.authorizationCheck: #CHECK
@EndUserText.label: 'Purchase spend'
@Analytics.dataCategory: #CUBE
define view entity ZI_PurchaseSpendCube
  as select from zpo_item
  association [0..1] to ZI_SupplierDim as _Supplier
    on $projection.SupplierId = _Supplier.SupplierId
{
  key po_id      as PurchaseOrder,
  key po_item    as PurchaseOrderItem,
      @ObjectModel.foreignKey.association: '_Supplier'
      supplier_id as SupplierId,
      _Supplier.Country as SupplierCountry,
      order_date  as OrderDate,
      currency    as Currency,
      @Semantics.amount.currencyCode: 'Currency'
      @Aggregation.default: #SUM
      net_amount  as NetAmount,
      @Aggregation.default: #SUM
      cast( 1 as abap.int4 ) as NumberOfItems,
      _Supplier
}
```

- **Las medidas** llevan `@Aggregation.default`. `NumberOfItems` es el patrón habitual para contar filas: una constante 1 que se suma.
- **Los importes** referencian su campo de moneda. Mantén la moneda en el análisis y utiliza conversión explícita cuando necesites un total comparable entre monedas; la anotación no convierte importes por sí sola.
- **La asociación de clave externa** enlaza `SupplierId` con la dimensión, para que la query pueda mostrar nombres de proveedor. `SupplierCountry` se lee a través de la asociación en el cubo, así que todas las queries sobre él pueden usarlo.
- **El control de acceso** se comprueba aquí (`#CHECK`): el material de SAP dice que lo que hay que proteger es el cubo, no la query. Define un rol DCL sobre el cubo utilizando un campo de autorización realmente expuesto. Este modelo sintético no incluye sociedad ni organización de compras; amplíalo antes de aplicar esas restricciones. El ejemplo no incluye una implementación DCL.

## La query

```abap-cds
@EndUserText.label: 'Spend by supplier'
@AccessControl.authorizationCheck: #NOT_ALLOWED
define transient view entity ZC_SpendBySupplier
  provider contract analytical_query
  as projection on ZI_PurchaseSpendCube
{
  @AnalyticsDetails.query.axis: #ROWS
  SupplierId,
  @AnalyticsDetails.query.axis: #ROWS
  SupplierCountry,
  @AnalyticsDetails.query.axis: #ROWS
  Currency,
  NetAmount,
  NumberOfItems
}
```

- **`transient`** significa que solo existe un objeto de runtime en el servidor ABAP; no se crea ninguna vista SQL en la base de datos. Por eso tampoco puedes leer una query analítica con ABAP SQL: la evalúa el motor analítico.
- **`#NOT_ALLOWED`** en la query sigue los ejemplos de SAP: la query no lleva control de acceso propio; se aplica el del cubo.
- **Los ejes** colocan las características en filas o columnas. Las medidas van a columnas por defecto.

A partir de aquí puedes añadir filtros, medidas restringidas (el gasto de un año, por ejemplo), medidas calculadas y conversión de moneda; el learning journey de SAP explica cada una con ejemplos.

## Consumir la query

En el tutorial de SAP para BTP ABAP environment, la query se expone con una service definition y un service binding de tipo **InA - UI**, se pone a disposición con una IAM app y un business catalog, y SAP Analytics Cloud la consume con una live connection configurada con el communication scenario `SAP_COM_0065`. En ADT puedes revisar los resultados antes con **Open with → Data Preview** sobre la query.

En S/4HANA, la misma query también está disponible para apps analíticas Fiori y otros clientes analíticos. Qué clientes y qué configuración aplican depende de la edición y la versión.

## Notas de diseño

- **Un cubo, varias queries.** Modela los hechos una vez, al nivel de detalle útil más bajo, y construye una query por pregunta.
- **Protege el cubo.** Quien pueda ver una query solo debe ver las filas que permite el control de acceso del cubo.
- **Mide el rendimiento con volúmenes reales.** El motor delega casi todo en SAP HANA, pero las asociaciones, los campos calculados y la conversión de moneda tienen coste. Prueba con volúmenes parecidos a producción antes de la puesta en marcha.
- **Primero las vistas liberadas.** En S/4HANA, construye los cubos sobre vistas CDS liberadas cuando existan, no sobre tablas; así el modelo aguanta las actualizaciones.
