'use client';
import { useState } from 'react';
import { LINKS } from '../content';
import { Filled } from '../fill';
import type { AppProps } from '../types';

/** Notes = Medium articles + short technical notes, all from facts in the CV. */
export default function Notes({ c }: AppProps) {
  const n = c.notes;
  const [sel, setSel] = useState(-1); // -1 = Medium
  const note = sel >= 0 ? n.items[sel] : null;
  return (
    <div className="ab-notes">
      <nav className="ab-notes-list" aria-label={c.apps.notes}>
        <button type="button" aria-current={sel === -1} onClick={() => setSel(-1)}><b>{n.mediumTitle}</b><span>medium.com/@azizbicer1</span></button>
        {n.items.map((it, i) => (
          <button key={it.title} type="button" aria-current={sel === i} onClick={() => setSel(i)}><b>{it.title}</b><span>{it.date}</span></button>
        ))}
      </nav>
      <article className="ab-note-body">
        {note ? (
          <>
            <p className="ab-kicker">{note.date}</p>
            <h2 className="ab-h2">{note.title}</h2>
            <ul className="ab-list" style={{ marginTop: 12 }}>{note.body.map((b) => <li key={b}>{b}</li>)}</ul>
          </>
        ) : (
          <>
            <h2 className="ab-h2">{n.mediumTitle}</h2>
            <p className="ab-lead">{n.mediumIntro}</p>
            <ol className="ab-list">{n.posts.map((p, i) => <li key={i}><Filled text={p} /></li>)}</ol>
            <p style={{ marginTop: 16 }}><a className="ab-btn" href={LINKS.medium} target="_blank" rel="noopener noreferrer">Medium ↗</a></p>
          </>
        )}
      </article>
    </div>
  );
}
