import { getTranslations, setRequestLocale } from 'next-intl/server';
import { POLYMER_INDEX } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { pageMeta } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import { LIBRARY } from '@/components/library/library';
import { LibraryTable, type LibCopy } from '@/components/library/LibraryTable';
import { Scale } from '@/components/library/Scale';
import { PhotoTriptych } from '@/components/photo/PhotoBand';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'brand.materials' });
  return pageMeta(locale, '/materials', { title: t('metaTitle'), description: t('metaDesc') });
}

/**
 * /materials: the materials library. Character: a lab data sheet. Two measuring scales first (density and
 * melting point, every sourced grade marked as a position), then the filterable table. All numbers come
 * from components/library/library.ts, which cites the page each one was read from.
 */
export default async function MaterialsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('brand.materials');
  const grades = LIBRARY.filter((r) => r.form === 'shape' || r.form === 'resin');
  const rhoMarks = grades.filter((r) => r.rho).map((r) => ({ v: r.rho!.v, text: r.abbr, filled: !!r.filler }));
  const tmMarks = grades.filter((r) => r.tm).map((r) => ({ v: r.tm!.v, text: r.abbr, filled: !!r.filler }));
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: t('metaTitle'),
    description: t('metaDesc'),
    inLanguage: locale,
    isAccessibleForFree: true,
    variableMeasured: ['MFR (g/10 min)', 'Tm (°C)', 'Tg (°C)', 'density (g/cm³)'],
    citation: [...new Set(LIBRARY.map((r) => r.url).filter(Boolean))],
  };

  return (
    <div className="space-y-16 lg:space-y-24">
      <JsonLd data={ld} />
      <header className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-end">
        <div>
          <p className="font-mono text-sm text-fg-muted">{t('kicker', { grades: grades.length })}</p>
          <h1 className="wide mt-3 font-display text-[clamp(2.5rem,6.4vw,4.75rem)] font-extrabold leading-[0.92] text-fg">{t('title')}</h1>
        </div>
        <div className="space-y-4">
          <p className="max-w-[48ch] text-lead leading-relaxed text-fg-muted">{t('lead')}</p>
          <p className="border-l-2 border-steel pl-3 text-sm leading-relaxed text-fg-muted">{t('review')}</p>
        </div>
      </header>

      <PhotoTriptych
        items={[
          { photo: 'masterbatch', caption: t('photos.pellets') },
          { photo: 'moldedParts', caption: t('photos.parts') },
          { photo: 'crates', caption: t('photos.product') },
        ]}
        note={t('photos.note')}
      />

      <section aria-label={t('scalesLabel')} className="grid grid-cols-[minmax(0,1fr)] gap-12 border-t-2 border-fg pt-8">
        <Scale title={t('scaleRho')} unit="g/cm³ · ISO 1183" min={0.85} max={1.5} step={0.05} label={0.1} marks={rhoMarks} note={t('scaleNote')} />
        <Scale title={t('scaleTm')} unit="°C · ISO 11357" min={100} max={270} step={10} label={50} marks={tmMarks} note={t('scaleNote')} />
      </section>

      <section aria-labelledby="lib-h">
        <h2 id="lib-h" className="sr-only">{t('tableTitle')}</h2>
        <LibraryTable copy={t.raw('table') as LibCopy} locale={locale} />
        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-6 border-t border-border pt-6 text-sm leading-relaxed text-fg-muted lg:grid-cols-3">
          <p>{t('foot.grades')}</p>
          <p>{t('foot.lit')}</p>
          <p>{t('foot.todo')}</p>
        </div>
      </section>

      <section className="flex flex-col gap-4 border-t-2 border-fg pt-8 sm:flex-row sm:items-end sm:justify-between">
        <p className="max-w-[40ch] font-display text-[1.75rem] font-extrabold leading-tight text-fg">{t('all', { count: POLYMER_INDEX.length })}</p>
        <Link href="/polymers" className="link-arrow inline-flex items-baseline gap-2 font-semibold text-primary">
          <span className="link-rule">{t('allCta')}</span> <span className="arr" aria-hidden>→</span>
        </Link>
      </section>
    </div>
  );
}
