import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getArticleBySlug, getPublishedArticles } from '../../config/blogData';
import { HOME_BLOG_SECTION } from '../../config/homeData';
import { ButtonLink } from '../ui/Button';
import { Container } from '../ui/Container';
import { OptimizedPicture } from '../ui/OptimizedPicture';
import { Reveal } from '../ui/Reveal';
import { Section } from '../ui/Section';
import { trackBlogNavigationClick } from '../../analytics/events';

export function BlogPreviewSection() {
  const curatedArticles = HOME_BLOG_SECTION.featuredSlugs
    .map((slug) => getArticleBySlug(slug))
    .filter((article): article is NonNullable<typeof article> => article !== null);

  const displayArticles =
    curatedArticles.length === 3 ? curatedArticles : getPublishedArticles().slice(0, 3);

  return (
    <Section
      tone="soft"
      spacing="default"
      withTopBorder
      aria-labelledby="home-blog-heading"
    >
      <Container className="space-y-12">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <h2
              id="home-blog-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0F] leading-[1.1]"
            >
              {HOME_BLOG_SECTION.heading}
            </h2>
            <p className="studpal-lead text-base sm:text-[17px] max-w-[54ch]">
              {HOME_BLOG_SECTION.supportingText}
            </p>
          </div>

          <div className="shrink-0">
            <ButtonLink
              to={HOME_BLOG_SECTION.ctaPath}
              variant="outline"
              size="md"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={() =>
                trackBlogNavigationClick({
                  ctaLocation: 'home_blog_preview_header',
                  destinationPath: HOME_BLOG_SECTION.ctaPath,
                  destinationType: 'blog_index',
                })
              }
            >
              {HOME_BLOG_SECTION.ctaLabel}
            </ButtonLink>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {displayArticles.map((article, idx) => (
            <Reveal key={article.id} delayMs={idx * 70} className="flex">
              <article
                className="group w-full rounded-3xl bg-[#FFFFFF] border border-[#E8ECF4] overflow-hidden flex flex-col justify-between studpal-soft-shadow studpal-card-interactive"
              >
                <div>
                  {article.featuredImage?.src && (
                    <Link
                      to={`/blog/${article.slug}`}
                      className="block aspect-[16/10] w-full overflow-hidden bg-[#F5F8FF] border-b border-[#E8ECF4]"
                    >
                      <OptimizedPicture
                        src={article.featuredImage.src}
                        alt={article.featuredImage.alt || article.title}
                        width={1376}
                        height={768}
                        sizes="(max-width: 768px) 92vw, 380px"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    </Link>
                  )}

                <div className="p-6 sm:p-7 space-y-3">
                  {/* Unboxed inline metadata respecting zero-pill discipline */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#8F95A5]">
                    <span className="font-medium text-[#2D62FF]">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px] tabular-nums">{article.readingTime}</span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-[#0B0B0F] leading-snug">
                    <Link
                      to={`/blog/${article.slug}`}
                      className="hover:text-[#2D62FF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
                    >
                      {article.title}
                    </Link>
                  </h3>

                  <p className="text-sm text-[#525866] leading-[1.64] line-clamp-3">
                    {article.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-6 sm:px-7 pb-6 pt-3 border-t border-[#E8ECF4]">
                <Link
                  to={`/blog/${article.slug}`}
                  onClick={() =>
                    trackBlogNavigationClick({
                      articleTitle: article.title,
                      articleCategory: article.category,
                      articleSlug: article.slug,
                      ctaLocation: 'home_blog_preview_card',
                      destinationPath: `/blog/${article.slug}`,
                      destinationType: 'related_article',
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D62FF] hover:text-[#1E50E8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
                >
                  <span>Read article</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
