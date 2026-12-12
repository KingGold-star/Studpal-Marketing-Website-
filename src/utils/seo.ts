import { useEffect } from 'react';
import {
  SiteDomainConfig,
  buildCanonicalUrl,
  getGscVerificationMetaToken,
  getProductionBaseUrl,
  getRobotsMetaContent,
  resolveAbsoluteAssetUrl,
  siteConfig,
} from '../config/seo';
import {
  BRAND_IDENTITY,
  OFFICIAL_ASSETS,
  PAGE_SEO_REGISTRY,
  PageRouteId,
  SITE_SEO_CONFIG,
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

/**
 * Synchronises the optional `<meta name="google-site-verification" content="..." />` tag.
 * Injects ONLY when `verificationMethod === 'html_meta'` and a real non-empty token is configured.
 * Removes any stale verification tag otherwise.
 */
export function syncGscVerificationMetaTag(config: SiteDomainConfig = siteConfig): void {
  if (typeof document === 'undefined') return;
  const token = getGscVerificationMetaToken(config);
  if (token) {
    upsertMetaTag('name', 'google-site-verification', token);
  } else {
    removeMetaTag('name', 'google-site-verification');
  }
}

export function buildRobotsDirective(
  isIndexable: boolean,
  config: SiteDomainConfig = siteConfig
): string {
  return getRobotsMetaContent(isIndexable, config);
}

export function buildOrganizationSchema(
  origin: string | null = getProductionBaseUrl(siteConfig)
): Record<string, unknown> {
  const homeUrl = origin ? buildCanonicalUrl('/', origin) : null;
  const logoUrl = origin ? resolveAbsoluteAssetUrl(OFFICIAL_ASSETS.myloMascot.src, origin) : null;

  return {
    '@type': 'Organization',
    ...(homeUrl ? { '@id': `${homeUrl}#organization`, url: homeUrl } : {}),
    name: BRAND_IDENTITY.name,
    ...(logoUrl
      ? {
          logo: {
            '@type': 'ImageObject',
            url: logoUrl,
            width: OFFICIAL_ASSETS.myloMascot.width,
            height: OFFICIAL_ASSETS.myloMascot.height,
          },
        }
      : {}),
    description: BRAND_IDENTITY.tagline,
  };
}

export function buildWebSiteSchema(
  origin: string | null = getProductionBaseUrl(siteConfig),
  description: string = SITE_SEO_CONFIG.defaultDescription
): Record<string, unknown> {
  const homeUrl = origin ? buildCanonicalUrl('/', origin) : null;

  return {
    '@type': 'WebSite',
    ...(homeUrl ? { '@id': `${homeUrl}#website`, url: homeUrl } : {}),
    name: SITE_SEO_CONFIG.siteName,
    inLanguage: SITE_SEO_CONFIG.language,
    description,
    publisher: homeUrl ? { '@id': `${homeUrl}#organization` } : buildOrganizationSchema(null),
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
  canonicalUrl: string | null;
  type: 'website' | 'article';
  imageUrl: string | null;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
}

function applyCoreDocumentHead(
  meta: SocialMetaInput & { robots: string; includeCanonical: boolean }
): void {
  document.title = meta.title;
  upsertMetaTag('name', 'description', meta.description);
  upsertMetaTag('name', 'robots', meta.robots);
  syncGscVerificationMetaTag(siteConfig);

  if (meta.includeCanonical && meta.canonicalUrl) {
    upsertCanonicalLink(meta.canonicalUrl);
  } else {
    removeCanonicalLink();
  }

  upsertMetaTag('property', 'og:locale', SITE_SEO_CONFIG.ogLocale);
  upsertMetaTag('property', 'og:site_name', SITE_SEO_CONFIG.siteName);
  upsertMetaTag('property', 'og:type', meta.type);
  upsertMetaTag('property', 'og:title', meta.title);
  upsertMetaTag('property', 'og:description', meta.description);

  if (meta.canonicalUrl) {
    upsertMetaTag('property', 'og:url', meta.canonicalUrl);
  } else {
    removeMetaTag('property', 'og:url');
  }

  if (meta.imageUrl) {
    upsertMetaTag('property', 'og:image', meta.imageUrl);
    upsertMetaTag('property', 'og:image:alt', meta.imageAlt);
    upsertMetaTag('property', 'og:image:width', String(meta.imageWidth));
    upsertMetaTag('property', 'og:image:height', String(meta.imageHeight));
  } else {
    removeMetaTag('property', 'og:image');
    removeMetaTag('property', 'og:image:alt');
    removeMetaTag('property', 'og:image:width');
    removeMetaTag('property', 'og:image:height');
  }

  upsertMetaTag('name', 'twitter:card', SITE_SEO_CONFIG.twitterCard);
  upsertMetaTag('name', 'twitter:title', meta.title);
  upsertMetaTag('name', 'twitter:description', meta.description);

  if (meta.imageUrl) {
    upsertMetaTag('name', 'twitter:image', meta.imageUrl);
    upsertMetaTag('name', 'twitter:image:alt', meta.imageAlt);
  } else {
    removeMetaTag('name', 'twitter:image');
    removeMetaTag('name', 'twitter:image:alt');
  }
}

export function usePageSeo(pageId: PageRouteId | 'not-found'): void {
  useEffect(() => {
    const metadata = PAGE_SEO_REGISTRY[pageId];
    const origin = getProductionBaseUrl(siteConfig);
    const homeUrl = origin ? buildCanonicalUrl('/', origin) : null;
    const isNotFound = pageId === 'not-found';
    const canonicalUrl =
      !isNotFound && origin ? buildCanonicalUrl(metadata.path, origin) : null;
    const defaultImageUrl = origin
      ? resolveAbsoluteAssetUrl(SITE_SEO_CONFIG.defaultOgImage.src, origin)
      : null;

    applyCoreDocumentHead({
      title: metadata.documentTitle,
      description: metadata.metaDescription,
      canonicalUrl,
      type: 'website',
      robots: buildRobotsDirective(!isNotFound, siteConfig),
      includeCanonical: !isNotFound && Boolean(canonicalUrl),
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
            ...(homeUrl ? { url: homeUrl, publisher: { '@id': `${homeUrl}#organization` } } : {}),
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
    } else if (pageId === 'how-it-works') {
      const keepIds: ManagedJsonLdId[] = ['studpal-webpage-jsonld'];
      if (homeUrl && canonicalUrl) keepIds.push('studpal-breadcrumb-jsonld');
      clearManagedJsonLdScripts(keepIds);

      upsertJsonLdScript('studpal-webpage-jsonld', {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: metadata.documentTitle,
        description: metadata.metaDescription,
        ...(canonicalUrl ? { url: canonicalUrl } : {}),
        inLanguage: SITE_SEO_CONFIG.language,
        ...(homeUrl ? { isPartOf: { '@id': `${homeUrl}#website` } } : {}),
        about: {
          '@type': 'SoftwareApplication',
          name: BRAND_IDENTITY.name,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Android, iOS',
        },
      });
      if (homeUrl && canonicalUrl) {
        upsertJsonLdScript(
          'studpal-breadcrumb-jsonld',
          buildBreadcrumbSchema([
            { name: 'Home', item: homeUrl },
            { name: 'How It Works', item: canonicalUrl },
          ])
        );
      }
    } else if (pageId === 'blog') {
      const keepIds: ManagedJsonLdId[] = ['studpal-blog-jsonld'];
      if (homeUrl && canonicalUrl) keepIds.push('studpal-breadcrumb-jsonld');
      clearManagedJsonLdScripts(keepIds);

      const articles = getPublishedArticles();
      upsertJsonLdScript('studpal-blog-jsonld', {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Our Blog — StudPal',
        description: metadata.metaDescription,
        ...(canonicalUrl ? { url: canonicalUrl } : {}),
        inLanguage: SITE_SEO_CONFIG.language,
        publisher: buildOrganizationSchema(origin),
        blogPost: articles.slice(0, 30).map((article) => {
          const postUrl = origin ? buildCanonicalUrl(`/blog/${article.slug}`, origin) : null;
          return {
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
            ...(postUrl ? { url: postUrl } : {}),
          };
        }),
      });

      if (homeUrl && canonicalUrl) {
        upsertJsonLdScript(
          'studpal-breadcrumb-jsonld',
          buildBreadcrumbSchema([
            { name: 'Home', item: homeUrl },
            { name: 'Blog', item: canonicalUrl },
          ])
        );
      }
    } else if (pageId === 'pricing') {
      const verifiedPricingFaqs = PRICING_FAQ_ITEMS.filter((faq) => !faq.needsConfiguration);
      const keepIds: ManagedJsonLdId[] = ['studpal-pricing-jsonld'];
      if (verifiedPricingFaqs.length > 0) keepIds.push('studpal-faq-jsonld');
      if (homeUrl && canonicalUrl) keepIds.push('studpal-breadcrumb-jsonld');
      clearManagedJsonLdScripts(keepIds);

      const offers: Record<string, unknown>[] = [
        {
          '@type': 'Offer',
          name: 'StudPal Free',
          price: '0',
          priceCurrency: PRICING_BILLING_CONFIG.currencyCode,
          ...(canonicalUrl ? { url: canonicalUrl } : {}),
        },
      ];

      if (PRICING_BILLING_CONFIG.premiumMonthlyPrice !== null) {
        offers.push({
          '@type': 'Offer',
          name: 'StudPal Premium (Monthly)',
          price: String(PRICING_BILLING_CONFIG.premiumMonthlyPrice),
          priceCurrency: PRICING_BILLING_CONFIG.currencyCode,
          ...(canonicalUrl ? { url: canonicalUrl } : {}),
        });
      }

      if (PRICING_BILLING_CONFIG.premiumYearlyPrice !== null) {
        offers.push({
          '@type': 'Offer',
          name: 'StudPal Premium (Yearly)',
          price: String(PRICING_BILLING_CONFIG.premiumYearlyPrice),
          priceCurrency: PRICING_BILLING_CONFIG.currencyCode,
          ...(canonicalUrl ? { url: canonicalUrl } : {}),
        });
      }

      upsertJsonLdScript('studpal-pricing-jsonld', {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: BRAND_IDENTITY.name,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Android, iOS',
        ...(canonicalUrl ? { url: canonicalUrl } : {}),
        description: metadata.metaDescription,
        publisher: buildOrganizationSchema(origin),
        offers,
      });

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

      if (homeUrl && canonicalUrl) {
        upsertJsonLdScript(
          'studpal-breadcrumb-jsonld',
          buildBreadcrumbSchema([
            { name: 'Home', item: homeUrl },
            { name: 'Pricing', item: canonicalUrl },
          ])
        );
      }
    } else if (pageId === 'faq') {
      const verifiedFaqs = FAQ_ENTRIES.filter((entry) => !entry.needsReview);
      const keepIds: ManagedJsonLdId[] = ['studpal-webpage-jsonld'];
      if (verifiedFaqs.length > 0) keepIds.push('studpal-faq-jsonld');
      if (homeUrl && canonicalUrl) keepIds.push('studpal-breadcrumb-jsonld');
      clearManagedJsonLdScripts(keepIds);

      upsertJsonLdScript('studpal-webpage-jsonld', {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: metadata.documentTitle,
        description: metadata.metaDescription,
        ...(canonicalUrl ? { url: canonicalUrl } : {}),
        inLanguage: SITE_SEO_CONFIG.language,
      });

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

      if (homeUrl && canonicalUrl) {
        upsertJsonLdScript(
          'studpal-breadcrumb-jsonld',
          buildBreadcrumbSchema([
            { name: 'Home', item: homeUrl },
            { name: 'FAQ', item: canonicalUrl },
          ])
        );
      }
    } else if (pageId === 'contact') {
      const keepIds: ManagedJsonLdId[] = ['studpal-contact-jsonld'];
      if (homeUrl && canonicalUrl) keepIds.push('studpal-breadcrumb-jsonld');
      clearManagedJsonLdScripts(keepIds);

      upsertJsonLdScript('studpal-contact-jsonld', {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: metadata.documentTitle,
        description: metadata.metaDescription,
        ...(canonicalUrl ? { url: canonicalUrl } : {}),
        inLanguage: SITE_SEO_CONFIG.language,
        mainEntity: buildOrganizationSchema(origin),
      });

      if (homeUrl && canonicalUrl) {
        upsertJsonLdScript(
          'studpal-breadcrumb-jsonld',
          buildBreadcrumbSchema([
            { name: 'Home', item: homeUrl },
            { name: 'Contact', item: canonicalUrl },
          ])
        );
      }
    } else if (
      pageId === 'privacy-policy' ||
      pageId === 'terms' ||
      pageId === 'cookie-policy'
    ) {
      const keepIds: ManagedJsonLdId[] = ['studpal-webpage-jsonld'];
      if (homeUrl && canonicalUrl) keepIds.push('studpal-breadcrumb-jsonld');
      clearManagedJsonLdScripts(keepIds);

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
        ...(canonicalUrl ? { url: canonicalUrl } : {}),
        inLanguage: SITE_SEO_CONFIG.language,
        publisher: buildOrganizationSchema(origin),
      });

      if (homeUrl && canonicalUrl) {
        upsertJsonLdScript(
          'studpal-breadcrumb-jsonld',
          buildBreadcrumbSchema([
            { name: 'Home', item: homeUrl },
            { name: breadcrumbLabel, item: canonicalUrl },
          ])
        );
      }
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
    const origin = getProductionBaseUrl(siteConfig);
    const homeUrl = origin ? buildCanonicalUrl('/', origin) : null;
    const blogUrl = origin ? buildCanonicalUrl('/blog', origin) : null;
    const defaultImageUrl = origin
      ? resolveAbsoluteAssetUrl(SITE_SEO_CONFIG.defaultOgImage.src, origin)
      : null;

    if (!cluster) {
      clearManagedJsonLdScripts([]);
      applyCoreDocumentHead({
        title: 'Topic Not Found — StudPal Blog',
        description: 'The requested topic cluster could not be found on the StudPal Blog.',
        canonicalUrl: null,
        type: 'website',
        robots: buildRobotsDirective(false, siteConfig),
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

    const canonicalUrl = origin
      ? buildCanonicalUrl(`/blog/category/${cluster.slug}`, origin)
      : null;
    const clusterArticles = getArticlesByTopicCluster(cluster.id);
    const leadImage = clusterArticles[0]?.featuredImage;
    const ogImageUrl =
      origin && leadImage?.src
        ? resolveAbsoluteAssetUrl(leadImage.src, origin)
        : defaultImageUrl;

    applyCoreDocumentHead({
      title: cluster.seoTitle,
      description: cluster.metaDescription,
      canonicalUrl,
      type: 'website',
      robots: buildRobotsDirective(true, siteConfig),
      includeCanonical: Boolean(canonicalUrl),
      imageUrl: ogImageUrl,
      imageAlt: leadImage?.alt || `${cluster.name} — StudPal Blog`,
      imageWidth: leadImage?.src ? 1376 : SITE_SEO_CONFIG.defaultOgImage.width,
      imageHeight: leadImage?.src ? 768 : SITE_SEO_CONFIG.defaultOgImage.height,
    });

    removeMetaTag('property', 'article:published_time');
    removeMetaTag('property', 'article:modified_time');
    removeMetaTag('property', 'article:section');

    const keepIds: ManagedJsonLdId[] = ['studpal-category-jsonld'];
    if (homeUrl && blogUrl && canonicalUrl) keepIds.push('studpal-breadcrumb-jsonld');
    clearManagedJsonLdScripts(keepIds);

    upsertJsonLdScript('studpal-category-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${cluster.name} — StudPal Blog`,
      description: cluster.metaDescription,
      ...(canonicalUrl ? { url: canonicalUrl } : {}),
      inLanguage: SITE_SEO_CONFIG.language,
      isPartOf: {
        '@type': 'Blog',
        name: 'Our Blog — StudPal',
        ...(blogUrl ? { url: blogUrl } : {}),
      },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: clusterArticles.map((article, index) => {
          const itemUrl = origin ? buildCanonicalUrl(`/blog/${article.slug}`, origin) : null;
          return {
            '@type': 'ListItem',
            position: index + 1,
            name: article.title,
            ...(itemUrl ? { url: itemUrl } : {}),
          };
        }),
      },
    });

    if (homeUrl && blogUrl && canonicalUrl) {
      upsertJsonLdScript(
        'studpal-breadcrumb-jsonld',
        buildBreadcrumbSchema([
          { name: 'Home', item: homeUrl },
          { name: 'Blog', item: blogUrl },
          { name: cluster.name, item: canonicalUrl },
        ])
      );
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });

    return () => {
      clearManagedJsonLdScripts([]);
    };
  }, [cluster]);
}

export function useBlogArticleSeo(article: BlogArticleRecord | null): void {
  useEffect(() => {
    const origin = getProductionBaseUrl(siteConfig);
    const homeUrl = origin ? buildCanonicalUrl('/', origin) : null;
    const blogUrl = origin ? buildCanonicalUrl('/blog', origin) : null;
    const defaultImageUrl = origin
      ? resolveAbsoluteAssetUrl(SITE_SEO_CONFIG.defaultOgImage.src, origin)
      : null;

    if (!article) {
      clearManagedJsonLdScripts([]);
      applyCoreDocumentHead({
        title: 'Article Not Found — StudPal Blog',
        description: 'The requested article could not be found on the StudPal Blog.',
        canonicalUrl: null,
        type: 'website',
        robots: buildRobotsDirective(false, siteConfig),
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

    const canonicalUrl = origin ? buildCanonicalUrl(`/blog/${article.slug}`, origin) : null;
    const cluster = TOPIC_CLUSTERS.find((item) => item.id === article.categoryId);
    const categorySlug = cluster ? cluster.slug : article.categoryId;
    const categoryUrl = origin
      ? buildCanonicalUrl(`/blog/category/${categorySlug}`, origin)
      : null;

    const imageUrl =
      origin && article.featuredImage?.src
        ? resolveAbsoluteAssetUrl(article.featuredImage.src, origin)
        : defaultImageUrl;
    const imageAlt = article.featuredImage?.alt || article.title;
    const imageWidth = article.featuredImage?.src ? 1376 : SITE_SEO_CONFIG.defaultOgImage.width;
    const imageHeight = article.featuredImage?.src ? 768 : SITE_SEO_CONFIG.defaultOgImage.height;

    applyCoreDocumentHead({
      title: article.seo.seoTitle,
      description: article.seo.metaDescription,
      canonicalUrl,
      type: 'article',
      robots: buildRobotsDirective(true, siteConfig),
      includeCanonical: Boolean(canonicalUrl),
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

    const keepIds: ManagedJsonLdId[] = ['studpal-article-jsonld'];
    if (homeUrl && blogUrl && categoryUrl && canonicalUrl) {
      keepIds.push('studpal-breadcrumb-jsonld');
    }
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
      ...(canonicalUrl
        ? {
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': canonicalUrl,
            },
          }
        : {}),
      author: {
        '@type': 'Organization',
        name: article.author.name,
      },
      publisher: buildOrganizationSchema(origin),
      ...(imageUrl
        ? {
            image: {
              '@type': 'ImageObject',
              url: imageUrl,
              width: imageWidth,
              height: imageHeight,
            },
          }
        : {}),
    };

    upsertJsonLdScript('studpal-article-jsonld', articleSchema);

    if (homeUrl && blogUrl && categoryUrl && canonicalUrl) {
      upsertJsonLdScript(
        'studpal-breadcrumb-jsonld',
        buildBreadcrumbSchema([
          { name: 'Home', item: homeUrl },
          { name: 'Blog', item: blogUrl },
          { name: article.category, item: categoryUrl },
          { name: article.title, item: canonicalUrl },
        ])
      );
    }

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
