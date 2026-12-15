---
title: Analytical queries with ABAP CDS
description: "How dimensions, cubes and analytical queries fit together in ABAP CDS, with a worked example on synthetic tables: the cube, the query as a transient projection view, access control and how to consume it."
lang: en
slug: cds-analytical-queries
translationKey: cds-analytical-queries
status: published
date: 2026-12-15
author: editor
topic: data
readMinutes: 13
level: intermediate
technologies:
  - "ABAP CDS"
  - "ABAP Cloud"
  - "SAP Analytics Cloud"
prerequisites:
  - "SAP for software engineers, or equivalent experience"
  - "Reading knowledge of ABAP CDS view entities"
objectives:
  - "Explain the dimension, cube and query layers of an analytical CDS model"
  - "Write a cube and an analytical query as a transient projection view"
  - "Know where access control belongs and how the query is consumed"
references:
  - { title: "SAP Learning: Describing the role of a CDS analytical projection view", url: "https://learning.sap.com/courses/developing-analytical-models-with-cds-based-analytical-projection-views/describing-the-role-of-a-cds-analytical-projection-view" }
  - { title: "SAP Learning: Creating a simple analytical query", url: "https://learning.sap.com/courses/developing-analytical-models-with-cds-based-analytical-projection-views/creating-your-first-analytical-query" }
  - { title: "SAP Learning: Working with cube views", url: "https://learning.sap.com/courses/developing-analytical-models-with-cds-based-analytical-projection-views/working-with-cube-views" }
  - { title: "SAP Developers: Develop and consume queries on SAP Analytics Cloud", url: "https://developers.sap.com/tutorials/abap-environment-analytics.html" }
  - { title: "SAP Community: CDS projection views in ABAP CDS, what's your flavor?", url: "https://blogs.sap.com/2022/07/04/cds-projection-views-in-abap-cds-whats-your-flavor/" }
history:
  - date: 2026-12-10
    note: First draft.
---

S/4HANA can answer many analytical questions directly on its transactional data, without copying it to a warehouse first. The mechanism is a stack of ABAP CDS views with analytical annotations: dimensions describe master data, a cube describes facts and measures, and an analytical query on top describes what a report shows. This guide builds that stack on synthetic tables.

<aside class="callout warning"><p><strong>Illustrative code.</strong> The CDS below follows the syntax in SAP's learning material and tutorial for analytical projection views, but it was not activated in an ABAP system for this guide. The tables and names are invented. Use a suitable licensed SAP BTP ABAP environment or development system with analytical projection view support. The table definitions and DCL are not included. Verify syntax, activation, authorisation and results in your release before relying on the example.</p></aside>

## The three layers

<figure class="flow-fig">
<div class="flow" role="img" aria-label="Dimension views and a cube view feed an analytical query, which is consumed by SAP Analytics Cloud or other analytical clients">
<div data-k="data"><strong>Dimensions</strong><span>Master data: supplier, material, company code. Keys, texts, hierarchies</span></div>
<i aria-hidden="true">→</i>
<div data-k="data"><strong>Cube</strong><span>Facts with measures and associations to dimensions. Carries access control</span></div>
<i aria-hidden="true">→</i>
<div data-k="data"><strong>Analytical query</strong><span>Transient projection on the cube: axes, filters, calculations</span></div>
<i aria-hidden="true">→</i>
<div><strong>Clients</strong><span>SAP Analytics Cloud, Fiori analytical apps, other InA clients</span></div>
</div>
<figcaption>The query is the top of the stack and is always built on a cube.</figcaption>
</figure>

- A **dimension** view (`@Analytics.dataCategory: #DIMENSION`) describes one kind of master data with a representative key and texts.
- A **cube** view (`@Analytics.dataCategory: #CUBE`) holds the facts: one row per item, with measures that know how to aggregate and associations to the dimensions.
- An **analytical query** is a CDS analytical projection view: `define transient view entity … provider contract analytical_query as projection on <cube>`. It decides which fields go on rows and columns, which filters apply and which calculated measures exist.

This tutorial covers the modern analytical projection view pattern. Existing systems may also contain queries defined using `@Analytics.query: true`; consult the documentation for your release before migrating them.

## The synthetic data

Two custom tables, invented for this guide: suppliers (`zsupplier`: `supplier_id`, `supplier_name`, `country`) and purchase order items (`zpo_item`: `po_id`, `po_item`, `supplier_id`, `order_date`, `currency`, `net_amount`). In a real S/4HANA system you would build on released CDS views for purchasing instead of tables; find them in ADT's Released Objects tree for your release.

## A dimension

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

The representative key tells the analytical engine which field identifies a supplier; the text element tells it what to display next to the key.

## The cube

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

- **Measures** carry `@Aggregation.default`. `NumberOfItems` is the common pattern for counting rows: a constant 1, summed.
- **Amounts** reference their currency field. Keep currency in the analysis and use explicit currency conversion when a comparable total across currencies is required; the annotation alone does not perform conversion.
- **The foreign key association** links `SupplierId` to the dimension, so the query can show supplier names. `SupplierCountry` is read through the association in the cube, so every query on it can use it.
- **Access control** is checked here (`#CHECK`): SAP's learning material says it is the cube that must be protected, not the query. Define a DCL role on the cube using an actual exposed authorisation-relevant field. This synthetic model does not include company code or purchasing organisation; extend it before applying those restrictions. The example does not include a DCL implementation.

## The query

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

- **`transient`** means only a runtime object exists on the ABAP server; no SQL view is created in the database. That is also why you cannot read an analytical query with ABAP SQL: it is evaluated by the analytical engine.
- **`#NOT_ALLOWED`** on the query follows SAP's examples: the query does not carry its own access control; the cube's applies.
- **Axes** place characteristics on rows or columns. Measures go to columns by default.

From here you can add filters, restricted measures (spend for one year, for example), calculated measures and currency conversion; SAP's learning journey covers each with examples.

## Consuming the query

In SAP's tutorial for the BTP ABAP environment, the query is exposed through a service definition and a service binding of type **InA - UI**, made available through an IAM app and a business catalog, and consumed by SAP Analytics Cloud through a live connection set up with the communication scenario `SAP_COM_0065`. In ADT you can check results first with **Open with → Data Preview** on the query.

In S/4HANA, the same query is also available to Fiori analytical apps and other analytical clients. Which clients and which setup apply depends on the edition and release.

## Design notes

- **One cube, several queries.** Model the facts once, at the lowest useful granularity, and build queries for each question.
- **Protect the cube.** Users who can see a query should see only the rows the cube's access control allows.
- **Measure performance on real volumes.** The engine pushes most work to SAP HANA, but associations, calculated fields and currency conversion all have costs. Test with production-like volumes before go-live.
- **Released views first.** On S/4HANA, build cubes on released CDS views where they exist instead of tables; that keeps the model upgrade-stable.
