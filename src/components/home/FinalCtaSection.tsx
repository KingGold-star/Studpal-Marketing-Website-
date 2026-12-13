import React from 'react';
import { Link } from 'react-router-dom';
import { HOME_FINAL_CTA } from '../../config/homeData';
import { OFFICIAL_ASSETS } from '../../config/site';
import { Container } from '../ui/Container';
import { DownloadCtaGroup } from '../ui/DownloadCtaGroup';
import { OptimizedPicture } from '../ui/OptimizedPicture';
import { Section } from '../ui/Section';
import { trackFeatureCtaClick } from '../../analytics/events';

export interface FinalCtaSectionProps {
  onOpenGetApp?: (source: string) => void;
}

export function FinalCtaSection(_props: FinalCtaSectionProps) {
  return (
    <Section
      tone="white"
      spacing="default"
      withTopBorder
      aria-labelledby="home-final-cta-heading"
    >
      <Container>
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-[#2D62FF] via-[#3468FF] to-[#5682FF] text-white p-8 sm:p-12 lg:p-14 shadow-[0_24px_54px_-16px_rgba(45,98,255,0.42)]">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-5">
              <h2
                id="home-final-cta-heading"
                className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-white leading-[1.08]"
              >
                {HOME_FINAL_CTA.heading}
              </h2>
              <p className="text-base sm:text-[17px] text-white/90 max-w-[46ch] leading-[1.66]">
                {HOME_FINAL_CTA.supportingText}
              </p>

              <div className="pt-2">
                <DownloadCtaGroup
                  size="lg"
                  tone="on-blue"
                  ctaLocation="home_final"
                  onCtaInteract={(platform, buttonText) =>
                    trackFeatureCtaClick({
                      featureName: `home_final_${platform}`,
                      buttonText,
                      ctaLocation: 'home_final_cta',
                    })
                  }
                  secondaryAction={
                    <Link
                      to={HOME_FINAL_CTA.secondaryCtaPath}
                      onClick={() => {
                        trackFeatureCtaClick({
                          featureName: 'how_it_works_workflow',
                          buttonText: HOME_FINAL_CTA.secondaryCtaLabel,
                          ctaLocation: 'home_final_secondary',
                        });
                      }}
                      className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 hover:border-white/55 hover:shadow-[0_12px_24px_-8px_rgba(11,11,15,0.28)] text-base font-semibold whitespace-nowrap shrink-0 studpal-btn-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#2D62FF]"
                    >
                      {HOME_FINAL_CTA.secondaryCtaLabel}
                    </Link>
                  }
                />
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <div className="w-40 sm:w-48 lg:w-52 animate-studpal-mylo-float">
                <OptimizedPicture
                  src={OFFICIAL_ASSETS.myloMascot.src}
                  alt={OFFICIAL_ASSETS.myloMascot.alt}
                  width={OFFICIAL_ASSETS.myloMascot.width}
                  height={OFFICIAL_ASSETS.myloMascot.height}
                  sizes="(max-width: 640px) 160px, 208px"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto object-contain drop-shadow-[0_18px_32px_rgba(11,11,15,0.22)]"
                />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
