#!/usr/bin/env node
// LinkedIn posting with human approval. Run by .github/workflows/linkedin.yml.
//
//   node scripts/social/linkedin.mjs check     Token works? Who is it? Expiry reminder issue if due.
//   node scripts/social/linkedin.mjs propose   Open an approval issue for the next post in the queue.
//   node scripts/social/linkedin.mjs publish   Publish the post in issue $ISSUE_NUMBER (after "ok" from the owner).
//
// State lives in GitHub issues, never in the repo:
//   - label "linkedin-post": one issue per queued post. Open = waiting for approval; closed = done or skipped.
//   - label "linkedin-token": one issue that records the token's fingerprint (12 hex of its SHA-256, not the
//     token) and the date it was first seen, to warn before LinkedIn's 60-day expiry.
// Env: LINKEDIN_ACCESS_TOKEN (secret), GITHUB_TOKEN, GITHUB_REPOSITORY, ISSUE_NUMBER and COMMENT_BODY (publish), DRY_RUN=1 (optional).
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const LI = process.env.LINKEDIN_ACCESS_TOKEN;
const GH = process.env.GITHUB_TOKEN;
const REPO = process.env.GITHUB_REPOSITORY;
const DRY = process.env.DRY_RUN === '1';
const TOKEN_DAYS = 60, WARN_DAYS = 7;
const QUEUE = JSON.parse(readFileSync(new URL('../../social/linkedin-queue.json', import.meta.url), 'utf8'));

// LinkedIn's versioned API needs a YYYYMM version that is live; two months back always is.
const d = new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - 2);
const LI_VERSION = process.env.LINKEDIN_VERSION || `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}`;

const die = (msg) => { console.error(msg); process.exit(1); };
if (!GH || !REPO) die('GITHUB_TOKEN and GITHUB_REPOSITORY are required.');

async function gh(path, init = {}) {
  const r = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    ...init,
    headers: { authorization: `Bearer ${GH}`, accept: 'application/vnd.github+json', 'content-type': 'application/json', ...init.headers },
  });
  if (!r.ok) die(`GitHub ${init.method ?? 'GET'} ${path}: ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : r.json();
}
const issues = (label, state = 'all') => gh(`/issues?labels=${label}&state=${state}&per_page=100`);
const comment = (n, body) => gh(`/issues/${n}/comments`, { method: 'POST', body: JSON.stringify({ body }) });

async function li(path, init = {}, { versioned = true } = {}) {
  if (!LI) die('LINKEDIN_ACCESS_TOKEN is not set. Add it under Settings → Secrets and variables → Actions.');
  const headers = { authorization: `Bearer ${LI}`, ...init.headers };
  if (versioned) Object.assign(headers, { 'LinkedIn-Version': LI_VERSION, 'X-Restli-Protocol-Version': '2.0.0' });
  return fetch(`https://api.linkedin.com${path}`, { ...init, headers });
}

async function whoami() {
  const r = await li('/v2/userinfo', {}, { versioned: false });
  if (r.status === 401) return null;
  if (!r.ok) die(`LinkedIn userinfo: ${r.status} ${await r.text()}`);
  return r.json(); // { sub, name, ... }
}

// Little Text Format: these characters must be escaped in post commentary.
const escapeText = (s) => s.replace(/[\\|{}@[\]()<>#*_~]/g, (c) => `\\${c}`);

const MARK_START = '<!-- post -->', MARK_END = '<!-- /post -->';
const issueBody = (p) => `${MARK_START}\n${p.text}\n${MARK_END}

**Link card:** [${p.title}](${p.url})

---
- **To publish:** comment \`ok\`. It goes out on LinkedIn within a few minutes.
- **To change the text:** edit it between the markers above (keep the markers), then comment \`ok\`.
- **To skip this post:** close the issue without commenting.

Queue id: \`${p.id}\``;
const textFromIssue = (body) => {
  const a = body.indexOf(MARK_START), b = body.indexOf(MARK_END);
  return a >= 0 && b > a ? body.slice(a + MARK_START.length, b).trim() : null;
};
const idFromIssue = (body) => body.match(/Queue id: `([^`]+)`/)?.[1];

async function ensureLabel(name, color, description) {
  const r = await fetch(`https://api.github.com/repos/${REPO}/labels/${name}`, { headers: { authorization: `Bearer ${GH}` } });
  if (r.status === 404) await gh('/labels', { method: 'POST', body: JSON.stringify({ name, color, description }) });
}

