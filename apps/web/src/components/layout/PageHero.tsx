import type { ReactNode } from 'react';
import { photoUrl, type PhotoKey } from '@polywa/content';

/** Section opener for index pages: a dark photo band with the page title and lead, in both themes. */
export function PageHero({ photo, title, lead, position = '50% 50%' }: { photo: PhotoKey; title: ReactNode; lead?: ReactNode; position?: string }) {
  return (
    <header className="relative overflow-hidden rounded-2xl border border-white/10 bg-navy text-white">
      <img
        src={photoUrl(photo, 1600)}
        srcSet={[800, 1200, 1600, 2400].map((w) => `${photoUrl(photo, w)} ${w}w`).join(', ')}
        sizes="(min-width: 1200px) 1150px, 100vw"
        alt=""
        fetchPriority="high"
        style={{ objectPosition: position }}
        className="absolute inset-0 size-full object-cover opacity-70"
      />
      <span aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgb(14_19_26/0.94)_0%,rgb(14_19_26/0.8)_45%,rgb(14_19_26/0.3))] max-sm:bg-[linear-gradient(180deg,rgb(14_19_26/0.55),rgb(14_19_26/0.92))]" />
      <div className="relative flex min-h-[12.5rem] max-w-3xl flex-col justify-end px-5 py-7 sm:min-h-[15rem] sm:px-8 sm:py-9">
        <h1 className="font-display text-[2rem] font-bold leading-tight sm:text-[2.6rem]">{title}</h1>
        {lead && <p className="mt-2 max-w-[60ch] text-[17px] leading-relaxed text-[#C9D4E1]">{lead}</p>}
      </div>
    </header>
  );
}
