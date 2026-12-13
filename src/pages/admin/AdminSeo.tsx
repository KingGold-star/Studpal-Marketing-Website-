import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  FileCode2,
  Globe,
  Loader2,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { PAGE_SEO_REGISTRY, SITE_SEO_CONFIG } from '../../config/site';
import {
  generateRobotsTxt,
  getProductionBaseUrl,
  isProductionIndexingEnabled,
  siteConfig,
} from '../../config/seo';
import { getIndexableSitemapRoutes } from '../../utils/blogFeeds';
import { useFirebaseAuth } from '../../firebase/authContext';
import { listAdminBlogs, listAdminPageSeo, savePageSeo } from '../../firebase/services';
import type { FirestoreBlogPost, PageSeoRecord } from '../../firebase/types';
import { formatFirebaseError } from '../../firebase/errorHandling';
import { useAdminNoIndexMeta } from '../../components/admin/AdminGuard';

export const MANAGED_SEO_PAGES: ReadonlyArray<{
  pageId: string;
  pageName: string;
  route: string;
  defaultTitle: string;
  defaultDescription: string;
}> = [
  {
    pageId: 'home',
    pageName: 'Home',
    route: '/',
    defaultTitle: PAGE_SEO_REGISTRY.home.documentTitle,
    defaultDescription: PAGE_SEO_REGISTRY.home.metaDescription,
  },
  {
    pageId: 'how-it-works',
    pageName: 'How It Works / Features',
    route: '/how-it-works',
    defaultTitle: PAGE_SEO_REGISTRY['how-it-works'].documentTitle,
    defaultDescription: PAGE_SEO_REGISTRY['how-it-works'].metaDescription,
  },
  {
    pageId: 'pricing',
    pageName: 'Pricing',
    route: '/pricing',
    defaultTitle: PAGE_SEO_REGISTRY.pricing.documentTitle,
    defaultDescription: PAGE_SEO_REGISTRY.pricing.metaDescription,
  },
  {
    pageId: 'faq',
    pageName: 'FAQ',
    route: '/faq',
    defaultTitle: PAGE_SEO_REGISTRY.faq.documentTitle,
    defaultDescription: PAGE_SEO_REGISTRY.faq.metaDescription,
  },
  {
    pageId: 'blog',
    pageName: 'Blog Listing',
    route: '/blog',
    defaultTitle: PAGE_SEO_REGISTRY.blog.documentTitle,
    defaultDescription: PAGE_SEO_REGISTRY.blog.metaDescription,
  },
  {
    pageId: 'contact',
    pageName: 'Contact & Support',
    route: '/contact',
    defaultTitle: PAGE_SEO_REGISTRY.contact.documentTitle,
    defaultDescription: PAGE_SEO_REGISTRY.contact.metaDescription,
  },
  {
    pageId: 'privacy-policy',
    pageName: 'Privacy Policy',
    route: '/privacy-policy',
    defaultTitle: PAGE_SEO_REGISTRY['privacy-policy'].documentTitle,
    defaultDescription: PAGE_SEO_REGISTRY['privacy-policy'].metaDescription,
  },
  {
    pageId: 'terms',
    pageName: 'Terms & Conditions',
    route: '/terms',
    defaultTitle: PAGE_SEO_REGISTRY.terms.documentTitle,
    defaultDescription: PAGE_SEO_REGISTRY.terms.metaDescription,
  },
  {
    pageId: 'cookie-policy',
    pageName: 'Cookie Policy',
    route: '/cookie-policy',
    defaultTitle: PAGE_SEO_REGISTRY['cookie-policy'].documentTitle,
    defaultDescription: PAGE_SEO_REGISTRY['cookie-policy'].metaDescription,
  },
];

