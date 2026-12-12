import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  TOPIC_CLUSTERS,
  getArticlesByTopicCluster,
  getTopicClusterBySlug,
} from '../config/blogData';
import { appDownloads, OFFICIAL_ASSETS, resolveAndroidDownloadState } from '../config/site';
import { DownloadCtaGroup } from '../components/ui/DownloadCtaGroup';
import { useBlogCategorySeo } from '../utils/seo';
import { trackBlogCtaClick, trackBlogNavigationClick } from '../analytics/events';
import { useScrollDepthTracking } from '../analytics/pageTracking';

export interface BlogCategoryProps {
  onOpenGetApp?: (source: string) => void;
}

export function BlogCategory(_props: BlogCategoryProps) {
  const { categorySlug } = useParams<{ categorySlug: string }>();
  const cluster = getTopicClusterBySlug(categorySlug);
  useBlogCategorySeo(cluster);
  useScrollDepthTracking({
    contentType: 'marketing_page',
    routeKey: `/blog/category/${categorySlug || 'unknown'}`,
    articleCategory: cluster?.name,
    enabled: Boolean(cluster),
  });

  if (!cluster) {
    return (
      <main className="bg-[#FFFFFF] py-24">
        <div className="mx-auto w-full max-w-2xl px-5 sm:px-8 text-center space-y-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B0B0F]">
            Topic not found
          </h1>
          <p className="text-sm sm:text-base text-[#8F95A5]">
            This study topic could not be found. Browse all published guides on Our Blog.
          </p>
          <div className="pt-2">
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D62FF] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Blog</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const articles = getArticlesByTopicCluster(cluster.id);
  const androidResolved = resolveAndroidDownloadState();
  const relatedClusters = cluster.relatedClusterIds
    .map((id) => TOPIC_CLUSTERS.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <main className="bg-[#FFFFFF]">
      <div className="mx-auto w-full max-w-3xl px-5 sm:px-8 pt-12 pb-24 sm:pt-16 sm:pb-32">
        {/* BREADCRUMB */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-[#8F95A5]"
        >
          <Link to="/" className="hover:text-[#2D62FF] transition-colors">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/blog" className="hover:text-[#2D62FF] transition-colors">
            Blog
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-[#0B0B0F]" aria-current="page">
            {cluster.name}
          </span>
        </nav>

        {/* TOPIC HEADER */}
        <header className="pt-6 pb-10">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B0B0F] leading-[1.12]">
            {cluster.name}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#8F95A5] leading-relaxed">
            {cluster.introduction}
          </p>
        </header>

        {/* CHRONOLOGICAL ARTICLES IN THIS TOPIC */}
        <section aria-label={`Published articles in ${cluster.name}`}>
          <ul className="border-t border-b border-[#E8ECF4] divide-y divide-[#E8ECF4]">
            {articles.map((article) => (
              <li key={article.id}>
                <Link
                  to={`/blog/${article.slug}`}
                  onClick={() =>
                    trackBlogNavigationClick({
                      articleTitle: article.title,
                      articleCategory: cluster.name,
                      articleSlug: article.slug,
                      ctaLocation: 'blog_category_article_list',
                      destinationPath: `/blog/${article.slug}`,
                      destinationType: 'related_article',
                    })
                  }
                  className="group py-5 sm:py-6 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5 sm:gap-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
                >
                  <span className="text-base sm:text-[17px] font-medium text-[#0B0B0F] group-hover:text-[#2D62FF] transition-colors leading-snug">
                    {article.title}
                  </span>
                  <time
                    dateTime={article.publishedAtIso}
                    className="text-sm text-[#8F95A5] shrink-0 tabular-nums"
                  >
                    {article.publishedAt}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* RELATED TOPICS */}
        {relatedClusters.length > 0 && (
          <section
            aria-labelledby="related-topics-heading"
            className="mt-14 space-y-4"
          >
            <div className="flex items-baseline justify-between">
              <h2
                id="related-topics-heading"
                className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8F95A5]"
              >
                Related Topics
              </h2>
              <Link
                to="/blog"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2D62FF] hover:underline"
              >
                <span>All articles</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {relatedClusters.map((related) => (
                <Link
                  key={related.id}
                  to={`/blog/category/${related.slug}`}
                  className="font-medium text-[#0B0B0F] hover:text-[#2D62FF] transition-colors"
                >
                  {related.name} →
                </Link>
              ))}
            </div>
          </section>
        )}
        {/* MINIMALIST STUDPAL APP AVAILABILITY CTA */}
        <section
          aria-labelledby="blog-category-app-cta-heading"
          className="mt-14 rounded-3xl bg-[#F5F8FF]/70 border border-[#E8ECF4] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center gap-6"
        >
          <img
            src={OFFICIAL_ASSETS.myloMascot.src}
            alt={OFFICIAL_ASSETS.myloMascot.alt}
            width={OFFICIAL_ASSETS.myloMascot.width}
            height={OFFICIAL_ASSETS.myloMascot.height}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0"
          />
          <div className="space-y-3 flex-1">
            <h2
              id="blog-category-app-cta-heading"
              className="font-display text-xl sm:text-2xl font-bold text-[#0B0B0F] leading-snug"
            >
              {androidResolved.isDownloadable
                ? 'Study smarter with StudPal.'
                : appDownloads.android.homepageHeadline}
            </h2>
            <p className="text-sm text-[#525866] leading-relaxed">
              {androidResolved.isDownloadable
                ? 'Apply these study strategies directly inside StudPal with Mylo AI Coach and structured timetables.'
                : appDownloads.android.homepageMessage}
            </p>
            <div className="pt-1">
              <DownloadCtaGroup
                size="md"
                ctaLocation={`blog_category_${cluster.slug}`}
                onCtaInteract={(platform, buttonText) =>
                  trackBlogCtaClick({
                    articleTitle: cluster.name,
                    articleCategory: cluster.name,
                    ctaLocation: `blog_category_${cluster.slug}_${platform}`,
                    buttonText,
                  })
                }
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default BlogCategory;
