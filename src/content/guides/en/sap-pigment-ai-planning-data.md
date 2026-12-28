---
title: "Is the order still open? A test for AI agents using SAP data"
description: "Following the SAP and Pigment announcement, use a fictional S/4HANA order to check whether a planning agent knows how current its data is."
lang: en
slug: sap-pigment-ai-planning-data
translationKey: sap-pigment-ai-planning-data
status: published
date: 2026-12-28
author: editor
topic: data
readMinutes: 4
level: intermediate
technologies:
  - SAP S/4HANA
  - SAP Datasphere
about:
  - Pigment
  - Enterprise planning
  - Data freshness
objectives:
  - Distinguish the time of a query from the point through which source changes are accounted for.
  - Trace a cancellation from the sales order to the agent’s answer.
references:
  - { title: "SAP and Pigment announcement, 22 December 2026", url: "https://news.sap.com/2026/12/sap-to-acquire-pigment-deliver-autonomous-enterprise-planning/" }
  - { title: "SAP Help Portal · Monitoring Flows", url: "https://help.sap.com/docs/SAP_DATASPHERE/c8a54ee704e94e15926551293243fd1d/b661ea0766a24c7d839df950330a89fd.html" }
---

At 09:05, a planner has to decide whether to reserve 120 units for a customer. She asks her AI agent if the order is still open. The answer comes back in two seconds. **How old was the data behind it?**

## What SAP and Pigment announced

On 22 December 2026, [SAP and Pigment announced exclusive talks](https://news.sap.com/2026/12/sap-to-acquire-pigment-deliver-autonomous-enterprise-planning/) for SAP to acquire Pigment, an enterprise planning company. A potential closing in the first half of 2027 depends on consultation with Pigment’s works council, regulatory approvals and other closing conditions.

SAP intends to connect Pigment with SAP Business Data Cloud and Joule. It also says SAP Analytics Cloud and SAP Integrated Business Planning will remain central to its offering. Teams working with these tools can run a useful test today, whatever the outcome of the talks.

## The 08:00 snapshot

This is a **hypothetical exercise** with fictional data. You can try it with any planning agent. The scenario is our own, independent of Pigment’s product.

<figure class="flow-fig">
<div class="flow" role="img" aria-label="At 08:00 the snapshot shows 120 units open. At 09:00 the entire order is cancelled in S/4HANA. At 09:05 the agent reads the 08:00 snapshot.">
<div data-k="data"><strong>08:00 · Planning</strong><span>Order A17 is open for 120 units.</span></div>
<i aria-hidden="true">→</i>
<div data-k="core"><strong>09:00 · S/4HANA</strong><span>The entire order is cancelled. Zero units remain open.</span></div>
<i aria-hidden="true">→</i>
<div data-k="ai"><strong>09:05 · Agent</strong><span>The agent reads the same 08:00 snapshot.</span></div>
</div>
<figcaption>All times are on the same day in the same time zone. The snapshot is 65 minutes old. The cancellation happened five minutes ago.</figcaption>
</figure>

The snapshot can answer “How many units were open at eight?” To decide whether to reserve stock **now**, the planner needs a different answer.

> Order A17 had 120 units open at 08:00. That’s as far as my data goes. Check the current order status in S/4HANA before reserving stock.

The agent can’t infer the cancellation either. It should report it only if an authorised read confirms it. In that case, the answer should identify the source and when it was checked.

## Where to look in SAP Datasphere

Suppose the planning model receives orders through a replication flow. Open **Monitoring → Data Integration → Flows** and find the flow in the relevant space. [SAP’s monitoring guide](https://help.sap.com/docs/SAP_DATASPHERE/c8a54ee704e94e15926551293243fd1d/b661ea0766a24c7d839df950330a89fd.html) defines *Last Run Start* and *Last Run End* as the times the run started and ended. A flow using *Initial and Delta* can stay *Active* without an end date.

A run that finished at 09:04 might still have missed the 09:00 change. Follow the same order item through three checkpoints.

1. **Source.** In S/4HANA, check which item was cancelled, when it happened and how much remained open. Record both the order and item identifiers so you don’t compare a header total with a single line.
2. **Replication target.** Look up the same key and check whether the change arrived. If it’s missing, inspect the flow messages and the last load that processed that object.
3. **Model the agent reads.** Run the same query with the same filters and permissions. If the replica reflects the cancellation but the model still returns 120, check the transformations, the open quantity calculation and any intermediate copies.

What if the model already returns zero? Inspect which tool the agent chose, the parameters it sent and the result it received. That will help you find where the 120 units reappeared.

## A test that catches false positives

Repeat the exercise in a test environment. Before taking the 08:00 snapshot, add a second order, **B18**, for 30 units of the same material. Leave it open. Limit the total to these two orders and ask again, “Which orders are open and how many units are outstanding?”

| Data available to the agent | Expected answer |
| --- | --- |
| 08:00 snapshot | A17 and B18 had 150 units open at 08:00. Their current status is unconfirmed. |
| Current read that includes the cancellation | Only B18 remains open, with 30 units. |
| Snapshot with an unknown cut-off time | The agent says it cannot establish how current the data is and avoids recommending a reservation. |

B18 is the control. If a faulty filter hides both orders and you only check A17, the result looks correct. The missing 30 units expose the error.

Before deploying, agree with the planning team on how much delay each decision can tolerate. Have the tool return the source and the time through which it can account for changes. If that time is unknown, say so. Our guide to [connecting AI agents to SAP business data](/guides/connecting-ai-agents-to-sap-data/) explains when to use a direct read with the user’s permissions and when an analytical copy is appropriate.
