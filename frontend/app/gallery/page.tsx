'use client';

import { useState } from 'react';
import ImageSlot from '@/components/ImageSlot';
import Reveal from '@/components/Reveal';
import { EmptyState, PageError, PageLoading } from '@/components/States';
import { endpoints, GalleryPageData } from '@/lib/api';
import { useApi, useIsMobile } from '@/lib/hooks';
import { chip, color, container, eyebrow, font, h1Display, pagePad } from '@/lib/tokens';

export default function GalleryPage() {
  const [tag, setTag] = useState('All');
  const { isMobile } = useIsMobile();

  const { data, loading, error, reload } = useApi<GalleryPageData>(
    () => endpoints.galleryPage({ tag }),
    [tag],
  );

  if (loading && !data) return <PageLoading label="Loading gallery" />;
  if (error && !data) return <PageError message={error} onRetry={reload} />;
  if (!data) return null;

  const { items, tags, count } = data;

  return (
    <>
      <section
        style={{ padding: `clamp(120px,13vw,180px) ${pagePad} clamp(28px,4vw,50px)` }}
      >
        <div style={{ ...container, display: 'flex', flexDirection: 'column', gap: 22 }}>
          <span style={eyebrow}>Gallery</span>
          <h1 style={h1Display}>
            Looking <em style={{ fontWeight: 200 }}>around</em>
          </h1>

          <div
            style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 8 }}
            role="group"
            aria-label="Filter gallery by subject"
          >
            {tags.map((t) => {
              const active = tag === t;
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={active}
                  className={active ? undefined : 'rw-chip-idle'}
                  onClick={() => setTag(t)}
                  style={chip(active)}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section style={{ padding: `0 ${pagePad} clamp(64px,8vw,120px)` }}>
        <div
          style={{
            ...container,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(260px,100%),1fr))',
            gap: 'clamp(14px,2vw,28px)',
            opacity: loading ? 0.55 : 1,
            transition: 'opacity 200ms ease',
          }}
        >
          {items.map((g, i) => (
            <Reveal
              key={g.id}
              as="figure"
              delay={(i % 3) * 70}
              style={{
                margin: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                gridColumn: g.wide && !isMobile ? 'span 2' : 'span 1',
                minWidth: 0,
              }}
            >
              <div
                className="rw-zoom"
                style={{
                  position: 'relative',
                  overflow: 'hidden',
                  background: color.bgWarm,
                  aspectRatio: g.ratio,
                }}
              >
                <ImageSlot id={g.imageSlot} placeholder={g.imageAlt} />
              </div>
              <figcaption
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  gap: 12,
                  fontFamily: font.mono,
                  fontSize: '10.5px',
                  letterSpacing: '0.08em',
                  color: color.muted,
                }}
              >
                <span>{g.caption}</span>
                <span style={{ color: color.faint }}>{g.tag}</span>
              </figcaption>
            </Reveal>
          ))}
        </div>

        {count === 0 && !loading && (
          <div style={container}>
            <EmptyState
              message={`No photographs are tagged “${tag}” yet.`}
              actionLabel="Show all"
              onAction={() => setTag('All')}
            />
          </div>
        )}

        {count > 0 && (
          <p
            style={{
              ...container,
              marginTop: 'clamp(28px,4vw,48px)',
              fontFamily: font.mono,
              fontSize: '11.5px',
              lineHeight: 1.7,
              color: color.muted,
            }}
          >
            Every frame is an empty slot — drop Riverwalk&rsquo;s photography in and the crop,
            ratio and caption stay as composed.
          </p>
        )}
      </section>
    </>
  );
}
