import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  BRAND_IDENTITY,
  NAVIGATION_ITEMS,
  SITE_ARCHITECTURE_PAGES,
  PAGE_SEO_REGISTRY,
  SITE_SEO_CONFIG,
  OFFICIAL_ASSETS,
  PRODUCT_CAPABILITIES,
  HERO_CONTENT,
  appDownloads,
  buildCanonicalUrl,
  isValidDownloadDestination,
  normalizeCanonicalPath,
  resolveAbsoluteAssetUrl,
  resolveAndroidDownloadState,
  resolveCanonicalOrigin,
  resolveIosDownloadState,
  resolvePrimaryDownloadAction,
  validateNotificationEmail,
} from './site';
import {
  buildOrganizationSchema,
  buildRobotsDirective,
  buildWebSiteSchema,
} from '../utils/seo';
import { HOW_IT_WORKS_CONTENT } from './howItWorksData';
import {
  BLOG_DIRECTORY_HEADER,
  BLOG_EDITORIAL_DATABASE,
  BLOG_PUBLISHED_BATCH_1,
  BLOG_PUBLISHED_BATCH_2,
  BLOG_PUBLISHED_BATCH_3,
  BLOG_PUBLISHED_BATCH_4,
  BLOG_TOPICS_300,
  TOP_30_PRIORITY_TOPICS,
  TOPIC_CLUSTERS,
  getArticleBySlug,
  getArticlesByTopicCluster,
  getBlogSitemapEntries,
  getDraftBriefs,
  getEditorialStats,
  getPublishedArticles,
  getRelatedArticles,
  getTopicClusterBySlug,
} from './blogData';
import { generateRssFeedXml, generateSitemapXml } from '../utils/blogFeeds';

test('brand identity preserves official StudPal colours and Mylo mascot name', () => {
  assert.equal(BRAND_IDENTITY.name, 'StudPal');
  assert.equal(BRAND_IDENTITY.mascotName, 'Mylo');
  assert.equal(BRAND_IDENTITY.colors.primary, '#2D62FF');
  assert.equal(BRAND_IDENTITY.colors.secondary, '#8F95A5');
  assert.equal(BRAND_IDENTITY.colors.background, '#FFFFFF');
  assert.equal(BRAND_IDENTITY.colors.softBackground, '#F5F8FF');
  assert.equal(BRAND_IDENTITY.colors.primaryText, '#0B0B0F');
  assert.equal(BRAND_IDENTITY.colors.secondaryText, '#6B7280');
  assert.equal(BRAND_IDENTITY.colors.borders, '#E8ECF4');
  assert.equal(BRAND_IDENTITY.typography.headingFont, 'Bricolage Grotesque');
  assert.equal(BRAND_IDENTITY.typography.bodyFont, 'Plus Jakarta Sans');
});

test('navigation system includes Home, How It Works, Blog, Pricing, and FAQ', () => {
  const navLabels = NAVIGATION_ITEMS.map((item) => item.label);
  assert.deepEqual(navLabels, ['Home', 'How It Works', 'Blog', 'Pricing', 'FAQ']);
  const navPaths = NAVIGATION_ITEMS.map((item) => item.path);
  assert.deepEqual(navPaths, ['/', '/how-it-works', '/blog', '/pricing', '/faq']);
  assert.deepEqual(
    SITE_ARCHITECTURE_PAGES.map((p) => p.path),
    ['/', '/how-it-works', '/blog', '/pricing', '/faq']
  );
});

test('every route has a unique documentTitle and metaDescription in PAGE_SEO_REGISTRY', () => {
  const routeKeys = ['home', 'how-it-works', 'blog', 'pricing', 'faq'] as const;
  const titles = new Set(routeKeys.map((k) => PAGE_SEO_REGISTRY[k].documentTitle));
  const descriptions = new Set(routeKeys.map((k) => PAGE_SEO_REGISTRY[k].metaDescription));
  assert.equal(titles.size, 5, 'All 5 routes must have unique document titles');
  assert.equal(descriptions.size, 5, 'All 5 routes must have unique meta descriptions');
});

test('authentic assets preserve exact supplied file paths for Mylo and product screenshots', () => {
  assert.equal(
    OFFICIAL_ASSETS.myloMascot.src,
    '/assets/aistudio/Graduation_Star_Mascot_Thumbs_Up-removebg-preview_fc4f3983.png'
  );
  assert.equal(OFFICIAL_ASSETS.screenshots.length, 5);
  assert.equal(PRODUCT_CAPABILITIES.length, 8);
});

