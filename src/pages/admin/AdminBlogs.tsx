import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FilePlus2,
  FolderPlus,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { TOPIC_CLUSTERS } from '../../config/blogClusters';
import { useFirebaseAuth } from '../../firebase/authContext';
import {
  createBlogPost,
  createCategory,
  deleteBlogPost,
  deleteCategory,
  listAdminBlogs,
  listAdminCategories,
  listAdminMedia,
  updateBlogPost,
  uploadMediaAsset,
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
  normalizeTags,
  slugifyTitle,
  validateJsonLdInput,
} from '../../firebase/validators';
import { formatFirebaseError } from '../../firebase/errorHandling';
import { useAdminNoIndexMeta } from '../../components/admin/AdminGuard';
import { parseContentIntoSections } from '../../firebase/blogAdapter';

interface BlogFormState {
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
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  structuredDataText: string;
}

const DEFAULT_FORM: BlogFormState = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  featuredImage: '',
  featuredImageAlt: '',
  author: 'StudPal Editorial Team',
  category: TOPIC_CLUSTERS[0].name,
  categorySlug: TOPIC_CLUSTERS[0].slug,
  tagsText: '',
  status: 'Draft',
  seoTitle: '',
  seoDescription: '',
  canonicalUrl: '',
  ogTitle: '',
  ogDescription: '',
  ogImage: '',
  structuredDataText: '',
};

