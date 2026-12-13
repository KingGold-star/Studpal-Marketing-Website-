import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  FileText,
  HelpCircle,
  Layers,
  LayoutGrid,
  Minus,
  Repeat,
  SlidersHorizontal,
  Sparkles,
  Target,
  Clock,
} from 'lucide-react';
import { OFFICIAL_ASSETS } from '../config/site';
import { OptimizedPicture } from '../components/ui/OptimizedPicture';
import {
  BillingCycle,
  ComparisonAvailability,
  PRICING_BILLING_CONFIG,
  PRICING_COMPARISON_ROWS,
  PRICING_FAQ_ITEMS,
  PRICING_FINAL_CTA,
  PRICING_HERO_CONTENT,
  PRICING_HOW_IT_WORKS_STEPS,
  PRICING_PLANS,
  MEET_MYLO_SECTION,
  PREMIUM_VALUE_SECTION,
  PricingPlanDefinition,
} from '../config/pricingData';
import { AndroidDownloadButton } from '../components/ui/AndroidDownloadButton';
import { ButtonLink } from '../components/ui/Button';
import { DownloadCtaGroup } from '../components/ui/DownloadCtaGroup';
import { Container } from '../components/ui/Container';
import { Section } from '../components/ui/Section';
import { usePageSeo } from '../utils/seo';
import { trackEvent } from '../utils/analytics';
import {
  trackPricingCtaClick,
  trackPricingFaqExpand,
  trackPricingPlanSelect,
} from '../analytics/events';
import { useScrollDepthTracking } from '../analytics/pageTracking';

export interface PricingProps {
  onOpenGetApp?: (source: string) => void;
}

const COMPARISON_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'personalised-study-planning': Calendar,
  'ai-coach-mylo': Sparkles,
  'study-scheduling': Clock,
  'timetable-management': LayoutGrid,
  'interactive-quizzes': HelpCircle,
  'notes-notetaking': FileText,
  flashcards: Layers,
  'spaced-repetition': Repeat,
  'study-progress-tracking': CheckCircle2,
  'learning-analytics': BarChart3,
  'study-goal-management': Target,
};

const PILLAR_ICONS = [Sparkles, CheckCircle2, Repeat, BarChart3] as const;

function formatPlanPrice(plan: PricingPlanDefinition, billingCycle: BillingCycle) {
  const numericPrice =
    billingCycle === 'monthly' ? plan.pricing.monthlyPrice : plan.pricing.yearlyPrice;

  if (numericPrice !== null) {
    const formattedAmount = Number.isInteger(numericPrice)
      ? `${numericPrice}`
      : numericPrice.toFixed(2);
    return {
      isNumeric: true,
      mainLabel: `${plan.pricing.currencySymbol}${formattedAmount}`,
      unitLabel: billingCycle === 'monthly' ? '/ month' : '/ year',
      cadenceNote: plan.unconfiguredCadenceLabel[billingCycle],
    };
  }

  return {
    isNumeric: false,
    mainLabel: plan.unconfiguredPriceLabel[billingCycle],
    unitLabel: '',
    cadenceNote: plan.unconfiguredCadenceLabel[billingCycle],
  };
}

