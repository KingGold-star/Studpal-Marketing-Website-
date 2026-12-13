import React from 'react';
import {
  Calendar,
  Check,
  Download,
  TrendingUp,
  UserPlus,
} from 'lucide-react';
import {
  OFFICIAL_ASSETS,
  resolveAndroidDownloadState,
} from '../config/site';
import { DownloadCtaGroup } from '../components/ui/DownloadCtaGroup';
import { Container } from '../components/ui/Container';
import { OptimizedPicture } from '../components/ui/OptimizedPicture';
import { Reveal } from '../components/ui/Reveal';
import { usePageSeo } from '../utils/seo';
import { trackFeatureCtaClick } from '../analytics/events';
import { useScrollDepthTracking } from '../analytics/pageTracking';

export interface HowItWorksProps {
  onOpenGetApp?: (source: string) => void;
}

const GETTING_STARTED_STEPS = [
  {
    number: '01',
    title: 'Download StudPal',
    description:
      'StudPal is preparing for its official Android and iOS mobile release so you can bring your studies into one calm workspace.',
    Icon: Download,
  },
  {
    number: '02',
    title: 'Create Your Account',
    description:
      'Set up your personal study profile and add the subjects, upcoming exams, and coursework deadlines you are working towards.',
    Icon: UserPlus,
  },
  {
    number: '03',
    title: 'Plan Your Study',
    description:
      'Organise your daily study sessions and weekly timetable with structured revision blocks tailored to your schedule.',
    Icon: Calendar,
  },
  {
    number: '04',
    title: 'Learn and Excel',
    description:
      'Understand tough concepts with Mylo, practise with interactive quizzes and spaced repetition flashcards, and monitor your progress.',
    Icon: TrendingUp,
  },
] as const;

const VERIFIED_DASHBOARD_FEATURES = [
  {
    title: 'Personalised daily study plan',
    detail: 'Structured daily sessions organised around your subjects and priorities.',
  },
  {
    title: 'Study timetable and scheduling',
    detail: 'Switch between Calendar and Timetable views for exams, deadlines, and Pomodoro blocks.',
  },
  {
    title: 'Mylo AI study companion',
    detail: 'Ask subject questions by text or voice for clear, step-by-step explanations.',
  },
  {
    title: 'Interactive quizzes & spaced repetition',
    detail: 'Practise active recall with instant explanations and targeted flashcard review.',
  },
  {
    title: 'Study progress tracking',
    detail: 'Follow daily session completion, Total Progress, and Total XP in one view.',
  },
] as const;

