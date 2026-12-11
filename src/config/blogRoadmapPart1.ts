import {
  ArticleEditorialBrief,
  ContentFormat,
  SearchIntentType,
  TargetAudience,
  TopicClusterId,
} from './blogTypes';

type CompactTopicRow = readonly [
  id: string,
  slug: string,
  title: string,
  format: ContentFormat,
  primaryKeyword: string,
  secondaryKeywords: readonly string[],
  searchIntent: SearchIntentType,
  targetAudience: TargetAudience,
  relevantStudPalFeature: string,
  isProductLed: boolean,
  batch: number,
  options?: {
    isPillar?: boolean;
    priorityRank?: number;
    relatedQuestions?: readonly string[];
    internalLinkTargets?: readonly string[];
  },
];

function wordRangeFor(format: ContentFormat): string {
  switch (format) {
    case 'pillar-guide':
    case 'comprehensive-guide':
    case 'comparison':
    case 'alternatives':
      return '1,500–2,500 words';
    case 'how-to':
    case 'step-by-step':
    case 'product-tutorial':
      return '1,000–1,800 words';
    default:
      return '800–1,500 words';
  }
}

export function expandClusterTopics(
  categoryId: TopicClusterId,
  pillarSlug: string,
  rows: readonly CompactTopicRow[]
): ArticleEditorialBrief[] {
  return rows.map((row) => {
    const [
      id,
      slug,
      title,
      format,
      primaryKeyword,
      secondaryKeywords,
      searchIntent,
      targetAudience,
      relevantStudPalFeature,
      isProductLed,
      batch,
      options,
    ] = row;

    const defaultQuestions: readonly string[] = [
      title.endsWith('?') ? title : `${title}?`,
      `How can students apply ${primaryKeyword} consistently?`,
    ];

    const defaultLinks: readonly string[] = [
      ...(slug === pillarSlug ? [] : [pillarSlug]),
      isProductLed ? '/how-it-works' : '/how-it-works',
    ];

    return {
      id,
      slug,
      title,
      categoryId,
      format,
      isPillar: Boolean(options?.isPillar),
      isProductLed,
      priorityRank: options?.priorityRank,
      primaryKeyword,
      secondaryKeywords,
      searchIntent,
      targetAudience,
      relatedQuestions: options?.relatedQuestions || defaultQuestions,
      relevantStudPalFeature,
      targetWordRange: wordRangeFor(format),
      internalLinkTargets: options?.internalLinkTargets || defaultLinks,
      batch,
    };
  });
}

// ============================================================================
// CLUSTER 1: STUDY PLANNING AND TIMETABLES (35 ARTICLES: SP-001 – SP-035)
// ============================================================================
const CLUSTER_1_STUDY_PLANNING = expandClusterTopics(
  'study-planning-and-timetables',
  'how-to-create-a-study-timetable-that-actually-works',
  [
    ['SP-001', 'how-to-create-a-study-timetable-that-actually-works', 'How to Create a Study Timetable That Actually Works', 'pillar-guide', 'how to create a study timetable', ['realistic study schedule', 'weekly study timetable'], 'how-to', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 1, { isPillar: true, priorityRank: 1 }],
    ['SP-002', 'how-to-study-when-you-have-multiple-subjects-and-competing-deadlines', 'How to Study When You Have Multiple Subjects and Competing Deadlines', 'how-to', 'how to study multiple subjects at once', ['balancing multiple classes', 'competing deadlines'], 'how-to', 'Secondary-school and university students', 'Personalised Study Planning', false, 1, { priorityRank: 10 }],
    ['SP-003', 'how-to-turn-your-study-goals-into-a-practical-timetable', 'How to Turn Your Study Goals Into a Practical Timetable', 'step-by-step', 'turn study goals into a timetable', ['goal based study schedule', 'weekly study targets'], 'product-educational', 'Secondary-school and university students', 'Personalised Study Planning', true, 3, { priorityRank: 23 }],
    ['SP-004', 'how-to-create-a-weekly-study-schedule-for-school-and-university', 'How to Create a Weekly Study Schedule for School and University', 'how-to', 'how to create a weekly study schedule', ['weekly study plan template', 'student weekly planner'], 'how-to', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 3, { priorityRank: 24 }],
    ['SP-005', 'how-many-hours-a-day-should-you-study-without-burning-out', 'How Many Hours a Day Should You Study Without Burning Out?', 'why-when', 'how many hours a day should you study', ['optimal daily study hours', 'study fatigue'], 'question-answering', 'Secondary-school and university students', 'Study Progress Analytics', false, 3, { priorityRank: 25 }],
    ['SP-006', 'how-to-balance-assignments-and-exam-preparation', 'How to Balance Assignments and Exam Preparation', 'how-to', 'how to balance assignments and exam preparation', ['coursework vs exam revision', 'student deadline planning'], 'how-to', 'University students', 'Study Schedule & Timetables', false, 3, { priorityRank: 26 }],
    ['SP-007', 'what-is-time-blocking-and-how-do-students-use-it-for-studying', 'What Is Time Blocking and How Do Students Use It for Studying?', 'what-is', 'time blocking for students', ['study time blocks', 'calendar blocking study'], 'informational', 'University students', 'Study Schedule & Timetables', false, 4],
    ['SP-008', 'how-to-plan-a-semester-study-calendar-from-your-syllabi', 'How to Plan a Semester Study Calendar From Your Syllabi', 'step-by-step', 'how to plan a semester study calendar', ['mapping syllabi deadlines', 'semester planning'], 'how-to', 'University students', 'Personalised Study Planning', false, 4],
    ['SP-009', 'what-is-a-retrospective-revision-timetable-and-how-does-it-work', 'What Is a Retrospective Revision Timetable and How Does It Work?', 'what-is', 'retrospective revision timetable', ['confidence based revision tracker', 'flexible timetable'], 'question-answering', 'Exam candidates', 'Study Progress Analytics', false, 5],
    ['SP-010', 'how-to-do-a-15-minute-sunday-study-reset-each-week', 'How to Do a 15-Minute Sunday Study Reset Each Week', 'step-by-step', 'weekly study review checklist', ['sunday study reset', 'weekly study reflection'], 'how-to', 'Secondary-school and university students', 'Personalised Study Planning', false, 5],
    ['SP-011', 'how-to-prioritise-assignments-when-everything-feels-urgent', 'How to Prioritise Assignments When Everything Feels Urgent', 'problem-solving', 'how to prioritise study assignments', ['assignment triage', 'student task priority'], 'how-to', 'University students', 'Study Schedule & Timetables', false, 6],
    ['SP-012', 'how-to-catch-up-when-you-fall-behind-in-class', 'How to Catch Up When You Fall Behind in Class', 'problem-solving', 'how to catch up when behind in class', ['missed lectures recovery', 'study backlog plan'], 'how-to', 'Secondary-school and university students', 'Personalised Study Planning', false, 6],
    ['SP-013', 'why-your-study-plan-should-be-personalised-to-your-real-week', 'Why Your Study Plan Should Be Personalised to Your Real Week', 'why-when', 'personalised study plan benefits', ['custom study routine', 'adaptive study schedule'], 'product-educational', 'Secondary-school and university students', 'Personalised Study Planning', true, 7],
    ['SP-014', 'morning-vs-night-studying-how-to-match-tasks-to-your-energy', 'Morning vs Night Studying: How to Match Tasks to Your Energy', 'why-when', 'best time of day to study', ['morning vs evening studying', 'student energy peaks'], 'question-answering', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 7],
    ['SP-015', 'how-to-structure-a-60-minute-focused-study-session', 'How to Structure a 60-Minute Focused Study Session', 'step-by-step', 'how to structure a study session', ['one hour study template', 'effective study block'], 'how-to', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 8],
    ['SP-016', 'how-to-use-short-20-minute-gaps-between-classes-productively', 'How to Use Short 20-Minute Gaps Between Classes Productively', 'student-resource', 'how to study between classes', ['micro study sessions', 'short gap revision'], 'how-to', 'University students', 'Spaced Repetition & Flashcards', false, 8],
    ['SP-017', 'how-to-set-measurable-study-goals-instead-of-vague-to-do-lists', 'How to Set Measurable Study Goals Instead of Vague To-Do Lists', 'how-to', 'how to set measurable study goals', ['actionable study tasks', 'outcome study planning'], 'how-to', 'Secondary-school and university students', 'Personalised Study Planning', false, 9],
    ['SP-018', 'how-to-build-an-after-school-study-routine-that-leaves-time-to-rest', 'How to Build an After-School Study Routine That Leaves Time to Rest', 'how-to', 'after school study routine', ['teen study timetable', 'homework schedule'], 'how-to', 'Secondary-school students', 'Study Schedule & Timetables', false, 9],
    ['SP-019', 'how-to-plan-long-term-research-papers-without-last-minute-stress', 'How to Plan Long-Term Research Papers Without Last-Minute Stress', 'step-by-step', 'how to plan a research paper timeline', ['essay milestone schedule', 'breaking down coursework'], 'how-to', 'University students', 'Study Schedule & Timetables', false, 10],
    ['SP-020', 'how-to-adjust-your-study-timetable-when-life-interrupts-your-week', 'How to Adjust Your Study Timetable When Life Interrupts Your Week', 'problem-solving', 'how to adjust a study schedule', ['rescheduling missed study blocks', 'overflow buffers'], 'how-to', 'Secondary-school and university students', 'Personalised Study Planning', false, 10],
    ['SP-021', 'how-to-estimate-how-long-a-study-task-will-actually-take', 'How to Estimate How Long a Study Task Will Actually Take', 'how-to', 'estimating study task duration', ['planning fallacy students', 'time estimation studying'], 'how-to', 'University students', 'Study Progress Analytics', false, 11],
    ['SP-022', 'how-to-plan-a-weekend-study-schedule-without-losing-your-weekend', 'How to Plan a Weekend Study Schedule Without Losing Your Weekend', 'how-to', 'weekend study timetable', ['balanced weekend revision', 'student rest days'], 'how-to', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 11],
    ['SP-023', 'how-to-plan-study-time-during-school-holidays-and-term-breaks', 'How to Plan Study Time During School Holidays and Term Breaks', 'how-to', 'holiday revision timetable', ['term break study schedule', 'light break review'], 'how-to', 'Secondary-school students', 'Study Schedule & Timetables', false, 12],
    ['SP-024', 'how-to-map-weekly-reading-loads-for-university-seminars', 'How to Map Weekly Reading Loads for University Seminars', 'step-by-step', 'managing university reading lists', ['seminar reading schedule', 'academic reading plan'], 'how-to', 'University students', 'Structured Notes', false, 12],
    ['SP-025', 'how-to-combine-class-timetables-and-personal-revision-schedules', 'How to Combine Class Timetables and Personal Revision Schedules', 'how-to', 'combining class schedule and study plan', ['unified student calendar', 'study block placement'], 'how-to', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 13],
    ['SP-026', 'how-to-schedule-spaced-repetition-reviews-into-a-busy-week', 'How to Schedule Spaced Repetition Reviews Into a Busy Week', 'how-to', 'scheduling spaced repetition reviews', ['daily flashcard window', 'spacing calendar'], 'how-to', 'Exam candidates', 'Spaced Repetition & Flashcards', false, 13],
    ['SP-027', 'how-to-balance-part-time-work-and-a-full-study-timetable', 'How to Balance Part-Time Work and a Full Study Timetable', 'problem-solving', 'study timetable for working students', ['balancing job and university', 'shift work study plan'], 'how-to', 'University students', 'Personalised Study Planning', false, 14],
    ['SP-028', 'how-to-schedule-group-projects-around-individual-exam-revision', 'How to Schedule Group Projects Around Individual Exam Revision', 'problem-solving', 'balancing group projects and studying', ['team coursework scheduling', 'protecting solo study'], 'how-to', 'University students', 'Study Schedule & Timetables', false, 15],
    ['SP-029', 'how-to-plan-a-daily-study-checklist-that-prevents-overwhelm', 'How to Plan a Daily Study Checklist That Prevents Overwhelm', 'how-to', 'daily study checklist template', ['three priority study list', 'calm daily planning'], 'how-to', 'Secondary-school and university students', 'Personalised Study Planning', false, 16],
    ['SP-030', 'why-overpacked-study-schedules-lower-retention-and-consistency', 'Why Overpacked Study Schedules Lower Retention and Consistency', 'why-when', 'why overpacked study schedules fail', ['study schedule overload', 'sustainable pacing'], 'informational', 'Secondary-school and university students', 'Study Progress Analytics', false, 17],
    ['SP-031', 'how-to-plan-a-30-day-study-sprint-for-a-challenging-module', 'How to Plan a 30-Day Study Sprint for a Challenging Module', 'step-by-step', '30 day study plan for one subject', ['monthly study roadmap', 'subject turnaround plan'], 'how-to', 'University students', 'Personalised Study Planning', false, 18],
    ['SP-032', 'how-to-create-a-study-timetable-for-self-paced-online-courses', 'How to Create a Study Timetable for Self-Paced Online Courses', 'how-to', 'study schedule for online courses', ['self paced course timetable', 'remote learning routine'], 'how-to', 'University students', 'Study Schedule & Timetables', false, 19],
    ['SP-033', 'how-to-protect-sleep-and-recovery-inside-an-exam-timetable', 'How to Protect Sleep and Recovery Inside an Exam Timetable', 'how-to', 'scheduling sleep during exam season', ['rest blocks in timetable', 'preventing exam fatigue'], 'how-to', 'Exam candidates', 'Study Schedule & Timetables', false, 20],
    ['SP-034', 'how-to-track-planned-vs-completed-study-hours-meaningfully', 'How to Track Planned vs Completed Study Hours Meaningfully', 'how-to', 'tracking study hours effectively', ['planned vs actual study time', 'study consistency metrics'], 'product-educational', 'University students', 'Study Progress Analytics', true, 21],
    ['SP-035', 'how-to-build-a-flexible-study-timetable-using-studpal', 'How to Build a Flexible Study Timetable Using StudPal', 'product-tutorial', 'studpal study timetable tutorial', ['studpal schedule setup', 'adaptive student timetable'], 'product-educational', 'Secondary-school and university students', 'Study Schedule & Timetables', true, 22],
  ]
);

