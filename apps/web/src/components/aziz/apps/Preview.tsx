'use client';
import { useState } from 'react';
import { CONTACT } from '../content';
import { useDesk } from '../context';

/** Preview → the CV. Page images (every browser shows them, phones included) plus the real PDF. */
export default function Preview() {
  const { c, lang, downloadCv } = useDesk();
  const p = c.preview;
  const pages = CONTACT.pages[lang];
  const [zoom, setZoom] = useState(1);
  return (
    <div className="ab-app ab-preview">
      <div className="ab-toolbar">
        <span className="ab-sub">{pages.length} {p.page.toLowerCase()}</span>
        <div className="ab-row">
          <button type="button" className="ab-btn is-quiet" aria-label="−" onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))}>−</button>
          <button type="button" className="ab-btn is-quiet" aria-label="+" onClick={() => setZoom((z) => Math.min(1.8, z + 0.2))}>+</button>
          <a className="ab-btn is-quiet" href={CONTACT.pdf[lang]} target="_blank" rel="noopener noreferrer">{p.open} ↗</a>
          <button type="button" className="ab-btn is-signal" onClick={downloadCv}>{p.download}</button>
        </div>
      </div>
      <div className="ab-pages" style={{ ['--zoom' as string]: zoom }}>
        {pages.map((src, i) => (
          <img key={src} src={src} alt={`${c.apps.preview} · ${p.page} ${i + 1}`} loading={i ? 'lazy' : 'eager'} decoding="async" width={910} height={1287} />
        ))}
      </div>
    </div>
  );
}
