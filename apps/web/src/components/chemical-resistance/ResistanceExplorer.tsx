'use client';
import { useEffect, useMemo, useState } from 'react';
import { CHEMICALS, CHEMICAL_GROUPS, RESISTANCE_SOURCES, dropsWithHeat, foldSearch, resistanceFor, resistanceVerdict, type Locale, type ResistanceVerdict } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { LevelMark } from './LevelMark';

export interface PolymerOption {
  slug: string;
  abbreviation: string;
  name: string;
  group: string;
  hasData: boolean;
}

const TEXT = {
  tr: {
    polymer: 'Polimer', chemical: 'Kimyasal', noDataOption: 'veri yok',
    verdict: { resistant: 'Dayanıklı', limited: 'Sınırlı dayanım', depends: 'Koşula bağlı', not: 'Dayanıksız', none: 'Veri yok' },
    explain: {
      resistant: 'Oda sıcaklığındaki tüm kaynak değerlendirmeleri olumlu.',
      limited: 'Kaynaklar oda sıcaklığında sınırlı dayanım veriyor: kullanmadan önce dene.',
      depends: 'Değerlendirme türe, derişime veya kaynağa göre değişiyor. Kendi koşuluna uyan satırı oku.',
      not: 'Kaynaklar oda sıcaklığında bile önermiyor.',
      none: 'Listedeki kaynaklarda bu eşleşme için oda sıcaklığı değerlendirmesi yok. Tahmin yazmıyoruz.',
    },
    heat: 'Sıcakta dayanım düşüyor: aşağıdaki sıcaklık satırlarına bak.',
    type: 'Tür', conc: 'Derişim', temp: 'Sıcaklık', rating: 'Değerlendirme', code: 'Kaynaktaki işaret', source: 'Kaynak',
    room: 'oda sıcaklığı', notGiven: 'belirtilmemiş', polymerPage: 'Malzeme sayfası',
    table: 'Tüm tablo', tableLead: 'Oda sıcaklığındaki değerlendirmeler. Ayrıntı için bir hücreye dokun.',
    filter: 'Kimyasal ara', filterPh: 'aseton, benzin, HCl…', noMatch: 'Bu adla bir kimyasal yok.',
  },
  en: {
    polymer: 'Polymer', chemical: 'Chemical', noDataOption: 'no data',
    verdict: { resistant: 'Resistant', limited: 'Limited resistance', depends: 'Depends on conditions', not: 'Not resistant', none: 'No data' },
    explain: {
      resistant: 'Every source rating at room temperature is favourable.',
      limited: 'Sources give limited resistance at room temperature: test before use.',
      depends: 'The rating changes with type, concentration or source. Read the row that matches your conditions.',
      not: 'Sources advise against it even at room temperature.',
      none: 'The listed sources have no room-temperature rating for this pair. We do not write a guess.',
    },
    heat: 'Resistance drops with heat: see the temperature rows below.',
    type: 'Type', conc: 'Concentration', temp: 'Temperature', rating: 'Rating', code: 'Code in source', source: 'Source',
    room: 'room temperature', notGiven: 'not stated', polymerPage: 'Material page',
    table: 'Full table', tableLead: 'Ratings at room temperature. Tap a cell for details.',
    filter: 'Find a chemical', filterPh: 'acetone, petrol, HCl…', noMatch: 'No chemical with that name.',
  },
} as const;

const LEGEND: ResistanceVerdict[] = ['resistant', 'limited', 'depends', 'not', 'none'];
const sourceNo = (id: string) => RESISTANCE_SOURCES.findIndex((s) => s.id === id) + 1;
/** The sources' own words for strength; only the word is translated, never the number. */
const CONC_WORDS: Record<string, { en: string; tr: string }> = {
  'conc.': { en: 'concentrated', tr: 'derişik' },
  'dil.': { en: 'dilute', tr: 'seyreltik' },
  'sat.': { en: 'saturated', tr: 'doygun' },
  pure: { en: 'pure', tr: 'saf' },
  glacial: { en: 'glacial', tr: 'susuz (glasiyel)' },
  'glycol ether': { en: 'glycol ether based', tr: 'glikol eter bazlı' },
};
const concLabel = (c: string, locale: Locale) => CONC_WORDS[c]?.[locale] ?? (locale === 'tr' ? c.replace(/(\d[\d.–]*)%/, '%$1').replace('.', ',') : c);
const plainFormula = (f = '') => f.replace(/[₀-₉]/g, (d) => String(d.charCodeAt(0) - 0x2080));