// ============================================================================
// CLUSTER 2: AI STUDY ASSISTANCE AND MYLO (35 ARTICLES: SP-036 – SP-070)
// ============================================================================
const CLUSTER_2_AI_MYLO = expandClusterTopics(
  'ai-study-assistance-and-mylo',
  'how-to-use-studpal-ai-coach-mylo-to-understand-difficult-topics',
  [
    ['SP-036', 'how-to-use-studpal-ai-coach-mylo-to-understand-difficult-topics', 'How to Use StudPal AI Coach and Mylo to Understand Difficult Topics', 'pillar-guide', 'how to use studpal ai coach', ['mylo ai study companion', 'studpal ai tutor'], 'product-educational', 'Secondary-school and university students', 'Mylo AI Study Companion', true, 2, { isPillar: true, priorityRank: 12 }],
    ['SP-037', 'how-to-use-ai-to-understand-difficult-subjects-without-taking-shortcuts', 'How to Use AI to Understand Difficult Subjects Without Taking Shortcuts', 'comprehensive-guide', 'how to use ai to study effectively', ['ai study companion', 'ethical ai for students'], 'how-to', 'Secondary-school and university students', 'Mylo AI Study Companion', true, 1, { priorityRank: 8 }],
    ['SP-038', 'how-to-use-ai-as-a-learning-companion-instead-of-a-shortcut', 'How to Use AI as a Learning Companion Instead of a Shortcut', 'comprehensive-guide', 'how to use ai as a learning companion', ['active learning with ai', 'ai study habits'], 'informational', 'Secondary-school and university students', 'Mylo AI Study Companion', true, 3, { priorityRank: 27 }],
    ['SP-039', 'how-to-use-ai-to-understand-mathematics-problems-step-by-step', 'How to Use AI to Understand Mathematics Problems Step by Step', 'how-to', 'how to use ai to understand mathematics problems', ['ai math tutor workflow', 'debugging math steps'], 'how-to', 'Secondary-school and university students', 'Mylo AI Study Companion', true, 3, { priorityRank: 28 }],
    ['SP-040', 'meet-mylo-how-studpals-ai-study-companion-supports-daily-learning', 'Meet Mylo: How StudPal’s AI Study Companion Supports Daily Learning', 'product-tutorial', 'mylo studpal ai companion', ['what is mylo in studpal', 'studpal mascot ai coach'], 'product-educational', 'Secondary-school and university students', 'Mylo AI Study Companion', true, 3, { priorityRank: 29 }],
    ['SP-041', 'what-is-socratic-prompting-and-how-does-it-make-ai-a-better-tutor', 'What Is Socratic Prompting and How Does It Make AI a Better Tutor?', 'what-is', 'socratic prompting for students', ['ai guided hints', 'asking ai for hints'], 'question-answering', 'Secondary-school and university students', 'Mylo AI Study Companion', false, 4],
    ['SP-042', 'how-to-turn-lecture-notes-into-practice-quizzes-with-ai', 'How to Turn Lecture Notes Into Practice Quizzes With AI', 'step-by-step', 'turn lecture notes into quizzes with ai', ['ai self testing', 'practice questions from notes'], 'how-to', 'University students', 'Interactive Quizzes', true, 4],
    ['SP-043', 'how-to-fact-check-ai-study-explanations-and-avoid-hallucinations', 'How to Fact-Check AI Study Explanations and Avoid Hallucinations', 'problem-solving', 'how to fact check ai study answers', ['verifying ai explanations', 'ai accuracy studying'], 'how-to', 'University students', 'Mylo AI Study Companion', false, 5],
    ['SP-044', 'academic-integrity-and-ai-what-students-should-and-should-not-do', 'Academic Integrity and AI: What Students Should and Should Not Do', 'student-resource', 'academic integrity using ai to study', ['ethical ai rules students', 'university ai guidelines'], 'informational', 'University students', 'Mylo AI Study Companion', false, 5],
    ['SP-045', 'why-passive-ai-summaries-can-create-the-illusion-of-learning', 'Why Passive AI Summaries Can Create the Illusion of Learning', 'why-when', 'do ai summaries hurt learning', ['cognitive offloading studying', 'active reading vs ai'], 'question-answering', 'Secondary-school and university students', 'Mylo AI Study Companion', false, 6],
    ['SP-046', 'how-to-ask-mylo-for-step-by-step-explanations-when-stuck', 'How to Ask Mylo for Step-by-Step Explanations When Stuck on a Chapter', 'product-tutorial', 'asking mylo for topic explanations', ['studpal ai explanations', 'breaking down tough topics'], 'product-educational', 'Secondary-school and university students', 'Mylo AI Study Companion', true, 6],
    ['SP-047', 'how-to-use-ai-to-build-a-personalised-revision-schedule', 'How to Use AI to Build a Personalised Revision Schedule', 'how-to', 'using ai to build a revision schedule', ['ai study planner workflow', 'custom exam schedule'], 'product-educational', 'Exam candidates', 'Personalised Study Planning', true, 7],
    ['SP-048', 'how-to-use-ai-to-generate-real-world-analogies-for-abstract-concepts', 'How to Use AI to Generate Real-World Analogies for Abstract Concepts', 'how-to', 'using ai for study analogies', ['explaining complex science simply', 'conceptual understanding ai'], 'how-to', 'Secondary-school and university students', 'Mylo AI Study Companion', false, 7],
    ['SP-049', 'how-to-use-ai-to-practise-exam-style-short-answer-questions', 'How to Use AI to Practise Exam-Style Short-Answer Questions', 'step-by-step', 'practising exam questions with ai', ['ai feedback on answers', 'active recall ai'], 'how-to', 'Exam candidates', 'Interactive Quizzes', true, 8],
    ['SP-050', 'how-to-use-ai-for-essay-structure-feedback-without-letting-it-write-for-you', 'How to Use AI for Essay Structure Feedback Without Letting It Write for You', 'how-to', 'ai essay structure feedback ethical', ['rubric feedback ai', 'self editing student essays'], 'how-to', 'University students', 'Mylo AI Study Companion', false, 8],
    ['SP-051', 'how-to-use-ai-to-prepare-for-oral-exams-and-class-discussions', 'How to Use AI to Prepare for Oral Exams and Class Discussions', 'how-to', 'practising oral exams with ai', ['ai follow up questions', 'viva rehearsal'], 'how-to', 'University students', 'Mylo AI Study Companion', false, 9],
    ['SP-052', 'how-to-use-ai-to-break-down-dense-academic-journal-articles', 'How to Use AI to Break Down Dense Academic Journal Articles', 'step-by-step', 'reading academic papers with ai', ['understanding research papers', 'university reading aid'], 'how-to', 'University students', 'Structured Notes', false, 9],
    ['SP-053', 'how-to-use-ai-to-identify-prerequisite-gaps-in-stem-subjects', 'How to Use AI to Identify Prerequisite Gaps in STEM Subjects', 'problem-solving', 'finding prerequisite gaps with ai', ['diagnostic studying ai', 'catching up in stem'], 'how-to', 'Secondary-school and university students', 'Mylo AI Study Companion', true, 10],
    ['SP-054', 'how-to-combine-mylo-with-spaced-repetition-flashcards', 'How to Combine Mylo With Spaced Repetition Flashcards', 'product-tutorial', 'combining mylo and flashcards', ['studpal ai to flashcards', 'understanding then memorising'], 'product-educational', 'Secondary-school and university students', 'Spaced Repetition & Flashcards', true, 10],
    ['SP-055', 'how-to-use-ai-for-foreign-language-grammar-and-dialogue-practice', 'How to Use AI for Foreign Language Grammar and Dialogue Practice', 'how-to', 'ai language study practice', ['conversational grammar practice', 'language learning companion'], 'how-to', 'Secondary-school and university students', 'Mylo AI Study Companion', false, 11],
    ['SP-056', 'how-to-use-ai-to-debug-chemistry-and-physics-worked-problems', 'How to Use AI to Debug Chemistry and Physics Worked Problems', 'how-to', 'debugging science problems with ai', ['checking physics workings', 'chemistry step feedback'], 'how-to', 'Secondary-school and university students', 'Mylo AI Study Companion', false, 11],
    ['SP-057', 'how-to-use-ai-to-test-your-feynman-technique-explanations', 'How to Use AI to Test Your Feynman Technique Explanations', 'step-by-step', 'feynman technique with ai', ['teach back checking ai', 'spot explanation gaps'], 'how-to', 'Secondary-school and university students', 'Mylo AI Study Companion', false, 12],
    ['SP-058', 'when-you-should-close-ai-and-study-offline-with-pen-and-paper', 'When You Should Close AI and Study Offline With Pen and Paper', 'why-when', 'when not to use ai for studying', ['independent exam recall', 'offline study practice'], 'informational', 'Secondary-school and university students', 'Mylo AI Study Companion', false, 13],
    ['SP-059', 'what-to-look-for-in-an-ai-study-companion-app', 'What to Look For in an AI Study Companion App', 'student-resource', 'what to look for in an ai study app', ['evaluating ai study tools', 'student ai checklist'], 'comparative', 'Secondary-school and university students', 'Mylo AI Study Companion', true, 14],
    ['SP-060', 'how-studpal-ai-coach-differs-from-generic-chatbots-for-students', 'How StudPal AI Coach Differs From Generic Chatbots for Students', 'comparison', 'studpal ai coach vs generic chatbots', ['purpose built study companion', 'integrated study workflow'], 'product-educational', 'Secondary-school and university students', 'Mylo AI Study Companion', true, 15],
    ['SP-061', 'how-secondary-school-students-can-use-ai-safely-for-homework-help', 'How Secondary-School Students Can Use AI Safely for Homework Help', 'student-resource', 'safe ai homework help for teens', ['guided homework hints', 'responsible student ai'], 'informational', 'Secondary-school students', 'Mylo AI Study Companion', true, 16],
    ['SP-062', 'how-to-use-ai-to-compare-two-confusing-theories-side-by-side', 'How to Use AI to Compare Two Confusing Theories Side by Side', 'how-to', 'comparing concepts with ai', ['contrast tables studying', 'distinguishing theories'], 'how-to', 'University students', 'Mylo AI Study Companion', false, 17],
    ['SP-063', 'how-to-use-ai-to-turn-syllabus-objectives-into-a-revision-checklist', 'How to Use AI to Turn Syllabus Objectives Into a Revision Checklist', 'step-by-step', 'syllabus to revision checklist ai', ['exam objective mapping', 'study checklist creation'], 'how-to', 'Exam candidates', 'Personalised Study Planning', true, 18],
    ['SP-064', 'how-to-avoid-over-relying-on-ai-before-closed-book-exams', 'How to Avoid Over-Relying on AI Before Closed-Book Exams', 'problem-solving', 'avoiding ai dependency studying', ['weaning off hints before exams', 'independent recall'], 'how-to', 'Exam candidates', 'Mylo AI Study Companion', false, 19],
    ['SP-065', 'how-to-use-mylo-during-a-30-minute-revision-check-in', 'How to Use Mylo During a 30-Minute Revision Check-In', 'product-tutorial', '30 minute revision session with mylo', ['quick mylo workflow', 'daily studpal routine'], 'product-educational', 'Secondary-school and university students', 'Mylo AI Study Companion', true, 20],
    ['SP-066', 'how-to-prompt-ai-for-worked-examples-that-build-intuition', 'How to Prompt AI for Worked Examples That Build Intuition', 'how-to', 'worked examples with ai studying', ['faded worked examples ai', 'building problem intuition'], 'how-to', 'Secondary-school and university students', 'Mylo AI Study Companion', false, 21],
    ['SP-067', 'how-to-use-ai-to-review-mistakes-from-your-practice-quizzes', 'How to Use AI to Review Mistakes From Your Practice Quizzes', 'step-by-step', 'reviewing quiz mistakes with ai', ['understanding wrong answers', 'error diagnosis ai'], 'product-educational', 'Exam candidates', 'Interactive Quizzes', true, 22],
    ['SP-068', 'how-to-use-ai-to-prepare-questions-before-professor-office-hours', 'How to Use AI to Prepare Questions Before Professor Office Hours', 'how-to', 'preparing office hours questions with ai', ['clarifying doubts before class', 'academic questions'], 'how-to', 'University students', 'Mylo AI Study Companion', false, 23],
    ['SP-069', 'how-to-create-clearer-study-explanations-by-teaching-mylo-back', 'How to Create Clearer Study Explanations by Teaching Mylo Back', 'product-tutorial', 'teach back study method with mylo', ['active explanation check', 'studpal comprehension'], 'product-educational', 'Secondary-school and university students', 'Mylo AI Study Companion', true, 24],
    ['SP-070', 'how-ai-study-companions-help-reduce-study-overwhelm', 'How AI Study Companions Help Reduce Study Overwhelm', 'why-when', 'reducing study overwhelm with ai', ['calm study guidance', 'breaking down stuck points'], 'product-educational', 'Secondary-school and university students', 'Mylo AI Study Companion', true, 25],
  ]
);

