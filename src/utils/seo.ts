import { useEffect } from 'react';
import { PAGE_SEO_REGISTRY, PageRouteId } from '../config/site';
import {
  BlogArticleRecord,
  TopicClusterDefinition,
  getArticlesByTopicCluster,
  getPublishedArticles,
} from '../config/blogData';
import { PRICING_BILLING_CONFIG, PRICING_FAQ_ITEMS } from '../config/pricingData';

function upsertMetaTag(attribute: 'name' | 'property', key: string, content: string): void {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function removeMetaTag(attribute: 'name' | 'property', key: string): void {
  const tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (tag) {
    tag.remove();
  }
}

function upsertCanonicalLink(url: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function upsertJsonLdScript(id: string, schemaObject: Record<string, unknown>): void {
  let script = document.head.querySelector<HTMLScriptElement>(`script#${id}`);
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(schemaObject);
}

function removeJsonLdScript(id: string): void {
  const script = document.head.querySelector<HTMLScriptElement>(`script#${id}`);
  if (script) {
    script.remove();
  }
}

function buildBreadcrumbSchema(
  items: readonly { name: string; item: string }[]
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((entry, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: entry.name,
      item: entry.item,
    })),
  };
}

export function usePageSeo(pageId: PageRouteId | 'not-found'): void {
  useEffect(() => {
    const metadata = PAGE_SEO_REGISTRY[pageId];
    document.title = metadata.documentTitle;

    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://studpal.app';
    const canonicalUrl = `${origin}${
      metadata.path === '/404' && typeof window !== 'undefined'
        ? window.location.pathname
        : metadata.path
    }`;

    upsertMetaTag('name', 'description', metadata.metaDescription);
    upsertMetaTag('property', 'og:type', 'website');
    upsertMetaTag('property', 'og:title', metadata.documentTitle);
    upsertMetaTag('property', 'og:description', metadata.metaDescription);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', metadata.documentTitle);
    upsertMetaTag('name', 'twitter:description', metadata.metaDescription);
    removeMetaTag('property', 'article:published_time');
    removeMetaTag('property', 'article:modified_time');
    removeMetaTag('property', 'article:section');
    upsertCanonicalLink(canonicalUrl);

    if (pageId === 'home') {
      removeJsonLdScript('studpal-blog-jsonld');
      removeJsonLdScript('studpal-pricing-jsonld');
      removeJsonLdScript('studpal-faq-jsonld');
      removeJsonLdScript('studpal-contact-jsonld');
      removeJsonLdScript('studpal-breadcrumb-jsonld');

      upsertJsonLdScript('studpal-home-jsonld', {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            name: 'StudPal',
            url: `${origin}/`,
            description: metadata.metaDescription,
          },
          {
            '@type': 'SoftwareApplication',
            name: 'StudPal',
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'Android, iOS',
            url: `${origin}/`,
            description: metadata.metaDescription,
            offers: {
              '@type': 'Offer',
              name: 'StudPal Free',
              price: '0',
              priceCurrency: PRICING_BILLING_CONFIG.currencyCode,
            },
          },
        ],
      });
    } else if (pageId === 'blog') {
      removeJsonLdScript('studpal-home-jsonld');
      const articles = getPublishedArticles();
      upsertJsonLdScript('studpal-blog-jsonld', {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Our Blog — StudPal',
        description: metadata.metaDescription,
        url: canonicalUrl,
        publisher: {
          '@type': 'Organization',
          name: 'StudPal',
        },
        blogPost: articles.map((article) => ({
          '@type': 'BlogPosting',
          headline: article.title,
          description: article.seo.metaDescription,
          datePublished: article.publishedAtIso,
          dateModified: article.updatedAtIso || article.publishedAtIso,
          articleSection: article.category,
          author: {
            '@type': 'Organization',
            name: article.author.name,
          },
          url: `${origin}/blog/${article.slug}`,
        })),
      });

      upsertJsonLdScript(
        'studpal-breadcrumb-jsonld',
        buildBreadcrumbSchema([
          { name: 'Home', item: `${origin}/` },
          { name: 'Blog', item: `${origin}/blog` },
        ])
      );
    } else if (pageId === 'pricing') {
      removeJsonLdScript('studpal-home-jsonld');
      removeJsonLdScript('studpal-blog-jsonld');

      const offers: Record<string, unknown>[] = [
        {
          '@type': 'Offer',
          name: 'StudPal Free',
          price: '0',
          priceCurrency: PRICING_BILLING_CONFIG.currencyCode,
          url: canonicalUrl,
        },
      ];

      if (PRICING_BILLING_CONFIG.premiumMonthlyPrice !== null) {
        offers.push({
          '@type': 'Offer',
          name: 'StudPal Premium (Monthly)',
          price: String(PRICING_BILLING_CONFIG.premiumMonthlyPrice),
          priceCurrency: PRICING_BILLING_CONFIG.currencyCode,
          url: canonicalUrl,
        });
      }

      if (PRICING_BILLING_CONFIG.premiumYearlyPrice !== null) {
        offers.push({
          '@type': 'Offer',
          name: 'StudPal Premium (Yearly)',
          price: String(PRICING_BILLING_CONFIG.premiumYearlyPrice),
          priceCurrency: PRICING_BILLING_CONFIG.currencyCode,
          url: canonicalUrl,
        });
      }

      upsertJsonLdScript('studpal-pricing-jsonld', {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'StudPal',
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Android, iOS',
        url: canonicalUrl,
        description: metadata.metaDescription,
        offers,
      });

      upsertJsonLdScript('studpal-faq-jsonld', {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: PRICING_FAQ_ITEMS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });

      upsertJsonLdScript(
        'studpal-breadcrumb-jsonld',
        buildBreadcrumbSchema([
          { name: 'Home', item: `${origin}/` },
          { name: 'Pricing', item: canonicalUrl },
        ])
      );
    } else if (pageId === 'faq') {
      removeJsonLdScript('studpal-home-jsonld');
      removeJsonLdScript('studpal-blog-jsonld');
      removeJsonLdScript('studpal-pricing-jsonld');
      removeJsonLdScript('studpal-faq-jsonld');
      removeJsonLdScript('studpal-contact-jsonld');

      upsertJsonLdScript(
        'studpal-breadcrumb-jsonld',
        buildBreadcrumbSchema([
          { name: 'Home', item: `${origin}/` },
          { name: 'FAQ', item: canonicalUrl },
        ])
      );
    } else if (pageId === 'contact') {
      removeJsonLdScript('studpal-home-jsonld');
      removeJsonLdScript('studpal-blog-jsonld');
      removeJsonLdScript('studpal-pricing-jsonld');
      removeJsonLdScript('studpal-faq-jsonld');

      upsertJsonLdScript('studpal-contact-jsonld', {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: metadata.documentTitle,
        description: metadata.metaDescription,
        url: canonicalUrl,
        mainEntity: {
          '@type': 'Organization',
          name: 'StudPal',
          url: origin,
        },
      });

      upsertJsonLdScript(
        'studpal-breadcrumb-jsonld',
        buildBreadcrumbSchema([
          { name: 'Home', item: `${origin}/` },
          { name: 'Contact', item: canonicalUrl },
        ])
      );
    } else if (
      pageId === 'privacy-policy' ||
      pageId === 'terms' ||
      pageId === 'cookie-policy'
    ) {
      removeJsonLdScript('studpal-home-jsonld');
      removeJsonLdScript('studpal-blog-jsonld');
      removeJsonLdScript('studpal-pricing-jsonld');
      removeJsonLdScript('studpal-faq-jsonld');
      removeJsonLdScript('studpal-contact-jsonld');

      const breadcrumbLabel =
        pageId === 'privacy-policy'
          ? 'Privacy Policy'
          : pageId === 'terms'
            ? 'Terms & Conditions'
            : 'Cookie Policy';

      upsertJsonLdScript(
        'studpal-breadcrumb-jsonld',
        buildBreadcrumbSchema([
          { name: 'Home', item: `${origin}/` },
          { name: breadcrumbLabel, item: canonicalUrl },
        ])
      );
    } else {
      removeJsonLdScript('studpal-home-jsonld');
      removeJsonLdScript('studpal-blog-jsonld');
      removeJsonLdScript('studpal-pricing-jsonld');
      removeJsonLdScript('studpal-faq-jsonld');
      removeJsonLdScript('studpal-contact-jsonld');
      removeJsonLdScript('studpal-breadcrumb-jsonld');
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });

    return () => {
      if (pageId === 'home') {
        removeJsonLdScript('studpal-home-jsonld');
      } else if (pageId === 'blog') {
        removeJsonLdScript('studpal-blog-jsonld');
        removeJsonLdScript('studpal-breadcrumb-jsonld');
      } else if (pageId === 'pricing') {
        removeJsonLdScript('studpal-pricing-jsonld');
        removeJsonLdScript('studpal-faq-jsonld');
        removeJsonLdScript('studpal-breadcrumb-jsonld');
      } else if (pageId === 'faq') {
        removeJsonLdScript('studpal-breadcrumb-jsonld');
      } else if (pageId === 'contact') {
        removeJsonLdScript('studpal-contact-jsonld');
        removeJsonLdScript('studpal-breadcrumb-jsonld');
      } else if (
        pageId === 'privacy-policy' ||
        pageId === 'terms' ||
        pageId === 'cookie-policy'
      ) {
        removeJsonLdScript('studpal-breadcrumb-jsonld');
      }
    };
  }, [pageId]);
}

