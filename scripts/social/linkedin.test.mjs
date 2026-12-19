import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createAutomation, validateQueue, issueBody, escapeText, REPO, OWNER_ID, BOT_ID } from './linkedin.mjs';

const queue = JSON.parse(readFileSync(new URL('../../social/linkedin-queue.json', import.meta.url), 'utf8'));
const FIXED = Date.parse('2026-12-18T12:00:00Z');
const FAKE_GH = 'synthetic-github-credential';
const FAKE_LI = 'synthetic-linkedin-credential';
const owner = { id: OWNER_ID, type: 'User', login: 'labruna289' };
const bot = { id: BOT_ID, type: 'Bot', login: 'github-actions[bot]' };
const ghOrigin = 'https://api.github.com/repos/' + REPO;
const post = queue[0];
const label = name => ({ name });
const issue = (p = post, number = 1, overrides = {}) => ({
  number, user: bot, state: 'open', body: issueBody(p),
  labels: [label('linkedin-post'), label('linkedin-queue-' + p.id)], ...overrides
});
const approval = (n = 1, id = 100) => ({
  id, user: owner, body: 'ok', issue_url: ghOrigin + '/issues/' + n,
  created_at: '2026-12-18T11:58:00Z', updated_at: '2026-12-18T11:58:00Z'
});
const eventFor = (i = issue(), c = approval(i.number)) => ({
  action: 'created', repository: { full_name: REPO, owner }, issue: structuredClone(i),
  comment: structuredClone(c)
});
const baseEnv = {
  GITHUB_ACTIONS: 'true', GITHUB_REPOSITORY: REPO, GITHUB_REF: 'refs/heads/main',
  GITHUB_EVENT_NAME: 'issue_comment', GITHUB_TOKEN: FAKE_GH,
  LINKEDIN_PRODUCTION_ACCESS_TOKEN: FAKE_LI, LINKEDIN_EXPECTED_SUB: 'fakeSub',
  LINKEDIN_EXPIRES_AT: '2027-01-31T12:00:00Z',
  LINKEDIN_PUBLICATION_AUTHORIZED: 'true'
};
const response = (data, status = 200, headers = {}) =>
  new Response(data === null ? null : JSON.stringify(data), { status, headers });

