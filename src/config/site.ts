export type PageRouteId =
  | 'home'
  | 'how-it-works'
  | 'blog'
  | 'pricing'
  | 'faq'
  | 'contact'
  | 'privacy-policy'
  | 'terms'
  | 'cookie-policy';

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
    headingFont: 'Bricolage Grotesque',
    bodyFont: 'Plus Jakarta Sans',
    monoFont: 'JetBrains Mono',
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

export const CONTACT_NAV_ITEM: NavItem = {
  id: 'contact',
  label: 'Contact',
  path: '/contact',
  href: '/contact',
  description: 'Contact StudPal for support, account assistance, billing enquiries, and feedback.',
};

export const LEGAL_NAV_ITEMS: readonly NavItem[] = [
  {
    id: 'privacy-policy',
    label: 'Privacy Policy',
    path: '/privacy-policy',
    href: '/privacy-policy',
    description: 'How StudPal collects, uses, stores, and protects personal information.',
  },
  {
    id: 'terms',
    label: 'Terms & Conditions',
    path: '/terms',
    href: '/terms',
    description: 'Terms covering StudPal accounts, AI assistance, subscriptions, and acceptable use.',
  },
  {
    id: 'cookie-policy',
    label: 'Cookie Policy',
    path: '/cookie-policy',
    href: '/cookie-policy',
    description: 'How StudPal uses cookies and similar technologies and how to manage preferences.',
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
    documentTitle: 'StudPal – AI Study Planner & Personalised Learning Companion',
    metaDescription:
      'Discover StudPal, your AI-powered study companion. Organise study schedules, explore Mylo AI Coach, practise with quizzes and flashcards, and track your learning progress.',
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
    eyebrow: 'SIMPLE, FLEXIBLE PRICING',
    pageTitle: 'Invest in a Smarter Way to Study.',
    documentTitle: 'StudPal Pricing | Choose Your Study Plan',
    metaDescription:
      'Explore StudPal pricing and find the right study companion plan. Organise your learning, access study tools and make progress towards your academic goals.',
    summary:
      'Start with the essentials. Unlock a more personalised learning experience with StudPal Premium.',
  },
  faq: {
    id: 'faq',
    path: '/faq',
    eyebrow: 'STUDPAL SUPPORT',
    pageTitle: 'Frequently Asked Questions',
    documentTitle: 'StudPal FAQ | Frequently Asked Questions About StudPal',
    metaDescription:
      'Find answers to common questions about StudPal, Mylo AI Coach, study planning, quizzes, flashcards, subscriptions and student learning tools.',
    summary:
      'Everything you need to know about StudPal, your personal study companion.',
  },
  contact: {
    id: 'contact',
    path: '/contact',
    eyebrow: 'STUDPAL SUPPORT',
    pageTitle: "We're Here to Help You Make the Most of StudPal.",
    documentTitle: 'Contact StudPal | Get Help and Support',
    metaDescription:
      'Contact StudPal for technical support, account assistance, subscription enquiries, feedback and general questions about your AI-powered study companion.',
    summary:
      "Have a question, need assistance or want to share feedback? Reach out and let us help you get the most out of your learning experience.",
  },
  'privacy-policy': {
    id: 'privacy-policy',
    path: '/privacy-policy',
    eyebrow: 'Your Privacy Matters',
    pageTitle: 'Privacy Policy',
    documentTitle: 'StudPal Privacy Policy | How We Handle Your Data',
    metaDescription:
      'Learn how StudPal collects, uses, stores and protects personal information when you use our AI-powered study companion and learning platform.',
    summary:
      "Your learning journey is personal. We're committed to handling your information responsibly and explaining clearly how StudPal collects, uses and protects your data.",
  },
  terms: {
    id: 'terms',
    path: '/terms',
    eyebrow: 'StudPal Terms',
    pageTitle: 'Terms & Conditions',
    documentTitle: 'StudPal Terms & Conditions | Terms of Service',
    metaDescription:
      'Read the StudPal terms and conditions covering accounts, AI study assistance, subscriptions, acceptable use and use of our educational platform.',
    summary:
      'These terms explain the rules, responsibilities and conditions that apply when using StudPal.',
  },
  'cookie-policy': {
    id: 'cookie-policy',
    path: '/cookie-policy',
    eyebrow: 'Website Transparency',
    pageTitle: 'Cookie Policy',
    documentTitle: 'StudPal Cookie Policy | Cookies and Tracking Preferences',
    metaDescription:
      'Learn how StudPal uses cookies and similar technologies, how they work and how you can manage your privacy preferences.',
    summary:
      'Learn how StudPal uses cookies and similar technologies to support website functionality, understand usage and improve your experience.',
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
