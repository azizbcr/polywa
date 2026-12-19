'use client';
import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { AppId } from '../content';
import type { AppProps } from '../types';

/** Each app is its own chunk and only loads when its window opens. */
const loading = () => <div className="ab-pad ab-small" aria-busy="true">…</div>;
export const APPS: Record<AppId, ComponentType<AppProps>> = {
  projects: dynamic(() => import('./Projects'), { loading }),
  terminal: dynamic(() => import('./Terminal'), { loading }),
  dsc: dynamic(() => import('./DscAnalyzer'), { loading }),
  notes: dynamic(() => import('./Notes'), { loading }),
  preview: dynamic(() => import('./Preview'), { loading }),
  polywa: dynamic(() => import('./PolywaApp'), { loading }),
  mail: dynamic(() => import('./Mail'), { loading }),
  activity: dynamic(() => import('./Activity'), { loading }),
  trash: dynamic(() => import('./Trash'), { loading }),
  profile: dynamic(() => import('./Profile'), { loading }),
};

/** Default window sizes on the desktop (px). Height is clamped to the free desk area. */
export const SIZES: Record<AppId, [number, number]> = {
  projects: [900, 600],
  terminal: [640, 440],
  dsc: [980, 560],
  notes: [760, 500],
  preview: [780, 720],
  polywa: [760, 620],
  mail: [600, 560],
  activity: [640, 320],
  trash: [520, 380],
  profile: [380, 470],
};

export const DARK: ReadonlySet<AppId> = new Set<AppId>(['terminal']);
