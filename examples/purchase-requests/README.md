# purchase-requests

A small SAP Cloud Application Programming Model (CAP) app used in the sapfde guide "Building a CAP app from scratch". All data is synthetic.

What it shows:

- a domain model with a managed entity, an association and a composition (`db/schema.cds`)
- a service with instance-based authorisation (`@restrict` with `where: 'createdBy = $user'`) and bound actions (`srv/request-service.cds`)
- validation and a small state machine in event handlers (`srv/request-service.js`)
- HTTP-level tests with `@cap-js/cds-test` and mocked users (`test/requests.test.js`)

## Run it

Requires Node.js 22 or later.

```bash
npm install
npm test           # 7 tests
npx cds watch      # http://localhost:4004, users ana/ben (Requester), carla (Approver), dana (both)
```

Executed on 10 December 2026 with `@sap/cds` 10.2.2, `@sap/cds-dk` 10.2.1, `@cap-js/sqlite` 3.1.3 and Node.js 22.

## Deployment

The guide shows the files `cds add hana,xsuaa,mta` generates and a successful `cds build --production`. Those files are not committed here, and the app was not deployed to SAP BTP for the guide.
