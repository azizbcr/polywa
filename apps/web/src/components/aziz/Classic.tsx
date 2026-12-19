import { COPY, CONTACT, type Lang } from './content';
import { Mark } from './Icons';
import { ClassicCv } from './ClassicCv';

/**
 * The "I'm in a hurry" view: one page, fast to scan, indexable, printable. Same words as the desktop
 * (content.ts), same type and colours, no windows.
 */
export function Classic({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const k = c.classic;
  const other = lang === 'tr' ? { href: '/azizbicer/classic', label: 'English' } : { href: '/azizbicer/klasik', label: 'Türkçe' };
  const todo = (s: string) => (s.includes('[DOLDURULACAK]') ? 'is-todo' : undefined);
  return (
    <div className="ab-classic-page">
      <a className="ab-skip" href="#cv">{k.skip}</a>
      <header className="cl-top">
        <a href="/azizbicer" className="cl-home" aria-label={k.desktop}><Mark /></a>
        <nav className="cl-nav">
          <a href="/azizbicer">{k.desktop}</a>
          <a href={other.href} hrefLang={lang === 'tr' ? 'en' : 'tr'} lang={lang === 'tr' ? 'en' : 'tr'}>{other.label}</a>
        </nav>
      </header>
      <main id="cv" className="cl-main">
        <section className="cl-hero" aria-labelledby="cl-name">
          <p className="cl-mono">{c.label.no} AAB-2026 · {c.location}</p>
          <h1 id="cl-name">{c.name}</h1>
          <p className="cl-role">{c.role} · {c.now}</p>
          <p className="cl-thesis">{c.thesis}</p>
          <div className="cl-acts">
            <ClassicCv lang={lang} />
            <a className="ab-btn" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <a className="ab-btn is-quiet" href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          </div>
        </section>

        <section aria-labelledby="cl-proof">
          <h2 id="cl-proof"><span>01</span>{k.proof}</h2>
          <ul className="cl-proofs">
            {c.projects.map((p) => (
              <li key={p.id}>
                <h3>{p.name} <small>{p.tag} · {p.when}</small></h3>
                <dl>
                  <div><dt>{c.finder.problem}</dt><dd>{p.problem}</dd></div>
                  <div><dt>{c.finder.did}</dt><dd>{p.did.join(' ')}</dd></div>
                  <div><dt>{c.finder.changed}</dt><dd>{p.changed.map((x) => <span key={x} className={todo(x)}>{x} </span>)}</dd></div>
                </dl>
                {p.id === 'dsc' && <a className="cl-link" href="/azizbicer">{lang === 'tr' ? 'Web demosu masaüstünde: DSC Analyzer →' : 'Web demo on the desktop: DSC Analyzer →'}</a>}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="cl-exp">
          <h2 id="cl-exp"><span>02</span>{k.experience}</h2>
          {c.jobs.map((j) => (
            <article key={j.role} className="cl-job">
              <h3>{j.role} <small>{j.org}</small></h3>
              <p className="cl-mono">{j.when} · {j.where}</p>
              <ul>{j.li.map((l) => <li key={l}>{l}</li>)}</ul>
            </article>
          ))}
        </section>

        <section aria-labelledby="cl-edu">
          <h2 id="cl-edu"><span>03</span>{k.education}</h2>
          {c.education.map((j) => (
            <article key={j.role} className="cl-job">
              <h3>{j.role} <small>{j.org}</small></h3>
              <p className="cl-mono">{j.when}</p>
              <ul>{j.li.map((l) => <li key={l}>{l}</li>)}</ul>
            </article>
          ))}
        </section>

        <section aria-labelledby="cl-skills">
          <h2 id="cl-skills"><span>04</span>{k.skills}</h2>
          <dl className="cl-skills">
            {c.skills.map(([g, xs]) => <div key={g}><dt>{g}</dt><dd>{xs.join(' · ')}</dd></div>)}
            <div><dt>{k.languages}</dt><dd>{c.languages.map(([a, b]) => `${a} (${b})`).join(' · ')}</dd></div>
          </dl>
        </section>

        <section aria-labelledby="cl-learn">
          <h2 id="cl-learn"><span>05</span>{k.learning}</h2>
          <ul className="cl-learn">
            {c.learning.map((l) => (
              <li key={l.name}>
                <b>{l.name}</b>
                <ol className="ab-steps">{l.steps.map((s) => <li key={s.label} data-done={s.done || undefined} className={todo(s.label)}><span aria-hidden /> {s.label}</li>)}</ol>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="cl-writing">
          <h2 id="cl-writing"><span>06</span>{k.writing}</h2>
          <ul className="cl-articles">
            {c.articles.map((a) => (
              <li key={a.url}><a href={a.url} target="_blank" rel="noopener noreferrer" lang="tr">{a.title} ↗</a><span className="cl-mono">{a.date}</span></li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="cl-contact" className="cl-contact">
          <h2 id="cl-contact"><span>07</span>{k.contact}</h2>
          <p>{c.mail.open}</p>
          <ul>
            <li><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
            <li><a href={`tel:${CONTACT.tel}`}>{CONTACT.phone}</a></li>
            <li><a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">linkedin.com/in/azizbicer ↗</a></li>
            <li><a href={CONTACT.medium} target="_blank" rel="noopener noreferrer">medium.com/@azizbicer1 ↗</a></li>
            <li><a href={CONTACT.polywa} target="_blank" rel="noopener noreferrer">polywa.vercel.app ↗</a></li>
          </ul>
        </section>
      </main>
      <footer className="cl-foot"><Mark /> <span>{c.name} · {c.location}</span></footer>
    </div>
  );
}
