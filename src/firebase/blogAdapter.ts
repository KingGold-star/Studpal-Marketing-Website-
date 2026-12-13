import type {
  ArticleSection,
  BlogArticleRecord,
  TopicClusterDefinition,
  TopicClusterId,
} from '../config/blogTypes';
import type { FirestoreBlogCategory, FirestoreBlogPost } from './types';

export interface PublicBlogArticleRecord extends BlogArticleRecord {
  source?: 'static' | 'firestore';
  customCategorySlug?: string;
  customCanonicalUrl?: string;
  customOgTitle?: string;
  customOgDescription?: string;
  customOgImage?: string;
  customStructuredData?: Record<string, unknown> | null;
}

export interface PublicTopicItem {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  introduction: string;
  seoTitle: string;
  metaDescription: string;
  relatedClusterIds: readonly TopicClusterId[];
  source: 'static' | 'firestore';
}

function formatReadableDate(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatIsoDateOnly(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

function slugifyHeading(text: string, fallbackIndex: number): string {
  const slug = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || `section-${fallbackIndex}`;
}

/**
 * Parses plain text or lightweight markdown (## H2, ### H3, - bullets) into
 * safe structured ArticleSection blocks without using raw HTML injection.
 */
export function parseContentIntoSections(
  content: string,
  excerpt: string
): { introduction: string; sections: ArticleSection[] } {
  const normalized = content.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return {
      introduction: excerpt,
      sections: [
        {
          id: 'overview',
          heading: 'Overview',
          paragraphs: [excerpt],
        },
      ],
    };
  }

  const lines = normalized.split('\n');
  const introParagraphs: string[] = [];
  const sections: Array<{
    id: string;
    heading: string;
    paragraphs: string[];
    bulletList: string[];
    subheadings: Array<{ heading: string; paragraphs: string[] }>;
  }> = [];

  let currentSection: (typeof sections)[number] | null = null;
  let currentSubheading: { heading: string; paragraphs: string[] } | null = null;
  let paragraphBuffer: string[] = [];

  const flushParagraph = () => {
    const text = paragraphBuffer.join(' ').trim();
    paragraphBuffer = [];
    if (!text) return;

    if (!currentSection) {
      introParagraphs.push(text);
    } else if (currentSubheading) {
      currentSubheading.paragraphs.push(text);
    } else {
      currentSection.paragraphs.push(text);
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      continue;
    }

    if (line.startsWith('## ')) {
      flushParagraph();
      const heading = line.slice(3).trim();
      currentSubheading = null;
      currentSection = {
        id: slugifyHeading(heading, sections.length + 1),
        heading,
        paragraphs: [],
        bulletList: [],
        subheadings: [],
      };
      sections.push(currentSection);
      continue;
    }

    if (line.startsWith('### ')) {
      flushParagraph();
      const subHeadingText = line.slice(4).trim();
      if (!currentSection) {
        currentSection = {
          id: slugifyHeading(subHeadingText, sections.length + 1),
          heading: subHeadingText,
          paragraphs: [],
          bulletList: [],
          subheadings: [],
        };
        sections.push(currentSection);
        currentSubheading = null;
      } else {
        currentSubheading = { heading: subHeadingText, paragraphs: [] };
        currentSection.subheadings.push(currentSubheading);
      }
      continue;
    }

    if (/^[-*•]\s+/.test(line)) {
      flushParagraph();
      const bulletText = line.replace(/^[-*•]\s+/, '').trim();
      if (!currentSection) {
        currentSection = {
          id: 'key-points',
          heading: 'Key Points',
          paragraphs: [],
          bulletList: [bulletText],
          subheadings: [],
        };
        sections.push(currentSection);
      } else {
        currentSection.bulletList.push(bulletText);
      }
      continue;
    }

    paragraphBuffer.push(line);
  }
  flushParagraph();

  const introduction = introParagraphs[0] || excerpt;
  const remainingIntro = introParagraphs.slice(1);

  if (sections.length === 0) {
    const fallbackParagraphs = remainingIntro.length > 0 ? remainingIntro : [introduction];
    return {
      introduction,
      sections: [
        {
          id: 'guide-details',
          heading: 'Guide Overview',
          paragraphs: fallbackParagraphs,
        },
      ],
    };
  }

  if (remainingIntro.length > 0) {
    sections[0].paragraphs = [...remainingIntro, ...sections[0].paragraphs];
  }

  return {
    introduction,
    sections: sections.map((sec) => ({
      id: sec.id,
      heading: sec.heading,
      paragraphs: sec.paragraphs,
      ...(sec.bulletList.length > 0 ? { bulletList: sec.bulletList } : {}),
      ...(sec.subheadings.length > 0 ? { subheadings: sec.subheadings } : {}),
    })),
  };
}

export function adaptFirestoreBlogPost(post: FirestoreBlogPost): PublicBlogArticleRecord {
  const { introduction, sections } = parseContentIntoSections(post.content, post.excerpt);
  const publishedIso = formatIsoDateOnly(post.publishedAt || post.createdAt);
  const updatedIso = formatIsoDateOnly(post.updatedAt || post.publishedAt || post.createdAt);
  const categorySlug = post.categorySlug || 'studpal-product-guides-and-tutorials';

  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    categoryId: categorySlug as TopicClusterId,
    customCategorySlug: categorySlug,
    category: post.category || 'StudPal Guides',
    format: 'comprehensive-guide',
    status: 'published',
    batch: 5,
    isProductLed: false,
    targetAudience: 'Secondary-school and university students',
    publishedAt: formatReadableDate(post.publishedAt || post.createdAt),
    publishedAtIso: publishedIso,
    updatedAt: formatReadableDate(post.updatedAt),
    updatedAtIso: updatedIso,
    readingTime: post.readingTime || '3 min read',
    excerpt: post.excerpt,
    tags: post.tags,
    author: {
      name: post.author || 'StudPal Editorial Team',
      role: 'StudPal Editorial',
      bio: 'Published via the StudPal content platform to help students build consistent study habits.',
    },
    ...(post.featuredImage
      ? {
          featuredImage: {
            src: post.featuredImage,
            alt: post.featuredImageAlt || post.title,
          },
        }
      : {}),
    seo: {
      seoTitle: post.seoTitle || `${post.title} | StudPal`,
      metaDescription: post.seoDescription || post.excerpt,
      primaryKeyword: post.tags[0] || post.category || 'study guide',
      secondaryKeywords: post.tags.slice(1),
      searchIntent: 'informational',
      targetAudience: 'Secondary-school and university students',
      relatedQuestions: [],
      relevantStudPalFeature: 'StudPal Study Companion',
      internalLinkTargets: ['/how-it-works', '/blog'],
    },
    editorialBrief: {
      id: post.id,
      slug: post.slug,
      title: post.title,
      categoryId: categorySlug as TopicClusterId,
      format: 'comprehensive-guide',
      isProductLed: false,
      primaryKeyword: post.tags[0] || post.category || 'study guide',
      secondaryKeywords: post.tags.slice(1),
      searchIntent: 'informational',
      targetAudience: 'Secondary-school and university students',
      relatedQuestions: [],
      relevantStudPalFeature: 'StudPal Study Companion',
      targetWordRange: 'Dynamic CMS article',
      internalLinkTargets: ['/how-it-works', '/blog'],
      batch: 5,
    },
    introduction,
    showTableOfContents: sections.length >= 3,
    sections,
    source: 'firestore',
    customCanonicalUrl: post.canonicalUrl || undefined,
    customOgTitle: post.ogTitle || undefined,
    customOgDescription: post.ogDescription || undefined,
    customOgImage: post.ogImage || undefined,
    customStructuredData: post.structuredData ?? null,
  };
}

