import test from 'node:test';
import assert from 'node:assert/strict';
import { classify } from '../classify.mjs';

const bw = { keyFigure: 'NET_SALES', period: '2026-06', companyCode: '1000', currency: 'EUR', filters: 'region=ALL', cutOff: '2026-06-30', amount: 100000000 };
const dsp = { ...bw, amount: 98500000 };
const change = { keyFigure: 'NET_SALES', period: '2026-06', companyCode: '1000', currency: 'EUR', approved: true, reference: 'CHG-1', amount: -1500000 };

test('equal totals match', () => assert.equal(classify(bw, { ...bw }, [], 0).status, 'Match'));
test('different cut-offs are timing, even with equal totals', () => {
  assert.equal(classify(bw, { ...dsp, cutOff: '2026-07-01' }, [], 0).status, 'Timing');
  assert.equal(classify(bw, { ...bw, cutOff: '2026-07-01' }, [], 0).status, 'Timing');
});
test('an approved change explains the full gap', () => {
  const result = classify(bw, dsp, [change], 0);
  assert.equal(result.status, 'Known change');
  assert.deepEqual(result.references, ['CHG-1']);
});
test('a partial explanation leaves the rest open', () => {
  const result = classify(bw, dsp, [{ ...change, amount: -1000000 }], 0);
  assert.equal(result.status, 'Unexplained');
  assert.equal(result.open, -500000);
});
test('a change for another company code explains nothing', () => {
  const result = classify(bw, dsp, [{ ...change, companyCode: '2000' }], 0);
  assert.equal(result.status, 'Unexplained');
  assert.equal(result.open, -1500000);
});
test('an unapproved change explains nothing', () => {
  assert.equal(classify(bw, dsp, [{ ...change, approved: false }], 0).status, 'Unexplained');
});
test('another currency is not comparable and reports no difference', () => {
  const result = classify(bw, { ...dsp, currency: 'USD' }, [], 0);
  assert.equal(result.status, 'Not comparable');
  assert.equal('difference' in result, false);
});
test('missing data is not comparable', () => {
  assert.equal(classify(null, dsp, [], 0).status, 'Not comparable');
  assert.equal(classify({ ...bw, cutOff: undefined }, { ...dsp, cutOff: undefined }, [], 0).status, 'Not comparable');
  assert.equal(classify({ ...bw, amount: undefined }, dsp, [], 0).status, 'Not comparable');
});
test('tolerance is inclusive', () => {
  assert.equal(classify(bw, { ...bw, amount: 100000100 }, [], 100).status, 'Match');
  assert.equal(classify(bw, { ...bw, amount: 100000101 }, [], 100).status, 'Unexplained');
});
