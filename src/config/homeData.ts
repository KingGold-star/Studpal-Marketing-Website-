import { OFFICIAL_ASSETS } from './site';

export interface HomeValueItem {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface StudyToolShowcaseItem {
  id: 'planning' | 'quizzes' | 'flashcards' | 'progress';
  tabLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  highlights: readonly string[];
  screenshot: (typeof OFFICIAL_ASSETS.screenshots)[number];
  video?: {
    src: string;
  };
  secondaryCaption: string;
}

export interface HomeWorkflowStep {
  number: string;
  title: string;
  description: string;
}

export type TestimonialCategory = 'university' | 'secondary' | 'parents';

export interface HomeTestimonial {
  id: string;
  category: TestimonialCategory;
  name: string;
  initials: string;
  role: string;
  context: string;
  featureUsed: string;
  pullQuote: string;
  quote: string;
  before: string;
  outcome: string;
  featured?: boolean;
}

export const HOME_VALUE_PROPOSITION = {
  eyebrow: 'All-in-One Study Workspace',
  heading: 'Everything You Need to Make Studying More Organised.',
  supportingText:
    'StudPal replaces fragmented calendars, loose notes, and last-minute guesswork with one structured learning environment designed around your academic goals.',
  items: [
    {
      id: 'study-plans',
      number: '01',
      title: 'Personalised study plans',
      description:
        'Organise daily study blocks tailored to your active subjects, upcoming deadlines, and exam dates.',
    },
    {
      id: 'mylo-ai-coach',
      number: '02',
      title: 'Mylo AI Coach',
      description:
        'Get clear, subject-aware explanations by text or voice whenever a difficult concept slows down your revision.',
    },
    {
      id: 'interactive-quizzes',
      number: '03',
      title: 'Interactive quizzes',
      description:
        'Test understanding immediately with multiple-choice practice questions and instant concept explanations.',
    },
    {
      id: 'spaced-repetition',
      number: '04',
      title: 'Spaced repetition and flashcards',
      description:
        'Strengthen long-term recall with targeted review loops focused on the concepts you need to reinforce most.',
    },
    {
      id: 'structured-notes',
      number: '05',
      title: 'Structured study notes',
      description:
        'Keep your notes linked directly alongside the subjects, timetables, and revision topics they belong to.',
    },
    {
      id: 'progress-timetable',
      number: '06',
      title: 'Timetable and progress tracking',
      description:
        'Follow your daily session completion, calendar schedule, and Total Progress ring in one clear view.',
    },
  ] satisfies readonly HomeValueItem[],
} as const;

export const HOME_MYLO_SECTION = {
  eyebrow: 'Meet Mylo AI Coach',
  heading: 'Meet Mylo. Your Personal Study Companion.',
  description:
    'Mylo helps you break down challenging concepts step by step, structure what to study next, and stay steady through exam season—supporting real understanding rather than taking shortcuts.',
  highlights: [
    'Ask subject questions by text or voice right inside your study flow',
    'Get clear explanations tailored to what you are actively revising',
    'Designed to guide independent learning—never to replace teachers or academic judgement',
  ],
  ctaLabel: 'Discover Mylo',
  ctaPath: '/how-it-works',
  mascot: OFFICIAL_ASSETS.myloMascot,
  screenshot: OFFICIAL_ASSETS.screenshots[1],
} as const;

export const HOME_STUDY_TOOLS = {
  eyebrow: 'Inside the StudPal App',
  heading: 'Practical Tools for Every Stage of Revision.',
  supportingText:
    'From organising your weekly timetable to testing your memory with quizzes and flashcards, every part of StudPal connects cleanly.',
  items: [
    {
      id: 'progress',
      tabLabel: 'Notes & Progress Dashboard',
      eyebrow: 'Daily Momentum',
      title: 'Keep your study notes, sessions, and progress together.',
      description:
        'Open StudPal to see today’s focus plan, your Total Progress completion ring, and structured subject notes in one uncluttered home view.',
      highlights: [
        'Daily focus dashboard connecting today’s sessions and overall progress',
        'Organised study notes linked directly to your subjects and topics',
        'Clear visibility across completed sessions without noisy clutter',
      ],
      screenshot: OFFICIAL_ASSETS.screenshots[0],
      secondaryCaption: 'Authentic StudPal Home Dashboard & Progress interface',
    },
    {
      id: 'planning',
      tabLabel: 'Study Planning & Timetable',
      eyebrow: 'Schedule & Clarity',
      title: 'Plan your week around real exams and deadlines.',
      description:
        'Switch effortlessly between your daily study plan, date-specific calendar, and focused Pomodoro timetable so you always know what comes next.',
      highlights: [
        'Date-specific Calendar and Timetable views filtered by session type',
        'Structured Pomodoro study sessions alongside exam and coursework milestones',
        'Organised multi-subject planning for school and university workloads',
      ],
      screenshot: OFFICIAL_ASSETS.screenshots[2],
      secondaryCaption: 'Authentic StudPal Study Schedule & Timetable interface',
    },
    {
      id: 'quizzes',
      tabLabel: 'Interactive Quizzes',
      eyebrow: 'Active Recall Practice',
      title: 'Check what you actually understand—not just what you read.',
      description:
        'Practise with focused multiple-choice quizzes and receive immediate answer explanations so gaps are corrected while the topic is still fresh.',
      highlights: [
        'Clear question prompts built around the concepts in your subjects',
        'Immediate step-by-step explanations after every answer',
        'Turns passive reading into active exam readiness',
      ],
      screenshot: OFFICIAL_ASSETS.screenshots[3],
      video: {
        src: '/assets/videos/quizzes-demo.mp4',
      },
      secondaryCaption: 'Authentic StudPal Interactive Quiz screen',
    },
    {
      id: 'flashcards',
      tabLabel: 'Flashcards & Spaced Repetition',
      eyebrow: 'Lasting Memory',
      title: 'Reinforce weaker areas right before they fade.',
      description:
        'Combine concise flashcards with spaced repetition and instant mastery feedback so key definitions, formulas, and frameworks stay sharp over time.',
      highlights: [
        'Instant answer verification with concise concept breakdowns',
        'Spaced repetition intervals prioritising concepts you previously missed',
        'Steady XP progression reflecting completed recall sessions',
      ],
      screenshot: OFFICIAL_ASSETS.screenshots[4],
      video: {
        src: '/assets/videos/flashcards-demo.mp4',
      },
      secondaryCaption: 'Authentic StudPal Quiz & Mastery Feedback interface',
    },
  ] satisfies readonly StudyToolShowcaseItem[],
} as const;

export const HOME_HOW_IT_WORKS_PREVIEW = {
  eyebrow: 'How StudPal Works',
  heading: 'A Calm Study Rhythm in Three Steps.',
  supportingText:
    'Get set up quickly and turn scattered revision lists into steady daily progress.',
  steps: [
    {
      number: '01',
      title: 'Set Your Study Goals',
      description:
        'Add your subjects, upcoming exams, and assignment deadlines so your priorities are clear from day one.',
    },
    {
      number: '02',
      title: 'Build Your Study Routine',
      description:
        'Schedule realistic study blocks across your calendar and timetable, alongside notes and topic plans.',
    },
    {
      number: '03',
      title: 'Learn and Track Your Progress',
      description:
        'Work through tough topics with Mylo, practise with quizzes and spaced flashcards, and watch your mastery grow.',
    },
  ] satisfies readonly HomeWorkflowStep[],
  ctaLabel: 'See How StudPal Works',
  ctaPath: '/how-it-works',
} as const;

export const HOME_TESTIMONIALS = {
  eyebrow: 'Student & Parent Stories',
  heading: 'Trusted by Learners Building Steady Study Habits.',
  supportingText:
    'See how school students, university learners, and families use StudPal to bring planning, guided explanations, and active recall into one calm routine.',
  filters: [
    { id: 'all', label: 'All Stories' },
    { id: 'university', label: 'University' },
    { id: 'secondary', label: 'Secondary School' },
    { id: 'parents', label: 'Parents' },
  ] as const,
  items: [
    {
      id: 'amara-okafor',
      category: 'university',
      name: 'Amara Okafor',
      initials: 'AO',
      role: 'BSc Computer Science, 2nd Year',
      context: 'University of Manchester',
      featureUsed: 'Study Timetable & Mylo AI',
      pullQuote: 'Replacing three disconnected apps with one calm timetable removed my daily planning friction.',
      quote:
        'Before StudPal, I had three separate apps for lecture deadlines, focus timers, and rough revision notes—and I still missed what to revise next. Having my timetable, subject notes, and Mylo explanations in one place removed the planning friction completely.',
      before: 'Juggling three disconnected planner and note apps',
      outcome: 'Followed a single 25-minute block timetable across 4 modules',
      featured: true,
    },
    {
      id: 'daniel-gallagher',
      category: 'secondary',
      name: 'Daniel Gallagher',
      initials: 'DG',
      role: 'Year 12 A-Level Student',
      context: 'Biology, Chemistry & Maths',
      featureUsed: 'Spaced Repetition & Quizzes',
      pullQuote: 'Short quizzes and targeted flashcards exposed weak biology topics days before mocks.',
      quote:
        'I used to re-read my biology folder for hours and think I knew it, then freeze on past-paper questions. Doing short quizzes right after each chapter and revisiting missed flashcards helped me spot weak topics days before mocks.',
      before: 'Passive folder re-reading with no recall check',
      outcome: 'Targeted missed flashcards daily during 6-week mock prep',
    },
    {
      id: 'claire-bennett',
      category: 'parents',
      name: 'Claire & Tom Bennett',
      initials: 'CB',
      role: 'Parents of GCSE Student',
      context: 'Bristol, UK',
      featureUsed: 'Daily Plan & Mylo Guidance',
      pullQuote: 'Mylo unpacks tricky physics step by step without handing out shortcut answers.',
      quote:
        'What stood out to us is that Mylo doesn’t hand out shortcut answers—it walks our daughter through how to unpack a tricky physics topic step by step while keeping her evening study schedule calm and realistic.',
      before: 'Late-night homework frustration and last-minute cramming',
      outcome: 'Consistent 45-minute after-school routine with clear progress',
    },
    {
      id: 'priya-nair',
      category: 'university',
      name: 'Priya Nair',
      initials: 'PN',
      role: 'MSc Data Analytics Candidate',
      context: 'Part-Time Postgraduate',
      featureUsed: 'Notes & Progress Ring',
      pullQuote: 'Seeing today’s blocks and my progress ring gets me straight into an evening session.',
      quote:
        'Studying alongside full-time work leaves zero room for wasted evenings. Opening StudPal and seeing today’s scheduled blocks alongside my Total Progress ring makes it easy to sit down and finish one focused session without overthinking.',
      before: 'Losing 20 minutes each evening deciding where to resume',
      outcome: 'Completed 5 structured evening sessions every week',
    },
    {
      id: 'lucas-meyer',
      category: 'secondary',
      name: 'Lucas Meyer',
      initials: 'LM',
      role: 'Year 11 GCSE Student',
      context: 'History, Geography & Sciences',
      featureUsed: 'Mylo AI Coach',
      pullQuote: 'Mylo explained the missing step in plain English so I could finish the quiz myself.',
      quote:
        'Whenever I got stuck revising history causes or chemical equations at home, Mylo explained the missing step in plain English so I could actually answer the practice quiz myself afterwards.',
      before: 'Getting stuck mid-revision and abandoning topics',
      outcome: 'Unblocked tricky concepts independently between lessons',
    },
    {
      id: 'hannah-lindqvist',
      category: 'parents',
      name: 'Hannah Lindqvist',
      initials: 'HL',
      role: 'Parent & Sixth Form Guardian',
      context: 'Edinburgh, UK',
      featureUsed: 'Calendar & Session Pacing',
      pullQuote: 'Our son now plans his own weekly blocks around coursework—evenings feel much calmer.',
      quote:
        'Instead of nagging about revision every weekend, we could see our son building his own weekly study blocks around coursework deadlines. He feels in control of his workload, and evenings are much calmer at home.',
      before: 'Stressful weekend reminders and uneven exam prep',
      outcome: 'Independent self-paced study calendar built around exams',
    },
    {
      id: 'tobi-adeyemi',
      category: 'university',
      name: 'Tobi Adeyemi',
      initials: 'TA',
      role: 'MEng Mechanical Engineering, 3rd Year',
      context: 'University of Leeds',
      featureUsed: 'Pomodoro Timetable & Quizzes',
      pullQuote: 'Alternating 25-minute problem blocks with quick concept checks kept my lab weeks on track.',
      quote:
        'Between lab reports and thermodynamics problem sets, whole afternoons used to vanish without real progress. Breaking my modules into 25-minute Pomodoro blocks and finishing each one with a quick quiz kept me honest about what I had actually learned.',
      before: 'Long unfocused library sessions with heavy phone distractions',
      outcome: 'Steady daily recall across 5 engineering modules',
    },
    {
      id: 'sofia-rossi',
      category: 'secondary',
      name: 'Sofia Rossi',
      initials: 'SR',
      role: 'Year 13 IB Diploma Student',
      context: 'Economics, History & French',
      featureUsed: 'Flashcards & Spaced Repetition',
      pullQuote: 'Spaced repetition brought back key economic diagrams right before I would have forgotten them.',
      quote:
        'With six IB subjects running at once, revising one essay subject usually meant forgetting another. StudPal’s spaced repetition surfaced key economics definitions and French verb structures right before they slipped, without me manually sorting cards.',
      before: 'Forgetting earlier topics while focusing on upcoming coursework',
      outcome: 'Balanced weekly recall across all 6 IB subjects',
    },
    {
      id: 'david-callaghan',
      category: 'parents',
      name: 'David Callaghan',
      initials: 'DC',
      role: 'Parent of Year 10 Student',
      context: 'Birmingham, UK',
      featureUsed: 'Study Schedule & Progress Ring',
      pullQuote: 'Seeing a realistic daily plan stopped revision from turning into a Sunday-night panic.',
      quote:
        'Our son used to leave all his homework and topic review until Sunday evening, which stressed everyone out. Having a clear, bite-sized daily plan on StudPal helped him chip away at subjects across the week instead.',
      before: 'Weekend backlog and tense Sunday-evening catch-up sessions',
      outcome: 'Calm 30-minute weekday sessions with visible progress',
    },
    {
      id: 'mei-lin-chen',
      category: 'university',
      name: 'Mei-Lin Chen',
      initials: 'MC',
      role: 'LLB Law Undergraduate, Final Year',
      context: 'University of Bristol',
      featureUsed: 'Structured Notes & Flashcards',
      pullQuote: 'Linking case summaries directly to spaced flashcards cut my dissertation prep stress in half.',
      quote:
        'Case law revision used to mean hundreds of disconnected document pages. Keeping structured subject notes alongside targeted recall flashcards meant I could review core precedents in ten minutes between seminars.',
      before: 'Scattered revision documents and forgotten case details',
      outcome: 'Linked case notes with daily 10-minute recall loops',
    },
    {
      id: 'ethan-brooks',
      category: 'secondary',
      name: 'Ethan Brooks',
      initials: 'EB',
      role: 'Year 12 Sixth Form Student',
      context: 'Maths, Physics & Computer Science',
      featureUsed: 'Interactive Quizzes & Mylo AI',
      pullQuote: 'Instant step-by-step explanations after wrong quiz answers fixed my algebra mistakes early.',
      quote:
        'In past-paper practice, I often didn’t realise why a formula step went wrong until days later. Getting immediate explanations in StudPal quizzes—and asking Mylo follow-up questions—helped me fix recurring mistakes on the spot.',
      before: 'Repeating the same calculation errors across practice sheets',
      outcome: 'Immediate error correction during daily practice quizzes',
    },
    {
      id: 'nadia-hassan',
      category: 'parents',
      name: 'Nadia Hassan',
      initials: 'NH',
      role: 'Mother of Two Secondary Students',
      context: 'London, UK',
      featureUsed: 'Calendar & Exam Milestones',
      pullQuote: 'Both my daughters know what they are revising each afternoon before they even open a textbook.',
      quote:
        'With two daughters preparing for different school exams at the same time, keeping track of who needed to revise what was exhausting. StudPal gave each of them a clear calendar of milestones so they start studying with zero arguments.',
      before: 'Constant reminders and confusion over upcoming test dates',
      outcome: 'Independent afternoon study routines for both children',
    },
  ] satisfies readonly HomeTestimonial[],
} as const;

export const HOME_PRICING_PREVIEW = {
  eyebrow: 'Transparent Plans',
  heading: 'Start Free. Upgrade When You Want More.',
  supportingText:
    'Begin with core study organisation at no cost, and explore StudPal Premium when you want full access to Mylo AI Coach and recall tools.',
  ctaExploreLabel: 'Explore Pricing',
  ctaExplorePath: '/pricing',
} as const;

export const HOME_BLOG_SECTION = {
  eyebrow: 'From the StudPal Blog',
  heading: 'Better Study Habits Start with Better Knowledge.',
  supportingText:
    'Practical guides on active recall, spaced repetition, realistic timetables, and studying calmly.',
  ctaLabel: 'Explore All Articles',
  ctaPath: '/blog',
  featuredSlugs: [
    'how-to-create-a-study-timetable-that-actually-works',
    'what-is-active-recall-and-how-does-it-improve-learning',
    'how-to-use-ai-to-understand-difficult-subjects-without-taking-shortcuts',
  ],
} as const;

export const HOME_FINAL_CTA = {
  heading: 'Make Your Next Study Session Count.',
  supportingText:
    'Organise your subjects, understand difficult topics with Mylo, and build lasting study momentum—all in one place.',
  primaryCtaLabel: 'Get StudPal',
  secondaryCtaLabel: 'Explore Features',
  secondaryCtaPath: '/how-it-works',
} as const;
