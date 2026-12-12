import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Home } from '../pages/Home';
import { HowItWorks } from '../pages/HowItWorks';
import { Blog } from '../pages/Blog';
import { BlogCategory } from '../pages/BlogCategory';
import { BlogPost } from '../pages/BlogPost';
import { Pricing } from '../pages/Pricing';
import { FAQ } from '../pages/FAQ';
import { Contact } from '../pages/Contact';
import { PrivacyPolicy } from '../pages/PrivacyPolicy';
import { Terms } from '../pages/Terms';
import { CookiePolicy } from '../pages/CookiePolicy';
import { NotFound } from '../pages/NotFound';

export interface AppRoutesProps {
  onOpenGetApp?: (source: string) => void;
}

export function AppRoutes({ onOpenGetApp }: AppRoutesProps) {
  return (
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
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
