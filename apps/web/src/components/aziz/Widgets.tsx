'use client';
import { fmt, useNow } from './Chrome';
import { shown } from './content';
import { goto, useDesk } from './context';
import { Avatar, Glyph } from './Icons';

/** Desktop widgets, as on macOS Sonoma: glass cards at the left edge, under any window. */

function istanbulParts(now: Date) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' })
      .formatToParts(now).map((x) => [x.type, Number(x.value)]),
  ) as Record<string, number>;
  return { y: p.year!, mo: p.month!, d: p.day!, h: p.hour!, m: p.minute!, s: p.second! };
}

export function ProfileWidget({ compact }: { compact?: boolean }) {
  const { c, open, downloadCv, classicHref } = useDesk();
  const w = c.os.widget;
  return (
    <section className={`ab-widget ab-w-profile${compact ? ' is-compact' : ''}`} aria-labelledby="ab-w-name">
      <div className="ab-w-who">
        <Avatar size={compact ? 58 : 64} />
        <div>
          <h1 id="ab-w-name">{c.name}</h1>
          <p>{c.role}</p>
          <p className="ab-w-dim">{c.now.split(' · ').slice(0, 2).join(' · ')} · {c.location.split(',')[0]}</p>
        </div>
      </div>
      <p className="ab-w-thesis">{c.thesis}</p>
      <div className="ab-w-acts">
        <button type="button" className="ab-pill is-primary" onClick={(e) => open('me', e.currentTarget)}>{w.open}</button>
        <button type="button" className="ab-pill" onClick={downloadCv}>{w.cv}</button>
        <a className="ab-pill is-ghost" href={classicHref}>{w.classic}</a>
      </div>
    </section>
  );
}

export function ClockWidget() {
  const { c } = useDesk();
  const now = useNow();
  const t = now ? istanbulParts(now) : { h: 10, m: 9, s: 30 };
  const sec = t.s * 6;
  const min = t.m * 6 + t.s * 0.1;
  const hr = (t.h % 12) * 30 + t.m * 0.5;
  return (
    <section className="ab-widget ab-w-clock" aria-label={`${c.os.widget.city} ${now ? fmt(now, c.lang, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }) : ''}`}>
      <svg viewBox="0 0 100 100" aria-hidden>
        <circle cx="50" cy="50" r="46" className="ab-face" />
        {Array.from({ length: 12 }, (_, i) => (
          <text key={i} x={50 + 34 * Math.sin((i + 1) * Math.PI / 6)} y={50 - 34 * Math.cos((i + 1) * Math.PI / 6) + 4} textAnchor="middle" className="ab-num">{i + 1}</text>
        ))}
        {Array.from({ length: 60 }, (_, i) => i % 5 ? (
          <path key={i} d="M50 6.5v2" transform={`rotate(${i * 6} 50 50)`} className="ab-tick" />
        ) : null)}
        <path d="M50 50V27" className="ab-hand is-h" style={{ transform: `rotate(${hr}deg)` }} />
        <path d="M50 50V14" className="ab-hand is-m" style={{ transform: `rotate(${min}deg)` }} />
        <g className="ab-hand is-s" style={{ transform: `rotate(${sec}deg)` }}>
          <path d="M50 58V10" />
          <circle cx="50" cy="50" r="2.2" />
        </g>
        <circle cx="50" cy="50" r="1" fill="#fff" />
      </svg>
      <span className="ab-w-cap">{c.os.widget.city}</span>
    </section>
  );
}

export function CalendarWidget() {
  const { c, lang } = useDesk();
  const now = useNow(30_000);
  if (!now) return <section className="ab-widget ab-w-cal" aria-hidden />;
  const t = istanbulParts(now);
  const first = new Date(Date.UTC(t.y, t.mo - 1, 1));
  const days = new Date(Date.UTC(t.y, t.mo, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7; // weeks start on Monday
  const heads = lang === 'tr' ? ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pa'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const month = new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-GB', { month: 'long', timeZone: 'UTC' }).format(first);
  return (
    <section className="ab-widget ab-w-cal" aria-label={fmt(now, c.lang, { dateStyle: 'full' })}>
      <p className="ab-w-month">{month}</p>
      <div className="ab-w-grid" aria-hidden>
        {heads.map((h, i) => <b key={i}>{h}</b>)}
        {Array.from({ length: lead }, (_, i) => <span key={`l${i}`} />)}
        {Array.from({ length: days }, (_, i) => <span key={i} data-today={i + 1 === t.d || undefined}>{i + 1}</span>)}
      </div>
    </section>
  );
}

export function LatestWidget() {
  const { c, open } = useDesk();
  const a = c.articles[0];
  const learning = c.learning.map((l) => l.name);
  if (!a) return null;
  return (
    <div className="ab-w-row">
      <button
        type="button"
        className="ab-widget ab-w-latest"
        onClick={(e) => { goto('notes', 'a0'); open('notes', e.currentTarget); }}
      >
        <span className="ab-w-kicker">{Glyph.doc} Medium · {c.os.widget.latest}</span>
        <b>{a.title}</b>
        <span className="ab-w-dim">{a.date}</span>
      </button>
      <button type="button" className="ab-widget ab-w-learn" onClick={(e) => open('learn', e.currentTarget)}>
        <span className="ab-w-kicker">{c.os.widget.learning}</span>
        <ul>
          {learning.map((n, i) => {
            const l = c.learning[i]!;
            const steps = l.steps.filter((s) => shown(s.label));
            return (
              <li key={n}>
                <span>{n}</span>
                <span className="ab-w-dots" aria-hidden>{steps.map((s, k) => <i key={k} data-done={s.done || undefined} />)}</span>
              </li>
            );
          })}
        </ul>
      </button>
    </div>
  );
}

export function Widgets() {
  return (
    <div className="ab-widgets">
      <ProfileWidget />
      <div className="ab-w-row">
        <ClockWidget />
        <CalendarWidget />
      </div>
      <LatestWidget />
    </div>
  );
}
