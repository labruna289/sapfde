import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n';
import { guideUrl } from '../i18n';

export type Guide = CollectionEntry<'guides'>;

/** Published guides in one language, most recently verified or changed first. */
export async function getGuides(lang: Lang): Promise<Guide[]> {
  const all = await getCollection('guides', (g) => g.data.lang === lang && g.data.published);
  return all.sort((a, b) => lastChange(b) - lastChange(a));
}

export function lastChange(g: Guide): number {
  const dates = [g.data.verified, ...g.data.history.map((h) => h.date)].filter(Boolean) as Date[];
  return dates.length ? Math.max(...dates.map((d) => d.getTime())) : 0;
}

/** URL of the same guide in the other language, if it is published. */
export async function translationUrl(g: Guide): Promise<string | undefined> {
  const other: Lang = g.data.lang === 'en' ? 'es' : 'en';
  const match = (await getGuides(other)).find((x) => x.data.translationKey === g.data.translationKey);
  return match ? guideUrl(other, match.data.slug) : undefined;
}

/** Ordered guides in a reading path. */
export function inPath(guides: Guide[], path: string): Guide[] {
  return guides
    .filter((g) => g.data.path === path)
    .sort((a, b) => (a.data.pathOrder ?? 99) - (b.data.pathOrder ?? 99));
}
