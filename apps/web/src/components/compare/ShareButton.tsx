'use client';
import { useState } from 'react';
import { useTranslations } from 'next-intl';

/** Shares the current comparison URL: native share sheet on phones, clipboard elsewhere. */
export function ShareButton({ title }: { title: string }) {
  const t = useTranslations('compare');
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Share sheet dismissed or clipboard blocked: nothing to do.
    }
  };
  return (
    <button type="button" onClick={share} className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-sm font-semibold text-fg hover:border-primary hover:text-primary" aria-live="polite">
      {copied ? t('linkCopied') : t('share')}
    </button>
  );
}
