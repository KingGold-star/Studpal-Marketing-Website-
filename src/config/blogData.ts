import {
  ArticleEditorialBrief,
  BlogArticleRecord,
  ContentFormat,
  TopicClusterDefinition,
  TopicClusterId,
} from './blogTypes';
import { TOPIC_CLUSTERS } from './blogClusters';
import { BLOG_TOPICS_300, TOP_30_PRIORITY_TOPICS } from './blogRoadmap300';
import { BLOG_AUTHORS, BLOG_PUBLISHED_BATCH_1 } from './blogPublishedBatch1';
import { BLOG_PUBLISHED_BATCH_2A } from './blogPublishedBatch2A';
import { BLOG_PUBLISHED_BATCH_2B } from './blogPublishedBatch2B';
import { BLOG_PUBLISHED_BATCH_3A } from './blogPublishedBatch3A';
import { BLOG_PUBLISHED_BATCH_3B } from './blogPublishedBatch3B';
import { BLOG_PUBLISHED_BATCH_4A } from './blogPublishedBatch4A';
import { BLOG_PUBLISHED_BATCH_4B } from './blogPublishedBatch4B';
import { BLOG_PUBLISHED_BATCH_4C } from './blogPublishedBatch4C';
import { BLOG_PUBLISHED_BATCH_4D } from './blogPublishedBatch4D';
import { BLOG_PUBLISHED_BATCH_4E } from './blogPublishedBatch4E';

export type {
  ArticleAuthor,
  ArticleCommonMistake,
  ArticleEditorialBrief,
  ArticleFaqItem,
  ArticleFeaturedImage,
  ArticleLifecycleStatus,
  ArticleSection,
  ArticleSeoMetadata,
  ArticleSourceReference,
  ArticleSubheadingBlock,
  ArticleTable,
  BlogArticleRecord,
  ContentFormat,
  ContextualInternalLink,
  ContextualProductIntegration,
  SearchIntentType,
  TargetAudience,
  TopicClusterDefinition,
  TopicClusterId,
} from './blogTypes';

export const BLOG_PUBLISHED_BATCH_2: readonly BlogArticleRecord[] = [
  ...BLOG_PUBLISHED_BATCH_2A,
  ...BLOG_PUBLISHED_BATCH_2B,
];

export const BLOG_PUBLISHED_BATCH_3: readonly BlogArticleRecord[] = [
  ...BLOG_PUBLISHED_BATCH_3A,
  ...BLOG_PUBLISHED_BATCH_3B,
];

export const BLOG_PUBLISHED_BATCH_4: readonly BlogArticleRecord[] = [
  ...BLOG_PUBLISHED_BATCH_4A,
  ...BLOG_PUBLISHED_BATCH_4B,
  ...BLOG_PUBLISHED_BATCH_4C,
  ...BLOG_PUBLISHED_BATCH_4D,
  ...BLOG_PUBLISHED_BATCH_4E,
];

export {
  BLOG_AUTHORS,
  BLOG_PUBLISHED_BATCH_1,
  BLOG_PUBLISHED_BATCH_2A,
  BLOG_PUBLISHED_BATCH_2B,
  BLOG_PUBLISHED_BATCH_3A,
  BLOG_PUBLISHED_BATCH_3B,
  BLOG_PUBLISHED_BATCH_4A,
  BLOG_PUBLISHED_BATCH_4B,
  BLOG_PUBLISHED_BATCH_4C,
  BLOG_PUBLISHED_BATCH_4D,
  BLOG_PUBLISHED_BATCH_4E,
  BLOG_TOPICS_300,
  TOP_30_PRIORITY_TOPICS,
  TOPIC_CLUSTERS,
};

export const BLOG_DIRECTORY_HEADER = {
  heading: 'Our Blog',
  supportingText: 'Ideas, guides and insights to help you study smarter.',
} as const;

export const CONTENT_FORMAT_LABELS: Record<ContentFormat, string> = {
  'pillar-guide': 'Pillar Guide',
  'how-to': 'How-To Guide',
  'what-is': 'Explainer',
  'why-when': 'Learning Science',
  'step-by-step': 'Step-by-Step',
  'comprehensive-guide': 'Comprehensive Guide',
  comparison: 'Comparison',
  alternatives: 'Alternatives',
  'student-resource': 'Student Resource',
  'problem-solving': 'Problem Solving',
  'product-tutorial': 'StudPal Guide',
};

