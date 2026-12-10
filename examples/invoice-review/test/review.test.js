const cds = require('@sap/cds')
const { test, describe } = require('node:test')
const assert = require('node:assert')

const { POST, GET, axios } = cds.test(__dirname + '/..', '--with-mocks', '--in-memory')
axios.defaults.auth = { username: 'alice', password: '' } // mocked user with the Reviewer role

describe('invoice review', () => {
  test('lists only invoices that deviate more than 5% from the PO', async () => {
    const { data } = await GET('/odata/v4/review/Exceptions')
    const ids = data.value.map((i) => i.ID).sort()
    assert.deepStrictEqual(ids, ['5100000002', '5100000004'])
    assert.strictEqual(data.value.find((i) => i.ID === '5100000002').deviationPct, 15.5)
  })

  test('users without the Reviewer role cannot decide', async () => {
    await assert.rejects(
      POST('/odata/v4/review/decide', { invoiceID: '5100000002', decision: 'approve' }, { auth: { username: 'bob', password: '' } }),
      /403|Forbidden/
    )
  })

  test('records a decision', async () => {
    const { status, data } = await POST('/odata/v4/review/decide', { invoiceID: '5100000002', decision: 'approve' })
    assert.strictEqual(status, 200)
    assert.strictEqual(data.decision, 'approve')
  })

  test('rejects a rejection without a reason', async () => {
    await assert.rejects(POST('/odata/v4/review/decide', { invoiceID: '5100000004', decision: 'reject' }), /needs a reason/)
  })

  test('unknown invoice: 404 from the remote check, nothing written', async () => {
    await assert.rejects(POST('/odata/v4/review/decide', { invoiceID: '9999999999', decision: 'approve' }), /not found/)
    const { data } = await GET(`/odata/v4/review/Reviews?$filter=invoiceID eq '9999999999'`)
    assert.strictEqual(data.value.length, 0)
  })

  test('second decision fails after the insert, and the insert is rolled back', async () => {
    await assert.rejects(POST('/odata/v4/review/decide', { invoiceID: '5100000002', decision: 'reject', reason: 'Duplicate' }), /already has a decision/)
    const { data } = await GET(`/odata/v4/review/Reviews?$filter=invoiceID eq '5100000002'`)
    assert.strictEqual(data.value.length, 1, 'only the first decision remains')
    assert.strictEqual(data.value[0].decision, 'approve')
  })
})
