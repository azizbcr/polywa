'use client';
import { useState } from 'react';
import { ProgressButton } from '@/components/motion/ProgressButton';
import { useLocale, useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/navigation';
import { supabaseBrowser } from '@/lib/supabase/client';

const inputCls = 'w-full rounded-sm border border-border bg-surface px-2.5 py-2 text-sm text-fg';

export function AuthForm({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const t = useTranslations('auth');
  const locale = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const redirectTo = () => `${window.location.origin}/auth/callback?next=/${locale}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const db = supabaseBrowser();
    if (mode === 'sign-in') {
      const { error } = await db.auth.signInWithPassword({ email, password });
      if (error) setMessage({ tone: 'err', text: t('error', { message: error.message }) });
      else router.push('/');
    } else {
      const { error } = await db.auth.signUp({ email, password, options: { emailRedirectTo: redirectTo(), data: { locale, display_name: name } } });
      setMessage(error ? { tone: 'err', text: t('error', { message: error.message }) } : { tone: 'ok', text: t('checkEmailConfirm') });
    }
    setBusy(false);
  };

  const magicLink = async () => {
    setBusy(true);
    const { error } = await supabaseBrowser().auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo(), shouldCreateUser: false } });
    setMessage(error ? { tone: 'err', text: t('error', { message: error.message }) } : { tone: 'ok', text: t('magicLinkSent') });
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4 rounded-md border border-border bg-surface p-6">
      <h1 className="text-xl font-semibold">{mode === 'sign-in' ? t('signIn') : t('signUp')}</h1>
      {mode === 'sign-up' && (
        <label className="block text-sm">{t('displayName')}<input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className={inputCls} /></label>
      )}
      <label className="block text-sm">{t('email')}<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} /></label>
      <label className="block text-sm">
        {t('password')}
        <input type="password" required minLength={8} autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
        {mode === 'sign-up' && <span className="text-xs text-fg-muted">{t('passwordHint')}</span>}
      </label>
      {mode === 'sign-up' && (
        <p className="text-sm leading-relaxed text-fg-muted">
          {t.rich('privacyNote', { link: (c) => <Link href="/privacy" className="text-primary underline underline-offset-2">{c}</Link> })}
        </p>
      )}
      {message && <p role="status" className={`text-sm ${message.tone === 'ok' ? 'text-success' : 'text-danger'}`}>{message.text}</p>}
      <ProgressButton busy={busy} className="w-full rounded-sm bg-primary px-4 py-2 text-sm font-medium text-on-primary disabled:opacity-50">{mode === 'sign-in' ? t('signIn') : t('signUp')}</ProgressButton>
      {mode === 'sign-in' && (
        <>
          <p className="text-center text-xs text-fg-muted">{t('or')}</p>
          <ProgressButton type="button" busy={busy} disabled={!email} onClick={magicLink} className="w-full rounded-sm border border-border px-4 py-2 text-sm disabled:opacity-50">{t('sendMagicLink')}</ProgressButton>
        </>
      )}
      <p className="text-center text-sm text-fg-muted">
        {mode === 'sign-in' ? t('noAccount') : t('haveAccount')}{' '}
        <Link href={mode === 'sign-in' ? '/auth/sign-up' : '/auth/sign-in'} className="text-primary hover:underline">{mode === 'sign-in' ? t('signUp') : t('signIn')}</Link>
      </p>
    </form>
  );
}
