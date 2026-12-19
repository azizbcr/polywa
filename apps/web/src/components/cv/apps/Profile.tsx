'use client';
import { PanMark } from '../icons';
import type { AppProps } from '../types';

/** "About this profile": a spec sheet written like a machine's, with the facts from the CV. */
export default function Profile({ c }: AppProps) {
  return (
    <div className="ab-spec">
      <PanMark size={64} />
      <h2 className="ab-h2" style={{ marginTop: 10 }}>{c.name}</h2>
      <p className="ab-small" style={{ margin: 0 }}>{c.role}</p>
      <dl>
        {c.profile.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
    </div>
  );
}
