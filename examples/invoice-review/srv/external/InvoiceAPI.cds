// Stand-in for a remote invoice API owned by another system (for example an S/4HANA OData API).
// Synthetic: the entity and field names are invented for this example, not an SAP API.
@cds.external
service InvoiceAPI {
  entity Invoices {
    key ID          : String(10);
        supplier    : String(40);
        poNumber    : String(10);
        poAmount    : Decimal(15, 2);
        amount      : Decimal(15, 2);
        currency    : String(3);
        postingDate : Date;
  }
}