function HeroLaptopPreview() {
  return (
    <div
      aria-label="StudPal study workspace overview"
      className="mx-auto w-full max-w-[540px] transition-transform duration-300 ease-out hover:-translate-y-1"
    >
      {/* Minimalist Laptop Display Frame */}
      <div className="rounded-2xl border border-[#E8ECF4] bg-[#FFFFFF] shadow-[0_24px_60px_-24px_rgba(11,11,15,0.12)] overflow-hidden">
        {/* Subtle Window Chrome */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#E8ECF4] bg-[#F5F8FF]/55">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E8ECF4]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#E8ECF4]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#E8ECF4]" />
          </div>
          <span className="text-[11px] font-medium text-[#8F95A5]">
            Today&apos;s Study Plan
          </span>
          <span className="text-[11px] font-semibold text-[#2D62FF]">StudPal</span>
        </div>

        {/* Clean Workspace Interior */}
        <div className="p-6 sm:p-7 space-y-6 bg-[#FFFFFF]">
          {/* Top Overview Row */}
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#E8ECF4]">
            <div>
              <p className="text-[11px] font-medium text-[#8F95A5]">
                Daily Focus Overview
              </p>
              <p className="text-lg font-semibold tracking-tight text-[#0B0B0F] mt-0.5">
                Structured Study Schedule
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-medium text-[#8F95A5]">Status</p>
              <p className="text-xs font-semibold text-[#2D62FF] mt-0.5">
                On Schedule
              </p>
            </div>
          </div>

          {/* Three Clean Subject Rows */}
          <div className="divide-y divide-[#E8ECF4]">
            <div className="py-3 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0B0B0F] truncate">
                  Mathematics · Integration by Parts
                </p>
                <p className="text-[11px] text-[#6B7280] mt-0.5">
                  Pomodoro revision block
                </p>
              </div>
              <span className="text-[11px] font-medium text-[#2D62FF] shrink-0">
                Revision
              </span>
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0B0B0F] truncate">
                  Economics · Fiscal &amp; Monetary Policy
                </p>
                <p className="text-[11px] text-[#6B7280] mt-0.5">
                  Flashcard recall &amp; quiz check
                </p>
              </div>
              <span className="text-[11px] font-medium text-[#6B7280] shrink-0">
                Quiz
              </span>
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0B0B0F] truncate">
                  Computer Science · Algorithm Analysis
                </p>
                <p className="text-[11px] text-[#6B7280] mt-0.5">
                  Guided topic review with Mylo
                </p>
              </div>
              <span className="text-[11px] font-medium text-[#6B7280] shrink-0">
                Mylo AI
              </span>
            </div>
          </div>

          {/* Subtle Bottom Bar */}
          <div className="pt-3 border-t border-[#E8ECF4] flex items-center justify-between text-[11px] text-[#8F95A5]">
            <span>Calendar · Timetable · Notes</span>
            <span className="font-medium text-[#0B0B0F]">Total Progress &amp; XP</span>
          </div>
        </div>
      </div>

      {/* Minimal Laptop Base Lip */}
      <div
        aria-hidden="true"
        className="mx-auto h-2.5 w-[92%] rounded-b-xl bg-[#F5F8FF] border-x border-b border-[#E8ECF4]"
      />
    </div>
  );
}

