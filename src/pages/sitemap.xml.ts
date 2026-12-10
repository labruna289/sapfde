import type { APIRoute } from 'astro';

import { getGuides } from '../lib/guides';
import { liveTopics } from '../lib/topics';
import { guideUrl, topicUrl, pathUrl, roadmapUrl, routes, commerceOpen } from '../i18n';
import { PATHS } from '../content.config';
import { roadmaps } from '../data/roadmaps';
import { profileAuthors, authorPath } from '../lib/authors';

// Only indexable pages: no search page, no empty topics, no closed commercial pages.
export const GET: APIRoute = async ({ site }) => {
  const urls: string[] = [];
  for (const lang of ['en', 'es'] as const) {
    const r = routes[lang];
    urls.push(r.home, r.guide, r.roadmaps, r.jobs, r.standards, r.about, r.legal, r.write);
    if (commerceOpen) urls.push(r.advertise, r.postRole);
    (await liveTopics(lang)).forEach(({ topic }) => urls.push(topicUrl(lang, topic)));
    PATHS.forEach((p) => urls.push(pathUrl(lang, p)));
    roadmaps.forEach((rm) => urls.push(roadmapUrl(lang, rm.slug[lang])));
    (await getGuides(lang)).forEach((g) => urls.push(guideUrl(lang, g.data.slug)));
    profileAuthors(lang).forEach((a) => urls.push(authorPath(lang, a.id)));
  }
  const body = urls.map((u) => `<url><loc>${new URL(u, site).href}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
