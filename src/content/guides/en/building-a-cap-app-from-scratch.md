---
title: Building a CAP app from scratch
description: "A purchase-request app in SAP CAP with Node.js, step by step: project setup, domain model, service, authorisation, handlers, tests and what deployment to SAP BTP generates. All code executed."
lang: en
slug: building-a-cap-app-from-scratch
translationKey: building-a-cap-app-from-scratch
status: draft
date: 2026-12-10
author: editor
topic: extensions
readMinutes: 16
level: beginner
technologies:
  - "CAP"
  - "Node.js"
  - "CDS"
  - "OData"
  - "SAP BTP"
prerequisites:
  - "SAP for software engineers, or equivalent experience"
  - "Node.js and basic JavaScript"
objectives:
  - "Create a CAP project and model entities, associations and compositions"
  - "Expose a service with role- and instance-based authorisation and bound actions"
  - "Test the app over HTTP and see what deployment to SAP BTP adds"
references:
  - { title: "CAP: Getting started", url: "https://cap.cloud.sap/docs/get-started/" }
  - { title: "CAP: Domain modelling", url: "https://cap.cloud.sap/docs/guides/domain-modeling" }
  - { title: "CAP: Providing services", url: "https://cap.cloud.sap/docs/guides/providing-services" }
  - { title: "CAP: CDS-based authorization", url: "https://cap.cloud.sap/docs/guides/security/authorization" }
  - { title: "CAP Node.js: Testing with cds.test", url: "https://cap.cloud.sap/docs/node.js/cds-test" }
  - { title: "CAP: Deploy to Cloud Foundry", url: "https://cap.cloud.sap/docs/guides/deployment/to-cf" }
  - { title: "sapfde example: purchase-requests (CAP, tested)", url: "https://github.com/labruna289/sapfde/tree/main/examples/purchase-requests" }
sapVersions:
  - "@sap/cds 10.2"
history:
  - date: 2026-12-10
    note: First draft.
---

This guide builds a small but complete app with the SAP Cloud Application Programming Model: employees create purchase requests with line items, submit them, and an approver approves them. It covers the parts every real CAP app needs: a data model, a service, authorisation, business rules, tests and the step to SAP BTP.

<aside class="callout note"><p><strong>What was run.</strong> Every command and file below was executed on 10 December 2026 with Node.js 22, <code>@sap/cds</code> 10.2.2, <code>@sap/cds-dk</code> 10.2.1 and SQLite. The seven tests pass, and the HTTP responses shown are copied from a real run, with generated IDs and timestamps shortened. Deployment descriptors were generated and a production build succeeded; the app was not deployed to SAP BTP. The project is in the <a href="https://github.com/labruna289/sapfde/tree/main/examples/purchase-requests">examples folder on GitHub</a>. All data is synthetic.</p></aside>

## Set up the project

Install the CAP development kit globally, then create a project and add the Node.js runtime:

```bash
npm i -g @sap/cds-dk
cds init purchase-requests
cd purchase-requests
cds add nodejs
npm install
```

With cds-dk 10, `cds init` creates a project without a runtime and asks you to choose one; `cds add nodejs` adds `@sap/cds`, SQLite for development and a `start` script. The generated `package.json` uses ES modules (`"type": "module"`), so handlers and tests below use `import`.

The layout is conventional: `db/` for the data model, `srv/` for services and their handlers, `app/` for UIs.

## Model the domain

```cds
// db/schema.cds
namespace procurement;
using { cuid, managed, Currency } from '@sap/cds/common';

entity Suppliers {
  key ID      : String(10);
      name    : String(80) @mandatory;
      country : String(2);
      blocked : Boolean default false;
}

entity PurchaseRequests : cuid, managed {
  title     : String(100) @mandatory;
  supplier  : Association to Suppliers @mandatory;
  amount    : Decimal(15, 2) @mandatory;
  currency  : Currency;
  status    : String(10) @assert.range enum { draft; submitted; approved; rejected; } default 'draft';
  items     : Composition of many RequestItems on items.request = $self;
}

entity RequestItems : cuid {
  request     : Association to PurchaseRequests;
  description : String(100) @mandatory;
  quantity    : Integer @assert.range: [1, 9999];
  unitPrice   : Decimal(15, 2);
}
```

A few things are doing a lot of work here:

- **`cuid` and `managed`** are aspects from CAP's common model. `cuid` adds a UUID key filled on insert; `managed` adds `createdAt`, `createdBy`, `modifiedAt` and `modifiedBy`, filled from the request's user.
- **`Association to Suppliers`** becomes a foreign key column `supplier_ID`. Clients can navigate it with `$expand`.
- **`Composition of many`** means items belong to their request: they are created, read and deleted with it, in one deep insert.
- **`@mandatory` and `@assert.range`** are input validations that CAP enforces before your code runs.
- **`Currency`** is a reusable type from `@sap/cds/common` that points to a currency code list.

To see what the model becomes in a database, compile it:

