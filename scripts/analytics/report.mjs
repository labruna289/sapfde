#!/usr/bin/env node
// Read-only statistics report for sapfde.com from Google Analytics 4, Google Search Console and
// Cloudflare Web Analytics. Writes JSON, CSV and a short Markdown summary to reports/<end>-<days>d/.
//
//   node scripts/analytics/report.mjs --days 7      (also 30 or 90; compares with the previous period)
//
// Each source runs only when its variables are set (see ANALYTICS.md); a missing or failing source is
// recorded in the report as such, never filled with guesses. Nothing is sent anywhere: files only.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { googleToken, api, ranges, arg, toCsv, GSC_PROPERTY, SITE } from './lib.mjs';

const days = Number(arg('days', '7'));
if (![7, 30, 90].includes(days)) { console.error('--days must be 7, 30 or 90'); process.exit(2); }
const R = ranges(days);
const report = { site: SITE, generatedAt: new Date().toISOString(), days, period: R.current, previousPeriod: R.previous, sources: {} };
const csv = {};

const BUSINESS_EVENTS = ['article_view', 'article_completed', 'article_share', 'code_copy', 'roadmap_start', 'roadmap_module_completed', 'roadmap_completed', 'job_apply_click', 'job_saved', 'rss_click', 'newsletter_signup'];
const KEY_EVENTS = ['newsletter_signup', 'job_apply_click', 'roadmap_completed'];
const pct = (a, b) => (b ? Math.round(((a - b) / b) * 1000) / 10 : null);

// ---------- Google Analytics 4 (Data API, analytics.readonly) ----------
async function ga4() {
  const property = process.env.GA4_PROPERTY_ID;
  const token = property && await googleToken(['https://www.googleapis.com/auth/analytics.readonly']);
  if (!property || !token) return { status: 'not configured', needs: ['GA4_PROPERTY_ID', 'GOOGLE_SERVICE_ACCOUNT_JSON'] };
  const run = (body) => api(`https://analyticsdata.googleapis.com/v1beta/properties/${property}:runReport`, { token, method: 'POST', body });
  const both = [{ startDate: R.current.start, endDate: R.current.end, name: 'current' }, { startDate: R.previous.start, endDate: R.previous.end, name: 'previous' }];
  const cur = [{ startDate: R.current.start, endDate: R.current.end }];
  const rows = (r, dims, mets) => (r.rows ?? []).map((x) => Object.fromEntries([
    ...dims.map((d, i) => [d, x.dimensionValues[i].value]),
    ...mets.map((m, i) => [m, Number(x.metricValues[i].value)]),
  ]));
  const out = { status: 'ok' };

  const totalsMet = ['activeUsers', 'sessions', 'screenPageViews', 'engagedSessions'];
  const t = await run({ dateRanges: both, metrics: totalsMet.map((name) => ({ name })) });
  const byRange = Object.fromEntries((t.rows ?? []).map((x) => [x.dimensionValues?.[0]?.value ?? 'current', x.metricValues.map((v) => Number(v.value))]));
  const c = byRange.current ?? (t.rows?.[0]?.metricValues.map((v) => Number(v.value)) ?? []), p = byRange.previous ?? [];
  out.totals = Object.fromEntries(totalsMet.map((m, i) => [m, { current: c[i] ?? 0, previous: p[i] ?? 0, changePct: pct(c[i] ?? 0, p[i] ?? 0) }]));

  const pagesD = ['pagePath', 'pageTitle'], pagesM = ['screenPageViews', 'activeUsers'];
  out.topArticles = rows(await run({ dateRanges: cur, dimensions: pagesD.map((name) => ({ name })), metrics: pagesM.map((name) => ({ name })),
    dimensionFilter: { orGroup: { expressions: ['/guides/', '/es/guias/'].map((v) => ({ filter: { fieldName: 'pagePath', stringFilter: { matchType: 'BEGINS_WITH', value: v } } })) } },
    orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }], limit: 20 }), pagesD, pagesM);
  out.countries = rows(await run({ dateRanges: cur, dimensions: [{ name: 'country' }], metrics: [{ name: 'activeUsers' }], orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }], limit: 15 }), ['country'], ['activeUsers']);
  out.channels = rows(await run({ dateRanges: cur, dimensions: [{ name: 'sessionDefaultChannelGroup' }], metrics: [{ name: 'sessions' }, { name: 'engagedSessions' }], orderBys: [{ metric: { metricName: 'sessions' }, desc: true }] }), ['sessionDefaultChannelGroup'], ['sessions', 'engagedSessions']);

  const ev = await run({ dateRanges: both, dimensions: [{ name: 'eventName' }], metrics: [{ name: 'eventCount' }],
    dimensionFilter: { filter: { fieldName: 'eventName', inListFilter: { values: BUSINESS_EVENTS } } } });
  const evMap = {};
  for (const x of ev.rows ?? []) {
    const name = x.dimensionValues[0].value, range = x.dimensionValues[1]?.value ?? 'current';
    (evMap[name] ??= { current: 0, previous: 0 })[range] = Number(x.metricValues[0].value);
  }
  out.events = BUSINESS_EVENTS.map((name) => ({ event: name, keyEvent: KEY_EVENTS.includes(name), current: evMap[name]?.current ?? 0, previous: evMap[name]?.previous ?? 0, changePct: pct(evMap[name]?.current ?? 0, evMap[name]?.previous ?? 0) }));

  // Breakdowns that need the event-scoped custom dimensions created by ga-setup.mjs.
  const breakdown = async (dim, events) => {
    try {
      return rows(await run({ dateRanges: cur, dimensions: [{ name: 'eventName' }, { name: `customEvent:${dim}` }], metrics: [{ name: 'eventCount' }],
        dimensionFilter: { filter: { fieldName: 'eventName', inListFilter: { values: events } } }, orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }], limit: 50 }), ['eventName', dim], ['eventCount']);
    } catch (e) { return { error: e.message }; }
  };
  out.roadmaps = await breakdown('roadmap_id', ['roadmap_start', 'roadmap_module_completed', 'roadmap_completed']);
  out.jobClicks = await breakdown('job_id', ['job_apply_click', 'job_saved']);
  out.articleEngagement = await breakdown('article_id', ['article_completed', 'article_share', 'code_copy']);
  return out;
}

