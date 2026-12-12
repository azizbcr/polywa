import type { Metadata } from 'next';
import { Barlow, Barlow_Condensed, JetBrains_Mono } from 'next/font/google';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { publicEnv } from '@/lib/env';
import { AppShell } from '@/components/layout/AppShell';
import { JsonLd } from '@/components/seo/JsonLd';
import '../globals.css';

// Barlow for reading (industrial grotesque, full Turkish coverage); Barlow Condensed heavy for headings
// in the orange industrial look; JetBrains Mono for values and units.
const sans = Barlow({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '600', '700'], variable: '--font-sans', display: 'swap' });
const display = Barlow_Condensed({ subsets: ['latin', 'latin-ext'], weight: ['600', '700', '800'], variable: '--font-display', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin', 'latin-ext'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' });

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
        <NextIntlClientProvider>
          <AppShell>{children}</AppShell>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
