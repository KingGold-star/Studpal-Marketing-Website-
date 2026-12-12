import { useEffect } from 'react';
import {
  BRAND_IDENTITY,
  OFFICIAL_ASSETS,
  PAGE_SEO_REGISTRY,
  PageRouteId,
  SITE_SEO_CONFIG,
  buildCanonicalUrl,
  resolveAbsoluteAssetUrl,
  resolveCanonicalOrigin,
} from '../config/site';
import {
  BlogArticleRecord,
  TOPIC_CLUSTERS,
  TopicClusterDefinition,
  getArticlesByTopicCluster,
  getPublishedArticles,
} from '../config/blogData';
import { FAQ_ENTRIES } from '../config/faqData';
import { PRICING_BILLING_CONFIG, PRICING_FAQ_ITEMS } from '../config/pricingData';

const MANAGED_JSONLD_IDS = [
  'studpal-initial-jsonld',
  'studpal-home-jsonld',
  'studpal-webpage-jsonld',
  'studpal-blog-jsonld',
  'studpal-category-jsonld',
  'studpal-article-jsonld',
  'studpal-pricing-jsonld',
  'studpal-faq-jsonld',
  'studpal-contact-jsonld',
  'studpal-breadcrumb-jsonld',
] as const;

type ManagedJsonLdId = (typeof MANAGED_JSONLD_IDS)[number];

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

function removeCanonicalLink(): void {
  const link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (link) {
    link.remove();
  }
}

function upsertJsonLdScript(id: ManagedJsonLdId, schemaObject: Record<string, unknown>): void {
  let script = document.head.querySelector<HTMLScriptElement>(`script#${id}`);
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(schemaObject);
}

function clearManagedJsonLdScripts(keepIds: readonly ManagedJsonLdId[] = []): void {
  const keepSet = new Set<string>(keepIds);
  for (const id of MANAGED_JSONLD_IDS) {
    if (!keepSet.has(id)) {
      const script = document.head.querySelector<HTMLScriptElement>(`script#${id}`);
      if (script) {
        script.remove();
      }
    }
  }
}

export function buildRobotsDirective(isIndexable: boolean): string {
  return isIndexable ? SITE_SEO_CONFIG.defaultRobots : SITE_SEO_CONFIG.noindexRobots;
}

export function buildOrganizationSchema(origin: string = resolveCanonicalOrigin()): Record<string, unknown> {
  const homeUrl = buildCanonicalUrl('/', origin);
  return {
    '@type': 'Organization',
    '@id': `${homeUrl}#organization`,
    name: BRAND_IDENTITY.name,
    url: homeUrl,
    logo: {
      '@type': 'ImageObject',
      url: resolveAbsoluteAssetUrl(OFFICIAL_ASSETS.myloMascot.src, origin),
      width: OFFICIAL_ASSETS.myloMascot.width,
      height: OFFICIAL_ASSETS.myloMascot.height,
    },
    description: BRAND_IDENTITY.tagline,
  };
}

export function buildWebSiteSchema(
  origin: string = resolveCanonicalOrigin(),
  description: string = SITE_SEO_CONFIG.defaultDescription
): Record<string, unknown> {
  const homeUrl = buildCanonicalUrl('/', origin);
  return {
    '@type': 'WebSite',
    '@id': `${homeUrl}#website`,
    name: SITE_SEO_CONFIG.siteName,
    url: homeUrl,
    inLanguage: SITE_SEO_CONFIG.language,
    description,
    publisher: {
      '@id': `${homeUrl}#organization`,
    },
  };
}

