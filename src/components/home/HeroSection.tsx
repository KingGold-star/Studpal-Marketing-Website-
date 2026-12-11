import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, BookOpen, CheckCircle2 } from 'lucide-react';
import {
  DOWNLOAD_CONFIG,
  HERO_CONTENT,
  OFFICIAL_ASSETS,
  PageRouteId,
  resolvePrimaryDownloadAction,
} from '../../config/site';
import { Button } from '../ui/Button';
import { Container } from '../ui/Container';
import { trackEvent } from '../../utils/analytics';

export interface HeroSectionProps {
  onNavigate?: (id: PageRouteId, href: string) => void;
  onOpenGetApp: (source: string) => void;
}

const FLOATING_CARD_ICONS = {
  'study-progress': CheckCircle2,
  'upcoming-session': Calendar,
  'learning-activity': BookOpen,
} as const;

export function HeroSection({ onNavigate, onOpenGetApp }: HeroSectionProps) {
  const navigate = useNavigate();
  const dashboardScreenshot = OFFICIAL_ASSETS.screenshots[0];

  const handlePrimaryCtaClick = () => {
    const action = resolvePrimaryDownloadAction(DOWNLOAD_CONFIG.googlePlayUrl);
    trackEvent('hero_primary_cta_click', {
      mode: action.mode,
    });

    if (action.mode === 'external-link' && action.href) {
      window.location.assign(action.href);
      return;
    }

    onOpenGetApp('hero_get_studpal');
  };

  const handleSecondaryCtaClick = () => {
    trackEvent('hero_secondary_cta_click', { target: '/how-it-works' });
    if (onNavigate) {
      onNavigate('how-it-works', '/how-it-works');
    } else {
      navigate('/how-it-works');
    }
  };

  return (
    <section
      aria-labelledby="hero-main-headline"
      className="relative overflow-hidden bg-[#FFFFFF] pt-8 pb-16 sm:pt-12 sm:pb-20 lg:pt-14 lg:pb-24"
    >
      {/* Subtle atmospheric soft blue background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 -z-0 h-[540px] w-[540px] rounded-full opacity-70 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(45, 98, 255, 0.10) 0%, rgba(245, 248, 255, 0.65) 55%, rgba(255, 255, 255, 0) 100%)',
        }}
      />

      <Container className="relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-6 items-center">
          {/* LEFT COLUMN: Editorial Headline, Value Proposition & CTAs */}
          <div className="lg:col-span-5 xl:col-span-5 space-y-6 animate-studpal-fade-up">
            <p className="studpal-kicker">
              Your Personal Study Companion
            </p>

            <h1
              id="hero-main-headline"
              className="font-display text-4xl sm:text-[48px] lg:text-[52px] xl:text-[56px] font-bold tracking-[-0.032em] text-[#0B0B0F] leading-[1.06]"
            >
              {HERO_CONTENT.headline}
            </h1>

            <p className="studpal-lead text-base sm:text-[17px] max-w-[44ch]">
              {HERO_CONTENT.description}
            </p>

            <div className="pt-2 space-y-4">
              <div className="flex flex-wrap items-center gap-3.5">
                <Button
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  onClick={handlePrimaryCtaClick}
                  data-google-play-configured={Boolean(DOWNLOAD_CONFIG.googlePlayUrl)}
                >
                  {HERO_CONTENT.primaryCtaLabel}
                </Button>

                <Button
                  variant="secondary"
                  size="lg"
                  onClick={handleSecondaryCtaClick}
                >
                  {HERO_CONTENT.secondaryCtaLabel}
                </Button>
              </div>

              <p className="text-xs sm:text-[13px] font-medium text-[#8F95A5]">
                {HERO_CONTENT.supportingLine}
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN: Smartphone Mockup, Official Mylo Mascot & 3 Floating Product Cards */}
          <div className="lg:col-span-7 xl:col-span-7">
            <div className="relative mx-auto max-w-[680px] lg:max-w-none">
              {/* Soft architectural stage backdrop */}
              <div
                aria-hidden="true"
                className="absolute inset-x-2 top-4 bottom-4 sm:inset-x-6 rounded-[36px] bg-gradient-to-b from-[#F5F8FF] via-[#F5F8FF]/95 to-[#FFFFFF] border border-[#E8ECF4]"
              />

              {/* Desktop & Tablet 3-Column Stage: [Left Floating Cards] — [Smartphone Mockup] — [Right Card + Mylo] */}
              <div className="relative z-10 py-6 px-3 sm:px-6 flex flex-col items-center">
                <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-4 lg:gap-5">
                  {/* Left Wing (Tablet/Desktop): Floating Cards 1 & 3 positioned cleanly outside the phone screen */}
                  <div className="hidden sm:flex flex-col justify-between gap-20 w-[195px] lg:w-[205px] shrink-0 z-20">
                    {/* Floating Card 1: Study Progress */}
                    <div className="flex items-start gap-2.5 p-3.5 rounded-2xl border border-[#E8ECF4] studpal-floating-card animate-studpal-card-float">
                      <div className="w-7 h-7 rounded-xl bg-[#F5F8FF] border border-[#E8ECF4] flex items-center justify-center shrink-0 text-[#2D62FF] mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-[#8F95A5]">
                          {HERO_CONTENT.floatingCards[0].category}
                        </p>
                        <p className="text-xs font-semibold text-[#0B0B0F] leading-snug">
                          {HERO_CONTENT.floatingCards[0].title}
                        </p>
                        <p className="text-[11px] text-[#6B7280] leading-snug mt-0.5">
                          {HERO_CONTENT.floatingCards[0].detail}
                        </p>
                      </div>
                    </div>

                    {/* Floating Card 3: Learning Activity */}
                    <div className="flex items-start gap-2.5 p-3.5 rounded-2xl border border-[#E8ECF4] studpal-floating-card animate-studpal-card-float-delayed">
                      <div className="w-7 h-7 rounded-xl bg-[#F5F8FF] border border-[#E8ECF4] flex items-center justify-center shrink-0 text-[#2D62FF] mt-0.5">
                        <BookOpen className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-[#8F95A5]">
                          {HERO_CONTENT.floatingCards[2].category}
                        </p>
                        <p className="text-xs font-semibold text-[#0B0B0F] leading-snug">
                          {HERO_CONTENT.floatingCards[2].title}
                        </p>
                        <p className="text-[11px] text-[#6B7280] leading-snug mt-0.5">
                          {HERO_CONTENT.floatingCards[2].detail}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Center: Realistic Modern Smartphone Frame with Unobstructed Authentic Dashboard Screenshot */}
                  <div className="relative z-10 w-[244px] sm:w-[236px] lg:w-[252px] rounded-[36px] bg-[#0B0B0F] p-2.5 studpal-phone-shadow border border-[#E8ECF4]/30 shrink-0">
                    <div
                      aria-hidden="true"
                      className="mx-auto mb-1.5 h-1 w-11 rounded-full bg-[#6B7280]/45"
                    />
                    <div className="overflow-hidden rounded-[28px] bg-[#FFFFFF]">
                      <img
                        src={dashboardScreenshot.src}
                        alt={dashboardScreenshot.alt}
                        loading="eager"
                        fetchPriority="high"
                        referrerPolicy="no-referrer"
                        className="w-full h-auto block select-none"
                      />
                    </div>
                  </div>

                  {/* Right Wing (Tablet/Desktop): Floating Card 2 + Official Mylo Mascot */}
                  <div className="hidden sm:flex flex-col items-center justify-between gap-7 w-[195px] lg:w-[210px] shrink-0 z-20">
                    {/* Floating Card 2: Upcoming Study Session */}
                    <div className="w-full flex items-start gap-2.5 p-3.5 rounded-2xl border border-[#E8ECF4] studpal-floating-card animate-studpal-card-float-delayed">
                      <div className="w-7 h-7 rounded-xl bg-[#F5F8FF] border border-[#E8ECF4] flex items-center justify-center shrink-0 text-[#2D62FF] mt-0.5">
                        <Calendar className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-[#8F95A5]">
                          {HERO_CONTENT.floatingCards[1].category}
                        </p>
                        <p className="text-xs font-semibold text-[#0B0B0F] leading-snug">
                          {HERO_CONTENT.floatingCards[1].title}
                        </p>
                        <p className="text-[11px] text-[#6B7280] leading-snug mt-0.5">
                          {HERO_CONTENT.floatingCards[1].detail}
                        </p>
                      </div>
                    </div>

                    {/* Official Mylo Mascot — Positioned cleanly beside the smartphone */}
                    <div className="flex flex-col items-center animate-studpal-mylo-float">
                      <div className="relative w-36 sm:w-40 lg:w-44">
                        <img
                          src={OFFICIAL_ASSETS.myloMascot.src}
                          alt={OFFICIAL_ASSETS.myloMascot.alt}
                          loading="eager"
                          fetchPriority="high"
                          referrerPolicy="no-referrer"
                          className="w-full h-auto object-contain drop-shadow-[0_16px_28px_rgba(45,98,255,0.18)]"
                        />
                      </div>
                      <div className="mt-2 px-3.5 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#E8ECF4] shadow-xs text-center">
                        <p className="text-xs font-semibold text-[#0B0B0F] whitespace-nowrap">
                          Mylo · AI Study Companion
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mobile-Intentional Mylo & Capabilities Layout (< 640px) */}
                <div className="w-full sm:hidden mt-6 space-y-3.5">
                  {/* Prominent Mobile Mylo Companion Showcase Card */}
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#FFFFFF] border border-[#E8ECF4] studpal-soft-shadow">
                    <div className="w-20 h-20 shrink-0 flex items-center justify-center animate-studpal-mylo-float">
                      <img
                        src={OFFICIAL_ASSETS.myloMascot.src}
                        alt={OFFICIAL_ASSETS.myloMascot.alt}
                        loading="eager"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain drop-shadow-sm"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#2D62FF]">
                        Official AI Companion
                      </p>
                      <p className="text-sm font-bold text-[#0B0B0F] mt-0.5">
                        Mylo · Your Study Companion
                      </p>
                      <p className="text-xs text-[#6B7280] leading-relaxed mt-1">
                        Always beside you to explain topics, build study plans, and keep your revision on track.
                      </p>
                    </div>
                  </div>

                  {/* Mobile Floating Product Capability Cards */}
                  <div className="grid grid-cols-1 gap-2.5">
                    {HERO_CONTENT.floatingCards.map((card) => {
                      const IconComponent =
                        FLOATING_CARD_ICONS[card.id as keyof typeof FLOATING_CARD_ICONS];
                      return (
                        <div
                          key={card.id}
                          className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#FFFFFF] border border-[#E8ECF4] studpal-soft-shadow"
                        >
                          <div className="w-8 h-8 rounded-xl bg-[#F5F8FF] border border-[#E8ECF4] flex items-center justify-center shrink-0 text-[#2D62FF]">
                            <IconComponent className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-[#8F95A5]">
                              {card.category}
                            </p>
                            <p className="text-xs font-semibold text-[#0B0B0F]">
                              {card.title} · <span className="font-normal text-[#6B7280]">{card.detail}</span>
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
