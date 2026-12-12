# StudPal — Google Analytics 4 (GA4) Implementation Documentation

Internal technical reference for the StudPal marketing website's GA4 measurement, conversion tracking, consent architecture, and validation workflow.

---

## 1. Existing GA4 Implementation Discovered

During the pre-implementation audit of the StudPal React 19 + Vite SPA (`BrowserRouter`):
- **Existing integration:** Dynamic `gtag.js` injection in `src/utils/analytics.ts`, gated by the existing Cookie Consent Manager (`src/utils/cookieConsent.ts` + `src/components/modals/CookieConsentManager.tsx`).
- **Measurement ID variable:** `VITE_GA_MEASUREMENT_ID` (public Vite environment variable documented in `.env.example`; no Measurement ID or private secret is hardcoded in source code).
- **Previous gaps resolved by this implementation:**
  - `send_page_view: true` previously fired only once on initial script injection and did not record client-side SPA route transitions or browser back/forward navigation.
  - Google Consent Mode v2 default signals (`denied`) were not set prior to tag configuration.
  - Blog pages (`Blog.tsx`, `BlogCategory.tsx`, `BlogPost.tsx`) had no article-view, scroll-depth, CTA, or internal-navigation tracking.
  - Contact form lacked `form_start`, `form_validation_error`, `form_submit`, and GA4 recommended `generate_lead` (post-server-confirmation only).
  - Outbound links, FAQ internal search, UTM session attribution, PII sanitization, and environment tagging (`preview` vs `production`) were not implemented.
- **Preserved intact:** Existing Measurement ID env var (`VITE_GA_MEASUREMENT_ID`), single `gtag.js` loader, Cookie Consent banner/modal, Cookie Settings footer link, SEO/GSC readiness setup, BotID `/api/contact` protection, and all visual design tokens.

---

## 2. Confirmed GTM & GA4 Configuration Location

- **Google Tag Manager Container:** `GTM-P4CD2KHR` (installed once globally in `index.html` immediately after `<head>`, with standard `<noscript>` fallback immediately after `<body>`, and referenced via `DEFAULT_GTM_CONTAINER_ID` / optional `VITE_GTM_CONTAINER_ID`).
- **Google Analytics 4 Measurement ID:** `G-DNBGFP9EP6` (managed inside `GTM-P4CD2KHR` via the Google Tag on the `Initialization - All Pages` / `All Pages` trigger, and referenced via `DEFAULT_GA_MEASUREMENT_ID` / optional `VITE_GA_MEASUREMENT_ID`).
- **Optional Debug Override:** `VITE_GA_DEBUG_MODE` (`true` or `false`; or append `?ga_debug=1` in the URL for DebugView sessions).
- **Template File:** `.env.example` (contains blank optional override fields only — never commit private secrets).
- **Code Resolution Point:** `getConfiguredGtmContainerId()` and `getConfiguredMeasurementId()` in `src/analytics/analytics.ts`.
- **Single-Tag Discipline:** No separate `gtag/js` script is injected while `GTM-P4CD2KHR` is active, preventing duplicate tags and duplicate `page_view` hits.

---

## 3. Initialization Architecture

Centralized modular architecture under `src/analytics/` (with `src/utils/analytics.ts` preserved as a backward-compatible re-export bridge):

- `index.html` — Initializes `window.dataLayer`, `window.gtag`, Google Consent Mode v2 default signals, and loads `GTM-P4CD2KHR` once immediately after `<head>` (plus `<noscript>` immediately after `<body>`).
- `src/analytics/consent.ts` — Google Consent Mode v2 signal builders (`analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`), `localStorage` consent reader (`studpal_cookie_consent_v1`), permission check (`isAnalyticsTrackingPermitted()`), and GA cookie expiration (`_ga`, `_ga_*`, `_gid`, `_gat`).
- `src/analytics/analytics.ts` — Centralized GTM/GA4 transport layer (`initGoogleAnalytics()`, `syncAnalyticsWithConsent()`), script-deduplication guard, environment resolver (`resolveAnalyticsEnvironment()`), UTM attribution capture (`captureInitialUtmParams()`), URL & parameter PII sanitizers (`sanitizeUrlForAnalytics()`, `sanitizeEventParams()`), and error-safe `trackEvent()`.
- `src/analytics/events.ts` — Typed event functions for page views, engagement, marketing CTAs, pricing, blog, contact forms, download readiness, and backend-guarded auth helpers.
- `src/analytics/pageTracking.ts` — Root `<AnalyticsRouteTracker />` component (mounted once in `src/App.tsx`) handling deduplicated SPA `page_view` tracking across all routes + browser back/forward + post-opt-in immediate tracking, global delegated `outbound_link_click` tracking, and reusable `useScrollDepthTracking()` hook (25%, 50%, 75%, 90%).

