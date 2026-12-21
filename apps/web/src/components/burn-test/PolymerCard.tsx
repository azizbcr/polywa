import { BURN_TEXT, getPolymerOverview, type BurnPolymer, type BurnWarning } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { Cite } from './Cite';

type L = 'en' | 'tr';

export const UI = {
  tr: {
    step: (i: number, n: number) => `Adım ${i} / ${n}`,
    unsure: 'Emin değilim / Gözlemleyemedim',
    back: 'Geri',
    restart: 'Baştan başla',
    next: 'Devam',
    skip: 'Atla',
    seeResult: 'Sonucu göster',
    resultTitle: 'En olası malzemeler',
    resultLead: 'Cevaplarına göre benzerlik. Bu bir ön tanıdır, kesin sonuç değildir.',
    match: 'benzerlik',
    density: 'Yoğunluk',
    dscTm: (t: string) => `Kesinleştirmek için DSC'de erime pikini kontrol edin: ${t} °C.`,
    dscTg: (t: string) => `Amorf malzeme, belirgin erime piki vermez. Kesinleştirmek için DSC'de cam geçişini (Tg) kontrol edin: ${t} °C.`,
    fromPage: 'Kısa açıklama ve kullanım alanları Polywa malzeme sayfasından',
    openPage: 'Malzeme sayfasını aç',
    sources: 'Kaynaklar',
    warnTitle: 'Dikkat',
    warn: {
      filledPolyolefin: 'Numune batıyor ama diğer cevaplar PE/PP gösteriyor: dolgulu PP/PE olabilir (talk, kalsit, cam elyaf yoğunluğu artırır).',
      flameRetardant: 'Numune kendiliğinden sönüyor ama diğer cevaplar PE/PP gösteriyor: alev geciktirici katkılı (ör. FR-PP) olabilir.',
      ash: 'Söndükten sonra kül ya da iskelet kalması dolgu (talk, kalsit, cam elyaf) olduğunu düşündürür.',
    } satisfies Record<BurnWarning, string>,
    answered: 'Cevapların',
    tieLdpeHdpe: "LDPE ile HDPE yakma testinde aynı davranır, bu yüzden eşit çıkar. Ayırmak için yoğunluğa (LDPE 0,91–0,93, HDPE 0,94–0,97 g/cm³) veya DSC'deki erime pikine (Tm) bakın.",
    noAnswers: 'Henüz yeterli cevap yok. Birkaç soruyu cevaplayınca sonuç daha anlamlı olur.',
  },
  en: {
    step: (i: number, n: number) => `Step ${i} of ${n}`,
    unsure: "Not sure / couldn't see",
    back: 'Back',
    restart: 'Start over',
    next: 'Next',
    skip: 'Skip',
    seeResult: 'Show result',
    resultTitle: 'Most likely materials',
    resultLead: 'Similarity to your answers. This is a first guess, not a firm result.',
    match: 'match',
    density: 'Density',
    dscTm: (t: string) => `To confirm, check the melting peak on DSC: ${t} °C.`,
    dscTg: (t: string) => `Amorphous, so no clear melting peak. To confirm, check the glass transition (Tg) on DSC: ${t} °C.`,
    fromPage: 'Short description and uses from the Polywa material page',
    openPage: 'Open material page',
    sources: 'Sources',
    warnTitle: 'Watch out',
    warn: {
      filledPolyolefin: 'The sample sinks but the other answers point to PE/PP: it may be filled PP/PE (talc, calcite or glass fibre raise density).',
      flameRetardant: 'The sample goes out by itself but the other answers point to PE/PP: it may be flame-retarded (e.g. FR-PP).',
      ash: 'Ash or a skeleton left after burning suggests a filler (talc, calcite, glass fibre).',
    } satisfies Record<BurnWarning, string>,
    answered: 'Your answers',
    tieLdpeHdpe: 'LDPE and HDPE behave the same in the burn test, so they tie. To tell them apart, check density (LDPE 0.91–0.93, HDPE 0.94–0.97 g/cm³) or the DSC melting peak (Tm).',
    noAnswers: 'Not enough answers yet. Answer a few questions for a meaningful result.',
  },
} as const;

export const fmtDensity = (p: BurnPolymer, locale: L) => {
  const f = (v: number) => v.toLocaleString(locale === 'tr' ? 'tr-TR' : 'en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return p.density.min === p.density.max ? f(p.density.min) : `${f(p.density.min)}–${f(p.density.max)}`;
};

/** Detail card for one polymer: used for the wizard's top result and for table rows. */
export function PolymerCard({ p, locale, warnings = [], big = false }: { p: BurnPolymer; locale: L; warnings?: BurnWarning[]; big?: boolean }) {
  const u = UI[locale];
  const ov = getPolymerOverview(p.page);
  return (
    <div className="space-y-4">
      <div>
        <p className="font-mono text-sm font-semibold text-primary dark:text-teal">{p.abbr}</p>
        <h3 className={`font-display font-bold leading-tight ${big ? 'text-3xl' : 'text-2xl'}`}>
          {p.name[locale]}
          <Cite n={p.sources} />
        </h3>
      </div>
      {ov && (
        <div className="space-y-2 text-fg-muted">
          <p className="max-w-[62ch] leading-relaxed">{ov.summary[locale]}</p>
          <p className="text-sm"><span className="font-semibold text-fg">{locale === 'tr' ? 'Tipik kullanım: ' : 'Typical uses: '}</span>{ov.applications[locale].slice(0, 4).join(' · ')}</p>
          <p className="text-xs">{u.fromPage}</p>
        </div>
      )}
      <dl className="grid gap-x-6 gap-y-3 border-y border-border py-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-fg-muted">{u.density}</dt>
          <dd className="font-mono font-semibold tnum">{fmtDensity(p, locale)} g/cm³</dd>
        </div>
        <div>
          <dt className="text-fg-muted">{p.thermal.kind === 'tm' ? 'Tm' : 'Tg'}</dt>
          <dd className="font-mono font-semibold tnum">{p.thermal.text} °C</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="sr-only">DSC</dt>
          <dd className="flex gap-2 text-fg">
            <span aria-hidden className="mt-1.5 size-2 shrink-0 bg-primary" />
            {p.thermal.kind === 'tm' ? u.dscTm(p.thermal.text) : u.dscTg(p.thermal.text)}
          </dd>
        </div>
      </dl>
      {warnings.length > 0 && (
        <div className="border-l-4 border-primary bg-primary/8 px-4 py-3 text-sm">
          <p className="font-semibold">{u.warnTitle}<Cite n={[2]} /></p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {warnings.map((w) => <li key={w}>{u.warn[w]}</li>)}
          </ul>
        </div>
      )}
      {big && (
        <ul className="list-disc space-y-1 pl-5 text-sm text-fg-muted">
          {BURN_TEXT.fillers[locale].map((t) => <li key={t}>{t}</li>)}
        </ul>
      )}
      <Link href={`/polymers/${p.page}`} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline dark:text-teal">
        {u.openPage} →
      </Link>
    </div>
  );
}
