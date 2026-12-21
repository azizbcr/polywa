import { getTranslations } from 'next-intl/server';
import { PROCESS_DEFECTS, photoUrl, type ProcessDeepDive, type ProcessGuide, type PhotoKey } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { ChipLinks } from '@/components/content/ChipLinks';
import { TermText } from '@/components/content/TermText';
import { ExtrusionLine } from '@/components/processes/ExtrusionLine';
import { InjectionMachine } from '@/components/processes/InjectionMachine';
import { CompoundingLine } from '@/components/processes/CompoundingLine';
import { BlowMachine } from '@/components/processes/BlowMachine';
import { ThermoformLine } from '@/components/processes/ThermoformLine';
import { RotoMachine } from '@/components/processes/RotoMachine';
import { PressMachine } from '@/components/processes/PressMachine';
import { InfusionSetup } from '@/components/processes/InfusionSetup';
import { pick } from '@/lib/content/locale';
import { polymerNames } from '@/lib/content/polymer-names';
import { heroImg } from '@/lib/photo';

/** Photo per "Ne üretilir" card, keyed by process slug then product key (keys repeat across processes).
 *  A card with no photo here has no licensed photo that really shows that product; it keeps the orange rule. */
const PRODUCT_PHOTOS: Partial<Record<string, Partial<Record<string, PhotoKey>>>> = {
  extrusion: { pipe: 'corrugatedPipes', profile: 'pvcWindow', sheet: 'acrylicPanels', 'blown-film': 'plasticBag', 'cast-film': 'plasticWrap', cable: 'cables' },
  'injection-molding': { automotive: 'moldedBezel', closures: 'caps', packaging: 'takeaway', technical: 'moldedParts', medical: 'syringe', housings: 'moldedHousing' },
  'twin-screw-compounding': { 'glass-pa': 'gears', 'mineral-pp': 'moldedBezel', masterbatch: 'masterbatch', flame: 'breakers', blends: 'moldedHousing', recycling: 'recyclingBales' },
  'blow-molding': { bottles: 'bottleRows', pet: 'bottles', jerrycans: 'jerrycans', ducts: 'engineBay', toys: 'toyCar' },
  thermoforming: { cups: 'clearCups', trays: 'takeaway', blister: 'blister', liners: 'fridges', clear: 'clearBowls' },
  'rotational-molding': { tanks: 'waterTanks', kayaks: 'kayak', playground: 'slides', barriers: 'roadBarriers', ducts: 'engineBay' },
  'compression-molding': { seals: 'rubberRings', smc: 'truck', electrical: 'breakers', gmt: 'carBodyLine', brakes: 'brake' },
  'transfer-molding': { chips: 'chip', coils: 'copperCoil', 'rubber-metal': 'engineBay', electrical: 'breakersRow', rtm: 'carbonFabric' },
  'composite-processing': { boats: 'boatHull', blades: 'windTurbine', aero: 'planeWing', pipes: 'pipes', profiles: 'carbonFabric', auto: 'carBodyLine' },
};
const ZONE_TONES = ['bg-[#8FB3D1]', 'bg-[#F0A030]', 'bg-[#FF7A3C]', 'bg-[#F7782A]', 'bg-[#93A3B5]', 'bg-[#34D399]'];
const HERO_PHOTOS: Partial<Record<string, PhotoKey>> = { 'injection-molding': 'injectionOperator', extrusion: 'corrugatedPipes', 'twin-screw-compounding': 'masterbatch', 'blow-molding': 'bottleRows', thermoforming: 'containers', 'compression-molding': 'mould', 'transfer-molding': 'mould', 'composite-processing': 'hexagons', 'rotational-molding': 'waterTanks' };

