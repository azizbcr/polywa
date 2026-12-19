'use client';
import { useState } from 'react';
import { CONTACT } from '../content';
import { useDesk, useGoto } from '../context';
import { Avatar } from '../Icons';

type Tab = 'overview' | 'experience' | 'education' | 'skills' | 'contact';
const TABS: Tab[] = ['overview', 'experience', 'education', 'skills', 'contact'];
/** The last skills group is the interests (R&D, composites, automotive, defence). */
const DOT: Record<Tab, string> = { overview: '#ff9f0a', experience: '#0a84ff', education: '#bf5af2', skills: '#30d158', contact: '#ff375f' };

/** "About Me": the CV as a Mac app, a sidebar of sections and a readable page beside it. */
export default function Me() {
  const { c, open, downloadCv } = useDesk();
  const t = c.os.me;
  const [tab, setTab] = useState<Tab>('overview');
  useGoto('me', (item) => { if ((TABS as string[]).includes(item)) setTab(item as Tab); });

  return (
    <div className="ab-app ab-me">
      <nav className="ab-side" aria-label={c.apps.me}>
        <p className="ab-side-h">{c.name}</p>
        {TABS.map((k) => (
          <button key={k} type="button" aria-current={tab === k ? 'true' : undefined} onClick={() => setTab(k)}>
            <i style={{ background: DOT[k] }} aria-hidden /> {t[k]}
          </button>
        ))}
      </nav>
      <div className="ab-me-main" key={tab}>
        {tab === 'overview' && (
          <article className="ab-page">
            <header className="ab-me-hero">
              <Avatar size={96} />
              <div>
                <h3>{c.name}</h3>
                <p className="ab-me-role">{c.role}</p>
                <p className="ab-chips">
                  <span>{c.location}</span><span>Burpol</span><span>{c.lang === 'tr' ? 'BTÜ 2025' : 'BTU 2025'}</span>
                </p>
              </div>
            </header>
            <p className="ab-me-thesis">{c.thesis}</p>
            <dl className="ab-facts">
              <div><dt>{t.now}</dt><dd>{c.now}</dd></div>
              <div><dt>{t.where}</dt><dd>{c.location}</dd></div>
              <div><dt>{t.school}</dt><dd>{t.schoolVal}</dd></div>
              <div><dt>{t.langs}</dt><dd>{c.languages.map(([a]) => a).join(' · ')}</dd></div>
            </dl>
            <h4>{t.open}</h4>
            <p>{c.mail.open}</p>
            <p className="ab-chips is-soft">{(c.skills[c.skills.length - 1]?.[1] ?? []).map((x) => <span key={x}>{x}</span>)}</p>
            <div className="ab-row">
              <button type="button" className="ab-btn is-signal" onClick={(e) => open('preview', e.currentTarget)}>{t.cv}</button>
              <button type="button" className="ab-btn" onClick={(e) => open('mail', e.currentTarget)}>{t.mail}</button>
              <button type="button" className="ab-btn is-quiet" onClick={(e) => open('finder', e.currentTarget)}>{c.apps.finder} →</button>
            </div>
          </article>
        )}
        {(tab === 'experience' || tab === 'education') && (
          <article className="ab-page">
            <h3 className="ab-page-h">{t[tab]}</h3>
            <ol className="ab-timeline">
              {(tab === 'experience' ? c.jobs : c.education).map((j) => (
                <li key={j.role + j.org}>
                  <p className="ab-kicker">{j.when} · {j.where}</p>
                  <h4>{j.role}</h4>
                  <p className="ab-sub">{j.org}</p>
                  <ul>{j.li.map((l) => <li key={l}>{l}</li>)}</ul>
                </li>
              ))}
            </ol>
          </article>
        )}
        {tab === 'skills' && (
          <article className="ab-page">
            <h3 className="ab-page-h">{t.skills}</h3>
            {c.skills.map(([g, xs]) => (
              <section key={g} className="ab-skill">
                <h4>{g}</h4>
                <p className="ab-chips">{xs.map((x) => <span key={x}>{x}</span>)}</p>
              </section>
            ))}
            <section className="ab-skill">
              <h4>{t.langs}</h4>
              <p className="ab-chips">{c.languages.map(([a, b]) => <span key={a}>{a} · {b}</span>)}</p>
            </section>
          </article>
        )}
        {tab === 'contact' && (
          <article className="ab-page">
            <h3 className="ab-page-h">{t.contact}</h3>
            <p>{c.mail.open}</p>
            <ul className="ab-contact">
              <li><span>E-mail</span><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
              <li><span>{c.lang === 'tr' ? 'Telefon' : 'Phone'}</span><a href={`tel:${CONTACT.tel}`}>{CONTACT.phone}</a></li>
              <li><span>LinkedIn</span><a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">in/azizbicer ↗</a></li>
              <li><span>Medium</span><a href={CONTACT.medium} target="_blank" rel="noopener noreferrer">@azizbicer1 ↗</a></li>
              <li><span>Polywa</span><a href={CONTACT.polywa} target="_blank" rel="noopener noreferrer">polywa.vercel.app ↗</a></li>
            </ul>
            <div className="ab-row">
              <button type="button" className="ab-btn is-signal" onClick={(e) => open('mail', e.currentTarget)}>{t.mail}</button>
              <button type="button" className="ab-btn" onClick={downloadCv}>{c.preview.download}</button>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
