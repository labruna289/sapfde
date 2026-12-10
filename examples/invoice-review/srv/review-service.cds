using { review } from '../db/schema';
using { InvoiceAPI } from './external/InvoiceAPI';

@requires: 'authenticated-user'
service ReviewService {
  // Read-only view over the remote invoices, filtered to the ones that need a human decision.
  @readonly entity Exceptions as projection on InvoiceAPI.Invoices {
    ID, supplier, poNumber, poAmount, amount, currency, postingDate,
    null as deviationPct : Decimal(5, 2)
  };
  @readonly entity Reviews as projection on review.Reviews;

  @requires: 'Reviewer'
  action decide(invoiceID : String(10), decision : String(10), reason : String(500)) returns Reviews;
}
