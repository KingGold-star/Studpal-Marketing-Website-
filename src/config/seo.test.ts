import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_SITE_CONFIG,
  SEO_ROBOTS_DIRECTIVES,
  buildCanonicalUrl,
  generateRobotsTxt,
  getGscVerificationMetaToken,
  getProductionBaseUrl,
  getRobotsMetaContent,
  hasConfiguredProductionDomain,
  isProductionIndexingEnabled,
  normalizeCanonicalPath,
  normalizeProductionBaseUrl,
  normalizeProductionDomain,
  resolveAbsoluteAssetUrl,
  resolveSiteConfig,
  siteConfig,
} from './seo';
import {
  generateRssFeedXml,
  generateSitemapXml,
  getIndexableSitemapRoutes,
} from '../utils/blogFeeds';
import { getDraftBriefs, getPublishedArticles, TOPIC_CLUSTERS } from './blogData';
import {
  buildOrganizationSchema,
  buildRobotsDirective,
  buildWebSiteSchema,
  resolveEffectiveCanonicalUrl,
  resolveEffectiveRobotsDirective,
} from '../utils/seo';

// RFC 2606 documentation domain used strictly inside unit tests to simulate
// post-purchase production behaviour without hardcoding any real or unpurchased StudPal domain.
const SIMULATED_TEST_DOMAIN = 'example.org';
const SIMULATED_TEST_ORIGIN = `https://${SIMULATED_TEST_DOMAIN}`;

test('default pre-domain siteConfig keeps domain unconfigured, blocks staging indexing, and emits no fake verification tokens', () => {
  assert.equal(DEFAULT_SITE_CONFIG.brandName, 'StudPal');
  assert.equal(DEFAULT_SITE_CONFIG.productionDomain, null);
  assert.equal(DEFAULT_SITE_CONFIG.productionBaseUrl, null);
  assert.equal(DEFAULT_SITE_CONFIG.domainStatus, 'not_purchased');
  assert.equal(DEFAULT_SITE_CONFIG.indexingEnabled, false);
  assert.equal(DEFAULT_SITE_CONFIG.searchConsole.verificationStatus, 'not_configured');
  assert.equal(DEFAULT_SITE_CONFIG.searchConsole.verificationMethod, null);
  assert.equal(DEFAULT_SITE_CONFIG.searchConsole.verificationToken, null);

  assert.equal(hasConfiguredProductionDomain(siteConfig), false);
  assert.equal(getProductionBaseUrl(siteConfig), null);
  assert.equal(isProductionIndexingEnabled(siteConfig), false);
  assert.equal(getGscVerificationMetaToken(siteConfig), null);

  // Canonicals and asset URLs must return null when domain is not configured
  assert.equal(buildCanonicalUrl('/', siteConfig), null);
  assert.equal(buildCanonicalUrl('/pricing', siteConfig), null);
  assert.equal(resolveAbsoluteAssetUrl('/assets/aistudio/test.png', siteConfig), null);

  // Staging / unconfigured deployments must strictly emit noindex, nofollow
  assert.equal(getRobotsMetaContent(true, siteConfig), 'noindex, nofollow');
  assert.equal(getRobotsMetaContent(false, siteConfig), 'noindex, nofollow');
  assert.equal(buildRobotsDirective(true, siteConfig), 'noindex, nofollow');
});

test('domain normalization rejects localhost, HTTP URLs, and AI Studio preview hosts as production domains', () => {
  assert.equal(normalizeProductionDomain('localhost'), null);
  assert.equal(normalizeProductionDomain('127.0.0.1'), null);
  assert.equal(normalizeProductionDomain('ais-dev-abc123.us-west2.run.app'), null);
  assert.equal(normalizeProductionDomain('ais-pre-xyz987.run.app'), null);
  assert.equal(normalizeProductionBaseUrl('http://example.org'), null);
  assert.equal(normalizeProductionBaseUrl('https://ais-dev-1234.run.app'), null);

  assert.equal(normalizeProductionDomain(SIMULATED_TEST_DOMAIN), SIMULATED_TEST_DOMAIN);
  assert.equal(normalizeProductionBaseUrl(`${SIMULATED_TEST_ORIGIN}/`), SIMULATED_TEST_ORIGIN);
  assert.equal(normalizeCanonicalPath('/'), '/');
  assert.equal(normalizeCanonicalPath('/pricing/'), '/pricing');
  assert.equal(normalizeCanonicalPath('/blog/post/?utm_source=x#top'), '/blog/post');
});

