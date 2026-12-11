import { TopicClusterDefinition } from './blogTypes';

/**
 * 10 interconnected SEO content clusters totaling 300 planned articles:
 *   35 + 35 + 40 + 40 + 35 + 30 + 25 + 25 + 20 + 15 = 300
 */
export const TOPIC_CLUSTERS: readonly TopicClusterDefinition[] = [
  {
    id: 'study-planning-and-timetables',
    slug: 'study-planning-and-timetables',
    name: 'Study Planning and Timetables',
    shortName: 'Study Planning',
    targetArticleCount: 35,
    pillarSlug: 'how-to-create-a-study-timetable-that-actually-works',
    seoTitle: 'Study Planning & Timetables Guides for Students | StudPal Blog',
    metaDescription:
      'Step-by-step guides to building realistic study timetables, balancing multiple subjects, mapping deadlines, and organising weekly study plans.',
    introHeadline: 'Build study schedules that survive real student weeks.',
    introduction:
      'A practical study timetable removes daily decision fatigue so your focus goes straight into learning. Explore frameworks for weekly study schedules, deadline pacing, and personalised study planning.',
    coreQuestions: [
      'How do you create a study timetable that actually works?',
      'How should you balance multiple subjects and competing deadlines?',
    ],
    relatedClusterIds: ['exam-preparation-and-revision', 'studpal-product-guides-and-tutorials'],
  },
  {
    id: 'ai-study-assistance-and-mylo',
    slug: 'ai-study-assistance-and-mylo',
    name: 'AI Study Assistance and Mylo',
    shortName: 'AI & Mylo',
    targetArticleCount: 35,
    pillarSlug: 'how-to-use-studpal-ai-coach-mylo-to-understand-difficult-topics',
    seoTitle: 'AI Study Assistance & Mylo Guides | StudPal Blog',
    metaDescription:
      'Learn how to use AI study companions like Mylo responsibly to clarify tough concepts, practise Socratic questioning, and reinforce understanding.',
    introHeadline: 'Use AI and Mylo to deepen real understanding without shortcuts.',
    introduction:
      'AI study companions accelerate comprehension when they guide your thinking and verify recall rather than doing the work for you. Learn how to study responsibly with Mylo and AI tools.',
    coreQuestions: [
      'How can Mylo and StudPal AI Coach help you understand difficult topics?',
      'How do you use AI to study effectively without cognitive offloading?',
    ],
    relatedClusterIds: ['studpal-product-guides-and-tutorials', 'subject-specific-learning-and-problem-solving'],
  },
  {
    id: 'quizzes-flashcards-and-active-recall',
    slug: 'quizzes-flashcards-and-active-recall',
    name: 'Quizzes, Flashcards and Active Recall',
    shortName: 'Active Recall',
    targetArticleCount: 40,
    pillarSlug: 'what-is-active-recall-and-how-does-it-improve-learning',
    seoTitle: 'Quizzes, Flashcards & Active Recall Guides | StudPal Blog',
    metaDescription:
      'Evidence-informed guides on active recall, spaced repetition flashcards, interactive self-quizzing, and turning passive reading into durable memory.',
    introHeadline: 'Turn what you read into knowledge you can actually retrieve.',
    introduction:
      'Cognitive research consistently shows that testing yourself beats passive rereading. Browse practical guides on active recall, spaced repetition intervals, flashcards, and self-quizzing.',
    coreQuestions: [
      'What is active recall and how does it improve exam retention?',
      'How does spaced repetition work with flashcards and quizzes?',
    ],
    relatedClusterIds: ['exam-preparation-and-revision', 'notes-and-learning-techniques'],
  },
  {
    id: 'exam-preparation-and-revision',
    slug: 'exam-preparation-and-revision',
    name: 'Exam Preparation and Revision',
    shortName: 'Exam Prep',
    targetArticleCount: 40,
    pillarSlug: 'how-to-prepare-for-exams-without-last-minute-panic',
    seoTitle: 'Exam Preparation & Revision Strategies | StudPal Blog',
    metaDescription:
      'Structured exam revision guides covering syllabus triage, 4-week study plans, past papers, timed practice, and calm exam-week routines.',
    introHeadline: 'Prepare for exams calmly with structured revision timelines.',
    introduction:
      'Exam stress usually grows from unmapped syllabi and reactive cramming. Explore syllabus audits, past-paper frameworks, and structured revision plans built for steady confidence.',
    coreQuestions: [
      'How do you prepare for exams without last-minute panic?',
      'How do you use past papers and error logs to improve exam marks?',
    ],
    relatedClusterIds: ['study-planning-and-timetables', 'quizzes-flashcards-and-active-recall'],
  },
  {
    id: 'productivity-focus-and-procrastination',
    slug: 'productivity-focus-and-procrastination',
    name: 'Productivity, Focus and Procrastination',
    shortName: 'Focus & Habits',
    targetArticleCount: 35,
    pillarSlug: 'how-to-improve-concentration-while-studying',
    seoTitle: 'Student Focus, Productivity & Overcoming Procrastination | StudPal Blog',
    metaDescription:
      'Practical, research-backed guides to improving concentration while studying, overcoming procrastination, using the Pomodoro technique, and reducing distractions.',
    introHeadline: 'Protect your attention and start studying with less friction.',
    introduction:
      'Consistent focus is built through environment design, clear session objectives, and manageable starting steps. Discover strategies to curb procrastination and stay attentive at your desk.',
    coreQuestions: [
      'How can you improve concentration while studying with fewer distractions?',
      'How do you stop procrastinating when a subject feels overwhelming?',
    ],
    relatedClusterIds: ['student-life-and-academic-success', 'study-planning-and-timetables'],
  },
  {
    id: 'notes-and-learning-techniques',
    slug: 'notes-and-learning-techniques',
    name: 'Notes and Learning Techniques',
    shortName: 'Notes & Techniques',
    targetArticleCount: 30,
    pillarSlug: 'how-to-take-effective-study-notes-that-help-you-remember',
    seoTitle: 'Study Notes & Learning Techniques Guides | StudPal Blog',
    metaDescription:
      'Master Cornell notes, concept mapping, active textbook reading, memory comprehension, and practical learning techniques that stick.',
    introHeadline: 'Take notes that strengthen memory instead of filling pages.',
    introduction:
      'Effective note-taking turns lectures and dense chapters into active study material. Compare proven note formats and comprehension strategies designed for long-term recall.',
    coreQuestions: [
      'How do you take effective study notes that help you remember?',
      'Why do students forget what they just read—and how can they fix it?',
    ],
    relatedClusterIds: ['quizzes-flashcards-and-active-recall', 'subject-specific-learning-and-problem-solving'],
  },
  {
    id: 'subject-specific-learning-and-problem-solving',
    slug: 'subject-specific-learning-and-problem-solving',
    name: 'Subject-Specific Learning and Problem-Solving',
    shortName: 'Subjects & STEM',
    targetArticleCount: 25,
    pillarSlug: 'how-to-study-mathematics-effectively-and-understand-hard-problems',
    seoTitle: 'Subject-Specific Study Guides: Maths, Science & Essays | StudPal Blog',
    metaDescription:
      'Tailored study methods for mathematics, biology, chemistry, physics, history, languages, computer science, and essay-heavy subjects.',
    introHeadline: 'Match your study method to the demands of each subject.',
    introduction:
      'Studying calculus is not the same as revising history essays or learning a new language. Browse subject-specific study strategies tailored to how each discipline is actually tested.',
    coreQuestions: [
      'How do you study mathematics effectively instead of memorising steps?',
      'How should your revision strategy change between STEM and essay subjects?',
    ],
    relatedClusterIds: ['ai-study-assistance-and-mylo', 'exam-preparation-and-revision'],
  },
  {
    id: 'student-life-and-academic-success',
    slug: 'student-life-and-academic-success',
    name: 'Student Life and Academic Success',
    shortName: 'Student Life',
    targetArticleCount: 25,
    pillarSlug: 'how-university-students-can-use-studpal-to-manage-coursework',
    seoTitle: 'Student Life & Academic Success Guides | StudPal Blog',
    metaDescription:
      'Practical advice for secondary-school and university students balancing coursework, part-time work, exams, motivation, and academic wellbeing.',
    introHeadline: 'Sustainable academic habits for secondary school and university.',
    introduction:
      'Academic success across a full school year or degree relies on realistic routines, steady progress tracking, and protecting your energy alongside coursework and personal life.',
    coreQuestions: [
      'How can university and secondary-school students organise daily revision calmly?',
      'How do you recover from academic setbacks and avoid burnout?',
    ],
    relatedClusterIds: ['study-planning-and-timetables', 'studpal-product-guides-and-tutorials'],
  },
  {
    id: 'studpal-product-guides-and-tutorials',
    slug: 'studpal-product-guides-and-tutorials',
    name: 'StudPal Product Guides and Tutorials',
    shortName: 'StudPal Guides',
    targetArticleCount: 20,
    pillarSlug: 'what-is-studpal-complete-guide-to-the-ai-study-companion',
    seoTitle: 'StudPal Product Guides, Workflows & Tutorials | StudPal Blog',
    metaDescription:
      'Official step-by-step tutorials on getting the most from StudPal—personalised study plans, Mylo AI Coach, schedules, quizzes, notes, flashcards, and analytics.',
    introHeadline: 'Get the most out of StudPal and Mylo in your daily routine.',
    introduction:
      'Practical tutorials showing how secondary-school and university students use StudPal to plan study sessions, practise active recall with quizzes and flashcards, organise notes, and track progress.',
    coreQuestions: [
      'What is StudPal and how does it organise your study routine?',
      'How do you create a personalised study plan and track progress with StudPal?',
    ],
    relatedClusterIds: ['ai-study-assistance-and-mylo', 'study-planning-and-timetables'],
  },
  {
    id: 'educational-tools-and-comparisons',
    slug: 'educational-tools-and-comparisons',
    name: 'Educational Tools and Comparisons',
    shortName: 'Tools & Comparisons',
    targetArticleCount: 15,
    pillarSlug: 'anki-vs-quizlet-which-flashcard-approach-is-better-for-students',
    seoTitle: 'Educational Tools, Study Apps & Fair Comparisons | StudPal Blog',
    metaDescription:
      'Objective comparisons of flashcard apps, study planners, note-taking tools, and integrated study companions to help students pick the right setup.',
    introHeadline: 'Fair, criteria-based comparisons of modern study tools.',
    introduction:
      'The best study tool supports consistent active recall and realistic planning without adding clutter. Explore clear comparisons across flashcard apps, planners, and integrated workflows.',
    coreQuestions: [
      'Anki vs Quizlet: which flashcard approach is better for students?',
      'How does an integrated study workspace compare with juggling separate apps?',
    ],
    relatedClusterIds: ['studpal-product-guides-and-tutorials', 'quizzes-flashcards-and-active-recall'],
  },
];
