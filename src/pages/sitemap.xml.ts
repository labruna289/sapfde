import type { APIRoute } from 'astro';

import { getGuides, lastChange, type Guide } from '../lib/guides';
import { liveTopics } from '../lib/topics';
import { guideUrl, topicUrl, pathUrl, roadmapUrl, routes, commerceOpen } from '../i18n';
import { PATHS } from '../content.config';
import { roadmaps } from '../data/roadmaps';
import { profileAuthors, authorPath } from '../lib/authors';

// Track editorial changes to these listing pages separately from build time.
// A newer published guide also changes the listing. Omit dates we cannot verify.
function listingDate(copyDate: string, guides: Guide[]) {
  const latest = Math.max(Date.parse(copyDate), ...guides.map(lastChange));
  return new Date(latest).toISOString().slice(0, 10);
}

// Only indexable pages: no search page, no empty topics, no closed commercial pages.
export const GET: APIRoute = async ({ site }) => {
  const urls: string[] = [];
  const modified = new Map<string, string>();
  for (const lang of ['en', 'es'] as const) {
    const r = routes[lang];
    const guides = await getGuides(lang);
    modified.set(r.home, listingDate('2026-12-25', guides));
    modified.set(topicUrl(lang, 'data'), listingDate('2026-12-25', guides.filter((g) => g.data.topic === 'data')));
    urls.push(r.home, r.guide, r.roadmaps, r.jobs, r.standards, r.about, r.legal, r.write);
    if (commerceOpen) urls.push(r.advertise, r.postRole);
    (await liveTopics(lang)).forEach(({ topic }) => urls.push(topicUrl(lang, topic)));
    PATHS.forEach((p) => urls.push(pathUrl(lang, p)));
    roadmaps.forEach((rm) => urls.push(roadmapUrl(lang, rm.slug[lang])));
    guides.forEach((g) => urls.push(guideUrl(lang, g.data.slug)));
    profileAuthors(lang).forEach((a) => urls.push(authorPath(lang, a.id)));
  }
  const body = urls.map((u) => {
    const date = modified.get(u);
    return `<url><loc>${new URL(u, site).href}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>`;
  }).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
