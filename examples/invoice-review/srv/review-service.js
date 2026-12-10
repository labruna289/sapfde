const cds = require('@sap/cds')

// Invoices whose amount differs from the purchase order by more than this share need a review.
const THRESHOLD = 0.05

module.exports = class ReviewService extends cds.ApplicationService {
  async init() {
    const remote = await cds.connect.to('InvoiceAPI')
    const { Invoices } = remote.entities
    const { Reviews } = cds.entities('review')

    // Exceptions are computed from remote data: CAP sends the query to the remote service
    // (OData in production, the local mock in development) and we filter the result here.
    this.on('READ', 'Exceptions', async () => {
      const invoices = await remote.run(SELECT.from(Invoices).columns('ID', 'supplier', 'poNumber', 'poAmount', 'amount', 'currency', 'postingDate'))
      return invoices
        .map((i) => ({ ...i, deviationPct: Number((((i.amount - i.poAmount) / i.poAmount) * 100).toFixed(2)) }))
        .filter((i) => Math.abs(i.deviationPct) > THRESHOLD * 100)
    })

    this.on('decide', async (req) => {
      const { invoiceID, decision, reason } = req.data
      if (decision === 'reject' && !reason) return req.error(400, 'A rejection needs a reason.')

      // The invoice must exist in the remote system. This read is not part of our database
      // transaction: if the remote call fails, nothing has been written yet.
      const invoice = await remote.run(SELECT.one.from(Invoices).where({ ID: invoiceID }))
      if (!invoice) return req.error(404, `Invoice ${invoiceID} not found in the invoice API.`)

      // Local write: runs in the request's database transaction and is committed only
      // if the whole handler succeeds.
      const review = { invoiceID, decision, reason }
      await INSERT.into(Reviews).entries(review)

      // Business rule checked after the write, to show that a later failure rolls it back.
      const count = await SELECT.one`count(*) as n`.from(Reviews).where({ invoiceID })
      if (count.n > 1) return req.reject(409, `Invoice ${invoiceID} already has a decision.`)

      return SELECT.one.from(Reviews).where({ invoiceID })
    })

    return super.init()
  }
}
