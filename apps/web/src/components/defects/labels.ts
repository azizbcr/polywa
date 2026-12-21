import 'server-only';
import { getTranslations } from 'next-intl/server';
import type { DefectAnimationLabels, MouldingDefect } from './MouldingDefectAnimation';
import type { ExtrusionAnimationLabels, ExtrusionDefect } from './ExtrusionDefectAnimation';
import type { CloseupDefect } from './DefectCloseup';
import type { DefectLabLabels } from './DefectLab';

/** Captions for one defect animation, from defectAnim.common + defectAnim.<variant>. */
export async function defectAnimLabels(variant: MouldingDefect): Promise<DefectAnimationLabels> {
  const c = await getTranslations('defectAnim.common');
  const v = await getTranslations(`defectAnim.${variant}` as 'defectAnim.flash');
  return { title: v('title'), steps: [c('close'), c('inject'), v('defect'), v('cool'), v('eject')], tag: v('tag'), pressure: c('pressure') };
}

/** Captions for one extrusion defect animation, from extrusionAnim.common + extrusionAnim.<variant>. */
export async function extrusionAnimLabels(variant: ExtrusionDefect): Promise<ExtrusionAnimationLabels> {
  const c = await getTranslations('extrusionAnim.common');
  const p = await getTranslations('defectAnim.common');
  const v = await getTranslations(`extrusionAnim.${variant}` as 'extrusionAnim.surging');
  return { title: v('title'), steps: [c('melt'), v('cause'), v('result')], tag: v('tag'), cue: v('cue'), pressure: p('pressure') };
}

/** Slider and caption texts for the defect lab, from defectLab.common + defectLab.<variant>. */
export async function defectLabLabels(variant: CloseupDefect): Promise<DefectLabLabels> {
  const c = await getTranslations('defectLab.common');
  const v = await getTranslations(`defectLab.${variant}` as 'defectLab.flash');
  return { good: c('good'), yours: c('yours'), param: v('param'), low: v('low'), high: v('high'), states: [c('s0'), c('s1'), c('s2')], note: c('note') };
}
