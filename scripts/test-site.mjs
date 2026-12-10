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
  // No trace of the retired review system
  if (!landscapeGuides.some((s) => page.includes(s)) && retired.test(html)) fail(`${page}: mentions the retired review system`);
}

// Sitemap entries exist and are unique
const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
const locs = attr(sitemap, /<loc>([^<]+)<\/loc>/g);
if (new Set(locs).size !== locs.length) fail('sitemap: duplicate URLs');
for (const loc of locs) if (!exists(loc.slice(SITE.length))) fail(`sitemap: ${loc} has no page`);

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

console.log(`${pages.length} pages, ${locs.length} sitemap URLs checked.`);
if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n` + problems.map((p) => `  - ${p}`).join('\n'));
  process.exitCode = 1;
} else console.log('No problems found.');
