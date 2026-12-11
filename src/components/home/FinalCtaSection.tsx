import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HOME_FINAL_CTA } from '../../config/homeData';
import {
  DOWNLOAD_CONFIG,
  OFFICIAL_ASSETS,
  resolvePrimaryDownloadAction,
} from '../../config/site';
import { Container } from '../ui/Container';
import { Section } from '../ui/Section';
import { trackEvent } from '../../utils/analytics';

export interface FinalCtaSectionProps {
  onOpenGetApp: (source: string) => void;
}

export function FinalCtaSection({ onOpenGetApp }: FinalCtaSectionProps) {
  const navigate = useNavigate();

  const handlePrimaryCta = () => {
    const action = resolvePrimaryDownloadAction(DOWNLOAD_CONFIG.googlePlayUrl);
    trackEvent('home_final_cta_click', { mode: action.mode });

    if (action.mode === 'external-link' && action.href) {
      window.location.assign(action.href);
      return;
    }

    onOpenGetApp('home_final_cta');
  };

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

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={handlePrimaryCta}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#FFFFFF] text-[#0B0B0F] hover:bg-[#F5F8FF] text-base font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#2D62FF]"
                >
                  <span>{HOME_FINAL_CTA.primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4 text-[#2D62FF]" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    trackEvent('home_final_secondary_click', {
                      target: HOME_FINAL_CTA.secondaryCtaPath,
                    });
                    navigate(HOME_FINAL_CTA.secondaryCtaPath);
                  }}
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 text-base font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#2D62FF]"
                >
                  {HOME_FINAL_CTA.secondaryCtaLabel}
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <div className="w-40 sm:w-48 lg:w-52 animate-studpal-mylo-float">
                <img
                  src={OFFICIAL_ASSETS.myloMascot.src}
                  alt={OFFICIAL_ASSETS.myloMascot.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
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
