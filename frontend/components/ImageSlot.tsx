'use client';

import { CSSProperties } from 'react';
import { color, font } from '@/lib/tokens';

interface Props {
  /** Slot identifier from the database, e.g. "rw-hero-1". */
  id?: string;
  /** Descriptive placeholder text shown until real photography lands. */
  placeholder?: string;
  /** Optional real image URL — when present it replaces the placeholder. */
  src?: string;
  dark?: boolean;
  style?: CSSProperties;
}

/**
 * Renders an empty, labelled photography slot — or the real image once
 * one has been supplied for that slot. Mirrors the <image-slot> element
 * used throughout the static prototype.
 */
export default function ImageSlot({ id, placeholder, src, dark = false, style }: Props) {
  const base: CSSProperties = {
    position: 'absolute',
    inset: 0,
    ...style,
  };

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={placeholder || ''}
        data-slot={id}
        style={{ ...base, width: '100%', height: '100%', objectFit: 'cover' }}
      />
    );
  }

  return (
    <div
      data-slot={id}
      role="img"
      aria-label={placeholder || 'Photography placeholder'}
      style={{
        ...base,
        display: 'grid',
        placeItems: 'center',
        padding: '16px',
        background: dark ? 'rgba(250,245,236,0.06)' : color.bgWarm,
        border: dark
          ? '1px dashed rgba(250,245,236,0.22)'
          : '1px dashed rgba(36,24,19,0.18)',
      }}
    >
      <span
        style={{
          fontFamily: font.mono,
          fontSize: '10.5px',
          lineHeight: 1.6,
          letterSpacing: '0.08em',
          textAlign: 'center',
          color: dark ? 'rgba(250,245,236,0.55)' : color.muted,
        }}
      >
        {placeholder || 'Image slot'}
      </span>
    </div>
  );
}
