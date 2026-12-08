/** Placeholder mark until the real logo arrives: a short polymer chain (three linked repeat units). */
export function Logo() {
  return (
    <svg aria-hidden width="22" height="22" viewBox="0 0 22 22" fill="none" className="shrink-0">
      <path d="M2 15 L7 7 L11 15 L15 7 L20 15" stroke="var(--pw-brand-teal)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="7" cy="7" r="2" fill="currentColor" />
      <circle cx="11" cy="15" r="2" fill="currentColor" />
      <circle cx="15" cy="7" r="2" fill="currentColor" />
    </svg>
  );
}
