import { getGuides } from './guides';
import { guideUrl, ui, type Lang } from '../i18n';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** RSS 2.0 feed of published guides in one language, newest publication first. */
export async function feed(lang: Lang, site: URL) {
  const guides = (await getGuides(lang)).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
  const self = new URL(lang === 'es' ? '/es/rss.xml' : '/rss.xml', site).href;
  const home = new URL(lang === 'es' ? '/es/' : '/', site).href;
  const items = guides
    .map((g) => {
      const url = new URL(guideUrl(lang, g.data.slug), site).href;
      return `<item><title>${esc(g.data.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><description>${esc(g.data.description)}</description><category>${esc(ui[lang].topics[g.data.topic])}</category><pubDate>${g.data.date.toUTCString()}</pubDate></item>`;
    })
    .join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>SAPFDE</title><link>${home}</link><atom:link href="${self}" rel="self" type="application/rss+xml"/><description>${esc(ui[lang].tagline)}</description><language>${lang}</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
