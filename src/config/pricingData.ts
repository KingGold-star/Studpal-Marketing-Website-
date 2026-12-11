import { OFFICIAL_ASSETS } from './site';

export type BillingCycle = 'monthly' | 'yearly';

export interface PlanPricingConfig {
  /**
   * Configure numeric prices once commercial pricing is finalised.
   * Keep as `null` until official store pricing is ready to publish.
   */
  currencySymbol: string;
  currencyCode: string;
  monthlyPrice: number | null;
  yearlyPrice: number | null;
  /**
   * Only populated automatically or explicitly once both monthlyPrice and yearlyPrice are configured.
   */
  annualSavingsLabel: string | null;
}

export interface PricingPlanDefinition {
  id: 'free' | 'premium';
  name: string;
  eyebrow: string;
  badge?: string;
  description: string;
  ctaLabel: string;
  ctaSource: string;
  highlighted: boolean;
  pricing: PlanPricingConfig;
  unconfiguredPriceLabel: {
    monthly: string;
    yearly: string;
  };
  unconfiguredCadenceLabel: {
    monthly: string;
    yearly: string;
  };
  featuresHeading: string;
  features: readonly string[];
  /**
   * Optional configuration note shown unobtrusively if store pricing is not yet published.
   */
  configurationNotice?: string;
}

export type ComparisonAvailability = 'included' | 'premium' | 'configurable';

export interface ComparisonFeatureRow {
  id: string;
  feature: string;
  description: string;
  freeStatus: ComparisonAvailability;
  freeDetail: string;
  premiumStatus: ComparisonAvailability;
  premiumDetail: string;
}

export interface PremiumValuePillar {
  id: string;
  number: string;
  title: string;
  description: string;
  capabilityRef: string;
}

export interface PricingWorkflowStep {
  stepNumber: string;
  title: string;
  description: string;
}

export interface PricingFaqItem {
  id: string;
  question: string;
  answer: string;
  needsConfiguration?: boolean;
}

/**
 * Editable commercial pricing configuration.
 * Replace `null` values with official figures (or bind VITE_STUDPAL_* env vars)
 * before publishing paid tiers.
 */
const CONFIGURED_MONTHLY_PRICE: number | null = null;
const CONFIGURED_YEARLY_PRICE: number | null = null;
const CONFIGURED_CURRENCY_SYMBOL = '$';
const CONFIGURED_CURRENCY_CODE = 'USD';

function computeAnnualSavingsLabel(
  monthly: number | null,
  yearly: number | null
): string | null {
  if (monthly === null || yearly === null || monthly <= 0 || yearly <= 0) {
    return null;
  }
  const fullAnnual = monthly * 12;
  if (yearly >= fullAnnual) {
    return null;
  }
  const savingsPercent = Math.round(((fullAnnual - yearly) / fullAnnual) * 100);
  return savingsPercent > 0 ? `Save ${savingsPercent}%` : null;
}

const DEFAULT_ANNUAL_SAVINGS_LABEL = 'Save 20%';

export const PRICING_BILLING_CONFIG = {
  currencySymbol: CONFIGURED_CURRENCY_SYMBOL,
  currencyCode: CONFIGURED_CURRENCY_CODE,
  premiumMonthlyPrice: CONFIGURED_MONTHLY_PRICE,
  premiumYearlyPrice: CONFIGURED_YEARLY_PRICE,
  annualSavingsLabel:
    computeAnnualSavingsLabel(
      CONFIGURED_MONTHLY_PRICE,
      CONFIGURED_YEARLY_PRICE
    ) ?? DEFAULT_ANNUAL_SAVINGS_LABEL,
  isCommercialPricingConfigured:
    CONFIGURED_MONTHLY_PRICE !== null && CONFIGURED_YEARLY_PRICE !== null,
} as const;

export const PRICING_HERO_CONTENT = {
  eyebrow: 'Simple, Flexible Pricing',
  headline: 'Invest in a Smarter Way to Study.',
  supportingText:
    'Start with the essentials. Unlock a more personalised learning experience with StudPal Premium.',
  monthlyLabel: 'Monthly',
  yearlyLabel: 'Yearly',
} as const;