export function useBlogCategorySeo(cluster: TopicClusterDefinition | null): void {
  useEffect(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://studpal.app';

    if (!cluster) {
      document.title = 'Topic Not Found — StudPal Blog';
      upsertMetaTag(
        'name',
        'description',
        'The requested topic cluster could not be found on the StudPal Blog.'
      );
      removeJsonLdScript('studpal-category-jsonld');
      removeJsonLdScript('studpal-breadcrumb-jsonld');
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return;
    }

    const canonicalUrl = `${origin}/blog/category/${cluster.slug}`;
    document.title = cluster.seoTitle;

    upsertMetaTag('name', 'description', cluster.metaDescription);
    upsertMetaTag('property', 'og:type', 'website');
    upsertMetaTag('property', 'og:title', cluster.seoTitle);
    upsertMetaTag('property', 'og:description', cluster.metaDescription);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', cluster.seoTitle);
    upsertMetaTag('name', 'twitter:description', cluster.metaDescription);
    removeMetaTag('property', 'article:published_time');
    removeMetaTag('property', 'article:modified_time');
    removeMetaTag('property', 'article:section');
    upsertCanonicalLink(canonicalUrl);

    const clusterArticles = getArticlesByTopicCluster(cluster.id);

    upsertJsonLdScript('studpal-category-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${cluster.name} — StudPal Blog`,
      description: cluster.metaDescription,
      url: canonicalUrl,
      isPartOf: {
        '@type': 'Blog',
        name: 'Our Blog — StudPal',
        url: `${origin}/blog`,
      },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: clusterArticles.map((article, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: article.title,
          url: `${origin}/blog/${article.slug}`,
        })),
      },
    });

    upsertJsonLdScript(
      'studpal-breadcrumb-jsonld',
      buildBreadcrumbSchema([
        { name: 'Home', item: `${origin}/` },
        { name: 'Blog', item: `${origin}/blog` },
        { name: cluster.name, item: canonicalUrl },
      ])
    );

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });

    return () => {
      removeJsonLdScript('studpal-category-jsonld');
      removeJsonLdScript('studpal-breadcrumb-jsonld');
    };
  }, [cluster]);
}