### Single Page-View Strategy (Zero Duplicates)
On initial document load, `GTM-P4CD2KHR` fires the Google Tag (`G-DNBGFP9EP6`) once and `index.html` sets `window.__studpalInitialPageViewSent = true` so `<AnalyticsRouteTracker />` does not emit a second initial `page_view`. For all subsequent React Router SPA navigations and browser back/forward transitions, `<AnalyticsRouteTracker />` waits one animation frame for `usePageSeo()` to update `document.title`, deduplicates by `pathname + search`, and sends a single `page_view` event via `window.gtag('event', 'page_view', ...)` into `dataLayer`. (Disable GA4 Enhanced Measurement's automatic *Page changes based on browser history events*, *Scrolls*, and *Outbound clicks* inside `G-DNBGFP9EP6` to avoid double-counting.)

---

## 4–6. Implemented Events Reference Table (Triggers & Parameters)

Every event automatically includes `site_environment` (`development` | `preview` | `staging` | `production`), plus `debug_mode: true` on non-production preview/dev hosts (or when `?ga_debug=1` is present). All URLs and parameters pass through PII sanitization before leaving the browser.

| Event Name | Category | Trigger | Key Parameters | Status |
|---|---|---|---|---|
| `page_view` | Engagement | Genuine initial load, SPA navigation, back/forward, or mid-visit analytics opt-in | `page_location`, `page_path`, `page_title`, `page_referrer`, `content_group`, `session_utm_source`, `session_utm_medium`, `session_utm_campaign` | Active (All routes) |
| `scroll` | Engagement | Visitor reaches 25%, 50%, 75%, or 90% scroll depth (max once per milestone per page view) | `percent_scrolled`, `content_type`, `page_location`, `page_path`, `article_slug`, `article_category` | Active (Home, How It Works, Pricing, FAQ, Contact, Blog & all articles) |
| `outbound_link_click` | Engagement | Visitor clicks any external `http(s)://` link | `link_url`, `link_domain`, `link_text`, `cta_location`, `page_location` | Active (Global delegated listener) |
| `internal_search` | Engagement | Debounced (800ms) FAQ search query of 2+ characters | `search_term` (PII-stripped), `search_location`, `results_count`, `page_location` | Active (`/faq`) |
| `navigation_click` | Marketing CTA | Click on Header brand, desktop nav, mobile drawer nav, or Footer navigation/product/legal links | `navigation_item`, `navigation_location`, `destination_path`, `page_location` | Active (Header & Footer) |
| `hero_cta_click` | Marketing CTA | Click on homepage hero store CTA buttons | `button_text`, `cta_location`, `page_location` | Active (`/`) |
| `feature_cta_click` | Marketing CTA | Click on Mylo showcase, Study Tools tabs, How It Works CTAs, or secondary feature CTAs | `feature_name`, `button_text`, `cta_location`, `page_location` | Active (`/`, `/how-it-works`, `/faq`, `/contact`) |
| `pricing_billing_toggle` | Pricing | Visitor switches Monthly / Yearly billing cycle | `billing_period` | Active (`/pricing`) |
| `pricing_plan_select` | Pricing | Visitor selects Free or Premium plan card CTA | `plan_name`, `plan_price_band`, `billing_period`, `cta_location`, `page_location` | Active (`/pricing`, `/` preview) |
| `pricing_cta_click` | Pricing | Click on any CTA on the Pricing page or homepage pricing preview | `button_text`, `page_location`, `cta_location`, `plan_name`, `billing_period` | Active (`/pricing`, `/` preview) |
| `pricing_faq_expand` | Pricing | Expanding a Pricing FAQ accordion item | `question_id`, `question_text`, `page_location` | Active (`/pricing`) |
| `blog_article_view` | Blog | Opening a published blog article (once per slug view) | `article_title`, `article_category`, `article_slug`, `reading_time`, `page_location` | Active (`/blog/:slug`) |
| `blog_cta_click` | Blog | Clicking product/app CTA inside blog directory, category hub, or article | `article_title`, `article_category`, `article_slug`, `cta_location`, `button_text`, `destination_path`, `page_location` | Active (`/blog`, `/blog/category/*`, `/blog/:slug`) |
| `blog_navigation_click` | Blog | Navigating from blog to product, pricing, category hub, related article, or blog index | `article_title`, `article_category`, `article_slug`, `cta_location`, `destination_path`, `destination_type`, `page_location` | Active (`/blog*`, `/` preview) |
| `contact_click` | Contact | Clicking direct `mailto:` inbox, support reason card, or FAQ support action | `contact_method`, `cta_location`, `page_location` | Active (`/contact`, `/faq`) |
| `form_start` | Contact | First interaction with any contact form field (once per submission cycle) | `form_name`, `form_location`, `page_location` | Active (`/contact`) |
| `form_validation_error` | Contact | Client-side validation fails on submit (field names only, never user values) | `form_name`, `error_count`, `invalid_fields`, `page_location` | Active (`/contact`) |
| `form_submit` | Contact | Validated contact form submission attempt dispatched | `form_name`, `inquiry_category`, `submission_configured`, `page_location` | Active (`/contact`) |
| `generate_lead` | Conversion | Fires **only** after `/api/contact` (or upstream Formspree) returns HTTP 2xx success | `form_name`, `lead_type`, `inquiry_category`, `page_location` | Active (`/contact`) — Zero PII |
| `contact_form_submit_error` | Contact | Server/network error during contact submission | `inquiry_category` | Active (`/contact`) |
| `android_download_click` | Download | Fires **only** when `appDownloads.android.status === 'available'` with a live URL | `platform: 'android'`, `download_source`, `distribution_method`, `page_location` | Prepared & Inactive (`not_ready`) |
| `sign_up` | Acquisition | Guarded helper (`confirmedByBackend: true`) | `method`, `user_type`, `page_location` | Prepared (Requires auth backend) |
| `login` | Acquisition | Guarded helper (`confirmedByBackend: true`) | `method`, `page_location` | Prepared (Requires auth backend) |
| `video_start` / `video_progress` / `video_complete` | Engagement | Prepared helpers for future marketing video embeds | `video_title`, `video_provider`, `video_percent`, `page_location` | Prepared (No videos currently on site) |

---

## 7. Key Event Recommendations (GA4 Admin)

Do **not** mark every engagement event as a Key Event. Configure only genuine business outcomes:

| Event | Mark as GA4 Key Event? | Rationale |
|---|---|---|
| `generate_lead` | **Yes** | Verified support/contact lead submission confirmed by server |
| `sign_up` | **Yes** (once active) | Confirmed account creation once registration backend is connected |
| `purchase` | **Only when live transactions exist** | Never fabricate from pricing clicks |
| `android_download_click` | Supporting conversion (once active) | Enable once official Google Play / APK URL is live |
| `pricing_cta_click`, `hero_cta_click`, `blog_cta_click` | **No** | Supporting marketing engagement metrics |

---

## 8. Consent & Privacy Implementation

- **Default Consent State:** Google Consent Mode v2 initializes before any config with:
  - `analytics_storage: 'denied'`
  - `ad_storage: 'denied'`
  - `ad_user_data: 'denied'`
  - `ad_personalization: 'denied'`
- **No Pre-Consent Tag Execution:** `gtag.js` is not loaded and zero GA4 events fire until the visitor clicks **Accept All** or enables **Analytics Cookies** in **Manage Preferences**.
- **Advertising Signals Permanently Denied:** Even when a user accepts Analytics, `ad_storage`, `ad_user_data`, and `ad_personalization` remain `'denied'`.
- **Consent Withdrawal:** Switching Analytics off or clicking **Withdraw Optional Consent** sets `window['ga-disable-<ID>'] = true`, sends `gtag('consent', 'update', { analytics_storage: 'denied', ... })`, removes the `gtag.js` script tag, and expires `_ga`, `_ga_*`, `_gid`, and `_gat` cookies.
- **Persistent Access:** Visitors can update preferences anytime via the **Cookie Settings** link in the Footer or the live preferences control on `/cookie-policy`.
- **PII Protection:** `sanitizeUrlForAnalytics()` and `sanitizeEventParams()` strip emails, phone numbers, names, passwords, tokens, and message contents. Contact form submissions never pass user inputs to GA4.
- **Cookie Policy Alignment:** `src/config/legalData.ts` and `src/pages/CookiePolicy.tsx` accurately list `studpal_cookie_consent_v1`, GA4 Consent Mode v2 cookies, and session-only `studpal_utm_attribution_v1`.

---

## 9. Preview and Production Configuration

StudPal has **not purchased its permanent domain yet**.
- On localhost (`development`) and AI Studio / Vercel preview URLs (`preview`), every event is tagged with `site_environment: 'preview'` (or `'development'`), `traffic_type: 'internal_preview'`, and `debug_mode: true`.
- Once StudPal purchases its official domain and configures `VITE_PRODUCTION_DOMAIN`, `VITE_PRODUCTION_BASE_URL`, `VITE_SITE_ENV=production`, and `VITE_ENABLE_INDEXING=true`:
  - `resolveAnalyticsEnvironment()` automatically emits `site_environment: 'production'`, `traffic_type: 'production'`, and disables automatic `debug_mode`.
  - No canonical URLs, sitemaps, or domain constants are fabricated prior to purchase.

---

## 10. Manual GA4 Administration Steps

Complete these steps inside **Google Analytics → Admin** for your StudPal GA4 property:
1. **Disable duplicate Enhanced Measurement scroll & automatic page-change events** (Data Streams → Web Stream → Enhanced Measurement → gear icon):
   - Keep **User Engagement** enabled.
   - Disable **Page changes based on browser history events** (StudPal's `<AnalyticsRouteTracker />` sends deduplicated `page_view` events with accurate titles and sanitized URLs).
   - Disable **Scrolls** (StudPal tracks 25%, 50%, 75%, and 90% milestones without double-counting 90%).
   - Disable **Outbound clicks** (StudPal fires `outbound_link_click` with sanitized URLs).
2. **Mark Key Events** (Admin → Data display → Events / Key events):
   - Toggle **Mark as key event** for `generate_lead` (and `sign_up` once registration is live).
3. **Register Custom Dimensions** (Admin → Data display → Custom definitions → Create custom dimension, Event-scoped):
   - `site_environment`, `cta_location`, `plan_name`, `billing_period`, `article_category`, `article_slug`, `destination_type`, `navigation_location`, `inquiry_category`, `percent_scrolled`, `download_source`.
4. **Filter Internal / Preview Traffic** (Admin → Data collection and modification → Data filters):
   - Activate the **Internal Traffic** filter targeting `traffic_type = internal_preview` (switch from *Testing* to *Active* after verifying in DebugView) so preview traffic does not pollute production conversion reports.
5. **After Domain Migration:**
   - Update your Web Data Stream's **Stream URL** to the purchased production HTTPS domain.
   - Confirm `VITE_GA_MEASUREMENT_ID` and `VITE_SITE_ENV=production` are set in Vercel Production environment variables.
   - Verify live `page_view` events arrive with `site_environment = production` and `traffic_type = production`.

---

## 11. DebugView Testing Instructions

1. Ensure `VITE_GA_MEASUREMENT_ID` is set in your deployment environment.
2. Open the site (on a preview host `debug_mode` is enabled automatically, or append `?ga_debug=1` to any URL).
3. Open **DevTools → Network** (filter by `google-analytics.com/g/collect` or `gtag/js`):
   - **Before accepting consent:** Confirm zero `gtag/js` and zero `g/collect` requests fire.
   - **Click "Accept All" in the privacy banner:** Confirm `gtag/js` loads once and one `page_view` request fires.
4. Open **GA4 → Admin → DebugView** and verify:
   - Navigating across `/`, `/how-it-works`, `/pricing`, `/blog`, `/blog/:slug`, `/faq`, `/contact`, and using browser Back/Forward fires exactly **one** `page_view` per route with matching `page_title`.
   - Clicking hero, pricing, and blog CTAs fires their respective events once per click.
   - Clicking unavailable Google Play / Apple Store buttons does **not** fire `android_download_click`.
   - Scrolling down a blog article fires `scroll` once each at `25`, `50`, `75`, and `90`.
   - Submitting `/contact` with invalid fields fires `form_validation_error` (no field values); submitting valid data fires `form_submit` and then `generate_lead` only after HTTP 200.
   - Withdrawing consent in **Cookie Settings** stops all subsequent `g/collect` requests and clears `_ga*` cookies.

---

## 12. Known Limitations

- **Unpurchased production domain:** Production domain validation and live production stream verification cannot be completed until the domain is purchased and attached.
- **Android download URL not ready:** `appDownloads.android.status` is `'not_ready'`, so `android_download_click` is intentionally inactive until a real Google Play or APK URL is configured in `src/config/site.ts`.
- **No web user accounts or checkout:** `sign_up`, `login`, and `purchase` require backend authentication/payment confirmation and are not triggered on the static marketing site.
- **No embedded marketing videos:** `video_start`, `video_progress`, and `video_complete` helpers are prepared in `src/analytics/events.ts` and ready to bind whenever a video player is added.
- **Live GA4 Realtime/DebugView in automated build environment:** `VITE_GA_MEASUREMENT_ID` is configured in the user's Vercel/deployment environment rather than committed to the repository, so live GA4 dashboard inspection must be confirmed on the deployed preview with `VITE_GA_MEASUREMENT_ID` active.

---

## 13. Future Android Application Tracking Requirements

When StudPal's Android mobile application launches:
- Create a dedicated **Android App Data Stream** (via Firebase Analytics linked to the same GA4 property) rather than reusing the Web Measurement ID inside Android native code.
- Never pass email addresses, phone numbers, passwords, auth tokens, or Supabase credentials as GA4 `user_id` or event parameters.
- If cross-device attribution is later needed, use an **opaque, non-reversible pseudonymous app account ID** only after authenticated login and explicit analytics consent on both platforms.
- Align core event names (`sign_up`, `login`, `purchase`) between the Android Firebase SDK and web GA4 property, and use Google Play Install Referrer / UTM parameters (`utm_source`, `utm_medium`, `utm_campaign`) on the Play Store URL once live so web-to-app acquisition channels attribute cleanly.
