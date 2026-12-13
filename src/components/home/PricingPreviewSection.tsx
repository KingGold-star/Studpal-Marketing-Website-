import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { HOME_PRICING_PREVIEW } from '../../config/homeData';
import { PRICING_PLANS } from '../../config/pricingData';
import { AndroidDownloadButton } from '../ui/AndroidDownloadButton';
import { ButtonLink } from '../ui/Button';
import { Container } from '../ui/Container';
import { Reveal } from '../ui/Reveal';
import { Section } from '../ui/Section';
import { trackPricingCtaClick, trackPricingPlanSelect } from '../../analytics/events';

export interface PricingPreviewSectionProps {
  onOpenGetApp?: (source: string) => void;
}

export function PricingPreviewSection(_props: PricingPreviewSectionProps) {
  return (
    <Section
      tone="white"
      spacing="default"
      withTopBorder
      aria-labelledby="home-pricing-preview-heading"
    >
      <Container className="space-y-12">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <h2
              id="home-pricing-preview-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0F] leading-[1.1]"
            >
              {HOME_PRICING_PREVIEW.heading}
            </h2>
            <p className="studpal-lead text-base sm:text-[17px] max-w-[54ch]">
              {HOME_PRICING_PREVIEW.supportingText}
            </p>
          </div>

          <div className="shrink-0">
            <ButtonLink
              to={HOME_PRICING_PREVIEW.ctaExplorePath}
              variant="outline"
              size="md"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={() =>
                trackPricingCtaClick({
                  buttonText: HOME_PRICING_PREVIEW.ctaExploreLabel,
                  ctaLocation: 'home_pricing_preview_explore',
                })
              }
            >
              {HOME_PRICING_PREVIEW.ctaExploreLabel}
            </ButtonLink>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          {PRICING_PLANS.map((plan, idx) => {
            const isPremium = plan.highlighted;
            const monthlyPrice = plan.pricing.monthlyPrice;
            const priceLabel =
              monthlyPrice !== null
                ? `${plan.pricing.currencySymbol}${monthlyPrice}`
                : plan.unconfiguredPriceLabel.monthly;

            return (
              <Reveal key={plan.id} delayMs={idx * 80} className="flex">
                <article
                  aria-labelledby={`home-plan-${plan.id}`}
                  className={[
                    'w-full rounded-3xl p-7 sm:p-9 flex flex-col justify-between bg-[#FFFFFF] studpal-card-interactive',
                    isPremium
                      ? 'border-2 border-[#2D62FF] shadow-[0_20px_48px_-14px_rgba(45,98,255,0.16)]'
                      : 'border border-[#E8ECF4] studpal-soft-shadow',
                  ].join(' ')}
                >
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p
                        className={[
                          'text-xs font-semibold',
                          isPremium ? 'text-[#2D62FF]' : 'text-[#8F95A5]',
                        ].join(' ')}
                      >
                        {plan.eyebrow}
                      </p>
                      <h3
                        id={`home-plan-${plan.id}`}
                        className="font-display text-2xl font-bold text-[#0B0B0F]"
                      >
                        {plan.name}
                      </h3>
                    </div>

                    <div className="text-right">
                      <p className="font-display text-2xl font-bold text-[#0B0B0F] tabular-nums">
                        {priceLabel}
                      </p>
                      <p className="text-[11px] text-[#8F95A5] mt-0.5">
                        {monthlyPrice !== null ? 'per month' : 'Launch pricing on store'}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm sm:text-[15px] text-[#525866] leading-[1.64]">
                    {plan.description}
                  </p>

                  <ul className="space-y-2.5 pt-2 border-t border-[#E8ECF4]">
                    {plan.features.slice(0, 4).map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 pt-1">
                        <span
                          className={[
                            'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full',
                            isPremium
                              ? 'bg-[#2D62FF] text-white'
                              : 'bg-[#EBF0FF] text-[#2D62FF]',
                          ].join(' ')}
                          aria-hidden="true"
                        >
                          <Check className="h-3 w-3 stroke-[2.5]" />
                        </span>
                        <span className="text-sm text-[#0B0B0F] leading-snug">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-7 mt-7 border-t border-[#E8ECF4]">
                  <AndroidDownloadButton
                    size="md"
                    fullWidth
                    ctaLocation={`home_pricing_${plan.id}`}
                    onCtaInteract={(buttonText) => {
                      trackPricingPlanSelect({
                        planName: plan.name,
                        planPriceBand:
                          plan.id === 'free'
                            ? 'free'
                            : monthlyPrice !== null
                              ? 'paid'
                              : 'paid_pending',
                        billingPeriod: 'monthly',
                        ctaLocation: `home_pricing_${plan.id}`,
                      });
                      trackPricingCtaClick({
                        buttonText,
                        ctaLocation: `home_pricing_${plan.id}`,
                        planName: plan.name,
                        billingPeriod: 'monthly',
                      });
                    }}
                  />
                </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