/** Long-form process page: interactive line, screw zones, settings, products, start-up, comparison, defects. */
export async function ProcessDeepDivePage({ guide, deep, locale }: { guide: ProcessGuide; deep: ProcessDeepDive; locale: string }) {
  const t = await getTranslations('processes');
  const td = await getTranslations('processes.deep');
  const tc = await getTranslations('content');
  const tcalc = await getTranslations('calc');
  const name = await polymerNames(locale);
  const loc = locale === 'tr' ? 'tr' : 'en';
  const defects = PROCESS_DEFECTS.filter((x) => x.process === guide.slug);
  const termLabels = { open: t('defect.termOpen'), close: t('defect.termClose') };
  const seenBy: Record<string, Set<string>> = {};
  const tt = (text: string, id: string) => <TermText text={text} locale={locale} seen={(seenBy[id.split('-')[0]] ??= new Set([guide.slug]))} idPrefix={id} labels={termLabels} />;
  const zoneNames = deep.stages.map((z) => z.name[loc]) as [string, string, string];
  const stagesTitle = deep.stagesTitle?.[loc] ?? td('zones');
  const h = (k: 'line' | 'lineHint' | 'startup' | 'compare' | 'defects') => deep.headings?.[k]?.[loc] ?? td(k);
  const stagesLead = deep.stagesLead?.[loc] ?? td('zonesLead');
  const machineParts = deep.parts.map((p) => ({ key: p.key, name: p.name[loc], does: p.does[loc], watch: p.watch[loc] }));
  const machineLabels = { title: h('line'), does: td('does'), watch: td('watch'), hint: h('lineHint') };

  const toc = [
    ['line', h('line')],
    ['zones', stagesTitle],
    ['settings', td('settings')],
    ['products', td('products')],
    ['startup', h('startup')],
    ['compare', h('compare')],
    ...(defects.length > 0 ? ([['defects', h('defects')]] as const) : []),
  ] as const;
  const heading = 'font-display text-section font-bold text-fg';

  return (
    <article className="space-y-16">
      <header className="relative -mt-5 mx-[calc(50%-50vw)] overflow-hidden border-b border-white/10 bg-navy text-white lg:-mt-10">
        <img {...heroImg(HERO_PHOTOS[guide.slug] ?? 'productionLine')} alt="" className="kb absolute inset-0 size-full object-cover opacity-40" />
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(95deg,rgb(22_25_29/0.97)_30%,rgb(22_25_29/0.6))]" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 lg:px-8 lg:py-16">
          <Link href="/processes" className="text-sm text-teal hover:underline">← {t('title')}</Link>
          <h1 className="mt-4 font-display text-title font-bold">{pick(guide.name, locale)}</h1>
          <p className="mt-4 max-w-[54ch] text-lg leading-relaxed text-[#C9D3DF]">{deep.lead[loc]}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {pick(guide.goodFor, locale).map((g) => (
              <li key={g} className="rounded-sm border border-white/15 bg-white/[0.04] px-3 py-1 text-sm text-white/80">{g}</li>
            ))}
          </ul>
          <nav aria-label={td('onThisPage')} className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-sm">
            {toc.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="text-white/60 hover:text-teal">{label}</a>
            ))}
          </nav>
        </div>
      </header>

      <section id="line" className="scroll-mt-24 space-y-5">
        <div className="max-w-3xl">
          <h2 className={heading}>{h('line')}</h2>
          <p className="mt-2 text-fg-muted">{deep.lineLead?.[loc] ?? td('lineLead')}</p>
        </div>
        {guide.slug === 'injection-molding' ? (
          <InjectionMachine parts={machineParts} labels={{ ...machineLabels, stages: zoneNames }} />
        ) : guide.slug === 'compression-molding' || guide.slug === 'transfer-molding' ? (
          <PressMachine parts={machineParts} labels={{ ...machineLabels, stages: zoneNames }} mode={guide.slug === 'transfer-molding' ? 'transfer' : 'compression'} />
        ) : guide.slug === 'composite-processing' ? (
          <InfusionSetup parts={machineParts} labels={{ ...machineLabels, stages: zoneNames }} />
        ) : guide.slug === 'rotational-molding' ? (
          <RotoMachine parts={machineParts} labels={{ ...machineLabels, stages: zoneNames }} />
        ) : guide.slug === 'thermoforming' ? (
          <ThermoformLine parts={machineParts} labels={{ ...machineLabels, stages: zoneNames }} />
        ) : guide.slug === 'blow-molding' ? (
          <BlowMachine parts={machineParts} labels={{ ...machineLabels, stages: zoneNames }} />
        ) : guide.slug === 'twin-screw-compounding' ? (
          <CompoundingLine parts={machineParts} labels={machineLabels} />
        ) : (
          <ExtrusionLine parts={machineParts} labels={{ ...machineLabels, zones: zoneNames }} />
        )}
      </section>

      <section id="zones" className="scroll-mt-24 space-y-5">
        <div className="max-w-3xl">
          <h2 className={heading}>{stagesTitle}</h2>
          <p className="mt-2 text-fg-muted">{stagesLead}</p>
        </div>
        <ol className="grid gap-4 md:grid-cols-3">
          {deep.stages.map((z, i) => (
            <li key={z.key} className="rounded-md border border-border bg-surface p-5">
              <p className="flex items-center gap-2 font-mono text-xs text-fg-muted"><span aria-hidden className={`h-1 w-8 ${ZONE_TONES[i]}`} />{i + 1} / {deep.stages.length}</p>
              <h3 className="mt-1 font-display text-lg font-bold text-fg">{z.name[loc]}</h3>
              <p className="mt-2 text-base leading-relaxed text-fg">{tt(z.does[loc], `z-${i}`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="settings" className="scroll-mt-24 space-y-5">
        <div className="max-w-3xl">
          <h2 className={heading}>{td('settings')}</h2>
          <p className="mt-2 text-fg-muted">{td('settingsLead')}</p>
        </div>
        <div className="overflow-hidden rounded-xl border border-border">
          <div className="hidden grid-cols-[13rem_1.2fr_1fr_1fr] gap-4 border-b border-border bg-surface px-5 py-3 text-xs font-semibold text-fg-muted lg:grid">
            <span />
            <span>{td('affects')}</span>
            <span className="text-[#F5B544]">↑ {td('tooHigh')}</span>
            <span className="text-primary">↓ {td('tooLow')}</span>
          </div>
          {deep.settings.map((s, i) => (
            <div key={s.key} className="grid gap-3 border-b border-border px-5 py-4 last:border-b-0 lg:grid-cols-[13rem_1.2fr_1fr_1fr] lg:gap-4">
              <h3 className="font-display text-base font-bold text-fg">{s.name[loc]}</h3>
              <p className="text-base leading-relaxed text-fg">{tt(s.affects[loc], `s${i}-a`)}</p>
              <p className="text-sm leading-relaxed text-fg-muted">
                <span className="mr-1 font-semibold text-[#F5B544] lg:hidden">↑ {td('tooHigh')}:</span>
                {tt(s.tooHigh[loc], `s${i}-h`)}
              </p>
              <p className="text-sm leading-relaxed text-fg-muted">
                <span className="mr-1 font-semibold text-primary lg:hidden">↓ {td('tooLow')}:</span>
                {tt(s.tooLow[loc], `s${i}-l`)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="products" className="scroll-mt-24 space-y-5">
        <div className="max-w-3xl">
          <h2 className={heading}>{td('products')}</h2>
          <p className="mt-2 text-fg-muted">{deep.productsLead?.[loc] ?? td('productsLead')}</p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {deep.products.map((p) => {
            const photo = PRODUCT_PHOTOS[guide.slug]?.[p.key];
            return (
              <li key={p.key} className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface">
                {photo ? (
                  <img src={photoUrl(photo, 800)} srcSet={`${photoUrl(photo, 480)} 480w, ${photoUrl(photo, 800)} 800w, ${photoUrl(photo, 1200)} 1200w`} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" alt="" loading="lazy" className="h-44 w-full object-cover" />
                ) : (
                  <span aria-hidden className="block h-1.5 bg-gradient-brand" />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-lg font-bold text-fg">{p.name[loc]}</h3>
                  <p className="mt-2 flex-1 text-base leading-relaxed text-fg-muted">{p.how[loc]}</p>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {p.polymers.map((s) => (
                      <li key={s}>
                        <Link href={`/polymers/${s}`} title={name(s).name} className="inline-block rounded-sm border border-border px-2 py-0.5 font-mono text-xs text-fg hover:border-primary hover:text-primary">
                          {name(s).abbreviation}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="startup" className="scroll-mt-24 grid gap-6 lg:grid-cols-[18rem_1fr]">
        <div>
          <h2 className={heading}>{h('startup')}</h2>
          <p className="mt-2 text-sm text-fg-muted">{td('startupLead')}</p>
        </div>
        <ol>
          {deep.startup[loc].map((s, i, all) => (
            <li key={s} className="relative flex gap-4 pb-5 last:pb-0">
              {i < all.length - 1 && <span aria-hidden className="absolute bottom-0 left-[15px] top-8 w-px bg-border" />}
              <span className="relative z-10 grid size-8 shrink-0 place-items-center rounded-full border border-teal/50 bg-teal/10 font-mono text-sm font-medium text-teal">{i + 1}</span>
              <span className="pt-1 text-base leading-relaxed text-fg">{tt(s, `u${i}`)}</span>
            </li>
          ))}
        </ol>
      </section>

      <section id="compare" className="scroll-mt-24 space-y-5">
        <h2 className={heading}>{h('compare')}</h2>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[36rem] text-left text-base">
            <thead className="bg-surface text-sm">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold text-fg-muted">{td('aspect')}</th>
                <th scope="col" className="px-5 py-3 font-display font-bold text-fg">{deep.compareHeads.a[loc]}</th>
                <th scope="col" className="px-5 py-3 font-display font-bold text-teal">{deep.compareHeads.b[loc]}</th>
              </tr>
            </thead>
            <tbody>
              {deep.compare.map((r) => (
                <tr key={r.aspect.en} className="border-t border-border align-top">
                  <th scope="row" className="px-5 py-3 text-sm font-semibold text-fg-muted">{r.aspect[loc]}</th>
                  <td className="px-5 py-3 text-fg">{r.a[loc]}</td>
                  <td className="px-5 py-3 text-fg">{r.b[loc]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {defects.length > 0 && (
        <section id="defects" className="scroll-mt-24 space-y-5">
          <div className="max-w-3xl">
            <h2 className={heading}>{h('defects')}</h2>
            <p className="mt-2 text-fg-muted">{td('defectsLead')}</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {defects.map((x) => (
              <li key={x.slug}>
                <Link href={`/processes/troubleshooting/${x.slug}`} className="group block h-full rounded-xl border border-border bg-surface p-5 hover:border-primary">
                  <span className="block font-display text-lg font-bold text-fg group-hover:text-primary">{pick(x.name, locale)}</span>
                  <span className="mt-1 line-clamp-2 block text-sm text-fg-muted">{pick(x.symptoms, locale)[0]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="space-y-5 border-t border-border pt-8">
        <ChipLinks label={td('polymers')} items={guide.typicalPolymers.map((s) => ({ href: `/polymers/${s}`, text: name(s).abbreviation, title: name(s).name }))} />
        <ChipLinks label={tc('calculatorsLink')} items={(guide.relatedCalculators ?? []).map((k) => ({ href: `/calculators/${k}`, text: tcalc(`items.${k}.title` as 'items.density.title') }))} />
      </div>
      <DraftNote review={guide.review} />
    </article>
  );
}
