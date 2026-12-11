import {
  ArticleCommonMistake,
  ArticleFaqItem,
  ArticleFeaturedImage,
  ArticleSection,
  ArticleSourceReference,
  BlogArticleRecord,
  ContextualProductIntegration,
} from './blogTypes';
import { TOPIC_CLUSTERS } from './blogClusters';
import { getEditorialBriefBySlug } from './blogRoadmap300';
import { BLOG_AUTHORS } from './blogPublishedBatch1';

export type BlogCoverKey =
  | 'timetable'
  | 'recall'
  | 'exam'
  | 'spaced'
  | 'focus'
  | 'ai';

const COVER_IMAGES: Record<BlogCoverKey, ArticleFeaturedImage> = {
  timetable: {
    src: '/assets/blog/study-timetable.jpg',
    alt: 'Minimalist bright study desk with open weekly planner notebook and pen',
    caption: 'Clear daily structure frees mental energy for deep studying.',
    width: 1408,
    height: 768,
  },
  recall: {
    src: '/assets/blog/active-recall.jpg',
    alt: 'Clean study desk with open blank retrieval notebook and pen',
    caption: 'Active retrieval turns reading into durable exam memory.',
    width: 1408,
    height: 768,
  },
  exam: {
    src: '/assets/blog/exam-preparation.jpg',
    alt: 'Organised exam revision desk with practice paper and minimalist timer',
    caption: 'Calm exam readiness is built through steady practice before test week.',
    width: 1408,
    height: 768,
  },
  spaced: {
    src: '/assets/blog/spaced-repetition.jpg',
    alt: 'Minimalist desk with neat spaced-repetition flashcard stack',
    caption: 'Reviewing at widening intervals keeps memory sharp with less effort.',
    width: 1408,
    height: 768,
  },
  focus: {
    src: '/assets/blog/focus-concentration.jpg',
    alt: 'Serene uncluttered study desk with calm natural lighting',
    caption: 'A distraction-free routine makes deep focus repeatable every day.',
    width: 1408,
    height: 768,
  },
  ai: {
    src: '/assets/blog/ai-modern-learning.jpg',
    alt: 'Modern minimalist study desk with laptop, open notebook, and soft blue light',
    caption: 'Thoughtful AI guidance clarifies tough concepts while keeping you in control.',
    width: 1408,
    height: 768,
  },
};

export interface AuthoredArticleInput {
  slug: string;
  publishedAt: string;
  publishedAtIso: string;
  readingTime: string;
  excerpt: string;
  tags: readonly string[];
  authorKey: 'editorial' | 'learningScience';
  coverKey: BlogCoverKey;
  coverCaption?: string;
  metaDescription: string;
  introduction: string;
  directAnswer: {
    question: string;
    summary: string;
  };
  sections: readonly ArticleSection[];
  commonMistakes: readonly ArticleCommonMistake[];
  faqs: readonly ArticleFaqItem[];
  conclusion: string;
  productIntegration: ContextualProductIntegration;
  sources: readonly ArticleSourceReference[];
  relatedSlugs: readonly string[];
}

export function buildPublishedArticle(input: AuthoredArticleInput): BlogArticleRecord {
  const brief = getEditorialBriefBySlug(input.slug);
  const cluster = TOPIC_CLUSTERS.find((c) => c.id === brief.categoryId);
  const baseCover = COVER_IMAGES[input.coverKey];

  return {
    id: brief.id,
    slug: brief.slug,
    title: brief.title,
    categoryId: brief.categoryId,
    category: cluster ? cluster.name : brief.categoryId,
    format: brief.format,
    status: 'published',
    batch: 4,
    isPillar: brief.isPillar,
    isProductLed: brief.isProductLed,
    targetAudience: brief.targetAudience,
    publishedAt: input.publishedAt,
    publishedAtIso: input.publishedAtIso,
    readingTime: input.readingTime,
    excerpt: input.excerpt,
    tags: input.tags,
    author: BLOG_AUTHORS[input.authorKey],
    featuredImage: {
      ...baseCover,
      caption: input.coverCaption || baseCover.caption,
    },
    seo: {
      seoTitle: `${brief.title} | StudPal`,
      metaDescription: input.metaDescription,
      primaryKeyword: brief.primaryKeyword,
      secondaryKeywords: brief.secondaryKeywords,
      searchIntent: brief.searchIntent,
      targetAudience: brief.targetAudience,
      relatedQuestions: brief.relatedQuestions,
      relevantStudPalFeature: brief.relevantStudPalFeature,
      internalLinkTargets: brief.internalLinkTargets,
    },
    editorialBrief: brief,
    introduction: input.introduction,
    directAnswer: input.directAnswer,
    showTableOfContents: true,
    sections: input.sections,
    commonMistakes: input.commonMistakes,
    faqs: input.faqs,
    conclusion: input.conclusion,
    productIntegration: input.productIntegration,
    sources: input.sources,
    relatedSlugs: input.relatedSlugs,
  };
}
