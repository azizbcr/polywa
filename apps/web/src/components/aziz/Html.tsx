import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google';
import type { Lang } from './content';
import './desk.css';

// Same families as Polywa (a quiet family link), loaded under the personal site's own variable names.
const display = Archivo({ subsets: ['latin', 'latin-ext'], axes: ['wdth'], variable: '--ab-display', display: 'swap' });
const sans = IBM_Plex_Sans({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '600'], variable: '--ab-sans', display: 'swap', preload: false });
const mono = IBM_Plex_Mono({ subsets: ['latin', 'latin-ext'], weight: ['400', '500'], variable: '--ab-mono', display: 'swap', preload: false });

/** The <html> of /azizbicer: a separate root from the Polywa app shell (no nav, no Tailwind, no i18n bundle). */
export function AzizHtml({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang} className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
