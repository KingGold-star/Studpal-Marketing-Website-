export type PageRouteId = 'home' | 'how-it-works' | 'blog' | 'pricing' | 'faq';

export interface NavItem {
  id: PageRouteId;
  label: string;
  path: string;
  href: string;
  description: string;
}

export interface PageSeoMetadata {
  id: PageRouteId | 'not-found';
  path: string;
  pageTitle: string;
  eyebrow: string;
  documentTitle: string;
  metaDescription: string;
  summary: string;
}

export interface ProductCapability {
  id: string;
  title: string;
  summary: string;
}

export interface AuthenticScreenshotAsset {
  id: string;
  title: string;
  src: string;
  alt: string;
  capability: string;
}

export const BRAND_IDENTITY = {
  name: 'StudPal',
  mascotName: 'Mylo',
  tagline: 'Personalised study planning and AI study companion application.',
  colors: {
    primary: '#2D62FF',
    secondary: '#8F95A5',
    background: '#FFFFFF',
    softBackground: '#F5F8FF',
    primaryText: '#0B0B0F',
    secondaryText: '#6B7280',
    borders: '#E8ECF4',
  },
  typography: {
    headingFont: 'Inter',
    bodyFont: 'Inter',
  },
} as const;

export const OFFICIAL_ASSETS = {
  myloMascot: {
    src: '/assets/aistudio/Graduation_Star_Mascot_Thumbs_Up-removebg-preview_fc4f3983.png',
    alt: 'Mylo, StudPal official AI study companion wearing a blue graduation cap with a golden tassel',
  },
  screenshots: [
    {
      id: 'home-dashboard',
      title: "Today's Study Plan & Progress Dashboard",
      src: '/assets/aistudio/image_6b00e60e.png',
      alt: 'Authentic StudPal mobile app dashboard showing daily study sessions, progress ring, and revision plan',
      capability: 'Personalised study planning',
    },
    {
      id: 'ai-companion',
      title: 'AI Study Companion Interface',
      src: '/assets/aistudio/image_722afce9.png',
      alt: 'Authentic StudPal mobile app AI study companion screen ready to explain topics and help plan studies',
      capability: 'AI Coach',
    },
    {
      id: 'study-schedule',
      title: 'Study Schedule & Timetable',
      src: '/assets/aistudio/image_5731ce64.png',
      alt: 'Authentic StudPal mobile app Study Schedule showing date-specific calendar, exams, deadlines, and sessions',
      capability: 'Study timetable and scheduling',
    },
    {
      id: 'quiz-question',
      title: 'Interactive Practice Quiz Question',
      src: '/assets/aistudio/image_2e62eb62.png',
      alt: 'Authentic StudPal mobile app Quiz screen reinforcing card recall with multiple-choice questions',
      capability: 'Interactive quizzes',
    },
    {
      id: 'quiz-feedback',
      title: 'Instant Quiz Explanation & Mastery Feedback',
      src: '/assets/aistudio/image_82c698b5.png',
      alt: 'Authentic StudPal mobile app Quiz answer feedback explaining the concept and confirming mastery',
      capability: 'Spaced repetition and flashcards',
    },
  ] satisfies AuthenticScreenshotAsset[],
} as const;

export const NAVIGATION_ITEMS: readonly NavItem[] = [
  {
    id: 'home',
    label: 'Home',
    path: '/',
    href: '/',
    description: 'StudPal homepage and Mylo AI study companion overview.',
  },
  {
    id: 'how-it-works',
    label: 'How It Works',
    path: '/how-it-works',
    href: '/how-it-works',
    description: 'Step-by-step workflow from syllabus organisation to daily mastery.',
  },
  {
    id: 'blog',
    label: 'Blog',
    path: '/blog',
    href: '/blog',
    description: 'Practical guides on study planning, active recall, and learning effectively with Mylo.',
  },
  {
    id: 'pricing',
    label: 'Pricing',
    path: '/pricing',
    href: '/pricing',
    description: 'Transparent access options designed for students.',
  },
  {
    id: 'faq',
    label: 'FAQ',
    path: '/faq',
    href: '/faq',
    description: 'Answers to common questions about StudPal and mobile availability.',
  },
] as const;

export const SITE_ARCHITECTURE_PAGES: readonly { id: PageRouteId; title: string; path: string }[] = [
  { id: 'home', title: 'Home', path: '/' },
  { id: 'how-it-works', title: 'How It Works', path: '/how-it-works' },
  { id: 'blog', title: 'Blog', path: '/blog' },
  { id: 'pricing', title: 'Pricing', path: '/pricing' },
  { id: 'faq', title: 'FAQ', path: '/faq' },
] as const;

