import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  HOME_TESTIMONIALS,
  TestimonialCategory,
} from '../../config/homeData';
import { Container } from '../ui/Container';
import { Section } from '../ui/Section';
import { trackEvent } from '../../utils/analytics';

type FilterValue = 'all' | TestimonialCategory;

export function TestimonialsSection() {
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');
  const [selectedId, setSelectedId] = useState<string>(
    HOME_TESTIMONIALS.items[0].id
  );

  const visibleItems =
    activeFilter === 'all'
      ? HOME_TESTIMONIALS.items
      : HOME_TESTIMONIALS.items.filter((item) => item.category === activeFilter);

  const activeIndex = Math.max(
    0,
    visibleItems.findIndex((item) => item.id === selectedId)
  );
  const activeStory = visibleItems[activeIndex] ?? visibleItems[0];

  useEffect(() => {
    if (visibleItems.length <= 1) return;

    const timer = window.setInterval(() => {
      setSelectedId((currentId) => {
        const currentIdx = visibleItems.findIndex(
          (item) => item.id === currentId
        );
        const nextIdx =
          currentIdx === -1 ? 0 : (currentIdx + 1) % visibleItems.length;
        return visibleItems[nextIdx].id;
      });
    }, 5500);

    return () => window.clearInterval(timer);
  }, [visibleItems, selectedId]);

  const handleFilterChange = (nextFilter: FilterValue) => {
    setActiveFilter(nextFilter);
    const nextList =
      nextFilter === 'all'
        ? HOME_TESTIMONIALS.items
        : HOME_TESTIMONIALS.items.filter((item) => item.category === nextFilter);
    if (nextList.length > 0) {
      setSelectedId(nextList[0].id);
    }
    trackEvent('home_testimonial_filter', { category: nextFilter });
  };

  const handleSelectStory = (id: string, source: 'index' | 'prev' | 'next') => {
    setSelectedId(id);
    trackEvent('home_testimonial_select', { story_id: id, source });
  };

  const handleStep = (direction: -1 | 1) => {
    const nextIndex =
      (activeIndex + direction + visibleItems.length) % visibleItems.length;
    handleSelectStory(
      visibleItems[nextIndex].id,
      direction === -1 ? 'prev' : 'next'
    );
  };

  return (
    <Section
      tone="white"
      spacing="default"
      withTopBorder
      aria-labelledby="home-testimonials-heading"
    >
      <Container className="space-y-12">
        {/* Editorial Masthead + Underline Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <h2
              id="home-testimonials-heading"
              className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#0B0B0F] leading-[1.08]"
            >
              {HOME_TESTIMONIALS.heading}
            </h2>
            <p className="studpal-lead text-base sm:text-[17px] max-w-[52ch]">
              {HOME_TESTIMONIALS.supportingText}
            </p>
          </div>

          <nav
            role="tablist"
            aria-label="Filter stories by learner group"
            className="flex flex-wrap sm:flex-nowrap items-center gap-6 border-b border-[#E8ECF4] self-start lg:self-auto"
          >
            {HOME_TESTIMONIALS.filters.map((tab) => {
              const isSelected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleFilterChange(tab.id)}
                  className={[
                    'relative pb-3 text-sm whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm',
                    isSelected
                      ? 'font-semibold text-[#0B0B0F] after:absolute after:bottom-[-1px] after:left-0 after:right-0 after:h-[2px] after:bg-[#2D62FF]'
                      : 'font-medium text-[#6B7280] hover:text-[#0B0B0F]',
                  ].join(' ')}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Obsidian Featured Story Stage */}
        {activeStory && (
          <article
            aria-live="polite"
            className="relative overflow-hidden rounded-[28px] bg-[#0B0B0F] text-[#FFFFFF] p-7 sm:p-11 lg:p-14 shadow-[0_28px_60px_-20px_rgba(11,11,15,0.28)]"
          >
            {/* Subtle atmospheric Cobalt ambient corner light */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full opacity-30 blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(45, 98, 255, 0.85) 0%, rgba(45, 98, 255, 0) 70%)',
              }}
            />

            {/* Static Prev / Next Controls aligned to the quote column so buttons never flicker */}
            <div className="relative z-20 flex justify-end mb-4 lg:mb-0 lg:pointer-events-none lg:absolute lg:inset-x-11 xl:inset-x-14 lg:top-11 xl:top-14 lg:grid lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-8 flex items-center justify-end gap-2 pointer-events-auto">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  aria-label="Previous story"
                  className="group inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#FFFFFF]/20 text-[#FFFFFF]/80 hover:text-[#FFFFFF] hover:border-[#FFFFFF]/50 hover:bg-[#FFFFFF]/[0.12] studpal-btn-hover cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]"
                >
                  <ArrowLeft className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  aria-label="Next story"
                  className="group inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#FFFFFF]/20 text-[#FFFFFF]/80 hover:text-[#FFFFFF] hover:border-[#FFFFFF]/50 hover:bg-[#FFFFFF]/[0.12] studpal-btn-hover cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]"
                >
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="relative z-10 grid">
              {visibleItems.map((story, idx) => {
                const isCurrent = story.id === activeStory.id;
                const itemCounter = `${String(idx + 1).padStart(2, '0')} / ${String(
                  visibleItems.length
                ).padStart(2, '0')}`;
                const isBefore =
                  (idx < activeIndex &&
                    !(activeIndex === visibleItems.length - 1 && idx === 0)) ||
                  (activeIndex === 0 && idx === visibleItems.length - 1);

                return (
                  <div
                    key={story.id}
                    aria-hidden={!isCurrent}
                    className={[
                      'col-start-1 row-start-1 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch will-change-[opacity,transform]',
                      'transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]',
                      isCurrent
                        ? 'opacity-100 translate-x-0 z-10 pointer-events-auto'
                        : [
                            'opacity-0 z-0 pointer-events-none select-none',
                            isBefore ? '-translate-x-3' : 'translate-x-3',
                          ].join(' '),
                    ].join(' ')}
                  >
                    {/* Quote & Author Attribution */}
                    <div className="lg:col-span-8 flex flex-col justify-between space-y-8">
                      <div className="space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-4 lg:pr-28">
                          <p className="text-xs font-medium tracking-[0.02em] text-[#93B4FF]">
                            <span className="font-mono tabular-nums text-[#FFFFFF]/70 mr-2.5">
                              {itemCounter}
                            </span>
                            <span aria-hidden="true" className="text-[#FFFFFF]/30 mr-2.5">
                              /
                            </span>
                            <span>{story.featureUsed}</span>
                          </p>
                        </div>

                        <blockquote className="font-display text-2xl sm:text-[28px] lg:text-[32px] font-medium text-[#FFFFFF] leading-[1.28] tracking-[-0.015em]">
                          &ldquo;{story.quote}&rdquo;
                        </blockquote>
                      </div>

                      <footer className="pt-6 border-t border-[#FFFFFF]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <p className="font-display text-base sm:text-lg font-semibold text-[#FFFFFF] tracking-[0.005em]">
                            {story.name}
                          </p>
                          <p className="text-xs sm:text-sm text-[#A1A8B8] mt-0.5 tracking-[0.005em]">
                            {story.role} <span aria-hidden="true">·</span>{' '}
                            {story.context}
                          </p>
                        </div>
                      </footer>
                    </div>

                    {/* Right Column: Before → Study Outcome Architectural Ledger */}
                    <div className="lg:col-span-4 flex flex-col justify-between rounded-2xl bg-[#FFFFFF]/[0.04] border border-[#FFFFFF]/10 p-6 sm:p-7 space-y-6">
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-[#A1A8B8] tracking-[0.01em]">
                          Previous Workflow
                        </p>
                        <p className="text-sm sm:text-[15px] text-[#D1D5DB] leading-[1.6]">
                          {story.before}
                        </p>
                      </div>

                      <div className="pt-5 border-t border-[#FFFFFF]/10 space-y-2">
                        <p className="text-xs font-semibold text-[#93B4FF] tracking-[0.01em]">
                          With StudPal
                        </p>
                        <p className="font-display text-base sm:text-lg font-semibold text-[#FFFFFF] leading-[1.45]">
                          {story.outcome}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-[#FFFFFF]/10 flex items-center justify-between text-xs text-[#A1A8B8]">
                        <span>Focus Feature</span>
                        <span className="font-medium text-[#FFFFFF]">
                          {story.featureUsed}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        )}

        {/* Interactive Editorial Story Index (Hairline Ledger — Clickable to Focus) */}
        {(() => {
          const windowStart = Math.floor(activeIndex / 3) * 3;
          const indexItems = visibleItems.slice(windowStart, windowStart + 3);

          return (
            <div
              className={[
                'grid grid-cols-1 border-t border-b border-[#E8ECF4] divide-y md:divide-y-0 md:divide-x divide-[#E8ECF4]',
                indexItems.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3',
              ].join(' ')}
            >
              {indexItems.map((item, idx) => {
                const isActive = item.id === activeStory?.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectStory(item.id, 'index')}
                    aria-pressed={isActive}
                    className={[
                      'group relative text-left p-6 sm:p-7 flex flex-col justify-between space-y-5 transition-colors duration-150 cursor-pointer',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2D62FF]',
                      isActive
                        ? 'bg-[#F5F8FF]/85'
                        : 'bg-[#FFFFFF] hover:bg-[#F5F8FF]/45',
                    ].join(' ')}
                  >
                    {/* Subtle top active bar */}
                    <span
                      aria-hidden="true"
                      className={[
                        'absolute top-0 left-0 right-0 h-[2px] transition-opacity duration-150',
                        isActive
                          ? 'bg-[#2D62FF] opacity-100'
                          : 'bg-[#2D62FF] opacity-0 group-hover:opacity-40',
                      ].join(' ')}
                    />

                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={[
                            'font-mono tabular-nums font-medium',
                            isActive ? 'text-[#2D62FF]' : 'text-[#8F95A5]',
                          ].join(' ')}
                        >
                          {String(windowStart + idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[#6B7280] font-medium truncate">
                          {item.featureUsed}
                        </span>
                      </div>

                      <p className="font-display text-base sm:text-[17px] font-semibold text-[#0B0B0F] leading-[1.45]">
                        &ldquo;{item.pullQuote}&rdquo;
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E8ECF4]/70 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0B0B0F] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#6B7280] truncate">
                          {item.role}
                        </p>
                      </div>
                      <ArrowRight
                        className={[
                          'w-4 h-4 shrink-0 transition-transform duration-150',
                          isActive
                            ? 'text-[#2D62FF] translate-x-0.5'
                            : 'text-[#8F95A5] group-hover:text-[#0B0B0F] group-hover:translate-x-0.5',
                        ].join(' ')}
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          );
        })()}
      </Container>
    </Section>
  );
}
