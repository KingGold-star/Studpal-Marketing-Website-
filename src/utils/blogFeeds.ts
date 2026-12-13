import {
  BLOG_DIRECTORY_HEADER,
  TOPIC_CLUSTERS,
  getPublishedArticles,
} from '../config/blogData';
import type { FirestoreBlogPost } from '../firebase/types';
import { mergePublishedArticles } from '../firebase/blogAdapter';
import {
  SiteDomainConfig,
  buildCanonicalUrl,
  getProductionBaseUrl,
  normalizeProductionBaseUrl,
  siteConfig,
} from '../config/seo';
import {
  CONTACT_NAV_ITEM,
  LEGAL_NAV_ITEMS,
  SITE_ARCHITECTURE_PAGES,
} from '../config/site';

export interface SitemapRouteDescriptor {
  path: string;
  lastmod?: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
  section: 'core' | 'legal' | 'blog_cluster' | 'blog_article';
}

interface SitemapUrlEntry {
  loc: string;
  lastmod?: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toRfc822Date(isoDate: string): string {
  const parsed = new Date(`${isoDate}T09:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return new Date('2026-05-24T09:00:00Z').toUTCString();
  }
  return parsed.toUTCString();
}

function resolveFeedBaseUrl(
  baseUrlOrConfig?: string | SiteDomainConfig | null
): string | null {
  if (baseUrlOrConfig === null) {
    return null;
  }
  if (typeof baseUrlOrConfig === 'string') {
    return normalizeProductionBaseUrl(baseUrlOrConfig);
  }
  if (baseUrlOrConfig && typeof baseUrlOrConfig === 'object') {
    return getProductionBaseUrl(baseUrlOrConfig);
  }
  return getProductionBaseUrl(siteConfig);
}

/**
 * Returns every eligible, public, indexable route on the StudPal website.
 * - Includes core pages, Contact, Legal pages, non-empty Blog topic hubs, and published Blog articles.
 * - Strictly excludes unpublished blog drafts (210+), legacy redirects (/features, /about),
 *   error routes (/404), and query-parameter URLs.
 */
export function getIndexableSitemapRoutes(
  dynamicPosts: readonly FirestoreBlogPost[] = []
): SitemapRouteDescriptor[] {
  const staticPublished = getPublishedArticles();
  const publishedArticles =
    dynamicPosts.length > 0
      ? mergePublishedArticles(
          dynamicPosts.filter((p) => p.status === 'Published'),
          staticPublished
        )
      : staticPublished.map((a) => ({ ...a, source: 'static' as const }));
  const latestArticleMod =
    publishedArticles
      .map((article) => article.updatedAtIso || article.publishedAtIso)
      .filter((date): date is string => Boolean(date))
      .sort()
      .reverse()[0];

  const coreAndUtilityRoutes: SitemapRouteDescriptor[] = [
    ...SITE_ARCHITECTURE_PAGES,
    CONTACT_NAV_ITEM,
  ].map((page) => ({
    path: page.path,
    // Only stamp lastmod on /blog where real published article dates reflect updates;
    // never fabricate lastmod timestamps on static routes.
    ...(page.path === '/blog' && latestArticleMod ? { lastmod: latestArticleMod } : {}),
    changefreq: page.path === '/blog' ? 'weekly' : 'monthly',
    priority: page.path === '/' ? '1.0' : page.path === '/blog' ? '0.9' : '0.8',
    section: 'core',
  }));

  const legalRoutes: SitemapRouteDescriptor[] = LEGAL_NAV_ITEMS.map((page) => ({
    path: page.path,
    changefreq: 'monthly',
    priority: '0.5',
    section: 'legal',
  }));

  const clusterRoutes: SitemapRouteDescriptor[] = TOPIC_CLUSTERS.filter((cluster) =>
    publishedArticles.some((article) => article.categoryId === cluster.id)
  ).map((cluster) => {
    const clusterArticles = publishedArticles.filter(
      (article) => article.categoryId === cluster.id
    );
    const clusterLastMod =
      clusterArticles
        .map((article) => article.updatedAtIso || article.publishedAtIso)
        .filter((date): date is string => Boolean(date))
        .sort()
        .reverse()[0];

    return {
      path: `/blog/category/${cluster.slug}`,
      ...(clusterLastMod ? { lastmod: clusterLastMod } : {}),
      changefreq: 'weekly',
      priority: '0.8',
      section: 'blog_cluster',
    };
  });

  const articleRoutes: SitemapRouteDescriptor[] = publishedArticles.map((article, index) => {
    const verifiedLastMod = article.updatedAtIso || article.publishedAtIso;
    return {
      path: `/blog/${article.slug}`,
      ...(verifiedLastMod ? { lastmod: verifiedLastMod } : {}),
      changefreq: 'monthly',
      priority: index < 3 ? '0.9' : '0.8',
      section: 'blog_article',
    };
  });

  // Deduplicate by normalized path as an extra safeguard
  const seenPaths = new Set<string>();
  const allRoutes: SitemapRouteDescriptor[] = [];
  for (const route of [
    ...coreAndUtilityRoutes,
    ...legalRoutes,
    ...clusterRoutes,
    ...articleRoutes,
  ]) {
    if (!seenPaths.has(route.path)) {
      seenPaths.add(route.path);
      allRoutes.push(route);
    }
  }

  return allRoutes;
}

/**
 * Generates standards-compliant XML for `/sitemap.xml`.
 *
 * Pre-domain safety:
 * When StudPal's production domain has NOT been purchased/configured (`null`),
 * this function intentionally outputs a valid empty `<urlset>` with an explanatory
 * comment instead of publishing fabricated or placeholder URLs.
 */
export function generateSitemapXml(
  baseUrlOrConfig?: string | SiteDomainConfig | null,
  dynamicPosts: readonly FirestoreBlogPost[] = []
): string {
  const resolvedBase = resolveFeedBaseUrl(baseUrlOrConfig);
  const routes = getIndexableSitemapRoutes(dynamicPosts);

  if (!resolvedBase) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!--
    StudPal production domain is not configured yet (domainStatus: "not_purchased").
    ${routes.length} eligible public routes (core pages, legal pages, blog topic hubs, and published articles)
    are prepared and will populate automatically once VITE_PRODUCTION_BASE_URL (or src/config/seo.ts)
    is configured with the purchased production domain and the site is rebuilt.
  -->
</urlset>
`;
  }

  const entries: SitemapUrlEntry[] = routes
    .map((route) => {
      const loc = buildCanonicalUrl(route.path, resolvedBase);
      if (!loc) return null;
      return {
        loc,
        ...(route.lastmod ? { lastmod: route.lastmod } : {}),
        changefreq: route.changefreq,
        priority: route.priority,
      };
    })
    .filter((entry): entry is SitemapUrlEntry => Boolean(entry));

  const urlNodes = entries
    .map((entry) => {
      const lastmodLine = entry.lastmod
        ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`
        : '';
      return `  <url>
    <loc>${escapeXml(entry.loc)}</loc>${lastmodLine}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlNodes}
</urlset>
`;
}

/**
 * Generates RSS 2.0 XML for `/rss.xml` using only verified published articles.
 * Omits fabricated domain URLs until the real production domain is configured.
 */
export function generateRssFeedXml(
  baseUrlOrConfig?: string | SiteDomainConfig | null,
  dynamicPosts: readonly FirestoreBlogPost[] = []
): string {
  const resolvedBase = resolveFeedBaseUrl(baseUrlOrConfig);
  const staticPublished = getPublishedArticles();
  const publishedArticles =
    dynamicPosts.length > 0
      ? mergePublishedArticles(
          dynamicPosts.filter((p) => p.status === 'Published'),
          staticPublished
        )
      : staticPublished;
  const latestDate =
    publishedArticles
      .map((article) => article.updatedAtIso || article.publishedAtIso)
      .filter((date): date is string => Boolean(date))
      .sort()
      .reverse()[0] || '2026-05-24';

  if (!resolvedBase) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Our Blog — StudPal</title>
    <description>${escapeXml(BLOG_DIRECTORY_HEADER.supportingText)}</description>
    <language>en</language>
    <!-- Production domain not configured yet; ${publishedArticles.length} published articles will populate once VITE_PRODUCTION_BASE_URL is set. -->
  </channel>
</rss>
`;
  }

  const itemsXml = publishedArticles
    .map((article) => {
      const link = buildCanonicalUrl(`/blog/${article.slug}`, resolvedBase) || '';
      const pubDate = toRfc822Date(article.publishedAtIso || latestDate);
      const description = article.directAnswer
        ? `${article.directAnswer.summary} ${article.excerpt}`
        : article.excerpt;

      return `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(article.category)}</category>
      <description>${escapeXml(description)}</description>
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Our Blog — StudPal</title>
    <link>${escapeXml(`${resolvedBase}/blog`)}</link>
    <description>${escapeXml(BLOG_DIRECTORY_HEADER.supportingText)}</description>
    <language>en</language>
    <lastBuildDate>${toRfc822Date(latestDate)}</lastBuildDate>
    <atom:link href="${escapeXml(`${resolvedBase}/rss.xml`)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;
}
