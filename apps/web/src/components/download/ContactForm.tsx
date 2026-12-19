'use client';

import { useId, useState } from 'react';

export interface ContactCopy {
  name: string;
  email: string;
  topic: string;
  topics: string[];
  message: string;
  send: string;
  how: string;
  need: string;
}

/**
 * A plain contact form with no server behind it on purpose: pressing send opens the visitor's own mail
 * app with the message filled in, addressed to the developer's published address. Nothing is stored
 * here. Fields are labelled, required ones say so, and errors are announced.
 */
export function ContactForm({ copy, to }: { copy: ContactCopy; to: string }) {
  const id = useId();
  const [err, setErr] = useState('');
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get('name') ?? '').trim();
    const msg = String(f.get('message') ?? '').trim();
    if (!name || !msg) { setErr(copy.need); return; }
    setErr('');
    const subject = `Polywa · ${f.get('topic')}`;
    const body = `${msg}\n\n— ${name}${f.get('email') ? ` <${f.get('email')}>` : ''}`;
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
  const field = 'mt-1.5 block w-full border border-border bg-surface px-3 py-3 text-base text-fg placeholder:text-fg-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary';
  return (
    <form onSubmit={submit} noValidate className="grid gap-5" aria-describedby={`${id}-how`}>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-fg">{copy.name} <span aria-hidden className="text-primary">*</span>
          <input name="name" required autoComplete="name" className={field} />
        </label>
        <label className="block text-sm font-medium text-fg">{copy.email}
          <input name="email" type="email" autoComplete="email" className={field} />
        </label>
      </div>
      <label className="block text-sm font-medium text-fg">{copy.topic}
        <select name="topic" className={field}>
          {copy.topics.map((x) => <option key={x}>{x}</option>)}
        </select>
      </label>
      <label className="block text-sm font-medium text-fg">{copy.message} <span aria-hidden className="text-primary">*</span>
        <textarea name="message" required rows={5} className={field} />
      </label>
      {err && <p role="alert" className="text-sm font-medium text-danger">{err}</p>}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="submit" className="btn-brand inline-flex min-h-12 items-center gap-3 bg-primary px-6 font-display text-lg font-bold text-on-primary [--btn-hover:var(--pw-ink)] dark:[--btn-hover:#fff] dark:hover:text-[#14171A]">
          {copy.send} <span aria-hidden>→</span>
        </button>
        <p id={`${id}-how`} className="max-w-[40ch] text-sm text-fg-muted">{copy.how}</p>
      </div>
    </form>
  );
}
