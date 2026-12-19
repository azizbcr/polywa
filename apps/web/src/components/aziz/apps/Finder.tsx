'use client';
import { useState } from 'react';
import { useDesk } from '../context';
import type { Project } from '../content';
import { AshDemo } from './AshDemo';

function Folder({ open }: { open?: boolean }) {
  return (
    <svg viewBox="0 0 64 50" aria-hidden className="ab-folder">
      <path d="M2 7a4 4 0 0 1 4-4h17l5 5h30a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="#b8925a" />
      <path d={open ? 'M6 18h56l-4 26a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z' : 'M2 15h60v29a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z'} fill="#d4b27c" />
      <rect x="10" y="24" width="20" height="10" rx="1.5" fill="#f4efe5" />
      <path d="M13 28h14M13 31h9" stroke="#1c1b18" strokeWidth="1.2" />
    </svg>
  );
}

/** Finder → Projects: every project is a folder; inside, problem → what I did → what changed. */
export default function Finder({ start }: { start?: string }) {
  const { c, open } = useDesk();
  const f = c.finder;
  const [group, setGroup] = useState<Project['group'] | 'all'>('all');
  const [sel, setSel] = useState<string | null>(start ?? null);
  const list = c.projects.filter((p) => group === 'all' || p.group === group);
  const p = c.projects.find((x) => x.id === sel);
  const groups = Object.keys(f.groups) as Project['group'][];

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
                  <Folder />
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
              <li>
                <h4><span>03</span>{f.changed}</h4>
                <ul>{p.changed.map((d) => <li key={d} className={d.includes('[DOLDURULACAK]') ? 'is-todo' : undefined}>{d}</li>)}</ul>
              </li>
            </ol>
            {(p.demo || p.link) && (
              <div className="ab-row">
                {p.demo && <button type="button" className="ab-btn is-signal" onClick={(e) => open(p.demo!, e.currentTarget)}>{f.openDemo} →</button>}
                {p.link && <a className="ab-btn is-quiet" href={p.link} target="_blank" rel="noopener noreferrer">{f.visit} ↗</a>}
              </div>
            )}
            {p.id === 'ash' && <AshDemo />}
            <section className="ab-shots" aria-label={f.shots}>
              <h4>{f.shots}</h4>
              {p.shots.length ? (
                <div className="ab-shot-row">
                  {p.shots.map((s) => <img key={s.src} src={s.src} alt={s.alt} loading="lazy" decoding="async" width={390} height={844} />)}
                </div>
              ) : (
                <p className="ab-todo">{f.noShot}</p>
              )}
            </section>
          </article>
        )}
      </div>
    </div>
  );
}
