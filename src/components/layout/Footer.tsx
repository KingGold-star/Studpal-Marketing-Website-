import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp, CheckCircle2 } from 'lucide-react';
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
import { trackEvent } from '../../utils/analytics';
import { DownloadCtaGroup } from '../ui/DownloadCtaGroup';
import { OptimizedPicture } from '../ui/OptimizedPicture';

export interface FooterProps {
  onOpenGetApp?: (source: string) => void;
}

export function Footer(_props: FooterProps) {
  const { openPreferences } = useCookieConsent();
  const [email, setEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState<'idle' | 'error' | 'subscribed'>('idle');
  const watermarkBoxRef = useRef<HTMLDivElement | null>(null);
  const watermarkTextRef = useRef<HTMLSpanElement | null>(null);
  const [isWatermarkHovered, setIsWatermarkHovered] = useState(false);

  const handleWatermarkMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const box = watermarkBoxRef.current;
    const text = watermarkTextRef.current;
    if (!box || !text) return;

    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const rect = box.getBoundingClientRect();
    const x = Math.min(Math.max(event.clientX - rect.left, 0), rect.width);
    const y = Math.min(Math.max(event.clientY - rect.top, 0), rect.height);

    const nx = (x / rect.width) * 2 - 1; // -1 to 1
    const ny = (y / rect.height) * 2 - 1; // -1 to 1

    // Subtle 3D tilt while preserving horizontal stretch and keeping edges inside footer borders
    const rotateY = nx * 8;
    const rotateX = -ny * 9;

    text.style.setProperty('--mx', `${x.toFixed(1)}px`);
    text.style.setProperty('--my', `${y.toFixed(1)}px`);
    text.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.06, 0.95, 1)`;
  };

  const handleWatermarkMouseEnter = () => {
    setIsWatermarkHovered(true);
  };

  const handleWatermarkMouseLeave = () => {
    setIsWatermarkHovered(false);
    const text = watermarkTextRef.current;
    if (text) {
      text.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1.14, 1, 1)';
    }
  };

  const handleBackToTop = () => {
    if (typeof window === 'undefined') return;
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  const handleNewsletterSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterState('error');
      return;
    }
    setNewsletterState('subscribed');
    setEmail('');
    trackEvent('newsletter_subscribe', { source: 'footer' });
  };

  const resourceLinks = NAVIGATION_ITEMS.filter((item) => item.id !== 'home');

  return (
    <footer
      className="bg-[#FFFFFF] pt-8 sm:pt-12 pb-0 px-2 sm:px-4 lg:px-6 studpal-cv-auto"
      aria-labelledby="footer-heading"
    >
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>

      <div
        className="mx-auto max-w-[1480px] rounded-t-[28px] sm:rounded-t-[36px] rounded-b-none border-t border-x border-b-0 border-[#E8ECF4] px-6 sm:px-10 lg:px-16 pt-8 sm:pt-10 pb-0 relative overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse 75% 48% at 50% 100%, rgba(45, 98, 255, 0.11) 0%, rgba(45, 98, 255, 0) 72%), linear-gradient(180deg, #F8FAFF 0%, #F4F7FF 100%)',
        }}
      >
        {/* Top Row: Brand Wordmark + Back to Top */}
        <div className="flex items-center justify-between gap-4 pb-7 border-b border-[#E8ECF4]">
          <Link
            to="/"
            onClick={() =>
              trackNavigationClick({
                navigationItem: 'StudPal Home',
                navigationLocation: 'footer_navigation',
                destinationPath: '/',
              })
            }
            className="inline-flex items-center gap-2 font-display text-[22px] font-bold tracking-[-0.035em] text-[#0B0B0F] hover:text-[#2D62FF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-md"
          >
            <span>{BRAND_IDENTITY.name}</span>
            <span className="h-2 w-2 rounded-full bg-[#2D62FF]" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={handleBackToTop}
            className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#525866] hover:text-[#0B0B0F] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-md px-2 py-1"
          >
            <ArrowUp
              className="w-3.5 h-3.5 text-[#8F95A5] group-hover:text-[#2D62FF] transition-transform duration-150 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
            <span>Back to Top</span>
          </button>
        </div>

        {/* Main Content Grid */}
        <div className="pt-10 sm:pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10">
          {/* Left Column: Mission, Mylo Companion & App Store CTAs */}
          <div className="lg:col-span-4 flex flex-col justify-between space-y-7">
            <div className="space-y-4">
              <p className="text-sm sm:text-[15px] text-[#525866] leading-[1.68] max-w-[42ch]">
                {BRAND_IDENTITY.name} gives every learner a structured study workspace—personalised timetables, {BRAND_IDENTITY.mascotName} AI explanations, interactive quizzes, and spaced repetition in one calm routine.
              </p>

              <div className="flex items-center gap-3.5 pt-1">
                <div className="w-11 h-11 rounded-xl bg-[#FFFFFF] border border-[#E8ECF4] flex items-center justify-center shrink-0 overflow-hidden p-1 shadow-2xs">
                  <OptimizedPicture
                    src={OFFICIAL_ASSETS.myloMascot.src}
                    alt={OFFICIAL_ASSETS.myloMascot.alt}
                    width={OFFICIAL_ASSETS.myloMascot.width}
                    height={OFFICIAL_ASSETS.myloMascot.height}
                    sizes="44px"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0B0B0F]">
                    Guided by {BRAND_IDENTITY.mascotName} AI Companion
                  </p>
                  <p className="text-xs text-[#6B7280] mt-0.5">
                    Available for iOS &amp; Android study workflows
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-1">
              <DownloadCtaGroup size="sm" ctaLocation="footer" />
            </div>
          </div>

          {/* Right Column: 4 Link Columns + Newsletter Pill */}
          <div className="lg:col-span-8 space-y-10">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
              {/* Resources */}
              <div className="space-y-3.5">
                <h3 className="text-xs font-semibold text-[#0B0B0F] tracking-[0.01em]">
                  Resources
                </h3>
                <ul className="space-y-2.5 text-sm">
                  {resourceLinks.map((item) => (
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

              {/* Product Experience */}
              <div className="space-y-3.5">
                <h3 className="text-xs font-semibold text-[#0B0B0F] tracking-[0.01em]">
                  Capabilities
                </h3>
                <ul className="space-y-2.5 text-sm text-[#6B7280]">
                  {PRODUCT_CAPABILITIES.slice(0, 4).map((capability) => (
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

              {/* Contact & Preferences */}
              <div className="space-y-3.5">
                <h3 className="text-xs font-semibold text-[#0B0B0F] tracking-[0.01em]">
                  Support
                </h3>
                <ul className="space-y-2.5 text-sm">
                  <li>
                    <Link
                      to={CONTACT_NAV_ITEM.path}
                      onClick={() =>
                        trackNavigationClick({
                          navigationItem: CONTACT_NAV_ITEM.label,
                          navigationLocation: 'footer_navigation',
                          destinationPath: CONTACT_NAV_ITEM.path,
                        })
                      }
                      className="inline-block text-[#6B7280] hover:text-[#2D62FF] hover:translate-x-0.5 transition-[color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
                    >
                      {CONTACT_NAV_ITEM.label}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/faq"
                      onClick={() =>
                        trackNavigationClick({
                          navigationItem: 'Help & FAQs',
                          navigationLocation: 'footer_navigation',
                          destinationPath: '/faq',
                        })
                      }
                      className="inline-block text-[#6B7280] hover:text-[#2D62FF] hover:translate-x-0.5 transition-[color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
                    >
                      Help &amp; FAQs
                    </Link>
                  </li>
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

              {/* Legal */}
              <div className="space-y-3.5">
                <h3 className="text-xs font-semibold text-[#0B0B0F] tracking-[0.01em]">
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
                </ul>
              </div>
            </div>

            {/* Newsletter Pill Signup */}
            <div className="space-y-3 max-w-md">
              <div className="space-y-1">
                <h3 className="text-xs font-semibold text-[#0B0B0F] tracking-[0.01em]">
                  Newsletter
                </h3>
                <p className="text-xs sm:text-[13px] text-[#6B7280] leading-relaxed">
                  Receive study tips, product updates, and early access announcements.
                </p>
              </div>

              <form onSubmit={handleNewsletterSubmit} noValidate>
                <div className="flex items-center gap-2 rounded-full bg-[#FFFFFF] border border-[#E8ECF4] p-1.5 pl-4 shadow-[0_6px_24px_-12px_rgba(11,11,15,0.08)] focus-within:border-[#2D62FF]/50 focus-within:ring-2 focus-within:ring-[#2D62FF]/15 transition-[border-color,box-shadow] duration-150">
                  <span
                    aria-hidden="true"
                    className="text-sm font-medium text-[#8F95A5] select-none"
                  >
                    @
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (newsletterState !== 'idle') setNewsletterState('idle');
                    }}
                    placeholder="Enter your email..."
                    aria-label="Email address for StudPal newsletter"
                    className="w-full min-w-0 bg-transparent text-sm text-[#0B0B0F] placeholder:text-[#8F95A5] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe to newsletter"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0B0B0F] hover:bg-[#2D62FF] text-[#FFFFFF] shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]"
                  >
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {newsletterState === 'error' && (
                  <p className="mt-2 text-xs text-red-600" role="alert">
                    Please enter a valid email address.
                  </p>
                )}
                {newsletterState === 'subscribed' && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#2D62FF]" role="status">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Thanks—you’re on the list for StudPal updates.</span>
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* Oversized 3D Interactive Gradient Wordmark flush with bottom edge */}
        <div
          ref={watermarkBoxRef}
          aria-hidden="true"
          onMouseEnter={handleWatermarkMouseEnter}
          onMouseMove={handleWatermarkMouseMove}
          onMouseLeave={handleWatermarkMouseLeave}
          className="mt-10 sm:mt-14 px-2 sm:px-4 pb-0 -mb-[0.06em] flex justify-center overflow-hidden select-none cursor-default"
        >
          <span
            ref={watermarkTextRef}
            className="font-display font-bold tracking-[0.04em] leading-[0.76] text-[clamp(4.5rem,19.5vw,18.75rem)] origin-center whitespace-nowrap text-transparent bg-clip-text will-change-transform transition-[transform,filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1.14, 1, 1)',
              backgroundImage: isWatermarkHovered
                ? 'radial-gradient(circle 320px at var(--mx, 50%) var(--my, 50%), rgba(45, 98, 255, 0.85) 0%, rgba(96, 140, 255, 0.45) 42%, rgba(45, 98, 255, 0.16) 80%), linear-gradient(180deg, rgba(45, 98, 255, 0.34) 0%, rgba(45, 98, 255, 0.08) 100%)'
                : 'linear-gradient(180deg, rgba(45, 98, 255, 0.22) 0%, rgba(45, 98, 255, 0.05) 100%)',
              filter: isWatermarkHovered
                ? 'drop-shadow(0 14px 28px rgba(45, 98, 255, 0.18))'
                : 'none',
            }}
          >
            {BRAND_IDENTITY.name}
          </span>
        </div>
      </div>
    </footer>
  );
}
