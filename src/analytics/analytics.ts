import { siteConfig, SiteEnvironment } from '../config/seo';
import {
  buildConsentSignals,
  expireGoogleAnalyticsCookies,
  getDefaultConsentSignals,
  isAnalyticsTrackingPermitted,
  setAnalyticsConsentState,
} from './consent';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __studpalDefaultConsentSet?: boolean;
    __studpalGtmContainerId?: string;
    __studpalGaConfiguredId?: string;
    __studpalInitialPageViewSent?: boolean;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

export type AnalyticsParamValue = string | number | boolean;
export type AnalyticsEventParams = Record<string, AnalyticsParamValue | null | undefined>;

export interface UtmAttribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  landing_path: string;
  captured_at: string;
}

const UTM_STORAGE_KEY = 'studpal_utm_attribution_v1';
const DEBUG_STORAGE_KEY = 'studpal_ga_debug';
const MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]{4,20}$/i;
const GTM_CONTAINER_ID_PATTERN = /^GTM-[A-Z0-9]{4,20}$/i;
export const DEFAULT_GTM_CONTAINER_ID = 'GTM-P4CD2KHR';
export const DEFAULT_GA_MEASUREMENT_ID = 'G-DNBGFP9EP6';
const PLACEHOLDER_MEASUREMENT_IDS = new Set(['G-XXXXXXXXXX', 'G-0000000000', 'G-TEST123456']);

const ALLOWED_UTM_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
]);

const ALLOWED_NON_PII_QUERY_PARAMS = new Set([
  ...ALLOWED_UTM_PARAMS,
  'category',
  'tab',
  'cycle',
  'ga_debug',
]);

const SENSITIVE_KEY_PATTERN =
  /(email|mail|phone|tel|mobile|password|passwd|pwd|secret|token|auth|session|cookie|key|name|full_?name|first_?name|last_?name|address|message|body|notes?|card|iban|ssn|dob)/i;

const EMAIL_VALUE_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_VALUE_PATTERN = /(?:\+?\d[\d\s\-()]{7,}\d)/;

let gaConfiguredId: string | null = null;
let gtmConsentGranted = false;
let defaultConsentInitialized = false;
let consentListeners: Array<(allowed: boolean) => void> = [];

function readEnvValue(key: string): string | null {
  try {
    const viteEnv = (import.meta as ImportMeta & { env?: Record<string, unknown> }).env;
    const raw = viteEnv?.[key];
    if (typeof raw === 'string' && raw.trim()) {
      return raw.trim();
    }
  } catch {
    // Ignore when running outside Vite
  }

  if (typeof process !== 'undefined' && process.env?.[key]?.trim()) {
    return process.env[key]!.trim();
  }

  return null;
}

/**
 * Returns the validated public GA4 Measurement ID from `VITE_GA_MEASUREMENT_ID`
 * (defaulting to StudPal's confirmed GA4 property `G-DNBGFP9EP6`),
 * or `null` if an explicit override is empty or matches an illustrative placeholder.
 */
export function getConfiguredMeasurementId(overrideId?: string | null): string | null {
  const raw =
    overrideId !== undefined
      ? overrideId
      : readEnvValue('VITE_GA_MEASUREMENT_ID') ?? DEFAULT_GA_MEASUREMENT_ID;
  if (!raw) return null;
  const trimmed = raw.trim().toUpperCase();
  if (!MEASUREMENT_ID_PATTERN.test(trimmed)) return null;
  if (PLACEHOLDER_MEASUREMENT_IDS.has(trimmed)) return null;
  return trimmed;
}

/**
 * Returns the validated Google Tag Manager container ID from `VITE_GTM_CONTAINER_ID`
 * (defaulting to StudPal's confirmed container `GTM-P4CD2KHR`), or `null` when explicitly disabled.
 */
