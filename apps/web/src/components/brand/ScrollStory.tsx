'use client';

import { useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { PhoneFrame } from './PhoneFrame';
import { PhoneDemo } from './PhoneDemo';
import { PHONE_DEMOS, demoKey } from './phoneDemos';

export interface Chapter {
  no: string;
  title: string;
  body: string;
  facts: string[];
  href: string;
  cta: string;
  img: string;
  alt: string;
  top: string;
}

/**
 * Feature story told by scrolling. Desktop: the phone stays pinned on the right while the chapters scroll
 * past on the left; when a chapter crosses the middle of the viewport its screen pushes in like a new page
 * of the app, and a scale on the left marks progress. Inside, each chapter's screen plays a short loop of
 * the real app (scroll, tap, next page; PhoneDemo + phoneDemos.ts). Phones: each chapter carries its own
 * phone, which plays while it is on screen (pinning a phone inside a phone helps nobody).
 */
export function ScrollStory({ chapters }: { chapters: Chapter[] }) {
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState(-1);
  const go = (i: number) => setActive((a) => { if (a !== i) setPrev(a); return i; });
  const refs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) go(Number((e.target as HTMLElement).dataset.i));
    }, { rootMargin: '-45% 0px -45% 0px' });
    refs.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 lg:grid-cols-[3.5rem_minmax(0,1fr)_18rem]">
      {/* progress scale: one tick per chapter, the active one long and orange */}
      <ol aria-hidden className="sticky top-32 hidden h-fit space-y-5 pt-2 lg:block">
        {chapters.map((c, i) => (
          <li key={c.no} className="flex items-center gap-2 font-mono text-xs">
            <span className={`h-[2px] transition-all duration-[var(--dur-2)] ease-[var(--ease-out)] ${i === active ? 'w-8 bg-primary' : 'w-4 bg-border'}`} />
            <span className={i === active ? 'text-fg' : 'text-fg-muted'}>{c.no}</span>
          </li>
        ))}
      </ol>
      <div>
        {chapters.map((c, i) => (
          <section
            key={c.no}
            data-i={i}
            ref={(el) => { refs.current[i] = el; }}
            aria-labelledby={`ch-${i}`}
            className="flex min-h-0 flex-col justify-center border-t border-border py-12 lg:min-h-[66vh] lg:border-t-0 lg:py-0"
          >
            <p className="font-mono text-sm text-primary">{c.no}</p>
            <h3 id={`ch-${i}`} className="mt-3 max-w-[18ch] font-display text-[2rem] font-extrabold leading-[1.05] text-fg lg:text-[2.75rem]">{c.title}</h3>
            <p className="mt-4 max-w-[50ch] text-lead leading-relaxed text-fg-muted">{c.body}</p>
            <ul className="mt-6 max-w-[52ch] divide-y divide-border border-y border-border">
              {c.facts.map((f) => (
                <li key={f} className="flex gap-3 py-2.5 text-[0.9375rem] text-fg">
                  <span aria-hidden className="mt-[0.55rem] h-px w-3 shrink-0 bg-primary" />
                  {f}
                </li>
              ))}
            </ul>
            <Link href={c.href} className="link-arrow mt-6 inline-flex w-fit items-baseline gap-2 font-semibold text-primary">
              <span className="link-rule">{c.cta}</span> <span className="arr" aria-hidden>→</span>
            </Link>
            <div className="mx-auto mt-10 w-[62vw] max-w-[280px] lg:hidden">
              <PhoneFrame src={c.img} alt={c.alt} top={c.top} sizes="62vw">
                {PHONE_DEMOS[demoKey(c.img)] && <PhoneDemo demo={PHONE_DEMOS[demoKey(c.img)]!} alt={c.alt} playing />}
              </PhoneFrame>
            </div>
          </section>
        ))}
      </div>
      {/* pinned phone (desktop) */}
      <div className="hidden lg:block">
        <div className="sticky top-[max(6rem,calc(50vh-19rem))]">
          <PhoneFrame src={chapters[0]!.img} alt="" top={chapters[active]!.top} sizes="288px">
            {chapters.map((c, i) => {
              const demo = PHONE_DEMOS[demoKey(c.img)];
              return (
                <div
                  key={c.no}
                  className="story-screen"
                  data-pos={i === active ? 'on' : i < active ? 'past' : 'next'}
                  // Scrolling back up: the page being left slides out on top, like the app's back gesture.
                  style={i === prev && prev > active ? { zIndex: 2 } : undefined}
                  aria-hidden={i !== active}
                >
                  {demo ? (
                    <PhoneDemo demo={demo} alt={c.alt} playing={i === active} load={Math.abs(i - active) <= 1} />
                  ) : (
                    <img src={c.img} alt={c.alt} className="absolute inset-0 h-full w-full object-cover object-top" />
                  )}
                </div>
              );
            })}
          </PhoneFrame>
          <p className="mt-4 text-center font-mono text-xs text-fg-muted">{chapters[active]!.no} · {chapters[active]!.title}</p>
        </div>
      </div>
    </div>
  );
}
