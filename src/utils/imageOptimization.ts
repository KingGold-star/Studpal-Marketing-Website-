export interface OptimizedImageVariant {
  src: string;
  width: number;
}

export interface OptimizedImageEntry {
  webpVariants: readonly OptimizedImageVariant[];
  defaultSizes: string;
}

/**
 * Central mapping of StudPal's official PNG/JPG assets to their pre-generated
 * responsive WebP variants under /assets/opt/.
 *
 * Original PNG/JPG paths remain preserved as <img src> fallbacks, Open Graph
 * social images, and structured-data references.
 */
export const OPTIMIZED_IMAGE_MANIFEST: Record<string, OptimizedImageEntry> = {
  '/assets/aistudio/ad16980a-6b93-4419-944f-6ad89c4b2e62__1__b7504a42.png': {
    webpVariants: [
      { src: '/assets/opt/hero-showcase-480.webp', width: 480 },
      { src: '/assets/opt/hero-showcase-768.webp', width: 768 },
      { src: '/assets/opt/hero-showcase-1160.webp', width: 1160 },
      { src: '/assets/opt/hero-showcase-1213.webp', width: 1213 },
    ],
    defaultSizes: '(max-width: 640px) 96vw, (max-width: 1024px) 580px, 690px',
  },
  '/assets/aistudio/Graduation_Star_Mascot_Thumbs_Up-removebg-preview_fc4f3983.png': {
    webpVariants: [
      { src: '/assets/opt/mylo-mascot-160.webp', width: 160 },
      { src: '/assets/opt/mylo-mascot-320.webp', width: 320 },
      { src: '/assets/opt/mylo-mascot-500.webp', width: 500 },
    ],
    defaultSizes: '(max-width: 640px) 160px, 210px',
  },
  '/assets/aistudio/image_6b00e60e.png': {
    webpVariants: [{ src: '/assets/opt/screen-dashboard-252.webp', width: 252 }],
    defaultSizes: '272px',
  },
  '/assets/aistudio/image_722afce9.png': {
    webpVariants: [{ src: '/assets/opt/screen-ai-coach-257.webp', width: 257 }],
    defaultSizes: '260px',
  },
  '/assets/aistudio/image_5731ce64.png': {
    webpVariants: [{ src: '/assets/opt/screen-schedule-254.webp', width: 254 }],
    defaultSizes: '268px',
  },
  '/assets/aistudio/image_2e62eb62.png': {
    webpVariants: [{ src: '/assets/opt/screen-quiz-252.webp', width: 252 }],
    defaultSizes: '268px',
  },
  '/assets/aistudio/image_82c698b5.png': {
    webpVariants: [{ src: '/assets/opt/screen-quiz-feedback-284.webp', width: 284 }],
    defaultSizes: '284px',
  },
  '/assets/blog/active-recall.jpg': {
    webpVariants: [
      { src: '/assets/opt/blog-active-recall-480.webp', width: 480 },
      { src: '/assets/opt/blog-active-recall-800.webp', width: 800 },
      { src: '/assets/opt/blog-active-recall-1200.webp', width: 1200 },
    ],
    defaultSizes: '(max-width: 768px) 94vw, 740px',
  },
  '/assets/blog/ai-modern-learning.jpg': {
    webpVariants: [
      { src: '/assets/opt/blog-ai-modern-learning-480.webp', width: 480 },
      { src: '/assets/opt/blog-ai-modern-learning-800.webp', width: 800 },
      { src: '/assets/opt/blog-ai-modern-learning-1200.webp', width: 1200 },
    ],
    defaultSizes: '(max-width: 768px) 94vw, 740px',
  },
  '/assets/blog/exam-preparation.jpg': {
    webpVariants: [
      { src: '/assets/opt/blog-exam-preparation-480.webp', width: 480 },
      { src: '/assets/opt/blog-exam-preparation-800.webp', width: 800 },
      { src: '/assets/opt/blog-exam-preparation-1200.webp', width: 1200 },
    ],
    defaultSizes: '(max-width: 768px) 94vw, 740px',
  },
  '/assets/blog/focus-concentration.jpg': {
    webpVariants: [
      { src: '/assets/opt/blog-focus-concentration-480.webp', width: 480 },
      { src: '/assets/opt/blog-focus-concentration-800.webp', width: 800 },
      { src: '/assets/opt/blog-focus-concentration-1200.webp', width: 1200 },
    ],
    defaultSizes: '(max-width: 768px) 94vw, 740px',
  },
  '/assets/blog/spaced-repetition.jpg': {
    webpVariants: [
      { src: '/assets/opt/blog-spaced-repetition-480.webp', width: 480 },
      { src: '/assets/opt/blog-spaced-repetition-800.webp', width: 800 },
      { src: '/assets/opt/blog-spaced-repetition-1200.webp', width: 1200 },
    ],
    defaultSizes: '(max-width: 768px) 94vw, 740px',
  },
  '/assets/blog/study-timetable.jpg': {
    webpVariants: [
      { src: '/assets/opt/blog-study-timetable-480.webp', width: 480 },
      { src: '/assets/opt/blog-study-timetable-800.webp', width: 800 },
      { src: '/assets/opt/blog-study-timetable-1200.webp', width: 1200 },
    ],
    defaultSizes: '(max-width: 768px) 94vw, 740px',
  },
};

export function getOptimizedWebpSrcSet(src: string): string | null {
  const entry = OPTIMIZED_IMAGE_MANIFEST[src];
  if (!entry || entry.webpVariants.length === 0) return null;
  if (entry.webpVariants.length === 1) {
    return entry.webpVariants[0].src;
  }
  return entry.webpVariants.map((variant) => `${variant.src} ${variant.width}w`).join(', ');
}

export function getOptimizedDefaultSizes(src: string): string | undefined {
  return OPTIMIZED_IMAGE_MANIFEST[src]?.defaultSizes;
}
