import type { ReactNode } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHero } from '@/components/layout/PageHero';
import { OWNER } from '@/lib/contact';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'privacy' });
  return pageMeta(locale, '/privacy', { title: t('title'), description: t('metaDesc') });
}

interface DataItem { title: string; what: string; why: string; basis: string; keep: string }

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="grid scroll-mt-24 grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-5 border-t border-border py-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <div>
        <h2 id={`${id}-h`} className="font-display text-section font-bold text-fg">{title}</h2>
        <span aria-hidden className="mt-2 block h-1 w-12 bg-orange" />
      </div>
      <div className="min-w-0 space-y-5">{children}</div>
    </section>
  );
}

/** Term and explanation pairs, ruled like a ledger. */
function Pairs({ items }: { items: [string, string][] }) {
  return (
    <dl className="divide-y divide-border border-y border-border">
      {items.map(([k, v]) => (
        <div key={k} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[14rem_minmax(0,1fr)]">
          <dt className="font-semibold text-fg [overflow-wrap:anywhere]">{k}</dt>
          <dd className="max-w-[60ch] leading-relaxed text-fg-muted">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * KVKK information notice (aydınlatma metni, Law 6698 Art. 10). It describes what the code really does:
 * when a form, table, cookie, storage key or third-party host is added or removed, update the `privacy`
 * texts and their date. It is a notice, not a consent form, so nothing here or at sign-up asks to "accept" it.
 */
export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('privacy');
  const facts = t.raw('facts') as [string, string][];
  const data = t.raw('data.items') as DataItem[];
  const prose = 'max-w-[60ch] text-base leading-relaxed text-fg-muted';
  return (
    <div>
      <PageHero photo="controlPanel" title={t('title')} lead={t('lead')} />
      <p className="text-sm text-fg-muted">{t('updated')}</p>
      <ul className="mb-12 mt-5 grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-3">
        {facts.map(([k, v]) => (
          <li key={k} className="bg-surface p-5">
            <p className="font-display text-xl font-bold text-fg">{k}</p>
            <p className="mt-1.5 text-base leading-relaxed text-fg-muted">{v}</p>
          </li>
        ))}
      </ul>

      <Section id="controller" title={t('controller.title')}>
        <p className={prose}>{t('controller.text')}</p>
        <dl className="divide-y divide-border border-y border-border">
          <div className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[14rem_minmax(0,1fr)]"><dt className="text-fg-muted">{t('controller.name')}</dt><dd className="font-semibold text-fg">{OWNER.name}</dd></div>
          <div className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[14rem_minmax(0,1fr)]"><dt className="text-fg-muted">{t('controller.mail')}</dt><dd><a className="link-rule font-semibold text-fg" href={`mailto:${OWNER.email}`}>{OWNER.email}</a></dd></div>
        </dl>
      </Section>

      <Section id="data" title={t('data.title')}>
        <p className={prose}>{t('data.lead')}</p>
        <div className="space-y-4">
          {data.map((d) => (
            <article key={d.title} className="rounded-md border border-border bg-surface p-5 sm:p-6">
              <h3 className="font-display text-xl font-bold text-fg">{d.title}</h3>
              <dl className="mt-3 space-y-3">
                {(['what', 'why', 'basis', 'keep'] as const).map((k) => (
                  <div key={k} className="grid gap-x-6 gap-y-0.5 sm:grid-cols-[8rem_minmax(0,1fr)]">
                    <dt className="font-semibold text-fg">{t(`data.${k}`)}</dt>
                    <dd className="max-w-[60ch] leading-relaxed text-fg-muted">{d[k]}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </Section>

      <Section id="cookies" title={t('device.title')}>
        <p className={prose}>{t('device.lead')}</p>
        <Pairs items={t.raw('device.items') as [string, string][]} />
      </Section>

      <Section id="transfer" title={t('transfer.title')}>
        <p className={prose}>{t('transfer.lead')}</p>
        <Pairs items={t.raw('transfer.items') as [string, string][]} />
      </Section>

      <Section id="rights" title={t('rights.title')}>
        <p className={prose}>{t('rights.lead')}</p>
        <ul className="space-y-2.5">
          {(t.raw('rights.items') as string[]).map((r) => (
            <li key={r} className="flex max-w-[62ch] gap-3 leading-relaxed text-fg-muted"><span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{r}</li>
          ))}
        </ul>
      </Section>

      <Section id="apply" title={t('apply.title')}>
        <ul className="space-y-4">
          {(t.raw('apply.steps') as string[]).map((s) => <li key={s} className={prose}>{s}</li>)}
        </ul>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <a href={`mailto:${OWNER.email}?subject=KVKK`} className="btn-brand inline-flex min-h-12 items-center bg-primary px-6 font-display text-lg font-bold text-on-primary [--btn-hover:var(--pw-ink)] dark:[--btn-hover:#fff] dark:hover:text-[#14171A]">{t('apply.write')}</a>
          <a href="https://www.kvkk.gov.tr" target="_blank" rel="noopener noreferrer" className="link-rule font-semibold text-fg">{t('apply.board')} ↗</a>
        </div>
      </Section>

      <Section id="changes" title={t('changes.title')}>
        <p className={prose}>{t('changes.text')}</p>
      </Section>
    </div>
  );
}
