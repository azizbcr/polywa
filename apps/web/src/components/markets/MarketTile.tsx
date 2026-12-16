import { MARKET_PHOTOS, photoUrl } from '@polywa/content';
import { Link } from '@/i18n/navigation';

/** Photo tile for an application area: stock photo, ink gradient, name and polymer count. */
export function MarketTile({ slug, name, count, blurb, badge, large = false }: { slug: string; name: string; count: string; blurb?: string; badge?: string; large?: boolean }) {
  return (
    <Link
      href={`/markets/${slug}`}
      className={`group relative flex h-full overflow-hidden rounded-sm border border-white/10 bg-navy text-white ${large ? 'min-h-[15rem] lg:min-h-[18rem]' : 'min-h-[11rem] lg:min-h-[13rem]'}`}
    >
      <img src={photoUrl(MARKET_PHOTOS[slug as keyof typeof MARKET_PHOTOS], large ? 1200 : 700)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
      <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(22_25_29/0.05)_20%,rgb(22_25_29/0.92))]" />
      <span aria-hidden className="absolute inset-0 bg-ink/0 transition-colors group-hover:bg-ink/25" />
      {badge && (
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-sm border border-white/15 bg-[#16191D]/80 px-2.5 py-1 text-xs font-medium text-white/90 backdrop-blur">
          <span aria-hidden className="size-1.5 rounded-full bg-teal" />
          {badge}
        </span>
      )}
      <span className="relative mt-auto block p-4 lg:p-5">
        <span className="block font-display text-lg font-semibold leading-tight lg:text-xl">{name}</span>
        {blurb && <span className="mt-1 block max-w-[40ch] text-sm leading-snug text-white/75">{blurb}</span>}
        <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-teal">
          {count}
          <svg aria-hidden viewBox="0 0 24 24" className="size-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </span>
      </span>
    </Link>
  );
}
