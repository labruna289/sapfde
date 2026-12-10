#!/usr/bin/env node
// Cloudflare Web Analytics site for sapfde.com, through the Cloudflare API. Reuses an existing site,
// creates one if missing, with automatic injection OFF: the site loads the beacon itself, and only
// after consent, so automatic injection would duplicate it and bypass the consent banner.
//
//   CF_WA_SETUP_TOKEN=... CF_ACCOUNT_ID=... node scripts/analytics/cf-web-analytics-setup.mjs [--dry-run]
//
// Use a short-lived token limited to this account with permission to edit Web Analytics (Account
// Analytics). Never the Global API Key.
import { api, flag } from './lib.mjs';

const HOST = 'sapfde.com', dry = flag('dry-run');
const { CF_WA_SETUP_TOKEN: token, CF_ACCOUNT_ID: account } = process.env;
if (!token || !account) { console.error('Set CF_WA_SETUP_TOKEN and CF_ACCOUNT_ID.'); process.exit(2); }
const base = `https://api.cloudflare.com/client/v4/accounts/${account}/rum/site_info`;

const sites = (await api(`${base}/list?per_page=100`, { token })).result ?? [];
let s = sites.find((x) => x.ruleset?.zone_name === HOST || x.host === HOST);
if (s) console.log(`Existing Web Analytics site for ${HOST}.`);
else if (dry) { console.log(`[dry-run] would create a Web Analytics site for ${HOST} with auto_install false`); process.exit(0); }
else { s = (await api(base, { token, method: 'POST', body: { host: HOST, auto_install: false } })).result; console.log(`Created Web Analytics site for ${HOST}.`); }

console.log(`site tag:   ${s.site_tag}   -> CF_WEB_ANALYTICS_SITE_TAG secret (for the report)`);
console.log(`site token: ${s.site_token}   -> site.analyticsToken in src/i18n.ts (public, it is in the page)`);
if (s.auto_install) console.log('WARNING: automatic injection is ON for this site. Turn it off in the dashboard (Web Analytics > Manage site) or the beacon will load twice and ignore the consent banner.');
