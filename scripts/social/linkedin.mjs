#!/usr/bin/env node
// Human-approved LinkedIn posting. No secrets or network side effects on import.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export const REPO = 'labruna289/sapfde';
export const OWNER_ID = 169486687;
export const BOT_ID = 41898282;
const ATTEMPT = 'linkedin-attempted';
const POST_LABEL = 'linkedin-post';
const TOKEN_LABEL = 'linkedin-token';
const QUEUE_PREFIX = 'linkedin-queue-';
const START = '<!-- post -->';
const END = '<!-- /post -->';
const VERSION = '202610'; // Reviewed version; update deliberately before sunset.
const MAX_IMAGE = 2 * 1024 * 1024;
const WARN_DAYS = 7;

class SafeError extends Error {}
const fail = message => { throw new SafeError(message); };
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const splitLabels = issue => (issue.labels ?? []).map(l => l.name);
const has = (issue, label) => splitLabels(issue).includes(label);
const isBotIssue = issue => !issue.pull_request && issue.user?.id === BOT_ID;
const managed = issue => isBotIssue(issue) && has(issue, POST_LABEL);
const validId = id => typeof id === 'string' && /^[a-z0-9][a-z0-9-]{0,34}$/.test(id);
const validGuide = slug => typeof slug === 'string' && /^[a-z0-9][a-z0-9-]{0,79}$/.test(slug);
const validNumber = n => Number.isSafeInteger(n) && n > 0;
const queueLabel = id => QUEUE_PREFIX + id;
export const escapeText = s => s.replace(/[\\|{}@[\]()<>#*_~]/g, c => '\\' + c);

function parseURL(value, origin) {
  let u;
  try { u = new URL(value); } catch { fail('Invalid URL.'); }
  if (u.origin !== origin || u.username || u.password || u.hash) fail('Unexpected URL origin or credentials.');
  return u;
}

function safeText(value) {
  if (typeof value !== 'string' || value.trim() !== value || !value ||
      value.includes('```') || value.includes(START) || value.includes(END) ||
      /[\u0000-\u0008\u000b-\u001f\u007f]/.test(value) ||
      escapeText(value).length > 3000) fail('Invalid or overlong post text.');
  return value;
}

export function validateQueue(queue) {
  if (!Array.isArray(queue)) fail('Invalid queue.');
  const ids = new Set();
  for (const p of queue) {
    if (!p || !validId(p.id) || ids.has(p.id)) fail('Invalid or duplicate queue ID.');
    ids.add(p.id);
    // A post links to one guide: by default the guide with the post's own ID; extra posts about the
    // same guide (weekly news commentary) use their own ID and name the guide in `guide`.
    const guide = p.guide ?? p.id;
    if (!validGuide(guide)) fail('Invalid guide slug.');
    const url = parseURL(p.url, 'https://sapfde.com');
    if (url.pathname !== '/guides/' + guide + '/' ||
        url.search !== '?utm_source=linkedin&utm_medium=social&utm_campaign=guides')
      fail('Invalid guide URL.');
    const image = parseURL(p.image, 'https://sapfde.com');
    if (image.pathname !== '/og/en/' + guide + '.png' || image.search) fail('Invalid OG image URL.');
    for (const key of ['title', 'description']) {
      if (typeof p[key] !== 'string' || !p[key].trim() || p[key].length > 1000 ||
          /[\r\n<>]/.test(p[key])) fail('Invalid link card metadata.');
    }
    safeText(p.text);
  }
  return queue;
}

export const cardHash = p => createHash('sha256')
  .update(JSON.stringify([p.id, p.url, p.title, p.description, p.image, p.text]))
  .digest('hex');

// A code fence makes the exact approved plain text visible, even if it includes Markdown.
export function issueBody(p, text = p.text) {
  safeText(text);
  return [
    START, '```text', text, '```', END, '',
    '**Link card title:** ' + p.title,
    '**Description:** ' + p.description,
    '**URL:** ' + p.url,
    '**OG image:** ' + p.image, '',
    '---',
    '- **To publish:** after verifying the text and card, the repository owner comments exactly `ok`.',
    '- **To edit:** change only the text inside the fenced block, then add a new `ok` comment.',
    '- **To skip:** close the issue. Do not reopen an already discarded or published proposal.',
    '- An attempted publication is never automatically resent when its result is uncertain.', '',
    'Queue id: `' + p.id + '`',
    '<!-- card-sha256:' + cardHash(p) + ' -->'
  ].join('\n');
}

function bodyId(body) {
  const values = [...String(body ?? '').matchAll(/^Queue id: `([a-z0-9-]+)`$/gm)];
  return values.length === 1 && validId(values[0][1]) ? values[0][1] : null;
}

function queueId(issue) {
  const labels = splitLabels(issue).filter(l => l.startsWith(QUEUE_PREFIX));
  if (labels.length > 1) fail('Ambiguous queue identity.');
  if (labels.length === 1) {
    const id = labels[0].slice(QUEUE_PREFIX.length);
    if (!validId(id)) fail('Invalid queue identity label.');
    return id;
  }
  // Existing proposals predate the dedicated label. Do not guess missing IDs.
  const id = bodyId(issue.body);
  if (!id) fail('A historical proposal is missing its queue identity.');
  return id;
}

function approvedText(issue, p) {
  if (!has(issue, queueLabel(p.id)) || bodyId(issue.body) !== p.id) fail('Proposal must be refreshed before approval.');
  const prefix = START + '\n```text\n';
  const suffix = '\n```\n' + END;
  const body = issue.body ?? '';
  const i = body.indexOf(suffix, prefix.length);
  if (!body.startsWith(prefix) || i < 0) fail('Proposal text markers are invalid.');
  const text = safeText(body.slice(prefix.length, i));
  if (body !== issueBody(p, text)) fail('Proposal metadata changed or the issue must be refreshed. New approval required.');
  return text;
}

function expiry(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(value))
    fail('Configure the actual OAuth expiry in UTC ISO 8601.');
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString() !== value.replace(/Z$/, value.includes('.') ? 'Z' : '.000Z'))
    fail('Invalid OAuth expiry.');
  return timestamp;
}

