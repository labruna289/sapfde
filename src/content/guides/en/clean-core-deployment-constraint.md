---
title: Clean core is more than a deployment constraint
description: Clean core as a strategy across extensions, integration, data, processes, operations and governance. SAP's levels A to D, how ATC checks them, what changes by edition, and a modernisation case.
seoTitle: "SAP Clean Core: Levels A–D and Extensibility"
seoDescription: "Understand SAP Clean Core levels A–D, ATC checks, differences between S/4HANA editions and an example of extension modernisation."
lang: en
slug: clean-core-deployment-constraint
translationKey: clean-core-deployment-constraint
status: published
date: 2026-12-09
updated: 2026-12-10
author: editor
topic: clean-core
readMinutes: 15
level: intermediate
technologies:
  - "Clean Core"
  - "ABAP Cloud"
  - "ATC"
  - "SAP BTP"
prerequisites:
  - "Basic idea of S/4HANA extensions"
  - "SAP for software engineers, or equivalent experience"
objectives:
  - "Explain clean core as a strategy, not only a rule about where code runs"
  - "Classify extensions with SAP's levels A to D and know how ATC reports them"
  - "Plan a modernisation of existing custom code without treating every finding as a ban"
references:
  - { title: "SAP News: Extend SAP S/4HANA in the cloud the right way (clean core levels, August 2025)", url: "https://news.sap.com/2025/08/extend-sap-s4hana-cloud-right-way-clean-clear/" }
  - { title: "SAP: Clean core extensibility for SAP S/4HANA Cloud (white paper)", url: "https://www.sap.com/documents/2024/09/20aece06-d87e-0010-bca6-c68f7e60039b.html" }
  - { title: "SAP Learning: Clean core extensibility best practices (levels A to D)", url: "https://learning.sap.com/courses/practicing-clean-core-extensibility-for-sap-s-4hana-cloud/explaining-extensibility-model-best-practices_e290f382-800e-40ef-a203-85a13115f487" }
  - { title: "SAP Learning: Special considerations for Private Edition and on-premise (ATC variants)", url: "https://learning.sap.com/courses/practicing-clean-core-extensibility-for-sap-s-4hana-cloud/creating-tier-2-cloud-apis_a75bf2cd-815c-42bb-8d3b-2bba4931ecad" }
  - { title: "SAP Community: ABAP platform in S/4HANA Cloud Private Edition and S/4HANA 2025", url: "https://community.sap.com/t5/enterprise-resource-planning-blog-posts-by-sap/abap-platform-in-sap-s-4hana-cloud-private-edition-and-sap-s-4hana-2025/ba-p/14289979" }
  - { title: "SAP on GitHub: Cloudification Repository (released and classic APIs)", url: "https://github.com/SAP/abap-atc-cr-cv-s4hc" }
  - { title: "SAP Community: ABAP Cloud FAQ", url: "https://pages.community.sap.com/topics/abap/abap-cloud-faq" }
history:
  - date: 2026-12-10
    note: Retitled and rewritten. Presents clean core as a strategy across extensibility, integration, data, processes, operations and governance; adds SAP's verified level definitions, ATC governance, differences by edition, examples and a modernisation case. Removes the implication that levels C and D are banned.
  - date: 2026-12-09
    note: First published.
---

"Clean core" often reaches projects as a rule about code: use released APIs, do not modify SAP objects. That rule matters, and it is the part an engineer meets first. But SAP and most customers use the term for something wider: keeping the whole S/4HANA system easy to upgrade, integrate and run, so new standard capabilities can be adopted without a project to untangle the old ones.

## The dimensions of a clean core

| Dimension | What "clean" looks like | What goes wrong otherwise |
| --- | --- | --- |
| Extensibility | Custom logic uses released or classic APIs and released extension points | Upgrades break custom code or need large retests |
| Upgrade stability | Each upgrade is a routine project with a known retest scope | Upgrades are postponed, and the system falls behind |
| Integration | Interfaces use documented APIs and events, with owners | Point-to-point calls on internal function modules nobody owns |
| Data | Master data is governed; custom tables are documented and purposeful | Duplicates, unclear sources of truth, custom copies of SAP data |
| Processes | Standard processes are used where they fit; deviations are deliberate | Configuration and code that recreate standard features |
| Operations | Monitoring, jobs and interfaces are known and documented | Silent failures, unowned batch jobs |
| Governance | Rules are checked automatically and exceptions are recorded | Rules exist on paper and drift |
| Technical debt | Known, measured and reduced on a plan | Unknown until the next upgrade finds it |

An [SAP Forward Deployed Engineer](/guides/what-an-sap-fde-does/) touches most of these. A side-by-side service with its own database is an integration and data decision, not only an extensibility one; an agent with write access is a process and governance decision.

## SAP's clean core levels

In August 2025 SAP evolved its earlier three-tier extensibility model into four clean core levels. In SAP's words, summarised:

- **Level A** — extensions that use only publicly released, stable SAP interfaces with formal stability contracts: ABAP Cloud with released APIs on the stack, or SAP BTP side by side.
- **Level B** — extensions that also use SAP's classic APIs and technologies, which SAP describes as well defined, documented and generally upgrade-stable.
- **Level C** — extensions that access SAP internal objects. SAP calls them partially compliant, offered for flexibility in legacy scenarios, and plans a changelog for SAP objects to help assess upgrade impact.
- **Level D** — not recommended, not considered clean: modifications, write access to SAP tables, implicit enhancements and other explicitly non-recommended techniques, with the highest risk.

