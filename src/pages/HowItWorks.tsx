import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Compass,
  Sparkles,
  BarChart3,
  CheckCircle2,
} from 'lucide-react';
import {
  DOWNLOAD_CONFIG,
  resolvePrimaryDownloadAction,
} from '../config/site';
import { HOW_IT_WORKS_CONTENT } from '../config/howItWorksData';
import { Button } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { Section } from '../components/ui/Section';
import { usePageSeo } from '../utils/seo';
import { trackEvent } from '../utils/analytics';

export interface HowItWorksProps {
  onOpenGetApp: (source: string) => void;
}

export function HowItWorks({ onOpenGetApp }: HowItWorksProps) {
  usePageSeo('how-it-works');
  const navigate = useNavigate();
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);

  const { hero, steps, finalCta } = HOW_IT_WORKS_CONTENT;

  const handleGetStudPalClick = (source: string) => {
    const action = resolvePrimaryDownloadAction(DOWNLOAD_CONFIG.googlePlayUrl);
    trackEvent('how_it_works_get_studpal_click', { source, mode: action.mode });

    if (action.mode === 'external-link' && action.href) {
      window.location.assign(action.href);
      return;
    }

    onOpenGetApp(source);
  };

  const scrollToStep = (stepId: string, index: number) => {
    setActiveStepIndex(index);
    trackEvent('how_it_works_step_jump', { stepId, stepNumber: index + 1 });
    const el = document.getElementById(stepId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const stepIcons = [Compass, Calendar, Sparkles, CheckCircle2, BarChart3];

  return (
    <main className="bg-[#FFFFFF]">
      {/* 1. SPLIT JOURNEY HERO WITH MYLO CHARACTER & FLOATING MILESTONE STAGE */}
      <section
        aria-labelledby="how-it-works-hero-headline"
        className="relative overflow-hidden bg-[#FFFFFF] pt-12 pb-16 sm:pt-16 sm:pb-20 border-b border-[#E8ECF4]"
      >
        <Container className="relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left 6/12: Journey Narrative Intro */}
            <div className="lg:col-span-6 space-y-6 animate-studpal-fade-up">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#2D62FF]">
                {hero.eyebrow}
              </p>

              <h1
                id="how-it-works-hero-headline"
                className="text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight text-[#0B0B0F] leading-[1.08]"
              >
                {hero.headline}
              </h1>

              <p className="text-base sm:text-lg text-[#6B7280] leading-relaxed max-w-xl">
                {hero.supportingText}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <Button
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  onClick={() => handleGetStudPalClick('how_it_works_hero_cta')}
                >
                  {hero.primaryCta}
                </Button>

                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => scrollToStep(steps[0].id, 0)}
                >
                  {hero.secondaryCta}
                </Button>
              </div>
            </div>

            {/* Right 6/12: Mylo Mascot + Floating Journey Milestone Cards */}
            <div className="lg:col-span-6">
              <div className="relative rounded-[32px] bg-[#F5F8FF] border border-[#E8ECF4] p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-8 studpal-soft-shadow">
                <div className="w-36 sm:w-44 shrink-0 animate-studpal-mylo-float">
                  <img
                    src={hero.mascot.src}
                    alt={hero.mascot.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-auto object-contain drop-shadow-[0_16px_28px_rgba(45,98,255,0.18)]"
                  />
                </div>

                <div className="w-full space-y-3">
                  {hero.floatingBadges.map((badge, idx) => (
                    <div
                      key={badge.label}
                      className="rounded-2xl bg-[#FFFFFF] border border-[#E8ECF4] p-4 flex items-center gap-3.5 studpal-soft-shadow"
                    >
                      <span className="w-7 h-7 rounded-lg bg-[#F5F8FF] border border-[#E8ECF4] text-xs font-bold text-[#2D62FF] tabular-nums flex items-center justify-center shrink-0">
                        0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#0B0B0F] truncate">
                          {badge.title}
                        </p>
                        <p className="text-[11px] text-[#6B7280] truncate">
                          {badge.label}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. STICKY 2-PANE SEQUENTIAL JOURNEY WORKSPACE (Cohesive structure across all 5 steps) */}
      <Section tone="soft" spacing="default">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left 4/12: Sticky Vertical 5-Step Storyboard Navigator */}
            <aside
              aria-label="5-step learning journey navigation"
              className="lg:col-span-4 lg:sticky lg:top-24 space-y-6"
            >
              <div className="rounded-3xl bg-[#FFFFFF] border border-[#E8ECF4] p-6 space-y-5 studpal-soft-shadow">
                <div className="space-y-1 border-b border-[#E8ECF4] pb-4">
                  <p className="text-xs font-semibold tracking-[0.14em] text-[#2D62FF]">
                    STEP-BY-STEP FLOW
                  </p>
                  <h2 className="text-lg font-bold text-[#0B0B0F]">
                    Your 5-stage study workflow
                  </h2>
                </div>

                <nav className="space-y-2">
                  {steps.map((step, index) => {
                    const isActive = activeStepIndex === index;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => scrollToStep(step.id, index)}
                        className={[
                          'w-full flex items-center gap-3.5 p-3.5 rounded-2xl border text-left transition-all cursor-pointer',
                          isActive
                            ? 'bg-[#2D62FF] border-[#2D62FF] text-white shadow-xs'
                            : 'bg-[#F5F8FF] border-[#E8ECF4] text-[#0B0B0F] hover:border-[#2D62FF]/40',
                        ].join(' ')}
                      >
                        <span
                          className={[
                            'w-7 h-7 rounded-lg text-xs font-bold tabular-nums flex items-center justify-center shrink-0',
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-[#FFFFFF] text-[#2D62FF] border border-[#E8ECF4]',
                          ].join(' ')}
                        >
                          {step.stepNumber}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={[
                              'text-[10px] font-semibold uppercase tracking-wider',
                              isActive ? 'text-white/80' : 'text-[#8F95A5]',
                            ].join(' ')}
                          >
                            Step {step.stepNumber}
                          </p>
                          <p className="text-xs sm:text-sm font-bold truncate">
                            {step.headline}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </aside>

            {/* Right 8/12: Cohesive Vertical Stream of 5 Uniform Step Cards */}
            <div className="lg:col-span-8 space-y-8">
              {steps.map((step, index) => {
                const StepIcon = stepIcons[index % stepIcons.length];
                return (
                  <article
                    key={step.id}
                    id={step.id}
                    onMouseEnter={() => setActiveStepIndex(index)}
                    className="scroll-mt-24 rounded-[32px] bg-[#FFFFFF] border border-[#E8ECF4] p-7 sm:p-10 space-y-8 studpal-soft-shadow"
                  >
                    {/* Step Card Header */}
                    <div className="flex items-start justify-between gap-4 border-b border-[#E8ECF4] pb-6">
                      <div className="space-y-2.5 max-w-xl">
                        <div className="inline-flex items-center gap-2.5">
                          <span className="px-2.5 py-1 rounded-lg bg-[#2D62FF] text-white text-xs font-bold tabular-nums">
                            STEP {step.stepNumber}
                          </span>
                          <span className="text-xs font-semibold tracking-[0.12em] text-[#2D62FF]">
                            {step.eyebrow}
                          </span>
                        </div>

                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0B0F]">
                          {step.headline}
                        </h2>

                        <p className="text-sm sm:text-base text-[#6B7280] leading-relaxed">
                          {step.description}
                        </p>
                      </div>

                      <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-[#F5F8FF] border border-[#E8ECF4] items-center justify-center text-[#2D62FF] shrink-0">
                        <StepIcon className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Cohesive 2-Column Highlight Grid inside every step card */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {step.highlights.map((item) => (
                        <div
                          key={item.title}
                          className="rounded-2xl bg-[#F5F8FF] border border-[#E8ECF4] p-5 space-y-1.5"
                        >
                          <div className="flex items-center gap-2 text-[#2D62FF]">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <h3 className="text-sm sm:text-base font-bold text-[#0B0B0F]">
                              {item.title}
                            </h3>
                          </div>
                          <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </Container>
      </Section>

      {/* 3. FINAL CTA SECTION */}
      <Section tone="white" spacing="default" withTopBorder>
        <Container size="narrow">
          <div className="rounded-[32px] bg-[#F5F8FF] border border-[#E8ECF4] p-8 sm:p-14 text-center space-y-6 studpal-soft-shadow">
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#0B0B0F] leading-[1.12]">
              {finalCta.headline}
            </h2>

            <p className="text-base sm:text-lg text-[#6B7280] max-w-xl mx-auto leading-relaxed">
              {finalCta.supportingText}
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3.5">
              <Button
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => handleGetStudPalClick('how_it_works_final_cta')}
              >
                {finalCta.primaryCta}
              </Button>

              <Button
                variant="secondary"
                size="lg"
                onClick={() => {
                  trackEvent('how_it_works_explore_blog_click');
                  navigate('/blog');
                }}
              >
                {finalCta.secondaryCta}
              </Button>
            </div>
          </div>
        </Container>
      </Section>
    </main>
  );
}

export default HowItWorks;
