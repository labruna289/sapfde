import { TOPICS } from '../content.config';
import type { Lang } from '../i18n';
import { getGuides } from './guides';

/** Topics that have at least one published guide in this language, with counts.
 *  Topics without guides are kept out of navigation so no page looks abandoned. */
export async function liveTopics(lang: Lang) {
  const guides = await getGuides(lang);
  return TOPICS.map((t) => ({ topic: t, count: guides.filter((g) => g.data.topic === t).length })).filter((x) => x.count > 0);
}
