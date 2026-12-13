# StudPal Admin Portal — QA, Functional Testing & Bug Fix Report

**Date:** 2026-12-13  
**Scope:** End-to-end quality assurance, security audit, public-site integration verification, responsive/accessibility inspection, and targeted bug fixing across the `/adminoffice/*` Admin Portal and supporting Firebase/SEO infrastructure.  
**Environment Status:** Pre-domain staging (`domainStatus: 'not_purchased'`, `VITE_SITE_ENV` non-production, `VITE_ENABLE_INDEXING` disabled).

---

## 1. Executive Summary

All 11 modules of the StudPal Admin Portal under `/adminoffice/*`, authentication guards, Firebase Firestore integration, `firestore.rules`, `firestore.indexes.json`, `/api/contact`, `functions/src/index.ts`, and public website SEO/blog integrations were inspected and verified.

During QA, **6 concrete defects** (1 critical pre-domain SEO safety bypass, 1 RBAC UI lockout mismatch, 1 Super Admin self-lockout edge case, 1 misleading static-vs-CMS blog draft UX issue, multiple unpurchased `studpal.app` string leaks in admin tools, and form/modal accessibility & mobile layout defects) were identified and fixed without weakening `firestore.rules` or `storage.rules`.

### Verification Coverage & Environment Constraints
- **Automated Unit & Security Rules Verification:** `59 / 59` tests passed across `firestore.rules.test.ts`, `src/firebase/validators.test.ts`, `src/pages/admin/adminFoundation.test.ts`, `src/config/seo.test.ts`, `src/config/botid.test.ts`, `src/analytics/analytics.test.ts`, `src/config/site.test.ts`, `src/config/legal.test.ts`, and `src/utils/imageOptimization.test.ts`.  
  *(Note: Running the separate unrelated `src/utils/animationSystem.test.ts` suite reports 3 pre-existing assertion drifts from an earlier session in `src/index.css`, `AndroidDownloadButton`, and `LegalDocumentLayout`; no animation/public UI files were altered in this Admin QA pass.)*
- **Live Non-Destructive Firestore & HTTP Probes:** Executed against live Firebase project `prefab-kit-r8p5g` (named database `ai-studio-studpalofficialm-385431dd-0d92-49af-9ec6-7c67190b2a9c`) and the running local server (`http://localhost:3000`). No test documents were written to production Firestore.
- **Browser Automation Limitation:** The Linux runtime container has no Chromium/Chrome/Playwright binary installed (`which chromium google-chrome playwright` returned exit code 1). Visual desktop/tablet/mobile DOM layout and interactive authenticated Google/Email-Password sign-in sessions were verified via static JSX/Tailwind CSS inspection, TypeScript/Vite build verification, and programmatic auth-policy/rules testing; interactive live browser sign-in with verified admin credentials remains a manual acceptance step.

---

## 2. Inspected Architecture

| Layer | Inspected Files | Role |
|---|---|---|
| Routing & Guards | `src/routes/AppRoutes.tsx`, `src/pages/admin/AdminRoutes.tsx`, `src/components/admin/AdminGuard.tsx`, `src/components/admin/AdminLayout.tsx`, `src/components/admin/adminNavigation.ts`, `src/components/admin/adminAuthPolicy.ts` | Lazy-loaded `/adminoffice/*` SPA routes, `/admin/*` redirects, RBAC enforcement, `noindex, nofollow` admin head |
| Firebase Client & Services | `src/firebase/firestoreClient.ts`, `src/firebase/authContext.tsx`, `src/firebase/services.ts`, `src/firebase/publicServices.ts`, `src/firebase/blogAdapter.ts`, `src/firebase/validators.ts`, `src/firebase/errorHandling.ts`, `src/firebase/types.ts` | Firestore client, Auth bootstrap & verification, admin CRUD, public read-only queries, validation, activity logging |
| Admin Modules (11 + Auth/Profile) | `AdminLogin.tsx`, `AdminOverview.tsx`, `AdminBlogs.tsx`, `AdminBlogEditor.tsx`, `AdminCategories.tsx`, `AdminSeo.tsx`, `AdminStructuredData.tsx`, `AdminEnquiries.tsx`, `AdminAnalytics.tsx`, `AdminMedia.tsx`, `AdminSettings.tsx`, `AdminUsers.tsx`, `AdminActivityLogs.tsx`, `AdminProfile.tsx` | Full administrative workspace |
| Rules, Indexes & Backend | `firestore.rules`, `storage.rules`, `firestore.indexes.json`, `api/contact.ts`, `functions/src/index.ts` | Security rules, composite indexes, server-side contact ingestion, GA4 Data API callable |
| Public Integration & SEO | `src/config/seo.ts`, `src/utils/seo.ts`, `src/pages/Blog.tsx`, `src/pages/BlogCategory.tsx`, `src/pages/BlogPost.tsx`, `src/pages/Contact.tsx`, `src/pages/NotFound.tsx` | Live SEO overrides, published blog merging, enquiry submission |

