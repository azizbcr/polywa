import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { publicEnv } from '@/lib/env';
import { AppShell } from '@/components/layout/AppShell';
import '../globals.css';

// Inter for reading (screen-first, full Turkish coverage); Space Grotesk for headings: a geometric
// grotesque with engineered details that sets the technical tone; JetBrains Mono for values and units.
const sans = Inter({ subsets: ['latin', 'latin-ext'], variable: '--font-sans', display: 'swap' });
const display = Space_Grotesk({ subsets: ['latin', 'latin-ext'], variable: '--font-display', display: 'swap' });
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
  };
}

// Applies the saved theme before paint to avoid a flash of the wrong theme. Dark is the default look.
const themeScript = `try{var t=localStorage.getItem('polywa-theme');var d=t==='system'?matchMedia('(prefers-color-scheme: dark)').matches:t!=='light';document.documentElement.classList.toggle('dark',d)}catch(e){}`;

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <html lang={locale} className={`dark ${sans.variable} ${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <NextIntlClientProvider>
          <AppShell>{children}</AppShell>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
