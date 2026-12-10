#!/usr/bin/env node
// Search Console domain property for sapfde.com: DNS TXT verification, property, sitemap.
// Idempotent; touches only the one TXT record Google asks for and never edits or deletes other DNS records.
//
//   GOOGLE_ACCESS_TOKEN=$(gcloud auth print-access-token) \
//   CF_DNS_API_TOKEN=... CF_ZONE_ID=... node scripts/analytics/gsc-setup.mjs [--dry-run]
//
// Google scopes: siteverification and webmasters. Cloudflare token: Zone > DNS > Edit, for the
// sapfde.com zone only. Without the Cloudflare variables the script prints the record to add by hand.
import { googleToken, api, flag, GSC_PROPERTY, SITE } from './lib.mjs';

const DOMAIN = 'sapfde.com', dry = flag('dry-run');
const token = await googleToken(['https://www.googleapis.com/auth/siteverification', 'https://www.googleapis.com/auth/webmasters']);
if (!token) { console.error('Set GOOGLE_ACCESS_TOKEN with the siteverification and webmasters scopes.'); process.exit(2); }
const site = { type: 'INET_DOMAIN', identifier: DOMAIN };

const { token: txt } = await api('https://www.googleapis.com/siteVerification/v1/token', { token, method: 'POST', body: { site, verificationMethod: 'DNS_TXT' } });
console.log(`verification record: TXT ${DOMAIN} "${txt}"`);

const { CF_DNS_API_TOKEN: cfToken, CF_ZONE_ID: zone } = process.env;
if (cfToken && zone) {
  const cf = (path, opts = {}) => api(`https://api.cloudflare.com/client/v4/zones/${zone}/${path}`, { token: cfToken, ...opts });
  const existing = (await cf(`dns_records?type=TXT&name=${DOMAIN}&per_page=100`)).result ?? [];
  if (existing.some((r) => r.content.replace(/^"|"$/g, '') === txt)) console.log('TXT record already in Cloudflare DNS.');
  else if (dry) console.log('[dry-run] would add the TXT record in Cloudflare DNS');
  else { await cf('dns_records', { method: 'POST', body: { type: 'TXT', name: DOMAIN, content: `"${txt}"`, ttl: 1, comment: 'Google Search Console domain verification' } }); console.log('TXT record added to Cloudflare DNS.'); }
} else {
  console.log('CF_DNS_API_TOKEN / CF_ZONE_ID not set: add the TXT record above in Cloudflare DNS, wait a few minutes and run this again.');
}

if (dry) { console.log('[dry-run] would verify, add the property and submit the sitemap'); process.exit(0); }
try {
  await api('https://www.googleapis.com/siteVerification/v1/webResource?verificationMethod=DNS_TXT', { token, method: 'POST', body: { site } });
  console.log('Domain verified.');
} catch (e) {
  console.error(`Verification did not succeed yet: ${e.message}`);
  console.error('DNS can take a few minutes. Run the script again later; nothing else was changed.');
  process.exit(4);
}
const enc = encodeURIComponent(GSC_PROPERTY);
await api(`https://searchconsole.googleapis.com/webmasters/v3/sites/${enc}`, { token, method: 'PUT' });
console.log(`Search Console property: ${GSC_PROPERTY}`);
const sitemap = `${SITE}sitemap.xml`;
await api(`https://searchconsole.googleapis.com/webmasters/v3/sites/${enc}/sitemaps/${encodeURIComponent(sitemap)}`, { token, method: 'PUT' });
console.log(`Sitemap submitted: ${sitemap}`);
console.log('\nTo let the weekly report read Search Console, add the report service account as a user with "Restricted" permission:');
console.log('Search Console > Settings > Users and permissions > Add user.');
