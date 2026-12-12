import { getTranslations, setRequestLocale } from 'next-intl/server';
import { GLOSSARY, QMS_STANDARDS, QUALITY_ABBREVIATIONS, QUALITY_CHECKED_ON, QUALITY_SOURCES, QUALITY_TOOLS, QUALITY_TOOL_GROUPS, QUALITY_CASES, getQualitySource, getQualityTool } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';
import { PdcaWheel } from '@/components/quality/PdcaWheel';
import { QualityMap } from '@/components/quality/QualityMap';
import { READY_WIDGETS } from '@/components/quality/QualityWidgetView';
import { heroImg } from '@/lib/photo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'quality' });
  return pageMeta(locale, '/quality', { title: t('title'), description: t('lead') });
}

const GROUP_ACCENT = { 'core-tools': '#8FB3D1', 'problem-solving': '#FBBF24', prevention: '#34D399' } as const;
/** Text versions of the group hues: darker on light surfaces so the abbreviations stay AA readable. */
const GROUP_TEXT = { 'core-tools': 'text-[#2F5D7C] dark:text-[#8FB3D1]', 'problem-solving': 'text-[#8A5A00] dark:text-[#FBBF24]', prevention: 'text-[#047857] dark:text-[#34D399]' } as const;

export default async function QualityPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('quality');
  const terms = GLOSSARY.filter((g) => g.category === 'quality').sort((a, b) => pick(a.term, locale).localeCompare(pick(b.term, locale), locale));
  const date = new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', { dateStyle: 'long' }).format(new Date(QUALITY_CHECKED_ON));
  const h2 = 'font-display text-2xl font-bold text-fg sm:text-3xl';
  const sections = [
    ['map', t('mapTitle')],
    ['standards', t('standardsTitle')],
    ...QUALITY_TOOL_GROUPS.map((g) => [g, t(`groups.${g}`)]),
    ['cases', t('casesTitle')],
    ['abbr', t('abbrTitle')],
    ['dictionary', t('glossaryTitle')],
    ['sources', t('sourcesTitle')],
  ];

  return (
    <div className="space-y-14">
      <header className="relative -mt-5 mx-[calc(50%-50vw)] overflow-hidden border-b border-white/10 bg-navy text-white lg:-mt-10">
        <img {...heroImg('productionLine')} alt="" className="absolute inset-0 size-full object-cover opacity-20" />
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(100deg,rgb(22_25_29/0.97)_40%,rgb(22_25_29/0.7))]" />
        <div className="relative mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:px-8 lg:py-14">
          <div>
            <p className="w-fit rounded-full border border-teal/40 bg-teal/10 px-3 py-0.5 text-xs font-semibold text-teal">{t('heroBadge')}</p>
            <h1 className="mt-4 font-display text-[2.4rem] font-bold leading-[1.05] sm:text-5xl">
              {t('title')}
              <span className="text-gradient">.</span>
            </h1>
            <p className="mt-5 max-w-[56ch] text-[17px] leading-relaxed text-[#C9D3DF]">{t('lead')}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {['iso-9001', 'iatf-16949', '8d', 'ishikawa', 'five-why', 'capability'].map((s) => {
                const x = QMS_STANDARDS.find((q) => q.slug === s) ?? QUALITY_TOOLS.find((q) => q.slug === s)!;
                const label = 'code' in x ? x.code : x.abbr;
                return (
                  <li key={s}>
                    <Link href={`/quality/${s}`} className="inline-block rounded-full border border-white/15 bg-white/5 px-3 py-1 text-sm font-semibold hover:border-teal hover:text-teal">{label}</Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <PdcaWheel labels={{ plan: t('pdca.plan'), do: t('pdca.do'), check: t('pdca.check'), act: t('pdca.act'), wedge: t('pdca.wedge'), caption: t('pdca.caption') }} />
        </div>
      </header>

      <nav aria-label={t('jump')} className="-mt-6 flex flex-wrap gap-x-5 gap-y-1 border-b border-border pb-3 text-sm">
        {sections.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="text-fg-muted hover:text-primary">{label}</a>
        ))}
      </nav>

      <section id="map" className="scroll-mt-24 space-y-4">
        <div>
          <h2 className={h2}>{t('mapTitle')}</h2>
          <p className="mt-1 max-w-3xl text-fg-muted">{t('mapLead')}</p>
        </div>
        <QualityMap locale={locale} labels={{ customer: t('map.customer'), apqp: t('map.apqp'), fmea: t('map.fmea'), cp: t('map.cp'), msa: t('map.msa'), spc: t('map.spc'), ppap: t('map.ppap'), series: t('map.series'), complaint: t('map.complaint'), eightD: t('map.eightD'), loopBack: t('map.loopBack') }} />
      </section>

      <section id="standards" className="scroll-mt-24 space-y-4">
        <div>
          <h2 className={h2}>{t('standardsTitle')}</h2>
          <p className="mt-1 max-w-3xl text-fg-muted">{t('standardsLead')}</p>
        </div>
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-surface-muted/60 text-xs uppercase tracking-wide text-fg-muted">
                  <th scope="col" className="sticky left-0 bg-surface-muted px-4 py-2.5 font-semibold">{t('col.code')}</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">{t('col.what')}</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">{t('col.who')}</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">{t('col.cert')}</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">{t('col.edition')}</th>
                </tr>
              </thead>
              <tbody>
                {QMS_STANDARDS.map((s, i) => {
                  const src = getQualitySource(s.source);
                  const cert = s.certifiable ? t('certYes') : s.slug === 'iso-iec-17025' ? t('certLab') : t('certNo');
                  return (
                    <tr key={s.slug} className="q-row group border-t border-border align-top hover:bg-primary/5" style={{ animationDelay: `${i * 50}ms` }}>
                      <th scope="row" className="sticky left-0 bg-surface px-4 py-3 text-left group-hover:bg-surface-muted">
                        <Link href={`/quality/${s.slug}`} className="font-display text-base font-bold text-fg hover:text-primary">{s.code}</Link>
                        <span className="mt-0.5 block text-xs font-normal text-fg-muted">{t(`families.${s.family}`)}</span>
                      </th>
                      <td className="px-4 py-3 leading-relaxed text-fg">{pick(s.tagline, locale)}</td>
                      <td className="px-4 py-3 leading-relaxed text-fg-muted">{pick(s.whoNeedsIt, locale).split('. ')[0].replace(/\.$/, '')}.</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${s.certifiable ? 'border-success/40 text-success' : 'border-border text-fg-muted'}`}>{cert}</span>
                      </td>
                      <td className="px-4 py-3 text-xs leading-relaxed text-fg-muted">{pick(src.note, locale)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <style>{`.q-row{animation:q-row .5s ease-out both}@keyframes q-row{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>
      </section>

      {QUALITY_TOOL_GROUPS.map((g) => {
        const tools = QUALITY_TOOLS.filter((x) => x.group === g);
        const lead = g === 'core-tools' ? t('coreLead') : g === 'problem-solving' ? t('problemLead') : t('preventionLead');
        return (
          <section key={g} id={g} className="scroll-mt-24 space-y-4">
            <div>
              <h2 className={h2}>{t(`groups.${g}`)}</h2>
              <p className="mt-1 max-w-3xl text-fg-muted">{lead}</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tools.map((x) => (
                <li key={x.slug}>
                  <Link href={`/quality/${x.slug}`} className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface p-5 transition hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-lg hover:shadow-black/20">
                    <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100" style={{ background: GROUP_ACCENT[g] }} />
                    <span className={`font-display text-[1.7rem] font-bold leading-none ${GROUP_TEXT[g]}`}>{x.abbr}</span>
                    <span className="mt-3 font-semibold text-fg">{pick(x.name, locale)}</span>
                    <span className="mt-1.5 text-sm leading-relaxed text-fg-muted">{pick(x.tagline, locale)}</span>
                    {x.widget && READY_WIDGETS.includes(x.widget) && <span className="mt-auto pt-3 text-xs font-semibold text-teal">● {t('interactive')}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section id="cases" className="scroll-mt-24 space-y-4">
        <div>
          <h2 className={h2}>{t('casesTitle')}</h2>
          <p className="mt-1 max-w-3xl text-fg-muted">{t('casesLead')}</p>
        </div>
        <ul className="grid gap-4 md:grid-cols-2">
          {QUALITY_CASES.map((c, i) => (
            <li key={c.slug}>
              <Link href={`/quality/cases/${c.slug}`} className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-navy p-5 text-white transition hover:-translate-y-0.5 hover:border-teal/60 sm:p-6">
                <span aria-hidden className="absolute -right-6 -top-6 font-display text-[7rem] font-bold leading-none text-white/[0.04]">{String(i + 1).padStart(2, '0')}</span>
                <span className="w-fit rounded-full border border-[#FBBF24]/50 bg-[#FBBF24]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FBBF24]">{t('case.fictional')}</span>
                <span className="mt-3 font-display text-xl font-bold leading-snug group-hover:text-teal">{pick(c.title, locale)}</span>
                <span className="mt-2 text-sm leading-relaxed text-[#C9D3DF]">{pick(c.summary, locale)}</span>
                <span className="mt-auto flex flex-wrap gap-1.5 pt-4">
                  {c.tools.slice(0, 6).map((s) => (
                    <span key={s} className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold text-[#93A3B5]">{getQualityTool(s)!.abbr}</span>
                  ))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="abbr" className="scroll-mt-24 space-y-4">
        <div>
          <h2 className={h2}>{t('abbrTitle')}</h2>
          <p className="mt-1 max-w-3xl text-fg-muted">{t('abbrLead')}</p>
        </div>
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-surface-muted/60 text-xs uppercase tracking-wide text-fg-muted">
                  <th scope="col" className="sticky left-0 bg-surface-muted px-4 py-2.5 font-semibold">{t('abbrCol.abbr')}</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">{t('abbrCol.expansion')}</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">{t('abbrCol.meaning')}</th>
                </tr>
              </thead>
              <tbody>
                {QUALITY_ABBREVIATIONS.map((a) => {
                  const href = a.page ? `/quality/${a.page}` : a.term ? `/glossary/${a.term}` : null;
                  return (
                    <tr key={a.abbr} className="border-t border-border hover:bg-primary/5">
                      <th scope="row" className="sticky left-0 whitespace-nowrap bg-surface px-4 py-2.5 text-left font-mono text-[13px] font-bold text-teal">
                        {href ? <Link href={href} className="hover:underline">{a.abbr}</Link> : a.abbr}
                      </th>
                      <td className="px-4 py-2.5 text-fg">{a.expansion}</td>
                      <td className="px-4 py-2.5 text-fg-muted">{pick(a.meaning, locale)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="dictionary" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className={h2}>{t('glossaryTitle')}</h2>
            <p className="mt-1 max-w-3xl text-fg-muted">{t('glossaryLead', { count: terms.length })}</p>
          </div>
          <Link href="/glossary" className="text-sm font-semibold text-primary hover:underline">{t('openGlossary')} →</Link>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {terms.map((g) => (
            <li key={g.slug}>
              <details className="group h-full rounded-lg border border-border bg-surface open:border-teal/50">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-semibold text-fg [&::-webkit-details-marker]:hidden">
                  {pick(g.term, locale)}
                  <span aria-hidden className="text-teal transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="px-4 pb-3 text-sm leading-relaxed text-fg-muted">
                  {pick(g.definition, locale)}{' '}
                  <Link href={`/glossary/${g.slug}`} className="whitespace-nowrap font-semibold text-teal hover:underline">→</Link>
                </p>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <section id="sources" className="scroll-mt-24 space-y-3">
        <h2 className={h2}>{t('sourcesTitle')}</h2>
        <p className="max-w-3xl text-sm text-fg-muted">{t('sourcesLead', { date })}</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {QUALITY_SOURCES.map((s) => (
            <li key={s.key} className="rounded-lg border border-border bg-surface p-3 text-sm">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-fg hover:text-primary">{s.name} ↗</a>
              <span className="mt-1 block text-xs text-fg-muted">{s.publisher} · {pick(s.note, locale)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
