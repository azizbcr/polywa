'use client';
import { useEffect, useRef, useState } from 'react';
import { FILL, LINKS, type AppId, type Lang } from '../content';
import type { AppProps } from '../types';

type Line = { id: number; node: React.ReactNode };

const APP_ALIASES: Record<string, AppId> = {
  projects: 'projects', projeler: 'projects', dsc: 'dsc', notes: 'notes', notlar: 'notes', cv: 'preview', resume: 'preview',
  ozgecmis: 'preview', polywa: 'polywa', mail: 'mail', posta: 'mail', learning: 'activity', trash: 'trash', cop: 'trash',
};

/**
 * Terminal = About me. Opens by "typing" whoami, then the visitor can type commands; `help` lists them.
 * History with ↑/↓. Output is built from the same content as every other window.
 */
export default function Terminal({ c, lang, open, setLang }: AppProps) {
  const [lines, setLines] = useState<Line[]>([]);
  const [val, setVal] = useState('');
  const [typing, setTyping] = useState(true);
  const hist = useRef<string[]>([]);
  const hi = useRef(-1);
  const seq = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const bottom = useRef<HTMLDivElement>(null);

  const push = (...nodes: React.ReactNode[]) => setLines((l) => [...l, ...nodes.map((node) => ({ id: seq.current++, node }))]);
  const prompt = (cmd: string) => (
    <div><span className="p">aziz@lab</span><span className="d">:~$</span> {cmd}</div>
  );

  const out = (cmd: string, lng: Lang = lang): React.ReactNode => {
    const [name, ...args] = cmd.trim().split(/\s+/);
    const k = (name ?? '').toLowerCase();
    switch (k) {
      case '':
        return null;
      case 'help':
        return (
          <table><tbody>{c.terminal.help.map(([a, b]) => <tr key={a}><td className="k">{a}</td><td className="d">{b}</td></tr>)}</tbody></table>
        );
      case 'whoami':
        return (
          <div>
            <div className="h">{c.name}</div>
            <div>{c.role} · {c.now} · {c.place}</div>
            <div style={{ marginTop: 6 }}>{c.thesis}</div>
            <div className="d" style={{ marginTop: 6 }}>{c.proof.map(([a, b]) => <div key={a}>{a} — {b}</div>)}</div>
          </div>
        );
      case 'skills':
        return <div>{c.skills.map(([h, xs]) => <div key={h}><span className="k">{h.padEnd(16, ' ')}</span>{xs.join(' · ')}</div>)}</div>;
      case 'experience':
        return (
          <div>{c.jobs.map((j) => (
            <div key={j.title} style={{ marginBottom: 8 }}>
              <div className="h">{j.title} · {j.org}</div>
              <div className="d">{j.when} · {j.place}</div>
              {j.points.map((p) => <div key={p}>- {p}</div>)}
            </div>
          ))}</div>
        );
      case 'education':
        return <div>{c.education.map((e) => <div key={e.title}><div className="h">{e.org}</div><div>{e.title}</div><div className="d">{e.when}</div><div>{e.note}</div></div>)}</div>;
      case 'projects':
        return (
          <div>{c.projects.map((p) => <div key={p.id}><span className="k">{p.id.padEnd(9, ' ')}</span>{p.name} <span className="d">— {p.kind}</span></div>)}
            <div className="d" style={{ marginTop: 4 }}>{lng === 'tr' ? 'Ayrıntı için: open projects' : 'For details: open projects'}</div>
          </div>
        );
      case 'learning':
        return <div>{c.learning.map((l) => <div key={l.name}><span className="k">{l.name.padEnd(18, ' ')}</span>{l.goal} <span className="d">({lng === 'tr' ? 'aşama' : 'stage'}: {FILL})</span></div>)}</div>;
      case 'contact':
        return (
          <div>
            <div><span className="k">{'email'.padEnd(10, ' ')}</span><a href={`mailto:${LINKS.email}`}>{LINKS.email}</a></div>
            <div><span className="k">{'linkedin'.padEnd(10, ' ')}</span><a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">in/azizbicer</a></div>
            <div><span className="k">{'medium'.padEnd(10, ' ')}</span><a href={LINKS.medium} target="_blank" rel="noopener noreferrer">@azizbicer1</a></div>
          </div>
        );
      case 'open': {
        const a = APP_ALIASES[(args[0] ?? '').toLowerCase().replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ş/g, 's').replace(/ı/g, 'i')];
        if (!a) return <div className="d">{lng === 'tr' ? 'kullanım: open projects | dsc | notes | cv | polywa | mail' : 'usage: open projects | dsc | notes | cv | polywa | mail'}</div>;
        setTimeout(() => open(a), 250);
        return <div className="d">{c.terminal.opening(c.apps[a])}</div>;
      }
      case 'lang': {
        const l = args[0] === 'en' ? 'en' : args[0] === 'tr' ? 'tr' : null;
        if (!l) return <div className="d">lang tr | lang en</div>;
        setTimeout(() => setLang(l), 150);
        return <div className="d">→ {l}</div>;
      }
      case 'classic':
      case 'klasik':
        setTimeout(() => { window.location.href = lng === 'tr' ? '/azizbicer/klasik' : '/azizbicer/classic'; }, 200);
        return <div className="d">→ {c.ui.classic}</div>;
      case 'ls':
        return <div className="k">{['Projeler/', 'Özgeçmiş.pdf', 'Notlar/', 'dsc-analyzer.app', 'polywa.app'].join('   ')}</div>;
      case 'date':
        return <div>{new Intl.DateTimeFormat(lng === 'tr' ? 'tr-TR' : 'en-GB', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Europe/Istanbul' }).format(new Date())} (İstanbul)</div>;
      case 'sudo':
        return <div>{c.terminal.sudo}</div>;
      case 'echo':
        return <div>{args.join(' ')}</div>;
      default:
        return <div>{c.terminal.notFound(k)}</div>;
    }
  };

  const run = (cmd: string) => {
    if (cmd.trim().toLowerCase() === 'clear') { setLines([]); return; }
    push(prompt(cmd), out(cmd));
    if (cmd.trim()) { hist.current.unshift(cmd); hi.current = -1; }
  };

  // Intro: type "whoami" once, then hand the prompt to the visitor.
  useEffect(() => {
    setLines([{ id: seq.current++, node: <div className="d">{c.terminal.welcome}</div> }]);
    const word = 'whoami';
    let i = 0;
    setTyping(true);
    const fast = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setInterval(() => {
      i += fast ? word.length : 1;
      setVal(word.slice(0, i));
      if (i >= word.length) {
        window.clearInterval(timer);
        window.setTimeout(() => {
          setVal('');
          setTyping(false);
          setLines((l) => [...l, { id: seq.current++, node: prompt(word) }, { id: seq.current++, node: out(word) }, { id: seq.current++, node: <div className="d">{c.terminal.hint}</div> }]);
        }, fast ? 0 : 280);
      }
    }, 70);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intro runs once per language
  }, [lang]);

  useEffect(() => { bottom.current?.scrollIntoView({ block: 'end' }); }, [lines]);

  return (
    <div className="ab-term" onClick={() => input.current?.focus()} role="log" aria-live="polite">
      {lines.map((l) => <div key={l.id}>{l.node}</div>)}
      <form
        className="ab-term-in"
        onSubmit={(e) => { e.preventDefault(); if (!typing) { run(val); setVal(''); } }}
      >
        <span><span className="p">aziz@lab</span><span className="d">:~$</span></span>
        <label className="ab-sr" htmlFor="ab-term-input">{c.terminal.placeholder}</label>
        <input
          id="ab-term-input"
          ref={input}
          value={val}
          readOnly={typing}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={typing ? '' : c.terminal.placeholder}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') { e.preventDefault(); hi.current = Math.min(hist.current.length - 1, hi.current + 1); setVal(hist.current[hi.current] ?? ''); }
            if (e.key === 'ArrowDown') { e.preventDefault(); hi.current = Math.max(-1, hi.current - 1); setVal(hi.current < 0 ? '' : hist.current[hi.current] ?? ''); }
          }}
        />
      </form>
      <div ref={bottom} />
    </div>
  );
}
