# STUDPAL — FIREBASE CONNECTION VERIFICATION & BACKEND READINESS AUDIT

**Audit Date:** 13 December 2026  
**Firebase Project ID:** `prefab-kit-r8p5g` (Numeric Project ID: `844720321189`)  
**Firestore Named Database ID:** `ai-studio-studpalofficialm-385431dd-0d92-49af-9ec6-7c67190b2a9c`  
**Auth Domain:** `prefab-kit-r8p5g.firebaseapp.com`  
**Configured Storage Bucket:** `prefab-kit-r8p5g.firebasestorage.app`  
**Frontend Stack:** React 19 + TypeScript + Vite 8 + Firebase JS SDK `13.5.0`

---

## Executive Readiness Summary

| Audit Area | Status | Evidence Basis |
|---|---|---|
| **1. Firebase Configuration & SDK Init** | **Verified Live** | Single app initialization (`getApps().length === 1`), explicit named Firestore DB, browser XHR long-polling enabled, zero runtime init errors. |
| **2. Firebase Authentication** | **Partially Verified Live** | Live Identity Toolkit API `200 OK`, 6 authorized domains confirmed (including `studpalapp.vercel.app` & AI Studio preview URLs), invalid credential rejection verified live (`auth/invalid-credential`). Interactive Google Sign-In, Logout, and Session Persistence verified in code; **requires 1 live browser sign-in by Super Admin**. |
| **3. Cloud Firestore** | **Verified Live (Public & Rules) / Pending Signed-In Admin CRUD** | Live named database reachable; 27 live unauthenticated read/write/create/update/delete/query probes executed against deployed rules. Live `/categories` list bug identified, fixed, re-deployed, and re-verified. Signed-in admin Update/Delete verified via rules + unit tests; **requires live signed-in test**. |
| **4. Firebase Storage** | **NOT Provisioned Live (Blocker for Media Uploads)** | Live bucket probe to `prefab-kit-r8p5g.firebasestorage.app` returned **HTTP `404 Not Found`**. SDK init & `storage.rules` exist locally, but Storage has not yet been enabled in Firebase Console and `storage.rules` has not yet been deployed. |
| **5. Security Rules & Backend Security** | **Firestore Rules Verified Live / Storage Rules Local Only** | `firestore.rules` passed `@firebase/eslint-plugin-security-rules` (0 errors), deployed live via `DeployRules`, and confirmed live across all 9 collections + default-deny. `bun audit` found 0 vulnerabilities across 445 packages. `storage.rules` exists locally and passes static policy tests, pending live deployment. |
| **6. Administrator Authorization (RBAC)** | **Verified via Rules & Code / Pending First Interactive Login** | Unauthenticated `/admins` reads and self-escalation writes (`role: 'super_admin'`) were **denied live** (`PERMISSION_DENIED`). Route guards (`AdminGuard`) enforce auth readiness, verified email, active status, and role allowlists. No `/admins/{uid}` document exists until first Super Admin sign-in. |
| **7. Cloud Functions (`/functions`)** | **Configured Locally Only (Not Deployed)** | 4 functions exist in `functions/src/index.ts` (`setAdminRole`, `fetchGa4Report`, `submitContactEnquiryServer`, `onSiteSettingsWritten`). Not deployed to Google Cloud; `submitContactEnquiryServer` input validation was hardened during this audit. |
| **8. Existing Website Integration & Performance** | **Verified Live & Hardened** | All 10 public routes + `/admin/login` return HTTP `200`, all 45 automated tests pass, `tsc --noEmit` & production build pass, GTM (`GTM-P4CD2KHR` / GA4 `G-DNBGFP9EP6`) and SEO intact. Public bundle isolation was improved to strip ~503 KB of admin-only Firebase Auth/Storage/CRUD code from public pages and defer background SEO overrides to browser idle. |

---

## 1. Firebase Connection Status

