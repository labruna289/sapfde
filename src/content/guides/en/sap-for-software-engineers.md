---
title: SAP for software engineers
description: The ideas you need before your first SAP project, explained for people who already build software. ERP generations and editions, HANA, the data dictionary and CDS, business objects, OData, RFC and BAPIs, BTP, security, landscapes and transports, with a first API call.
seoTitle: "SAP for Software Engineers: A Practical Guide"
seoDescription: "Learn SAP essentials for software engineers: S/4HANA, ABAP CDS, APIs, BTP, authorisation, transports and a first illustrative API call."
lang: en
slug: sap-for-software-engineers
translationKey: sap-for-software-engineers
status: published
date: 2026-12-09
updated: 2026-12-10
author: editor
topic: integration
path: engineer
pathOrder: 1
readMinutes: 16
level: beginner
technologies:
  - "S/4HANA"
  - "OData"
  - "ABAP CDS"
  - "SAP BTP"
prerequisites:
  - "Experience building web services"
objectives:
  - "Map SAP's vocabulary to concepts you already know"
  - "Choose between a table, an API and a semantic view to read SAP data"
  - "Make a first API call and know how changes reach production"
references:
  - { title: "SAP Business Accelerator Hub: Business Partner (A2X) API", url: "https://api.sap.com/api/API_BUSINESS_PARTNER" }
  - { title: "SAP Developers: Get the Business Partner API and extend an application", url: "https://developers.sap.com/tutorials/remote-service-extend" }
  - { title: "CAP: Consuming services (remote and S/4HANA APIs)", url: "https://cap.cloud.sap/docs/guides/using-services" }
  - { title: "SAP Community: ABAP Cloud FAQ", url: "https://pages.community.sap.com/topics/abap/abap-cloud-faq" }
  - { title: "SAP Help: Three-system landscape (development, quality assurance, production)", url: "https://help.sap.com/SAPhelp_nw73/helpdata/en/de/6b0d84f34d11d3a6510000e835363f/content.htm" }
  - { title: "SAP Support: Change and Transport System", url: "https://support.sap.com/en/tools/software-logistics-tools/change-and-transport-system.html" }
  - { title: "SAP News: Clean core levels A to D (August 2025)", url: "https://news.sap.com/2025/08/extend-sap-s4hana-cloud-right-way-clean-clear/" }
history:
  - date: 2026-12-10
    note: Expanded. Adds ECC and S/4HANA, editions, HANA, the ABAP Dictionary and CDS, OData V2 and V4, RFC and BAPIs, authentication and authorisation, transactional versus analytical use, a first API call, and when to use a table, an API or a semantic view.
  - date: 2026-12-09
    note: First published.
---

If you have built web services, SAP will feel familiar and strange at once. Most of the strangeness comes from a handful of ideas that SAP people use without explaining. This guide maps them to things you already know, then shows a first API call.

## The system is organised around business processes

S/4HANA is SAP's ERP. It runs a company's core processes, and people talk about them by name: **order to cash** (selling and getting paid), **procure to pay** (buying and paying suppliers), **record to report** (accounting and closing the books). When a customer describes a problem, first ask which process it lives in. It is the equivalent of asking which bounded context a bug belongs to.

## ECC and S/4HANA

**SAP ECC** is the previous generation of SAP's ERP, still run by many companies. It works on several databases and has decades of custom code around it. **SAP S/4HANA** is the current generation. It runs only on SAP HANA, simplifies the data model in several areas and is where SAP's new features, APIs and extension models go. Many projects you join are part of a move from one to the other, so expect to hear both names, and expect custom code written for ECC.

## Cloud, private cloud and on-premise

S/4HANA comes in different editions, and they change what you are allowed to do:

| Edition | Who runs it | What it means for you |
| --- | --- | --- |
| SAP S/4HANA Cloud Public Edition | SAP, shared software for many customers | Frequent upgrades; extensions only through released APIs, key-user tools and ABAP Cloud |
| SAP S/4HANA Cloud Private Edition | SAP or a provider, one system per customer | More freedom, including classic ABAP; upgrades planned with the customer |
| SAP S/4HANA on-premise | The customer or their provider | Most freedom and most responsibility; upgrade timing is the customer's |

Ask which edition and release you are working on before anything else. It decides which APIs exist and which extension techniques are allowed. The [clean core guide](/guides/clean-core-deployment-constraint/) explains the rules.

## SAP HANA

**SAP HANA** is SAP's in-memory, column-oriented database. For you it means two things: S/4HANA can run analytical queries on the same data it uses for transactions, and performance work happens in the database, close to the data, rather than in loops in the application code.

## Business objects, the dictionary and CDS

<aside class="note"><strong>ABAP Dictionary</strong> is the ABAP system's central catalogue of tables, data types and structures. Think of it as the schema registry and migrations of the ABAP world.</aside>

Underneath, data lives in database tables defined in the **ABAP Dictionary**. You should almost never read or write those tables directly from outside. Instead, SAP layers meaning on top:

- **Business objects** such as sales order, supplier invoice, business partner or material. Each has rules about how it is created and changed: think of them as aggregates with invariants.
- **ABAP CDS views** describe data models in a declarative language: joins, associations, calculated fields, annotations for UI and analytics, and access control. They are the closest thing to a semantic layer inside the system. Many are released for use by customers and partners.
- **Released APIs**: OData services, events and ABAP interfaces that SAP promises to keep stable across upgrades.

