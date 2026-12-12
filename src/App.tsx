/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnalyticsRouteTracker } from './analytics/pageTracking';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { CookieConsentManager } from './components/modals/CookieConsentManager';
import { AppRoutes } from './routes/AppRoutes';
import { CookieConsentProvider } from './utils/cookieConsent';

export default function App() {
  return (
    <CookieConsentProvider>
      <AnalyticsRouteTracker />
      <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#0B0B0F]">
        <Header />

        <div className="flex-1">
          <AppRoutes />
        </div>

        <Footer />

        <CookieConsentManager />
      </div>
    </CookieConsentProvider>
  );
}
