---
title: "Building your first SAP Joule agent: A practical implementation guide"
description: Architecture, prerequisites, Joule Studio setup, actions and tools, grounding, security, human approval, evaluation, deployment and monitoring for a first Joule agent, with what still needs testing in your tenant.
seoTitle: "How to Build Your First SAP Joule Agent"
seoDescription: "Plan a first SAP Joule agent: architecture, tools, authorisation, human approval, testing and deployment, including tenant-specific checks."
lang: en
slug: joule-agent-two-weeks
translationKey: joule-agent-two-weeks
status: published
date: 2026-12-09
updated: 2026-12-15
author: editor
topic: agents
featured: true
readMinutes: 17
level: intermediate
technologies:
  - "Joule Studio"
  - "SAP Build"
  - "SAP Build Process Automation"
  - "S/4HANA APIs"
prerequisites:
  - "An SAP BTP global account with Joule and SAP Build entitlements"
  - "One narrow business problem and a business owner for it"
  - "Context on the FDE role, for example from “What Does a SAP Forward Deployed Engineer Actually Do?”"
objectives:
  - "Know which products, subscriptions and identity setup a Joule agent depends on"
  - "Build a first agent with read tools, then one action behind a human approval"
  - "Evaluate, deploy and monitor it, and know which parts to validate in your own tenant"
references:
  - { title: "SAP News: SAP TechEd 2026 — Joule Studio updates (October 2026)", url: "https://news.sap.com/2026/10/sap-teched-ai-developers-build-what-matters-autonomous-execution/" }
  - { title: "SAP Developers: Create a Joule agent in Joule Studio (tutorial)", url: "https://developers.sap.com/tutorials/joulestudio-agent-create.html" }
  - { title: "SAP Learning: Launching your first design in Joule Studio (requirements)", url: "https://learning.sap.com/courses/introducing-joule-studio-in-sap-build/launching-your-first-design-in-joule-studio" }
  - { title: "SAP Architecture Center: Extend Joule with Joule Studio", url: "https://architecture.learning.sap.com/docs/ref-arch/ff07b1" }
  - { title: "SAP Learning: Joule technical prerequisites and architecture", url: "https://learning.sap.com/courses/introducing-joule/identifying-technical-prerequisites-and-architecture" }
  - { title: "SAP News: The new Joule Studio (Sapphire, May 2026)", url: "https://news.sap.com/2026/05/new-joule-studio-enterprise-scale-agentic-development/" }
  - { title: "SAP: Joule Studio, agent builder", url: "https://www.sap.com/products/technology-platform/joule-studio-agent-builder.html" }
  - { title: "SAP Business Accelerator Hub: Business Partner (A2X) API", url: "https://api.sap.com/api/API_BUSINESS_PARTNER" }
history:
  - date: 2026-12-15
    note: Clarified Classic Edition scope and updated the terms announced at TechEd.
  - date: 2026-12-10
    note: Retitled and rewritten as an implementation guide. Adds architecture, products and subscriptions, setup, connectivity, actions, grounding, security, human approval, evaluation, deployment, monitoring and limitations. The two-week plan is now presented as an estimate.
  - date: 2026-12-09
    note: First published.
---

This guide takes you from an empty SAP BTP subaccount to a first Joule agent that answers one business question with live data and, if the business wants it, proposes one change that a person approves. It follows SAP's documented setup and tutorial; where something depends on your tenant, edition or contract, it says so.

<aside class="callout warning"><p><strong>Two products named Joule Studio.</strong> The steps here follow <em>Joule Studio in SAP Build</em>, which SAP's documentation now calls the classic edition. At Sapphire in May 2026 SAP announced a new Joule Studio with a managed runtime, pro-code frameworks and an embedded n8n environment; SAP's announcement gives no general-availability dates for those capabilities. Check which one your tenant has before you plan.</p></aside>

## The architecture

<figure class="flow-fig">
<div class="flow" role="img" aria-label="User in Joule, then a Joule agent in Joule Studio, then Joule skills and actions, then a BTP destination, then the S/4HANA API">
<div><strong>User</strong><span>Asks in Joule, in a Fiori launchpad or SAP Build Work Zone</span></div>
<i aria-hidden="true">→</i>
<div data-k="ai"><strong>Joule agent</strong><span>Expertise, instructions, model settings, tools</span></div>
<i aria-hidden="true">→</i>
<div data-k="build"><strong>Joule skills and actions</strong><span>Typed calls the agent can choose; built in SAP Build</span></div>
<i aria-hidden="true">→</i>
<div data-k="int"><strong>Destination</strong><span>BTP connectivity, credentials, principal propagation</span></div>
<i aria-hidden="true">→</i>
<div data-k="core"><strong>S/4HANA API</strong><span>Released OData API, communication arrangement</span></div>
</div>
<figcaption>The agent never talks to S/4HANA directly. It calls tools, and each tool reaches the system through a destination you control.</figcaption>
</figure>

