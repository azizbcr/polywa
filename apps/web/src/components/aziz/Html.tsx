import { Archivo, IBM_Plex_Mono, Inter } from 'next/font/google';
import type { Lang } from './content';
import './desk.css';

// Inter stands in for the Mac system font on Windows and Android (Macs and iPhones use their own SF Pro first).
// Archivo stays for the classic CV page headings, Plex Mono for values and the terminal.
const display = Archivo({ subsets: ['latin', 'latin-ext'], axes: ['wdth'], variable: '--ab-display', display: 'swap', preload: false });
const sans = Inter({ subsets: ['latin', 'latin-ext'], variable: '--ab-sans', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin', 'latin-ext'], weight: ['400', '500'], variable: '--ab-mono', display: 'swap', preload: false });

/** The <html> of /azizbicer: a separate root from the Polywa app shell (no nav, no Tailwind, no i18n bundle). */
export function AzizHtml({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang} className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
