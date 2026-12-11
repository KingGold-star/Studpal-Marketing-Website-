import { ArticleEditorialBrief } from './blogTypes';
import { BLOG_ROADMAP_PART_1 } from './blogRoadmapPart1';
import { BLOG_ROADMAP_PART_2 } from './blogRoadmapPart2';

/**
 * Complete 300-topic SEO editorial roadmap across all 10 StudPal clusters:
 *   1. Study Planning and Timetables: 35
 *   2. AI Study Assistance and Mylo: 35
 *   3. Quizzes, Flashcards and Active Recall: 40
 *   4. Exam Preparation and Revision: 40
 *   5. Productivity, Focus and Procrastination: 35
 *   6. Notes and Learning Techniques: 30
 *   7. Subject-Specific Learning and Problem-Solving: 25
 *   8. Student Life and Academic Success: 25
 *   9. StudPal Product Guides and Tutorials: 20
 *  10. Educational Tools and Comparisons: 15
 * Total = 300 distinct, non-cannibalising search-intent topics.
 */
export const BLOG_TOPICS_300: readonly ArticleEditorialBrief[] = [
  ...BLOG_ROADMAP_PART_1,
  ...BLOG_ROADMAP_PART_2,
];

/**
 * First 30 prioritised topics for production across Batch 1 (10 live),
 * Batch 2 (12 live), and Batch 3 (8 next-up queued priorities).
 */
export const TOP_30_PRIORITY_TOPICS: readonly ArticleEditorialBrief[] = BLOG_TOPICS_300
  .filter((topic) => typeof topic.priorityRank === 'number')
  .sort((a, b) => (a.priorityRank || 999) - (b.priorityRank || 999));

export function getEditorialBriefBySlug(slug: string): ArticleEditorialBrief {
  const brief = BLOG_TOPICS_300.find((item) => item.slug === slug);
  if (!brief) {
    throw new Error(`Missing editorial brief for slug: ${slug}`);
  }
  return brief;
}
