import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildConsentSignals,
  getDefaultConsentSignals,
  isAnalyticsTrackingPermitted,
  resetAnalyticsConsentStateForTests,
  setAnalyticsConsentState,
} from './consent';
import {
  captureInitialUtmParams,
  DEFAULT_GA_MEASUREMENT_ID,
  DEFAULT_GTM_CONTAINER_ID,
  getConfiguredGtmContainerId,
  getConfiguredMeasurementId,
  normalizeEventName,
  resetAnalyticsInternalStateForTests,
  resolveAnalyticsEnvironment,
  sanitizeEventParams,
  sanitizeUrlForAnalytics,
  syncAnalyticsWithConsent,
  trackEvent,
} from './analytics';
import {
  GA4_KEY_EVENT_RECOMMENDATIONS,
  trackAndroidDownloadClick,
  trackBlogArticleView,
  trackGenerateLead,
  trackLogin,
  trackPageView,
  trackSignUp,
} from './events';
import { classifyBlogDestination, resolveContentGroup } from './pageTracking';

function createMockBrowserEnvironment(initialHref = 'https://ais-pre-demo.run.app/pricing?utm_source=linkedin&utm_medium=social&email=student@example.com') {
  const localStore = new Map<string, string>();
  const sessionStore = new Map<string, string>();
  const appendedScripts: Array<{ src: string; attrs: Record<string, string>; removed: boolean }> = [];
  const dataLayer: unknown[] = [];

  const mockWindow: Record<string, unknown> = {
    location: new URL(initialHref),
    dataLayer,
    localStorage: {
      getItem: (k: string) => localStore.get(k) ?? null,
      setItem: (k: string, v: string) => {
        localStore.set(k, v);
      },
      removeItem: (k: string) => {
        localStore.delete(k);
      },
    },
    sessionStorage: {
      getItem: (k: string) => sessionStore.get(k) ?? null,
      setItem: (k: string, v: string) => {
        sessionStore.set(k, v);
      },
      removeItem: (k: string) => {
        sessionStore.delete(k);
      },
    },
  };

  const mockDocument: Record<string, unknown> = {
    title: 'StudPal Pricing | Choose Your Study Plan',
    referrer: 'https://www.google.com/',
    cookie: '',
    head: {
      appendChild: (node: { src: string; attrs: Record<string, string>; removed: boolean }) => {
        appendedScripts.push(node);
      },
    },
    createElement: () => {
      const el = {
        async: false,
        src: '',
        attrs: {} as Record<string, string>,
        removed: false,
        setAttribute(k: string, v: string) {
          this.attrs[k] = v;
        },
        remove() {
          this.removed = true;
        },
      };
      return el;
    },
    querySelector: (selector: string) => {
      return (
        appendedScripts.find(
          (s) =>
            !s.removed &&
            ((s.attrs['data-ga-id'] && selector.includes(s.attrs['data-ga-id'])) ||
              (s.attrs['data-gtm-id'] && selector.includes(s.attrs['data-gtm-id'])) ||
              (s.src && selector.includes(s.src)))
        ) ?? null
      );
    },
  };

  return { mockWindow, mockDocument, appendedScripts, dataLayer, localStore, sessionStore };
}