const ALL_PUBLISHED_ARTICLES: readonly BlogArticleRecord[] = [
  ...BLOG_PUBLISHED_BATCH_1,
  ...BLOG_PUBLISHED_BATCH_2,
  ...BLOG_PUBLISHED_BATCH_3,
  ...BLOG_PUBLISHED_BATCH_4,
];

const publishedBySlug = new Map<string, BlogArticleRecord>(
  ALL_PUBLISHED_ARTICLES.map((article) => [article.slug, article])
);

const clusterById = new Map<TopicClusterId, TopicClusterDefinition>(
  TOPIC_CLUSTERS.map((cluster) => [cluster.id, cluster])
);

function buildDraftRecordFromBrief(brief: ArticleEditorialBrief): BlogArticleRecord {
  const clusterName = clusterById.get(brief.categoryId)?.name || brief.categoryId;
  return {
    id: brief.id,
    slug: brief.slug,
    title: brief.title,
    categoryId: brief.categoryId,
    category: clusterName,
    format: brief.format,
    status: 'draft',
    batch: brief.batch,
    isPillar: brief.isPillar,
    isProductLed: brief.isProductLed,
    targetAudience: brief.targetAudience,
    readingTime: 'TBD',
    excerpt: `Planned editorial brief (${brief.targetWordRange}) targeting "${brief.primaryKeyword}".`,
    tags: [brief.primaryKeyword, ...brief.secondaryKeywords.slice(0, 2)],
    author: BLOG_AUTHORS.editorial,
    seo: {
      seoTitle: `${brief.title} | StudPal`,
      metaDescription: `Editorial brief queued for Batch ${brief.batch} covering ${brief.primaryKeyword}.`,
      primaryKeyword: brief.primaryKeyword,
      secondaryKeywords: brief.secondaryKeywords,
      searchIntent: brief.searchIntent,
      targetAudience: brief.targetAudience,
      relatedQuestions: brief.relatedQuestions,
      relevantStudPalFeature: brief.relevantStudPalFeature,
      internalLinkTargets: brief.internalLinkTargets,
    },
    editorialBrief: brief,
    introduction: '',
    sections: [],
  };
}

/**
 * Full 300-article editorial database.
 * Combines completed, reviewed published articles (Batch 1 + Batch 2) with queued research briefs.
 * Only records with status === 'published' | 'updated' and complete body content are exposed publicly.
 */
export const BLOG_EDITORIAL_DATABASE: readonly BlogArticleRecord[] = BLOG_TOPICS_300.map(
  (brief) => publishedBySlug.get(brief.slug) || buildDraftRecordFromBrief(brief)
);

export function isPublicArticle(article: BlogArticleRecord): boolean {
  return (
    (article.status === 'published' || article.status === 'updated') &&
    article.introduction.trim().length > 0 &&
    article.sections.length > 0 &&
    Boolean(article.publishedAt && article.publishedAtIso)
  );
}

let cachedDefaultPublishedArticles: BlogArticleRecord[] | null = null;

/**
 * Returns only fully published articles sorted newest-first chronologically.
 * When two articles share the same publication date, higher-priority pillars appear first.
 */
export function getPublishedArticles(
  repository: readonly BlogArticleRecord[] = BLOG_EDITORIAL_DATABASE
): BlogArticleRecord[] {
  if (repository === BLOG_EDITORIAL_DATABASE) {
    if (!cachedDefaultPublishedArticles) {
      cachedDefaultPublishedArticles = repository
        .filter(isPublicArticle)
        .sort((a, b) => {
          const dateCmp = (b.publishedAtIso || '').localeCompare(a.publishedAtIso || '');
          if (dateCmp !== 0) return dateCmp;
          const rankA = a.editorialBrief.priorityRank ?? 999;
          const rankB = b.editorialBrief.priorityRank ?? 999;
          if (rankA !== rankB) return rankA - rankB;
          return a.id.localeCompare(b.id);
        });
    }
    return cachedDefaultPublishedArticles;
  }

  return repository
    .filter(isPublicArticle)
    .sort((a, b) => {
      const dateCmp = (b.publishedAtIso || '').localeCompare(a.publishedAtIso || '');
      if (dateCmp !== 0) return dateCmp;
      const rankA = a.editorialBrief.priorityRank ?? 999;
      const rankB = b.editorialBrief.priorityRank ?? 999;
      if (rankA !== rankB) return rankA - rankB;
      return a.id.localeCompare(b.id);
    });
}

export function getDraftBriefs(
  repository: readonly BlogArticleRecord[] = BLOG_EDITORIAL_DATABASE
): BlogArticleRecord[] {
  return repository.filter((article) => !isPublicArticle(article));
}