```bash
cds compile srv --to sql
```

Part of the output:

```sql
CREATE TABLE procurement_PurchaseRequests (
  ID NVARCHAR(36) NOT NULL,
  createdAt TIMESTAMP_TEXT,
  createdBy NVARCHAR(255),
  modifiedAt TIMESTAMP_TEXT,
  modifiedBy NVARCHAR(255),
  title NVARCHAR(100),
  supplier_ID NVARCHAR(10),
  amount REAL_DECIMAL(15, 2),
  currency_code NVARCHAR(3),
  status NVARCHAR(10) DEFAULT 'draft',
  PRIMARY KEY(ID)
);
```

`@mandatory` is not a `NOT NULL` constraint: it is checked by the CAP runtime on input, which gives the client a readable error instead of a database exception.

Initial data goes in CSV files named after the entity, loaded automatically in development:

```text
db/data/procurement-Suppliers.csv
ID;name;country;blocked
S001;Alder Components;DE;false
S002;Example Metals;ES;false
S003;Blocked Supplies Ltd;GB;true
```

## Define the service

A service decides what clients can see and do. It is the API, separate from the model:

```cds
// srv/request-service.cds
using { procurement as db } from '../db/schema';

@requires: 'authenticated-user'
service RequestService {
  @readonly entity Suppliers as projection on db.Suppliers;

  @restrict: [
    { grant: ['READ', 'CREATE', 'UPDATE', 'submit'], to: 'Requester', where: 'createdBy = $user' },
    { grant: ['READ', 'approve'], to: 'Approver' }
  ]
  entity PurchaseRequests as projection on db.PurchaseRequests
    actions {
      action submit() returns PurchaseRequests;
      action approve() returns PurchaseRequests;
    };
}
```

The authorisation rules read almost as English:

- Everyone must be logged in (`@requires: 'authenticated-user'`).
- Suppliers are read-only for everyone.
- A **Requester** can read, create, update and submit purchase requests, but only their own: `where: 'createdBy = $user'` becomes a filter on every query and a check on every update.
- An **Approver** can read all requests and approve them, but not create them.

`submit` and `approve` are **bound actions**: they operate on one request, addressed by its key. Bound actions must be listed in `@restrict` like any other event, or the role cannot call them. The first version of this example missed that and the test for `submit` failed with 403; the tests are there to catch exactly that.

## Add business logic

Rules that annotations cannot express go in a handler file with the same name as the service:

```js
// srv/request-service.js
import cds from '@sap/cds'

export default class RequestService extends cds.ApplicationService {
  init() {
    const { PurchaseRequests, Suppliers } = this.entities

    // Validation on create and update: the supplier must exist and not be blocked.
    this.before(['CREATE', 'UPDATE'], PurchaseRequests, async (req) => {
      const supplierID = req.data.supplier_ID
      if (!supplierID) return
      const supplier = await SELECT.one.from(Suppliers).where({ ID: supplierID })
      if (!supplier) return req.error(400, `Supplier ${supplierID} does not exist.`, 'supplier_ID')
      if (supplier.blocked) return req.error(400, `Supplier ${supplierID} is blocked.`, 'supplier_ID')
    })

    this.on('submit', PurchaseRequests, async (req) => {
      const [{ ID }] = req.params
      const request = await SELECT.one.from(PurchaseRequests, ID).columns('status')
      if (!request) return req.reject(404, 'Purchase request not found.')
      if (request.status !== 'draft') return req.reject(409, `Only drafts can be submitted (status: ${request.status}).`)
      await UPDATE(PurchaseRequests, ID).set({ status: 'submitted' })
      return SELECT.one.from(PurchaseRequests, ID)
    })

    this.on('approve', PurchaseRequests, async (req) => {
      const [{ ID }] = req.params
      const request = await SELECT.one.from(PurchaseRequests, ID).columns('status', 'createdBy')
      if (!request) return req.reject(404, 'Purchase request not found.')
      if (request.status !== 'submitted') return req.reject(409, 'Only submitted requests can be approved.')
      if (request.createdBy === req.user.id) return req.reject(403, 'You cannot approve your own request.')
      await UPDATE(PurchaseRequests, ID).set({ status: 'approved' })
      return SELECT.one.from(PurchaseRequests, ID)
    })

    return super.init()
  }
}
```

- **`before` handlers** run before CAP's default behaviour. `req.error` collects errors with a target field, so a UI can show them next to the input.
- **`on` handlers** replace the default. Actions have no default, so you implement them.
- **`req.params`** holds the key of the bound entity.
- **The self-approval check** matters for users who hold both roles; `@restrict` alone cannot express "not the same person".
- Every request runs in one database transaction. If a handler throws or calls `req.reject`, CAP rolls back everything that request wrote.

## Run it and call it

Mocked users let you test roles locally. Put them in the development profile in `package.json`, so they never reach production:

