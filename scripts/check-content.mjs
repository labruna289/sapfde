// Content health report. Run: npm run check:content
// Lists published guides that are due for a freshness check, guides missing a translation,
// drafts, and published guides still listed as pending in EDITORIAL-AUDIT.md.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DAYS = 180;
const root = 'src/content/guides';
const guides = [];
for (const lang of readdirSync(root)) {
  for (const file of readdirSync(join(root, lang)).filter((f) => f.endsWith('.md'))) {
    const text = readFileSync(join(root, lang, file), 'utf8');
    const fm = text.split('---')[1] ?? '';
    const get = (k) => (fm.match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1] ?? '').replace(/^["']|["']$/g, '').trim();
    const status = get('status') || 'draft';
    if (!['draft', 'published'].includes(status)) {
      console.error(`${lang}/${file}: status must be draft or published, found "${status}"`);
      process.exitCode = 1;
    }
    guides.push({ file: `${lang}/${file}`, lang, slug: get('slug'), status, date: get('date'), updated: get('updated'), key: get('translationKey') });
  }
}

const now = Date.now();
const live = guides.filter((g) => g.status === 'published');
const stale = live.filter((g) => (now - new Date(g.updated || g.date)) / 864e5 > DAYS);
const keys = new Set(live.map((g) => g.key));
const missing = [...keys].flatMap((k) => ['en', 'es'].filter((l) => !live.some((g) => g.key === k && g.lang === l)).map((l) => `${k} (missing ${l})`));
const drafts = guides.filter((g) => g.status === 'draft');
const audit = existsSync('EDITORIAL-AUDIT.md') ? readFileSync('EDITORIAL-AUDIT.md', 'utf8') : '';
const pending = live.filter((g) => new RegExp(`\\|\\s*${g.slug}\\s*\\|[^\\n]*\\|\\s*(Pending|Pendiente)`, 'i').test(audit));

const section = (title, rows) => console.log(`\n${title} (${rows.length})\n${rows.map((r) => `  - ${r}`).join('\n') || '  none'}`);
section(`Published guides not updated in the last ${DAYS} days`, stale.map((g) => `${g.file} — last change ${g.updated || g.date}`));
section('Published guides without a translation', missing);
section('Drafts (not built)', drafts.map((g) => g.file));
section('Published guides without a social image (run python3 scripts/og.py)', live.filter((g) => !existsSync(`public/og/${g.lang}/${g.slug}.png`)).map((g) => g.file));
section('Published guides with editorial review pending (EDITORIAL-AUDIT.md)', pending.map((g) => g.file));

// Money: paid jobs and sponsors ending soon or already over.
const soon = (d) => d && (new Date(d) - now) / 864e5 <= 7;
const jobs = JSON.parse(readFileSync('src/data/jobs.json', 'utf8')).jobs;
section('Paid jobs expiring within 7 days or expired', jobs.filter((j) => j.source === 'paid' && soon(j.expires)).map((j) => `${j.role} (${j.company}) — expires ${j.expires}`));
const sponsors = JSON.parse(readFileSync('src/data/sponsors.json', 'utf8'));
section('Sponsors ending within 7 days or ended', ['home', 'guides'].filter((k) => sponsors[k] && soon(sponsors[k].to)).map((k) => `${k}: ${sponsors[k].name} — ends ${sponsors[k].to}`));
