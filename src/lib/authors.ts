import authors from '../data/authors.json';
import { routes, type Lang } from '../i18n';

export interface Author {
  id: string;
  name: string;
  role: string;
  institutional: boolean;
  bio: string;
  expertise: string[];
  links: { label: string; url: string }[];
  /** Where the byline links: the About page for the publication, a profile page for a person with a bio. */
  href: string;
  hasProfile: boolean;
}

const table = authors as Record<string, any>;

export const authorPath = (lang: Lang, id: string) => `${lang === 'es' ? '/es/autores/' : '/authors/'}${id}/`;

/** Resolve a guide's author key. Unknown keys are shown as written, without a link. */
export function author(id: string, lang: Lang): Author {
  const a = table[id];
  if (!a || id.startsWith('_')) return { id, name: id, role: '', institutional: false, bio: '', expertise: [], links: [], href: '', hasProfile: false };
  const institutional = Boolean(a.institutional);
  const bio = (a.bio?.[lang] ?? '') as string;
  const hasProfile = !institutional && bio.trim().length > 0;
  return {
    id,
    name: a.name,
    role: a.role?.[lang] ?? '',
    institutional,
    bio,
    expertise: a.expertise?.[lang] ?? [],
    links: a.links ?? [],
    href: institutional ? routes[lang].about : hasProfile ? authorPath(lang, id) : '',
    hasProfile,
  };
}

/** Authors with a profile page (people who provided a bio). */
export const profileAuthors = (lang: Lang) => Object.keys(table).filter((k) => !k.startsWith('_')).map((k) => author(k, lang)).filter((a) => a.hasProfile);
