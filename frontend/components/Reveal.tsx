'use client';

import { CSSProperties, ReactNode, useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '@/lib/hooks';

interface Props {
  /** Stagger delay in milliseconds, matching the prototype's data-reveal. */
  delay?: number;
  as?: 'div' | 'article' | 'figure' | 'section';
  style?: CSSProperties;
  children: ReactNode;
}

/**
 * Scroll-triggered fade/rise. Elements already in view on mount are shown
 * immediately; reduced-motion users skip the animation entirely.
 */
export default function Reveal({ delay = 0, as = 'div', style, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) {
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    if (el.getBoundingClientRect().top < window.innerHeight * 0.94) {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShown(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.05 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  const Tag = as as any;

  return (
    <Tag
      ref={ref}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? 'none' : 'translateY(22px)',
        transition:
          'opacity 780ms cubic-bezier(0.22,0.61,0.36,1), transform 780ms cubic-bezier(0.22,0.61,0.36,1)',
        transitionDelay: `${delay}ms`,
        ...style,
      }}
    >
      {children}
    </Tag>
  );
}
