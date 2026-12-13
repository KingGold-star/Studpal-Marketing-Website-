import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Info,
  Mail,
  Minus,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {
  FAQ_CATEGORIES,
  FAQ_CONTACT_SECTION,
  FAQ_ENTRIES,
  FAQ_HERO_CONTENT,
  FAQ_SUPPORT_CONFIG,
  FaqCategoryId,
  FaqEntry,
} from '../config/faqData';
import { Button, ButtonLink } from '../components/ui/Button';
import { DownloadCtaGroup } from '../components/ui/DownloadCtaGroup';
import { Container } from '../components/ui/Container';
import { usePageSeo } from '../utils/seo';
import { trackEvent } from '../utils/analytics';
import {
  trackContactClick,
  trackFeatureCtaClick,
  trackInternalSearch,
} from '../analytics/events';
import { useScrollDepthTracking } from '../analytics/pageTracking';

export interface FAQProps {
  onOpenGetApp?: (source: string) => void;
}

interface FaqAccordionCardProps {
  item: FaqEntry;
  isOpen: boolean;
  onToggle: (id: string) => void;
}

const FaqAccordionCard = memo(function FaqAccordionCard({
  item,
  isOpen,
  onToggle,
}: FaqAccordionCardProps) {
  const buttonId = `faq-question-btn-${item.id}`;
  const panelId = `faq-answer-panel-${item.id}`;

  return (
    <article
      className={[
        'rounded-2xl border transition-all duration-150',
        isOpen
          ? 'bg-[#FAFCFF] border-[#2D62FF]/45 shadow-[0_8px_24px_-10px_rgba(45,98,255,0.14)]'
          : 'bg-[#FFFFFF] border-[#E8ECF4] shadow-[0_2px_10px_-4px_rgba(11,11,15,0.05)] hover:border-[#2D62FF]/35',
      ].join(' ')}
    >
      <h2 className="m-0">
        <button
          id={buttonId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => onToggle(item.id)}
          className="w-full min-h-[60px] px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] group"
        >
          <span className="text-sm sm:text-[15px] font-semibold text-[#0B0B0F] leading-snug group-hover:text-[#2D62FF] transition-colors">
            {item.question}
          </span>
          <span
            className={[
              'w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-150',
              isOpen
                ? 'bg-[#2D62FF] text-white shadow-xs'
                : 'bg-[#EBF0FF] text-[#2D62FF] group-hover:bg-[#2D62FF] group-hover:text-white',
            ].join(' ')}
            aria-hidden="true"
          >
            {isOpen ? (
              <Minus className="w-4 h-4 stroke-[2.25]" />
            ) : (
              <Plus className="w-4 h-4 stroke-[2.25]" />
            )}
          </span>
        </button>
      </h2>

      {isOpen && (
        <div
          id={panelId}
          role="region"
          aria-labelledby={buttonId}
          className="px-5 pb-5 pt-1 border-t border-[#E8ECF4]/80 space-y-3 animate-studpal-fade-up"
        >
          <p className="text-sm text-[#6B7280] leading-relaxed">{item.answer}</p>

          {(item.relatedLink || item.needsReview) && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              {item.relatedLink && (
                <Link
                  to={item.relatedLink.to}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2D62FF] hover:text-[#1E50E8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
                >
                  <span>{item.relatedLink.label}</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              )}

              {item.needsReview && (
                <p className="text-[11px] font-medium text-[#8F95A5]">
                  {item.reviewNote || 'Pending final product/policy confirmation.'}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
});

export function FAQ(_props: FAQProps) {
  usePageSeo('faq');
  useScrollDepthTracking({ contentType: 'marketing_page', routeKey: '/faq' });

  const [selectedCategory, setSelectedCategory] = useState<FaqCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    [FAQ_ENTRIES[0].id]: true,
  });
  const [supportNoticeOpen, setSupportNoticeOpen] = useState<boolean>(false);

  const filteredEntries = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return FAQ_ENTRIES.filter((entry) => {
      const matchesCategory =
        selectedCategory === 'all' || entry.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      return (
        entry.question.toLowerCase().includes(normalizedQuery) ||
        entry.answer.toLowerCase().includes(normalizedQuery) ||
        entry.categoryLabel.toLowerCase().includes(normalizedQuery) ||
        entry.sectionGroup.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [selectedCategory, searchQuery]);

  // Track debounced meaningful FAQ searches (PII automatically stripped by analytics utility)
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) return;
    const timer = window.setTimeout(() => {
      trackInternalSearch({
        searchTerm: trimmed,
        searchLocation: 'faq',
        resultsCount: filteredEntries.length,
      });
    }, 800);
    return () => window.clearTimeout(timer);
  }, [searchQuery, filteredEntries.length]);

  const { leftColumnEntries, rightColumnEntries } = useMemo(() => {
    const left: FaqEntry[] = [];
    const right: FaqEntry[] = [];
    filteredEntries.forEach((entry, index) => {
      if (index % 2 === 0) {
        left.push(entry);
      } else {
        right.push(entry);
      }
    });
    return { leftColumnEntries: left, rightColumnEntries: right };
  }, [filteredEntries]);

  const handleToggleQuestion = useCallback((id: string) => {
    setOpenIds((prev) => {
      const nextValue = !prev[id];
      if (nextValue) {
        trackEvent('faq_question_expand', { question_id: id });
      }
      return {
        ...prev,
        [id]: nextValue,
      };
    });
  }, []);

  const handleCategoryChange = (categoryId: FaqCategoryId) => {
    setSelectedCategory(categoryId);
    trackEvent('faq_category_select', { category: categoryId });
  };

  const handleContactSupport = () => {
    trackContactClick({
      contactMethod: FAQ_SUPPORT_CONFIG.supportEmail
        ? 'faq_support_email'
        : FAQ_SUPPORT_CONFIG.supportPortalUrl
          ? 'faq_support_portal'
          : 'faq_support_button',
      ctaLocation: 'faq_support_section',
    });

    if (FAQ_SUPPORT_CONFIG.supportEmail.trim()) {
      window.location.assign(`mailto:${FAQ_SUPPORT_CONFIG.supportEmail.trim()}`);
      return;
    }

    if (FAQ_SUPPORT_CONFIG.supportPortalUrl.trim()) {
      window.location.assign(FAQ_SUPPORT_CONFIG.supportPortalUrl.trim());
      return;
    }

    setSupportNoticeOpen((prev) => !prev);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
  };

  const activeCategoryLabel =
    FAQ_CATEGORIES.find((cat) => cat.id === selectedCategory)?.label || 'All Questions';

  return (
    <main className="relative overflow-hidden bg-gradient-to-b from-[#EAF1FF] via-[#F5F8FF] to-[#FFFFFF] min-h-screen">
      {/* Subtle Pale-Blue Atmospheric Cloud-Like Layered Forms */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[540px] w-[1120px] rounded-full opacity-90 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(45, 98, 255, 0.14) 0%, rgba(219, 232, 255, 0.65) 45%, rgba(255, 255, 255, 0) 78%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[28%] -left-32 h-[380px] w-[520px] rounded-full opacity-75 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 255, 255, 0.92) 0%, rgba(226, 236, 255, 0.5) 55%, rgba(255, 255, 255, 0) 80%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[18%] -right-32 h-[420px] w-[540px] rounded-full opacity-75 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 255, 255, 0.9) 0%, rgba(220, 232, 255, 0.55) 55%, rgba(255, 255, 255, 0) 80%)',
        }}
      />

      <Container size="wide" className="relative z-10 py-10 sm:py-14 lg:py-16">
        {/* Large Centered White Content Container */}
        <div className="max-w-[1140px] mx-auto rounded-[28px] sm:rounded-[36px] bg-[#FFFFFF] border border-[#E8ECF4] shadow-[0_24px_64px_-20px_rgba(11,11,15,0.08),0_8px_24px_-8px_rgba(45,98,255,0.06)] px-5 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-14 space-y-10">
          {/* Compact Centered FAQ Hero */}
          <header className="max-w-2xl mx-auto text-center space-y-4">
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#0B0B0F] leading-[1.06]">
              {FAQ_HERO_CONTENT.headingStart}{' '}
              <span className="text-[#2D62FF]">{FAQ_HERO_CONTENT.headingAccent}</span>
            </h1>
            <p className="studpal-lead text-base sm:text-[17px] max-w-[50ch] mx-auto">
              {FAQ_HERO_CONTENT.supportingText}
            </p>

            {/* Minimal FAQ Search Field */}
            <div className="pt-3 max-w-md mx-auto">
              <label htmlFor="studpal-faq-search" className="sr-only">
                Search frequently asked questions
              </label>
              <div className="relative flex items-center">
                <Search
                  className="w-4 h-4 text-[#8F95A5] absolute left-4 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="studpal-faq-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={FAQ_HERO_CONTENT.searchPlaceholder}
                  className="w-full pl-11 pr-10 py-2.5 rounded-full text-sm text-[#0B0B0F] placeholder:text-[#8F95A5] bg-[#F5F8FF]/70 border border-[#E8ECF4] focus:bg-[#FFFFFF] focus:outline-none focus:border-[#2D62FF] focus:ring-2 focus:ring-[#2D62FF]/15 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 w-7 h-7 rounded-full inline-flex items-center justify-center text-[#8F95A5] hover:text-[#0B0B0F] hover:bg-[#E8ECF4]/70 studpal-btn-hover cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* Lightweight Category Filter Pills */}
          <div className="space-y-3">
            <div
              role="tablist"
              aria-label="FAQ categories"
              className="flex items-center gap-2 overflow-x-auto pb-1 md:flex-wrap md:justify-center md:overflow-visible"
            >
              {FAQ_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleCategoryChange(category.id)}
                    className={[
                      'min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 studpal-btn-hover cursor-pointer',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] focus-visible:ring-offset-1',
                      isActive
                        ? 'bg-[#2D62FF] text-white studpal-primary-shadow studpal-btn-hover-primary'
                        : 'bg-[#F5F8FF] text-[#6B7280] border border-[#E8ECF4] hover:text-[#2D62FF] hover:border-[#2D62FF]/45 hover:bg-[#EBF0FF]/70 studpal-btn-hover-soft',
                    ].join(' ')}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs text-[#8F95A5] px-1">
              <span>
                Showing{' '}
                <strong className="font-semibold text-[#0B0B0F] tabular-nums">
                  {filteredEntries.length}
                </strong>{' '}
                {filteredEntries.length === 1 ? 'question' : 'questions'} in {activeCategoryLabel}
              </span>
              {(searchQuery.trim() !== '' || selectedCategory !== 'all') && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="font-semibold text-[#2D62FF] hover:text-[#1E50E8] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {/* Two-Column FAQ Accordion Grid (Desktop) / Single Column (Mobile) */}
          <section aria-label="Frequently asked questions list">
            {filteredEntries.length > 0 ? (
              <>
                {/* Mobile Single-Column Layout */}
                <div className="grid grid-cols-1 gap-3 md:hidden">
                  {filteredEntries.map((item) => (
                    <FaqAccordionCard
                      key={item.id}
                      item={item}
                      isOpen={Boolean(openIds[item.id])}
                      onToggle={handleToggleQuestion}
                    />
                  ))}
                </div>

                {/* Desktop Balanced Two-Column Layout */}
                <div className="hidden md:grid md:grid-cols-2 gap-4 items-start">
                  <div className="flex flex-col gap-3.5">
                    {leftColumnEntries.map((item) => (
                      <FaqAccordionCard
                        key={item.id}
                        item={item}
                        isOpen={Boolean(openIds[item.id])}
                        onToggle={handleToggleQuestion}
                      />
                    ))}
                  </div>
                  <div className="flex flex-col gap-3.5">
                    {rightColumnEntries.map((item) => (
                      <FaqAccordionCard
                        key={item.id}
                        item={item}
                        isOpen={Boolean(openIds[item.id])}
                        onToggle={handleToggleQuestion}
                      />
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-3xl bg-[#F5F8FF]/70 border border-[#E8ECF4] p-8 sm:p-12 text-center space-y-4">
                <p className="text-base font-bold text-[#0B0B0F]">
                  No questions matched &ldquo;{searchQuery}&rdquo;
                </p>
                <p className="text-sm text-[#6B7280] max-w-md mx-auto">
                  Try another keyword such as &ldquo;Mylo&rdquo;, &ldquo;timetable&rdquo;, &ldquo;flashcards&rdquo;, or &ldquo;Premium&rdquo;, or clear your filters to browse all questions.
                </p>
                <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setSearchQuery('')}
                  >
                    Clear search
                  </Button>
                  {selectedCategory !== 'all' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedCategory('all')}
                    >
                      Show all categories
                    </Button>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Subtle Contact Support Section */}
          <section
            aria-labelledby="faq-contact-heading"
            className="rounded-3xl bg-[#F5F8FF] border border-[#E8ECF4] p-7 sm:p-10 text-center space-y-5"
          >
            <div className="max-w-xl mx-auto space-y-2.5">
              <h2
                id="faq-contact-heading"
                className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0B0F]"
              >
                {FAQ_CONTACT_SECTION.heading}
              </h2>
              <p className="text-sm sm:text-base text-[#6B7280] leading-relaxed">
                {FAQ_CONTACT_SECTION.supportingText}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <Button
                variant="primary"
                size="md"
                leftIcon={<Mail className="w-4 h-4" />}
                onClick={handleContactSupport}
              >
                {FAQ_CONTACT_SECTION.primaryCtaLabel}
              </Button>

              <ButtonLink
                to={FAQ_CONTACT_SECTION.secondaryCtaPath}
                variant="outline"
                size="md"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() =>
                  trackFeatureCtaClick({
                    featureName: 'how_it_works_workflow',
                    buttonText: FAQ_CONTACT_SECTION.secondaryCtaLabel,
                    ctaLocation: 'faq_support_section',
                  })
                }
              >
                {FAQ_CONTACT_SECTION.secondaryCtaLabel}
              </ButtonLink>
            </div>

            <div className="pt-1 flex justify-center">
              <DownloadCtaGroup
                size="md"
                align="center"
                ctaLocation="faq_support"
              />
            </div>

            {supportNoticeOpen && !FAQ_SUPPORT_CONFIG.supportEmail && (
              <div
                role="status"
                className="max-w-lg mx-auto rounded-2xl bg-[#FFFFFF] border border-[#E8ECF4] p-4 text-left flex items-start gap-3 animate-studpal-fade-up"
              >
                <Info className="w-4 h-4 text-[#2D62FF] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-2 text-xs text-[#6B7280] leading-relaxed">
                  <p>
                    <strong className="font-semibold text-[#0B0B0F]">
                      Support contact configuration pending:
                    </strong>{' '}
                    Set <code className="text-[#0B0B0F]">VITE_SUPPORT_EMAIL</code> or configure{' '}
                    <code className="text-[#0B0B0F]">FAQ_SUPPORT_CONFIG.supportEmail</code> to connect this button directly to StudPal&apos;s support inbox.
                  </p>
                  <Link
                    to="/contact"
                    onClick={() =>
                      trackContactClick({
                        contactMethod: 'contact_page_link',
                        ctaLocation: 'faq_support_notice',
                      })
                    }
                    className="inline-flex items-center gap-1 font-semibold text-[#2D62FF] hover:underline"
                  >
                    <span>Go to the Contact page →</span>
                  </Link>
                </div>
              </div>
            )}
          </section>

          {/* Quiet Bottom Reference Bar inside the White Container */}
          <div className="pt-6 border-t border-[#E8ECF4] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8F95A5]">
            <p className="tabular-nums">
              {FAQ_ENTRIES.length} questions across {FAQ_CATEGORIES.length - 1} support categories
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/how-it-works"
                className="hover:text-[#0B0B0F] transition-colors"
              >
                How It Works
              </Link>
              <Link
                to="/pricing"
                className="hover:text-[#0B0B0F] transition-colors"
              >
                Pricing
              </Link>
              <Link
                to="/blog"
                className="hover:text-[#0B0B0F] transition-colors"
              >
                Blog
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </main>
  );
}

export default FAQ;