---

## 3. Bugs Found & Fixed

### Bug 1 (Critical) — Pre-Domain `noindex` Bypass & Relative Canonical Leak via Firestore Overrides
- **Root Cause:** In `src/utils/seo.ts` (`usePageSeo`), asynchronous Firestore page overrides (`pages/{pageId}`) applied `pageOverride?.robots || buildRobotsDirective(true, siteConfig)` directly. Because `AdminSeo.tsx` and `AdminStructuredData.tsx` default `robots` to `'index,follow'` when saving page documents, saving any page SEO or structured data entry in Firestore while `domainStatus === 'not_purchased'` (or on staging/preview) would overwrite `<meta name="robots" content="noindex, nofollow">` with `'index,follow'`. Additionally, `resolvedCanonical` passed relative canonical strings (e.g., `'/pricing'`) directly into `<link rel="canonical">` when `origin` was `null`, and `useBlogArticleSeo` could likewise emit unconfigured custom canonicals.
- **Fix Applied (`src/utils/seo.ts`):**
  - Added and exported `resolveEffectiveRobotsDirective` and `resolveEffectiveCanonicalUrl`.
  - Enforced `SEO_ROBOTS_DIRECTIVES.noindexStagingOrPreview` (`'noindex, nofollow'`) whenever `!isIndexable` or `!isProductionIndexingEnabled(config)`, regardless of Firestore `pageOverride.robots`.
  - Gated canonical URL output so `resolveEffectiveCanonicalUrl` strictly returns `null` whenever `hasConfiguredProductionDomain(config)` is `false`.
  - Updated both `usePageSeo` and `useBlogArticleSeo` to use these helpers.
- **Regression Test Added:** `src/config/seo.test.ts` (`Firestore SEO overrides cannot bypass pre-domain or staging noindex or emit relative canonicals pre-purchase`).

### Bug 2 — Pre-Domain Unpurchased `studpal.app` Domain Leaks Across Admin Modules
- **Root Cause:** Five admin components contained hardcoded `studpal.app` URLs/placeholders despite StudPal not having purchased a domain yet:
  - `src/pages/admin/AdminStructuredData.tsx`: `JSONLD_TEMPLATES.BreadcrumbList` hardcoded `item: 'https://studpal.app/'`, publishing an unpurchased domain into Firestore if inserted.
  - `src/pages/admin/AdminSeo.tsx`: Live SERP preview rendered `https://studpal.app${selectedDef.route}` and placeholder `https://studpal.app/... or /route`.
  - `src/pages/admin/AdminSettings.tsx`: Placeholders used `https://studpal.app`, `hello@studpal.app`, and `support@studpal.app`.
  - `src/pages/admin/AdminEnquiries.tsx`: Assignee placeholder used `support@studpal.app`.
  - `src/pages/admin/AdminUsers.tsx`: Email placeholder used `editor@studpal.app`.
- **Fix Applied:**
  - `AdminStructuredData.tsx`: Dynamically resolves `getProductionBaseUrl(siteConfig)` when configured and falls back to `'https://yourdomain.com/'` pre-purchase.
  - `AdminSeo.tsx`: Uses `getProductionBaseUrl(siteConfig)` in SERP preview or `(domain not configured)${selectedDef.route}`, uses `https://yourdomain.com/... or /route` placeholder, and shows an explicit pre-domain notice explaining `noindex, nofollow` stays enforced publicly until domain activation.
  - Replaced all unpurchased `studpal.app` placeholders in `AdminSettings.tsx`, `AdminEnquiries.tsx`, and `AdminUsers.tsx` with neutral `yourdomain.com` examples.
  - Kept the active bootstrap Super Admin Gmail (`studpalappofficial@gmail.com`) untouched.
- **Regression Test Added:** `src/pages/admin/adminFoundation.test.ts`.

