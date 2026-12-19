import type { AppId } from './content';

/**
 * App icons in the macOS style: rounded tiles with a soft gradient, a light top sheen and a clear glyph.
 * Drawn here (no Apple artwork): each glyph shows what the app is about.
 */

type Grad = [string, string];

function Tile({ id, bg, children, sheen = true }: { id: string; bg: Grad; children: React.ReactNode; sheen?: boolean }) {
  const g = `ab-g-${id}`;
  return (
    <svg viewBox="0 0 64 64" aria-hidden focusable="false" className="ab-icon">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={bg[0]} />
          <stop offset="1" stopColor={bg[1]} />
        </linearGradient>
        <linearGradient id={`${g}-s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".34" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="14" fill={`url(#${g})`} />
      {children}
      {sheen && <rect x="2" y="2" width="60" height="60" rx="14" fill={`url(#${g}-s)`} />}
      <rect x="2.5" y="2.5" width="59" height="59" rx="13.5" fill="none" stroke="#000" strokeOpacity=".12" />
    </svg>
  );
}

export function AppIcon({ id }: { id: AppId }) {
  switch (id) {
    case 'me':
      return (
        <Tile id="me" bg={['#ffd38a', '#f08a3c']}>
          <rect x="13" y="12" width="38" height="42" rx="6" fill="#fffaf2" />
          <path d="M13 18a6 6 0 0 1 6-6h26a6 6 0 0 1 6 6v4H13z" fill="#f2a65a" />
          <circle cx="32" cy="32" r="7" fill="#d9752e" />
          <path d="M20 49c1.6-6.4 6.4-9.4 12-9.4s10.4 3 12 9.4" fill="#d9752e" />
        </Tile>
      );
    case 'finder':
      return (
        <Tile id="finder" bg={['#7fd3ff', '#1677f2']}>
          <path d="M11 21a4 4 0 0 1 4-4h11l4 4h19a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4z" fill="#cfeaff" />
          <path d="M11 27h42v18a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4z" fill="#fff" />
          <path d="M11 27h42v4H11z" fill="#9bd1ff" opacity=".6" />
          <path d="M22 38h20" stroke="#1677f2" strokeWidth="2.6" strokeLinecap="round" />
        </Tile>
      );
    case 'dsc':
      return (
        <Tile id="dsc" bg={['#3a3a3f', '#141416']}>
          <defs>
            <linearGradient id="ab-dsc-peak" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffb340" />
              <stop offset="1" stopColor="#ff3b30" />
            </linearGradient>
          </defs>
          <g stroke="#fff" strokeOpacity=".09" strokeWidth="1">
            {[18, 28, 38, 48].map((y) => <path key={y} d={`M9 ${y}h46`} />)}
            {[20, 32, 44].map((x) => <path key={x} d={`M${x} 10v44`} />)}
          </g>
          <path d="M29 24c2 .5 3 4 4.5 14 .8 5 1.8 5 3 0 1.2-6 2.5-12 5-13z" fill="url(#ab-dsc-peak)" opacity=".9" />
          <path d="M10 21c8 1 14 2 18 3 2 .5 3.5 4 5 14 .8 5 1.8 5 3 0 1.2-6 2.5-12 5-13l12-1" fill="none" stroke="#ffd60a" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </Tile>
      );
    case 'terminal':
      return (
        <Tile id="terminal" bg={['#4b4b50', '#1c1c1e']}>
          <rect x="9" y="11" width="46" height="42" rx="5" fill="#0d0d0e" stroke="#fff" strokeOpacity=".14" />
          <path d="M16 23l7 6-7 6" fill="none" stroke="#e5e5ea" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M27 36h11" stroke="#e5e5ea" strokeWidth="2.8" strokeLinecap="round" />
        </Tile>
      );
    case 'notes':
      return (
        <Tile id="notes" bg={['#ffffff', '#ececef']}>
          <path d="M2 16a14 14 0 0 1 14-14h32a14 14 0 0 1 14 14v4H2z" fill="#ffd60a" />
          <path d="M2 20h60" stroke="#e8b800" strokeWidth="1.4" />
          <g stroke="#c7c7cc" strokeWidth="1.3" strokeDasharray="1.6 2.2">
            {[30, 38, 46, 54].map((y) => <path key={y} d={`M10 ${y}h44`} />)}
          </g>
          <path d="M12 30h28M12 38h34M12 46h20" stroke="#3a3a3c" strokeWidth="2.3" strokeLinecap="round" />
        </Tile>
      );
    case 'preview':
      return (
        <Tile id="preview" bg={['#e9f3ff', '#b9d6f5']}>
          <path d="M18 9h21l9 9v37a1.5 1.5 0 0 1-1.5 1.5h-28A1.5 1.5 0 0 1 17 55V10.5A1.5 1.5 0 0 1 18 9z" fill="#fff" />
          <path d="M39 9v9h9" fill="#dfe6ee" />
          <path d="M29.5 21.5a4.2 4.2 0 1 0 0 6" fill="none" stroke="#1c1c1e" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M32 20.5l3.2 8.6 3.2-8.6" fill="none" stroke="#1c1c1e" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22 35h20M22 40h20M22 45h13" stroke="#8e8e93" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="34" y="44" width="18" height="10" rx="2.5" fill="#ff3b30" />
          <path d="M37.5 51.5v-5h2a1.5 1.5 0 0 1 0 3h-2M42.5 51.5v-5h1.4a2.5 2.5 0 0 1 0 5zM48.5 46.5h-2.6v5M45.9 49h2.2" fill="none" stroke="#fff" strokeWidth="1.1" strokeLinejoin="round" />
        </Tile>
      );
    case 'polywa':
      return (
        <Tile id="polywa" bg={['#ff9a52', '#8b2ff2']}>
          <path d="M14 40 L24 24 L32 40 L40 24 L50 40" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="24" cy="24" r="4.4" fill="#fff" />
          <circle cx="32" cy="40" r="4.4" fill="#fff" />
          <circle cx="40" cy="24" r="4.4" fill="#fff" />
        </Tile>
      );
    case 'mail':
      return (
        <Tile id="mail" bg={['#6ac8ff', '#0a63e6']}>
          <rect x="11" y="18" width="42" height="29" rx="4" fill="#fff" />
          <path d="M12.5 20.5L32 35l19.5-14.5" fill="none" stroke="#0a63e6" strokeOpacity=".55" strokeWidth="2.2" strokeLinejoin="round" />
        </Tile>
      );
    case 'learn':
      return (
        <Tile id="learn" bg={['#7ee08a', '#1aa34a']}>
          <path d="M8 26l24-11 24 11-24 11z" fill="#fff" />
          <path d="M18 31v9c7 5 21 5 28 0v-9l-14 6.5z" fill="#eafff0" />
          <path d="M52 28v11" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="52" cy="41" r="2.6" fill="#fff" />
        </Tile>
      );
    case 'trash':
      return (
        <svg viewBox="0 0 64 64" aria-hidden focusable="false" className="ab-icon">
          <defs>
            <linearGradient id="ab-trash-g" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f2f2f5" stopOpacity=".95" />
              <stop offset="1" stopColor="#b9b9c0" stopOpacity=".95" />
            </linearGradient>
          </defs>
          <path d="M14 15h36l-3.4 40.4a4 4 0 0 1-4 3.6H21.4a4 4 0 0 1-4-3.6z" fill="url(#ab-trash-g)" stroke="#8e8e93" strokeOpacity=".6" />
          <ellipse cx="32" cy="15" rx="18" ry="3.6" fill="#e5e5ea" stroke="#8e8e93" strokeOpacity=".6" />
          <g stroke="#8e8e93" strokeOpacity=".55" strokeWidth="1.3">
            <path d="M24 21l1.4 33M32 21v33M40 21l-1.4 33" />
            <path d="M16 28h32M17 38h30M18 48h28" />
          </g>
        </svg>
      );
    case 'about':
      return (
        <Tile id="about" bg={['#5a5a60', '#1c1c1e']}>
          <g transform="translate(11 19) scale(1.05)"><Mark color="#fff" accent="#ff9f0a" /></g>
        </Tile>
      );
  }
}

/** A PDF file as Finder shows it on the desktop: a white page with a folded corner and a red badge. */
export function PdfFile() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden focusable="false" className="ab-icon is-file">
      <path d="M15 3h24l12 12v44a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="#fff" stroke="#000" strokeOpacity=".12" />
      <path d="M39 3v10a2 2 0 0 0 2 2h10" fill="#e5e5ea" />
      <g stroke="#c7c7cc" strokeWidth="1.6" strokeLinecap="round"><path d="M20 22h16M20 27h24M20 32h24M20 37h18" /></g>
      <rect x="18" y="44" width="28" height="11" rx="3" fill="#ff3b30" />
      <path d="M23.5 52.5v-6h2.2a1.7 1.7 0 0 1 0 3.4h-2.2M29.5 52.5v-6h1.6a3 3 0 0 1 0 6zM40 46.5h-3.2v6M36.8 49.4h2.6" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

/** A plain macOS-style blue folder. */
export function FolderIcon() {
  return (
    <svg viewBox="0 0 64 52" aria-hidden focusable="false" className="ab-icon is-folder">
      <defs>
        <linearGradient id="ab-fold-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5fb2f5" /><stop offset="1" stopColor="#3b8fe0" /></linearGradient>
        <linearGradient id="ab-fold-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd0ff" /><stop offset="1" stopColor="#5db3f7" /></linearGradient>
      </defs>
      <path d="M2 8a5 5 0 0 1 5-5h15l6 5h29a5 5 0 0 1 5 5v30a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill="url(#ab-fold-b)" />
      <path d="M2 16a4 4 0 0 1 4-4h52a4 4 0 0 1 4 4v29a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="url(#ab-fold-f)" />
      <path d="M2 16a4 4 0 0 1 4-4h52a4 4 0 0 1 4 4" fill="none" stroke="#fff" strokeOpacity=".5" />
    </svg>
  );
}

/**
 * The personal mark: a polymer repeat unit, [AB]ₙ. A for Aziz, B for Biçer, n because the work repeats
 * (sample, measure, decide).
 */
export function Mark({ color = 'currentColor', accent = '#ff9f0a' }: { color?: string; accent?: string }) {
  return (
    <svg viewBox="0 0 40 26" width="40" height="26" aria-hidden focusable="false" className="ab-mark">
      <path d="M6 2H2v22h4" fill="none" stroke={color} strokeWidth="2.2" />
      <path d="M28 2h4v22h-4" fill="none" stroke={color} strokeWidth="2.2" />
      <path d="M8.5 19L12 7l3.5 12M9.8 15h4.4" fill="none" stroke={color} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M18 7v12h4.1a3 3 0 0 0 0-6H18m0 0h3.5a3 3 0 0 0 0-6H18" fill="none" stroke={color} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M34.5 25v-4.6m0 1.4q0-1.8 1.9-1.8t1.8 1.8V25" fill="none" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Round avatar with initials (no photo on the site). */
export function Avatar({ size = 64 }: { size?: number }) {
  return (
    <span className="ab-avatar" style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden>
      AB
    </span>
  );
}

/* Small line glyphs for the menu bar and Control Center. */
export const Glyph = {
  search: <svg viewBox="0 0 16 16" aria-hidden><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M10.4 10.4L14 14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>,
  control: <svg viewBox="0 0 16 16" aria-hidden><rect x="1.5" y="3" width="13" height="4" rx="2" fill="none" stroke="currentColor" strokeWidth="1.3" /><circle cx="11.5" cy="5" r="1.4" fill="currentColor" /><rect x="1.5" y="9" width="13" height="4" rx="2" fill="none" stroke="currentColor" strokeWidth="1.3" /><circle cx="4.5" cy="11" r="1.4" fill="currentColor" /></svg>,
  wifi: <svg viewBox="0 0 16 12" aria-hidden><path d="M8 11.5l2.2-2.7a3.4 3.4 0 0 0-4.4 0z" fill="currentColor" /><path d="M3.6 6.3a6.9 6.9 0 0 1 8.8 0l-1.2 1.5a5 5 0 0 0-6.4 0z" fill="currentColor" /><path d="M1.2 3.4a10.6 10.6 0 0 1 13.6 0l-1.2 1.5a8.7 8.7 0 0 0-11.2 0z" fill="currentColor" /></svg>,
  battery: <svg viewBox="0 0 26 12" aria-hidden><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor" strokeOpacity=".55" /><rect x="2" y="2" width="19" height="8" rx="1.6" fill="currentColor" /><rect x="23.5" y="4" width="1.8" height="4" rx=".9" fill="currentColor" fillOpacity=".55" /></svg>,
  moon: <svg viewBox="0 0 20 20" aria-hidden><path d="M15.5 12.8A6.5 6.5 0 0 1 7.2 4.5a6.5 6.5 0 1 0 8.3 8.3z" fill="currentColor" /></svg>,
  motion: <svg viewBox="0 0 20 20" aria-hidden><circle cx="13" cy="10" r="3.6" fill="currentColor" /><path d="M2 7h5M3 10h5M2 13h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>,
  globe: <svg viewBox="0 0 20 20" aria-hidden><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M3 10h14M10 3c2.2 2.2 2.2 11.8 0 14M10 3c-2.2 2.2-2.2 11.8 0 14" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>,
  doc: <svg viewBox="0 0 20 20" aria-hidden><path d="M5 2.5h7l3.5 3.5v11.5H5z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /><path d="M8 10h5M8 13h5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>,
};
