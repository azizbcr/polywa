import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMeta } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import { Reveal } from '@/components/brand/Reveal';
import { publicEnv } from '@/lib/env';
import { PhotoBand } from '@/components/photo/PhotoBand';
import { Link } from '@/i18n/navigation';
import { PROCESS_DEFECTS, TEST_METHODS } from '@polywa/content';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'brand.about' });
  return pageMeta(locale, '/about', { title: t('metaTitle'), description: t('metaDesc') });
}

interface Milestone { y: number; m: number; label: string; body: string }

/** What Polywa covers, listed under the origin story. Titles and one-liners come from the shared `sections` copy. */
const ABOUT_SECTIONS: { key: string; href: string; count?: number }[] = [
  { key: 'library', href: '/materials' },
  { key: 'processes', href: '/processes' },
  { key: 'troubleshooting', href: '/processes/troubleshooting', count: PROCESS_DEFECTS.length },
  { key: 'testing', href: '/test-methods', count: TEST_METHODS.length },
  { key: 'quality', href: '/quality' },
  { key: 'tools', href: '/tools' },
];

/**
 * /about: why Polywa exists and who builds it. Character: an engineer's notebook, long-form and
 * asymmetric. The career is drawn as a time axis (years as ticks, milestones as markers), the standards
 * used every day are listed as the instruments of the trade, and the personal page (/azizbicer, a
 * desktop-style portfolio) opens from a miniature of itself with a cross-document view transition.
 * Facts come from the developer's own published CV (public/cv/).
 */
