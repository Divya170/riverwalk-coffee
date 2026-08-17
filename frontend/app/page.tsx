'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import ImageSlot from '@/components/ImageSlot';
import Reveal from '@/components/Reveal';
import RoastDrawer from '@/components/RoastDrawer';
import { useSite } from '@/components/SiteProvider';
import { PageError, PageLoading } from '@/components/States';
import { endpoints, HomePageData } from '@/lib/api';
import { useApi, usePrefersReducedMotion } from '@/lib/hooks';
import {
  btnGhost,
  btnPrimary,
  btnText,
  chip,
  color,
  container,
  eyebrow,
  font,
  h2Display,
  markerNote,
  monoSmall,
  pagePad,
} from '@/lib/tokens';

export default function HomePage() {
  const router = useRouter();
  const { showPlaceholders } = useSite();
  const { data, loading, error, reload } = useApi<HomePageData>(() => endpoints.home(), []);

  const [heroIndex, setHeroIndex] = useState(0);
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | number | null>(null);
  const reduced = usePrefersReducedMotion();

  const slides = data?.heroSlides ?? [];
  const heroSeconds = Number(data?.settings?.hero_seconds ?? 6);

  // Hero crossfade timer — paused for reduced-motion users.
  useEffect(() => {
    if (reduced || slides.length < 2) return;
    const secs = Math.max(4, Math.min(10, heroSeconds || 6));
    const timer = setInterval(
      () => setHeroIndex((i) => (i + 1) % slides.length),
      secs * 1000,
    );
    return () => clearInterval(timer);
  }, [reduced, slides.length, heroSeconds, heroIndex]);

  if (loading && !data) return <PageLoading label="Loading Riverwalk" />;
  if (error && !data) return <PageError message={error} onRetry={reload} />;
  if (!data) return null;

  const { settings, featuredCoffee, highlightCoffees, menu, products, atmosphere, hours } = data;

  const currentCat =
    menu.find((c) => c.name === activeCat) ?? menu[0] ?? null;

  return (
    <>
      {/* ---------------------------------------------------------- Hero */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(440px,100%),1fr))',
          minHeight: '100svh',
          alignItems: 'stretch',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 'clamp(22px,2.6vw,34px)',
            padding: `clamp(104px,11vw,140px) ${pagePad} clamp(48px,6vw,90px)`,
            order: 2,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              aria-hidden="true"
              style={{ width: 26, height: 1, background: color.accent }}
            />
            <span style={eyebrow}>{settings.tagline}</span>
          </div>

          <h1
            style={{
              margin: 0,
              fontFamily: font.display,
              fontWeight: 300,
              fontSize: 'clamp(46px,6.6vw,104px)',
              lineHeight: 0.94,
              letterSpacing: '-0.03em',
            }}
          >
            {settings.brand_name}
            <br />
            Coffee <em style={{ fontStyle: 'italic', fontWeight: 200 }}>Roasters</em>
          </h1>

          <p
            style={{
              margin: 0,
              maxWidth: '44ch',
              fontSize: 'clamp(16px,1.25vw,19px)',
              lineHeight: 1.6,
              color: color.inkSoft,
              textWrap: 'pretty',
            }}
          >
            {settings.intro}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
            <button
              type="button"
              className="rw-btn-primary"
              onClick={() => router.push('/coffee')}
              style={btnPrimary}
            >
              Explore Our Coffee <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              className="rw-btn-ghost"
              onClick={() => router.push('/visit')}
              style={btnGhost}
            >
              Visit the Café
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'clamp(18px,3vw,40px)',
              paddingTop: 'clamp(14px,2vw,26px)',
              borderTop: '1px solid rgba(36,24,19,0.14)',
              fontFamily: font.mono,
              fontSize: 11,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: color.muted,
            }}
          >
            <span>Roastery</span>
            <span>Espresso bar</span>
            <span>Pour over</span>
            <span>Retail coffee</span>
          </div>
        </div>

        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            background: color.bgWarm,
            minHeight: 'clamp(380px,58svh,760px)',
            order: 1,
          }}
        >
          {slides.map((slide, i) => (
            <div
              key={slide.id}
              style={{
                position: 'absolute',
                inset: 0,
                transition: 'opacity 1800ms cubic-bezier(0.4,0,0.2,1)',
                opacity: heroIndex === i ? 1 : 0,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  animation: reduced
                    ? undefined
                    : `rwDrift ${22 + i * 2}s ease-in-out infinite ${
                        i % 2 ? 'alternate-reverse' : 'alternate'
                      }`,
                }}
              >
                <ImageSlot id={slide.imageSlot} placeholder={slide.imageAlt} />
              </div>
            </div>
          ))}

          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 120,
              background: 'linear-gradient(to bottom,rgba(36,24,19,0.16),transparent)',
              pointerEvents: 'none',
            }}
          />

          {slides.length > 1 && (
            <div
              style={{
                position: 'absolute',
                right: 'clamp(14px,2vw,26px)',
                bottom: 'clamp(14px,2vw,26px)',
                display: 'flex',
                gap: 7,
              }}
            >
              {slides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setHeroIndex(i)}
                  aria-label={`Show hero image ${i + 1}`}
                  style={{
                    width: 44,
                    height: 44,
                    display: 'grid',
                    placeItems: 'center',
                    background: 'none',
                    border: 0,
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      display: 'block',
                      width: 26,
                      height: 2,
                      background:
                        heroIndex === i ? color.cream : 'rgba(250,245,236,0.42)',
                      boxShadow:
                        heroIndex === i
                          ? '0 0 0 1px rgba(36,24,19,0.2)'
                          : '0 0 0 1px rgba(36,24,19,0.12)',
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ------------------------------------------------ Featured coffee */}
      <section
        aria-label="Featured coffee"
        style={{ padding: `clamp(64px,9vw,140px) ${pagePad}`, background: color.bgAlt }}
      >
        <div style={container}>
          <Reveal
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 20,
              paddingBottom: 'clamp(28px,4vw,54px)',
              borderBottom: '1px solid rgba(36,24,19,0.16)',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span style={eyebrow}>01 — On the shelf</span>
              <h2 style={{ ...h2Display, maxWidth: '20ch' }}>This week&rsquo;s coffee</h2>
            </div>
            <button
              type="button"
              className="rw-btn-text"
              onClick={() => router.push('/coffee')}
              style={{ ...btnText, alignSelf: 'auto' }}
            >
              Explore all coffee →
            </button>
          </Reveal>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(min(400px,100%),1fr))',
              gap: 'clamp(24px,3vw,54px)',
              paddingTop: 'clamp(32px,4vw,60px)',
            }}
          >
            {featuredCoffee && (
              <Reveal
                as="article"
                delay={60}
                style={{ display: 'flex', flexDirection: 'column', gap: 22 }}
              >
                <div
                  style={{
                    position: 'relative',
                    aspectRatio: '4/3',
                    background: color.bgDeep,
                    overflow: 'hidden',
                  }}
                >
                  <ImageSlot
                    id={featuredCoffee.imageSlot}
                    placeholder={featuredCoffee.imageAlt}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: 14,
                      flexWrap: 'wrap',
                    }}
                  >
                    <h3
                      style={{
                        margin: 0,
                        fontFamily: font.display,
                        fontWeight: 300,
                        fontSize: 'clamp(28px,2.8vw,42px)',
                        lineHeight: 1.05,
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {featuredCoffee.name}
                    </h3>
                    {showPlaceholders && (
                      <span
                        style={{
                          fontFamily: font.mono,
                          fontSize: '9.5px',
                          letterSpacing: '0.16em',
                          textTransform: 'uppercase',
                          color: color.muted,
                          border: '1px solid rgba(36,24,19,0.2)',
                          borderRadius: 2,
                          padding: '4px 8px',
                        }}
                      >
                        Name pending
                      </span>
                    )}
                  </div>

                  <dl
                    style={{
                      margin: 0,
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))',
                      gap: '18px 24px',
                    }}
                  >
                    {[
                      { label: 'Roast', value: featuredCoffee.roastLevel, dim: false },
                      { label: 'Origin', value: featuredCoffee.origin, dim: true },
                      { label: 'Flavour notes', value: featuredCoffee.notes, dim: true },
                    ].map((spec) => (
                      <div
                        key={spec.label}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 6,
                          borderTop: '1px solid rgba(36,24,19,0.16)',
                          paddingTop: 10,
                        }}
                      >
                        <dt style={monoSmall}>{spec.label}</dt>
                        <dd
                          style={{
                            margin: 0,
                            fontSize: '15.5px',
                            color: spec.dim ? color.muted : color.ink,
                          }}
                        >
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <button
                    type="button"
                    className="rw-btn-text"
                    onClick={() => setDetailId(featuredCoffee.id)}
                    style={btnText}
                  >
                    See roast details →
                  </button>
                </div>
              </Reveal>
            )}

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'clamp(20px,2.4vw,34px)',
              }}
            >
              {highlightCoffees.map((c) => (
                <article
                  key={c.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(110px,0.7fr) 1.3fr',
                    gap: 'clamp(16px,2vw,26px)',
                    alignItems: 'center',
                    paddingBottom: 'clamp(20px,2.4vw,32px)',
                    borderBottom: '1px solid rgba(36,24,19,0.16)',
                  }}
                >
                  <div
                    style={{
                      position: 'relative',
                      aspectRatio: '3/4',
                      background: color.bgDeep,
                      overflow: 'hidden',
                    }}
                  >
                    <ImageSlot id={c.imageSlot} placeholder={c.imageAlt} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <span style={monoSmall}>{c.roastLevel} roast</span>
                    <h3
                      style={{
                        margin: 0,
                        fontFamily: font.display,
                        fontWeight: 300,
                        fontSize: 'clamp(23px,2vw,30px)',
                        lineHeight: 1.1,
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {c.name}
                    </h3>
                    <p
                      style={{
                        margin: 0,
                        fontSize: '14.5px',
                        lineHeight: 1.55,
                        color: color.muted,
                      }}
                    >
                      {c.notes}
                    </p>
                    <button
                      type="button"
                      className="rw-btn-text"
                      onClick={() => setDetailId(c.id)}
                      style={{ ...btnText, fontSize: 13, padding: '10px 2px' }}
                    >
                      Details
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- Menu preview */}
      <section aria-label="Menu preview" style={{ padding: `clamp(64px,9vw,140px) ${pagePad}` }}>
        <div
          style={{
            ...container,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(340px,100%),1fr))',
            gap: 'clamp(32px,5vw,80px)',
            alignItems: 'start',
          }}
        >
          <Reveal
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 22,
              position: 'sticky',
              top: 96,
            }}
          >
            <span style={eyebrow}>02 — At the counter</span>
            <h2 style={h2Display}>
              The menu, <em style={{ fontWeight: 200 }}>in short</em>
            </h2>
            <p
              style={{
                margin: 0,
                maxWidth: '40ch',
                fontSize: 16,
                lineHeight: 1.65,
                color: color.inkSoft,
                textWrap: 'pretty',
              }}
            >
              Espresso and filter coffee, cold drinks, tea, and a small kitchen. Categories are
              set; items and prices are added from Riverwalk&rsquo;s current menu board.
            </p>
            <button
              type="button"
              className="rw-btn-ghost"
              onClick={() => router.push('/menu')}
              style={{ ...btnGhost, alignSelf: 'flex-start' }}
            >
              View full menu <span aria-hidden="true">→</span>
            </button>
          </Reveal>

          <Reveal delay={80} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div
              role="tablist"
              aria-label="Menu categories"
              style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
            >
              {menu.map((cat) => {
                const active = currentCat?.id === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={active ? undefined : 'rw-chip-idle'}
                    onClick={() => setActiveCat(cat.name)}
                    style={chip(active)}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>

            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {(currentCat?.items ?? []).slice(0, 4).map((row) => (
                <li
                  key={row.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'auto 1fr auto',
                    gap: 16,
                    alignItems: 'baseline',
                    padding: '20px 0',
                    borderBottom: '1px solid rgba(36,24,19,0.14)',
                  }}
                >
                  <span
                    style={{
                      fontFamily: font.mono,
                      fontSize: '10.5px',
                      letterSpacing: '0.12em',
                      color: color.faint,
                    }}
                  >
                    {row.n}
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <span
                      style={{
                        fontFamily: font.display,
                        fontSize: 'clamp(19px,1.7vw,25px)',
                        fontWeight: 400,
                        letterSpacing: '-0.01em',
                      }}
                    >
                      {row.name}
                    </span>
                    <span style={{ fontSize: 14, color: color.muted }}>{row.description}</span>
                  </span>
                  <span
                    style={{ fontFamily: font.mono, fontSize: 13, color: color.muted }}
                  >
                    {row.priceLabel}
                  </span>
                </li>
              ))}
            </ul>

            {showPlaceholders && (
              <p style={markerNote}>
                Placeholder rows — item names, descriptions and prices to be supplied by
                Riverwalk before launch.
              </p>
            )}
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------- Roastery story */}
      <section
        aria-label="Roastery story"
        style={{
          padding: 'clamp(64px,9vw,140px) 0',
          background: color.ink,
          color: color.cream,
        }}
      >
        <div
          style={{
            ...container,
            padding: `0 ${pagePad}`,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(380px,100%),1fr))',
            gap: 'clamp(30px,4vw,72px)',
            alignItems: 'center',
          }}
        >
          <Reveal style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <span style={{ ...eyebrow, color: 'rgba(250,245,236,0.55)' }}>
              03 — The roastery
            </span>
            <h2
              style={{
                margin: 0,
                fontFamily: font.display,
                fontWeight: 300,
                fontSize: 'clamp(34px,4.8vw,70px)',
                lineHeight: 1,
                letterSpacing: '-0.03em',
              }}
            >
              Roasted here,
              <br />
              <em style={{ fontWeight: 200 }}>in small batches</em>
            </h2>
            <p
              style={{
                margin: 0,
                maxWidth: '48ch',
                fontSize: 'clamp(16px,1.15vw,18px)',
                lineHeight: 1.7,
                color: 'rgba(250,245,236,0.78)',
                textWrap: 'pretty',
              }}
            >
              {settings.roastery_body}
            </p>
            {showPlaceholders && (
              <p
                style={{
                  margin: 0,
                  padding: '14px 16px',
                  borderLeft: '2px solid rgba(250,245,236,0.4)',
                  fontFamily: font.mono,
                  fontSize: '11.5px',
                  lineHeight: 1.6,
                  color: 'rgba(250,245,236,0.62)',
                }}
              >
                Placeholder copy — replace with Riverwalk&rsquo;s roasting philosophy.
              </p>
            )}
            <button
              type="button"
              onClick={() => router.push('/about')}
              style={{
                ...btnGhost,
                alignSelf: 'flex-start',
                color: color.cream,
                border: '1px solid rgba(250,245,236,0.34)',
              }}
            >
              Our coffee story <span aria-hidden="true">→</span>
            </button>
          </Reveal>

          <Reveal
            delay={120}
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 'clamp(12px,1.6vw,22px)',
              alignItems: 'end',
            }}
          >
            <div
              style={{
                position: 'relative',
                aspectRatio: '3/4',
                background: 'rgba(250,245,236,0.08)',
                overflow: 'hidden',
              }}
            >
              <ImageSlot
                id="rw-story-1"
                placeholder="Roasting — drum, cooling tray"
                dark
              />
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'clamp(12px,1.6vw,22px)',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  aspectRatio: '1/1',
                  background: 'rgba(250,245,236,0.08)',
                  overflow: 'hidden',
                }}
              >
                <ImageSlot id="rw-story-2" placeholder="Green coffee / cupping" dark />
              </div>
              <p
                style={{
                  margin: 0,
                  fontFamily: font.mono,
                  fontSize: 11,
                  lineHeight: 1.6,
                  letterSpacing: '0.04em',
                  color: 'rgba(250,245,236,0.5)',
                }}
              >
                Fig. 01 — roast day, Chattanooga.
                <br />[ caption to be confirmed ]
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ----------------------------------------------------- Take home */}
      <section
        aria-label="Coffee to take home"
        style={{ padding: `clamp(64px,9vw,140px) ${pagePad}` }}
      >
        <div
          style={{
            ...container,
            display: 'flex',
            flexDirection: 'column',
            gap: 'clamp(30px,4vw,60px)',
          }}
        >
          <Reveal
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
                fontSize: 'clamp(30px,3.6vw,52px)',
                lineHeight: 1.02,
                letterSpacing: '-0.025em',
              }}
            >
              Take home
            </h2>
            <span
              style={{
                fontFamily: font.mono,
                fontSize: '10.5px',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: color.muted,
              }}
            >
              Retail — product list pending
            </span>
          </Reveal>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(min(260px,100%),1fr))',
              gap: 'clamp(20px,2.6vw,44px)',
              alignItems: 'start',
            }}
          >
            {products.map((p, i) => (
              <Reveal
                key={p.id}
                as="article"
                delay={i * 70}
                style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
              >
                <div
                  style={{
                    position: 'relative',
                    background: color.bgWarm,
                    overflow: 'hidden',
                    aspectRatio: p.ratio || '4/5',
                  }}
                >
                  <ImageSlot id={p.imageSlot} placeholder={p.imageAlt} />
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 14,
                    borderTop: '1px solid rgba(36,24,19,0.16)',
                    paddingTop: 12,
                  }}
                >
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span
                      style={{ fontFamily: font.display, fontSize: 21, fontWeight: 400 }}
                    >
                      {p.name}
                    </span>
                    <span style={{ fontSize: '13.5px', color: color.muted }}>{p.meta}</span>
                  </span>
                  <span
                    style={{ fontFamily: font.mono, fontSize: 13, color: color.muted }}
                  >
                    {p.priceLabel}
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------- Atmosphere */}
      <section aria-label="Café atmosphere" style={{ position: 'relative', background: color.bgWarm }}>
        <div
          style={{
            position: 'relative',
            height: 'clamp(420px,72svh,760px)',
            overflow: 'hidden',
          }}
        >
          <ImageSlot
            id="rw-atmos-wide"
            placeholder="Café interior — wide, warm, people at the bar"
          />
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(105deg,rgba(36,24,19,0.55) 0%,rgba(36,24,19,0.18) 46%,transparent 72%)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              gap: 16,
              maxWidth: 'min(640px,86%)',
              padding: 'clamp(26px,4vw,64px)',
              pointerEvents: 'none',
            }}
          >
            <span style={{ ...eyebrow, color: 'rgba(250,245,236,0.72)' }}>04 — The café</span>
            <h2
              style={{
                margin: 0,
                fontFamily: font.display,
                fontWeight: 300,
                fontSize: 'clamp(32px,4.4vw,62px)',
                lineHeight: 1,
                letterSpacing: '-0.03em',
                color: color.cream,
              }}
            >
              Sit a while
            </h2>
            <p
              style={{
                margin: 0,
                maxWidth: '38ch',
                fontSize: 16,
                lineHeight: 1.65,
                color: 'rgba(250,245,236,0.86)',
              }}
            >
              A room built for staying — long light, quiet tables, and the roaster running in
              the back.
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(240px,100%),1fr))',
            gap: 1,
            background: 'rgba(36,24,19,0.14)',
          }}
        >
          {atmosphere.map((a) => (
            <figure
              key={a.id}
              style={{
                margin: 0,
                background: color.bgWarm,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ position: 'relative', aspectRatio: '4/3', overflow: 'hidden' }}>
                <ImageSlot id={a.imageSlot} placeholder={a.imageAlt} />
              </div>
              <figcaption
                style={{
                  padding: '14px 16px',
                  fontFamily: font.mono,
                  fontSize: 11,
                  letterSpacing: '0.04em',
                  color: color.muted,
                }}
              >
                {a.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------- Review */}
      <section
        aria-label="What people say"
        style={{ padding: `clamp(64px,9vw,140px) ${pagePad}` }}
      >
        <Reveal
          style={{
            maxWidth: 1000,
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          <span style={eyebrow}>05 — In their words</span>
          <blockquote
            style={{
              margin: 0,
              fontFamily: font.display,
              fontWeight: 200,
              fontStyle: 'italic',
              fontSize: 'clamp(26px,3.4vw,48px)',
              lineHeight: 1.22,
              letterSpacing: '-0.02em',
              color: color.ink,
              textWrap: 'pretty',
            }}
          >
            &ldquo; {settings.review_quote} &rdquo;
          </blockquote>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              fontFamily: font.mono,
              fontSize: 11,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: color.muted,
            }}
          >
            <span>{settings.review_author}</span>
            <span style={{ color: color.faint }}>{settings.review_source}</span>
          </div>
        </Reveal>
      </section>

      {/* --------------------------------------------------- Find us */}
      <section
        aria-label="Find us"
        style={{ background: color.bgAlt, padding: `clamp(64px,9vw,140px) ${pagePad}` }}
      >
        <div
          style={{
            ...container,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(360px,100%),1fr))',
            gap: 'clamp(28px,4vw,64px)',
            alignItems: 'stretch',
          }}
        >
          <Reveal style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            <span style={eyebrow}>06 — Visit</span>
            <h2
              style={{
                margin: 0,
                fontFamily: font.display,
                fontWeight: 300,
                fontSize: 'clamp(32px,4.2vw,60px)',
                lineHeight: 1,
                letterSpacing: '-0.03em',
              }}
            >
              On the riverfront,
              <br />
              Chattanooga
            </h2>
            <dl
              style={{
                margin: 0,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
                gap: '22px 28px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  borderTop: '1px solid rgba(36,24,19,0.18)',
                  paddingTop: 12,
                }}
              >
                <dt style={monoSmall}>Address</dt>
                <dd style={{ margin: 0, fontSize: 16, lineHeight: 1.5 }}>
                  {settings.address_line1}
                  <br />
                  {settings.address_line2}
                </dd>
              </div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  borderTop: '1px solid rgba(36,24,19,0.18)',
                  paddingTop: 12,
                }}
              >
                <dt style={monoSmall}>Hours</dt>
                <dd style={{ margin: 0, fontSize: 16, lineHeight: 1.5 }}>
                  {settings.hours_summary}
                  <br />
                  <span style={{ color: color.muted }}>{settings.hours_note}</span>
                </dd>
              </div>
            </dl>
            <button
              type="button"
              className="rw-btn-primary"
              onClick={() => router.push('/visit')}
              style={{ ...btnPrimary, alignSelf: 'flex-start' }}
            >
              Visit us <span aria-hidden="true">→</span>
            </button>
          </Reveal>

          <Reveal
            delay={90}
            style={{
              position: 'relative',
              minHeight: 320,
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
                {settings.map_note}
              </span>
            </p>
          </Reveal>
        </div>
      </section>

      <RoastDrawer coffeeId={detailId} onClose={() => setDetailId(null)} />
    </>
  );
}