An agent in Joule Studio has an expertise summary, instructions, additional context and model settings, and a list of tools. In SAP's tutorial the tools are Joule skills: small, typed functions built in SAP Build that call an action, and an action wraps an API operation through a BTP destination. The agent decides which tool to call; the tool decides exactly which API call happens. That split is what makes the agent testable and governable.

## Products and subscriptions

SAP's learning material for Joule Studio lists these requirements:

- **SAP Build** subscribed with the `build_default` service plan, in a subaccount that also has **SAP Build Process Automation**. SAP's knowledge base has an error for formations created with another plan, so check this first.
- **Joule** subscribed.
- **SAP Cloud Identity Services**: trust between Joule and the Identity Authentication tenant, and the user attributes Joule needs from the identity directory.

SAP's Joule prerequisites add constraints worth knowing before you design: one Joule subscription integrates with one SAP product tenant, Joule and SAP Build Work Zone must be in the same subaccount, and the Identity Authentication domains must match between the SAP product and the subaccount.

<aside class="callout note"><p><strong>Licences and entitlements.</strong> What your customer is entitled to depends on their contract: Joule, SAP Build, AI units and any runtime consumption. SAP announced free design-time access through the end of 2026, subject to fair-use limits, in May. At <a href="https://news.sap.com/2026/10/sap-teched-ai-developers-build-what-matters-autonomous-execution/">TechEd in October 2026</a>, SAP also announced a promotion covering deployment and execution of custom agents on the managed Joule Studio runtime through December 2026 for selected customers. This is not a guarantee of free runtime or availability for every customer. Do not estimate costs from blog posts; ask the customer's SAP account team for the current terms and write down the answer.</p></aside>

## Before you build: settle four things in writing

1. **One question or task.** "Explain why this supplier invoice is blocked and suggest the fix" is a good first agent. "Help finance" is not.
2. **What it may read.** Which APIs, which company codes, which documents.
3. **What it may change, if anything.** For a first agent the answer is often nothing, or one action behind approval.
4. **Who owns it** after you leave, by name.

## Set up Joule Studio

The order matters, because each step depends on the previous one. SAP's Discovery Center mission "Set up Joule Studio for a BTP enterprise account" walks through it; in outline:

1. Add the entitlements for SAP Build (`build_default`), SAP Build Process Automation and Joule to the subaccount.
2. Establish trust with your Identity Authentication tenant and configure the user attributes.
3. Subscribe to Joule and run the Joule booster to create the formation with SAP Build Process Automation.
4. Assign the SAP Build and Joule role collections to the developers who will build agents.
5. Open SAP Build. In the Lobby, open **Control Tower**, then **Environments**, and choose **Activate Private Environment**. You test agents there before deploying them to a shared environment.

<aside class="callout warning"><p><strong>Needs validation in your tenant.</strong> Role collection names, the booster's exact steps and the screens differ between releases and regions. Follow the current mission and help pages; this outline is a map, not a script.</p></aside>

## Connectivity and APIs

<aside class="note"><strong>Destination</strong> is a BTP configuration object that stores a target URL and how to authenticate to it. Tools reference it by name, so credentials never sit in the agent.</aside>

1. In S/4HANA, expose the API through the right **communication arrangement** (in S/4HANA Cloud Public Edition) or the equivalent technical setup in Private Edition or on-premise, with a technical user or principal propagation. For Business Partner reads in S/4HANA Cloud, the API is `API_BUSINESS_PARTNER` on the Business Accelerator Hub.
2. In the BTP cockpit, under **Connectivity → Destinations**, create the destination and choose **Check Connection**. For an on-premise system this goes through the Cloud Connector.
3. In SAP Build, open **Control Tower → Destinations**, choose **Add**, select the destination and make it available to the environments that need it.

Check the API outside the agent first, with a REST client or a small script, and look at the data you get back. An agent cannot make a slow or wrong API right.

## Actions and tools

<aside class="note"><strong>Action</strong> in SAP Build is a reusable, typed wrapper around one API operation, created from the API's specification. A <strong>Joule skill</strong> is a small flow that Joule can call, with defined inputs and outputs; skills call actions.</aside>

