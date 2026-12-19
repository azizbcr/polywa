/**
 * App icons for the personal site. Drawn here, not borrowed: each is a lab object (sample pan, specimen
 * folder, DSC trace, lab notebook…) on a graphite or paper tile, with the signal orange as the one accent.
 */
import type { AppId } from './content';

const Tile = ({ bg, children, ring }: { bg: string; children: React.ReactNode; ring?: string }) => (
  <svg viewBox="0 0 64 64" className="ab-glyph" aria-hidden="true" focusable="false">
    <rect x="2" y="2" width="60" height="60" rx="14" fill={bg} />
    <rect x="2.5" y="2.5" width="59" height="59" rx="13.5" fill="none" stroke={ring ?? 'rgba(255,255,255,0.14)'} />
    {children}
  </svg>
);

/** The personal mark: an aluminium DSC sample pan seen from above, crimped, with "ab" stamped in it. */
export function PanMark({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={className} aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="16" cy="16" r="10.5" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="1.6 1.6" opacity="0.7" />
      <text x="16" y="19.6" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="currentColor" fontFamily="var(--ab-mono), monospace">ab</text>
    </svg>
  );
}

export function AppIcon({ id }: { id: AppId }) {
  switch (id) {
    case 'projects': // a specimen folder with a punched tag
      return (
        <Tile bg="#e9e4da" ring="rgba(0,0,0,0.08)">
          <path d="M11 20a3 3 0 0 1 3-3h11l4 4h21a3 3 0 0 1 3 3v21a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3z" fill="#2a2e33" />
          <path d="M11 25a3 3 0 0 1 3-3h36a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3z" fill="#3a3f45" />
          <rect x="36" y="30" width="13" height="9" rx="1.5" fill="#f26b1d" />
          <circle cx="39" cy="34.5" r="1.4" fill="#3a3f45" />
        </Tile>
      );
    case 'terminal':
      return (
        <Tile bg="#16181b">
          <path d="M17 24l8 7-8 7" fill="none" stroke="#f26b1d" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M29 40h16" stroke="#e8e5df" strokeWidth="3.4" strokeLinecap="round" />
        </Tile>
      );
    case 'dsc': // the trace this site is built around: Tg step, cold crystallisation, melt
      return (
        <Tile bg="#1e2226">
          <path d="M12 46h40M12 46V14" stroke="#5a6068" strokeWidth="1.4" />
          <path d="M13 22h7c2 0 2 3 4 3h4c2 0 3-5 5-5s3 5 5 5h2c2 0 3 14 5 14s3-12 6-12h1" fill="none" stroke="#f26b1d" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="45" cy="39" r="2.2" fill="#e8e5df" />
        </Tile>
      );
    case 'notes': // ruled lab notebook with a margin line
      return (
        <Tile bg="#fbf6ea" ring="rgba(0,0,0,0.08)">
          <path d="M14 22h36M14 30h36M14 38h36M14 46h24" stroke="#c9c1b0" strokeWidth="1.6" />
          <path d="M21 12v42" stroke="#f26b1d" strokeWidth="1.6" />
          <rect x="2" y="2" width="60" height="9" rx="0" fill="#e2b862" opacity="0.9" />
        </Tile>
      );
    case 'preview': // the CV: a sheet with AB header block
      return (
        <Tile bg="#d9d4ca" ring="rgba(0,0,0,0.08)">
          <path d="M18 9h21l9 9v37H18z" fill="#fff" />
          <path d="M39 9v9h9" fill="#e7e2d8" />
          <rect x="22" y="22" width="14" height="5" fill="#17191c" />
          <path d="M22 32h22M22 37h22M22 42h16" stroke="#b9b2a5" strokeWidth="1.6" />
          <rect x="22" y="47" width="10" height="3" fill="#f26b1d" />
        </Tile>
      );
    case 'polywa': // Polywa's chain mark
      return (
        <Tile bg="#14171a">
          <path d="M14 42l9-14 9 14 9-14 9 14" fill="none" stroke="#f26b1d" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
          {[14, 23, 32, 41, 50].map((x, i) => (
            <circle key={x} cx={x} cy={i % 2 ? 28 : 42} r="3.2" fill="#fff" />
          ))}
        </Tile>
      );
    case 'mail':
      return (
        <Tile bg="#2f5d7c">
          <rect x="12" y="19" width="40" height="27" rx="3" fill="#f4f2ee" />
          <path d="M13 21l19 14 19-14" fill="none" stroke="#2f5d7c" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="48" cy="19" r="5" fill="#f26b1d" />
        </Tile>
      );
    case 'activity': // three stages, the current one unknown (hatched) on purpose
      return (
        <Tile bg="#1e2226">
          <rect x="13" y="38" width="10" height="10" rx="1.5" fill="#e8e5df" />
          <rect x="27" y="28" width="10" height="20" rx="1.5" fill="#8dbbdd" />
          <rect x="41" y="16" width="10" height="32" rx="1.5" fill="none" stroke="#f26b1d" strokeWidth="2" strokeDasharray="3 2" />
        </Tile>
      );
    case 'trash': // a specimen bin with a broken tensile bar
      return (
        <Tile bg="#d2cdc3" ring="rgba(0,0,0,0.08)">
          <path d="M18 22h28l-3 27a3 3 0 0 1-3 3H24a3 3 0 0 1-3-3z" fill="#5d6168" />
          <path d="M15 21h34" stroke="#3a3f45" strokeWidth="3" strokeLinecap="round" />
          <path d="M24 16h8l2 4-2 2h-8zM35 13l8 2-1 6-7-1-1-3z" fill="#f26b1d" />
        </Tile>
      );
    case 'profile':
      return (
        <Tile bg="#16181b">
          <g transform="translate(16 16)" color="#e8e5df">
            <PanMark size={32} />
          </g>
        </Tile>
      );
  }
}

/** Folder glyph used inside the Projects window. */
export function FolderGlyph({ accent = '#f26b1d' }: { accent?: string }) {
  return (
    <svg viewBox="0 0 64 52" className="ab-glyph" aria-hidden="true" focusable="false">
      <path d="M2 8a6 6 0 0 1 6-6h14l6 6h28a6 6 0 0 1 6 6v30a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6z" fill="#2a2e33" />
      <path d="M2 16a6 6 0 0 1 6-6h48a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6z" fill="#41464d" />
      <rect x="40" y="22" width="14" height="9" rx="1.5" fill={accent} />
    </svg>
  );
}
