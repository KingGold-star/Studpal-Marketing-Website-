import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { HOME_STUDY_TOOLS, StudyToolShowcaseItem } from '../../config/homeData';
import { Container } from '../ui/Container';
import { PhoneFrame } from '../ui/PhoneFrame';
import { Section } from '../ui/Section';
import { trackFeatureCtaClick } from '../../analytics/events';

const ITEMS = HOME_STUDY_TOOLS.items;
const HEADER_OFFSET_PX = 64;

export function StudyToolsShowcaseSection() {
  const [activeToolId, setActiveToolId] = useState<StudyToolShowcaseItem['id']>(
    ITEMS[0].id
  );
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const isProgrammaticScrollRef = useRef(false);
  const programmaticTimeoutRef = useRef<number | null>(null);

  const activeTool =
    ITEMS.find((item) => item.id === activeToolId) || ITEMS[0];

  // Preload all tool screenshots so scroll-driven page switches render instantaneously
  useEffect(() => {
    if (typeof window === 'undefined') return;
    ITEMS.forEach((item) => {
      const img = new Image();
      img.src = item.screenshot.src;
    });
  }, []);

  // Map vertical scroll progress through the sticky track to the active tab/page
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let rafId: number | null = null;

    const updateFromScroll = () => {
      rafId = null;
      if (isProgrammaticScrollRef.current) return;

      const track = trackRef.current;
      const sticky = stickyRef.current;
      if (!track || !sticky) return;

      const scrollableDistance = track.offsetHeight - sticky.offsetHeight;
      if (scrollableDistance <= 40) return;

      const stickyTop =
        parseFloat(window.getComputedStyle(sticky).top) || HEADER_OFFSET_PX;
      const rect = track.getBoundingClientRect();
      const scrolled = stickyTop - rect.top;
      const progress = Math.min(1, Math.max(0, scrolled / scrollableDistance));
      const nextIndex = Math.min(
        ITEMS.length - 1,
        Math.floor(progress * ITEMS.length)
      );
      const nextId = ITEMS[nextIndex].id;

      setActiveToolId((prev) => (prev === nextId ? prev : nextId));
    };

    const handleScrollOrResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateFromScroll);
    };

    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });
    updateFromScroll();

    return () => {
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      if (programmaticTimeoutRef.current !== null) {
        window.clearTimeout(programmaticTimeoutRef.current);
      }
    };
  }, []);

  const handleSelectTool = (toolId: StudyToolShowcaseItem['id']) => {
    setActiveToolId(toolId);
    const targetIndex = ITEMS.findIndex((item) => item.id === toolId);
    const selected = ITEMS[targetIndex];
    trackFeatureCtaClick({
      featureName: toolId,
      buttonText: selected?.tabLabel || toolId,
      ctaLocation: 'home_study_tools_tabs',
    });

    const track = trackRef.current;
    const sticky = stickyRef.current;
    if (!track || !sticky || targetIndex < 0) return;

    const scrollableDistance = track.offsetHeight - sticky.offsetHeight;
    if (scrollableDistance <= 40) return;

    const stickyTop =
      parseFloat(window.getComputedStyle(sticky).top) || HEADER_OFFSET_PX;
    const rect = track.getBoundingClientRect();
    const targetProgress = (targetIndex + 0.5) / ITEMS.length;
    const targetScrollY =
      window.scrollY + (rect.top - stickyTop) + targetProgress * scrollableDistance;

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    isProgrammaticScrollRef.current = true;
    if (programmaticTimeoutRef.current !== null) {
      window.clearTimeout(programmaticTimeoutRef.current);
    }
    programmaticTimeoutRef.current = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, prefersReduced ? 50 : 650);

    window.scrollTo({
      top: targetScrollY,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <Section
      tone="soft"
      spacing="default"
      withTopBorder
      aria-labelledby="home-study-tools-heading"
      className="lg:pb-12"
    >
      {/* Section Header scrolls normally before the sticky tabs + card track */}
      <Container className="mb-10 sm:mb-12">
        <div className="max-w-2xl mx-auto text-center space-y-3.5">
          <h2
            id="home-study-tools-heading"
            className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0F] leading-[1.1]"
          >
            {HOME_STUDY_TOOLS.heading}
          </h2>
          <p className="studpal-lead text-base sm:text-[17px] max-w-[56ch] mx-auto">
            {HOME_STUDY_TOOLS.supportingText}
          </p>
        </div>
      </Container>

      {/* Sticky scroll track begins only once the tabs + showcase card are in view */}
      <div ref={trackRef} className="relative lg:min-h-[280vh]">
        <div
          ref={stickyRef}
          className="lg:sticky lg:top-16 lg:min-h-[calc(100vh-4rem)] lg:flex lg:items-center lg:py-6"
        >
          <Container className="space-y-8 sm:space-y-10 w-full">
            {/* Interactive Feature Tabs */}
            <div className="flex justify-center">
              <div
                role="tablist"
                aria-label="StudPal study tools preview"
                className="inline-flex flex-wrap justify-center gap-1.5 p-1.5 rounded-2xl bg-[#FFFFFF] border border-[#E8ECF4] studpal-soft-shadow"
              >
                {ITEMS.map((tool) => {
                  const isSelected = tool.id === activeTool.id;
                  return (
                    <button
                      key={tool.id}
                      id={`home-tool-tab-${tool.id}`}
                      role="tab"
                      type="button"
                      aria-selected={isSelected}
                      aria-controls={`home-tool-panel-${tool.id}`}
                      onClick={() => handleSelectTool(tool.id)}
                      className={[
                        'px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 studpal-btn-hover cursor-pointer',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]',
                        isSelected
                          ? 'bg-[#2D62FF] text-white studpal-primary-shadow studpal-btn-hover-primary'
                          : 'text-[#525866] hover:text-[#2D62FF] hover:bg-[#F5F8FF]',
                      ].join(' ')}
                    >
                      {tool.tabLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Study Tool Panel */}
            <div
              id={`home-tool-panel-${activeTool.id}`}
              role="tabpanel"
              aria-labelledby={`home-tool-tab-${activeTool.id}`}
              className="rounded-[32px] bg-[#FFFFFF] border border-[#E8ECF4] p-7 sm:p-10 lg:p-12 studpal-soft-shadow"
            >
              <div
                key={activeTool.id}
                className="studpal-panel-enter grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
              >
                {/* Authentic App Screen Preview */}
                <div className="lg:col-span-5 flex flex-col items-center gap-3.5">
                  <PhoneFrame
                    src={activeTool.screenshot.src}
                    alt={activeTool.screenshot.alt}
                    videoSrc={activeTool.video?.src}
                    width={activeTool.screenshot.width}
                    height={activeTool.screenshot.height}
                    size="md"
                    loading="eager"
                  />
                  <p className="text-xs text-[#8F95A5] text-center">
                    {activeTool.secondaryCaption}
                  </p>
                </div>

                {/* Workflow Explanation & Verified Highlights */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="space-y-3">
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0B0B0F] leading-[1.14]">
                      {activeTool.title}
                    </h3>
                    <p className="studpal-lead text-base max-w-[52ch]">
                      {activeTool.description}
                    </p>
                  </div>

                  <ul className="divide-y divide-[#E8ECF4] border-t border-b border-[#E8ECF4]">
                    {activeTool.highlights.map((highlight) => (
                      <li key={highlight} className="py-3.5 flex items-start gap-3">
                        <CheckCircle2
                          className="w-5 h-5 text-[#2D62FF] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span className="text-sm sm:text-base text-[#0B0B0F] leading-snug">
                          {highlight}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Container>
        </div>
      </div>
    </Section>
  );
}
