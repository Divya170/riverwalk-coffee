'use client';

import { color, font, btnGhost, pagePad } from '@/lib/tokens';

const wrap: React.CSSProperties = {
  maxWidth: 1560,
  margin: '0 auto',
  padding: `clamp(120px,16vw,200px) ${pagePad}`,
  display: 'flex',
  flexDirection: 'column',
  gap: '18px',
  alignItems: 'flex-start',
};

const note: React.CSSProperties = {
  margin: 0,
  fontFamily: font.mono,
  fontSize: '13px',
  lineHeight: 1.7,
  color: color.muted,
};

/** Full-page loading state shown while a screen's data is in flight. */
export function PageLoading({ label = 'Loading' }: { label?: string }) {
  return (
    <div style={wrap} role="status" aria-live="polite">
      <span
        style={{
          fontFamily: font.mono,
          fontSize: '10.5px',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: color.muted,
        }}
      >
        {label}
      </span>
      <span
        aria-hidden="true"
        style={{
          display: 'block',
          width: '120px',
          height: '1px',
          background: 'rgba(36,24,19,0.16)',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <span
          style={{
            position: 'absolute',
            inset: 0,
            background: color.accent,
            transformOrigin: 'left',
            animation: 'rwLoad 1200ms ease-in-out infinite',
          }}
        />
      </span>
    </div>
  );
}

/** Full-page error state with a retry affordance. */
export function PageError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div style={wrap} role="alert">
      <h2
        style={{
          margin: 0,
          fontFamily: font.display,
          fontWeight: 300,
          fontSize: 'clamp(28px,3.4vw,44px)',
          letterSpacing: '-0.025em',
        }}
      >
        This page didn&rsquo;t load
      </h2>
      <p style={{ ...note, maxWidth: '48ch' }}>{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} style={btnGhost}>
          Try again
        </button>
      )}
    </div>
  );
}

/** Inline empty state for filtered lists. */
export function EmptyState({
  message,
  actionLabel,
  onAction,
}: {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        alignItems: 'flex-start',
        paddingTop: '40px',
      }}
    >
      <p style={note}>{message}</p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} style={{ ...btnGhost, minHeight: 48 }}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

/** Skeleton block used while a filtered list refreshes in place. */
export function InlineLoading({ label = 'Loading' }: { label?: string }) {
  return (
    <p style={{ ...note, paddingTop: '40px' }} role="status" aria-live="polite">
      {label}…
    </p>
  );
}
