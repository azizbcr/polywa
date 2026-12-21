import { getPolymerOverview, type BurnPolymer } from '@polywa/content';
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
export function PolymerCard({ p, locale, big = false }: { p: BurnPolymer; locale: L; big?: boolean }) {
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
      <Link href={`/polymers/${p.page}`} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline dark:text-teal">
        {u.openPage} →
      </Link>
    </div>
  );
}
