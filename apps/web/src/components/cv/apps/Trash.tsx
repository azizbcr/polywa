'use client';
import { useState } from 'react';
import { FolderGlyph } from '../icons';
import { Filled } from '../fill';
import type { AppProps } from '../types';

/** Easter egg: the bin holds "failed first specimens", each with what happened and the lesson (aziz fills them in). */
export default function Trash({ c }: AppProps) {
  const t = c.trash;
  const [inside, setInside] = useState(false);
  if (!inside) {
    return (
      <div className="ab-grid">
        <button type="button" className="ab-folder" onClick={() => setInside(true)} onDoubleClick={() => setInside(true)}>
          <FolderGlyph accent="#b9b3a8" />
          <b>{t.folder}</b>
          <span>{t.files.length}</span>
        </button>
      </div>
    );
  }
  return (
    <div className="ab-pad">
      <div className="ab-crumbs"><button type="button" onClick={() => setInside(false)}>{c.apps.trash}</button><span aria-hidden>›</span><span>{t.folder}</span></div>
      <p className="ab-lead">{t.intro}</p>
      {t.files.map((f) => (
        <section key={f.file} style={{ borderTop: '1px solid var(--ab-line)', padding: '10px 0' }}>
          <p className="ab-mono" style={{ margin: '0 0 4px', fontSize: 12.5 }}>{f.file}</p>
          <p style={{ margin: 0, fontSize: 13.5 }}><b>{t.whatLabel}:</b> <Filled text={f.what} /></p>
          <p style={{ margin: '2px 0 0', fontSize: 13.5 }}><b>{t.lessonLabel}:</b> <Filled text={f.lesson} /></p>
        </section>
      ))}
    </div>
  );
}