### Verified Live
- **Project & Config Resolution:** `firebase-applet-config.json` contains valid public Web SDK credentials for project `prefab-kit-r8p5g` and named Firestore database `ai-studio-studpalofficialm-385431dd-0d92-49af-9ec6-7c67190b2a9c`.
- **Single-Instance Initialization:** `src/firebase/firestoreClient.ts` guards initialization with `getApps().length > 0 ? getApp() : initializeApp(firebaseOptions)`. Live verification confirmed `getApps().length === 1` with zero duplicate app warnings.
- **Transport Reliability:** Browser Firestore initialization uses `initializeFirestore` with `experimentalForceLongPolling: true`, `experimentalLongPollingOptions: { timeoutSeconds: 20 }`, and `useFetchStreams: false` (eliminating the 10-second proxy buffering timeout and `FetchXmlHttp` `AbortError` encountered earlier in preview iframes).
- **Environment Variable Support:** `src/firebase/firestoreClient.ts` supports optional `VITE_FIREBASE_*` overrides while safely falling back to `firebase-applet-config.json`. During this audit, a naming mismatch between `.env.example` (`VITE_FIREBASE_DATABASE_ID`) and code (`VITE_FIREBASE_FIRESTORE_DATABASE_ID`) was resolved so both names are supported and `.env.example` is aligned.
- **No Private Credentials in Frontend:** Codebase scan confirmed zero service account keys, private keys, or `firebase-admin` imports inside `src/`.

### Configured Only (Not Active in Preview)
- Local Firebase Emulator hooks (`VITE_FIREBASE_USE_EMULATORS=true`) and optional App Check indicator (`VITE_FIREBASE_APP_CHECK_SITE_KEY`) are wired in code (`src/firebase/firestoreClient.ts` & `src/firebase/config.ts`) and documented in `.env.example`, with emulators disabled by default.

---

## 2. Authentication Status

### Verified Live
- **Firebase Authentication Service Reachable:** Identity Toolkit project config endpoint (`identitytoolkit.googleapis.com/v1/projects`) returned **HTTP `200 OK`**.
- **Authorized Domains Confirmed Live (6 domains):**
  - `prefab-kit-r8p5g.firebaseapp.com`
  - `prefab-kit-r8p5g.web.app`
  - `ais-dev-k3x6h3nm4c4xjuwoy5wqq5-693601907486.europe-west2.run.app`
  - `ais-pre-k3x6h3nm4c4xjuwoy5wqq5-693601907486.europe-west2.run.app`
  - `ais-mob-k3x6h3nm4c4xjuwoy5wqq5-693601907486.europe-west2.run.app`
  - `studpalapp.vercel.app`
- **Invalid Credential Rejection:** Live call to `signInWithEmailAndPassword` with a non-existent test account returned Firebase error code `auth/invalid-credential`, confirming invalid credentials are rejected cleanly.

### Verified in Code Only (Not Yet Executed Interactively in a Live Browser Session)
- **Google Popup Login (`signInWithGoogle`):** Uses `GoogleAuthProvider` + `signInWithPopup` in `src/firebase/authContext.tsx`, surfaced on `/admin/login`.
- **Email/Password Login & Password Reset:** Implemented in `src/firebase/authContext.tsx` and `src/pages/admin/AdminLogin.tsx`, noting in UI that Email/Password must be explicitly enabled in Firebase Console -> Authentication -> Sign-in method (only Google Sign-In is provisioned by default).
- **Session Persistence & Logout:** `setPersistence(auth, browserLocalPersistence)` in `src/firebase/config.ts`, `onAuthStateChanged` readiness gate in `src/firebase/authContext.tsx`, and `signOut(auth)` in `logout()`.
- **Route Protection:** `src/components/admin/AdminGuard.tsx` blocks all `/admin/*` routes until `authReady === true`, redirects unauthenticated visitors to `/admin/login`, blocks unverified emails and non-admin/suspended users, and restricts role-scoped modules (`blogs`, `seo`, `structured-data`, `media`, `enquiries`, `settings`).

### Authentication & Route Protection Matrix

