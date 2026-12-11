import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import {
  BRAND_IDENTITY,
  CONTACT_NAV_ITEM,
  DOWNLOAD_CONFIG,
  NAVIGATION_ITEMS,
  resolvePrimaryDownloadAction,
} from '../../config/site';
import { Button } from '../ui/Button';
import { Container } from '../ui/Container';
import { trackEvent } from '../../utils/analytics';

export interface HeaderProps {
  onOpenGetApp: (source: string) => void;
}

export function Header({ onOpenGetApp }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [comingSoonTriggered, setComingSoonTriggered] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleGetAppClick = (source: string) => {
    setMobileMenuOpen(false);
    const action = resolvePrimaryDownloadAction(DOWNLOAD_CONFIG.googlePlayUrl);
    trackEvent('header_get_app_click', { source, mode: action.mode });

    if (action.mode === 'external-link' && action.href) {
      window.location.assign(action.href);
      return;
    }

    setComingSoonTriggered(true);
    onOpenGetApp(source);
  };

  const hasDownloadUrl = resolvePrimaryDownloadAction(DOWNLOAD_CONFIG.googlePlayUrl).mode === 'external-link';

  return (
    <header
      className={[
        'sticky top-0 z-40 w-full transition-colors duration-150 studpal-glass-header',
        scrolled || mobileMenuOpen ? 'border-b border-[#E8ECF4]' : 'border-b border-transparent',
      ].join(' ')}
    >
      <Container>
        <div className="flex h-16 items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark → Home (/) */}
          <Link
            to="/"
            onClick={() => trackEvent('navigation_click', { route: '/' })}
            className="font-display text-[22px] font-bold tracking-[-0.035em] text-[#0B0B0F] hover:text-[#2D62FF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-md"
          >
            {BRAND_IDENTITY.name}
          </Link>

          {/* Zone 2: Primary route navigation links (StudPal wordmark links to Home) */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {[...NAVIGATION_ITEMS.filter((item) => item.id !== 'home'), CONTACT_NAV_ITEM].map((item) => (
              <NavLink
                key={item.id}
                to={item.path}
                onClick={() => trackEvent('navigation_click', { route: item.path })}
                className={({ isActive }) =>
                  [
                    'relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm',
                    isActive
                      ? 'text-[#2D62FF] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#2D62FF] after:rounded-full'
                      : 'text-[#6B7280] hover:text-[#0B0B0F]',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: 1 Primary CTA button (+ mobile toggle on small viewports) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleGetAppClick('header_cta')}
              title={!hasDownloadUrl ? 'Google Play download coming soon' : 'Get it on Google Play'}
              aria-label="Get it on Google Play"
              className="hidden sm:inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-lg bg-[#000000] hover:bg-[#18181B] text-[#FFFFFF] border border-[#0B0B0F] shadow-xs transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] focus-visible:ring-offset-2"
            >
              <svg
                className="w-5 h-5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3.61 1.814C3.224 2.22 3 2.852 3 3.67v16.66c0 .818.224 1.45.61 1.856l.098.094 9.333-9.333v-.194L3.708 1.72l-.098.094z"
                  fill="#4285F4"
                />
                <path
                  d="M16.152 15.166l-3.111-3.113v-.194l3.111-3.112.07.04 3.686 2.094c1.053.598 1.053 1.577 0 2.176l-3.686 2.094-.07.015z"
                  fill="#FBBC05"
                />
                <path
                  d="M16.222 15.151L13.041 11.97 3.61 21.401c.348.368.922.413 1.568.046l11.044-6.296z"
                  fill="#EA4335"
                />
                <path
                  d="M16.222 8.761L5.178 2.465C4.532 2.098 3.958 2.143 3.61 2.511l9.431 9.431 3.181-3.181z"
                  fill="#34A853"
                />
              </svg>
              <span className="flex flex-col items-start text-left leading-none">
                <span className="text-[8.5px] font-medium uppercase tracking-[0.06em] text-[#FFFFFF]/90">
                  GET IT ON
                </span>
                <span className="text-[14px] font-semibold tracking-tight text-[#FFFFFF] mt-0.5">
                  Google Play
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex md:hidden items-center justify-center w-10 h-10 rounded-xl text-[#0B0B0F] hover:bg-[#F5F8FF] border border-[#E8ECF4] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </Container>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="md:hidden bg-[#FFFFFF] border-b border-[#E8ECF4] shadow-lg"
        >
          <Container className="py-5">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {[...NAVIGATION_ITEMS.filter((item) => item.id !== 'home'), CONTACT_NAV_ITEM].map((item) => (
                <NavLink
                  key={item.id}
                  to={item.path}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    trackEvent('navigation_click', { route: item.path, source: 'mobile_drawer' });
                  }}
                  className={({ isActive }) =>
                    [
                      'flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium transition-colors',
                      isActive
                        ? 'bg-[#F5F8FF] text-[#2D62FF]'
                        : 'text-[#0B0B0F] hover:bg-[#F5F8FF]',
                    ].join(' ')
                  }
                >
                  <span>{item.label}</span>
                  <span aria-hidden="true" className="text-xs text-[#8F95A5]">→</span>
                </NavLink>
              ))}
            </nav>

            <div className="mt-4 pt-4 border-t border-[#E8ECF4]">
              <Button
                variant="primary"
                size="md"
                fullWidth
                onClick={() => handleGetAppClick('mobile_menu_cta')}
              >
                {!hasDownloadUrl && comingSoonTriggered ? 'Get the App · Coming Soon' : 'Get the App'}
              </Button>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
