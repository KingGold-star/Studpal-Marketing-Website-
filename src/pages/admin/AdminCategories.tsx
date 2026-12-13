import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  FolderTree,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { TOPIC_CLUSTERS } from '../../config/blogClusters';
import { useFirebaseAuth } from '../../firebase/authContext';
import {
  createCategory,
  deleteCategory,
  listAdminBlogs,
  listAdminCategories,
  updateCategory,
} from '../../firebase/services';
import type { FirestoreBlogCategory, FirestoreBlogPost } from '../../firebase/types';
import { slugifyTitle } from '../../firebase/validators';
import { formatFirebaseError } from '../../firebase/errorHandling';
import { useAdminNoIndexMeta } from '../../components/admin/AdminGuard';
import { ADMIN_BASE_PATH } from '../../components/admin/adminNavigation';

export function AdminCategories() {
  useAdminNoIndexMeta('Blog Categories');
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

  const [categories, setCategories] = useState<FirestoreBlogCategory[]>([]);
  const [posts, setPosts] = useState<FirestoreBlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, blogList] = await Promise.all([
        listAdminCategories(),
        listAdminBlogs(100).catch(() => [] as FirestoreBlogPost[]),
      ]);
      setCategories(cats);
      setPosts(blogList);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to load blog categories.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const postCountBySlug = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      counts.set(post.categorySlug, (counts.get(post.categorySlug) || 0) + 1);
    }
    return counts;
  }, [posts]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setSlugTouched(false);
    setDescription('');
  };

  const handleEditStart = (cat: FirestoreBlogCategory) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setSlugTouched(true);
    setDescription(cat.description);
    setError(null);
    setNotice(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor) return;
    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      if (editingId) {
        const updated = await updateCategory(
          editingId,
          { name, slug: slug || slugifyTitle(name), description },
          actor
        );
        setCategories((prev) =>
          prev
            .map((item) => (item.id === editingId ? updated : item))
            .sort((a, b) => a.name.localeCompare(b.name))
        );
        setNotice(`Updated category "${updated.name}".`);
        resetForm();
      } else {
        const created = await createCategory(
          { name, slug: slug || slugifyTitle(name), description },
          actor
        );
        setCategories((prev) =>
          [...prev, created].sort((a, b) => a.name.localeCompare(b.name))
        );
        setNotice(`Created category "${created.name}" (/blog/category/${created.slug}).`);
        resetForm();
      }
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to save blog category.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: FirestoreBlogCategory) => {
    if (!actor || busyId) return;
    setBusyId(cat.id);
    setError(null);
    setNotice(null);
    try {
      await deleteCategory(cat.id, cat.name, actor);
      setCategories((prev) => prev.filter((item) => item.id !== cat.id));
      if (editingId === cat.id) resetForm();
      setConfirmDeleteId(null);
      setNotice(`Deleted category "${cat.name}".`);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to delete category.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-[#0B0B0F] tracking-tight">
            Blog Categories
          </h1>
          <p className="text-sm text-[#8F95A5]">
            Organise Firestore articles into public topic pages at{' '}
            <code className="font-mono text-xs">/blog/category/:slug</code>.
          </p>
        </div>

        <Link
          to={`${ADMIN_BASE_PATH}/blog`}
          className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#0B0B0F] hover:border-[#2D62FF]/40 hover:text-[#2D62FF] self-start sm:self-auto"
        >
          <span>View All Articles</span>
        </Link>
      </div>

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create / Edit Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-xl bg-white border border-[#E8ECF4] p-6 space-y-4 self-start"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#0B0B0F]">
              {editingId ? 'Edit Category' : 'Add Category'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#525866] hover:text-[#0B0B0F] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cat-name" className="block text-xs font-semibold text-[#0B0B0F]">
              Category Name *
            </label>
            <input
              id="cat-name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugTouched) {
                  setSlug(slugifyTitle(e.target.value));
                }
              }}
              placeholder="Exam Strategy & Revision"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cat-slug" className="block text-xs font-semibold text-[#0B0B0F]">
              URL Slug *
            </label>
            <input
              id="cat-slug"
              type="text"
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              placeholder="exam-strategy-and-revision"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cat-desc" className="block text-xs font-semibold text-[#0B0B0F]">
              Description
            </label>
            <textarea
              id="cat-desc"
              rows={3}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary displayed on the public category landing page."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] disabled:opacity-60 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : editingId ? (
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{editingId ? 'Save Category' : 'Create Category'}</span>
          </button>
        </form>

        {/* Firestore Categories Table */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl bg-white border border-[#E8ECF4] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E8ECF4] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderTree className="w-4 h-4 text-[#2D62FF]" aria-hidden="true" />
                <h2 className="font-display text-sm font-bold text-[#0B0B0F]">
                  Custom Firestore Categories ({categories.length})
                </h2>
              </div>
            </div>

            {loading ? (
              <div className="p-10 flex justify-center">
                <Loader2 className="w-5 h-5 text-[#2D62FF] animate-spin" aria-hidden="true" />
              </div>
            ) : categories.length === 0 ? (
              <div className="p-8 text-center space-y-1.5">
                <p className="text-sm font-semibold text-[#0B0B0F]">No custom categories created</p>
                <p className="text-xs text-[#8F95A5]">
                  Create a category on the left to add new topics to the public blog directory.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#E8ECF4]">
                {categories.map((cat) => {
                  const count = postCountBySlug.get(cat.slug) || 0;
                  const confirming = confirmDeleteId === cat.id;
                  return (
                    <li
                      key={cat.id}
                      className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-semibold text-[#0B0B0F] truncate">{cat.name}</p>
                        <p className="text-[11px] font-mono text-[#8F95A5] truncate">
                          /blog/category/{cat.slug} · {count}{' '}
                          {count === 1 ? 'CMS article' : 'CMS articles'}
                        </p>
                        {cat.description && (
                          <p className="text-xs text-[#525866] line-clamp-2 pt-0.5">
                            {cat.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {confirming ? (
                          <>
                            <button
                              type="button"
                              disabled={busyId === cat.id}
                              onClick={() => void handleDelete(cat)}
                              className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1.5 rounded-lg border border-[#E8ECF4] text-xs font-semibold text-[#525866] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleEditStart(cat)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E8ECF4] text-xs font-semibold text-[#0B0B0F] hover:border-[#2D62FF]/40 hover:text-[#2D62FF] cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" aria-hidden="true" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(cat.id)}
                              className="p-1.5 rounded-lg border border-[#E8ECF4] text-[#8F95A5] hover:text-red-600 hover:border-red-200 cursor-pointer"
                              title="Delete category"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Built-in Editorial Clusters Reference */}
          <div className="rounded-xl bg-white border border-[#E8ECF4] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E8ECF4]">
              <h2 className="font-display text-sm font-bold text-[#0B0B0F]">
                Built-In Editorial Clusters ({TOPIC_CLUSTERS.length})
              </h2>
              <p className="text-xs text-[#8F95A5] mt-0.5">
                Core static topics shipped with the StudPal website. Available in the article
                category selector automatically.
              </p>
            </div>
            <ul className="divide-y divide-[#E8ECF4]">
              {TOPIC_CLUSTERS.map((cluster) => (
                <li
                  key={cluster.id}
                  className="px-5 py-3 flex items-center justify-between gap-4 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0B0B0F] truncate">{cluster.name}</p>
                    <p className="font-mono text-[11px] text-[#8F95A5] truncate">
                      /blog/category/{cluster.slug}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-[#8F95A5] shrink-0 tabular-nums">
                    {postCountBySlug.get(cluster.slug) || 0} CMS
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminCategories;
