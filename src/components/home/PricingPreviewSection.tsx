import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { HOME_PRICING_PREVIEW } from '../../config/homeData';
import { PRICING_PLANS } from '../../config/pricingData';
import { DOWNLOAD_CONFIG, resolvePrimaryDownloadAction } from '../../config/site';
import { Button } from '../ui/Button';
import { Container } from '../ui/Container';
import { Section } from '../ui/Section';
import { trackEvent } from '../../utils/analytics';

export interface PricingPreviewSectionProps {
  onOpenGetApp: (source: string) => void;
}

export function PricingPreviewSection({ onOpenGetApp }: PricingPreviewSectionProps) {
  const navigate = useNavigate();

  const handlePlanCta = (source: string) => {
    const action = resolvePrimaryDownloadAction(DOWNLOAD_CONFIG.googlePlayUrl);
    trackEvent('home_pricing_cta_click', { source, mode: action.mode });

    if (action.mode === 'external-link' && action.href) {
      window.location.assign(action.href);
      return;
    }

    onOpenGetApp(source);
  };

  return (
    <Section
      tone="white"
      spacing="default"
      withTopBorder
      aria-labelledby="home-pricing-preview-heading"
    >
      <Container className="space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="studpal-kicker">
              {HOME_PRICING_PREVIEW.eyebrow}
            </p>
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
            <Button
              variant="outline"
              size="md"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={() => {
                trackEvent('home_explore_pricing_click', { target: HOME_PRICING_PREVIEW.ctaExplorePath });
                navigate(HOME_PRICING_PREVIEW.ctaExplorePath);
              }}
            >
              {HOME_PRICING_PREVIEW.ctaExploreLabel}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          {PRICING_PLANS.map((plan) => {
            const isPremium = plan.highlighted;
            const monthlyPrice = plan.pricing.monthlyPrice;
            const priceLabel =
              monthlyPrice !== null
                ? `${plan.pricing.currencySymbol}${monthlyPrice}`
                : plan.unconfiguredPriceLabel.monthly;

            return (
              <article
                key={plan.id}
                aria-labelledby={`home-plan-${plan.id}`}
                className={[
                  'rounded-3xl p-7 sm:p-9 flex flex-col justify-between bg-[#FFFFFF]',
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
                  <Button
                    variant={isPremium ? 'primary' : 'outline'}
                    size="md"
                    fullWidth
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    onClick={() => handlePlanCta(`home_${plan.ctaSource}`)}
                  >
                    {plan.ctaLabel}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
