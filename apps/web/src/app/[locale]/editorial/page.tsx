import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMeta } from '@/lib/seo';
import { PageHero } from '@/components/layout/PageHero';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'editorial' });
  return pageMeta(locale, '/editorial', { title: t('title'), description: t('lead') });
}

/** Editorial principles: where numbers come from and what the review labels mean. */
export default async function EditorialPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('editorial');
  const values = t.raw('values') as string[];
  const statuses = t.raw('statuses') as [string, string][];
  const text = t.raw('text') as string[];
  const card = 'rounded-2xl border border-border bg-surface p-5 sm:p-6';
  const h2 = 'font-display text-xl font-bold text-fg';
  return (
    <div className="space-y-6">
      <PageHero photo="testLab" title={t('title')} lead={t('lead')} />
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={card} aria-labelledby="values-h">
          <h2 id="values-h" className={h2}>{t('valuesTitle')}</h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-fg-muted">
            {values.map((v) => (
              <li key={v} className="flex gap-3"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{v}</li>
            ))}
          </ul>
        </section>
        <section className={card} aria-labelledby="status-h">
          <h2 id="status-h" className={h2}>{t('statusTitle')}</h2>
          <dl className="mt-4 space-y-3 text-sm">
            {statuses.map(([k, v]) => (
              <div key={k}>
                <dt className="font-semibold text-fg">{k}</dt>
                <dd className="mt-0.5 leading-relaxed text-fg-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className={card} aria-labelledby="text-h">
          <h2 id="text-h" className={h2}>{t('textTitle')}</h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-fg-muted">
            {text.map((v) => (
              <li key={v} className="flex gap-3"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{v}</li>
            ))}
          </ul>
        </section>
        <section className={card} aria-labelledby="use-h">
          <h2 id="use-h" className={h2}>{t('useTitle')}</h2>
          <p className="mt-4 text-sm leading-relaxed text-fg-muted">{t('use')}</p>
        </section>
      </div>
    </div>
  );
}