| Visitor / Account State | `/admin/login` | `/admin` (Overview, Analytics, Logs, Profile) | `/admin/blogs`, `/seo`, `/structured-data`, `/media` | `/admin/enquiries` | `/admin/settings` | Enforcing Layer |
|---|---|---|---|---|---|---|
| **Unauthenticated Visitor** | Allowed (sign-in form) | Redirected to `/admin/login` | Redirected to `/admin/login` | Redirected to `/admin/login` | Redirected to `/admin/login` | `AdminGuard.tsx` + `firestore.rules` |
| **Signed-In, Unverified Email** | Blocked with verification error | Blocked (`Administrator Access Required`) | Blocked | Blocked | Blocked | `authContext.tsx` + `isVerifiedUser()` |
| **Ordinary User (No `/admins/{uid}`)** | Blocked with unauthorized notice + Sign Out | Blocked (`Administrator Access Required`) | Blocked | Blocked | Blocked | `authContext.tsx` + `isActiveAdmin()` |
| **Suspended Admin (`status: 'suspended'`)** | Blocked with suspended notice + Sign Out | Blocked | Blocked | Blocked | Blocked | `authContext.tsx` + `isActiveAdmin()` |
| **`support_manager` (Active)** | Redirected to `/admin` | Allowed | Role Permission Restricted | Allowed | Role Permission Restricted | `AdminRoutes.tsx` + `isSupportManagerOrSuper()` |
| **`content_manager` (Active)** | Redirected to `/admin` | Allowed | Allowed | Role Permission Restricted | Role Permission Restricted | `AdminRoutes.tsx` + `isContentManagerOrSuper()` |
| **`super_admin` (Active / Bootstrap Owner)** | Redirected to `/admin` | Allowed | Allowed | Allowed | Allowed | `AdminRoutes.tsx` + `isSuperAdmin()` |

### Not Yet Verified Live
- Interactive sign-in with the bootstrap Super Admin Google account (`botopcollection26@gmail.com`), bootstrap creation of `/admins/{uid}`, session persistence across browser refresh, and live logout could not be automated from the container without interactive OAuth credentials and **must be tested manually in the browser at `/admin/login`**.

---

## 3. Firestore Status

### Verified Live (27 Live Probes Against Named Database)
| Operation / Probe (Unauthenticated Client) | Expected | Live Result |
|---|---|---|
| `GET /test/connection` (startup reachability check) | Denied (`permission-denied`) | **Denied (`permission-denied`)** — confirms live server reachability |
| `GET /siteSettings/global` | Allowed | **Allowed** (`exists=false`) |
| `GET /siteSettings/private-secret` | Denied | **Denied (`permission-denied`)** |
| `GET /pages/home` | Allowed | **Allowed** (`exists=false`) |
| `LIST /pages` | Denied | **Denied (`permission-denied`)** |
| `LIST /blogs` (`status == 'Published'`, `orderBy publishedAt desc`, `limit 5`) | Allowed + index check | **Allowed** (`docs=0`) |
| `LIST /blogs` (`status == 'Published'`, `categorySlug == 'study-skills'`, `orderBy publishedAt desc`, `limit 5`) | Allowed + composite index check | **Allowed** (`docs=0`) |
| `LIST /blogs` (unfiltered — would expose drafts) | Denied | **Denied (`permission-denied`)** |
| `LIST /categories` (`limit 50`) *(after live rule fix & redeploy)* | Allowed | **Allowed** (`docs=0`) |
| `LIST /categories` (`limit 500` & unbounded) | Denied | **Denied (`permission-denied`)** |
| `LIST /admins` & `GET /admins/fake-uid` | Denied | **Denied (`permission-denied`)** |
| `CREATE /admins/attacker-uid` (self-escalation as `super_admin`) | Denied | **Denied (`permission-denied`)** |
| `LIST /contactEnquiries`, `/media`, `/activityLogs`, `/analyticsSnapshots` | Denied | **Denied (`permission-denied`)** on all 4 collections |
| `WRITE /pages/audit-unauth-test` & `WRITE /siteSettings/global` | Denied | **Denied (`permission-denied`)** |
| `WRITE /audit_test_collection/doc1` (undeclared collection) | Denied (default-deny) | **Denied (`permission-denied`)** |
| `CREATE /contactEnquiries/enq_invalid_audit_test` (`status: 'Resolved'`) | Denied (schema/state guard) | **Denied (`permission-denied`)** |
| `CREATE /contactEnquiries/enq_audit_probe_temp` (valid `status: 'New'`) | Allowed (public contact form) | **Allowed** (document created live) |
| `GET` / `UPDATE` / `DELETE /contactEnquiries/enq_audit_probe_temp` (unauthenticated) | Denied (PII isolation) | **All 3 Denied (`permission-denied`)** |

