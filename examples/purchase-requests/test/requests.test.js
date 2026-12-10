import cds from '@sap/cds'
import { test } from 'node:test'
import assert from 'node:assert/strict'

const { GET, POST } = cds.test(import.meta.dirname + '/..', '--in-memory')
const as = (user) => ({ auth: { username: user, password: user } })
const base = '/odata/v4/request'

async function createRequest(user, supplier = 'S001') {
  const { data } = await POST(`${base}/PurchaseRequests`, {
    title: 'Spare parts for line 2', supplier_ID: supplier, amount: 1250.5, currency_code: 'EUR',
    items: [{ description: 'Bearing 6204', quantity: 10, unitPrice: 12.05 }]
  }, as(user))
  return data
}

test('a requester creates a draft with items in one deep insert', async () => {
  const pr = await createRequest('ana')
  assert.equal(pr.status, 'draft')
  assert.equal(pr.createdBy, 'ana')
  const { data } = await GET(`${base}/PurchaseRequests(${pr.ID})?$expand=items`, as('ana'))
  assert.equal(data.items.length, 1)
})

test('a blocked supplier is rejected with a field-level error', async () => {
  await assert.rejects(createRequest('ana', 'S003'), (e) => e.response.status === 400 && /blocked/.test(e.message))
})

test('requesters only see their own requests', async () => {
  await createRequest('ben')
  const { data } = await GET(`${base}/PurchaseRequests`, as('ben'))
  assert.ok(data.value.length >= 1)
  assert.ok(data.value.every((r) => r.createdBy === 'ben'))
})

test('the submit and approve flow enforces status and roles', async () => {
  const pr = await createRequest('ana')
  const url = `${base}/PurchaseRequests(${pr.ID})`
  const submitted = await POST(`${url}/RequestService.submit`, {}, as('ana'))
  assert.equal(submitted.data.status, 'submitted')
  await assert.rejects(POST(`${url}/RequestService.submit`, {}, as('ana')), (e) => e.response.status === 409)
  await assert.rejects(POST(`${url}/RequestService.approve`, {}, as('ana')), (e) => e.response.status === 403)
  const approved = await POST(`${url}/RequestService.approve`, {}, as('carla'))
  assert.equal(approved.data.status, 'approved')
})

test('nobody approves their own request, even with both roles', async () => {
  const pr = await createRequest('dana')
  const url = `${base}/PurchaseRequests(${pr.ID})`
  await POST(`${url}/RequestService.submit`, {}, as('dana'))
  await assert.rejects(POST(`${url}/RequestService.approve`, {}, as('dana')), (e) => e.response.status === 403 && /own request/.test(e.message))
})

test('an approver can read but not create', async () => {
  const { data } = await GET(`${base}/PurchaseRequests`, as('carla'))
  assert.ok(Array.isArray(data.value))
  await assert.rejects(createRequest('carla'), (e) => e.response.status === 403)
})

test('quantity outside the allowed range is rejected', async () => {
  await assert.rejects(POST(`${base}/PurchaseRequests`, {
    title: 'Too many', supplier_ID: 'S001', amount: 1, items: [{ description: 'x', quantity: 0 }]
  }, as('ana')), (e) => e.response.status === 400)
})