async function check() {
  const me = await whoami();
  await ensureLabel('linkedin-token', 'b60205', 'LinkedIn token expiry tracking');
  const [tracker] = await issues('linkedin-token', 'all');
  const renew = `To renew: generate a new token at https://www.linkedin.com/developers/tools/oauth/token-generator (scopes openid, profile, w_member_social) and replace the LINKEDIN_ACCESS_TOKEN secret at https://github.com/${REPO}/settings/secrets/actions. This issue updates itself on the next check.`;
  if (!me) {
    const body = `The LinkedIn token is expired or invalid, so nothing can be published.\n\n${renew}`;
    if (tracker) { await gh(`/issues/${tracker.number}`, { method: 'PATCH', body: JSON.stringify({ state: 'open', title: 'LinkedIn token expired: renew it', body }) }); }
    else await gh('/issues', { method: 'POST', body: JSON.stringify({ title: 'LinkedIn token expired: renew it', body, labels: ['linkedin-token'] }) });
    die('LinkedIn token is expired or invalid.');
  }
  const fp = createHash('sha256').update(LI).digest('hex').slice(0, 12);
  const today = new Date().toISOString().slice(0, 10);
  const seen = tracker?.body?.match(/fingerprint `([0-9a-f]{12})`, first seen (\d{4}-\d{2}-\d{2})/);
  const since = seen && seen[1] === fp ? seen[2] : today;
  const expires = new Date(Date.parse(since) + TOKEN_DAYS * 864e5).toISOString().slice(0, 10);
  const daysLeft = Math.round((Date.parse(expires) - Date.parse(today)) / 864e5);
  const due = daysLeft <= WARN_DAYS;
  const title = due ? `LinkedIn token expires on ${expires}: renew it` : `LinkedIn token OK until about ${expires}`;
  const body = `Token for **${me.name}** works. Token fingerprint \`${fp}\`, first seen ${since}; LinkedIn tokens last ${TOKEN_DAYS} days, so it expires around **${expires}** (${daysLeft} days).\n\n${renew}`;
  if (tracker) await gh(`/issues/${tracker.number}`, { method: 'PATCH', body: JSON.stringify({ title, body, state: due ? 'open' : 'closed' }) });
  else {
    const created = await gh('/issues', { method: 'POST', body: JSON.stringify({ title, body, labels: ['linkedin-token'] }) });
    if (!due) await gh(`/issues/${created.number}`, { method: 'PATCH', body: JSON.stringify({ state: 'closed' }) });
  }
  console.log(`LinkedIn token OK for ${me.name}. Expires around ${expires} (${daysLeft} days). API version ${LI_VERSION}.`);
}

async function propose() {
  await ensureLabel('linkedin-post', '0a66c2', 'LinkedIn post waiting for approval');
  const all = await issues('linkedin-post', 'all');
  const open = all.filter((i) => i.state === 'open');
  if (open.length) return console.log(`Issue #${open[0].number} is still waiting for approval; not proposing another.`);
  const used = new Set(all.map((i) => idFromIssue(i.body ?? '')));
  const next = QUEUE.find((p) => !used.has(p.id));
  if (!next) return console.log('Queue is empty: every post has been proposed. Add posts to social/linkedin-queue.json.');
  const i = await gh('/issues', { method: 'POST', body: JSON.stringify({ title: `LinkedIn: ${next.title}`, body: issueBody(next), labels: ['linkedin-post'] }) });
  console.log(`Proposed ${next.id} as issue #${i.number}.`);
}

async function uploadImage(owner, imageUrl) {
  const img = await fetch(imageUrl);
  if (!img.ok) return null;
  const init = await li('/rest/images?action=initializeUpload', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ initializeUploadRequest: { owner } }) });
  if (!init.ok) { console.warn(`Image upload skipped: ${init.status} ${await init.text()}`); return null; }
  const { value } = await init.json();
  const put = await fetch(value.uploadUrl, { method: 'PUT', headers: { authorization: `Bearer ${LI}` }, body: Buffer.from(await img.arrayBuffer()) });
  if (!put.ok) { console.warn(`Image upload failed: ${put.status}`); return null; }
  return value.image;
}

async function publish() {
  const n = process.env.ISSUE_NUMBER;
  if (!n) die('ISSUE_NUMBER is required.');
  if (process.env.COMMENT_BODY !== undefined && process.env.COMMENT_BODY.trim().toLowerCase() !== 'ok') return console.log('Comment is not "ok"; nothing to do.');
  const issue = await gh(`/issues/${n}`);
  if (issue.state !== 'open' || !issue.labels.some((l) => l.name === 'linkedin-post')) return console.log(`#${n} is not an open LinkedIn post; nothing to do.`);
  const post = QUEUE.find((p) => p.id === idFromIssue(issue.body ?? ''));
  const text = textFromIssue(issue.body ?? '');
  if (!post || !text) { await comment(n, 'Could not read the post from this issue (queue id or markers missing). Nothing was published.'); die('Malformed issue.'); }
  const me = await whoami();
  if (!me) { await comment(n, 'The LinkedIn token is expired or invalid, so nothing was published. Renew it (see the `linkedin-token` issue) and comment `ok` again.'); die('Token invalid.'); }
  const author = `urn:li:person:${me.sub}`;
  if (DRY) return console.log(`DRY RUN: would publish as ${me.name}:\n${text}\n→ ${post.url}`);
  const thumbnail = await uploadImage(author, post.image);
  const r = await li('/rest/posts', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      author,
      commentary: escapeText(text),
      visibility: 'PUBLIC',
      distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
      content: { article: { source: post.url, title: post.title, description: post.description, ...(thumbnail && { thumbnail }) } },
      lifecycleState: 'PUBLISHED',
      isReshareDisabledByAuthor: false,
    }),
  });
  if (!r.ok) { const err = await r.text(); await comment(n, `LinkedIn rejected the post (${r.status}). Nothing was published.\n\n\`\`\`\n${err.slice(0, 1500)}\n\`\`\``); die(`LinkedIn ${r.status}: ${err}`); }
  const urn = r.headers.get('x-restli-id') ?? r.headers.get('x-linkedin-id');
  const link = urn ? `https://www.linkedin.com/feed/update/${urn}/` : 'your LinkedIn profile';
  await comment(n, `Published on LinkedIn: ${link}`);
  await gh(`/issues/${n}`, { method: 'PATCH', body: JSON.stringify({ state: 'closed', state_reason: 'completed' }) });
  console.log(`Published ${post.id}: ${link}`);
}

const cmd = process.argv[2];
await ({ check, propose, publish }[cmd] ?? (() => die('Usage: linkedin.mjs check|propose|publish')))();