### Configured Locally / Pending Live Signed-In Admin Verification
- **Collections Schema & Rules:** All 9 collections declared in `firebase-blueprint.json` (`admins`, `siteSettings`, `pages`, `blogs`, `categories`, `contactEnquiries`, `media`, `activityLogs`, `analyticsSnapshots`) have matching live rules in `firestore.rules`.
- **Composite Indexes (`firestore.indexes.json`):** Defined locally for `blogs (status, publishedAt)`, `blogs (status, categorySlug, publishedAt)`, `contactEnquiries (status, createdAt)`, and `analyticsSnapshots (range, date)`. Note: Firestore Enterprise Edition queries against empty collections succeeded live, but composite indexes in `firestore.indexes.json` should still be deployed via `firebase deploy --only firestore:indexes` before high-volume production writes.
- **Authenticated Admin Create / Update / Delete:** Could not be executed live without an authenticated admin session token. Verified via `firestore.rules` static audit, `@firebase/eslint-plugin-security-rules`, and `firestore.rules.test.ts`.
- **Audit Probe Cleanup Note:** The harmless probe record `contactEnquiries/enq_audit_probe_temp` created during live public contact form verification cannot be deleted unauthenticated (proving PII delete protection works). Delete it from `/admin/enquiries` after your first Super Admin sign-in to confirm live admin deletion.

---

## 4. Storage Status

### Verified Live Finding — **NOT YET PROVISIONED**
- **SDK Initialization:** `getStorage(app)` initializes cleanly inside `src/firebase/config.ts` (loaded lazily only on `/admin/*` routes) pointing to bucket `prefab-kit-r8p5g.firebasestorage.app`.
- **Live Bucket Check:** Direct probe to `https://firebasestorage.googleapis.com/v0/b/prefab-kit-r8p5g.firebasestorage.app/o` returned **HTTP `404 Not Found`**, and an unauthenticated upload probe to `media/audit-unauth-test.png` returned `storage/unknown`.
- **Root Cause:** Automated Firebase provisioning configures Firestore and Authentication only; Cloud Storage for Firebase must be enabled manually in the Firebase Console (`Storage -> Get started`), and `storage.rules` must be deployed via Firebase CLI (`firebase deploy --only storage`).
- **What Was NOT Verified Live (Honest Disclosure):**
  - Authorised test image upload — **Not verified live (blocked by unprovisioned Storage bucket)**.
  - Retrieving download URL — **Not verified live**.
  - Reading Storage file metadata — **Not verified live**.
  - Deleting test image from Storage — **Not verified live**.
  - Live enforcement of `storage.rules` — **Not verified live (rules exist locally in `/storage.rules` and pass unit tests in `src/firebase/validators.test.ts`, pending deployment)**.

---

## 5. Security Rules Status

### Firestore Security Rules (`firestore.rules`) — **Deployed & Verified Live**
- **ESLint Security Audit:** `npx eslint firestore.rules` (`@firebase/eslint-plugin-security-rules`) passed with **0 errors and 0 warnings**.
- **Deployment:** Deployed live to database `ai-studio-studpalofficialm-385431dd-0d92-49af-9ec6-7c67190b2a9c` via `DeployRules` RPC after fixing the `/categories` list rule.
- **Verified Safeguards:**
  - Global default-deny fallback (`match /{document=**} { allow read, write: if false; }`).
  - Public visitors can only read `/siteSettings/global`, single `/pages/{pageId}` docs, `Published` `/blogs` docs, and bounded `/categories` lists (`limit <= 100`), and can only `create` strictly validated `status == 'New'` `/contactEnquiries` documents.
  - Draft/Archived blog posts, private contact enquiries (reads/updates/deletes), admin records, media metadata, activity logs, and analytics snapshots are strictly protected from public access.
  - Anti-privilege-escalation checks prevent users from creating their own admin record or modifying their own `role`, `status`, or `email`.
  - Append-only `activityLogs` (`allow update, delete: if false`) and server-only `analyticsSnapshots` writes (`allow create, update, delete: if false`).
  - Strict schema validation (`hasAll`, `hasOnly`, `affectedKeys().hasOnly(...)`, regex patterns, max lengths, bounded `tags.size() <= 10`, and `request.time` server timestamp checks).

### Collection-by-Collection Firestore Security Rules Matrix (Live Deployed)

