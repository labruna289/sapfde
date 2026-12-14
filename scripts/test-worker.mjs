#!/usr/bin/env node
// Checks worker/index.js (run by `npm test`): every non-canonical URL reaches its final address in one 301.
import worker from '../worker/index.js';
const env = { ASSETS: { fetch: () => new Response('asset') } };
const cases = [
  ['http://sapfde.com/', 'https://sapfde.com/'],
  ['http://www.sapfde.com/guides?x=1', 'https://sapfde.com/guides/?x=1'],
  ['https://www.sapfde.com/es/guias/cap-o-rap/', 'https://sapfde.com/es/guias/cap-o-rap/'],
  ['https://fdesap.com/topics/cap', 'https://sapfde.com/topics/cap/'],
  ['https://sapfde.workers.dev/about/', 'https://sapfde.com/about/'],
  ['https://sapfde.com/es', 'https://sapfde.com/es/'],
  ['http://www.sapfde.com/how-we-verify', 'https://sapfde.com/editorial-standards/'],
  ['https://sapfde.com/es/como-verificamos/', 'https://sapfde.com/es/estandares-editoriales/'],
  ['https://sapfde.com/guides/', null],
  ['https://sapfde.com/rss.xml', null],
  ['https://sapfde.com/favicon.ico', null],
];
let bad = 0;
for (const [from, to] of cases) {
  const r = await worker.fetch(new Request(from), env);
  const got = r.status === 301 ? r.headers.get('location') : null;
  if (got !== to || (to && r.status !== 301)) { console.error(`${from}: expected ${to ?? 'served'}, got ${r.status} ${got ?? ''}`); bad++; }
}
if (bad) process.exit(1);
console.log(`Worker: ${cases.length} redirect cases OK.`);