function harness({ records = [issue()], comments = [approval()], options = {}, env = {} } = {}) {
  const state = {
    records: structuredClone(records), comments: structuredClone(comments),
    labels: new Set(['linkedin-post','linkedin-token','linkedin-attempted', ...records.flatMap(i => i.labels.map(l => l.name))]),
    calls: [], logs: [], pause: [], posts: [], uploads: 0, clock: FIXED,
    attempts: 0, initAttempts: 0, identityAttempts: 0, ...options
  };
  const rawError = { message: 'never expose ' + FAKE_LI + ' ' + FAKE_GH };
  function addComment(n, body) {
    const c = { id: 10000 + state.comments.length, user: bot, body, issue_url: ghOrigin + '/issues/' + n };
    state.comments.push(c);
    return c;
  }
  async function fakeFetch(input, init) {
    const url = new URL(input);
    const method = init.method ?? 'GET';
    assert.equal(init.redirect, 'error');
    assert.ok(init.signal instanceof AbortSignal);
    state.calls.push({ url: url.href, method });
    let body;
    if (typeof init.body === 'string') body = JSON.parse(init.body);
    if (url.href.startsWith(ghOrigin + '/')) {
      assert.equal(init.headers.authorization, 'Bearer ' + FAKE_GH);
      const path = url.pathname.slice(new URL(ghOrigin).pathname.length);
      const readPage = a => a.slice((Number(url.searchParams.get('page') ?? '1') - 1) * 100, Number(url.searchParams.get('page') ?? '1') * 100);
      if (path === '/issues' && method === 'GET') return response(readPage(state.records.filter(i => i.labels.some(l => l.name === url.searchParams.get('labels')))));
      if (path === '/issues' && method === 'POST') {
        const created = { number: 1 + Math.max(0, ...state.records.map(i => i.number)), state: 'open', body: body.body,
          title: body.title, user: bot, labels: body.labels.map(label) };
        state.records.push(created);
        return response(created, 201);
      }
      if (path === '/labels' && method === 'POST') {
        state.labels.add(body.name);
        return response({ name: body.name }, 201);
      }
      if (path.startsWith('/labels/')) {
        const name = decodeURIComponent(path.slice(8));
        return state.labels.has(name) ? response({ name }) : response({}, 404);
      }
      const cMatch = path.match(/^\/issues\/comments\/(\d+)$/);
      if (cMatch) {
        const c = state.comments.find(c => c.id === Number(cMatch[1]));
        return c ? response(c) : response({}, 404);
      }
      const m = path.match(/^\/issues\/(\d+)(?:\/(.*))?$/);
      if (!m) throw Error('Unexpected mocked GitHub route');
      const n = Number(m[1]), suffix = m[2], record = state.records.find(i => i.number === n);
      if (!record) return response({}, 404);
      if (!suffix && method === 'GET') return response(record);
      if (!suffix && method === 'PATCH') {
        if (state.closeFails && body.state === 'closed') return response(rawError, 500);
        Object.assign(record, body);
        return response(record);
      }
      if (suffix === 'comments' && method === 'GET') return response(readPage(state.comments.filter(c => c.issue_url === ghOrigin + '/issues/' + n)));
      if (suffix === 'comments' && method === 'POST') {
        if (state.reserveFails && body.body.startsWith('<!-- linkedin-attempt:')) return response(rawError, 500);
        if (state.confirmFails && body.body.startsWith('Published on LinkedIn:')) return response(rawError, 500);
        return response(addComment(n, body.body), 201);
      }
      if (suffix === 'labels' && method === 'POST') {
        for (const name of body.labels) if (!record.labels.some(l => l.name === name)) record.labels.push(label(name));
        return response(record.labels);
      }
      if (suffix === 'labels/linkedin-attempted' && method === 'DELETE') {
        record.labels = record.labels.filter(l => l.name !== 'linkedin-attempted');
        return response(null, 204);
      }
      throw Error('Unexpected mocked issue operation');
    }
    if (url.origin === 'https://sapfde.com') {
      assert.equal(init.headers?.authorization, undefined);
      if (state.imageStatus) return response(rawError, state.imageStatus);
      const png = Buffer.alloc(state.largeImage ? 2 * 1024 * 1024 + 1 : 40);
      Buffer.from('89504e470d0a1a0a','hex').copy(png);
      png.write('IHDR', 12);
      png.writeUInt32BE(state.badDimensions ? 1 : 1200, 16);
      png.writeUInt32BE(630, 20);
      return new Response(png, { status: 200, headers: { 'content-type': state.badMime ? 'text/html' : 'image/png' } });
    }
    if (url.origin === 'https://api.linkedin.com') {
      assert.equal(init.headers.authorization, 'Bearer ' + FAKE_LI);
      if (url.pathname === '/v2/userinfo') {
        state.identityAttempts++;
        assert.equal(init.headers['LinkedIn-Version'], undefined);
        if (state.identityRetry && state.identityAttempts === 1) return response(rawError, 429, { 'retry-after': '1' });
        if (state.identityStatus) return response(rawError, state.identityStatus);
        return response({ sub: state.wrongSub ? 'wrong-account' : 'fakeSub', name: 'Never print this name' });
      }
      assert.equal(init.headers['LinkedIn-Version'], '202610');
      assert.equal(init.headers['X-Restli-Protocol-Version'], '2.0.0');
      if (url.pathname === '/rest/images') {
        state.initAttempts++;
        assert.equal(method, 'POST');
        assert.equal(url.search, '?action=initializeUpload');
        assert.equal(body.initializeUploadRequest.owner, 'urn:li:person:fakeSub');
        if (state.initFails) return response(rawError, 401);
        return response({ value: {
          image: 'urn:li:image:testAsset', uploadUrlExpiresAt: state.expiredUpload ? FIXED - 1 : FIXED + 3600000,
          uploadUrl: state.foreignUpload ? 'https://example.invalid/upload' : 'https://www.linkedin.com/dms-uploads/test?secret=synthetic'
        } });
      }
      if (url.pathname === '/rest/posts') {
        assert.equal(method, 'POST');
        state.attempts++;
        assert.ok(state.records[0].labels.some(l => l.name === 'linkedin-attempted'), 'reservation must precede POST');
        assert.ok(state.comments.some(c => c.user.id === BOT_ID && c.body.includes('<!-- linkedin-attempt:')));
        state.posts.push(body);
        if (state.lostResponse) throw Error(rawError.message);
        return response(null, state.postStatus ?? 201, state.missingUrn ? {} : { 'x-restli-id': 'urn:li:share:123' });
      }
    }
    if (url.origin === 'https://www.linkedin.com') {
      assert.equal(method, 'PUT');
      assert.equal(init.headers.authorization, 'Bearer ' + FAKE_LI);
      state.uploads++;
      if (state.closeDuringUpload) state.records[0].state = 'closed';
      if (state.editDuringUpload) state.records[0].body += '\nchanged';
      if (state.expireDuringUpload) state.clock = Date.parse(baseEnv.LINKEDIN_EXPIRES_AT) + 1;
      return state.putFails ? response(rawError, 500) : response(null, 201);
    }
    throw Error('Unexpected mocked request; no real network is allowed');
  }
  function automation(event = eventFor(records[0] ?? issue()), eventEnv = {}) {
    return createAutomation({
      env: { ...baseEnv, ...env, ...eventEnv }, queue,
      event, fetchImpl: fakeFetch, now: () => state.clock,
      pause: async ms => state.pause.push(ms), log: s => state.logs.push(s)
    });
  }
  return { state, automation };
}