| Collection Path | `get` | `list` | `create` | `update` | `delete` | Key Invariants Enforced |
|---|---|---|---|---|---|---|
| `/{document=**}` (Fallback) | Deny | Deny | Deny | Deny | Deny | Default-deny global safety net for any undeclared path. |
| `/admins/{adminUid}` | Verified owner (`uid == adminUid`) or `super_admin` | `super_admin` only | `super_admin` or bootstrap owner self-init (`role == 'super_admin'`, `status == 'active'`) | `super_admin` OR active owner updating only `displayName`, `lastLoginAt`, `updatedAt` | `super_admin` only (`adminUid != auth.uid`) | Prevents self-escalation (`role`, `status`, `email` locked for non-super-admins), immutable `uid` & `createdAt`. |
| `/siteSettings/{settingId}` | Public for `global`; active admin otherwise | `super_admin` only | `super_admin` only | `super_admin` only | Deny (`false`) | `updatedBy == auth.uid`, `updatedAt == request.time`, valid URLs/emails, bounded `socialLinks.size() <= 10`. |
| `/pages/{pageId}` | Public (`isValidId`) | `content_manager` / `super_admin` | `content_manager` / `super_admin` | `content_manager` / `super_admin` | `super_admin` only | `pageId` matches path & immutable, `route` starts with `/`, optional `structuredData` map `<= 30` keys. |
| `/blogs/{blogId}` | Public if `status == 'Published'`; else `content_manager` / `super_admin` | Public if filtered to `Published`; else `content_manager` / `super_admin` | `content_manager` / `super_admin` | `content_manager` / `super_admin` | `content_manager` / `super_admin` | Draft/Archived isolation, immutable `createdAt`/`createdBy`, bounded `tags.size() <= 10`, valid slug regex. |
| `/categories/{categoryId}` | Public (`isValidId`) | Public with `limit <= 100` OR `content_manager` / `super_admin` | `content_manager` / `super_admin` | `content_manager` / `super_admin` | `content_manager` / `super_admin` | Bounded public list queries (fixed & re-verified live), immutable `createdAt`, valid slug format. |
| `/contactEnquiries/{enquiryId}` | `support_manager` / `super_admin` only | `support_manager` / `super_admin` only | Public (strict schema) | `support_manager` / `super_admin` (Archived locked to `super_admin`) | `super_admin` only | Public create forced to `status == 'New'` & `assignedTo == ''`; 7-subject allowlist; visitor PII immutable on update. |
| `/media/{mediaId}` | `content_manager` / `super_admin` only | `content_manager` / `super_admin` only | `content_manager` / `super_admin` | `content_manager` / `super_admin` (`altText` only) | `content_manager` / `super_admin` | `fileSize <= 5 MB`, allowed image MIME types, `https://` `downloadURL`, immutable file metadata after upload. |
| `/activityLogs/{logId}` | Active admin only | Active admin only | Active admin (`adminUid`/`adminEmail` match token) | Deny (`false`) | Deny (`false`) | Strictly append-only immutable audit trail; `timestamp == request.time`. |
| `/analyticsSnapshots/{snapshotId}` | Active admin only | Active admin only | Deny (`false`) | Deny (`false`) | Deny (`false`) | Server-only writes via Cloud Function (`fetchGa4Report`); read-only for clients. |

### Storage Security Rules (`storage.rules`) — **Configured Locally Only (Not Yet Deployed)**
- Restricts writes/deletes to `/media/{fileName}` for verified `super_admin` / `content_manager` / bootstrap owner accounts only, enforces 5 MB max file size and image MIME allowlist (`image/jpeg`, `image/png`, `image/webp`, `image/svg+xml`), allows public reads under `/media/*`, and denies all other paths by default.
- **Important Caveat for Multi-Admin Teams:** `storage.rules` checks `request.auth.token.role` (Firebase Auth Custom Claims) in addition to the bootstrap owner email (`botopcollection26@gmail.com`). Therefore, after Storage is enabled, the bootstrap Super Admin can upload immediately, whereas additional `content_manager` or promoted `super_admin` users will require the `setAdminRole` Cloud Function to set their custom claims (or an update to `storage.rules` using cross-service `firestore.get(...)` once Storage is provisioned).

### Dependency & Application Security
- `bun audit`: **0 vulnerabilities** across 445 packages.
- Frontend codebase (`src/`): **0 private secrets** or `firebase-admin` imports.

---

## 6. Administrator Authorization Status

