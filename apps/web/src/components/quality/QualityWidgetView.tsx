import { getTranslations } from 'next-intl/server';
import type { QualityWidget } from '@polywa/content';
import { PdcaWheel } from './PdcaWheel';
import { CpkExplorer } from './CpkExplorer';
import { ControlChart } from './ControlChart';

/** Widgets that have a component; others are skipped until built. */
export const READY_WIDGETS: QualityWidget[] = ['pdca', 'cpk', 'control-chart'];

/** Server wrapper: loads the labels for an interactive quality figure and renders it. */
export async function QualityWidgetView({ widget, locale }: { widget: QualityWidget; locale: string }) {
  const t = await getTranslations('quality');
  switch (widget) {
    case 'pdca':
      return <PdcaWheel labels={{ plan: t('pdca.plan'), do: t('pdca.do'), check: t('pdca.check'), act: t('pdca.act'), wedge: t('pdca.wedge'), caption: t('pdca.caption') }} />;
    case 'cpk':
      return (
        <CpkExplorer
          locale={locale}
          labels={{ title: t('cpk.title'), lead: t('cpk.lead'), mean: t('cpk.mean'), sigma: t('cpk.sigma'), lsl: t('cpk.lsl'), usl: t('cpk.usl'), target: t('cpk.target'), outside: t('cpk.outside'), verdictGood: t('cpk.verdictGood'), verdictMid: t('cpk.verdictMid'), verdictBad: t('cpk.verdictBad'), centre: t('cpk.centre'), note: t('cpk.note') }}
        />
      );
    case 'control-chart':
      return <ControlChart labels={{ title: t('chart.title'), lead: t('chart.lead'), ucl: t('chart.ucl'), lcl: t('chart.lcl'), cl: t('chart.cl'), signal: t('chart.signal'), run: t('chart.run'), common: t('chart.common'), replay: t('chart.replay'), caption: t('chart.caption') }} />;
    default:
      return null;
  }
}
