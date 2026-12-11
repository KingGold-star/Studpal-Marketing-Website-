import {
  BLOG_DIRECTORY_HEADER,
  TOPIC_CLUSTERS,
  getPublishedArticles,
} from '../config/blogData';
import { CONTACT_NAV_ITEM, LEGAL_NAV_ITEMS, SITE_ARCHITECTURE_PAGES } from '../config/site';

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
  const latestMod =
    publishedArticles
      .map((article) => article.updatedAtIso || article.publishedAtIso || '2026-05-24')
      .sort()
      .reverse()[0] || '2026-05-24';

  const corePages = [...SITE_ARCHITECTURE_PAGES, CONTACT_NAV_ITEM, ...LEGAL_NAV_ITEMS].map(
    (page) => ({
      loc: page.path === '/' ? `${normalizedBase}/` : `${normalizedBase}${page.path}`,
      lastmod: latestMod,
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
    })
  );

  const clusterPages = TOPIC_CLUSTERS.map((cluster) => {
    const clusterArticles = publishedArticles.filter(
      (article) => article.categoryId === cluster.id
    );
    const clusterLastMod =
      clusterArticles
        .map((article) => article.updatedAtIso || article.publishedAtIso || latestMod)
        .sort()
        .reverse()[0] || latestMod;

    return {
      loc: `${normalizedBase}/blog/category/${cluster.slug}`,
      lastmod: clusterLastMod,
      changefreq: 'weekly',
      priority: '0.8',
    };
  });

  const articlePages = publishedArticles.map((article, index) => ({
    loc: `${normalizedBase}/blog/${article.slug}`,
    lastmod: article.updatedAtIso || article.publishedAtIso || latestMod,
    changefreq: 'monthly',
    priority: index < 3 ? '0.9' : '0.8',
  }));

  const entries = [...corePages, ...clusterPages, ...articlePages];

  const urlNodes = entries
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    )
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
      const link = `${normalizedBase}/blog/${article.slug}`;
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
