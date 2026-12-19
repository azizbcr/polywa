import type { Metadata } from 'next';
import Desktop from '@/components/cv/Desktop';
import { personJsonLd } from '@/components/cv/Classic';
import { CONTENT } from '@/components/cv/content';
import { publicEnv } from '@/lib/env';

export const metadata: Metadata = {
  alternates: { canonical: '/azizbicer' },
};

/**
 * /azizbicer: the desktop. The interactive part is client-only; for crawlers and no-JS visitors the
 * page also carries a short text summary and links to the classic (indexable) CV.
 */
export default function Page() {
  const c = CONTENT.tr;
  const site = publicEnv.siteUrl.replace(/\/$/, '');
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd(site, 'tr')).replace(/</g, '\\u003c') }} />
      <div className="ab-sr">
        <p>{c.name} — {c.role}. {c.thesis}</p>
        <a href="/azizbicer/klasik">{c.ui.classic}</a> · <a href="/azizbicer/classic">Classic view (English)</a>
      </div>
      <noscript>
        <p style={{ color: '#fff', padding: 24, position: 'relative', zIndex: 200 }}>
          {c.thesis} <a href="/azizbicer/klasik" style={{ color: '#f26b1d' }}>{c.ui.classic} →</a>
        </p>
      </noscript>
      <Desktop initialLang="tr" />
    </>
  );
}
