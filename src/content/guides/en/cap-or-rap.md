---
title: CAP or RAP? Choosing where your code lives
description: RAP on S/4HANA, RAP on the SAP BTP ABAP environment, CAP with Node.js or Java. What actually differs, a decision matrix, and one requirement built both ways with tested CAP code.
seoTitle: "SAP CAP vs. RAP: Architecture and Code Examples"
seoDescription: "Compare SAP CAP and RAP across S/4HANA and BTP, with a decision matrix, a tested CAP example and illustrative RAP code."
lang: en
slug: cap-or-rap
translationKey: cap-or-rap
status: published
date: 2026-12-09
updated: 2026-12-10
author: editor
topic: extensions
featured: true
path: engineer
pathOrder: 2
readMinutes: 18
level: intermediate
technologies:
  - "CAP"
  - "RAP"
  - "ABAP Cloud"
  - "CDS"
  - "OData"
prerequisites:
  - "SAP for software engineers, or equivalent experience"
  - "Basic reading knowledge of JavaScript or ABAP"
objectives:
  - "Separate programming model, language, runtime, location, integration and transactions when comparing CAP and RAP"
  - "Choose between RAP on S/4HANA, RAP on SAP BTP, CAP Node.js and CAP Java with a decision matrix"
  - "Read the same requirement implemented in both, and know where the transaction boundary sits in each"
references:
  - { title: "CAP: Getting started", url: "https://cap.cloud.sap/docs/get-started/" }
  - { title: "CAP: Consuming services", url: "https://cap.cloud.sap/docs/guides/using-services" }
  - { title: "CAP Node.js: Transaction management (cds.tx)", url: "https://cap.cloud.sap/docs/node.js/cds-tx" }
  - { title: "CAP Node.js: Outboxing with cds.outboxed", url: "https://cap.cloud.sap/docs/node.js/outbox" }
  - { title: "CAP: CDS-based authorization", url: "https://cap.cloud.sap/docs/guides/security/authorization" }
  - { title: "SAP Community: ABAP RESTful Application Programming Model (RAP)", url: "https://pages.community.sap.com/topics/abap/rap" }
  - { title: "SAP Developers: Get to know the ABAP RESTful Application Programming Model", url: "https://developers.sap.com/tutorials/abap-environment-restful-programming-model" }
  - { title: "SAP Developers: Create a service consumption model (ABAP environment)", url: "https://developers.sap.com/tutorials/abap-environment-create-service-consumption-model" }
  - { title: "SAP Community: ABAP Cloud FAQ", url: "https://pages.community.sap.com/topics/abap/abap-cloud-faq" }
  - { title: "SAP News: Clean core levels A to D (August 2025)", url: "https://news.sap.com/2025/08/extend-sap-s4hana-cloud-right-way-clean-clear/" }
  - { title: "sapfde example: invoice-review (CAP, tested)", url: "https://github.com/labruna289/sapfde/tree/main/examples/invoice-review" }
history:
  - date: 2026-12-10
    note: Rewritten. Separates the six dimensions that get mixed up, corrects claims about transactions, RAP's reach and AI agents, compares four options with a decision matrix, and adds one requirement built in CAP (tested) and RAP (illustrative).
  - date: 2026-12-09
    note: First published.
---

"CAP or RAP" sounds like one question. In practice it bundles six: which programming model, which language, which runtime, where the code runs, how it talks to the business system, and where the transaction ends. Most bad decisions come from answering one of those and assuming the other five follow.

This guide separates them, corrects the generalisations that circulate in projects, compares four concrete options, and then builds the same small requirement twice so you can see the difference in code rather than in slogans.

<aside class="note"><strong>CDS</strong> appears on both sides, but they are different languages. ABAP CDS defines views and behaviour in an ABAP system and is activated by the ABAP compiler. CAP CDS (CDL) is compiled by the CAP compiler into database DDL and service metadata. Syntax looks similar; annotations, types and semantics are not interchangeable.</aside>

## Six things that get mixed up

