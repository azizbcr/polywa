import { CONTENT, FILL, LINKS, type Lang } from './content';
import { Filled } from './fill';
import { PanMark } from './icons';

/**
 * Classic view: the "I'm in a hurry" exit for recruiters. One page, server-rendered, indexable and
 * printable, same voice and type as the desktop. Projects keep the problem → did → changed order.
 */
export function Classic({ lang }: { lang: Lang }) {
  const c = CONTENT[lang];
  const L = lang === 'tr'
    ? { summary: 'ÖZET', exp: 'DENEYİM', proj: 'PROJELER', edu: 'EĞİTİM', skills: 'YETKİNLİKLER', learn: 'ŞU AN ÖĞRENİYORUM', langs: 'DİLLER', interests: 'İLGİ ALANLARI', problem: 'Problem', did: 'Ne yaptım', changed: 'Ne değişti', other: 'English', otherHref: '/azizbicer/classic', pdf: 'PDF indir' }
    : { summary: 'SUMMARY', exp: 'EXPERIENCE', proj: 'PROJECTS', edu: 'EDUCATION', skills: 'SKILLS', learn: 'LEARNING NOW', langs: 'LANGUAGES', interests: 'INTERESTS', problem: 'Problem', did: 'What I did', changed: 'What changed', other: 'Türkçe', otherHref: '/azizbicer/klasik', pdf: 'Download PDF' };
  return (
    <div className="ab-classic" lang={lang}>
      <nav className="ab-c-top" aria-label="CV">
        <PanMark size={18} />
        <a href={`/azizbicer?lang=${lang}`}>← {c.ui.desktopView}</a>
        <span className="ab-sp" />
        <a href={L.otherHref} lang={lang === 'tr' ? 'en' : 'tr'}>{L.other}</a>
        <a className="ab-btn" href={LINKS.pdf[lang]} download>{L.pdf}</a>
      </nav>
      <main className="ab-c-wrap">
        <header className="ab-c-head">
          <div>
            <p className="ab-kicker">{c.role} · {c.now} · {c.place}</p>
            <h1>{c.name}</h1>
            <p className="ab-thesis"><mark>{c.thesis}</mark></p>
          </div>
          <address className="ab-c-contact" style={{ fontStyle: 'normal' }}>
            <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
            <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">linkedin.com/in/azizbicer</a>
            <a href={LINKS.medium} target="_blank" rel="noopener noreferrer">medium.com/@azizbicer1</a>
            <a href={LINKS.polywa}>polywa.vercel.app</a>
          </address>
        </header>
        <div className="ab-c-proof">{c.proof.map(([a, b]) => <div key={a}><b>{a}</b><span>{b}</span></div>)}</div>

        <section className="ab-c-sec" aria-labelledby="c-exp">
          <h2 id="c-exp">{L.exp}</h2>
          <div>
            {c.jobs.map((j) => (
              <article key={j.title} className="ab-c-item">
                <h3>{j.title} · {j.org}</h3>
                <p className="ab-c-meta">{j.when} · {j.place}</p>
                <ul className="ab-list">{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
              </article>
            ))}
          </div>
        </section>

        <section className="ab-c-sec" aria-labelledby="c-proj">
          <h2 id="c-proj">{L.proj}</h2>
          <div>
            {c.projects.map((p) => (
              <article key={p.id} className="ab-c-item">
                <h3>{p.name}</h3>
                <p className="ab-c-meta">{p.kind} · {p.when}</p>
                <dl className="ab-c-pdc">
                  <dt>{L.problem}</dt><dd>{p.problem}</dd>
                  <dt>{L.did}</dt><dd><ul>{p.did.map((d) => <li key={d}>{d}</li>)}</ul></dd>
                  <dt>{L.changed}</dt><dd><ul>{p.changed.map((d) => <li key={d}><Filled text={d} /></li>)}</ul></dd>
                </dl>
              </article>
            ))}
          </div>
        </section>

        <section className="ab-c-sec" aria-labelledby="c-skills">
          <h2 id="c-skills">{L.skills}</h2>
          <div className="ab-c-skills">
            {c.skills.map(([h, xs]) => (
              <div key={h}><h3>{h}</h3><ul className="ab-chips">{xs.map((x) => <li key={x}>{x}</li>)}</ul></div>
            ))}
          </div>
        </section>

        <section className="ab-c-sec" aria-labelledby="c-edu">
          <h2 id="c-edu">{L.edu}</h2>
          <div>
            {c.education.map((e) => (
              <article key={e.title} className="ab-c-item"><h3>{e.org}</h3><p className="ab-c-meta">{e.title} · {e.when}</p><p style={{ margin: 0 }}>{e.note}</p></article>
            ))}
          </div>
        </section>

        <section className="ab-c-sec" aria-labelledby="c-learn">
          <h2 id="c-learn">{L.learn}</h2>
          <ul className="ab-list">{c.learning.map((l) => <li key={l.name}><b>{l.name}</b> · {l.goal} · {lang === 'tr' ? 'aşama' : 'stage'}: <span className="ab-fill-tag">{FILL}</span></li>)}</ul>
        </section>

        <section className="ab-c-sec" aria-labelledby="c-lang">
          <h2 id="c-lang">{L.langs}</h2>
          <ul className="ab-list">{c.languages.map(([a, b]) => <li key={a}><b>{a}</b> · {b}</li>)}</ul>
        </section>

        <section className="ab-c-sec" aria-labelledby="c-int" style={{ borderBottom: 0 }}>
          <h2 id="c-int">{L.interests}</h2>
          <ul className="ab-chips">{c.interests.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
      </main>
    </div>
  );
}

/** Person structured data shared by the desktop and the classic pages. */
export function personJsonLd(site: string, lang: Lang) {
  const c = CONTENT[lang];
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: c.name,
    jobTitle: c.role,
    description: c.thesis,
    url: `${site}/azizbicer`,
    worksFor: { '@type': 'Organization', name: 'Burpol Polimer Plastik' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: lang === 'tr' ? 'Bursa Teknik Üniversitesi' : 'Bursa Technical University' },
    address: { '@type': 'PostalAddress', addressLocality: 'Bursa', addressCountry: 'TR' },
    knowsAbout: ['Polymer materials', 'Quality engineering', 'DSC', 'FTIR', 'MFI', 'Extrusion', 'Recycled PP', 'Composites'],
    sameAs: [LINKS.linkedin, LINKS.medium],
  };
}
