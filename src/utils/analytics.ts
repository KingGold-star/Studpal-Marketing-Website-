declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

const CONSENT_STORAGE_KEY = 'studpal_cookie_consent_v1';
let analyticsConsentAllowed = false;

function readConsentFromStorage(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { analytics?: unknown } | null;
    return Boolean(parsed && parsed.analytics === true);
  } catch {
    return false;
  }
}

function expireGoogleAnalyticsCookies(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const cookieNames = document.cookie
    .split(';')
    .map((part) => part.split('=')[0]?.trim())
    .filter((name) => Boolean(name && (name === '_ga' || name.startsWith('_ga_') || name === '_gid' || name === '_gat')));

  const hostname = window.location.hostname;
  const domainParts = hostname.split('.');
  const candidateDomains = new Set<string>(['', hostname]);
  if (domainParts.length >= 2) {
    candidateDomains.add(`.${domainParts.slice(-2).join('.')}`);
  }

  for (const name of cookieNames) {
    for (const domain of candidateDomains) {
      const domainAttr = domain ? `; domain=${domain}` : '';
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domainAttr}`;
    }
  }
}

function getConfiguredMeasurementId(): string | null {
  if (typeof import.meta === 'undefined') return null;
  const measurementId = import.meta.env?.VITE_GA_MEASUREMENT_ID as string | undefined;
  if (!measurementId || !measurementId.trim().startsWith('G-')) {
    return null;
  }
  return measurementId.trim();
}

export function syncAnalyticsWithConsent(allowed: boolean): void {
  analyticsConsentAllowed = Boolean(allowed);
  if (typeof window === 'undefined') return;

  const trimmedId = getConfiguredMeasurementId();
  if (!trimmedId) return;

  window[`ga-disable-${trimmedId}`] = !analyticsConsentAllowed;

  if (!analyticsConsentAllowed) {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      });
    }
    const existingScript = document.querySelector(`script[data-ga-id="${trimmedId}"]`);
    if (existingScript) {
      existingScript.remove();
    }
    expireGoogleAnalyticsCookies();
    return;
  }

  initGoogleAnalytics();
}

export function initGoogleAnalytics(): void {
  if (typeof window === 'undefined') return;

  const consentActive = analyticsConsentAllowed || readConsentFromStorage();
  if (!consentActive) {
    return;
  }

  const trimmedId = getConfiguredMeasurementId();
  if (!trimmedId) {
    return;
  }

  analyticsConsentAllowed = true;
  window[`ga-disable-${trimmedId}`] = false;

  if (!document.querySelector(`script[data-ga-id="${trimmedId}"]`)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(trimmedId)}`;
    script.setAttribute('data-ga-id', trimmedId);
    document.head.appendChild(script);
  }

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    window.gtag('js', new Date());
    window.gtag('config', trimmedId, {
      send_page_view: true,
    });
  } else {
    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
  }
}

export function trackEvent(eventName: string, params?: Record<string, string | number | boolean>): void {
  if (typeof window === 'undefined') return;
  if (!analyticsConsentAllowed && !readConsentFromStorage()) {
    return;
  }
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}
