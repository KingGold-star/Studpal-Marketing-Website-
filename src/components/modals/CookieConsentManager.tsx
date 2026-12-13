import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Lock, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import {
  COOKIE_CONSENT_VERSION,
  EditableConsentChoices,
  useCookieConsent,
} from '../../utils/cookieConsent';
import { VERIFIED_WEBSITE_INTEGRATIONS } from '../../config/legalData';

interface ToggleRowProps {
  id: string;
  title: string;
  description: string;
  badgeText?: string;
  checked: boolean;
  locked?: boolean;
  onChange?: (nextValue: boolean) => void;
}

function ConsentCategoryRow({
  id,
  title,
  description,
  badgeText,
  checked,
  locked = false,
  onChange,
}: ToggleRowProps) {
  return (
    <div className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
      <div className="space-y-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor={id}
            className="text-sm font-semibold text-[#0B0B0F] cursor-pointer"
          >
            {title}
          </label>
          {badgeText && (
            <span className="text-[11px] font-medium text-[#2D62FF]">
              · {badgeText}
            </span>
          )}
        </div>
        <p className="text-xs text-[#6B7280] leading-relaxed">{description}</p>
      </div>

      {locked ? (
        <span
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl bg-[#F5F8FF] border border-[#E8ECF4] px-3 text-xs font-semibold text-[#0B0B0F]"
          aria-label={`${title}: Always active`}
        >
          <Lock className="w-3.5 h-3.5 text-[#2D62FF]" aria-hidden="true" />
          <span>Always Active</span>
        </span>
      ) : (
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => onChange?.(!checked)}
          className={[
            'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-150 cursor-pointer',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] focus-visible:ring-offset-2',
            checked
              ? 'bg-[#2D62FF] border-[#2D62FF]'
              : 'bg-[#E8ECF4] border-[#E8ECF4] hover:border-[#8F95A5]',
          ].join(' ')}
        >
          <span className="sr-only">{title}</span>
          <span
            aria-hidden="true"
            className={[
              'inline-block h-5 w-5 rounded-full bg-[#FFFFFF] shadow-xs transition-transform duration-150',
              checked ? 'translate-x-6' : 'translate-x-1',
            ].join(' ')}
          />
        </button>
      )}
    </div>
  );
}

