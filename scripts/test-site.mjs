// Static checks on the built site. Run after `npm run build`: npm test
// No dependencies: reads dist/ and reports every problem it finds.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
const SITE = 'https://sapfde.com';
const problems = [];
const fail = (msg) => problems.push(msg);

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const files = walk(DIST);
const pages = files.filter((f) => f.endsWith('.html') && !f.includes('/pagefind/'));
const redirects = existsSync('public/_redirects')
  ? readFileSync('public/_redirects', 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s+/)[0])
  : [];

/** Does a site path resolve to a built file? */
const exists = (path) => {
  const p = decodeURI(path.split('#')[0].split('?')[0]);
  if (redirects.includes(p)) return true;
  const target = join(DIST, p);
  return existsSync(target) && (statSync(target).isFile() || existsSync(join(target, 'index.html')));
};

const attr = (html, re) => [...html.matchAll(re)].map((m) => m[1]);
// Words from the retired public review system. The SAP landscape guides mention DEV/QAS/PRD as SAP systems.
const retired = /\b(In review|En revisión|Verified|Verificada|How we verify|Cómo verificamos)\b|class="status (DEV|QAS|PRD)/;
const landscapeGuides = ['sap-for-software-engineers', 'sap-para-ingenieros-de-software'];

for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const page = '/' + relative(DIST, file).replace(/index\.html$/, '');
  if (page === '/404.html') continue;
  // Internal links and assets
  for (const href of [...attr(html, /\shref="([^"]+)"/g), ...attr(html, /\ssrc="([^"]+)"/g)]) {
    if (href.startsWith(SITE)) { if (!exists(href.slice(SITE.length) || '/')) fail(`${page}: broken absolute link ${href}`); continue; }
    if (!href.startsWith('/') || href.startsWith('//')) continue;
    if (!exists(href)) fail(`${page}: broken link ${href}`);
  }
  // One h1, a title, a description and a canonical on every page
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) fail(`${page}: ${h1} <h1> elements`);
  if (!/<title>[^<]+<\/title>/.test(html)) fail(`${page}: missing <title>`);
  if (!/<meta name="description" content="[^"]+"/.test(html)) fail(`${page}: missing meta description`);
  if (!/<link rel="canonical"/.test(html)) fail(`${page}: missing canonical`);
  // Structured data must parse
  for (const block of attr(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(block); } catch { fail(`${page}: invalid JSON-LD`); }
  }
  // Privacy: no analytics script is loaded by markup. The only loader is the consent script, which
  // injects Google's tag and the Cloudflare beacon after the reader accepts.
  if (/<script[^>]+src="https:\/\/(www\.googletagmanager\.com|static\.cloudflareinsights\.com)/.test(html)) fail(`${page}: analytics script loaded without consent`);
  if ((html.match(/data-consent-choice=/g) || []).length % 2) fail(`${page}: consent banner must offer both accept and reject`);
  // No trace of the retired review system
  if (!landscapeGuides.some((s) => page.includes(s)) && retired.test(html)) fail(`${page}: mentions the retired review system`);
}

// Regression: distinct search metadata without replacing the editorial H1.
for (const [file, title, h1, desc] of [
  ['guides/cap-or-rap/index.html', 'SAP CAP vs. RAP: Architecture and Code Examples', 'CAP or RAP? Choosing where your code lives', 'Compare SAP CAP and RAP across S/4HANA and BTP'],
  ['es/guias/cap-o-rap/index.html', 'SAP CAP vs. RAP: arquitectura y ejemplos', '¿CAP o RAP? Dónde debe vivir tu código', 'Compara SAP CAP y RAP en S/4HANA y BTP'],
]) {
  const html = readFileSync(join(DIST, file), 'utf8');
  if (!html.includes('<title>' + title + ' | SAPFDE</title>')) fail(file + ': incorrect SEO title');
  if (!html.includes(h1 + '</h1>')) fail(file + ': editorial H1 changed');
  if (!html.includes('name="description" content="' + desc)) fail(file + ': concise meta description missing');
  const article = attr(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g).map((b) => JSON.parse(b)).find((x) => x['@type'] === 'TechArticle');
  if (!article || article.proficiencyLevel === 'Expert') fail(file + ': incorrect intermediate guide structured data');
}

