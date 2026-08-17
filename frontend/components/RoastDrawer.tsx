'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import ImageSlot from './ImageSlot';
import { useSite } from './SiteProvider';
import { Coffee, endpoints } from '@/lib/api';
import { useApi, useBodyLock, useEscapeKey } from '@/lib/hooks';
import { btnGhost, btnPrimary, color, font, markerNote } from '@/lib/tokens';

interface Props {
  /** Coffee id or slug to display; null closes the drawer. */
  coffeeId: string | number | null;
  onClose: () => void;
  /** Optional already-loaded record, avoids a round trip. */
  preloaded?: Coffee | null;
}

/**
 * Slide-over panel showing a single roast: hero image, spec table and
 * brewing guidance. Loads its own data so any screen can open it with
 * nothing more than an id.
 */
export default function RoastDrawer({ coffeeId, onClose, preloaded }: Props) {
  const router = useRouter();
  const { showPlaceholders } = useSite();
  const open = coffeeId !== null && coffeeId !== undefined;

  useEscapeKey(onClose, open);
  useBodyLock(open);

  const shouldFetch = open && (!preloaded || String(preloaded.id) !== String(coffeeId));
  const { data, loading, error, reload } = useApi<Coffee | null>(
    () => (shouldFetch ? endpoints.coffee(coffeeId as string | number) : Promise.resolve(null)),
    [coffeeId, shouldFetch],
  );

  const coffee = shouldFetch ? data : preloaded ?? null;

  const goVisit = useCallback(() => {
    onClose();
    router.push('/visit');
  }, [onClose, router]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Roast details"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 90,
        display: 'flex',
        justifyContent: 'flex-end',
        background: 'rgba(36,24,19,0.52)',
        animation: 'rwFade 260ms ease both',
      }}
    >
      <button
        type="button"
        aria-label="Close roast details"
        onClick={onClose}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'none',
          border: 0,
          cursor: 'default',
        }}
      />

      <div
        style={{
          position: 'relative',
          width: 'min(620px,100%)',
          height: '100%',
          overflowY: 'auto',
          background: color.bg,
          boxShadow: '-20px 0 60px rgba(36,24,19,0.25)',
          animation: 'rwSlideIn 320ms cubic-bezier(0.22,0.61,0.36,1) both',
        }}
      >
        <div
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            padding: '14px clamp(20px,3vw,36px)',
            background: 'rgba(250,245,236,0.95)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid rgba(36,24,19,0.14)',
          }}
        >
          <span
            style={{
              fontFamily: font.mono,
              fontSize: '10.5px',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: color.muted,
            }}
          >
            Roast detail
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              width: 48,
              height: 48,
              background: 'none',
              border: '1px solid rgba(36,24,19,0.2)',
              borderRadius: 2,
              cursor: 'pointer',
              fontSize: 20,
              lineHeight: 1,
              color: color.ink,
            }}
          >
            ×
          </button>
        </div>

        {loading && !coffee && (
          <p
            role="status"
            style={{
              padding: 'clamp(24px,3.4vw,44px)',
              margin: 0,
              fontFamily: font.mono,
              fontSize: 13,
              color: color.muted,
            }}
          >
            Loading roast…
          </p>
        )}

        {error && !coffee && (
          <div
            role="alert"
            style={{
              padding: 'clamp(24px,3.4vw,44px)',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              alignItems: 'flex-start',
            }}
          >
            <p style={{ margin: 0, fontSize: '15.5px', color: color.inkSoft }}>{error}</p>
            <button type="button" onClick={reload} style={{ ...btnGhost, minHeight: 48 }}>
              Try again
            </button>
          </div>
        )}

        {coffee && (
          <>
            <div
              style={{
                position: 'relative',
                height: 'clamp(240px,34svh,340px)',
                background: color.bgWarm,
                overflow: 'hidden',
              }}
            >
              <ImageSlot id={coffee.imageSlot} placeholder={coffee.imageAlt} />
            </div>

            <div
              style={{
                padding: 'clamp(24px,3.4vw,44px)',
                display: 'flex',
                flexDirection: 'column',
                gap: 26,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <span
                  style={{
                    fontFamily: font.mono,
                    fontSize: '10.5px',
                    letterSpacing: '0.18em',
                    textTransform: 'uppercase',
                    color: color.muted,
                  }}
                >
                  {coffee.roastLevel} roast
                </span>
                <h2
                  style={{
                    margin: 0,
                    fontFamily: font.display,
                    fontWeight: 300,
                    fontSize: 'clamp(30px,3.6vw,46px)',
                    lineHeight: 1,
                    letterSpacing: '-0.03em',
                  }}
                >
                  {coffee.name}
                </h2>
                <p
                  style={{
                    margin: 0,
                    fontSize: '15.5px',
                    lineHeight: 1.7,
                    color: color.inkSoft,
                    maxWidth: '46ch',
                  }}
                >
                  {coffee.blurb}
                </p>
              </div>

              <dl
                style={{
                  margin: 0,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))',
                  gap: '18px 24px',
                }}
              >
                {coffee.specs.map((spec) => (
                  <div
                    key={spec.key}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                      borderTop: '1px solid rgba(36,24,19,0.18)',
                      paddingTop: 10,
                    }}
                  >
                    <dt
                      style={{
                        fontFamily: font.mono,
                        fontSize: 10,
                        letterSpacing: '0.16em',
                        textTransform: 'uppercase',
                        color: color.muted,
                      }}
                    >
                      {spec.label}
                    </dt>
                    <dd style={{ margin: 0, fontSize: '15.5px', color: color.ink }}>
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  paddingTop: 6,
                  borderTop: '1px solid rgba(36,24,19,0.18)',
                }}
              >
                <span
                  style={{
                    fontFamily: font.mono,
                    fontSize: 10,
                    letterSpacing: '0.16em',
                    textTransform: 'uppercase',
                    color: color.muted,
                  }}
                >
                  Brewing
                </span>
                <p
                  style={{
                    margin: 0,
                    fontSize: 15,
                    lineHeight: 1.7,
                    color: color.inkSoft,
                    maxWidth: '46ch',
                  }}
                >
                  {coffee.brewing}
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button type="button" onClick={goVisit} style={btnPrimary}>
                  Taste it at the café
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  style={{ ...btnGhost, padding: '16px 24px' }}
                >
                  Back to roasts
                </button>
              </div>

              {showPlaceholders && (
                <p style={markerNote}>
                  Origin, process, elevation and flavour notes are placeholders pending
                  Riverwalk&rsquo;s roast sheet.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
