// Check that every live job link still answers. Run: npm run check:jobs
// Needs network access (run it on your machine or in CI, not in a sandbox without internet).
// Inspect the actual application before marking a role closed. A blocked request alone is inconclusive.
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('src/data/jobs.json', 'utf8'));
const today = new Date().toISOString().slice(0, 10);
const live = data.jobs.filter((j) => !j.closed && !j.pendingVerification && (!j.expires || j.expires >= today));

// Some expired jobs serve a closure notice or redirect to a search page with HTTP 200.
function checkPosting(job, url, html) {
  if (/this position has been filled|this (?:job|position) is no longer available/i.test(html)) {
    throw new Error('Posting reports that the role has closed');
  }
  if (new URL(job.url).hostname !== 'jobs.sap.com') return;
  const final = new URL(url);
  if (final.hostname !== 'jobs.sap.com' || /^\/(?:[a-z]{2}\/)?jobs?\/?$/i.test(final.pathname)) {
    throw new Error('No SAP detail page after redirection');
  }
  if (!job.id.startsWith('REF')) return;
  const blocks = html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  const match = Array.from(blocks, ([, body]) => JSON.parse(body))
    .some((item) => item?.['@type'] === 'JobPosting' && item.identifier?.value === job.id && item.title === job.role);
  if (!match || !/href=["']https:\/\/jobs\.smartrecruiters\.com\//i.test(html)) {
    throw new Error('Confirm the SAP reference, title and application link manually');
  }
}
let bad = 0;
for (const job of live) {
  try {
    const res = await fetch(job.url, { method: 'GET', redirect: 'follow', headers: { 'user-agent': 'sapfde-link-check' }, signal: AbortSignal.timeout(15000) });
    const ok = res.ok;
    if (ok) checkPosting(job, res.url, await res.text());
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${res.status} ${job.id} ${job.url}`);
    if (!ok) bad++;
  } catch (e) {
    console.log(`FAIL ---  ${job.id} ${job.url} (${e.message})`);
    bad++;
  }
}
console.log(`\n${live.length - bad} of ${live.length} postings passed link checks.`);
if (bad) process.exitCode = 1;
