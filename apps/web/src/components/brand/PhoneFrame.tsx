import Image from 'next/image';
import type { ReactNode } from 'react';

/**
 * A phone drawn in CSS around a real screenshot of the Polywa app (Flutter build, captured at 390×844 pt,
 * 2x; files in public/app/). No image of a device: the bezel, island and status bar are markup, so the
 * frame stays crisp at any size and follows the theme. `children`, when given, replace the screenshot
 * (the scroll story puts a live PhoneDemo there). `top` is the colour of the app bar so the
 * status bar blends into it, like on a real phone.
 */
export function PhoneFrame({ src, alt, top = '#B94207', time = '07:40', priority = false, sizes = '(min-width: 1024px) 320px, 70vw', className = '', children }: {
  src: string;
  alt: string;
  top?: string;
  time?: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
  children?: ReactNode;
}) {
  const light = top.toLowerCase() === '#ffffff' || top.toLowerCase() === '#f3f4f6';
  return (
    <div className={`relative aspect-[390/884] rounded-[3rem] bg-[#0B0C0E] p-[3.2%] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.55),inset_0_0_0_1.5px_rgb(255_255_255/0.08)] ${className}`}>
      <div className="relative h-full overflow-hidden rounded-[2.6rem] bg-white">
        {/* Status bar: the app bar's colour, clock, island. */}
        <div className={`absolute inset-x-0 top-0 z-10 flex h-[4.6%] items-end justify-between px-[9%] pb-[0.6%] font-sans text-[clamp(8px,1.1vw,12px)] font-semibold ${light ? 'text-[#14171A]' : 'text-white'}`} style={{ background: top }}>
          <span>{time}</span>
          <span aria-hidden className="flex items-center gap-1">
            <svg viewBox="0 0 18 12" className="h-[0.8em]" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="0.6" /><rect x="5" y="5.5" width="3" height="6.5" rx="0.6" /><rect x="10" y="3" width="3" height="9" rx="0.6" /><rect x="15" y="0" width="3" height="12" rx="0.6" /></svg>
            <svg viewBox="0 0 26 12" className="h-[0.8em]" fill="none" stroke="currentColor"><rect x="0.5" y="0.5" width="22" height="11" rx="3" /><rect x="2.5" y="2.5" width="15" height="7" rx="1.5" fill="currentColor" stroke="none" /><path d="M24.5 4v4" strokeWidth="1.5" strokeLinecap="round" /></svg>
          </span>
        </div>
        <div aria-hidden className="absolute left-1/2 top-[1.1%] z-20 h-[3.3%] w-[30%] -translate-x-1/2 rounded-full bg-[#0B0C0E]" />
        <div className="absolute inset-x-0 bottom-0 top-[4.6%]">
          {children ?? <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover object-top" />}
        </div>
      </div>
    </div>
  );
}
