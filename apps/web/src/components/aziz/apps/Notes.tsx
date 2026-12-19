'use client';
import { useState } from 'react';
import { CONTACT } from '../content';
import { useDesk, useGoto } from '../context';

/** Notes → Medium articles (real feed, titles and opening lines quoted) and short technical notes. */
export default function Notes() {
  const { c } = useDesk();
  const u = c.notesUi;
  const items = [
    ...c.articles.map((a, i) => ({ key: `a${i}`, kind: 'medium' as const, title: a.title, sub: a.date })),
    ...c.notes.map((n, i) => ({ key: `n${i}`, kind: 'tech' as const, title: n.title, sub: u.tech })),
  ];
  const [sel, setSel] = useState(items[0]!.key);
  useGoto('notes', (k) => { if (items.some((x) => x.key === k)) setSel(k); });
  const a = sel.startsWith('a') ? c.articles[Number(sel.slice(1))] : null;
  const n = sel.startsWith('n') ? c.notes[Number(sel.slice(1))] : null;

  return (
    <div className="ab-app ab-notes">
      <nav className="ab-notes-list" aria-label={c.apps.notes}>
        {(['medium', 'tech'] as const).map((k) => (
          <div key={k}>
            <h3>{k === 'medium' ? u.medium : u.tech}</h3>
            <ul>
              {items.filter((x) => x.kind === k).map((x) => (
                <li key={x.key}>
                  <button type="button" aria-current={sel === x.key ? 'true' : undefined} onClick={() => setSel(x.key)}>
                    <b>{x.title}</b>
                    <span>{x.sub}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <a className="ab-notes-more" href={CONTACT.medium} target="_blank" rel="noopener noreferrer">medium.com/@azizbicer1 ↗</a>
      </nav>
      <article className="ab-note" key={sel}>
        {a && (
          <>
            <p className="ab-kicker">Medium · {u.published} {a.date}</p>
            <h3>{a.title}</h3>
            {a.lead && <blockquote>{a.lead}</blockquote>}
            {a.heads.length > 0 && (
              <>
                <h4>{u.contents}</h4>
                <ol>{a.heads.map((h) => <li key={h}>{h}</li>)}</ol>
              </>
            )}
            <a className="ab-btn is-signal" href={a.url} target="_blank" rel="noopener noreferrer">{u.read} ↗</a>
          </>
        )}
        {n && (
          <>
            <p className="ab-kicker">{u.tech}</p>
            <h3>{n.title}</h3>
            {n.body.map((p) => <p key={p}>{p}</p>)}
            <p className="ab-source">
              {n.sources.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">{s.label} ↗</a>)}
            </p>
          </>
        )}
      </article>
    </div>
  );
}