export function getEditorialStats(
  repository: readonly BlogArticleRecord[] = BLOG_EDITORIAL_DATABASE
) {
  const published = getPublishedArticles(repository);
  const drafts = getDraftBriefs(repository);
  const productLedTopicCount = repository.filter((item) => item.isProductLed).length;
  const productLedPublishedCount = published.filter((item) => item.isProductLed).length;
  const clusterCounts = TOPIC_CLUSTERS.map((cluster) => ({
    id: cluster.id,
    name: cluster.name,
    targetCount: cluster.targetArticleCount,
    totalBriefs: repository.filter((item) => item.categoryId === cluster.id).length,
    publishedCount: published.filter((item) => item.categoryId === cluster.id).length,
    productLedCount: repository.filter(
      (item) => item.categoryId === cluster.id && item.isProductLed
    ).length,
  }));

  return {
    totalTopics: repository.length,
    publishedCount: published.length,
    draftCount: drafts.length,
    productLedTopicCount,
    productLedPublishedCount,
    top30PriorityCount: TOP_30_PRIORITY_TOPICS.length,
    clusterCounts,
  };
}

export function getArticleBySlug(
  slug: string | undefined,
  repository: readonly BlogArticleRecord[] = BLOG_EDITORIAL_DATABASE
): BlogArticleRecord | null {
  if (!slug) return null;
  if (repository === BLOG_EDITORIAL_DATABASE) {
    const candidate = publishedBySlug.get(slug);
    return candidate && isPublicArticle(candidate) ? candidate : null;
  }
  return getPublishedArticles(repository).find((article) => article.slug === slug) || null;
}

export function getTopicClusterBySlug(
  slug: string | undefined
): TopicClusterDefinition | null {
  if (!slug) return null;
  return TOPIC_CLUSTERS.find((cluster) => cluster.slug === slug) || null;
}

export function getArticlesByTopicCluster(
  clusterId: TopicClusterId,
  repository: readonly BlogArticleRecord[] = BLOG_EDITORIAL_DATABASE
): BlogArticleRecord[] {
  return getPublishedArticles(repository).filter(
    (article) => article.categoryId === clusterId
  );
}

export function getRelatedArticles(
  currentSlug: string,
  limit: number = 3,
  repository: readonly BlogArticleRecord[] = BLOG_EDITORIAL_DATABASE
): BlogArticleRecord[] {
  const published = getPublishedArticles(repository);
  const current = published.find((article) => article.slug === currentSlug);
  const others = published.filter((article) => article.slug !== currentSlug);

  if (!current) return others.slice(0, limit);

  const explicitRelated = (current.relatedSlugs || [])
    .map((slug) => others.find((article) => article.slug === slug))
    .filter((article): article is BlogArticleRecord => Boolean(article));

  const seen = new Set(explicitRelated.map((article) => article.slug));
  const sameCluster = others.filter(
    (article) => !seen.has(article.slug) && article.categoryId === current.categoryId
  );
  sameCluster.forEach((article) => seen.add(article.slug));

  const fallback = others.filter((article) => !seen.has(article.slug));
  return [...explicitRelated, ...sameCluster, ...fallback].slice(0, limit);
}

export function getBlogSitemapEntries(baseUrl?: string | null): {
  url: string;
  lastmod: string;
}[] {
  if (!baseUrl || !/^https:\/\//i.test(baseUrl.trim())) {
    return [];
  }
  const normalizedBase = baseUrl.trim().replace(/\/+$/, '');
  const published = getPublishedArticles();
  const latestMod =
    published[0]?.updatedAtIso || published[0]?.publishedAtIso || '2026-12-11';

  return [
    { url: `${normalizedBase}/blog`, lastmod: latestMod },
    ...TOPIC_CLUSTERS.filter((cluster) =>
      published.some((article) => article.categoryId === cluster.id)
    ).map((cluster) => {
      const clusterArticles = published.filter((article) => article.categoryId === cluster.id);
      const clusterLastMod =
        clusterArticles
          .map((article) => article.updatedAtIso || article.publishedAtIso)
          .filter((date): date is string => Boolean(date))
          .sort()
          .reverse()[0] || latestMod;
      return {
        url: `${normalizedBase}/blog/category/${cluster.slug}`,
        lastmod: clusterLastMod,
      };
    }),
    ...published.map((article) => ({
      url: `${normalizedBase}/blog/${article.slug}`,
      lastmod: article.updatedAtIso || article.publishedAtIso || latestMod,
    })),
  ];
}