- **Bootstrap Super Admin:** `botopcollection26@gmail.com` is configured as the verified-email bootstrap owner in both `firestore.rules` and `src/firebase/authContext.tsx`. On first verified Google Sign-In at `/admin/login`, `authContext.tsx` automatically creates `/admins/{uid}` with `role: 'super_admin'` and `status: 'active'`.
- **Unauthenticated & Ordinary User Protection:**
  - Unauthenticated access to `/admin` redirects immediately to `/admin/login` via `AdminGuard`.
  - Any ordinary signed-in Google user without an active `/admins/{uid}` record is blocked both by `AdminGuard` in the UI and by `firestore.rules` on the server (live probe confirmed self-creation of `/admins/{uid}` returns `PERMISSION_DENIED`).
  - Suspended admins (`status: 'suspended'`) are blocked both in `AdminGuard` and in `firestore.rules`.
- **Custom Claims Status:** Custom claims (`admin: true`, `role`) are **not yet active** because Cloud Function `setAdminRole` has not been deployed. Firestore RBAC works immediately via `/admins/{uid}` document lookup without requiring custom claims.

---

## 7. Cloud Functions Status

- **Status:** **Scaffolded Locally Only — Not Deployed.**
- **Implemented Functions in `/functions/src/index.ts`:**
  1. `setAdminRole` (callable): Sets Firebase Auth custom claims and syncs `/admins/{uid}` + audit log (Super Admin only).
  2. `fetchGa4Report` (callable): Queries Google Analytics 4 Data API using secret `GA4_PROPERTY_ID` and writes `/analyticsSnapshots/{docId}` (active admins only).
  3. `submitContactEnquiryServer` (HTTPS): Optional server-side contact ingestion endpoint. **Hardened during this audit** to enforce the 7-subject allowlist, email max length (`<= 254`), and honeypot (`_gotcha`) rejection.
  4. `onSiteSettingsWritten` (Firestore trigger): Writes a server-verified audit entry on `/siteSettings/{docId}` changes.
- **Note on AI Studio Starter-Tier Projects:** Deploying Cloud Functions and using `firebase-admin` requires a Firebase Blaze billing plan and Firebase CLI deployment (`firebase deploy --only functions`). The core website and Admin Dashboard operate cleanly via the client SDK + Firestore Rules without requiring Cloud Functions to be deployed first.

---

## 8. Existing Website Integration & Performance Status

### Existing Website Functionality — **Verified**
- **Live Route Availability (HTTP `200`):** Verified on `/`, `/how-it-works`, `/blog`, `/blog/active-recall-study-method`, `/pricing`, `/faq`, `/contact`, `/privacy-policy`, `/terms`, `/cookie-policy`, and `/admin/login`.
- **Automated Verification Suites:** All **45 / 45 tests passing** across:
  - `src/analytics/analytics.test.ts` (GTM `GTM-P4CD2KHR`, GA4 `G-DNBGFP9EP6`, Consent Mode v2, SPA tracking)
  - `src/config/site.test.ts`, `src/config/legal.test.ts`, `src/config/seo.test.ts`, `src/config/botid.test.ts`
  - `src/utils/imageOptimization.test.ts`
  - `firestore.rules.test.ts` & `src/firebase/validators.test.ts`
- **Build & Type Check:** `npm run build` (`compile_applet`) and `tsc --noEmit` (`lint_applet`) both succeeded cleanly with zero errors.
- **No Redesign / No Disruption:** Existing layouts, navigation, branding (`#2D62FF`), GTM/GA4 instrumentation, BotID contact protection, and SEO metadata remain completely intact.

### Website Integration Matrix

