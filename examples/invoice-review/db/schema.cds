namespace review;
using { cuid, managed } from '@sap/cds/common';

// Decisions are ours: they live in this app's own database, not in the remote system.
entity Reviews : cuid, managed {
  invoiceID : String(10) @mandatory;
  decision  : String(10) @mandatory @assert.range enum { approve; reject; };
  reason    : String(500);
}
