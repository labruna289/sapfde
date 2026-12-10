---
title: CAP or RAP? Choosing where your code lives
description: Both use CDS, both are clean core level A. A short decision guide, with the questions to ask before you write the first line.
lang: en
slug: cap-or-rap
translationKey: cap-or-rap
status: published
date: 2026-12-09
author: editor
topic: extensions
featured: true
path: engineer
pathOrder: 2
readMinutes: 6
level: intermediate
technologies:
  - "CAP"
  - "RAP"
  - "ABAP Cloud"
  - "CDS"
prerequisites:
  - "SAP for software engineers, or equivalent experience"
objectives:
  - "Know when RAP fits and when CAP fits"
  - "Ask the five questions that decide it"
  - "Recognise the combined RAP + CAP pattern"
references:
  - { title: "CAP: Getting started", url: "https://cap.cloud.sap/docs/get-started/" }
  - { title: "CAP: Consuming services (remote and S/4HANA APIs)", url: "https://cap.cloud.sap/docs/guides/using-services" }
  - { title: "SAP Community: ABAP RESTful Application Programming Model (RAP)", url: "https://pages.community.sap.com/topics/abap/rap" }
  - { title: "SAP Developers: Get to know the ABAP RESTful Application Programming Model", url: "https://developers.sap.com/tutorials/abap-environment-restful-programming-model" }
  - { title: "SAP Community: ABAP Cloud FAQ", url: "https://pages.community.sap.com/topics/abap/abap-cloud-faq" }
  - { title: "SAP Learning: Clean core extensibility best practices (levels A to D)", url: "https://learning.sap.com/courses/practicing-clean-core-extensibility-for-sap-s-4hana-cloud/explaining-extensibility-model-best-practices_e290f382-800e-40ef-a203-85a13115f487" }
history:
  - date: 2026-12-09
    note: First published.
---

SAP gives you two modern programming models for building extensions. They look alike, because both describe data and services with CDS, and both count as clean core level A when used properly. They are not interchangeable.

<aside class="note"><strong>CDS</strong> is Core Data Services, SAP's language for defining data models and services. CAP and RAP each have their own flavour of it.</aside>

## The short version

**RAP**, the ABAP RESTful Application Programming Model, is for ABAP Cloud. It runs on the S/4HANA stack itself, or in the SAP BTP ABAP environment.

**CAP**, the SAP Cloud Application Programming Model, is for Node.js or Java on SAP BTP. It runs side by side and talks to S/4HANA through remote APIs and events.

## Questions to ask first

| Question | Points to RAP | Points to CAP |
| --- | --- | --- |
| Must the extension update SAP data in the same transaction? | Yes | No |
| Who will maintain it after you leave? | An ABAP team | A JavaScript or Java team |
| Does it combine SAP with non-SAP systems or AI services? | Rarely | Often |
| Does it need its own release cycle, separate from S/4HANA? | No | Yes |
| Is the customer's S/4HANA on-premise or private cloud, with no BTP yet? | Likely | Only once BTP is set up |

If most answers point one way, go that way. If they split, the maintenance question usually decides it: build for the team that will own it.

## What changes in practice

**Data access.** RAP works with SAP's released CDS views and business objects directly. CAP consumes S/4HANA through OData APIs or events, so you depend on what the customer's system exposes and on the network between them.

**Transactions.** RAP gives you SAP's transactional behaviour, locks and all. In CAP you design for eventual consistency: read, decide, then call an API to change something, and handle failure.

**Deployment.** RAP code is transported through the customer's ABAP landscape. CAP apps are deployed to BTP with their own pipeline, which is faster to change and easier to roll back.

**AI and agents.** Agents usually live side by side. If the extension is mostly an agent's toolset, CAP is the natural fit.

## A common pattern

Many teams use both: a small RAP service on the stack exposes exactly the business operation needed, with SAP's rules enforced, and a CAP app or agent on BTP calls it. Each part stays in the place it fits best.

## Before you decide

- Check which APIs the customer's system actually exposes and releases.
- Ask who owns BTP in the customer's organisation, if anyone.
- Write the decision and the reason in the project's architecture notes.