// ============================================================================
// CLUSTER 3: QUIZZES, FLASHCARDS AND ACTIVE RECALL (40 ARTICLES: SP-071 – SP-110)
// ============================================================================
const CLUSTER_3_ACTIVE_RECALL = expandClusterTopics(
  'quizzes-flashcards-and-active-recall',
  'what-is-active-recall-and-how-does-it-improve-learning',
  [
    ['SP-071', 'what-is-active-recall-and-how-does-it-improve-learning', 'What Is Active Recall and How Does It Improve Learning?', 'pillar-guide', 'what is active recall', ['active recall study method', 'retrieval practice'], 'question-answering', 'Secondary-school and university students', 'Interactive Quizzes', false, 1, { isPillar: true, priorityRank: 2 }],
    ['SP-072', 'what-is-spaced-repetition-and-why-does-it-beat-cramming', 'What Is Spaced Repetition and Why Does It Beat Cramming?', 'what-is', 'what is spaced repetition', ['spacing effect', 'forgetting curve'], 'question-answering', 'Secondary-school and university students', 'Spaced Repetition & Flashcards', false, 1, { priorityRank: 5 }],
    ['SP-073', 'how-to-practise-active-recall-and-flashcards-with-studpal', 'How to Practise Active Recall and Flashcards With StudPal', 'product-tutorial', 'how to practise active recall with studpal', ['studpal flashcards tutorial', 'studpal interactive quizzes'], 'product-educational', 'Secondary-school and university students', 'Spaced Repetition & Flashcards', true, 2, { priorityRank: 15 }],
    ['SP-074', 'how-to-write-effective-flashcards-that-actually-teach-you', 'How to Write Effective Flashcards That Actually Teach You', 'how-to', 'how to make effective flashcards', ['good flashcard rules', 'atomic flashcards'], 'how-to', 'Secondary-school and university students', 'Spaced Repetition & Flashcards', false, 3, { priorityRank: 30 }],
    ['SP-075', 'what-is-the-testing-effect-in-cognitive-psychology', 'What Is the Testing Effect in Cognitive Psychology?', 'what-is', 'what is the testing effect', ['roediger karpicke research', 'memory retrieval science'], 'informational', 'University students', 'Interactive Quizzes', false, 4],
    ['SP-076', 'what-is-the-blurting-method-and-how-do-students-use-it', 'What Is the Blurting Method and How Do Students Use It?', 'what-is', 'blurting study method', ['free recall revision', 'blank page recall'], 'question-answering', 'Secondary-school students', 'Structured Notes', false, 4],
    ['SP-077', 'what-is-the-leitner-system-for-flashcard-revision', 'What Is the Leitner System for Flashcard Revision?', 'step-by-step', 'leitner system flashcards', ['flashcard box method', 'manual spaced repetition'], 'how-to', 'Secondary-school and university students', 'Spaced Repetition & Flashcards', false, 5],
    ['SP-078', 'why-rereading-and-highlighting-create-an-illusion-of-competence', 'Why Rereading and Highlighting Create an Illusion of Competence', 'why-when', 'why rereading notes does not work', ['fluency illusion studying', 'passive vs active studying'], 'question-answering', 'Secondary-school and university students', 'Interactive Quizzes', false, 5],
    ['SP-079', 'how-to-use-self-quizzing-after-every-lecture-in-10-minutes', 'How to Use Self-Quizzing After Every Lecture in 10 Minutes', 'step-by-step', 'self quizzing after lectures', ['post lecture recall', '10 minute quiz habit'], 'how-to', 'University students', 'Interactive Quizzes', false, 6],
    ['SP-080', 'how-to-make-conceptual-flashcards-for-science-not-just-definitions', 'How to Make Conceptual Flashcards for Science Not Just Definitions', 'how-to', 'conceptual flashcards for science', ['cause and effect flashcards', 'biology mechanism cards'], 'how-to', 'Secondary-school and university students', 'Spaced Repetition & Flashcards', false, 6],
    ['SP-081', 'how-to-use-cloze-deletion-flashcards-effectively', 'How to Use Cloze Deletion Flashcards Effectively', 'how-to', 'cloze deletion flashcards guide', ['fill in the blank flashcards', 'avoiding pattern recognition'], 'how-to', 'University students', 'Spaced Repetition & Flashcards', false, 7],
    ['SP-082', 'how-to-use-image-and-diagram-flashcards-for-anatomy-and-biology', 'How to Use Image and Diagram Flashcards for Anatomy and Biology', 'how-to', 'diagram flashcards for anatomy and biology', ['visual recall cards', 'labelling diagrams from memory'], 'how-to', 'University students', 'Spaced Repetition & Flashcards', false, 7],
    ['SP-083', 'how-to-use-interactive-quizzes-to-find-weak-topics-fast', 'How to Use Interactive Quizzes to Find Weak Topics Fast', 'product-tutorial', 'diagnostic study quizzes', ['studpal quiz feedback', 'finding revision gaps'], 'product-educational', 'Exam candidates', 'Interactive Quizzes', true, 8],
    ['SP-084', 'how-many-flashcards-should-you-review-per-day', 'How Many Flashcards Should You Review Per Day?', 'why-when', 'how many flashcards per day', ['daily flashcard limit', 'avoiding review overload'], 'question-answering', 'Secondary-school and university students', 'Spaced Repetition & Flashcards', false, 8],
    ['SP-085', 'what-is-interleaved-quizzing-and-how-does-it-sharpen-exam-recall', 'What Is Interleaved Quizzing and How Does It Sharpen Exam Recall?', 'what-is', 'interleaved quizzing studying', ['mixed topic practice tests', 'discrimination learning'], 'informational', 'Exam candidates', 'Interactive Quizzes', false, 9],
    ['SP-086', 'how-to-use-active-recall-for-essay-subjects-like-history-and-literature', 'How to Use Active Recall for Essay Subjects Like History and Literature', 'how-to', 'active recall for essay subjects', ['history recall strategies', 'evidence bank testing'], 'how-to', 'Secondary-school and university students', 'Interactive Quizzes', false, 9],
    ['SP-087', 'how-to-use-active-recall-for-mathematics-and-problem-solving', 'How to Use Active Recall for Mathematics and Problem-Solving', 'how-to', 'active recall for math', ['closed book problem solving', 'formula retrieval'], 'how-to', 'Secondary-school and university students', 'Interactive Quizzes', false, 10],
    ['SP-088', 'how-to-turn-class-notes-into-high-yield-flashcards-without-wasting-hours', 'How to Turn Class Notes Into High-Yield Flashcards Without Wasting Hours', 'step-by-step', 'turning study notes into flashcards', ['efficient flashcard workflow', 'avoiding card bloat'], 'how-to', 'University students', 'Spaced Repetition & Flashcards', true, 10],
    ['SP-089', 'why-pre-testing-before-a-chapter-improves-later-learning', 'Why Pre-Testing Before Reading a Chapter Improves Later Learning', 'why-when', 'pretesting effect studying', ['testing before studying', 'curiosity priming'], 'informational', 'University students', 'Interactive Quizzes', false, 11],
    ['SP-090', 'how-to-use-delayed-recall-instead-of-immediate-re-checking', 'How to Use Delayed Recall Instead of Immediate Re-Checking', 'how-to', 'delayed retrieval practice', ['waiting before self testing', 'durable memory traces'], 'how-to', 'Secondary-school and university students', 'Spaced Repetition & Flashcards', false, 11],
    ['SP-091', 'how-to-handle-overdue-spaced-repetition-flashcards-without-quitting', 'How to Handle Overdue Spaced Repetition Flashcards Without Quitting', 'problem-solving', 'clearing overdue flashcard backlog', ['spaced repetition recovery', 'flashcard consistency'], 'how-to', 'University students', 'Spaced Repetition & Flashcards', false, 12],
    ['SP-092', 'why-immediate-feedback-after-a-wrong-quiz-answer-accelerates-mastery', 'Why Immediate Feedback After a Wrong Quiz Answer Accelerates Mastery', 'why-when', 'corrective feedback in self quizzing', ['learning from quiz errors', 'hypercorrection effect'], 'informational', 'Secondary-school and university students', 'Interactive Quizzes', true, 12],
    ['SP-093', 'how-to-practise-active-recall-with-a-study-partner', 'How to Practise Active Recall With a Study Partner', 'how-to', 'active recall with a study partner', ['peer quizzing rules', 'oral questioning study'], 'how-to', 'Secondary-school and university students', 'Interactive Quizzes', false, 13],
    ['SP-094', 'how-to-use-spoken-recall-to-test-whether-you-truly-understand-a-topic', 'How to Use Spoken Recall to Test Whether You Truly Understand a Topic', 'how-to', 'spoken active recall method', ['explaining aloud studying', 'production effect memory'], 'how-to', 'Secondary-school and university students', 'Mylo AI Study Companion', false, 13],
    ['SP-095', 'how-to-design-multiple-choice-self-tests-that-avoid-easy-guessing', 'How to Design Multiple-Choice Self-Tests That Avoid Easy Guessing', 'how-to', 'effective multiple choice study questions', ['plausible distractors learning', 'deep mcq practice'], 'how-to', 'Exam candidates', 'Interactive Quizzes', false, 14],
    ['SP-096', 'how-to-memorise-foreign-language-vocabulary-with-spaced-flashcards', 'How to Memorise Foreign Language Vocabulary With Spaced Flashcards', 'how-to', 'spaced repetition for language vocabulary', ['context sentence flashcards', 'language retention'], 'how-to', 'Secondary-school and university students', 'Spaced Repetition & Flashcards', false, 14],
    ['SP-097', 'how-to-memorise-formulas-and-equations-through-retrieval-practice', 'How to Memorise Formulas and Equations Through Retrieval Practice', 'how-to', 'how to memorise formulas effectively', ['formula flashcards', 'derivation plus recall'], 'how-to', 'Secondary-school and university students', 'Spaced Repetition & Flashcards', false, 15],
    ['SP-098', 'how-to-prune-and-upgrade-bad-flashcards-that-you-keep-forgetting', 'How to Prune and Upgrade Bad Flashcards That You Keep Forgetting', 'problem-solving', 'fixing leech flashcards', ['rewriting difficult flashcards', 'breaking up dense cards'], 'how-to', 'University students', 'Spaced Repetition & Flashcards', false, 15],
    ['SP-099', 'how-to-use-spaced-repetition-without-flashcards', 'How to Use Spaced Repetition Without Flashcards', 'how-to', 'spaced repetition without flashcards', ['spacing problem sets', 'spaced topic checklists'], 'how-to', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 16],
    ['SP-100', 'what-is-the-forgetting-curve-and-how-can-students-flatten-it', 'What Is the Forgetting Curve and How Can Students Flatten It?', 'what-is', 'ebbinghaus forgetting curve for students', ['memory decay over time', 'review timing'], 'question-answering', 'Secondary-school and university students', 'Spaced Repetition & Flashcards', false, 16],
    ['SP-101', 'how-to-use-confidence-ratings-during-self-testing', 'How to Use Confidence Ratings During Self-Testing', 'how-to', 'confidence weighted self quizzing', ['metacognitive calibration', 'spotting false confidence'], 'how-to', 'University students', 'Study Progress Analytics', false, 17],
    ['SP-102', 'how-to-use-short-daily-quiz-streaks-to-retain-cumulative-courses', 'How to Use Short Daily Quiz Streaks to Retain Cumulative Courses', 'product-tutorial', 'daily quiz routine for students', ['10 minute daily quizzes', 'studpal quiz mastery'], 'product-educational', 'Secondary-school and university students', 'Interactive Quizzes', true, 18],
    ['SP-103', 'when-flashcards-are-the-wrong-study-tool-and-what-to-use-instead', 'When Flashcards Are the Wrong Study Tool—and What to Use Instead', 'why-when', 'when not to use flashcards', ['limitations of flashcards', 'deep synthesis methods'], 'informational', 'University students', 'Structured Notes', false, 19],
    ['SP-104', 'how-to-combine-concept-maps-and-active-recall-for-big-picture-subjects', 'How to Combine Concept Maps and Active Recall for Big-Picture Subjects', 'how-to', 'concept map active recall', ['redrawing maps from memory', 'visual retrieval'], 'how-to', 'Secondary-school and university students', 'Structured Notes', false, 20],
    ['SP-105', 'how-to-build-a-question-bank-across-a-full-semester', 'How to Build a Question Bank Across a Full Semester', 'step-by-step', 'building a personal study question bank', ['semester long self testing', 'cumulative exam prep'], 'how-to', 'University students', 'Interactive Quizzes', false, 21],
    ['SP-106', 'how-to-use-spaced-flashcards-for-medical-and-biology-terminology', 'How to Use Spaced Flashcards for Medical and Biology Terminology', 'how-to', 'spaced flashcards for biology and medicine', ['retaining heavy terminology', 'pre-med flashcard workflow'], 'how-to', 'University students', 'Spaced Repetition & Flashcards', false, 22],
    ['SP-107', 'how-to-use-active-recall-when-studying-from-recorded-video-lectures', 'How to Use Active Recall When Studying From Recorded Video Lectures', 'how-to', 'active recall for video lectures', ['pause and recall method', 'avoiding passive video watching'], 'how-to', 'University students', 'Interactive Quizzes', false, 23],
    ['SP-108', 'what-is-desirable-difficulty-and-why-easy-studying-fades-fast', 'What Is Desirable Difficulty and Why Easy Studying Fades Fast?', 'what-is', 'desirable difficulty in studying', ['robert bjork memory research', 'productive study struggle'], 'informational', 'University students', 'Interactive Quizzes', false, 24],
    ['SP-109', 'how-to-use-flashcards-for-better-revision-with-studpal', 'How to Use Flashcards for Better Revision With StudPal', 'product-tutorial', 'studpal flashcard revision guide', ['studpal spaced repetition workflow', 'organising decks'], 'product-educational', 'Secondary-school and university students', 'Spaced Repetition & Flashcards', true, 24],
    ['SP-110', 'how-to-measure-whether-your-active-recall-sessions-are-actually-working', 'How to Measure Whether Your Active Recall Sessions Are Actually Working', 'how-to', 'measuring active recall effectiveness', ['tracking quiz mastery', 'evaluating retention'], 'product-educational', 'Exam candidates', 'Study Progress Analytics', true, 25],
  ]
);

