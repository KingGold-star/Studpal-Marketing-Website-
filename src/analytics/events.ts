import { resolveAndroidDownloadState } from '../config/site';
import {
  getSanitizedPageLocation,
  getSanitizedPagePath,
  getSessionUtmAttribution,
  sanitizeUrlForAnalytics,
  trackEvent,
} from './analytics';

export type ScrollMilestone = 25 | 50 | 75 | 90;

export interface PageViewPayload {
  path?: string;
  search?: string;
  title?: string;
  referrer?: string;
  contentGroup?: string;
}

export function trackPageView(payload: PageViewPayload = {}): boolean {
  const path = payload.path ?? getSanitizedPagePath();
  const search = payload.search ?? (typeof window !== 'undefined' ? window.location.search : '');
  const fullLocation =
    typeof window !== 'undefined'
      ? sanitizeUrlForAnalytics(`${window.location.origin}${path}${search}`)
      : sanitizeUrlForAnalytics(`${path}${search}`);

  const title =
    payload.title ?? (typeof document !== 'undefined' ? document.title : 'StudPal');

  const referrer =
    payload.referrer !== undefined
      ? payload.referrer
      : typeof document !== 'undefined'
        ? document.referrer
        : '';

  const utm = getSessionUtmAttribution();

  return trackEvent('page_view', {
    page_location: fullLocation,
    page_path: path,
    page_title: title,
    ...(referrer ? { page_referrer: sanitizeUrlForAnalytics(referrer) } : {}),
    ...(payload.contentGroup ? { content_group: payload.contentGroup } : {}),
    ...(utm?.utm_source ? { session_utm_source: utm.utm_source } : {}),
    ...(utm?.utm_medium ? { session_utm_medium: utm.utm_medium } : {}),
    ...(utm?.utm_campaign ? { session_utm_campaign: utm.utm_campaign } : {}),
  });
}

export function trackScrollDepth(input: {
  percentScrolled: ScrollMilestone;
  contentType: 'blog_article' | 'marketing_page';
  articleSlug?: string;
  articleCategory?: string;
}): boolean {
  return trackEvent('scroll', {
    percent_scrolled: input.percentScrolled,
    content_type: input.contentType,
    page_location: getSanitizedPageLocation(),
    page_path: getSanitizedPagePath(),
    ...(input.articleSlug ? { article_slug: input.articleSlug } : {}),
    ...(input.articleCategory ? { article_category: input.articleCategory } : {}),
  });
}

export function trackOutboundLinkClick(input: {
  url: string;
  linkText?: string;
  ctaLocation?: string;
}): boolean {
  let linkDomain = '';
  try {
    linkDomain = new URL(input.url).hostname.toLowerCase();
  } catch {
    linkDomain = '';
  }

  return trackEvent('outbound_link_click', {
    link_url: sanitizeUrlForAnalytics(input.url),
    ...(linkDomain ? { link_domain: linkDomain } : {}),
    ...(input.linkText ? { link_text: input.linkText.trim().slice(0, 100) } : {}),
    ...(input.ctaLocation ? { cta_location: input.ctaLocation } : {}),
    page_location: getSanitizedPageLocation(),
  });
}

export function trackInternalSearch(input: {
  searchTerm: string;
  searchLocation: string;
  resultsCount: number;
}): boolean {
  const cleanedTerm = input.searchTerm.trim();
  if (cleanedTerm.length < 2) return false;

  return trackEvent('internal_search', {
    search_term: cleanedTerm.slice(0, 100),
    search_location: input.searchLocation,
    results_count: Math.max(0, Math.floor(input.resultsCount)),
    page_location: getSanitizedPageLocation(),
  });
}

/**
 * Video event helpers prepared for future marketing video embeds.
 * Not fired automatically because no marketing videos are currently embedded.
 */
export function trackVideoStart(input: { videoTitle: string; videoProvider?: string }): boolean {
  return trackEvent('video_start', {
    video_title: input.videoTitle,
    ...(input.videoProvider ? { video_provider: input.videoProvider } : {}),
    page_location: getSanitizedPageLocation(),
  });
}

export function trackVideoProgress(input: {
  videoTitle: string;
  videoPercent: 25 | 50 | 75;
}): boolean {
  return trackEvent('video_progress', {
    video_title: input.videoTitle,
    video_percent: input.videoPercent,
    page_location: getSanitizedPageLocation(),
  });
}

export function trackVideoComplete(input: { videoTitle: string }): boolean {
  return trackEvent('video_complete', {
    video_title: input.videoTitle,
    page_location: getSanitizedPageLocation(),
  });
}

