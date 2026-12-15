import type { ReactNode } from 'react';
import { photoUrl, type PhotoKey } from '@polywa/content';
import { Link } from '@/i18n/navigation';

/**
 * Section opener for index pages: a full-bleed dark photo banner (corporate inner-page style) with the title,
 * a short orange rule and the lead. Must be the first thing on the page: it pulls up under the menu strip.
 */
export function PageHero({ photo, title, lead, position = '50% 50%', back }: { photo: PhotoKey; title: ReactNode; lead?: ReactNode; position?: string; back?: { href: string; label: string } }) {
  return (
    <header className="relative -mt-5 mx-[calc(50%-50vw)] mb-10 overflow-hidden bg-navy text-white lg:-mt-10 lg:mb-14">
      <img
        src={photoUrl(photo, 1600)}
        srcSet={[800, 1200, 1600, 2400].map((w) => `${photoUrl(photo, w)} ${w}w`).join(', ')}
        sizes="100vw"
        alt=""
        fetchPriority="high"
        style={{ objectPosition: position }}
        className="absolute inset-0 size-full object-cover"
      />
      <span aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgb(22_25_29/0.92)_0%,rgb(22_25_29/0.78)_45%,rgb(22_25_29/0.45))] max-sm:bg-[rgb(22_25_29/0.8)]" />
      <div className="relative mx-auto flex min-h-[14rem] max-w-6xl flex-col justify-center px-4 py-10 sm:min-h-[18rem] lg:px-8 lg:py-14">
        {back && (
          <Link href={back.href} className="mb-4 w-fit text-sm font-semibold text-teal hover:underline">← {back.label}</Link>
        )}
        <h1 className="max-w-[22ch] font-display text-[2.4rem] font-bold leading-[1.02] sm:text-[3.4rem]">{title}</h1>
        <span aria-hidden className="mt-4 block h-1 w-16 bg-orange" />
        {lead && <p className="mt-4 max-w-[60ch] text-[17px] leading-relaxed text-white/85">{lead}</p>}
      </div>
    </header>
  );
}