### Bug 3 — Super Admin Locked Out of Editing `Archived` Enquiries in UI
- **Root Cause:** `firestore.rules` explicitly permits Super Admins to update `Archived` enquiries (`existing().status != 'Archived' || isSuperAdmin()`), whereas `src/pages/admin/AdminEnquiries.tsx` checked `selected.status === 'Archived'` without checking `role !== 'super_admin'`, hiding status/assignee inputs and the update button from Super Admins.
- **Fix Applied (`src/pages/admin/AdminEnquiries.tsx`):** Updated both the lock banner and the `Update Enquiry` button guard to `selected.status === 'Archived' && role !== 'super_admin'`, and added a clear note allowing Super Admins to reopen or reassign `Archived` enquiries.
- **Regression Test Added:** `src/pages/admin/adminFoundation.test.ts`.

### Bug 4 — Super Admin Self-Lockout Edge Case via Email Edit
- **Root Cause:** In `src/pages/admin/AdminUsers.tsx`, `role` and `status` were disabled when `isEditingSelf`, but the `email` input remained editable. Because `parseAdminDocStrict` (`adminAuthPolicy.ts`) and `firestore.rules` enforce email matching against Firebase Auth token email (`docEmail === firebaseUser.email`), altering one's own `/admins/{uid}` email immediately revokes active admin access (`unauthorized`).
- **Fix Applied (`src/pages/admin/AdminUsers.tsx`):** Disabled the `email` field when `isEditingSelf`, added a self-email mismatch guard inside `handleSubmit`, and updated the self-edit lock hint text.
- **Regression Test Added:** `src/pages/admin/adminFoundation.test.ts`.

### Bug 5 — Misleading Draft/Archived UX on Built-In Static Blog Slugs
- **Root Cause:** `src/pages/Blog.tsx` and `src/pages/BlogPost.tsx` fetch `Published` Firestore articles and fall back to bundled static guides (`src/config/blogData.ts`). When an editor opens a built-in guide in `AdminBlogEditor.tsx` (or edits a Firestore override with a matching static slug) and sets status to `Draft` or `Archived`, the Firestore document becomes private while the bundled static article remains publicly accessible at `/blog/<slug>`.
- **Fix Applied (`src/pages/admin/AdminBlogEditor.tsx` & `src/pages/admin/AdminBlogs.tsx`):**
  - `AdminBlogEditor.tsx`: Detects `getArticleBySlug(normalizedSlug)` and displays a clear warning beneath the `Status` selector whenever `status !== 'Published'` explaining that the built-in guide remains publicly live while the Firestore override stays private.
  - `AdminBlogs.tsx`: Labels each row's origin (`CMS` vs `Built-in`) and shows a `Built-in fallback live` indicator on non-published CMS overrides that share a slug with a built-in guide.

