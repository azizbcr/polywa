'use client';
import { useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { usePathname } from '@/i18n/navigation';
import { IconSearch } from './Icons';

/**
 * Phones: the magnifier in the top bar expands into a full-width search field over the header,
 * instead of jumping to another page. Escape, the close button or navigating closes it.
 * The parent header row must be `relative`.
 */
export function PhoneSearch({ label, placeholder, closeLabel }: { label: string; placeholder: string; closeLabel: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => button.current?.focus());
  };

  return (
    <>
      <button ref={button} type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-label={label} className="flex size-11 items-center justify-center rounded-sm text-fg-muted hover:bg-surface-muted hover:text-fg">
        <IconSearch className="size-5" />
      </button>
      {open && (
        <form
          action={`/${locale}/search`}
          method="get"
          role="search"
          onKeyDown={(e) => e.key === 'Escape' && close()}
          className="search-pop absolute inset-0 z-10 flex items-center gap-2 bg-surface px-4"
        >
          <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-sm border border-primary bg-bg px-3 ring-1 ring-primary">
            <IconSearch className="size-[18px] shrink-0 text-fg-muted" />
            <label htmlFor="phone-q" className="sr-only">{label}</label>
            <input ref={input} id="phone-q" name="q" type="search" autoComplete="off" enterKeyHint="search" placeholder={placeholder} className="h-full min-w-0 flex-1 bg-transparent text-base text-fg placeholder:text-fg-muted focus:outline-none" />
          </div>
          <button type="button" onClick={close} aria-label={closeLabel} className="flex size-11 shrink-0 items-center justify-center rounded-sm text-fg-muted hover:bg-surface-muted hover:text-fg">
            <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </form>
      )}
    </>
  );
}
