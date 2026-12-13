import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BLOG_DIRECTORY_HEADER,
  TOPIC_CLUSTERS,
  getPublishedArticles,
} from '../config/blogData';
import { appDownloads, OFFICIAL_ASSETS, resolveAndroidDownloadState } from '../config/site';
import { DownloadCtaGroup } from '../components/ui/DownloadCtaGroup';
import { OptimizedPicture } from '../components/ui/OptimizedPicture';
import { Reveal } from '../components/ui/Reveal';
import { usePageSeo } from '../utils/seo';
import { trackBlogCtaClick, trackBlogNavigationClick } from '../analytics/events';
import { useScrollDepthTracking } from '../analytics/pageTracking';
import { mergeBlogTopics, mergePublishedArticles } from '../firebase/blogAdapter';
import type { FirestoreBlogCategory, FirestoreBlogPost } from '../firebase/types';

export interface BlogProps {
  onOpenGetApp?: (source: string) => void;
}

export function Blog(_props: BlogProps) {
  usePageSeo('blog');
  useScrollDepthTracking({ contentType: 'marketing_page', routeKey: '/blog' });

  const [firestorePosts, setFirestorePosts] = useState<FirestoreBlogPost[]>([]);
  const [firestoreCategories, setFirestoreCategories] = useState<FirestoreBlogCategory[]>([]);

  useEffect(() => {
    let cancelled = false;
    void import('../firebase/publicServices')
      .then(async ({ fetchPublicPublishedBlogs, fetchPublicCategories }) => {
        const [posts, categories] = await Promise.all([
          fetchPublicPublishedBlogs(200),
          fetchPublicCategories(),
        ]);
        if (cancelled) return;
        setFirestorePosts(posts);
        setFirestoreCategories(categories);
      })
      .catch(() => {
        // Fallback silently to static published editorial articles
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const publishedArticles = useMemo(
    () => mergePublishedArticles(firestorePosts, getPublishedArticles()),
    [firestorePosts]
  );
  const topics = useMemo(
    () => mergeBlogTopics(firestoreCategories, TOPIC_CLUSTERS),
    [firestoreCategories]
  );
  const androidResolved = resolveAndroidDownloadState();

  return (
    <main className="bg-[#FFFFFF]">
      <div className="mx-auto w-full max-w-3xl px-5 sm:px-8 pt-16 pb-24 sm:pt-24 sm:pb-32">
        {/* MINIMALIST EDITORIAL DIRECTORY HEADER */}
        <header className="pb-8 sm:pb-10 studpal-hero-settle">
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#0B0B0F] leading-[1.06]">
            {BLOG_DIRECTORY_HEADER.heading}
          </h1>
          <p className="mt-4 studpal-lead text-base sm:text-[17px] max-w-[46ch]">
            {BLOG_DIRECTORY_HEADER.supportingText}
          </p>
        </header>

        {/* CRAWLABLE TOPIC CLUSTER NAVIGATION */}
        <section aria-labelledby="blog-topics-heading" className="pb-10 sm:pb-12">
          <h2
            id="blog-topics-heading"
            className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8F95A5] mb-3.5"
          >
            Browse by Topic
          </h2>
          <nav
            aria-label="Study guide topics"
            className="flex flex-wrap gap-x-5 gap-y-2 text-sm"
          >
            {topics.map((cluster) => (
              <Link
                key={cluster.id}
                to={`/blog/category/${cluster.slug}`}
                onClick={() =>
                  trackBlogNavigationClick({
                    articleCategory: cluster.name,
                    ctaLocation: 'blog_directory_topics',
                    destinationPath: `/blog/category/${cluster.slug}`,
                    destinationType: 'blog_category',
                  })
                }
                className="studpal-link-underline pb-0.5 font-medium text-[#525866] hover:text-[#2D62FF] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
              >
                {cluster.shortName}
              </Link>
            ))}
          </nav>
        </section>

        {/* CHRONOLOGICAL ARTICLE DIRECTORY (Newest First · Title Left · Date Right) */}
        <section aria-label="Published articles">
          <ul className="border-t border-b border-[#E8ECF4] divide-y divide-[#E8ECF4]">
            {publishedArticles.map((article) => (
              <li key={article.id}>
                <Link
                  to={`/blog/${article.slug}`}
                  onClick={() =>
                    trackBlogNavigationClick({
                      articleTitle: article.title,
                      articleCategory: article.category,
                      articleSlug: article.slug,
                      ctaLocation: 'blog_directory_list',
                      destinationPath: `/blog/${article.slug}`,
                      destinationType: 'related_article',
                    })
                  }
                  className="group -mx-3 px-3 py-5 sm:py-6 rounded-xl flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5 sm:gap-8 hover:bg-[#F5F8FF]/60 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]"
                >
                  <div className="space-y-1 min-w-0">
                    <span className="block font-display text-base sm:text-[18px] font-medium text-[#0B0B0F] group-hover:text-[#2D62FF] group-hover:translate-x-0.5 transition-[color,transform] duration-150 leading-snug">
                      {article.title}
                    </span>
                    <span className="block text-xs text-[#8F95A5]">
                      {article.category} · {article.readingTime}
                    </span>
                  </div>
                  <time
                    dateTime={article.publishedAtIso}
                    className="font-mono text-xs text-[#8F95A5] shrink-0 tabular-nums"
                  >
                    {article.publishedAt}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* MINIMALIST STUDPAL APP AVAILABILITY CTA */}
        <Reveal>
          <section
            aria-labelledby="blog-app-cta-heading"
            className="mt-14 rounded-3xl bg-[#F5F8FF]/70 border border-[#E8ECF4] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center gap-6"
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 studpal-mylo-hover">
              <OptimizedPicture
                src={OFFICIAL_ASSETS.myloMascot.src}
                alt={OFFICIAL_ASSETS.myloMascot.alt}
                width={OFFICIAL_ASSETS.myloMascot.width}
                height={OFFICIAL_ASSETS.myloMascot.height}
                sizes="(max-width: 640px) 64px, 80px"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="space-y-3 flex-1">
              <h2
                id="blog-app-cta-heading"
                className="font-display text-xl sm:text-2xl font-bold text-[#0B0B0F] leading-snug"
              >
                {androidResolved.isDownloadable
                  ? 'Bring these study habits into StudPal.'
                  : appDownloads.android.homepageHeadline}
              </h2>
              <p className="text-sm text-[#525866] leading-relaxed">
                {androidResolved.isDownloadable
                  ? 'Organise your timetable, learn with Mylo, and reinforce topics with active recall quizzes.'
                  : appDownloads.android.homepageMessage}
              </p>
              <div className="pt-1">
                <DownloadCtaGroup
                  size="md"
                  ctaLocation="blog_directory"
                  onCtaInteract={(platform, buttonText) =>
                    trackBlogCtaClick({
                      articleTitle: 'The StudPal Blog Directory',
                      ctaLocation: `blog_directory_${platform}`,
                      buttonText,
                    })
                  }
                />
              </div>
            </div>
          </section>
        </Reveal>
      </div>
    </main>
  );
}

export default Blog;
