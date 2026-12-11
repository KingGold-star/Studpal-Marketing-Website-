import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { HOME_WHY_STUDPAL } from '../../config/homeData';
import { Container } from '../ui/Container';
import { Section } from '../ui/Section';

export function WhyStudPalSection() {
  return (
    <Section
      tone="soft"
      spacing="default"
      withTopBorder
      aria-labelledby="home-why-studpal-heading"
    >
      <Container className="space-y-14">
        {/* Top Split: Unified StudPal Advantage vs Fragmented Workflow */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="studpal-kicker">
              {HOME_WHY_STUDPAL.eyebrow}
            </p>
            <h2
              id="home-why-studpal-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0F] leading-[1.1]"
            >
              {HOME_WHY_STUDPAL.heading}
            </h2>
            <p className="studpal-lead text-base max-w-[44ch]">
              {HOME_WHY_STUDPAL.description}
            </p>
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-[#FFFFFF] border border-[#E8ECF4] divide-y divide-[#E8ECF4] studpal-soft-shadow overflow-hidden">
            {HOME_WHY_STUDPAL.comparisons.map((row) => (
              <div
                key={row.unified}
                className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 items-start"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[#8F95A5]">
                    Before StudPal
                  </p>
                  <p className="text-sm text-[#525866] leading-[1.6]">
                    {row.fragmented}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#2D62FF]">
                    With StudPal
                  </p>
                  <p className="text-sm font-semibold text-[#0B0B0F] leading-[1.6]">
                    {row.unified}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Split: Parent & Guardian Clarity + Verified Trust & Privacy Principles */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Parent & Guardian Confidence */}
          <div className="lg:col-span-6 rounded-3xl bg-[#FFFFFF] border border-[#E8ECF4] p-7 sm:p-9 space-y-5 studpal-soft-shadow">
            <p className="studpal-kicker">
              {HOME_WHY_STUDPAL.parentSection.eyebrow}
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B0B0F] leading-snug">
              {HOME_WHY_STUDPAL.parentSection.heading}
            </h3>
            <p className="text-sm sm:text-[15px] text-[#525866] leading-[1.66] max-w-[48ch]">
              {HOME_WHY_STUDPAL.parentSection.description}
            </p>
            <ul className="space-y-3 pt-1">
              {HOME_WHY_STUDPAL.parentSection.points.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <span
                    className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EBF0FF] text-[#2D62FF]"
                    aria-hidden="true"
                  >
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </span>
                  <span className="text-sm text-[#0B0B0F] leading-snug">
                    {point}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Honest Product & Privacy Transparency */}
          <div className="lg:col-span-6 rounded-3xl bg-[#FFFFFF] border border-[#E8ECF4] p-7 sm:p-9 flex flex-col justify-between space-y-6 studpal-soft-shadow">
            <div className="space-y-5">
              <div className="flex items-center gap-2.5 studpal-kicker">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Transparency &amp; Privacy</span>
              </div>

              <div className="divide-y divide-[#E8ECF4] border-t border-b border-[#E8ECF4]">
                {HOME_WHY_STUDPAL.trustPrinciples.map((principle) => (
                  <div key={principle.id} className="py-4 space-y-1">
                    <h4 className="text-sm sm:text-base font-semibold text-[#0B0B0F]">
                      {principle.title}
                    </h4>
                    <p className="text-sm text-[#6B7280] leading-relaxed">
                      {principle.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm font-medium text-[#2D62FF]">
              <Link
                to="/privacy-policy"
                className="inline-flex items-center gap-1 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
              >
                <span>Privacy Policy</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/faq"
                className="inline-flex items-center gap-1 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
              >
                <span>Read FAQ</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
              >
                <span>Contact Support</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
