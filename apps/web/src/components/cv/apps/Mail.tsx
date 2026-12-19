'use client';
import { LINKS } from '../content';
import type { AppProps } from '../types';

/** Mail: a plain form that opens the visitor's own mail app (nothing is stored), plus LinkedIn and Medium. */
export default function Mail({ c }: AppProps) {
  const m = c.mail;
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = `${f.get('body') ?? ''}\n\n— ${f.get('name') ?? ''}${f.get('from') ? ` <${f.get('from')}>` : ''}`;
    window.location.href = `mailto:${LINKS.email}?subject=${encodeURIComponent(String(f.get('subject') ?? ''))}&body=${encodeURIComponent(body)}`;
  };
  return (
    <div className="ab-pad">
      <h2 className="ab-h2">{m.title}</h2>
      <p className="ab-lead">{m.intro}</p>
      <form onSubmit={send} style={{ display: 'grid', gap: 10, maxWidth: 520 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
          <label className="ab-field">{m.name}<input name="name" required autoComplete="name" /></label>
          <label className="ab-field">{m.from}<input name="from" type="email" autoComplete="email" /></label>
        </div>
        <label className="ab-field">{m.subject}<input name="subject" required /></label>
        <label className="ab-field">{m.body}<textarea name="body" required /></label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <button type="submit" className="ab-btn">{m.send}</button>
          <a className="ab-btn is-ghost" href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          <a className="ab-btn is-ghost" href={LINKS.medium} target="_blank" rel="noopener noreferrer">Medium ↗</a>
        </div>
        <p className="ab-small" style={{ margin: 0 }}>{m.note} · <a className="ab-link" href={`mailto:${LINKS.email}`}>{LINKS.email}</a></p>
      </form>
    </div>
  );
}
