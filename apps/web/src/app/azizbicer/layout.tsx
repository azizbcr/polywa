import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { publicEnv } from '@/lib/env';
import './cv.css';

/**
 * aziz's personal site. Its own root layout: it does not share Polywa's shell, fonts or Tailwind build
 * (the only tie to Polywa is the signal-orange accent). Geist for UI and reading, Geist Mono for
 * labels, data and the terminal.
 */
const sans = Geist({ subsets: ['latin', 'latin-ext'], variable: '--ab-sans', display: 'swap' });
const mono = Geist_Mono({ subsets: ['latin', 'latin-ext'], variable: '--ab-mono', display: 'swap', preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.siteUrl),
  title: { default: 'Aziz Ahmet Biçer · Polimer Malzeme Mühendisi', template: '%s · Aziz Ahmet Biçer' },
  description: 'Laboratuvarda ölçüm yapan, sahada hat yöneten ve ihtiyaç duyduğu aracı kendi yazan bir malzeme mühendisi. Kalite Mühendisi @ Burpol, Polywa’nın geliştiricisi.',
  openGraph: { type: 'profile', siteName: 'Aziz Ahmet Biçer', images: [{ url: '/cv/og-desktop.jpg', width: 1200, height: 630, alt: 'Aziz Ahmet Biçer’in masaüstü: sferülit duvar kâğıdı, numune etiketi ve açık DSC Analyzer penceresi' }] },
  twitter: { card: 'summary_large_image', images: ['/cv/og-desktop.jpg'] },
  icons: { icon: '/cv/ab-icon.svg' },
};

export const viewport: Viewport = { themeColor: '#121417', viewportFit: 'cover' };

export default function CvLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={`${sans.variable} ${mono.variable}`}>
      <body className="ab-body">{children}</body>
    </html>
  );
}