| Dimension | RAP | CAP |
| --- | --- | --- |
| Programming model | ABAP RESTful Application Programming Model: business objects with CDS data models, behaviour definitions and OData services | SAP Cloud Application Programming Model: CDS models, services and event handlers |
| Language | ABAP for Cloud Development (ABAP Cloud) | JavaScript/TypeScript (Node.js) or Java |
| Runtime | ABAP application server | Node.js or a Java runtime (Spring Boot) |
| Where it runs | On the S/4HANA stack, or in a separate SAP BTP ABAP environment system | Anywhere the runtime runs; for SAP customers, usually SAP BTP (Cloud Foundry or Kyma) |
| Integration architecture | On the S/4HANA stack: local, in-process access to released objects. In the BTP ABAP environment: remote calls, like any side-by-side app | Remote calls to S/4HANA (OData, SOAP, events); local database for its own data |
| Transaction model | ABAP logical unit of work with RAP's save sequence, locks and ETags | ACID transactions on its own database per request; remote calls are separate |

Two of those rows explain most of the confusion. "RAP" is often used as shorthand for "on-stack", but RAP also runs on the SAP BTP ABAP environment, where it is just as side-by-side as CAP. And "CAP" is often used as shorthand for "eventual consistency", when CAP gives you ordinary ACID transactions on its own database; what it cannot give you is a transaction that spans its database and a remote system.

## Common claims, corrected

**"RAP means on-stack."** RAP is available on the SAP BTP ABAP environment and on SAP S/4HANA, both in the cloud and on-premise. On-stack is one deployment option, not a property of RAP.

**"CAP means eventual consistency."** Within its own database, CAP manages ACID transactions for you: every request runs in a root transaction that commits if the handler succeeds and rolls back if it fails. The example below proves it with a test.

**"Distributed transactions are just slower transactions."** They are a different problem. CAP's documentation is explicit that nested transactions to other services are synchronised on commit or rollback, but not as a distributed atomic transaction: one commit can succeed while another fails. The same is true for RAP in the BTP ABAP environment calling S/4HANA over HTTP. Design for it: idempotent remote operations, a reconciliation step, and an outbox for calls that must happen only if your transaction commits.

**"RAP can't consume external services."** It can. In ABAP Cloud you generate a service consumption model from a service's metadata and call it through the generated client proxy, with the connection configured through communication arrangements. Remote calls from RAP have the same consistency limits as remote calls from CAP.

**"CAP makes rollback easier."** CAP makes deployment rollback easier, because a CAP app has its own pipeline and can be redeployed independently of the ERP. Data rollback is not easier: once a remote system has accepted a change, neither CAP nor RAP can undo it with a database rollback. You need a compensating action.

**"You need CAP to build AI agents."** You need APIs the agent can call, with the right authorisation. Those can be standard S/4HANA OData APIs, a RAP service, a CAP service, an integration flow or an MCP server. CAP is a convenient way to wrap several calls into one tool with your own logic and tests, not a prerequisite.

## The four options

**1. RAP on SAP S/4HANA (on-stack, ABAP Cloud).** The code runs next to the data and the business logic. You use released CDS views, released local APIs (including released RAP business object interfaces) and released extension points. Creates and updates can happen in the same logical unit of work as your own data, with SAP's locks and checks. The full ABAP Cloud development model is available in SAP S/4HANA Cloud Public Edition and, from release 2022, in Private Edition and on-premise. The constraints are the customer's release, which APIs are released there, and that your code is transported and upgraded with the ERP.

**2. RAP on the SAP BTP ABAP environment.** Same programming model and language, different place. The system is separate from S/4HANA, so S/4HANA data arrives through remote APIs or events, configured with communication arrangements. You get an independent lifecycle and an ABAP team's tooling, without on-stack access to S/4HANA business objects.

**3. CAP with Node.js.** Fast to start, small services, a large ecosystem. Remote S/4HANA APIs are imported as CDS models and queried with the same query language as local data; CAP translates the queries to OData. Good for orchestration, agent tools, UIs that combine several systems, and teams that already work in JavaScript or TypeScript.

**4. CAP with Java.** The same CDS models and service concepts on Spring Boot. Fits organisations with Java platform teams, existing Java libraries and operational standards. Heavier to start than Node.js; often preferred for long-lived, larger services.

## Decision matrix

