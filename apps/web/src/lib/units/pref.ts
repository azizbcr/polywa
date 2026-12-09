'use client';

import { useSyncExternalStore } from 'react';
import type { UnitSystem } from './convert';

const KEY = 'polywa.units';
const EVENT = 'polywa:units';

function read(): UnitSystem {
  try {
    return window.localStorage.getItem(KEY) === 'us' ? 'us' : 'si';
  } catch {
    return 'si';
  }
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

/** The reader's unit system. Server render is always SI (what the sources print); the browser switches after hydration. */
export function useUnitSystem(): UnitSystem {
  return useSyncExternalStore(subscribe, read, () => 'si');
}

export function setUnitSystem(u: UnitSystem) {
  try {
    window.localStorage.setItem(KEY, u);
  } catch {
    /* private mode: still switch for this page */
  }
  window.dispatchEvent(new Event(EVENT));
}