test('validateNotificationEmail validates email addresses accurately', () => {
  assert.equal(validateNotificationEmail('').valid, false);
  assert.equal(validateNotificationEmail('invalid-email').valid, false);
  assert.equal(validateNotificationEmail('student@studpal.app').valid, true);
});

test('Stage 2 hero content matches required copy and floating card limit (max 3)', () => {
  assert.equal(HERO_CONTENT.eyebrow, 'YOUR PERSONAL STUDY COMPANION');
  assert.equal(
    HERO_CONTENT.headline,
    "You don't need more hours. You need a smarter way to study."
  );
  assert.equal(HERO_CONTENT.primaryCtaLabel, 'Get StudPal');
  assert.equal(HERO_CONTENT.secondaryCtaLabel, 'See how it works');
  assert.equal(
    HERO_CONTENT.supportingLine,
    'Everything you need to make your study time count.'
  );
  assert.ok(HERO_CONTENT.floatingCards.length <= 3);
});

test('resolvePrimaryDownloadAction returns coming-soon when Google Play URL is unconfigured', () => {
  assert.deepEqual(resolvePrimaryDownloadAction(''), { mode: 'coming-soon' });
  assert.deepEqual(
    resolvePrimaryDownloadAction('https://play.google.com/store/apps/details?id=app.studpal'),
    {
      mode: 'external-link',
      href: 'https://play.google.com/store/apps/details?id=app.studpal',
    }
  );
});

test('central appDownloads configuration defaults strictly to not_ready with null URLs and supports all 3 Android states safely', () => {
  assert.equal(appDownloads.android.status, 'not_ready');
  assert.equal(appDownloads.android.method, 'pending');
  assert.equal(appDownloads.android.url, null);
  assert.equal(appDownloads.ios.status, 'not_ready');
  assert.equal(appDownloads.ios.url, null);

  // State A: Default not_ready
  const stateA = resolveAndroidDownloadState();
  assert.equal(stateA.state, 'not_ready');
  assert.equal(stateA.isDownloadable, false);
  assert.equal(stateA.buttonLabel, 'Android App Coming Soon');
  assert.equal(stateA.href, null);
  assert.equal(stateA.distributionMethod, 'pending');

  // State B: Verified Google Play listing URL
  const stateB = resolveAndroidDownloadState({
    ...appDownloads.android,
    status: 'available',
    method: 'google_play',
    url: 'https://play.google.com/store/apps/details?id=com.studpal.app',
  });
  assert.equal(stateB.state, 'google_play');
  assert.equal(stateB.isDownloadable, true);
  assert.equal(stateB.buttonLabel, 'Get it on Google Play');
  assert.equal(stateB.href, 'https://play.google.com/store/apps/details?id=com.studpal.app');
  assert.equal(stateB.openInNewTab, true);
  assert.equal(stateB.distributionMethod, 'google_play');

  // State C: Verified direct APK download
  const stateC = resolveAndroidDownloadState({
    ...appDownloads.android,
    status: 'available',
    method: 'apk',
    url: 'https://studpal.app/downloads/studpal.apk',
  });
  assert.equal(stateC.state, 'apk');
  assert.equal(stateC.isDownloadable, true);
  assert.equal(stateC.buttonLabel, 'Download for Android');
  assert.equal(stateC.href, 'https://studpal.app/downloads/studpal.apk');
  assert.equal(stateC.isApkDownload, true);
  assert.equal(stateC.distributionMethod, 'apk');

  // Safety guard: invalid or placeholder URLs never produce broken links even if status is toggled
  const invalidGuard = resolveAndroidDownloadState({
    ...appDownloads.android,
    status: 'available',
    method: 'google_play',
    url: '#',
  });
  assert.equal(invalidGuard.state, 'not_ready');
  assert.equal(invalidGuard.isDownloadable, false);
  assert.equal(invalidGuard.href, null);

  assert.equal(isValidDownloadDestination('/downloads/studpal.apk', 'apk'), true);
  assert.equal(isValidDownloadDestination('javascript:alert(1)', 'google_play'), false);
  assert.equal(resolveIosDownloadState().state, 'not_ready');
});