test('Consent Mode v2 enables analytics_storage by default while keeping all ad signals permanently denied', () => {
  assert.deepEqual(getDefaultConsentSignals(), {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });

  assert.deepEqual(buildConsentSignals(true), {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });

  assert.deepEqual(buildConsentSignals(false), {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
});

test('Measurement ID validator accepts real GA4 IDs and rejects placeholders or empty values', () => {
  assert.equal(getConfiguredMeasurementId('G-ABC1234567'), 'G-ABC1234567');
  assert.equal(getConfiguredMeasurementId('g-xyz98765'), 'G-XYZ98765');
  assert.equal(getConfiguredMeasurementId('G-XXXXXXXXXX'), null);
  assert.equal(getConfiguredMeasurementId('UA-123456-1'), null);
  assert.equal(getConfiguredMeasurementId(''), null);
  assert.equal(getConfiguredMeasurementId(null), null);
});

test('Environment resolution tags preview/dev hosts accurately without fabricating production', () => {
  assert.equal(resolveAnalyticsEnvironment('localhost'), 'development');
  assert.equal(resolveAnalyticsEnvironment('ais-pre-abc123.run.app'), 'preview');
  assert.equal(resolveAnalyticsEnvironment('studpal-demo.vercel.app'), 'preview');
  assert.equal(resolveAnalyticsEnvironment('127.0.0.1'), 'development');
});

test('URL and parameter sanitizers preserve UTMs while stripping sensitive query params and PII values', () => {
  const cleanedUrl = sanitizeUrlForAnalytics(
    'https://ais-pre-demo.run.app/contact?utm_source=reddit&utm_medium=organic&utm_campaign=launch&email=alex@uni.edu&token=secret123#fragment'
  );
  assert.equal(
    cleanedUrl,
    'https://ais-pre-demo.run.app/contact?utm_source=reddit&utm_medium=organic&utm_campaign=launch'
  );

  // Also reject PII stuffed inside a UTM param
  const cleanedPiiUtm = sanitizeUrlForAnalytics(
    'https://ais-pre-demo.run.app/?utm_source=alex@uni.edu&utm_medium=email'
  );
  assert.equal(cleanedPiiUtm, 'https://ais-pre-demo.run.app/?utm_medium=email');

  const cleanedParams = sanitizeEventParams({
    form_name: 'contact_support_form',
    plan_name: 'StudPal Premium',
    email: 'alex@university.edu',
    phone: '+44 7700 900123',
    fullName: 'Alex Taylor',
    search_term: 'contact alex@university.edu please',
    inquiry_category: 'Technical Support',
  });

  assert.equal(cleanedParams.form_name, 'contact_support_form');
  assert.equal(cleanedParams.plan_name, 'StudPal Premium');
  assert.equal(cleanedParams.inquiry_category, 'Technical Support');
  assert.equal(cleanedParams.email, undefined);
  assert.equal(cleanedParams.phone, undefined);
  assert.equal(cleanedParams.fullname, undefined);
  assert.equal(cleanedParams.search_term, undefined);
});

test('Event names normalize cleanly to lowercase snake_case and routes map to content groups', () => {
  assert.equal(normalizeEventName('Pricing CTA Click'), 'pricing_cta_click');
  assert.equal(resolveContentGroup('/'), 'home');
  assert.equal(resolveContentGroup('/how-it-works'), 'how_it_works');
  assert.equal(resolveContentGroup('/blog/how-to-build-a-study-schedule'), 'blog_article');
  assert.equal(resolveContentGroup('/blog/category/exam-preparation'), 'blog_category');
  assert.equal(classifyBlogDestination('/pricing'), 'pricing');
  assert.equal(classifyBlogDestination('/how-it-works'), 'product');
  assert.equal(classifyBlogDestination('/blog/another-post'), 'related_article');
});

test('Direct GA4 fallback lifecycle (when GTM is disabled) respects consent, loads gtag.js once with send_page_view:false, guards inactive downloads & unconfirmed conversions, and preserves initial UTMs', () => {
  const prevWindow = (globalThis as Record<string, unknown>).window;
  const prevDocument = (globalThis as Record<string, unknown>).document;
  const prevMeasurementId = process.env.VITE_GA_MEASUREMENT_ID;
  const prevGtmId = process.env.VITE_GTM_CONTAINER_ID;

  try {
    process.env.VITE_GTM_CONTAINER_ID = 'disabled';
    process.env.VITE_GA_MEASUREMENT_ID = 'G-STUDPAL999';
    resetAnalyticsInternalStateForTests();
    resetAnalyticsConsentStateForTests();

    const env = createMockBrowserEnvironment();
    (globalThis as Record<string, unknown>).window = env.mockWindow;
    (globalThis as Record<string, unknown>).document = env.mockDocument;

    // 1. Capture initial UTM attribution without leaking email query param
    const firstUtm = captureInitialUtmParams();
    assert.equal(firstUtm?.utm_source, 'linkedin');
    assert.equal(firstUtm?.utm_medium, 'social');
    assert.equal(firstUtm?.landing_path, '/pricing');

    // Subsequent navigation must NOT overwrite original UTM attribution
    const secondUtm = captureInitialUtmParams('?utm_source=internal_override', '/blog');
    assert.equal(secondUtm?.utm_source, 'linkedin');

    // 2. Active by default unless visitor explicitly opted out
    assert.equal(isAnalyticsTrackingPermitted(), true);

    // Explicit opt-out blocks tracking immediately
    syncAnalyticsWithConsent(false);
    assert.equal(isAnalyticsTrackingPermitted(), false);
    assert.equal(trackPageView({ path: '/pricing' }), false);
    assert.equal(env.appendedScripts.length, 0);

    const findGtagCommand = (cmd: string, arg1: string): unknown[] | undefined => {
      const match = env.dataLayer.find((entry) => {
        if (!entry || typeof entry !== 'object') return false;
        const arr = Array.from(entry as ArrayLike<unknown>);
        return arr[0] === cmd && arr[1] === arg1;
      });
      return match ? Array.from(match as ArrayLike<unknown>) : undefined;
    };

    // 3. Re-grant analytics consent: only ONE Google tag script loads, config disables auto page_view
    syncAnalyticsWithConsent(true);
    syncAnalyticsWithConsent(true); // Idempotent second call must not append duplicate scripts
    assert.equal(env.appendedScripts.length, 1);
    assert.equal(env.mockWindow['ga-disable-G-STUDPAL999'], false);

    const consentDefaultCall = findGtagCommand('consent', 'default');
    assert.ok(consentDefaultCall, 'Consent Mode v2 default signal must be registered');
    assert.deepEqual(consentDefaultCall[2], getDefaultConsentSignals());

    const configCall = findGtagCommand('config', 'G-STUDPAL999');
    assert.ok(configCall, 'gtag config must run for Measurement ID');
    assert.equal((configCall[2] as Record<string, unknown>).send_page_view, false);

    // 4. Android download event MUST NOT fire while appDownloads.android.status === 'not_ready'
    assert.equal(
      trackAndroidDownloadClick({ downloadSource: 'home_hero', distributionMethod: 'google_play' }),
      false
    );
    // Fires ONLY when genuinely active
    assert.equal(
      trackAndroidDownloadClick({
        downloadSource: 'home_hero',
        distributionMethod: 'google_play',
        isDownloadableOverride: true,
      }),
      true
    );

    // 5. Lead & auth conversions MUST require explicit confirmation
    assert.equal(
      trackGenerateLead({
        formName: 'contact_support_form',
        leadType: 'contact_support',
        confirmedByServer: false,
      }),
      false
    );
    assert.equal(
      trackGenerateLead({
        formName: 'contact_support_form',
        leadType: 'contact_support',
        inquiryCategory: 'Technical Support',
        confirmedByServer: true,
      }),
      true
    );
    assert.equal(trackSignUp({ method: 'email', confirmedByBackend: false }), false);
    assert.equal(trackLogin({ method: 'email', confirmedByBackend: false }), false);

    // 6. Blog article view & page_view fire with environment tag
    assert.equal(
      trackBlogArticleView({
        articleTitle: 'Active Recall Guide',
        articleCategory: 'Study Techniques',
        articleSlug: 'active-recall-guide',
      }),
      true
    );
    assert.equal(trackPageView({ path: '/blog/active-recall-guide' }), true);

    // 7. Withdraw consent: sends Consent Mode v2 denied update and blocks further events
    syncAnalyticsWithConsent(false);
    const consentUpdateDenied = env.dataLayer.find((entry) => {
      if (!entry || typeof entry !== 'object') return false;
      const arr = Array.from(entry as ArrayLike<unknown>);
      return (
        arr[0] === 'consent' &&
        arr[1] === 'update' &&
        (arr[2] as Record<string, unknown>)?.analytics_storage === 'denied'
      );
    });
    assert.ok(consentUpdateDenied, 'Consent Mode v2 denied update must be sent on revocation');
    assert.equal(trackEvent('hero_cta_click', { button_text: 'Get StudPal' }), false);

    // 8. Verify key event recommendations match policy
    assert.equal(GA4_KEY_EVENT_RECOMMENDATIONS.generate_lead.recommended, true);
    assert.equal(GA4_KEY_EVENT_RECOMMENDATIONS.sign_up.recommended, true);
    assert.equal(GA4_KEY_EVENT_RECOMMENDATIONS.pricing_cta_click.recommended, false);
  } finally {
    setAnalyticsConsentState(false);
    resetAnalyticsConsentStateForTests();
    resetAnalyticsInternalStateForTests();
    if (prevMeasurementId === undefined) {
      delete process.env.VITE_GA_MEASUREMENT_ID;
    } else {
      process.env.VITE_GA_MEASUREMENT_ID = prevMeasurementId;
    }
    if (prevGtmId === undefined) {
      delete process.env.VITE_GTM_CONTAINER_ID;
    } else {
      process.env.VITE_GTM_CONTAINER_ID = prevGtmId;
    }
    if (prevWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      (globalThis as Record<string, unknown>).window = prevWindow;
    }
    if (prevDocument === undefined) {
      delete (globalThis as Record<string, unknown>).document;
    } else {
      (globalThis as Record<string, unknown>).document = prevDocument;
    }
  }
});

test('Confirmed GTM-P4CD2KHR container + GA4 G-DNBGFP9EP6 loads exactly once without duplicate gtag/js tags and honors Consent Mode v2', () => {
  const prevWindow = (globalThis as Record<string, unknown>).window;
  const prevDocument = (globalThis as Record<string, unknown>).document;
  const prevMeasurementId = process.env.VITE_GA_MEASUREMENT_ID;
  const prevGtmId = process.env.VITE_GTM_CONTAINER_ID;

  try {
    delete process.env.VITE_GA_MEASUREMENT_ID;
    delete process.env.VITE_GTM_CONTAINER_ID;
    resetAnalyticsInternalStateForTests();
    resetAnalyticsConsentStateForTests();

    assert.equal(DEFAULT_GTM_CONTAINER_ID, 'GTM-P4CD2KHR');
    assert.equal(DEFAULT_GA_MEASUREMENT_ID, 'G-DNBGFP9EP6');
    assert.equal(getConfiguredGtmContainerId(), 'GTM-P4CD2KHR');
    assert.equal(getConfiguredMeasurementId(), 'G-DNBGFP9EP6');

    const env = createMockBrowserEnvironment();
    // Simulate index.html having already loaded GTM-P4CD2KHR once
    env.mockWindow.__studpalDefaultConsentSet = true;
    env.mockWindow.__studpalGtmContainerId = 'GTM-P4CD2KHR';
    env.appendedScripts.push({
      src: 'https://www.googletagmanager.com/gtm.js?id=GTM-P4CD2KHR',
      attrs: { 'data-gtm-id': 'GTM-P4CD2KHR' },
      removed: false,
    });
    (globalThis as Record<string, unknown>).window = env.mockWindow;
    (globalThis as Record<string, unknown>).document = env.mockDocument;

    // Fires SPA page_view & custom events without injecting a second GTM or gtag/js script
    assert.equal(trackPageView({ path: '/pricing' }), true);
    assert.equal(env.appendedScripts.length, 1);
    assert.equal(
      trackGenerateLead({
        formName: 'contact_support_form',
        leadType: 'contact_support',
        confirmedByServer: true,
      }),
      true
    );

    // Must NOT emit duplicate gtag('config', ...) when GTM manages the GA4 Google tag
    const duplicateConfigCall = env.dataLayer.find((entry) => {
      if (!entry || typeof entry !== 'object') return false;
      const arr = Array.from(entry as ArrayLike<unknown>);
      return arr[0] === 'config';
    });
    assert.equal(duplicateConfigCall, undefined, 'GTM mode must not duplicate gtag config calls');

    const consentUpdateGranted = env.dataLayer.find((entry) => {
      if (!entry || typeof entry !== 'object') return false;
      const arr = Array.from(entry as ArrayLike<unknown>);
      return (
        arr[0] === 'consent' &&
        arr[1] === 'update' &&
        (arr[2] as Record<string, unknown>)?.analytics_storage === 'granted'
      );
    });
    assert.ok(consentUpdateGranted, 'Consent Mode v2 granted update must be sent to GTM');

    // Explicit opt-out -> sends denied update and blocks further events
    syncAnalyticsWithConsent(false);
    assert.equal(trackPageView({ path: '/blog' }), false);
  } finally {
    setAnalyticsConsentState(false);
    resetAnalyticsConsentStateForTests();
    resetAnalyticsInternalStateForTests();
    if (prevMeasurementId === undefined) {
      delete process.env.VITE_GA_MEASUREMENT_ID;
    } else {
      process.env.VITE_GA_MEASUREMENT_ID = prevMeasurementId;
    }
    if (prevGtmId === undefined) {
      delete process.env.VITE_GTM_CONTAINER_ID;
    } else {
      process.env.VITE_GTM_CONTAINER_ID = prevGtmId;
    }
    if (prevWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      (globalThis as Record<string, unknown>).window = prevWindow;
    }
    if (prevDocument === undefined) {
      delete (globalThis as Record<string, unknown>).document;
    } else {
      (globalThis as Record<string, unknown>).document = prevDocument;
    }
  }
});
