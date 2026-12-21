/**
 * Scripts for the phone on the home page scroll story (components/brand/PhoneDemo). Each chapter's phone plays
 * a short loop on real screens of the Polywa app: it scrolls, a finger taps, and the next screen pushes in
 * the way the app navigates.
 *
 * Screens are tall captures of the Flutter web build (390 pt wide at 2x, resized to 600 px, files in
 * public/app/story/). Every number here is in app points on that 390-wide canvas: `h` is the capture's
 * height, scroll targets move the content up by that many points, tap x/y are on the visible screen.
 * The app bar (56 pt) stays put, and the bottom tab bar (67 pt) too when `nav` is set. Keep scroll targets
 * at or below h - 876 - (nav ? 67 : 0), or the capture's own tab bar slides into view.
 * To recapture: `flutter build web --no-web-resources-cdn` in a copy of apps/mobile with the web platform
 * added, serve build/web, screenshot each route with Playwright at a 390 × h viewport, deviceScaleFactor 2.
 */

export interface DemoScreen {
  src: string;
  h: number;
  nav?: boolean;
}

export type DemoStep =
  | { do: 'wait'; ms: number }
  | { do: 'scroll'; to: number; ms: number }
  | { do: 'tap'; x: number; y: number }
  /** push: slides in from the right like a new page. pop: the current one slides back out. swap: same page, new state. */
  | { do: 'show'; screen: string; how: 'push' | 'pop' | 'swap' };

export interface PhoneDemoScript {
  start: string;
  screens: Record<string, DemoScreen>;
  steps: DemoStep[];
}

const s = (name: string, h: number, nav = false): DemoScreen => ({ src: `/app/story/${name}.webp`, h, nav });

/** Keyed by the basename of the chapter's static screenshot (story.chapters[].img in the brand.home messages). */
export const PHONE_DEMOS: Record<string, PhoneDemoScript> = {
  materials: {
    start: 'list',
    screens: { list: s('materials', 1700, true), pp: s('polymer-pp', 1500, true) },
    steps: [
      { do: 'wait', ms: 500 },
      { do: 'scroll', to: 560, ms: 2400 },
      { do: 'wait', ms: 500 },
      { do: 'scroll', to: 0, ms: 1300 },
      { do: 'wait', ms: 250 },
      { do: 'tap', x: 190, y: 286 },
      { do: 'show', screen: 'pp', how: 'push' },
      { do: 'wait', ms: 500 },
      { do: 'scroll', to: 420, ms: 2000 },
      { do: 'wait', ms: 1300 },
      { do: 'show', screen: 'list', how: 'pop' },
      { do: 'wait', ms: 600 },
    ],
  },
  'test-mfi': {
    start: 'mfi',
    screens: { mfi: s('test-mfi', 2000, true) },
    steps: [
      { do: 'wait', ms: 500 },
      { do: 'scroll', to: 520, ms: 2200 },
      { do: 'wait', ms: 900 },
      { do: 'scroll', to: 1000, ms: 1800 },
      { do: 'wait', ms: 1200 },
      { do: 'scroll', to: 0, ms: 1500 },
      { do: 'wait', ms: 700 },
    ],
  },
  'calc-filler': {
    start: 'empty',
    screens: { empty: s('calc-0', 900), resin: s('calc-1', 900), both: s('calc-2', 900) },
    steps: [
      { do: 'wait', ms: 600 },
      { do: 'tap', x: 195, y: 247 },
      { do: 'show', screen: 'resin', how: 'swap' },
      { do: 'wait', ms: 600 },
      { do: 'tap', x: 195, y: 299 },
      { do: 'show', screen: 'both', how: 'swap' },
      { do: 'wait', ms: 700 },
      { do: 'tap', x: 59, y: 459 },
      { do: 'wait', ms: 2800 },
      { do: 'show', screen: 'empty', how: 'swap' },
      { do: 'wait', ms: 400 },
    ],
  },
  quality: {
    start: 'quality',
    screens: { quality: s('quality', 1700, true) },
    steps: [
      { do: 'wait', ms: 500 },
      { do: 'scroll', to: 330, ms: 2000 },
      { do: 'wait', ms: 1400 },
      { do: 'scroll', to: 740, ms: 1600 },
      { do: 'wait', ms: 1000 },
      { do: 'scroll', to: 0, ms: 1500 },
      { do: 'wait', ms: 600 },
    ],
  },
  defects: {
    start: 'closed',
    screens: { closed: s('defects-a', 1500), open: s('defects-b', 1500) },
    steps: [
      { do: 'wait', ms: 600 },
      { do: 'tap', x: 195, y: 345 },
      { do: 'show', screen: 'open', how: 'swap' },
      { do: 'wait', ms: 900 },
      { do: 'scroll', to: 330, ms: 2000 },
      { do: 'wait', ms: 1800 },
      { do: 'scroll', to: 0, ms: 1200 },
      { do: 'wait', ms: 300 },
      { do: 'show', screen: 'closed', how: 'swap' },
      { do: 'wait', ms: 600 },
    ],
  },
};

export const demoKey = (img: string) => img.split('/').pop()!.replace(/\.\w+$/, '');

/** Durations of the moments that are not a wait or a scroll. */
export const TAP_MS = 620;
export const SHOW_MS = { push: 440, pop: 400, swap: 200 } as const;

export interface DemoFrame {
  screen: string;
  /** The screen being left during a show, with the show's progress 0..1. */
  from?: string;
  how?: 'push' | 'pop' | 'swap';
  p: number;
  scroll: Record<string, number>;
  tap?: { x: number; y: number; p: number };
}

const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const easeOut = (x: number) => 1 - (1 - x) ** 3;

export function demoLength(d: PhoneDemoScript) {
  return d.steps.reduce((n, st) => n + (st.do === 'wait' || st.do === 'scroll' ? st.ms : st.do === 'tap' ? TAP_MS : SHOW_MS[st.how]), 0);
}

/** State of the demo at time t (ms into the loop). Pure, so the loop can start anywhere and be interrupted. */
export function demoFrame(d: PhoneDemoScript, t: number): DemoFrame {
  const scroll: Record<string, number> = Object.fromEntries(Object.keys(d.screens).map((k) => [k, 0]));
  const f: DemoFrame = { screen: d.start, p: 1, scroll };
  let at = 0;
  for (const st of d.steps) {
    const ms = st.do === 'wait' || st.do === 'scroll' ? st.ms : st.do === 'tap' ? TAP_MS : SHOW_MS[st.how];
    const k = Math.min(1, Math.max(0, (t - at) / ms));
    if (t < at) break;
    if (st.do === 'scroll') {
      const from = scroll[f.screen]!;
      scroll[f.screen] = from + (st.to - from) * easeInOut(k);
    } else if (st.do === 'tap') {
      if (k < 1) f.tap = { x: st.x, y: st.y, p: k };
    } else if (st.do === 'show') {
      if (k < 1) { f.from = f.screen; f.how = st.how; f.p = easeOut(k); } else { f.from = undefined; f.how = undefined; f.p = 1; }
      f.screen = st.screen;
    }
    at += ms;
  }
  return f;
}