The matrix compares typical strengths. It is not a score: a single hard constraint (no BTP subaccount, no ABAP team, an API that is not released) outweighs everything else.

| Criterion | RAP on S/4HANA | RAP on BTP ABAP env. | CAP Node.js | CAP Java |
| --- | --- | --- | --- | --- |
| Proximity to S/4HANA data | Same system | Remote | Remote | Remote |
| Transactions with S/4HANA changes | Same LUW is possible | Separate, per remote call | Separate, per remote call | Separate, per remote call |
| Access to business objects | Released CDS views, RAP BO interfaces, local APIs | Remote APIs and events | Remote APIs and events | Remote APIs and events |
| Depends on released APIs | Yes, on-stack | Yes, remote | Yes, remote | Yes, remote |
| Own extensibility | RAP BO extensibility in ABAP Cloud | Same | CDS extensions, plugins | CDS extensions, plugins |
| Security model | ABAP authorisations, CDS access control (DCL) | Same, plus communication arrangements | CDS annotations (`@requires`, `@restrict`), BTP identity, destinations | Same as Node.js |
| Scaling | Scales with the ERP system | Scales with the ABAP environment | Scales independently | Scales independently |
| Latency to S/4HANA | In-process | Network | Network | Network |
| Operating cost | Inside the ERP's operations | Separate system to run and pay for | BTP runtime, database, connectivity | Same as Node.js, more memory |
| Team skills | ABAP Cloud | ABAP Cloud | JavaScript/TypeScript | Java |
| Deployment cycle | ERP transports and release calendar | Independent of the ERP | Independent, CI/CD | Independent, CI/CD |
| Maintenance | ERP team; upgrades follow S/4HANA | ABAP team; separate upgrades | App team; dependency updates | App team; dependency updates |

## One requirement, built both ways

The requirement, invented for this guide: *Accounts payable wants to review supplier invoices whose amount deviates more than 5% from the purchase order, and record an approve or reject decision. A rejection needs a reason. Only people with a reviewer role can decide. An invoice gets one decision.*

### CAP version (Node.js)

<figure class="flow-fig">
<div class="flow" role="img" aria-label="Reviewer, then a CAP service on SAP BTP with its own database, which reads invoices from the remote invoice API">
<div><strong>Reviewer</strong><span>Fiori elements UI or any OData client</span></div>
<i aria-hidden="true">→</i>
<div data-k="build"><strong>CAP service</strong><span>Exceptions (computed), Reviews, action decide. Own database for decisions.</span></div>
<i aria-hidden="true">→</i>
<div data-k="int"><strong>Invoice API</strong><span>Remote OData, reached through a BTP destination. Read only.</span></div>
</div>
<figcaption>The decision is written in CAP's own database. The invoice stays in the remote system and is only read.</figcaption>
</figure>

The remote API is declared as a CDS model. In a real project you would import the provider's metadata with `cds import`; here it is a small synthetic definition so the example runs anywhere.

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

The application's own data and service:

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

The handler reads remote data with the same query API used for local data, and writes the decision locally:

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

The connection to the remote system is configuration, not code. In production the destination name is resolved by the SAP BTP Destination service:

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

<aside class="callout note"><p><strong>What was run.</strong> This CAP code was executed with Node.js 22, <code>@sap/cds</code> 10.2.2 and SQLite on 10 December 2026. Six tests pass: the exception filter, role check, a valid decision, a rejection without reason, an unknown invoice, and the rollback below. The remote API was a CAP mock, not an SAP system; the destination name and path in the production profile are placeholders. The full project is in the <a href="https://github.com/labruna289/sapfde/tree/main/examples/invoice-review">examples folder on GitHub</a>.</p></aside>

**How the remote queries are executed.** With the mock running as a separate OData server and `DEBUG=remote`, CAP logged the requests it sent. Reading exceptions produced `GET …/Invoices?$select=ID,supplier,poNumber,poAmount,amount,currency,postingDate`, and the existence check in `decide` produced `GET …/Invoices?$top=1&$filter=ID eq '5100000004'`. CAP translated the CQL queries into OData; the deviation filter could not be pushed down, because the remote API has no such field, so it runs in the app after the read. On a large invoice volume that is the first thing to change: filter by posting date or company code in the remote query, or ask the API owner for a server-side filter.

