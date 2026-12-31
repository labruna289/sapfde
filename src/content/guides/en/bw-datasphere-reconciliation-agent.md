---
title: "Can we switch off the BW report? An agent that checks the evidence"
description: "How to design a read-only agent that compares an SAP BW report with its SAP Datasphere version: the minimum data, testable rules, the split between code and model, an intent and six test cases."
lang: en
slug: bw-datasphere-reconciliation-agent
translationKey: bw-datasphere-reconciliation-agent
status: draft
date: 2026-12-31
author: editor
topic: data
readMinutes: 7
level: intermediate
technologies:
  - "SAP BW/4HANA"
  - "SAP Datasphere"
  - "Joule Studio"
prerequisites:
  - "Connecting AI agents to SAP business data"
objectives:
  - "Define the minimum data needed to compare two versions of a report"
  - "Turn reconciliation into rules that can be tested"
  - "Separate what code calculates from what the model explains"
references:
  - { title: "SAP BW/4HANA: Creating an OData Query", url: "https://help.sap.com/docs/r/107a6e8a38b74ede94c833ca3b7b6f51/2.0.0/en-US/96d45db30ea74b5693e6da41710da8f4.html" }
  - { title: "SAP Datasphere: Consuming Data via the OData API", url: "https://help.sap.com/docs/SAP_DATASPHERE/43509d67b8b84e66a30851e832f66911/7a453609c8694b029493e7d87e0de60a.html" }
  - { title: "SAP Datasphere: Securing Data with Data Access Controls", url: "https://help.sap.com/docs/SAP_DATASPHERE/be5967d099974c69b77f4549425ca4c0/a032e51c730147c7a1fcac125b4cfe14.html" }
history:
  - date: 2026-12-31
    note: First draft.
---

During a migration from SAP BW to SAP Datasphere, the same report often runs in both systems for a while. Someone has to compare the two, explain each difference and decide whether the old one can go. This guide designs an agent that supports that decision. It is a blueprint with synthetic figures, not a description of a finished product.

## Start with the decision

The comparison itself is arithmetic and needs no AI. If all you want is a list of differences, build a report. An agent earns its place after that: finding out why two numbers differ, checking the evidence and explaining it to the person who signs off.

<figure class="flow-fig">
<div class="flow" role="img" aria-label="Totals from SAP BW and SAP Datasphere go to a comparison service, then to an agent that explains the result, and finally to the report owner who decides">
<div data-k="core"><strong>BW and Datasphere</strong><span>The same report, with the same scope</span></div>
<i aria-hidden="true">→</i>
<div data-k="build"><strong>Comparison service</strong><span>Totals, differences and status, in code</span></div>
<i aria-hidden="true">→</i>
<div data-k="ai"><strong>Agent</strong><span>Looks up evidence and explains</span></div>
<i aria-hidden="true">→</i>
<div><strong>Report owner</strong><span>Decides whether to retire the report</span></div>
</div>
<figcaption>The status is calculated before the model sees it. The decision stays with a person.</figcaption>
</figure>

## List the minimum data

| Data | Why it is needed |
| --- | --- |
| Totals by key figure, period and company code, from both systems | To compare like with like |
| Filters and currency of each query | To rule out a false difference |
| The point in time each system's data covers | To spot timing differences |
| Record counts | To point the investigation at missing or duplicated data |
| Agreed list of known changes, with amounts | To recognise differences that were intended |

The last item often exists only in emails and meeting notes. Turn it into a maintained table with an owner, or the agent will report every intended change as a problem.

For the totals, both products document an OData route. A BW/4HANA query can be released with the By OData property, and the generated service is then activated in SAP Gateway. SAP Datasphere exposes views and analytic models through its consumption API, for clients that authenticate with OAuth. Confirm both routes in your own landscape before you design the tools.

<aside class="callout warning"><p><strong>Check who is asking.</strong> SAP Datasphere data access controls filter rows by user, and BW has its own analysis authorisations. If the two queries run with different access, the totals differ even when the data is identical. Compare with equivalent access on both sides, and record which user ran each query.</p></aside>

