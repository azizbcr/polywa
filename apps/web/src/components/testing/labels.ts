import 'server-only';
import { getTranslations } from 'next-intl/server';
import type { AnimatedTest, TestAnimationLabels } from './TestAnimation';

const STEP_KEYS = new Set(['title', 's0', 's1', 's2', 's3']);

export async function testAnimLabels(test: AnimatedTest): Promise<TestAnimationLabels> {
  const t = await getTranslations('testAnim');
  const raw = t.raw(test) as Record<string, string>;
  return {
    title: raw.title!,
    steps: [raw.s0!, raw.s1!, raw.s2!, raw.s3!],
    text: Object.fromEntries(Object.entries(raw).filter(([k]) => !STEP_KEYS.has(k))),
  };
}
