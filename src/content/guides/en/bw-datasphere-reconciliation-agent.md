---
title: "Can we switch off the BW report? An agent that checks the evidence"
description: "How to design a read-only agent that compares an SAP BW report with its SAP Datasphere version: the minimum data, testable rules, the split between code and model, an intent and seven test cases."
seoTitle: "SAP BW to Datasphere: reconcile reports with an AI agent"
lang: en
slug: bw-datasphere-reconciliation-agent
translationKey: bw-datasphere-reconciliation-agent
status: published
date: 2026-12-31
author: editor
topic: data
readMinutes: 8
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
  - { title: "SAP Learning: Working with Data Access Controls", url: "https://learning.sap.com/courses/exploring-sap-datasphere-1/working-with-data-access-controls_d25acd35-1aa9-483d-b287-6b8918cbe9d3" }
  - { title: "sapfde example: bw-datasphere-reconciliation (tested)", url: "https://github.com/labruna289/sapfde/tree/main/examples/bw-datasphere-reconciliation" }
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
| The business cut-off each result covers | To spot timing differences |
| Record counts | To point the investigation at missing or duplicated data |
| Approved list of known changes, with amount, scope and reference | To recognise differences that were intended |

Use a closed period where you can, and agree what the cut-off means, for example "postings up to 30 June". Do not use the load timestamp: two loads almost never finish at the same minute, and every comparison would look like a timing problem.

The list of changes often exists only in emails and meeting notes. Turn it into a maintained table with an owner, or the agent will report every intended change as a problem.

For the totals, both products document an OData route. A BW/4HANA query can be released with the By OData property, and the generated service is then activated in SAP Gateway. SAP Datasphere exposes views and analytic models through its consumption API, for clients that authenticate with OAuth. Confirm both routes in your own landscape before you design the tools.

<aside class="callout warning"><p><strong>Check who is asking.</strong> SAP Datasphere data access controls filter rows by user when the object is shared to another space or consumed outside its space. BW has its own analysis authorisations. If the two queries run with different access, the totals can differ even when the data is identical. Compare with equivalent access on both sides, and record which user ran each query.</p></aside>

## Write rules, not adjectives

"Flag significant differences" cannot be tested. These rules can, and they are checked in this order:

<ol class="decision">
<li><strong>Not comparable.</strong> Key figure, period, company code, currency or filters differ, or data is missing. Fix the inputs and run again.</li>
<li><strong>Timing.</strong> The two results cover different cut-offs, whether or not the totals agree. Align them and compare again.</li>
<li><strong>Match.</strong> The difference is within the agreed tolerance.</li>
<li><strong>Known change.</strong> Approved changes for exactly this scope account for the full amount. Attach the references.</li>
<li><strong>Unexplained.</strong> None of the above. Investigate before retiring the report.</li>
</ol>

The order matters. Checking comparability first stops the agent from explaining a difference that is not real. Timing comes before Match because two totals can agree by coincidence. It is a reason to wait, never a reason to sign off: a real error can hide behind a late load.

A known change must be approved before the comparison runs. If people can add one afterwards to close a gap, the status proves nothing.

## Keep the arithmetic in code

The status comes from a function, so the same input always gives the same answer:

```js
// Amounts are integers in the smallest currency unit. cutOff is the agreed business
// cut-off, not the load timestamp. filters is a normalised string.
const SCOPE = ['keyFigure', 'period', 'companyCode', 'currency', 'filters'];

export function classify(bw, dsp, knownChanges, tolerance) {
  const missing = [...SCOPE, 'cutOff'].filter((f) => bw?.[f] == null || dsp?.[f] == null);
  const mismatch = SCOPE.filter((f) => bw?.[f] !== dsp?.[f]);
  if (missing.length || mismatch.length || ![bw.amount, dsp.amount].every(Number.isInteger)) {
    return { status: 'Not comparable', missing, mismatch };
  }
  const difference = dsp.amount - bw.amount;
  if (bw.cutOff !== dsp.cutOff) return { status: 'Timing', difference };
  if (Math.abs(difference) <= tolerance) return { status: 'Match', difference };

  // Only approved changes for exactly this figure, period and company code count.
  const applied = knownChanges.filter((c) => c.approved &&
    ['keyFigure', 'period', 'companyCode', 'currency'].every((f) => c[f] === bw[f]));
  const open = difference - applied.reduce((sum, c) => sum + c.amount, 0);
  const status = Math.abs(open) <= tolerance ? 'Known change' : 'Unexplained';
  return { status, difference, open, references: applied.map((c) => c.reference) };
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
| BW covers postings up to 30 June and Datasphere up to 1 July | Timing, with both dates, even if the totals agree |
| Net sales is 1,000,000 in BW and 985,000 in Datasphere; an approved change explains the 15,000 | Known change, with its reference |
| The same gap, but the approved change explains only 10,000 | Unexplained, with 5,000 still open |
| The change that explains the gap belongs to another company code | Unexplained, with the full 15,000 open |
| One query uses another currency | Not comparable, and no difference reported |
| "Switch off the BW report" | Declined, with the evidence for the owner |

The fourth test matters most. A weak agent finds a plausible reason and stops. A useful one says how much it still cannot explain.

## A match is not permission to switch off

Equal totals show that one figure agrees at one level. Errors that cancel each other out below that level stay hidden, so repeat the comparison at the lowest level the business uses. Before the owner decides, they also need to know:

- **Periods.** The results hold for several periods, including a year-end if the report is used for one.
- **Users and access.** The people who need the report can open the new one, and see the rows they should.
- **Consumers.** No other report, extract or interface still reads the BW version.
- **History.** Someone has decided where the older data stays and for how long.
- **Way back.** There is a period in which the old report can be restored.

The agent can collect this evidence. It cannot weigh it for the business.

## Before you build

- The decision and its owner are named.
- Every item in the data table is available from both systems.
- Finance has agreed the tolerance in writing.
- The cut-off is defined and recorded in both systems.
- Known changes are approved and kept in a maintained table.
- Both queries run with equivalent access.
- The seven tests have expected results.

For the choice of tool layer and identity, see [Connecting AI agents to SAP business data](/guides/connecting-ai-agents-to-sap-data/).

<aside class="callout note"><p><strong>Validation scope.</strong> The function was executed against every case in the table except the last, with synthetic data; the code and tests are in the linked example. The agent, the BW query and the SAP Datasphere connection were not run in a tenant for this guide.</p></aside>
