'use client';
import { useState } from 'react';
import { LINKS } from '../content';
import type { AppProps } from '../types';

/**
 * Preview = the CV. Pages are shown as images of the same PDF (works on every phone browser);
 * Download asks for a name first and logs it through /api/cv-download, then downloads whatever the
 * API answers, so a missing backend never blocks the visitor.
 */
export default function Preview({ c, lang }: AppProps) {
  const p = c.preview;
  const pages = LINKS.pages[lang];
  const [cur, setCur] = useState(0);
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);

  const download = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      await fetch('/api/cv-download', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: f.get('name'), company: f.get('company'), lang }) });
    } catch { /* logging is best-effort */ }
    const a = document.createElement('a');
    a.href = LINKS.pdf[lang];
    a.download = '';
    a.click();
    setBusy(false);
    setAsk(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
      <div className="ab-toolbar">
        <span className="ab-mono">{p.page} {cur + 1} / {pages.length}</span>
        <span style={{ flex: 1 }} />
        <a className="ab-btn is-ghost" href={LINKS.pdf[lang]} target="_blank" rel="noopener noreferrer">PDF ↗</a>
        <button type="button" className="ab-btn" onClick={() => setAsk(true)}>{p.download}</button>
      </div>
      <div className="ab-preview" style={{ flex: 1, minHeight: 0 }}>
        <nav className="ab-thumbs" aria-label={p.page}>
          {pages.map((src, i) => (
            <button key={src} type="button" aria-current={cur === i} onClick={() => { setCur(i); document.getElementById(`ab-pg-${i}`)?.scrollIntoView({ behavior: 'smooth' }); }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static page image */}
              <img src={src} alt={`${p.page} ${i + 1}`} loading="lazy" width={110} height={156} />
            </button>
          ))}
        </nav>
        <div className="ab-pages" tabIndex={0} role="region" aria-label="CV">
          {pages.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- static page image
            <img key={src} id={`ab-pg-${i}`} src={src} alt={`CV · ${p.page} ${i + 1}`} loading={i ? 'lazy' : 'eager'} width={909} height={1286} />
          ))}
        </div>
      </div>
      {ask && (
        <div className="ab-dialog" role="dialog" aria-modal="true" aria-labelledby="ab-dl-h">
          <form onSubmit={download}>
            <h2 id="ab-dl-h" className="ab-h2" style={{ fontSize: 18 }}>{p.dlTitle}</h2>
            <p className="ab-small" style={{ margin: 0 }}>{p.dlIntro}</p>
            <label className="ab-field">{p.dlName}<input name="name" required minLength={2} maxLength={120} autoComplete="name" autoFocus /></label>
            <label className="ab-field">{p.dlCompany}<input name="company" maxLength={160} autoComplete="organization" /></label>
            <p className="ab-small" style={{ margin: 0 }}>{p.dlKvkk}</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="ab-btn is-ghost" onClick={() => setAsk(false)}>{p.dlCancel}</button>
              <button type="submit" className="ab-btn" disabled={busy}>{busy ? p.dlBusy : p.dlGo}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
