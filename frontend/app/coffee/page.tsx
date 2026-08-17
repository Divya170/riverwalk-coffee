'use client';

import { useState } from 'react';
import ImageSlot from '@/components/ImageSlot';
import Reveal from '@/components/Reveal';
import RoastDrawer from '@/components/RoastDrawer';
import { EmptyState, PageError, PageLoading } from '@/components/States';
import { CoffeePageData, endpoints } from '@/lib/api';
import { useApi, useDebounced } from '@/lib/hooks';
import {
  btnText,
  chip,
  color,
  container,
  eyebrow,
  font,
  h1Display,
  pagePad,
} from '@/lib/tokens';

export default function CoffeePage() {
  const [roast, setRoast] = useState('All');
  const [brew, setBrew] = useState('All');
  const [search, setSearch] = useState('');
  const [detailId, setDetailId] = useState<string | number | null>(null);

  const debouncedSearch = useDebounced(search, 300);

  // Filtering happens server-side so the rules live in one place.
  const { data, loading, error, reload } = useApi<CoffeePageData>(
    () => endpoints.coffeePage({ roast, brew, search: debouncedSearch }),
    [roast, brew, debouncedSearch],
  );

  const clearFilters = () => {
    setRoast('All');
    setBrew('All');
    setSearch('');
  };

  if (loading && !data) return <PageLoading label="Loading roasts" />;
  if (error && !data) return <PageError message={error} onRetry={reload} />;
  if (!data) return null;

  const { items, total, count, filters, brewGuides, settings } = data;
  const hasFilters = roast !== 'All' || brew !== 'All' || search.trim() !== '';

  return (
    <>
      <section
        style={{ padding: `clamp(120px,13vw,180px) ${pagePad} clamp(34px,4vw,60px)` }}
      >
        <div
          style={{ ...container, display: 'flex', flexDirection: 'column', gap: 24 }}
        >
          <span style={eyebrow}>Coffee &amp; roasts</span>
          <h1 style={{ ...h1Display, maxWidth: '16ch' }}>
            The <em style={{ fontWeight: 200 }}>roast</em> list
          </h1>
          <p
            style={{
              margin: 0,
              maxWidth: '52ch',
              fontSize: 'clamp(16px,1.15vw,18px)',
              lineHeight: 1.65,
              color: color.inkSoft,
              textWrap: 'pretty',
            }}
          >
            {total} roast slots, ready for Riverwalk&rsquo;s current line-up. Filter by roast
            level or brewing method; open a roast for profile, origin and brewing detail.
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------ Filters */}
      <section
        aria-label="Filters"
        style={{
          position: 'sticky',
          top: 61,
          zIndex: 40,
          background: 'rgba(250,245,236,0.94)',
          backdropFilter: 'blur(14px)',
          borderTop: '1px solid rgba(36,24,19,0.14)',
          borderBottom: '1px solid rgba(36,24,19,0.14)',
        }}
      >
        <div
          style={{
            ...container,
            padding: `12px ${pagePad}`,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 22,
            alignItems: 'center',
          }}
        >
          <div
            style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}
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
              Roast
            </span>
            {filters.roastLevels.map((level) => {
              const active = roast === level;
              return (
                <button
                  key={level}
                  type="button"
                  aria-pressed={active}
                  className={active ? undefined : 'rw-chip-idle'}
                  onClick={() => setRoast(level)}
                  style={{ ...chip(active), padding: '10px 15px' }}
                >
                  {level}
                </button>
              );
            })}
          </div>

          <div
            style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}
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
              Brew
            </span>
            {filters.brewMethods.map((method) => {
              const active = brew === method;
              return (
                <button
                  key={method}
                  type="button"
                  aria-pressed={active}
                  className={active ? undefined : 'rw-chip-idle'}
                  onClick={() => setBrew(method)}
                  style={{ ...chip(active), padding: '10px 15px' }}
                >
                  {method}
                </button>
              );
            })}
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="sr-only" style={{ position: 'absolute', left: -9999 }}>
              Search roasts
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roasts"
              style={{
                minHeight: 44,
                padding: '10px 14px',
                background: color.field,
                border: '1px solid rgba(36,24,19,0.2)',
                borderRadius: 2,
                fontFamily: 'inherit',
                fontSize: 14,
                color: color.ink,
                width: 'min(200px,42vw)',
              }}
            />
          </label>

          <span
            style={{
              marginLeft: 'auto',
              fontFamily: font.mono,
              fontSize: 11,
              color: color.muted,
            }}
            aria-live="polite"
          >
            {loading ? 'Updating…' : `${count} of ${total} roasts`}
          </span>
        </div>
      </section>

      {/* --------------------------------------------------- Roast grid */}
      <section
        aria-label="Coffee list"
        style={{
          padding: `clamp(36px,5vw,72px) ${pagePad} clamp(64px,8vw,120px)`,
        }}
      >
        <div
          style={{
            ...container,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(300px,100%),1fr))',
            gap: 'clamp(24px,3vw,52px)',
            opacity: loading ? 0.55 : 1,
            transition: 'opacity 200ms ease',
          }}
        >
          {items.map((c, i) => (
            <Reveal
              key={c.id}
              as="article"
              delay={(i % 3) * 70}
              style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
            >
              <button
                type="button"
                onClick={() => setDetailId(c.id)}
                aria-label={`Open details for ${c.name}`}
                style={{
                  position: 'relative',
                  aspectRatio: '4/5',
                  background: color.bgWarm,
                  border: 0,
                  padding: 0,
                  overflow: 'hidden',
                  cursor: 'pointer',
                  display: 'block',
                  width: '100%',
                }}
              >
                <ImageSlot id={c.imageSlot} placeholder={c.imageAlt} />
              </button>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 12,
                    borderTop: '1px solid rgba(36,24,19,0.18)',
                    paddingTop: 12,
                  }}
                >
                  <h2
                    style={{
                      margin: 0,
                      fontFamily: font.display,
                      fontWeight: 400,
                      fontSize: 'clamp(22px,1.9vw,28px)',
                      lineHeight: 1.1,
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {c.name}
                  </h2>
                  <span
                    style={{
                      fontFamily: font.mono,
                      fontSize: '10.5px',
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: color.muted,
                    }}
                  >
                    {c.roastLevel}
                  </span>
                </div>

                <p
                  style={{
                    margin: 0,
                    fontSize: '14.5px',
                    lineHeight: 1.6,
                    color: color.muted,
                  }}
                >
                  {c.notes}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                  {c.brewMethods.map((tag) => (
                    <span
                      key={tag}
                      style={{
                        fontFamily: font.mono,
                        fontSize: 10,
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        color: color.inkSoft,
                        border: '1px solid rgba(36,24,19,0.18)',
                        borderRadius: 999,
                        padding: '5px 10px',
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  className="rw-btn-text"
                  onClick={() => setDetailId(c.id)}
                  style={{ ...btnText, padding: '10px 2px' }}
                >
                  Roast details →
                </button>
              </div>
            </Reveal>
          ))}
        </div>

        {count === 0 && !loading && (
          <div style={container}>
            <EmptyState
              message={
                hasFilters
                  ? 'No roasts match this combination. Clear a filter to see the full list.'
                  : 'No roasts have been added yet.'
              }
              actionLabel={hasFilters ? 'Clear filters' : undefined}
              onAction={hasFilters ? clearFilters : undefined}
            />
          </div>
        )}
      </section>

      {/* ------------------------------------------------ Brewing notes */}
      <section
        aria-label="Brewing"
        style={{
          background: color.ink,
          color: color.cream,
          padding: `clamp(64px,8vw,120px) ${pagePad}`,
        }}
      >
        <div
          style={{
            ...container,
            display: 'flex',
            flexDirection: 'column',
            gap: 'clamp(30px,4vw,56px)',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 18,
            }}
          >
            <h2
              style={{
                margin: 0,
                fontFamily: font.display,
                fontWeight: 300,
                fontSize: 'clamp(30px,3.8vw,56px)',
                lineHeight: 1,
                letterSpacing: '-0.03em',
              }}
            >
              Brewing notes
            </h2>
            <span
              style={{
                fontFamily: font.mono,
                fontSize: '10.5px',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'rgba(250,245,236,0.55)',
              }}
            >
              Recipes to be confirmed with the roaster
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(min(220px,100%),1fr))',
              gap: 1,
              background: 'rgba(250,245,236,0.16)',
            }}
          >
            {brewGuides.map((b) => (
              <div
                key={b.id}
                style={{
                  background: color.ink,
                  padding: 'clamp(20px,2.4vw,32px)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  minHeight: 200,
                }}
              >
                <span
                  style={{
                    fontFamily: font.mono,
                    fontSize: 10,
                    letterSpacing: '0.18em',
                    color: 'rgba(250,245,236,0.5)',
                  }}
                >
                  {b.n}
                </span>
                <h3
                  style={{
                    margin: 0,
                    fontFamily: font.display,
                    fontWeight: 400,
                    fontSize: 24,
                    letterSpacing: '-0.01em',
                  }}
                >
                  {b.name}
                </h3>
                <p
                  style={{
                    margin: 0,
                    fontSize: 14,
                    lineHeight: 1.6,
                    color: 'rgba(250,245,236,0.7)',
                  }}
                >
                  {b.body}
                </p>
                <span
                  style={{
                    marginTop: 'auto',
                    fontFamily: font.mono,
                    fontSize: 11,
                    color: 'rgba(250,245,236,0.45)',
                  }}
                >
                  {b.spec}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <RoastDrawer coffeeId={detailId} onClose={() => setDetailId(null)} />
    </>
  );
}
