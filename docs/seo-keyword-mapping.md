# StudPal Technical SEO & Keyword Mapping

Domain status: **`not_purchased`** (configure `VITE_PRODUCTION_DOMAIN` and `VITE_PRODUCTION_BASE_URL` once StudPal purchases its official domain)  
Staging / preview directive: `noindex, nofollow` (switches to `index, follow` only when `VITE_SITE_ENV=production`, `VITE_ENABLE_INDEXING=true`, and a verified production domain is configured)  
Primary website language: `en` (`en_GB` Open Graph locale)

## 1. Core Pages Keyword & Search Intent Map

Each public route targets a distinct search intent so core product pages and blog articles support one another cleanly without keyword cannibalisation. Once StudPal configures `<PRODUCTION_BASE_URL>`, every indexable route resolves to its self-referencing canonical URL on that domain.

| Route | Canonical URL Pattern (Once Configured) | Search Intent | Primary Keyword Theme | Secondary Keywords | Schema Types | Production Index Directive |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/` | `<PRODUCTION_BASE_URL>/` | Commercial / Branded Discovery | AI study planner & learning companion | personalised study plan app, Mylo AI study coach, student study companion | `Organization`, `WebSite`, `SoftwareApplication` | `index, follow` |
| `/how-it-works` | `<PRODUCTION_BASE_URL>/how-it-works` | Product Workflow Investigation | how StudPal works | student study workflow, daily study dashboard, AI study timetable and quizzes | `WebPage`, `BreadcrumbList` | `index, follow` |
| `/blog` | `<PRODUCTION_BASE_URL>/blog` | Informational Hub / Editorial Discovery | StudPal student study blog | study tips for students, active recall guides, exam revision strategies | `Blog`, `BreadcrumbList` | `index, follow` |
| `/pricing` | `<PRODUCTION_BASE_URL>/pricing` | Transactional / Plan Evaluation | StudPal pricing and plans | StudPal Free vs Premium, student study app plans, mobile study subscription | `SoftwareApplication`, `FAQPage`, `BreadcrumbList` | `index, follow` |
| `/faq` | `<PRODUCTION_BASE_URL>/faq` | Pre-download & Support Clarification | StudPal frequently asked questions | Mylo AI Coach FAQ, StudPal Android release, flashcards and study plans FAQ | `WebPage`, `FAQPage`, `BreadcrumbList` | `index, follow` |
| `/contact` | `<PRODUCTION_BASE_URL>/contact` | Navigational / Support | contact StudPal support | StudPal student help, account and billing enquiry, feedback | `ContactPage`, `BreadcrumbList` | `index, follow` |
| `/privacy-policy` | `<PRODUCTION_BASE_URL>/privacy-policy` | Trust & Compliance | StudPal privacy policy | student data protection, StudPal data collection, cookie and analytics consent | `WebPage`, `BreadcrumbList` | `index, follow` |
| `/terms` | `<PRODUCTION_BASE_URL>/terms` | Trust & Compliance | StudPal terms and conditions | StudPal terms of service, AI educational limitations, acceptable use | `WebPage`, `BreadcrumbList` | `index, follow` |
| `/cookie-policy` | `<PRODUCTION_BASE_URL>/cookie-policy` | Trust & Compliance | StudPal cookie policy | StudPal privacy preferences, strictly necessary cookies, GA4 consent | `WebPage`, `BreadcrumbList` | `index, follow` |
| `/features` | Redirects to `/how-it-works` (301) | Legacy Route Redirect | — | — | — | Redirect (excluded from sitemap) |
| `/about` | Redirects to `/blog` (301) | Legacy Route Redirect | — | — | — | Redirect (excluded from sitemap) |
| `/404` & unknown slugs | No canonical emitted | Error State | — | — | None | `noindex, nofollow` |

## 2. Blog Topic Cluster Hubs (`/blog/category/:categorySlug`)

Each cluster page acts as a topical hub (`CollectionPage` + `ItemList` + `BreadcrumbList`) linking down to published articles and laterally to sibling study clusters:

| Cluster Slug | Primary Hub Topic | Pillar Article URL |
| :--- | :--- | :--- |
| `study-planning-and-timetables` | Study planning & student timetables | `/blog/how-to-create-a-study-timetable-that-actually-works` |
| `ai-study-assistance-and-mylo` | AI study assistance & Mylo AI Coach | `/blog/how-to-use-studpal-ai-coach-mylo-to-understand-difficult-topics` |
| `quizzes-flashcards-and-active-recall` | Quizzes, flashcards & active recall | `/blog/what-is-active-recall-and-how-does-it-improve-learning` |
| `exam-preparation-and-revision` | Exam preparation & calm revision plans | `/blog/how-to-prepare-for-exams-without-last-minute-panic` |
| `productivity-focus-and-procrastination` | Student concentration & procrastination | `/blog/how-to-improve-concentration-while-studying` |
| `notes-and-learning-techniques` | Study note-taking & comprehension | `/blog/how-to-take-effective-study-notes-that-help-you-remember` |
| `subject-specific-learning-and-problem-solving` | Subject-specific STEM & essay methods | `/blog/how-to-study-mathematics-effectively-and-understand-hard-problems` |
| `student-life-and-academic-success` | University & secondary school habits | `/blog/how-university-students-can-use-studpal-to-manage-coursework` |
| `studpal-product-guides-and-tutorials` | Official StudPal product guides | `/blog/what-is-studpal-complete-guide-to-the-ai-study-companion` |
| `educational-tools-and-comparisons` | Fair study app & tool comparisons | `/blog/anki-vs-quizlet-which-flashcard-approach-is-better-for-students` |

## 3. Anti-Cannibalisation & Publishing Rules

1. **One canonical URL per concept**: Draft editorial briefs (210 queued topics) are strictly excluded from public routes, internal links, RSS feeds, and `sitemap.xml` until full verified content is published.
2. **Product vs Editorial Intent Separation**: Commercial queries (`StudPal pricing`, `StudPal Android app`, `how StudPal works`) map to core marketing pages (`/`, `/how-it-works`, `/pricing`, `/faq`), while educational queries (`how to`, `what is`, `comparison`, `subject guides`) map to `/blog/...` articles with contextual internal links back to `/how-it-works` or `/pricing`.
3. **Unique Metadata Guarantee**: Every route, cluster page, and published article maintains a unique `<title>`, unique `<meta name="description">`, single `<h1>`, and self-referencing production canonical URL once StudPal's official domain is configured in `src/config/seo.ts` or via `VITE_PRODUCTION_BASE_URL`.
