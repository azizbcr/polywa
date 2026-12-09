import type { PolymerTip } from '@polywa/content';

/** In-app path for a content cross-link. */
export function tipHref(link: NonNullable<PolymerTip['link']>): string {
  switch (link.type) {
    case 'polymer': return `/polymers/${link.slug}`;
    case 'process': return `/processes/${link.slug}`;
    case 'test': return `/test-methods/${link.slug}`;
    case 'term': return `/glossary/${link.slug}`;
  }
}

/** Stable "item of the day" index, so the home page changes daily without randomness. */
export const dayIndex = (length: number, date = new Date()) => Math.floor(date.getTime() / 86_400_000) % length;
