'use client';
import { useState } from 'react';
import { CONTACT, shown } from '../content';
import { useDesk } from '../context';
import { Mark } from '../Icons';

/** Polywa → what it is, screens from the Flutter app, and the link. */
export function PolywaApp() {
  const { c } = useDesk();
  const t = c.polywaApp;
  return (
    <div className="ab-app ab-polywa">
      <div className="ab-polywa-head">
        <p className="ab-polywa-word">polywa<span>.</span></p>
        <p>{t.lead}</p>
        <ul>{t.points.map((x) => <li key={x}>{x}</li>)}</ul>
        <p className="ab-sub">{t.stack}</p>
        <a className="ab-btn is-signal" href={CONTACT.polywa} target="_blank" rel="noopener noreferrer">{t.visit} ↗</a>
      </div>
      <section className="ab-shots" aria-label={t.shots}>
        <h4>{t.shots}</h4>
        <div className="ab-shot-row">
          {['home', 'materials', 'test-mfi', 'defects'].map((s) => (
            <img key={s} src={`/app/${s}.webp`} alt={`Polywa · ${s}`} loading="lazy" decoding="async" width={390} height={844} />
          ))}
        </div>
      </section>
    </div>
  );
}

/** Mail → a form that opens a ready draft in the visitor's mail app (no server keeps their message). */
export function Mail() {
  const { c } = useDesk();
  const m = c.mail;
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [copied, setCopied] = useState(false);
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = name ? `${body}\n\n— ${name}` : body;
    window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  };
  return (
    <div className="ab-app ab-mail">
      <form onSubmit={send} className="ab-mail-form">
        <div className="ab-mail-row"><span>{m.to}</span><b>Aziz Ahmet Biçer &lt;{CONTACT.email}&gt;</b></div>
        <label className="ab-mail-row"><span>{m.name}</span><input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" data-autofocus /></label>
        <label className="ab-mail-row"><span>{m.subject}</span><input value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
        <label className="ab-mail-body"><span className="sr-only">{m.body}</span><textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder={m.open} rows={7} /></label>
        <div className="ab-row ab-mail-actions">
          <span className="ab-sub">{m.sendNote}</span>
          <button type="submit" className="ab-btn is-signal">{m.send}</button>
        </div>
      </form>
      <aside className="ab-mail-side">
        <h4>{m.elsewhere}</h4>
        <ul>
          <li>
            <button type="button" className="ab-linkbtn" onClick={() => { void navigator.clipboard?.writeText(CONTACT.email).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }); }}>
              {CONTACT.email} <em>{copied ? m.copied : m.copy}</em>
            </button>
          </li>
          <li><a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn · in/azizbicer ↗</a></li>
          <li><a href={CONTACT.medium} target="_blank" rel="noopener noreferrer">Medium · @azizbicer1 ↗</a></li>
          <li><a href={`tel:${CONTACT.tel}`}>{CONTACT.phone}</a></li>
        </ul>
      </aside>
    </div>
  );
}

/** Activity-monitor style list of what I am learning. Progress = finished steps, never a made-up percentage. */
export function Learn() {
  const { c } = useDesk();
  const u = c.learnUi;
  return (
    <div className="ab-app ab-learn">
      <table>
        <thead>
          <tr><th scope="col">{u.process}</th><th scope="col">{u.kind}</th><th scope="col">{u.milestones}</th><th scope="col">{u.state}</th></tr>
        </thead>
        <tbody>
          {c.learning.map((l) => (
            <tr key={l.name}>
              <th scope="row">{l.name}</th>
              <td>{l.kind}</td>
              <td>
                <ol className="ab-steps">
                  {l.steps.filter((s) => shown(s.label)).map((s) => <li key={s.label} data-done={s.done || undefined}><span aria-hidden /> {s.label}</li>)}
                </ol>
              </td>
              <td><span className="ab-run" aria-hidden />{u.running}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="ab-sub">{u.note}</p>
    </div>
  );
}

/** The trash: "failed first specimens", each kept as a rule. */
export function Trash() {
  const { c } = useDesk();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="ab-app ab-trash">
      <p className="ab-path"><span>{c.apps.trash}</span> / <b>{c.trash.folder}</b></p>
      <p className="ab-sub">{c.trash.intro}</p>
      <ul>
        {c.lessons.map((l, i) => (
          <li key={l.file}>
            <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              <span className="ab-file">{l.file}</span>
              <span>{l.rule}</span>
            </button>
            {open === i && <p>{l.why}</p>}
          </li>
        ))}
      </ul>
      <p className="ab-sub">{c.trash.empty}</p>
    </div>
  );
}

/** "About this desktop": the system panel, written as an engineer's spec sheet. */
export function About() {
  const { c } = useDesk();
  return (
    <div className="ab-app ab-about">
      <Mark />
      <h3>{c.name}</h3>
      <p className="ab-sub">{c.role}</p>
      <dl>{c.about.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="ab-sub ab-about-foot">{c.about.foot}</p>
    </div>
  );
}
