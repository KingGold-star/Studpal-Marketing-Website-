/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useLocation } from 'react-router-dom';
import { AnalyticsRouteTracker } from './analytics/pageTracking';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { CookieConsentManager } from './components/modals/CookieConsentManager';
import { ScrollToTopButton } from './components/ui/ScrollToTopButton';
import { AppRoutes } from './routes/AppRoutes';
import { CookieConsentProvider } from './utils/cookieConsent';

export default function App() {
  const location = useLocation();
  const isAdminRoute =
    location.pathname === '/adminoffice' ||
    location.pathname.startsWith('/adminoffice/') ||
    location.pathname === '/admin' ||
    location.pathname.startsWith('/admin/');

  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-[#F7F9FC] text-[#0B0B0F]">
        <AppRoutes />
      </div>
    );
  }

  return (
    <CookieConsentProvider>
      <AnalyticsRouteTracker />
      <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#0B0B0F]">
        <Header />

        <div className="flex-1">
          <AppRoutes />
        </div>

        <Footer />

        <ScrollToTopButton />

        <CookieConsentManager />
      </div>
    </CookieConsentProvider>
  );
}
