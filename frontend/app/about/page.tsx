'use client';

import { useRouter } from 'next/navigation';
import ImageSlot from '@/components/ImageSlot';
import Reveal from '@/components/Reveal';
import { useSite } from '@/components/SiteProvider';
import { PageError, PageLoading } from '@/components/States';
import { AboutPageData, endpoints } from '@/lib/api';
import { useApi, useIsMobile } from '@/lib/hooks';
import {
  btnGhost,
  color,
  container,
  eyebrow,
  font,
  markerNote,
  pagePad,
} from '@/lib/tokens';

export default function AboutPage() {
  const router = useRouter();
  const { showPlaceholders } = useSite();
  const { isMobile } = useIsMobile();
  const { data, loading, error, reload } = useApi<AboutPageData>(() => endpoints.about(), []);

  if (loading && !data) return <PageLoading label="Loading our story" />;
  if (error && !data) return <PageError message={error} onRetry={reload} />;
  if (!data) return null;

  const { settings, philosophy, team } = data;
  const span2 = isMobile ? 'span 1' : 'span 2';

  return (
    <>
      <section
        style={{ padding: `clamp(120px,13vw,180px) ${pagePad} clamp(40px,5vw,70px)` }}
      >
        <div
          style={{
            ...container,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(380px,100%),1fr))',
            gap: 'clamp(28px,4vw,64px)',
            alignItems: 'end',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <span style={eyebrow}>Our story</span>
            <h1
              style={{
                margin: 0,
                fontFamily: font.display,
                fontWeight: 300,
                fontSize: 'clamp(40px,5.8vw,92px)',
                lineHeight: 0.96,
                letterSpacing: '-0.035em',
              }}
            >
              A roastery
              <br />
              with a <em style={{ fontWeight: 200 }}>counter</em>
            </h1>
          </div>
          <p
            style={{
              margin: 0,
              maxWidth: '50ch',
              fontSize: 'clamp(16px,1.2vw,19px)',
              lineHeight: 1.7,
              color: color.inkSoft,
              textWrap: 'pretty',
            }}
          >
            Riverwalk Coffee Roasters roasts and serves in the same building in Chattanooga.
            The story below is a structure for Riverwalk&rsquo;s own words — founding,
            sourcing, roasting, and the room itself.
          </p>
        </div>
      </section>

      <section style={{ padding: `0 ${pagePad}` }}>
        <div
          style={{
            ...container,
            position: 'relative',
            height: 'clamp(320px,56svh,640px)',
            overflow: 'hidden',
            background: color.bgWarm,
          }}
        >
          <ImageSlot
            id="rw-about-hero"
            placeholder="Roastery + café, wide establishing shot"
          />
        </div>
      </section>

      {/* -------------------------------------------------- How it started */}
      <section
        aria-label="Coffee story"
        style={{ padding: `clamp(56px,7vw,110px) ${pagePad}` }}
      >
        <div
          style={{
            ...container,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(300px,100%),1fr))',
            gap: 'clamp(28px,4vw,72px)',
            alignItems: 'start',
          }}
        >
          <Reveal style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <span style={eyebrow}>01 — The coffee story</span>
            <h2
              style={{
                margin: 0,
                fontFamily: font.display,
                fontWeight: 300,
                fontSize: 'clamp(28px,3.2vw,44px)',
                lineHeight: 1.05,
                letterSpacing: '-0.025em',
              }}
            >
              How it started
            </h2>
          </Reveal>

          <Reveal
            delay={60}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
              minWidth: 0,
              gridColumn: span2,
            }}
          >
            <p
              style={{
                margin: 0,
                maxWidth: '66ch',
                fontSize: 'clamp(17px,1.4vw,21px)',
                lineHeight: 1.6,
                color: color.ink,
                fontFamily: font.display,
                fontWeight: 300,
                textWrap: 'pretty',
              }}
            >
              {settings.story_lead}
            </p>
            <p
              style={{
                margin: 0,
                maxWidth: '62ch',
                fontSize: 16,
                lineHeight: 1.75,
                color: color.inkSoft,
                textWrap: 'pretty',
              }}
            >
              {settings.story_body}
            </p>
            {showPlaceholders && (
              <p style={markerNote}>Content placeholder — awaiting Riverwalk copy.</p>
            )}
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------- Roasting philosophy */}
      <section
        aria-label="Roasting philosophy"
        style={{ background: color.bgAlt, padding: `clamp(56px,7vw,110px) ${pagePad}` }}
      >
        <div
          style={{
            ...container,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(340px,100%),1fr))',
            gap: 'clamp(28px,4vw,64px)',
            alignItems: 'center',
          }}
        >
          <Reveal
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 'clamp(12px,1.6vw,20px)',
            }}
          >
            <div
              style={{
                position: 'relative',
                aspectRatio: '4/5',
                background: color.bgDeep,
                overflow: 'hidden',
              }}
            >
              <ImageSlot id="rw-about-roast-1" placeholder="Roaster at work" />
            </div>
            <div
              style={{
                position: 'relative',
                aspectRatio: '4/5',
                background: color.bgDeep,
                overflow: 'hidden',
                marginTop: 'clamp(20px,4vw,56px)',
              }}
            >
              <ImageSlot id="rw-about-roast-2" placeholder="Beans, scoop, roast log" />
            </div>
          </Reveal>

          <Reveal delay={80} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <span style={eyebrow}>02 — Roasting philosophy</span>
            <h2
              style={{
                margin: 0,
                fontFamily: font.display,
                fontWeight: 300,
                fontSize: 'clamp(30px,3.6vw,52px)',
                lineHeight: 1.02,
                letterSpacing: '-0.03em',
              }}
            >
              Small batches, <em style={{ fontWeight: 200 }}>kept honest</em>
            </h2>
            <p
              style={{
                margin: 0,
                maxWidth: '52ch',
                fontSize: 16,
                lineHeight: 1.75,
                color: color.inkSoft,
                textWrap: 'pretty',
              }}
            >
              {settings.philosophy_intro}
            </p>

            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 0,
              }}
            >
              {philosophy.map((p) => (
                <li
                  key={p.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'auto 1fr',
                    gap: 16,
                    padding: '16px 0',
                    borderTop: '1px solid rgba(36,24,19,0.16)',
                    alignItems: 'baseline',
                  }}
                >
                  <span
                    style={{
                      fontFamily: font.mono,
                      fontSize: '10.5px',
                      letterSpacing: '0.14em',
                      color: color.faint,
                    }}
                  >
                    {p.n}
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <span style={{ fontSize: '16.5px', fontWeight: 500 }}>{p.title}</span>
                    <span
                      style={{
                        fontSize: '14.5px',
                        lineHeight: 1.6,
                        color: color.muted,
                      }}
                    >
                      {p.body}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ Team */}
      <section aria-label="Team" style={{ padding: `clamp(56px,7vw,110px) ${pagePad}` }}>
        <div
          style={{
            ...container,
            display: 'flex',
            flexDirection: 'column',
            gap: 'clamp(28px,4vw,52px)',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 18,
              borderBottom: '1px solid rgba(36,24,19,0.18)',
              paddingBottom: 20,
            }}
          >
            <h2
              style={{
                margin: 0,
                fontFamily: font.display,
                fontWeight: 300,
                fontSize: 'clamp(30px,3.6vw,52px)',
                lineHeight: 1,
                letterSpacing: '-0.03em',
              }}
            >
              Behind the bar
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
              03 — Names &amp; roles to be supplied
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(min(220px,100%),1fr))',
              gap: 'clamp(20px,2.6vw,40px)',
            }}
          >
            {team.map((m, i) => (
              <Reveal
                key={m.id}
                as="figure"
                delay={(i % 4) * 60}
                style={{
                  margin: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    aspectRatio: '1/1',
                    background: color.bgWarm,
                    overflow: 'hidden',
                  }}
                >
                  <ImageSlot id={m.imageSlot} placeholder={m.imageAlt} />
                </div>
                <figcaption
                  style={{ display: 'flex', flexDirection: 'column', gap: 5 }}
                >
                  <span
                    style={{ fontFamily: font.display, fontSize: 20, fontWeight: 400 }}
                  >
                    {m.name}
                  </span>
                  <span
                    style={{
                      fontFamily: font.mono,
                      fontSize: '10.5px',
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: color.muted,
                    }}
                  >
                    {m.role}
                  </span>
                </figcaption>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- The room */}
      <section
        aria-label="Café atmosphere"
        style={{
          background: color.ink,
          color: color.cream,
          padding: `clamp(56px,7vw,110px) ${pagePad}`,
        }}
      >
        <div
          style={{
            ...container,
            display: 'flex',
            flexDirection: 'column',
            gap: 'clamp(26px,3.4vw,48px)',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(min(320px,100%),1fr))',
              gap: 'clamp(24px,3vw,60px)',
              alignItems: 'end',
            }}
          >
            <h2
              style={{
                margin: 0,
                fontFamily: font.display,
                fontWeight: 300,
                fontSize: 'clamp(30px,4vw,58px)',
                lineHeight: 1,
                letterSpacing: '-0.03em',
              }}
            >
              The room
            </h2>
            <p
              style={{
                margin: 0,
                maxWidth: '48ch',
                fontSize: 16,
                lineHeight: 1.7,
                color: 'rgba(250,245,236,0.75)',
                textWrap: 'pretty',
              }}
            >
              The café is the last chapter of the story — where the roast list is poured and
              the neighbourhood turns up. Photography to be supplied.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(min(240px,100%),1fr))',
              gap: 'clamp(12px,1.6vw,20px)',
            }}
          >
            <div
              style={{
                position: 'relative',
                aspectRatio: '16/11',
                background: 'rgba(250,245,236,0.08)',
                overflow: 'hidden',
                minWidth: 0,
                gridColumn: span2,
              }}
            >
              <ImageSlot id="rw-about-room-1" placeholder="Café room, wide" dark />
            </div>
            <div
              style={{
                position: 'relative',
                aspectRatio: '4/5',
                background: 'rgba(250,245,236,0.08)',
                overflow: 'hidden',
              }}
            >
              <ImageSlot
                id="rw-about-room-2"
                placeholder="Detail — cup, table, light"
                dark
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => router.push('/visit')}
            style={{
              ...btnGhost,
              alignSelf: 'flex-start',
              color: color.cream,
              border: '1px solid rgba(250,245,236,0.34)',
            }}
          >
            Plan a visit <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>
    </>
  );
}
