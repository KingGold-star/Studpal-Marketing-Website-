# StudPal — Google Search Console & Production Domain Setup Guide

This guide walks you step by step through connecting StudPal's purchased production domain, safely enabling search indexing, verifying ownership in Google Search Console (GSC), and submitting your XML sitemap.

> **Current Website Status:** StudPal's production domain has **not** been purchased yet. Until you complete Steps 1–5 below, the website intentionally:
> - Keeps `productionDomain` and `productionBaseUrl` set to `null` (`domainStatus: "not_purchased"`).
> - Serves `<meta name="robots" content="noindex, nofollow">` so staging or preview URLs are not accidentally indexed by Google.
> - Omits fabricated canonical URLs, Open Graph URLs, and sitemap URLs.
> - Leaves Google Search Console verification inactive until you provide real verification settings.

---

## Key Concepts Explained Simply

### Domain Property vs. URL-Prefix Property (in Google Search Console)
- **Domain Property (Recommended):** Covers your entire domain automatically — `http://`, `https://`, `www`, non-`www`, and all subdomains (`blog.`, `app.`, etc.) in one combined Search Console property. Requires **DNS TXT record** verification at your domain registrar.
- **URL-Prefix Property:** Covers only one exact URL prefix (for example, `https://yourdomain.com/` only, not `https://www.yourdomain.com/`). Supports multiple verification methods including **HTML meta tag**, **HTML file upload**, and **DNS TXT**.

### DNS TXT Verification vs. HTML Meta-Tag Verification
- **DNS TXT Verification (Recommended):** You paste a short `google-site-verification=...` text record into your domain registrar's DNS settings. It requires **zero code changes**, works for a full Domain Property, and survives website redesigns or host changes.
- **HTML Meta-Tag Verification (Alternative):** You paste only the token value from Google's `<meta name="google-site-verification" content="TOKEN" />` into StudPal's environment variables (`VITE_GSC_VERIFICATION_METHOD=html_meta` and `VITE_GSC_VERIFICATION_TOKEN=TOKEN`). StudPal automatically injects the meta tag into `<head>` during build and runtime. Works for a **URL-prefix property**.
- **HTML File Verification (Alternative):** You download Google's `googleXXXXXXXXXXXXXXXX.html` file and place it in StudPal's `/public/` folder, then redeploy. `vercel.json` is already configured so `google*.html` files are served directly instead of redirecting to `index.html`. Works for a **URL-prefix property**.

### Sitemap Submission vs. URL Inspection / Request Indexing
- **Sitemap Submission (`/sitemap.xml`):** Gives Google a complete, auto-updated directory of all public StudPal pages, topic clusters, and published blog articles so Google can discover and re-crawl them efficiently. **Important:** Submitting a sitemap helps discovery, but it **does not guarantee** that Google will index every URL immediately (or at all).
- **URL Inspection & Request Indexing:** Lets you inspect one specific URL live, verify that Google can crawl and render it without errors, check its canonical URL, and request priority crawling for newly published or updated pages.

---

## Step-by-Step Launch & Google Search Console Checklist

### Step 1 — Purchase StudPal's Official Domain
1. Purchase your chosen domain from a reputable domain registrar (such as Cloudflare Registrar, Namecheap, Porkbun, or Google/Squarespace Domains).
2. Enable **auto-renewal** and **registrar lock / WHOIS privacy** so you never lose ownership of the domain.
3. Decide your single preferred canonical host format — either:
   - Apex domain: `https://yourdomain.com` (recommended for clean brand URLs), **or**
   - `www` subdomain: `https://www.yourdomain.com`.

### Step 2 — Connect the Domain to Your Hosting Platform
1. Open your hosting dashboard (for example, **Vercel → Project → Settings → Domains**).
2. Add **both** your apex domain (`yourdomain.com`) and the `www` version (`www.yourdomain.com`).
3. Follow the DNS records shown by your hosting provider (typically an `A` record for `@` and a `CNAME` record for `www`) inside your domain registrar's DNS panel.
4. Wait for DNS propagation (usually 5–30 minutes, occasionally up to 24 hours).

### Step 3 — Enable HTTPS and Enforce One Canonical Version
1. Verify that your host has issued a valid **SSL/TLS certificate** so `https://` loads with no browser security warnings.
2. Configure permanent **301 redirects** at the host/CDN level so:
   - `http://` always redirects to `https://`.
   - The non-preferred host (for example, `www.yourdomain.com`) always redirects to your single preferred canonical host (`https://yourdomain.com`).
3. Confirm that opening `http://yourdomain.com` and `https://www.yourdomain.com` both land cleanly on `https://yourdomain.com/`.

### Step 4 — Update StudPal's Central Domain Configuration
StudPal reads its production domain from environment variables (recommended) or from `src/config/seo.ts`.

**Recommended (Environment Variables in Vercel / Hosting Provider — Production scope only):**
Set these exact variables in your **Production** environment (do **not** set `VITE_ENABLE_INDEXING=true` on Preview or Development environments):

