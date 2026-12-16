'use client';

import { useTranslations } from 'next-intl';
import { Glide } from '@/components/motion/Glide';
import type { UnitSystem } from '@/lib/units/convert';
import { setUnitSystem, useUnitSystem } from '@/lib/units/pref';

/** SI / US switch. The choice is remembered in this browser. */
export function UnitToggle() {
  const system = useUnitSystem();
  const t = useTranslations('units');
  return (
    <Glide role="group" aria-label={t('label')} className="flex rounded-md border border-border bg-surface p-0.5 text-sm" indicator="rounded-[4px] bg-fg">
      {(['si', 'us'] as UnitSystem[]).map((u) => (
        <button
          key={u}
          type="button"
          aria-pressed={system === u}
          onClick={() => setUnitSystem(u)}
          title={t(`${u}Hint`)}
          className={`glide-bg rounded-[4px] px-3 py-1 font-semibold ${system === u ? 'bg-fg text-bg' : 'text-fg hover:text-primary'}`}
        >
          {t(u)}
        </button>
      ))}
    </Glide>
  );
}
