import type { Metadata } from 'next';
import { Classic, personJsonLd } from '@/components/cv/Classic';
import { CONTENT } from '@/components/cv/content';
import { publicEnv } from '@/lib/env';

const c = CONTENT.en;

export const metadata: Metadata = {
  title: { absolute: `${c.name} · ${c.role}` },
  description: c.thesis,
  alternates: { canonical: '/azizbicer/classic', languages: { tr: '/azizbicer/klasik', en: '/azizbicer/classic' } },
};

/** Classic one-page CV (en). Server-rendered and indexable. */
export default function Page() {
  const site = publicEnv.siteUrl.replace(/\/$/, '');
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd(site, 'en')).replace(/</g, '\\u003c') }} />
      <Classic lang="en" />
    </>
  );
}
