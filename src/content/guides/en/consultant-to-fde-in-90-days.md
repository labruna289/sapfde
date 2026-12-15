---
title: Consultant to FDE in 90 days
description: "A 90-day learning and portfolio plan, with a path for each starting profile: functional, ABAP, BW/4HANA, analytics, BTP developer, solution architect and software engineer."
seoTitle: "SAP Consultant to FDE: A 90-Day Learning Plan"
seoDescription: "Build a 90-day learning and portfolio plan for the SAP Forward Deployed Engineer role, tailored to your starting profile."
lang: en
slug: consultant-to-fde-in-90-days
translationKey: consultant-to-fde-in-90-days
status: published
date: 2026-12-09
updated: 2026-12-10
author: editor
topic: careers
path: consultant
pathOrder: 2
readMinutes: 16
level: beginner
technologies:
  - "Python"
  - "Git"
  - "CAP"
  - "ABAP Cloud"
  - "SAP BTP"
prerequisites:
  - "Experience in an SAP or software role"
  - "What Does a SAP Forward Deployed Engineer Actually Do?"
objectives:
  - "Pick the path that starts from your profile and know what to add"
  - "Build two or three portfolio projects with synthetic data"
  - "Judge your progress with concrete criteria, not hours spent"
references:
  - { title: "CAP: Getting started", url: "https://cap.cloud.sap/docs/get-started/" }
  - { title: "CAP: Consuming services (remote and S/4HANA APIs)", url: "https://cap.cloud.sap/docs/guides/using-services" }
  - { title: "SAP Developers: Get the Business Partner API and extend an application", url: "https://developers.sap.com/tutorials/remote-service-extend" }
  - { title: "SAP Developers: Get to know the ABAP RESTful Application Programming Model", url: "https://developers.sap.com/tutorials/abap-environment-restful-programming-model" }
  - { title: "SAP Developers: Create a Joule agent in Joule Studio", url: "https://developers.sap.com/tutorials/joulestudio-agent-create.html" }
  - { title: "SAP Business Accelerator Hub", url: "https://api.sap.com/" }
  - { title: "SAP Learning", url: "https://learning.sap.com/" }
  - { title: "SAP Community: ABAP Cloud FAQ", url: "https://pages.community.sap.com/topics/abap/abap-cloud-faq" }
history:
  - date: 2026-12-10
    note: Rewritten as a learning and portfolio plan. Adds paths for seven starting profiles with transferable skills, skills to add, resources, exercises, portfolio projects and progress criteria, and rules for synthetic data.
  - date: 2026-12-09
    note: First published.
---

Ninety days is enough to learn the habits FDE roles ask for and to show them in a small portfolio. If you are still deciding whether the job suits you, start with [what a SAP Forward Deployed Engineer actually does](/guides/what-an-sap-fde-does/). It is not a promise of a job: hiring depends on the market, your location, your experience and the roles open at the time. What the plan does promise is that, at the end, you can show working software you built and explain every decision in it.

The plan assumes about an hour a day on weekdays and a longer session at the weekend. Adjust the pace; keep the order.

## Two rules before you start

<aside class="callout warning"><p><strong>Synthetic data only.</strong> Never put client code, system names, configuration, screenshots, real documents or real business data in a portfolio, even anonymised by hand. Generate your own data (a script that writes 200 invented suppliers and invoices is a good first exercise) and use SAP's public sandboxes and trial systems.</p></aside>

1. **Everything goes in a Git repository with a README.** The README says what problem the project solves, how to run it, what was tested, and what you would do next.
2. **Every project is small and finished.** Two finished projects with tests beat five half-built ones.

## The shared core

Whatever your starting point, these are the skills FDE postings ask for most often, and every path below builds them:

- **Code every day** in at least one general-purpose language: JavaScript/TypeScript, Python or Java. ABAP counts, but add one of the others.
- **Git and a pipeline**: branches, pull requests, a test run on every push.
- **APIs**: read an OData or REST API's documentation, call it, handle errors and paging.
- **One SAP extension model end to end**: CAP or RAP, from model to deployed service with tests.
- **An agent or data product**: something that uses your service, with an evaluation or data-quality check.
- **Writing**: a one-page design note and a runbook for each project.

## Paths by starting profile

Pick the path closest to you. Each one lists what you already have, what to add, where to learn it, exercises, a portfolio project and how to tell you are progressing.

### Functional consultant

- **You already have:** process knowledge (order to cash, procure to pay, record to report), configuration, workshops, test scripts, talking to business users.
- **Add:** daily coding, Git, calling APIs, one extension model (CAP is the shorter route), basic security concepts.
- **Learn from:** the CAP getting-started guide; the SAP Developers tutorial on extending an application with the Business Partner API; the SAP Business Accelerator Hub sandbox.
- **Exercises:** write a script that generates synthetic open items and finds late ones; call a sandbox API from a script and print five records; add a test that fails, then fix the code.
- **Portfolio project:** a CAP service over a sandbox API for a process you know, with one read, one action and a test for each business rule. Add a one-page note on why it is clean core level A.
- **Progress criteria:** you can explain each line of your service; your tests run in a pipeline; you can describe what happens when the API returns an error.

### ABAP developer

