'use client';
import { useEffect, useRef, useState } from 'react';
import { type Copy, CONTACT, type Lang } from './content';

/* ---------- CV download: asks who is downloading (aziz's choice), never blocks the file ---------- */

export function CvDialog({ c, lang, onClose }: { c: Copy; lang: Lang; onClose: () => void }) {
  const d = c.preview.dl;
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
  }, []);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    setBusy(true);
    try {
      const ac = new AbortController();
      const t = setTimeout(() => ac.abort(), 4000);
      await fetch('/api/cv-download', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: name.trim(), company: company.trim(), lang }), signal: ac.signal });
      clearTimeout(t);
    } catch { /* the download never depends on the log */ }
    const a = document.createElement('a');
    a.href = CONTACT.pdf[lang];
    a.download = '';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setBusy(false);
    onClose();
  };
  return (
    <dialog ref={ref} className="ab-sheet" aria-labelledby="ab-dl-title" onClose={onClose} onCancel={onClose}>
      <form onSubmit={submit}>
        <h2 id="ab-dl-title">{d.title}</h2>
        <p>{d.intro}</p>
        <label className="ab-field"><span>{d.name}</span><input required minLength={2} maxLength={120} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" autoFocus /></label>
        <label className="ab-field"><span>{d.company}</span><input maxLength={160} value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" /></label>
        <p className="ab-sub">{d.kvkk} <a href={d.privacyHref} target="_blank" rel="noopener">{d.privacy}</a></p>
        <div className="ab-row is-end">
          <button type="button" className="ab-btn is-quiet" onClick={onClose}>{d.cancel}</button>
          <button type="submit" className="ab-btn is-signal" disabled={busy}>{busy ? d.busy : d.go}</button>
        </div>
      </form>
    </dialog>
  );
}