```env
VITE_PRODUCTION_DOMAIN=yourdomain.com
VITE_PRODUCTION_BASE_URL=https://yourdomain.com
VITE_SITE_ENV=production
VITE_ENABLE_INDEXING=true
```

**Optional Single-File Code Alternative:**
If you prefer committing the production domain in source control, update `DEFAULT_SITE_CONFIG` in `src/config/seo.ts`, then run:

```bash
npx tsx scripts/generate-feeds.ts
npm run build
```

> **Preserve Preview Safety:** Keep Preview / Staging deployments set to `VITE_SITE_ENV=staging` and `VITE_ENABLE_INDEXING=false` so preview URLs continue outputting `<meta name="robots" content="noindex, nofollow">`.

### Step 5 — Remove Staging `noindex` Safely on Production Only
1. Trigger a fresh **Production** build and deployment (`npm run build`).
2. During `vite build`, StudPal automatically:
   - Updates `<meta name="robots">` in `dist/index.html` and runtime route hooks from `noindex, nofollow` to `index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1` on indexable public pages (while keeping `404` / missing blog pages strictly `noindex, nofollow`).
   - Emits self-referencing `<link rel="canonical">` and Open Graph URLs using `VITE_PRODUCTION_BASE_URL`.
   - Generates `dist/sitemap.xml` with all public pages, legal pages, blog topic hubs, and published blog articles (excluding unpublished drafts, `/features`, `/about`, and `/404`).
   - Generates `dist/robots.txt` with `Allow: /` and `Sitemap: https://yourdomain.com/sitemap.xml`.
3. Open your live production homepage, view page source (`Ctrl+U` / `Cmd+Option+U`), and verify:
   - `<meta name="robots" content="index, follow, ...">` is present on Production.
   - `<link rel="canonical" href="https://yourdomain.com/" />` matches your exact live domain.
   - Any preview deployment URL still shows `<meta name="robots" content="noindex, nofollow" />`.

### Step 6 — Open Google Search Console
1. Sign in with the Google account that owns StudPal's marketing and analytics properties at:
   **https://search.google.com/search-console**
2. Click **Add property** (or the property dropdown in the top-left corner → **+ Add property**).

### Step 7 — Choose Domain Property (Recommended) or URL-Prefix Property
- Select **Domain** (left card) and enter `yourdomain.com` (without `https://` or trailing slash). This is the recommended setup.
- *Only if you do not have access to DNS settings*, select **URL prefix** (right card) and enter your exact canonical homepage URL (`https://yourdomain.com/`).

### Step 8 — Verify Ownership Using DNS TXT Record (Recommended)
1. In the Google Search Console verification popup, copy the **TXT record value** (it begins with `google-site-verification=...`).
2. Open your domain registrar's **DNS Management** panel (Cloudflare, Namecheap, etc.).
3. Add a new DNS record:
   - **Type:** `TXT`
   - **Host / Name:** `@` (or leave blank if your registrar represents the root domain that way)
   - **Value / Content:** Paste the exact `google-site-verification=...` string copied from Google Search Console
   - **TTL:** Automatic / Default (or `300` seconds)
4. Save the DNS record and wait 5–15 minutes for DNS propagation.
5. Keep the TXT record in DNS permanently — removing it later will cause Search Console to lose verification.
6. *(Optional documentation)* You may set `VITE_GSC_VERIFICATION_METHOD=dns_txt` in your environment variables (leave `VITE_GSC_VERIFICATION_TOKEN` blank — DNS verification does not use a frontend meta tag).

### Step 9 — Alternative: Verify with HTML Meta Tag (URL-Prefix Property Only)
If you chose a **URL-prefix property** and prefer HTML meta-tag verification:
1. In Google Search Console, expand **HTML tag**.
2. Google will show a tag like:
   ```html
   <meta name="google-site-verification" content="EXAMPLE_TOKEN_FROM_GSC" />
   ```
3. Copy **only** the `content` token value (not the full `<meta ... />` tag).
4. Set these two environment variables in your **Production** hosting settings:
   ```env
   VITE_GSC_VERIFICATION_METHOD=html_meta
   VITE_GSC_VERIFICATION_TOKEN=<paste-your-exact-gsc-token-here>
   ```
5. Redeploy your site and view page source on your production homepage to confirm `<meta name="google-site-verification" content="..." />` appears inside `<head>`.

### Step 10 — Alternative: Verify with HTML File Upload (URL-Prefix Property Only)
If you prefer HTML file verification:
1. In Google Search Console, expand **HTML file** and download the `googleXXXXXXXXXXXXXXXX.html` file.
2. Save that exact unmodified file into StudPal's `/public/` directory (for example, `public/googleXXXXXXXXXXXXXXXX.html`).
3. Commit and redeploy. Because `vercel.json` already excludes `google[a-zA-Z0-9]+\.html` from SPA rewrites, `https://yourdomain.com/googleXXXXXXXXXXXXXXXX.html` will be served directly.

