import type { AppId } from './content';

/**
 * App icons drawn for this desktop: matte tiles, no gloss, no Apple shapes. Each one shows the thing
 * the app is about (a DSC trace, a lab notebook, a kraft sample folder), in the site's four colours:
 * ink, paper, kraft and signal orange.
 */
const INK = '#1c1b18';
const PAPER = '#efe9de';
const SIGNAL = '#f26b1d';
const KRAFT = '#c8a36b';
const STEEL = '#55636b';

function Tile({ bg, children, line = 'rgba(0,0,0,.18)' }: { bg: string; children: React.ReactNode; line?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden focusable="false" className="ab-icon">
      <rect x="1" y="1" width="62" height="62" rx="15" fill={bg} stroke={line} strokeWidth="1" />
      {children}
    </svg>
  );
}

export function AppIcon({ id }: { id: AppId }) {
  switch (id) {
    case 'finder':
      return (
        <Tile bg={PAPER}>
          <path d="M12 20a3 3 0 0 1 3-3h11l4 4h19a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3z" fill={KRAFT} />
          <path d="M12 26h40v20a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3z" fill="#d9b885" />
          <rect x="18" y="32" width="16" height="9" rx="1.5" fill={PAPER} />
          <path d="M21 35.5h10M21 38h6" stroke={INK} strokeWidth="1.3" />
        </Tile>
      );
    case 'terminal':
      return (
        <Tile bg={INK} line="rgba(255,255,255,.08)">
          <path d="M17 24l9 8-9 8" fill="none" stroke={SIGNAL} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M30 42h16" stroke={PAPER} strokeWidth="3.4" strokeLinecap="round" />
        </Tile>
      );
    case 'dsc':
      return (
        <Tile bg={PAPER}>
          <path d="M10 50h44M10 50V14" stroke={INK} strokeOpacity=".35" strokeWidth="1.2" />
          <path d="M12 22c8 1 13 2 17 3 2 .5 3 4 4.5 14 .8 5 1.8 5 3 0 1.2-6 2.5-12 5-13l10-1" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M29 25c2 .5 3 4 4.5 14 .8 5 1.8 5 3 0 1.2-6 2.5-12 5-13z" fill={SIGNAL} fillOpacity=".85" />
        </Tile>
      );
    case 'notes':
      return (
        <Tile bg="#f7f3ea">
          <g stroke={STEEL} strokeOpacity=".28" strokeWidth="1">
            {[20, 27, 34, 41, 48].map((y) => <path key={y} d={`M12 ${y}h40`} />)}
          </g>
          <path d="M19 12v42" stroke={SIGNAL} strokeWidth="1.6" />
          <path d="M24 26h18M24 33h22M24 40h12" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        </Tile>
      );
    case 'preview':
      return (
        <Tile bg={STEEL} line="rgba(0,0,0,.25)">
          <path d="M19 10h20l8 8v36H19z" fill="#fbf8f2" />
          <path d="M39 10v8h8" fill="#ddd5c6" />
          {/* "CV" drawn as strokes, not <text>, so it never competes with the button's accessible name. */}
          <path d="M30 21.5a4.2 4.2 0 1 0 0 6" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M32.5 20.5l3.2 8.6 3.2-8.6" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M23 36h18M23 41h18M23 46h12" stroke={INK} strokeOpacity=".45" strokeWidth="1.6" />
        </Tile>
      );
    case 'polywa':
      return (
        <Tile bg={INK} line="rgba(255,255,255,.08)">
          <path d="M14 40 L24 24 L32 40 L40 24 L50 40" fill="none" stroke={SIGNAL} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="24" cy="24" r="4" fill={PAPER} />
          <circle cx="32" cy="40" r="4" fill={PAPER} />
          <circle cx="40" cy="24" r="4" fill={PAPER} />
        </Tile>
      );
    case 'mail':
      return (
        <Tile bg={KRAFT}>
          <rect x="12" y="19" width="40" height="27" rx="2.5" fill="#fbf8f2" />
          <path d="M13 21l19 14 19-14" fill="none" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="48" cy="19" r="5" fill={SIGNAL} />
        </Tile>
      );
    case 'learn':
      return (
        <Tile bg="#2b2a26" line="rgba(255,255,255,.08)">
          {[3, 2, 1].map((done, row) =>
            [0, 1, 2].map((i) => (
              <rect key={`${row}-${i}`} x={14 + i * 13} y={19 + row * 10} width="10" height="6" rx="1.5" fill={i < done ? SIGNAL : 'rgba(239,233,222,.22)'} />
            )),
          )}
        </Tile>
      );
    case 'trash':
      return (
        <Tile bg="#d8d2c6">
          <path d="M19 22h26l-2.5 26a3 3 0 0 1-3 2.7H24.5a3 3 0 0 1-3-2.7z" fill="#f4f0e8" stroke={INK} strokeOpacity=".5" strokeWidth="1.4" />
          <path d="M16 20h32M27 20v-3h10v3" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path d="M27 28v16M32 28v16M37 28v16" stroke={INK} strokeOpacity=".35" strokeWidth="1.4" />
        </Tile>
      );
    case 'about':
      return (
        <Tile bg={PAPER}>
          <g transform="translate(9 17) scale(1.15)"><Mark color={INK} /></g>
        </Tile>
      );
  }
}

/**
 * The personal mark: a polymer repeat unit, [AB]ₙ. A for Aziz, B for Biçer, n because the work repeats
 * (sample, measure, decide). Polywa's chain glyph is its sibling, not its copy.
 */
export function Mark({ color = 'currentColor', accent = SIGNAL }: { color?: string; accent?: string }) {
  return (
    <svg viewBox="0 0 40 26" width="40" height="26" aria-hidden focusable="false" className="ab-mark">
      <path d="M6 2H2v22h4" fill="none" stroke={color} strokeWidth="2.2" />
      <path d="M28 2h4v22h-4" fill="none" stroke={color} strokeWidth="2.2" />
      {/* Letters drawn as strokes (not <text>): crisp at any size and silent for screen readers. */}
      <path d="M8.5 19L12 7l3.5 12M9.8 15h4.4" fill="none" stroke={color} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M18 7v12h4.1a3 3 0 0 0 0-6H18m0 0h3.5a3 3 0 0 0 0-6H18" fill="none" stroke={color} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M34.5 25v-4.6m0 1.4q0-1.8 1.9-1.8t1.8 1.8V25" fill="none" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
