import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BURN_SOURCES, BURN_TEXT } from '@polywa/content';
import { pageMeta } from '@/lib/seo';
import { PageHero } from '@/components/layout/PageHero';
import { BurnWizard } from '@/components/burn-test/BurnWizard';
import { BurnTable } from '@/components/burn-test/BurnTable';
import { Cite } from '@/components/burn-test/Cite';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'sections' });
  return pageMeta(locale, '/burn-test', { title: `${t('items.burnTest.title')} · ${t('items.burnTest.subtitle')}`, description: t('items.burnTest.body') });
}

/**
 * /burn-test: identify an unknown plastic from burn test observations. Every technical statement comes from
 * BURN_SOURCES (aziz's list); the data lives in packages/content/src/burn-test.ts.
 */
export default async function BurnTestPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  setRequestLocale(raw);
  const locale = raw === 'en' ? 'en' : 'tr';
  const t = await getTranslations('sections');
  const tr = locale === 'tr';
  return (
    <div className="space-y-14">
      <PageHero photo="labBench" title={t('items.burnTest.title')} lead={t('items.burnTest.subtitle')} />

      <section aria-labelledby="bt-intro" className="grid gap-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-start">
        <div>
          <h2 id="bt-intro" className="border-b-2 border-ink pb-3 font-display text-2xl font-bold dark:border-white">{tr ? 'Yakma testi nedir?' : 'What is the burn test?'}</h2>
          <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-fg-muted">
            {BURN_TEXT.intro[locale]}
            <Cite n={[2]} />
          </p>
        </div>
        <aside aria-labelledby="bt-safety" className="rounded-md border-2 border-primary bg-surface p-5">
          <h2 id="bt-safety" className="flex items-center gap-2 font-display text-xl font-bold">
            <svg aria-hidden viewBox="0 0 24 24" className="size-6 text-primary" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M12 3 2 21h20L12 3Z" /><path d="M12 10v5M12 18v.5" strokeLinecap="round" /></svg>
            {tr ? 'Güvenlik' : 'Safety'}
          </h2>
          <ul className="mt-3 space-y-2">
            {BURN_TEXT.safety[locale].map((s) => (
              <li key={s} className="flex gap-3 leading-snug"><span aria-hidden className="mt-2 size-1.5 shrink-0 bg-primary" />{s}</li>
            ))}
          </ul>
        </aside>
      </section>

      <section aria-labelledby="bt-wizard" className="space-y-4">
        <div className="max-w-2xl">
          <h2 id="bt-wizard" className="font-display text-3xl font-bold">{tr ? 'Adım adım tanıma' : 'Step-by-step identification'}</h2>
          <p className="mt-1 text-fg-muted">{tr ? 'Numuneyi yak, gördüğünü seç. Her adımda tek soru var; gözlemleyemediğin şeyi "Emin değilim" ile geç, puanı etkilemez.' : 'Burn the sample and pick what you see. One question per step; skip anything you could not observe with "Not sure", it does not count.'}</p>
        </div>
        <BurnWizard locale={locale} />
      </section>

      <section aria-labelledby="bt-fillers" className="rounded-md bg-[#16191D] p-5 text-white sm:p-7">
        <h2 id="bt-fillers" className="font-display text-2xl font-bold">{tr ? 'Dolgu ve katkı uyarıları' : 'Fillers and additives'}<Cite n={[2]} className="[&_a]:text-teal" /></h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {BURN_TEXT.fillers[locale].map((s) => (
            <li key={s} className="border-l-2 border-teal pl-4 leading-relaxed text-white/85">{s}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="bt-table" className="space-y-4">
        <div className="max-w-2xl">
          <h2 id="bt-table" className="font-display text-3xl font-bold">{tr ? 'Karşılaştırma tablosu' : 'Quick reference'}</h2>
          <p className="mt-1 text-fg-muted">{tr ? 'Tüm malzemeler yan yana. Ayrıntı için satıra dokun.' : 'Every material side by side. Tap a row for details.'}</p>
        </div>
        <BurnTable locale={locale} />
        <p className="text-sm text-fg-muted">{BURN_TEXT.tableNote[locale]}</p>
      </section>

      <section aria-labelledby="bt-sources" className="space-y-4">
        <h2 id="bt-sources" className="border-b-2 border-ink pb-3 font-display text-2xl font-bold dark:border-white">{tr ? 'Kaynaklar' : 'Sources'}</h2>
        <ol className="space-y-3">
          {BURN_SOURCES.map((s) => (
            <li key={s.n} id={`kaynak-${s.n}`} className="grid scroll-mt-28 grid-cols-[2.5rem_minmax(0,1fr)] gap-2 target:bg-primary/8">
              <span className="font-mono font-semibold text-primary dark:text-teal">[{s.n}]</span>
              <span className="min-w-0 leading-relaxed">
                {s.title && <span className="font-semibold">{s.title}</span>}
                {s.title && s.note && <span className="text-fg-muted"> ({s.note[locale]})</span>}
                {!s.title && s.note && <span>{s.note[locale]}</span>}
                {s.url && (
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="block break-all text-sm text-primary hover:underline dark:text-teal">{s.url}</a>
                )}
              </span>
            </li>
          ))}
        </ol>
        <p className="border-t border-border pt-4 text-sm text-fg-muted">{BURN_TEXT.footer[locale]}</p>
      </section>
    </div>
  );
}