// Sitemap entries exist and are unique
const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
const locs = attr(sitemap, /<loc>([^<]+)<\/loc>/g);
if (new Set(locs).size !== locs.length) fail('sitemap: duplicate URLs');
for (const loc of locs) if (!exists(loc.slice(SITE.length))) fail(`sitemap: ${loc} has no page`);
for (const path of ['/', '/es/', '/topics/data/', '/es/temas/data/']) {
  const entry = sitemap.split('<url>').find((row) => row.includes(`<loc>${SITE}${path}</loc>`));
  const date = entry?.match(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/)?.[1];
  if (!date || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date || date < '2026-12-25')
    fail(`sitemap: missing or invalid last modification date for ${path}`);
}

// Feeds: one per language, every item links to a page in that language
for (const [feed, prefix] of [['rss.xml', '/guides/'], ['es/rss.xml', '/es/guias/']]) {
  const xml = readFileSync(join(DIST, feed), 'utf8');
  const links = attr(xml, /<item>[\s\S]*?<link>([^<]+)<\/link>/g);
  if (!links.length) fail(`${feed}: no items`);
  for (const l of links) {
    const p = l.slice(SITE.length);
    if (!p.startsWith(prefix)) fail(`${feed}: ${l} is in the wrong language`);
    if (!exists(p)) fail(`${feed}: ${l} has no page`);
  }
}