test('staging/preview safety enforces noindex even if a domain is configured unless VITE_SITE_ENV=production and VITE_ENABLE_INDEXING=true', () => {
  const stagingWithDomain = resolveSiteConfig({
    VITE_PRODUCTION_DOMAIN: SIMULATED_TEST_DOMAIN,
    VITE_PRODUCTION_BASE_URL: SIMULATED_TEST_ORIGIN,
    VITE_SITE_ENV: 'staging',
    VITE_ENABLE_INDEXING: 'true',
  });
  assert.equal(hasConfiguredProductionDomain(stagingWithDomain), true);
  assert.equal(isProductionIndexingEnabled(stagingWithDomain), false);
  assert.equal(getRobotsMetaContent(true, stagingWithDomain), 'noindex, nofollow');

  const prodDisabledIndexing = resolveSiteConfig({
    VITE_PRODUCTION_DOMAIN: SIMULATED_TEST_DOMAIN,
    VITE_PRODUCTION_BASE_URL: SIMULATED_TEST_ORIGIN,
    VITE_SITE_ENV: 'production',
    VITE_ENABLE_INDEXING: 'false',
  });
  assert.equal(isProductionIndexingEnabled(prodDisabledIndexing), false);
  assert.equal(getRobotsMetaContent(true, prodDisabledIndexing), 'noindex, nofollow');

  const prodEnabledIndexing = resolveSiteConfig({
    VITE_PRODUCTION_DOMAIN: SIMULATED_TEST_DOMAIN,
    VITE_PRODUCTION_BASE_URL: SIMULATED_TEST_ORIGIN,
    VITE_SITE_ENV: 'production',
    VITE_ENABLE_INDEXING: 'true',
  });
  assert.equal(isProductionIndexingEnabled(prodEnabledIndexing), true);
  assert.equal(
    getRobotsMetaContent(true, prodEnabledIndexing),
    SEO_ROBOTS_DIRECTIVES.indexableProduction
  );
  // Error / 404 pages remain noindex even in production
  assert.equal(getRobotsMetaContent(false, prodEnabledIndexing), 'noindex, nofollow');
});

test('Google Search Console verification token injection activates strictly for valid html_meta tokens and rejects placeholders', () => {
  const placeholderConfig = resolveSiteConfig({
    VITE_PRODUCTION_BASE_URL: SIMULATED_TEST_ORIGIN,
    VITE_GSC_VERIFICATION_METHOD: 'html_meta',
    VITE_GSC_VERIFICATION_TOKEN: 'YOUR_TOKEN_PLACEHOLDER_12345',
  });
  assert.equal(getGscVerificationMetaToken(placeholderConfig), null);

  const dnsConfig = resolveSiteConfig({
    VITE_PRODUCTION_BASE_URL: SIMULATED_TEST_ORIGIN,
    VITE_GSC_VERIFICATION_METHOD: 'dns_txt',
    VITE_GSC_VERIFICATION_TOKEN: 'AbCdEfGhIjKlMnOpQrStUvWxYz123456',
  });
  assert.equal(dnsConfig.searchConsole.verificationMethod, 'dns_txt');
  assert.equal(getGscVerificationMetaToken(dnsConfig), null);

  const validMetaConfig = resolveSiteConfig({
    VITE_PRODUCTION_BASE_URL: SIMULATED_TEST_ORIGIN,
    VITE_GSC_VERIFICATION_METHOD: 'html_meta',
    VITE_GSC_VERIFICATION_TOKEN: 'AbCdEfGhIjKlMnOpQrStUvWxYz123456',
  });
  assert.equal(validMetaConfig.searchConsole.verificationStatus, 'prepared');
  assert.equal(getGscVerificationMetaToken(validMetaConfig), 'AbCdEfGhIjKlMnOpQrStUvWxYz123456');
});

