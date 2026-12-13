import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  ChevronDown,
  FileText,
  SlidersHorizontal,
} from 'lucide-react';
import {
  LEGAL_ENTITY_CONFIG,
  LEGAL_NAVIGATION_LINKS,
  LegalPageId,
  LegalSectionItem,
} from '../../config/legalData';
import { Container } from '../ui/Container';
import { useCookieConsent } from '../../utils/cookieConsent';

export interface LegalDocumentLayoutProps {
  pageId: LegalPageId;
  eyebrow: string;
  title: string;
  supportingText: string;
  introNote: string;
  tableOfContents: readonly LegalSectionItem[];
  children: React.ReactNode;
}

export function LegalSection({
  id,
  number,
  title,
  children,
}: {
  id: string;
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-28 py-9 first:pt-2 last:pb-2 space-y-4"
    >
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-xs font-semibold text-[#2D62FF] tabular-nums shrink-0">
          {number}
        </span>
        <h2
          id={`${id}-heading`}
          className="font-display text-xl sm:text-2xl font-bold text-[#0B0B0F]"
        >
          {title}
        </h2>
      </div>
      <div className="space-y-4 text-[15px] sm:text-base text-[#374151] leading-[1.74] max-w-[68ch] pl-0 sm:pl-7">
        {children}
      </div>
    </section>
  );
}

export function LegalReviewCallout({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-[#F5F8FF] border border-[#E8ECF4] p-4 sm:p-5 flex items-start gap-3 text-sm">
      <AlertCircle
        className="w-4 h-4 text-[#2D62FF] shrink-0 mt-0.5"
        aria-hidden="true"
      />
      <div className="space-y-1 min-w-0">
        <p className="font-semibold text-[#0B0B0F] text-xs sm:text-sm">
          {title}
        </p>
        <div className="text-xs sm:text-[13px] text-[#6B7280] leading-relaxed">
          {children}
        </div>
      </div>
    </div>
  );
}

export function LegalConfigField({
  label,
  value,
  pendingText = 'Pending legal confirmation in site legal configuration',
}: {
  label: string;
  value: string | number | null | undefined;
  pendingText?: string;
}) {
  const hasValue = value !== null && value !== undefined && String(value).trim() !== '';
  return (
    <div className="py-3 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4 border-b border-[#E8ECF4] last:border-b-0">
      <dt className="text-xs font-semibold text-[#0B0B0F] shrink-0">{label}</dt>
      <dd
        className={
          hasValue
            ? 'text-sm text-[#374151] sm:text-right break-words'
            : 'text-xs font-medium text-[#8F95A5] italic sm:text-right'
        }
      >
        {hasValue ? String(value) : pendingText}
      </dd>
    </div>
  );
}

export function LegalDocumentLayout({
  pageId,
  eyebrow,
  title,
  supportingText,
  introNote,
  tableOfContents,
  children,
}: LegalDocumentLayoutProps) {
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(
    tableOfContents[0]?.id ?? null
  );
  const { openPreferences } = useCookieConsent();

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const targets = tableOfContents
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0 && visible[0]?.target?.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-20% 0px -65% 0px',
        threshold: 0,
      }
    );

    for (const el of targets) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [tableOfContents]);

  const handleTocJump = (sectionId: string) => {
    setMobileTocOpen(false);
    setActiveSectionId(sectionId);
    const target = document.getElementById(sectionId);
    if (target) {
      const prefersReduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <main className="bg-[#FFFFFF]">
      {/* 1. DOCUMENT HERO & CROSS-DOCUMENT LEGAL NAVIGATION */}
      <header className="relative overflow-hidden bg-[#FFFFFF] border-b border-[#E8ECF4] pt-12 pb-10 sm:pt-16 sm:pb-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-[440px] w-[620px] rounded-full opacity-70 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(45, 98, 255, 0.08) 0%, rgba(245, 248, 255, 0.72) 52%, rgba(255, 255, 255, 0) 80%)',
          }}
        />

        <Container className="relative z-10 space-y-8">
          <div className="max-w-3xl space-y-4">
            <p className="studpal-kicker">
              {eyebrow}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#0B0B0F] leading-[1.06]">
              {title}
            </h1>
            <p className="studpal-lead text-base sm:text-[17px] max-w-[58ch]">
              {supportingText}
            </p>

            {/* Clean Unboxed Document Metadata */}
            <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#6B7280]">
              <span>
                <strong className="font-semibold text-[#0B0B0F]">Last updated:</strong>{' '}
                {LEGAL_ENTITY_CONFIG.lastUpdatedLabel}
              </span>
              <span aria-hidden="true" className="text-[#8F95A5]">
                ·
              </span>
              <span>
                <strong className="font-semibold text-[#0B0B0F]">Effective date:</strong>{' '}
                {LEGAL_ENTITY_CONFIG.effectiveDateLabel}
              </span>
              <span aria-hidden="true" className="text-[#8F95A5]">
                ·
              </span>
              <span className="font-medium text-[#2D62FF]">
                {LEGAL_ENTITY_CONFIG.documentStatus}
              </span>
            </div>
          </div>

          {/* Legal Document Navigation Tabs */}
          <nav
            aria-label="Legal documents navigation"
            className="flex flex-wrap items-center gap-2 pt-2"
          >
            {LEGAL_NAVIGATION_LINKS.map((item) => {
              const isCurrent = item.id === pageId;
              return (
                <Link
                  key={item.id}
                  to={item.path}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={[
                    'min-h-[38px] px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 studpal-btn-hover',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]',
                    isCurrent
                      ? 'bg-[#2D62FF] text-white studpal-primary-shadow studpal-btn-hover-primary'
                      : 'bg-[#F5F8FF] text-[#0B0B0F] border border-[#E8ECF4] hover:border-[#2D62FF]/45 hover:bg-[#EBF0FF]/70 hover:text-[#2D62FF] studpal-btn-hover-soft',
                  ].join(' ')}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </Container>
      </header>

      {/* 2. DOCUMENT BODY WITH STICKY DESKTOP TOC & COLLAPSIBLE MOBILE TOC */}
      <Container className="py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* LEFT SIDEBAR: Sticky Table of Contents on Desktop / Collapsible on Mobile */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            {/* Mobile Collapsible TOC */}
            <div className="lg:hidden rounded-2xl bg-[#F5F8FF]/70 border border-[#E8ECF4] overflow-hidden">
              <button
                type="button"
                aria-expanded={mobileTocOpen}
                aria-controls="mobile-legal-toc"
                onClick={() => setMobileTocOpen((prev) => !prev)}
                className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left text-sm font-semibold text-[#0B0B0F] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]"
              >
                <span className="inline-flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#2D62FF]" aria-hidden="true" />
                  <span>Table of Contents ({tableOfContents.length})</span>
                </span>
                <ChevronDown
                  className={[
                    'w-4 h-4 text-[#6B7280] transition-transform duration-150',
                    mobileTocOpen ? 'rotate-180' : '',
                  ].join(' ')}
                  aria-hidden="true"
                />
              </button>

              {mobileTocOpen && (
                <nav
                  id="mobile-legal-toc"
                  aria-label="Document sections"
                  className="px-4 pb-4 pt-2 border-t border-[#E8ECF4] space-y-1"
                >
                  {tableOfContents.map((section) => {
                    const isActive = activeSectionId === section.id;
                    return (
                      <a
                        key={section.id}
                        href={`#${section.id}`}
                        aria-current={isActive ? 'location' : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          handleTocJump(section.id);
                        }}
                        className={[
                          'flex items-baseline gap-2.5 py-2 text-xs transition-colors',
                          isActive
                            ? 'font-semibold text-[#2D62FF]'
                            : 'text-[#525866] hover:text-[#2D62FF]',
                        ].join(' ')}
                      >
                        <span
                          className={[
                            'font-semibold tabular-nums shrink-0',
                            isActive ? 'text-[#2D62FF]' : 'text-[#525866]',
                          ].join(' ')}
                        >
                          {section.number}
                        </span>
                        <span>{section.title}</span>
                      </a>
                    );
                  })}
                </nav>
              )}
            </div>

            {/* Desktop Sticky TOC */}
            <div className="hidden lg:block rounded-2xl bg-[#F5F8FF]/55 border border-[#E8ECF4] p-6 space-y-4">
              <p className="text-xs font-semibold text-[#0B0B0F]">
                On This Page
              </p>
              <nav aria-label="Document table of contents" className="space-y-1.5">
                {tableOfContents.map((section) => {
                  const isActive = activeSectionId === section.id;
                  return (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        handleTocJump(section.id);
                      }}
                      className={[
                        'group flex items-baseline gap-2.5 py-1 text-[13px] transition-colors leading-snug',
                        isActive
                          ? 'font-semibold text-[#2D62FF]'
                          : 'text-[#525866] hover:text-[#2D62FF]',
                      ].join(' ')}
                    >
                      <span
                        className={[
                          'font-mono text-[11px] font-medium tabular-nums shrink-0',
                          isActive ? 'text-[#2D62FF]' : 'text-[#525866] group-hover:text-[#2D62FF]',
                        ].join(' ')}
                      >
                        {section.number}
                      </span>
                      <span>{section.title}</span>
                    </a>
                  );
                })}
              </nav>

              <div className="pt-4 border-t border-[#E8ECF4]">
                <button
                  type="button"
                  onClick={openPreferences}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#2D62FF] hover:text-[#1E50E8] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Manage Cookie Settings</span>
                </button>
              </div>
            </div>
          </aside>

          {/* CENTER/RIGHT MAIN READING COLUMN */}
          <article className="lg:col-span-8 max-w-[740px] w-full">
            {/* Concise Introductory Statement */}
            <div className="pb-8 border-b border-[#E8ECF4] space-y-4">
              <p className="text-sm sm:text-[15px] text-[#6B7280] leading-relaxed">
                {introNote}
              </p>
              <LegalReviewCallout title="Draft Legal Notice — Professional Review Recommended">
                This document reflects verified features and technical integrations currently present in the StudPal website and documented mobile application scope. Fields marked as pending confirmation remain configurable in StudPal&apos;s central legal configuration pending final legal review prior to commercial publication.
              </LegalReviewCallout>
            </div>

            {/* Numbered Legal Sections */}
            <div className="divide-y divide-[#E8ECF4]">{children}</div>

            {/* Bottom Cross-Document Links Card */}
            <div className="mt-12 pt-8 border-t border-[#E8ECF4]">
              <div className="rounded-3xl bg-[#F5F8FF]/65 border border-[#E8ECF4] p-6 sm:p-8 space-y-5">
                <div className="space-y-1.5">
                  <h2 className="text-lg font-bold tracking-tight text-[#0B0B0F]">
                    Related Legal &amp; Trust Documents
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6B7280]">
                    Review StudPal&apos;s related legal policies, adjust your website privacy settings, or contact our team.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {LEGAL_NAVIGATION_LINKS.filter((item) => item.id !== pageId).map((item) => (
                    <Link
                      key={item.id}
                      to={item.path}
                      className="group rounded-2xl bg-[#FFFFFF] border border-[#E8ECF4] hover:border-[#2D62FF]/45 p-4 flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-semibold text-[#0B0B0F] group-hover:text-[#2D62FF] transition-colors">
                          {item.label}
                        </p>
                        <p className="text-xs text-[#6B7280] line-clamp-2">
                          {item.shortDescription}
                        </p>
                      </div>
                      <ArrowRight
                        className="w-4 h-4 text-[#8F95A5] group-hover:text-[#2D62FF] group-hover:translate-x-0.5 transition-all shrink-0"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </article>
        </div>
      </Container>
    </main>
  );
}