### Bug 6 — Accessibility, Keyboard Dismissal & Mobile Layout Defects
- **Root Cause:** Missing `htmlFor`/`id` label bindings, missing dialog ARIA roles/`Escape`/backdrop dismissal on modals, and minor narrow-viewport overflow risks.
- **Fixes Applied:**
  - `AdminSeo.tsx`: Bound `htmlFor`/`id` across all 10 form inputs/selects/textareas.
  - `AdminSettings.tsx`: Bound `htmlFor`/`id` across all 16 form inputs/textareas/checkboxes and updated the footer bar from `flex items-center` to `flex flex-col sm:flex-row sm:items-center justify-between gap-4`.
  - `AdminStructuredData.tsx`: Added `<label htmlFor="structured-data-json" className="sr-only">` and `aria-label` to the JSON-LD editor `<textarea>`.
  - `AdminEnquiries.tsx`: Bound `htmlFor`/`id` on Status and Assigned To fields, added `aria-label="Close enquiry details"` on the close button, and added `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, backdrop click dismissal, and `Escape` key handler to both detail and delete modals.
  - `AdminBlogEditor.tsx`: Added `overflow-x-auto whitespace-nowrap` to section tabs for 375px viewports, added `sr-only` label/`aria-label` on the JSON-LD `<textarea>`, and added `Escape` + backdrop click dismissal on the Preview modal.
  - `AdminAnalytics.tsx`: Added `flex-wrap` to the range toolbar and `aria-label="Refresh GA4 report"` on the refresh button.

---

## 4. Module-by-Module Functional QA

| Module / Route | Status | Verified Behaviour & Notes |
|---|---|---|
| **Auth & Guards** (`/adminoffice/login`, `/adminoffice/*`, `/admin/*`) | Pass | Google Sign-In + Email/Password login, no public sign-up (`createUserWithEmailAndPassword` absent), email verification required, strict `/admins/{uid}` UID/email/status/role verification, automatic bootstrap limited strictly to verified `studpalappofficial@gmail.com`, `/admin/*` safely redirects to `/adminoffice/*`, `sanitizeAdminRedirect` blocks open redirects. |
| **Dashboard Overview** (`/adminoffice/dashboard`) | Pass | Queries real Firestore counts (`blogs`, `pages`, `contactEnquiries`, `activityLogs`) and latest GA4 snapshot if present; graceful empty/error states; no fabricated metrics. |
| **Blog Management** (`/adminoffice/blog`) | Pass | Merges Firestore posts with built-in guides via `mergeAdminBlogPosts` without duplicate slugs, search/status/category filtering, 20-item pagination, quick publish/unpublish/delete for CMS posts, origin & static-fallback indicators. |
| **Blog Editor** (`/adminoffice/blog/new`, `/adminoffice/blog/edit/:id`) | Pass | Auto-slugify on new articles, content/SEO/JSON-LD tabs, `validateBlogPostInput` & `validateJsonLdInput` validation, live preview modal (`Escape`/backdrop close), static-slug draft warning, Storage deferred notice without `type="file"`. |
| **Categories** (`/adminoffice/categories`) | Pass | Create/edit/delete Firestore categories + visibility of built-in topic clusters; clean slug normalization & validation. |
| **SEO Manager** (`/adminoffice/seo`) | Pass | Persists overrides to `pages/{pageId}`; SERP preview now respects configured vs unconfigured domain; public pages enforce pre-domain `noindex, nofollow` and suppress unconfigured canonicals. |
| **Structured Data** (`/adminoffice/structured-data`) | Pass | Template insertion (no hardcoded `studpal.app`), strict JSON-LD allowlist & `<script>` breakout escaping via `validateJsonLdInput` / `safeSerializeJsonLd`, preview & reset to built-in schema. |
| **Contact Enquiries** (`/adminoffice/enquiries`) | Pass | Cursor-paginated queries (`contactEnquiries` ordered by `createdAt desc`), search/status filter, status/assignee updates (Super Admin can reopen `Archived`; Support Manager locked per rules), Super Admin delete, accessible modals. |
| **GA4 Analytics** (`/adminoffice/analytics`) | Pass | Queries `analyticsSnapshots` via composite index (`range ASC, date DESC`); displays real snapshots when `fetchGa4Report` Cloud Function is synced, or honest setup instructions without fake numbers when empty. |
| **Media Library** (`/adminoffice/media`) | Pass | Firebase Storage intentionally deferred on Spark plan (`vendor-firebase-storage` only dynamically referenced by Admin chunk, zero `type="file"` or upload triggers); gracefully shows Storage unavailable state and existing catalog if any. |
| **Website Settings** (`/adminoffice/settings`) | Pass | Super Admin only (`AdminGuard allowedRoles={['super_admin']}`); reads/writes `siteSettings/global` with URL/email validation and audit logging. |
| **Administrators** (`/adminoffice/users`) | Pass | Super Admin only; CRUD on `/admins/{uid}` with self-demotion, self-suspension, self-deletion, and self-email-change protections. |
| **Activity Logs** (`/adminoffice/activity`) | Pass | Cursor-paginated audit feed (`activityLogs` ordered by `timestamp desc`); rules restrict creation to active admins and forbid client update/delete (immutable). |
| **Admin Profile** (`/adminoffice/profile`) | Pass | Self display-name update, password reset email trigger, sign-out; strictly forbids role/UID/status escalation. |

---

## 5. Security, Rules & Access Control Audit

### Live Unauthenticated Firestore Probes (Executed against Live DB)
All unauthenticated probes returned `permission-denied` as expected without weakening `firestore.rules`:
- **Reads Denied (`permission-denied`):** `admins`, `contactEnquiries`, `activityLogs`, `analyticsSnapshots`, `media`, `blogs (where status == 'Draft')`, `blogs (where status == 'Archived')`, `blogs (unfiltered)`.
- **Writes Denied (`permission-denied`):** `admins/fake_uid`, `blogs/fake_post`, `pages/home`, `siteSettings/global`, `activityLogs/fake_log`, `categories/fake_cat`, `media/fake_media`, `contactEnquiries/fake_enq`.
- **Public Reads Allowed & Index-Verified:** `siteSettings/global`, `pages/home`, `categories`, `blogs (where status == 'Published' orderBy publishedAt desc)`, `blogs (where status == 'Published' and categorySlug == 'study-guides' orderBy publishedAt desc)`, `blogs (where status == 'Published' and slug == ...)`. All composite indexes in `firestore.indexes.json` resolved without missing-index errors.

### Security Controls Verified
- `firestore.rules` linted cleanly via `npx eslint firestore.rules` (0 errors, 0 warnings) and passed static/rules assertions in `firestore.rules.test.ts`.
- Draft/Archived blog articles remain unreadable to unauthenticated/non-admin users; contact enquiries remain private; administrators cannot escalate roles, modify `/admins/{uid}` without Super Admin permissions, or tamper with `activityLogs`.
- Browser bundle contains only standard public Firebase Web client configuration (`firebase-applet-config.json`), zero service-account secrets, zero admin credentials, and `/api/contact` sanitizes/validates server-side via BotID + schema validation before writing via Admin SDK.

### Documentation Discrepancy Noted (No Code Risk)
- Active code and security rules (`firestore.rules`, `storage.rules`, `src/firebase/firestoreClient.ts`, `src/pages/admin/AdminLogin.tsx`, and `src/pages/admin/adminFoundation.test.ts`) consistently enforce **`studpalappofficial@gmail.com`** as the bootstrap Super Admin email.
- Older reference documents (`FIREBASE_BACKEND_IMPLEMENTATION_REPORT.md`, `STUDPAL_FIREBASE_READINESS_REPORT.md`, `docs/firebase-backend-setup.md` if referencing older bootstrap notes) still mention `botopcollection26@gmail.com`. The active codebase is consistent on `studpalappofficial@gmail.com` and was preserved.

---

## 6. Public Website, Pre-Domain SEO & Bundle Isolation

- **Pre-Domain SEO Protection:** `dist/index.html` emits `<meta name="robots" content="noindex, nofollow" />`, `public/robots.txt` omits any `Sitemap:` directive and contains no `studpal.app` URLs, `public/sitemap.xml` contains zero fabricated `<loc>` entries, and `src/utils/seo.ts` now blocks Firestore `pages/*` overrides from overriding pre-domain/staging `noindex, nofollow` or emitting relative/unconfigured canonical URLs.
- **GTM & GA4 Integrity:** `dist/index.html` retains single `GTM-P4CD2KHR` injection; `G-DNBGFP9EP6` remains managed inside GTM with zero duplicate script tags.
- **Bundle Code-Splitting:** Verified `dist/assets/`:
  - Public entry (`index-1r187Ctf.js`, `publicServices-C2QCpKVL.js`) does not import Firebase Auth or Firebase Storage; `vendor-firebase-auth` and `vendor-firebase-storage` only appear inside Vite's lazy dependency manifest paired with `AdminRoutes-BdDNrmY7.js` and load solely when visiting `/adminoffice/*`.

---

## 7. Verification Commands & Observed Outputs

| Check | Command | Outcome |
|---|---|---|
| Rules ESLint | `npx eslint firestore.rules` | Pass (exit 0, 0 errors/warnings) |
| TypeScript Check | `npx tsc --noEmit` (`lint_applet`) | Pass (exit 0) |
| Production Build | `vite build` (`compile_applet`) | Pass (exit 0) |
| Admin / Security / SEO / Core Tests | `npx tsx --test firestore.rules.test.ts src/firebase/validators.test.ts src/pages/admin/adminFoundation.test.ts src/config/seo.test.ts src/config/botid.test.ts src/analytics/analytics.test.ts src/config/site.test.ts src/config/legal.test.ts src/utils/imageOptimization.test.ts` | **59 / 59 passed** (0 failures) |
| Local Server Endpoints | `GET /`, `/blog`, `/contact`, `/adminoffice/login`, `/adminoffice/dashboard`, `/admin`, `/robots.txt`, `/sitemap.xml`, `POST /api/contact` (validation) | All GETs `200`; invalid `POST /api/contact` `400` with validation JSON |
| Live Firestore Public & Unauthenticated Security Probes | `tsx` script calling `publicServices.ts` & unauthenticated `getDocs`/`setDoc` on `db` | All public queries succeeded (including category composite index); all 8 protected reads & 8 protected writes denied (`permission-denied`) |
