---
title: A first Joule agent on S/4HANA in two weeks
description: A two-week plan for a first agent with Joule Studio, the questions to settle before you build, and the three things that usually stall go-live.
lang: en
slug: joule-agent-two-weeks
translationKey: joule-agent-two-weeks
status: published
date: 2026-12-09
author: editor
topic: agents
featured: true
readMinutes: 8
level: intermediate
technologies:
  - "Joule Studio"
  - "SAP Build"
  - "S/4HANA APIs"
prerequisites:
  - "Customer has SAP BTP and access to Joule Studio"
  - "One narrow business problem"
objectives:
  - "Plan a first agent in two weeks"
  - "Build an evaluation set from real questions"
  - "Avoid the three usual go-live blockers"
references:
  - { title: "SAP: Joule Studio, agent builder", url: "https://www.sap.com/products/technology-platform/joule-studio-agent-builder.html" }
  - { title: "SAP: Building custom agents with Joule Studio in SAP Build", url: "https://www.sap.com/documents/2025/10/820a9c8e-287f-0010-bca6-c68f7e60039b.html" }
  - { title: "SAP Business Accelerator Hub: Business Partner (A2X) API", url: "https://api.sap.com/api/API_BUSINESS_PARTNER" }
history:
  - date: 2026-12-09
    note: First published.
---

Two weeks is enough for a first agent that does one useful thing well. It is not enough for an agent that does everything. This plan assumes the customer already has SAP BTP and access to Joule Studio, and that you have picked a narrow business problem.

<aside class="note"><strong>Joule Studio</strong> is part of SAP Build. Its agent builder is where you define Joule agents, give them tools and ground them in business data.</aside>

## What you are building with

Joule Studio lets you describe an agent's goal in plain language, choose the model it reasons with, give it tools, and ground it in the customer's data and documents and in SAP's knowledge graph of business objects. Tools can include SAP APIs and MCP servers. SAP's own tutorials keep a human approval step before an agent writes anything back to S/4HANA. Do the same.

<aside class="callout warning"><p>Product names, features and licensing in this area change often. Check the current Joule Studio documentation on help.sap.com before you promise anything to the customer.</p></aside>

## Before day one

Settle four things in writing:

1. **One question or task.** "Explain why this supplier invoice is blocked and suggest the fix" is a good first agent. "Help finance" is not.
2. **What it may read.** Which APIs, which company codes, which documents.
3. **What it may change, if anything.** For a first agent, the answer is often "nothing without approval".
4. **Who owns it** after you leave, by name.

## Week one: read and answer

- **Days 1–2.** Access. Get a sandbox client, the API credentials and the authorisations. This is where most delays come from, so ask on day one.
- **Day 3.** Build the read path. Call the standard APIs you need and check the data is what you expect, outside the agent first.
- **Days 4–5.** Define the agent in Joule Studio with only read tools. Write 20–30 real questions from the business users, with the answers they would accept. That list is your evaluation set.

## Week two: act, test, hand over

- **Days 6–7.** If the agent should act, add one action, behind a human approval step.
- **Day 8.** Run the evaluation set. Fix the instructions and tools, not the questions.
- **Day 9.** Test with two or three real users in their real work. Watch them, do not demo to them.
- **Day 10.** Hand over: the evaluation set, known limits, how to switch it off, and who to call.

## What usually stalls go-live

**Authorisations.** The agent's technical user needs exactly the right roles. Basis and security teams own this, and their queue is long.

**Data volume.** Standard APIs are fine for one invoice at a time. An agent that loops over thousands of records can load the system. Design questions so the agent works on small, filtered sets.

**No owner.** An agent nobody owns will be switched off at the first wrong answer. Agree the owner before you build, not after.

## Done means

- The evaluation set passes at a level the business owner agreed.
- Every write goes through a person.
- Someone other than you can explain what the agent does and how to stop it.