// ---------- Google Search Console (webmasters.readonly) ----------
async function gsc() {
  const token = await googleToken(['https://www.googleapis.com/auth/webmasters.readonly']);
  if (!token) return { status: 'not configured', needs: ['GOOGLE_SERVICE_ACCOUNT_JSON (added as a user of the Search Console property)'] };
  const base = `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(GSC_PROPERTY)}`;
  const q = (range, dimensions, rowLimit = 1000) => api(`${base}/searchAnalytics/query`, { token, method: 'POST', body: { startDate: range.start, endDate: range.end, dimensions, rowLimit, dataState: 'final' } });
  const out = { status: 'ok', property: GSC_PROPERTY, note: 'Search Console data lags by about two days; the most recent days may be missing.' };
  const tot = async (range) => (await q(range, [])).rows?.[0] ?? { clicks: 0, impressions: 0, ctr: 0, position: null };
  const [c, p] = [await tot(R.current), await tot(R.previous)];
  out.totals = Object.fromEntries(['clicks', 'impressions', 'ctr', 'position'].map((k) => [k, { current: c[k], previous: p[k], changePct: k === 'position' ? null : pct(c[k], p[k]) }]));
  const flat = (rows, dim) => (rows ?? []).map((r) => ({ [dim]: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: Math.round(r.ctr * 10000) / 100, position: Math.round(r.position * 10) / 10 }));
  const queries = flat((await q(R.current, ['query'])).rows, 'query');
  const prevQueries = new Set(flat((await q(R.previous, ['query'])).rows, 'query').map((r) => r.query));
  out.topQueries = queries.slice(0, 25);
  out.newQueries = queries.filter((r) => !prevQueries.has(r.query)).slice(0, 25);
  // Opportunities: seen often, but ranking on page one's lower half or page two, or with a low CTR.
  out.opportunities = queries.filter((r) => r.impressions >= 20 && ((r.position >= 5 && r.position <= 20) || r.ctr < 1)).sort((a, b) => b.impressions - a.impressions).slice(0, 25);
  // Which page Google shows for each opportunity, so the right title and description get the work.
  const byQueryPage = ((await q(R.current, ['query', 'page'])).rows ?? []).map((r) => ({ query: r.keys[0], page: r.keys[1].replace('https://sapfde.com', ''), impressions: r.impressions, position: Math.round(r.position * 10) / 10 }));
  for (const o of out.topQueries) o.pages = byQueryPage.filter((r) => r.query === o.query).sort((a, b) => b.impressions - a.impressions).slice(0, 3);
  for (const o of out.opportunities) o.pages = byQueryPage.filter((r) => r.query === o.query).sort((a, b) => b.impressions - a.impressions).slice(0, 3);
  out.topPages = flat((await q(R.current, ['page'], 50)).rows, 'page');
  out.countries = flat((await q(R.current, ['country'], 15)).rows, 'country');
  out.sitemaps = (await api(`${base}/sitemaps`, { token })).sitemap?.map((s) => ({ path: s.path, lastSubmitted: s.lastSubmitted, lastDownloaded: s.lastDownloaded, isPending: s.isPending, errors: Number(s.errors ?? 0), warnings: Number(s.warnings ?? 0) })) ?? [];

  // Indexing: inspect the URLs in the live sitemap (the site is small; the API allows 2,000 a day).
  out.indexing = [];
  try {
    const xml = await (await fetch(`${SITE}sitemap.xml`)).text();
    const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).slice(0, Number(process.env.GSC_INSPECT_LIMIT || 60));
    for (const url of urls) {
      try {
        const r = await api('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', { token, method: 'POST', body: { inspectionUrl: url, siteUrl: GSC_PROPERTY } });
        const i = r.inspectionResult?.indexStatusResult ?? {};
        out.indexing.push({ url, verdict: i.verdict, coverageState: i.coverageState, robotsTxtState: i.robotsTxtState, indexingState: i.indexingState, lastCrawlTime: i.lastCrawlTime, googleCanonical: i.googleCanonical, userCanonical: i.userCanonical, canonicalMismatch: Boolean(i.googleCanonical && i.userCanonical && i.googleCanonical !== i.userCanonical) });
      } catch (e) { out.indexing.push({ url, error: e.message }); }
    }
  } catch (e) { out.indexingError = e.message; }
  out.indexingProblems = out.indexing.filter((r) => r.error || (r.verdict && r.verdict !== 'PASS') || r.canonicalMismatch);
  return out;
}

