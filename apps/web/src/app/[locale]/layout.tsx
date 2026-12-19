import type { Metadata } from 'next';
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { publicEnv } from '@/lib/env';
import { AppShell } from '@/components/layout/AppShell';
import { JsonLd } from '@/components/seo/JsonLd';
import '../globals.css';

// Type system (2026-12-19): Archivo (variable width + weight grotesque) for headings: semi-condensed for UI,
// expanded for brand headlines. IBM Plex Sans for reading (engineered, full Turkish coverage). IBM Plex Mono
// for values, units, standards and sample labels. All variable where available, so one file per family.
const display = Archivo({ subsets: ['latin', 'latin-ext'], axes: ['wdth'], variable: '--font-display', display: 'swap' });
const sans = IBM_Plex_Sans({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '600'], variable: '--font-sans', display: 'swap' });
// Mono is never the largest paint: load it without a preload so it does not compete with the text fonts.
const mono = IBM_Plex_Mono({ subsets: ['latin', 'latin-ext'], weight: ['400', '500'], variable: '--font-mono', display: 'swap', preload: false });

/**
 * Namespaces that client components read (grep `useTranslations` in 'use client' files). Only these are
 * serialised into every page for the browser; sending the whole catalogue (~2,000 strings) made each
 * HTML document several hundred kB. Add a namespace here when a client component starts using it.
 */
const CLIENT_NAMESPACES = ['common', 'errors', 'basis', 'units', 'calc', 'compare', 'formulations', 'polymers', 'auth', 'admin', 'search', 'recommend', 'qcForm', 'materials', 'glossary', 'content'] as const;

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
  const all = await getMessages();
  const messages = Object.fromEntries(CLIENT_NAMESPACES.filter((n) => n in all).map((n) => [n, all[n]]));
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
