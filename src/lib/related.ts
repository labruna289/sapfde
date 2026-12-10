import type { Guide } from './guides';
import { roadmaps } from '../data/roadmaps';

const LEVEL = { beginner: 0, intermediate: 1, advanced: 2 } as const;
const norm = (s: string) => s.toLowerCase();

/**
 * Guides related to `g`, scored on shared metadata. Only guides that clear the threshold are returned,
 * so a guide with nothing genuinely related gets an empty list and the section is hidden.
 * Signals: shared technologies, same category, one lists the other as a prerequisite,
 * same reading path, consecutive steps in a roadmap, and a close difficulty level.
 */
export function relatedGuides(g: Guide, all: Guide[], exclude: string[] = [], max = 3): Guide[] {
  const d = g.data;
  const techs = new Set(d.technologies.map(norm));
  const roadmapPairs = new Set<string>();
  for (const r of roadmaps) {
    const keys = r.modules.map((m) => m.guides);
    keys.forEach((ks, i) => {
      [...ks, ...(keys[i + 1] ?? [])].forEach((a) => ks.forEach((b) => a !== b && roadmapPairs.add(`${a}|${b}`).add(`${b}|${a}`)));
    });
  }
  const mentions = (a: Guide, b: Guide) => a.data.prerequisites.some((p) => norm(p).includes(norm(b.data.title)));
  const scored = all
    .filter((x) => x.id !== g.id && !exclude.includes(x.id))
    .map((x) => {
      let s = 0;
      s += 3 * x.data.technologies.filter((t) => techs.has(norm(t))).length;
      if (x.data.topic === d.topic) s += 3;
      if (mentions(g, x) || mentions(x, g)) s += 4;
      if (d.path && x.data.path === d.path) s += 2;
      if (roadmapPairs.has(`${d.translationKey}|${x.data.translationKey}`)) s += 2;
      if (d.level && x.data.level && Math.abs(LEVEL[d.level] - LEVEL[x.data.level]) <= 1) s += 1;
      return { x, s };
    })
    .filter(({ s }) => s >= 4)
    .sort((a, b) => b.s - a.s);
  return scored.slice(0, max).map(({ x }) => x);
}
