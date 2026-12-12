export {
  captureInitialUtmParams,
  getConfiguredMeasurementId,
  getSanitizedPageLocation,
  getSanitizedPagePath,
  getSessionUtmAttribution,
  initGoogleAnalytics,
  isAnalyticsDebugModeEnabled,
  normalizeEventName,
  resolveAnalyticsEnvironment,
  sanitizeEventParams,
  sanitizeUrlForAnalytics,
  subscribeToAnalyticsConsentChange,
  syncAnalyticsWithConsent,
  trackEvent,
} from '../analytics/analytics';

export type {
  AnalyticsEventParams,
  AnalyticsParamValue,
  UtmAttribution,
} from '../analytics/analytics';

export {
  ANALYTICS_CONSENT_STORAGE_KEY,
  buildConsentSignals,
  expireGoogleAnalyticsCookies,
  getDefaultConsentSignals,
  isAnalyticsTrackingPermitted,
  readAnalyticsConsentFromStorage,
} from '../analytics/consent';

export type { GoogleConsentSignals, GoogleConsentState } from '../analytics/consent';

export {
  GA4_KEY_EVENT_RECOMMENDATIONS,
  trackAndroidDownloadClick,
  trackBlogArticleView,
  trackBlogCtaClick,
  trackBlogNavigationClick,
  trackContactClick,
  trackFeatureCtaClick,
  trackFormStart,
  trackFormSubmit,
  trackFormValidationError,
  trackGenerateLead,
  trackHeroCtaClick,
  trackInternalSearch,
  trackLogin,
  trackNavigationClick,
  trackOutboundLinkClick,
  trackPageView,
  trackPricingCtaClick,
  trackPricingFaqExpand,
  trackPricingPlanSelect,
  trackScrollDepth,
  trackSignUp,
  trackVideoComplete,
  trackVideoProgress,
  trackVideoStart,
} from '../analytics/events';
