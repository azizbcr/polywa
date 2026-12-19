import type { Metadata } from 'next';
import { Classic, personJsonLd } from '@/components/cv/Classic';
import { CONTENT } from '@/components/cv/content';
import { publicEnv } from '@/lib/env';

const c = CONTENT.tr;

export const metadata: Metadata = {
  title: { absolute: `${c.name} · ${c.role}` },
  description: c.thesis,
  alternates: { canonical: '/azizbicer/klasik', languages: { tr: '/azizbicer/klasik', en: '/azizbicer/classic' } },
};

/** Classic one-page CV (tr). Server-rendered and indexable. */
export default function Page() {
  const site = publicEnv.siteUrl.replace(/\/$/, '');
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd(site, 'tr')).replace(/</g, '\\u003c') }} />
      <Classic lang="tr" />
    </>
  );
}
