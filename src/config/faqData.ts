export type FaqCategoryId =
  | 'all'
  | 'about-studpal'
  | 'mylo-ai-coach'
  | 'study-planning'
  | 'learning-tools'
  | 'parents'
  | 'accounts'
  | 'billing'
  | 'technical-support';

export interface FaqCategoryDefinition {
  id: FaqCategoryId;
  label: string;
}

export interface FaqInternalLink {
  label: string;
  to: string;
}

export interface FaqEntry {
  id: string;
  number: number;
  category: Exclude<FaqCategoryId, 'all'>;
  categoryLabel: string;
  sectionGroup: string;
  question: string;
  answer: string;
  relatedLink?: FaqInternalLink;
  /**
   * Set to true when an answer depends on unconfirmed product features,
   * store billing terms, or account/support configuration.
   */
  needsReview?: boolean;
  reviewNote?: string;
}

/**
 * Editable Support Configuration.
 * Set VITE_SUPPORT_EMAIL in environment variables or update supportEmail below
 * once an official StudPal support email address is published.
 */
export const FAQ_SUPPORT_CONFIG = {
  supportEmail:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPPORT_EMAIL) || '',
  supportPortalUrl:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPPORT_URL) || '',
} as const;

export const FAQ_HERO_CONTENT = {
  eyebrow: 'STUDPAL SUPPORT',
  headingStart: 'Frequently Asked',
  headingAccent: 'Questions',
  supportingText:
    'Everything you need to know about StudPal, your personal study companion.',
  searchPlaceholder: 'Search for a question...',
} as const;

export const FAQ_CATEGORIES: readonly FaqCategoryDefinition[] = [
  { id: 'all', label: 'All Questions' },
  { id: 'about-studpal', label: 'About StudPal' },
  { id: 'mylo-ai-coach', label: 'Mylo & AI Coach' },
  { id: 'study-planning', label: 'Study Planning' },
  { id: 'learning-tools', label: 'Learning Tools' },
  { id: 'parents', label: 'Parents' },
  { id: 'accounts', label: 'Accounts' },
  { id: 'billing', label: 'Billing' },
  { id: 'technical-support', label: 'Technical Support' },
] as const;

export const FAQ_CONTACT_SECTION = {
  heading: 'Still Have Questions?',
  supportingText:
    "Can't find what you're looking for? Our support team can help you find the answers.",
  primaryCtaLabel: 'Contact Support',
  secondaryCtaLabel: 'Explore StudPal',
  secondaryCtaPath: '/how-it-works',
} as const;