test('sitemap generator and robots.txt omit fabricated domains pre-purchase and emit complete valid entries once configured', () => {
  const eligibleRoutes = getIndexableSitemapRoutes();
  const publishedArticles = getPublishedArticles();
  const drafts = getDraftBriefs();

  // 9 core+legal pages + 10 blog clusters + 90 published articles = 109 unique routes
  assert.equal(eligibleRoutes.length, 9 + TOPIC_CLUSTERS.length + publishedArticles.length);

  // Pre-domain state: zero fabricated URLs in sitemap or robots.txt
  const preDomainSitemap = generateSitemapXml(siteConfig);
  assert.ok(preDomainSitemap.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
  assert.ok(!preDomainSitemap.includes('<loc>'), 'Pre-domain sitemap must not fabricate <loc> URLs');
  assert.ok(!preDomainSitemap.includes('studpal.app'), 'Pre-domain sitemap must not hardcode studpal.app');

  const preDomainRobots = generateRobotsTxt(siteConfig);
  assert.ok(preDomainRobots.includes('User-agent: *'));
  assert.ok(preDomainRobots.includes('Allow: /'));
  assert.ok(!preDomainRobots.includes('Disallow: /'), 'robots.txt must not conflict with meta noindex');
  assert.ok(!preDomainRobots.includes('Sitemap:'), 'Pre-domain robots.txt must omit Sitemap directive');
  assert.ok(!preDomainRobots.includes('studpal.app'));

  // Simulated configured production mode
  const prodConfig = resolveSiteConfig({
    VITE_PRODUCTION_DOMAIN: SIMULATED_TEST_DOMAIN,
    VITE_PRODUCTION_BASE_URL: SIMULATED_TEST_ORIGIN,
    VITE_SITE_ENV: 'production',
    VITE_ENABLE_INDEXING: 'true',
  });

  const prodRobots = generateRobotsTxt(prodConfig);
  assert.ok(prodRobots.includes(`Sitemap: ${SIMULATED_TEST_ORIGIN}/sitemap.xml`));

  const prodSitemap = generateSitemapXml(prodConfig);
  const locMatches = prodSitemap.match(/<loc>[^<]+<\/loc>/g) || [];
  assert.equal(locMatches.length, eligibleRoutes.length);
  assert.equal(new Set(locMatches).size, eligibleRoutes.length, 'Sitemap must not contain duplicate URLs');

  // Verify core, legal, cluster, and published blog URLs are present
  assert.ok(prodSitemap.includes(`<loc>${SIMULATED_TEST_ORIGIN}/</loc>`));
  assert.ok(prodSitemap.includes(`<loc>${SIMULATED_TEST_ORIGIN}/how-it-works</loc>`));
  assert.ok(prodSitemap.includes(`<loc>${SIMULATED_TEST_ORIGIN}/pricing</loc>`));
  assert.ok(prodSitemap.includes(`<loc>${SIMULATED_TEST_ORIGIN}/faq</loc>`));
  assert.ok(prodSitemap.includes(`<loc>${SIMULATED_TEST_ORIGIN}/contact</loc>`));
  assert.ok(prodSitemap.includes(`<loc>${SIMULATED_TEST_ORIGIN}/privacy-policy</loc>`));
  assert.ok(prodSitemap.includes(`<loc>${SIMULATED_TEST_ORIGIN}/terms</loc>`));
  assert.ok(prodSitemap.includes(`<loc>${SIMULATED_TEST_ORIGIN}/cookie-policy</loc>`));
  assert.ok(prodSitemap.includes(`<loc>${SIMULATED_TEST_ORIGIN}/blog</loc>`));
  assert.ok(
    prodSitemap.includes(
      `<loc>${SIMULATED_TEST_ORIGIN}/blog/what-is-studpal-complete-guide-to-the-ai-study-companion</loc>`
    )
  );

  // Verify excluded routes and drafts are absent
  assert.ok(!prodSitemap.includes('/features</loc>'));
  assert.ok(!prodSitemap.includes('/about</loc>'));
  assert.ok(!prodSitemap.includes('/404</loc>'));
  assert.ok(!prodSitemap.includes(drafts[0].slug));
  // Core static home route must not carry a fabricated <lastmod>
  assert.match(prodSitemap, /<loc>https:\/\/example\.org\/<\/loc>\s*<changefreq>/);

  // RSS feed omits fabricated URLs pre-domain and populates cleanly once configured
  const preDomainRss = generateRssFeedXml(siteConfig);
  assert.ok(!preDomainRss.includes('studpal.app'));
  const prodRss = generateRssFeedXml(prodConfig);
  assert.ok(prodRss.includes(`${SIMULATED_TEST_ORIGIN}/rss.xml`));
  assert.ok(!prodRss.includes(drafts[0].slug));
});

test('structured data builders avoid fabricated domain URLs pre-purchase and populate canonical URLs when configured', () => {
  const preOrg = buildOrganizationSchema(null);
  assert.equal(preOrg['@type'], 'Organization');
  assert.equal(preOrg.name, 'StudPal');
  assert.equal(preOrg.url, undefined);
  assert.equal(preOrg['@id'], undefined);

  const preSite = buildWebSiteSchema(null);
  assert.equal(preSite['@type'], 'WebSite');
  assert.equal(preSite.url, undefined);

  const prodOrg = buildOrganizationSchema(SIMULATED_TEST_ORIGIN);
  assert.equal(prodOrg.url, `${SIMULATED_TEST_ORIGIN}/`);
  assert.equal(prodOrg['@id'], `${SIMULATED_TEST_ORIGIN}/#organization`);

  const prodSite = buildWebSiteSchema(SIMULATED_TEST_ORIGIN);
  assert.equal(prodSite.url, `${SIMULATED_TEST_ORIGIN}/`);
  assert.equal(prodSite['@id'], `${SIMULATED_TEST_ORIGIN}/#website`);
});

test('on-disk public/robots.txt, public/sitemap.xml, vercel.json, and docs/google-search-console-setup.md match pre-domain readiness', () => {
  const robotsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf8');
  assert.ok(robotsTxt.includes('User-agent: *'));
  assert.ok(robotsTxt.includes('Allow: /'));
  assert.ok(!robotsTxt.includes('studpal.app'));
  assert.ok(!robotsTxt.includes('Sitemap:'));

  const sitemapXml = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
  assert.ok(sitemapXml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
  assert.ok(!sitemapXml.includes('studpal.app'));
  assert.ok(!sitemapXml.includes('<loc>'));

  const vercelJson = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf8')
  ) as { rewrites?: Array<{ source: string }> };
  assert.ok(
    vercelJson.rewrites?.some((rule) => rule.source.includes('google[a-zA-Z0-9]+\\.html')),
    'vercel.json rewrite must allow Google HTML verification files to be served directly'
  );

  const gscDoc = fs.readFileSync(
    path.resolve(process.cwd(), 'docs/google-search-console-setup.md'),
    'utf8'
  );
  assert.ok(gscDoc.includes('Domain Property'));
  assert.ok(gscDoc.includes('URL-Prefix Property'));
  assert.ok(gscDoc.includes('DNS TXT'));
  assert.ok(gscDoc.includes('HTML Meta Tag'));
  assert.ok(gscDoc.includes('does not guarantee'));
});

test('Firestore SEO overrides cannot bypass pre-domain or staging noindex or emit relative canonicals pre-purchase', () => {
  // Pre-domain: even an explicit Firestore index,follow + relative canonical must fail closed
  assert.equal(resolveEffectiveRobotsDirective('index,follow', true, siteConfig), 'noindex, nofollow');
  assert.equal(resolveEffectiveCanonicalUrl('/pricing', null, siteConfig), null);
  assert.equal(resolveEffectiveCanonicalUrl(`${SIMULATED_TEST_ORIGIN}/pricing`, null, siteConfig), null);

  // Staging with domain: Firestore index,follow still forced to noindex, nofollow
  const stagingWithDomain = resolveSiteConfig({
    VITE_PRODUCTION_DOMAIN: SIMULATED_TEST_DOMAIN,
    VITE_PRODUCTION_BASE_URL: SIMULATED_TEST_ORIGIN,
    VITE_SITE_ENV: 'staging',
    VITE_ENABLE_INDEXING: 'true',
  });
  assert.equal(
    resolveEffectiveRobotsDirective('index,follow', true, stagingWithDomain),
    'noindex, nofollow'
  );

  // Production with indexing enabled: respects explicit page robots & resolves relative canonicals
  const prodEnabled = resolveSiteConfig({
    VITE_PRODUCTION_DOMAIN: SIMULATED_TEST_DOMAIN,
    VITE_PRODUCTION_BASE_URL: SIMULATED_TEST_ORIGIN,
    VITE_SITE_ENV: 'production',
    VITE_ENABLE_INDEXING: 'true',
  });
  assert.equal(resolveEffectiveRobotsDirective('index,follow', true, prodEnabled), 'index,follow');
  assert.equal(resolveEffectiveRobotsDirective('noindex,follow', true, prodEnabled), 'noindex,follow');
  assert.equal(resolveEffectiveRobotsDirective('index,follow', false, prodEnabled), 'noindex, nofollow');
  assert.equal(
    resolveEffectiveCanonicalUrl('/pricing', `${SIMULATED_TEST_ORIGIN}/`, prodEnabled),
    `${SIMULATED_TEST_ORIGIN}/pricing`
  );
});