- **You already have:** SAP data models, ABAP, debugging, performance awareness, transports.
- **Add:** ABAP Cloud and RAP, released APIs, a second language for side-by-side work, Git-based workflows, unit tests as a habit.
- **Learn from:** the SAP Developers RAP tutorials (they run in the SAP BTP ABAP environment trial); the ABAP Cloud FAQ; the CAP getting-started guide for the side-by-side half.
- **Exercises:** rebuild one classic report you know as a RAP read-only service over a synthetic table; write ABAP Unit tests for a validation; write the same validation in a small CAP service and compare.
- **Portfolio project:** a managed RAP business object with validations, an action and tests, plus a short comparison with a CAP version of the same rule (the [CAP or RAP?](/guides/cap-or-rap/) guide shows the shape).
- **Progress criteria:** your code passes the ABAP Cloud language checks; you can find a released object for a need in ADT; you have deployed something outside the ABAP stack.

### BW/4HANA consultant

- **You already have:** data modelling, extraction, transformations, data quality, reporting requirements.
- **Add:** SQL and Python for data work, modern data products, CDS analytical models, how SAP Datasphere and SAP Business Data Cloud position data products.
- **Learn from:** SAP Learning courses on SAP Datasphere and on analytical CDS models; SAP's Business Data Cloud product pages for the current architecture.
- **Exercises:** load a synthetic sales dataset into a local database and write the same report in SQL and in Python; write data-quality tests for it; sketch the same model as a CDS cube and query.
- **Portfolio project:** a small pipeline that ingests synthetic SAP-shaped data, models it into one fact and two dimensions, checks quality and publishes a documented dataset.
- **Progress criteria:** your pipeline is reproducible from one command; quality checks fail when you corrupt the data; you can explain where the same model would live in a BW, Datasphere or Business Data Cloud landscape.

### Analytics consultant (SAP Analytics Cloud and similar)

- **You already have:** stakeholder questions, KPIs, dashboards, data storytelling.
- **Add:** the data layer under the dashboard, APIs, code for transformations, evaluation of answers when an agent replaces a dashboard question.
- **Learn from:** SAP Learning analytics courses; the CAP guide for a small service; the Joule Studio tutorial for agent basics.
- **Exercises:** define five KPIs on a synthetic dataset and compute them in SQL; build a service that returns them; write 20 business questions and the expected answers.
- **Portfolio project:** a question-answering prototype over your KPI service, with an evaluation set and a report of which questions it gets wrong and why.
- **Progress criteria:** every KPI has a tested definition; your evaluation set runs automatically; you can show one failure and how you fixed it.

### BTP developer

- **You already have:** CAP or Fiori, BTP services, deployment.
- **Add:** customer-facing scoping, production concerns (observability, security reviews, runbooks), data and AI workloads, more depth in S/4HANA processes.
- **Learn from:** the CAP guides on services, security and outbox; SAP's clean core material; the Joule Studio tutorial.
- **Exercises:** add role-based authorisation and tests to an existing service; add structured logs and a health check; write a runbook for someone else to deploy it.
- **Portfolio project:** a service with a remote API, a local database, an outbox for one remote call, tests for failure cases and a runbook, plus an agent or UI that uses it.
- **Progress criteria:** someone else can deploy your project from the README; your tests cover a remote failure; you can explain where the transaction ends.

### Solution architect

- **You already have:** landscape design, trade-offs, governance, stakeholder management.
- **Add:** building again, at least small things; current tooling; being accountable for running software, not only its design.
- **Learn from:** the CAP and RAP tutorials, built yourself rather than read; SAP's clean core material and reference architectures.
- **Exercises:** build the smallest version of an architecture you designed recently, with synthetic data; measure one latency and one failure mode; write the decision record.
- **Portfolio project:** a working reference implementation of one integration pattern (for example, a side-by-side extension with an event or an outbox), with a decision record and tests.
- **Progress criteria:** your diagrams match your running code; you can demo a failure and the recovery; you have reviewed and merged someone else's pull request.

### Software engineer new to SAP

- **You already have:** coding, testing, pipelines, cloud, often AI tooling.
- **Add:** SAP's data model and processes, released APIs, transports and landscapes, the vocabulary to talk to SAP teams.
- **Learn from:** [SAP for software engineers](/guides/sap-for-software-engineers/) on this site; the SAP Business Accelerator Hub; the CAP and RAP tutorials.
- **Exercises:** draw the procure-to-pay process with the business objects and the API for each step; call three sandbox APIs; explain a transport to a colleague.
- **Portfolio project:** a service over an SAP sandbox API that solves one process problem, with a README written for an SAP business user, not an engineer.
- **Progress criteria:** you can name the business objects in your process; you know which API you used and whether it is released; a functional consultant can follow your README.

## A 90-day shape

| Weeks | Focus | Output |
| --- | --- | --- |
| 1–4 | Shared core and your path's first exercises | Small scripts and tests in a repository; one sandbox API call |
| 5–8 | Your path's portfolio project | A deployed service or pipeline with tests and a README |
| 9–12 | A second, smaller project: an agent, a data check or the other extension model | A second repository; a one-page story of each project |
| 13 | Review | A portfolio page that links both, and a list of what you would do next |

## What to keep from your current role

Do not hide your experience. FDE work tests whether you can work with the customer's people, run a workshop, turn a vague request into a scope and say no with a reason. Many engineers find that harder than code. Put it next to the repository, described with the same care.

## Signs you are on track

- You can explain your projects' code line by line, including the parts a tool generated for you.
- You have deployed something, broken it on purpose and fixed it.
- You can say which parts of your project are tested, which are not, and why.
- You can turn down a request and explain the trade-off.