export function getConfiguredGtmContainerId(overrideId?: string | null): string | null {
  if (overrideId !== undefined) {
    if (!overrideId) return null;
    const trimmedOverride = overrideId.trim().toUpperCase();
    return GTM_CONTAINER_ID_PATTERN.test(trimmedOverride) ? trimmedOverride : null;
  }

  const envVal = readEnvValue('VITE_GTM_CONTAINER_ID');
  if (envVal !== null) {
    const trimmedEnv = envVal.trim().toUpperCase();
    if (trimmedEnv === 'NONE' || trimmedEnv === 'DISABLED') return null;
    return GTM_CONTAINER_ID_PATTERN.test(trimmedEnv) ? trimmedEnv : null;
  }

  return DEFAULT_GTM_CONTAINER_ID;
}

/**
 * Returns true when either the GTM container (`GTM-P4CD2KHR`) or a GA4 Measurement ID is configured.
 */
export function hasActiveGoogleTagTransport(): boolean {
  return Boolean(getConfiguredGtmContainerId() || getConfiguredMeasurementId());
}

/**
 * Resolves the active runtime environment (`production`, `preview`, `staging`, or `development`)
 * without ever hardcoding or fabricating an unpurchased production domain.
 */
export function resolveAnalyticsEnvironment(hostnameOverride?: string): SiteEnvironment {
  const hostname =
    (hostnameOverride ?? (typeof window !== 'undefined' ? window.location.hostname : '')).toLowerCase();

  if (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '0.0.0.0' ||
    hostname.endsWith('.local')
  ) {
    return 'development';
  }

  if (
    hostname.startsWith('ais-dev-') ||
    hostname.startsWith('ais-pre-') ||
    hostname.endsWith('.run.app') ||
    hostname.endsWith('.vercel.app')
  ) {
    return 'preview';
  }

  if (
    siteConfig.domainStatus === 'configured' &&
    siteConfig.environment === 'production' &&
    siteConfig.productionDomain &&
    (hostname === siteConfig.productionDomain || hostname === `www.${siteConfig.productionDomain}`)
  ) {
    return 'production';
  }

  return siteConfig.environment;
}

/**
 * Determines whether GA4 DebugView mode should be enabled for the current session.
 * Enabled explicitly via `?ga_debug=1`, `localStorage.studpal_ga_debug = 'true'`,
 * `VITE_GA_DEBUG_MODE=true`, or automatically on preview/development hosts so preview
 * traffic can be inspected and excluded from production reports.
 */
export function isAnalyticsDebugModeEnabled(
  searchOverride?: string,
  _hostnameOverride?: string
): boolean {
  const explicitEnv = (readEnvValue('VITE_GA_DEBUG_MODE') || '').toLowerCase();
  if (explicitEnv === 'true') return true;
  if (explicitEnv === 'false') return false;

  const search =
    searchOverride ?? (typeof window !== 'undefined' ? window.location.search : '');
  try {
    const params = new URLSearchParams(search);
    if (params.get('ga_debug') === '1' || params.get('ga_debug') === 'true') {
      return true;
    }
  } catch {
    // Ignore malformed query string
  }

  if (typeof window !== 'undefined') {
    try {
      if (window.localStorage.getItem(DEBUG_STORAGE_KEY) === 'true') {
        return true;
      }
    } catch {
      // Ignore storage access restrictions
    }
  }

  return false;
}

/**
 * Sanitizes a URL before sending it to GA4:
 * - Preserves standard UTM attribution parameters (`utm_*`) and safe UI query params.
 * - Strips unknown or potentially sensitive query parameters (emails, tokens, names, etc.).
 * - Removes URL fragments (`#...`) that might contain session tokens or user state.
 */