export function buildBreadcrumbSchema(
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

interface SocialMetaInput {
  title: string;
  description: string;
  url: string;
  type: 'website' | 'article';
  imageUrl: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
}

function applyCoreDocumentHead(meta: SocialMetaInput & { robots: string; includeCanonical: boolean }): void {
  document.title = meta.title;
  upsertMetaTag('name', 'description', meta.description);
  upsertMetaTag('name', 'robots', meta.robots);

  if (meta.includeCanonical) {
    upsertCanonicalLink(meta.url);
  } else {
    removeCanonicalLink();
  }

  upsertMetaTag('property', 'og:locale', SITE_SEO_CONFIG.ogLocale);
  upsertMetaTag('property', 'og:site_name', SITE_SEO_CONFIG.siteName);
  upsertMetaTag('property', 'og:type', meta.type);
  upsertMetaTag('property', 'og:title', meta.title);
  upsertMetaTag('property', 'og:description', meta.description);
  upsertMetaTag('property', 'og:url', meta.url);
  upsertMetaTag('property', 'og:image', meta.imageUrl);
  upsertMetaTag('property', 'og:image:alt', meta.imageAlt);
  upsertMetaTag('property', 'og:image:width', String(meta.imageWidth));
  upsertMetaTag('property', 'og:image:height', String(meta.imageHeight));

  upsertMetaTag('name', 'twitter:card', SITE_SEO_CONFIG.twitterCard);
  upsertMetaTag('name', 'twitter:title', meta.title);
  upsertMetaTag('name', 'twitter:description', meta.description);
  upsertMetaTag('name', 'twitter:image', meta.imageUrl);
  upsertMetaTag('name', 'twitter:image:alt', meta.imageAlt);
}

export function usePageSeo(pageId: PageRouteId | 'not-found'): void {
  useEffect(() => {
    const metadata = PAGE_SEO_REGISTRY[pageId];
    const origin = resolveCanonicalOrigin();
    const homeUrl = buildCanonicalUrl('/', origin);
    const isNotFound = pageId === 'not-found';
    const canonicalUrl = isNotFound
      ? buildCanonicalUrl(
          typeof window !== 'undefined' ? window.location.pathname : '/404',
          origin
        )
      : buildCanonicalUrl(metadata.path, origin);

    const defaultImageUrl = resolveAbsoluteAssetUrl(SITE_SEO_CONFIG.defaultOgImage.src, origin);

    applyCoreDocumentHead({
      title: metadata.documentTitle,
      description: metadata.metaDescription,
      url: canonicalUrl,
      type: 'website',
      robots: buildRobotsDirective(!isNotFound),
      includeCanonical: !isNotFound,
      imageUrl: defaultImageUrl,
      imageAlt: SITE_SEO_CONFIG.defaultOgImage.alt,
      imageWidth: SITE_SEO_CONFIG.defaultOgImage.width,
      imageHeight: SITE_SEO_CONFIG.defaultOgImage.height,
    });

    removeMetaTag('property', 'article:published_time');
    removeMetaTag('property', 'article:modified_time');
    removeMetaTag('property', 'article:section');

    if (pageId === 'home') {
      clearManagedJsonLdScripts(['studpal-home-jsonld']);
      upsertJsonLdScript('studpal-home-jsonld', {
        '@context': 'https://schema.org',
        '@graph': [
          buildOrganizationSchema(origin),
          buildWebSiteSchema(origin, metadata.metaDescription),
          {
            '@type': 'SoftwareApplication',
            name: BRAND_IDENTITY.name,
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'Android, iOS',
            url: homeUrl,
            description: metadata.metaDescription,
            publisher: {
              '@id': `${homeUrl}#organization`,
            },
            offers: {
              '@type': 'Offer',
              name: 'StudPal Free',
              price: '0',
              priceCurrency: PRICING_BILLING_CONFIG.currencyCode,
            },
          },
        ],
      });
    } else if (pageId === 'how-it-works') {
      clearManagedJsonLdScripts(['studpal-webpage-jsonld', 'studpal-breadcrumb-jsonld']);
      upsertJsonLdScript('studpal-webpage-jsonld', {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: metadata.documentTitle,
        description: metadata.metaDescription,
        url: canonicalUrl,
        inLanguage: SITE_SEO_CONFIG.language,
        isPartOf: {
          '@id': `${homeUrl}#website`,
        },
        about: {
          '@type': 'SoftwareApplication',
          name: BRAND_IDENTITY.name,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Android, iOS',
        },
      });
      upsertJsonLdScript(
        'studpal-breadcrumb-jsonld',
        buildBreadcrumbSchema([
          { name: 'Home', item: homeUrl },
          { name: 'How It Works', item: canonicalUrl },
        ])
      );
    } else if (pageId === 'blog') {
      clearManagedJsonLdScripts(['studpal-blog-jsonld', 'studpal-breadcrumb-jsonld']);
      const articles = getPublishedArticles();
      upsertJsonLdScript('studpal-blog-jsonld', {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Our Blog — StudPal',
        description: metadata.metaDescription,
        url: canonicalUrl,
        inLanguage: SITE_SEO_CONFIG.language,
        publisher: buildOrganizationSchema(origin),
        blogPost: articles.slice(0, 30).map((article) => ({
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
          url: buildCanonicalUrl(`/blog/${article.slug}`, origin),
        })),
      });

      upsertJsonLdScript(
        'studpal-breadcrumb-jsonld',
        buildBreadcrumbSchema([
          { name: 'Home', item: homeUrl },
          { name: 'Blog', item: canonicalUrl },
        ])
      );
    } else if (pageId === 'pricing') {
      clearManagedJsonLdScripts([
        'studpal-pricing-jsonld',
        'studpal-faq-jsonld',
        'studpal-breadcrumb-jsonld',
      ]);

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
        name: BRAND_IDENTITY.name,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Android, iOS',
        url: canonicalUrl,
        description: metadata.metaDescription,
        publisher: buildOrganizationSchema(origin),
        offers,
      });

      const verifiedPricingFaqs = PRICING_FAQ_ITEMS.filter((faq) => !faq.needsConfiguration);
      if (verifiedPricingFaqs.length > 0) {
        upsertJsonLdScript('studpal-faq-jsonld', {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: verifiedPricingFaqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        });
      }

      upsertJsonLdScript(
        'studpal-breadcrumb-jsonld',
        buildBreadcrumbSchema([
          { name: 'Home', item: homeUrl },
          { name: 'Pricing', item: canonicalUrl },
        ])
      );
    } else if (pageId === 'faq') {
      clearManagedJsonLdScripts([
        'studpal-webpage-jsonld',
        'studpal-faq-jsonld',
        'studpal-breadcrumb-jsonld',
      ]);

      upsertJsonLdScript('studpal-webpage-jsonld', {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: metadata.documentTitle,
        description: metadata.metaDescription,
        url: canonicalUrl,
        inLanguage: SITE_SEO_CONFIG.language,
      });

      const verifiedFaqs = FAQ_ENTRIES.filter((entry) => !entry.needsReview);
      if (verifiedFaqs.length > 0) {
        upsertJsonLdScript('studpal-faq-jsonld', {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: verifiedFaqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        });
      }

      upsertJsonLdScript(
        'studpal-breadcrumb-jsonld',
        buildBreadcrumbSchema([
          { name: 'Home', item: homeUrl },
          { name: 'FAQ', item: canonicalUrl },
        ])
      );
    } else if (pageId === 'contact') {
      clearManagedJsonLdScripts(['studpal-contact-jsonld', 'studpal-breadcrumb-jsonld']);

      upsertJsonLdScript('studpal-contact-jsonld', {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: metadata.documentTitle,
        description: metadata.metaDescription,
        url: canonicalUrl,
        inLanguage: SITE_SEO_CONFIG.language,
        mainEntity: buildOrganizationSchema(origin),
      });

      upsertJsonLdScript(
        'studpal-breadcrumb-jsonld',
        buildBreadcrumbSchema([
          { name: 'Home', item: homeUrl },
          { name: 'Contact', item: canonicalUrl },
        ])
      );
    } else if (
      pageId === 'privacy-policy' ||
      pageId === 'terms' ||
      pageId === 'cookie-policy'
    ) {
      clearManagedJsonLdScripts(['studpal-webpage-jsonld', 'studpal-breadcrumb-jsonld']);

      const breadcrumbLabel =
        pageId === 'privacy-policy'
          ? 'Privacy Policy'
          : pageId === 'terms'
            ? 'Terms & Conditions'
            : 'Cookie Policy';

      upsertJsonLdScript('studpal-webpage-jsonld', {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: metadata.documentTitle,
        description: metadata.metaDescription,
        url: canonicalUrl,
        inLanguage: SITE_SEO_CONFIG.language,
        publisher: buildOrganizationSchema(origin),
      });

      upsertJsonLdScript(
        'studpal-breadcrumb-jsonld',
        buildBreadcrumbSchema([
          { name: 'Home', item: homeUrl },
          { name: breadcrumbLabel, item: canonicalUrl },
        ])
      );
    } else {
      clearManagedJsonLdScripts([]);
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });

    return () => {
      clearManagedJsonLdScripts([]);
    };
  }, [pageId]);
}