export function trackHeroCtaClick(input: {
  buttonText: string;
  ctaLocation: string;
}): boolean {
  return trackEvent('hero_cta_click', {
    button_text: input.buttonText,
    cta_location: input.ctaLocation,
    page_location: getSanitizedPageLocation(),
  });
}

export function trackFeatureCtaClick(input: {
  featureName: string;
  buttonText: string;
  ctaLocation?: string;
}): boolean {
  return trackEvent('feature_cta_click', {
    feature_name: input.featureName,
    button_text: input.buttonText,
    ...(input.ctaLocation ? { cta_location: input.ctaLocation } : {}),
    page_location: getSanitizedPageLocation(),
  });
}

export function trackPricingCtaClick(input: {
  buttonText: string;
  ctaLocation: string;
  planName?: string;
  billingPeriod?: 'monthly' | 'yearly';
}): boolean {
  return trackEvent('pricing_cta_click', {
    button_text: input.buttonText,
    cta_location: input.ctaLocation,
    page_location: getSanitizedPageLocation(),
    ...(input.planName ? { plan_name: input.planName } : {}),
    ...(input.billingPeriod ? { billing_period: input.billingPeriod } : {}),
  });
}

export function trackPricingPlanSelect(input: {
  planName: string;
  planPriceBand: 'free' | 'paid_pending' | 'paid';
  billingPeriod: 'monthly' | 'yearly';
  ctaLocation: string;
}): boolean {
  return trackEvent('pricing_plan_select', {
    plan_name: input.planName,
    plan_price_band: input.planPriceBand,
    billing_period: input.billingPeriod,
    cta_location: input.ctaLocation,
    page_location: getSanitizedPageLocation(),
  });
}

export function trackPricingFaqExpand(input: {
  questionId: string;
  questionText?: string;
}): boolean {
  return trackEvent('pricing_faq_expand', {
    question_id: input.questionId,
    ...(input.questionText ? { question_text: input.questionText } : {}),
    page_location: getSanitizedPageLocation(),
  });
}

export function trackBlogArticleView(input: {
  articleTitle: string;
  articleCategory: string;
  articleSlug: string;
  readingTime?: string;
}): boolean {
  return trackEvent('blog_article_view', {
    article_title: input.articleTitle,
    article_category: input.articleCategory,
    article_slug: input.articleSlug,
    ...(input.readingTime ? { reading_time: input.readingTime } : {}),
    page_location: getSanitizedPageLocation(),
  });
}

export function trackBlogCtaClick(input: {
  articleTitle: string;
  articleCategory?: string;
  articleSlug?: string;
  ctaLocation: string;
  buttonText: string;
  destinationPath?: string;
}): boolean {
  return trackEvent('blog_cta_click', {
    article_title: input.articleTitle,
    cta_location: input.ctaLocation,
    button_text: input.buttonText,
    ...(input.articleCategory ? { article_category: input.articleCategory } : {}),
    ...(input.articleSlug ? { article_slug: input.articleSlug } : {}),
    ...(input.destinationPath ? { destination_path: input.destinationPath } : {}),
    page_location: getSanitizedPageLocation(),
  });
}

export function trackBlogNavigationClick(input: {
  articleTitle?: string;
  articleCategory?: string;
  articleSlug?: string;
  ctaLocation: string;
  destinationPath: string;
  destinationType: 'product' | 'pricing' | 'registration' | 'blog_category' | 'related_article' | 'blog_index' | 'other';
}): boolean {
  return trackEvent('blog_navigation_click', {
    cta_location: input.ctaLocation,
    destination_path: input.destinationPath,
    destination_type: input.destinationType,
    ...(input.articleTitle ? { article_title: input.articleTitle } : {}),
    ...(input.articleCategory ? { article_category: input.articleCategory } : {}),
    ...(input.articleSlug ? { article_slug: input.articleSlug } : {}),
    page_location: getSanitizedPageLocation(),
  });
}

export function trackContactClick(input: {
  contactMethod: string;
  ctaLocation?: string;
}): boolean {
  return trackEvent('contact_click', {
    contact_method: input.contactMethod,
    ...(input.ctaLocation ? { cta_location: input.ctaLocation } : {}),
    page_location: getSanitizedPageLocation(),
  });
}