export function sanitizeUrlForAnalytics(rawUrl: string): string {
  if (!rawUrl) return '/';

  try {
    const base =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://studpal.invalid';
    const parsed = new URL(rawUrl, base);
    const cleanParams = new URLSearchParams();

    parsed.searchParams.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      if (!ALLOWED_NON_PII_QUERY_PARAMS.has(lowerKey)) return;
      if (SENSITIVE_KEY_PATTERN.test(lowerKey)) return;
      if (EMAIL_VALUE_PATTERN.test(value) || PHONE_VALUE_PATTERN.test(value)) return;
      const trimmedVal = value.trim().slice(0, 100);
      if (trimmedVal) {
        cleanParams.set(lowerKey, trimmedVal);
      }
    });

    const queryString = cleanParams.toString();
    const isRelativeInput = rawUrl.startsWith('/');
    if (isRelativeInput) {
      return queryString ? `${parsed.pathname}?${queryString}` : parsed.pathname;
    }

    const originPrefix = parsed.origin === 'https://studpal.invalid' ? '' : parsed.origin;
    return `${originPrefix}${parsed.pathname}${queryString ? `?${queryString}` : ''}`;
  } catch {
    return rawUrl.split('?')[0]?.split('#')[0] || '/';
  }
}

export function getSanitizedPageLocation(): string {
  if (typeof window === 'undefined') return '/';
  return sanitizeUrlForAnalytics(window.location.href);
}

export function getSanitizedPagePath(): string {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname || '/';
}

/**
 * Strips any PII-like keys or values (emails, phone numbers, secrets) from event parameters
 * and enforces GA4 parameter string length constraints.
 */
export function sanitizeEventParams(
  params?: AnalyticsEventParams
): Record<string, AnalyticsParamValue> {
  const sanitized: Record<string, AnalyticsParamValue> = {};
  if (!params) return sanitized;

  for (const [rawKey, rawValue] of Object.entries(params)) {
    if (rawValue === null || rawValue === undefined) continue;

    const key = rawKey.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 40);
    if (!key) continue;

    // Never allow PII keys except explicitly safe structural parameter names
    const isExplicitlySafeKey =
      key === 'form_name' ||
      key === 'plan_name' ||
      key === 'feature_name' ||
      key === 'page_location' ||
      key === 'page_referrer' ||
      key === 'page_title' ||
      key === 'link_url';

    if (!isExplicitlySafeKey && SENSITIVE_KEY_PATTERN.test(key)) {
      continue;
    }

    if (typeof rawValue === 'boolean') {
      sanitized[key] = rawValue;
      continue;
    }

    if (typeof rawValue === 'number') {
      if (Number.isFinite(rawValue)) {
        sanitized[key] = rawValue;
      }
      continue;
    }

    if (typeof rawValue === 'string') {
      const trimmed = rawValue.trim();
      if (!trimmed) continue;

      if (key === 'page_location' || key === 'page_referrer' || key === 'link_url') {
        const cleanUrl = sanitizeUrlForAnalytics(trimmed);
        if (cleanUrl) {
          sanitized[key] = cleanUrl.slice(0, 500);
        }
        continue;
      }

      if (EMAIL_VALUE_PATTERN.test(trimmed) || PHONE_VALUE_PATTERN.test(trimmed)) {
        continue;
      }

      const maxLen = key === 'page_title' || key === 'article_title' ? 200 : 100;
      sanitized[key] = trimmed.slice(0, maxLen);
    }
  }

  return sanitized;
}

/**
 * Normalizes event names to lowercase `snake_case` matching GA4 guidelines.
 */
export function normalizeEventName(eventName: string): string {
  return eventName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
}

/**
 * Captures initial UTM campaign parameters on landing into `sessionStorage`
 * without overwriting original session attribution during internal navigation.
 */
