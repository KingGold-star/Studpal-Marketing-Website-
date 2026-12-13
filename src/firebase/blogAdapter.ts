import type {
  ArticleSection,
  BlogArticleRecord,
  TopicClusterDefinition,
  TopicClusterId,
} from '../config/blogTypes';
import type { FirestoreBlogCategory, FirestoreBlogPost } from './types';

export interface PublicBlogArticleRecord extends BlogArticleRecord {
  source?: 'static' | 'firestore';
  publishedAtFullIso?: string;
  customCategorySlug?: string;
  customCanonicalUrl?: string;
  customOgTitle?: string;
  customOgDescription?: string;
  customOgImage?: string;
  customStructuredData?: Record<string, unknown> | null;
}

export interface UnifiedAdminBlogPost extends FirestoreBlogPost {
  source: 'firestore' | 'static';
}

export const STATIC_BLOG_ID_PREFIX = 'static--';

export function buildStaticAdminBlogId(slug: string): string {
  return `${STATIC_BLOG_ID_PREFIX}${slug}`;
}

export function parseStaticAdminBlogSlug(id: string | undefined): string | null {
  if (!id || !id.startsWith(STATIC_BLOG_ID_PREFIX)) return null;
  const slug = id.slice(STATIC_BLOG_ID_PREFIX.length).trim();
  return slug || null;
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
    publishedAtFullIso: post.publishedAt || post.updatedAt || post.createdAt || undefined,
    customCanonicalUrl: post.canonicalUrl || undefined,
    customOgTitle: post.ogTitle || undefined,
    customOgDescription: post.ogDescription || undefined,
    customOgImage: post.ogImage || undefined,
    customStructuredData: post.structuredData ?? null,
  };
}

/**
 * Serializes a built-in static BlogArticleRecord into clean Markdown
 * compatible with AdminBlogEditor and parseContentIntoSections().
 */
export function serializeStaticArticleToContent(article: BlogArticleRecord): string {
  const blocks: string[] = [];

  if (article.introduction.trim()) {
    blocks.push(article.introduction.trim());
  }

  for (const section of article.sections) {
    const sectionParts: string[] = [];
    if (section.heading.trim()) {
      sectionParts.push(`## ${section.heading.trim()}`);
    }
    for (const paragraph of section.paragraphs) {
      if (paragraph.trim()) {
        sectionParts.push(paragraph.trim());
      }
    }
    if (section.bulletList && section.bulletList.length > 0) {
      const bullets = section.bulletList
        .map((item) => item.trim())
        .filter(Boolean)
        .map((item) => `- ${item}`);
      if (bullets.length > 0) {
        sectionParts.push(bullets.join('\n'));
      }
    }
    if (section.subheadings && section.subheadings.length > 0) {
      for (const sub of section.subheadings) {
        if (sub.heading.trim()) {
          sectionParts.push(`### ${sub.heading.trim()}`);
        }
        for (const p of sub.paragraphs) {
          if (p.trim()) {
            sectionParts.push(p.trim());
          }
        }
      }
    }
    if (sectionParts.length > 0) {
      blocks.push(sectionParts.join('\n\n'));
    }
  }

  return blocks.join('\n\n').trim() || article.excerpt.trim();
}

/**
 * Adapts a built-in published editorial article into the unified admin blog shape
 * so every live /blog article is visible, searchable, and editable inside /adminoffice/blog.
 */
export function adaptStaticArticleToAdminBlog(
  article: BlogArticleRecord
): UnifiedAdminBlogPost {
  const publishedIso = article.publishedAtIso || null;
  const updatedIso = article.updatedAtIso || publishedIso;
  return {
    id: buildStaticAdminBlogId(article.slug),
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    content: serializeStaticArticleToContent(article),
    featuredImage: article.featuredImage?.src || '',
    featuredImageAlt: article.featuredImage?.alt || '',
    author: article.author?.name || 'StudPal Editorial Team',
    category: article.category,
    categorySlug: article.categoryId,
    tags: [...(article.tags || [])].slice(0, 10),
    status: 'Published',
    publishedAt: publishedIso,
    createdAt: publishedIso,
    updatedAt: updatedIso,
    createdBy: 'editorial',
    updatedBy: 'editorial',
    seoTitle: article.seo?.seoTitle || '',
    seoDescription: article.seo?.metaDescription || '',
    canonicalUrl: '',
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
    structuredData: null,
    readingTime: article.readingTime || '5 min read',
    source: 'static',
  };
}

/**
 * Merges Firestore CMS articles with built-in published /blog articles for /adminoffice/blog.
 * Matching slugs resolve to the Firestore record so edited articles never duplicate.
 */
export function mergeAdminBlogPosts(
  firestorePosts: readonly FirestoreBlogPost[],
  staticArticles: readonly BlogArticleRecord[]
): UnifiedAdminBlogPost[] {
  const bySlug = new Map<string, UnifiedAdminBlogPost>();

  for (const staticArticle of staticArticles) {
    bySlug.set(staticArticle.slug, adaptStaticArticleToAdminBlog(staticArticle));
  }

  for (const post of firestorePosts) {
    bySlug.set(post.slug, { ...post, source: 'firestore' });
  }

  return Array.from(bySlug.values()).sort((a, b) => {
    const aTime = Date.parse(a.updatedAt || a.publishedAt || a.createdAt || '') || 0;
    const bTime = Date.parse(b.updatedAt || b.publishedAt || b.createdAt || '') || 0;
    if (bTime !== aTime) return bTime - aTime;
    if (a.source === 'firestore' && b.source !== 'firestore') return -1;
    if (b.source === 'firestore' && a.source !== 'firestore') return 1;
    return a.title.localeCompare(b.title);
  });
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
    if (a.publishedAtFullIso && b.publishedAtFullIso) {
      const fullCmp = b.publishedAtFullIso.localeCompare(a.publishedAtFullIso);
      if (fullCmp !== 0) return fullCmp;
    }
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
