---
title: What an SAP Forward Deployed Engineer actually does
description: How the role differs from consultants and architects, the three kinds of FDE roles SAP is hiring for, and what you would ship in your first month.
lang: en
slug: what-an-sap-fde-does
translationKey: what-an-sap-fde-does
status: published
date: 2026-12-09
author: editor
topic: careers
path: consultant
pathOrder: 1
readMinutes: 8
featured: true
leadDiagram: true
level: beginner
technologies:
  - "SAP BTP"
  - "CAP"
  - "S/4HANA APIs"
objectives:
  - "Tell the FDE role apart from consultants and architects"
  - "Recognise the three kinds of FDE roles"
  - "Know what a first month of work looks like"
references:
  - { title: "CAP: Getting started", url: "https://cap.cloud.sap/docs/get-started/" }
  - { title: "SAP: Clean core extensibility white paper", url: "https://www.sap.com/documents/2024/09/20aece06-d87e-0010-bca6-c68f7e60039b.html" }
  - { title: "SAP: Joule Studio, agent builder", url: "https://www.sap.com/products/technology-platform/joule-studio-agent-builder.html" }
history:
  - date: 2026-12-09
    note: First published.
---

<aside class="note"><strong>SAP BTP</strong> is SAP Business Technology Platform, the cloud platform where extensions, integrations and AI services run outside the core ERP.</aside>

A Forward Deployed Engineer sits with the customer, not behind the product. They take a problem that lives in S/4HANA or SuccessFactors data, build the software that solves it on SAP BTP, and stay until it runs in production.

The title comes from software companies that embed engineers with clients. SAP and its partners now hire for it directly, mostly around Business AI.

<div class="landscape" role="img" aria-label="Customer's S/4HANA, then SAP BTP, then the people who use it">
<div><strong>Customer's S/4HANA</strong><span>Read and write through standard APIs and events. No changes to the core.</span></div>
<div class="focus"><strong>SAP BTP</strong><span>The FDE's code lives here: a CAP service, an agent, a Fiori app, a data pipeline.</span></div>
<div><strong>The people who use it</strong><span>Buyers, finance, planners. Whether they use it is how the work is judged.</span></div>
</div>

## Consultant, architect or FDE?

|             | Functional consultant | Solution architect | FDE                 |
| ----------- | --------------------- | ------------------ | ------------------- |
| Delivers    | Configured processes  | A target design    | Running software    |
| Writes code | Rarely                | Sometimes          | Every day           |
| Time frame  | Project phases        | Before the project | Weeks to production |
| Judged on   | Go-live and scope     | Sign-off           | Use and impact      |

## Three kinds of FDE role

SAP's postings fall into three groups. **Data** roles build the pipelines and data products that make SAP data usable for analytics and models. **AI and agent** roles build agents that read and act on business data, then ground and evaluate them. **Application** roles build full-stack extensions on BTP that people use every day.

## What you ship in month one

<aside class="note"><strong>CAP</strong> is the SAP Cloud Application Programming Model, a framework for services and apps on BTP in Node.js or Java.</aside>

Usually a narrow service over a standard S/4HANA API, used by an agent or a Fiori app. With CAP, the first version can be this small:

```cds
using { API_SUPPLIERINVOICE_PROCESS_SRV as s4 } from './external';

service InvoiceService {
  @readonly entity Invoices as projection on s4.A_SupplierInvoice {
    SupplierInvoice, FiscalYear, InvoicingParty, InvoiceGrossAmount
  };
}
```

Most of the first month is not this code. It is getting API access, a sandbox client and the right authorisations. Ask for all three on day one.

<aside class="callout best"><p><strong>Field note.</strong> Book the Basis team's time in week one. They own the authorisations, and their calendar fills first.</p></aside>

## Is it for you?

If you like owning an outcome from start to finish, and you can explain a posting run to a finance lead in the morning and a vector index to an engineer after lunch, probably yes. The next guide in this path is a 90-day plan for making the move.