export function useBlogCategorySeo(cluster: TopicClusterDefinition | null): void {
  useEffect(() => {
    const origin = resolveCanonicalOrigin();
    const homeUrl = buildCanonicalUrl('/', origin);
    const blogUrl = buildCanonicalUrl('/blog', origin);
    const defaultImageUrl = resolveAbsoluteAssetUrl(SITE_SEO_CONFIG.defaultOgImage.src, origin);

    if (!cluster) {
      clearManagedJsonLdScripts([]);
      applyCoreDocumentHead({
        title: 'Topic Not Found — StudPal Blog',
        description: 'The requested topic cluster could not be found on the StudPal Blog.',
        url: blogUrl,
        type: 'website',
        robots: buildRobotsDirective(false),
        includeCanonical: false,
        imageUrl: defaultImageUrl,
        imageAlt: SITE_SEO_CONFIG.defaultOgImage.alt,
        imageWidth: SITE_SEO_CONFIG.defaultOgImage.width,
        imageHeight: SITE_SEO_CONFIG.defaultOgImage.height,
      });
      removeMetaTag('property', 'article:published_time');
      removeMetaTag('property', 'article:modified_time');
      removeMetaTag('property', 'article:section');
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return;
    }

    const canonicalUrl = buildCanonicalUrl(`/blog/category/${cluster.slug}`, origin);
    const clusterArticles = getArticlesByTopicCluster(cluster.id);
    const leadImage = clusterArticles[0]?.featuredImage;
    const ogImageUrl = leadImage?.src
      ? resolveAbsoluteAssetUrl(leadImage.src, origin)
      : defaultImageUrl;

    applyCoreDocumentHead({
      title: cluster.seoTitle,
      description: cluster.metaDescription,
      url: canonicalUrl,
      type: 'website',
      robots: buildRobotsDirective(true),
      includeCanonical: true,
      imageUrl: ogImageUrl,
      imageAlt: leadImage?.alt || `${cluster.name} — StudPal Blog`,
      imageWidth: leadImage?.src ? 1376 : SITE_SEO_CONFIG.defaultOgImage.width,
      imageHeight: leadImage?.src ? 768 : SITE_SEO_CONFIG.defaultOgImage.height,
    });

    removeMetaTag('property', 'article:published_time');
    removeMetaTag('property', 'article:modified_time');
    removeMetaTag('property', 'article:section');

    clearManagedJsonLdScripts(['studpal-category-jsonld', 'studpal-breadcrumb-jsonld']);

    upsertJsonLdScript('studpal-category-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${cluster.name} — StudPal Blog`,
      description: cluster.metaDescription,
      url: canonicalUrl,
      inLanguage: SITE_SEO_CONFIG.language,
      isPartOf: {
        '@type': 'Blog',
        name: 'Our Blog — StudPal',
        url: blogUrl,
      },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: clusterArticles.map((article, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: article.title,
          url: buildCanonicalUrl(`/blog/${article.slug}`, origin),
        })),
      },
    });

    upsertJsonLdScript(
      'studpal-breadcrumb-jsonld',
      buildBreadcrumbSchema([
        { name: 'Home', item: homeUrl },
        { name: 'Blog', item: blogUrl },
        { name: cluster.name, item: canonicalUrl },
      ])
    );

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });

    return () => {
      clearManagedJsonLdScripts([]);
    };
  }, [cluster]);
}