export const PAGE_SEO_REGISTRY: Record<PageRouteId | 'not-found', PageSeoMetadata> = {
  home: {
    id: 'home',
    path: '/',
    eyebrow: 'YOUR PERSONAL STUDY COMPANION',
    pageTitle: 'StudPal',
    documentTitle: 'StudPal — AI Study Companion & Personalised Study Planner',
    metaDescription:
      'StudPal helps students plan their studies, understand difficult topics with Mylo, practise with interactive quizzes and flashcards, and achieve their academic goals.',
    summary:
      'Personalised study planning and AI study companion mobile application featuring Mylo.',
  },
  'how-it-works': {
    id: 'how-it-works',
    path: '/how-it-works',
    eyebrow: 'STUDY WORKFLOW',
    pageTitle: 'How It Works',
    documentTitle: 'How It Works — Structured Daily Study Workflow with StudPal',
    metaDescription:
      'Learn how StudPal and Mylo guide your academic workflow from scheduling subjects and deadlines to daily revision sessions, quizzes, and progress tracking.',
    summary:
      'A clear, structured process for organising subjects, planning revision blocks, and mastering challenging concepts.',
  },
  blog: {
    id: 'blog',
    path: '/blog',
    eyebrow: 'THE STUDPAL BLOG',
    pageTitle: 'Ideas to help you study smarter.',
    documentTitle: 'The StudPal Blog — Ideas to Help You Study Smarter',
    metaDescription:
      'Explore practical study techniques, learning strategies, productivity insights and ideas to make your academic journey more organised.',
    summary:
      'Explore practical study techniques, learning strategies, productivity insights and ideas to make your academic journey more organised.',
  },
  pricing: {
    id: 'pricing',
    path: '/pricing',
    eyebrow: 'PLANS & ACCESS',
    pageTitle: 'Pricing',
    documentTitle: 'Pricing — Student-Friendly Access to StudPal & Mylo AI',
    metaDescription:
      'View StudPal pricing and student access options for personalised study planning, AI coaching with Mylo, interactive quizzes, and spaced repetition tools.',
    summary:
      'Simple, student-focused access to StudPal study planning and AI learning tools.',
  },
  faq: {
    id: 'faq',
    path: '/faq',
    eyebrow: 'QUESTIONS & ANSWERS',
    pageTitle: 'Frequently Asked Questions',
    documentTitle: 'FAQ — Common Questions About StudPal & Mobile Availability',
    metaDescription:
      'Find answers to frequently asked questions about StudPal features, Mylo AI study support, study timetables, quizzes, and mobile app availability.',
    summary:
      'Clear answers about StudPal capabilities, Mylo, and getting started on mobile.',
  },
  'not-found': {
    id: 'not-found',
    path: '/404',
    eyebrow: '404 · PAGE NOT FOUND',
    pageTitle: 'Page Not Found',
    documentTitle: 'Page Not Found — StudPal',
    metaDescription:
      'The page you requested could not be found on the official StudPal website. Return home or explore our study planning features.',
    summary:
      'The page you are looking for does not exist or may have moved.',
  },
};

export const PRODUCT_CAPABILITIES: readonly ProductCapability[] = [
  {
    id: 'study-planning',
    title: 'Personalised study planning',
    summary: 'Structured study plans tailored to your subjects, deadlines, and daily focus targets.',
  },
  {
    id: 'ai-coach',
    title: 'AI Coach',
    summary: 'Guided academic support with Mylo to explain complex topics and keep your study sessions structured.',
  },
  {
    id: 'timetable-scheduling',
    title: 'Study timetable and scheduling',
    summary: 'Date-specific calendar and timetable views for exams, deadlines, and Pomodoro study sessions.',
  },
  {
    id: 'interactive-quizzes',
    title: 'Interactive quizzes',
    summary: 'Practice tests with immediate concept explanations that reinforce active recall.',
  },
  {
    id: 'notes-notetaking',
    title: 'Notes and notetaking',
    summary: 'Organised study notes connected directly to your subjects and revision topics.',
  },
  {
    id: 'spaced-repetition',
    title: 'Spaced repetition and flashcards',
    summary: 'Targeted flashcard review loops that strengthen concepts you previously found challenging.',
  },
  {
    id: 'progress-analytics',
    title: 'Study progress and analytics',
    summary: 'Clear visibility into session completion, total progress, and topic mastery over time.',
  },
  {
    id: 'academic-organisation',
    title: 'Learning support and academic organisation',
    summary: 'A unified workspace bringing together all your subjects, revision blocks, and learning goals.',
  },
] as const;

export const DOWNLOAD_CONFIG = {
  /**
   * Configurable Google Play download URL placeholder.
   * Set VITE_GOOGLE_PLAY_URL in environment variables or update googlePlayUrl below
   * once the official Google Play Store listing URL is provided.
   */
  googlePlayUrl: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GOOGLE_PLAY_URL) || '',
} as const;

export const HERO_CONTENT = {
  eyebrow: 'YOUR PERSONAL STUDY COMPANION',
  headline: "You don't need more hours. You need a smarter way to study.",
  description:
    'StudPal helps you plan your studies, understand difficult topics and make meaningful progress towards your academic goals.',
  primaryCtaLabel: 'Get StudPal',
  secondaryCtaLabel: 'See how it works',
  supportingLine: 'Everything you need to make your study time count.',
  floatingCards: [
    {
      id: 'study-progress',
      category: 'Study progress',
      title: "Today's Focus Plan",
      detail: 'Daily sessions & topic progress tracking',
    },
    {
      id: 'upcoming-session',
      category: 'Upcoming study session',
      title: 'Scheduled Revision Block',
      detail: 'Structured timetable & Pomodoro sessions',
    },
    {
      id: 'learning-activity',
      category: 'Learning activity',
      title: 'Active Recall & Quizzes',
      detail: 'Concept explanations & flashcard reinforcement',
    },
  ],
} as const;

export function resolvePrimaryDownloadAction(configuredUrl: string = DOWNLOAD_CONFIG.googlePlayUrl): {
  mode: 'external-link' | 'coming-soon';
  href?: string;
} {
  const trimmed = configuredUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return { mode: 'external-link', href: trimmed };
  }
  return { mode: 'coming-soon' };
}

export function validateNotificationEmail(email: string): { valid: boolean; error?: string } {
  const trimmed = email.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter your email address.' };
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(trimmed)) {
    return { valid: false, error: 'Please enter a valid email address (for example, alex@university.edu).' };
  }
  return { valid: true };
}