### Step 11 — Confirm Verification Status in Google Search Console
1. Return to Google Search Console and click **Verify**.
2. Once Google displays **Ownership verified**, click **Go to property**.
3. If DNS verification fails immediately after adding the TXT record, wait 10–30 minutes for DNS caches to refresh and click **Verify** again.

### Step 12 — Test `/robots.txt` and `/sitemap.xml` Live
Before submitting your sitemap, open both URLs directly in your browser:
1. Visit `https://yourdomain.com/robots.txt`:
   - Confirm HTTP `200 OK` and `Content-Type: text/plain`.
   - Confirm `User-agent: *`, `Allow: /`, and `Sitemap: https://yourdomain.com/sitemap.xml`.
   - Confirm there is **no** `Disallow: /` blocking public pages or assets.
2. Visit `https://yourdomain.com/sitemap.xml`:
   - Confirm HTTP `200 OK` and valid XML (`Content-Type: application/xml`).
   - Confirm `<loc>` entries use your exact `https://yourdomain.com/...` domain.
   - Confirm all public pages (`/`, `/how-it-works`, `/blog`, `/pricing`, `/faq`, `/contact`, `/privacy-policy`, `/terms`, `/cookie-policy`), all 10 blog topic hubs, and all published blog articles appear — and that `/features`, `/about`, `/404`, and unpublished draft slugs do **not** appear.

### Step 13 — Submit `/sitemap.xml` in Google Search Console
1. In the left sidebar of Google Search Console, click **Sitemaps**.
2. Under **Add a new sitemap**, enter:
   ```text
   sitemap.xml
   ```
3. Click **Submit**.
4. Confirm the status updates to **Success** (refresh after a minute if it initially shows "Couldn't fetch" on a brand-new domain).
5. **Important expectation:** Submitting your sitemap tells Google where your pages live, but **sitemap submission does not guarantee immediate indexing or ranking**. Google evaluates page quality, crawl budget, and relevance over days or weeks.

### Step 14 — Use URL Inspection to Test Key Pages
1. Click the **Inspect any URL** search bar at the top of Google Search Console.
2. Test your highest-priority URLs one by one:
   - `https://yourdomain.com/`
   - `https://yourdomain.com/how-it-works`
   - `https://yourdomain.com/pricing`
   - `https://yourdomain.com/faq`
   - `https://yourdomain.com/contact`
   - `https://yourdomain.com/blog`
   - 2–3 flagship StudPal blog articles (e.g., `/blog/what-is-studpal-complete-guide-to-the-ai-study-companion`)
3. Click **Test Live URL** and verify:
   - **URL is available to Google** (green check)
   - **Page fetch:** Successful
   - **Indexing allowed:** Yes
   - **User-declared canonical:** Matches the exact inspected URL
   - **View Tested Page → Screenshot / HTML:** Confirms the React SPA rendered cleanly with no console/blocking errors.

### Step 15 — Request Indexing for Priority Pages
1. On each inspected priority URL that passes **Test Live URL**, click **Request Indexing**.
2. Avoid spamming Request Indexing repeatedly on the same URL — Google enforces a daily quota and processes queued URLs automatically once submitted.
3. Let `/sitemap.xml` handle discovery for the remaining blog category pages and full editorial library.

### Step 16 — Check Indexing Reports, Crawl Issues & Enhancements
Over the first 1–4 weeks after launch, review these Search Console tabs:
- **Indexing → Pages:** Track how many pages are **Indexed** vs. **Not indexed** (such as "Discovered – currently not indexed" or "Crawled – currently not indexed", which is normal during a new site's initial ramp-up). Confirm `/features` and `/about` show as expected redirects rather than errors.
- **Indexing → Sitemaps:** Confirm Google is reading all submitted URLs with zero XML parse errors.
- **Enhancements / Structured Data:** Verify valid `Breadcrumbs`, `FAQ`, and `Review/Software` or `Article` signals with zero schema errors.
- **Experience → Core Web Vitals & HTTPS:** Confirm HTTPS coverage is 100% and page experience metrics remain healthy.

### Step 17 — Ongoing Monitoring as New StudPal Blog Articles Are Published
1. Whenever you move additional StudPal editorial briefs from `draft` to `published` in `src/config/blogData.ts` (or batch files):
   - Run `npx tsx scripts/generate-feeds.ts` (optional locally) and deploy a new Production build (`npm run build` automatically regenerates `dist/sitemap.xml`, `dist/robots.txt`, and `dist/rss.xml`).
2. Google automatically re-checks your submitted `/sitemap.xml` periodically; for flagship new guides, you can also run **URL Inspection → Request Indexing**.
3. Review **Performance → Search results** monthly to monitor impressions, clicks, average position, and top student search queries, and expand internal links from existing guides to newly published articles.
