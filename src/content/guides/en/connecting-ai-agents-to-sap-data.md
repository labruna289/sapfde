---
title: Connecting AI agents to SAP business data
description: "The ways an agent can reach S/4HANA data, and how to choose: released APIs as tools, a service layer you own, Joule skills, and analytical or replicated data. With identity, authorisation, write safety and evaluation."
lang: en
slug: connecting-ai-agents-to-sap-data
translationKey: connecting-ai-agents-to-sap-data
status: draft
date: 2026-12-10
author: editor
topic: agents
readMinutes: 12
level: intermediate
technologies:
  - "S/4HANA APIs"
  - "CAP"
  - "Joule Studio"
  - "SAP BTP"
prerequisites:
  - "SAP for software engineers"
  - "CAP or RAP? Choosing where your code lives"
objectives:
  - "Choose between direct API tools, a service layer and replicated data for an agent"
  - "Decide whose identity the agent uses and what it may change"
  - "Design tools that keep transactions, volume and errors under control"
references:
  - { title: "SAP Business Accelerator Hub", url: "https://api.sap.com/" }
  - { title: "CAP: Consuming services", url: "https://cap.cloud.sap/docs/guides/using-services" }
  - { title: "CAP Node.js: Outboxing with cds.outboxed", url: "https://cap.cloud.sap/docs/node.js/outbox" }
  - { title: "SAP Developers: Create a Joule agent in Joule Studio", url: "https://developers.sap.com/tutorials/joulestudio-agent-create.html" }
  - { title: "SAP Architecture Center: Extend Joule with Joule Studio", url: "https://architecture.learning.sap.com/docs/ref-arch/ff07b1" }
  - { title: "sapfde example: invoice-review (CAP, tested)", url: "https://github.com/labruna289/sapfde/tree/main/examples/invoice-review" }
history:
  - date: 2026-12-10
    note: First draft.
---

An agent is only as useful as the data it can reach and as safe as the actions it can take. With SAP systems, the question is not whether an agent can call an API, but which API, as whom, on how much data, and what happens when it gets something wrong. This guide sets out the options and the decisions that come with each.

## Four ways in

<figure class="flow-fig">
<div class="flow" role="img" aria-label="An agent reaches SAP data through one of four layers: released APIs directly, a service layer you own, Joule skills, or analytical and replicated data">
<div data-k="ai"><strong>Agent</strong><span>Chooses tools by their descriptions</span></div>
<i aria-hidden="true">→</i>
<div data-k="build"><strong>Tool layer</strong><span>Released API, your own service, a Joule skill, or an analytical source</span></div>
<i aria-hidden="true">→</i>
<div data-k="int"><strong>Connectivity</strong><span>Destination, communication arrangement, identity</span></div>
<i aria-hidden="true">→</i>
<div data-k="core"><strong>SAP system</strong><span>S/4HANA, or a data platform fed from it</span></div>
</div>
<figcaption>Whichever path you choose, the agent should call narrow tools, never the database.</figcaption>
</figure>

| Option | What the agent calls | Good for | Watch out for |
| --- | --- | --- | --- |
| Released APIs as tools | A standard OData API on S/4HANA, wrapped as a tool with a fixed operation and fields | Single-record lookups; quick prototypes | Large payloads, many fields the model can misread, no business logic of your own |
| A service layer you own | A CAP or RAP service that combines calls, applies rules and returns exactly what the task needs | Most production agents | One more component to build, test and run |
| Joule skills and actions | Typed skills in SAP Build that call actions on APIs, used by a Joule agent | Agents that live in Joule, built with SAP Build | Depends on the Joule Studio edition and setup in your tenant |
| Analytical or replicated data | Analytical CDS queries, or a data product in a separate platform | Questions about trends, totals, history | Freshness and a second copy of the data to govern |

Start with the question the agent must answer, then pick the narrowest path that answers it.

## Why a service layer usually wins

The invoice exception example in [CAP or RAP?](/guides/cap-or-rap/) is a tool-sized service: it reads invoices from a remote API, computes the deviation, filters to exceptions and records a decision with validation and a role check. An agent calling `Exceptions` and `decide` gets:

- **Small, task-shaped answers.** Seven fields per exception instead of the full invoice entity.
- **Rules in code, with tests.** The 5% threshold, the reason for rejections and one decision per invoice are enforced and tested, not left to the model's instructions.
- **A clear transaction boundary.** The decision is one local write; a rejected request rolls back.
- **One place to log and rate-limit** what the agent does.

The cost is a component to operate. For a first read-only prototype, a direct API tool is fine; move to a service layer before you let the agent write.

## Whose identity?

- **The end user's, through principal propagation.** S/4HANA's own authorisations apply, so the agent cannot show a user anything they could not see themselves. This is the safer default for read access to business data.
- **A technical user.** Simpler to set up, but the agent sees everything that user sees, for everyone who talks to it. Restrict it to read-only roles on exactly the APIs the tools call, and add authorisation checks in your service layer.

Whichever you choose, write it down in the design, and have the customer's security team review it.

## Reading safely

- **Filter at the source.** Pass company code, date range or document number into the API query. Do not fetch thousands of records and let the model sort them out.
- **Select few fields.** Fewer fields, fewer misreadings, smaller prompts.
- **Page and cap.** Every tool has a maximum result size, and says so in its description.
- **Return errors the agent can relay.** "Supplier not found" is useful; a stack trace is not.

## Writing safely

- **Propose, then confirm.** The agent prepares a change with the data it used; a named person confirms; then the tool writes.
- **One business operation per tool.** "Post goods receipt for this order item" rather than a generic update.
- **Idempotency.** A retry must not post twice. Use a client-generated key or check for an existing document before creating one.
- **After your commit.** If the agent's action also writes to your own database, send the remote call through an outbox so it only happens after your commit, and design a compensating action for when the remote side fails.

## Evaluating the data path

Evaluate the tools before the agent. For each tool, test the normal case, no data, too much data, a permission error and a timeout. Then evaluate the agent with 20 to 30 real questions and the answers the business accepts, and check for each one that it called the right tool with the right inputs. A wrong answer caused by a wrong tool call is a tool description problem, not a model problem.

<aside class="callout note"><p><strong>Status of this draft.</strong> The service-layer example it refers to is executed and tested. The integration patterns for Joule skills follow SAP's tutorial and reference architecture but were not run in a Joule tenant for this guide. Protocols for connecting agents to tools, such as MCP, are changing quickly; check SAP's current documentation before choosing one.</p></aside>
