'use client';
import { useEffect, useRef, useState } from 'react';
import { CONTACT, type AppId, type Copy, shown } from '../content';
import { useDesk } from '../context';
import { calm } from '../motion';

type Line = { id: number; node: React.ReactNode };

const OPEN: Record<string, AppId> = {
  me: 'me', hakkimda: 'me', 'hakkımda': 'me', about: 'me',
  dsc: 'dsc', projeler: 'finder', projects: 'finder', finder: 'finder', cv: 'preview', ozgecmis: 'preview', 'özgeçmiş': 'preview', resume: 'preview',
  notlar: 'notes', notes: 'notes', posta: 'mail', mail: 'mail', polywa: 'polywa', cop: 'trash', 'çöp': 'trash', trash: 'trash',
  ogreniyorum: 'learn', 'öğreniyorum': 'learn', learning: 'learn',
};
const COMMANDS = ['help', 'whoami', 'experience', 'education', 'skills', 'projects', 'learning', 'contact', 'open', 'lang', 'classic', 'date', 'clear', 'ls', 'echo', 'sudo'];

function istanbul(lang: string) {
  return new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-GB', { timeZone: 'Europe/Istanbul', dateStyle: 'full', timeStyle: 'medium' }).format(new Date());
}

function run(cmd: string, c: Copy, act: { open: (id: AppId) => void; lang: (l: 'tr' | 'en') => void; classic: string; clear: () => void }): React.ReactNode {
  const [name = '', ...args] = cmd.trim().split(/\s+/);
  const arg = args.join(' ').toLowerCase();
  const job = (j: Copy['jobs'][number]) => (
    <div key={j.role} className="t-block">
      <div><b>{j.role}</b> · {j.org}</div>
      <div className="t-dim">{j.when} · {j.where}</div>
      {j.li.map((l) => <div key={l}>  – {l}</div>)}
    </div>
  );
  switch (name.toLowerCase()) {
    case '':
      return null;
    case 'help':
      return (
        <div className="t-cols">
          {c.term.help.map(([k, v]) => <div key={k}><b>{k}</b><span>{v}</span></div>)}
          <div className="t-dim t-span">{c.term.hint}</div>
        </div>
      );
    case 'whoami':
      return (
        <div className="t-block">
          <div><b className="t-signal">{c.name}</b> · {c.role}</div>
          <div>{c.thesis}</div>
          <div className="t-dim">{c.now} · {c.location}</div>
        </div>
      );
    case 'experience':
      return <>{c.jobs.map(job)}</>;
    case 'education':
      return <>{c.education.map(job)}</>;
    case 'skills':
      return (
        <div className="t-cols">
          {c.skills.map(([k, v]) => <div key={k}><b>{k}</b><span>{v.join(' · ')}</span></div>)}
        </div>
      );
    case 'projects':
    case 'ls':
      return (
        <div className="t-block">
          {c.projects.map((p) => <div key={p.id}><b>{p.name}/</b> <span className="t-dim">{p.tag}</span></div>)}
          <div className="t-dim">→ open projects · open dsc</div>
        </div>
      );
    case 'learning':
      return (
        <div className="t-block">
          {c.learning.map((l) => <div key={l.name}><b>{l.name}</b> <span className="t-dim">[{l.steps.filter((s) => shown(s.label)).map((s) => (s.done ? '■' : '□')).join('')}]</span> {l.steps.filter((s) => s.done).map((s) => s.label).join(', ')}</div>)}
        </div>
      );
    case 'contact':
      return (
        <div className="t-block">
          <div>email     <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></div>
          <div>linkedin  <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">in/azizbicer</a></div>
          <div>medium    <a href={CONTACT.medium} target="_blank" rel="noopener noreferrer">@azizbicer1</a></div>
          <div>tel       <a href={`tel:${CONTACT.tel}`}>{CONTACT.phone}</a></div>
        </div>
      );
    case 'open': {
      const id = OPEN[arg];
      if (!id) return <div className="t-dim">open: {Object.keys(OPEN).filter((k) => /^[a-z]+$/.test(k)).join(', ')}</div>;
      setTimeout(() => act.open(id), 120);
      return <div className="t-dim">{c.term.opening}: {c.apps[id]}</div>;
    }
    case 'lang':
      if (arg === 'en' || arg === 'tr') { setTimeout(() => act.lang(arg), 60); return <div className="t-dim">{c.term.langSet}</div>; }
      return <div className="t-dim">lang en | lang tr</div>;
    case 'classic':
      setTimeout(() => { window.location.href = act.classic; }, 150);
      return <div className="t-dim">{c.term.opening}: {c.menu.classic}</div>;
    case 'date':
      return <div>{istanbul(c.lang)} · Europe/Istanbul</div>;
    case 'clear':
      act.clear();
      return null;
    case 'echo':
      return <div>{args.join(' ')}</div>;
    case 'sudo':
      return <div className="t-signal">{c.term.sudo}</div>;
    default:
      return <div><span className="t-signal">{name}</span>: {c.term.notFound}. help?</div>;
  }
}

