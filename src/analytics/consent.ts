export const ANALYTICS_CONSENT_STORAGE_KEY = 'studpal_cookie_consent_v1';

export type GoogleConsentState = 'granted' | 'denied';

export interface GoogleConsentSignals {
  analytics_storage: GoogleConsentState;
  ad_storage: GoogleConsentState;
  ad_user_data: GoogleConsentState;
  ad_personalization: GoogleConsentState;
}

let inMemoryAnalyticsConsent: boolean | null = null;

/**
 * Default Google Consent Mode v2 signals.
 * Analytics measurement is active unless the visitor explicitly opts out,
 * while advertising consent signals remain permanently denied because StudPal
 * does not run advertising or retargeting pixels on this website.
 */
export function getDefaultConsentSignals(): GoogleConsentSignals {
  return {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  };
}

/**
 * Builds Google Consent Mode v2 signals matching StudPal's privacy policy:
 * `analytics_storage` reflects user preference while ad signals stay `'denied'`.
 */
export function buildConsentSignals(analyticsGranted: boolean): GoogleConsentSignals {
  return {
    analytics_storage: analyticsGranted ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  };
}

/**
 * Reads persisted analytics consent directly from browser localStorage.
 * Returns `false` only when the visitor explicitly opted out (`analytics: false`),
 * and `true` otherwise so GA4 (`G-DNBGFP9EP6` via `GTM-P4CD2KHR`) receives live data.
 */
export function readAnalyticsConsentFromStorage(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY);
    if (!raw) return true;
    const parsed = JSON.parse(raw) as { analytics?: unknown } | null;
    if (parsed && parsed.analytics === false) {
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

export function setAnalyticsConsentState(allowed: boolean): void {
  inMemoryAnalyticsConsent = Boolean(allowed);
}

export function resetAnalyticsConsentStateForTests(): void {
  inMemoryAnalyticsConsent = null;
}

/**
 * Checks whether GA4 analytics tracking is currently permitted by the visitor.
 */
export function isAnalyticsTrackingPermitted(): boolean {
  if (inMemoryAnalyticsConsent !== null) {
    return inMemoryAnalyticsConsent;
  }
  return readAnalyticsConsentFromStorage();
}

/**
 * Expires Google Analytics cookies on the current host and registrable parent domain
 * whenever analytics consent is rejected or withdrawn.
 */
export function expireGoogleAnalyticsCookies(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  try {
    const cookieNames = document.cookie
      .split(';')
      .map((part) => part.split('=')[0]?.trim())
      .filter((name): name is string =>
        Boolean(
          name &&
            (name === '_ga' ||
              name.startsWith('_ga_') ||
              name === '_gid' ||
              name === '_gat' ||
              name.startsWith('_gat_'))
        )
      );

    if (cookieNames.length === 0) return;

    const hostname = window.location.hostname;
    const domainParts = hostname.split('.');
    const candidateDomains = new Set<string>(['', hostname]);
    if (domainParts.length >= 2) {
      candidateDomains.add(`.${domainParts.slice(-2).join('.')}`);
    }

    for (const name of cookieNames) {
      for (const domain of candidateDomains) {
        const domainAttr = domain ? `; domain=${domain}` : '';
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domainAttr}; SameSite=Lax`;
      }
    }
  } catch {
    // Never interrupt site interaction on cookie cleanup errors
  }
}
