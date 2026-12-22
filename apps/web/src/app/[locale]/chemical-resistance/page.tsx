import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CHEMICALS, POLYMER_CATEGORIES, POLYMER_INDEX, RESISTANCE_FAMILIES, RESISTANCE_POLYMERS, RESISTANCE_SOURCES, usageRank, usageTier } from '@polywa/content';
import { pageMeta } from '@/lib/seo';
import { asLocale } from '@/lib/content/locale';
import { PageHero } from '@/components/layout/PageHero';
import { ResistanceExplorer, type PolymerOption } from '@/components/chemical-resistance/ResistanceExplorer';
import { LevelMark } from '@/components/chemical-resistance/LevelMark';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'sections' });
  return pageMeta(locale, '/chemical-resistance', { title: t('items.chemicalResistance.title'), description: t('items.chemicalResistance.body') });
}

/**
 * /chemical-resistance: "does PP withstand acetone?". Pick a polymer and a chemical, read the published rating.
 * Data and rules: packages/content/src/chemical-resistance.ts. A pair without a source says "no data".
 */
export default async function ChemicalResistancePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  setRequestLocale(raw);
  const locale = asLocale(raw);
  const tr = locale === 'tr';
  const t = await getTranslations('sections');

  // Everything with data, plus the commonly used polymers, so a missing one is answered with "no data" instead of being absent.
  const withData = new Set(RESISTANCE_POLYMERS);
  const rated = RESISTANCE_POLYMERS.filter((p) => !(p in RESISTANCE_FAMILIES)).length;
  const polymers: PolymerOption[] = POLYMER_INDEX
    .filter((p) => withData.has(p.slug) || usageTier(p.slug) < 3)
    .sort((a, b) => usageRank(a.slug) - usageRank(b.slug))
    .map((p) => ({ slug: p.slug, abbreviation: p.abbreviation, name: p.name[locale], group: POLYMER_CATEGORIES.find((c) => c.slug === p.category)?.name[locale] ?? '', hasData: withData.has(p.slug) }));

  return (
    <div className="space-y-14">
      <PageHero photo="labBench" title={t('items.chemicalResistance.title')} lead={t('items.chemicalResistance.body')} />

      <ResistanceExplorer locale={locale} polymers={polymers} />

      <section aria-labelledby="cr-read" className="space-y-4">
        <h2 id="cr-read" className="border-b-2 border-ink pb-3 font-display text-2xl font-bold dark:border-white">{tr ? 'Bu tablo nasıl okunur?' : 'How to read this'}</h2>
        <ul className="max-w-[70ch] list-disc space-y-2 pl-5 leading-relaxed text-fg-muted">
          <li>{tr ? 'Değerlendirmeler ön eleme içindir. Kaynaklar farklı temas süreleri ve grade’ler kullanır; son kararı kendi parçanla, gerçek koşulda yapacağın deneme verir.' : 'Ratings are for screening. Sources use different contact times and grades; a trial with your own part under real conditions decides.'}</li>
          <li>{tr ? 'Gerilme altındaki parça, tabloda dayanıklı görünen bir kimyasalda da çatlayabilir (gerilme çatlaması). Bunu ayrıca dene.' : 'A part under stress can crack in a chemical the table rates as resistant (stress cracking). Test for that separately.'}</li>
          <li>{tr ? '“Veri yok”, dayanıksız demek değildir: listedeki kaynaklarda o eşleşme için değerlendirme bulunmuyor.' : '“No data” does not mean not resistant: the listed sources do not rate that pair.'}</li>
        </ul>
      </section>

      <section aria-labelledby="cr-src" className="space-y-4">
        <h2 id="cr-src" className="border-b-2 border-ink pb-3 font-display text-2xl font-bold dark:border-white">{tr ? 'Kaynaklar ve işaretleri' : 'Sources and their codes'}</h2>
        <ol className="divide-y divide-border">
          {RESISTANCE_SOURCES.map((s, i) => (
            <li key={s.id} id={`kaynak-${i + 1}`} className="grid scroll-mt-28 gap-x-8 gap-y-3 py-5 first:pt-0 lg:grid-cols-2">
              <div className="min-w-0">
                <p className="font-semibold text-fg"><span className="font-mono text-primary">[{i + 1}]</span> {s.publisher}</p>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="mt-1 block text-primary hover:underline">{s.title}</a>
                <p className="mt-1 text-sm text-fg-muted">{s.scope[locale]}</p>
              </div>
              <ul className="space-y-1.5 text-sm">
                {s.codes.map((k) => (
                  <li key={k.code} className="grid grid-cols-[2.5rem_1.75rem_minmax(0,1fr)] items-center gap-2">
                    <span className="font-mono text-fg">{k.code}</span>
                    <LevelMark verdict={k.level} />
                    <span className="text-fg-muted">{k.meaning[locale]}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <p className="border-t border-border pt-4 text-sm text-fg-muted">
          {tr ? `${CHEMICALS.length} kimyasal, ${rated} polimer. Her değerlendirme kaynağın kendi tablosundan alınmıştır.` : `${CHEMICALS.length} chemicals, ${rated} polymers. Every rating is taken from the source’s own table.`}
        </p>
      </section>
    </div>
  );
}