export function CookieConsentManager() {
  const {
    consent,
    bannerVisible,
    preferencesOpen,
    acceptAll,
    rejectNonEssential,
    savePreferences,
    openPreferences,
    closePreferences,
  } = useCookieConsent();

  const [draft, setDraft] = useState<EditableConsentChoices>({
    functional: consent?.functional ?? false,
    analytics: consent?.analytics ?? false,
    marketing: consent?.marketing ?? false,
  });

  useEffect(() => {
    if (preferencesOpen) {
      setDraft({
        functional: consent?.functional ?? false,
        analytics: consent?.analytics ?? false,
        marketing: consent?.marketing ?? false,
      });
    }
  }, [preferencesOpen, consent]);

  useEffect(() => {
    if (!preferencesOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closePreferences();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [preferencesOpen, closePreferences]);

  const formattedConsentTime = consent?.timestamp
    ? new Intl.DateTimeFormat('en-GB', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(consent.timestamp))
    : null;

  return (
    <>
      {/* Minimalist Cookie Consent Banner (shown only when no decision is saved) */}
      {bannerVisible && !preferencesOpen && (
        <aside
          aria-label="Cookie consent notice"
          className="fixed bottom-4 left-4 right-4 sm:bottom-6 sm:left-auto sm:right-6 z-40 sm:max-w-lg rounded-2xl bg-[#FFFFFF]/95 backdrop-blur-md border border-[#E8ECF4] p-5 sm:p-6 shadow-[0_24px_60px_-16px_rgba(11,11,15,0.18),0_8px_24px_-8px_rgba(45,98,255,0.12)] animate-studpal-fade-up"
        >
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EBF0FF] text-[#2D62FF]"
                aria-hidden="true"
              >
                <ShieldCheck className="w-4 h-4" />
              </span>
              <div className="space-y-1 min-w-0">
                <h2 className="text-sm sm:text-base font-bold tracking-tight text-[#0B0B0F]">
                  Your Privacy Matters
                </h2>
                <p className="text-xs sm:text-[13px] text-[#6B7280] leading-relaxed">
                  We use cookies and similar technologies to keep our website working, understand how visitors use StudPal and improve your experience. You can manage your preferences at any time in our{' '}
                  <Link
                    to="/cookie-policy"
                    className="font-semibold text-[#2D62FF] hover:underline"
                  >
                    Cookie Policy
                  </Link>
                  .
                </p>
              </div>
            </div>

            {/* Balanced Actions: Accept All & Reject Non-Essential have equal visual weight */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={acceptAll}
                className="flex-1 sm:flex-none min-h-[40px] px-4 py-2 rounded-xl bg-[#2D62FF] text-white hover:bg-[#1E50E8] border border-[#2D62FF] text-xs font-semibold whitespace-nowrap shrink-0 studpal-btn-hover studpal-btn-hover-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] focus-visible:ring-offset-1"
              >
                Accept All
              </button>

              <button
                type="button"
                onClick={rejectNonEssential}
                className="flex-1 sm:flex-none min-h-[40px] px-4 py-2 rounded-xl bg-[#EBF0FF] text-[#2D62FF] hover:bg-[#DCE5FF] border border-[#2D62FF]/35 hover:border-[#2D62FF]/55 text-xs font-semibold whitespace-nowrap shrink-0 studpal-btn-hover studpal-btn-hover-soft cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] focus-visible:ring-offset-1"
              >
                Reject Non-Essential
              </button>

              <button
                type="button"
                onClick={openPreferences}
                className="w-full sm:w-auto min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FFFFFF] text-[#0B0B0F] hover:text-[#2D62FF] hover:bg-[#F5F8FF] border border-[#E8ECF4] hover:border-[#2D62FF]/40 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 studpal-btn-hover studpal-btn-hover-soft cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
                <span>Manage Preferences</span>
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Cookie Preferences Panel Dialog */}
      {preferencesOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-preferences-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0B0B0F]/45 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closePreferences();
            }
          }}
        >
          <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FFFFFF] border border-[#E8ECF4] p-6 sm:p-8 shadow-2xl space-y-6 animate-studpal-fade-up">
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E8ECF4]">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#2D62FF]">
                  Cookie Settings
                </p>
                <h2
                  id="cookie-preferences-title"
                  className="text-xl sm:text-2xl font-bold tracking-tight text-[#0B0B0F]"
                >
                  Manage Your Privacy Preferences
                </h2>
                <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                  Choose which optional cookies and measurement technologies you permit on the StudPal website. Non-essential tracking stays off unless you enable it.
                </p>
              </div>

              <button
                type="button"
                onClick={closePreferences}
                aria-label="Close cookie settings"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#6B7280] hover:text-[#0B0B0F] hover:bg-[#F5F8FF] studpal-btn-hover cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Category Toggles */}
            <div className="divide-y divide-[#E8ECF4]">
              <ConsentCategoryRow
                id="cookie-toggle-necessary"
                title="Strictly Necessary Cookies"
                badgeText="Required"
                description="Essential for core site navigation, form submission security, and remembering your privacy preferences (studpal_cookie_consent_v1). These cannot be switched off."
                checked
                locked
              />

              <ConsentCategoryRow
                id="cookie-toggle-functional"
                title="Functional Cookies"
                badgeText="Optional"
                description="Supports optional interface convenience preferences during website visits without tracking you across third-party websites."
                checked={draft.functional}
                onChange={(next) => setDraft((prev) => ({ ...prev, functional: next }))}
              />

              <ConsentCategoryRow
                id="cookie-toggle-analytics"
                title="Analytics Cookies"
                badgeText={
                  VERIFIED_WEBSITE_INTEGRATIONS.googleAnalyticsMeasurementId
                    ? 'Google Analytics 4'
                    : 'Optional'
                }
                description="Allows StudPal to load Google Analytics 4 to measure aggregate page visits and feature interest. Remains blocked unless enabled."
                checked={draft.analytics}
                onChange={(next) => setDraft((prev) => ({ ...prev, analytics: next }))}
              />

              <ConsentCategoryRow
                id="cookie-toggle-marketing"
                title="Marketing Cookies"
                badgeText="Not currently active"
                description="No advertising or marketing tracking pixels are currently deployed on the StudPal website. Keeping this off ensures marketing scripts cannot run."
                checked={draft.marketing}
                onChange={(next) => setDraft((prev) => ({ ...prev, marketing: next }))}
              />
            </div>

            {/* Saved Consent Metadata & Legal Links */}
            <div className="rounded-2xl bg-[#F5F8FF] border border-[#E8ECF4] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#6B7280]">
              <div className="space-y-0.5">
                <p className="font-medium text-[#0B0B0F]">
                  Consent version {consent?.version ?? COOKIE_CONSENT_VERSION}
                </p>
                <p>
                  {formattedConsentTime
                    ? `Last saved on ${formattedConsentTime}`
                    : 'No optional preferences saved yet (defaults to essential only).'}
                </p>
              </div>

              <div className="flex items-center gap-3 font-semibold shrink-0">
                <Link
                  to="/cookie-policy"
                  onClick={closePreferences}
                  className="text-[#2D62FF] hover:underline whitespace-nowrap"
                >
                  Cookie Policy
                </Link>
                <span aria-hidden="true" className="text-[#E8ECF4]">
                  ·
                </span>
                <Link
                  to="/privacy-policy"
                  onClick={closePreferences}
                  className="text-[#2D62FF] hover:underline whitespace-nowrap"
                >
                  Privacy Policy
                </Link>
              </div>
            </div>

            {/* Equal-Weight Actions */}
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={acceptAll}
                  className="flex-1 sm:flex-none min-h-[42px] px-4 py-2 rounded-xl bg-[#2D62FF] text-white hover:bg-[#1E50E8] border border-[#2D62FF] text-xs font-semibold whitespace-nowrap shrink-0 studpal-btn-hover studpal-btn-hover-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]"
                >
                  Accept All
                </button>
                <button
                  type="button"
                  onClick={rejectNonEssential}
                  className="flex-1 sm:flex-none min-h-[42px] px-4 py-2 rounded-xl bg-[#EBF0FF] text-[#2D62FF] hover:bg-[#DCE5FF] border border-[#2D62FF]/35 hover:border-[#2D62FF]/55 text-xs font-semibold whitespace-nowrap shrink-0 studpal-btn-hover studpal-btn-hover-soft cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]"
                >
                  Reject Non-Essential
                </button>
              </div>

              <button
                type="button"
                onClick={() => savePreferences(draft)}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#0B0B0F] text-white hover:bg-[#18181B] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 studpal-btn-hover studpal-btn-hover-dark cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Save Preferences</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