| Surface / System | Firebase Touchpoint | Fallback & Resilience | Verification Status |
|---|---|---|---|
| **Homepage (`/`)** | Deferred idle SEO override lookup via `publicServices` (`pages/home`, `siteSettings/global`) | Synchronous static SEO & content already rendered; zero blocking Firebase calls | **Verified Live** (HTTP `200`, 0 preload Firebase chunks) |
| **How It Works, Pricing, FAQ, Legal Pages** | Deferred idle SEO override lookup via `publicServices` | Full static content & metadata unaffected if Firestore doc absent | **Verified Live** (HTTP `200` on all routes) |
| **Blog Listing & Category Pages (`/blog`, `/blog/category/:slug`)** | Lazy `publicServices` (`fetchPublicPublishedBlogs`, `fetchPublicCategories`) merged with static editorial posts | Static 22 published articles & 10 categories render immediately; Firestore merges seamlessly | **Verified Live** (HTTP `200`; live `/blogs` & `/categories` queries allowed) |
| **Blog Article Pages (`/blog/:slug`)** | Lazy `publicServices` (`fetchPublicBlogBySlug`) for Firestore-published articles | Static article lookup synchronous; remote lookup fallback for CMS-published slugs | **Verified Live** (HTTP `200`) |
| **Contact & Support Form (`/contact`)** | On-submit dynamic import of `submitPublicContactEnquiry` -> `/contactEnquiries/{id}` alongside `/api/contact` (Vercel BotID protected) | Strict client + server + Firestore Rules validation; honeypot & subject allowlist enforced | **Verified Live** (HTTP `200`; live create allowed & read/update/delete denied) |
| **Analytics (GTM `GTM-P4CD2KHR` / GA4 `G-DNBGFP9EP6`)** | Independent of Firebase Web SDK; Consent Mode v2 preserved in `index.html` | Single GTM bootstrap; zero duplicate `gtag/js` tags | **Verified** (`analytics.test.ts` & `imageOptimization.test.ts` passing) |
| **SEO, Sitemap, RSS, Structured Data** | Optional Firestore overrides in `/pages/{pageId}` validated with `validateJsonLdInput` before injection | Pre-domain `noindex` safety & static JSON-LD intact | **Verified** (`seo.test.ts` & `validators.test.ts` passing) |
| **Admin Dashboard (`/admin/*`)** | Lazy-loaded `AdminRoutes` -> `config.ts` (`auth`, `storage`, `db`) + `services.ts` | Isolated chunk (~503 KB admin code never loaded on public routes); `noindex, nofollow` applied | **Verified** (HTTP `200` on `/admin/login`; build & type-check clean) |

### Performance & Lazy-Loading Audit — **Improved & Verified**
- **Before Audit:** Initial `dist/assets/` inspection revealed a single **1.5 MB** combined Firebase chunk (`errorHandling-*.js`) plus **33 KB** of admin CRUD code (`services-*.js`) triggered immediately on mount of every public page (including `/`) via `usePageSeo` importing `src/firebase/services.ts`.
- **After Audit Optimization:**
  - `dist/index.html` contains **zero `<link rel="modulepreload">` or `<script>` references to any Firebase chunk**.
  - Public routes import only the isolated `src/firebase/publicServices.ts` + `src/firebase/firestoreClient.ts` (`vendor-firebase-firestore` only).
  - Admin-only chunks — `vendor-firebase-auth` (`361 KB`), `vendor-firebase-storage` (`69 KB`), `AdminRoutes` (`47 KB`), and admin `services` (`26 KB`) (~**503 KB total**) — are **100% excluded from public pages** and load only when navigating to `/admin/*`.
  - Background Firestore SEO override lookups in `usePageSeo` (`src/utils/seo.ts`) are deferred via `requestIdleCallback` (with fallback timer and unmount cleanup), preventing Firebase network or script work from competing with initial page paint or LCP.

---

## 9. Errors & Gaps Identified During Audit

1. **Live Firestore Bug — `/categories` List Query Denied:** `firestore.rules` line 413 used `allow list: if existing().slug is string;`, causing `fetchPublicCategories()` (`query(collection(db, 'categories'), limit(50))`) to fail live with `PERMISSION_DENIED`.
2. **Performance Bottleneck — Admin Firebase SDKs Bundled Into Public Pages:** `src/firebase/config.ts` eagerly initialized `auth` and `storage` alongside `db`, and public pages dynamically imported `src/firebase/services.ts` immediately on mount, downloading ~503 KB of admin-only Firebase Auth/Storage/CRUD code during public page loads.
3. **Environment Variable Mismatch:** `.env.example` documented `VITE_FIREBASE_DATABASE_ID=`, while `src/firebase/config.ts` read `VITE_FIREBASE_FIRESTORE_DATABASE_ID`.
4. **Input Validation Gap in Un-deployed Cloud Function:** `functions/src/index.ts -> submitContactEnquiryServer` lacked the 7-subject allowlist, `email.length <= 254` check, and `_gotcha` honeypot rejection enforced by `firestore.rules` and `api/contact.ts`.
5. **External Provisioning Gap — Firebase Storage Bucket Not Enabled (`404 Not Found`):** `prefab-kit-r8p5g.firebasestorage.app` is not yet provisioned in Firebase Console, blocking live media upload verification.
6. **External Deployment Gap — Cloud Functions & Storage Rules Not Deployed:** `/storage.rules`, `/firestore.indexes.json`, and `/functions` exist locally in the repo and have not yet been deployed to the Firebase project.

