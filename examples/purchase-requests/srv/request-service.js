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