export function createAutomation({
  env, queue, event = null, fetchImpl = globalThis.fetch, now = Date.now,
  pause = sleep, log = console.log
}) {
  validateQueue(queue);
  const githubToken = env.GITHUB_TOKEN;
  const linkedinToken = env.LINKEDIN_PRODUCTION_ACCESS_TOKEN;
  const version = env.LINKEDIN_VERSION || VERSION;
  if (env.GITHUB_ACTIONS !== 'true' || env.GITHUB_REPOSITORY !== REPO ||
      env.GITHUB_REF !== 'refs/heads/main' || !githubToken) fail('Only the primary GitHub Actions repository is allowed.');
  if (!/^\d{4}(0[1-9]|1[0-2])$/.test(version)) fail('Invalid LinkedIn API version.');

  async function http(url, init = {}) {
    const method = (init.method ?? 'GET').toUpperCase();
    for (let attempt = 0; attempt < 3; attempt++) {
      let response;
      try {
        response = await fetchImpl(url, {
          ...init, redirect: 'error', signal: AbortSignal.timeout(20000)
        });
      } catch {
        if (method === 'GET' && attempt < 2) {
          await pause(1000 * (attempt + 1));
          continue;
        }
        fail('Remote request failed, timed out or redirected.');
      }
      if (method === 'GET' && (response.status === 429 || response.status >= 500) && attempt < 2) {
        const h = response.headers.get('retry-after');
        const seconds = h === null ? 2 * (attempt + 1) :
          /^\d+$/.test(h) ? Number(h) : Math.max(0, (Date.parse(h) - now()) / 1000);
        if (!Number.isFinite(seconds) || seconds > 30) return response;
        await response.body?.cancel();
        await pause(seconds * 1000);
        continue;
      }
      return response;
    }
    fail('Remote request failed.');
  }

  async function json(response) {
    try { return await response.json(); } catch { fail('Invalid remote JSON response.'); }
  }

  function github(path, init = {}) {
    return http('https://api.github.com/repos/' + REPO + path, {
      ...init,
      headers: {
        authorization: 'Bearer ' + githubToken,
        accept: 'application/vnd.github+json',
        'content-type': 'application/json',
        'x-github-api-version': '2022-11-28'
      }
    });
  }

  async function gh(path, method = 'GET', body) {
    const r = await github(path, { method, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
    if (!r.ok) fail('GitHub request failed: HTTP ' + r.status + '.');
    return r.status === 204 ? null : json(r);
  }

  async function pages(path) {
    const items = [];
    const sep = path.includes('?') ? '&' : '?';
    for (let page = 1; page <= 1000; page++) {
      const batch = await gh(path + sep + 'per_page=100&page=' + page);
      if (!Array.isArray(batch)) fail('Unexpected GitHub list response.');
      items.push(...batch);
      if (batch.length < 100) return items;
    }
    fail('GitHub pagination limit exceeded; stop rather than reuse a post.');
  }

  const issues = async label => (await pages('/issues?labels=' + encodeURIComponent(label) + '&state=all'))
    .filter(i => isBotIssue(i) && has(i, label));
  const comment = (n, body) => gh('/issues/' + n + '/comments', 'POST', { body });
  async function ensureLabel(name, color, description) {
    const r = await github('/labels/' + encodeURIComponent(name));
    if (r.status === 404) await gh('/labels', 'POST', { name, color, description });
    else if (!r.ok) fail('GitHub label lookup failed: HTTP ' + r.status + '.');
  }
  async function addLabel(n, name) {
    await gh('/issues/' + n + '/labels', 'POST', { labels: [name] });
  }
  async function removeAttempt(n) {
    await gh('/issues/' + n + '/labels/' + ATTEMPT, 'DELETE');
  }

  function li(path, init = {}, versioned = true) {
    if (!linkedinToken) fail('Production LinkedIn credential is not configured.');
    return http('https://api.linkedin.com' + path, {
      ...init,
      headers: {
        authorization: 'Bearer ' + linkedinToken,
        ...(init.body ? { 'content-type': 'application/json' } : {}),
        ...(versioned ? { 'LinkedIn-Version': version, 'X-Restli-Protocol-Version': '2.0.0' } : {})
      }
    });
  }

  async function whoami() {
    if (!env.LINKEDIN_EXPECTED_SUB) fail('Expected LinkedIn account is not configured.');
    const r = await li('/v2/userinfo', {}, false);
    if (!r.ok) fail('LinkedIn identity check failed: HTTP ' + r.status + '.');
    const me = await json(r);
    if (typeof me.sub !== 'string' || !/^[A-Za-z0-9_-]+$/.test(me.sub) ||
        me.sub !== env.LINKEDIN_EXPECTED_SUB) fail('Unexpected LinkedIn account.');
    return me.sub;
  }

  function requireScheduledOrManual() {
    if (env.GITHUB_EVENT_NAME === 'schedule') return;
    if (env.GITHUB_EVENT_NAME === 'workflow_dispatch' && env.GITHUB_ACTOR_ID === String(OWNER_ID) &&
        env.GITHUB_TRIGGERING_ACTOR === 'labruna289') return;
    fail('Action requires a schedule or owner manual request.');
  }

  async function check() {
    requireScheduledOrManual();
    await ensureLabel(TOKEN_LABEL, 'b60205', 'LinkedIn token renewal reminder');
    const trackers = await issues(TOKEN_LABEL);
    if (trackers.length > 1) fail('Multiple token trackers; resolve before updating.');
    const tracker = trackers[0];
    const renew = 'Renew the OAuth grant with openid, profile and w_member_social; update the protected environment credential and expiry together. See docs/linkedin-automation.md.';
    let failed = false, due = true, title, body;
    try {
      const until = expiry(env.LINKEDIN_EXPIRES_AT);
      if (until <= now()) fail('Configured OAuth token has expired.');
      await whoami();
      const days = Math.floor((until - now()) / 864e5);
      due = days <= WARN_DAYS;
      title = due ? 'LinkedIn token renewal required' : 'LinkedIn identity check successful';
      body = 'Configured identity verified. Publishing permissions were NOT tested.\n\n' +
        'Recorded OAuth expiry (UTC): ' + new Date(until).toISOString() + ' (' + days + ' whole days remaining).\n\n' + renew;
    } catch (e) {
      failed = true;
      title = 'LinkedIn configuration or identity check requires attention';
      body = (e instanceof SafeError ? e.message : 'Identity check failed.') + '\n\nNo publication was attempted.\n\n' + renew;
    }
    if (tracker) await gh('/issues/' + tracker.number, 'PATCH', { title, body, state: due ? 'open' : 'closed' });
    else {
      const created = await gh('/issues', 'POST', { title, body, labels: [TOKEN_LABEL] });
      if (!due) await gh('/issues/' + created.number, 'PATCH', { state: 'closed' });
    }
    if (failed) fail('LinkedIn configuration or identity check requires attention.');
    log('LinkedIn identity checked; publication scope was not tested.');
  }

  async function propose() {
    requireScheduledOrManual();
    await ensureLabel(POST_LABEL, '0a66c2', 'LinkedIn proposal');
    const all = await issues(POST_LABEL);
    const ids = new Map();
    for (const i of all) {
      const id = queueId(i);
      if (ids.has(id)) fail('Duplicate historical proposals; reconcile before continuing.');
      ids.set(id, i);
    }
    const open = all.filter(i => i.state === 'open');
    if (open.length > 1) fail('Multiple open proposals; reconcile before continuing.');
    if (open.length) {
      const i = open[0], id = queueId(i);
      if (has(i, ATTEMPT)) {
        log('A publication attempt remains unresolved; no new proposal.');
        return;
      }
      const p = queue.find(p => p.id === id);
      if (!p) fail('The open proposal has no queue entry.');
      try {
        approvedText(i, p);
        log('An open proposal is waiting for approval.');
        return;
      } catch (e) {
        if (!(e instanceof SafeError)) throw e;
      }
      // Legacy or changed metadata: replace with the current reviewed queue copy.
      // Compare just before changing; never resurrect a closed or attempted issue.
      const current = await gh('/issues/' + i.number);
      if (!managed(current) || current.state !== 'open' || has(current, ATTEMPT) ||
          current.body !== i.body || queueId(current) !== id) fail('Proposal changed during refresh.');
      await ensureLabel(queueLabel(id), '0a66c2', 'LinkedIn queue identity');
      // Keep other labels. Stable label first (still cannot publish until the body matches).
      await addLabel(i.number, queueLabel(id));
      await gh('/issues/' + i.number, 'PATCH', { title: 'LinkedIn: ' + p.title, body: issueBody(p) });
      log('Refreshed legacy or changed proposal. A new owner approval is required.');
      return;
    }
    const next = queue.find(p => !ids.has(p.id));
    if (!next) { log('Queue is empty.'); return; }
    await ensureLabel(queueLabel(next.id), '0a66c2', 'LinkedIn queue identity');
    await gh('/issues', 'POST', { title: 'LinkedIn: ' + next.title, body: issueBody(next), labels: [POST_LABEL, queueLabel(next.id)] });
    log('Proposed the next post.');
  }

  function approvalEvent() {
    if (env.LINKEDIN_PUBLICATION_AUTHORIZED !== 'true') fail('LinkedIn publishing is not enabled.');
    if (env.GITHUB_EVENT_NAME !== 'issue_comment' || event?.action !== 'created' ||
        event.repository?.full_name !== REPO || event.repository?.owner?.id !== OWNER_ID ||
        event.comment?.user?.id !== OWNER_ID || event.comment?.user?.type !== 'User' ||
        event.comment?.body !== 'ok' || !validNumber(event.comment?.id) ||
        !validNumber(event.issue?.number) || !managed(event.issue) || event.issue.state !== 'open' ||
        !event.comment.created_at || event.comment.updated_at !== event.comment.created_at)
      fail('Unauthorized or invalid approval event.');
    return event;
  }

  async function verifyApproval(e) {
    const n = e.issue.number;
    const issue = await gh('/issues/' + n);
    const c = await gh('/issues/comments/' + e.comment.id);
    if (!managed(issue) || issue.number !== n || issue.state !== 'open' ||
        issue.body !== e.issue.body || c.id !== e.comment.id ||
        c.user?.id !== OWNER_ID || c.body !== 'ok' ||
        c.updated_at !== e.comment.updated_at ||
        c.issue_url !== 'https://api.github.com/repos/' + REPO + '/issues/' + n)
      fail('Approval is no longer valid. Review the current issue again.');
    return issue;
  }

  async function readPNG(response) {
    if (!response.body) fail('Missing OG image body.');
    const reader = response.body.getReader();
    const chunks = [];
    let total = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > MAX_IMAGE) {
          await reader.cancel();
          fail('OG image is too large.');
        }
        chunks.push(Buffer.from(value));
      }
    } catch (e) {
      if (e instanceof SafeError) throw e;
      fail('Could not read OG image.');
    } finally { reader.releaseLock(); }
    const bytes = Buffer.concat(chunks, total);
    if (bytes.length < 33 || bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' ||
        bytes.subarray(12, 16).toString('ascii') !== 'IHDR' ||
        bytes.readUInt32BE(16) !== 1200 || bytes.readUInt32BE(20) !== 630)
      fail('Invalid OG PNG or dimensions.');
    return bytes;
  }

  async function uploadImage(owner, imageUrl) {
    const source = parseURL(imageUrl, 'https://sapfde.com');
    if (!source.pathname.startsWith('/og/en/')) fail('Unexpected OG image path.');
    const img = await http(source.href);
    if (img.status !== 200 || img.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'image/png')
      fail('OG image is unavailable or not PNG.');
    const bytes = await readPNG(img);
    const init = await li('/rest/images?action=initializeUpload', {
      method: 'POST', body: JSON.stringify({ initializeUploadRequest: { owner } })
    });
    if (!init.ok) fail('LinkedIn image initialization failed: HTTP ' + init.status + '.');
    const { value } = await json(init);
    if (!value || typeof value.image !== 'string' || !/^urn:li:image:[A-Za-z0-9_-]+$/.test(value.image) ||
        !Number.isFinite(value.uploadUrlExpiresAt) || value.uploadUrlExpiresAt <= now())
      fail('Invalid or expired LinkedIn image upload.');
    const upload = parseURL(value.uploadUrl, 'https://www.linkedin.com');
    if (!upload.pathname.startsWith('/dms-uploads/')) fail('Unexpected LinkedIn upload URL.');
    const put = await http(upload.href, {
      method: 'PUT', headers: { authorization: 'Bearer ' + linkedinToken, 'content-type': 'image/png' },
      body: bytes
    });
    if (!put.ok) fail('LinkedIn image upload failed: HTTP ' + put.status + '.');
    return value.image;
  }

  const marker = id => '<!-- linkedin-attempt:' + id + ' -->';
  async function publish() {
    const e = approvalEvent();
    const n = e.issue.number;
    const issue = await verifyApproval(e);
    if (has(issue, ATTEMPT)) { log('Publication already attempted; resend blocked.'); return; }
    const id = queueId(issue);
    const p = queue.find(p => p.id === id);
    if (!p) fail('Unknown queue entry.');
    const text = approvedText(issue, p);
    const all = await issues(POST_LABEL);
    if (all.some(i => i.number !== n && queueId(i) === id)) fail('Duplicate queue proposal; publication blocked.');
    const comments = await pages('/issues/' + n + '/comments');
    if (comments.some(c => c.user?.id === BOT_ID && String(c.body).includes(marker(e.comment.id))))
      fail('This approval already attempted publication. Use a new approval after reconciliation.');
    if (expiry(env.LINKEDIN_EXPIRES_AT) <= now()) fail('Configured OAuth token has expired.');
    const author = 'urn:li:person:' + await whoami();
    const thumbnail = await uploadImage(author, p.image);

    // Recheck the live snapshot after slow network calls and BEFORE reserving.
    const current = await verifyApproval(e);
    approvedText(current, p);
    if (has(current, ATTEMPT)) { log('Publication already attempted; resend blocked.'); return; }
    await ensureLabel(ATTEMPT, 'b60205', 'Attempted publication; do not resend without reconciliation');
    await addLabel(n, ATTEMPT);
    // Persist the consuming approval as well, so removing the lock does not replay an old event.
    await comment(n, marker(e.comment.id) + '\nPublication attempt reserved. If the result is uncertain, reconcile before sending again.');
    try {
      const reserved = await verifyApproval(e);
      if (!has(reserved, ATTEMPT)) fail('Publication reservation was removed.');
      if (expiry(env.LINKEDIN_EXPIRES_AT) <= now()) fail('Configured OAuth token has expired.');
    } catch (e) {
      // The POST has not been called yet; safely release.
      await removeAttempt(n);
      throw e;
    }

    let response;
    try {
      response = await li('/rest/posts', {
        method: 'POST',
        body: JSON.stringify({
          author, commentary: escapeText(text), visibility: 'PUBLIC',
          distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
          content: { article: { source: p.url, title: p.title, description: p.description, thumbnail } },
          lifecycleState: 'PUBLISHED', isReshareDisabledByAuthor: false
        })
      });
    } catch {
      fail('Unknown LinkedIn publication outcome. Automatic resend blocked.');
    }
    // Explicit authentication, version and rate-limit rejections are not success;
    // never replay the consumed approval, even after releasing the reservation.
    if ([401, 403, 426, 429].includes(response.status)) {
      await comment(n, 'LinkedIn rejected the publication (HTTP ' + response.status +
        '). Resolve the problem and add a new owner approval.' +
        (response.status === 429 ? ' Respect the API rate limit before trying again.' : ''));
      await removeAttempt(n);
      fail('LinkedIn rejected the publication: HTTP ' + response.status + '.');
    }
    const urn = response.headers.get('x-restli-id');
    if (response.status !== 201 || !/^urn:li:(share|ugcPost):\d+$/.test(urn ?? ''))
      fail('Publication outcome unconfirmed. Automatic resend blocked.');
    const link = 'https://www.linkedin.com/feed/update/' + urn + '/';
    await comment(n, 'Published on LinkedIn: ' + link);
    await gh('/issues/' + n, 'PATCH', { state: 'closed', state_reason: 'completed' });
    log('LinkedIn publication confirmed.');
  }

  return { check, propose, publish };
}

async function main() {
  const command = process.argv[2];
  if (!['check', 'propose', 'publish'].includes(command)) fail('Usage: linkedin.mjs check|propose|publish');
  const env = process.env;
  const queue = JSON.parse(readFileSync(new URL('../../social/linkedin-queue.json', import.meta.url), 'utf8'));
  const event = command === 'publish' ? JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8')) : null;
  await createAutomation({ env, queue, event })[command]();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { await main(); }
  catch (e) {
    // Never print remote bodies, stack traces, upload URLs, OAuth identity or credentials.
    console.error(e instanceof SafeError ? e.message : 'LinkedIn automation failed. Review the configuration and run status.');
    process.exitCode = 1;
  }
}
