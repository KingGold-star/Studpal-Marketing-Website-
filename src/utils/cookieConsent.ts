import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { syncAnalyticsWithConsent } from './analytics';

export const COOKIE_CONSENT_STORAGE_KEY = 'studpal_cookie_consent_v1';
export const COOKIE_CONSENT_VERSION = '1.0.0';

export interface CookieConsentPreferences {
  version: string;
  timestamp: number;
  updatedAtIso: string;
  necessary: true;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}

export interface EditableConsentChoices {
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}

const DEFAULT_CHOICES: EditableConsentChoices = {
  functional: false,
  analytics: false,
  marketing: false,
};

export function getStoredCookieConsent(): CookieConsentPreferences | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<CookieConsentPreferences>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.version !== COOKIE_CONSENT_VERSION ||
      typeof parsed.timestamp !== 'number'
    ) {
      return null;
    }

    return {
      version: parsed.version,
      timestamp: parsed.timestamp,
      updatedAtIso:
        typeof parsed.updatedAtIso === 'string'
          ? parsed.updatedAtIso
          : new Date(parsed.timestamp).toISOString(),
      necessary: true,
      functional: Boolean(parsed.functional),
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
    };
  } catch {
    return null;
  }
}

export function persistCookieConsent(choices: EditableConsentChoices): CookieConsentPreferences {
  const now = Date.now();
  const record: CookieConsentPreferences = {
    version: COOKIE_CONSENT_VERSION,
    timestamp: now,
    updatedAtIso: new Date(now).toISOString(),
    necessary: true,
    functional: Boolean(choices.functional),
    analytics: Boolean(choices.analytics),
    marketing: Boolean(choices.marketing),
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage quota / private-mode restrictions safely
    }
  }

  return record;
}

export function clearStoredCookieConsent(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(COOKIE_CONSENT_STORAGE_KEY);
  } catch {
    // Ignore safely
  }
}

export function isAnalyticsConsentGranted(): boolean {
  const stored = getStoredCookieConsent();
  return Boolean(stored?.analytics);
}

interface CookieConsentContextValue {
  consent: CookieConsentPreferences | null;
  bannerVisible: boolean;
  preferencesOpen: boolean;
  acceptAll: () => void;
  rejectNonEssential: () => void;
  savePreferences: (choices: EditableConsentChoices) => void;
  withdrawConsent: () => void;
  openPreferences: () => void;
  closePreferences: () => void;
}

const CookieConsentContext = createContext<CookieConsentContextValue | null>(null);

export function CookieConsentProvider({ children }: { children: React.ReactNode }) {
  const [consent, setConsent] = useState<CookieConsentPreferences | null>(() =>
    getStoredCookieConsent()
  );
  const [bannerVisible, setBannerVisible] = useState<boolean>(
    () => getStoredCookieConsent() === null
  );
  const [preferencesOpen, setPreferencesOpen] = useState<boolean>(false);

  // Sync Google Analytics consent state: active by default unless visitor explicitly opted out
  useEffect(() => {
    const isExplicitlyOptedOut = consent !== null && consent.analytics === false;
    syncAnalyticsWithConsent(!isExplicitlyOptedOut);
  }, [consent]);

  const applyConsent = useCallback((choices: EditableConsentChoices) => {
    const saved = persistCookieConsent(choices);
    setConsent(saved);
    setBannerVisible(false);
    setPreferencesOpen(false);
    syncAnalyticsWithConsent(saved.analytics);
  }, []);

  const acceptAll = useCallback(() => {
    applyConsent({
      functional: true,
      analytics: true,
      marketing: false, // No marketing/advertising scripts exist on this site
    });
  }, [applyConsent]);

  const rejectNonEssential = useCallback(() => {
    applyConsent({ ...DEFAULT_CHOICES });
  }, [applyConsent]);

  const savePreferences = useCallback(
    (choices: EditableConsentChoices) => {
      applyConsent(choices);
    },
    [applyConsent]
  );

  const withdrawConsent = useCallback(() => {
    const saved = persistCookieConsent({ ...DEFAULT_CHOICES });
    setConsent(saved);
    setBannerVisible(false);
    setPreferencesOpen(false);
    syncAnalyticsWithConsent(false);
  }, []);

  const openPreferences = useCallback(() => {
    setPreferencesOpen(true);
  }, []);

  const closePreferences = useCallback(() => {
    setPreferencesOpen(false);
  }, []);

  const value = useMemo<CookieConsentContextValue>(
    () => ({
      consent,
      bannerVisible,
      preferencesOpen,
      acceptAll,
      rejectNonEssential,
      savePreferences,
      withdrawConsent,
      openPreferences,
      closePreferences,
    }),
    [
      consent,
      bannerVisible,
      preferencesOpen,
      acceptAll,
      rejectNonEssential,
      savePreferences,
      withdrawConsent,
      openPreferences,
      closePreferences,
    ]
  );

  return React.createElement(CookieConsentContext.Provider, { value }, children);
}

export function useCookieConsent(): CookieConsentContextValue {
  const context = useContext(CookieConsentContext);
  if (!context) {
    throw new Error('useCookieConsent must be used within a CookieConsentProvider');
  }
  return context;
}