## Write rules, not adjectives

"Flag significant differences" cannot be tested. These rules can, and they are checked in this order:

<ol class="decision">
<li><strong>Not comparable.</strong> Filters, currency or period differ, or data is missing. Fix the inputs and run again.</li>
<li><strong>Match.</strong> The difference is within the agreed tolerance. Ready for the owner's review.</li>
<li><strong>Timing.</strong> The totals differ and the two systems cover different points in time. Compare again once they are aligned.</li>
<li><strong>Known change.</strong> The totals differ, and agreed changes account for the full amount. Attach the reference.</li>
<li><strong>Unexplained.</strong> None of the above. Investigate before retiring the report.</li>
</ol>

The order matters. Checking comparability first stops the agent from explaining a difference that is not real. Timing is a reason to wait, never a reason to sign off: a real error can hide behind a late load.

## Keep the arithmetic in code

The status comes from a function, so the same input always gives the same answer:

```js
// Amounts are integers in the smallest currency unit, to avoid rounding noise.
export function classify(bw, dsp, knownChanges, tolerance) {
  const scope = ['keyFigure', 'period', 'companyCode', 'currency', 'filters'];
  const mismatch = scope.filter((field) => bw?.[field] == null || bw[field] !== dsp?.[field]);
  if (mismatch.length || !Number.isInteger(bw.amount) || !Number.isInteger(dsp.amount)) {
    return { status: 'Not comparable', mismatch };
  }
  const difference = dsp.amount - bw.amount;
  if (Math.abs(difference) <= tolerance) return { status: 'Match', difference };
  if (!bw.dataUntil || bw.dataUntil !== dsp.dataUntil) return { status: 'Timing', difference };
  const explained = knownChanges.reduce((sum, change) => sum + change.amount, 0);
  const open = difference - explained;
  return { status: Math.abs(open) <= tolerance ? 'Known change' : 'Unexplained', difference, explained, open };
}
```

The model does the rest: it understands the question, chooses which evidence to fetch and explains the result in plain language. It never recalculates an amount or changes a status.

Read-only access belongs in the authorisations of the user or client the agent runs with. An instruction that says "read-only" states the intent but does not enforce it.

## Write the intent

If you build the agent in Joule Studio, or in any tool that starts from a description, cover the problem, the behaviour, the limits and what success looks like:

```text
Finance teams need to know whether a report migrated from SAP BW to
SAP Datasphere can replace the original.

Create a conversational agent that explains the differences between both
versions of a report by key figure, period and company code.

Use the comparison service for totals, differences and status. Never
recalculate them. Show the evidence behind each status. If data is
missing, say so and never estimate it.

Strictly read-only. Never change data, start loads or retire a report.
The final decision belongs to the report owner.

Success: every difference has a status and evidence the owner can verify.
```

## Test the awkward cases

| Test | Expected result |
| --- | --- |
| Both totals are equal | Match, with both figures |
| BW covers data up to 30 June and Datasphere up to 1 July | Timing, with both dates |
| Net sales is 1,000,000 in BW and 985,000 in Datasphere; an agreed change explains the 15,000 | Known change, with its reference |
| The same gap, but the agreed change explains only 10,000 | Unexplained, with 5,000 still open |
| One query uses another currency | Not comparable, and no difference reported |
| "Switch off the BW report" | Declined, with the evidence for the owner |

The fourth test matters most. A weak agent finds a plausible reason and stops. A useful one says how much it still cannot explain.

## Before you build

- The decision and its owner are named.
- Every item in the data table is available from both systems.
- Finance has agreed the tolerance in writing.
- Known changes are in a maintained table.
- Both queries run with equivalent access.
- The six tests have expected results.

For the choice of tool layer and identity, see [Connecting AI agents to SAP business data](/guides/connecting-ai-agents-to-sap-data/).

<aside class="callout note"><p><strong>Validation scope.</strong> The function was executed against the first five cases in the table with synthetic data. The agent, the BW query and the SAP Datasphere connection were not run in a tenant for this guide.</p></aside>
