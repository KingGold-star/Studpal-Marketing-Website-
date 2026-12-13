import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { OFFICIAL_ASSETS, PAGE_SEO_REGISTRY } from '../config/site';
import { Container } from '../components/ui/Container';
import { OptimizedPicture } from '../components/ui/OptimizedPicture';
import { Section } from '../components/ui/Section';
import { usePageSeo } from '../utils/seo';

export function NotFound() {
  usePageSeo('not-found');
  const metadata = PAGE_SEO_REGISTRY['not-found'];

  return (
    <main className="bg-[#FFFFFF]">
      <Section tone="soft" spacing="hero">
        <Container size="narrow">
          <div className="rounded-3xl bg-[#FFFFFF] border border-[#E8ECF4] p-8 sm:p-12 text-center space-y-6 studpal-soft-shadow">
            <div className="mx-auto w-24 h-24 flex items-center justify-center">
              <OptimizedPicture
                src={OFFICIAL_ASSETS.myloMascot.src}
                alt={OFFICIAL_ASSETS.myloMascot.alt}
                width={OFFICIAL_ASSETS.myloMascot.width}
                height={OFFICIAL_ASSETS.myloMascot.height}
                sizes="96px"
                loading="eager"
                decoding="async"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl font-bold text-[#0B0B0F]">
                {metadata.pageTitle}
              </h1>
              <p className="text-sm sm:text-base text-[#6B7280] max-w-md mx-auto leading-relaxed">
                {metadata.summary}
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/"
                className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#2D62FF] hover:bg-[#1E50E8] studpal-primary-shadow studpal-btn-hover studpal-btn-hover-primary"
              >
                <ArrowLeft className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
                <span>Return to Homepage</span>
              </Link>
              <Link
                to="/how-it-works"
                className="inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-semibold text-[#0B0B0F] hover:text-[#2D62FF] bg-[#F5F8FF] border border-[#E8ECF4] hover:border-[#2D62FF]/45 hover:bg-[#EBF0FF] studpal-btn-hover studpal-btn-hover-soft"
              >
                See How It Works
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </main>
  );
}

export default NotFound;
