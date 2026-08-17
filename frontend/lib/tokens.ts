/**
 * Design tokens lifted verbatim from the Riverwalk prototype so the
 * dynamic build renders pixel-identically to the static reference.
 */
export const color = {
  bg: '#FAF5EC',
  bgAlt: '#F3EADC',
  bgWarm: '#EFE4D2',
  bgDeep: '#E4D5BE',
  ink: '#241813',
  inkSoft: '#4A382E',
  muted: '#7C6A5B',
  faint: '#A79482',
  cream: '#FAF5EC',
  field: '#FFFDF8',
  error: '#8C3A28',
  seasonal: '#3E4A36',
  accent: 'var(--accent, #5E6E52)',
};

export const font = {
  display: "'Newsreader', Georgia, serif",
  body: "'Instrument Sans', Helvetica, Arial, sans-serif",
  mono: "'IBM Plex Mono', ui-monospace, monospace",
};

export const line = {
  hair: '1px solid rgba(36,24,19,0.14)',
  soft: '1px solid rgba(36,24,19,0.16)',
  medium: '1px solid rgba(36,24,19,0.18)',
  strong: '1px solid rgba(36,24,19,0.28)',
  onDark: '1px solid rgba(250,245,236,0.16)',
};

/** Shared section padding used across every screen. */
export const pagePad = 'clamp(22px,5vw,80px)';
export const maxWidth = 1560;

/** The eyebrow label style repeated throughout the design. */
export const eyebrow: React.CSSProperties = {
  fontFamily: font.mono,
  fontSize: '10.5px',
  letterSpacing: '0.2em',
  textTransform: 'uppercase',
  color: color.muted,
};

export const monoSmall: React.CSSProperties = {
  fontFamily: font.mono,
  fontSize: '10px',
  letterSpacing: '0.16em',
  textTransform: 'uppercase',
  color: color.muted,
};

/** Primary dark button. */
export const btnPrimary: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '12px',
  minHeight: 52,
  padding: '16px 28px',
  background: color.ink,
  color: color.cream,
  border: `1px solid ${color.ink}`,
  borderRadius: 2,
  cursor: 'pointer',
  fontSize: '12.5px',
  fontWeight: 500,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  transition: 'background-color 340ms ease, border-color 340ms ease',
};

/** Outlined secondary button. */
export const btnGhost: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '10px',
  minHeight: 52,
  padding: '16px 26px',
  background: 'none',
  color: color.ink,
  border: '1px solid rgba(36,24,19,0.28)',
  borderRadius: 2,
  cursor: 'pointer',
  fontSize: '12.5px',
  fontWeight: 500,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  transition: 'border-color 340ms ease, background-color 340ms ease',
};

/** Underlined text link/button. */
export const btnText: React.CSSProperties = {
  alignSelf: 'flex-start',
  background: 'none',
  border: 0,
  padding: '12px 2px',
  minHeight: 44,
  cursor: 'pointer',
  color: color.ink,
  fontSize: '13.5px',
  letterSpacing: '0.06em',
  textDecoration: 'underline',
  textUnderlineOffset: '5px',
  textDecorationThickness: '1px',
};

export const h2Display: React.CSSProperties = {
  margin: 0,
  fontFamily: font.display,
  fontWeight: 300,
  fontSize: 'clamp(34px,4.6vw,66px)',
  lineHeight: 1,
  letterSpacing: '-0.025em',
};

export const h1Display: React.CSSProperties = {
  margin: 0,
  fontFamily: font.display,
  fontWeight: 300,
  fontSize: 'clamp(42px,6.4vw,102px)',
  lineHeight: 0.95,
  letterSpacing: '-0.035em',
};

/** Chip / filter pill, in active and idle variants. */
export const chip = (active: boolean): React.CSSProperties => ({
  minHeight: 44,
  padding: '11px 17px',
  background: active ? color.ink : 'none',
  color: active ? color.cream : color.inkSoft,
  border: active ? `1px solid ${color.ink}` : '1px solid rgba(36,24,19,0.2)',
  borderRadius: 2,
  cursor: 'pointer',
  fontSize: '12.5px',
  letterSpacing: '0.06em',
  transition: 'border-color 260ms ease, color 260ms ease, background-color 260ms ease',
});

/** Placeholder note block shown when showPlaceholders is on. */
export const markerNote: React.CSSProperties = {
  margin: 0,
  padding: '14px 16px',
  borderLeft: `2px solid ${color.accent}`,
  background: 'rgba(94,110,82,0.07)',
  fontFamily: font.mono,
  fontSize: '11.5px',
  lineHeight: 1.6,
  color: color.inkSoft,
};

export const section = (extra: React.CSSProperties = {}): React.CSSProperties => ({
  padding: `clamp(64px,9vw,140px) ${pagePad}`,
  ...extra,
});

export const container: React.CSSProperties = {
  maxWidth,
  margin: '0 auto',
};