test('queue posts are unique, link published guides and match the bilingual draft document', () => {
  assert.ok(validateQueue(queue).length >= 11);
  const doc = readFileSync(new URL('../../docs/linkedin-posts.md', import.meta.url), 'utf8');
  for (const p of queue) {
    assert.ok(doc.includes(p.text), 'missing exact English copy: ' + p.id);
    assert.ok(doc.includes(p.url));
    const guide = readFileSync(new URL('../../src/content/guides/en/' + (p.guide ?? p.id) + '.md', import.meta.url), 'utf8');
    assert.match(guide, /^status: published$/m, 'post links an unpublished guide: ' + p.id);
  }
  const extra = { ...post, id: 'news-20261221', guide: post.id };
  assert.equal(validateQueue([post, extra]).length, 2);
  assert.throws(() => validateQueue([{ ...extra, guide: 'other-guide' }]), /Invalid/);
  assert.throws(() => validateQueue([{ ...extra, guide: '../x' }]), /Invalid guide/);
  assert.throws(() => validateQueue([post, post]), /duplicate/);
  assert.throws(() => validateQueue([{ ...post, image: 'https://example.invalid/og.png' }]), /origin/);
});

test('correct Little Text Format escaping and literal plain-text proposal', () => {
  for (const c of '\\|{}@[]()<>#*_~') assert.equal(escapeText(c), '\\' + c);
  assert.ok(issueBody(post).includes('```text\n' + post.text));
  assert.throws(() => issueBody(post, 'bad\n```\ntext'), /Invalid/);
});

test('valid approval publishes correct article with thumbnail and durable reservation', async () => {
  const h = harness();
  await h.automation().publish();
  const st = h.state;
  assert.equal(st.attempts, 1);
  assert.deepEqual(st.posts[0].content.article, {
    source: post.url, title: post.title, description: post.description, thumbnail: 'urn:li:image:testAsset'
  });
  assert.equal(st.posts[0].commentary, escapeText(post.text));
  assert.equal(st.records[0].state, 'closed');
  assert.ok(st.comments.some(c => c.body === 'Published on LinkedIn: https://www.linkedin.com/feed/update/urn:li:share:123/'));
});