// ============================================================================
// CLUSTER 4: EXAM PREPARATION AND REVISION (40 ARTICLES: SP-111 – SP-150)
// ============================================================================
const CLUSTER_4_EXAM_PREP = expandClusterTopics(
  'exam-preparation-and-revision',
  'how-to-prepare-for-exams-without-last-minute-panic',
  [
    ['SP-111', 'how-to-prepare-for-exams-without-last-minute-panic', 'How to Prepare for Exams Without Last-Minute Panic', 'pillar-guide', 'how to prepare for exams effectively', ['exam revision strategy', '4 week exam plan'], 'how-to', 'Exam candidates', 'Study Schedule & Timetables', false, 1, { isPillar: true, priorityRank: 4 }],
    ['SP-112', 'how-to-use-past-exam-papers-to-boost-your-grades', 'How to Use Past Exam Papers to Boost Your Grades', 'step-by-step', 'how to use past exam papers', ['mark scheme analysis', 'past paper strategy'], 'how-to', 'Exam candidates', 'Interactive Quizzes', false, 4],
    ['SP-113', 'how-far-in-advance-should-you-start-studying-for-an-exam', 'How Far in Advance Should You Start Studying for an Exam?', 'why-when', 'when to start studying for exams', ['exam countdown timeline', 'how many weeks before finals'], 'question-answering', 'Exam candidates', 'Personalised Study Planning', false, 4],
    ['SP-114', 'how-to-revise-effectively-when-you-only-have-one-week-left', 'How to Revise Effectively When You Only Have One Week Left', 'problem-solving', 'how to study for an exam in one week', ['7 day exam plan', 'high yield triage'], 'how-to', 'Exam candidates', 'Study Schedule & Timetables', false, 5],
    ['SP-115', 'how-to-study-for-multiple-choice-exams-with-precision', 'How to Study for Multiple-Choice Exams With Precision', 'how-to', 'how to study for multiple choice exams', ['mcq exam tips', 'avoiding distractor traps'], 'how-to', 'Exam candidates', 'Interactive Quizzes', false, 5],
    ['SP-116', 'how-to-prepare-for-timed-essay-exams-effectively', 'How to Prepare for Timed Essay Exams Effectively', 'how-to', 'how to prepare for essay exams', ['essay exam revision', 'timed outline drills'], 'how-to', 'Exam candidates', 'Structured Notes', false, 6],
    ['SP-117', 'how-to-study-for-an-open-book-exam-without-running-out-of-time', 'How to Study for an Open-Book Exam Without Running Out of Time', 'how-to', 'how to study for an open book exam', ['open book indexing', 'application questions'], 'how-to', 'University students', 'Structured Notes', false, 6],
    ['SP-118', 'what-to-do-the-night-before-and-morning-of-an-exam', 'What to Do the Night Before and Morning of an Exam', 'student-resource', 'what to do the night before an exam', ['exam morning checklist', 'sleep before exams'], 'question-answering', 'Exam candidates', 'Study Schedule & Timetables', false, 7],
    ['SP-119', 'how-to-manage-exam-anxiety-before-and-during-a-test', 'How to Manage Exam Anxiety Before and During a Test', 'problem-solving', 'how to manage exam anxiety', ['test anxiety techniques', 'calm exam performance'], 'how-to', 'Exam candidates', 'Interactive Quizzes', false, 7],
    ['SP-120', 'how-to-build-an-exam-error-log-that-stops-repeat-mistakes', 'How to Build an Exam Error Log That Stops Repeat Mistakes', 'step-by-step', 'exam error log template', ['mistake notebook revision', 'eliminating recurring errors'], 'how-to', 'Exam candidates', 'Study Progress Analytics', false, 8],
    ['SP-121', 'how-to-handle-back-to-back-exams-in-the-same-week', 'How to Handle Back-to-Back Exams in the Same Week', 'problem-solving', 'how to study for back to back exams', ['multiple exams one week', 'staggered revision'], 'how-to', 'Exam candidates', 'Personalised Study Planning', false, 8],
    ['SP-122', 'how-to-revise-for-cumulative-final-exams-covering-an-entire-year', 'How to Revise for Cumulative Final Exams Covering an Entire Year', 'comprehensive-guide', 'how to study for cumulative final exams', ['full year exam revision', 'relearning early units'], 'how-to', 'University students', 'Spaced Repetition & Flashcards', false, 9],
    ['SP-123', 'how-to-audit-your-syllabus-using-a-red-amber-green-system', 'How to Audit Your Syllabus Using a Red–Amber–Green System', 'step-by-step', 'syllabus audit red amber green', ['exam topic checklist', 'prioritising weak topics'], 'how-to', 'Exam candidates', 'Study Progress Analytics', false, 9],
    ['SP-124', 'how-to-create-a-one-page-revision-summary-sheet', 'How to Create a One-Page Revision Summary Sheet', 'how-to', 'how to make a one page revision sheet', ['condensing chapters', 'high yield summary'], 'how-to', 'Secondary-school and university students', 'Structured Notes', false, 10],
    ['SP-125', 'how-to-pace-yourself-during-a-timed-exam-without-leaving-blanks', 'How to Pace Yourself During a Timed Exam Without Leaving Blanks', 'how-to', 'time management during an exam', ['minutes per mark pacing', 'two pass exam method'], 'how-to', 'Exam candidates', 'Interactive Quizzes', false, 10],
    ['SP-126', 'how-to-prepare-for-oral-exams-and-viva-presentations', 'How to Prepare for Oral Exams and Viva Presentations', 'how-to', 'how to prepare for an oral exam', ['viva exam practice', 'spoken exam preparation'], 'how-to', 'University students', 'Mylo AI Study Companion', false, 11],
    ['SP-127', 'how-to-review-a-graded-exam-so-you-improve-next-time', 'How to Review a Graded Exam So You Improve Next Time', 'step-by-step', 'how to do an exam post mortem', ['analysing returned tests', 'improving after low marks'], 'how-to', 'Secondary-school and university students', 'Study Progress Analytics', false, 11],
    ['SP-128', 'how-to-study-for-practical-lab-and-skills-based-exams', 'How to Study for Practical, Lab, and Skills-Based Exams', 'how-to', 'how to study for lab practical exams', ['procedural exam prep', 'mock lab stations'], 'how-to', 'University students', 'Spaced Repetition & Flashcards', false, 12],
    ['SP-129', 'how-to-run-a-productive-exam-revision-study-group', 'How to Run a Productive Exam Revision Study Group', 'how-to', 'how to run an effective study group', ['group exam revision', 'peer teaching sessions'], 'how-to', 'Secondary-school and university students', 'Interactive Quizzes', false, 12],
    ['SP-130', 'why-pulling-an-all-nighter-before-an-exam-usually-backfires', 'Why Pulling an All-Nighter Before an Exam Usually Backfires', 'why-when', 'do all nighters work before exams', ['sleep deprivation exam memory', 'cramming vs sleep'], 'question-answering', 'Exam candidates', 'Study Schedule & Timetables', false, 13],
    ['SP-131', 'how-to-prepare-for-gcse-and-a-level-style-secondary-exams', 'How to Prepare for GCSE and A-Level Style Secondary Exams', 'comprehensive-guide', 'secondary school exam revision plan', ['gcse a level study strategy', 'multi subject secondary exams'], 'how-to', 'Secondary-school students', 'Personalised Study Planning', true, 13],
    ['SP-132', 'how-to-prepare-for-university-midterms-while-keeping-up-with-lectures', 'How to Prepare for University Midterms While Keeping Up With Lectures', 'how-to', 'studying for midterms during term', ['midterm revision balance', 'ongoing coursework'], 'how-to', 'University students', 'Study Schedule & Timetables', false, 14],
    ['SP-133', 'how-to-decode-exam-command-words-like-evaluate-compare-and-discuss', 'How to Decode Exam Command Words Like Evaluate, Compare, and Discuss', 'student-resource', 'exam command words explained', ['answering exam prompts accurately', 'mark scheme verbs'], 'informational', 'Secondary-school and university students', 'Structured Notes', false, 14],
    ['SP-134', 'how-to-simulate-real-exam-conditions-at-home', 'How to Simulate Real Exam Conditions at Home', 'step-by-step', 'how to take a mock exam at home', ['timed practice environment', 'exam stamina'], 'how-to', 'Exam candidates', 'Interactive Quizzes', false, 15],
    ['SP-135', 'how-to-revise-a-difficult-subject-you-have-been-avoiding', 'How to Revise a Difficult Subject You Have Been Avoiding', 'problem-solving', 'how to revise a difficult subject', ['tackling weak subjects', 'rebuilding confidence'], 'how-to', 'Secondary-school and university students', 'Mylo AI Study Companion', true, 15],
    ['SP-136', 'how-to-structure-a-two-week-revision-plan-before-mock-exams', 'How to Structure a Two-Week Revision Plan Before Mock Exams', 'step-by-step', 'two week mock exam revision plan', ['mock exam schedule', 'diagnostic mocks'], 'how-to', 'Secondary-school students', 'Study Schedule & Timetables', false, 16],
    ['SP-137', 'how-to-use-mark-schemes-without-tricking-yourself-into-overconfidence', 'How to Use Mark Schemes Without Tricking Yourself Into Overconfidence', 'how-to', 'how to grade your own past papers', ['strict self marking', 'avoiding generous scoring'], 'how-to', 'Exam candidates', 'Interactive Quizzes', false, 17],
    ['SP-138', 'how-to-study-for-short-answer-and-structured-problem-exams', 'How to Study for Short-Answer and Structured Problem Exams', 'how-to', 'short answer exam preparation', ['concise exam writing', 'showing full workings'], 'how-to', 'Exam candidates', 'Interactive Quizzes', false, 18],
    ['SP-139', 'how-to-memorise-case-studies-and-examples-for-exam-essays', 'How to Memorise Case Studies and Examples for Exam Essays', 'how-to', 'memorising case studies for exams', ['multi purpose examples', 'geography and law revision'], 'how-to', 'Secondary-school and university students', 'Spaced Repetition & Flashcards', false, 19],
    ['SP-140', 'how-to-recover-focus-mid-exam-if-you-go-blank-on-a-question', 'How to Recover Focus Mid-Exam If You Go Blank on a Question', 'problem-solving', 'what to do when you blank out in an exam', ['mid exam reset', 'retrieval cues under pressure'], 'how-to', 'Exam candidates', 'Interactive Quizzes', false, 20],
    ['SP-141', 'how-to-plan-revision-across-six-or-more-exam-subjects', 'How to Plan Revision Across Six or More Exam Subjects', 'how-to', 'revising for 6 or more exams', ['high subject load revision', 'priority rotation'], 'how-to', 'Secondary-school students', 'Personalised Study Planning', true, 20],
    ['SP-142', 'how-to-check-your-exam-paper-effectively-in-the-final-10-minutes', 'How to Check Your Exam Paper Effectively in the Final 10 Minutes', 'student-resource', 'how to check answers in an exam', ['catching careless exam errors', 'final review checklist'], 'how-to', 'Exam candidates', 'Study Progress Analytics', false, 21],
    ['SP-143', 'how-to-revise-for-take-home-and-24-hour-online-exams', 'How to Revise for Take-Home and 24-Hour Online Exams', 'how-to', 'preparing for take home exams', ['24 hour exam pacing', 'structured notes lookup'], 'how-to', 'University students', 'Structured Notes', false, 21],
    ['SP-144', 'how-to-turn-mock-exam-results-into-a-targeted-final-revision-plan', 'How to Turn Mock Exam Results Into a Targeted Final Revision Plan', 'step-by-step', 'using mock exam results to revise', ['diagnostic mock review', 'closing mark gaps'], 'how-to', 'Secondary-school students', 'Study Progress Analytics', true, 22],
    ['SP-145', 'how-to-avoid-revision-burnout-during-a-month-long-exam-period', 'How to Avoid Revision Burnout During a Month-Long Exam Period', 'problem-solving', 'avoiding burnout during exam month', ['pacing long exam seasons', 'sustainable exam stamina'], 'how-to', 'Exam candidates', 'Study Schedule & Timetables', false, 22],
    ['SP-146', 'how-to-study-for-standardised-aptitude-and-entrance-tests', 'How to Study for Standardised Aptitude and Entrance Tests', 'comprehensive-guide', 'how to study for standardised entrance exams', ['timed reasoning drills', 'question pattern analysis'], 'how-to', 'Exam candidates', 'Interactive Quizzes', false, 23],
    ['SP-147', 'how-to-rehearse-formula-sheets-and-data-booklets-before-exam-day', 'How to Rehearse Formula Sheets and Data Booklets Before Exam Day', 'how-to', 'using exam formula sheets effectively', ['data booklet familiarity', 'stem exam prep'], 'how-to', 'Secondary-school and university students', 'Structured Notes', false, 23],
    ['SP-148', 'how-to-tell-when-you-are-actually-ready-for-an-exam', 'How to Tell When You Are Actually Ready for an Exam', 'why-when', 'how to know if you are ready for an exam', ['objective exam readiness', 'timed recall benchmarks'], 'question-answering', 'Exam candidates', 'Study Progress Analytics', true, 24],
    ['SP-149', 'how-to-revise-for-resit-or-retake-exams-with-a-different-strategy', 'How to Revise for Resit or Retake Exams With a Different Strategy', 'problem-solving', 'how to study for a retake exam', ['fixing previous exam strategy', 'resit revision plan'], 'how-to', 'University students', 'Personalised Study Planning', false, 24],
    ['SP-150', 'how-to-build-a-calm-post-exam-reset-between-papers', 'How to Build a Calm Post-Exam Reset Between Papers', 'student-resource', 'recovering between exams', ['avoiding post exam rumination', 'resetting for next paper'], 'how-to', 'Exam candidates', 'Study Schedule & Timetables', false, 25],
  ]
);

