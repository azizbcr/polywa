import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMeta } from '@/lib/seo';
import { PageHero } from '@/components/layout/PageHero';
import { JsonLd } from '@/components/seo/JsonLd';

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
  const faq = t.raw('faq') as [string, string][];
  // FAQPage structured data mirrors the visible questions word for word.
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: locale,
    mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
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
      <section id="faq" aria-labelledby="faq-h" className="scroll-mt-24 pt-4">
        <JsonLd data={faqLd} />
        <h2 id="faq-h" className="font-display text-section font-bold text-fg">{t('faqTitle')}</h2>
        <span aria-hidden className="mt-2 block h-1 w-12 bg-orange" />
        <div className="mt-5 divide-y divide-border rounded-lg border border-border bg-surface">
          {faq.map(([q, a]) => (
            <details key={q} className="group">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 font-semibold text-fg hover:bg-surface-muted [&::-webkit-details-marker]:hidden">
                {q}
                <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-sm bg-primary text-lg leading-none text-white dark:bg-band"><span className="transition-transform group-open:rotate-45">+</span></span>
              </summary>
              <p className="max-w-[56ch] px-5 pb-5 text-base leading-relaxed text-fg-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
