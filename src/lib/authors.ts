import authors from '../data/authors.json';
import type { Lang } from '../i18n';

/** Resolve a guide's author key to a name and role. Unknown keys are shown as written. */
export function author(id: string, lang: Lang) {
  const a = (authors as Record<string, any>)[id];
  if (!a || id.startsWith('_')) return { name: id, role: '', url: '' };
  return { name: a.name as string, role: (a.role?.[lang] ?? '') as string, url: (a.url ?? '') as string };
}
