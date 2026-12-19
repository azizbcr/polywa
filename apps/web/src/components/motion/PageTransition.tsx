'use client';

import { ViewTransition } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Page transitions (View Transitions API through React's <ViewTransition>).
 *
 * One motion language, several characters: every entrance uses the same easing (--ease-out) and the
 * same duration scale (--dur-1..4), and every exit is the same short fade. What changes per page is
 * the geometry of the reveal, chosen to echo what the page is about:
 *   home      vt-plot      the page is drawn in from the left, like a curve on a plotter
 *   tools     vt-feed      fed in from the top, like a sheet from a printer
 *   materials vt-aperture  opens from the centre outwards, like table columns spreading
 *   about     vt-focus     settles from a slight defocus, like a microscope finding the plane
 *   download  vt-iris      opens as a circle from the centre
 *   (others)  vt-fade      a short crossfade
 * CSS lives in globals.css (search "view transitions"). Browsers without support just swap pages.
 */
const KIND: [RegExp, string][] = [
  [/^\/[a-z]{2}\/?$/, 'vt-plot'],
  [/^\/[a-z]{2}\/tools/, 'vt-feed'],
  [/^\/[a-z]{2}\/materials/, 'vt-aperture'],
  [/^\/[a-z]{2}\/about/, 'vt-focus'],
  [/^\/[a-z]{2}\/download/, 'vt-iris'],
];

export function PageTransition({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? '/';
  const kind = KIND.find(([re]) => re.test(path))?.[1] ?? 'vt-fade';
  return (
    <ViewTransition enter={kind} exit="vt-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
