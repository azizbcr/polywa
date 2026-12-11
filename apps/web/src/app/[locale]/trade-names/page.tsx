import { getTranslations, setRequestLocale } from 'next-intl/server';
import { POLYMER_INDEX, TRADE_NAMES, foldSearch } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { PageHero } from '@/components/layout/PageHero';
import { DraftNote } from '@/components/content/DraftNote';
import { TradeNameBrowser, type TradeCard } from '@/components/trade-names/TradeNameBrowser';
import { listGrades, type GradeListItem } from '@/lib/content/polymers';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tradeNames' });
  return pageMeta(locale, '/trade-names', { title: t('title'), description: t('lead') });
}

/** Grades whose trade name (or grade code) starts with the brand, e.g. "TECAMID 66 GF30 black" → TECAMID. */
function gradesOf(brand: string, grades: GradeListItem[]) {
  const b = foldSearch(brand);
  return grades.filter((g) => foldSearch(g.tradeName ?? '') === b || foldSearch(g.gradeCode).split(' ')[0] === b);
}

export default async function TradeNamesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('tradeNames');
  const res = await listGrades();
  const grades = res.status === 'ok' ? res.data : [];
  const cards: TradeCard[] = [...TRADE_NAMES]
    .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))
    .map((tn) => ({
      slug: tn.slug,
      name: tn.name,
      owner: tn.owner,
      kind: pick(tn.kind, locale),
      note: tn.note ? pick(tn.note, locale) : null,
      stockShapes: !!tn.stockShapes,
      polymers: tn.polymers.map((s) => {
        const p = POLYMER_INDEX.find((x) => x.slug === s)!;
        return { slug: s, abbreviation: p.abbreviation, name: pick(p.name, locale) };
      }),
      grades: gradesOf(tn.name, grades).map((g) => ({ code: g.gradeCode, polymerSlug: g.polymerSlug, filler: g.filler })),
    }));
  // Sourced grades whose brand is not in the list still deserve a card (e.g. a new batch).
  const known = new Set(cards.flatMap((c) => c.grades.map((g) => g.code)));
  const orphans = grades.filter((g) => !known.has(g.gradeCode));
  return (
    <div className="space-y-6">
      <PageHero photo="resinSacks" title={t('title')} lead={t('lead')} />
      <TradeNameBrowser
        cards={cards}
        labels={{
          search: t('search'), placeholder: t('placeholder'), all: t('filters.all'), resin: t('filters.resin'), shapes: t('filters.shapes'),
          withGrades: t('filters.withGrades'), none: t('none'), sourcedGrades: t('sourcedGrades'), count: t('count'),
        }}
      />
      {orphans.length > 0 && (
        <section aria-labelledby="other-h" className="rounded-2xl border border-border bg-surface p-5">
          <h2 id="other-h" className="font-display text-lg font-bold text-fg">{t('otherGrades')}</h2>
          <ul className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
            {orphans.map((g) => (
              <li key={`${g.manufacturer}-${g.gradeCode}`}>
                <Link href={`/polymers/${g.polymerSlug}#grades`} className="text-fg hover:text-primary">{g.gradeCode}</Link>
                <span className="text-fg-muted"> · {g.manufacturer} · {g.polymerAbbreviation}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="text-xs text-fg-muted">{t('disclaimer')}</p>
      <DraftNote />
    </div>
  );
}
