'use client';
import { useState } from 'react';
import { FolderGlyph } from '../icons';
import { Filled } from '../fill';
import type { AppProps } from '../types';

/**
 * Finder-like Projects window: every project is a folder; inside, problem → what I did → what changed,
 * then screenshots (real ones only, missing ones are labelled empty frames).
 */
export default function Projects({ c, lang, compact }: AppProps) {
  const [sel, setSel] = useState<string | null>(null);
  const p = c.projects.find((x) => x.id === sel) ?? null;
  const L = lang === 'tr'
    ? { all: 'Tüm projeler', places: 'Klasörler', problem: 'PROBLEM', did: 'NE YAPTIM', changed: 'NE DEĞİŞTİ', shots: 'Ekran görüntüleri', items: 'öğe' }
    : { all: 'All projects', places: 'Folders', problem: 'PROBLEM', did: 'WHAT I DID', changed: 'WHAT CHANGED', shots: 'Screenshots', items: 'items' };

  return (
    <div className="ab-finder">
      <nav className="ab-side" aria-label={L.places}>
        <p>{L.places}</p>
        <button type="button" aria-current={sel === null} onClick={() => setSel(null)}>
          <svg viewBox="0 0 16 16"><path d="M1.5 4.5a1 1 0 0 1 1-1h3.5l1.5 1.5h6a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" /></svg>
          {L.all}
        </button>
        {c.projects.map((x) => (
          <button key={x.id} type="button" aria-current={sel === x.id} onClick={() => setSel(x.id)}>
            <svg viewBox="0 0 16 16"><rect x="2" y="4" width="12" height="9" rx="1" fill="none" stroke="currentColor" /><rect x="9" y="7" width="4" height="3" fill="#f26b1d" /></svg>
            {x.name}
          </button>
        ))}
      </nav>

      {!p ? (
        <div>
          <p className="ab-pad ab-kicker" style={{ paddingBottom: 0 }}>{c.projects.length} {L.items}</p>
          <div className="ab-grid">
            {c.projects.map((x) => (
              <button key={x.id} type="button" className="ab-folder" onClick={() => setSel(x.id)} onDoubleClick={() => setSel(x.id)}>
                <FolderGlyph accent={x.id === 'polywa' ? '#f26b1d' : x.id === 'tubitak' ? '#8dbbdd' : '#f26b1d'} />
                <b>{x.name}</b>
                <span>{x.kind}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <article className="ab-pad" aria-labelledby={`pj-${p.id}`}>
          <div className="ab-crumbs">
            <button type="button" onClick={() => setSel(null)}>{L.all}</button>
            <span aria-hidden>›</span>
            <span>{p.name}</span>
          </div>
          <p className="ab-kicker">{p.kind} · {p.when}</p>
          <h2 id={`pj-${p.id}`} className="ab-h2">{p.name}</h2>
          <ul className="ab-chips" style={{ marginTop: 10 }}>
            {p.tags.map((t) => <li key={t}>{t}</li>)}
          </ul>
          <div className="ab-pcs">
            <section>
              <h4>01<i>{L.problem}</i></h4>
              <p>{p.problem}</p>
            </section>
            <section>
              <h4>02<i>{L.did}</i></h4>
              <ul className="ab-list">{p.did.map((d) => <li key={d}>{d}</li>)}</ul>
            </section>
            <section>
              <h4>03<i>{L.changed}</i></h4>
              <ul className="ab-list">{p.changed.map((d) => <li key={d}><Filled text={d} /></li>)}</ul>
            </section>
          </div>
          <h3 className="ab-h3">{L.shots}</h3>
          <div className="ab-shots" style={compact ? { gridAutoColumns: 'minmax(150px, 46%)' } : undefined}>
            {p.shots.map((s) => (
              <figure key={s.caption} className="ab-shot">
                {s.src ? (
                  // eslint-disable-next-line @next/next/no-img-element -- small local webp, sized by the column
                  <img src={s.src} alt={s.caption} width={780} height={1688} loading="lazy" decoding="async" />
                ) : (
                  <div className="ab-shot-empty"><Filled text={s.caption} /></div>
                )}
                {s.src && <figcaption>{s.caption}</figcaption>}
              </figure>
            ))}
          </div>
          {p.link && (
            <p style={{ marginTop: 16 }}>
              <a className="ab-btn" href={p.link.href} target="_blank" rel="noopener noreferrer">{p.link.label} ↗</a>
            </p>
          )}
        </article>
      )}
    </div>
  );
}