// ---------- Cloudflare Web Analytics (GraphQL Analytics API, Account Analytics: Read) ----------
async function cloudflare() {
  const { CF_ANALYTICS_API_TOKEN: token, CF_ACCOUNT_ID: account, CF_WEB_ANALYTICS_SITE_TAG: siteTag } = process.env;
  if (!token || !account || !siteTag) return { status: 'not configured', needs: ['CF_ANALYTICS_API_TOKEN', 'CF_ACCOUNT_ID', 'CF_WEB_ANALYTICS_SITE_TAG'] };
  const gql = (query, variables) => api('https://api.cloudflare.com/client/v4/graphql', { token, method: 'POST', body: { query, variables } });
  const filter = (r) => ({ AND: [{ datetime_geq: `${r.start}T00:00:00Z`, datetime_leq: `${r.end}T23:59:59Z` }, { siteTag }, { bot: 0 }] });
  const query = `query ($account: String!, $filter: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject, $vitals: AccountRumWebVitalsEventsAdaptiveGroupsFilter_InputObject) {
    viewer { accounts(filter: { accountTag: $account }) {
      totals: rumPageloadEventsAdaptiveGroups(filter: $filter, limit: 1) { count sum { visits } }
      pages: rumPageloadEventsAdaptiveGroups(filter: $filter, limit: 20, orderBy: [count_DESC]) { count dimensions { requestPath } }
      countries: rumPageloadEventsAdaptiveGroups(filter: $filter, limit: 15, orderBy: [count_DESC]) { count dimensions { countryName } }
      referrers: rumPageloadEventsAdaptiveGroups(filter: $filter, limit: 15, orderBy: [count_DESC]) { count dimensions { refererHost } }
      vitals: rumWebVitalsEventsAdaptiveGroups(filter: $vitals, limit: 1) { count quantiles { largestContentfulPaintP75 interactionToNextPaintP75 cumulativeLayoutShiftP75 firstContentfulPaintP75 } }
    } } }`;
  const one = async (r) => {
    const d = (await gql(query, { account, filter: filter(r), vitals: filter(r) })).data?.viewer?.accounts?.[0] ?? {};
    return d;
  };
  const [c, p] = [await one(R.current), await one(R.previous)];
  const pv = (d) => d.totals?.[0]?.count ?? 0, visits = (d) => d.totals?.[0]?.sum?.visits ?? 0;
  return {
    status: 'ok',
    note: 'Counts only readers who accepted analytics (the beacon waits for consent).',
    totals: { pageViews: { current: pv(c), previous: pv(p), changePct: pct(pv(c), pv(p)) }, visits: { current: visits(c), previous: visits(p), changePct: pct(visits(c), visits(p)) } },
    topPages: (c.pages ?? []).map((x) => ({ path: x.dimensions.requestPath, pageViews: x.count })),
    countries: (c.countries ?? []).map((x) => ({ country: x.dimensions.countryName, pageViews: x.count })),
    referrers: (c.referrers ?? []).map((x) => ({ host: x.dimensions.refererHost || '(direct)', pageViews: x.count })),
    // The API returns timing quantiles in microseconds and -1 when there are no samples.
    webVitalsP75: c.vitals?.[0] ? (() => { const q = c.vitals[0].quantiles, ms = (v) => (v == null || v < 0 ? null : Math.round(v / 1000)); return { samples: c.vitals[0].count, lcpMs: ms(q.largestContentfulPaintP75), inpMs: ms(q.interactionToNextPaintP75), cls: q.cumulativeLayoutShiftP75 < 0 ? null : q.cumulativeLayoutShiftP75, fcpMs: ms(q.firstContentfulPaintP75) }; })() : null,
  };
}