/** Terminal → About me: the bio unfolds through commands, and visitors can type their own. */
export default function Terminal() {
  const { c, open, setLang, classicHref } = useDesk();
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(true);
  const hist = useRef<string[]>([]);
  const hi = useRef(-1);
  const nid = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const inp = useRef<HTMLInputElement>(null);
  const prompt = c.lang === 'tr' ? 'aziz@masaustu ~ %' : 'aziz@desktop ~ %';

  const push = (node: React.ReactNode) => setLines((l) => [...l, { id: nid.current++, node }]);
  const exec = (cmd: string) => {
    push(<div className="t-cmd"><span className="t-prompt">{prompt}</span> {cmd}</div>);
    let cleared = false;
    const out = run(cmd, c, { open: (id) => open(id), lang: setLang, classic: classicHref, clear: () => { cleared = true; } });
    if (cleared) { setLines([]); return; }
    if (out) push(out);
    if (cmd.trim()) { hist.current.push(cmd); hi.current = hist.current.length; }
  };

  // On open: type `whoami` by itself, so the first thing a visitor sees is the answer.
  useEffect(() => {
    setLines([{ id: nid.current++, node: <div className="t-dim">{c.term.welcome}</div> }]);
    if (calm()) { exec('whoami'); setBusy(false); return; }
    const word = 'whoami';
    let i = 0;
    const tick = window.setInterval(() => {
      i++;
      setInput(word.slice(0, i));
      if (i === word.length) {
        clearInterval(tick);
        setTimeout(() => { setInput(''); exec(word); setBusy(false); inp.current?.focus({ preventScroll: true }); }, 220);
      }
    }, 70);
    return () => clearInterval(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.lang]);

  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight }); }, [lines]);

  const key = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); if (!busy) { exec(input); setInput(''); } }
    else if (e.key === 'ArrowUp') { e.preventDefault(); hi.current = Math.max(0, hi.current - 1); setInput(hist.current[hi.current] ?? ''); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hi.current = Math.min(hist.current.length, hi.current + 1); setInput(hist.current[hi.current] ?? ''); }
    else if (e.key === 'Tab') {
      const [head = '', ...rest] = input.split(' ');
      const pool = rest.length ? Object.keys(OPEN) : COMMANDS;
      const part = rest.length ? rest.join(' ') : head;
      const hit = pool.filter((k) => k.startsWith(part.toLowerCase()));
      if (hit.length === 1 && part) { e.preventDefault(); setInput(rest.length ? `${head} ${hit[0]}` : `${hit[0]} `); }
    } else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); setLines([]); }
  };

  return (
    <div className="ab-app ab-term" onClick={() => inp.current?.focus({ preventScroll: true })}>
      <div className="ab-term-out" ref={box} role="log" aria-live="polite">
        {lines.map((l) => <div key={l.id}>{l.node}</div>)}
        <div className="t-cmd t-input">
          <label htmlFor="ab-term-in" className="t-prompt">{prompt}</label>{' '}
          <input
            id="ab-term-in"
            ref={inp}
            data-autofocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={key}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label={c.term.welcome}
          />
        </div>
      </div>
    </div>
  );
}