<aside class="note"><strong>Released</strong> means SAP gives a stability contract for a use of the object. Unreleased objects can change without notice in an upgrade.</aside>

## OLTP and analytics

S/4HANA is a transactional system first: it records orders, postings and stock movements. It also serves operational analytics through analytical CDS models. Heavy, historical or cross-system analytics usually move to a separate platform such as SAP BW/4HANA, SAP Datasphere or SAP Business Data Cloud, so they do not compete with transactions. When someone asks for "a report", ask whether it is about today's operations or about trends over years.

## How you talk to it

- **OData** is SAP's main HTTP API protocol. Many older released APIs use **OData V2**; newer ones increasingly use **OData V4**. Both give you entity sets, `$filter`, `$select`, `$expand` and paging, with different payload formats and metadata. Check which version an API uses before you pick a client library.
- **RFC** (remote function call) is SAP's older binary protocol for calling function modules. **BAPIs** are function modules that SAP published as stable interfaces for business objects. You will meet them in existing integrations and in classic ABAP; in clean core terms some are classified as classic APIs.
- **Events** tell you when something changed, so you do not have to poll.
- **SAP BTP** is SAP's cloud platform, where side-by-side extensions, integrations and agents run, with services for connectivity, identity, databases and AI.

## Authentication and authorisation

- **Authentication** for cloud scenarios usually goes through **SAP Cloud Identity Services**, which federates with the customer's identity provider. For system-to-system calls you use technical users, certificates or OAuth, configured in **communication arrangements** in S/4HANA Cloud and **destinations** on BTP.
- **Authorisation** in S/4HANA is fine-grained: roles contain authorisation objects with field values, such as which company codes or document types a user may touch. A technical user only sees what its roles allow. Getting the right roles takes time, so ask early.
- **Principal propagation** passes the end user's identity through to S/4HANA, so the ERP's own authorisations apply. The alternative, a shared technical user, is simpler but means your application must enforce who sees what.

## Table, API or semantic view?

Say you need business partner names and their country. Three ways to get them:

| Approach | Example | When it is right |
| --- | --- | --- |
| Read the database table | The ABAP Dictionary table for business partner general data | Almost never from outside. Inside classic ABAP it works, but it is level C or D in clean core terms and breaks when SAP changes the table |
| Call a released API | `API_BUSINESS_PARTNER`, entity `A_BusinessPartner`, over OData | From another system or from BTP. Stable, documented, authorised per communication arrangement |
| Read a released CDS view | A released business partner view, found in ADT's Released Objects tree | Inside the ABAP stack in ABAP Cloud, or as the basis for your own analytical model |

The rule of thumb: from outside, use a released API; inside, use a released CDS view; leave tables to SAP.

## A first API call

The SAP Business Accelerator Hub lists SAP's published APIs. Many have a sandbox you can call with an API key from your account on the site. A first call to the Business Partner API looks like this:

```bash
curl -s \
  -H "APIKey: $SAP_API_KEY" \
  -H "Accept: application/json" \
  "https://sandbox.api.sap.com/s4hanacloud/sap/opu/odata/sap/API_BUSINESS_PARTNER/A_BusinessPartner?\$top=5&\$select=BusinessPartner,BusinessPartnerFullName,BusinessPartnerCategory"
```

<aside class="callout note"><p><strong>Not executed here.</strong> This request follows the sandbox URL pattern and API key header shown on the Business Accelerator Hub, but was not run for this guide. Copy the exact URL from the API's "Try out" page, because sandbox paths can change. Keep the key in an environment variable, never in code.</p></aside>

Things to notice in the response: field names are long and in English, keys are strings with leading zeros, and the API returns only what your `$select` asks for. In a real landscape the same request goes to the customer's system through a destination, with a technical user or principal propagation. The [CAP or RAP?](/guides/cap-or-rap/) guide shows how a CAP service makes the same kind of call and what requests it sends.

## Landscapes, clients and transports

A **client** is a separate set of business data inside one SAP system, identified by a three-digit number. One system can hold several, for example one for testing and one for training.

A **landscape** is the chain of systems a change moves through, typically development, quality assurance and production. You build in development, the business tests in quality assurance, and only approved changes reach production.

Changes to ABAP code and configuration move between those systems in **transports**, released by named people at agreed times. Think of a transport as a deployable change set with a strict promotion path. If your work involves on-stack code, find out early who releases transports and when. Side-by-side code on BTP usually has its own pipeline, but its configuration in S/4HANA still travels in transports.

## People you will meet

- **Functional consultants** know a process and how it is configured.
- The **Basis** team runs the SAP systems, users and transports.
- **Key users** are business people who know how the process really works day to day. Talk to them early.

If you join as a [SAP Forward Deployed Engineer](/guides/what-an-sap-fde-does/), you work with all of them: the role sits between the customer's process and the code you ship.

## Your first week

1. Ask which process the problem sits in, who the key user is, and which edition and release you are on.
2. Find the business objects involved and their released APIs or CDS views.
3. Get a sandbox client, API access and the authorisations you need.
4. Draw the landscape: which systems, which clients, how changes reach production.

The next guide in this path helps you choose between the two main ways to build: CAP and RAP.