```json
"cds": {
  "requires": {
    "[development]": {
      "auth": {
        "kind": "mocked",
        "users": {
          "ana":   { "password": "ana",   "roles": ["Requester"] },
          "ben":   { "password": "ben",   "roles": ["Requester"] },
          "carla": { "password": "carla", "roles": ["Approver"] },
          "dana":  { "password": "dana",  "roles": ["Requester", "Approver"] }
        }
      }
    }
  }
}
```

Start the server with `cds watch`. It serves the service at `/odata/v4/request` and restarts on every change. Create a request with its items in one call:

```bash
curl -s -u ana:ana -X POST localhost:4004/odata/v4/request/PurchaseRequests \
  -H 'Content-Type: application/json' \
  -d '{"title":"Spare parts for line 2","supplier_ID":"S001","amount":1250.5,"currency_code":"EUR",
       "items":[{"description":"Bearing 6204","quantity":10,"unitPrice":12.05}]}'
```

```json
{
  "@odata.context": "$metadata#PurchaseRequests/$entity",
  "ID": "1bcbaa41-…",
  "createdBy": "ana",
  "title": "Spare parts for line 2",
  "supplier_ID": "S001",
  "amount": "1250.50",
  "currency_code": "EUR",
  "status": "draft",
  "items": [
    { "ID": "22744c32-…", "description": "Bearing 6204", "quantity": 10, "unitPrice": "12.05" }
  ]
}
```

Decimals come back as strings, which avoids floating-point surprises in JavaScript clients. A blocked supplier gets a field-level error:

```json
{"error":{"message":"Supplier S003 is blocked.","code":"400","target":"supplier_ID","@Common.numericSeverity":4}}
```

And OData query options work without any code:

```bash
curl -s -u ana:ana "localhost:4004/odata/v4/request/PurchaseRequests?\$select=title,status&\$expand=supplier(\$select=name)"
```

## Test it

Tests start the app in memory and call it over HTTP, so they exercise the same path as a real client, including authorisation:

```js
// test/requests.test.js (excerpt)
import cds from '@sap/cds'
import { test } from 'node:test'
import assert from 'node:assert/strict'

const { GET, POST } = cds.test(import.meta.dirname + '/..', '--in-memory')
const as = (user) => ({ auth: { username: user, password: user } })
const base = '/odata/v4/request'

async function createRequest(user, supplier = 'S001') {
  const { data } = await POST(`${base}/PurchaseRequests`, {
    title: 'Spare parts for line 2', supplier_ID: supplier, amount: 1250.5, currency_code: 'EUR',
    items: [{ description: 'Bearing 6204', quantity: 10, unitPrice: 12.05 }]
  }, as(user))
  return data
}

test('the submit and approve flow enforces status and roles', async () => {
  const pr = await createRequest('ana')
  const url = `${base}/PurchaseRequests(${pr.ID})`
  const submitted = await POST(`${url}/RequestService.submit`, {}, as('ana'))
  assert.equal(submitted.data.status, 'submitted')
  await assert.rejects(POST(`${url}/RequestService.submit`, {}, as('ana')), (e) => e.response.status === 409)
  await assert.rejects(POST(`${url}/RequestService.approve`, {}, as('ana')), (e) => e.response.status === 403)
  const approved = await POST(`${url}/RequestService.approve`, {}, as('carla'))
  assert.equal(approved.data.status, 'approved')
})
```

The full file has seven tests: deep insert, blocked supplier, own-requests-only, the submit and approve flow, self-approval with both roles, approver cannot create, and quantity range. Run them with `npm test`; on the machine used for this guide they take under a second.

## Toward SAP BTP

For production you swap SQLite for SAP HANA Cloud, mocked users for real authentication, and add a deployment descriptor. CAP generates the starting point:

```bash
cds add hana,xsuaa,mta
cds build --production
```

That adds:

- **`@cap-js/hana`** and the production database configuration;
- **`xs-security.json`**, with one scope and role template per role used in your `@restrict` and `@requires` annotations (here `Requester` and `Approver`);
- **`mta.yaml`**, describing the service module, a database deployer and the HANA and XSUAA service instances, with role collections for both roles;
- `"[production]": { "auth": "xsuaa" }` in `package.json`.

The production build writes HANA artefacts to `gen/db` (for example `procurement.PurchaseRequests.hdbtable`) and the runtime to `gen/srv`. From there, `mbt build` and `cf deploy` deploy to SAP BTP, Cloud Foundry environment; assigning the generated role collections to users is a BTP administrator's task.

<aside class="callout warning"><p><strong>Not deployed.</strong> The descriptors above were generated and the production build succeeded, but the app was not deployed to a BTP subaccount for this guide. Service plans and role collection names depend on your subaccount; follow CAP's deployment guide for the current steps.</p></aside>

## Where to go next

- Add a Fiori elements UI with `cds add` and annotations.
- Consume a remote S/4HANA API, as in [CAP or RAP?](/guides/cap-or-rap/), and keep the remote call out of your transaction.
- Add CAP's persistent outbox for calls that must happen only after your commit.
