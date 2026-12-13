import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * Subtle, accessible back-to-top button appearing after sustained downward scroll.
 * Respects `prefers-reduced-motion: reduce` for instant vs smooth scrolling.
 */
export function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 560;
      setVisible((prev) => (prev === next ? prev : next));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleClick = () => {
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={[
        'fixed bottom-5 right-5 z-30 inline-flex h-10 w-10 items-center justify-center rounded-xl',
        'bg-[#FFFFFF]/95 backdrop-blur-md text-[#0B0B0F] border border-[#E8ECF4]',
        'shadow-[0_10px_28px_-10px_rgba(11,11,15,0.18)]',
        'hover:border-[#2D62FF]/45 hover:text-[#2D62FF] hover:bg-[#F5F8FF]',
        'studpal-btn-interactive cursor-pointer',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] focus-visible:ring-offset-2',
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-2 pointer-events-none',
      ].join(' ')}
    >
      <ArrowUp className="w-4 h-4" aria-hidden="true" />
    </button>
  );
}
