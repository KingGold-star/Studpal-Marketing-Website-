import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderTree,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { getPublishedArticles } from '../../config/blogData';
import { useFirebaseAuth } from '../../firebase/authContext';
import {
  deleteBlogPost,
  listAdminBlogs,
  updateBlogPost,
} from '../../firebase/services';
import {
  mergeAdminBlogPosts,
  type UnifiedAdminBlogPost,
} from '../../firebase/blogAdapter';
import type { BlogPostStatus, FirestoreBlogPost } from '../../firebase/types';
import { formatFirebaseError } from '../../firebase/errorHandling';
import { useAdminNoIndexMeta } from '../../components/admin/AdminGuard';
import { ADMIN_BASE_PATH } from '../../components/admin/adminNavigation';

const PAGE_SIZE = 20;

function formatShortDate(iso: string | null): string {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getStatusTone(status: BlogPostStatus): string {
  if (status === 'Published') return 'text-[#16A34A]';
  if (status === 'Scheduled') return 'text-[#2D62FF]';
  if (status === 'Draft') return 'text-[#D97706]';
  return 'text-[#8F95A5]';
}

export function AdminBlogs() {
  useAdminNoIndexMeta('Blog Management');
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

  const staticArticles = useMemo(() => getPublishedArticles(), []);
  const staticSlugSet = useMemo(
    () => new Set(staticArticles.map((article) => article.slug)),
    [staticArticles]
  );
  const [firestorePosts, setFirestorePosts] = useState<FirestoreBlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BlogPostStatus>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  const loadPosts = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await listAdminBlogs(200);
      setFirestorePosts(list);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to load blog posts from Firestore.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPosts();
  }, []);

  const posts = useMemo<UnifiedAdminBlogPost[]>(
    () => mergeAdminBlogPosts(firestorePosts, staticArticles),
    [firestorePosts, staticArticles]
  );

  const counts = useMemo(() => {
    let published = 0;
    let scheduled = 0;
    let draft = 0;
    let archived = 0;
    for (const post of posts) {
      if (post.status === 'Published') published += 1;
      else if (post.status === 'Scheduled') scheduled += 1;
      else if (post.status === 'Draft') draft += 1;
      else archived += 1;
    }
    return { total: posts.length, published, scheduled, draft, archived };
  }, [posts]);

  const categoriesPresent = useMemo(() => {
    const map = new Map<string, string>();
    for (const post of posts) {
      if (post.categorySlug) {
        map.set(post.categorySlug, post.category || post.categorySlug);
      }
    }
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (statusFilter !== 'ALL' && post.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && post.categorySlug !== categoryFilter) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.slug.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q)
      );
    });
  }, [posts, searchQuery, statusFilter, categoryFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedPosts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredPosts.slice(start, start + PAGE_SIZE);
  }, [filteredPosts, safePage]);

  const handleQuickStatus = async (post: UnifiedAdminBlogPost, nextStatus: BlogPostStatus) => {
    if (!actor || busyId || post.source !== 'firestore') return;
    setBusyId(post.id);
    setError(null);
    setNotice(null);
    try {
      const updated = await updateBlogPost(
        post.id,
        post,
        {
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          featuredImage: post.featuredImage,
          featuredImageAlt: post.featuredImageAlt,
          author: post.author,
          category: post.category,
          categorySlug: post.categorySlug,
          tags: post.tags,
          status: nextStatus,
          seoTitle: post.seoTitle,
          seoDescription: post.seoDescription,
          canonicalUrl: post.canonicalUrl,
          ogTitle: post.ogTitle,
          ogDescription: post.ogDescription,
          ogImage: post.ogImage,
          structuredData: post.structuredData,
        },
        actor
      );
      setFirestorePosts((prev) => prev.map((item) => (item.id === post.id ? updated : item)));
      setNotice(
        updated.status === 'Published'
          ? `Published "${updated.title}" — now live on /blog.`
          : `Updated "${updated.title}" to ${updated.status}.`
      );
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to update article status.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (post: UnifiedAdminBlogPost) => {
    if (!actor || busyId || post.source !== 'firestore') return;
    setBusyId(post.id);
    setError(null);
    setNotice(null);
    try {
      await deleteBlogPost(post.id, post.title, actor);
      setFirestorePosts((prev) => prev.filter((item) => item.id !== post.id));
      setConfirmDeleteId(null);
      setNotice(`Deleted "${post.title}" from Firestore.`);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to delete blog article.'));
    } finally {
      setBusyId(null);
    }
  };

  const pageStart = filteredPosts.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const pageEnd = Math.min(safePage * PAGE_SIZE, filteredPosts.length);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-[#0B0B0F] tracking-tight">
            Blog Management
          </h1>
          <p className="text-sm text-[#8F95A5]">
            Manage every article live on /blog and publish new posts directly to the blog page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`${ADMIN_BASE_PATH}/categories`}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#0B0B0F] hover:border-[#2D62FF]/40 hover:text-[#2D62FF] transition-colors"
          >
            <FolderTree className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Categories</span>
          </Link>

          <button
            type="button"
            onClick={() => void loadPosts()}
            disabled={loading}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#525866] hover:text-[#2D62FF] disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh</span>
          </button>

          <Link
            to={`${ADMIN_BASE_PATH}/blog/new`}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Article</span>
          </Link>
        </div>
      </div>

      {/* Live Blog Counts Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4" aria-label="Blog counts">
        {[
          { label: 'Total Articles', value: counts.total, tone: 'text-[#0B0B0F]' },
          { label: 'Published', value: counts.published, tone: 'text-[#16A34A]' },
          { label: 'Scheduled', value: counts.scheduled, tone: 'text-[#2D62FF]' },
          { label: 'Drafts', value: counts.draft, tone: 'text-[#D97706]' },
          { label: 'Archived', value: counts.archived, tone: 'text-[#8F95A5]' },
        ].map((metric) => (
          <div key={metric.label} className="rounded-xl bg-white border border-[#E8ECF4] p-4">
            <p className="text-xs font-medium text-[#8F95A5]">{metric.label}</p>
            <p className={`font-display text-2xl font-bold mt-1 tabular-nums ${metric.tone}`}>
              {loading ? '—' : metric.value}
            </p>
          </div>
        ))}
      </section>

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

      {/* Search & Filters */}
      <div className="rounded-xl bg-white border border-[#E8ECF4] p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#8F95A5] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, slug, category, or author..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm text-[#0B0B0F] focus:outline-none focus:border-[#2D62FF]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | BlogPostStatus)}
            className="px-3 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#0B0B0F]"
          >
            <option value="ALL">All Statuses</option>
            <option value="Published">Published</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Draft">Draft</option>
            <option value="Archived">Archived</option>
          </select>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#0B0B0F]"
          >
            <option value="ALL">All Categories</option>
            {categoriesPresent.map(([slug, name]) => (
              <option key={slug} value={slug}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Article Table */}
      <div className="rounded-xl bg-white border border-[#E8ECF4] overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center">
            <Loader2 className="w-6 h-6 text-[#2D62FF] animate-spin" aria-hidden="true" />
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <FileText className="w-8 h-8 text-[#8F95A5] mx-auto" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#0B0B0F]">
              {posts.length === 0 ? 'No blog articles yet' : 'No matching articles'}
            </p>
            <p className="text-xs text-[#8F95A5] max-w-md mx-auto">
              {posts.length === 0
                ? 'Create your first blog article to publish directly to /blog.'
                : 'Try adjusting your search query or filters.'}
            </p>
            {posts.length === 0 && (
              <div className="pt-1">
                <Link
                  to={`${ADMIN_BASE_PATH}/blog/new`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8]"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Create First Article</span>
                </Link>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F9FC] border-b border-[#E8ECF4] text-xs text-[#8F95A5]">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Article</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Updated</th>
                    <th className="px-5 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8ECF4]">
                  {paginatedPosts.map((post) => {
                    const isBusy = busyId === post.id;
                    const confirmingDelete = confirmDeleteId === post.id;
                    const isFirestorePost = post.source === 'firestore';
                    return (
                      <tr key={post.id} className="hover:bg-[#FAFBFE]">
                        <td className="px-5 py-3.5 max-w-sm">
                          <Link
                            to={`${ADMIN_BASE_PATH}/blog/edit/${post.id}`}
                            className="font-semibold text-[#0B0B0F] hover:text-[#2D62FF] block truncate"
                          >
                            {post.title}
                          </Link>
                          <p className="text-[11px] font-mono text-[#8F95A5] truncate mt-0.5">
                            /blog/{post.slug} · {post.readingTime} ·{' '}
                            {isFirestorePost ? 'CMS' : 'Built-in'}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#525866] whitespace-nowrap">
                          {post.category}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={`text-xs font-semibold ${getStatusTone(post.status)}`}>
                            {post.status}
                          </span>
                          {post.status === 'Scheduled' && post.scheduledAt && (
                            <span className="block text-[11px] font-mono text-[#525866]">
                              {new Date(post.scheduledAt).toLocaleString()}
                            </span>
                          )}
                          {isFirestorePost &&
                            post.status !== 'Published' &&
                            staticSlugSet.has(post.slug) && (
                              <span
                                className="block text-[10px] text-amber-700 font-medium"
                                title="A built-in article with this slug remains visible publicly"
                              >
                                Built-in fallback live
                              </span>
                            )}
                        </td>
                        <td className="px-4 py-3.5 text-xs font-mono text-[#8F95A5] whitespace-nowrap tabular-nums">
                          {formatShortDate(post.updatedAt || post.publishedAt || post.createdAt)}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-right">
                          {confirmingDelete ? (
                            <div className="inline-flex items-center gap-2">
                              <span className="text-xs text-red-700 font-medium">Delete?</span>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleDelete(post)}
                                className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1 rounded-lg border border-[#E8ECF4] text-xs font-semibold text-[#525866] hover:text-[#0B0B0F] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <Link
                                to={`${ADMIN_BASE_PATH}/blog/edit/${post.id}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E8ECF4] bg-white text-xs font-semibold text-[#0B0B0F] hover:border-[#2D62FF]/40 hover:text-[#2D62FF]"
                              >
                                <Pencil className="w-3 h-3" aria-hidden="true" />
                                <span>Edit</span>
                              </Link>

                              {isFirestorePost && post.status !== 'Published' ? (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleQuickStatus(post, 'Published')}
                                  className="px-2.5 py-1.5 rounded-lg bg-[#F5F8FF] text-xs font-semibold text-[#2D62FF] hover:bg-[#2D62FF] hover:text-white disabled:opacity-50 transition-colors cursor-pointer"
                                >
                                  Publish
                                </button>
                              ) : (
                                <>
                                  {isFirestorePost && (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => void handleQuickStatus(post, 'Draft')}
                                      className="px-2.5 py-1.5 rounded-lg border border-[#E8ECF4] text-xs font-semibold text-[#525866] hover:text-[#0B0B0F] disabled:opacity-50 cursor-pointer"
                                    >
                                      Unpublish
                                    </button>
                                  )}
                                  <a
                                    href={`/blog/${post.slug}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Open live article"
                                    className="p-1.5 rounded-lg border border-[#E8ECF4] text-[#525866] hover:text-[#2D62FF]"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                                  </a>
                                </>
                              )}

                              {isFirestorePost && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => setConfirmDeleteId(post.id)}
                                  title="Delete article"
                                  className="p-1.5 rounded-lg border border-[#E8ECF4] text-[#8F95A5] hover:text-red-600 hover:border-red-200 disabled:opacity-50 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredPosts.length > PAGE_SIZE && (
              <div className="px-5 py-3.5 border-t border-[#E8ECF4] bg-[#FAFBFE] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-[#525866] tabular-nums">
                  Showing <span className="font-semibold text-[#0B0B0F]">{pageStart}–{pageEnd}</span>{' '}
                  of <span className="font-semibold text-[#0B0B0F]">{filteredPosts.length}</span>{' '}
                  articles
                </p>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E8ECF4] bg-white text-xs font-semibold text-[#525866] hover:text-[#0B0B0F] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Prev</span>
                  </button>
                  <span className="px-2.5 text-xs font-mono text-[#525866] tabular-nums">
                    {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E8ECF4] bg-white text-xs font-semibold text-[#525866] hover:text-[#0B0B0F] disabled:opacity-40 cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default AdminBlogs;
