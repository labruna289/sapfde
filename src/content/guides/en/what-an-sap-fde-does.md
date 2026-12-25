---
title: What Does a SAP Forward Deployed Engineer Actually Do?
seoTitle: "What Does an SAP FDE Do? Skills and a Worked Example"
description: Learn what a SAP Forward Deployed Engineer does, how the role differs from consultants and architects, and which technical skills matter most.
lang: en
slug: what-an-sap-fde-does
translationKey: what-an-sap-fde-does
status: published
date: 2026-12-09
updated: 2026-12-15
author: editor
topic: careers
path: consultant
pathOrder: 1
readMinutes: 15
featured: true
leadDiagram: true
level: beginner
about:
  - "SAP Forward Deployed Engineer"
  - "Forward Deployed Engineering"
technologies:
  - "SAP BTP"
  - "CAP"
  - "S/4HANA APIs"
  - "SAP AI Core"
objectives:
  - "Describe the FDE role from what SAP's postings actually ask for, without a rigid definition"
  - "Follow an engagement from discovery to handover and know what each step produces"
  - "See how a CAP service is configured to read a remote S/4HANA API and what requests it sends"
references:
  - { title: "SAP News: New Industry AI portfolio (17 August 2026)", url: "https://news.sap.com/2026/08/new-industry-ai-portfolio-sap-tackles-challenges-enterprises-face/" }
  - { title: "SAP News: Industry AI and forward-deployed engineering (13 October 2026)", url: "https://news.sap.com/2026/10/industry-ai-deep-industry-knowledge-fde-measurable-value/" }
  - { title: "SAP Careers: Forward Deployed AI Engineer Expert / Senior (Munich)", url: "https://jobs.sap.com/job/Garching-bei-M%C3%BCnchen-%28Munich%29-Forward-Deployed-AI-Engineer-Expert-Senior-%28fmd%29-85748/1421700833/" }
  - { title: "SAP Careers: Forward Deployed Data Engineering Expert (Bangalore)", url: "https://jobs.sap.com/job/Bangalore-Forward-Deployed-Data-Engineering-Expert-KA-560066/1398931533/" }
  - { title: "SAP Careers: Forward Deployed Application/ML Engineering Expert (Bangalore)", url: "https://jobs.sap.com/job/Bangalore-Forward-Deployed-ApplicationML-Engineering-Expert-KA-560066/1398927533/" }
  - { title: "SAP Business Accelerator Hub: Supplier Invoice (API_SUPPLIERINVOICE_PROCESS_SRV)", url: "https://api.sap.com/api/API_SUPPLIERINVOICE_PROCESS_SRV/overview" }
  - { title: "CAP: Consuming services", url: "https://cap.cloud.sap/docs/guides/using-services" }
  - { title: "CAP: CDS-based authorization", url: "https://cap.cloud.sap/docs/guides/security/authorization" }
  - { title: "sapfde example: invoice-review (CAP, tested)", url: "https://github.com/labruna289/sapfde/tree/main/examples/invoice-review" }
history:
  - date: 2026-12-15
    note: Added official SAP sources on Industry AI and the FDE model.
  - date: 2026-12-10
    note: Rewritten. Removes the fixed role table and the "three kinds" claim, describes the role from SAP's postings, adds the engagement from discovery to handover and a synthetic case with remote API configuration.
  - date: 2026-12-09
    note: First published.
---

<aside class="note"><strong>SAP BTP</strong> is SAP Business Technology Platform, SAP's cloud platform for extensions, integrations, data and AI services that run outside the core ERP.</aside>

A Forward Deployed Engineer works inside a customer's problem and ships software that solves it. The customer usually runs SAP; the problem usually involves SAP data or processes; the software has to run in production and be used. Beyond that, the role varies a lot by employer, team and engagement, and it is better described by what people in it do than by a definition.

<div class="landscape" role="img" aria-label="Customer's SAP systems, then the solution the FDE builds, then the people who use it">
<div><strong>Customer's SAP systems</strong><span>S/4HANA, SuccessFactors, Ariba, BW. Read and changed through APIs, events and released extension points.</span></div>
<div class="focus"><strong>What the FDE builds</strong><span>Often on SAP BTP: a CAP service, an agent, a data pipeline, a Fiori app. Sometimes on a hyperscaler, Kubernetes or in the ABAP stack.</span></div>
<div><strong>The people who use it</strong><span>Buyers, finance, planners, other systems. Whether it gets used is how the work is judged.</span></div>
</div>

