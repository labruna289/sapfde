// Content health report. Run: npm run check:content
// Lists PRD guides due for re-verification, guides missing a translation, and drafts in review.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DAYS = 90;
const root = 'src/content/guides';
const guides = [];
for (const lang of readdirSync(root)) {
  for (const file of readdirSync(join(root, lang)).filter((f) => f.endsWith('.md'))) {
    const text = readFileSync(join(root, lang, file), 'utf8');
    const fm = text.split('---')[1] ?? '';
    const get = (k) => (fm.match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1] ?? '').replace(/^["']|["']$/g, '').trim();
    guides.push({ file: `${lang}/${file}`, lang, title: get('title'), status: get('status'), verified: get('verified'), key: get('translationKey'), published: get('published') !== 'false' });
  }
}

const now = Date.now();
const stale = guides.filter((g) => g.status === 'PRD' && (!g.verified || (now - new Date(g.verified)) / 864e5 > DAYS));
const live = guides.filter((g) => g.published);
const keys = new Set(live.map((g) => g.key));
const missing = [...keys].flatMap((k) => ['en', 'es'].filter((l) => !live.some((g) => g.key === k && g.lang === l)).map((l) => `${k} (missing ${l})`));
const drafts = guides.filter((g) => g.status !== 'PRD');

const section = (title, rows) => console.log(`\n${title} (${rows.length})\n${rows.map((r) => `  - ${r}`).join('\n') || '  none'}`);
section(`PRD guides not verified in the last ${DAYS} days`, stale.map((g) => `${g.file} — verified ${g.verified || 'never'}`));
section('Published guides without a translation', missing);
section('DEV and QAS guides', drafts.map((g) => `${g.status} ${g.file}${g.published ? '' : ' (unpublished)'}`));

// Money: paid jobs and sponsors ending soon or already over.
const soon = (d) => d && (new Date(d) - now) / 864e5 <= 7;
const jobs = JSON.parse(readFileSync('src/data/jobs.json', 'utf8')).jobs;
section('Paid jobs expiring within 7 days or expired', jobs.filter((j) => j.source === 'paid' && soon(j.expires)).map((j) => `${j.role} (${j.company}) — expires ${j.expires}`));
const sponsors = JSON.parse(readFileSync('src/data/sponsors.json', 'utf8'));
section('Sponsors ending within 7 days or ended', ['home', 'guides'].filter((k) => sponsors[k] && soon(sponsors[k].to)).map((k) => `${k}: ${sponsors[k].name} — ends ${sponsors[k].to}`));
