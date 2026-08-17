'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSite } from './SiteProvider';
import { useIsMobile } from '@/lib/hooks';
import { btnGhost, btnPrimary, color, font, pagePad } from '@/lib/tokens';

/** The "Start with the coffee" band that sits above the footer on every page. */
export function ClosingCta() {
  const router = useRouter();

  return (
    <section
      aria-label="Explore our coffee"
      style={{
        background: color.bgWarm,
        borderTop: '1px solid rgba(36,24,19,0.16)',
        padding: `clamp(56px,7vw,110px) ${pagePad}`,
      }}
    >
      <div
        style={{
          maxWidth: 1560,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(320px,100%),1fr))',
          gap: 'clamp(24px,3vw,56px)',
          alignItems: 'center',
        }}
      >
        <h2
          style={{
            margin: 0,
            fontFamily: font.display,
            fontWeight: 300,
            fontSize: 'clamp(32px,4.4vw,64px)',
            lineHeight: 0.98,
            letterSpacing: '-0.03em',
          }}
        >
          Start with
          <br />
          <em style={{ fontWeight: 200 }}>the coffee</em>
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <p
            style={{
              margin: 0,
              maxWidth: '44ch',
              fontSize: '16.5px',
              lineHeight: 1.7,
              color: color.inkSoft,
              textWrap: 'pretty',
            }}
          >
            Six roasts, one counter, and a room on the riverfront. Browse the list, then come
            taste the difference.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button type="button" onClick={() => router.push('/coffee')} style={btnPrimary}>
              Explore our coffee <span aria-hidden="true">→</span>
            </button>
            <button type="button" onClick={() => router.push('/menu')} style={btnGhost}>
              View menu
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Footer() {
  const { navigation, settings, year } = useSite();

  const columnLabel: React.CSSProperties = {
    fontFamily: font.mono,
    fontSize: 10,
    letterSpacing: '0.18em',
    textTransform: 'uppercase',
    color: 'rgba(250,245,236,0.45)',
    paddingBottom: 6,
  };

  const body: React.CSSProperties = {
    margin: 0,
    fontSize: '14.5px',
    lineHeight: 1.8,
    color: 'rgba(250,245,236,0.78)',
  };

  return (
    <footer
      style={{
        background: color.ink,
        color: color.cream,
        padding: `clamp(48px,6vw,88px) ${pagePad} 40px`,
      }}
    >
      <div
        style={{
          maxWidth: 1560,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 'clamp(32px,4vw,60px)',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(200px,100%),1fr))',
            gap: 'clamp(26px,3vw,48px)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span
              style={{
                fontFamily: font.display,
                fontSize: 30,
                fontWeight: 300,
                letterSpacing: '-0.02em',
              }}
            >
              {settings.brand_name || 'Riverwalk'}
            </span>
            <span
              style={{
                fontFamily: font.mono,
                fontSize: 10,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: 'rgba(250,245,236,0.55)',
              }}
            >
              {settings.brand_suffix || 'Coffee Roasters'} · {settings.city || 'Chattanooga, TN'}
            </span>
          </div>

          <nav aria-label="Footer" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ ...columnLabel, paddingBottom: 8 }}>Explore</span>
            {navigation.all.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                style={{
                  alignSelf: 'flex-start',
                  padding: '9px 2px',
                  color: 'rgba(250,245,236,0.82)',
                  textDecoration: 'none',
                  fontSize: '14.5px',
                  minHeight: 44,
                  display: 'inline-flex',
                  alignItems: 'center',
                  transition: 'color 260ms ease',
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={columnLabel}>Visit</span>
            <p style={body}>
              {settings.address_line1}
              <br />
              {settings.address_line2}
              <br />
              {settings.hours_summary}
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={columnLabel}>Contact</span>
            <p style={body}>
              {settings.phone}
              <br />
              {settings.email}
            </p>
            <Link
              href="/contact"
              style={{
                alignSelf: 'flex-start',
                padding: '10px 2px',
                color: color.cream,
                fontSize: 14,
                textDecoration: 'underline',
                textUnderlineOffset: '5px',
                minHeight: 44,
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              Contact form
            </Link>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 14,
            justifyContent: 'space-between',
            paddingTop: 22,
            borderTop: '1px solid rgba(250,245,236,0.16)',
            fontFamily: font.mono,
            fontSize: '10.5px',
            letterSpacing: '0.08em',
            color: 'rgba(250,245,236,0.5)',
          }}
        >
          <span>
            © {year} {settings.brand_name || 'Riverwalk'} {settings.brand_suffix || 'Coffee Roasters'}
          </span>
          <span>Design prototype — content placeholders pending client copy</span>
        </div>
      </div>
    </footer>
  );
}

/** Mobile-only sticky action bar, hidden on the contact screen. */
export function StickyCta() {
  const { isMobile } = useIsMobile();
  const pathname = usePathname();
  const router = useRouter();

  if (!isMobile || pathname === '/contact') return null;

  return (
    <div
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 55,
        padding: '10px 14px calc(10px + env(safe-area-inset-bottom))',
        background: 'rgba(250,245,236,0.95)',
        backdropFilter: 'blur(14px)',
        borderTop: '1px solid rgba(36,24,19,0.16)',
        display: 'flex',
        gap: 10,
      }}
    >
      <button
        type="button"
        onClick={() => router.push('/coffee')}
        style={{
          flex: 1,
          minHeight: 52,
          padding: 14,
          background: color.ink,
          color: color.cream,
          border: 0,
          borderRadius: 2,
          cursor: 'pointer',
          fontSize: '12.5px',
          fontWeight: 500,
          letterSpacing: '0.09em',
          textTransform: 'uppercase',
        }}
      >
        Explore coffee
      </button>
      <button
        type="button"
        onClick={() => router.push('/visit')}
        style={{
          flex: '0 0 auto',
          minHeight: 52,
          padding: '14px 20px',
          background: 'none',
          color: color.ink,
          border: '1px solid rgba(36,24,19,0.3)',
          borderRadius: 2,
          cursor: 'pointer',
          fontSize: '12.5px',
          fontWeight: 500,
          letterSpacing: '0.09em',
          textTransform: 'uppercase',
        }}
      >
        Visit us
      </button>
    </div>
  );
}
