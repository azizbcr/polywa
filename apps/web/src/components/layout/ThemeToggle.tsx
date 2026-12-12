'use client';
import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';

type Mode = 'light' | 'dark' | 'system';

function apply(mode: Mode) {
  const dark = mode === 'dark' || (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
}

export function ThemeToggle() {
  const t = useTranslations('common');
  const [mode, setMode] = useState<Mode>('light');
  useEffect(() => {
    const saved = (localStorage.getItem('polywa-theme-v2') as Mode | null) ?? 'light';
    setMode(saved);
  }, []);
  const change = (m: Mode) => {
    setMode(m);
    localStorage.setItem('polywa-theme-v2', m);
    apply(m);
  };
  return (
    <label className="flex items-center gap-2 text-sm text-fg-muted">
      <span className="sr-only">{t('theme')}</span>
      <select value={mode} onChange={(e) => change(e.target.value as Mode)} className="min-h-11 rounded-sm border border-border bg-surface px-2 py-1 text-fg">
        <option value="system">{t('themeSystem')}</option>
        <option value="light">{t('themeLight')}</option>
        <option value="dark">{t('themeDark')}</option>
      </select>
    </label>
  );
}
