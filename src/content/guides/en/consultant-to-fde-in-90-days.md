---
title: Consultant to FDE in 90 days
description: A study plan that keeps your SAP process knowledge and adds the engineering habits FDE roles ask for.
lang: en
slug: consultant-to-fde-in-90-days
translationKey: consultant-to-fde-in-90-days
status: published
date: 2026-12-09
author: editor
topic: careers
path: consultant
pathOrder: 2
readMinutes: 7
level: beginner
technologies:
  - "Python"
  - "Git"
  - "CAP"
  - "SAP BTP"
prerequisites:
  - "Experience as an SAP consultant"
objectives:
  - "Follow a 90-day plan from first script to deployed service"
  - "Build a portfolio repository"
  - "Present your consulting experience as an asset"
references:
  - { title: "CAP: Getting started", url: "https://cap.cloud.sap/docs/get-started/" }
  - { title: "CAP: Consuming services (remote and S/4HANA APIs)", url: "https://cap.cloud.sap/docs/guides/using-services" }
  - { title: "SAP Developers: Get the Business Partner API and extend an application", url: "https://developers.sap.com/tutorials/remote-service-extend" }
  - { title: "SAP Community: ABAP Cloud FAQ", url: "https://pages.community.sap.com/topics/abap/abap-cloud-faq" }
history:
  - date: 2026-12-09
    note: First published.
---

You already hold the hardest half of the FDE job: you know how order to cash, procure to pay and record to report work, and you can talk to the people who run them. What you need to add is the habit of building and owning software. Ninety days of steady practice, around an hour a day, is enough to show it.

The plan has one rule: everything you build goes in a public or shareable Git repository. That repository is what you show in interviews.

## Days 1–30: write code every day

- **Python basics,** with SAP-shaped problems: read a CSV export of open items, group by vendor, find the late ones.
- **Git:** commit every day, write a README for each small project.
- **APIs:** find a standard S/4HANA API on the SAP Business Accelerator Hub, read its documentation and call its sandbox from a script.

By day 30 you should be able to fetch SAP data from an API and turn it into something a business user would want.

<aside class="note"><strong>SAP Business Accelerator Hub</strong> (api.sap.com) lists SAP's published APIs, many with a sandbox you can call for testing.</aside>

## Days 31–60: build and deploy one real service

- Open a **SAP BTP trial** account.
- Build a small **CAP** service in Node.js over the API you used, with one read and one action.
- Deploy it to BTP. Add tests. Break it on purpose and fix it.
- Write a short architecture note: what it does, what it calls, and why it is clean core level A.

## Days 61–90: an agent and a story

- Add an **agent** on top of your service, with a clear task and an evaluation set of 20 questions.
- Measure it. Improve the instructions, not the questions.
- Write the story of the project in one page: the business problem, what you built, what went wrong, what you would do next.

## What to keep from consulting

Do not hide your consulting years. FDE interviews test whether you can work with the customer's people, run a workshop, write a test script and turn a vague request into a scope. Most engineers find that harder than code. Put it at the top of your CV, next to the repository.

## Signs you are ready

- You can explain your service's code line by line.
- You have deployed something, broken it and fixed it.
- You can say no to a request and explain the trade-off.