In [August 2026](https://news.sap.com/2026/08/new-industry-ai-portfolio-sap-tackles-challenges-enterprises-face/), SAP described a dedicated FDE workforce within its Industry AI offering. In [October](https://news.sap.com/2026/10/industry-ai-deep-industry-knowledge-fde-measurable-value/), SAP explained how teams develop solutions with customers and turn successful approaches into reusable capabilities. This describes SAP's strategy, not a universal definition of every FDE role.

Our [guide to SAP’s FDE program](/guides/sap-fde-program/) explains how SAP’s own teams work with customers and where partners fit in.

## What SAP's postings ask for

The most useful source is SAP's own careers site. In December 2026 it listed, among others, a Forward Deployed AI Engineer Expert / Senior in Munich, a Forward Deployed Data Engineering Expert and a Forward Deployed Application/ML Engineering Expert in Bangalore, and a Forward Deployed AI Engineer (Agent Engineering) in Palo Alto. Partners such as Capgemini advertise FDE roles too.

Read side by side, the postings share a pattern:

- **Customer-facing and hands-on at once.** The Munich posting makes the engineer the main technical adviser for customer executives and architects, and also expects them to architect and build.
- **Broader than BTP.** It names SAP AI Core, SAP BTP, Joule, Kubernetes, hyperscalers and enterprise integration services. A data posting in New York asks for SQL, Python and Spark pipelines, Docker, Kubernetes and CI/CD, with SAP Datasphere, HANA Cloud and Integration Suite as a plus.
- **Production, not demos.** The agent-engineering posting talks about production-grade agent systems handling real business processes.
- **Feedback into the product.** Senior postings ask the engineer to bring what they learn at customers back to SAP's product teams.

The words "data", "AI", "agent" and "application" appear in job titles, and it is tempting to sort roles into those buckets. Treat that as a reading of titles, not an official taxonomy: SAP does not publish one, titles change, and most engagements need a bit of each.

## How it differs from neighbouring roles

The differences are in emphasis, not in who is allowed to do what. Functional consultants increasingly write code, scripts and CDS; architects stay involved during build and operation; many FDEs configure as much as they program.

- A **functional consultant** owns how a business process works in the SAP product: configuration, process design, testing with users. An FDE needs that knowledge but is accountable for a piece of running software.
- A **solution architect** owns the shape of the landscape and the decisions that are expensive to change. An FDE makes architecture decisions too, usually smaller and closer to the code, and lives with their consequences in production.
- A **software engineer** at a product company builds for many customers at once. An FDE builds for one, in that customer's systems, with that customer's constraints, and often generalises the result afterwards.

## How an engagement runs

The phases overlap and repeat, but each one produces something you can point to.

| Phase | What you do | What it produces |
| --- | --- | --- |
| Discovery | Sit with the people who do the work; trace the process in the system; look at real volumes | A problem statement with a baseline and the data it needs |
| Business problem | Agree what "better" means and who decides | A success measure, an owner and a stop criterion |
| Architecture | Choose where the code runs and what it calls; check which APIs are released and licensed | A one-page design with the transaction and security boundaries drawn |
| Prototype | Build the narrowest useful slice, against a mock or sandbox | Something users can react to in days, not months |
| Implementation | Turn the slice into a service with tests | Code in the customer's repository, reviewed |
| Integration | Connect to the real systems through destinations and communication arrangements | Working calls with technical users or principal propagation |
| Security | Roles, data access, secrets, logging of personal data | Role collections, an authorisation concept the customer's security team accepts |
| Testing | Unit, integration and user acceptance; failure cases first | Tests that run in the pipeline, an acceptance record |
| Deployment | Pipelines, environments, transport or release process | A repeatable deployment the customer can run without you |
| Observability | Logs, metrics, alerts, a way to trace one request | A dashboard and an alert someone is on call for |
| Handover | Runbook, ownership, training | A team that can operate and change it |
| Impact | Measure against the baseline from discovery | A result you can state honestly, including what did not improve |

## A synthetic case: invoice exceptions

Everything in this case is invented for the guide: the company, the numbers and the configuration.

**Discovery.** Accounts payable at a mid-sized manufacturer reviews supplier invoices that do not match their purchase orders. Reviewers export a list from S/4HANA every morning, compare it with the order in a spreadsheet, and email the buyer. Decisions are not recorded anywhere, so audit questions take days to answer.

**Business problem.** The finance lead agrees on two measures: the share of exceptions with a recorded decision, and the time from invoice posting to decision. The current values are measured for four weeks before anything is built. The stop criterion: if reviewers do not use the tool after the pilot month, it is switched off.

**Architecture.** Invoices stay in S/4HANA and are read through the standard Supplier Invoice API. Decisions are new data owned by the review process, so they live in a small CAP service on SAP BTP with its own database. Nothing is written back to S/4HANA in the first version, which keeps the transaction boundary simple: one local write per decision.

<aside class="note"><strong>Communication arrangement</strong> is the S/4HANA Cloud configuration that exposes a set of APIs to an external system with a technical user. In S/4HANA Cloud Public Edition the Supplier Invoice API belongs to the communication scenario SAP_COM_0057.</aside>

**Integration.** The API's metadata is downloaded from the SAP Business Accelerator Hub and imported:

```bash
cds import API_SUPPLIERINVOICE_PROCESS_SRV.edmx --as cds
```

That generates a CDS model of the remote service under `srv/external/` and adds an entry to `package.json`. The production profile points it at a BTP destination, created by the customer's BTP administrator with the technical user from the communication arrangement:

```json
"cds": {
  "requires": {
    "API_SUPPLIERINVOICE_PROCESS_SRV": {
      "kind": "odata-v2",
      "model": "srv/external/API_SUPPLIERINVOICE_PROCESS_SRV",
      "[production]": {
        "credentials": { "destination": "S4_SUPPLIER_INVOICE", "path": "/sap/opu/odata/sap/API_SUPPLIERINVOICE_PROCESS_SRV" }
      }
    }
  }
}
```

The service code queries the remote entity with the same query language as local data. CAP turns the query into an OData request with `$select`, `$filter` and `$top`, sends it through the destination, and maps the response back to plain objects:

```js
const s4 = await cds.connect.to('API_SUPPLIERINVOICE_PROCESS_SRV')
const { A_SupplierInvoice } = s4.entities
const invoices = await s4.run(
  SELECT.from(A_SupplierInvoice)
    .columns('SupplierInvoice', 'FiscalYear', 'InvoicingParty', 'InvoiceGrossAmount', 'DocumentCurrency')
    .where({ FiscalYear: '2026', CompanyCode: '1010' })
    .limit(200)
)
```

<aside class="callout warning"><p><strong>Partly executed.</strong> The query pattern, the translation to OData and the local transaction were executed in the <a href="https://github.com/labruna289/sapfde/tree/main/examples/invoice-review">invoice-review example</a>, against a synthetic OData V4 mock (6 tests pass). The snippets above, which use the real Supplier Invoice API (OData V2), were not run against an S/4HANA system: the destination name, company code and field list are illustrative, and you should check the entity's fields on the Business Accelerator Hub for your release.</p></aside>

**Prototype and implementation.** The first slice is a list of exceptions with a decide button, built with a mock of the API and synthetic invoices so reviewers can try it in the first week. The service and its tests are walked through in [CAP or RAP?](/guides/cap-or-rap/).

**Security.** Only people with a Reviewer role can record decisions; everyone authenticated can read. In CAP that is two annotations (`@requires: 'authenticated-user'` on the service, `@requires: 'Reviewer'` on the action), mapped to a role collection in BTP that the customer's identity team assigns. The technical user in the communication arrangement can read invoices and nothing else.

**Testing and deployment.** Tests run against the mock in the pipeline; an integration test runs against the customer's quality system before each release. Deployment uses the customer's BTP pipeline, not the FDE's laptop.

**Observability.** Each decision logs the invoice number and the reviewer's user ID; failed calls to the API are counted and alert after a threshold the operations team chooses. The first question in production is almost always "why is this invoice missing?", so log enough to answer it.

**Handover and impact.** The customer's BTP team gets a runbook: how to deploy, how to rotate the technical user's credentials, what each alert means. After the pilot month, the two measures from discovery are compared with the baseline and reported as they are, including any that did not move.

<aside class="callout best"><p><strong>Do this on day one.</strong> Ask for API access in a sandbox or quality system, the communication arrangement or destination, and the roles you will need. These requests go through other teams' calendars, and the code is rarely what holds up week one.</p></aside>

## Is it for you?

If you like owning an outcome from start to finish, are comfortable explaining a posting run to a finance lead and a retry policy to an engineer on the same day, and would rather see software used than specified, it is worth trying.

[Choose an SAP FDE reading path](/#paths) for consultants, software engineers or hiring managers. The consultant path continues with a 90-day learning plan and portfolio projects.
