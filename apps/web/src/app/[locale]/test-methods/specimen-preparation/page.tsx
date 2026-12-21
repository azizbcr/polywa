import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SPECIMEN_MAP, SPECIMEN_PREP_STEPS, getTestMethod } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';
import { PageHero } from '@/components/layout/PageHero';
import { StandardsList } from '@/components/testing/StandardsList';
import { SpecimenSheet } from '@/components/testing/SpecimenSheet';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'specimenPrep' });
  return pageMeta(locale, '/test-methods/specimen-preparation', { title: t('title'), description: t('subtitle') });
}

export default async function SpecimenPrepPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('specimenPrep');
  const tm = await getTranslations('testing');

  return (
    <div className="space-y-12">
      <PageHero photo="caliper" title={t('title')} lead={t('subtitle')} />
      <Link href="/test-methods" className="inline-block text-sm text-teal hover:underline">← {t('back')}</Link>

      <ol className="space-y-10">
        {SPECIMEN_PREP_STEPS.map((s, i) => (
          <li key={s.key} id={s.key} className="grid scroll-mt-24 gap-6 lg:grid-cols-[14rem_1fr]">
            <div>
              <p className="text-xs font-semibold text-teal">{t('step', { n: i + 1 })}</p>
              <h2 className="mt-1 font-display text-section font-bold text-fg">{pick(s.title, locale)}</h2>
            </div>
            <div className="space-y-4">
              <ul className="space-y-2.5">
                {pick(s.body, locale).map((x) => (
                  <li key={x} className="flex max-w-[56ch] gap-3 text-base leading-relaxed text-fg"><span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 bg-primary" /><span>{x}</span></li>
                ))}
              </ul>
              {s.key === 'geometry' && (
                <a href="#drawings" className="inline-block text-sm font-medium text-teal hover:underline">{t('drawings.title')} ↓</a>
              )}
              {s.standards.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-fg-muted">{t('standardsUsed')}</h3>
                  <StandardsList items={s.standards} locale={locale} />
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>

      <SpecimenSheet />

      <section aria-labelledby="map-h" className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <h2 id="map-h" className="font-display text-xl font-bold text-fg sm:text-2xl">{t('mapTitle')}</h2>
        <table className="mt-4 w-full text-left text-base">
          <thead>
            <tr className="border-b border-border text-sm text-fg-muted">
              <th className="py-2 pr-4 font-semibold">{t('mapSpecimen')}</th>
              <th className="py-2 font-semibold">{t('mapTests')}</th>
            </tr>
          </thead>
          <tbody>
            {SPECIMEN_MAP.map((row) => (
              <tr key={row.specimen.en} className="border-b border-border/60 align-top last:border-0">
                <td className="py-3 pr-4 font-medium text-fg">{pick(row.specimen, locale)}</td>
                <td className="py-3">
                  <span className="flex flex-wrap gap-1.5">
                    {row.tests.map((slug) => {
                      const m = getTestMethod(slug);
                      return m ? (
                        <Link key={slug} href={`/test-methods/${slug}#specimen`} className="rounded-sm border border-border px-2 py-0.5 text-sm text-fg hover:border-primary hover:text-primary">{pick(m.name, locale)}</Link>
                      ) : null;
                    })}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <p className="max-w-[60ch] text-sm text-fg-muted">{tm('standardsNote')}</p>
    </div>
  );
}