function ComparisonCell({
  status,
  detail,
  isPremiumColumn,
}: {
  status: ComparisonAvailability;
  detail: string;
  isPremiumColumn: boolean;
}) {
  if (status === 'included' || status === 'premium') {
    return (
      <div className="inline-flex flex-col items-center gap-1">
        <span
          className={[
            'inline-flex h-6 w-6 items-center justify-center rounded-full',
            isPremiumColumn
              ? 'bg-[#2D62FF] text-white'
              : 'bg-[#EBF0FF] text-[#2D62FF]',
          ].join(' ')}
          aria-hidden="true"
        >
          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
        </span>
        <span
          className={[
            'text-[11px] font-medium leading-tight',
            isPremiumColumn ? 'text-[#0B0B0F]' : 'text-[#6B7280]',
          ].join(' ')}
        >
          {detail}
        </span>
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <span
        className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F5F8FF] text-[#8F95A5]"
        aria-hidden="true"
      >
        <Minus className="h-3.5 w-3.5" />
      </span>
      <span className="text-[11px] font-medium leading-tight text-[#8F95A5]">
        {detail}
      </span>
    </div>
  );
}

export function Pricing(_props: PricingProps) {
  usePageSeo('pricing');
  useScrollDepthTracking({ contentType: 'marketing_page', routeKey: '/pricing' });

  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [openFaqId, setOpenFaqId] = useState<string>(PRICING_FAQ_ITEMS[0].id);

  const handleBillingSwitch = (cycle: BillingCycle) => {
    setBillingCycle(cycle);
    trackEvent('pricing_billing_toggle', { billing_period: cycle });
  };

  return (
    <main className="bg-[#FFFFFF]">
      {/* 1. PRICING HERO & TWO PRIMARY PRICING CARDS */}
      <section
        aria-labelledby="pricing-hero-heading"
        className="relative overflow-hidden bg-[#FFFFFF] pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24"
      >
        {/* Subtle atmospheric blue wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[460px] w-[820px] rounded-full opacity-75 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(45, 98, 255, 0.08) 0%, rgba(245, 248, 255, 0.7) 48%, rgba(255, 255, 255, 0) 78%)',
          }}
        />

        <Container className="relative z-10">
          {/* Centered Hero Header */}
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <h1
              id="pricing-hero-heading"
              className="font-display text-4xl sm:text-5xl lg:text-[52px] font-bold text-[#0B0B0F] leading-[1.06]"
            >
              {PRICING_HERO_CONTENT.headline}
            </h1>
            <p className="studpal-lead text-base sm:text-[17px] max-w-[50ch] mx-auto">
              {PRICING_HERO_CONTENT.supportingText}
            </p>

            {/* Functional Monthly / Yearly Billing Switch */}
            <div className="pt-4 flex flex-col items-center gap-2.5">
              <div
                role="group"
                aria-label="Select billing cycle"
                className="inline-flex items-center gap-1 p-1.5 rounded-full bg-[#FFFFFF] border border-[#E8ECF4] shadow-[0_12px_30px_-10px_rgba(11,11,15,0.08),0_2px_8px_-2px_rgba(45,98,255,0.06)]"
              >
                <button
                  type="button"
                  aria-pressed={billingCycle === 'monthly'}
                  onClick={() => handleBillingSwitch('monthly')}
                  className={[
                    'min-h-[42px] px-6 py-2 rounded-full text-sm font-semibold tracking-[-0.01em] whitespace-nowrap shrink-0 studpal-btn-hover cursor-pointer',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] focus-visible:ring-offset-2',
                    billingCycle === 'monthly'
                      ? 'bg-gradient-to-b from-[#3B6DFF] to-[#2D62FF] text-white shadow-[0_6px_16px_-3px_rgba(45,98,255,0.38),inset_0_1px_0_rgba(255,255,255,0.22)] studpal-btn-hover-primary'
                      : 'text-[#6B7280] hover:text-[#2D62FF] hover:bg-[#F5F8FF]',
                  ].join(' ')}
                >
                  {PRICING_HERO_CONTENT.monthlyLabel}
                </button>

                <button
                  type="button"
                  aria-pressed={billingCycle === 'yearly'}
                  onClick={() => handleBillingSwitch('yearly')}
                  className={[
                    'min-h-[42px] pl-6 pr-4 py-2 rounded-full text-sm font-semibold tracking-[-0.01em] whitespace-nowrap shrink-0 studpal-btn-hover cursor-pointer inline-flex items-center gap-2.5',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] focus-visible:ring-offset-2',
                    billingCycle === 'yearly'
                      ? 'bg-gradient-to-b from-[#3B6DFF] to-[#2D62FF] text-white shadow-[0_6px_16px_-3px_rgba(45,98,255,0.38),inset_0_1px_0_rgba(255,255,255,0.22)] studpal-btn-hover-primary'
                      : 'text-[#6B7280] hover:text-[#2D62FF] hover:bg-[#F5F8FF]',
                  ].join(' ')}
                >
                  <span>{PRICING_HERO_CONTENT.yearlyLabel}</span>
                  {PRICING_BILLING_CONFIG.annualSavingsLabel && (
                    <span
                      className={[
                        'px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-[-0.01em] tabular-nums transition-colors duration-150',
                        billingCycle === 'yearly'
                          ? 'bg-white/20 text-white border border-white/25'
                          : 'bg-[#EBF0FF] text-[#2D62FF] border border-[#2D62FF]/15',
                      ].join(' ')}
                    >
                      {PRICING_BILLING_CONFIG.annualSavingsLabel}
                    </span>
                  )}
                </button>
              </div>

              {!PRICING_BILLING_CONFIG.isCommercialPricingConfigured && (
                <p className="text-xs text-[#6B7280]">
                  Paid store pricing is awaiting final configuration prior to mobile store release.
                </p>
              )}
            </div>
          </div>

          {/* Two Primary Pricing Cards */}
          <div className="mt-12 sm:mt-14 max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
            {PRICING_PLANS.map((plan) => {
              const priceDisplay = formatPlanPrice(plan, billingCycle);
              const isPremium = plan.highlighted;

              return (
                <article
                  key={plan.id}
                  aria-labelledby={`plan-heading-${plan.id}`}
                  className={[
                    'relative rounded-3xl p-7 sm:p-9 flex flex-col justify-between transition-all duration-150',
                    isPremium
                      ? 'bg-[#FFFFFF] border-2 border-[#2D62FF] shadow-[0_20px_48px_-14px_rgba(45,98,255,0.18)]'
                      : 'bg-[#FFFFFF] border border-[#E8ECF4] studpal-soft-shadow',
                  ].join(' ')}
                >
                  {/* Top-right corner indicator when configured on Premium */}
                  {isPremium && plan.badge && (
                    <span className="absolute -top-3.5 right-6 px-3 py-1 rounded-lg bg-[#2D62FF] text-white text-[11px] font-semibold shadow-sm">
                      {plan.badge}
                    </span>
                  )}

                  <div className="space-y-6">
                    {/* Plan Header */}
                    <div className="space-y-2">
                      <p
                        className={[
                          'text-xs font-semibold',
                          isPremium ? 'text-[#2D62FF]' : 'text-[#8F95A5]',
                        ].join(' ')}
                      >
                        {plan.eyebrow}
                      </p>
                      <h2
                        id={`plan-heading-${plan.id}`}
                        className="font-display text-2xl sm:text-3xl font-bold text-[#0B0B0F]"
                      >
                        {plan.name}
                      </h2>
                      <p className="text-sm sm:text-[15px] text-[#525866] leading-[1.64]">
                        {plan.description}
                      </p>
                    </div>

                    {/* Dynamic Price Display */}
                    <div className="pb-6 border-b border-[#E8ECF4] space-y-1.5">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span
                          className={[
                            'font-bold tracking-tight text-[#0B0B0F] tabular-nums',
                            priceDisplay.isNumeric
                              ? 'text-4xl sm:text-[42px] leading-none'
                              : 'text-2xl sm:text-3xl leading-tight',
                          ].join(' ')}
                        >
                          {priceDisplay.mainLabel}
                        </span>
                        {priceDisplay.unitLabel && (
                          <span className="text-sm font-medium text-[#6B7280]">
                            {priceDisplay.unitLabel}
                          </span>
                        )}
                      </div>

                      <p className="text-xs font-medium text-[#6B7280]">
                        {priceDisplay.cadenceNote}
                      </p>

                      {plan.configurationNotice && !priceDisplay.isNumeric && (
                        <p className="text-xs text-[#2D62FF] pt-1 flex items-start gap-1.5">
                          <SlidersHorizontal className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{plan.configurationNotice}</span>
                        </p>
                      )}
                    </div>

                    {/* Feature List */}
                    <div className="space-y-3.5">
                      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#8F95A5]">
                        {plan.featuresHeading}
                      </p>
                      <ul className="space-y-3">
                        {plan.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-3">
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
                  </div>

                  {/* Card CTA */}
                  <div className="pt-8 mt-8 border-t border-[#E8ECF4]">
                    <AndroidDownloadButton
                      size="lg"
                      fullWidth
                      ctaLocation={`pricing_plan_${plan.id}`}
                      onCtaInteract={(buttonText) => {
                        trackPricingPlanSelect({
                          planName: plan.name,
                          planPriceBand:
                            plan.id === 'free'
                              ? 'free'
                              : priceDisplay.isNumeric
                                ? 'paid'
                                : 'paid_pending',
                          billingPeriod: billingCycle,
                          ctaLocation: `pricing_plan_${plan.id}`,
                        });
                        trackPricingCtaClick({
                          buttonText,
                          ctaLocation: `pricing_plan_${plan.id}`,
                          planName: plan.name,
                          billingPeriod: billingCycle,
                        });
                      }}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 2. FEATURE COMPARISON SECTION */}
      <Section tone="soft" spacing="default" withTopBorder aria-labelledby="compare-plans-heading">
        <Container className="space-y-10 sm:space-y-12">
          <div className="max-w-2xl mx-auto text-center space-y-3">
            <h2
              id="compare-plans-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0F]"
            >
              Compare Plans
            </h2>
            <p className="studpal-lead text-base max-w-[50ch] mx-auto">
              See what is included in Free and StudPal Premium across your study workflow.
            </p>
          </div>

          {/* Desktop & Tablet Comparison Table */}
          <div className="hidden md:block max-w-5xl mx-auto rounded-3xl bg-[#FFFFFF] border border-[#E8ECF4] studpal-soft-shadow overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8ECF4] bg-[#F5F8FF]/65">
                  <th scope="col" className="py-5 px-7 w-[52%] text-sm font-bold text-[#0B0B0F]">
                    Features
                  </th>
                  <th
                    scope="col"
                    className="py-5 px-6 w-[24%] text-center text-sm font-bold text-[#0B0B0F] border-l border-[#E8ECF4]"
                  >
                    Free
                  </th>
                  <th
                    scope="col"
                    className="py-5 px-6 w-[24%] text-center text-sm font-bold text-[#2D62FF] border-l border-[#E8ECF4] bg-[#EBF0FF]/45"
                  >
                    Premium
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8ECF4]">
                {PRICING_COMPARISON_ROWS.map((row) => {
                  const RowIcon = COMPARISON_ICONS[row.id] || CheckCircle2;
                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-[#F5F8FF]/45 transition-colors"
                    >
                      <th scope="row" className="py-4 px-7 font-normal align-middle">
                        <div className="flex items-start gap-3.5">
                          <span
                            className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F5F8FF] border border-[#E8ECF4] text-[#2D62FF]"
                            aria-hidden="true"
                          >
                            <RowIcon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#0B0B0F]">
                              {row.feature}
                            </p>
                            <p className="text-xs text-[#6B7280] leading-relaxed mt-0.5">
                              {row.description}
                            </p>
                          </div>
                        </div>
                      </th>
                      <td className="py-4 px-6 border-l border-[#E8ECF4] text-center align-middle">
                        <ComparisonCell
                          status={row.freeStatus}
                          detail={row.freeDetail}
                          isPremiumColumn={false}
                        />
                      </td>
                      <td className="py-4 px-6 border-l border-[#E8ECF4] text-center align-middle bg-[#F5F8FF]/35">
                        <ComparisonCell
                          status={row.premiumStatus}
                          detail={row.premiumDetail}
                          isPremiumColumn={true}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="px-7 py-4 bg-[#F5F8FF] border-t border-[#E8ECF4] flex items-center justify-center gap-2 text-xs font-medium text-[#2D62FF]">
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Premium brings planning, Mylo AI guidance, and recall tools together.</span>
            </div>
          </div>

          {/* Mobile-Friendly Comparison Cards (< md) */}
          <div className="md:hidden space-y-3">
            {PRICING_COMPARISON_ROWS.map((row) => {
              const RowIcon = COMPARISON_ICONS[row.id] || CheckCircle2;
              return (
                <div
                  key={row.id}
                  className="rounded-2xl bg-[#FFFFFF] border border-[#E8ECF4] p-4 space-y-3.5 studpal-soft-shadow"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F5F8FF] border border-[#E8ECF4] text-[#2D62FF]"
                      aria-hidden="true"
                    >
                      <RowIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#0B0B0F]">{row.feature}</h3>
                      <p className="text-xs text-[#6B7280] leading-relaxed mt-0.5">
                        {row.description}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-[#E8ECF4]">
                    <div className="rounded-xl bg-[#F5F8FF]/60 p-2.5 text-center">
                      <p className="text-[11px] font-semibold text-[#8F95A5] mb-1.5">Free</p>
                      <ComparisonCell
                        status={row.freeStatus}
                        detail={row.freeDetail}
                        isPremiumColumn={false}
                      />
                    </div>
                    <div className="rounded-xl bg-[#EBF0FF]/60 p-2.5 text-center">
                      <p className="text-[11px] font-semibold text-[#2D62FF] mb-1.5">Premium</p>
                      <ComparisonCell
                        status={row.premiumStatus}
                        detail={row.premiumDetail}
                        isPremiumColumn={true}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* 3. WHAT MAKES STUDPAL PREMIUM SECTION */}
      <Section tone="white" spacing="default" withTopBorder aria-labelledby="why-upgrade-heading">
        <Container className="space-y-12">
          <div className="max-w-2xl mx-auto text-center space-y-3">
            <h2
              id="why-upgrade-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0F]"
            >
              {PREMIUM_VALUE_SECTION.heading}
            </h2>
            <p className="studpal-lead text-base sm:text-[17px] max-w-[52ch] mx-auto">
              {PREMIUM_VALUE_SECTION.supportingText}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
            {PREMIUM_VALUE_SECTION.pillars.map((pillar, index) => {
              const Icon = PILLAR_ICONS[index % PILLAR_ICONS.length];
              return (
                <article
                  key={pillar.id}
                  className="rounded-2xl bg-[#FFFFFF] border border-[#E8ECF4] p-6 space-y-4 studpal-soft-shadow flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#EBF0FF] text-[#2D62FF]"
                        aria-hidden="true"
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="studpal-index">
                        {pillar.number}
                      </span>
                    </div>

                    <h3 className="font-display text-base sm:text-lg font-bold text-[#0B0B0F] leading-snug">
                      {pillar.title}
                    </h3>

                    <p className="text-sm text-[#525866] leading-[1.64]">
                      {pillar.description}
                    </p>
                  </div>

                  <p className="pt-3 border-t border-[#E8ECF4] text-xs font-medium text-[#2D62FF]">
                    {pillar.capabilityRef}
                  </p>
                </article>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* 4. MEET MYLO SECTION */}
      <Section tone="soft" spacing="default" withTopBorder aria-labelledby="meet-mylo-heading">
        <Container>
          <div className="rounded-[32px] bg-gradient-to-br from-[#FFFFFF] via-[#F5F8FF] to-[#EBF0FF]/80 border border-[#E8ECF4] p-8 sm:p-12 lg:p-14 studpal-soft-shadow">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-5">
                <h2
                  id="meet-mylo-heading"
                  className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0F] leading-[1.1]"
                >
                  {MEET_MYLO_SECTION.heading}
                </h2>

                <p className="studpal-lead text-base sm:text-[17px] max-w-[48ch]">
                  {MEET_MYLO_SECTION.supportingText}
                </p>

                <div className="pt-2">
                  <ButtonLink
                    to="/how-it-works"
                    variant="primary"
                    size="lg"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    onClick={() =>
                      trackPricingCtaClick({
                        buttonText: MEET_MYLO_SECTION.ctaLabel,
                        ctaLocation: 'pricing_meet_mylo',
                        billingPeriod: billingCycle,
                      })
                    }
                  >
                    {MEET_MYLO_SECTION.ctaLabel}
                  </ButtonLink>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col sm:flex-row items-center justify-center gap-6 lg:gap-8">
                {/* Official Mylo Mascot */}
                <div className="w-40 sm:w-44 shrink-0 animate-studpal-mylo-float">
                  <OptimizedPicture
                    src={MEET_MYLO_SECTION.mascot.src}
                    alt={MEET_MYLO_SECTION.mascot.alt}
                    width={OFFICIAL_ASSETS.myloMascot.width}
                    height={OFFICIAL_ASSETS.myloMascot.height}
                    sizes="(max-width: 640px) 160px, 176px"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto object-contain drop-shadow-[0_18px_32px_rgba(45,98,255,0.2)]"
                  />
                </div>

                {/* Authentic Mylo Mobile Interface Preview */}
                <div className="w-[190px] sm:w-[205px] overflow-hidden rounded-2xl border border-[#E8ECF4] bg-[#FFFFFF] studpal-soft-shadow shrink-0">
                  <OptimizedPicture
                    src={MEET_MYLO_SECTION.previewScreenshot.src}
                    alt={MEET_MYLO_SECTION.previewScreenshot.alt}
                    width={OFFICIAL_ASSETS.screenshots[1].width}
                    height={OFFICIAL_ASSETS.screenshots[1].height}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto block select-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* 5. HOW STUDPAL WORKS (3-STEP EXPLANATION) */}
      <Section tone="white" spacing="default" withTopBorder aria-labelledby="pricing-how-it-works-heading">
        <Container className="space-y-12">
          <div className="max-w-2xl mx-auto text-center space-y-3">
            <h2
              id="pricing-how-it-works-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0F]"
            >
              A Simple Rhythm for Every Study Session.
            </h2>
            <p className="studpal-lead text-base max-w-[52ch] mx-auto">
              Start organising your academic goals in minutes and build steady momentum across your subjects.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {PRICING_HOW_IT_WORKS_STEPS.map((step) => (
              <div
                key={step.stepNumber}
                className="rounded-3xl bg-[#F5F8FF]/65 border border-[#E8ECF4] p-7 sm:p-8 space-y-4"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFFFFF] border border-[#E8ECF4] font-mono text-sm font-semibold text-[#2D62FF] tabular-nums shadow-2xs">
                  {step.stepNumber}
                </span>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B0B0F]">
                  {step.title}
                </h3>
                <p className="text-sm sm:text-[15px] text-[#525866] leading-[1.64]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* 6. PRICING FAQ ACCORDION */}
      <Section tone="soft" spacing="default" withTopBorder aria-labelledby="pricing-faq-heading">
        <Container size="narrow" className="space-y-10">
          <div className="text-center space-y-3">
            <h2
              id="pricing-faq-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0F]"
            >
              Frequently Asked Questions
            </h2>
            <p className="studpal-lead text-base max-w-[48ch] mx-auto">
              Clear answers about StudPal plans, billing, and mobile availability.
            </p>
          </div>

          <div className="space-y-3">
            {PRICING_FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              const buttonId = `pricing-faq-btn-${item.id}`;
              const panelId = `pricing-faq-panel-${item.id}`;

              return (
                <div
                  key={item.id}
                  className="rounded-2xl bg-[#FFFFFF] border border-[#E8ECF4] transition-colors studpal-soft-shadow"
                >
                  <h3 className="m-0">
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => {
                        const nextOpen = isOpen ? '' : item.id;
                        setOpenFaqId(nextOpen);
                        if (nextOpen) {
                          trackPricingFaqExpand({
                            questionId: item.id,
                            questionText: item.question,
                          });
                        }
                      }}
                      className="w-full min-h-[56px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] group"
                    >
                      <span className="text-sm sm:text-base font-semibold text-[#0B0B0F] group-hover:text-[#2D62FF] transition-colors">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={[
                          'w-5 h-5 shrink-0 text-[#6B7280] group-hover:text-[#2D62FF] transition-transform duration-150',
                          isOpen ? 'rotate-180 text-[#2D62FF]' : '',
                        ].join(' ')}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>

                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="px-5 sm:px-6 pb-5 pt-1 border-t border-[#E8ECF4]/80 space-y-2"
                    >
                      <p className="text-sm sm:text-base text-[#6B7280] leading-relaxed">
                        {item.answer}
                      </p>
                      {item.needsConfiguration && (
                        <p className="text-xs font-medium text-[#2D62FF]">
                          Note: Final store billing terms are pending publication alongside commercial pricing.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* 7. FINAL CONVERSION SECTION */}
      <Section tone="white" spacing="default" withTopBorder aria-labelledby="pricing-final-cta-heading">
        <Container>
          <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-[#2D62FF] via-[#3468FF] to-[#5682FF] text-white p-8 sm:p-12 lg:p-14 shadow-[0_24px_54px_-16px_rgba(45,98,255,0.42)]">
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-5">
                <h2
                  id="pricing-final-cta-heading"
                  className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.12]"
                >
                  {PRICING_FINAL_CTA.heading}
                </h2>
                <p className="text-base sm:text-lg text-white/90 max-w-xl leading-relaxed">
                  {PRICING_FINAL_CTA.supportingText}
                </p>

                <div className="pt-2">
                  <DownloadCtaGroup
                    size="lg"
                    tone="on-blue"
                    ctaLocation="pricing_final"
                    onCtaInteract={(platform, buttonText) =>
                      trackPricingCtaClick({
                        buttonText,
                        ctaLocation: `pricing_final_${platform}`,
                        billingPeriod: billingCycle,
                      })
                    }
                    secondaryAction={
                      <Link
                        to="/how-it-works"
                        onClick={() =>
                          trackPricingCtaClick({
                            buttonText: PRICING_FINAL_CTA.secondaryCtaLabel,
                            ctaLocation: 'pricing_final_secondary',
                            billingPeriod: billingCycle,
                          })
                        }
                        className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 hover:border-white/55 hover:shadow-[0_12px_24px_-8px_rgba(11,11,15,0.28)] text-base font-semibold whitespace-nowrap shrink-0 studpal-btn-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#2D62FF]"
                      >
                        {PRICING_FINAL_CTA.secondaryCtaLabel}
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
    </main>
  );
}

export default Pricing;