export function AdminSeo() {
  useAdminNoIndexMeta('SEO Metadata');
  const { adminProfile } = useFirebaseAuth();
  const actor = useMemo(
    () =>
      adminProfile
        ? { uid: adminProfile.uid, email: adminProfile.email, displayName: adminProfile.displayName }
        : null,
    [adminProfile]
  );

  const [recordsByPageId, setRecordsByPageId] = useState<Record<string, PageSeoRecord>>({});
  const [cmsBlogs, setCmsBlogs] = useState<FirestoreBlogPost[]>([]);
  const [showRobotsPreview, setShowRobotsPreview] = useState(false);
  const [selectedPageId, setSelectedPageId] = useState<string>('home');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [form, setForm] = useState<{
    title: string;
    metaDescription: string;
    canonicalUrl: string;
    robots: string;
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
    twitterTitle: string;
    twitterDescription: string;
    twitterImage: string;
  }>({
    title: '',
    metaDescription: '',
    canonicalUrl: '',
    robots: 'index,follow',
    ogTitle: '',
    ogDescription: '',
    ogImage: SITE_SEO_CONFIG.defaultOgImage.src,
    twitterTitle: '',
    twitterDescription: '',
    twitterImage: SITE_SEO_CONFIG.defaultOgImage.src,
  });

  const hydratePageForm = (pageId: string, map: Record<string, PageSeoRecord>) => {
    const def = MANAGED_SEO_PAGES.find((p) => p.pageId === pageId) || MANAGED_SEO_PAGES[0];
    const saved = map[pageId];
    setForm({
      title: saved?.title || def.defaultTitle,
      metaDescription: saved?.metaDescription || def.defaultDescription,
      canonicalUrl: saved?.canonicalUrl || '',
      robots: saved?.robots || 'index,follow',
      ogTitle: saved?.ogTitle || '',
      ogDescription: saved?.ogDescription || '',
      ogImage: saved?.ogImage || SITE_SEO_CONFIG.defaultOgImage.src,
      twitterTitle: saved?.twitterTitle || '',
      twitterDescription: saved?.twitterDescription || '',
      twitterImage: saved?.twitterImage || '',
    });
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([listAdminPageSeo(), listAdminBlogs(200).catch(() => [] as FirestoreBlogPost[])])
      .then(([list, posts]) => {
        if (!active) return;
        const map: Record<string, PageSeoRecord> = {};
        for (const item of list) {
          map[item.pageId] = item;
        }
        setRecordsByPageId(map);
        setCmsBlogs(posts);
        hydratePageForm(selectedPageId, map);
      })
      .catch((err) => {
        if (active) setError(formatFirebaseError(err, 'Failed to load SEO records.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectPage = (pageId: string) => {
    setSelectedPageId(pageId);
    setError(null);
    setNotice(null);
    hydratePageForm(pageId, recordsByPageId);
  };

  const selectedDef =
    MANAGED_SEO_PAGES.find((p) => p.pageId === selectedPageId) || MANAGED_SEO_PAGES[0];
  const configuredOrigin = getProductionBaseUrl(siteConfig);
  const prodIndexingActive = isProductionIndexingEnabled(siteConfig);

  const sitemapSummary = useMemo(() => {
    const publishedCms = cmsBlogs.filter((post) => post.status === 'Published');
    const routes = getIndexableSitemapRoutes(publishedCms);
    const counts = {
      total: routes.length,
      core: routes.filter((r) => r.section === 'core').length,
      legal: routes.filter((r) => r.section === 'legal').length,
      clusters: routes.filter((r) => r.section === 'blog_cluster').length,
      articles: routes.filter((r) => r.section === 'blog_article').length,
    };
    const warnings = publishedCms
      .filter((post) => !post.featuredImageAlt.trim() || !post.seoDescription.trim())
      .map((post) => ({
        slug: post.slug,
        title: post.title,
        missingAlt: !post.featuredImageAlt.trim(),
        missingDescription: !post.seoDescription.trim(),
      }));
    return { counts, warnings };
  }, [cmsBlogs]);

  const robotsTxtPreview = useMemo(() => generateRobotsTxt(siteConfig), []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const existing = recordsByPageId[selectedDef.pageId];
      const saved = await savePageSeo(
        {
          pageId: selectedDef.pageId,
          pageName: selectedDef.pageName,
          route: selectedDef.route,
          ...form,
          structuredData: existing?.structuredData ?? null,
        },
        actor
      );
      setRecordsByPageId((prev) => ({ ...prev, [saved.pageId]: saved }));
      setNotice(`Saved SEO metadata for ${selectedDef.pageName} (${selectedDef.route}).`);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to save page SEO settings.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B0B0F]">SEO Metadata Manager</h1>
        <p className="text-sm text-[#525866]">
          Manage page titles, meta descriptions, Open Graph, Twitter cards, and canonical URLs in
          Firestore. Changes apply immediately on the live public website.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-2.5 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div role="status" className="rounded-xl bg-[#F5F8FF] border border-[#2D62FF]/25 p-4 flex items-start gap-2.5 text-sm text-[#0B0B0F]">
          <CheckCircle2 className="w-4 h-4 text-[#2D62FF] shrink-0 mt-0.5" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Page Selector List */}
        <aside className="lg:col-span-4 rounded-2xl bg-white border border-[#E8ECF4] p-4 space-y-1.5 self-start">
          <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-[#8F95A5]">
            Public Pages
          </p>
          {MANAGED_SEO_PAGES.map((page) => {
            const hasOverride = Boolean(recordsByPageId[page.pageId]);
            const isActive = page.pageId === selectedPageId;
            return (
              <button
                key={page.pageId}
                type="button"
                onClick={() => handleSelectPage(page.pageId)}
                className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#F5F8FF] text-[#2D62FF] font-semibold'
                    : 'text-[#0B0B0F] hover:bg-[#F7F9FC]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm truncate">{page.pageName}</p>
                  <p className="text-[11px] font-mono text-[#8F95A5]">{page.route}</p>
                </div>
                {hasOverride && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                    Saved
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* SEO Form + Live Search Preview */}
        <div className="lg:col-span-8 space-y-5">
          {loading ? (
            <div className="rounded-2xl bg-white border border-[#E8ECF4] p-12 flex justify-center">
              <Loader2 className="w-6 h-6 text-[#2D62FF] animate-spin" />
            </div>
          ) : (
            <>
              {/* Live SERP Preview */}
              <div className="rounded-2xl bg-white border border-[#E8ECF4] p-5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8F95A5]">
                  <Globe className="w-3.5 h-3.5 text-[#2D62FF]" />
                  <span>Search Result Preview ({selectedDef.route})</span>
                </div>
                <p className="text-base font-medium text-[#1A0DAB] leading-snug">
                  {form.title || selectedDef.defaultTitle}
                </p>
                <p className="text-xs text-[#006621] font-mono">
                  {form.canonicalUrl ||
                    (configuredOrigin
                      ? `${configuredOrigin}${selectedDef.route}`
                      : `(domain not configured)${selectedDef.route}`)}
                </p>
                <p className="text-xs text-[#525866] leading-relaxed">
                  {form.metaDescription || selectedDef.defaultDescription}
                </p>
                {!prodIndexingActive && (
                  <p className="text-[11px] text-[#525866] pt-1">
                    Pre-domain safety active: public routes emit{' '}
                    <code className="font-mono">noindex, nofollow</code> until a production domain
                    is configured and indexing is enabled.
                  </p>
                )}
              </div>

              <form
                onSubmit={handleSave}
                className="rounded-2xl bg-white border border-[#E8ECF4] p-6 space-y-5"
              >
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="seo-title" className="font-semibold text-[#0B0B0F]">
                      Page Title *
                    </label>
                    <span
                      className={
                        form.title.length > 65 ? 'text-amber-600 font-mono' : 'text-[#8F95A5] font-mono'
                      }
                    >
                      {form.title.length}/160 (recommended 50–60)
                    </span>
                  </div>
                  <input
                    id="seo-title"
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="seo-meta-description" className="font-semibold text-[#0B0B0F]">
                      Meta Description *
                    </label>
                    <span
                      className={
                        form.metaDescription.length > 160
                          ? 'text-amber-600 font-mono'
                          : 'text-[#8F95A5] font-mono'
                      }
                    >
                      {form.metaDescription.length}/320 (recommended 140–160)
                    </span>
                  </div>
                  <textarea
                    id="seo-meta-description"
                    rows={3}
                    required
                    value={form.metaDescription}
                    onChange={(e) => setForm((p) => ({ ...p, metaDescription: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="seo-canonical-url" className="block text-xs font-semibold text-[#0B0B0F]">
                      Canonical URL (optional)
                    </label>
                    <input
                      id="seo-canonical-url"
                      type="text"
                      value={form.canonicalUrl}
                      onChange={(e) => setForm((p) => ({ ...p, canonicalUrl: e.target.value }))}
                      placeholder="https://yourdomain.com/... or /route"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="seo-robots" className="block text-xs font-semibold text-[#0B0B0F]">
                      Robots Directive
                    </label>
                    <select
                      id="seo-robots"
                      value={form.robots}
                      onChange={(e) => setForm((p) => ({ ...p, robots: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm bg-white"
                    >
                      <option value="index,follow">index,follow</option>
                      <option value="noindex,follow">noindex,follow</option>
                      <option value="noindex,nofollow">noindex,nofollow</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E8ECF4] space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8F95A5]">
                    Open Graph &amp; Twitter Social Tags
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="seo-og-title" className="block text-xs font-semibold text-[#0B0B0F]">
                        OG Title
                      </label>
                      <input
                        id="seo-og-title"
                        type="text"
                        value={form.ogTitle}
                        onChange={(e) => setForm((p) => ({ ...p, ogTitle: e.target.value }))}
                        placeholder="Defaults to Page Title"
                        className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="seo-og-image" className="block text-xs font-semibold text-[#0B0B0F]">
                        OG Image URL
                      </label>
                      <input
                        id="seo-og-image"
                        type="text"
                        value={form.ogImage}
                        onChange={(e) => setForm((p) => ({ ...p, ogImage: e.target.value }))}
                        placeholder="https://... or /images/..."
                        className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="seo-og-description" className="block text-xs font-semibold text-[#0B0B0F]">
                      OG Description
                    </label>
                    <textarea
                      id="seo-og-description"
                      rows={2}
                      value={form.ogDescription}
                      onChange={(e) => setForm((p) => ({ ...p, ogDescription: e.target.value }))}
                      placeholder="Defaults to Meta Description"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="seo-twitter-title" className="block text-xs font-semibold text-[#0B0B0F]">
                        Twitter Title
                      </label>
                      <input
                        id="seo-twitter-title"
                        type="text"
                        value={form.twitterTitle}
                        onChange={(e) => setForm((p) => ({ ...p, twitterTitle: e.target.value }))}
                        placeholder="Defaults to OG Title"
                        className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="seo-twitter-image" className="block text-xs font-semibold text-[#0B0B0F]">
                        Twitter Image URL
                      </label>
                      <input
                        id="seo-twitter-image"
                        type="text"
                        value={form.twitterImage}
                        onChange={(e) => setForm((p) => ({ ...p, twitterImage: e.target.value }))}
                        placeholder="Defaults to OG Image"
                        className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="seo-twitter-description"
                      className="block text-xs font-semibold text-[#0B0B0F]"
                    >
                      Twitter Description
                    </label>
                    <textarea
                      id="seo-twitter-description"
                      rows={2}
                      value={form.twitterDescription}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, twitterDescription: e.target.value }))
                      }
                      placeholder="Defaults to OG Description"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] disabled:opacity-60 cursor-pointer"
                  >
                    {saving ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    <span>Save Page SEO</span>
                  </button>
                </div>
              </form>
            </>
          )}

          {/* Technical SEO, Sitemap & Pre-Domain Readiness */}
          <div className="rounded-2xl bg-white border border-[#E8ECF4] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E8ECF4] pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#2D62FF]" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-[#0B0B0F]">
                  Technical SEO, Sitemap &amp; Pre-Domain Readiness
                </h2>
              </div>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold border self-start sm:self-auto ${
                  prodIndexingActive
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {prodIndexingActive
                  ? 'Production Indexing Active'
                  : 'Pre-Domain Safety (noindex, nofollow)'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
              <div className="rounded-xl bg-[#F7F9FC] border border-[#E8ECF4] p-3">
                <p className="text-[11px] text-[#8F95A5]">Total Indexable</p>
                <p className="text-lg font-bold text-[#0B0B0F] tabular-nums">
                  {sitemapSummary.counts.total}
                </p>
              </div>
              <div className="rounded-xl bg-[#F7F9FC] border border-[#E8ECF4] p-3">
                <p className="text-[11px] text-[#8F95A5]">Core Pages</p>
                <p className="text-lg font-bold text-[#0B0B0F] tabular-nums">
                  {sitemapSummary.counts.core}
                </p>
              </div>
              <div className="rounded-xl bg-[#F7F9FC] border border-[#E8ECF4] p-3">
                <p className="text-[11px] text-[#8F95A5]">Legal Pages</p>
                <p className="text-lg font-bold text-[#0B0B0F] tabular-nums">
                  {sitemapSummary.counts.legal}
                </p>
              </div>
              <div className="rounded-xl bg-[#F7F9FC] border border-[#E8ECF4] p-3">
                <p className="text-[11px] text-[#8F95A5]">Topic Hubs</p>
                <p className="text-lg font-bold text-[#0B0B0F] tabular-nums">
                  {sitemapSummary.counts.clusters}
                </p>
              </div>
              <div className="rounded-xl bg-[#F7F9FC] border border-[#E8ECF4] p-3">
                <p className="text-[11px] text-[#8F95A5]">Published Blogs</p>
                <p className="text-lg font-bold text-[#0B0B0F] tabular-nums">
                  {sitemapSummary.counts.articles}
                </p>
              </div>
            </div>

            <p className="text-xs text-[#525866] leading-relaxed">
              Domain status:{' '}
              <span className="font-mono font-semibold text-[#0B0B0F]">
                {siteConfig.domainStatus}
              </span>
              . Draft, Scheduled, Archived posts and <code className="font-mono">/admin*</code> /{' '}
              <code className="font-mono">/adminoffice*</code> routes are automatically excluded from{' '}
              <code className="font-mono">sitemap.xml</code> and{' '}
              <code className="font-mono">rss.xml</code>.
            </p>

            {sitemapSummary.warnings.length > 0 && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 space-y-1.5 text-xs text-amber-900">
                <div className="flex items-center gap-1.5 font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                  <span>Published CMS SEO Checks ({sitemapSummary.warnings.length})</span>
                </div>
                <ul className="space-y-1 pl-5 list-disc">
                  {sitemapSummary.warnings.slice(0, 5).map((item) => (
                    <li key={item.slug}>
                      <span className="font-semibold">{item.title}</span>:{' '}
                      {[
                        item.missingAlt ? 'missing image alt text' : null,
                        item.missingDescription ? 'missing SEO description' : null,
                      ]
                        .filter(Boolean)
                        .join(' & ')}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowRobotsPreview((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D62FF] hover:underline cursor-pointer"
              >
                <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showRobotsPreview ? 'Hide robots.txt Directives' : 'Preview robots.txt Directives'}</span>
              </button>
              {showRobotsPreview && (
                <pre className="mt-2.5 rounded-xl bg-[#0B0B0F] text-[#E8ECF4] p-4 text-[11px] font-mono overflow-x-auto leading-relaxed">
                  {robotsTxtPreview}
                </pre>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminSeo;
