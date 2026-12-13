import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Home } from '../pages/Home';
import { resolveLegacyAdminRedirect } from '../components/admin/adminNavigation';

const HowItWorks = lazy(() =>
  import('../pages/HowItWorks').then((m) => ({ default: m.HowItWorks }))
);
const Blog = lazy(() =>
  import('../pages/Blog').then((m) => ({ default: m.Blog }))
);
const BlogCategory = lazy(() =>
  import('../pages/BlogCategory').then((m) => ({ default: m.BlogCategory }))
);
const BlogPost = lazy(() =>
  import('../pages/BlogPost').then((m) => ({ default: m.BlogPost }))
);
const Pricing = lazy(() =>
  import('../pages/Pricing').then((m) => ({ default: m.Pricing }))
);
const FAQ = lazy(() =>
  import('../pages/FAQ').then((m) => ({ default: m.FAQ }))
);
const Contact = lazy(() =>
  import('../pages/Contact').then((m) => ({ default: m.Contact }))
);
const PrivacyPolicy = lazy(() =>
  import('../pages/PrivacyPolicy').then((m) => ({ default: m.PrivacyPolicy }))
);
const Terms = lazy(() =>
  import('../pages/Terms').then((m) => ({ default: m.Terms }))
);
const CookiePolicy = lazy(() =>
  import('../pages/CookiePolicy').then((m) => ({ default: m.CookiePolicy }))
);
const NotFound = lazy(() =>
  import('../pages/NotFound').then((m) => ({ default: m.NotFound }))
);
const AdminRoutes = lazy(() =>
  import('../pages/admin/AdminRoutes').then((m) => ({ default: m.AdminRoutes }))
);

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
