/** Small stroke icon set (24px grid, currentColor) for navigation and cards. */
type P = { className?: string };
const base = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };

export const IconHome = ({ className }: P) => (
  <svg {...base} className={className}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" /></svg>
);
/** Hexagonal ring: materials. */
export const IconMaterials = ({ className }: P) => (
  <svg {...base} className={className}><path d="m12 2.5 8 4.6v9.8l-8 4.6-8-4.6V7.1z" /><path d="m12 8 3.5 2v4L12 16l-3.5-2v-4z" /></svg>
);
/** Pendulum tester / gauge: test equipment. */
export const IconTesting = ({ className }: P) => (
  <svg {...base} className={className}><path d="M4 21h16" /><path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" /><path d="M12 6v7" /><circle cx="12" cy="15" r="2" /><path d="M9 9h6" /></svg>
);
export const IconCompare = ({ className }: P) => (
  <svg {...base} className={className}><rect x="3" y="4" width="7" height="16" rx="1.5" /><rect x="14" y="4" width="7" height="16" rx="1.5" /><path d="M5.5 9h2M5.5 13h2M16.5 9h2M16.5 13h2" /></svg>
);
/** Sparkle + check: recommender. */
export const IconRecommend = ({ className }: P) => (
  <svg {...base} className={className}><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" /><circle cx="12" cy="12" r="3" /></svg>
);
export const IconMore = ({ className }: P) => (
  <svg {...base} className={className}><circle cx="5" cy="12" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="19" cy="12" r="1.2" /></svg>
);
export const IconCalculator = ({ className }: P) => (
  <svg {...base} className={className}><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" /></svg>
);
export const IconFlask = ({ className }: P) => (
  <svg {...base} className={className}><path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3" /><path d="M7 15h10" /></svg>
);
export const IconFactory = ({ className }: P) => (
  <svg {...base} className={className}><path d="M3 21V10l5 3V10l5 3V10l5 3V4h3v17z" /><path d="M7 17h2M12 17h2" /></svg>
);
export const IconBook = ({ className }: P) => (
  <svg {...base} className={className}><path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z" /><path d="M4 20a2 2 0 0 0 2 2h13v-4" /><path d="M9 7h6" /></svg>
);
export const IconSearch = ({ className }: P) => (
  <svg {...base} className={className}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const IconArrow = ({ className }: P) => (
  <svg {...base} className={className}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const IconBulb = ({ className }: P) => (
  <svg {...base} className={className}><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" /></svg>
);
/** Pellets with a fibre: additives and compounding. */
export const IconAdditive = ({ className }: P) => (
  <svg {...base} className={className}><circle cx="7" cy="8" r="3" /><circle cx="16.5" cy="7" r="2" /><circle cx="10" cy="17" r="3.5" /><path d="M15 14.5 21 20" /><path d="M14 18l5-6" /></svg>
);
/** Three chasing arrows in a triangle: recycling. */
export const IconRecycle = ({ className }: P) => (
  <svg {...base} className={className}><path d="M7.5 19.5H4.4a1.4 1.4 0 0 1-1.2-2.1l2.3-4" /><path d="m3.6 11.8 1.9 1.6 1.7-2" /><path d="M10.5 4.6 12 2.3l1.5 2.3 2.6 4.4" /><path d="m16.8 6.8-.7 2.2-2.3-.6" /><path d="M20.8 13.4l2 3.5a1.4 1.4 0 0 1-1.2 2.1H12" /><path d="m14 21.2-2-2.2 2-1.8" /></svg>
);
/** Grid of four tiles with one highlighted: application areas (markets). */
export const IconMarkets = ({ className }: P) => (
  <svg {...base} className={className}><rect x="3" y="3" width="7.5" height="7.5" rx="1.5" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" /><path d="M17.25 13.5v7.5M13.5 17.25H21" /></svg>
);
/** Tag: trade names / brands. */
export const IconTag = ({ className }: P) => (
  <svg {...base} className={className}><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z" /><circle cx="7.5" cy="7.5" r="1.5" /></svg>
);
/** Shield with a check: quality management. */
export const IconQuality = ({ className }: P) => (
  <svg {...base} className={className}><path d="M12 3 5 6v5.5c0 4.4 3 8 7 9.5 4-1.5 7-5.1 7-9.5V6z" /><path d="m8.8 12 2.2 2.2 4.4-4.6" /></svg>
);
