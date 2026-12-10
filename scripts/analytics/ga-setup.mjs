#!/usr/bin/env node
// Idempotent Google Analytics 4 setup for sapfde.com through the Analytics Admin API.
// Reuses what exists, creates what is missing, deletes nothing.
//
//   GOOGLE_ACCESS_TOKEN=$(gcloud auth print-access-token) node scripts/analytics/ga-setup.mjs [--dry-run]
//
// The token needs the https://www.googleapis.com/auth/analytics.edit scope (see ANALYTICS.md).
// The Google Analytics *account* itself is not created here: creating one means accepting Google's
// terms of service, which the owner does once in the Analytics interface.
import { googleToken, api, flag } from './lib.mjs';

const ACCOUNT = 'SAPFDE', PROPERTY = 'SAPFDE Production', STREAM = 'SAPFDE Web', URL = 'https://sapfde.com';
const DIMENSIONS = [
  ['article_id', 'Article ID'], ['article_topic', 'Article topic'], ['content_language', 'Content language'],
  ['code_language', 'Code language'], ['method', 'Share method'], ['roadmap_id', 'Roadmap ID'], ['module_id', 'Roadmap module'],
  ['job_id', 'Job ID'], ['job_company', 'Job company'], ['link_location', 'Link location'], ['form_location', 'Form location'],
];
const KEY_EVENTS = ['newsletter_signup', 'job_apply_click', 'roadmap_completed'];
const dry = flag('dry-run');
const A = 'https://analyticsadmin.googleapis.com/v1beta';

const token = await googleToken(['https://www.googleapis.com/auth/analytics.edit']);
if (!token) { console.error('Set GOOGLE_ACCESS_TOKEN (or a service account with Editor on the account).'); process.exit(2); }
const call = (path, opts = {}) => api(`${A}/${path}`, { token, ...opts });
const step = async (label, fn) => { if (dry) { console.log(`[dry-run] would ${label}`); return null; } const r = await fn(); console.log(`done: ${label}`); return r; };

const summaries = (await call('accountSummaries?pageSize=200')).accountSummaries ?? [];
const acc = summaries.find((a) => a.displayName === ACCOUNT);
if (!acc) {
  console.error(`No Google Analytics account named "${ACCOUNT}" is visible to this login.`);
  console.error('Create it once at https://analytics.google.com (Admin > Create > Account), accept the terms, then run this again.');
  console.error(`Accounts visible: ${summaries.map((a) => a.displayName).join(', ') || 'none'}`);
  process.exit(3);
}
console.log(`account: ${acc.account} (${acc.displayName})`);

let prop = (acc.propertySummaries ?? []).find((p) => p.displayName === PROPERTY);
let propertyName = prop?.property;
if (!propertyName) {
  const created = await step(`create property "${PROPERTY}" (Europe/Madrid, EUR)`, () => call('properties', { method: 'POST', body: { parent: acc.account, displayName: PROPERTY, timeZone: 'Europe/Madrid', currencyCode: 'EUR', industryCategory: 'COMPUTERS_AND_ELECTRONICS' } }));
  propertyName = created?.name;
} else {
  const p = await call(propertyName);
  console.log(`property: ${propertyName} (${p.displayName}, ${p.timeZone}, ${p.currencyCode})`);
  if (p.timeZone !== 'Europe/Madrid' || p.currencyCode !== 'EUR') console.log('  note: time zone or currency differ from the requested Europe/Madrid / EUR; not changed automatically.');
}
if (!propertyName) process.exit(0);

const streams = (await call(`${propertyName}/dataStreams`)).dataStreams ?? [];
let stream = streams.find((s) => s.type === 'WEB_DATA_STREAM' && (s.webStreamData?.defaultUri ?? '').replace(/\/$/, '') === URL);
if (!stream) stream = await step(`create web data stream "${STREAM}" for ${URL}`, () => call(`${propertyName}/dataStreams`, { method: 'POST', body: { type: 'WEB_DATA_STREAM', displayName: STREAM, webStreamData: { defaultUri: URL } } }));
if (stream) console.log(`data stream: ${stream.name} measurement ID ${stream.webStreamData?.measurementId}`);

const existingDims = new Set(((await call(`${propertyName}/customDimensions?pageSize=200`)).customDimensions ?? []).map((d) => d.parameterName));
for (const [parameterName, displayName] of DIMENSIONS) {
  if (existingDims.has(parameterName)) continue;
  await step(`create event-scoped custom dimension ${parameterName}`, () => call(`${propertyName}/customDimensions`, { method: 'POST', body: { parameterName, displayName, scope: 'EVENT', description: 'sapfde business event parameter' } }));
}

const existingKeys = new Set(((await call(`${propertyName}/keyEvents?pageSize=200`)).keyEvents ?? []).map((k) => k.eventName));
for (const eventName of KEY_EVENTS) {
  if (existingKeys.has(eventName)) continue;
  await step(`mark ${eventName} as a key event`, () => call(`${propertyName}/keyEvents`, { method: 'POST', body: { eventName, countingMethod: 'ONCE_PER_EVENT' } }));
}

await step('set event data retention to 14 months', () => call(`${propertyName}/dataRetentionSettings?updateMask=eventDataRetention`, { method: 'PATCH', body: { eventDataRetention: 'FOURTEEN_MONTHS' } }));

console.log('\nNot available in the Admin API v1beta, do these in the Analytics interface:');
console.log('  - Admin > Data collection: leave Google signals off (the site also disables it in the tag).');
console.log('  - Admin > Product links > Search Console links: link sc-domain:sapfde.com.');
console.log(`\nPut the measurement ID in src/i18n.ts (site.ga4MeasurementId) and the numeric property ID (${propertyName.split('/')[1]}) in the GA4_PROPERTY_ID secret.`);
