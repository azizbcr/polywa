'use client';
import { LINKS } from '../content';
import type { AppProps } from '../types';

/** Polywa: what it is, why I built it, three real app screens, and the way out to the site. */
export default function PolywaApp({ c }: AppProps) {
  const p = c.polywa;
  const shots = c.projects.find((x) => x.id === 'polywa')!.shots;
  return (
    <div className="ab-pad">
      <p className="ab-kicker">polywa.vercel.app</p>
      <h2 className="ab-h2">Polywa</h2>
      <p className="ab-lead">{p.lead}</p>
      <div className="ab-shots">
        {shots.map((s) => (
          <figure key={s.caption} className="ab-shot">
            {/* eslint-disable-next-line @next/next/no-img-element -- small local webp */}
            <img src={s.src} alt={s.caption} width={780} height={1688} loading="lazy" decoding="async" />
            <figcaption>{s.caption}</figcaption>
          </figure>
        ))}
      </div>
      <h3 className="ab-h3">{p.why}</h3>
      <p style={{ margin: 0, lineHeight: 1.55, maxWidth: '62ch' }}>{p.whyText}</p>
      <p style={{ marginTop: 18 }}><a className="ab-btn" href={`${LINKS.polywa}/tr`}>{p.cta} →</a></p>
    </div>
  );
}
