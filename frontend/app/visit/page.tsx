'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import ImageSlot from '@/components/ImageSlot';
import { PageError, PageLoading } from '@/components/States';
import { endpoints, VisitPageData } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { btnText, color, container, eyebrow, font, h1Display, pagePad } from '@/lib/tokens';

export default function VisitPage() {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const { data, loading, error, reload } = useApi<VisitPageData>(() => endpoints.visit(), []);

  // Revert the copy button label after a moment, as in the prototype.
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(timer);
  }, [copied]);

  if (loading && !data) return <PageLoading label="Loading visit details" />;
  if (error && !data) return <PageError message={error} onRetry={reload} />;
  if (!data) return null;

  const { settings, hours } = data;
  const fullAddress = `${settings.address_line1 ?? ''}, ${settings.address_line2 ?? ''}`.trim();

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(fullAddress);
      setCopied(true);
    } catch {
      // Clipboard access can be denied; fall back to a manual selection prompt.
      setCopied(false);
      window.prompt('Copy the address:', fullAddress);
    }
  };

  const blockLabel: React.CSSProperties = {
    fontFamily: font.mono,
    fontSize: 10,
    letterSpacing: '0.18em',
    textTransform: 'uppercase',
    color: color.muted,
  };

  const block: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    borderTop: '1px solid rgba(36,24,19,0.2)',
    paddingTop: 16,
  };

  return (
    <>
      <section
        style={{ padding: `clamp(120px,13vw,180px) ${pagePad} clamp(34px,4vw,60px)` }}
      >
        <div style={{ ...container, display: 'flex', flexDirection: 'column', gap: 22 }}>
          <span style={eyebrow}>Visit us</span>
          <h1 style={h1Display}>
            Come by
            <br />
            <em style={{ fontWeight: 200 }}>the café</em>
          </h1>
        </div>
      </section>

      <section style={{ padding: `0 ${pagePad} clamp(56px,7vw,110px)` }}>
        <div
          style={{
            ...container,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(340px,100%),1fr))',
            gap: 'clamp(26px,3.4vw,60px)',
            alignItems: 'start',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            <div style={block}>
              <span style={blockLabel}>Address</span>
              <p
                style={{
                  margin: 0,
                  fontFamily: font.display,
                  fontSize: 'clamp(22px,2.2vw,30px)',
                  fontWeight: 300,
                  lineHeight: 1.35,
                }}
              >
                {settings.address_line1}
                <br />
                {settings.address_line2}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                  type="button"
                  className="rw-btn-ghost"
                  onClick={copyAddress}
                  style={{
                    minHeight: 48,
                    padding: '14px 20px',
                    background: 'none',
                    border: '1px solid rgba(36,24,19,0.28)',
                    borderRadius: 2,
                    cursor: 'pointer',
                    fontSize: '12.5px',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    transition: 'border-color 280ms ease, background-color 280ms ease',
                  }}
                >
                  {copied ? 'Address copied' : 'Copy address'}
                </button>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    minHeight: 48,
                    padding: '14px 20px',
                    border: '1px dashed rgba(36,24,19,0.28)',
                    borderRadius: 2,
                    fontFamily: font.mono,
                    fontSize: '11.5px',
                    color: color.muted,
                  }}
                >
                  Directions link — pending address
                </span>
              </div>
            </div>

            <div style={block}>
              <span style={blockLabel}>Hours</span>
              <ul
                style={{
                  listStyle: 'none',
                  margin: 0,
                  padding: 0,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {hours.map((h) => (
                  <li
                    key={h.id}
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      justifyContent: 'space-between',
                      gap: 16,
                      padding: '11px 0',
                      borderBottom: '1px dotted rgba(36,24,19,0.2)',
                    }}
                  >
                    <span style={{ fontSize: '15.5px' }}>{h.label}</span>
                    <span
                      style={{
                        fontFamily: font.mono,
                        fontSize: '13.5px',
                        color: color.muted,
                      }}
                    >
                      {h.timeText}
                    </span>
                  </li>
                ))}
              </ul>
              <span
                style={{ fontFamily: font.mono, fontSize: 11, color: color.faint }}
              >
                {settings.hours_note}
              </span>
            </div>

            <div style={block}>
              <span style={blockLabel}>Getting here &amp; parking</span>
              <p
                style={{
                  margin: 0,
                  maxWidth: '46ch',
                  fontSize: '15.5px',
                  lineHeight: 1.7,
                  color: color.inkSoft,
                }}
              >
                {settings.directions}
              </p>
            </div>

            <div style={block}>
              <span style={blockLabel}>Contact</span>
              <p
                style={{
                  margin: 0,
                  fontSize: '15.5px',
                  lineHeight: 1.8,
                  color: color.inkSoft,
                }}
              >
                {settings.phone}
                <br />
                {settings.email}
              </p>
              <button
                type="button"
                className="rw-btn-text"
                onClick={() => router.push('/contact')}
                style={btnText}
              >
                Send a message →
              </button>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'clamp(14px,2vw,24px)',
              position: 'sticky',
              top: 96,
            }}
          >
            <div
              style={{
                position: 'relative',
                height: 'clamp(280px,42svh,420px)',
                overflow: 'hidden',
                background: color.bgWarm,
              }}
            >
              <ImageSlot id="rw-visit-front" placeholder="Café frontage / entrance" />
            </div>
            <div
              style={{
                position: 'relative',
                minHeight: 'clamp(220px,30svh,320px)',
                border: '1px solid rgba(36,24,19,0.18)',
                background:
                  'repeating-linear-gradient(135deg,#EFE4D2 0 14px,#E8DAC4 14px 28px)',
                display: 'grid',
                placeItems: 'center',
                padding: 24,
              }}
            >
              <p
                style={{
                  margin: 0,
                  textAlign: 'center',
                  fontFamily: font.mono,
                  fontSize: '11.5px',
                  lineHeight: 1.7,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: color.muted,
                }}
              >
                Map embed placeholder
                <br />
                <span style={{ textTransform: 'none', letterSpacing: '0.02em' }}>
                  Add once the address is confirmed
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