export function HowItWorks(_props: HowItWorksProps) {
  usePageSeo('how-it-works');
  useScrollDepthTracking({ contentType: 'marketing_page', routeKey: '/how-it-works' });

  const dashboardScreenshot = OFFICIAL_ASSETS.screenshots[0];
  const androidResolved = resolveAndroidDownloadState();

  return (
    <main className="bg-[#FFFFFF]">
      {/* 1. HERO SECTION */}
      <section
        aria-labelledby="how-it-works-hero-heading"
        className="bg-[#FFFFFF] pt-14 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28"
      >
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Copy & State-Aware Store CTAs */}
            <div className="lg:col-span-6 space-y-6 studpal-hero-settle">
              <h1
                id="how-it-works-hero-heading"
                className="font-display text-4xl sm:text-5xl lg:text-[52px] font-bold text-[#0B0B0F] leading-[1.06]"
              >
                Study Smarter. Learn Better. Achieve More.
              </h1>

              <p className="studpal-lead text-base sm:text-[17px] max-w-[44ch]">
                Discover how StudPal helps you organise your studies, manage your time, and prepare for academic success.
              </p>

              <div className="pt-2">
                <DownloadCtaGroup
                  size="lg"
                  ctaLocation="how_it_works_hero"
                  onCtaInteract={(platform, buttonText) =>
                    trackFeatureCtaClick({
                      featureName: `how_it_works_hero_${platform}`,
                      buttonText,
                      ctaLocation: 'how_it_works_hero',
                    })
                  }
                />
              </div>
            </div>

            {/* Right Single Refined Product Visual */}
            <div className="lg:col-span-6 studpal-hero-settle">
              <HeroLaptopPreview />
            </div>
          </div>
        </Container>
      </section>

      {/* 2. HOW IT WORKS — 4 SIMPLE STEPS */}
      <section
        aria-labelledby="getting-started-heading"
        className="bg-[#FFFFFF] py-16 sm:py-20 lg:py-24 border-t border-[#E8ECF4]"
      >
        <Container className="space-y-14">
          <Reveal className="max-w-2xl space-y-3">
            <h2
              id="getting-started-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0F] leading-[1.1]"
            >
              Getting Started is Easy
            </h2>
            <p className="studpal-lead text-base sm:text-[17px] max-w-[48ch]">
              Follow a few simple steps and begin your learning journey.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
            {GETTING_STARTED_STEPS.map((step, idx) => {
              const StepIcon = step.Icon;
              return (
                <Reveal
                  key={step.number}
                  delayMs={idx * 60}
                  className="group pt-6 border-t border-[#E8ECF4] hover:border-[#2D62FF]/35 transition-colors duration-200 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <StepIcon
                      className="w-5 h-5 text-[#2D62FF] stroke-[1.75] transition-transform duration-200 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                    <span className="studpal-index transition-colors duration-200 group-hover:text-[#2D62FF]">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-semibold text-[#0B0B0F]">
                    {step.title}
                  </h3>

                  <p className="text-sm text-[#525866] leading-[1.64]">
                    {step.number === '01' && androidResolved.isDownloadable
                      ? 'Install the StudPal mobile app on Android to bring your subjects, study plans, and notes into one calm workspace.'
                      : step.description}
                  </p>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 3. PRODUCT PREVIEW SECTION */}
      <section
        aria-labelledby="product-preview-heading"
        className="bg-[#F5F8FF]/55 py-16 sm:py-20 lg:py-24 border-t border-b border-[#E8ECF4]"
      >
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left: Authentic StudPal Dashboard Screenshot */}
            <Reveal className="lg:col-span-5 flex justify-center">
              <div className="w-[248px] sm:w-[272px] overflow-hidden rounded-2xl border border-[#E8ECF4] bg-[#FFFFFF] studpal-soft-shadow transition-transform duration-300 ease-out hover:-translate-y-1">
                <OptimizedPicture
                  src={dashboardScreenshot.src}
                  alt={dashboardScreenshot.alt}
                  width={dashboardScreenshot.width}
                  height={dashboardScreenshot.height}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto block select-none"
                />
              </div>
            </Reveal>

            {/* Right: Heading, Short Description & Concise Verified Feature List */}
            <Reveal delayMs={80} className="lg:col-span-7 space-y-8">
              <div className="space-y-4 max-w-xl">
                <h2
                  id="product-preview-heading"
                  className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0F] leading-[1.1]"
                >
                  Everything your study day needs, in one clear dashboard.
                </h2>
                <p className="studpal-lead text-base sm:text-[17px] max-w-[48ch]">
                  See your daily study sessions, upcoming deadlines, and overall progress at a glance so you can focus on learning with confidence.
                </p>
              </div>

              <ul className="divide-y divide-[#E8ECF4] border-t border-b border-[#E8ECF4]">
                {VERIFIED_DASHBOARD_FEATURES.map((feature) => (
                  <li key={feature.title} className="py-4 flex items-start gap-3.5">
                    <span
                      className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EBF0FF] text-[#2D62FF]"
                      aria-hidden="true"
                    >
                      <Check className="w-3 h-3 stroke-[2.25]" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-semibold text-[#0B0B0F]">
                        {feature.title}
                      </h3>
                      <p className="text-sm text-[#6B7280] leading-relaxed mt-0.5">
                        {feature.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 4. FINAL CTA SECTION */}
      <section
        aria-labelledby="how-it-works-final-cta-heading"
        className="bg-[#FFFFFF] py-20 sm:py-24 lg:py-28"
      >
        <Container size="narrow">
          <Reveal className="text-center space-y-5">
            <h2
              id="how-it-works-final-cta-heading"
              className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#0B0B0F] leading-[1.12]"
            >
              Your Journey to Smarter Studying Starts Here.
            </h2>

            <p className="text-base sm:text-lg text-[#6B7280] max-w-xl mx-auto leading-relaxed">
              Take control of your learning experience and make every study session count.
            </p>

            <div className="pt-3">
              <DownloadCtaGroup
                size="lg"
                align="center"
                ctaLocation="how_it_works_final"
                onCtaInteract={(platform, buttonText) =>
                  trackFeatureCtaClick({
                    featureName: `how_it_works_final_${platform}`,
                    buttonText,
                    ctaLocation: 'how_it_works_final',
                  })
                }
              />
            </div>
          </Reveal>
        </Container>
      </section>
    </main>
  );
}

export default HowItWorks;
