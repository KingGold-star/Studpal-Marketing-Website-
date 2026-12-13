import React from 'react';
import { ArrowRight } from 'lucide-react';
import { HOME_HOW_IT_WORKS_PREVIEW } from '../../config/homeData';
import { ButtonLink } from '../ui/Button';
import { Container } from '../ui/Container';
import { Reveal } from '../ui/Reveal';
import { Section } from '../ui/Section';
import { trackFeatureCtaClick } from '../../analytics/events';

export function HowItWorksPreviewSection() {
  return (
    <Section
      tone="white"
      spacing="default"
      withTopBorder
      aria-labelledby="home-how-it-works-heading"
    >
      <Container className="space-y-12">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <h2
              id="home-how-it-works-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0F] leading-[1.1]"
            >
              {HOME_HOW_IT_WORKS_PREVIEW.heading}
            </h2>
            <p className="studpal-lead text-base sm:text-[17px] max-w-[52ch]">
              {HOME_HOW_IT_WORKS_PREVIEW.supportingText}
            </p>
          </div>

          <div className="shrink-0">
            <ButtonLink
              to={HOME_HOW_IT_WORKS_PREVIEW.ctaPath}
              variant="outline"
              size="md"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={() =>
                trackFeatureCtaClick({
                  featureName: 'how_it_works_workflow',
                  buttonText: HOME_HOW_IT_WORKS_PREVIEW.ctaLabel,
                  ctaLocation: 'home_how_it_works_preview',
                })
              }
            >
              {HOME_HOW_IT_WORKS_PREVIEW.ctaLabel}
            </ButtonLink>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {HOME_HOW_IT_WORKS_PREVIEW.steps.map((step, idx) => (
            <Reveal
              key={step.number}
              delayMs={idx * 70}
              className="group rounded-3xl bg-[#F5F8FF]/65 border border-[#E8ECF4] p-7 sm:p-8 space-y-4 studpal-card-interactive"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFFFFF] border border-[#E8ECF4] font-mono text-sm font-semibold text-[#2D62FF] tabular-nums shadow-2xs transition-colors duration-200 group-hover:bg-[#2D62FF] group-hover:text-white group-hover:border-[#2D62FF]">
                {step.number}
              </span>
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B0B0F]">
                {step.title}
              </h3>
              <p className="text-sm sm:text-[15px] text-[#525866] leading-[1.64]">
                {step.description}
              </p>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