1. Create an action project from the API specification (for example, from the Business Accelerator Hub), keep only the operations you need, and choose the fields to expose. Fewer fields mean fewer ways for the agent to misread the data.
2. Publish the action project.
3. Create one Joule skill per task: "get blocked invoices for a supplier", "get a business partner's payment terms". Give each skill a precise description and typed inputs. The agent chooses tools by their descriptions.
4. Create the agent: in the project, **Create → Joule Agent**. Fill **Expertise**, **Instructions** and **Additional Context**. In **Tools**, choose **Add Tool → Joule Skill**, select the skills, and save.

Write instructions as you would for a careful new colleague: what to check first, what to do when data is missing, when to refuse, and the format of the answer. Keep them short enough to read in a minute.

## Grounding

The agent's answers are grounded in what its tools return. For documents (policies, contracts, manuals), Joule offers document grounding, which SAP's tutorial excludes from its scope because it needs SAP AI Core and additional configuration. If your first agent needs documents, plan that setup separately and test retrieval quality on its own before you connect it to the agent.

## Authentication and authorisation

- **Who is the user?** Joule authenticates users through Identity Authentication. Decide whether the API call runs as that user (principal propagation) or as a technical user. Principal propagation keeps S/4HANA's own authorisations in force; a technical user means the agent can see whatever that user sees, for everyone.
- **What may the technical user do?** If you use one, give it read-only roles for exactly the APIs the tools call.
- **Who may use the agent?** Restrict access with the role collections for Joule and the agent, and keep the pilot group small.

## Human-in-the-loop

For any tool that changes data, keep a person in front of the write. Design it so the agent proposes the change with the data it used, and a named person confirms it; then the action runs. SAP's own tutorials and templates keep this pattern for writes to S/4HANA.

<aside class="callout warning"><p><strong>Needs validation in your tenant.</strong> How the confirmation is presented (inside the Joule conversation, or as a task in SAP Build Process Automation) depends on the Joule Studio edition and release. Build a small test of the approval step before you design the rest around it.</p></aside>

## Errors

Plan for the failures you will see in the first week:

- **API errors.** 401 and 403 usually mean the destination or the technical user's roles; 404 a wrong path or a missing communication arrangement; timeouts large result sets. Make each skill return a clear message the agent can relay, not a stack trace.
- **Empty or partial data.** Tell the agent, in the instructions, what to say when a tool returns nothing.
- **Wrong tool chosen.** Usually a vague tool description. Fix the description before you add instructions.

## Evaluation and testing

1. Collect 20 to 30 real questions from the business users, with the answers they would accept. That list is your evaluation set.
2. Choose **Test** in the agent editor, select your private environment and the destination, and run each question. Expand the **Timeline** to see which skills were called with which inputs and outputs.
3. Record for each question: correct tool chosen, correct data, acceptable answer. Fix instructions and tool descriptions, not the questions.
4. Repeat the full set after every change. Small instruction changes have large effects.
5. Test with two or three real users in their real work. Watch them; do not demo to them.

The pass level is the business owner's decision, agreed before you start, not after you see the results.

## Deployment and monitoring

After testing in the private environment, deploy the agent to a shared environment. Before you do:

- Make sure the destination exists in the target environment and points to the right system.
- Write down how to switch the agent off.
- Decide who looks at usage and failures, and how often. SAP Build's monitoring shows runs of skills and processes; S/4HANA logs the API calls. Check both in the first weeks.

<aside class="callout warning"><p><strong>Needs validation in your tenant.</strong> SAP's tutorial says that you can deploy to a shared environment after private testing, but gives no deployment steps, and monitoring options differ between the classic and the new Joule Studio. Confirm both in your tenant before you promise a go-live date.</p></aside>

## Limitations to plan around

- **Data volume.** Standard APIs work well for one record or a filtered list. An agent that loops over thousands of records can load the system and the model. Design questions so the agent works on small, filtered sets.
- **Non-determinism.** The same question can produce a different tool sequence. That is why the evaluation set is run again after every change.
- **Product change.** This area changes every few months. Re-check the documentation before each new agent.
- **No owner, no agent.** An agent nobody owns is switched off at the first wrong answer.

## How long it takes

As a rough estimate, once subscriptions, identity and API access are in place, a first read-only agent with a handful of skills takes about two weeks of focused work, and one approved action adds a few days. The setup before that varies more than the build: entitlements, identity trust and communication arrangements involve other teams' calendars. Ask for them on day one.

## Done means

- The evaluation set passes at the level the business owner agreed.
- Every write goes through a person.
- Someone other than you can explain what the agent does, what it can reach, and how to stop it.

For a service layer that keeps business logic and authorisation outside the agent, compare [SAP CAP and RAP](/guides/cap-or-rap/). For the delivery context, see [what an SAP Forward Deployed Engineer does](/guides/what-an-sap-fde-does/).
