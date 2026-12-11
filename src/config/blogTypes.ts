export type TopicClusterId =
  | 'study-planning-and-timetables'
  | 'ai-study-assistance-and-mylo'
  | 'quizzes-flashcards-and-active-recall'
  | 'exam-preparation-and-revision'
  | 'productivity-focus-and-procrastination'
  | 'notes-and-learning-techniques'
  | 'subject-specific-learning-and-problem-solving'
  | 'student-life-and-academic-success'
  | 'studpal-product-guides-and-tutorials'
  | 'educational-tools-and-comparisons';

export type ContentFormat =
  | 'pillar-guide'
  | 'how-to'
  | 'what-is'
  | 'why-when'
  | 'step-by-step'
  | 'comprehensive-guide'
  | 'comparison'
  | 'alternatives'
  | 'student-resource'
  | 'problem-solving'
  | 'product-tutorial';

export type ArticleLifecycleStatus =
  | 'draft'
  | 'published'
  | 'updated'
  | 'unpublished';

export type SearchIntentType =
  | 'informational'
  | 'how-to'
  | 'question-answering'
  | 'comparative'
  | 'product-educational';

export type TargetAudience =
  | 'Secondary-school students'
  | 'University students'
  | 'Secondary-school and university students'
  | 'Exam candidates';

export interface ArticleAuthor {
  name: string;
  role: string;
  bio: string;
}

export interface ArticleFeaturedImage {
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}

export interface ArticleSeoMetadata {
  seoTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords: readonly string[];
  searchIntent: SearchIntentType;
  targetAudience: TargetAudience;
  relatedQuestions: readonly string[];
  relevantStudPalFeature: string;
  internalLinkTargets: readonly string[];
}

export interface ArticleSubheadingBlock {
  heading: string;
  paragraphs: readonly string[];
}

export interface ArticleTable {
  caption?: string;
  headers: readonly string[];
  rows: readonly (readonly string[])[];
}

export interface ContextualInternalLink {
  label: string;
  to: string;
  context: string;
}

export interface ArticleSection {
  id: string;
  heading: string;
  paragraphs: readonly string[];
  subheadings?: readonly ArticleSubheadingBlock[];
  numberedSteps?: readonly { title: string; detail: string }[];
  bulletList?: readonly string[];
  table?: ArticleTable;
  practicalExample?: {
    title: string;
    body: string;
  };
  evidenceNote?: {
    type: 'research-evidence' | 'practical-opinion' | 'emerging-research';
    text: string;
  };
  contextualLinks?: readonly ContextualInternalLink[];
}

export interface ArticleCommonMistake {
  mistake: string;
  fix: string;
}

export interface ArticleFaqItem {
  question: string;
  answer: string;
}

export interface ArticleSourceReference {
  title: string;
  authorOrOrg: string;
  year?: string;
  note: string;
  url?: string;
}

export interface ContextualProductIntegration {
  eyebrow: string;
  heading: string;
  body: string;
  ctaLabel: string;
  ctaPath: string;
  secondaryLabel?: string;
  secondaryAction?: 'open-get-app' | 'link';
  showMylo?: boolean;
}

export interface TopicClusterDefinition {
  id: TopicClusterId;
  slug: TopicClusterId;
  name: string;
  shortName: string;
  targetArticleCount: number;
  pillarSlug: string;
  seoTitle: string;
  metaDescription: string;
  introHeadline: string;
  introduction: string;
  coreQuestions: readonly string[];
  relatedClusterIds: readonly TopicClusterId[];
}

export interface ArticleEditorialBrief {
  id: string;
  slug: string;
  title: string;
  categoryId: TopicClusterId;
  format: ContentFormat;
  isPillar?: boolean;
  isProductLed: boolean;
  priorityRank?: number;
  primaryKeyword: string;
  secondaryKeywords: readonly string[];
  searchIntent: SearchIntentType;
  targetAudience: TargetAudience;
  relatedQuestions: readonly string[];
  relevantStudPalFeature: string;
  targetWordRange: string;
  internalLinkTargets: readonly string[];
  batch: number;
}

export interface BlogArticleRecord {
  id: string;
  slug: string;
  title: string;
  categoryId: TopicClusterId;
  category: string;
  format: ContentFormat;
  status: ArticleLifecycleStatus;
  batch: number;
  isPillar?: boolean;
  isProductLed: boolean;
  targetAudience: TargetAudience;
  publishedAt?: string;
  publishedAtIso?: string;
  updatedAt?: string;
  updatedAtIso?: string;
  readingTime: string;
  excerpt: string;
  tags: readonly string[];
  author: ArticleAuthor;
  featuredImage?: ArticleFeaturedImage;
  seo: ArticleSeoMetadata;
  editorialBrief: ArticleEditorialBrief;
  introduction: string;
  directAnswer?: {
    question: string;
    summary: string;
  };
  showTableOfContents?: boolean;
  sections: readonly ArticleSection[];
  commonMistakes?: readonly ArticleCommonMistake[];
  faqs?: readonly ArticleFaqItem[];
  conclusion?: string;
  productIntegration?: ContextualProductIntegration;
  sources?: readonly ArticleSourceReference[];
  relatedSlugs?: readonly string[];
}
