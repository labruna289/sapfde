---
title: SAP for software engineers
description: The ideas you need before your first SAP project, explained for people who already build software. Business objects, clients, landscapes, transports and APIs.
lang: en
slug: sap-for-software-engineers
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
  - "Experience building web services"
objectives:
  - "Understand business objects, clients and landscapes"
  - "Know how changes reach production"
  - "Plan your first week on an SAP project"
references:
  - { title: "SAP Help: Three-system landscape (development, quality assurance, production)", url: "https://help.sap.com/SAPhelp_nw73/helpdata/en/de/6b0d84f34d11d3a6510000e835363f/content.htm" }
  - { title: "SAP Support: Change and Transport System", url: "https://support.sap.com/en/tools/software-logistics-tools/change-and-transport-system.html" }
  - { title: "SAP Business Accelerator Hub: Business Partner (A2X) API", url: "https://api.sap.com/api/API_BUSINESS_PARTNER" }
  - { title: "SAP Developers: Get the Business Partner API and extend an application", url: "https://developers.sap.com/tutorials/remote-service-extend" }
history:
  - date: 2026-12-09
    note: First published.
---

If you have built web services, SAP will feel familiar and strange at once. Most of the strangeness comes from a handful of ideas that SAP people use without explaining. Learn these and the first meetings stop being confusing.

## The system is organised around business processes

S/4HANA is SAP's ERP. It runs a company's core processes, and people talk about them by name: **order to cash** (selling and getting paid), **procure to pay** (buying and paying suppliers), **record to report** (accounting and closing the books). When a customer describes a problem, first ask which process it lives in.

## Business objects, not tables

Data is organised into **business objects**: sales order, supplier invoice, business partner, material. Each has rules about how it is created and changed. You should almost never read or write SAP database tables directly. Work through the APIs and data views SAP releases for each object.

<aside class="note"><strong>Released</strong> means SAP promises the API or object stays stable across upgrades. Unreleased objects can change without notice.</aside>

## Clients, systems and the landscape

A **client** is a separate set of business data inside one SAP system, identified by a three-digit number. One system can hold several, for example one for testing and one for training.

A **landscape** is the chain of systems a change moves through, typically **DEV** (development), **QAS** (quality assurance) and **PRD** (production). You build in DEV, the business tests in QAS, and only approved changes reach PRD.

## Transports

Changes to ABAP code and configuration move between systems in **transports**. They are released by named people at agreed times. If your work involves on-stack code, find out early who releases transports and when.

## How you talk to it

- **OData APIs** over HTTP are the most common way in. SAP publishes them on the SAP Business Accelerator Hub (api.sap.com), many with a sandbox.
- **Events** tell you when something changed, so you do not have to poll.
- **SAP BTP** is SAP's cloud platform, where side-by-side extensions, integrations and agents run.
- **Authorisations** decide what a user, including your technical user, may see and do. They are fine-grained, and getting the right ones takes time.

## People you will meet

- **Functional consultants** know a process and how it is configured.
- The **Basis** team runs the SAP systems, users and transports.
- **Key users** are business people who know how the process really works day to day. Talk to them early.

## Your first week

1. Ask which process the problem sits in, and who the key user is.
2. Find the business objects involved and their released APIs.
3. Get a sandbox client and the authorisations you need.
4. Draw the landscape: which systems, which clients, how changes reach production.

The next guide in this path helps you choose between the two main ways to build: CAP and RAP.
