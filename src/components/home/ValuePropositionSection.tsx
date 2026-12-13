import React from 'react';
import {
  BarChart3,
  Calendar,
  FileText,
  HelpCircle,
  Repeat,
  Sparkles,
} from 'lucide-react';
import { HOME_VALUE_PROPOSITION } from '../../config/homeData';
import { Container } from '../ui/Container';
import { Reveal } from '../ui/Reveal';
import { Section } from '../ui/Section';

const CAPABILITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'study-plans': Calendar,
  'mylo-ai-coach': Sparkles,
  'interactive-quizzes': HelpCircle,
  'spaced-repetition': Repeat,
  'structured-notes': FileText,
  'progress-timetable': BarChart3,
};

export function ValuePropositionSection() {
  return (
    <Section
      tone="soft"
      spacing="default"
      withTopBorder
      aria-labelledby="home-value-prop-heading"
    >
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Sticky Editorial Left Column */}
          <Reveal className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <h2
              id="home-value-prop-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0F] leading-[1.1]"
            >
              {HOME_VALUE_PROPOSITION.heading}
            </h2>
            <p className="studpal-lead text-base max-w-[38ch]">
              {HOME_VALUE_PROPOSITION.supportingText}
            </p>
          </Reveal>

          {/* Right Two-Column Hairline Capability Ledger */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-10">
            {HOME_VALUE_PROPOSITION.items.map((item, idx) => {
              const Icon = CAPABILITY_ICONS[item.id] || Calendar;
              return (
                <Reveal
                  key={item.id}
                  delayMs={Math.min(idx * 45, 225)}
                  className="group pt-6 border-t border-[#E8ECF4] hover:border-[#2D62FF]/35 transition-colors duration-200 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFFFFF] border border-[#E8ECF4] text-[#2D62FF] transition-colors duration-200 group-hover:border-[#2D62FF]/35 group-hover:bg-[#EBF0FF]/60"
                      aria-hidden="true"
                    >
                      <Icon className="w-5 h-5 stroke-[1.75]" />
                    </span>
                    <span className="studpal-index transition-colors duration-200 group-hover:text-[#2D62FF]">
                      {item.number}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-semibold text-[#0B0B0F]">
                    {item.title}
                  </h3>

                  <p className="text-sm sm:text-[15px] text-[#525866] leading-[1.62]">
                    {item.description}
                  </p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </Container>
    </Section>
  );
}
