import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { HOME_MYLO_SECTION } from '../../config/homeData';
import { ButtonLink } from '../ui/Button';
import { Container } from '../ui/Container';
import { OptimizedPicture } from '../ui/OptimizedPicture';
import { Reveal } from '../ui/Reveal';
import { Section } from '../ui/Section';
import { trackFeatureCtaClick } from '../../analytics/events';

export function MyloShowcaseSection() {
  return (
    <Section
      tone="white"
      spacing="default"
      withTopBorder
      aria-labelledby="home-mylo-heading"
    >
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Copy & Highlights */}
          <Reveal className="lg:col-span-6 space-y-6">
            <h2
              id="home-mylo-heading"
              className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#0B0B0F] leading-[1.1]"
            >
              {HOME_MYLO_SECTION.heading}
            </h2>

            <p className="studpal-lead text-base sm:text-[17px] max-w-[48ch]">
              {HOME_MYLO_SECTION.description}
            </p>

            <ul className="space-y-3 pt-1">
              {HOME_MYLO_SECTION.highlights.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <span
                    className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EBF0FF] text-[#2D62FF]"
                    aria-hidden="true"
                  >
                    <Check className="h-3 w-3 stroke-[2.5]" />
                  </span>
                  <span className="text-sm sm:text-base text-[#0B0B0F] leading-snug">
                    {point}
                  </span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <ButtonLink
                to={HOME_MYLO_SECTION.ctaPath}
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() =>
                  trackFeatureCtaClick({
                    featureName: 'mylo_ai_coach',
                    buttonText: HOME_MYLO_SECTION.ctaLabel,
                    ctaLocation: 'home_mylo_showcase',
                  })
                }
              >
                {HOME_MYLO_SECTION.ctaLabel}
              </ButtonLink>
            </div>
          </Reveal>

          {/* Right: Mylo Mascot + Authentic AI Study Companion Screen */}
          <Reveal delayMs={80} className="lg:col-span-6">
            <div className="relative rounded-[32px] bg-gradient-to-br from-[#F5F8FF] via-[#FFFFFF] to-[#EBF0FF]/70 border border-[#E8ECF4] p-6 sm:p-10 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8">
              <div className="flex flex-col items-center text-center sm:w-44 shrink-0">
                <div className="w-36 sm:w-44 studpal-mylo-hover">
                  <OptimizedPicture
                    src={HOME_MYLO_SECTION.mascot.src}
                    alt={HOME_MYLO_SECTION.mascot.alt}
                    width={HOME_MYLO_SECTION.mascot.width}
                    height={HOME_MYLO_SECTION.mascot.height}
                    sizes="(max-width: 640px) 144px, 176px"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto object-contain drop-shadow-[0_18px_32px_rgba(45,98,255,0.2)]"
                  />
                </div>
                <p className="mt-3 text-xs font-semibold text-[#0B0B0F]">
                  Mylo · StudPal AI Coach
                </p>
                <p className="text-[11px] text-[#8F95A5] mt-0.5">
                  Text &amp; voice topic support
                </p>
              </div>

              <div className="w-[224px] sm:w-[236px] shrink-0 overflow-hidden rounded-2xl border border-[#E8ECF4] bg-[#FFFFFF] studpal-soft-shadow transition-transform duration-300 ease-out hover:-translate-y-1">
                <OptimizedPicture
                  src={HOME_MYLO_SECTION.screenshot.src}
                  alt={HOME_MYLO_SECTION.screenshot.alt}
                  width={HOME_MYLO_SECTION.screenshot.width}
                  height={HOME_MYLO_SECTION.screenshot.height}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto block select-none"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
