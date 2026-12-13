import React, { useEffect, useRef } from 'react';

/**
 * Lightweight 2px brand-blue reading progress bar for long-form blog articles.
 * Uses GPU-composited `transform: scaleX(...)` updated via passive scroll + rAF
 * to avoid React re-renders and layout thrashing.
 */
export function ReadingProgressBar() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const el = barRef.current;
      if (!el) return;

      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const ratio =
        scrollable > 0
          ? Math.min(1, Math.max(0, window.scrollY / scrollable))
          : 0;

      el.style.transform = `scaleX(${ratio})`;
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-16 left-0 right-0 z-30 h-[2px] bg-[#E8ECF4]/60 pointer-events-none"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-[#2D62FF] will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}
