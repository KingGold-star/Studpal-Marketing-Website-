import { OFFICIAL_ASSETS } from './site';

export const HOW_IT_WORKS_CONTENT = {
  hero: {
    eyebrow: 'YOUR LEARNING JOURNEY',
    headline: 'A better way to study, in just a few steps.',
    supportingText:
      'From creating your study goals to tracking your progress, StudPal helps bring structure, clarity and intelligent support to your learning journey.',
    primaryCta: 'Get StudPal',
    secondaryCta: 'Explore how it works',
    mascot: OFFICIAL_ASSETS.myloMascot,
    screenshot: OFFICIAL_ASSETS.screenshots[0], // Authentic dashboard screenshot (image_6b00e60e.png)
    floatingBadges: [
      {
        label: 'Step-by-step structure',
        title: 'Syllabus to Daily Plan',
      },
      {
        label: 'AI Study Support',
        title: 'Guided by Mylo',
      },
    ],
  },
  steps: [
    {
      stepNumber: '01',
      id: 'step-1-set-study-goals',
      eyebrow: 'STEP ONE · SET YOUR STUDY GOALS',
      shortTitle: 'Set Your Goals',
      headline: 'Start with your goals.',
      description:
        'Begin by establishing your academic objectives, organising your subjects, and setting up your upcoming exams, deadlines, and revision sessions so StudPal can structure your workload around what matters most.',
      screenshot: OFFICIAL_ASSETS.screenshots[2], // Authentic Study Schedule screenshot (image_5731ce64.png)
      highlights: [
        {
          title: 'Academic goals',
          description: 'Align your study schedule with upcoming exams, coursework deadlines, and target subjects.',
        },
        {
          title: 'Subject organisation',
          description: 'Keep every course—such as Mathematics, Economics, or Computer Science—clearly categorised.',
        },
        {
          title: 'Learning preferences',
          description: 'Structure sessions around focused Pomodoro study blocks, revision periods, and practice quizzes.',
        },
        {
          title: 'Study planning preparation',
          description: 'Map out key dates on your calendar and timetable so your daily study plan is ready to run.',
        },
      ],
    },
    {
      stepNumber: '02',
      id: 'step-2-personalised-study-plan',
      eyebrow: 'STEP TWO · GET YOUR PERSONALISED STUDY PLAN',
      shortTitle: 'Personalised Plan',
      headline: 'Your study routine, organised.',
      description:
        'StudPal brings your daily learning activities together into a clear, actionable dashboard. Each day presents your focused subject sessions, revision blocks, and scheduled quizzes so you can start studying immediately without friction.',
      screenshot: OFFICIAL_ASSETS.screenshots[0], // Authentic Dashboard screenshot (image_6b00e60e.png)
      floatingCards: [
        {
          category: 'Daily Focus',
          title: 'Structured Session Targets',
          detail: 'Clear visibility into your daily subject sessions',
        },
        {
          category: 'Today’s Study Plan',
          title: 'Revision & Quiz Blocks',
          detail: 'Timed sessions organised by subject and priority',
        },
      ],
      highlights: [
        {
          title: 'Personalised study plans',
          description: 'A tailored daily view of your study sessions designed around your syllabus and schedule.',
        },
        {
          title: 'Daily study activities',
          description: 'Dedicated blocks for focused subject revision and timed practice quizzes.',
        },
        {
          title: 'Subject-based organisation',
          description: 'Jump directly into specific topics like Integration by Parts or Fiscal & Monetary Policy.',
        },
        {
          title: 'Study progress',
          description: 'Monitor completed sessions and overall study plan completion as you move through your day.',
        },
      ],
    },
    {
      stepNumber: '03',
      id: 'step-3-learn-with-mylo',
      eyebrow: 'STEP THREE · LEARN WITH MYLO',
      shortTitle: 'Learn with Mylo',
      headline: 'Meet Mylo. Your learning companion.',
      description:
        'Whenever you need clarity on a challenging concept or support organising how to study a topic, Mylo is right inside StudPal to guide you with clear explanations and interactive academic assistance.',
      mascot: OFFICIAL_ASSETS.myloMascot,
      screenshot: OFFICIAL_ASSETS.screenshots[1], // Authentic AI Coach screenshot (image_722afce9.png, preserved unchanged)
      highlights: [
        {
          title: 'Ask questions',
          description: 'Type or speak your questions whenever you get stuck during a study session.',
        },
        {
          title: 'Explore difficult topics',
          description: 'Use quick prompts to unpack complex theories, formulas, and essay structures step by step.',
        },
        {
          title: 'Receive learning explanations',
          description: 'Get approachable, student-friendly explanations tailored to the subject you are studying.',
        },
        {
          title: 'Get study assistance',
          description: 'Let Mylo help you structure your revision approach and stay focused on your academic goals.',
        },
      ],
    },
    {
      stepNumber: '04',
      id: 'step-4-practise-and-reinforce',
      eyebrow: 'STEP FOUR · PRACTISE AND REINFORCE WHAT YOU LEARN',
      shortTitle: 'Practise & Reinforce',
      headline: 'Turn learning into lasting understanding.',
      description:
        'Move beyond passive reading by testing and reinforcing your knowledge. Combine organised study notes, spaced repetition flashcards, and interactive practice quizzes with instant explanations to lock in key concepts.',
      questionScreenshot: OFFICIAL_ASSETS.screenshots[3], // image_2e62eb62.png
      feedbackScreenshot: OFFICIAL_ASSETS.screenshots[4], // image_82c698b5.png
      highlights: [
        {
          title: 'Interactive quizzes',
          description: 'Test your knowledge with multiple-choice practice questions tied directly to your study topics.',
        },
        {
          title: 'Instant answer feedback',
          description: 'Check your selected answer immediately and see whether you mastered the concept.',
        },
        {
          title: 'Learning explanations',
          description: 'Read clear breakdowns explaining why an answer is correct so every question becomes a learning moment.',
        },
        {
          title: 'Notes and notetaking',
          description: 'Keep structured study notes connected to your subjects for quick review before and after practice.',
        },
        {
          title: 'Flashcards',
          description: 'Build active recall across definitions, mechanisms, and key rules using focused flashcard decks.',
        },
        {
          title: 'Spaced repetition',
          description: 'Reinforce cards you previously struggled with inside practice quizzes until the rule becomes second nature.',
        },
      ],
    },
    {
      stepNumber: '05',
      id: 'step-5-track-your-progress',
      eyebrow: 'STEP FIVE · TRACK YOUR PROGRESS',
      shortTitle: 'Track Progress',
      headline: 'See your progress take shape.',
      description:
        'As you complete revision sessions and practice quizzes, StudPal keeps your learning activity visible on your dashboard so you can see your momentum build over time.',
      screenshot: OFFICIAL_ASSETS.screenshots[0], // Authentic Dashboard screenshot (image_6b00e60e.png)
      highlights: [
        {
          title: 'Total progress',
          description: 'Follow your overall completion ring across your active study plan.',
        },
        {
          title: 'Study sessions',
          description: 'Track how many of your daily focus sessions have been completed.',
        },
        {
          title: 'XP',
          description: 'View your Total XP and milestone standing as you complete study activities.',
        },
        {
          title: 'Learning activity',
          description: 'Check session-by-session completion indicators across every subject in Today’s Study Plan.',
        },
      ],
    },
  ],
  finalCta: {
    headline: 'Your next chapter starts with StudPal.',
    supportingText: 'Build a more organised study routine and make every learning session count.',
    primaryCta: 'Get StudPal',
    secondaryCta: 'Explore our blog',
  },
} as const;