// Home pages: titles, descriptions, site name data, hreflang pairs and icons
const head = (p) => readFileSync(join(DIST, p), 'utf8');
for (const [p, lang, title, other] of [['index.html', 'en', 'SAP FDE Hub: Become an SAP Forward Deployed Engineer | SAPFDE', '/es/'], ['es/index.html', 'es', 'Hub SAP FDE: conviértete en SAP Forward Deployed Engineer | SAPFDE', '/']]) {
  const h = head(p);
  if (!h.includes(`<html lang="${lang}"`)) fail(`${p}: lang is not ${lang}`);
  if (!h.includes(`<title>${title}</title>`)) fail(`${p}: unexpected <title>`);
  if (/name="robots" content="noindex/.test(h)) fail(`${p}: noindex on a home page`);
  if (!h.includes(`hreflang="${lang === 'en' ? 'es' : 'en'}" href="${SITE}${other}"`)) fail(`${p}: missing reciprocal hreflang`);
  if (!h.includes(`hreflang="x-default" href="${SITE}/"`)) fail(`${p}: x-default should point to ${SITE}/`);
  if (!h.includes(`<link rel="canonical" href="${SITE}${lang === 'en' ? '/' : '/es/'}"`)) fail(`${p}: canonical is not self-referencing`);
  const ld = attr(h, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g).map((b) => JSON.parse(b));
  if (!ld.some((x) => x['@type'] === 'WebSite' && x.name === 'SAPFDE' && x.url === `${SITE}/`)) fail(`${p}: WebSite structured data with name SAPFDE missing`);
  if (!h.includes('<meta property="og:site_name" content="SAPFDE"')) fail(`${p}: og:site_name is not SAPFDE`);
}
for (const icon of ['favicon.ico', 'favicon.svg', 'favicon-32x32.png', 'favicon-48x48.png', 'favicon-96x96.png', 'favicon-192x192.png', 'apple-touch-icon.png', 'og-en.png', 'og-es.png', 'robots.txt']) {
  if (!existsSync(join(DIST, icon))) fail(`missing ${icon}`);
}
if (/Disallow:\s*\/\s*$/m.test(head('robots.txt'))) fail('robots.txt blocks the site');
// Only the current SAPFDE mark is served: the retired logos stay out of the deployed site.
if (existsSync(join(DIST, 'brand'))) fail('dist/brand exists: retired logos must not be deployed');
if (pages.some((p) => /\/brand\/logo-|logo-classic/.test(readFileSync(p, 'utf8')))) fail('a page references a retired logo');
for (const icon of ['icon-512.png', 'icon-maskable-512.png', 'site.webmanifest']) {
  if (!existsSync(join(DIST, icon))) fail(`missing ${icon}`);
}

// The FDE article is the main landing page for "SAP Forward Deployed Engineer" searches.
for (const [p, title, seoTitle, url] of [
  ['guides/what-an-sap-fde-does/index.html', 'What Does a SAP Forward Deployed Engineer Actually Do?', 'What Does an SAP FDE Do? Skills and a Worked Example', `${SITE}/guides/what-an-sap-fde-does/`],
  ['es/guias/que-hace-un-sap-fde/index.html', '¿Qué hace realmente un SAP Forward Deployed Engineer?', '¿Qué hace un SAP FDE? Funciones y ejemplo práctico', `${SITE}/es/guias/que-hace-un-sap-fde/`],
]) {
  const h = head(p);
  if (!h.includes(`<title>${seoTitle} | SAPFDE</title>`)) fail(`${p}: unexpected <title>`);
  if (!h.includes(`${title}</h1>`)) fail(`${p}: editorial H1 changed`);
  if (/name="robots" content="noindex/.test(h)) fail(`${p}: noindex on the FDE article`);
  if (!locs.includes(url)) fail(`${p}: not in the sitemap`);
  const ld = attr(h, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g).map((b) => JSON.parse(b));
  const art = ld.find((x) => x['@type'] === 'TechArticle');
  if (!art || art.headline !== title || !art.about?.some((a) => a.name === 'SAP Forward Deployed Engineer')) fail(`${p}: Article structured data incomplete`);
  if (!ld.some((x) => x['@type'] === 'BreadcrumbList')) fail(`${p}: BreadcrumbList missing`);
}

// Keep the bilingual entry points independent of rotating cards and related guides.
const hasLink = (html, path, label = /\S/) =>
  [...html.matchAll(/<a\b[^>]*\shref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].some(([, href, body]) =>
    (href === path || href === SITE + path) && label.test(body.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()));
const prose = (path) => head(path + 'index.html').match(/<div\b[^>]*\sclass="prose"[^>]*>([\s\S]*?)<div\b[^>]*\sdata-article-end\b/)?.[1] ?? '';
for (const [home, role, program, roleText, programText] of [
  ['/', '/guides/what-an-sap-fde-does/', '/guides/sap-fde-program/', /\b(role|job|does|work|responsibilities)\b|^SAP FDE$/i, /\bprogram(me)?\b/i],
  ['/es/', '/es/guias/que-hace-un-sap-fde/', '/es/guias/programa-fde-de-sap/', /\b(rol|puesto|hace|trabajo|funciones|es)\b|^SAP FDE$/i, /\bprograma\b/i],
]) {
  const html = head(home + 'index.html');
  const hero = html.match(/<section\b[^>]*\sclass="(?:[^"]*\s)?hero(?:\s[^"]*)?"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? '';
  if (!hasLink(hero, role, roleText)) fail(`${home}: missing descriptive local hero link to ${role}`);
  if (!hasLink(hero, program, programText)) fail(`${home}: missing descriptive local hero link to ${program}`);
  const lead = hero.match(/<p class="lead"[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '';
  if (!lead || /\p{L}<a\b|<\/a>\p{L}/u.test(lead)) fail(`${home}: missing intro or spacing around links`);
  if (!/\sid="paths"/.test(html)) fail(`${home}: missing #paths target`);
  const roleBody = prose(role);
  if (!hasLink(roleBody, home + '#paths')) fail(`${role}: missing link to ${home}#paths`);
  if (!hasLink(roleBody, program)) fail(`${role}: missing in-text link to ${program}`);
  if (!hasLink(prose(program), role)) fail(`${program}: missing in-text link to ${role}`);
}

console.log(`${pages.length} pages, ${locs.length} sitemap URLs checked.`);
if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n` + problems.map((p) => `  - ${p}`).join('\n'));
  process.exitCode = 1;
} else console.log('No problems found.');