export function AdminBlogs() {
  useAdminNoIndexMeta('Blog CMS');
  const { adminProfile } = useFirebaseAuth();
  const actor = useMemo(
    () =>
      adminProfile
        ? { uid: adminProfile.uid, email: adminProfile.email, displayName: adminProfile.displayName }
        : null,
    [adminProfile]
  );

  const [tab, setTab] = useState<'posts' | 'categories'>('posts');
  const [posts, setPosts] = useState<FirestoreBlogPost[]>([]);
  const [categories, setCategories] = useState<FirestoreBlogCategory[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAssetRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | BlogPostStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Editor & modals
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<FirestoreBlogPost | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState<BlogFormState>(DEFAULT_FORM);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [previewPost, setPreviewPost] = useState<FirestoreBlogPost | null>(null);
  const [confirmDeletePost, setConfirmDeletePost] = useState<FirestoreBlogPost | null>(null);

  // Category creation
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [loadedPosts, loadedCategories, loadedMedia] = await Promise.all([
        listAdminBlogs(100),
        listAdminCategories(),
        listAdminMedia(50).catch(() => []),
      ]);
      setPosts(loadedPosts);
      setCategories(loadedCategories);
      setMediaAssets(loadedMedia);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to load blog records.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const allCategoryOptions = useMemo(() => {
    const map = new Map<string, { name: string; slug: string }>();
    for (const c of TOPIC_CLUSTERS) {
      map.set(c.slug, { name: c.name, slug: c.slug });
    }
    for (const c of categories) {
      map.set(c.slug, { name: c.name, slug: c.slug });
    }
    return Array.from(map.values());
  }, [categories]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (statusFilter !== 'All' && post.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && post.categorySlug !== categoryFilter) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.slug.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [posts, searchQuery, statusFilter, categoryFilter]);

  const openCreateEditor = () => {
    setEditingPost(null);
    setSlugTouched(false);
    setForm({
      ...DEFAULT_FORM,
      author: adminProfile?.displayName || 'StudPal Editorial Team',
    });
    setError(null);
    setNotice(null);
    setEditorOpen(true);
  };

  const openEditEditor = (post: FirestoreBlogPost) => {
    setEditingPost(post);
    setSlugTouched(true);
    setForm({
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
      seoTitle: post.seoTitle,
      seoDescription: post.seoDescription,
      canonicalUrl: post.canonicalUrl,
      ogTitle: post.ogTitle,
      ogDescription: post.ogDescription,
      ogImage: post.ogImage,
      structuredDataText: post.structuredData ? JSON.stringify(post.structuredData, null, 2) : '',
    });
    setError(null);
    setNotice(null);
    setEditorOpen(true);
  };

  const handleTitleChange = (title: string) => {
    setForm((prev) => ({
      ...prev,
      title,
      slug: slugTouched ? prev.slug : slugifyTitle(title),
    }));
  };

  const handleDirectImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !actor) return;
    setUploadingImage(true);
    setError(null);
    try {
      const uploaded = await uploadMediaAsset(
        file,
        form.featuredImageAlt || form.title || file.name,
        actor
      );
      setMediaAssets((prev) => [uploaded, ...prev]);
      setForm((prev) => ({
        ...prev,
        featuredImage: uploaded.downloadURL,
        featuredImageAlt: prev.featuredImageAlt || uploaded.altText,
        ogImage: prev.ogImage || uploaded.downloadURL,
      }));
      setNotice(`Uploaded "${uploaded.originalName}" to Firebase Storage.`);
    } catch (err) {
      setError(formatFirebaseError(err, 'Featured image upload failed.'));
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor) return;
    setError(null);
    setNotice(null);

    let parsedStructuredData: Record<string, unknown> | null = null;
    if (form.structuredDataText.trim()) {
      const jsonCheck = validateJsonLdInput(form.structuredDataText);
      if (!jsonCheck.valid) {
        setError(jsonCheck.error);
        return;
      }
      parsedStructuredData = jsonCheck.data;
    }

    const input: SaveBlogPostInput = {
      title: form.title,
      slug: form.slug || slugifyTitle(form.title),
      excerpt: form.excerpt,
      content: form.content,
      featuredImage: form.featuredImage,
      featuredImageAlt: form.featuredImageAlt,
      author: form.author,
      category: form.category,
      categorySlug: form.categorySlug,
      tags: normalizeTags(form.tagsText),
      status: form.status,
      seoTitle: form.seoTitle,
      seoDescription: form.seoDescription,
      canonicalUrl: form.canonicalUrl,
      ogTitle: form.ogTitle,
      ogDescription: form.ogDescription,
      ogImage: form.ogImage,
      structuredData: parsedStructuredData,
    };

    setBusy(true);
    try {
      if (editingPost) {
        const updated = await updateBlogPost(editingPost.id, editingPost, input, actor);
        setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        setNotice(`Saved changes to "${updated.title}".`);
      } else {
        const created = await createBlogPost(input, actor);
        setPosts((prev) => [created, ...prev]);
        setNotice(`Created blog post "${created.title}".`);
      }
      setEditorOpen(false);
      setEditingPost(null);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to save blog post.'));
    } finally {
      setBusy(false);
    }
  };

  const handleQuickStatusChange = async (post: FirestoreBlogPost, nextStatus: BlogPostStatus) => {
    if (!actor) return;
    setBusy(true);
    setError(null);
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
      setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setNotice(`Updated "${updated.title}" status to ${nextStatus}.`);
    } catch (err) {
      setError(formatFirebaseError(err, 'Unable to update post status.'));
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeletePost || !actor) return;
    setBusy(true);
    setError(null);
    try {
      await deleteBlogPost(confirmDeletePost.id, confirmDeletePost.title, actor);
      setPosts((prev) => prev.filter((p) => p.id !== confirmDeletePost.id));
      setNotice(`Deleted "${confirmDeletePost.title}".`);
      setConfirmDeletePost(null);
    } catch (err) {
      setError(formatFirebaseError(err, 'Unable to delete blog post.'));
    } finally {
      setBusy(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor) return;
    setBusy(true);
    setError(null);
    try {
      const created = await createCategory(
        { name: newCatName, description: newCatDesc },
        actor
      );
      setCategories((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      setNewCatName('');
      setNewCatDesc('');
      setNotice(`Added category "${created.name}".`);
    } catch (err) {
      setError(formatFirebaseError(err, 'Unable to create category.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCategory = async (cat: FirestoreBlogCategory) => {
    if (!actor) return;
    setBusy(true);
    setError(null);
    try {
      await deleteCategory(cat.id, cat.name, actor);
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      setNotice(`Deleted category "${cat.name}".`);
    } catch (err) {
      setError(formatFirebaseError(err, 'Unable to delete category.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B0B0F]">Blog Management</h1>
          <p className="text-sm text-[#525866]">
            Create, edit, publish, and archive Firestore-backed articles for StudPal.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('posts')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === 'posts'
                ? 'bg-[#F5F8FF] text-[#2D62FF] border border-[#2D62FF]/25'
                : 'bg-white text-[#525866] border border-[#E8ECF4]'
            }`}
          >
            Posts ({posts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('categories')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === 'categories'
                ? 'bg-[#F5F8FF] text-[#2D62FF] border border-[#2D62FF]/25'
                : 'bg-white text-[#525866] border border-[#E8ECF4]'
            }`}
          >
            Categories ({categories.length})
          </button>
          <button
            type="button"
            onClick={openCreateEditor}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] transition-colors cursor-pointer"
          >
            <FilePlus2 className="w-4 h-4" aria-hidden="true" />
            <span>New Post</span>
          </button>
        </div>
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

      {tab === 'posts' && !editorOpen && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="rounded-2xl bg-white border border-[#E8ECF4] p-4 flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#8F95A5] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, slug, category, or tag..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm focus:outline-none focus:border-[#2D62FF]"
              />
            </div>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | BlogPostStatus)}
              className="px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm bg-white"
            >
              <option value="All">All Statuses</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
              <option value="Archived">Archived</option>
            </select>
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm bg-white max-w-xs"
            >
              <option value="All">All Categories</option>
              {allCategoryOptions.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Posts Table */}
          <div className="rounded-2xl bg-white border border-[#E8ECF4] overflow-hidden">
            {loading ? (
              <div className="p-12 flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-[#2D62FF] animate-spin" />
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <p className="text-sm font-semibold text-[#0B0B0F]">
                  No Firestore blog posts found
                </p>
                <p className="text-xs text-[#8F95A5] max-w-md mx-auto">
                  Existing built-in editorial articles remain live on the public blog. Create a new
                  Firestore post to publish dynamic articles directly from this dashboard.
                </p>
                <button
                  type="button"
                  onClick={openCreateEditor}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] cursor-pointer"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  <span>Create First Post</span>
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F7F9FC] border-b border-[#E8ECF4] text-xs uppercase tracking-wider text-[#8F95A5]">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Article</th>
                      <th className="px-4 py-3 font-semibold">Category</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Updated</th>
                      <th className="px-5 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8ECF4]">
                    {filteredPosts.map((post) => (
                      <tr key={post.id} className="hover:bg-[#FAFBFE]">
                        <td className="px-5 py-4 max-w-md">
                          <p className="font-semibold text-[#0B0B0F] truncate">{post.title}</p>
                          <p className="text-xs font-mono text-[#8F95A5] truncate">
                            /blog/{post.slug} · {post.readingTime}
                          </p>
                        </td>
                        <td className="px-4 py-4 text-xs text-[#525866]">{post.category}</td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                              post.status === 'Published'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : post.status === 'Archived'
                                  ? 'bg-slate-100 text-slate-600 border border-slate-200'
                                  : 'bg-amber-50 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {post.status}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-xs font-mono text-[#8F95A5] whitespace-nowrap">
                          {post.updatedAt ? new Date(post.updatedAt).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap space-x-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewPost(post)}
                            title="Preview"
                            className="p-1.5 rounded-lg border border-[#E8ECF4] text-[#525866] hover:text-[#2D62FF] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditEditor(post)}
                            title="Edit"
                            className="p-1.5 rounded-lg border border-[#E8ECF4] text-[#525866] hover:text-[#2D62FF] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {post.status !== 'Published' ? (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleQuickStatusChange(post, 'Published')}
                              className="px-2.5 py-1 rounded-lg bg-[#F5F8FF] text-[#2D62FF] text-xs font-semibold hover:bg-[#2D62FF] hover:text-white transition-colors cursor-pointer"
                            >
                              Publish
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleQuickStatusChange(post, 'Draft')}
                              className="px-2.5 py-1 rounded-lg border border-[#E8ECF4] text-xs font-semibold text-[#525866] hover:text-[#0B0B0F] cursor-pointer"
                            >
                              Unpublish
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePost(post)}
                            title="Delete"
                            className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create / Edit Blog Editor */}
      {editorOpen && (
        <form
          onSubmit={handleSavePost}
          className="rounded-2xl bg-white border border-[#E8ECF4] p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-[#E8ECF4] pb-4">
            <h2 className="font-display text-lg font-bold text-[#0B0B0F]">
              {editingPost ? `Edit Post: ${editingPost.title}` : 'Create New Blog Post'}
            </h2>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="p-2 rounded-lg text-[#525866] hover:bg-[#F7F9FC] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#0B0B0F]">Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="How to Build a Focused Weekly Revision Timetable"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm focus:outline-none focus:border-[#2D62FF]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#0B0B0F]">URL Slug *</label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((prev) => ({ ...prev, slug: slugifyTitle(e.target.value) }));
                }}
                placeholder="focused-weekly-revision-timetable"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm font-mono focus:outline-none focus:border-[#2D62FF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#0B0B0F]">Category *</label>
              <select
                value={form.categorySlug}
                onChange={(e) => {
                  const selected = allCategoryOptions.find((c) => c.slug === e.target.value);
                  setForm((prev) => ({
                    ...prev,
                    categorySlug: e.target.value,
                    category: selected?.name || e.target.value,
                  }));
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm bg-white"
              >
                {allCategoryOptions.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#0B0B0F]">Status *</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, status: e.target.value as BlogPostStatus }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm bg-white"
              >
                <option value="Draft">Draft (Admin only)</option>
                <option value="Published">Published (Live on website)</option>
                <option value="Archived">Archived (Hidden)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#0B0B0F]">Author *</label>
              <input
                type="text"
                required
                value={form.author}
                onChange={(e) => setForm((prev) => ({ ...prev, author: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#0B0B0F]">
              Excerpt * ({form.excerpt.length}/600)
            </label>
            <textarea
              rows={2}
              required
              value={form.excerpt}
              onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
              placeholder="Concise summary shown in article header and search results..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-[#0B0B0F]">
                Article Content * (Use ## Section, ### Subheading, - Bullet)
              </label>
              <span className="text-xs font-mono text-[#8F95A5]">
                Est. {calculateReadingTime(form.content)}
              </span>
            </div>
            <textarea
              rows={10}
              required
              value={form.content}
              onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
              placeholder={'Opening introduction paragraph...\n\n## First Key Strategy\nExplain the method clearly...\n- Actionable step one\n- Actionable step two'}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm font-mono leading-relaxed"
            />
          </div>

          {/* Featured Image & Tags */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#E8ECF4]">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#0B0B0F]">Featured Image URL</label>
              <input
                type="text"
                value={form.featuredImage}
                onChange={(e) => setForm((prev) => ({ ...prev, featuredImage: e.target.value }))}
                placeholder="https://... or /images/..."
                className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
              />
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E8ECF4] text-xs font-semibold text-[#0B0B0F] hover:bg-[#F5F8FF] cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#2D62FF]" />
                  <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/svg+xml"
                    onChange={handleDirectImageUpload}
                    disabled={uploadingImage}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setShowMediaPicker((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E8ECF4] text-xs font-semibold text-[#525866] hover:bg-[#F5F8FF] cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Pick from Media Library</span>
                </button>
              </div>
              {showMediaPicker && mediaAssets.length > 0 && (
                <div className="grid grid-cols-3 gap-2 pt-2 max-h-40 overflow-y-auto">
                  {mediaAssets.map((asset) => (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({
                          ...prev,
                          featuredImage: asset.downloadURL,
                          featuredImageAlt: prev.featuredImageAlt || asset.altText,
                          ogImage: prev.ogImage || asset.downloadURL,
                        }));
                        setShowMediaPicker(false);
                      }}
                      className="rounded-lg border border-[#E8ECF4] overflow-hidden hover:border-[#2D62FF] cursor-pointer"
                    >
                      <img
                        src={asset.downloadURL}
                        alt={asset.altText || asset.originalName}
                        className="w-full h-16 object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#0B0B0F]">
                  Featured Image Alt Text
                </label>
                <input
                  type="text"
                  value={form.featuredImageAlt}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, featuredImageAlt: e.target.value }))
                  }
                  placeholder="Describe the image for accessibility and SEO"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#0B0B0F]">
                  Tags (comma-separated, max 10)
                </label>
                <input
                  type="text"
                  value={form.tagsText}
                  onChange={(e) => setForm((prev) => ({ ...prev, tagsText: e.target.value }))}
                  placeholder="study planning, active recall, exam prep"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                />
              </div>
            </div>
          </div>

          {/* Per-post SEO & Optional JSON-LD */}
          <div className="space-y-4 pt-4 border-t border-[#E8ECF4]">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8F95A5]">
              SEO, Social &amp; Optional Structured Data
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#0B0B0F]">
                  SEO Title ({form.seoTitle.length}/160)
                </label>
                <input
                  type="text"
                  value={form.seoTitle}
                  onChange={(e) => setForm((prev) => ({ ...prev, seoTitle: e.target.value }))}
                  placeholder="Defaults to Title | StudPal"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#0B0B0F]">
                  Canonical URL (optional)
                </label>
                <input
                  type="text"
                  value={form.canonicalUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, canonicalUrl: e.target.value }))}
                  placeholder="https://... or /blog/slug"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#0B0B0F]">
                SEO Meta Description ({form.seoDescription.length}/320)
              </label>
              <textarea
                rows={2}
                value={form.seoDescription}
                onChange={(e) => setForm((prev) => ({ ...prev, seoDescription: e.target.value }))}
                placeholder="Defaults to article excerpt"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#0B0B0F]">
                Custom BlogPosting JSON-LD Override (optional, validated before saving)
              </label>
              <textarea
                rows={4}
                value={form.structuredDataText}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, structuredDataText: e.target.value }))
                }
                placeholder='Leave blank to auto-generate BlogPosting schema, or paste valid JSON-LD...'
                className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-xs font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E8ECF4]">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-[#E8ECF4] text-xs font-semibold text-[#525866] hover:bg-[#F7F9FC] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] disabled:opacity-60 cursor-pointer"
            >
              {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingPost ? 'Save Changes' : 'Create Blog Post'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Categories Management Tab */}
      {tab === 'categories' && !editorOpen && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateCategory}
            className="lg:col-span-5 rounded-2xl bg-white border border-[#E8ECF4] p-6 space-y-4 self-start"
          >
            <div className="flex items-center gap-2">
              <FolderPlus className="w-4 h-4 text-[#2D62FF]" />
              <h2 className="font-display text-base font-bold text-[#0B0B0F]">
                Add Custom Category
              </h2>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#0B0B0F]">Category Name *</label>
              <input
                type="text"
                required
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="University Transition"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
              />
              {newCatName.trim() && (
                <p className="text-[11px] font-mono text-[#8F95A5]">
                  Slug: /blog/category/{slugifyTitle(newCatName)}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#0B0B0F]">Description</label>
              <textarea
                rows={3}
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Short editorial description for the category page"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] disabled:opacity-60 cursor-pointer"
            >
              Create Category
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E8ECF4] p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#0B0B0F]">
              Firestore Custom Categories ({categories.length})
            </h2>
            {categories.length === 0 ? (
              <p className="text-sm text-[#8F95A5]">
                No custom Firestore categories created yet. All 10 built-in StudPal study clusters
                remain available automatically.
              </p>
            ) : (
              <ul className="divide-y divide-[#E8ECF4]">
                {categories.map((cat) => (
                  <li key={cat.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#0B0B0F]">{cat.name}</p>
                      <p className="text-xs font-mono text-[#8F95A5]">/blog/category/{cat.slug}</p>
                      {cat.description && (
                        <p className="text-xs text-[#525866] mt-0.5">{cat.description}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleDeleteCategory(cat)}
                      className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Article Preview Modal */}
      {previewPost && (
        <div className="fixed inset-0 z-50 bg-[#0B0B0F]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-[#E8ECF4] pb-3">
              <div>
                <p className="text-xs font-semibold text-[#2D62FF]">
                  {previewPost.category} · {previewPost.status}
                </p>
                <h2 className="font-display text-xl font-bold text-[#0B0B0F]">
                  {previewPost.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPost(null)}
                className="p-1.5 rounded-lg text-[#525866] hover:bg-[#F7F9FC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {previewPost.featuredImage && (
              <img
                src={previewPost.featuredImage}
                alt={previewPost.featuredImageAlt || previewPost.title}
                className="w-full h-56 object-cover rounded-xl border border-[#E8ECF4]"
              />
            )}
            <p className="text-sm font-medium text-[#525866]">{previewPost.excerpt}</p>
            <div className="space-y-4 text-sm text-[#0B0B0F] leading-relaxed">
              {(() => {
                const parsed = parseContentIntoSections(previewPost.content, previewPost.excerpt);
                return (
                  <>
                    <p>{parsed.introduction}</p>
                    {parsed.sections.map((sec) => (
                      <div key={sec.id} className="space-y-2">
                        <h3 className="font-bold text-base">{sec.heading}</h3>
                        {sec.paragraphs.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                        {sec.bulletList && (
                          <ul className="list-disc pl-5 space-y-1">
                            {sec.bulletList.map((b, idx) => (
                              <li key={idx}>{b}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeletePost && (
        <div className="fixed inset-0 z-50 bg-[#0B0B0F]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#0B0B0F]">Delete Blog Post?</h3>
            <p className="text-sm text-[#525866]">
              Permanently delete <span className="font-semibold text-[#0B0B0F]">"{confirmDeletePost.title}"</span>{' '}
              from Firestore? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeletePost(null)}
                className="px-4 py-2 rounded-xl border border-[#E8ECF4] text-xs font-semibold text-[#525866] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminBlogs;
