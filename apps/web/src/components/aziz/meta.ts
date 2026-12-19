import type { Metadata } from 'next';
import { publicEnv } from '@/lib/env';
import { COPY, CONTACT, type Lang } from './content';

const site = () => publicEnv.siteUrl.replace(/\/$/, '');

export function azizMeta(lang: Lang, path: string, classic: boolean): Metadata {
  const c = COPY[lang];
  const title = classic ? `${c.name} · ${c.role} · CV` : `${c.name} · ${c.role}`;
  return {
    metadataBase: new URL(publicEnv.siteUrl),
    title,
    description: `${c.thesis} ${c.now}.`,
    alternates: {
      canonical: path,
      languages: classic ? { tr: '/azizbicer/klasik', en: '/azizbicer/classic' } : undefined,
    },
    authors: [{ name: c.name, url: `${site()}/azizbicer` }],
    openGraph: {
      type: 'profile',
      title,
      description: c.thesis,
      url: path,
      locale: lang === 'tr' ? 'tr_TR' : 'en_US',
      images: [{ url: '/azizbicer/og.jpg', width: 1200, height: 630, alt: lang === 'tr' ? 'Aziz Ahmet Biçer’in masaüstü: sferülit duvar kâğıdı, numune etiketi ve DSC Analyzer penceresi' : 'Aziz Ahmet Biçer’s desktop: spherulite wallpaper, sample label and the DSC Analyzer window' }],
    },
    twitter: { card: 'summary_large_image', title, description: c.thesis, images: ['/azizbicer/og.jpg'] },
    other: { 'theme-color': '#151412' },
  };
}

export function personLd(lang: Lang) {
  const c = COPY[lang];
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: c.name,
    jobTitle: c.role,
    description: c.thesis,
    url: `${site()}/azizbicer`,
    email: `mailto:${CONTACT.email}`,
    worksFor: { '@type': 'Organization', name: 'Burpol Polimer Plastik San. Tic. A.Ş.' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: lang === 'tr' ? 'Bursa Teknik Üniversitesi' : 'Bursa Technical University' },
    address: { '@type': 'PostalAddress', addressLocality: 'Bursa', addressCountry: 'TR' },
    sameAs: [CONTACT.linkedin, CONTACT.medium],
  };
}