**Where the transaction ends.** The test that matters most sends a second decision for the same invoice. The handler inserts the row, then the uniqueness check fails and the request is rejected. The test then reads the table: only the first decision is there. The insert was rolled back with the request. The remote read in the same handler was never part of that transaction, which is fine here because it does not change anything. If `decide` also had to post something to S/4HANA, that call would be a separate commit; the usual pattern is to write the decision, put the remote call in CAP's persistent outbox so it is sent only after your commit, and make the remote operation idempotent so a retry does not post twice.

### RAP version (ABAP Cloud)

<figure class="flow-fig">
<div class="flow" role="img" aria-label="Reviewer, then a RAP business object in S/4HANA that stores decisions in a custom table and reads invoices through a released CDS view">
<div><strong>Reviewer</strong><span>Fiori elements app from the service binding</span></div>
<i aria-hidden="true">→</i>
<div data-k="build"><strong>RAP business object</strong><span>Managed BO with validations, custom table for decisions</span></div>
<i aria-hidden="true">→</i>
<div data-k="core"><strong>Invoice data</strong><span>On-stack: released CDS view. On BTP ABAP env.: remote API via service consumption model</span></div>
</div>
<figcaption>On the S/4HANA stack the invoice read and the decision write can share one logical unit of work.</figcaption>
</figure>

A managed RAP business object for the decision. The table, view and behaviour definition follow the syntax documented for ABAP Cloud.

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

The invoice check goes in a second validation. On the S/4HANA stack it reads the released CDS view or released API for supplier invoices that your release offers; find it in the Released Objects tree in ABAP Development Tools rather than relying on a name from a blog post, because what is released differs by edition and release. In the BTP ABAP environment the same check calls the remote API through a service consumption model, and the consistency limits from the CAP section apply.

<aside class="callout warning"><p><strong>Not executed.</strong> The RAP code is illustrative. It was written against SAP's documented RAP syntax but has not been activated or tested in an ABAP system for this guide. Projection view, service definition and binding, the uniqueness validation and the global authorization check are left out for length.</p></aside>

### What actually differs

**Transaction boundary.** In RAP on S/4HANA, reading the invoice through a released view and saving the decision happen in the same system, and RAP's save sequence commits your data with SAP's locks in place. In CAP, and in RAP on the BTP ABAP environment, the invoice lives elsewhere: your write is atomic, the remote side is not part of it.

**Authorisation.** CAP expresses roles in the model (`@requires`, `@restrict`) and gets users and roles from SAP BTP's identity services. RAP uses ABAP authorisation objects in the authorization implementation and CDS access control (DCL) for read access. On the stack you can reuse the customer's existing ABAP roles; side by side you also manage technical users or principal propagation to the remote system.

**Testing.** The CAP tests above run in under a second on a laptop with a mock of the remote API. RAP code is tested with ABAP Unit in an ABAP system, using SAP's test double frameworks for CDS and RAP to isolate database access. Both are testable; the feedback loop and the environment you need are different.

**Lifecycle.** RAP on the stack moves with the ERP's transports and release calendar. CAP and the BTP ABAP environment are deployed on their own schedule, which helps when the extension changes often, and costs you another system to operate.

## Recommendations

- If the extension must change S/4HANA business data together with its own data, and the customer's release offers the released APIs you need, start from RAP on the stack.
- If the logic orchestrates several systems, serves an agent or a UI that combines sources, or must ship on its own schedule, start from CAP, and pick Node.js or Java by the team that will run it.
- Choose the BTP ABAP environment when the team is ABAP and the lifecycle must be independent of the ERP. Do not choose it for on-stack data access; it does not give you that.
- Whatever you choose, write down where each transaction ends and what happens when the remote call fails after your commit. That paragraph prevents more incidents than the choice of framework.
- A combination is common and sound: a small RAP service on the stack exposes exactly the operation the business needs, with SAP's checks, and a CAP service or agent on BTP calls it.

For the wider architectural constraints, see [SAP Clean Core and extensibility](/guides/clean-core-deployment-constraint/) and [the SAP landscape for software engineers](/guides/sap-for-software-engineers/).