SAP evaluates each extension with a standard methodology that looks at how it is built, how well it is decoupled from the core and how easily it can be upgraded. In practice a single technique can pull an extension down: one direct table write makes it level D.

<aside class="callout note"><p><strong>Not a ban.</strong> SAP describes levels C and D in terms of risk, not permission. Level C is a legitimate, governed state for existing code, and moving it is a plan, not an emergency. Level D is the one to avoid in new work and to reduce in old work. What a given customer allows is their governance decision.</p></aside>

## What the levels look like in code

<aside class="note"><strong>Released API</strong>, in ABAP, means an SAP object (CDS view, class, BAdI, behaviour definition) with a release contract for a use, such as use in ABAP Cloud. ADT shows the release state on the object's properties and in the Released Objects tree.</aside>

| Technique | Typical level | Notes |
| --- | --- | --- |
| Remote call to a released OData API (for example `API_BUSINESS_PARTNER`) from SAP BTP | A | The API's page on the Business Accelerator Hub shows its state |
| ABAP Cloud code that reads a released CDS view | A | Released CDS views replace direct reads of SAP tables |
| Implementing a released BAdI in ABAP Cloud | A | Only BAdIs released for ABAP Cloud are available there |
| Classic ABAP calling an API listed as classic in the Cloudification Repository (for example some BAPIs) | B | Check the object's classification; not every BAPI is listed |
| Classic ABAP reading an internal SAP table or calling an unreleased function module | C | Track with the changelog; plan a replacement |
| Modification of SAP code, implicit enhancement, or `UPDATE` on an SAP table | D | Highest upgrade risk |

Side by side and on-stack are both level A when they use released interfaces. The choice between them is about coupling, lifecycle and transactions, covered in [CAP or RAP?](/guides/cap-or-rap/); clean core does not decide it for you.

## How ATC reports it

<aside class="note"><strong>ATC</strong> is the ABAP Test Cockpit, the tool that runs static checks over custom ABAP code, in development and at transport release.</aside>

The ABAP Test Cockpit is SAP's tool for code-level clean core governance. For Private Edition and on-premise, SAP's learning material describes:

- the `ABAP_CLOUD_READINESS` check variant, to see how far classic code is from ABAP Cloud;
- a custom check variant for the clean core levels, based on the **Usage of APIs** check, which reads object classifications from SAP's Cloudification Repository on GitHub. Released APIs produce no finding; classic APIs produce an information message; internal objects and non-recommended techniques produce findings your governance has to handle;
- ATC exemptions to record, with a reason, the findings you accept for now.

The check only classifies classic APIs correctly if the variant points at the current classification file. Treat the variant as configuration that needs maintenance, and recheck it after SAP updates the repository.

## What changes by edition

- **SAP S/4HANA Cloud Public Edition.** Custom ABAP is ABAP Cloud (developer extensibility) and key-user extensibility; side-by-side extensions use released remote APIs. Classic ABAP is not available, so in practice new code lands at level A.
- **SAP S/4HANA Cloud Private Edition and on-premise.** Both development models exist. ABAP Cloud is available from release 2022 and maps to level A; classic ABAP maps to levels B, C or D depending on what it uses. Which objects are released depends on the release, so a solution that works in 2025 may need a different API in 2022.
- **SAP ECC.** The levels were defined for S/4HANA. For ECC customers planning a conversion, the same ideas guide which custom code to carry over, rewrite or retire.

Check the release you are working on before promising a technique: availability differs between editions and releases, and SAP's own material says complete parity is not guaranteed.

## A modernisation case

Everything in this case is invented for the guide.

**Starting point.** A manufacturer on S/4HANA Private Edition has about 400 custom objects from its ECC conversion. A custom report reads SAP's purchasing tables directly and writes a status into a Z table; a user exit modifies pricing; three interfaces call unreleased function modules over RFC.

**Measure.** The team runs ATC with the clean core variant on all custom packages and the readiness variant on the most changed ones, and uses SAP's custom code analysis to see which objects are actually used in production. Unused objects are the cheapest debt to remove.

**Decide per object, not per system.**

- Unused objects: retire them after a sign-off from the business owner.
- The report: replace its table reads with released CDS views where they exist for that release; keep the Z table, which is the customer's own data. Result: level A if every read is released, otherwise B or C with an exemption recorded.
- The pricing modification: check for a released BAdI or a configuration option that covers the need. If neither exists, keep it as a documented level D exception with an owner and a retest step in every upgrade, and raise the gap with SAP.
- The RFC interfaces: replace them with released APIs or events where available; otherwise wrap each call in one place so a later swap touches one class.

**Govern from now on.** New code goes into ABAP Cloud software components or side by side. ATC runs at transport release, and every exemption has a reason and a review date.

**Report honestly.** Track the count of findings by level over time, and the retest effort of the next upgrade. Do not promise a percentage reduction before you have measured.

## Arguing it with the customer

You will meet pressure to "just add a field to the table" or "just change the standard program". Three arguments usually work:

1. **Upgrade cost.** Level C and D code is what breaks or needs retesting at upgrades. Someone pays for that every time.
2. **Ownership.** When you leave, who maintains a modification? A released extension point or a side-by-side service has a clear owner and its own deployment.
3. **Adoption.** New SAP capabilities are easier to adopt in a system whose custom code is known and decoupled.

Write the decision down: the option, its level, why, and what would make you revisit it. Clean core decisions are architecture decisions.

## Before you ship

- Every SAP object you call is released or classified for the use you make of it, in the customer's release.
- Nothing writes directly to SAP tables.
- You can say which level your extension is, why, and how ATC reports it.
- Any exception has an owner and a review date.