export function captureInitialUtmParams(
  searchOverride?: string,
  pathnameOverride?: string
): UtmAttribution | null {
  if (typeof window === 'undefined') return null;

  try {
    const existingRaw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    if (existingRaw) {
      return JSON.parse(existingRaw) as UtmAttribution;
    }
  } catch {
    // Ignore storage read restrictions
  }

  const search = searchOverride ?? window.location.search;
  const pathname = pathnameOverride ?? window.location.pathname;
  if (!search) return null;

  try {
    const params = new URLSearchParams(search);
    const utmData: Partial<UtmAttribution> = {};
    let hasUtm = false;

    for (const key of ALLOWED_UTM_PARAMS) {
      const val = params.get(key)?.trim();
      if (!val) continue;
      if (EMAIL_VALUE_PATTERN.test(val) || PHONE_VALUE_PATTERN.test(val)) continue;
      (utmData as Record<string, string>)[key] = val.slice(0, 100);
      hasUtm = true;
    }

    if (!hasUtm) return null;

    const record: UtmAttribution = {
      ...utmData,
      landing_path: pathname || '/',
      captured_at: new Date().toISOString(),
    };

    try {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage write restrictions
    }

    return record;
  } catch {
    return null;
  }
}

export function getSessionUtmAttribution(): UtmAttribution | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UtmAttribution;
  } catch {
    return null;
  }
}

/**
 * Subscribes to analytics consent transitions (e.g. so PageTracker can record
 * the current page immediately if a user opts in mid-visit).
 */
export function subscribeToAnalyticsConsentChange(
  listener: (allowed: boolean) => void
): () => void {
  consentListeners.push(listener);
  return () => {
    consentListeners = consentListeners.filter((item) => item !== listener);
  };
}

function notifyConsentListeners(allowed: boolean): void {
  for (const listener of consentListeners) {
    try {
      listener(allowed);
    } catch {
      // Never allow listener errors to disrupt app state
    }
  }
}

/**
 * Ensures `window.dataLayer` and `window.gtag` exist and establishes Google Consent Mode v2
 * defaults (`denied`) BEFORE any tag configuration executes.
 */
function ensureGtagStubAndDefaultConsent(): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];

  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      // Google Tag / GTM specifically requires pushing the native Arguments object
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
  }

  if (!defaultConsentInitialized && !window.__studpalDefaultConsentSet) {
    defaultConsentInitialized = true;
    window.__studpalDefaultConsentSet = true;
    window.gtag('consent', 'default', getDefaultConsentSignals());
  } else if (window.__studpalDefaultConsentSet) {
    defaultConsentInitialized = true;
  }
}

/**
 * Initializes Google Tag Manager (`GTM-P4CD2KHR`, managing GA4 `G-DNBGFP9EP6`) safely and
 * idempotently. Never injects a duplicate `gtag/js` script when GTM is active so only ONE
 * Google container loads per page and duplicate `page_view` hits are prevented.
 */
