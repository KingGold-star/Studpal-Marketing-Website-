/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { GetAppModal } from './components/modals/GetAppModal';
import { CookieConsentManager } from './components/modals/CookieConsentManager';
import { AppRoutes } from './routes/AppRoutes';
import { CookieConsentProvider } from './utils/cookieConsent';

export default function App() {
  const [getAppModalOpen, setGetAppModalOpen] = useState(false);
  const [modalSource, setModalSource] = useState<string>('header_cta');

  const handleOpenGetApp = (source: string) => {
    setModalSource(source);
    setGetAppModalOpen(true);
  };

  return (
    <CookieConsentProvider>
      <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#0B0B0F]">
        <Header onOpenGetApp={handleOpenGetApp} />

        <div className="flex-1">
          <AppRoutes onOpenGetApp={handleOpenGetApp} />
        </div>

        <Footer onOpenGetApp={handleOpenGetApp} />

        <GetAppModal
          isOpen={getAppModalOpen}
          onClose={() => setGetAppModalOpen(false)}
          triggerSource={modalSource}
        />

        <CookieConsentManager />
      </div>
    </CookieConsentProvider>
  );
}
