import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import {
  OFFICIAL_ASSETS,
  PAGE_SEO_REGISTRY,
  PageRouteId,
} from '../../config/site';
import { DownloadCtaGroup } from '../ui/DownloadCtaGroup';
import { Container } from '../ui/Container';
import { OptimizedPicture } from '../ui/OptimizedPicture';
import { Section } from '../ui/Section';
import { usePageSeo } from '../../utils/seo';

export interface PageFoundationLayoutProps {
  pageId: Exclude<PageRouteId, 'home'>;
  onOpenGetApp?: (source: string) => void;
  children?: React.ReactNode;
}

export function PageFoundationLayout({
  pageId,
  children,
}: PageFoundationLayoutProps) {
  usePageSeo(pageId);
  const metadata = PAGE_SEO_REGISTRY[pageId];

  return (
    <main className="bg-[#FFFFFF]">
      <Section tone="soft" spacing="default" className="border-b border-[#E8ECF4]">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0B0B0F] leading-[1.12]">
                {metadata.pageTitle}
              </h1>

              <p className="text-base sm:text-lg text-[#6B7280] leading-relaxed max-w-2xl">
                {metadata.summary}
              </p>

              <div className="pt-2">
                <DownloadCtaGroup
                  size="md"
                  ctaLocation={`${pageId}_page`}
                  secondaryAction={
                    <Link
                      to="/"
                      className="group inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#0B0B0F] hover:text-[#2D62FF] bg-[#FFFFFF] hover:bg-[#F5F8FF] border border-[#E8ECF4] hover:border-[#2D62FF]/45 studpal-btn-hover studpal-btn-hover-soft"
                    >
                      <ArrowLeft className="w-4 h-4 text-[#8F95A5] group-hover:text-[#2D62FF] transition-transform duration-150 group-hover:-translate-x-0.5" />
                      <span>Back to Home</span>
                    </Link>
                  }
                />
              </div>
            </div>

            <div className="lg:col-span-4 flex lg:justify-end">
              <div className="inline-flex items-center gap-4 p-4 rounded-2xl bg-[#FFFFFF] border border-[#E8ECF4] studpal-soft-shadow max-w-xs">
                <div className="w-14 h-14 rounded-xl bg-[#F5F8FF] border border-[#E8ECF4] p-1.5 flex items-center justify-center shrink-0">
                  <OptimizedPicture
                    src={OFFICIAL_ASSETS.myloMascot.src}
                    alt={OFFICIAL_ASSETS.myloMascot.alt}
                    width={OFFICIAL_ASSETS.myloMascot.width}
                    height={OFFICIAL_ASSETS.myloMascot.height}
                    sizes="56px"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#2D62FF]">
                    StudPal Mobile Experience
                  </p>
                  <p className="text-sm font-bold text-[#0B0B0F] mt-0.5">
                    Guided by Mylo
                  </p>
                  <p className="text-xs text-[#8F95A5] mt-0.5">
                    Personalised AI Study Support
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {children && (
        <Section tone="white" spacing="compact">
          <Container>{children}</Container>
        </Section>
      )}
    </main>
  );
}
