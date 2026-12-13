import React from 'react';
import { Link } from 'react-router-dom';
import {
  BRAND_IDENTITY,
  CONTACT_NAV_ITEM,
  LEGAL_NAV_ITEMS,
  NAVIGATION_ITEMS,
  OFFICIAL_ASSETS,
  PRODUCT_CAPABILITIES,
} from '../../config/site';
import { useCookieConsent } from '../../utils/cookieConsent';
import { trackNavigationClick } from '../../analytics/events';
import { DownloadCtaGroup } from '../ui/DownloadCtaGroup';
import { Container } from '../ui/Container';
import { OptimizedPicture } from '../ui/OptimizedPicture';

export interface FooterProps {
  onOpenGetApp?: (source: string) => void;
}

export function Footer(_props: FooterProps) {
  const currentYear = new Date().getFullYear();
  const { openPreferences } = useCookieConsent();

  return (
    <footer
      className="bg-[#FFFFFF] border-t border-[#E8ECF4] studpal-cv-auto"
      aria-labelledby="footer-heading"
    >
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>

      <Container className="py-14 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column with official Mylo companion reference */}
          <div className="lg:col-span-4 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <Link
                to="/"
                onClick={() =>
                  trackNavigationClick({
                    navigationItem: 'StudPal Home',
                    navigationLocation: 'footer_navigation',
                    destinationPath: '/',
                  })
                }
                className="inline-block font-display text-2xl font-bold tracking-[-0.035em] text-[#0B0B0F] hover:text-[#2D62FF] transition-colors"
              >
                {BRAND_IDENTITY.name}
              </Link>

              <p className="text-sm sm:text-[15px] text-[#525866] leading-[1.64] max-w-[40ch]">
                Personalised study planning and AI study companion application designed to help students organise their studies, learn more effectively, and achieve their academic goals.
              </p>
            </div>

            <div className="group flex items-center gap-4 p-4 rounded-2xl bg-[#F5F8FF] border border-[#E8ECF4] hover:border-[#2D62FF]/25 transition-colors duration-200 max-w-md">
              <div className="w-12 h-12 rounded-xl bg-white border border-[#E8ECF4] flex items-center justify-center shrink-0 overflow-hidden p-1 transition-transform duration-200 group-hover:scale-[1.03]">
                <OptimizedPicture
                  src={OFFICIAL_ASSETS.myloMascot.src}
                  alt={OFFICIAL_ASSETS.myloMascot.alt}
                  width={OFFICIAL_ASSETS.myloMascot.width}
                  height={OFFICIAL_ASSETS.myloMascot.height}
                  sizes="48px"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0B0B0F]">
                  Meet {BRAND_IDENTITY.mascotName}, your AI study companion
                </p>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Guided academic explanations, scheduling, and revision support.
                </p>
              </div>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="sm:col-span-6 lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold tracking-wider text-[#0B0B0F]">
              Website Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[...NAVIGATION_ITEMS, CONTACT_NAV_ITEM].map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.path}
                    onClick={() =>
                      trackNavigationClick({
                        navigationItem: item.label,
                        navigationLocation: 'footer_navigation',
                        destinationPath: item.path,
                      })
                    }
                    className="inline-block text-[#6B7280] hover:text-[#2D62FF] hover:translate-x-0.5 transition-[color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Product Capabilities Column */}
          <div className="sm:col-span-6 lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold tracking-wider text-[#0B0B0F]">
              Product Experience
            </h3>
            <ul className="space-y-2.5 text-sm text-[#6B7280]">
              {PRODUCT_CAPABILITIES.slice(0, 6).map((capability) => (
                <li key={capability.id}>
                  <Link
                    to="/how-it-works"
                    onClick={() =>
                      trackNavigationClick({
                        navigationItem: capability.title,
                        navigationLocation: 'footer_product',
                        destinationPath: '/how-it-works',
                      })
                    }
                    className="inline-block hover:text-[#2D62FF] hover:translate-x-0.5 transition-[color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
                  >
                    {capability.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Section Column */}
          <div className="sm:col-span-6 lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold tracking-wider text-[#0B0B0F]">
              Legal
            </h3>
            <ul className="space-y-2.5 text-sm">
              {LEGAL_NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.path}
                    onClick={() =>
                      trackNavigationClick({
                        navigationItem: item.label,
                        navigationLocation: 'footer_legal',
                        destinationPath: item.path,
                      })
                    }
                    className="inline-block text-[#6B7280] hover:text-[#2D62FF] hover:translate-x-0.5 transition-[color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={openPreferences}
                  className="inline-block text-[#6B7280] hover:text-[#2D62FF] hover:translate-x-0.5 transition-[color,transform] duration-150 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
                >
                  Cookie Settings
                </button>
              </li>
            </ul>
          </div>

          {/* Mobile App CTA Column */}
          <div className="sm:col-span-6 lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold tracking-wider text-[#0B0B0F]">
              Mobile Application
            </h3>
            <p className="text-sm text-[#6B7280] leading-relaxed">
              Organise your syllabus, timetable, quizzes, and spaced repetition flashcards in one place.
            </p>
            <DownloadCtaGroup size="sm" ctaLocation="footer" />
          </div>
        </div>

        {/* Bottom Copyright & Brand Bar */}
        <div className="mt-12 pt-8 border-t border-[#E8ECF4] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B7280]">
          <p>
            © {currentYear} {BRAND_IDENTITY.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-3 text-[#6B7280]">
            <span>iOS & Android Mobile Experience</span>
            <span aria-hidden="true">·</span>
            <span>Featuring {BRAND_IDENTITY.mascotName} AI Companion</span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
