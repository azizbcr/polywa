import type { Metadata } from 'next';
import { IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google';
import localFont from 'next/font/local';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { publicEnv } from '@/lib/env';
import { AppShell } from '@/components/layout/AppShell';
import { pickMessages } from '@/components/i18n/ScopedMessages';
import { JsonLd } from '@/components/seo/JsonLd';
import '../globals.css';

// Type system (2026-12-19): Archivo (variable width + weight grotesque) for headings: semi-condensed for UI,
// expanded for brand headlines. IBM Plex Sans for reading (engineered, full Turkish coverage). IBM Plex Mono
// for values, units, standards and sample labels. All variable where available, so one file per family.
// Archivo (OFL, src/fonts/Archivo-OFL.txt), self-hosted as one file cut down from the Google variable font:
// weights 600-800 and widths 85-120 % only, Latin + Turkish characters. ~55 kB instead of ~176 kB for the two
// Google subsets, so preloading it costs little. Rebuild with fontTools
// (varLib.instancer + subset) if a heading needs another weight or width.
const display = localFont({
  src: '../../fonts/archivo-display.woff2',
  weight: '600 800',
  variable: '--font-display',
  display: 'swap',
  declarations: [{ prop: 'font-stretch', value: '85% 120%' }],
  fallback: ['Arial', 'sans-serif'],
});
const sans = IBM_Plex_Sans({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '600'], variable: '--font-sans', display: 'swap' });
// Mono is never the largest paint: load it without a preload so it does not compete with the text fonts.
const mono = IBM_Plex_Mono({ subsets: ['latin', 'latin-ext'], weight: ['400', '500'], variable: '--font-mono', display: 'swap', preload: false,
  // Plex Mono is 600 units wide like every monospace font, so a plain monospace fallback swaps without moving text.
  fallback: ['ui-monospace', 'Menlo', 'Consolas', 'monospace'], adjustFontFallback: false });


export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    metadataBase: new URL(publicEnv.siteUrl),
    title: { default: t('title'), template: `%s · Polywa` },
    description: t('description'),
    // Canonical and hreflang are set per page (lib/seo.ts); a layout-level value would point every page to the home page.
    openGraph: { siteName: 'Polywa', type: 'website', locale: locale === 'tr' ? 'tr_TR' : 'en_US' },
    twitter: { card: 'summary_large_image' },
  };
}

// Applies the saved theme before paint to avoid a flash of the wrong theme. Light is the default look (orange industrial redesign); the key was renamed so old 'dark' defaults reset.
const themeScript = `try{var t=localStorage.getItem('polywa-theme-v2');var d=t==='system'?matchMedia('(prefers-color-scheme: dark)').matches:t==='dark';document.documentElement.classList.toggle('dark',d)}catch(e){}`;

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'meta' });
  // Only the shell's namespaces go to every page; pages add theirs with <ScopedMessages>.
  const messages = await pickMessages([]);
  const site = publicEnv.siteUrl.replace(/\/$/, '');
  // Site-level structured data: what the site is and how to search it. No ratings, reviews or claims.
  const siteLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Polywa',
    url: `${site}/${locale}`,
    inLanguage: locale,
    description: t('description'),
    publisher: { '@type': 'Organization', name: 'Polywa', url: site },
    potentialAction: { '@type': 'SearchAction', target: `${site}/${locale}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
  };
  return (
    <html lang={locale} className={`${sans.variable} ${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <JsonLd data={siteLd} />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <NextIntlClientProvider messages={messages}>
          <AppShell>{children}</AppShell>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
