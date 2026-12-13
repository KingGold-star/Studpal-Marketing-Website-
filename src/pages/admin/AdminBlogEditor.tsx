import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Code2,
  ExternalLink,
  Eye,
  Globe,
  Image as ImageIcon,
  Loader2,
  Save,
  Send,
  X,
} from 'lucide-react';
import { TOPIC_CLUSTERS } from '../../config/blogClusters';
import { getArticleBySlug } from '../../config/blogData';
import { useFirebaseAuth } from '../../firebase/authContext';
import {
  createBlogPost,
  getAdminBlogById,
  getAdminBlogBySlug,
  listAdminCategories,
  listAdminMedia,
  updateBlogPost,
  type SaveBlogPostInput,
} from '../../firebase/services';
import type {
  BlogPostStatus,
  FirestoreBlogCategory,
  FirestoreBlogPost,
  MediaAssetRecord,
} from '../../firebase/types';
import {
  calculateReadingTime,
  slugifyTitle,
  validateJsonLdInput,
} from '../../firebase/validators';
import {
  adaptStaticArticleToAdminBlog,
  parseContentIntoSections,
  parseStaticAdminBlogSlug,
} from '../../firebase/blogAdapter';
import { formatFirebaseError } from '../../firebase/errorHandling';
import { useAdminNoIndexMeta } from '../../components/admin/AdminGuard';
import { ADMIN_BASE_PATH } from '../../components/admin/adminNavigation';

interface EditorFormState {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  featuredImageAlt: string;
  author: string;
  category: string;
  categorySlug: string;
  tagsText: string;
  status: BlogPostStatus;
  scheduledAtLocal: string;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  structuredDataText: string;
}

const DEFAULT_CATEGORY = TOPIC_CLUSTERS[0];

function isoToLocalDatetimeInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function localDatetimeInputToIso(localVal: string): string | null {
  const trimmed = localVal.trim();
  if (!trimmed) return null;
  const d = new Date(trimmed);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function buildInitialForm(authorName: string): EditorFormState {
  return {
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    featuredImage: '',
    featuredImageAlt: '',
    author: authorName || 'StudPal Editorial Team',
    category: DEFAULT_CATEGORY?.name || 'Study Guides',
    categorySlug: DEFAULT_CATEGORY?.slug || 'study-guides',
    tagsText: '',
    status: 'Published',
    scheduledAtLocal: '',
    seoTitle: '',
    seoDescription: '',
    canonicalUrl: '',
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
    structuredDataText: '',
  };
}

function mapPostToForm(post: FirestoreBlogPost): EditorFormState {
  return {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: post.content,
    featuredImage: post.featuredImage,
    featuredImageAlt: post.featuredImageAlt,
    author: post.author,
    category: post.category,
    categorySlug: post.categorySlug,
    tagsText: post.tags.join(', '),
    status: post.status,
    scheduledAtLocal: isoToLocalDatetimeInput(post.scheduledAt),
    seoTitle: post.seoTitle,
    seoDescription: post.seoDescription,
    canonicalUrl: post.canonicalUrl,
    ogTitle: post.ogTitle,
    ogDescription: post.ogDescription,
    ogImage: post.ogImage,
    structuredDataText: post.structuredData
      ? JSON.stringify(post.structuredData, null, 2)
      : '',
  };
}

export function AdminBlogEditor() {
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);
  useAdminNoIndexMeta(isEditMode ? 'Edit Article' : 'Create Article');

  const navigate = useNavigate();
  const location = useLocation();
  const { adminProfile } = useFirebaseAuth();
  const actor = useMemo(
    () =>
      adminProfile
        ? {
            uid: adminProfile.uid,
            email: adminProfile.email,
            displayName: adminProfile.displayName,
          }
        : null,
    [adminProfile]
  );

  const [existingPost, setExistingPost] = useState<FirestoreBlogPost | null>(null);
  const [editingStaticSlug, setEditingStaticSlug] = useState<string | null>(null);
  const [categories, setCategories] = useState<FirestoreBlogCategory[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAssetRecord[]>([]);
  const [form, setForm] = useState<EditorFormState>(() =>
    buildInitialForm(adminProfile?.displayName || 'StudPal Editorial Team')
  );
  const [slugTouched, setSlugTouched] = useState(isEditMode);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(
    () => (location.state as { createdNotice?: string } | null)?.createdNotice || null
  );
  const [activeTab, setActiveTab] = useState<'content' | 'seo' | 'schema'>('content');
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!previewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewOpen]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setNotFound(false);
    setEditingStaticSlug(null);

    const staticSlug = parseStaticAdminBlogSlug(id);

    const load = async () => {
      try {
        const [cats, media, post] = await Promise.all([
          listAdminCategories().catch(() => [] as FirestoreBlogCategory[]),
          listAdminMedia(50).catch(() => [] as MediaAssetRecord[]),
          staticSlug
            ? getAdminBlogBySlug(staticSlug)
            : id
              ? getAdminBlogById(id)
              : Promise.resolve(null),
        ]);

        if (!active) return;
        setCategories(cats);
        setMediaAssets(media);

        if (staticSlug) {
          if (post) {
            setExistingPost(post);
            setForm(mapPostToForm(post));
            setSlugTouched(true);
          } else {
            const staticArticle = getArticleBySlug(staticSlug);
            if (!staticArticle) {
              setNotFound(true);
            } else {
              const adapted = adaptStaticArticleToAdminBlog(staticArticle);
              setExistingPost(null);
              setEditingStaticSlug(staticSlug);
              setForm(mapPostToForm(adapted));
              setSlugTouched(true);
            }
          }
        } else if (id) {
          if (!post) {
            setNotFound(true);
          } else {
            setExistingPost(post);
            setForm(mapPostToForm(post));
            setSlugTouched(true);
          }
        } else {
          setExistingPost(null);
          setForm(buildInitialForm(adminProfile?.displayName || 'StudPal Editorial Team'));
          setSlugTouched(false);
        }
      } catch (err) {
        if (active) {
          setError(formatFirebaseError(err, 'Failed to load article data from Firestore.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [id, adminProfile?.displayName]);

  const categoryOptions = useMemo(() => {
    const map = new Map<string, { name: string; slug: string; source: 'firestore' | 'static' }>();
    for (const cluster of TOPIC_CLUSTERS) {
      map.set(cluster.slug, { name: cluster.name, slug: cluster.slug, source: 'static' });
    }
    for (const cat of categories) {
      map.set(cat.slug, { name: cat.name, slug: cat.slug, source: 'firestore' });
    }
    if (form.categorySlug && !map.has(form.categorySlug)) {
      map.set(form.categorySlug, {
        name: form.category || form.categorySlug,
        slug: form.categorySlug,
        source: 'firestore',
      });
    }
    return Array.from(map.values());
  }, [categories, form.category, form.categorySlug]);

  const wordCount = useMemo(() => {
    const words = form.content.trim().split(/\s+/).filter(Boolean);
    return words.length;
  }, [form.content]);

  const estimatedReadingTime = useMemo(
    () => calculateReadingTime(form.content || form.excerpt || ''),
    [form.content, form.excerpt]
  );

  const jsonLdCheck = useMemo(() => {
    if (!form.structuredDataText.trim()) return { valid: true as const, data: null };
    return validateJsonLdInput(form.structuredDataText);
  }, [form.structuredDataText]);

  const previewSections = useMemo(
    () => parseContentIntoSections(form.content, form.excerpt),
    [form.content, form.excerpt]
  );

  const normalizedSlug = (form.slug || slugifyTitle(form.title)).trim().toLowerCase();
  const matchesStaticArticle = Boolean(normalizedSlug && getArticleBySlug(normalizedSlug));

  const handleTitleChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: slugTouched ? prev.slug : slugifyTitle(value),
    }));
  };

  const handleCategoryChange = (slug: string) => {
    const found = categoryOptions.find((c) => c.slug === slug);
    setForm((prev) => ({
      ...prev,
      categorySlug: slug,
      category: found?.name || slug,
    }));
  };

  const handleSubmit = async (overrideStatus?: BlogPostStatus) => {
    if (!actor) return;
    setError(null);
    setNotice(null);

    if (form.structuredDataText.trim() && !jsonLdCheck.valid) {
      setActiveTab('schema');
      setError(`Invalid JSON-LD: ${jsonLdCheck.error}`);
      return;
    }

    const finalStatus = overrideStatus || form.status;
    const scheduledIso =
      finalStatus === 'Scheduled' ? localDatetimeInputToIso(form.scheduledAtLocal) : null;
    if (finalStatus === 'Scheduled' && !scheduledIso) {
      setError('Select a scheduled publication date and time before scheduling this post.');
      return;
    }

    const payload: SaveBlogPostInput = {
      title: form.title,
      slug: form.slug || slugifyTitle(form.title),
      excerpt: form.excerpt,
      content: form.content,
      featuredImage: form.featuredImage,
      featuredImageAlt: form.featuredImageAlt,
      author: form.author,
      category: form.category,
      categorySlug: form.categorySlug,
      tags: form.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      status: finalStatus,
      scheduledAt: scheduledIso,
      seoTitle: form.seoTitle,
      seoDescription: form.seoDescription,
      canonicalUrl: form.canonicalUrl,
      ogTitle: form.ogTitle,
      ogDescription: form.ogDescription,
      ogImage: form.ogImage,
      structuredData: jsonLdCheck.valid ? jsonLdCheck.data : null,
    };

    setSaving(true);
    try {
      if (isEditMode && existingPost) {
        const updated = await updateBlogPost(existingPost.id, existingPost, payload, actor);
        setExistingPost(updated);
        setForm(mapPostToForm(updated));
        setNotice(
          finalStatus === 'Published'
            ? `Saved and published "${updated.title}". Live at /blog/${updated.slug}.`
            : `Saved changes to "${updated.title}" (${updated.status}).`
        );
      } else {
        const created = await createBlogPost(payload, actor);
        navigate(`${ADMIN_BASE_PATH}/blog/edit/${created.id}`, {
          replace: true,
          state: {
            createdNotice:
              created.status === 'Published'
                ? `Published "${created.title}". Live at /blog/${created.slug}.`
                : `Created ${created.status.toLowerCase()} article "${created.title}".`,
          },
        });
      }
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to save blog article.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl bg-white border border-[#E8ECF4] p-12 flex items-center justify-center gap-3 text-sm text-[#525866]">
        <Loader2 className="w-5 h-5 text-[#2D62FF] animate-spin" aria-hidden="true" />
        <span>Loading article editor...</span>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="rounded-xl bg-white border border-[#E8ECF4] p-10 text-center space-y-4">
        <h1 className="font-display text-xl font-bold text-[#0B0B0F]">Article Not Found</h1>
        <p className="text-sm text-[#525866] max-w-md mx-auto">
          The requested article document could not be found in Firestore. It may have been deleted.
        </p>
        <Link
          to={`${ADMIN_BASE_PATH}/blog`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Blog Management</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to={`${ADMIN_BASE_PATH}/blog`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#525866] hover:text-[#2D62FF] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Blog Management</span>
          </Link>
          <h1 className="font-display text-2xl font-bold text-[#0B0B0F] tracking-tight">
            {isEditMode ? 'Edit Article' : 'Create Article'}
          </h1>
          <p className="text-xs text-[#8F95A5] font-mono tabular-nums">
            {wordCount.toLocaleString()} words · {estimatedReadingTime}
            {form.slug ? ` · /blog/${form.slug}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#0B0B0F] hover:border-[#2D62FF]/40 hover:text-[#2D62FF] cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Preview</span>
          </button>

          {(existingPost?.status === 'Published' || Boolean(editingStaticSlug)) && (
            <a
              href={`/blog/${existingPost?.slug || editingStaticSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#525866] hover:text-[#2D62FF]"
            >
              <span>View Live</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSubmit('Draft')}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#0B0B0F] hover:bg-[#F5F8FF] disabled:opacity-60 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSubmit('Published')}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] disabled:opacity-60 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>
              {existingPost?.status === 'Published' || editingStaticSlug
                ? 'Update Published'
                : 'Publish'}
            </span>
          </button>
        </div>
      </div>

      {editingStaticSlug && !notice && (
        <div
          role="status"
          className="rounded-xl bg-[#F5F8FF] border border-[#2D62FF]/20 p-3.5 text-xs text-[#525866] leading-relaxed"
        >
          You are editing a live blog article from{' '}
          <span className="font-mono font-semibold text-[#0B0B0F]">
            /blog/{editingStaticSlug}
          </span>
          . Clicking <span className="font-semibold text-[#0B0B0F]">Update Published</span> saves
          your changes to Firestore and immediately updates the public blog page.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-2.5 text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-xl bg-[#F5F8FF] border border-[#2D62FF]/25 p-4 flex items-start gap-2.5 text-sm text-[#0B0B0F]"
        >
          <CheckCircle2 className="w-4 h-4 text-[#2D62FF] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {/* Section Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E8ECF4] overflow-x-auto whitespace-nowrap">
        {(
          [
            { id: 'content', label: 'Article Content', icon: Save },
            { id: 'seo', label: 'SEO & Social', icon: Globe },
            { id: 'schema', label: 'JSON-LD Override', icon: Code2 },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 -mb-px transition-colors cursor-pointer ${
                active
                  ? 'border-[#2D62FF] text-[#2D62FF]'
                  : 'border-transparent text-[#525866] hover:text-[#0B0B0F]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSubmit();
        }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-5">
          {activeTab === 'content' && (
            <div className="rounded-xl bg-white border border-[#E8ECF4] p-6 space-y-5">
              <div className="space-y-1.5">
                <label htmlFor="blog-title" className="block text-xs font-semibold text-[#0B0B0F]">
                  Article Title *
                </label>
                <input
                  id="blog-title"
                  type="text"
                  required
                  minLength={3}
                  maxLength={180}
                  value={form.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="How to Build a Sustainable Exam Revision Plan"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm text-[#0B0B0F] focus:outline-none focus:border-[#2D62FF] focus:ring-2 focus:ring-[#2D62FF]/15"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="blog-slug" className="block text-xs font-semibold text-[#0B0B0F]">
                  URL Slug *
                </label>
                <div className="flex items-center rounded-xl border border-[#E8ECF4] bg-[#F7F9FC] focus-within:border-[#2D62FF] focus-within:ring-2 focus-within:ring-[#2D62FF]/15 overflow-hidden">
                  <span className="px-3 text-xs font-mono text-[#8F95A5] select-none border-r border-[#E8ECF4]">
                    /blog/
                  </span>
                  <input
                    id="blog-slug"
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm((prev) => ({ ...prev, slug: e.target.value }));
                    }}
                    placeholder="how-to-build-a-sustainable-exam-revision-plan"
                    className="flex-1 px-3 py-2.5 bg-white text-sm font-mono text-[#0B0B0F] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="blog-excerpt"
                    className="block text-xs font-semibold text-[#0B0B0F]"
                  >
                    Excerpt / Summary *
                  </label>
                  <span className="text-[11px] font-mono text-[#8F95A5] tabular-nums">
                    {form.excerpt.length}/600
                  </span>
                </div>
                <textarea
                  id="blog-excerpt"
                  rows={3}
                  required
                  minLength={10}
                  maxLength={600}
                  value={form.excerpt}
                  onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                  placeholder="A concise summary shown on the blog index and article header (minimum 10 characters)."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm text-[#0B0B0F] focus:outline-none focus:border-[#2D62FF] focus:ring-2 focus:ring-[#2D62FF]/15"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="blog-content"
                    className="block text-xs font-semibold text-[#0B0B0F]"
                  >
                    Article Body *
                  </label>
                  <span className="text-[11px] text-[#8F95A5]">
                    Supports <code className="font-mono">## Heading</code>,{' '}
                    <code className="font-mono">### Sub</code>,{' '}
                    <code className="font-mono">- Bullet</code>,{' '}
                    <code className="font-mono">1. Step</code>,{' '}
                    <code className="font-mono">&gt; Quote</code>, and{' '}
                    <code className="font-mono">| Tables |</code>
                  </span>
                </div>
                <textarea
                  id="blog-content"
                  rows={16}
                  required
                  minLength={20}
                  value={form.content}
                  onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
                  placeholder={
                    'Start with a clear introductory paragraph.\n\n## Why Spaced Practice Works\nExplain the concept clearly with practical student steps.\n\n1. **Block 25 minutes**: Focus on one active recall set\n2. **Review at 24h**: Revisit weak prompts first\n\n> Research: Active recall paired with spaced intervals improves long-term retention.'
                  }
                  className="w-full px-3.5 py-3 rounded-xl border border-[#E8ECF4] text-sm font-mono leading-relaxed text-[#0B0B0F] focus:outline-none focus:border-[#2D62FF] focus:ring-2 focus:ring-[#2D62FF]/15"
                />
              </div>
            </div>
          )}

          {activeTab === 'seo' && (
            <div className="rounded-xl bg-white border border-[#E8ECF4] p-6 space-y-5">
              <div>
                <h2 className="font-display text-base font-bold text-[#0B0B0F]">
                  Search &amp; Social Metadata
                </h2>
                <p className="text-xs text-[#8F95A5] mt-0.5">
                  Optional overrides applied to the public article route. Leave blank to inherit
                  article title and excerpt automatically.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="blog-seo-title" className="font-semibold text-[#0B0B0F]">
                    SEO Title
                  </label>
                  <span className="font-mono text-[#8F95A5] tabular-nums">
                    {form.seoTitle.length}/160
                  </span>
                </div>
                <input
                  id="blog-seo-title"
                  type="text"
                  maxLength={160}
                  value={form.seoTitle}
                  onChange={(e) => setForm((prev) => ({ ...prev, seoTitle: e.target.value }))}
                  placeholder={`${form.title || 'Article Title'} | StudPal`}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="blog-seo-desc" className="font-semibold text-[#0B0B0F]">
                    Meta Description
                  </label>
                  <span className="font-mono text-[#8F95A5] tabular-nums">
                    {form.seoDescription.length}/320
                  </span>
                </div>
                <textarea
                  id="blog-seo-desc"
                  rows={3}
                  maxLength={320}
                  value={form.seoDescription}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, seoDescription: e.target.value }))
                  }
                  placeholder={form.excerpt || 'Search result description (recommended 120–160 chars)'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="blog-canonical" className="block text-xs font-semibold text-[#0B0B0F]">
                  Canonical URL (optional)
                </label>
                <input
                  id="blog-canonical"
                  type="text"
                  value={form.canonicalUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, canonicalUrl: e.target.value }))}
                  placeholder={`/blog/${form.slug || 'article-slug'}`}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm font-mono"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#E8ECF4]">
                <div className="space-y-1.5">
                  <label htmlFor="blog-og-title" className="block text-xs font-semibold text-[#0B0B0F]">
                    Open Graph Title
                  </label>
                  <input
                    id="blog-og-title"
                    type="text"
                    maxLength={160}
                    value={form.ogTitle}
                    onChange={(e) => setForm((prev) => ({ ...prev, ogTitle: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="blog-og-image" className="block text-xs font-semibold text-[#0B0B0F]">
                    Open Graph Image URL
                  </label>
                  <input
                    id="blog-og-image"
                    type="text"
                    value={form.ogImage}
                    onChange={(e) => setForm((prev) => ({ ...prev, ogImage: e.target.value }))}
                    placeholder="https://... or /assets/blog/..."
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="blog-og-desc" className="block text-xs font-semibold text-[#0B0B0F]">
                  Open Graph Description
                </label>
                <textarea
                  id="blog-og-desc"
                  rows={2}
                  maxLength={320}
                  value={form.ogDescription}
                  onChange={(e) => setForm((prev) => ({ ...prev, ogDescription: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                />
              </div>
            </div>
          )}

          {activeTab === 'schema' && (
            <div className="rounded-xl bg-white border border-[#E8ECF4] p-6 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-[#0B0B0F]">
                  Custom Article JSON-LD (Optional)
                </h2>
                <p className="text-xs text-[#8F95A5] mt-0.5">
                  Leave empty to use StudPal&apos;s automatic BlogPosting schema. Provide valid
                  Schema.org JSON-LD to override it on this article page.
                </p>
              </div>

              <label htmlFor="blog-structured-data" className="sr-only">
                Custom Article JSON-LD Payload
              </label>
              <textarea
                id="blog-structured-data"
                aria-label="Custom Article JSON-LD Editor"
                rows={12}
                value={form.structuredDataText}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, structuredDataText: e.target.value }))
                }
                placeholder='{\n  "@context": "https://schema.org",\n  "@type": "BlogPosting",\n  "headline": "..."\n}'
                className="w-full px-3.5 py-3 rounded-xl border border-[#E8ECF4] bg-[#FAFBFE] text-xs font-mono leading-relaxed text-[#0B0B0F] focus:bg-white focus:outline-none focus:border-[#2D62FF]"
              />

              {form.structuredDataText.trim() && (
                <div
                  className={`rounded-xl p-3 text-xs border ${
                    jsonLdCheck.valid
                      ? 'bg-[#F5F8FF] border-[#2D62FF]/25 text-[#0B0B0F]'
                      : 'bg-red-50 border-red-200 text-red-800'
                  }`}
                >
                  {jsonLdCheck.valid
                    ? 'Valid Schema.org JSON-LD object.'
                    : `Validation error: ${jsonLdCheck.error}`}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar Settings Column */}
        <aside className="space-y-5">
          {/* Publishing Workflow */}
          <div className="rounded-xl bg-white border border-[#E8ECF4] p-5 space-y-4">
            <h2 className="font-display text-sm font-bold text-[#0B0B0F]">Publishing Settings</h2>

            <div className="space-y-1.5">
              <label htmlFor="blog-status" className="block text-xs font-semibold text-[#0B0B0F]">
                Status
              </label>
              <select
                id="blog-status"
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, status: e.target.value as BlogPostStatus }))
                }
                className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] bg-white text-sm text-[#0B0B0F]"
              >
                <option value="Draft">Draft (Admin only)</option>
                <option value="Scheduled">Scheduled (Auto-publish later)</option>
                <option value="Published">Published (Live on website)</option>
                <option value="Archived">Archived (Hidden from public)</option>
              </select>

              {form.status === 'Scheduled' && (
                <div className="space-y-1.5 pt-1">
                  <label
                    htmlFor="blog-scheduled-at"
                    className="block text-xs font-semibold text-[#0B0B0F]"
                  >
                    Scheduled Publish Date &amp; Time *
                  </label>
                  <input
                    id="blog-scheduled-at"
                    type="datetime-local"
                    required
                    value={form.scheduledAtLocal}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, scheduledAtLocal: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] text-xs font-mono text-[#0B0B0F]"
                  />
                  <p className="text-[11px] text-[#525866] leading-relaxed">
                    Remains private until published automatically by the scheduled Firebase Function (or manual publish).
                  </p>
                </div>
              )}

              {matchesStaticArticle && form.status !== 'Published' && (
                <p className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-900 leading-relaxed">
                  Note: <code className="font-mono">/blog/{normalizedSlug}</code> matches a built-in
                  article. Setting Firestore to <strong>{form.status}</strong> keeps your override
                  private, while the built-in article remains live publicly.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="blog-category"
                  className="block text-xs font-semibold text-[#0B0B0F]"
                >
                  Category
                </label>
                <Link
                  to={`${ADMIN_BASE_PATH}/categories`}
                  className="text-[11px] font-semibold text-[#2D62FF] hover:underline"
                >
                  Manage
                </Link>
              </div>
              <select
                id="blog-category"
                value={form.categorySlug}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] bg-white text-sm text-[#0B0B0F]"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="blog-author" className="block text-xs font-semibold text-[#0B0B0F]">
                Author
              </label>
              <input
                id="blog-author"
                type="text"
                required
                value={form.author}
                onChange={(e) => setForm((prev) => ({ ...prev, author: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="blog-tags" className="block text-xs font-semibold text-[#0B0B0F]">
                Tags (comma-separated, max 10)
              </label>
              <input
                id="blog-tags"
                type="text"
                value={form.tagsText}
                onChange={(e) => setForm((prev) => ({ ...prev, tagsText: e.target.value }))}
                placeholder="exam revision, active recall, timetable"
                className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] disabled:opacity-60 cursor-pointer"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {form.status === 'Published'
                  ? isEditMode
                    ? 'Save & Update Live'
                    : 'Publish to Blog'
                  : form.status === 'Scheduled'
                    ? 'Schedule Article'
                    : form.status === 'Archived'
                      ? 'Save as Archived'
                      : isEditMode
                        ? 'Save Draft'
                        : 'Create Draft'}
              </span>
            </button>
          </div>

          {/* Featured Image URL (Storage explicitly deferred on Spark plan) */}
          <div className="rounded-xl bg-white border border-[#E8ECF4] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[#2D62FF]" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-[#0B0B0F]">Featured Image</h2>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="blog-featured-url"
                className="block text-xs font-semibold text-[#0B0B0F]"
              >
                Image URL (HTTPS or /assets/...)
              </label>
              <input
                id="blog-featured-url"
                type="text"
                value={form.featuredImage}
                onChange={(e) => setForm((prev) => ({ ...prev, featuredImage: e.target.value }))}
                placeholder="/assets/blog/cover.jpg or https://..."
                className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] text-xs font-mono"
              />
            </div>

            {mediaAssets.length > 0 && (
              <div className="space-y-1.5">
                <label
                  htmlFor="blog-media-select"
                  className="block text-xs font-semibold text-[#525866]"
                >
                  Or pick from Media Catalog
                </label>
                <select
                  id="blog-media-select"
                  defaultValue=""
                  onChange={(e) => {
                    const selected = mediaAssets.find((m) => m.downloadURL === e.target.value);
                    if (!selected) return;
                    setForm((prev) => ({
                      ...prev,
                      featuredImage: selected.downloadURL,
                      featuredImageAlt: prev.featuredImageAlt || selected.altText,
                    }));
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs text-[#0B0B0F]"
                >
                  <option value="">Select recorded asset URL...</option>
                  {mediaAssets.map((asset) => (
                    <option key={asset.id} value={asset.downloadURL}>
                      {asset.originalName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="blog-featured-alt"
                className="block text-xs font-semibold text-[#0B0B0F]"
              >
                Image Alt Text
              </label>
              <input
                id="blog-featured-alt"
                type="text"
                maxLength={240}
                value={form.featuredImageAlt}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, featuredImageAlt: e.target.value }))
                }
                placeholder="Descriptive alt text for accessibility and SEO"
                className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] text-xs"
              />
            </div>

            {form.featuredImage.trim() && (
              <div className="rounded-xl border border-[#E8ECF4] bg-[#F7F9FC] overflow-hidden aspect-[16/9]">
                <img
                  src={form.featuredImage.trim()}
                  alt={form.featuredImageAlt || form.title || 'Featured image preview'}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <p className="text-[11px] text-[#8F95A5] leading-relaxed">
              Direct file uploads are disabled while Firebase Storage is deferred on the Spark
              plan. Use hosted HTTPS URLs or static <code className="font-mono">/assets/</code>{' '}
              paths.
            </p>
          </div>
        </aside>
      </form>

      {/* Live Preview Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B0B0F]/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Article preview"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl border border-[#E8ECF4] max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-[#E8ECF4] flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#2D62FF]">Article Preview</p>
                <p className="text-[11px] font-mono text-[#8F95A5]">
                  /blog/{form.slug || 'untitled'} · {form.status}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setPreviewOpen(false)}
                className="p-2 rounded-xl text-[#525866] hover:bg-[#F7F9FC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 sm:p-8 overflow-y-auto space-y-5">
              <div className="space-y-2 border-b border-[#E8ECF4] pb-5">
                <p className="text-xs font-semibold text-[#2D62FF]">
                  {form.category} · {estimatedReadingTime}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B0B0F]">
                  {form.title || 'Untitled Article'}
                </h2>
                <p className="text-sm text-[#525866]">{form.excerpt}</p>
                <p className="text-xs text-[#8F95A5]">By {form.author || 'StudPal Editorial'}</p>
              </div>

              {form.featuredImage.trim() && (
                <div className="rounded-xl overflow-hidden border border-[#E8ECF4] aspect-[16/9]">
                  <img
                    src={form.featuredImage.trim()}
                    alt={form.featuredImageAlt || form.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <p className="text-sm sm:text-base text-[#0B0B0F] leading-relaxed">
                {previewSections.introduction}
              </p>

              {previewSections.sections.map((section) => (
                <div key={section.id} className="space-y-2.5">
                  <h3 className="font-display text-lg font-bold text-[#0B0B0F]">
                    {section.heading}
                  </h3>
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-sm sm:text-base text-[#0B0B0F]/85 leading-relaxed">
                      {p}
                    </p>
                  ))}
                  {section.numberedSteps && section.numberedSteps.length > 0 && (
                    <ol className="list-decimal pl-5 space-y-1.5 text-sm text-[#0B0B0F]/85">
                      {section.numberedSteps.map((step, idx) => (
                        <li key={idx}>
                          <strong className="text-[#0B0B0F]">{step.title}</strong>
                          {step.detail ? `: ${step.detail}` : ''}
                        </li>
                      ))}
                    </ol>
                  )}
                  {section.bulletList && section.bulletList.length > 0 && (
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#0B0B0F]/85">
                      {section.bulletList.map((b, idx) => (
                        <li key={idx}>{b}</li>
                      ))}
                    </ul>
                  )}
                  {section.table && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs border border-[#E8ECF4]">
                        <thead className="bg-[#F5F8FF]">
                          <tr>
                            {section.table.headers.map((h) => (
                              <th key={h} className="px-3 py-2 text-left font-semibold text-[#0B0B0F] border-b border-[#E8ECF4]">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8ECF4]">
                          {section.table.rows.map((r, rIdx) => (
                            <tr key={rIdx}>
                              {r.map((cell, cIdx) => (
                                <td key={cIdx} className="px-3 py-2 text-[#525866]">
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {section.evidenceNote && (
                    <p className="text-xs text-[#525866] border-l-2 border-[#2D62FF] pl-3 py-1">
                      {section.evidenceNote.text}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminBlogEditor;
