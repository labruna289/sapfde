# invoice-review

A small CAP (Node.js) application used in the sapfde guides "CAP or RAP?" and "What an SAP Forward Deployed Engineer actually does".

It reads invoices from a remote API, lists the ones whose amount deviates more than 5% from the purchase order, and records an approve/reject decision in its own database. All data is synthetic. `InvoiceAPI` is an invented stand-in for a remote OData API, not an SAP API.

Tested with Node.js 22, `@sap/cds` 10.2.2, `@sap/cds-dk` 10.2.1 and `@cap-js/sqlite` 3.1.3 (December 2026).

```sh
npm install
npm test                      # 6 tests: filtering, roles, decisions, validation, remote 404, rollback
npx cds watch --with-mocks    # http://localhost:4004, InvoiceAPI mocked in-process
```

To see the OData calls CAP sends to the remote service, run the mock as a separate server and point the app at it:

```sh
npx cds mock InvoiceAPI --port 4005 --in-memory
CDS_CONFIG='{"requires":{"InvoiceAPI":{"credentials":{"url":"http://localhost:4005/odata/v4/invoice-api"}}}}' \
  DEBUG=remote npx cds serve srv --port 4004 --in-memory
```

In production the `[production]` profile in `package.json` resolves the remote system through the BTP destination `INVOICE_API`.
