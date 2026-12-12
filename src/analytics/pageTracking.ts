import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import {
  captureInitialUtmParams,
  sanitizeUrlForAnalytics,
  subscribeToAnalyticsConsentChange,
} from './analytics';
import { isAnalyticsTrackingPermitted } from './consent';
import {
  ScrollMilestone,
  trackOutboundLinkClick,
  trackPageView,
  trackScrollDepth,
} from './events';

const SCROLL_MILESTONES: readonly ScrollMilestone[] = [25, 50, 75, 90];

export function resolveContentGroup(pathname: string): string {
  if (pathname === '/') return 'home';
  if (pathname === '/how-it-works') return 'how_it_works';
  if (pathname === '/pricing') return 'pricing';
  if (pathname === '/faq') return 'faq';
  if (pathname === '/contact') return 'contact';
  if (pathname === '/blog') return 'blog_index';
  if (pathname.startsWith('/blog/category/')) return 'blog_category';
  if (pathname.startsWith('/blog/')) return 'blog_article';
  if (pathname === '/privacy-policy' || pathname === '/terms' || pathname === '/cookie-policy') {
    return 'legal';
  }
  return 'other';
}

/**
 * Reusable scroll milestone hook (25%, 50%, 75%, 90%).
 * Fires each milestone at most once per unique route view and cleans up cleanly on unmount.
 */
export function useScrollDepthTracking(options: {
  contentType: 'blog_article' | 'marketing_page';
  routeKey: string;
  articleSlug?: string;
  articleCategory?: string;
  enabled?: boolean;
}): void {
  const { contentType, routeKey, articleSlug, articleCategory, enabled = true } = options;

  useEffect(() => {
    if (!enabled || typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    const reached = new Set<ScrollMilestone>();
    let rafId: number | null = null;

    const evaluateScroll = () => {
      rafId = null;
      if (!isAnalyticsTrackingPermitted()) return;

      const docEl = document.documentElement;
      const body = document.body;
      const scrollHeight = Math.max(docEl.scrollHeight, body?.scrollHeight ?? 0);
      const viewportHeight = window.innerHeight || docEl.clientHeight;
      const maxScrollable = scrollHeight - viewportHeight;

      if (maxScrollable <= 100) return;

      const scrollTop = window.scrollY || docEl.scrollTop || 0;
      const percent = Math.min(100, Math.round(((scrollTop + viewportHeight) / scrollHeight) * 100));

      for (const milestone of SCROLL_MILESTONES) {
        if (percent >= milestone && !reached.has(milestone)) {
          reached.add(milestone);
          trackScrollDepth({
            percentScrolled: milestone,
            contentType,
            articleSlug,
            articleCategory,
          });
        }
      }
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(evaluateScroll);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [enabled, contentType, routeKey, articleSlug, articleCategory]);
}

/**
 * Global SPA page_view, UTM capture, and outbound link click tracker.
 * Mounted once at the root of the router so route transitions, browser back/forward,
 * and post-consent page views are recorded accurately without duplicates.
 */
export function AnalyticsRouteTracker(): null {
  const location = useLocation();
  const lastTrackedKeyRef = useRef<string | null>(null);
  const previousLocationRef = useRef<string>('');
  const currentLocationRef = useRef<{ pathname: string; search: string }>({
    pathname: location.pathname,
    search: location.search,
  });

  // Capture initial UTM campaign attribution once on session landing
  useEffect(() => {
    captureInitialUtmParams();
  }, []);

  // Keep latest route values accessible to consent listener
  useEffect(() => {
    currentLocationRef.current = {
      pathname: location.pathname,
      search: location.search,
    };
  }, [location.pathname, location.search]);

  // Track every genuine route transition (initial load, SPA Link, browser back/forward)
  useEffect(() => {
    const routeKey = `${location.pathname}${location.search}`;

    if (
      typeof window !== 'undefined' &&
      window.__studpalInitialPageViewSent &&
      lastTrackedKeyRef.current === null
    ) {
      window.__studpalInitialPageViewSent = false;
      lastTrackedKeyRef.current = routeKey;
      previousLocationRef.current = sanitizeUrlForAnalytics(
        `${window.location.origin}${location.pathname}${location.search}`
      );
      return;
    }

    // Wait one animation frame so `usePageSeo` updates `document.title` before emitting `page_view`
    const rafId = window.requestAnimationFrame(() => {
      if (!isAnalyticsTrackingPermitted()) {
        return;
      }
      if (lastTrackedKeyRef.current === routeKey) {
        return;
      }

      const referrer =
        previousLocationRef.current ||
        (typeof document !== 'undefined' ? document.referrer : '');

      const sent = trackPageView({
        path: location.pathname,
        search: location.search,
        title: typeof document !== 'undefined' ? document.title : 'StudPal',
        referrer,
        contentGroup: resolveContentGroup(location.pathname),
      });

      if (sent) {
        lastTrackedKeyRef.current = routeKey;
        previousLocationRef.current = sanitizeUrlForAnalytics(
          `${window.location.origin}${location.pathname}${location.search}`
        );
      }
    });

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [location.pathname, location.search]);

  // If the visitor grants analytics consent mid-visit, record the current page once
  useEffect(() => {
    return subscribeToAnalyticsConsentChange((allowed) => {
      if (!allowed) {
        lastTrackedKeyRef.current = null;
        return;
      }

      const { pathname, search } = currentLocationRef.current;
      const routeKey = `${pathname}${search}`;
      if (lastTrackedKeyRef.current === routeKey) return;

      const sent = trackPageView({
        path: pathname,
        search,
        title: typeof document !== 'undefined' ? document.title : 'StudPal',
        referrer:
          previousLocationRef.current ||
          (typeof document !== 'undefined' ? document.referrer : ''),
        contentGroup: resolveContentGroup(pathname),
      });

      if (sent) {
        lastTrackedKeyRef.current = routeKey;
        previousLocationRef.current = sanitizeUrlForAnalytics(
          `${window.location.origin}${pathname}${search}`
        );
      }
    });
  }, []);

  // Global delegated outbound link click tracking (external http/https links only)
  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const rawHref = anchor.getAttribute('href')?.trim();
      if (!rawHref || !/^https?:\/\//i.test(rawHref)) return;

      try {
        const parsed = new URL(rawHref);
        if (parsed.origin === window.location.origin) return;

        const linkText =
          anchor.getAttribute('aria-label') ||
          anchor.textContent?.replace(/\s+/g, ' ').trim() ||
          parsed.hostname;

        trackOutboundLinkClick({
          url: rawHref,
          linkText,
          ctaLocation: anchor.dataset.ctaLocation || 'outbound_link',
        });
      } catch {
        // Ignore invalid URLs safely
      }
    };

    document.addEventListener('click', handleDocumentClick, { capture: true });
    return () => {
      document.removeEventListener('click', handleDocumentClick, { capture: true });
    };
  }, []);

  return null;
}

/**
 * Helper to categorize blog internal link destinations into clean analytics buckets.
 */
export function classifyBlogDestination(
  to: string
): 'product' | 'pricing' | 'registration' | 'blog_category' | 'related_article' | 'blog_index' | 'other' {
  const path = (to || '').split('?')[0]?.split('#')[0] || '';
  if (path === '/pricing') return 'pricing';
  if (path === '/how-it-works' || path === '/features' || path === '/') return 'product';
  if (path === '/signup' || path === '/register') return 'registration';
  if (path === '/blog') return 'blog_index';
  if (path.startsWith('/blog/category/')) return 'blog_category';
  if (path.startsWith('/blog/')) return 'related_article';
  return 'other';
}
