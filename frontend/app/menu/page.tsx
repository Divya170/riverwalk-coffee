'use client';

import { useState } from 'react';
import Reveal from '@/components/Reveal';
import { useSite } from '@/components/SiteProvider';
import { EmptyState, PageError, PageLoading } from '@/components/States';
import { endpoints, MenuCategory, MenuPageData } from '@/lib/api';
import { useApi, useDebounced, useIsMobile } from '@/lib/hooks';
import {
  color,
  container,
  eyebrow,
  font,
  h1Display,
  markerNote,
  pagePad,
} from '@/lib/tokens';

export default function MenuPage() {
  const { showPlaceholders } = useSite();
  const { isMobile, ready } = useIsMobile();

  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounced(search, 300);

  const { data, loading, error, reload } = useApi<MenuPageData>(
    () => endpoints.menuPage({ search: debouncedSearch }),
    [debouncedSearch],
  );

  if (loading && !data) return <PageLoading label="Loading menu" />;
  if (error && !data) return <PageError message={error} onRetry={reload} />;
  if (!data) return null;

  const { categories, totalItems } = data;
  const active =
    categories.find((c) => c.slug === activeSlug) ?? categories[0] ?? null;

  // Default the mobile accordion to the first category once data arrives.
  const expandedSlug = openSlug ?? categories[0]?.slug ?? null;

  return (
    <>
      <section
        style={{ padding: `clamp(120px,13vw,180px) ${pagePad} clamp(30px,4vw,54px)` }}
      >
        <div style={{ ...container, display: 'flex', flexDirection: 'column', gap: 22 }}>
          <span style={eyebrow}>Menu</span>
          <h1 style={h1Display}>
            Counter <em style={{ fontWeight: 200 }}>&amp; kitchen</em>
          </h1>
          <p
            style={{
              margin: 0,
              maxWidth: '54ch',
              fontSize: 'clamp(16px,1.15vw,18px)',
              lineHeight: 1.65,
              color: color.inkSoft,
              textWrap: 'pretty',
            }}
          >
            {categories.length} categories, structured and ready for the current menu board.
            Item names, descriptions and prices are placeholders until confirmed.
          </p>

          <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                fontFamily: font.mono,
                fontSize: 10,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: color.muted,
              }}
            >
              Search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Find an item"
              style={{
                minHeight: 48,
                padding: '12px 16px',
                background: color.field,
                border: '1px solid rgba(36,24,19,0.24)',
                borderRadius: 2,
                fontFamily: 'inherit',
                fontSize: 15,
                color: color.ink,
                width: 'min(320px,70vw)',
              }}
            />
          </label>
        </div>
      </section>

      {categories.length === 0 ? (
        <section style={{ padding: `0 ${pagePad} clamp(64px,8vw,120px)` }}>
          <div style={container}>
            <EmptyState
              message={
                search.trim()
                  ? `No menu items match “${search.trim()}”. Try a different search.`
                  : 'The menu has no items yet.'
              }
              actionLabel={search.trim() ? 'Clear search' : undefined}
              onAction={search.trim() ? () => setSearch('') : undefined}
            />
          </div>
        </section>
      ) : !ready ? null : !isMobile ? (
        /* --------------------------------------------- Desktop layout */
        <section style={{ padding: `0 ${pagePad} clamp(64px,8vw,120px)` }}>
          <div
            style={{
              ...container,
              display: 'grid',
              gridTemplateColumns: 'minmax(180px,0.5fr) 1.5fr',
              gap: 'clamp(30px,5vw,80px)',
              alignItems: 'start',
            }}
          >
            <nav
              aria-label="Menu categories"
              style={{
                position: 'sticky',
                top: 96,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              {categories.map((cat) => {
                const isActive = active?.id === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveSlug(cat.slug)}
                    aria-current={isActive ? 'true' : undefined}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      minHeight: 48,
                      padding: '12px 4px',
                      background: 'none',
                      border: 0,
                      borderBottom: isActive
                        ? `1px solid ${color.ink}`
                        : '1px solid rgba(36,24,19,0.14)',
                      color: isActive ? color.ink : color.muted,
                      cursor: 'pointer',
                      fontFamily: font.display,
                      fontSize: 21,
                      textAlign: 'left',
                      transition: 'color 240ms ease',
                    }}
                  >
                    {cat.name}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        style={{
                          fontFamily: font.mono,
                          fontSize: 10,
                          color: color.accent,
                        }}
                      >
                        ●
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {active && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'clamp(24px,3vw,40px)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 16,
                    paddingBottom: 16,
                    borderBottom: '1px solid rgba(36,24,19,0.18)',
                  }}
                >
                  <h2
                    style={{
                      margin: 0,
                      fontFamily: font.display,
                      fontWeight: 300,
                      fontSize: 'clamp(30px,3.4vw,50px)',
                      lineHeight: 1,
                      letterSpacing: '-0.025em',
                    }}
                  >
                    {active.name}
                  </h2>
                  <span
                    style={{
                      fontFamily: font.mono,
                      fontSize: 11,
                      letterSpacing: '0.06em',
                      color: color.muted,
                    }}
                  >
                    {active.note}
                  </span>
                </div>

                <ul
                  style={{
                    listStyle: 'none',
                    margin: 0,
                    padding: 0,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit,minmax(min(320px,100%),1fr))',
                    gap: '0 clamp(30px,4vw,64px)',
                  }}
                >
                  {active.items.map((row) => (
                    <li
                      key={row.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'auto 1fr auto',
                        gap: 14,
                        alignItems: 'baseline',
                        padding: '20px 0',
                        borderBottom: '1px solid rgba(36,24,19,0.14)',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: font.mono,
                          fontSize: '10.5px',
                          color: color.faint,
                        }}
                      >
                        {row.n}
                      </span>
                      <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <span
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 9,
                            flexWrap: 'wrap',
                          }}
                        >
                          <span
                            style={{
                              fontFamily: font.display,
                              fontSize: 22,
                              fontWeight: 400,
                              letterSpacing: '-0.01em',
                            }}
                          >
                            {row.name}
                          </span>
                          {row.seasonal && <SeasonalBadge />}
                        </span>
                        <span
                          style={{
                            fontSize: 14,
                            lineHeight: 1.55,
                            color: color.muted,
                          }}
                        >
                          {row.description}
                        </span>
                      </span>
                      <span
                        style={{
                          fontFamily: font.mono,
                          fontSize: '13.5px',
                          color: color.muted,
                        }}
                      >
                        {row.priceLabel}
                      </span>
                    </li>
                  ))}
                </ul>

                {showPlaceholders && (
                  <p style={markerNote}>
                    Placeholder items. Prices display as &ldquo;—&rdquo; until Riverwalk
                    confirms them; seasonal flags demonstrate the badge treatment.
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
      ) : (
        /* ---------------------------------------------- Mobile layout */
        <section style={{ padding: `0 clamp(20px,5vw,40px) 120px` }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {categories.map((cat) => (
              <MobileCategory
                key={cat.id}
                category={cat}
                open={expandedSlug === cat.slug}
                onToggle={() =>
                  setOpenSlug(expandedSlug === cat.slug ? '' : cat.slug)
                }
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function SeasonalBadge() {
  return (
    <span
      style={{
        fontFamily: font.mono,
        fontSize: '9.5px',
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color: color.seasonal,
        background: 'rgba(94,110,82,0.16)',
        borderRadius: 2,
        padding: '4px 8px',
      }}
    >
      Seasonal
    </span>
  );
}

function MobileCategory({
  category,
  open,
  onToggle,
}: {
  category: MenuCategory;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div style={{ borderBottom: '1px solid rgba(36,24,19,0.16)' }}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          minHeight: 64,
          padding: '18px 2px',
          background: 'none',
          border: 0,
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <span
          style={{
            fontFamily: font.display,
            fontWeight: 400,
            fontSize: 26,
            letterSpacing: '-0.015em',
            color: color.ink,
          }}
        >
          {category.name}
        </span>
        <span
          aria-hidden="true"
          style={{ fontFamily: font.mono, fontSize: 16, color: color.muted }}
        >
          {open ? '−' : '+'}
        </span>
      </button>

      {open && (
        <ul
          style={{
            listStyle: 'none',
            margin: 0,
            padding: '0 0 20px',
            display: 'flex',
            flexDirection: 'column',
            animation: 'rwFade 320ms ease both',
          }}
        >
          {category.items.map((row) => (
            <li
              key={row.id}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr auto',
                gap: 12,
                alignItems: 'baseline',
                padding: '14px 0',
                borderTop: '1px dotted rgba(36,24,19,0.2)',
              }}
            >
              <span style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span
                  style={{
                    fontSize: '16.5px',
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  {row.name}
                  {row.seasonal && <SeasonalBadge />}
                </span>
                <span style={{ fontSize: 14, lineHeight: 1.5, color: color.muted }}>
                  {row.description}
                </span>
              </span>
              <span
                style={{
                  fontFamily: font.mono,
                  fontSize: '13.5px',
                  color: color.muted,
                }}
              >
                {row.priceLabel}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
