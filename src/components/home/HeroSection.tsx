import React from 'react';
import { HERO_CONTENT, OFFICIAL_ASSETS, PageRouteId } from '../../config/site';
import { Container } from '../ui/Container';
import { DownloadCtaGroup } from '../ui/DownloadCtaGroup';
import { OptimizedPicture } from '../ui/OptimizedPicture';
import { trackHeroCtaClick } from '../../analytics/events';

export interface HeroSectionProps {
  onNavigate?: (id: PageRouteId, href: string) => void;
  onOpenGetApp?: (source: string) => void;
}

export function HeroSection(_props: HeroSectionProps) {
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
          <div className="lg:col-span-5 xl:col-span-5 space-y-5 studpal-hero-settle">
            <h1
              id="hero-main-headline"
              className="font-display text-[36px] sm:text-[44px] lg:text-[42px] xl:text-[48px] tracking-[-0.03em] text-[#0B0B0F] leading-[1.12]"
            >
              <span className="block font-bold">Meet StudPal</span>
              <span className="block font-normal mt-0.5">Plan your studies</span>
              <span className="block font-normal">with an AI companion</span>
            </h1>

            <p className="studpal-lead text-[15px] sm:text-[16.5px] max-w-[46ch]">
              Meet StudPal, your AI-powered study companion. Plan your timetable, explore topics with Mylo, practise with quizzes and flashcards, and track meaningful progress every day.
            </p>

            <div className="pt-2 space-y-4">
              <DownloadCtaGroup
                size="lg"
                ctaLocation="home_hero"
                onCtaInteract={(platform, buttonText) =>
                  trackHeroCtaClick({
                    buttonText,
                    ctaLocation: `home_hero_${platform}`,
                  })
                }
              />

              <p className="text-xs sm:text-[13px] font-medium text-[#8F95A5]">
                {HERO_CONTENT.supportingLine}
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN: Dual StudPal Mobile Interface Showcase */}
          <div className="lg:col-span-7 xl:col-span-7 flex justify-center lg:justify-end studpal-hero-settle">
            <div className="relative w-full max-w-[500px] sm:max-w-[580px] lg:max-w-[650px] xl:max-w-[690px] transition-transform duration-300 ease-out hover:-translate-y-1">
              <OptimizedPicture
                src={OFFICIAL_ASSETS.heroShowcase.src}
                alt={OFFICIAL_ASSETS.heroShowcase.alt}
                width={OFFICIAL_ASSETS.heroShowcase.width}
                height={OFFICIAL_ASSETS.heroShowcase.height}
                sizes="(max-width: 640px) 96vw, (max-width: 1024px) 580px, 690px"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="w-full h-auto block select-none contrast-[1.03] saturate-[1.03] [image-rendering:-webkit-optimize-contrast] drop-shadow-[0_24px_48px_rgba(11,11,15,0.12)]"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
