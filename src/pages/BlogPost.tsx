import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Link2 } from 'lucide-react';
import {
  CONTENT_FORMAT_LABELS,
  TOPIC_CLUSTERS,
  getArticleBySlug,
  getRelatedArticles,
} from '../config/blogData';
import { OFFICIAL_ASSETS } from '../config/site';
import { AndroidDownloadButton } from '../components/ui/AndroidDownloadButton';
import { OptimizedPicture } from '../components/ui/OptimizedPicture';
import { ReadingProgressBar } from '../components/ui/ReadingProgressBar';
import { useBlogArticleSeo } from '../utils/seo';
import {
  trackBlogArticleView,
  trackBlogCtaClick,
  trackBlogNavigationClick,
} from '../analytics/events';
import { classifyBlogDestination, useScrollDepthTracking } from '../analytics/pageTracking';
import {
  adaptFirestoreBlogPost,
  type PublicBlogArticleRecord,
} from '../firebase/blogAdapter';
import type { FirestoreBlogPost } from '../firebase/types';

export interface BlogPostProps {
  onOpenGetApp?: (source: string) => void;
}

export function BlogPost(_props: BlogPostProps) {
  const { slug } = useParams<{ slug: string }>();
  const staticArticle = getArticleBySlug(slug);
  const [firestorePost, setFirestorePost] = useState<FirestoreBlogPost | null>(null);
  const [loadingRemote, setLoadingRemote] = useState<boolean>(!staticArticle && Boolean(slug));
  const lastTrackedSlugRef = useRef<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    setLinkCopied(false);
    setFirestorePost(null);
    if (!slug) {
      setLoadingRemote(false);
      return;
    }

    let cancelled = false;
    setLoadingRemote(!staticArticle);

    void import('../firebase/publicServices')
      .then(({ fetchPublicBlogBySlug }) => fetchPublicBlogBySlug(slug))
      .then((remotePost) => {
        if (cancelled) return;
        setFirestorePost(remotePost && remotePost.status === 'Published' ? remotePost : null);
      })
      .catch(() => {
        // Fallback silently to static article if available
      })
      .finally(() => {
        if (!cancelled) setLoadingRemote(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, staticArticle]);

  const article = useMemo<PublicBlogArticleRecord | null>(() => {
    if (firestorePost) return adaptFirestoreBlogPost(firestorePost);
    return staticArticle ? { ...staticArticle, source: 'static' } : null;
  }, [firestorePost, staticArticle]);

  useBlogArticleSeo(article);

  const handleCopyArticleLink = async () => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2200);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  useScrollDepthTracking({
    contentType: 'blog_article',
    routeKey: article ? `/blog/${article.slug}` : '/blog/not-found',
    articleSlug: article?.slug,
    articleCategory: article?.category,
    enabled: Boolean(article),
  });

  useEffect(() => {
    if (!article) return;
    if (lastTrackedSlugRef.current === article.slug) return;

    const sent = trackBlogArticleView({
      articleTitle: article.title,
      articleCategory: article.category,
      articleSlug: article.slug,
      readingTime: article.readingTime,
    });
    if (sent) {
      lastTrackedSlugRef.current = article.slug;
    }
  }, [article]);

  if (!article && loadingRemote) {
    return (
      <main className="bg-[#FFFFFF] py-20" aria-busy="true" aria-label="Loading article">
        <div className="mx-auto w-full max-w-[740px] px-5 sm:px-8 space-y-5">
          <div className="h-4 w-32 rounded bg-[#F5F8FF]" />
          <div className="h-10 w-5/6 rounded-xl bg-[#F5F8FF]" />
          <div className="h-5 w-full rounded-lg bg-[#F5F8FF]" />
          <div className="h-64 w-full rounded-2xl bg-[#F5F8FF]" />
        </div>
      </main>
    );
  }

  if (!article) {
    return (
      <main className="bg-[#FFFFFF] py-24">
        <div className="mx-auto w-full max-w-2xl px-5 sm:px-8 text-center space-y-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B0B0F]">
            Article not found
          </h1>
          <p className="text-sm sm:text-base text-[#8F95A5]">
            This article is not available or is currently an unpublished editorial draft.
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

  const relatedArticles = getRelatedArticles(article.slug, 3);
  const showToc = Boolean(article.showTableOfContents && article.sections.length >= 3);
  const categorySlug =
    article.customCategorySlug ||
    TOPIC_CLUSTERS.find((cluster) => cluster.id === article.categoryId)?.slug ||
    article.categoryId;

  return (
    <main className="bg-[#FFFFFF]">
      <ReadingProgressBar />
      <article className="mx-auto w-full max-w-[740px] px-5 sm:px-8 pt-10 pb-16 sm:pt-14 sm:pb-20">
        {/* TOP NAVIGATION & SEMANTIC BREADCRUMBS */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/blog"
            onClick={() =>
              trackBlogNavigationClick({
                articleTitle: article.title,
                articleCategory: article.category,
                articleSlug: article.slug,
                ctaLocation: 'article_top_back_to_blog',
                destinationPath: '/blog',
                destinationType: 'blog_index',
              })
            }
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#8F95A5] hover:text-[#2D62FF] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
            <span>Back to Blog</span>
          </Link>

          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-[#8F95A5]"
          >
            <Link
              to="/"
              onClick={() =>
                trackBlogNavigationClick({
                  articleTitle: article.title,
                  articleCategory: article.category,
                  articleSlug: article.slug,
                  ctaLocation: 'article_breadcrumb',
                  destinationPath: '/',
                  destinationType: 'product',
                })
              }
              className="hover:text-[#2D62FF] transition-colors"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              to="/blog"
              onClick={() =>
                trackBlogNavigationClick({
                  articleTitle: article.title,
                  articleCategory: article.category,
                  articleSlug: article.slug,
                  ctaLocation: 'article_breadcrumb',
                  destinationPath: '/blog',
                  destinationType: 'blog_index',
                })
              }
              className="hover:text-[#2D62FF] transition-colors"
            >
              Blog
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              to={`/blog/category/${categorySlug}`}
              onClick={() =>
                trackBlogNavigationClick({
                  articleTitle: article.title,
                  articleCategory: article.category,
                  articleSlug: article.slug,
                  ctaLocation: 'article_breadcrumb',
                  destinationPath: `/blog/category/${categorySlug}`,
                  destinationType: 'blog_category',
                })
              }
              className="hover:text-[#2D62FF] transition-colors"
            >
              {article.category}
            </Link>
          </nav>
        </div>

        {/* ARTICLE HEADER */}
        <header className="mt-8 pb-8 border-b border-[#E8ECF4] space-y-4">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
            <Link
              to={`/blog/category/${categorySlug}`}
              className="font-semibold text-[#2D62FF] hover:underline"
            >
              {article.category}
            </Link>
            <span aria-hidden="true" className="text-[#E8ECF4]">
              ·
            </span>
            <span className="text-[#8F95A5]">
              {CONTENT_FORMAT_LABELS[article.format]}
            </span>
            <span aria-hidden="true" className="text-[#E8ECF4]">
              ·
            </span>
            <span className="font-mono text-[11px] text-[#8F95A5] tabular-nums">{article.readingTime}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#0B0B0F] leading-[1.1]">
            {article.title}
          </h1>

          <p className="studpal-lead text-base sm:text-[17px]">
            {article.excerpt}
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-[#8F95A5]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-medium text-[#0B0B0F]">
                By {article.author.name}
              </span>
              {article.publishedAt && article.publishedAtIso && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    Published{' '}
                    <time dateTime={article.publishedAtIso}>{article.publishedAt}</time>
                  </span>
                </>
              )}
              {article.updatedAt && article.updatedAtIso && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    Last updated{' '}
                    <time dateTime={article.updatedAtIso}>{article.updatedAt}</time>
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopyArticleLink}
              aria-live="polite"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E8ECF4] bg-[#FFFFFF] text-xs font-medium text-[#525866] hover:text-[#2D62FF] hover:border-[#2D62FF]/35 hover:bg-[#F5F8FF] studpal-btn-interactive cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]"
            >
              {linkCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#2D62FF]" aria-hidden="true" />
                  <span className="text-[#2D62FF]">Link copied</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy link</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* FEATURED COVER IMAGE (Optimised delivery with explicit aspect ratio & alt text) */}
        {article.featuredImage && (
          <figure className="mt-8">
            <div className="overflow-hidden rounded-2xl border border-[#E8ECF4] bg-[#F5F8FF] aspect-[16/9]">
              <OptimizedPicture
                src={article.featuredImage.src}
                alt={article.featuredImage.alt}
                width={1376}
                height={article.featuredImage.height || 768}
                sizes="(max-width: 768px) 94vw, 740px"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            {article.featuredImage.caption && (
              <figcaption className="mt-2.5 text-xs text-[#8F95A5]">
                {article.featuredImage.caption}
              </figcaption>
            )}
          </figure>
        )}

        {/* STRUCTURED ARTICLE BODY */}
        <div className="mt-9 space-y-10">
          {/* INTRODUCTION */}
          <p className="text-base sm:text-[17px] text-[#0B0B0F] leading-[1.78]">
            {article.introduction}
          </p>

          {/* DIRECT ANSWER BOX */}
          {article.directAnswer && (
            <section
              aria-labelledby="direct-answer-heading"
              className="rounded-xl bg-[#F5F8FF] border-l-4 border-[#2D62FF] px-5 py-5 sm:px-6 sm:py-6 space-y-2"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2D62FF]">
                Direct Answer
              </p>
              <h2
                id="direct-answer-heading"
                className="text-base sm:text-lg font-bold text-[#0B0B0F] leading-snug"
              >
                {article.directAnswer.question}
              </h2>
              <p className="text-sm sm:text-base text-[#0B0B0F]/85 leading-relaxed">
                {article.directAnswer.summary}
              </p>
            </section>
          )}

          {/* TABLE OF CONTENTS */}
          {showToc && (
            <nav
              aria-label="Table of contents"
              className="rounded-xl border border-[#E8ECF4] px-5 py-5 sm:px-6 space-y-3"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8F95A5]">
                In this guide
              </p>
              <ol className="space-y-1.5 text-sm text-[#0B0B0F]/85 list-decimal pl-4">
                {article.sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="hover:text-[#2D62FF] transition-colors"
                    >
                      {section.heading}
                    </a>
                  </li>
                ))}
                {article.commonMistakes && article.commonMistakes.length > 0 && (
                  <li>
                    <a
                      href="#common-mistakes"
                      className="hover:text-[#2D62FF] transition-colors"
                    >
                      Common mistakes to avoid
                    </a>
                  </li>
                )}
                {article.faqs && article.faqs.length > 0 && (
                  <li>
                    <a
                      href="#frequently-asked-questions"
                      className="hover:text-[#2D62FF] transition-colors"
                    >
                      Frequently asked questions
                    </a>
                  </li>
                )}
              </ol>
            </nav>
          )}

          {/* CONTENT SECTIONS (H2, H3, Steps, Lists, Tables, Practical Examples, Contextual Links) */}
          {article.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 space-y-4"
            >
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0B0B0F] leading-snug">
                {section.heading}
              </h2>

              {section.paragraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-base sm:text-[17px] text-[#0B0B0F]/85 leading-[1.78]"
                >
                  {paragraph}
                </p>
              ))}

              {section.subheadings && section.subheadings.length > 0 && (
                <div className="pt-2 space-y-6">
                  {section.subheadings.map((sub) => (
                    <div key={sub.heading} className="space-y-2.5">
                      <h3 className="text-lg font-semibold text-[#0B0B0F] leading-snug">
                        {sub.heading}
                      </h3>
                      {sub.paragraphs.map((paragraph) => (
                        <p
                          key={paragraph}
                          className="text-base sm:text-[17px] text-[#0B0B0F]/85 leading-[1.78]"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>
              )}

              {section.numberedSteps && section.numberedSteps.length > 0 && (
                <ol className="pt-2 space-y-4">
                  {section.numberedSteps.map((step, index) => (
                    <li
                      key={step.title}
                      className="flex gap-3.5 text-base sm:text-[17px] leading-[1.72]"
                    >
                      <span className="text-xs font-bold text-[#2D62FF] bg-[#F5F8FF] border border-[#E8ECF4] rounded-md w-6 h-6 shrink-0 flex items-center justify-center mt-1">
                        {index + 1}
                      </span>
                      <div className="space-y-1">
                        <p className="font-semibold text-[#0B0B0F]">{step.title}</p>
                        <p className="text-[#0B0B0F]/85 text-sm sm:text-base leading-relaxed">
                          {step.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}

              {section.bulletList && section.bulletList.length > 0 && (
                <ul className="list-disc pl-5 space-y-2.5 text-base sm:text-[17px] text-[#0B0B0F]/85 pt-1">
                  {section.bulletList.map((bullet) => (
                    <li key={bullet} className="leading-[1.72]">
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}

              {/* EDITORIAL COMPARISON / SCHEDULE TABLE */}
              {section.table && (
                <div className="pt-2 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm border border-[#E8ECF4] rounded-xl overflow-hidden">
                    {section.table.caption && (
                      <caption className="caption-bottom pt-2.5 text-left text-xs text-[#8F95A5]">
                        {section.table.caption}
                      </caption>
                    )}
                    <thead className="bg-[#F5F8FF] border-b border-[#E8ECF4]">
                      <tr>
                        {section.table.headers.map((header) => (
                          <th
                            key={header}
                            scope="col"
                            className="px-4 py-3 font-semibold text-[#0B0B0F] text-xs uppercase tracking-[0.06em]"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8ECF4] bg-[#FFFFFF]">
                      {section.table.rows.map((row, rowIndex) => (
                        <tr key={rowIndex} className="align-top">
                          {row.map((cell, cellIndex) => (
                            <td
                              key={cellIndex}
                              className={
                                cellIndex === 0
                                  ? 'px-4 py-3 font-medium text-[#0B0B0F] whitespace-nowrap sm:whitespace-normal'
                                  : 'px-4 py-3 text-[#0B0B0F]/80 leading-relaxed'
                              }
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* PRACTICAL EXAMPLE */}
              {section.practicalExample && (
                <div className="mt-3 rounded-xl border border-[#E8ECF4] bg-[#FFFFFF] p-5 space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2D62FF]">
                    Practical Example
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-[#0B0B0F]">
                    {section.practicalExample.title}
                  </p>
                  <p className="text-sm sm:text-base text-[#6B7280] leading-relaxed">
                    {section.practicalExample.body}
                  </p>
                </div>
              )}

              {/* EVIDENCE / EDITORIAL DISTINCTION */}
              {section.evidenceNote && (
                <p className="text-xs sm:text-sm text-[#6B7280] border-l-2 border-[#E8ECF4] pl-4 py-0.5 leading-relaxed">
                  <span className="font-semibold text-[#0B0B0F]">
                    {section.evidenceNote.type === 'research-evidence'
                      ? 'Research evidence: '
                      : section.evidenceNote.type === 'emerging-research'
                        ? 'Emerging research: '
                        : 'Editorial perspective: '}
                  </span>
                  {section.evidenceNote.text}
                </p>
              )}

              {/* CONTEXTUAL INTERNAL LINKS */}
              {section.contextualLinks && section.contextualLinks.length > 0 && (
                <div className="pt-1 space-y-2">
                  {section.contextualLinks.map((item) => (
                    <p
                      key={item.to}
                      className="text-sm text-[#6B7280] leading-relaxed"
                    >
                      {item.context}{' '}
                      <Link
                        to={item.to}
                        onClick={() =>
                          trackBlogNavigationClick({
                            articleTitle: article.title,
                            articleCategory: article.category,
                            articleSlug: article.slug,
                            ctaLocation: `article_contextual_${section.id}`,
                            destinationPath: item.to,
                            destinationType: classifyBlogDestination(item.to),
                          })
                        }
                        className="font-medium text-[#2D62FF] underline underline-offset-2 hover:text-[#1D4ED8] transition-colors"
                      >
                        {item.label}
                      </Link>
                      .
                    </p>
                  ))}
                </div>
              )}
            </section>
          ))}

          {/* COMMON MISTAKES */}
          {article.commonMistakes && article.commonMistakes.length > 0 && (
            <section
              id="common-mistakes"
              className="scroll-mt-24 pt-4 border-t border-[#E8ECF4] space-y-5"
            >
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0B0B0F]">
                Common mistakes to avoid
              </h2>
              <div className="divide-y divide-[#E8ECF4] border-y border-[#E8ECF4]">
                {article.commonMistakes.map((item) => (
                  <div key={item.mistake} className="py-4 space-y-1.5">
                    <p className="text-sm sm:text-base font-semibold text-[#0B0B0F]">
                      {item.mistake}
                    </p>
                    <p className="text-sm sm:text-base text-[#6B7280] leading-relaxed">
                      <span className="font-medium text-[#2D62FF]">Better approach: </span>
                      {item.fix}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* FREQUENTLY ASKED QUESTIONS */}
          {article.faqs && article.faqs.length > 0 && (
            <section
              id="frequently-asked-questions"
              className="scroll-mt-24 pt-4 border-t border-[#E8ECF4] space-y-5"
            >
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0B0B0F]">
                Frequently asked questions
              </h2>
              <div className="space-y-5">
                {article.faqs.map((faq) => (
                  <div key={faq.question} className="space-y-1.5">
                    <h3 className="text-base sm:text-lg font-semibold text-[#0B0B0F]">
                      {faq.question}
                    </h3>
                    <p className="text-sm sm:text-base text-[#0B0B0F]/80 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* CONCLUSION */}
          {article.conclusion && (
            <section className="pt-4 border-t border-[#E8ECF4] space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0B0B0F]">
                Key takeaway
              </h2>
              <p className="text-base sm:text-[17px] text-[#0B0B0F]/85 leading-[1.78]">
                {article.conclusion}
              </p>
            </section>
          )}

          {/* CONTEXTUAL STUDPAL PRODUCT SECTION */}
          {article.productIntegration && (
            <aside
              aria-label="Study with StudPal"
              className="rounded-2xl bg-[#F5F8FF] border border-[#E8ECF4] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-6"
            >
              {article.productIntegration.showMylo && (
                <OptimizedPicture
                  src={OFFICIAL_ASSETS.myloMascot.src}
                  alt={OFFICIAL_ASSETS.myloMascot.alt}
                  width={80}
                  height={80}
                  sizes="(max-width: 640px) 64px, 80px"
                  loading="lazy"
                  decoding="async"
                  className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0"
                />
              )}
              <div className="space-y-2.5 flex-1">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2D62FF]">
                  {article.productIntegration.eyebrow}
                </p>
                <h2 className="text-lg sm:text-xl font-bold text-[#0B0B0F] leading-snug">
                  {article.productIntegration.heading}
                </h2>
                <p className="text-sm text-[#6B7280] leading-relaxed">
                  {article.productIntegration.body}
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link
                    to={article.productIntegration.ctaPath}
                    onClick={() => {
                      trackBlogCtaClick({
                        articleTitle: article.title,
                        articleCategory: article.category,
                        articleSlug: article.slug,
                        ctaLocation: 'article_product_integration',
                        buttonText: article.productIntegration!.ctaLabel,
                        destinationPath: article.productIntegration!.ctaPath,
                      });
                      trackBlogNavigationClick({
                        articleTitle: article.title,
                        articleCategory: article.category,
                        articleSlug: article.slug,
                        ctaLocation: 'article_product_integration',
                        destinationPath: article.productIntegration!.ctaPath,
                        destinationType: classifyBlogDestination(
                          article.productIntegration!.ctaPath
                        ),
                      });
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D62FF] hover:underline"
                  >
                    <span>{article.productIntegration.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <AndroidDownloadButton
                    size="sm"
                    ctaLocation={`blog_post_${article.slug}`}
                    onCtaInteract={(buttonText) =>
                      trackBlogCtaClick({
                        articleTitle: article.title,
                        articleCategory: article.category,
                        articleSlug: article.slug,
                        ctaLocation: 'article_product_download_cta',
                        buttonText,
                      })
                    }
                  />
                </div>
              </div>
            </aside>
          )}

          {/* EXTERNAL SOURCES & REFERENCES */}
          {article.sources && article.sources.length > 0 && (
            <section
              aria-labelledby="sources-heading"
              className="pt-6 border-t border-[#E8ECF4] space-y-3"
            >
              <h2
                id="sources-heading"
                className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8F95A5]"
              >
                Sources & References
              </h2>
              <ul className="space-y-2.5 text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                {article.sources.map((source) => (
                  <li key={source.title}>
                    <span className="font-medium text-[#0B0B0F]">
                      {source.authorOrOrg}
                      {source.year ? ` (${source.year})` : ''}.
                    </span>{' '}
                    {source.url ? (
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-[#2D62FF] transition-colors"
                      >
                        {source.title}
                      </a>
                    ) : (
                      <span>{source.title}</span>
                    )}
                    {' — '}
                    {source.note}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* AUTHOR ATTRIBUTION & TAGS */}
          <footer className="pt-6 border-t border-[#E8ECF4] space-y-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#0B0B0F]">
                {article.author.name}{' '}
                <span className="font-normal text-[#8F95A5]">
                  · {article.author.role}
                </span>
              </p>
              <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                {article.author.bio}
              </p>
            </div>

            {article.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8F95A5]">
                <span className="font-medium text-[#0B0B0F]">Topics:</span>
                {article.tags.map((tag) => (
                  <span key={tag}>#{tag.replace(/\s+/g, '-')}</span>
                ))}
              </div>
            )}
          </footer>
        </div>
      </article>

      {/* RELATED READING & BACK TO BLOG */}
      {relatedArticles.length > 0 && (
        <section
          aria-labelledby="related-articles-heading"
          className="border-t border-[#E8ECF4] py-14 sm:py-16"
        >
          <div className="mx-auto w-full max-w-[740px] px-5 sm:px-8 space-y-5">
            <div className="flex items-baseline justify-between gap-4">
              <h2
                id="related-articles-heading"
                className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8F95A5]"
              >
                Related Reading
              </h2>
              <Link
                to={`/blog/category/${categorySlug}`}
                onClick={() =>
                  trackBlogNavigationClick({
                    articleTitle: article.title,
                    articleCategory: article.category,
                    articleSlug: article.slug,
                    ctaLocation: 'article_related_category',
                    destinationPath: `/blog/category/${categorySlug}`,
                    destinationType: 'blog_category',
                  })
                }
                className="text-xs font-semibold text-[#2D62FF] hover:underline"
              >
                More in {article.category} →
              </Link>
            </div>

            <ul className="border-t border-b border-[#E8ECF4] divide-y divide-[#E8ECF4]">
              {relatedArticles.map((related) => (
                <li key={related.slug}>
                  <Link
                    to={`/blog/${related.slug}`}
                    onClick={() =>
                      trackBlogNavigationClick({
                        articleTitle: article.title,
                        articleCategory: article.category,
                        articleSlug: article.slug,
                        ctaLocation: 'article_related_reading',
                        destinationPath: `/blog/${related.slug}`,
                        destinationType: 'related_article',
                      })
                    }
                    className="group -mx-3 px-3 py-4 sm:py-5 rounded-xl flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-6 hover:bg-[#F5F8FF]/60 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]"
                  >
                    <span className="text-base font-medium text-[#0B0B0F] group-hover:text-[#2D62FF] group-hover:translate-x-0.5 transition-[color,transform] duration-150">
                      {related.title}
                    </span>
                    <time
                      dateTime={related.publishedAtIso}
                      className="text-xs sm:text-sm text-[#8F95A5] shrink-0 tabular-nums"
                    >
                      {related.publishedAt}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <Link
                to="/blog"
                onClick={() =>
                  trackBlogNavigationClick({
                    articleTitle: article.title,
                    articleCategory: article.category,
                    articleSlug: article.slug,
                    ctaLocation: 'article_footer_back_to_blog',
                    destinationPath: '/blog',
                    destinationType: 'blog_index',
                  })
                }
                className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#8F95A5] hover:text-[#2D62FF] transition-colors"
              >
                <ArrowLeft className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
                <span>Back to all blog articles</span>
              </Link>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

export default BlogPost;
