import React, { useEffect, useRef, useState } from 'react';

export interface RevealProps {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
  as?: 'div' | 'section' | 'article' | 'li' | 'header';
}

/**
 * Progressive-enhancement scroll reveal wrapper.
 *
 * - Content renders visible by default (SEO/crawler-safe and zero LCP blocking).
 * - Only elements positioned below the initial viewport are subtly revealed once
 *   via a single shared-style IntersectionObserver pass and then unobserved.
 * - Immediately bypassed when `prefers-reduced-motion: reduce` is enabled.
 */
export function Reveal({
  children,
  delayMs = 0,
  className = '',
  as: Component = 'div',
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [state, setState] = useState<'idle' | 'hidden' | 'visible'>('idle');

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof window === 'undefined') return;

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setState('visible');
      return;
    }

    const rect = node.getBoundingClientRect();
    // Never hide content already visible in or above the current viewport
    if (rect.top <= window.innerHeight * 0.96) {
      setState('visible');
      return;
    }

    setState('hidden');

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setState('visible');
            observer.disconnect();
            break;
          }
        }
      },
      {
        rootMargin: '0px 0px -6% 0px',
        threshold: 0.05,
      }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  const style =
    delayMs > 0
      ? ({ '--reveal-delay': `${Math.min(delayMs, 240)}ms` } as React.CSSProperties)
      : undefined;

  return (
    <Component
      ref={ref as React.Ref<never>}
      data-reveal={state === 'idle' ? undefined : state}
      style={style}
      className={['studpal-reveal', className].filter(Boolean).join(' ')}
    >
      {children}
    </Component>
  );
}
