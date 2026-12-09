import { CLASS_COLOR } from './classes';

const SIZES = {
  sm: { box: 'h-11 w-10', text: 13, step: 'h-2.5' },
  md: { box: 'h-16 w-14', text: 16, step: 'h-3.5' },
  case: { box: 'h-[4.75rem] w-[4.25rem]', text: 17, step: 'h-4' },
  lg: { box: 'h-28 w-24', text: 28, step: 'h-6' },
} as const;

/**
 * Polywa's mark for a polymer: a moulded colour-sample plaque, tinted by structure class.
 * Like the stepped sample chips every compounder keeps in a case, the lower part is a thinner,
 * lighter step; the abbreviation sits on the thick part as if moulded in.
 */
/** Natural (uncoloured) look of a moulded plaque, for the home page sample case. */
const FINISH = {
  clear: { bg: 'linear-gradient(155deg, rgb(255 255 255 / 0.28), rgb(255 255 255 / 0.06) 45%, rgb(255 255 255 / 0.14))', fg: '#FFFFFF', ring: 'inset 0 0 0 1px rgb(255 255 255 / 0.35), inset 0 1px 0 rgb(255 255 255 / 0.5)' },
  milky: { bg: '#E6EAE8', fg: '#13242B', ring: 'inset 0 1px 0 rgb(255 255 255 / 0.8), inset 0 -1px 0 rgb(0 0 0 / 0.15)' },
  ivory: { bg: '#E9DFC6', fg: '#13242B', ring: 'inset 0 1px 0 rgb(255 255 255 / 0.7), inset 0 -1px 0 rgb(0 0 0 / 0.15)' },
  tan: { bg: '#B99A6B', fg: '#FFFFFF', ring: 'inset 0 1px 0 rgb(255 255 255 / 0.3), inset 0 -1px 0 rgb(0 0 0 / 0.25)' },
} as const;
export type PlaqueFinish = keyof typeof FINISH;

export function Plaque({ abbreviation, structureClass, size = 'md', finish, className = '' }: { abbreviation: string; structureClass: string; size?: keyof typeof SIZES; finish?: PlaqueFinish; className?: string }) {
  const s = SIZES[size];
  const f = finish ? FINISH[finish] : null;
  // Long abbreviations (LLDPE, EPDM) shrink so they stay on one line.
  const fs = abbreviation.length > 4 ? s.text * 0.78 : abbreviation.length > 3 ? s.text * 0.88 : s.text;
  return (
    <span
      aria-hidden
      className={`relative flex shrink-0 flex-col overflow-hidden rounded-[3px] ${s.box} ${className}`}
      style={{
        background: f ? f.bg : (CLASS_COLOR[structureClass] ?? 'var(--pw-text-muted)'),
        boxShadow: f ? f.ring : 'inset 0 1px 0 rgb(255 255 255 / 0.22), inset 0 -1px 0 rgb(0 0 0 / 0.25)',
        backdropFilter: finish === 'clear' ? 'blur(2px)' : undefined,
      }}
    >
      <span className="flex flex-1 items-center justify-center font-display font-bold [font-stretch:80%]" style={{ fontSize: fs, letterSpacing: '-0.01em', color: f ? f.fg : '#fff' }}>
        {abbreviation}
      </span>
      <span className={`block ${s.step} border-t border-black/15 bg-white/18`} />
    </span>
  );
}
