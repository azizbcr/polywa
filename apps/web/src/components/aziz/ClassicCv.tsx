'use client';
import { useState } from 'react';
import { COPY, type Lang } from './content';
import { CvDialog } from './CvDialog';

export function ClassicCv({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const c = COPY[lang];
  return (
    <>
      <button type="button" className="ab-btn is-signal" onClick={() => setOpen(true)}>{c.classic.download}</button>
      {open && <CvDialog c={c} lang={lang} onClose={() => setOpen(false)} />}
    </>
  );
}