test('Stage 4 How It Works page content includes required hero, 5 sequential steps, and final CTA', () => {
  assert.equal(HOW_IT_WORKS_CONTENT.hero.eyebrow, 'YOUR LEARNING JOURNEY');
  assert.equal(
    HOW_IT_WORKS_CONTENT.hero.headline,
    'A better way to study, in just a few steps.'
  );
  assert.equal(HOW_IT_WORKS_CONTENT.hero.primaryCta, 'Get StudPal');
  assert.equal(HOW_IT_WORKS_CONTENT.hero.secondaryCta, 'Explore how it works');

  assert.equal(HOW_IT_WORKS_CONTENT.steps.length, 5);
  assert.deepEqual(
    HOW_IT_WORKS_CONTENT.steps.map((s) => s.stepNumber),
    ['01', '02', '03', '04', '05']
  );
  assert.deepEqual(
    HOW_IT_WORKS_CONTENT.steps.map((s) => s.headline),
    [
      'Start with your goals.',
      'Your study routine, organised.',
      'Meet Mylo. Your learning companion.',
      'Turn learning into lasting understanding.',
      'See your progress take shape.',
    ]
  );

  assert.equal(
    HOW_IT_WORKS_CONTENT.finalCta.headline,
    'Your next chapter starts with StudPal.'
  );
  assert.equal(HOW_IT_WORKS_CONTENT.finalCta.primaryCta, 'Get StudPal');
  assert.equal(HOW_IT_WORKS_CONTENT.finalCta.secondaryCta, 'Explore our blog');
});