// ============================================================================
// CLUSTER 5: PRODUCTIVITY, FOCUS AND PROCRASTINATION (35 ARTICLES: SP-151 – SP-185)
// ============================================================================
const CLUSTER_5_PRODUCTIVITY_FOCUS = expandClusterTopics(
  'productivity-focus-and-procrastination',
  'how-to-improve-concentration-while-studying',
  [
    ['SP-151', 'how-to-improve-concentration-while-studying', 'How to Improve Concentration While Studying', 'pillar-guide', 'how to improve concentration while studying', ['stay focused while studying', 'reduce study distractions'], 'how-to', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 1, { isPillar: true, priorityRank: 6 }],
    ['SP-152', 'how-to-stop-procrastinating-when-studying', 'How to Stop Procrastinating When Studying', 'problem-solving', 'how to stop procrastinating when studying', ['overcome study procrastination', '5 minute start rule'], 'how-to', 'Secondary-school and university students', 'Personalised Study Planning', false, 1, { priorityRank: 7 }],
    ['SP-153', 'what-is-the-pomodoro-technique-and-how-does-it-work-for-studying', 'What Is the Pomodoro Technique and How Does It Work for Studying?', 'what-is', 'how does the pomodoro technique work', ['pomodoro technique studying', '25 minute study timer'], 'question-answering', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 2, { priorityRank: 20 }],
    ['SP-154', 'how-smartphone-notifications-disrupt-deep-study-and-how-to-stop-them', 'How Smartphone Notifications Disrupt Deep Study and How to Stop Them', 'problem-solving', 'how to stop phone distractions while studying', ['phone cognitive load', 'digital focus habits'], 'how-to', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 4],
    ['SP-155', 'how-to-avoid-multitasking-and-attention-residue-while-studying', 'How to Avoid Multitasking and Attention Residue While Studying', 'why-when', 'attention residue studying', ['why multitasking hurts studying', 'single task studying'], 'informational', 'University students', 'Study Schedule & Timetables', false, 5],
    ['SP-156', 'does-listening-to-music-help-or-hurt-studying', 'Does Listening to Music Help or Hurt Studying?', 'why-when', 'does music help you study research', ['instrumental vs lyrics studying', 'background sound focus'], 'question-answering', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 5],
    ['SP-157', 'how-to-build-a-consistent-daily-study-habit-that-sticks', 'How to Build a Consistent Daily Study Habit That Sticks', 'step-by-step', 'how to build a daily study habit', ['study consistency routine', 'habit cues for students'], 'how-to', 'Secondary-school and university students', 'Study Progress Analytics', false, 6],
    ['SP-158', 'how-to-stay-motivated-to-study-when-a-subject-feels-boring', 'How to Stay Motivated to Study When a Subject Feels Boring', 'problem-solving', 'how to study a boring subject', ['low motivation studying', 'active study challenges'], 'how-to', 'Secondary-school and university students', 'Interactive Quizzes', false, 6],
    ['SP-159', 'how-to-recover-mental-energy-during-study-breaks', 'How to Recover Mental Energy During Study Breaks', 'student-resource', 'best things to do during study breaks', ['restorative breaks', 'avoiding social media breaks'], 'informational', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 7],
    ['SP-160', 'how-to-design-a-distraction-free-desk-and-study-space', 'How to Design a Distraction-Free Desk and Study Space', 'student-resource', 'how to set up a study desk for focus', ['minimalist study space', 'environmental focus cues'], 'how-to', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 7],
    ['SP-161', 'how-to-overcome-perfectionism-that-slows-down-your-studying', 'How to Overcome Perfectionism That Slows Down Your Studying', 'problem-solving', 'academic perfectionism studying', ['neat notes trap', 'progress over perfection'], 'how-to', 'University students', 'Structured Notes', false, 8],
    ['SP-162', 'how-to-study-effectively-in-a-noisy-house-or-shared-dorm', 'How to Study Effectively in a Noisy House or Shared Dorm', 'problem-solving', 'how to study in a noisy environment', ['dorm room concentration', 'library anchor sessions'], 'how-to', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 8],
    ['SP-163', 'how-to-beat-afternoon-slumps-and-study-fatigue-naturally', 'How to Beat Afternoon Slumps and Study Fatigue Naturally', 'problem-solving', 'how to stay awake while studying', ['afternoon study energy', 'preventing study drowsiness'], 'how-to', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 9],
    ['SP-164', 'what-is-deep-work-for-students-and-how-do-you-schedule-it', 'What Is Deep Work for Students and How Do You Schedule It?', 'what-is', 'deep work for students', ['distraction free study blocks', 'cognitively demanding study'], 'informational', 'University students', 'Study Schedule & Timetables', false, 10],
    ['SP-165', 'how-to-use-a-2-minute-pre-study-ritual-to-enter-focus-faster', 'How to Use a 2-Minute Pre-Study Ritual to Enter Focus Faster', 'step-by-step', 'pre study focus ritual', ['starting study sessions faster', 'cue based focus'], 'how-to', 'Secondary-school and university students', 'Personalised Study Planning', false, 11],
    ['SP-166', 'how-to-stop-productive-procrastination-like-endless-reorganising', 'How to Stop Productive Procrastination Like Endless Reorganising', 'problem-solving', 'what is productive procrastination studying', ['fake studying traps', 'moving to real output'], 'how-to', 'University students', 'Interactive Quizzes', false, 12],
    ['SP-167', '25-minute-vs-50-minute-study-blocks-which-focus-interval-fits-you', '25-Minute vs 50-Minute Study Blocks: Which Focus Interval Fits You?', 'comparison', '25 vs 50 minute study blocks', ['optimal study session length', 'pomodoro vs deep block'], 'comparative', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 13],
    ['SP-168', 'how-to-stop-tab-hopping-when-studying-on-a-laptop', 'How to Stop Tab-Hopping When Studying on a Laptop', 'problem-solving', 'how to focus when studying on a laptop', ['single window study setup', 'browser distraction control'], 'how-to', 'University students', 'Structured Notes', false, 14],
    ['SP-169', 'how-to-use-body-doubling-and-silent-study-sessions-for-accountability', 'How to Use Body Doubling and Silent Study Sessions for Accountability', 'how-to', 'body doubling for studying', ['library accountability sessions', 'quiet co-studying'], 'how-to', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 15],
    ['SP-170', 'why-decision-fatigue-makes-students-avoid-starting-homework', 'Why Decision Fatigue Makes Students Avoid Starting Homework', 'why-when', 'decision fatigue studying', ['pre deciding study tasks', 'lowering starting friction'], 'informational', 'Secondary-school and university students', 'Personalised Study Planning', true, 16],
    ['SP-171', 'how-to-study-consistently-even-when-you-feel-low-energy', 'How to Study Consistently Even When You Feel Low Energy', 'problem-solving', 'how to study when tired or unmotivated', ['minimum viable study session', 'low energy review tasks'], 'how-to', 'Secondary-school and university students', 'Spaced Repetition & Flashcards', false, 17],
    ['SP-172', 'how-to-break-the-cycle-of-last-minute-deadline-panic', 'How to Break the Cycle of Last-Minute Deadline Panic', 'problem-solving', 'how to stop cramming at the last minute', ['chronic last minute studying', 'early milestone habits'], 'how-to', 'University students', 'Personalised Study Planning', false, 18],
    ['SP-173', 'how-to-use-a-distraction-pad-to-quiet-racing-thoughts-while-studying', 'How to Use a Distraction Pad to Quiet Racing Thoughts While Studying', 'step-by-step', 'distraction pad study technique', ['parking intrusive thoughts', 'maintaining study flow'], 'how-to', 'Secondary-school and university students', 'Structured Notes', false, 19],
    ['SP-174', 'how-to-restart-your-study-momentum-after-a-week-off', 'How to Restart Your Study Momentum After a Week Off', 'problem-solving', 'getting back into studying after a break', ['post holiday study restart', 'rebuilding focus'], 'how-to', 'Secondary-school and university students', 'Personalised Study Planning', false, 19],
    ['SP-175', 'how-sleep-quality-shapes-daytime-focus-and-working-memory', 'How Sleep Quality Shapes Daytime Focus and Working Memory', 'why-when', 'how sleep affects study focus', ['sleep and attention span', 'memory consolidation sleep'], 'question-answering', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 20],
    ['SP-176', 'how-short-walks-and-movement-improve-study-alertness', 'How Short Walks and Movement Improve Study Alertness', 'why-when', 'exercise and study concentration', ['active study breaks', 'physical reset studying'], 'informational', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 20],
    ['SP-177', 'how-to-keep-long-reading-sessions-from-putting-you-to-sleep', 'How to Keep Long Reading Sessions From Putting You to Sleep', 'problem-solving', 'how not to fall asleep while reading textbooks', ['active reading posture', 'engaging dense chapters'], 'how-to', 'University students', 'Structured Notes', false, 21],
    ['SP-178', 'how-to-finish-what-you-start-closing-open-study-loops', 'How to Finish What You Start: Closing Open Study Loops', 'how-to', 'finishing study tasks completely', ['zeigarnik effect studying', 'end of session wrap up'], 'how-to', 'University students', 'Study Progress Analytics', false, 21],
    ['SP-179', 'how-to-set-healthy-boundaries-with-friends-and-group-chats-before-exams', 'How to Set Healthy Boundaries With Friends and Group Chats Before Exams', 'student-resource', 'managing social distractions during exams', ['muting group chats', 'communicating study hours'], 'how-to', 'Secondary-school and university students', 'Study Schedule & Timetables', false, 22],
    ['SP-180', 'why-switching-between-six-study-apps-drains-your-focus', 'Why Switching Between Six Study Apps Drains Your Focus', 'why-when', 'app switching distraction studying', ['consolidating study tools', 'focused workspace'], 'product-educational', 'University students', 'Personalised Study Planning', true, 22],
    ['SP-181', 'how-to-use-implementation-intentions-to-follow-through-on-study-plans', 'How to Use Implementation Intentions to Follow Through on Study Plans', 'step-by-step', 'implementation intentions studying', ['if then study plans', 'gollwitzer planning strategy'], 'how-to', 'University students', 'Personalised Study Planning', false, 23],
    ['SP-182', 'how-to-manage-caffeine-and-hydration-during-long-study-days', 'How to Manage Caffeine and Hydration During Long Study Days', 'student-resource', 'caffeine timing for studying', ['avoiding caffeine crashes', 'protecting student sleep'], 'informational', 'University students', 'Study Schedule & Timetables', false, 23],
    ['SP-183', 'how-to-tackle-your-hardest-study-task-first-without-dread', 'How to Tackle Your Hardest Study Task First Without Dread', 'how-to', 'tackling hardest study task first', ['high energy priority block', 'breaking resistance'], 'how-to', 'Secondary-school and university students', 'Personalised Study Planning', false, 24],
    ['SP-184', 'how-to-track-focus-patterns-to-discover-your-best-study-hours', 'How to Track Focus Patterns to Discover Your Best Study Hours', 'how-to', 'finding your peak focus hours', ['study energy audit', 'matching tasks to alertness'], 'product-educational', 'University students', 'Study Progress Analytics', true, 24],
    ['SP-185', 'how-studpal-helps-students-stay-consistent-without-distraction', 'How StudPal Helps Students Stay Consistent Without Distraction', 'product-tutorial', 'staying consistent with studpal', ['studpal daily routine', 'focused study habits'], 'product-educational', 'Secondary-school and university students', 'Study Progress Analytics', true, 25],
  ]
);

export const BLOG_ROADMAP_PART_1: readonly ArticleEditorialBrief[] = [
  ...CLUSTER_1_STUDY_PLANNING,
  ...CLUSTER_2_AI_MYLO,
  ...CLUSTER_3_ACTIVE_RECALL,
  ...CLUSTER_4_EXAM_PREP,
  ...CLUSTER_5_PRODUCTIVITY_FOCUS,
];
