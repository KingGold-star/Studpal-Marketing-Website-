import React from 'react';
import { Check, Minus, ArrowRight } from 'lucide-react';
import {
  DOWNLOAD_CONFIG,
  PAGE_SEO_REGISTRY,
  resolvePrimaryDownloadAction,
} from '../config/site';
import { Button } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { Section } from '../components/ui/Section';
import { usePageSeo } from '../utils/seo';

export interface PricingProps {
  onOpenGetApp: (source: string) => void;
}

export function Pricing({ onOpenGetApp }: PricingProps) {
  usePageSeo('pricing');
  const metadata = PAGE_SEO_REGISTRY.pricing;

  const handlePrimaryAction = (source: string) => {
    const action = resolvePrimaryDownloadAction(DOWNLOAD_CONFIG.googlePlayUrl);
    if (action.mode === 'external-link' && action.href) {
      window.location.assign(action.href);
      return;
    }
    onOpenGetApp(source);
  };

  const comparisonRows = [
    {
      capability: 'Personalised daily study plan dashboard',
      core: true,
      complete: true,
    },
    {
      capability: 'Subject organisation (Mathematics, Economics, CS & more)',
      core: true,
      complete: true,
    },
    {
      capability: 'Calendar & Timetable scheduling views',
      core: true,
      complete: true,
    },
    {
      capability: 'Date-specific Exam, Deadline & Session planning',
      core: true,
      complete: true,
    },
    {
      capability: 'Structured study notes and notetaking',
      core: true,
      complete: true,
    },
    {
      capability: 'Mylo AI study companion (text & voice topic explanations)',
      core: false,
      complete: true,
    },
    {
      capability: 'Interactive practice quizzes with instant answer verification',
      core: false,
      complete: true,
    },
    {
      capability: 'Spaced repetition flashcard reinforcement & Total XP tracking',
      core: false,
      complete: true,
    },
  ];

  return (
    <main className="bg-[#FFFFFF]">
      {/* STRUCTURED CAPABILITY COMPARISON TABLE ARCHITECTURE */}
      <Section tone="white" spacing="default">
        <Container className="space-y-14">
          {/* Centered Header */}
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#2D62FF]">
              {metadata.eyebrow}
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#0B0B0F]">
              {metadata.pageTitle}
            </h1>
            <p className="text-base sm:text-lg text-[#6B7280] leading-relaxed">
              {metadata.summary}
            </p>
          </div>

          {/* Full-Width Structured Comparison Table */}
          <div className="overflow-x-auto rounded-3xl border border-[#E8ECF4] studpal-soft-shadow">
            <table className="w-full text-left border-collapse bg-[#FFFFFF]">
              <thead>
                <tr className="border-b border-[#E8ECF4] bg-[#F5F8FF]">
                  <th className="p-6 sm:p-8 w-1/2 align-bottom">
                    <p className="text-xs font-semibold tracking-[0.14em] text-[#2D62FF] uppercase">
                      Capability Matrix
                    </p>
                    <p className="text-lg font-bold text-[#0B0B0F] mt-1">
                      Compare StudPal experiences
                    </p>
                  </th>
                  <th className="p-6 sm:p-8 w-1/4 align-top border-l border-[#E8ECF4]">
                    <p className="text-xs font-semibold text-[#8F95A5]">
                      Foundation
                    </p>
                    <p className="text-xl font-bold text-[#0B0B0F] mt-1">
                      Core Planner
                    </p>
                    <p className="text-xs text-[#6B7280] font-normal mt-1">
                      Daily study planning, timetable views & notes.
                    </p>
                    <div className="mt-4">
                      <Button
                        variant="secondary"
                        size="sm"
                        fullWidth
                        onClick={() => handlePrimaryAction('pricing_core_cta')}
                      >
                        Get Launch Access
                      </Button>
                    </div>
                  </th>
                  <th className="p-6 sm:p-8 w-1/4 align-top border-l border-[#E8ECF4] bg-[#FFFFFF]">
                    <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#2D62FF] text-white text-[11px] font-bold">
                      Recommended
                    </span>
                    <p className="text-xl font-bold text-[#0B0B0F] mt-1.5">
                      StudPal + Mylo AI
                    </p>
                    <p className="text-xs text-[#6B7280] font-normal mt-1">
                      Complete study planner, Mylo AI coach, quizzes & flashcards.
                    </p>
                    <div className="mt-4">
                      <Button
                        variant="primary"
                        size="sm"
                        fullWidth
                        rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                        onClick={() => handlePrimaryAction('pricing_complete_cta')}
                      >
                        Get StudPal
                      </Button>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8ECF4]">
                {comparisonRows.map((row) => (
                  <tr key={row.capability} className="hover:bg-[#F5F8FF]/50 transition-colors">
                    <td className="py-4 px-6 sm:px-8 text-sm font-medium text-[#0B0B0F]">
                      {row.capability}
                    </td>
                    <td className="py-4 px-6 sm:px-8 border-l border-[#E8ECF4] text-center">
                      {row.core ? (
                        <span className="inline-flex w-6 h-6 rounded-full bg-[#F5F8FF] text-[#2D62FF] items-center justify-center">
                          <Check className="w-4 h-4" />
                        </span>
                      ) : (
                        <span className="inline-flex text-[#8F95A5]">
                          <Minus className="w-4 h-4" />
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 sm:px-8 border-l border-[#E8ECF4] text-center bg-[#F5F8FF]/30">
                      {row.complete && (
                        <span className="inline-flex w-6 h-6 rounded-full bg-[#2D62FF] text-white items-center justify-center">
                          <Check className="w-4 h-4" />
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </Section>
    </main>
  );
}

export default Pricing;