test('owner can edit only visible text before fresh approval', async () => {
  const edited = issue(post, 1, { body: issueBody(post, 'An owner-approved edit.') });
  const h = harness({ records: [edited] });
  await h.automation(eventFor(edited)).publish();
  assert.equal(h.state.posts[0].commentary, 'An owner-approved edit.');
});

for (const [name, mutate] of [
  ['external commenter', e => { e.comment.user.id = 42; }],
  ['third-party issue', e => { e.issue.user.id = 42; }],
  ['pull request', e => { e.issue.pull_request = {}; }],
  ['wrong repository', e => { e.repository.full_name = 'someone/fork'; }],
  ['edited event', e => { e.action = 'edited'; }],
  ['changed comment timestamp', e => { e.comment.updated_at = '2026-12-18T11:59:00Z'; }],
  ['wrong command', e => { e.comment.body = 'ok; anything else'; }]
]) {
  test('rejects ' + name + ' before network', async () => {
    const h = harness();
    const e = eventFor();
    mutate(e);
    await assert.rejects(h.automation(e).publish(), /Unauthorized/);
    assert.equal(h.state.calls.length, 0);
  });
}

test('publication gate absent/false blocks all calls', async () => {
  const h = harness({ env: { LINKEDIN_PUBLICATION_AUTHORIZED: 'false' } });
  await assert.rejects(h.automation().publish(), /not enabled/);
  assert.equal(h.state.calls.length, 0);
});

test('fork or non-main environment fails closed', () => {
  const h = harness({ env: { GITHUB_REF: 'refs/heads/fork' } });
  assert.throws(() => h.automation(), /primary/);
  assert.equal(h.state.calls.length, 0);
});

test('body changed after approval is rejected', async () => {
  const h = harness();
  h.state.records[0].body = issueBody(post, 'New text');
  await assert.rejects(h.automation().publish(), /no longer valid/);
  assert.equal(h.state.initAttempts, 0);
});

test('approval deleted or changed blocks posting', async () => {
  const h = harness();
  h.state.comments[0].body = 'cancel';
  await assert.rejects(h.automation().publish(), /no longer valid/);
  assert.equal(h.state.attempts, 0);
});

test('tampered card or stale legacy proposal fails before LinkedIn', async () => {
  const modified = issue(post, 1, { body: issueBody(post).replace(post.description, 'changed description') });
  const h = harness({ records: [modified] });
  await assert.rejects(h.automation(eventFor(modified)).publish(), /metadata changed/);
  assert.equal(h.state.identityAttempts, 0);
});

test('duplicate queue identity across issues blocked', async () => {
  const h = harness({ records: [issue(), issue(post, 2, { state: 'closed' })] });
  await assert.rejects(h.automation().publish(), /Duplicate queue/);
  assert.equal(h.state.attempts, 0);
});

test('expired, missing or malformed OAuth date blocks publication', async () => {
  for (const value of ['2026-12-17T12:00:00Z', '', '2027-02-31T12:00:00Z']) {
    const h = harness({ env: { LINKEDIN_EXPIRES_AT: value } });
    await assert.rejects(h.automation().publish(), /expiry|expired/);
    assert.equal(h.state.identityAttempts, 0);
  }
});

test('wrong LinkedIn account blocks upload and omits identity from error', async () => {
  const h = harness({ options: { wrongSub: true } });
  await assert.rejects(h.automation().publish(), /Unexpected LinkedIn account/);
  assert.equal(h.state.initAttempts, 0);
});

test('missing new protected credential cannot use obsolete credential', async () => {
  const h = harness({ env: { LINKEDIN_PRODUCTION_ACCESS_TOKEN: '', LINKEDIN_ACCESS_TOKEN: 'obsolete-test-token' } });
  await assert.rejects(h.automation().publish(), /not configured/);
  assert.equal(h.state.identityAttempts, 0);
});

