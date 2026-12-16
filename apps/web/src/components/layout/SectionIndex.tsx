import { getTranslations } from 'next-intl/server';
import { ADDITIVES, GLOSSARY, MARKETS, POLYMER_INDEX, PROCESSES, PROCESS_DEFECTS, TEST_METHODS, TRADE_NAMES } from '@polywa/content';
import { CALCULATORS } from '@polywa/calc';
import { Link } from '@/i18n/navigation';
import { SECTION_GROUPS } from './nav';

const COUNTS: Record<string, number> = {
  materials: POLYMER_INDEX.length,
  markets: MARKETS.length,
  tradeNames: TRADE_NAMES.length,
  additives: ADDITIVES.length,
  processes: PROCESSES.length,
  defects: PROCESS_DEFECTS.length,
  tests: TEST_METHODS.length,
  calculators: CALCULATORS.length,
  terms: GLOSSARY.length,
};

/**
 * The site's table of contents: three groups, each section with a one-line description and its real count.
 * `menu` is the compact version used in the header panel and the phone menu; `page` is the home page index.
 */
export async function SectionIndex({ variant, headingLevel = 'h3' }: { variant: 'menu' | 'page'; headingLevel?: 'h2' | 'h3' }) {
  const t = await getTranslations('sections');
  const H = headingLevel;
  const page = variant === 'page';
  return (
    <div className={`grid grid-cols-[minmax(0,1fr)] ${page ? 'gap-x-10 gap-y-12 lg:grid-cols-3' : 'gap-x-8 gap-y-6 md:grid-cols-3'}`}>
      {SECTION_GROUPS.map((g) => (
        <div key={g.key}>
          <H className={page ? 'border-b-2 border-ink pb-3 font-display text-2xl font-bold text-fg dark:border-white' : 'pb-2 text-sm font-semibold text-fg-muted'}>{t(`groups.${g.key}`)}</H>
          <ul className={page ? '' : 'border-t border-border'}>
            {g.items.map((it) => {
              const n = 'count' in it ? COUNTS[it.count] : undefined;
              return (
                <li key={it.key} className="border-b border-border">
                  <Link href={it.href} className={`group/row grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 ${page ? 'py-4' : 'min-h-11 py-2.5'}`}>
                    <span className={`font-display text-fg transition-colors group-hover/row:text-primary ${page ? 'text-xl font-semibold leading-tight' : 'text-ui font-bold leading-snug'}`}>{t(`items.${it.key}.title`)}</span>
                    {n !== undefined ? <span className="font-mono text-sm text-fg-muted tnum">{n}</span> : <span />}
                    <span className={`col-span-2 text-fg-muted ${page ? 'mt-1 text-base leading-snug' : 'text-label leading-snug'}`}>{t(`items.${it.key}.body`, { count: n ?? 0 })}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
