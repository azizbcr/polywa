import 'server-only';
import { getTranslations } from 'next-intl/server';
import type { DefectAnimationLabels, MouldingDefect } from './MouldingDefectAnimation';

/** Captions for one defect animation, from defectAnim.common + defectAnim.<variant>. */
export async function defectAnimLabels(variant: MouldingDefect): Promise<DefectAnimationLabels> {
  const c = await getTranslations('defectAnim.common');
  const v = await getTranslations(`defectAnim.${variant}` as 'defectAnim.flash');
  return { title: v('title'), steps: [c('close'), c('inject'), v('defect'), v('cool'), v('eject')], tag: v('tag'), pressure: c('pressure') };
}
