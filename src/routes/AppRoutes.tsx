import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Home } from '../pages/Home';
import { resolveLegacyAdminRedirect } from '../components/admin/adminNavigation';

const loadHowItWorks = () =>
  import('../pages/HowItWorks').then((m) => ({ default: m.HowItWorks }));
const loadBlog = () =>
  import('../pages/Blog').then((m) => ({ default: m.Blog }));
const loadBlogCategory = () =>
  import('../pages/BlogCategory').then((m) => ({ default: m.BlogCategory }));
const loadBlogPost = () =>
  import('../pages/BlogPost').then((m) => ({ default: m.BlogPost }));
const loadPricing = () =>
  import('../pages/Pricing').then((m) => ({ default: m.Pricing }));
const loadFAQ = () =>
  import('../pages/FAQ').then((m) => ({ default: m.FAQ }));
const loadContact = () =>
  import('../pages/Contact').then((m) => ({ default: m.Contact }));
const loadPrivacyPolicy = () =>
  import('../pages/PrivacyPolicy').then((m) => ({ default: m.PrivacyPolicy }));
const loadTerms = () =>
  import('../pages/Terms').then((m) => ({ default: m.Terms }));
const loadCookiePolicy = () =>
  import('../pages/CookiePolicy').then((m) => ({ default: m.CookiePolicy }));
const loadNotFound = () =>
  import('../pages/NotFound').then((m) => ({ default: m.NotFound }));

const HowItWorks = lazy(loadHowItWorks);
const Blog = lazy(loadBlog);
const BlogCategory = lazy(loadBlogCategory);
const BlogPost = lazy(loadBlogPost);
const Pricing = lazy(loadPricing);
const FAQ = lazy(loadFAQ);
const Contact = lazy(loadContact);
const PrivacyPolicy = lazy(loadPrivacyPolicy);
const Terms = lazy(loadTerms);
const CookiePolicy = lazy(loadCookiePolicy);
const NotFound = lazy(loadNotFound);
const AdminRoutes = lazy(() =>
  import('../pages/admin/AdminRoutes').then((m) => ({ default: m.AdminRoutes }))
);

const PUBLIC_PAGE_PREFETCHERS = [
  loadHowItWorks,
  loadBlog,
  loadBlogCategory,
  loadBlogPost,
  loadPricing,
  loadFAQ,
  loadContact,
  loadPrivacyPolicy,
  loadTerms,
  loadCookiePolicy,
];

function RouteLoadingFallback() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading page"
      className="bg-[#FFFFFF] min-h-[65vh] flex items-start justify-center pt-20 px-6"
    >
      <div className="w-full max-w-3xl space-y-5">
        <div className="h-9 w-2/3 rounded-xl bg-[#F5F8FF]" />
        <div className="h-4 w-full max-w-xl rounded-lg bg-[#F5F8FF]" />
        <div className="h-4 w-4/5 max-w-lg rounded-lg bg-[#F5F8FF]" />
      </div>
    </main>
  );
}

function LegacyAdminRedirect() {
  const location = useLocation();
  const target = resolveLegacyAdminRedirect(location.pathname, location.search);
  return <Navigate to={target} replace />;
}

export interface AppRoutesProps {
  onOpenGetApp?: (source: string) => void;
}

export function AppRoutes({ onOpenGetApp }: AppRoutesProps) {
  const location = useLocation();
  const isAdminRoute =
    location.pathname === '/adminoffice' ||
    location.pathname.startsWith('/adminoffice/') ||
    location.pathname === '/admin' ||
    location.pathname.startsWith('/admin/');

  // Prefetch public route chunks during idle time so navigation is instant without skeleton flashes
  useEffect(() => {
    if (typeof window === 'undefined' || isAdminRoute) return;

    const prefetchAll = () => {
      PUBLIC_PAGE_PREFETCHERS.forEach((load) => {
        void load().catch(() => {});
      });
    };

    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof w.requestIdleCallback === 'function') {
      const idleId = w.requestIdleCallback(prefetchAll, { timeout: 1200 });
      return () => w.cancelIdleCallback?.(idleId);
    }

    const timerId = window.setTimeout(prefetchAll, 300);
    return () => window.clearTimeout(timerId);
  }, [isAdminRoute]);

  // Reset scroll to the top immediately on route change (avoiding slow smooth-scroll across pages)
  useEffect(() => {
    if (typeof window === 'undefined' || location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname, location.hash]);

  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <div key={isAdminRoute ? 'admin-shell' : location.pathname} className={isAdminRoute ? undefined : 'studpal-page-enter'}>
        <Routes>
          <Route path="/" element={<Home onOpenGetApp={onOpenGetApp} />} />
          <Route path="/features" element={<Navigate to="/how-it-works" replace />} />
          <Route path="/how-it-works" element={<HowItWorks onOpenGetApp={onOpenGetApp} />} />
          <Route path="/blog" element={<Blog onOpenGetApp={onOpenGetApp} />} />
          <Route
            path="/blog/category/:categorySlug"
            element={<BlogCategory onOpenGetApp={onOpenGetApp} />}
          />
          <Route path="/blog/:slug" element={<BlogPost onOpenGetApp={onOpenGetApp} />} />
          <Route path="/about" element={<Navigate to="/blog" replace />} />
          <Route path="/pricing" element={<Pricing onOpenGetApp={onOpenGetApp} />} />
          <Route path="/faq" element={<FAQ onOpenGetApp={onOpenGetApp} />} />
          <Route path="/contact" element={<Contact onOpenGetApp={onOpenGetApp} />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/cookie-policy" element={<CookiePolicy />} />
          <Route path="/admin" element={<LegacyAdminRedirect />} />
          <Route path="/admin/*" element={<LegacyAdminRedirect />} />
          <Route path="/adminoffice/*" element={<AdminRoutes />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </Suspense>
  );
}