export function useBlogArticleSeo(article: BlogArticleRecord | null): void {
  useEffect(() => {
    const origin = resolveCanonicalOrigin();
    const homeUrl = buildCanonicalUrl('/', origin);
    const blogUrl = buildCanonicalUrl('/blog', origin);
    const defaultImageUrl = resolveAbsoluteAssetUrl(SITE_SEO_CONFIG.defaultOgImage.src, origin);

    if (!article) {
      clearManagedJsonLdScripts([]);
      applyCoreDocumentHead({
        title: 'Article Not Found — StudPal Blog',
        description: 'The requested article could not be found on the StudPal Blog.',
        url: blogUrl,
        type: 'website',
        robots: buildRobotsDirective(false),
        includeCanonical: false,
        imageUrl: defaultImageUrl,
        imageAlt: SITE_SEO_CONFIG.defaultOgImage.alt,
        imageWidth: SITE_SEO_CONFIG.defaultOgImage.width,
        imageHeight: SITE_SEO_CONFIG.defaultOgImage.height,
      });
      removeMetaTag('property', 'article:published_time');
      removeMetaTag('property', 'article:modified_time');
      removeMetaTag('property', 'article:section');
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return;
    }

    const canonicalUrl = buildCanonicalUrl(`/blog/${article.slug}`, origin);
    const cluster = TOPIC_CLUSTERS.find((item) => item.id === article.categoryId);
    const categorySlug = cluster ? cluster.slug : article.categoryId;
    const categoryUrl = buildCanonicalUrl(`/blog/category/${categorySlug}`, origin);

    const imageUrl = article.featuredImage?.src
      ? resolveAbsoluteAssetUrl(article.featuredImage.src, origin)
      : defaultImageUrl;
    const imageAlt = article.featuredImage?.alt || article.title;
    const imageWidth = article.featuredImage?.src ? 1376 : SITE_SEO_CONFIG.defaultOgImage.width;
    const imageHeight = article.featuredImage?.src ? 768 : SITE_SEO_CONFIG.defaultOgImage.height;

    applyCoreDocumentHead({
      title: article.seo.seoTitle,
      description: article.seo.metaDescription,
      url: canonicalUrl,
      type: 'article',
      robots: buildRobotsDirective(true),
      includeCanonical: true,
      imageUrl,
      imageAlt,
      imageWidth,
      imageHeight,
    });

    if (article.publishedAtIso) {
      upsertMetaTag('property', 'article:published_time', article.publishedAtIso);
    } else {
      removeMetaTag('property', 'article:published_time');
    }

    if (article.updatedAtIso || article.publishedAtIso) {
      upsertMetaTag(
        'property',
        'article:modified_time',
        article.updatedAtIso || article.publishedAtIso || ''
      );
    } else {
      removeMetaTag('property', 'article:modified_time');
    }

    upsertMetaTag('property', 'article:section', article.category);

    const keepIds: ManagedJsonLdId[] = ['studpal-article-jsonld', 'studpal-breadcrumb-jsonld'];
    if (article.faqs && article.faqs.length > 0) {
      keepIds.push('studpal-faq-jsonld');
    }
    clearManagedJsonLdScripts(keepIds);

    const articleSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: article.title,
      description: article.seo.metaDescription,
      datePublished: article.publishedAtIso,
      dateModified: article.updatedAtIso || article.publishedAtIso,
      inLanguage: SITE_SEO_CONFIG.language,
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
      publisher: buildOrganizationSchema(origin),
      image: {
        '@type': 'ImageObject',
        url: imageUrl,
        width: imageWidth,
        height: imageHeight,
      },
    };

    upsertJsonLdScript('studpal-article-jsonld', articleSchema);

    upsertJsonLdScript(
      'studpal-breadcrumb-jsonld',
      buildBreadcrumbSchema([
        { name: 'Home', item: homeUrl },
        { name: 'Blog', item: blogUrl },
        { name: article.category, item: categoryUrl },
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
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });

    return () => {
      clearManagedJsonLdScripts([]);
    };
  }, [article]);
}