/**
 * Merges published Firestore articles with static editorial articles.
 * Firestore articles take precedence on matching slugs and sort newest-first.
 */
export function mergePublishedArticles(
  firestorePosts: readonly FirestoreBlogPost[],
  staticArticles: readonly BlogArticleRecord[]
): PublicBlogArticleRecord[] {
  const bySlug = new Map<string, PublicBlogArticleRecord>();

  for (const staticArticle of staticArticles) {
    bySlug.set(staticArticle.slug, { ...staticArticle, source: 'static' });
  }

  for (const post of firestorePosts) {
    if (post.status !== 'Published') continue;
    bySlug.set(post.slug, adaptFirestoreBlogPost(post));
  }

  return Array.from(bySlug.values()).sort((a, b) => {
    const dateCmp = (b.publishedAtIso || '').localeCompare(a.publishedAtIso || '');
    if (dateCmp !== 0) return dateCmp;
    if (a.source === 'firestore' && b.source !== 'firestore') return -1;
    if (b.source === 'firestore' && a.source !== 'firestore') return 1;
    return a.id.localeCompare(b.id);
  });
}

export function mergeBlogTopics(
  firestoreCategories: readonly FirestoreBlogCategory[],
  staticClusters: readonly TopicClusterDefinition[]
): PublicTopicItem[] {
  const bySlug = new Map<string, PublicTopicItem>();

  for (const cluster of staticClusters) {
    bySlug.set(cluster.slug, {
      id: cluster.id,
      slug: cluster.slug,
      name: cluster.name,
      shortName: cluster.shortName,
      introduction: cluster.introduction,
      seoTitle: cluster.seoTitle,
      metaDescription: cluster.metaDescription,
      relatedClusterIds: cluster.relatedClusterIds,
      source: 'static',
    });
  }

  for (const category of firestoreCategories) {
    if (!category.slug || bySlug.has(category.slug)) continue;
    bySlug.set(category.slug, {
      id: category.slug,
      slug: category.slug,
      name: category.name,
      shortName: category.name,
      introduction:
        category.description ||
        `Browse published StudPal study guides and resources in ${category.name}.`,
      seoTitle: `${category.name} — StudPal Blog`,
      metaDescription:
        category.description ||
        `Explore study guides and actionable tips about ${category.name} on the StudPal Blog.`,
      relatedClusterIds: [],
      source: 'firestore',
    });
  }

  return Array.from(bySlug.values());
}
