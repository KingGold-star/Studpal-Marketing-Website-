import React from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { usePageSeo } from '../utils/seo';

export interface HomeProps {
  onOpenGetApp: (source: string) => void;
}

export function Home({ onOpenGetApp }: HomeProps) {
  usePageSeo('home');

  return (
    <main id="top" className="bg-[#FFFFFF]">
      <HeroSection onOpenGetApp={onOpenGetApp} />
    </main>
  );
}

export default Home;
