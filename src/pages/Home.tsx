import React from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { ValuePropositionSection } from '../components/home/ValuePropositionSection';
import { MyloShowcaseSection } from '../components/home/MyloShowcaseSection';
import { StudyToolsShowcaseSection } from '../components/home/StudyToolsShowcaseSection';
import { HowItWorksPreviewSection } from '../components/home/HowItWorksPreviewSection';
import { WhyStudPalSection } from '../components/home/WhyStudPalSection';
import { PricingPreviewSection } from '../components/home/PricingPreviewSection';
import { BlogPreviewSection } from '../components/home/BlogPreviewSection';
import { FinalCtaSection } from '../components/home/FinalCtaSection';
import { usePageSeo } from '../utils/seo';

export interface HomeProps {
  onOpenGetApp: (source: string) => void;
}

export function Home({ onOpenGetApp }: HomeProps) {
  usePageSeo('home');

  return (
    <main id="top" className="bg-[#FFFFFF]">
      <HeroSection onOpenGetApp={onOpenGetApp} />
      <ValuePropositionSection />
      <MyloShowcaseSection />
      <StudyToolsShowcaseSection />
      <HowItWorksPreviewSection />
      <WhyStudPalSection />
      <PricingPreviewSection onOpenGetApp={onOpenGetApp} />
      <BlogPreviewSection />
      <FinalCtaSection onOpenGetApp={onOpenGetApp} />
    </main>
  );
}

export default Home;
