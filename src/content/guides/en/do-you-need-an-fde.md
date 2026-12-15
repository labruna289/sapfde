---
title: Do you need an FDE?
description: For managers and partners. How an FDE compares with functional consultants, ABAP developers, architects, data, AI and platform engineers, with use cases, team shapes, acceptance criteria, metrics and the role's limits.
seoTitle: "When Should You Hire an SAP Forward Deployed Engineer?"
seoDescription: "Compare SAP FDEs with consultants, architects and engineers. Learn when to hire one, what skills to seek and how to measure delivery."
lang: en
slug: do-you-need-an-fde
translationKey: do-you-need-an-fde
status: published
date: 2026-12-09
updated: 2026-12-10
author: editor
topic: careers
path: hiring
pathOrder: 1
readMinutes: 13
level: beginner
technologies:
  - "SAP BTP"
  - "S/4HANA APIs"
prerequisites:
  - "What Does a SAP Forward Deployed Engineer Actually Do?"
objectives:
  - "Decide which role, or combination of roles, fits a given problem"
  - "Define acceptance criteria, metrics and dependencies before an FDE starts"
  - "Recognise what an FDE cannot fix"
references:
  - { title: "SAP Careers: Forward Deployed AI Engineer Expert / Senior (Munich)", url: "https://jobs.sap.com/job/Garching-bei-M%C3%BCnchen-%28Munich%29-Forward-Deployed-AI-Engineer-Expert-Senior-%28fmd%29-85748/1421700833/" }
  - { title: "SAP Careers: Forward Deployed Data Engineering Expert (Bangalore)", url: "https://jobs.sap.com/job/Bangalore-Forward-Deployed-Data-Engineering-Expert-KA-560066/1398931533/" }
  - { title: "SAP News: Clean core levels A to D (August 2025)", url: "https://news.sap.com/2025/08/extend-sap-s4hana-cloud-right-way-clean-clear/" }
history:
  - date: 2026-12-10
    note: Rewritten. Adds a comparison with six neighbouring roles, use cases, team compositions, responsibilities, acceptance criteria, metrics, risks, dependencies and the limits of the FDE role. Removes general claims about speed and cost.
  - date: 2026-12-09
    note: First published.
---

An FDE is useful when a business problem needs working software built inside your landscape and someone has to own it from discovery to handover. That is a narrower case than "we have an SAP problem". For the engineer's view of the job, see [what a SAP Forward Deployed Engineer does day to day](/guides/what-an-sap-fde-does/). This guide helps you decide whether that is your case, which other roles you need alongside, and what to have ready before anyone starts.

## Roles compared

The lines between these roles are blurry, and good people cross them. The table shows where each one's main accountability usually sits.

| Role | Main accountability | Typical output | Choose them when |
| --- | --- | --- | --- |
| Functional consultant | How a business process works in the SAP product | Configuration, process design, test cases | A standard feature or configuration can solve it |
| ABAP developer | Custom logic in the ABAP stack | ABAP Cloud or classic ABAP code, RAP services | The logic belongs on the stack, next to SAP data |
| Solution architect | The shape of the landscape and costly decisions | Target architecture, decision records, roadmaps | Several systems and teams are affected, or the decision is hard to reverse |
| Data engineer | Data movement, modelling and quality | Pipelines, data products, semantic models | The problem is getting trustworthy data to where it is used |
| AI engineer | Models, retrieval, agents and their evaluation | Agents, RAG pipelines, evaluation sets | The core difficulty is model behaviour, not integration |
| Platform engineer | The runtime the others deploy to | Environments, pipelines, observability, security baselines | Teams cannot deploy or operate safely |
| FDE | A specific business outcome delivered as running software | A deployed service, agent or data product, with handover | The problem crosses process, data, integration and code, and needs one owner close to the users |

An FDE overlaps with almost every row. That is the point of the role and also its risk: one person cannot be deep in all of them.

## Use cases where an FDE fits

- **An exception process with manual work** around S/4HANA data, such as invoice, delivery or credit-block exceptions, where users export to spreadsheets today.
- **A first agent** that answers a specific operational question with live data and proposes, but does not execute, changes.
- **A data product for one decision**, such as a supplier-risk view combining SAP and non-SAP data, with an owner who will use it.
- **A pilot of a new SAP capability** in the customer's landscape, where integration and security are the unknowns.

## Use cases where it does not

- **A standard feature exists.** Configuration is cheaper to build and maintain.
- **You need a target architecture or a roadmap.** That is an architect's job; an FDE can prototype parts of it.
- **The data is not there.** If the source data is incomplete or ungoverned, start with data engineering and data ownership.
- **There is no owner.** Without someone who uses and defends the result, it will be switched off.
- **Access will take months.** An FDE without system access cannot do the part of the job that matters.

## Team shapes

- **FDE plus business owner.** For a narrow pilot with good APIs. The business owner gives time every week.
- **FDE, functional consultant and Basis or BTP administrator.** The common shape for anything touching S/4HANA processes and access.
- **FDE, data engineer and AI engineer.** For agents or analytics that need new data products.
- **Architect, several FDEs and a platform engineer.** When several use cases share a platform and patterns.

## Who is responsible for what

| Responsibility | Usually owned by |
| --- | --- |
| The business problem, success measure and acceptance | Business owner |
| Process design and configuration | Functional consultant |
| System access, communication arrangements, destinations | Basis or BTP administration |
| Security concept and role assignments | Customer security team |
| Design, code, tests, deployment pipeline, runbook | FDE |
| Operation after handover | Named customer team |

Write this table down for your engagement, with names.

## Skills to look for

- Writes and tests code in at least one general-purpose language, and reads ABAP or CDS.
- Knows how to use released APIs, destinations and identity on SAP BTP, or learns them quickly.
- Understands the business process well enough to talk to users without a translator.
- Writes short, clear decision notes and runbooks.
- Says no, or not yet, with a reason.

## Acceptance criteria to agree before starting

- **A problem statement** in one paragraph, with the business owner's name.
- **A baseline** measured before any build: the current values of the metrics below.
- **A definition of done**: what must run, where, for whom, with which tests passing.
- **A stop criterion**: what result after the pilot means you switch it off.

## Metrics

Pick two or three that the business owner cares about and that can be measured before and after. Examples:

- Share of cases handled in the new tool, against all cases.
- Time from an event (posting, block, request) to a decision.
- Manual steps removed per case, counted with users.
- Incidents and failed runs per week after go-live.

Do not set targets for speed or productivity from other companies' stories. Measure your own baseline first.

## Risks and dependencies

- **Access.** Sandbox, API credentials, communication arrangements and authorisations depend on other teams. Request them before the FDE starts.
- **Released APIs.** The API you need may not exist or not be released in your edition and release. Check early on the SAP Business Accelerator Hub and in ADT.
- **Licensing.** BTP services, AI units and Joule entitlements are contract questions. Confirm them with your SAP account team.
- **Ownership after handover.** If no team will operate the result, do not start.
- **Single-person dependency.** One FDE holding all the knowledge is a risk. Require code reviews, documentation and a handover.

## What an FDE cannot fix

- Unclear business ownership or a process nobody agrees on.
- Missing or poor-quality source data.
- Governance that forbids every option without offering one.
- A landscape without the platform services the solution needs.

## Hire, partner or both

Building your own FDE team makes sense if you expect a steady stream of these problems and can give engineers access and ownership. For a first project, a partner with relevant experience can start sooner, provided their engineer works in your systems, with your people, and hands over to a named team. Either way, keep the business owner on your side of the table.
