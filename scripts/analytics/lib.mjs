// Shared helpers for the analytics scripts. No dependencies: Node 22 fetch and crypto only.
// Credentials come from environment variables and are never written to disk or printed.
import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';

export const SITE = 'https://sapfde.com/';
export const GSC_PROPERTY = process.env.GSC_PROPERTY || 'sc-domain:sapfde.com';

/** Service account JSON from GOOGLE_SERVICE_ACCOUNT_JSON (the JSON itself) or GOOGLE_APPLICATION_CREDENTIALS (a path). */
function serviceAccount() {
  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) return JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) return JSON.parse(readFileSync(process.env.GOOGLE_APPLICATION_CREDENTIALS, 'utf8'));
  return null;
}

const b64url = (x) => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url');
const tokenCache = new Map();

/**
 * An OAuth access token for the given scopes.
 * GOOGLE_ACCESS_TOKEN wins (for example from `gcloud auth print-access-token` after an interactive login);
 * otherwise a service account signs a JWT. Returns null when nothing is configured.
 */
export async function googleToken(scopes) {
  if (process.env.GOOGLE_ACCESS_TOKEN) return process.env.GOOGLE_ACCESS_TOKEN;
  const sa = serviceAccount();
  if (!sa) return null;
  const key = scopes.join(' ');
  if (tokenCache.has(key)) return tokenCache.get(key);
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${b64url({ alg: 'RS256', typ: 'JWT' })}.${b64url({ iss: sa.client_email, scope: key, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
  const sig = createSign('RSA-SHA256').update(unsigned).sign(sa.private_key).toString('base64url');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${sig}` }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(`Google token request failed: ${res.status} ${body.error ?? ''} ${body.error_description ?? ''}`);
  tokenCache.set(key, body.access_token);
  return body.access_token;
}

/** JSON request with a bearer token; throws with the API's own error message. */
export async function api(url, { token, method = 'GET', body, headers = {} } = {}) {
  const res = await fetch(url, {
    method,
    headers: { authorization: `Bearer ${token}`, ...(body ? { 'content-type': 'application/json' } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json; try { json = text ? JSON.parse(text) : {}; } catch { json = { raw: text.slice(0, 500) }; }
  if (!res.ok || json.success === false) {
    const msg = json.error?.message || json.errors?.map((e) => e.message).join('; ') || json.raw || res.statusText;
    throw new Error(`${method} ${url.split('?')[0]} -> ${res.status}: ${msg}`);
  }
  return json;
}

/** Date ranges: the last N complete days (ending yesterday, UTC) and the N days before them. */
export function ranges(days) {
  const day = 86400000, end = new Date(Date.now() - day);
  const iso = (d) => d.toISOString().slice(0, 10);
  const start = new Date(end - (days - 1) * day);
  const prevEnd = new Date(start - day), prevStart = new Date(prevEnd - (days - 1) * day);
  return { current: { start: iso(start), end: iso(end) }, previous: { start: iso(prevStart), end: iso(prevEnd) } };
}

export function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
}
export const flag = (name) => process.argv.includes(`--${name}`);

/** CSV with a header row; values quoted when needed. */
export function toCsv(rows) {
  if (!rows.length) return '';
  const cols = Object.keys(rows[0]);
  const q = (v) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => q(r[c])).join(','))].join('\n') + '\n';
}
