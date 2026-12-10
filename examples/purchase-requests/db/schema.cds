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
