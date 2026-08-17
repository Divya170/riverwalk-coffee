'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useSite } from './SiteProvider';
import { useBodyLock, useEscapeKey, useIsMobile, useScrolled } from '@/lib/hooks';
import { color, font } from '@/lib/tokens';

export default function Header() {
  const { navigation, settings } = useSite();
  const pathname = usePathname();
  const router = useRouter();
  const { isMobile } = useIsMobile();
  const scrolled = useScrolled(40);
  const [navOpen, setNavOpen] = useState(false);

  // The nav is transparent only over the home hero; every other state is solid.
  const isHome = pathname === '/';
  const solid = scrolled || isMobile || !isHome || navOpen;

  useEscapeKey(() => setNavOpen(false), navOpen);
  useBodyLock(navOpen);

  // Route changes always close the menu.
  useEffect(() => setNavOpen(false), [pathname]);

  const brandName = settings.brand_name || 'Riverwalk';
  const brandSuffix = settings.brand_suffix || 'Coffee Roasters';

  return (
    <>
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 60,
          backdropFilter: 'blur(16px)',
          transition: 'background-color 420ms ease, border-color 420ms ease',
          backgroundColor: solid ? 'rgba(250,245,236,0.94)' : 'rgba(250,245,236,0)',
          borderBottom: `1px solid ${solid ? 'rgba(36,24,19,0.14)' : 'rgba(36,24,19,0)'}`,
        }}
      >
        <div
          style={{
            maxWidth: 1560,
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
            padding: '12px clamp(16px,4vw,48px)',
          }}
        >
          <Link
            href="/"
            aria-label={`${brandName} ${brandSuffix} — home`}
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 9,
              padding: '8px 2px',
              color: 'inherit',
              textDecoration: 'none',
              minHeight: 44,
            }}
          >
            <span
              style={{
                fontFamily: font.display,
                fontWeight: 400,
                fontSize: 23,
                letterSpacing: '-0.015em',
                lineHeight: 1,
              }}
            >
              {brandName}
            </span>
            <span
              style={{
                fontFamily: font.mono,
                fontSize: '9.5px',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: color.muted,
                lineHeight: 1,
              }}
            >
              {brandSuffix.split(' ').map((word, i) => (
                <span key={word} style={{ display: 'block' }}>
                  {word}
                </span>
              ))}
            </span>
          </Link>

          {!isMobile && (
            <nav
              aria-label="Primary"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'clamp(18px,2.4vw,38px)',
              }}
            >
              {navigation.primary.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    style={{
                      position: 'relative',
                      padding: '14px 2px',
                      color: 'inherit',
                      textDecoration: 'none',
                      fontSize: '14.5px',
                      letterSpacing: '0.01em',
                      minHeight: 44,
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    {item.label}
                    {active && (
                      <span
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          bottom: 9,
                          height: 1,
                          background: color.accent,
                        }}
                      />
                    )}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => router.push('/coffee')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 9,
                  minHeight: 44,
                  padding: '12px 22px',
                  marginLeft: 8,
                  background: color.ink,
                  color: color.cream,
                  border: `1px solid ${color.ink}`,
                  borderRadius: 2,
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 500,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  transition: 'background-color 320ms ease, color 320ms ease',
                }}
              >
                Explore Our Coffee
              </button>
            </nav>
          )}

          {isMobile && (
            <button
              type="button"
              onClick={() => setNavOpen((v) => !v)}
              aria-expanded={navOpen}
              aria-label="Menu"
              style={{
                width: 48,
                height: 48,
                display: 'grid',
                placeItems: 'center',
                gap: 6,
                background: 'none',
                border: '1px solid rgba(36,24,19,0.18)',
                borderRadius: 2,
                cursor: 'pointer',
              }}
            >
              <span
                aria-hidden="true"
                style={{ display: 'block', width: 20, height: 1, background: color.ink }}
              />
              <span
                aria-hidden="true"
                style={{ display: 'block', width: 20, height: 1, background: color.ink }}
              />
            </button>
          )}
        </div>
      </header>

      {navOpen && (
        <MobileMenu
          onClose={() => setNavOpen(false)}
          items={navigation.all}
          brandLabel={`${brandName} ${brandSuffix}`}
          addressLine={`${settings.address_line1 || ''} · ${settings.city || ''}`}
          hoursLine={settings.hours_note || ''}
        />
      )}
    </>
  );
}

function MobileMenu({
  onClose,
  items,
  brandLabel,
  addressLine,
  hoursLine,
}: {
  onClose: () => void;
  items: { key: string; label: string; href: string; num?: string }[];
  brandLabel: string;
  addressLine: string;
  hoursLine: string;
}) {
  const router = useRouter();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: color.ink,
        color: color.cream,
        display: 'flex',
        flexDirection: 'column',
        padding: '16px 22px 34px',
        animation: 'rwFade 300ms ease both',
        overflowY: 'auto',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: 56,
        }}
      >
        <span
          style={{
            fontFamily: font.mono,
            fontSize: 10,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'rgba(250,245,236,0.55)',
          }}
        >
          {brandLabel}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          style={{
            width: 48,
            height: 48,
            background: 'none',
            border: '1px solid rgba(250,245,236,0.28)',
            borderRadius: 2,
            color: color.cream,
            fontSize: 20,
            cursor: 'pointer',
            lineHeight: 1,
          }}
        >
          ×
        </button>
      </div>

      <nav
        aria-label="Primary mobile"
        style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 32 }}
      >
        {items.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            onClick={onClose}
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 14,
              borderBottom: '1px solid rgba(250,245,236,0.14)',
              padding: '18px 2px',
              color: color.cream,
              textDecoration: 'none',
              fontFamily: font.display,
              fontWeight: 300,
              fontSize: 30,
              letterSpacing: '-0.02em',
              minHeight: 56,
            }}
          >
            <span
              style={{
                fontFamily: font.mono,
                fontSize: 10,
                letterSpacing: '0.18em',
                color: 'rgba(250,245,236,0.45)',
              }}
            >
              {item.num}
            </span>
            {item.label}
          </Link>
        ))}
      </nav>

      <button
        type="button"
        onClick={() => {
          onClose();
          router.push('/coffee');
        }}
        style={{
          marginTop: 28,
          minHeight: 56,
          padding: 18,
          background: color.cream,
          color: color.ink,
          border: 0,
          borderRadius: 2,
          fontSize: 13,
          fontWeight: 500,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          cursor: 'pointer',
        }}
      >
        Explore Our Coffee
      </button>

      <div
        style={{
          marginTop: 'auto',
          paddingTop: 28,
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          fontFamily: font.mono,
          fontSize: '11.5px',
          letterSpacing: '0.05em',
          color: 'rgba(250,245,236,0.6)',
        }}
      >
        <span>{addressLine}</span>
        <span>{hoursLine}</span>
      </div>
    </div>
  );
}
