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

/** Areas shown on the list cards (the detail page shows all eight). */
const CARD_AREAS: EffectArea[] = ['stiffness', 'impact', 'heat', 'processing'];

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
      <p className="max-w-3xl text-sm text-fg-muted">{t('caveat')}</p>

      <nav aria-label={t('title')} className="flex flex-wrap gap-1.5">
        {groups.map((g) => (
          <a key={g} href={`#${g}`} className="rounded-full border border-border bg-surface px-3 py-1 text-sm text-fg hover:border-primary hover:text-primary">
            {t(`groups.${g}` as 'groups.filler')}
          </a>
        ))}
      </nav>

      {groups.map((g) => (
        <section key={g} id={g} aria-labelledby={`${g}-h`} className="scroll-mt-24">
          <h2 id={`${g}-h`} className="mb-3 font-display text-xl font-bold text-fg">{t(`groups.${g}` as 'groups.filler')}</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ADDITIVES.filter((a) => a.group === g).map((a) => (
              <li key={a.slug}>
                <Link href={`/additives/${a.slug}`} className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-4 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-md">
                  <span className="font-display text-lg font-bold text-fg group-hover:text-primary">{pick(a.name, locale)}</span>
                  <span className="mt-1 line-clamp-3 text-sm leading-snug text-fg-muted">{pick(a.summary, locale)}</span>
                  <span className="mt-auto grid grid-cols-4 gap-1 pt-4">
                    {CARD_AREAS.map((area) => {
                      const eff = a.effects.find((x) => x.area === area)!;
                      return (
                        <span key={area} className="flex flex-col items-center gap-1 text-center">
                          <TrendMark trend={eff.trend} label={`${t(`areas.${area}` as 'areas.heat')}: ${t(`trends.${eff.trend}` as 'trends.up')}`} />
                          <span className="text-[11px] leading-tight text-fg-muted">{t(`areas.${area}` as 'areas.heat')}</span>
                        </span>
                      );
                    })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