test('safe read retries bounded 429 but successful POST is sent exactly once', async () => {
  const h = harness({ options: { identityRetry: true } });
  await h.automation().publish();
  assert.equal(h.state.identityAttempts, 2);
  assert.deepEqual(h.state.pause, [1000]);
  assert.equal(h.state.attempts, 1);
});

for (const [name, options, pattern] of [
  ['missing OG image', { imageStatus: 404 }, /OG image/],
  ['HTML disguised as image', { badMime: true }, /OG image/],
  ['invalid dimensions', { badDimensions: true }, /Invalid OG/],
  ['oversized image', { largeImage: true }, /too large/],
  ['expired upload URL', { expiredUpload: true }, /expired LinkedIn image/],
  ['foreign upload URL', { foreignUpload: true }, /origin/],
  ['upload init failure', { initFails: true }, /initialization failed/],
  ['failed image PUT', { putFails: true }, /upload failed/],
  ['issue closed during upload', { closeDuringUpload: true }, /no longer valid/],
  ['issue edited during upload', { editDuringUpload: true }, /no longer valid/],
  ['token expired mid-process', { expireDuringUpload: true }, /expired/]
]) {
  test('no post for ' + name, async () => {
    const h = harness({ options });
    await assert.rejects(h.automation().publish(), pattern);
    assert.equal(h.state.attempts, 0);
    assert.ok(!h.state.calls.some(c => c.url.includes('example.invalid')));
  });
}

for (const [name, options] of [
  ['lost response', { lostResponse: true }],
  ['server error', { postStatus: 500 }],
  ['missing returned ID', { missingUrn: true }],
  ['confirmation failure', { confirmFails: true }],
  ['closing failure', { closeFails: true }]
]) {
  test('ambiguous outcome blocks automatic resends: ' + name, async () => {
    const h = harness({ options });
    await assert.rejects(h.automation().publish());
    assert.equal(h.state.attempts, 1);
    assert.ok(h.state.records[0].labels.some(l => l.name === 'linkedin-attempted'));
    await h.automation().publish();
    assert.equal(h.state.attempts, 1);
  });
}

test('reservation write failure sends no POST', async () => {
  const h = harness({ options: { reserveFails: true } });
  await assert.rejects(h.automation().publish(), /GitHub request failed/);
  assert.equal(h.state.attempts, 0);
  assert.ok(h.state.records[0].labels.some(l => l.name === 'linkedin-attempted'));
});

for (const status of [401, 403, 426, 429]) {
  test('explicit rejection ' + status + ' requires new approval and sanitizes errors', async () => {
    const h = harness({ options: { postStatus: status } });
    await assert.rejects(h.automation().publish(), /LinkedIn rejected/);
    assert.ok(!h.state.records[0].labels.some(l => l.name === 'linkedin-attempted'));
    await assert.rejects(h.automation().publish(), /already attempted/);
    assert.equal(h.state.attempts, 1);
    assert.ok(!JSON.stringify(h.state.comments).includes(FAKE_LI));
  });
}

test('second OK after successful publication cannot repost', async () => {
  const h = harness();
  await h.automation().publish();
  const second = approval(1, 101);
  h.state.comments.push(second);
  await assert.rejects(h.automation(eventFor(issue(), second)).publish(), /no longer valid/);
  assert.equal(h.state.attempts, 1);
});

const scheduled = { GITHUB_EVENT_NAME: 'schedule' };
test('proposal refreshes old bot issue and requires new approval, without calling LinkedIn', async () => {
  const old = issue(post, 1, { body: 'Old text\nQueue id: `' + post.id + '`', labels: [label('linkedin-post')] });
  const h = harness({ records: [old] });
  await h.automation(null, scheduled).propose();
  assert.equal(h.state.records.length, 1);
  assert.equal(h.state.records[0].body, issueBody(post));
  assert.ok(h.state.records[0].labels.some(l => l.name === 'linkedin-queue-' + post.id));
  await assert.rejects(h.automation(eventFor(old)).publish(), /no longer valid/);
  assert.equal(h.state.identityAttempts, 0);
});