export function trackNavigationClick(input: {
  navigationItem: string;
  navigationLocation: 'header_desktop' | 'header_mobile' | 'header_brand' | 'footer_navigation' | 'footer_product' | 'footer_legal';
  destinationPath?: string;
}): boolean {
  return trackEvent('navigation_click', {
    navigation_item: input.navigationItem,
    navigation_location: input.navigationLocation,
    ...(input.destinationPath ? { destination_path: input.destinationPath } : {}),
    page_location: getSanitizedPageLocation(),
  });
}

export function trackFormStart(input: {
  formName: string;
  formLocation?: string;
}): boolean {
  return trackEvent('form_start', {
    form_name: input.formName,
    ...(input.formLocation ? { form_location: input.formLocation } : {}),
    page_location: getSanitizedPageLocation(),
  });
}

export function trackFormValidationError(input: {
  formName: string;
  invalidFields: readonly string[];
}): boolean {
  return trackEvent('form_validation_error', {
    form_name: input.formName,
    error_count: input.invalidFields.length,
    invalid_fields: input.invalidFields.join(',').slice(0, 100),
    page_location: getSanitizedPageLocation(),
  });
}

export function trackFormSubmit(input: {
  formName: string;
  inquiryCategory: string;
  submissionConfigured: boolean;
}): boolean {
  return trackEvent('form_submit', {
    form_name: input.formName,
    inquiry_category: input.inquiryCategory,
    submission_configured: input.submissionConfigured,
    page_location: getSanitizedPageLocation(),
  });
}

/**
 * Fires GA4 recommended `generate_lead` ONLY after verified backend/form-service confirmation.
 * Strictly prohibits sending names, emails, phone numbers, or message text.
 */
export function trackGenerateLead(input: {
  formName: string;
  leadType: string;
  inquiryCategory?: string;
  confirmedByServer: boolean;
}): boolean {
  if (!input.confirmedByServer) {
    return false;
  }

  return trackEvent('generate_lead', {
    form_name: input.formName,
    lead_type: input.leadType,
    ...(input.inquiryCategory ? { inquiry_category: input.inquiryCategory } : {}),
    page_location: getSanitizedPageLocation(),
  });
}

/**
 * Fires `android_download_click` ONLY when an active Android distribution URL is configured
 * and live (`status === 'available'`). Never fires for unavailable/coming-soon buttons.
 */
export function trackAndroidDownloadClick(input: {
  downloadSource: string;
  distributionMethod: 'google_play' | 'apk';
  isDownloadableOverride?: boolean;
}): boolean {
  const isActive =
    input.isDownloadableOverride !== undefined
      ? input.isDownloadableOverride
      : resolveAndroidDownloadState().isDownloadable;

  if (!isActive) {
    return false;
  }

  return trackEvent('android_download_click', {
    platform: 'android',
    download_source: input.downloadSource,
    distribution_method: input.distributionMethod,
    page_location: getSanitizedPageLocation(),
  });
}

/**
 * GA4 recommended `sign_up` helper — strictly guarded by `confirmedByBackend: true`.
 * Never invoke on button clicks. Ready for wiring once verified web/app registration exists.
 */
export function trackSignUp(input: {
  method: string;
  userType?: string;
  confirmedByBackend: boolean;
}): boolean {
  if (!input.confirmedByBackend) {
    return false;
  }

  return trackEvent('sign_up', {
    method: input.method,
    ...(input.userType ? { user_type: input.userType } : {}),
    page_location: getSanitizedPageLocation(),
  });
}

/**
 * GA4 recommended `login` helper — strictly guarded by `confirmedByBackend: true`.
 * Ready for wiring once a supported marketing-to-product authentication flow exists.
 */
export function trackLogin(input: {
  method: string;
  confirmedByBackend: boolean;
}): boolean {
  if (!input.confirmedByBackend) {
    return false;
  }

  return trackEvent('login', {
    method: input.method,
    page_location: getSanitizedPageLocation(),
  });
}

export const GA4_KEY_EVENT_RECOMMENDATIONS = {
  sign_up: { recommended: true, note: 'Key conversion once verified registration backend exists' },
  generate_lead: { recommended: true, note: 'Key conversion on verified contact form submission' },
  purchase: { recommended: false, note: 'Mark as key event only when live web transactions exist' },
  pricing_cta_click: { recommended: false, note: 'Supporting engagement metric' },
  hero_cta_click: { recommended: false, note: 'Supporting engagement metric' },
  blog_cta_click: { recommended: false, note: 'Supporting engagement metric' },
  android_download_click: {
    recommended: false,
    note: 'Supporting conversion metric once Android distribution URL is live',
  },
} as const;
