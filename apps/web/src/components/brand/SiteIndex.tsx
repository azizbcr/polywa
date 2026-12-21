import { getTranslations } from 'next-intl/server';
import { ADDITIVES, GLOSSARY, MARKETS, POLYMER_INDEX, PROCESSES, PROCESS_DEFECTS, TEST_METHODS, TRADE_NAMES, type PhotoKey } from '@polywa/content';
import { CALCULATORS } from '@polywa/calc';
import { Link } from '@/i18n/navigation';
import { SECTION_GROUPS } from '@/components/layout/nav';
import { Photo } from '@/components/photo/Photo';
import { Reveal } from './Reveal';
import { Odometer } from './Odometer';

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

/** One registry photo per section, shown behind the row on hover (desktop). Representative, not literal. */
const ROW_PHOTO: Record<string, PhotoKey> = {
  library: 'granules',
  polymers: 'molecule',
  markets: 'carInterior',
  tradeNames: 'resinSacks',
  chemicalResistance: 'labBench',
  additives: 'masterbatch',
  recycling: 'recyclingBales',
  processes: 'moldingLine',
  troubleshooting: 'moldedParts',
  testing: 'testingMachine',
  burnTest: 'labBench',
  quality: 'caliper',
  tools: 'controlPanel',
  compare: 'bottleRows',
  recommend: 'moldedHousing',
  calculators: 'labScientist',
  formulations: 'microscope',
  glossary: 'hexagons',
};

/**
 * Home "the whole site" index. Same sections and counts as the header panel (SectionIndex), but staged:
 * when it scrolls in, each group's heavy rule draws, the row rules are ruled one after another like a
 * ledger, titles wipe in and the counts roll like the readout above. On hover/focus an ink panel wipes
 * across the row with that section's photograph, so every row previews where it leads.
 * Styles: `.sidx*` in globals.css. Content is never hidden from the DOM; calm-motion shows the end state.
 */
export async function SiteIndex() {
  const t = await getTranslations('sections');
  const th = await getTranslations('brand.home.index');
  return (
    <Reveal threshold={0.12} className="sidx grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-14 lg:grid-cols-3">
      {SECTION_GROUPS.map((g, gi) => (
        <div key={g.key} style={{ ['--g' as string]: gi }}>
          <div className="flex items-baseline gap-3 pb-3">
            <span className="font-mono text-sm text-primary">0{gi + 1}</span>
            <h3 className="font-display text-2xl font-bold text-fg">{t(`groups.${g.key}`)}</h3>
            <span className="ml-auto font-mono text-xs text-fg-muted">{th('count', { n: g.items.length })}</span>
          </div>
          <span aria-hidden className="sidx-rule block h-0.5 bg-ink dark:bg-white" />
          <ul>
            {g.items.map((it, i) => {
              const n = 'count' in it ? COUNTS[it.count] : undefined;
              return (
                <li key={it.key} className="sidx-row relative" style={{ ['--i' as string]: i }}>
                  <Link href={it.href} className="sidx-link group/row relative -mx-3 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 overflow-hidden px-3 py-4">
                    <span aria-hidden className="sidx-panel absolute inset-0 hidden bg-ink lg:block">
                      <Photo photo={ROW_PHOTO[it.key] ?? 'plantNight'} sizes="30vw" widths={[480, 720]} className="sidx-photo size-full object-cover opacity-60" />
                      <span className="absolute inset-0 bg-[linear-gradient(90deg,rgb(20_23_26/0.9)_30%,rgb(20_23_26/0.25))]" />
                    </span>
                    <span className="sidx-title relative flex items-baseline gap-2 font-display text-xl font-semibold leading-tight text-fg">
                      {t(`items.${it.key}.title`)}
                      <span aria-hidden className="sidx-arr text-primary">→</span>
                    </span>
                    {n !== undefined
                      ? <span className="sidx-n relative text-sm text-fg-muted tnum"><Odometer value={n} stagger={60} /></span>
                      : <span />}
                    <span className="sidx-body relative col-span-2 mt-1 text-base leading-snug text-fg-muted">{t(`items.${it.key}.body`, { count: n ?? 0 })}</span>
                  </Link>
                  <span aria-hidden className="sidx-line absolute inset-x-0 bottom-0 h-px bg-border" />
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </Reveal>
  );
}
