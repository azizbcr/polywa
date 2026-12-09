import type { PolymerOverview } from './types';

export type P = Omit<PolymerOverview, 'review'>;
type Pair = [en: string, tr: string];
type Lists = [en: string[], tr: string[]];

const bi = ([en, tr]: Lists) => {
  if (en.length !== tr.length) throw new Error(`EN/TR list length mismatch: ${en.join(' | ')}`);
  return { en, tr };
};

/** Compact builder for qualitative overviews: summary is [English, Turkish]; each list is [English items, Turkish items]. */
export function ov(slug: string, summary: Pair, strengths: Lists, limitations: Lists, applications: Lists, processes: string[]): P {
  return { slug, summary: { en: summary[0], tr: summary[1] }, strengths: bi(strengths), limitations: bi(limitations), applications: bi(applications), processes };
}
