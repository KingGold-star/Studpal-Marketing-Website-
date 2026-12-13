import React from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { ValuePropositionSection } from '../components/home/ValuePropositionSection';
import { MyloShowcaseSection } from '../components/home/MyloShowcaseSection';
import { StudyToolsShowcaseSection } from '../components/home/StudyToolsShowcaseSection';
import { HowItWorksPreviewSection } from '../components/home/HowItWorksPreviewSection';
import { TestimonialsSection } from '../components/home/TestimonialsSection';
import { PricingPreviewSection } from '../components/home/PricingPreviewSection';
import { AndroidAvailabilitySection } from '../components/home/AndroidAvailabilitySection';
import { FinalCtaSection } from '../components/home/FinalCtaSection';
import { usePageSeo } from '../utils/seo';
import { useScrollDepthTracking } from '../analytics/pageTracking';

export interface HomeProps {
  onOpenGetApp?: (source: string) => void;
}

export function Home(_props: HomeProps) {
  usePageSeo('home');
  useScrollDepthTracking({ contentType: 'marketing_page', routeKey: '/' });

  return (
    <main id="top" className="bg-[#FFFFFF]">
      <HeroSection />
      <ValuePropositionSection />
      <div className="studpal-cv-auto">
        <MyloShowcaseSection />
      </div>
      <div className="studpal-cv-auto">
        <StudyToolsShowcaseSection />
      </div>
      <div className="studpal-cv-auto">
        <HowItWorksPreviewSection />
      </div>
      <div className="studpal-cv-auto">
        <TestimonialsSection />
      </div>
      <div className="studpal-cv-auto">
        <PricingPreviewSection />
      </div>
      <div className="studpal-cv-auto">
        <AndroidAvailabilitySection />
      </div>
      <div className="studpal-cv-auto">
        <FinalCtaSection />
      </div>
    </main>
  );
}

export default Home;