for (const [name, fn] of [['ga4', ga4], ['searchConsole', gsc], ['cloudflare', cloudflare]]) {
  try { report.sources[name] = await fn(); } catch (e) { report.sources[name] = { status: 'error', error: e.message }; }
}

// ---------- Monetisation indicators (only from the sources above) ----------
const ga = report.sources.ga4, sc = report.sources.searchConsole;
report.monetisation = ga.status === 'ok' ? {
  readers: ga.totals.activeUsers, pageViews: ga.totals.screenPageViews,
  jobApplyClicks: ga.events.find((e) => e.event === 'job_apply_click'),
  newsletterSignups: ga.events.find((e) => e.event === 'newsletter_signup'),
  organicClicks: sc.status === 'ok' ? sc.totals.clicks : null,
} : null;

// ---------- Files ----------
const dir = join('reports', `${R.current.end}-${days}d`);
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'report.json'), JSON.stringify(report, null, 2) + '\n');
const add = (name, rows) => { if (Array.isArray(rows) && rows.length) writeFileSync(join(dir, `${name}.csv`), toCsv(rows)); };
if (ga.status === 'ok') {
  add('ga4-totals', Object.entries(ga.totals).map(([metric, v]) => ({ metric, ...v })));
  add('ga4-top-articles', ga.topArticles); add('ga4-countries', ga.countries); add('ga4-channels', ga.channels); add('ga4-events', ga.events);
  add('ga4-roadmaps', ga.roadmaps); add('ga4-job-clicks', ga.jobClicks); add('ga4-article-engagement', ga.articleEngagement);
}
if (sc.status === 'ok') {
  add('gsc-totals', Object.entries(sc.totals).map(([metric, v]) => ({ metric, ...v })));
  add('gsc-top-queries', sc.topQueries); add('gsc-new-queries', sc.newQueries); add('gsc-opportunities', sc.opportunities);
  add('gsc-top-pages', sc.topPages); add('gsc-indexing', sc.indexing); add('gsc-sitemaps', sc.sitemaps);
}
const cf = report.sources.cloudflare;
if (cf.status === 'ok') { add('cf-top-pages', cf.topPages); add('cf-countries', cf.countries); add('cf-referrers', cf.referrers); }

