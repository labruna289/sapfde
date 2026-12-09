---
title: Clean Core is a deployment constraint
description: What SAP's clean core levels A to D mean for where your code may live, and how to argue for the right option with the customer.
lang: en
slug: clean-core-deployment-constraint
translationKey: clean-core-deployment-constraint
status: DEV
author: editor
topic: clean-core
readMinutes: 7
reviewAsk: Needs an architect who has run a clean core assessment.
level: intermediate
technologies:
  - "Clean Core"
  - "ABAP Cloud"
  - "SAP BTP"
prerequisites:
  - "Basic idea of S/4HANA extensions"
objectives:
  - "Explain clean core levels A to D"
  - "Choose between on-stack and side-by-side"
  - "Argue for an upgrade-safe option with the customer"
history:
  - date: 2026-12-09
    status: DEV
    note: First draft published for comments.
---

Consultants often hear "clean core" as a slogan. For an FDE it is something more useful: a rule about where your code is allowed to run. Get it right and your work survives the customer's next upgrade. Get it wrong and someone deletes it.

## The idea in one paragraph

A clean core is an SAP system kept as close to standard as possible. Custom logic is still allowed, but it has to sit outside SAP's own code and talk to it through stable, released interfaces. The reward is upgrades that do not break your extensions.

## The four levels

In August 2025 SAP replaced its old three-tier extensibility model with four clean core levels, A to D. An extension is rated by the lowest-rated technique it uses, so one shortcut can pull a whole extension down.

| Level | What it means | For an FDE |
| --- | --- | --- |
| A | ABAP Cloud on the stack, or SAP BTP side by side, using released APIs | Where new work should go |
| B | Classic ABAP that follows best practice and uses classic APIs | Acceptable, still counts as clean |
| C | Uses SAP internal objects | Needs governance; plan to move it |
| D | Modifications, writes to SAP tables, non-recommended techniques | Not clean core. Do not build here |

<aside class="note"><strong>ATC</strong> is the ABAP Test Cockpit, the tool customers use to check custom code, including against clean core rules.</aside>

Customers check this with the ABAP Test Cockpit and their own governance. Assume your code will be checked.

## On-stack or side by side

Level A has two homes, and choosing between them is a real design decision.

**On-stack** means ABAP Cloud inside S/4HANA. It fits when the extension needs to be tightly coupled: reading and writing SAP data in the same transaction, or extending a standard app.

**Side by side** means a separate application on SAP BTP, often built with CAP in Node.js or Java. It talks to S/4HANA through remote APIs and events. It fits when the extension is loosely coupled, needs its own release cycle, or mixes SAP and non-SAP systems. Most agents and data products land here.

A simple test: if the extension must lock and update SAP data in one transaction, start on-stack. If it reads, reasons and then asks for a change, start side by side.

## Arguing it with the customer

You will meet pressure to "just add a field to the table" or "just change the standard program". Three arguments usually work, in this order:

1. **Upgrade cost.** Level C and D code is what breaks or has to be retested at every upgrade. Someone pays for that every year.
2. **Ownership.** When you leave, who maintains a modification? A side-by-side service has a clear owner and its own deployment.
3. **Speed later.** New SAP capabilities, including AI features, reach clean systems first.

Bring a short table to the conversation: the option you recommend, its level, and what it costs to run for three years. Decisions about levels are architecture decisions. Write them down.

## Before you ship

- Every SAP object you call is released for the use you make of it.
- Nothing writes directly to SAP tables.
- You can say which level your extension is, and why.