export function initGoogleAnalytics(): boolean {
  if (typeof window === 'undefined') return false;

  try {
    const gtmId = getConfiguredGtmContainerId();
    const trimmedId = getConfiguredMeasurementId();
    if (!gtmId && !trimmedId) return false;

    ensureGtagStubAndDefaultConsent();

    if (!isAnalyticsTrackingPermitted()) {
      gtmConsentGranted = false;
      return false;
    }

    if (trimmedId) {
      window[`ga-disable-${trimmedId}`] = false;
    }

    if (gtmId) {
      const existingGtmScript = document.querySelector<HTMLScriptElement>(
        `script[data-gtm-id="${gtmId}"], script[src*="googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}"]`
      );
      if (!existingGtmScript) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
        const gtmScript = document.createElement('script');
        gtmScript.async = true;
        gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
        gtmScript.setAttribute('data-gtm-id', gtmId);
        document.head.appendChild(gtmScript);
      }

      window.gtag?.('consent', 'update', buildConsentSignals(true));
      gtmConsentGranted = true;
      window.__studpalGtmContainerId = gtmId;
      if (trimmedId) {
        gaConfiguredId = trimmedId;
      }
      return true;
    }

    if (trimmedId) {
      const existingScript = document.querySelector<HTMLScriptElement>(
        `script[data-ga-id="${trimmedId}"], script[src*="googletagmanager.com/gtag/js?id="]`
      );

      if (!existingScript) {
        const script = document.createElement('script');
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(trimmedId)}`;
        script.setAttribute('data-ga-id', trimmedId);
        document.head.appendChild(script);
      }

      window.gtag?.('consent', 'update', buildConsentSignals(true));
      gtmConsentGranted = true;

      if (window.__studpalGaConfiguredId === trimmedId && gaConfiguredId !== trimmedId) {
        gaConfiguredId = trimmedId;
      }

      if (gaConfiguredId !== trimmedId) {
        const siteEnvironment = resolveAnalyticsEnvironment();
        const debugMode = isAnalyticsDebugModeEnabled();

        window.gtag?.('js', new Date());
        window.gtag?.('config', trimmedId, {
          send_page_view: false,
          anonymize_ip: true,
          site_environment: siteEnvironment,
          ...(debugMode ? { debug_mode: true } : {}),
        });

        window.__studpalGaConfiguredId = trimmedId;
        gaConfiguredId = trimmedId;
      }
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Synchronizes GTM (`GTM-P4CD2KHR`) / GA4 (`G-DNBGFP9EP6`) consent state,
 * Google Consent Mode v2 signals, and cookies with the visitor's preference.
 */
export function syncAnalyticsWithConsent(allowed: boolean): void {
  const nextAllowed = Boolean(allowed);
  setAnalyticsConsentState(nextAllowed);

  if (typeof window === 'undefined') return;

  try {
    const gtmId = getConfiguredGtmContainerId();
    const trimmedId = getConfiguredMeasurementId();
    if (!gtmId && !trimmedId) {
      notifyConsentListeners(nextAllowed);
      return;
    }

    ensureGtagStubAndDefaultConsent();

    if (!nextAllowed) {
      window.gtag?.('consent', 'update', buildConsentSignals(false));
      gaConfiguredId = null;
      gtmConsentGranted = false;
      expireGoogleAnalyticsCookies();
      notifyConsentListeners(false);
      return;
    }

    if (trimmedId) {
      window[`ga-disable-${trimmedId}`] = false;
    }
    initGoogleAnalytics();
    notifyConsentListeners(true);
  } catch {
    // Analytics consent synchronization must never crash the site
  }
}

/**
 * Sends a sanitized GA4 event via `gtag` / `dataLayer` through GTM (`GTM-P4CD2KHR` → `G-DNBGFP9EP6`)
 * if and only if analytics tracking is permitted. Never throws.
 */
export function trackEvent(eventName: string, params?: AnalyticsEventParams): boolean {
  if (typeof window === 'undefined') return false;

  try {
    if (!isAnalyticsTrackingPermitted()) {
      return false;
    }

    const gtmId = getConfiguredGtmContainerId();
    const trimmedId = getConfiguredMeasurementId();
    if (!gtmId && !trimmedId) {
      return false;
    }

    const needsInit = !gtmConsentGranted || (!gtmId && Boolean(trimmedId) && gaConfiguredId !== trimmedId);
    if (needsInit) {
      const ready = initGoogleAnalytics();
      if (!ready) return false;
    }

    const normalizedName = normalizeEventName(eventName);
    if (!normalizedName) return false;

    const siteEnvironment = resolveAnalyticsEnvironment();
    const debugMode = isAnalyticsDebugModeEnabled();
    const sanitizedParams = sanitizeEventParams(params);

    const payload: Record<string, AnalyticsParamValue> = {
      ...sanitizedParams,
      site_environment: siteEnvironment,
      ...(debugMode ? { debug_mode: true } : {}),
    };

    if (typeof window.gtag === 'function') {
      window.gtag('event', normalizedName, payload);
      return true;
    }

    return false;
  } catch {
    return false;
  }
}

export function resetAnalyticsInternalStateForTests(): void {
  gaConfiguredId = null;
  gtmConsentGranted = false;
  defaultConsentInitialized = false;
  consentListeners = [];
}