export function ResistanceExplorer({ locale, polymers }: { locale: Locale; polymers: PolymerOption[] }) {
  const t = TEXT[locale];
  const [polymer, setPolymer] = useState('pp');
  const [chemical, setChemical] = useState('acetone');
  const [query, setQuery] = useState('');

  // The choice lives in the URL (?p=pp&c=acetone) so an answer can be shared; the page itself stays static.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const p = q.get('p');
    const c = q.get('c');
    if (p && polymers.some((x) => x.slug === p)) setPolymer(p);
    if (c && CHEMICALS.some((x) => x.slug === c)) setChemical(c);
  }, [polymers]);

  const choose = (p: string, c: string) => {
    setPolymer(p);
    setChemical(c);
    const url = new URL(window.location.href);
    url.searchParams.set('p', p);
    url.searchParams.set('c', c);
    window.history.replaceState(window.history.state, '', url);
  };

  const verdicts = useMemo(() => {
    const m = new Map<string, ResistanceVerdict>();
    for (const p of polymers) if (p.hasData) for (const c of CHEMICALS) m.set(`${p.slug}|${c.slug}`, resistanceVerdict(resistanceFor(p.slug, c.slug)));
    return m;
  }, [polymers]);

  const chosenPolymer = polymers.find((p) => p.slug === polymer)!;
  const chosenChemical = CHEMICALS.find((c) => c.slug === chemical)!;
  const records = resistanceFor(polymer, chemical);
  const verdict = resistanceVerdict(records);
  const isFamily = records.some((r) => r.polymer !== polymer);
  const columns = polymers.filter((p) => p.hasData);
  const groups = [...new Set(polymers.map((p) => p.group))];

  const needle = foldSearch(query.trim());
  const shown = CHEMICALS.filter((c) => !needle || foldSearch([c.name.tr, c.name.en, plainFormula(c.formula), ...(c.aliases ?? [])].join(' ')).includes(needle));
  const select = 'mt-1 block min-h-12 w-full rounded-sm border border-border bg-bg px-3 text-base text-fg';

  return (
    <>
      <section id="answer" className="scroll-mt-28 rounded-md border border-border bg-surface">
        <div className="grid gap-4 border-b border-border p-5 sm:grid-cols-2 lg:p-6">
          <label className="text-sm font-semibold text-fg">
            {t.polymer}
            <select value={polymer} onChange={(e) => choose(e.target.value, chemical)} className={select}>
              {groups.map((g) => (
                <optgroup key={g} label={g}>
                  {polymers.filter((p) => p.group === g).map((p) => (
                    <option key={p.slug} value={p.slug}>{p.abbreviation} · {p.name}{p.hasData ? '' : ` (${t.noDataOption})`}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-fg">
            {t.chemical}
            <select value={chemical} onChange={(e) => choose(polymer, e.target.value)} className={select}>
              {CHEMICAL_GROUPS.map((g) => (
                <optgroup key={g.slug} label={g.name[locale]}>
                  {CHEMICALS.filter((c) => c.group === g.slug).map((c) => <option key={c.slug} value={c.slug}>{c.name[locale]}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
        </div>

        <div className="p-5 lg:p-6">
          <div aria-live="polite" className="flex items-start gap-4">
            <LevelMark verdict={verdict} size="lg" />
            <div className="min-w-0">
              <p className="text-fg-muted">{chosenPolymer.abbreviation} + {chosenChemical.name[locale]}</p>
              <h2 className="font-display text-section font-bold text-fg">{t.verdict[verdict]}</h2>
              <p className="mt-1 max-w-[60ch] leading-relaxed text-fg-muted">{t.explain[verdict]}</p>
              {verdict !== 'none' && dropsWithHeat(records) && <p className="mt-1 font-semibold text-warning">{t.heat}</p>}
            </div>
          </div>

          {records.length > 0 && (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[34rem] text-left text-sm">
                <thead className="border-b-2 border-fg text-fg-muted">
                  <tr>{[...(isFamily ? [t.type] : []), t.conc, t.temp, t.rating, t.code, t.source].map((h) => <th key={h} scope="col" className="py-2 pr-4 font-medium">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {records.map((r, i) => (
                    <tr key={i} className="border-b border-border">
                      {isFamily && <td className="py-2 pr-4 font-semibold text-fg">{polymers.find((p) => p.slug === r.polymer)?.abbreviation}</td>}
                      <td className="tnum py-2 pr-4 text-fg">{r.concentration ? concLabel(r.concentration, locale) : <span className="text-fg-muted">{t.notGiven}</span>}</td>
                      <td className="tnum py-2 pr-4 text-fg">{r.tempC === null ? (RESISTANCE_SOURCES[sourceNo(r.source) - 1]!.noTemperature ? <span className="text-fg-muted">{t.notGiven}</span> : t.room) : `${r.tempC} °C`}</td>
                      <td className="py-2 pr-4"><span className="inline-flex items-center gap-2 text-fg"><LevelMark verdict={r.level} />{t.verdict[r.level]}</span></td>
                      <td className="py-2 pr-4 font-mono text-fg">{r.code}</td>
                      <td className="py-2"><a href={`#kaynak-${sourceNo(r.source)}`} className="text-primary hover:underline">[{sourceNo(r.source)}] {RESISTANCE_SOURCES[sourceNo(r.source) - 1]!.publisher}</a></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Link href={`/polymers/${polymer}`} className="mt-5 inline-block text-sm font-semibold text-primary hover:underline">{chosenPolymer.abbreviation}: {t.polymerPage} →</Link>
        </div>
      </section>

      <section aria-labelledby="cr-table" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="cr-table" className="font-display text-section font-bold text-fg">{t.table}</h2>
            <p className="mt-1 text-fg-muted">{t.tableLead}</p>
          </div>
          <label className="w-full text-sm font-semibold text-fg sm:w-64">
            {t.filter}
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.filterPh} className={select} />
          </label>
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-fg-muted">
          {LEGEND.map((v) => <li key={v} className="flex items-center gap-2"><LevelMark verdict={v} />{t.verdict[v]}</li>)}
        </ul>
        {shown.length === 0 ? <p className="border-t border-border pt-4 text-fg-muted">{t.noMatch}</p> : (
          <div className="max-h-[75vh] overflow-auto border border-border bg-surface" tabIndex={0} role="region" aria-labelledby="cr-table">
            <table className="w-full border-separate border-spacing-0 text-sm">
              <thead>
                <tr>
                  <th scope="col" className="sticky left-0 top-0 z-20 min-w-36 border-b-2 border-r border-border border-b-fg bg-surface px-3 py-2 text-left font-medium text-fg-muted sm:min-w-56">{t.chemical}</th>
                  {columns.map((p) => (
                    <th key={p.slug} scope="col" title={p.name} className={`sticky top-0 z-10 border-b-2 border-b-fg bg-surface px-2 py-2 text-center font-semibold ${p.slug === polymer ? 'text-primary' : 'text-fg'}`}>{p.abbreviation}</th>
                  ))}
                </tr>
              </thead>
              {CHEMICAL_GROUPS.map((g) => {
                const rows = shown.filter((c) => c.group === g.slug);
                return rows.length > 0 && (
                  <tbody key={g.slug}>
                    <tr><th scope="colgroup" colSpan={columns.length + 1} className="border-b border-border bg-surface-muted px-3 py-1.5 text-left font-semibold text-fg"><span className="sticky left-3">{g.name[locale]}</span></th></tr>
                    {rows.map((c) => (
                      <tr key={c.slug}>
                        <th scope="row" className={`sticky left-0 z-10 border-b border-r border-border bg-surface px-3 py-1 text-left font-medium ${c.slug === chemical ? 'text-primary' : 'text-fg'}`}>{c.name[locale]}</th>
                        {columns.map((p) => {
                          const v = verdicts.get(`${p.slug}|${c.slug}`) ?? 'none';
                          const on = p.slug === polymer && c.slug === chemical;
                          return (
                            <td key={p.slug} className="border-b border-border p-0 text-center">
                              <button
                                type="button"
                                onClick={() => { choose(p.slug, c.slug); document.getElementById('answer')?.scrollIntoView({ block: 'start' }); }}
                                aria-label={`${p.abbreviation}, ${c.name[locale]}: ${t.verdict[v]}`}
                                className={`flex min-h-11 w-full min-w-11 items-center justify-center hover:bg-surface-muted ${on ? 'outline-2 -outline-offset-2 outline-primary' : ''}`}
                              >
                                <LevelMark verdict={v} />
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                );
              })}
            </table>
          </div>
        )}
      </section>
    </>
  );
}