export function useBlogArticleSeo(article: BlogArticleRecord | null): void {
  useEffect(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://studpal.app';

    if (!article) {
      document.title = 'Article Not Found — StudPal Blog';
      upsertMetaTag(
        'name',
        'description',
        'The requested article could not be found on the StudPal Blog.'
      );
      removeJsonLdScript('studpal-article-jsonld');
      removeJsonLdScript('studpal-breadcrumb-jsonld');
      removeJsonLdScript('studpal-faq-jsonld');
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return;
    }

    const canonicalUrl = `${origin}/blog/${article.slug}`;
    document.title = article.seo.seoTitle;

    upsertMetaTag('name', 'description', article.seo.metaDescription);
    upsertMetaTag('property', 'og:type', 'article');
    upsertMetaTag('property', 'og:title', article.seo.seoTitle);
    upsertMetaTag('property', 'og:description', article.seo.metaDescription);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    if (article.publishedAtIso) {
      upsertMetaTag('property', 'article:published_time', article.publishedAtIso);
    }
    if (article.updatedAtIso || article.publishedAtIso) {
      upsertMetaTag(
        'property',
        'article:modified_time',
        article.updatedAtIso || article.publishedAtIso || ''
      );
    }
    upsertMetaTag('property', 'article:section', article.category);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', article.seo.seoTitle);
    upsertMetaTag('name', 'twitter:description', article.seo.metaDescription);

    if (article.featuredImage?.src) {
      const imageUrl = article.featuredImage.src.startsWith('http')
        ? article.featuredImage.src
        : `${origin}${article.featuredImage.src}`;
      upsertMetaTag('property', 'og:image', imageUrl);
      upsertMetaTag('name', 'twitter:image', imageUrl);
    }

    upsertCanonicalLink(canonicalUrl);

    const articleSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.seo.metaDescription,
      datePublished: article.publishedAtIso,
      dateModified: article.updatedAtIso || article.publishedAtIso,
      articleSection: article.category,
      keywords: [article.seo.primaryKeyword, ...article.tags].join(', '),
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
      author: {
        '@type': 'Organization',
        name: article.author.name,
      },
      publisher: {
        '@type': 'Organization',
        name: 'StudPal',
      },
    };

    if (article.featuredImage?.src) {
      articleSchema.image = article.featuredImage.src.startsWith('http')
        ? article.featuredImage.src
        : `${origin}${article.featuredImage.src}`;
    }

    upsertJsonLdScript('studpal-article-jsonld', articleSchema);

    upsertJsonLdScript(
      'studpal-breadcrumb-jsonld',
      buildBreadcrumbSchema([
        { name: 'Home', item: `${origin}/` },
        { name: 'Blog', item: `${origin}/blog` },
        {
          name: article.category,
          item: `${origin}/blog/category/${article.categoryId}`,
        },
        { name: article.title, item: canonicalUrl },
      ])
    );

    if (article.faqs && article.faqs.length > 0) {
      upsertJsonLdScript('studpal-faq-jsonld', {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: article.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    } else {
      removeJsonLdScript('studpal-faq-jsonld');
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });

    return () => {
      removeJsonLdScript('studpal-article-jsonld');
      removeJsonLdScript('studpal-breadcrumb-jsonld');
      removeJsonLdScript('studpal-faq-jsonld');
    };
  }, [article]);
}
