// Check that every live job link still answers. Run: npm run check:jobs
// Needs network access (run it on your machine or in CI, not in a sandbox without internet).
// A posting that fails twice should get "closed": true in src/data/jobs.json and a PR.
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('src/data/jobs.json', 'utf8'));
const live = data.jobs.filter((j) => !j.closed);
let bad = 0;
for (const job of live) {
  try {
    const res = await fetch(job.url, { method: 'GET', redirect: 'follow', headers: { 'user-agent': 'sapfde-link-check' }, signal: AbortSignal.timeout(15000) });
    const ok = res.ok;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${res.status} ${job.id} ${job.url}`);
    if (!ok) bad++;
  } catch (e) {
    console.log(`FAIL ---  ${job.id} ${job.url} (${e.message})`);
    bad++;
  }
}
console.log(`\n${live.length - bad} of ${live.length} links answered.`);
if (bad) process.exitCode = 1;
