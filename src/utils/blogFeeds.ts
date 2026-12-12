import {
  BLOG_DIRECTORY_HEADER,
  TOPIC_CLUSTERS,
  getPublishedArticles,
} from '../config/blogData';
import {
  CONTACT_NAV_ITEM,
  LEGAL_NAV_ITEMS,
  SITE_ARCHITECTURE_PAGES,
  buildCanonicalUrl,
} from '../config/site';

interface SitemapUrlEntry {
  loc: string;
  lastmod?: string;
  changefreq: string;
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

export function generateSitemapXml(baseUrl: string = 'https://studpal.app'): string {
  const normalizedBase = baseUrl.replace(/\/$/, '');
  const publishedArticles = getPublishedArticles();
  const latestArticleMod =
    publishedArticles
      .map((article) => article.updatedAtIso || article.publishedAtIso)
      .filter((date): date is string => Boolean(date))
      .sort()
      .reverse()[0] || '2026-05-24';

  const corePages: SitemapUrlEntry[] = [
    ...SITE_ARCHITECTURE_PAGES,
    CONTACT_NAV_ITEM,
    ...LEGAL_NAV_ITEMS,
  ].map((page) => ({
    loc: buildCanonicalUrl(page.path, normalizedBase),
    // Only stamp lastmod on /blog where published article dates accurately reflect updates;
    // do not fabricate lastmod dates on static core or legal routes.
    ...(page.path === '/blog' ? { lastmod: latestArticleMod } : {}),
    changefreq: page.path === '/blog' ? 'weekly' : 'monthly',
    priority:
      page.path === '/'
        ? '1.0'
        : page.path === '/blog'
          ? '0.9'
          : page.path === '/privacy-policy' ||
              page.path === '/terms' ||
              page.path === '/cookie-policy'
            ? '0.5'
            : '0.8',
  }));

  const clusterPages: SitemapUrlEntry[] = TOPIC_CLUSTERS.map((cluster) => {
    const clusterArticles = publishedArticles.filter(
      (article) => article.categoryId === cluster.id
    );
    const clusterLastMod =
      clusterArticles
        .map((article) => article.updatedAtIso || article.publishedAtIso)
        .filter((date): date is string => Boolean(date))
        .sort()
        .reverse()[0] || latestArticleMod;

    return {
      loc: buildCanonicalUrl(`/blog/category/${cluster.slug}`, normalizedBase),
      lastmod: clusterLastMod,
      changefreq: 'weekly',
      priority: '0.8',
    };
  });

  const articlePages: SitemapUrlEntry[] = publishedArticles.map((article, index) => ({
    loc: buildCanonicalUrl(`/blog/${article.slug}`, normalizedBase),
    lastmod: article.updatedAtIso || article.publishedAtIso || latestArticleMod,
    changefreq: 'monthly',
    priority: index < 3 ? '0.9' : '0.8',
  }));

  const entries = [...corePages, ...clusterPages, ...articlePages];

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

export function generateRssFeedXml(baseUrl: string = 'https://studpal.app'): string {
  const normalizedBase = baseUrl.replace(/\/$/, '');
  const publishedArticles = getPublishedArticles();
  const latestDate =
    publishedArticles
      .map((article) => article.updatedAtIso || article.publishedAtIso || '2026-05-24')
      .sort()
      .reverse()[0] || '2026-05-24';

  const itemsXml = publishedArticles
    .map((article) => {
      const link = buildCanonicalUrl(`/blog/${article.slug}`, normalizedBase);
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
    <link>${escapeXml(`${normalizedBase}/blog`)}</link>
    <description>${escapeXml(BLOG_DIRECTORY_HEADER.supportingText)}</description>
    <language>en</language>
    <lastBuildDate>${toRfc822Date(latestDate)}</lastBuildDate>
    <atom:link href="${escapeXml(`${normalizedBase}/rss.xml`)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;
}
