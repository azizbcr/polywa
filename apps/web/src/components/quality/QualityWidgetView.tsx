import { getTranslations } from 'next-intl/server';
import { FISHBONE_CATEGORIES, getQualityCase, type QualityCase, type QualityWidget } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { pick } from '@/lib/content/locale';
import { PdcaWheel } from './PdcaWheel';
import { CpkExplorer } from './CpkExplorer';
import { ControlChart } from './ControlChart';
import { Fishbone } from './Fishbone';
import { ParetoChart } from './ParetoChart';
import { FiveWhy } from './FiveWhy';
import { EightDFlow } from './EightDFlow';

/** Widgets that have a component. */
export const READY_WIDGETS: QualityWidget[] = ['pdca', 'cpk', 'control-chart', 'fishbone', 'pareto', 'five-why', 'eight-d'];

type T = Awaited<ReturnType<typeof getTranslations<'quality'>>>;

export function CaseFishbone({ c, locale, t }: { c: QualityCase; locale: string; t: T }) {
  if (!c.fishbone) return null;
  const order = FISHBONE_CATEGORIES.filter((k) => c.fishbone!.bones.some((b) => b.cat === k));
  return (
    <Fishbone
      data={{
        problem: pick(c.fishbone.problem, locale),
        bones: order.map((k) => {
          const b = c.fishbone!.bones.find((x) => x.cat === k)!;
          return { cat: k, label: t(`case.cats.${k}`), causes: b.causes.map((x) => ({ text: pick(x.text, locale), status: x.status, evidence: pick(x.evidence, locale) })) };
        }),
      }}
      labels={{ title: t('case.fishbone'), pick: t('case.pickBone'), evidence: t('case.evidence'), status: { root: t('case.status.root'), contributor: t('case.status.contributor'), 'ruled-out': t('case.status.ruled-out') } }}
    />
  );
}

export function CasePareto({ c, locale, t }: { c: QualityCase; locale: string; t: T }) {
  if (!c.pareto) return null;
  const items = (xs: { label: { en: string; tr: string }; count: number }[]) => xs.map((x) => ({ label: pick(x.label, locale), count: x.count }));
  return (
    <ParetoChart
      locale={locale}
      title={pick(c.pareto.title, locale)}
      items={items(c.pareto.items)}
      drill={c.pareto.drill ? { title: pick(c.pareto.drill.title, locale), items: items(c.pareto.drill.items) } : undefined}
      labels={{ cumulative: t('case.cumulative'), count: t('case.count'), drill: t('case.drill'), back: t('case.back') }}
    />
  );
}

export function CaseWhys({ c, locale, t }: { c: QualityCase; locale: string; t: T }) {
  return (
    <FiveWhy
      chains={c.whys.map((w) => ({ kind: w.kind, title: t(`case.kinds.${w.kind}`), question: pick(w.question, locale), whys: pick(w.whys, locale), action: pick(w.action, locale) }))}
      labels={{ askWhy: t('case.askWhy'), showAll: t('case.showAll'), reset: t('case.reset'), action: t('case.action') }}
    />
  );
}

export function CaseEightD({ c, locale, t }: { c: QualityCase; locale: string; t: T }) {
  if (!c.eightD) return null;
  return (
    <EightDFlow
      steps={c.eightD.map((s) => ({ step: s.step, name: t(`case.steps.${s.step}`), points: pick(s.points, locale) }))}
      labels={{ prev: t('case.prev'), next: t('case.next'), play: t('case.play'), pause: t('case.pause') }}
    />
  );
}

/** Server wrapper: loads labels for an interactive quality figure and renders it (case-based ones use `caseSlug`). */
export async function QualityWidgetView({ widget, locale, caseSlug }: { widget: QualityWidget; locale: string; caseSlug?: string }) {
  const t = await getTranslations('quality');
  const c = caseSlug ? getQualityCase(caseSlug) : undefined;
  const withLink = (node: React.ReactNode) =>
    c ? (
      <div className="space-y-2">
        {node}
        <Link href={`/quality/cases/${c.slug}`} className="inline-block text-sm font-semibold text-teal hover:underline">{t('case.onTool')}: {pick(c.title, locale)} →</Link>
      </div>
    ) : node;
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
    case 'fishbone':
      return c ? withLink(<CaseFishbone c={c} locale={locale} t={t} />) : null;
    case 'pareto':
      return c ? withLink(<CasePareto c={c} locale={locale} t={t} />) : null;
    case 'five-why':
      return c ? withLink(<CaseWhys c={c} locale={locale} t={t} />) : null;
    case 'eight-d':
      return c ? withLink(<CaseEightD c={c} locale={locale} t={t} />) : null;
    default:
      return null;
  }
}
