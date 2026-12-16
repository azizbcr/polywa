'use client';
import { useRef, useState } from 'react';

/**
 * Hold to confirm, for destructive actions: press and hold (pointer, Enter or Space) while a fill
 * crosses the button; letting go early cancels. A quick tap shows `hint` instead of acting.
 * The fill is a keyframe animation (not a transition) so it still works under reduced motion.
 */
export function HoldButton({ onConfirm, hint, className = '', disabled, children, ms = 900 }: { onConfirm: () => void; hint: string; className?: string; disabled?: boolean; children: React.ReactNode; ms?: number }) {
  const [holding, setHolding] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const hintTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const start = () => {
    if (disabled) return;
    setShowHint(false);
    setHolding(true);
  };
  const stop = () => {
    if (!holding) return;
    setHolding(false);
    setShowHint(true);
    clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setShowHint(false), 2200);
  };

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        disabled={disabled}
        aria-description={hint}
        title={hint}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start();
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
            e.preventDefault();
            start();
          }
        }}
        onKeyUp={(e) => (e.key === 'Enter' || e.key === ' ') && stop()}
        onBlur={stop}
        onContextMenu={(e) => e.preventDefault()}
        className={`hold-btn relative select-none overflow-hidden ${className}`}
        style={{ ['--hold-ms' as string]: `${ms}ms`, touchAction: 'none' }}
      >
        {holding && (
          <span
            aria-hidden
            className="hold-fill"
            onAnimationEnd={() => {
              setHolding(false);
              onConfirm();
            }}
          />
        )}
        <span className="relative">{children}</span>
      </button>
      {showHint && (
        <span role="status" className="hold-hint absolute bottom-full right-0 mb-1 whitespace-nowrap rounded-sm bg-ink px-2 py-1 text-xs text-white">
          {hint}
        </span>
      )}
    </span>
  );
}
