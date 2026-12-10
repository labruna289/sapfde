import type { APIRoute } from 'astro';
import { feed } from '../lib/feed';

// English guides. Spanish guides are in /es/rss.xml.
export const GET: APIRoute = ({ site }) => feed('en', site!);