const line = (label, v) => v ? `| ${label} | ${v.current ?? '—'} | ${v.previous ?? '—'} | ${v.changePct == null ? '—' : v.changePct + '%'} |` : null;
const md = [
  `# sapfde.com: ${days}-day report (${R.current.start} to ${R.current.end})`, '',
  `Compared with ${R.previous.start} to ${R.previous.end}. Generated ${report.generatedAt}.`, '',
  '## Sources', '', ...Object.entries(report.sources).map(([k, v]) => `- ${k}: ${v.status}${v.error ? ` (${v.error})` : ''}${v.needs ? ` (needs ${v.needs.join(', ')})` : ''}`), '',
  ...(ga.status === 'ok' ? ['## Google Analytics 4', '', '| Metric | Current | Previous | Change |', '| --- | --- | --- | --- |', ...Object.entries(ga.totals).map(([k, v]) => line(k, v)), ...ga.events.map((e) => line(`event: ${e.event}${e.keyEvent ? ' (key)' : ''}`, e)), '',
    '### Top articles', '', ...Object.entries(ga.topArticles.reduce((m, r) => ({ ...m, [r.pagePath]: (m[r.pagePath] ?? 0) + Number(r.screenPageViews) }), {})).sort((x, y) => y[1] - x[1]).slice(0, 10).map(([path, views]) => `- ${path}: ${views} views`), ''] : []),
  ...(sc.status === 'ok' ? ['## Search Console', '', '| Metric | Current | Previous | Change |', '| --- | --- | --- | --- |', ...Object.entries(sc.totals).map(([k, v]) => line(k, v)), '',
    '### New queries', '', ...sc.newQueries.slice(0, 10).map((r) => `- ${r.query}: ${r.impressions} impressions, position ${r.position}`), '',
    '### Top queries and the pages Google shows', '', ...sc.topQueries.slice(0, 10).map((r) => `- ${r.query}: ${r.clicks} clicks, ${r.impressions} impressions, position ${r.position}${r.pages?.length ? ` (${r.pages.map((x) => `${x.page} ${x.impressions}×, pos ${x.position}`).join('; ')})` : ''}`), '',
    '### Opportunities', '', ...sc.opportunities.slice(0, 10).map((r) => `- ${r.query}: ${r.impressions} impressions, CTR ${r.ctr}%, position ${r.position}${r.pages?.length ? ` (${r.pages.map((x) => `${x.page} ${x.impressions}×, pos ${x.position}`).join('; ')})` : ''}`), '',
    `### Indexing problems (${sc.indexingProblems.length})`, '', ...sc.indexingProblems.map((r) => `- ${r.url}: ${r.error ?? `${r.verdict} ${r.coverageState}${r.canonicalMismatch ? ', Google chose a different canonical' : ''}`}`), ''] : []),
  ...(cf.status === 'ok' ? ['## Cloudflare Web Analytics', '', '| Metric | Current | Previous | Change |', '| --- | --- | --- | --- |', line('pageViews', cf.totals.pageViews), line('visits', cf.totals.visits), '',
    cf.webVitalsP75 ? `Core Web Vitals p75: LCP ${cf.webVitalsP75.lcpMs ?? '—'} ms, INP ${cf.webVitalsP75.inpMs ?? '—'} ms, CLS ${cf.webVitalsP75.cls ?? '—'} (${cf.webVitalsP75.samples} samples).` : 'No Web Vitals samples.', ''] : []),
].filter((x) => x != null).join('\n');
writeFileSync(join(dir, 'summary.md'), md + '\n');
console.log(`Report written to ${dir}`);
for (const [k, v] of Object.entries(report.sources)) console.log(`  ${k}: ${v.status}${v.error ? ` - ${v.error}` : ''}`);