test('300-topic editorial CMS matches exact 10-cluster distribution, preserves all 10 Batch 1 URLs, exposes 22 published articles newest-first, hides 278 drafts, and builds valid XML feeds', () => {
  assert.equal(BLOG_DIRECTORY_HEADER.heading, 'Our Blog');
  assert.equal(
    BLOG_DIRECTORY_HEADER.supportingText,
    'Ideas, guides and insights to help you study smarter.'
  );

  // Exact 300 editorial topics across 10 clusters
  assert.equal(BLOG_TOPICS_300.length, 300);
  assert.equal(BLOG_EDITORIAL_DATABASE.length, 300);
  assert.equal(TOPIC_CLUSTERS.length, 10);

  const uniqueIds = new Set(BLOG_TOPICS_300.map((t) => t.id));
  const uniqueSlugs = new Set(BLOG_TOPICS_300.map((t) => t.slug));
  const uniqueTitles = new Set(BLOG_TOPICS_300.map((t) => t.title.toLowerCase()));
  const uniqueKeywords = new Set(BLOG_TOPICS_300.map((t) => t.primaryKeyword.toLowerCase()));
  assert.equal(uniqueIds.size, 300, 'All 300 briefs must have unique IDs');
  assert.equal(uniqueSlugs.size, 300, 'All 300 briefs must have unique slugs');
  assert.equal(uniqueTitles.size, 300, 'All 300 briefs must have unique titles');
  assert.equal(uniqueKeywords.size, 300, 'All 300 briefs must have distinct primary keywords');

  // Top 30 priority roadmap
  assert.equal(TOP_30_PRIORITY_TOPICS.length, 30, 'Exactly 30 topics must have priorityRank 1..30');
  const priorityRanks = new Set(TOP_30_PRIORITY_TOPICS.map((t) => t.priorityRank));
  assert.equal(priorityRanks.size, 30, 'All 30 priority ranks must be unique');

  const stats = getEditorialStats();
  assert.equal(stats.totalTopics, 300);
  assert.equal(stats.publishedCount, 90);
  assert.equal(stats.draftCount, 210);
  assert.equal(BLOG_PUBLISHED_BATCH_1.length, 10);
  assert.equal(BLOG_PUBLISHED_BATCH_2.length, 12);
  assert.equal(BLOG_PUBLISHED_BATCH_3.length, 18);
  assert.equal(BLOG_PUBLISHED_BATCH_4.length, 50);
  assert.ok(stats.productLedTopicCount >= 70, 'At least 70 topics should be dedicated StudPal product-led guides');
  assert.ok(stats.productLedPublishedCount >= 12, 'Published library must include dedicated StudPal guides');

  assert.deepEqual(
    stats.clusterCounts.map((c) => [c.name, c.totalBriefs, c.targetCount]),
    [
      ['Study Planning and Timetables', 35, 35],
      ['AI Study Assistance and Mylo', 35, 35],
      ['Quizzes, Flashcards and Active Recall', 40, 40],
      ['Exam Preparation and Revision', 40, 40],
      ['Productivity, Focus and Procrastination', 35, 35],
      ['Notes and Learning Techniques', 30, 30],
      ['Subject-Specific Learning and Problem-Solving', 25, 25],
      ['Student Life and Academic Success', 25, 25],
      ['StudPal Product Guides and Tutorials', 20, 20],
      ['Educational Tools and Comparisons', 15, 15],
    ]
  );

  // Every cluster has a landing page and at least 1 published guide
  for (const cluster of TOPIC_CLUSTERS) {
    assert.equal(getTopicClusterBySlug(cluster.slug)?.id, cluster.id);
    assert.ok(
      getArticlesByTopicCluster(cluster.id).length >= 1,
      `Cluster ${cluster.name} must have at least one published guide`
    );
  }

  // All 10 legacy Batch 1 URLs remain intact
  const preservedBatch1Slugs = [
    'how-to-create-a-study-timetable-that-actually-works',
    'what-is-active-recall-and-how-does-it-improve-learning',
    'anki-vs-quizlet-which-flashcard-approach-is-better-for-students',
    'how-to-prepare-for-exams-without-last-minute-panic',
    'what-is-spaced-repetition-and-why-does-it-beat-cramming',
    'how-to-improve-concentration-while-studying',
    'how-to-stop-procrastinating-when-studying',
    'how-to-use-ai-to-understand-difficult-subjects-without-taking-shortcuts',
    'how-to-take-effective-study-notes-that-help-you-remember',
    'how-to-study-when-you-have-multiple-subjects-and-competing-deadlines',
  ];
  for (const slug of preservedBatch1Slugs) {
    assert.ok(getArticleBySlug(slug), `Preserved Batch 1 slug ${slug} must remain publicly accessible`);
  }

  // Chronological newest-first order + healthy headline variety (majority non-branded, all proving StudPal value)
  const published = getPublishedArticles();
  assert.equal(published.length, 90);
  const nonBrandedHeadlines = published.filter((article) => !/studpal/i.test(article.title));
  assert.ok(
    nonBrandedHeadlines.length >= 75,
    'Majority of published blog headlines must be pure educational topics without StudPal in the title'
  );
  for (const article of published) {
    assert.ok(
      article.productIntegration,
      `Every published article (${article.slug}) should naturally connect readers to StudPal`
    );
  }
  for (let i = 1; i < published.length; i++) {
    assert.ok(
      (published[i - 1].publishedAtIso || '') >= (published[i].publishedAtIso || ''),
      'Published articles must be sorted newest-first'
    );
  }

  // Draft briefs must never appear publicly
  const drafts = getDraftBriefs();
  assert.equal(drafts.length, 210);
  assert.equal(
    getArticleBySlug(drafts[0].slug),
    null,
    'Unpublished editorial briefs must not resolve publicly'
  );

  const related = getRelatedArticles('what-is-studpal-complete-guide-to-the-ai-study-companion', 3);
  assert.equal(related.length, 3);

  const testOrigin = 'https://example.org';
  const sitemapEntries = getBlogSitemapEntries(testOrigin);
  assert.equal(sitemapEntries.length, 1 + TOPIC_CLUSTERS.length + published.length);
  assert.equal(getBlogSitemapEntries(null).length, 0);

  const sitemapXml = generateSitemapXml(testOrigin);
  assert.ok(sitemapXml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
  assert.ok(sitemapXml.includes(`${testOrigin}/blog/what-is-studpal-complete-guide-to-the-ai-study-companion`));
  assert.ok(sitemapXml.includes(`${testOrigin}/blog/anki-vs-quizlet-which-flashcard-approach-is-better-for-students`));
  assert.ok(!sitemapXml.includes(drafts[0].slug), 'Draft slugs must not appear in sitemap.xml');

  const rssXml = generateRssFeedXml(testOrigin);
  assert.ok(rssXml.includes('<rss version="2.0"'));
  assert.ok(rssXml.includes('<title>Our Blog — StudPal</title>'));
  assert.ok(rssXml.includes(`${testOrigin}/rss.xml`));
  assert.ok(rssXml.includes(`${testOrigin}/blog/how-to-use-studpal-ai-coach-mylo-to-understand-difficult-topics`));
  assert.ok(!rssXml.includes(drafts[0].slug), 'Draft slugs must not appear in rss.xml');
});

test('Technical SEO system enforces pre-domain safety, production canonical URLs when configured, unique metadata across all pages/clusters/articles, and honest sitemap timestamps', () => {
  const testOrigin = 'https://example.org';

  // 1. Pre-domain defaults + configured canonical & origin normalisation
  assert.equal(SITE_SEO_CONFIG.productionOrigin, null);
  assert.equal(resolveCanonicalOrigin('http://localhost:3000'), null);
  assert.equal(resolveCanonicalOrigin('https://ais-dev-preview.run.app'), null);
  assert.equal(resolveCanonicalOrigin(testOrigin), testOrigin);
  assert.equal(normalizeCanonicalPath('/'), '/');
  assert.equal(normalizeCanonicalPath('/pricing/'), '/pricing');
  assert.equal(normalizeCanonicalPath('/blog/test-post/?utm_source=x#section'), '/blog/test-post');
  assert.equal(buildCanonicalUrl('/'), null);
  assert.equal(buildCanonicalUrl('/', testOrigin), `${testOrigin}/`);
  assert.equal(buildCanonicalUrl('/how-it-works/', testOrigin), `${testOrigin}/how-it-works`);
  assert.equal(resolveAbsoluteAssetUrl(OFFICIAL_ASSETS.myloMascot.src), null);
  assert.equal(
    resolveAbsoluteAssetUrl(OFFICIAL_ASSETS.myloMascot.src, testOrigin),
    `${testOrigin}/assets/aistudio/Graduation_Star_Mascot_Thumbs_Up-removebg-preview_fc4f3983.png`
  );

  // 2. Global metadata uniqueness across every route, cluster, and published article
  const allRegistryKeys = Object.keys(PAGE_SEO_REGISTRY) as Array<keyof typeof PAGE_SEO_REGISTRY>;
  const registryTitles = new Set(allRegistryKeys.map((k) => PAGE_SEO_REGISTRY[k].documentTitle));
  const registryDescriptions = new Set(allRegistryKeys.map((k) => PAGE_SEO_REGISTRY[k].metaDescription));
  assert.equal(registryTitles.size, allRegistryKeys.length);
  assert.equal(registryDescriptions.size, allRegistryKeys.length);

  const clusterTitles = new Set(TOPIC_CLUSTERS.map((c) => c.seoTitle));
  const clusterDescs = new Set(TOPIC_CLUSTERS.map((c) => c.metaDescription));
  assert.equal(clusterTitles.size, TOPIC_CLUSTERS.length);
  assert.equal(clusterDescs.size, TOPIC_CLUSTERS.length);

  const published = getPublishedArticles();
  const articleTitles = new Set(published.map((a) => a.seo.seoTitle));
  const articleDescs = new Set(published.map((a) => a.seo.metaDescription));
  assert.equal(articleTitles.size, published.length);
  assert.equal(articleDescs.size, published.length);

  // 3. Robots directives & JSON-LD schema builders (pre-domain defaults to noindex)
  assert.equal(buildRobotsDirective(true), 'noindex, nofollow');
  assert.equal(buildRobotsDirective(false), 'noindex, nofollow');

  const orgSchema = buildOrganizationSchema(testOrigin);
  assert.equal(orgSchema['@type'], 'Organization');
  assert.equal(orgSchema.name, 'StudPal');
  assert.equal(orgSchema.url, `${testOrigin}/`);

  const websiteSchema = buildWebSiteSchema(testOrigin);
  assert.equal(websiteSchema['@type'], 'WebSite');
  assert.equal(websiteSchema.inLanguage, 'en');

  // 4. Pre-domain robots.txt and sitemap.xml checks (no fabricated domain)
  const robotsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf8');
  assert.ok(robotsTxt.includes('User-agent: *'));
  assert.ok(robotsTxt.includes('Allow: /'));
  assert.ok(!robotsTxt.includes('Sitemap:'));

  const sitemapXml = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
  assert.ok(sitemapXml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
  assert.ok(!sitemapXml.includes('<loc>'));

  // Configured sitemap excludes redirects/404 and avoids fabricated <lastmod> on /
  const configuredSitemap = generateSitemapXml(testOrigin);
  assert.ok(configuredSitemap.includes(`<loc>${testOrigin}/</loc>`));
  assert.ok(!configuredSitemap.includes(`${testOrigin}/features`));
  assert.ok(!configuredSitemap.includes(`${testOrigin}/about`));
  assert.ok(!configuredSitemap.includes(`${testOrigin}/404`));
  assert.match(configuredSitemap, /<loc>https:\/\/example\.org\/<\/loc>\s*<changefreq>/);
});



