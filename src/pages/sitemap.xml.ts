import type { APIRoute } from 'astro';

import { getGuides } from '../lib/guides';
import { guideUrl, topicUrl, pathUrl, routes } from '../i18n';
import { TOPICS, PATHS } from '../content.config';

export const GET: APIRoute = async ({ site }) => {
  const urls: string[] = [];
  for (const lang of ['en', 'es'] as const) {
    const r = routes[lang];
    urls.push(r.home, r.guide, r.jobs, r.verify, r.advertise, r.postRole, r.legal, r.search, r.write);
    TOPICS.forEach((t) => urls.push(topicUrl(lang, t)));
    PATHS.forEach((p) => urls.push(pathUrl(lang, p)));
    (await getGuides(lang)).forEach((g) => urls.push(guideUrl(lang, g.data.slug)));
  }
  const body = urls.map((u) => `<url><loc>${new URL(u, site).href}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
