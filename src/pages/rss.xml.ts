import type { APIRoute } from 'astro';
import { getGuides, lastChange } from '../lib/guides';
import { guideUrl } from '../i18n';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: APIRoute = async ({ site }) => {
  const guides = [...(await getGuides('en')), ...(await getGuides('es'))].sort((a, b) => lastChange(b) - lastChange(a));
  const items = guides
    .map((g) => {
      const url = new URL(guideUrl(g.data.lang, g.data.slug), site).href;
      const date = lastChange(g) ? `<pubDate>${new Date(lastChange(g)).toUTCString()}</pubDate>` : '';
      return `<item><title>${esc(g.data.title)}</title><link>${url}</link><guid>${url}</guid><description>${esc(g.data.description)}</description>${date}</item>`;
    })
    .join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>sapfde</title><link>${site}</link><description>Field guides for SAP Forward Deployed Engineers</description>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