test('queue consumed or exhausted never reproposes; ignores external labeled issues', async () => {
  const consumed = queue.map((p, index) => issue(p, index + 1, { state: 'closed' }));
  const h = harness({ records: [...consumed, issue(post, 999, { user: { id: 42, type: 'User' } })] });
  await h.automation(null, scheduled).propose();
  assert.equal(h.state.records.length, consumed.length + 1);
  assert.equal(h.state.logs.at(-1), 'Queue is empty.');
});

test('pagination includes historical proposal beyond first 100 issues', async () => {
  const historical = Array.from({ length: 100 }, (_, i) => ({
    ...issue(post, i + 1, { state: 'closed' }),
    labels: [label('linkedin-post'), label('linkedin-queue-historical-' + i)]
  }));
  const h = harness({ records: [...historical, issue(post, 101, { state: 'closed' })] });
  await h.automation(null, scheduled).propose();
  assert.equal(h.state.records.length, 102);
  assert.ok(h.state.records.at(-1).labels.some(l => l.name === 'linkedin-queue-' + queue[1].id));
  assert.ok(h.state.calls.some(c => c.url.includes('page=2')));
});

test('missing queue ID in legacy closed issue stops proposal rather than duplicating', async () => {
  const h = harness({ records: [issue(post, 1, { state: 'closed', body: '', labels: [label('linkedin-post')] })] });
  await assert.rejects(h.automation(null, scheduled).propose(), /missing its queue identity/);
  assert.equal(h.state.records.length, 1);
});

test('identity check reports actual configured expiry without exposing profile or raw error', async () => {
  const h = harness({ records: [] });
  await h.automation(null, scheduled).check();
  const tracker = h.state.records[0];
  assert.ok(tracker.body.includes('2027-01-31T12:00:00.000Z'));
  assert.ok(tracker.body.includes('Publishing permissions were NOT tested'));
  for (const secret of [FAKE_LI, 'fakeSub', 'Never print this name']) assert.ok(!tracker.body.includes(secret));
  assert.equal(tracker.state, 'closed');
  assert.equal(h.state.attempts, 0);
});

test('identity check flags expiry config failure and creates sanitized alert', async () => {
  const h = harness({ records: [], env: { LINKEDIN_EXPIRES_AT: '' } });
  await assert.rejects(h.automation(null, scheduled).check(), /requires attention/);
  assert.equal(h.state.records[0].state, 'open');
  assert.equal(h.state.identityAttempts, 0);
});

test('remote identity error does not expose raw body in tracker', async () => {
  const h = harness({ records: [], options: { identityStatus: 403 } });
  await assert.rejects(h.automation(null, scheduled).check(), /requires attention/);
  assert.ok(h.state.records[0].body.includes('HTTP 403'));
  assert.ok(!h.state.records[0].body.includes(FAKE_LI));
  assert.ok(!h.state.records[0].body.includes(FAKE_GH));
});

test('workflow isolates jobs, pins actions, excludes public comment concurrency, and gates publish', () => {
  const yaml = readFileSync(new URL('../../.github/workflows/linkedin.yml', import.meta.url), 'utf8');
  const proposal = yaml.slice(yaml.indexOf('  propose:'), yaml.indexOf('  check:'));
  assert.ok(!proposal.includes('LINKEDIN_PRODUCTION_ACCESS_TOKEN'));
  assert.equal((yaml.match(/queue: max/g) ?? []).length, 3);
  assert.equal((yaml.match(/timezone: Europe\/Madrid/g) ?? []).length, 2);
  assert.ok(yaml.includes('github.event.issue.pull_request'));
  assert.ok(yaml.includes('github.event.comment.user.id == 169486687'));
  assert.ok(yaml.includes("vars.LINKEDIN_PUBLICATION_AUTHORIZED == 'true'"));
  assert.equal((yaml.match(/uses: actions\/(checkout|setup-node)@[0-9a-f]{40}/g) ?? []).length, 6);
});
