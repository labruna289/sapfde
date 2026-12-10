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
