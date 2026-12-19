import QRCode from 'qrcode';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { pageMeta } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import { publicEnv } from '@/lib/env';
import { PhoneFrame } from '@/components/brand/PhoneFrame';
import { ContactForm, type ContactCopy } from '@/components/download/ContactForm';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'brand.download' });
  return pageMeta(locale, '/download', { title: t('metaTitle'), description: t('metaDesc') });
}

/** Store listings. Empty until the app is published: the buttons then say so instead of linking nowhere. */
const STORES: { key: 'ios' | 'android'; url: string | null }[] = [
  { key: 'android', url: null },
  { key: 'ios', url: null },
];
/** The developer's published contact address (same as on /azizbicer). */
const CONTACT = 'azizbicer1@gmail.com';

/**
 * /download: get the app, or get in touch. Character: a shipping label. Store buttons that tell the
 * truth about release status, a QR code that carries this site to a phone, the app on a phone, then a
 * plain contact form.
 */
export default async function DownloadPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('brand.download');
  const site = publicEnv.siteUrl.replace(/\/$/, '');
  const target = `${site}/${locale}`;
  // QR as inline SVG, made at build time (no image request, scales cleanly, follows the theme).
  const qr = await QRCode.toString(target, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#14171AFF', light: '#00000000' } });
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'MobileApplication',
    name: 'Polywa',
    operatingSystem: 'Android, iOS',
    applicationCategory: 'UtilitiesApplication',
    inLanguage: ['tr', 'en'],
    description: t('metaDesc'),
    url: `${site}/${locale}/download`,
    author: { '@type': 'Person', name: 'Aziz Ahmet Biçer', url: `${site}/azizbicer` },
  };

  return (
    <div className="space-y-20 lg:space-y-28">
      <JsonLd data={ld} />
      <section aria-labelledby="dl-h" className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1.2fr)_18rem] lg:gap-20">
        <div>
          <p className="font-mono text-sm text-fg-muted">{t('kicker')}</p>
          <h1 id="dl-h" className="wide mt-3 font-display text-[clamp(2.5rem,6.4vw,4.75rem)] font-extrabold leading-[0.92] text-fg">{t('title')}</h1>
          <p className="mt-6 max-w-[48ch] text-lead leading-relaxed text-fg-muted">{t('lead')}</p>

          {/* shipping label: stores, status, QR */}
          <div className="mt-10 grid grid-cols-[minmax(0,1fr)] border-2 border-fg sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="divide-y divide-border">
              {STORES.map((s) => (
                <div key={s.key} className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div>
                    <p className="font-display text-xl font-bold text-fg">{t(`stores.${s.key}`)}</p>
                    <p className="font-mono text-xs text-fg-muted">{s.url ? t('status.live') : t('status.soon')}</p>
                  </div>
                  {s.url ? (
                    <a href={s.url} className="btn-brand inline-flex min-h-11 items-center bg-fg px-5 font-semibold text-bg [--btn-hover:var(--pw-primary)]">{t('get')}</a>
                  ) : (
                    <span aria-disabled="true" className="inline-flex min-h-11 items-center border border-dashed border-fg-muted px-5 font-mono text-sm text-fg-muted">{t('notYet')}</span>
                  )}
                </div>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-4 bg-surface p-5">
                <div>
                  <p className="font-display text-xl font-bold text-fg">{t('web.title')}</p>
                  <p className="font-mono text-xs text-fg-muted">{t('web.sub')}</p>
                </div>
                <Link href="/" className="btn-brand inline-flex min-h-11 items-center bg-primary px-5 font-semibold text-on-primary [--btn-hover:var(--pw-ink)] dark:[--btn-hover:#fff] dark:hover:text-[#14171A]">{t('web.cta')}</Link>
              </div>
            </div>
            <figure className="flex flex-col items-center justify-center gap-3 border-t-2 border-fg bg-white p-5 sm:border-l-2 sm:border-t-0">
              <div className="size-36" role="img" aria-label={t('qrAlt', { url: target })} dangerouslySetInnerHTML={{ __html: qr }} />
              <figcaption className="max-w-[16ch] text-center font-mono text-[0.6875rem] leading-snug text-[#4E5661]">{t('qr')}</figcaption>
            </figure>
          </div>
          <p className="mt-3 font-mono text-xs text-fg-muted">{t('statusNote')}</p>
        </div>
        <div className="mx-auto w-[64vw] max-w-[288px] lg:w-full lg:pt-6">
          <PhoneFrame src="/app/home.webp" alt={t('phoneAlt')} top="#FFFFFF" sizes="(min-width: 1024px) 288px, 64vw" priority />
        </div>
      </section>

      <section aria-labelledby="ct-h" className="grid grid-cols-[minmax(0,1fr)] gap-10 border-t-2 border-fg pt-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <div>
          <h2 id="ct-h" className="font-display text-[2.25rem] font-extrabold leading-[1.02] text-fg lg:text-[3rem]">{t('contact.title')}</h2>
          <p className="mt-4 max-w-[40ch] leading-relaxed text-fg-muted">{t('contact.lead')}</p>
          <dl className="mt-8 divide-y divide-border border-y border-border text-sm">
            <div className="flex justify-between gap-4 py-3"><dt className="text-fg-muted">{t('contact.mail')}</dt><dd><a className="link-rule font-mono text-fg" href={`mailto:${CONTACT}`}>{CONTACT}</a></dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-fg-muted">LinkedIn</dt><dd><a className="link-rule font-mono text-fg" href="https://www.linkedin.com/in/azizbicer" target="_blank" rel="noopener noreferrer">in/azizbicer ↗</a></dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-fg-muted">{t('contact.dev')}</dt><dd><a className="link-rule font-mono text-fg" href="/azizbicer">/azizbicer</a></dd></div>
          </dl>
        </div>
        <ContactForm copy={t.raw('contact.form') as ContactCopy} to={CONTACT} />
      </section>
    </div>
  );
}
