import React from 'react';
import { Link } from 'react-router-dom';
import {
  BLOG_DIRECTORY_HEADER,
  getPublishedArticles,
} from '../config/blogData';
import { usePageSeo } from '../utils/seo';

export interface BlogProps {
  onOpenGetApp?: (source: string) => void;
}

export function Blog(_props: BlogProps) {
  usePageSeo('blog');

  const publishedArticles = getPublishedArticles();

  return (
    <main className="bg-[#FFFFFF]">
      <div className="mx-auto w-full max-w-3xl px-5 sm:px-8 pt-16 pb-24 sm:pt-24 sm:pb-32">
        {/* MINIMALIST EDITORIAL DIRECTORY HEADER */}
        <header className="pb-12 sm:pb-14">
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#0B0B0F] leading-[1.06]">
            {BLOG_DIRECTORY_HEADER.heading}
          </h1>
          <p className="mt-4 studpal-lead text-base sm:text-[17px] max-w-[46ch]">
            {BLOG_DIRECTORY_HEADER.supportingText}
          </p>
        </header>

        {/* CHRONOLOGICAL ARTICLE DIRECTORY (Newest First · Title Left · Date Right) */}
        <section aria-label="Published articles">
          <ul className="border-t border-b border-[#E8ECF4] divide-y divide-[#E8ECF4]">
            {publishedArticles.map((article) => (
              <li key={article.id}>
                <Link
                  to={`/blog/${article.slug}`}
                  className="group py-5 sm:py-6 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5 sm:gap-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
                >
                  <span className="font-display text-base sm:text-[18px] font-medium text-[#0B0B0F] group-hover:text-[#2D62FF] transition-colors leading-snug">
                    {article.title}
                  </span>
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
      </div>
    </main>
  );
}

export default Blog;