export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('brand.about');
  const ts = await getTranslations('sections');
  const steps = t.raw('timeline.items') as Milestone[];
  const y0 = 2019;
  const y1 = 2027;
  const pos = (y: number, m: number) => ((y + (m - 1) / 12 - y0) / (y1 - y0)) * 100;
  const site = publicEnv.siteUrl.replace(/\/$/, '');
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: t('metaTitle'),
    inLanguage: locale,
    mainEntity: {
      '@type': 'Person',
      name: 'Aziz Ahmet Biçer',
      jobTitle: t('person.job'),
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'Bursa Teknik Üniversitesi' },
      knowsAbout: ['Polymer characterisation', 'DSC', 'TGA', 'FTIR', 'Extrusion', 'Injection moulding', 'Incoming quality control'],
      url: `${site}/azizbicer`,
      sameAs: ['https://www.linkedin.com/in/azizbicer', 'https://medium.com/@azizbicer1'],
    },
  };
  const stds = ['ISO 1133', 'ISO 1183', 'ISO 3451', 'ISO 868', 'ISO 180', 'ISO 527', 'ISO 178', 'ISO 11357'];

  return (
    <div className="space-y-24 lg:space-y-32">
      <JsonLd data={ld} />
      {/* Opening: the origin story, set like the first page of a notebook. */}
      <header className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <div>
          <p className="font-mono text-sm text-fg-muted">{t('kicker')}</p>
          <h1 className="wide mt-3 font-display text-[clamp(2.5rem,5.2vw,4.25rem)] font-extrabold leading-[0.95] text-fg">{t('title')}</h1>
        </div>
        <div className="space-y-5 text-lg leading-relaxed text-fg lg:pt-10">
          <p className="first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-[4.5rem] first-letter:font-extrabold first-letter:leading-[0.8] first-letter:text-primary">{t('origin.p1')}</p>
          <p className="text-fg-muted">{t('origin.p2')}</p>
          <ul className="divide-y divide-border border-y border-border text-base">
            {ABOUT_SECTIONS.map((x) => (
              <li key={x.key}>
                <Link href={x.href} className="group/row grid grid-cols-[minmax(0,1fr)] gap-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
                  <span className="font-display font-bold text-fg transition-colors group-hover/row:text-primary">{ts(`items.${x.key}.title`)}</span>
                  <span className="text-fg-muted">{ts(`items.${x.key}.body`, { count: x.count ?? 0 })}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-fg-muted">{t('origin.p3')}</p>
        </div>
      </header>

      <PhotoBand photo="labBench" caption={t('band')} position="50% 55%" />

      {/* Principles: three rules the data follows, set as a numbered list on a rule, not as cards. */}
      <section aria-labelledby="pr-h" className="mx-[calc(50%-50vw)] bg-[#14171A] text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 lg:px-8 lg:py-24">
          <h2 id="pr-h" className="max-w-[20ch] font-display text-[2.25rem] font-extrabold leading-[1.05] lg:text-[3rem]">{t('rules.title')}</h2>
          <ol className="mt-12 grid grid-cols-[minmax(0,1fr)] border-t border-white/20 lg:grid-cols-3">
            {(t.raw('rules.items') as { h: string; p: string }[]).map((r, i) => (
              <li key={r.h} className="border-b border-white/20 py-8 lg:border-b-0 lg:border-r lg:px-8 lg:first:pl-0 lg:last:border-r-0">
                <span className="font-mono text-sm text-[#F7782A]">0{i + 1}</span>
                <h3 className="mt-3 font-display text-2xl font-bold">{r.h}</h3>
                <p className="mt-3 leading-relaxed text-white/75">{r.p}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* The developer: career on a time axis. */}
      <section aria-labelledby="dev-h">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <div>
            <p className="font-mono text-sm text-fg-muted">{t('person.kicker')}</p>
            <h2 id="dev-h" className="mt-3 font-display text-[2.25rem] font-extrabold leading-[1.02] text-fg lg:text-[3rem]">Aziz Ahmet Biçer</h2>
            <p className="mt-2 font-display text-xl font-semibold text-primary">{t('person.job')}</p>
          </div>
          <div className="space-y-4 text-lg leading-relaxed text-fg-muted lg:pt-8">
            <p>{t('person.p1')}</p>
            <p>{t('person.p2')}</p>
          </div>
        </div>

        {/* time axis */}
        <Reveal as="figure" className="mt-14">
          <figcaption className="sr-only">{t('timeline.label')}</figcaption>
          <div className="relative hidden h-36 md:block">
            {/* the axis line unrolls left to right; milestones hang above it on two rows */}
            <span aria-hidden className="axis-line absolute inset-x-0 top-[5.5rem] h-[1.5px] bg-fg" />
            {Array.from({ length: y1 - y0 + 1 }, (_, i) => y0 + i).map((y) => (
              <div key={y} className="absolute top-[5.5rem] -translate-x-1/2" style={{ left: `${pos(y, 1)}%` }}>
                <span className="mx-auto block h-2.5 w-px bg-fg" />
                <span className="mt-1 block font-mono text-xs text-fg-muted">{y}</span>
              </div>
            ))}
            {steps.map((s, i) => {
              const top = i % 2 ? '2.75rem' : '0.75rem';
              return (
                <div key={s.label} className="absolute" style={{ left: `${pos(s.y, s.m)}%`, top }}>
                  <span aria-hidden className="absolute left-0 top-[1.1rem] w-px bg-primary" style={{ height: `calc(5.5rem - ${top} - 1.1rem)` }} />
                  <span aria-hidden className="absolute -left-[4px] size-[9px] rotate-45 bg-primary" style={{ top: `calc(5.5rem - ${top} - 4px)` }} />
                  <p className="whitespace-nowrap pl-2 font-display text-sm font-bold leading-tight text-fg">{s.label}</p>
                </div>
              );
            })}
          </div>
          {/* list form: phones, and the full text for everyone */}
          <ol className="mt-4 divide-y divide-border border-y border-border md:mt-0">
            {steps.map((s) => (
              <li key={s.label} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 py-4">
                <span className="font-mono text-sm text-fg-muted">{String(s.m).padStart(2, '0')}.{s.y}</span>
                <span><span className="font-display font-bold text-fg">{s.label}</span> <span className="text-fg-muted">{s.body}</span></span>
              </li>
            ))}
          </ol>
        </Reveal>

        <div className="mt-12">
          <h3 className="font-mono text-sm text-fg-muted">{t('person.stdTitle')}</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {stds.map((s) => <li key={s} className="border border-steel/40 px-3 py-1.5 font-mono text-sm text-steel">{s}</li>)}
          </ul>
        </div>
      </section>

      {/* Hand-off to the personal page: a miniature of its desktop that grows into it. */}
      <section aria-labelledby="cv-h" className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 border-t-2 border-fg pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div>
          <h2 id="cv-h" className="font-display text-[2rem] font-extrabold leading-tight text-fg lg:text-[2.5rem]">{t('cv.title')}</h2>
          <p className="mt-3 max-w-[44ch] leading-relaxed text-fg-muted">{t('cv.body')}</p>
        </div>
        {/* Plain <a>: /azizbicer is a separate static page. Both pages opt into cross-document view
            transitions and share the name cv-window, so the miniature grows into the real desktop. */}
        <a href="/azizbicer" className="group block focus-visible:outline-offset-4" aria-label={t('cv.aria')}>
          <div className="overflow-hidden rounded-md shadow-[0_30px_60px_-30px_rgb(0_0_0/0.5)] ring-1 ring-black/10 transition-transform duration-[var(--dur-3)] ease-[var(--ease-out)] group-hover:-translate-y-1" style={{ viewTransitionName: 'cv-window' }}>
            <div className="relative aspect-[16/9] bg-[#0e1a3a]">
              <div className="flex h-6 items-center justify-between bg-white/10 px-3 font-sans text-[11px] text-white/85">
                <span className="font-semibold">Aziz Ahmet Biçer</span><span className="font-mono">TR · EN</span>
              </div>
              <div className="absolute left-[12%] top-[22%] w-[58%] overflow-hidden rounded-md bg-[#f6f6f7] text-[#1d1d1f] shadow-2xl transition-transform duration-[var(--dur-3)] ease-[var(--ease-out)] group-hover:scale-[1.04]">
                <div className="flex h-6 items-center gap-1.5 bg-[#ececef] px-2.5">
                  <span className="size-2.5 rounded-full bg-[#ff5f57]" /><span className="size-2.5 rounded-full bg-[#febc2e]" /><span className="size-2.5 rounded-full bg-[#28c840]" />
                  <span className="ml-2 text-[10px] text-[#4a4a50]">{t('cv.window')}</span>
                </div>
                <div className="space-y-1.5 p-3">
                  <p className="text-[13px] font-semibold">Aziz Ahmet Biçer</p>
                  <p className="text-[11px] text-[#6b6b72]">{t('person.job')}</p>
                  <span className="block h-1.5 w-4/5 rounded bg-[#d6d6db]" /><span className="block h-1.5 w-3/5 rounded bg-[#d6d6db]" /><span className="block h-1.5 w-2/3 rounded bg-[#d6d6db]" />
                </div>
              </div>
              <div className="absolute inset-x-[30%] bottom-2 flex h-7 items-center justify-center gap-2 rounded-lg bg-white/15">
                {['#0a84ff', '#F7782A', '#28c840', '#febc2e', '#ff5f57'].map((c) => <span key={c} className="size-4 rounded-[5px]" style={{ background: c }} />)}
              </div>
            </div>
          </div>
          <p className="link-arrow mt-4 flex items-baseline justify-between font-mono text-sm text-fg">
            <span>polywa.vercel.app/azizbicer</span><span className="arr text-primary" aria-hidden>→</span>
          </p>
        </a>
      </section>
    </div>
  );
}
