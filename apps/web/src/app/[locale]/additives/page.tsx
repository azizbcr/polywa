import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ADDITIVES, ADDITIVE_GROUPS, type EffectArea } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { TrendMark } from '@/components/additives/Trend';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'additives' });
  return pageMeta(locale, '/additives', { title: t('title'), description: t('subtitle') });
}

/** Column order of the effects matrix. */
const AREAS: EffectArea[] = ['stiffness', 'impact', 'tensile', 'heat', 'dimensional', 'chemical', 'processing', 'density'];
const TRENDS = ['up', 'down', 'mixed', 'little'] as const;

export default async function AdditivesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('additives');
  const groups = ADDITIVE_GROUPS.filter((g) => ADDITIVES.some((a) => a.group === g));

  return (
    <div className="space-y-6">
      <header className="max-w-3xl">
        <h1 className="font-display text-[2rem] font-bold leading-tight text-fg sm:text-[2.6rem]">{t('title')}</h1>
        <p className="mt-1 text-fg-muted">{t('subtitle')}</p>
      </header>
      <DraftNote />
      <p className="max-w-3xl border-l-2 border-warning pl-4 text-sm text-fg">{t('caveat')}</p>

      <nav aria-label={t('title')} className="flex flex-wrap gap-x-5 gap-y-1 border-y border-border py-3 text-sm">
        {groups.map((g) => (
          <a key={g} href={`#${g}`} className="text-fg hover:text-primary hover:underline">
            {t(`groups.${g}` as 'groups.filler')}
          </a>
        ))}
      </nav>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-fg-muted">
        <span>{t('matrixCaption')}</span>
        {TRENDS.map((tr) => (
          <span key={tr} className="inline-flex items-center gap-1.5">
            <TrendMark trend={tr} label={t(`trends.${tr}`)} />
            {t(`trends.${tr}`)}
          </span>
        ))}
      </div>

      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[46rem] border-collapse text-sm">
          <caption className="sr-only">{t('matrixCaption')}</caption>
          <thead>
            <tr className="border-b-2 border-fg text-left align-bottom">
              <th scope="col" className="sticky left-0 z-10 bg-bg py-2 pr-4 font-display text-base font-semibold text-fg">{t('additive')}</th>
              {AREAS.map((area) => (
                <th key={area} scope="col" className="w-[4.5rem] px-1 py-2 text-center text-xs font-medium leading-tight text-fg-muted">{t(`areas.${area}` as 'areas.heat')}</th>
              ))}
            </tr>
          </thead>
          {groups.map((g) => (
            <tbody key={g} id={g} className="scroll-mt-24">
              <tr>
                <th colSpan={AREAS.length + 1} scope="colgroup" className="sticky left-0 bg-bg pb-1 pt-6 text-left font-display text-lg font-bold text-fg">
                  {t(`groups.${g}` as 'groups.filler')}
                </th>
              </tr>
              {ADDITIVES.filter((a) => a.group === g).map((a) => (
                <tr key={a.slug} className="group border-t border-border hover:bg-surface">
                  <th scope="row" className="sticky left-0 z-10 min-w-[8.5rem] bg-bg py-2.5 pr-3 text-left align-top font-normal group-hover:bg-surface">
                    <Link href={`/additives/${a.slug}`} className="font-medium text-fg hover:text-primary hover:underline">{pick(a.name, locale)}</Link>
                    <span className="mt-0.5 hidden max-w-[20rem] text-xs leading-snug text-fg-muted sm:line-clamp-2">{pick(a.summary, locale)}</span>
                  </th>
                  {AREAS.map((area) => {
                    const eff = a.effects.find((x) => x.area === area);
                    return (
                      <td key={area} className="px-1 py-2.5 text-center align-top">
                        {eff ? <TrendMark trend={eff.trend} label={`${t(`areas.${area}` as 'areas.heat')}: ${t(`trends.${eff.trend}` as 'trends.up')}`} /> : <span className="text-fg-muted">–</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </div>
  );
}