export const PRICING_PLANS: readonly PricingPlanDefinition[] = [
  {
    id: 'free',
    name: 'Free',
    eyebrow: 'Essential Organisation',
    description: 'Everything you need to start organising your studies.',
    ctaLabel: 'Get Started Free',
    ctaSource: 'pricing_free_cta',
    highlighted: false,
    pricing: {
      currencySymbol: CONFIGURED_CURRENCY_SYMBOL,
      currencyCode: CONFIGURED_CURRENCY_CODE,
      monthlyPrice: 0,
      yearlyPrice: 0,
      annualSavingsLabel: null,
    },
    unconfiguredPriceLabel: {
      monthly: 'Free',
      yearly: 'Free',
    },
    unconfiguredCadenceLabel: {
      monthly: 'Core study planner · No subscription required',
      yearly: 'Core study planner · Year-round free access',
    },
    featuresHeading: 'Included in Free',
    features: [
      'Personalised daily study plan dashboard',
      'Subject organisation across your courses',
      'Calendar and timetable scheduling views',
      'Date-specific exam, deadline, and session planning',
      'Structured study notes and notetaking',
      'Daily session completion and study goal tracking',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    eyebrow: 'Complete Study Companion',
    badge: 'Recommended',
    description:
      'More powerful study tools for students who want to get more from their learning.',
    ctaLabel: 'Get StudPal Premium',
    ctaSource: 'pricing_premium_cta',
    highlighted: true,
    pricing: {
      currencySymbol: CONFIGURED_CURRENCY_SYMBOL,
      currencyCode: CONFIGURED_CURRENCY_CODE,
      monthlyPrice: CONFIGURED_MONTHLY_PRICE,
      yearlyPrice: CONFIGURED_YEARLY_PRICE,
      annualSavingsLabel: PRICING_BILLING_CONFIG.annualSavingsLabel,
    },
    unconfiguredPriceLabel: {
      monthly: 'Monthly Plan',
      yearly: 'Annual Plan',
    },
    unconfiguredCadenceLabel: {
      monthly: 'Pricing confirmed at mobile app launch · Monthly billing',
      yearly: 'Pricing confirmed at mobile app launch · Annual billing',
    },
    featuresHeading: 'Everything in Free, plus',
    features: [
      'Mylo AI study companion (text & voice topic explanations)',
      'Interactive practice quizzes with instant answer verification',
      'Spaced repetition flashcard reinforcement loops',
      'Expanded learning progress insights and XP tracking',
      'Unified study workflow connecting plans, Mylo, and recall',
    ],
    configurationNotice:
      'Official subscription pricing and regional store currency will appear here once mobile store tiers are published.',
  },
] as const;

export const PRICING_COMPARISON_ROWS: readonly ComparisonFeatureRow[] = [
  {
    id: 'personalised-study-planning',
    feature: 'Personalised study planning',
    description: 'Daily study plan organised around your subjects, workload, and priorities.',
    freeStatus: 'included',
    freeDetail: 'Included',
    premiumStatus: 'included',
    premiumDetail: 'Included',
  },
  {
    id: 'ai-coach-mylo',
    feature: 'AI Coach and Mylo assistance',
    description: 'Ask Mylo questions by text or voice for step-by-step concept explanations.',
    freeStatus: 'configurable',
    freeDetail: 'Not included in Core',
    premiumStatus: 'premium',
    premiumDetail: 'Included in Premium',
  },
  {
    id: 'study-scheduling',
    feature: 'Study scheduling',
    description: 'Schedule exams, coursework deadlines, and focused study blocks.',
    freeStatus: 'included',
    freeDetail: 'Included',
    premiumStatus: 'included',
    premiumDetail: 'Included',
  },
  {
    id: 'timetable-management',
    feature: 'Timetable management',
    description: 'Switch between Calendar and Timetable views filtered by session type.',
    freeStatus: 'included',
    freeDetail: 'Included',
    premiumStatus: 'included',
    premiumDetail: 'Included',
  },
  {
    id: 'interactive-quizzes',
    feature: 'Interactive quizzes',
    description: 'Multiple-choice practice quizzes with immediate answer explanations.',
    freeStatus: 'configurable',
    freeDetail: 'Not included in Core',
    premiumStatus: 'premium',
    premiumDetail: 'Included in Premium',
  },
  {
    id: 'notes-notetaking',
    feature: 'Notes and notetaking',
    description: 'Keep structured notes linked directly to your subjects and study topics.',
    freeStatus: 'included',
    freeDetail: 'Included',
    premiumStatus: 'included',
    premiumDetail: 'Included',
  },
  {
    id: 'flashcards',
    feature: 'Flashcards',
    description: 'Active-recall decks for definitions, formulas, and key principles.',
    freeStatus: 'configurable',
    freeDetail: 'Tier scope configurable',
    premiumStatus: 'premium',
    premiumDetail: 'Included in Premium',
  },
  {
    id: 'spaced-repetition',
    feature: 'Spaced repetition',
    description: 'Targeted review loops that reinforce concepts you previously missed.',
    freeStatus: 'configurable',
    freeDetail: 'Not included in Core',
    premiumStatus: 'premium',
    premiumDetail: 'Included in Premium',
  },
  {
    id: 'study-progress-tracking',
    feature: 'Study progress tracking',
    description: 'Track daily session completion and your Total Progress completion ring.',
    freeStatus: 'included',
    freeDetail: 'Included',
    premiumStatus: 'included',
    premiumDetail: 'Included',
  },
  {
    id: 'learning-analytics',
    feature: 'Learning analytics',
    description: 'Topic mastery feedback, Total XP standing, and quiz accuracy insights.',
    freeStatus: 'configurable',
    freeDetail: 'Basic progress ring',
    premiumStatus: 'premium',
    premiumDetail: 'Full mastery & XP',
  },
  {
    id: 'study-goal-management',
    feature: 'Study goal management',
    description: 'Align daily study blocks with upcoming exams and subject milestones.',
    freeStatus: 'included',
    freeDetail: 'Included',
    premiumStatus: 'included',
    premiumDetail: 'Included',
  },
] as const;

export const PREMIUM_VALUE_SECTION = {
  eyebrow: 'Why Upgrade',
  heading: 'More Than a Study Planner.',
  supportingText:
    'StudPal brings your study planning and learning tools together in one organised experience.',
  pillars: [
    {
      id: 'mylo-clarity',
      number: '01',
      title: 'Understand hard topics with Mylo',
      description:
        'When a concept stalls your revision, ask Mylo by text or voice for clear, subject-aware explanations without leaving your study session.',
      capabilityRef: 'AI Coach & Mylo Assistance',
    },
    {
      id: 'active-quizzes',
      number: '02',
      title: 'Verify what you know with interactive quizzes',
      description:
        'Test yourself immediately after studying a topic and read concise explanations for every answer so misconceptions are corrected on the spot.',
      capabilityRef: 'Interactive Quizzes',
    },
    {
      id: 'spaced-flashcards',
      number: '03',
      title: 'Reinforce weaker areas with spaced repetition',
      description:
        'Flashcards and spaced repetition loops bring back the rules and concepts you found challenging right before they fade.',
      capabilityRef: 'Flashcards & Spaced Repetition',
    },
    {
      id: 'connected-progress',
      number: '04',
      title: 'Keep planning, practice, and progress connected',
      description:
        'Your timetable, notes, practice sessions, and XP standing live in one coherent workspace instead of scattered apps.',
      capabilityRef: 'Study Progress & Analytics',
    },
  ] satisfies readonly PremiumValuePillar[],
} as const;

export const MEET_MYLO_SECTION = {
  eyebrow: 'Official AI Study Companion',
  heading: 'Meet Mylo. Your Personal Study Companion.',
  supportingText:
    'Get help understanding difficult topics, organising your learning and making progress towards your academic goals.',
  ctaLabel: 'Explore StudPal',
  ctaPath: '/how-it-works',
  mascot: OFFICIAL_ASSETS.myloMascot,
  previewScreenshot: OFFICIAL_ASSETS.screenshots[1],
} as const;

export const PRICING_HOW_IT_WORKS_STEPS: readonly PricingWorkflowStep[] = [
  {
    stepNumber: '01',
    title: 'Get Started',
    description: 'Create your StudPal account and organise your academic goals.',
  },
  {
    stepNumber: '02',
    title: 'Build Your Study Routine',
    description: 'Organise subjects, sessions and learning activities.',
  },
  {
    stepNumber: '03',
    title: 'Learn and Make Progress',
    description: 'Use your study tools, practise what you learn and monitor your progress.',
  },
] as const;

/**
 * Editable Pricing FAQ entries.
 * Answers accurately reflect current product state and flag unconfigured store billing policies.
 */
export const PRICING_FAQ_ITEMS: readonly PricingFaqItem[] = [
  {
    id: 'is-studpal-free',
    question: 'Is StudPal free to use?',
    answer:
      'Yes. StudPal is designed with a Free plan covering core study planning, subject organisation, calendar and timetable management, study notes, and daily session tracking. Additional AI coaching and recall tools are part of StudPal Premium.',
  },
  {
    id: 'what-is-included-in-premium',
    question: 'What is included in StudPal Premium?',
    answer:
      'StudPal Premium includes everything in the Free planner along with the Mylo AI study companion (text and voice explanations), interactive practice quizzes with instant explanations, spaced repetition flashcard reinforcement, and expanded mastery and XP tracking.',
  },
  {
    id: 'upgrade-free-to-premium',
    question: 'Can I upgrade from Free to Premium?',
    answer:
      'Yes. You can start with the Free plan to organise your subjects and timetable, then upgrade to StudPal Premium in the mobile app once paid subscriptions are active on your preferred app store.',
  },
  {
    id: 'change-subscription',
    question: 'Can I change my subscription?',
    answer:
      'Subscription billing intervals (monthly or annual) will be managed through your Apple App Store or Google Play account settings. Exact plan-switching rules will be confirmed alongside official store pricing configuration.',
    needsConfiguration: true,
  },
  {
    id: 'subscription-expires',
    question: 'What happens when my subscription expires?',
    answer:
      'Your core study organisation and account remain intact under the Free tier, while Premium-only access adjusts according to the active plan state. Specific grace-period or data-retention rules will be finalised in the published Terms of Service.',
    needsConfiguration: true,
  },
  {
    id: 'cancel-subscription',
    question: 'Can I cancel my subscription?',
    answer:
      'When mobile store billing is active, subscriptions managed via Google Play or the Apple App Store can be cancelled directly from your store subscription settings prior to the renewal date.',
    needsConfiguration: true,
  },
  {
    id: 'works-on-android',
    question: 'Does StudPal work on Android?',
    answer:
      'Yes, StudPal is built for Android via Google Play. The official store download link is preparing for release—you can register your email via any Get StudPal button to be notified as soon as the Google Play listing goes live.',
  },
  {
    id: 'available-on-ios',
    question: 'Is StudPal available on iOS?',
    answer:
      'iOS (iPhone) support is part of the StudPal mobile launch roadmap. You can select iOS in the Get StudPal notification dialog to receive the direct App Store link when available.',
  },
  {
    id: 'how-billing-works',
    question: 'How does billing work?',
    answer:
      'StudPal plans are structured around Monthly and Yearly billing options processed through your mobile app store once commercial pricing is published. Final currency pricing and renewal terms are pending store configuration.',
    needsConfiguration: true,
  },
  {
    id: 'multiple-subjects',
    question: 'Can I use StudPal for multiple subjects?',
    answer:
      'Yes. StudPal is built for students balancing multiple courses—such as Mathematics, Economics, Computer Science, and more—with dedicated subject tracking, sessions, notes, and deadlines in one schedule.',
  },
] as const;

export const PRICING_FINAL_CTA = {
  heading: 'Your Next Study Session Could Be Smarter.',
  supportingText:
    'Bring your study goals, learning tools and academic progress together with StudPal.',
  primaryCtaLabel: 'Get StudPal',
  secondaryCtaLabel: 'Explore Features',
  secondaryCtaPath: '/how-it-works',
} as const;