export const FAQ_ENTRIES: readonly FaqEntry[] = [
  // CATEGORY A — ABOUT STUDPAL (1–8)
  {
    id: 'what-is-studpal',
    number: 1,
    category: 'about-studpal',
    categoryLabel: 'About StudPal',
    sectionGroup: 'About StudPal',
    question: 'What is StudPal?',
    answer:
      'StudPal is an AI-powered personalised study planning and learning companion mobile app. It brings your daily study plans, subject timetables, notes, interactive quizzes, spaced repetition flashcards, and Mylo AI study support together in one organised workspace.',
    relatedLink: { label: 'See how StudPal works', to: '/how-it-works' },
  },
  {
    id: 'who-is-studpal-designed-for',
    number: 2,
    category: 'about-studpal',
    categoryLabel: 'About StudPal',
    sectionGroup: 'About StudPal',
    question: 'Who is StudPal designed for?',
    answer:
      'StudPal is built for students who want a calmer, more structured way to manage multiple subjects, prepare for exams, and understand difficult concepts without juggling separate planner, flashcard, and note apps.',
  },
  {
    id: 'how-studpal-helps-study-better',
    number: 3,
    category: 'about-studpal',
    categoryLabel: 'About StudPal',
    sectionGroup: 'About StudPal',
    question: 'How does StudPal help students study better?',
    answer:
      'Instead of passive rereading, StudPal structures your day around clear session goals, timed Pomodoro revision blocks, active recall through quizzes and flashcards, and guided explanations from Mylo when you get stuck.',
    relatedLink: { label: 'Explore the 5-step study workflow', to: '/how-it-works' },
  },
  {
    id: 'suitable-for-secondary-school',
    number: 4,
    category: 'about-studpal',
    categoryLabel: 'About StudPal',
    sectionGroup: 'About StudPal',
    question: 'Is StudPal suitable for secondary-school students?',
    answer:
      'Yes. Secondary-school students balancing multiple core subjects, homework deadlines, and end-of-term examinations can use StudPal to organise revision timetables, review flashcards, and ask Mylo for clear topic breakdowns.',
  },
  {
    id: 'university-students-use-studpal',
    number: 5,
    category: 'about-studpal',
    categoryLabel: 'About StudPal',
    sectionGroup: 'About StudPal',
    question: 'Can university students use StudPal?',
    answer:
      'Yes. University and college students can organise independent modules—such as Mathematics, Economics, or Computer Science—track coursework deadlines, keep subject-linked notes, and practise active recall ahead of exams.',
  },
  {
    id: 'what-makes-studpal-different',
    number: 6,
    category: 'about-studpal',
    categoryLabel: 'About StudPal',
    sectionGroup: 'About StudPal',
    question: 'What makes StudPal different from other study apps?',
    answer:
      'Many tools solve only one part of studying—either a calendar, a flashcard deck, or an AI chat box. StudPal connects your personalised daily plan, timetable, notes, practice quizzes, spaced repetition, and Mylo AI guidance in one coherent routine.',
    relatedLink: { label: 'Compare StudPal plans', to: '/pricing' },
  },
  {
    id: 'is-studpal-ai-powered',
    number: 7,
    category: 'about-studpal',
    categoryLabel: 'About StudPal',
    sectionGroup: 'About StudPal',
    question: 'Is StudPal an AI-powered study companion?',
    answer:
      'Yes. StudPal combines structured study planning tools with Mylo, an integrated AI study companion designed to explain difficult topics, answer subject questions, and support your revision without taking shortcuts for you.',
  },
  {
    id: 'technical-experience-needed',
    number: 8,
    category: 'about-studpal',
    categoryLabel: 'About StudPal',
    sectionGroup: 'About StudPal',
    question: 'Do I need previous technical experience to use StudPal?',
    answer:
      'No technical experience is needed. StudPal is designed with a clean, guided mobile interface—you can set your subjects and dates, follow Today’s Study Plan, and tap quick prompts to start learning with Mylo right away.',
  },

  // CATEGORY B — MYLO AND AI COACH (9–18)
  {
    id: 'who-is-mylo',
    number: 9,
    category: 'mylo-ai-coach',
    categoryLabel: 'Mylo & AI Coach',
    sectionGroup: 'Mylo & AI Coach',
    question: 'Who is Mylo?',
    answer:
      'Mylo is StudPal’s official AI study companion. Built right inside the StudPal app, Mylo helps you unpack challenging concepts, ask questions in plain language, and stay on track with your study goals.',
  },
  {
    id: 'what-can-mylo-help-with',
    number: 10,
    category: 'mylo-ai-coach',
    categoryLabel: 'Mylo & AI Coach',
    sectionGroup: 'Mylo & AI Coach',
    question: 'What can Mylo help me with?',
    answer:
      'Mylo helps you understand difficult topics, break down unfamiliar concepts step by step, answer subject questions during revision, and get guidance on structuring how you study a topic.',
  },
  {
    id: 'mylo-explain-difficult-topics',
    number: 11,
    category: 'mylo-ai-coach',
    categoryLabel: 'Mylo & AI Coach',
    sectionGroup: 'Mylo & AI Coach',
    question: 'Can Mylo explain difficult academic topics?',
    answer:
      'Yes. Inside the AI Companion screen, you can use quick prompts such as "Explain a topic" or "Help me study" to receive student-friendly explanations tailored to the concept you are working through.',
  },
  {
    id: 'ask-mylo-subject-questions',
    number: 12,
    category: 'mylo-ai-coach',
    categoryLabel: 'Mylo & AI Coach',
    sectionGroup: 'Mylo & AI Coach',
    question: 'Can I ask Mylo questions about my subjects?',
    answer:
      'Yes. You can ask Mylo subject-specific questions across areas such as Mathematics, Economics, Computer Science, sciences, and humanities whenever a formula, definition, or argument feels unclear.',
  },
  {
    id: 'voice-conversations-with-mylo',
    number: 13,
    category: 'mylo-ai-coach',
    categoryLabel: 'Mylo & AI Coach',
    sectionGroup: 'Mylo & AI Coach',
    question: 'Can I have voice conversations with Mylo?',
    answer:
      'Yes. StudPal supports both text and voice input with Mylo, allowing you to speak questions naturally as well as type them during your study sessions.',
  },
  {
    id: 'mylo-mathematics-problems',
    number: 14,
    category: 'mylo-ai-coach',
    categoryLabel: 'Mylo & AI Coach',
    sectionGroup: 'Mylo & AI Coach',
    question: 'Can Mylo help me understand mathematics problems?',
    answer:
      'Yes. Mylo can walk through mathematical concepts and methods—such as calculus techniques like Integration by Parts—step by step so you understand the reasoning behind each stage rather than just seeing a final number.',
  },
  {
    id: 'upload-handwritten-question',
    number: 15,
    category: 'mylo-ai-coach',
    categoryLabel: 'Mylo & AI Coach',
    sectionGroup: 'Mylo & AI Coach',
    question: 'Can I upload a picture of a handwritten question?',
    answer:
      'Mylo currently supports text and voice questions in documented app views. Image or handwritten-photo upload support is not yet confirmed in the published product specification and should be verified before release.',
    needsReview: true,
    reviewNote: 'Pending confirmation of image/camera upload support in the mobile app.',
  },
  {
    id: 'mylo-research-academic-topics',
    number: 16,
    category: 'mylo-ai-coach',
    categoryLabel: 'Mylo & AI Coach',
    sectionGroup: 'Mylo & AI Coach',
    question: 'Can Mylo help me research academic topics?',
    answer:
      'Mylo can help you map out key ideas, clarify background concepts, and structure how to approach a topic. For formal coursework or essays, always verify citations and primary sources against your course reading list.',
  },
  {
    id: 'does-mylo-replace-teachers',
    number: 17,
    category: 'mylo-ai-coach',
    categoryLabel: 'Mylo & AI Coach',
    sectionGroup: 'Mylo & AI Coach',
    question: 'Does Mylo replace teachers or lecturers?',
    answer:
      'No. Mylo is designed to support independent study between classes and lectures—helping you review material and clarify doubts—not to replace teachers, lecturers, or official school instruction.',
    relatedLink: { label: 'Read our guide on learning ethically with AI', to: '/blog/how-to-use-ai-to-understand-difficult-subjects-without-taking-shortcuts' },
  },
  {
    id: 'return-to-previous-ai-conversations',
    number: 18,
    category: 'mylo-ai-coach',
    categoryLabel: 'Mylo & AI Coach',
    sectionGroup: 'Mylo & AI Coach',
    question: 'Can I return to previous AI conversations?',
    answer:
      'Conversation history behaviour and retention windows inside the Mylo AI interface are subject to final mobile release specifications and account storage configuration.',
    needsReview: true,
    reviewNote: 'Pending confirmation of Mylo chat history persistence rules.',
  },

  // CATEGORY C — STUDY PLANNING AND SCHEDULING (19–26)
  {
    id: 'how-personalised-study-planning-works',
    number: 19,
    category: 'study-planning',
    categoryLabel: 'Study Planning',
    sectionGroup: 'Study Planning & Scheduling',
    question: 'How does personalised study planning work?',
    answer:
      'You organise your subjects, upcoming exams, deadlines, and target study sessions, and StudPal turns them into Today’s Study Plan—giving you a clear daily list of focused revision and quiz blocks aligned with your goals.',
    relatedLink: { label: 'See personalised planning steps', to: '/how-it-works' },
  },
  {
    id: 'organise-multiple-subjects',
    number: 20,
    category: 'study-planning',
    categoryLabel: 'Study Planning',
    sectionGroup: 'Study Planning & Scheduling',
    question: 'Can I organise multiple subjects in StudPal?',
    answer:
      'Yes. You can manage multiple subjects—such as Mathematics, Economics, Computer Science, and more—in a single workspace with subject-specific sessions, notes, and deadlines.',
  },
  {
    id: 'create-own-study-timetable',
    number: 21,
    category: 'study-planning',
    categoryLabel: 'Study Planning',
    sectionGroup: 'Study Planning & Scheduling',
    question: 'Can I create my own study timetable?',
    answer:
      'Yes. StudPal includes dedicated Calendar and Timetable views where you can plan study blocks around your classes, commitments, and preferred revision times.',
    relatedLink: { label: 'How to build a realistic study timetable', to: '/blog/how-to-create-a-study-timetable-that-actually-works' },
  },
  {
    id: 'schedule-revision-sessions',
    number: 22,
    category: 'study-planning',
    categoryLabel: 'Study Planning',
    sectionGroup: 'Study Planning & Scheduling',
    question: 'Can I schedule revision sessions?',
    answer:
      'Yes. You can schedule focused Pomodoro revision blocks and quiz practice sessions on specific dates so each study period has a clear subject and topic focus.',
  },
  {
    id: 'organise-examination-dates',
    number: 23,
    category: 'study-planning',
    categoryLabel: 'Study Planning',
    sectionGroup: 'Study Planning & Scheduling',
    question: 'Can I organise my examination dates?',
    answer:
      'Yes. StudPal’s Study Schedule lets you add exam dates and filter your schedule by All, Exam, Deadline, or Session so upcoming tests stay visible well before exam week.',
  },
  {
    id: 'manage-deadlines-and-assignments',
    number: 24,
    category: 'study-planning',
    categoryLabel: 'Study Planning',
    sectionGroup: 'Study Planning & Scheduling',
    question: 'Can I manage deadlines and assignments?',
    answer:
      'Yes. You can record coursework and assignment deadlines directly inside your Study Schedule alongside your revision sessions so competing due dates are easy to balance.',
  },
  {
    id: 'adjust-study-schedule',
    number: 25,
    category: 'study-planning',
    categoryLabel: 'Study Planning',
    sectionGroup: 'Study Planning & Scheduling',
    question: 'Can I adjust my study schedule?',
    answer:
      'Yes. Your Study Schedule and daily study blocks are flexible—you can update dates, switch between Calendar and Timetable views, and adapt your plan when priorities or class times shift.',
  },
  {
    id: 'how-studpal-tracks-study-progress',
    number: 26,
    category: 'study-planning',
    categoryLabel: 'Study Planning',
    sectionGroup: 'Study Planning & Scheduling',
    question: 'How does StudPal track my study progress?',
    answer:
      'Your home dashboard displays a Total Progress completion ring, your completed daily focus sessions (such as sessions completed today), your Total XP standing, and completion status for each scheduled session.',
  },

  // CATEGORY D — QUIZZES, FLASHCARDS AND REVISION (27–34)
  {
    id: 'practise-quizzes-in-studpal',
    number: 27,
    category: 'learning-tools',
    categoryLabel: 'Learning Tools',
    sectionGroup: 'Quizzes, Flashcards & Revision',
    question: 'Can I practise quizzes in StudPal?',
    answer:
      'Yes. StudPal includes interactive multiple-choice practice quizzes tied to your study topics. When you submit an answer, you receive immediate feedback along with a clear explanation of the underlying concept.',
  },
  {
    id: 'how-studpal-flashcards-work',
    number: 28,
    category: 'learning-tools',
    categoryLabel: 'Learning Tools',
    sectionGroup: 'Quizzes, Flashcards & Revision',
    question: 'How do StudPal flashcards work?',
    answer:
      'StudPal flashcards help you test yourself on definitions, formulas, and core principles rather than passively rereading notes. Cards connect directly with practice quizzes to reinforce ideas you previously found difficult.',
  },
  {
    id: 'what-is-spaced-repetition',
    number: 29,
    category: 'learning-tools',
    categoryLabel: 'Learning Tools',
    sectionGroup: 'Quizzes, Flashcards & Revision',
    question: 'What is spaced repetition?',
    answer:
      'Spaced repetition is an evidence-based review method where you revisit material at thoughtfully spaced intervals—bringing back harder concepts more often before you forget them, rather than cramming everything in one night.',
    relatedLink: { label: 'Read why spaced repetition beats cramming', to: '/blog/what-is-spaced-repetition-and-why-does-it-beat-cramming' },
  },
  {
    id: 'how-active-recall-improves-learning',
    number: 30,
    category: 'learning-tools',
    categoryLabel: 'Learning Tools',
    sectionGroup: 'Quizzes, Flashcards & Revision',
    question: 'How can active recall improve my learning?',
    answer:
      'Active recall challenges your brain to retrieve an answer from memory—through flashcards or quiz questions—instead of simply looking at highlighted text. That effort strengthens long-term retention and quickly reveals gaps before exams.',
    relatedLink: { label: 'Explore active recall strategies', to: '/blog/what-is-active-recall-and-how-does-it-improve-learning' },
  },
  {
    id: 'help-remember-what-i-study',
    number: 31,
    category: 'learning-tools',
    categoryLabel: 'Learning Tools',
    sectionGroup: 'Quizzes, Flashcards & Revision',
    question: 'Can StudPal help me remember what I study?',
    answer:
      'Yes. By combining structured revision scheduling with flashcards, spaced repetition loops, and interactive quizzes that explain every answer, StudPal turns short-term study sessions into lasting recall.',
  },
  {
    id: 'practise-questions-different-subjects',
    number: 32,
    category: 'learning-tools',
    categoryLabel: 'Learning Tools',
    sectionGroup: 'Quizzes, Flashcards & Revision',
    question: 'Can I practise questions for different subjects?',
    answer:
      'Yes. Practice sessions and quizzes are organised around your subjects and specific study topics—so you can switch cleanly between technical subjects, quantitative topics, and essay-based courses.',
  },
  {
    id: 'track-learning-progress',
    number: 33,
    category: 'learning-tools',
    categoryLabel: 'Learning Tools',
    sectionGroup: 'Quizzes, Flashcards & Revision',
    question: 'Can I track my learning progress?',
    answer:
      'Yes. Alongside daily session completion on your dashboard, StudPal tracks quiz mastery feedback, highlights concepts you previously struggled with once mastered, and updates your Total XP.',
  },
  {
    id: 'revise-more-effectively',
    number: 34,
    category: 'learning-tools',
    categoryLabel: 'Learning Tools',
    sectionGroup: 'Quizzes, Flashcards & Revision',
    question: 'How can I revise more effectively with StudPal?',
    answer:
      'Start by scheduling manageable Pomodoro blocks for your upcoming topics, clarify confusing parts with Mylo, capture concise notes, and close each topic with flashcard recall and a short practice quiz.',
  },

  // CATEGORY E — NOTES AND LEARNING TOOLS (35–39)
  {
    id: 'create-and-organise-study-notes',
    number: 35,
    category: 'learning-tools',
    categoryLabel: 'Learning Tools',
    sectionGroup: 'Notes & Learning Tools',
    question: 'Can I create and organise study notes?',
    answer:
      'Yes. StudPal includes built-in notes and notetaking tools so you can record structured summaries, key formulas, and class takeaways alongside your study plan.',
  },
  {
    id: 'understand-my-notes',
    number: 36,
    category: 'learning-tools',
    categoryLabel: 'Learning Tools',
    sectionGroup: 'Notes & Learning Tools',
    question: 'Can StudPal help me understand my notes?',
    answer:
      'When a point in your notes feels unclear, you can ask Mylo in the AI Companion interface to explain the concept in simpler steps. Automated external file or PDF note-parsing features are pending final confirmation.',
    needsReview: true,
    reviewNote: 'Pending confirmation on whether direct note-to-AI file import is supported at launch.',
  },
  {
    id: 'organise-notes-by-subject',
    number: 37,
    category: 'learning-tools',
    categoryLabel: 'Learning Tools',
    sectionGroup: 'Notes & Learning Tools',
    question: 'Can I organise notes by subject?',
    answer:
      'Yes. Study notes in StudPal connect directly to your subjects and revision topics so you can find the right material without digging through unrelated folders.',
  },
  {
    id: 'combine-notetaking-with-revision',
    number: 38,
    category: 'learning-tools',
    categoryLabel: 'Learning Tools',
    sectionGroup: 'Notes & Learning Tools',
    question: 'Can I combine note-taking with revision?',
    answer:
      'Yes. Because notes live inside the same workspace as your timetable, flashcards, and quizzes, you can review concise notes before a revision block and test yourself immediately afterward.',
    relatedLink: { label: 'Read effective study note techniques', to: '/blog/how-to-take-effective-study-notes-that-help-you-remember' },
  },
  {
    id: 'prepare-for-examinations',
    number: 39,
    category: 'learning-tools',
    categoryLabel: 'Learning Tools',
    sectionGroup: 'Notes & Learning Tools',
    question: 'Can I use StudPal to prepare for examinations?',
    answer:
      'Yes. You can map exam dates in your Study Schedule, break syllabi into timed revision sessions, clarify difficult topics with Mylo, and test your readiness using quizzes and spaced repetition flashcards.',
    relatedLink: { label: 'How to prepare for exams calmly', to: '/blog/how-to-prepare-for-exams-without-last-minute-panic' },
  },

  // CATEGORY F — PARENTS AND GUARDIANS (40–44)
  {
    id: 'can-parents-use-studpal',
    number: 40,
    category: 'parents',
    categoryLabel: 'Parents',
    sectionGroup: 'Parents & Guardians',
    question: 'Can parents use StudPal?',
    answer:
      'StudPal is primarily built around the student study experience—planning subjects, learning with Mylo, and tracking revision progress. Dedicated parent or guardian accounts are not yet confirmed in current product documentation.',
    needsReview: true,
    reviewNote: 'Pending product confirmation on parent/guardian account support.',
  },
  {
    id: 'parent-dashboard-visibility',
    number: 41,
    category: 'parents',
    categoryLabel: 'Parents',
    sectionGroup: 'Parents & Guardians',
    question: 'What can parents see on the parent dashboard?',
    answer:
      'A separate parent dashboard is not currently documented in the live StudPal product specification. Details of any future parent-facing overview will be published here once confirmed.',
    needsReview: true,
    reviewNote: 'Pending confirmation of parent dashboard availability and metrics.',
  },
  {
    id: 'parents-monitor-study-progress',
    number: 42,
    category: 'parents',
    categoryLabel: 'Parents',
    sectionGroup: 'Parents & Guardians',
    question: 'Can parents monitor study progress?',
    answer:
      'Students can view their own Total Progress ring, daily completed sessions, and XP standing inside the app. Remote parent monitoring tools are awaiting confirmation in the product roadmap.',
    needsReview: true,
    reviewNote: 'Pending confirmation of guardian progress-monitoring features.',
  },
  {
    id: 'parents-view-learning-reports',
    number: 43,
    category: 'parents',
    categoryLabel: 'Parents',
    sectionGroup: 'Parents & Guardians',
    question: 'Can parents view learning reports?',
    answer:
      'Exportable or shared parent learning reports are not yet confirmed in the current mobile application specification and are flagged for review prior to store launch.',
    needsReview: true,
    reviewNote: 'Pending confirmation of parent learning report functionality.',
  },
  {
    id: 'parent-manage-student-activities',
    number: 44,
    category: 'parents',
    categoryLabel: 'Parents',
    sectionGroup: 'Parents & Guardians',
    question: "Can a parent manage a student's study activities?",
    answer:
      'In the current StudPal workflow, students organise their own subjects, timetables, and revision blocks directly in the app. Guardian management controls will be documented if introduced in a future release.',
    needsReview: true,
    reviewNote: 'Pending confirmation of guardian activity-management permissions.',
  },

  // CATEGORY G — ACCOUNT AND ACCESS (45–50)
  {
    id: 'create-studpal-account',
    number: 45,
    category: 'accounts',
    categoryLabel: 'Accounts',
    sectionGroup: 'Account & Access',
    question: 'How do I create a StudPal account?',
    answer:
      'You will create your StudPal account directly inside the mobile application after downloading it from your device’s app store. Exact onboarding sign-in options will be confirmed at mobile store launch.',
    needsReview: true,
    reviewNote: 'Pending confirmation of supported sign-up methods (email, Google, Apple).',
  },
  {
    id: 'use-without-account',
    number: 46,
    category: 'accounts',
    categoryLabel: 'Accounts',
    sectionGroup: 'Account & Access',
    question: 'Can I use StudPal without creating an account?',
    answer:
      'Whether guest or local-only mode is available without registration is pending final mobile onboarding specifications and will be confirmed before store release.',
    needsReview: true,
    reviewNote: 'Pending confirmation of guest/unauthenticated access behaviour.',
  },
  {
    id: 'change-account-details',
    number: 47,
    category: 'accounts',
    categoryLabel: 'Accounts',
    sectionGroup: 'Account & Access',
    question: 'Can I change my account details?',
    answer:
      'Account profile editing options (such as updating your name, study preferences, or email address) inside the mobile app settings are pending final account-management documentation.',
    needsReview: true,
    reviewNote: 'Pending confirmation of in-app profile editing controls.',
  },
  {
    id: 'forgot-password',
    number: 48,
    category: 'accounts',
    categoryLabel: 'Accounts',
    sectionGroup: 'Account & Access',
    question: 'What happens if I forget my password?',
    answer:
      'Standard password-recovery steps (such as a reset link sent to your registered email or store single sign-on recovery) will follow the final authentication flow published with the mobile app.',
    needsReview: true,
    reviewNote: 'Pending confirmation of authentication and password-reset flow.',
  },
  {
    id: 'is-study-progress-saved',
    number: 49,
    category: 'accounts',
    categoryLabel: 'Accounts',
    sectionGroup: 'Account & Access',
    question: 'Is my study progress saved?',
    answer:
      'StudPal is designed to track your completed daily sessions, Total Progress, and XP standing as you study. Full cloud-backup and retention details are pending final account-sync documentation.',
    needsReview: true,
    reviewNote: 'Pending confirmation of cloud backup and data-retention details.',
  },
  {
    id: 'access-on-different-devices',
    number: 50,
    category: 'accounts',
    categoryLabel: 'Accounts',
    sectionGroup: 'Account & Access',
    question: 'Can I access StudPal on different devices?',
    answer:
      'Cross-device syncing across multiple phones or tablets depends on the final cloud account architecture and will be confirmed once the Android and iOS builds are published.',
    needsReview: true,
    reviewNote: 'Pending confirmation of multi-device sync support.',
  },

  // CATEGORY H — SUBSCRIPTIONS AND BILLING (51–58)
  {
    id: 'is-studpal-free',
    number: 51,
    category: 'billing',
    categoryLabel: 'Billing',
    sectionGroup: 'Subscriptions & Billing',
    question: 'Is StudPal free?',
    answer:
      'Yes. StudPal includes a Free plan covering essential study planning—personalised daily plans, subject organisation, calendar and timetable management, notes, and daily session tracking.',
    relatedLink: { label: 'View Free vs. Premium comparison', to: '/pricing' },
  },
  {
    id: 'what-is-included-in-free',
    number: 52,
    category: 'billing',
    categoryLabel: 'Billing',
    sectionGroup: 'Subscriptions & Billing',
    question: 'What is included in the Free plan?',
    answer:
      'The Free plan provides your personalised daily study plan dashboard, multi-subject organisation, calendar and timetable views, exam and deadline planning, structured study notes, and daily session goal tracking.',
    relatedLink: { label: 'Compare Free & Premium', to: '/pricing' },
  },
  {
    id: 'additional-benefits-of-premium',
    number: 53,
    category: 'billing',
    categoryLabel: 'Billing',
    sectionGroup: 'Subscriptions & Billing',
    question: 'What additional benefits does Premium offer?',
    answer:
      'StudPal Premium expands your workspace with the Mylo AI study companion (text and voice topic explanations), interactive practice quizzes with instant explanations, spaced repetition flashcard loops, and full mastery and XP insights.',
    relatedLink: { label: 'Explore StudPal Premium', to: '/pricing' },
  },
  {
    id: 'how-to-upgrade-to-premium',
    number: 54,
    category: 'billing',
    categoryLabel: 'Billing',
    sectionGroup: 'Subscriptions & Billing',
    question: 'How do I upgrade to Premium?',
    answer:
      'Once paid subscriptions are published on the mobile app stores, you will be able to upgrade directly inside the StudPal app through your Google Play or Apple App Store billing flow.',
    needsReview: true,
    reviewNote: 'Pending publication of live store subscription tiers and pricing.',
  },
  {
    id: 'can-i-change-subscription',
    number: 55,
    category: 'billing',
    categoryLabel: 'Billing',
    sectionGroup: 'Subscriptions & Billing',
    question: 'Can I change my subscription?',
    answer:
      'Switching between monthly and yearly billing intervals will be managed through your Google Play or Apple App Store subscription settings. Exact plan-change timing and proration rules are pending final store billing policies.',
    needsReview: true,
    reviewNote: 'Pending final App Store / Google Play plan-switching policy confirmation.',
  },
  {
    id: 'can-i-cancel-subscription',
    number: 56,
    category: 'billing',
    categoryLabel: 'Billing',
    sectionGroup: 'Subscriptions & Billing',
    question: 'Can I cancel my subscription?',
    answer:
      'When mobile store subscriptions are active, cancellation will be handled through your Google Play or Apple App Store account settings before the renewal date. Formal cancellation and refund terms will appear in the published Terms of Service.',
    needsReview: true,
    reviewNote: 'Pending final cancellation and refund terms in Terms of Service.',
  },
  {
    id: 'how-annual-billing-works',
    number: 57,
    category: 'billing',
    categoryLabel: 'Billing',
    sectionGroup: 'Subscriptions & Billing',
    question: 'How does annual billing work?',
    answer:
      'Annual billing is planned alongside monthly billing on the StudPal Pricing page. Official yearly subscription pricing, regional currency rates, and any annual discount percentages are awaiting final commercial configuration.',
    relatedLink: { label: 'Check the Pricing page', to: '/pricing' },
    needsReview: true,
    reviewNote: 'Pending final numeric annual pricing configuration.',
  },
  {
    id: 'what-happens-when-subscription-expires',
    number: 58,
    category: 'billing',
    categoryLabel: 'Billing',
    sectionGroup: 'Subscriptions & Billing',
    question: 'What happens when my subscription expires?',
    answer:
      'Your core study organisation remains aligned with the Free tier while Premium-only features adjust based on your active subscription status. Specific grace periods and retention terms are pending publication in the Terms of Service.',
    needsReview: true,
    reviewNote: 'Pending final expiry and grace-period terms.',
  },

  // CATEGORY I — AVAILABILITY AND TECHNICAL SUPPORT (59–64)
  {
    id: 'available-on-android',
    number: 59,
    category: 'technical-support',
    categoryLabel: 'Technical Support',
    sectionGroup: 'Availability & Technical Support',
    question: 'Is StudPal available on Android?',
    answer:
      'StudPal is built for Android via Google Play. While the official Google Play Store link is being prepared for launch, you can use any Get StudPal button on this site to register your email for the direct store link.',
  },
  {
    id: 'available-on-ios',
    number: 60,
    category: 'technical-support',
    categoryLabel: 'Technical Support',
    sectionGroup: 'Availability & Technical Support',
    question: 'Is StudPal available on iOS?',
    answer:
      'iOS (iPhone) support is part of the StudPal mobile roadmap. You can select iOS in the Get StudPal notification dialog to receive the App Store link as soon as it becomes available.',
  },
  {
    id: 'require-internet-connection',
    number: 61,
    category: 'technical-support',
    categoryLabel: 'Technical Support',
    sectionGroup: 'Availability & Technical Support',
    question: 'Does StudPal require an internet connection?',
    answer:
      'AI assistance with Mylo requires an active internet connection to generate explanations. Exact offline availability for saved schedules, notes, and downloaded flashcards is pending final mobile build confirmation.',
    needsReview: true,
    reviewNote: 'Pending confirmation of offline study-tool capabilities.',
  },
  {
    id: 'app-not-working',
    number: 62,
    category: 'technical-support',
    categoryLabel: 'Technical Support',
    sectionGroup: 'Availability & Technical Support',
    question: 'What should I do if the app is not working?',
    answer:
      'First check that your device has a stable internet connection and is running the latest version of StudPal from your app store, then restart the app. If an issue persists, reach out through the Contact Support section below.',
  },
  {
    id: 'contact-studpal-support',
    number: 63,
    category: 'technical-support',
    categoryLabel: 'Technical Support',
    sectionGroup: 'Availability & Technical Support',
    question: 'How can I contact StudPal support?',
    answer:
      'Use the Contact Support action at the bottom of this FAQ page. Once the official support email or help desk URL is configured in site settings, clicking Contact Support will connect you directly with our team.',
    needsReview: true,
    reviewNote: 'Pending configuration of official support email / help desk URL.',
  },
  {
    id: 'where-to-find-updates',
    number: 64,
    category: 'technical-support',
    categoryLabel: 'Technical Support',
    sectionGroup: 'Availability & Technical Support',
    question: 'Where can I find StudPal updates?',
    answer:
      'You can follow new study guides and product insights on The StudPal Blog, or register via Get StudPal to be notified when official store releases and major updates go live.',
    relatedLink: { label: 'Visit The StudPal Blog', to: '/blog' },
  },
] as const;
