/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { GetAppModal } from './components/modals/GetAppModal';
import { AppRoutes } from './routes/AppRoutes';
import { initGoogleAnalytics } from './utils/analytics';

export default function App() {
  const [getAppModalOpen, setGetAppModalOpen] = useState(false);
  const [modalSource, setModalSource] = useState<string>('header_cta');

  useEffect(() => {
    initGoogleAnalytics();
  }, []);

  const handleOpenGetApp = (source: string) => {
    setModalSource(source);
    setGetAppModalOpen(true);
  };

  return (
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
    </div>
  );
}
