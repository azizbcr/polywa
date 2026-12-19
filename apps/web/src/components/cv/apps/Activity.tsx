'use client';
import { Filled } from '../fill';
import type { AppProps } from '../types';

/**
 * What I'm learning now. A stage track instead of a percentage: the stage is unknown until aziz fills it,
 * so every segment is hatched rather than guessed.
 */
export default function Activity({ c, lang }: AppProps) {
  const L = lang === 'tr' ? { what: 'Konu', goal: 'Hedef', stage: 'Aşama' } : { what: 'Subject', goal: 'Goal', stage: 'Stage' };
  return (
    <div>
      <table className="ab-act">
        <thead><tr><th>{L.what}</th><th>{L.goal}</th><th>{L.stage}</th></tr></thead>
        <tbody>
          {c.learning.map((l) => (
            <tr key={l.name}>
              <td><b>{l.name}</b></td>
              <td>{l.goal}</td>
              <td>
                <div className="ab-stages" aria-label={`${L.stage}: ${l.stage}`}>
                  {c.learningStages.map((s) => <i key={s} className="is-unknown" title={s} />)}
                </div>
                <div className="ab-small" style={{ marginTop: 6 }}><Filled text={l.stage} /></div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="ab-small ab-pad" style={{ paddingTop: 12 }}>{c.learningStages.join(' → ')} · {c.learningNote}</p>
    </div>
  );
}
