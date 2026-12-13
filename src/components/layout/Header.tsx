import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import {
  BRAND_IDENTITY,
  CONTACT_NAV_ITEM,
  NAVIGATION_ITEMS,
} from '../../config/site';
import { AndroidDownloadButton } from '../ui/AndroidDownloadButton';
import { AppStoreButton } from '../ui/AppStoreButton';
import { DownloadCtaGroup } from '../ui/DownloadCtaGroup';
import { Container } from '../ui/Container';
import { trackNavigationClick } from '../../analytics/events';

export interface HeaderProps {
  onOpenGetApp?: (source: string) => void;
}

export function Header(_props: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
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

  return (
    <header
      className={[
        'sticky top-0 z-40 w-full transition-colors duration-150 studpal-glass-header',
        scrolled || mobileMenuOpen ? 'border-b border-[#E8ECF4]' : 'border-b border-transparent',
      ].join(' ')}
    >
      <Container>
        <div className="flex h-16 items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand Wordmark → Home (/) */}
          <Link
            to="/"
            onClick={() =>
              trackNavigationClick({
                navigationItem: 'StudPal Home',
                navigationLocation: 'header_brand',
                destinationPath: '/',
              })
            }
            className="font-display text-[22px] font-bold tracking-[-0.035em] text-[#0B0B0F] hover:text-[#2D62FF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-md"
          >
            {BRAND_IDENTITY.name}
          </Link>

          {/* Zone 2: Primary route navigation links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-4 lg:gap-7">
            {[...NAVIGATION_ITEMS.filter((item) => item.id !== 'home'), CONTACT_NAV_ITEM].map((item) => (
              <NavLink
                key={item.id}
                to={item.path}
                onClick={() =>
                  trackNavigationClick({
                    navigationItem: item.label,
                    navigationLocation: 'header_desktop',
                    destinationPath: item.path,
                  })
                }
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

          {/* Zone 3: State-aware Store CTAs (+ mobile toggle on small viewports) */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:inline-flex">
              <AndroidDownloadButton
                size="sm"
                ctaLocation="header_desktop"
                disclosurePlacement="popover"
              />
            </div>
            <div className="hidden sm:inline-flex">
              <AppStoreButton
                size="sm"
                ctaLocation="header_apple_store"
                disclosurePlacement="popover"
              />
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex md:hidden items-center justify-center w-10 h-10 rounded-xl text-[#0B0B0F] hover:text-[#2D62FF] hover:bg-[#F5F8FF] hover:border-[#2D62FF]/35 border border-[#E8ECF4] studpal-btn-hover studpal-btn-hover-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] cursor-pointer"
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
                    trackNavigationClick({
                      navigationItem: item.label,
                      navigationLocation: 'header_mobile',
                      destinationPath: item.path,
                    });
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
              <DownloadCtaGroup
                size="md"
                fullWidth
                ctaLocation="header_mobile_menu"
              />
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