---

## 10. Issues Fixed in This Audit

| Issue | Fix Applied | Verification |
|---|---|---|
| Live `/categories` `allow list` `PERMISSION_DENIED` | Updated `firestore.rules` to `allow list: if (request.query.limit != null && request.query.limit <= 100) || isContentManagerOrSuper();`, linted with ESLint, and deployed live via `DeployRules`. | Re-tested live: `limit(50)` now succeeds (`ALLOW`), while `limit(500)` and unbounded queries remain `DENIED`. |
| Admin Auth/Storage/CRUD bundled into public pages & eager SEO fetch on `/` | Split `src/firebase/firestoreClient.ts` (App + Firestore only) and `src/firebase/publicServices.ts` (public-only Firestore helpers), updated public pages (`seo.ts`, `Blog.tsx`, `BlogCategory.tsx`, `BlogPost.tsx`, `Contact.tsx`) to import `publicServices`, deferred `usePageSeo` Firestore fetch to `requestIdleCallback`, and split Firebase vendor chunks in `vite.config.ts`. | Verified in `dist/assets/` and `dist/index.html`: zero Firebase preload on initial HTML; `publicServices` imports zero Auth/Storage/admin code (~503 KB removed from public pages). |
| `.env.example` vs code database ID variable mismatch | Supported both `VITE_FIREBASE_FIRESTORE_DATABASE_ID` and `VITE_FIREBASE_DATABASE_ID` in `src/firebase/firestoreClient.ts` and aligned `.env.example`. | Verified via `tsc --noEmit` and build. |
| `submitContactEnquiryServer` missing subject allowlist / email length / honeypot guard | Added exact 7-subject allowlist, `email.length <= 254`, and `_gotcha` rejection in `functions/src/index.ts`. | Verified in code review against `firestore.rules` & `api/contact.ts`. |

---

## 11. Remaining Manual Configuration Required

Complete these steps in the Firebase Console (`https://console.firebase.google.com/project/prefab-kit-r8p5g`) before treating all backend capabilities (especially Media Library uploads and GA4 Data API snapshots) as 100% production-ready:

1. **Interactive First Admin Login & Verification (Required Now):**
   - Visit `/admin/login` on the preview URL or `https://studpalapp.vercel.app/admin/login`.
   - Click **Sign in with Google** using `botopcollection26@gmail.com`.
   - Confirm `/admins/{uid}` is auto-created, refresh the page to confirm session persistence, delete the audit probe enquiry (`enq_audit_probe_temp`) in `/admin/enquiries` to confirm live admin delete, and test **Sign Out**.
2. **Enable Firebase Storage & Deploy `storage.rules` (Required for Media Library):**
   - In Firebase Console -> **Build -> Storage**, click **Get started** to provision the `prefab-kit-r8p5g.firebasestorage.app` bucket.
   - Deploy Storage Rules via Firebase CLI: `firebase deploy --only storage`.
   - Then upload, view URL/metadata, and delete a test image inside `/admin/media`.
3. **Deploy Firestore Composite Indexes (Recommended Before Scale):**
   - Run `firebase deploy --only firestore:indexes` to ensure all 4 composite indexes in `firestore.indexes.json` are active.
4. **Optional — Enable Email/Password Sign-In:**
   - Only if you want admins to sign in without Google OAuth: enable **Email/Password** under Firebase Console -> **Authentication -> Sign-in method**, then create admin user accounts manually (public sign-up stays disabled in the app).
5. **Optional — Deploy Cloud Functions & GA4 Data API Secret (Requires Blaze Plan):**
   - Set numeric GA4 Property ID secret: `firebase functions:secrets:set GA4_PROPERTY_ID`
   - Grant the project's default service account **Viewer** access to GA4 property `G-DNBGFP9EP6`.
   - Deploy functions: `firebase deploy --only functions`.
6. **When Permanent Custom Domain Is Purchased:**
   - Add the new domain to Firebase Console -> **Authentication -> Settings -> Authorized domains** so Google Sign-In works on the permanent domain.
   - Review and re-audit `firestore.rules` and `storage.rules` before opening production admin access to additional team members.
