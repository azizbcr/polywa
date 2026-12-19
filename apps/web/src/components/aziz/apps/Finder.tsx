'use client';
import { useState } from 'react';
import { useDesk, useGoto } from '../context';
import { type Project, shown } from '../content';
import { FolderIcon } from '../Icons';
import { AshDemo } from './AshDemo';

/** Finder → Projects: every project is a folder; inside, problem → what I did → what changed. */
export default function Finder({ start }: { start?: string }) {
  const { c, open } = useDesk();
  const f = c.finder;
  const [group, setGroup] = useState<Project['group'] | 'all'>('all');
  const [sel, setSel] = useState<string | null>(start ?? null);
  const list = c.projects.filter((p) => group === 'all' || p.group === group);
  const p = c.projects.find((x) => x.id === sel);
  const groups = Object.keys(f.groups) as Project['group'][];
  useGoto('finder', (id) => { setGroup('all'); setSel(id); });

  return (
    <div className="ab-app ab-finder">
      <nav className="ab-side" aria-label={c.apps.finder}>
        <button type="button" aria-current={group === 'all' && !p ? 'true' : undefined} onClick={() => { setGroup('all'); setSel(null); }}>
          {c.apps.finder} <span>{c.projects.length}</span>
        </button>
        {groups.map((g) => (
          <button key={g} type="button" aria-current={group === g && !p ? 'true' : undefined} onClick={() => { setGroup(g); setSel(null); }}>
            {f.groups[g]} <span>{c.projects.filter((x) => x.group === g).length}</span>
          </button>
        ))}
      </nav>
      <div className="ab-finder-main">
        <div className="ab-path">
          {p ? (
            <>
              <button type="button" className="ab-crumb" onClick={() => setSel(null)}>← {f.back}</button>
              <span aria-hidden>/</span>
              <span>{p.name}</span>
            </>
          ) : (
            <span>{group === 'all' ? c.apps.finder : f.groups[group]} · {list.length} {f.items}</span>
          )}
        </div>
        {!p ? (
          <ul className="ab-folders">
            {list.map((x) => (
              <li key={x.id}>
                <button type="button" onClick={() => setSel(x.id)} onDoubleClick={() => setSel(x.id)}>
                  <FolderIcon />
                  <span className="ab-fname">{x.name}</span>
                  <span className="ab-fmeta">{x.tag}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <article className="ab-project" key={p.id}>
            <header>
              <p className="ab-kicker">{p.tag} · {p.when}</p>
              <h3>{p.name}</h3>
            </header>
            <ol className="ab-story">
              <li>
                <h4><span>01</span>{f.problem}</h4>
                <p>{p.problem}</p>
              </li>
              <li>
                <h4><span>02</span>{f.did}</h4>
                <ul>{p.did.map((d) => <li key={d}>{d}</li>)}</ul>
              </li>
              {p.changed.some(shown) && (
                <li>
                  <h4><span>03</span>{f.changed}</h4>
                  <ul>{p.changed.filter(shown).map((d) => <li key={d}>{d}</li>)}</ul>
                </li>
              )}
            </ol>
            {(p.demo || p.link) && (
              <div className="ab-row">
                {p.demo && <button type="button" className="ab-btn is-signal" onClick={(e) => open(p.demo!, e.currentTarget)}>{f.openDemo} →</button>}
                {p.link && <a className="ab-btn is-quiet" href={p.link} target="_blank" rel="noopener noreferrer">{f.visit} ↗</a>}
              </div>
            )}
            {p.id === 'ash' && <AshDemo />}
            {p.shots.length > 0 && (
              <section className="ab-shots" aria-label={f.shots}>
                <h4>{f.shots}</h4>
                <div className="ab-shot-row">
                  {p.shots.map((s) => <img key={s.src} src={s.src} alt={s.alt} loading="lazy" decoding="async" width={390} height={844} />)}
                </div>
              </section>
            )}
          </article>
        )}
      </div>
    </div>
  );
}
