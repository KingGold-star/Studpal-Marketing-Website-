import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  Timestamp,
  updateDoc,
  where,
  type QueryDocumentSnapshot,
  type DocumentData,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref as storageRef,
  uploadBytes,
} from 'firebase/storage';
import { auth, db, firebaseProjectMeta, storage } from './config';
import { formatFirebaseError, handleFirestoreError, OperationType } from './errorHandling';
import type {
  ActivityLogRecord,
  AdminRole,
  AdminStatus,
  AdminUserRecord,
  AnalyticsRange,
  AnalyticsSnapshotRecord,
  BlogPostStatus,
  ContactEnquiryRecord,
  EnquiryStatus,
  FirestoreBlogCategory,
  FirestoreBlogPost,
  LeadNoteRecord,
  LeadRecord,
  LeadSource,
  LeadStatus,
  MediaAssetRecord,
  PageSeoRecord,
  SiteSettingsRecord,
} from './types';
import {
  calculateReadingTime,
  normalizeTags,
  slugifyTitle,
  validateBlogPostInput,
  validateContactEnquiryInput,
  validateLeadInput,
  validateLeadNoteInput,
  validateMediaFile,
  validatePageSeoInput,
  validateSiteSettingsInput,
} from './validators';

import {
  createSafeDocId,
  fetchPublicBlogBySlug,
  fetchPublicCategories,
  fetchPublicPageSeo,
  fetchPublicPublishedBlogs,
  fetchPublicSiteSettings,
  invalidatePublicCache,
  mapBlogDoc,
  mapCategoryDoc,
  mapPageSeoDoc,
  mapSiteSettingsDoc,
  submitPublicContactEnquiry,
  toIso,
} from './publicServices';

export {
  fetchPublicBlogBySlug,
  fetchPublicCategories,
  fetchPublicPageSeo,
  fetchPublicPublishedBlogs,
  fetchPublicSiteSettings,
  invalidatePublicCache,
  submitPublicContactEnquiry,
};

export interface AdminActor {
  uid: string;
  email: string;
  displayName?: string;
}

// ============================================================================
// Activity Logging (Append-Only Audit Trail)
// ============================================================================

export async function recordActivityLog(
  actor: AdminActor,
  action: string,
  resourceType: string,
  resourceId: string,
  description: string
): Promise<void> {
  const logId = createSafeDocId('log');
  try {
    await setDoc(doc(db, 'activityLogs', logId), {
      adminUid: actor.uid,
      adminEmail: (auth.currentUser?.email || actor.email).trim(),
      action: action.trim().slice(0, 80),
      resourceType: resourceType.trim().slice(0, 60),
      resourceId: resourceId.trim().slice(0, 140) || 'global',
      description: description.trim().slice(0, 500),
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    // Audit logging should surface in console for diagnosis without breaking primary UI flow
    console.error('[activityLogs] Failed to record audit log:', error);
  }
}

export async function listActivityLogs(options?: {
  pageSize?: number;
  cursor?: QueryDocumentSnapshot<DocumentData> | null;
}): Promise<{
  items: ActivityLogRecord[];
  lastDoc: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}> {
  const pageSize = Math.min(options?.pageSize ?? 25, 50);
  try {
    const baseQuery = options?.cursor
      ? query(
          collection(db, 'activityLogs'),
          orderBy('timestamp', 'desc'),
          startAfter(options.cursor),
          limit(pageSize + 1)
        )
      : query(
          collection(db, 'activityLogs'),
          orderBy('timestamp', 'desc'),
          limit(pageSize + 1)
        );
    const snap = await getDocs(baseQuery);
    const hasMore = snap.docs.length > pageSize;
    const pageDocs = hasMore ? snap.docs.slice(0, pageSize) : snap.docs;
    const items: ActivityLogRecord[] = pageDocs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        adminUid: String(data.adminUid || ''),
        adminEmail: String(data.adminEmail || ''),
        action: String(data.action || ''),
        resourceType: String(data.resourceType || ''),
        resourceId: String(data.resourceId || ''),
        description: String(data.description || ''),
        timestamp: toIso(data.timestamp),
      };
    });
    return {
      items,
      lastDoc: pageDocs.length > 0 ? pageDocs[pageDocs.length - 1] : null,
      hasMore,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'activityLogs');
  }
}

// Public read/submit helpers are exported from ./publicServices above to keep
// public marketing routes isolated from Firebase Auth, Storage, and admin CRUD.

// ============================================================================
// Dashboard Summary (Real Firestore Counts — Zero Fabricated Numbers)
// ============================================================================

export interface DashboardSummaryErrors {
  blogs?: string;
  categories?: string;
  enquiries?: string;
  leads?: string;
  analytics?: string;
  logs?: string;
}

export interface DashboardSummaryCounts {
  totalBlogs: number | null;
  publishedBlogs: number | null;
  scheduledBlogs: number | null;
  draftBlogs: number | null;
  totalCategories: number | null;
  totalPagesConfigured: number | null;
  totalMedia: number | null;
  totalEnquiries: number | null;
  newEnquiries: number | null;
  unreadEnquiries: number | null;
  totalLeads: number | null;
  newLeads: number | null;
  analyticsRange: AnalyticsRange;
  latestAnalytics: AnalyticsSnapshotRecord | null;
  recentBlogs: FirestoreBlogPost[];
  recentEnquiries: ContactEnquiryRecord[];
  recentLeads: LeadRecord[];
  recentLogs: ActivityLogRecord[];
  errors: DashboardSummaryErrors;
}

export async function fetchUnreadEnquiriesCount(): Promise<number | null> {
  try {
    const snap = await getCountFromServer(
      query(collection(db, 'contactEnquiries'), where('isRead', '==', false))
    );
    return snap.data().count;
  } catch {
    try {
      const snap = await getCountFromServer(
        query(collection(db, 'contactEnquiries'), where('status', '==', 'New'))
      );
      return snap.data().count;
    } catch {
      return null;
    }
  }
}

export async function fetchDashboardSummary(
  role: AdminRole,
  analyticsRange: AnalyticsRange = '28d'
): Promise<DashboardSummaryCounts> {
  const result: DashboardSummaryCounts = {
    totalBlogs: null,
    publishedBlogs: null,
    scheduledBlogs: null,
    draftBlogs: null,
    totalCategories: null,
    totalPagesConfigured: null,
    totalMedia: null,
    totalEnquiries: null,
    newEnquiries: null,
    unreadEnquiries: null,
    totalLeads: null,
    newLeads: null,
    analyticsRange,
    latestAnalytics: null,
    recentBlogs: [],
    recentEnquiries: [],
    recentLeads: [],
    recentLogs: [],
    errors: {},
  };

  const canContent = role === 'super_admin' || role === 'content_manager';
  const canSupport = role === 'super_admin' || role === 'support_manager';

  const tasks: Promise<void>[] = [];

  // Categories are bounded to limit(100), permitted for all admin roles under deployed rules.
  tasks.push(
    getDocs(query(collection(db, 'categories'), limit(100)))
      .then((snap) => {
        result.totalCategories = snap.size;
      })
      .catch((err) => {
        result.errors.categories = formatFirebaseError(
          err,
          'Unable to read blog categories from Firestore.'
        );
      }),
    listAnalyticsSnapshots(analyticsRange)
      .then((snapshots) => {
        result.latestAnalytics = snapshots[0] ?? null;
      })
      .catch((err) => {
        result.errors.analytics = formatFirebaseError(
          err,
          'Unable to read GA4 analytics snapshots.'
        );
      })
  );

  if (canContent) {
    tasks.push(
      getCountFromServer(collection(db, 'blogs'))
        .then((s) => {
          result.totalBlogs = s.data().count;
        })
        .catch((err) => {
          result.errors.blogs = formatFirebaseError(
            err,
            'Unable to read blog metrics from Firestore.'
          );
        }),
      getCountFromServer(query(collection(db, 'blogs'), where('status', '==', 'Published')))
        .then((s) => {
          result.publishedBlogs = s.data().count;
        })
        .catch((err) => {
          result.errors.blogs =
            result.errors.blogs ||
            formatFirebaseError(err, 'Unable to read published blog count.');
        }),
      getCountFromServer(query(collection(db, 'blogs'), where('status', '==', 'Scheduled')))
        .then((s) => {
          result.scheduledBlogs = s.data().count;
        })
        .catch((err) => {
          result.errors.blogs =
            result.errors.blogs ||
            formatFirebaseError(err, 'Unable to read scheduled blog count.');
        }),
      getCountFromServer(query(collection(db, 'blogs'), where('status', '==', 'Draft')))
        .then((s) => {
          result.draftBlogs = s.data().count;
        })
        .catch((err) => {
          result.errors.blogs =
            result.errors.blogs || formatFirebaseError(err, 'Unable to read draft blog count.');
        }),
      getDocs(query(collection(db, 'blogs'), limit(25)))
        .then((snap) => {
          result.recentBlogs = snap.docs
            .map((d) => mapBlogDoc(d.id, d.data()))
            .sort((a, b) => {
              const aTime = Date.parse(a.updatedAt || a.createdAt || '') || 0;
              const bTime = Date.parse(b.updatedAt || b.createdAt || '') || 0;
              return bTime - aTime;
            })
            .slice(0, 5);
        })
        .catch((err) => {
          result.errors.blogs =
            result.errors.blogs || formatFirebaseError(err, 'Unable to load recent blog activity.');
        }),
      getCountFromServer(collection(db, 'pages'))
        .then((s) => {
          result.totalPagesConfigured = s.data().count;
        })
        .catch(() => {}),
      getCountFromServer(collection(db, 'media'))
        .then((s) => {
          result.totalMedia = s.data().count;
        })
        .catch(() => {})
    );
  }

  if (canSupport) {
    tasks.push(
      getCountFromServer(collection(db, 'contactEnquiries'))
        .then((s) => {
          result.totalEnquiries = s.data().count;
        })
        .catch((err) => {
          result.errors.enquiries = formatFirebaseError(
            err,
            'Unable to read contact enquiry metrics.'
          );
        }),
      getCountFromServer(
        query(collection(db, 'contactEnquiries'), where('status', '==', 'New'))
      )
        .then((s) => {
          result.newEnquiries = s.data().count;
        })
        .catch((err) => {
          result.errors.enquiries =
            result.errors.enquiries ||
            formatFirebaseError(err, 'Unable to read new contact enquiry count.');
        }),
      fetchUnreadEnquiriesCount().then((count) => {
        result.unreadEnquiries = count;
      }),
      listAdminEnquiries({ pageSize: 5 })
        .then((res) => {
          result.recentEnquiries = res.items;
        })
        .catch((err) => {
          result.errors.enquiries =
            result.errors.enquiries ||
            formatFirebaseError(err, 'Unable to load recent contact enquiries.');
        }),
      getCountFromServer(collection(db, 'leads'))
        .then((s) => {
          result.totalLeads = s.data().count;
        })
        .catch((err) => {
          result.errors.leads = formatFirebaseError(err, 'Unable to read leads metrics.', 'leads');
        }),
      getCountFromServer(query(collection(db, 'leads'), where('status', '==', 'New')))
        .then((s) => {
          result.newLeads = s.data().count;
        })
        .catch((err) => {
          result.errors.leads =
            result.errors.leads ||
            formatFirebaseError(err, 'Unable to read new leads count.', 'leads');
        }),
      getDocs(query(collection(db, 'leads'), limit(25)))
        .then((snap) => {
          result.recentLeads = snap.docs
            .map((d) => mapLeadDoc(d.id, d.data()))
            .sort((a, b) => {
              const aTime = Date.parse(a.updatedAt || a.createdAt || '') || 0;
              const bTime = Date.parse(b.updatedAt || b.createdAt || '') || 0;
              return bTime - aTime;
            })
            .slice(0, 5);
        })
        .catch((err) => {
          result.errors.leads =
            result.errors.leads ||
            formatFirebaseError(err, 'Unable to load recent leads.', 'leads');
        })
    );
  }

  tasks.push(
    listActivityLogs({ pageSize: 6 })
      .then((res) => {
        result.recentLogs = res.items;
      })
      .catch((err) => {
        result.errors.logs = formatFirebaseError(
          err,
          'Unable to load recent administrative activity.'
        );
      })
  );

  await Promise.all(tasks);
  return result;
}

// ============================================================================
// Admin Blog Management CRUD
// ============================================================================

// mapBlogDoc is imported from ./publicServices

export async function listAdminBlogs(pageSize = 200): Promise<FirestoreBlogPost[]> {
  try {
    const q = query(collection(db, 'blogs'), limit(Math.min(pageSize, 200)));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapBlogDoc(d.id, d.data()))
      .sort((a, b) => {
        const aTime = Date.parse(a.updatedAt || a.createdAt || '') || 0;
        const bTime = Date.parse(b.updatedAt || b.createdAt || '') || 0;
        return bTime - aTime;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'blogs');
  }
}

export async function getAdminBlogById(blogId: string): Promise<FirestoreBlogPost | null> {
  const cleanId = blogId.trim();
  if (!cleanId) return null;
  try {
    const snap = await getDoc(doc(db, 'blogs', cleanId));
    if (!snap.exists()) return null;
    return mapBlogDoc(snap.id, snap.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `blogs/${cleanId}`);
  }
}

export async function getAdminBlogBySlug(slug: string): Promise<FirestoreBlogPost | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return null;
  try {
    const q = query(collection(db, 'blogs'), where('slug', '==', cleanSlug), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return mapBlogDoc(d.id, d.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'blogs');
  }
}

export async function isBlogSlugUnique(slug: string, excludeBlogId?: string): Promise<boolean> {
  const cleanSlug = slug.trim().toLowerCase();
  try {
    const q = query(collection(db, 'blogs'), where('slug', '==', cleanSlug), limit(2));
    const snap = await getDocs(q);
    return snap.docs.every((d) => d.id === excludeBlogId);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'blogs');
  }
}

export interface SaveBlogPostInput {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  featuredImageAlt: string;
  author: string;
  category: string;
  categorySlug: string;
  tags: string[];
  status: BlogPostStatus;
  scheduledAt?: string | null;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  structuredData: Record<string, unknown> | null;
}

export async function createBlogPost(
  input: SaveBlogPostInput,
  actor: AdminActor
): Promise<FirestoreBlogPost> {
  const normalizedTags = normalizeTags(input.tags);
  const cleanSlug = slugifyTitle(input.slug || input.title);
  const scheduledAtIso =
    input.status === 'Scheduled' && input.scheduledAt ? input.scheduledAt.trim() : null;
  const prepared = {
    ...input,
    title: input.title.trim(),
    slug: cleanSlug,
    excerpt: input.excerpt.trim(),
    content: input.content.trim(),
    featuredImage: input.featuredImage.trim(),
    featuredImageAlt: input.featuredImageAlt.trim(),
    author: input.author.trim() || actor.displayName || 'StudPal Editorial Team',
    category: input.category.trim(),
    categorySlug: slugifyTitle(input.categorySlug || input.category),
    tags: normalizedTags,
    scheduledAt: scheduledAtIso,
    seoTitle: input.seoTitle.trim(),
    seoDescription: input.seoDescription.trim(),
    canonicalUrl: input.canonicalUrl.trim(),
    ogTitle: input.ogTitle.trim(),
    ogDescription: input.ogDescription.trim(),
    ogImage: input.ogImage.trim(),
  };

  const validation = validateBlogPostInput(prepared);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const unique = await isBlogSlugUnique(prepared.slug);
  if (!unique) {
    throw new Error(`A blog post with slug "${prepared.slug}" already exists. Choose a unique slug.`);
  }

  const blogId = createSafeDocId('post');
  const readingTime = calculateReadingTime(prepared.content);
  const scheduledTimestamp =
    prepared.status === 'Scheduled' && scheduledAtIso
      ? Timestamp.fromDate(new Date(scheduledAtIso))
      : null;

  const payload = {
    ...prepared,
    readingTime,
    scheduledAt: scheduledTimestamp,
    publishedAt: prepared.status === 'Published' ? serverTimestamp() : null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdBy: actor.uid,
    updatedBy: actor.uid,
  };

  try {
    await setDoc(doc(db, 'blogs', blogId), payload);
    invalidatePublicCache('public:blog');
    const createAction =
      prepared.status === 'Published'
        ? 'blog_publish'
        : prepared.status === 'Scheduled'
          ? 'blog_schedule'
          : 'blog_create';
    await recordActivityLog(
      actor,
      createAction,
      'blog',
      blogId,
      `Created ${prepared.status.toLowerCase()} blog post "${prepared.title}" (/${prepared.slug})`
    );
    const saved = await getDoc(doc(db, 'blogs', blogId));
    return mapBlogDoc(blogId, saved.data() || payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `blogs/${blogId}`);
  }
}

export async function updateBlogPost(
  blogId: string,
  existingPost: FirestoreBlogPost,
  input: SaveBlogPostInput,
  actor: AdminActor
): Promise<FirestoreBlogPost> {
  const normalizedTags = normalizeTags(input.tags);
  const cleanSlug = slugifyTitle(input.slug || input.title);
  const scheduledAtIso =
    input.status === 'Scheduled' && input.scheduledAt ? input.scheduledAt.trim() : null;
  const prepared = {
    ...input,
    title: input.title.trim(),
    slug: cleanSlug,
    excerpt: input.excerpt.trim(),
    content: input.content.trim(),
    featuredImage: input.featuredImage.trim(),
    featuredImageAlt: input.featuredImageAlt.trim(),
    author: input.author.trim() || existingPost.author,
    category: input.category.trim(),
    categorySlug: slugifyTitle(input.categorySlug || input.category),
    tags: normalizedTags,
    scheduledAt: scheduledAtIso,
    seoTitle: input.seoTitle.trim(),
    seoDescription: input.seoDescription.trim(),
    canonicalUrl: input.canonicalUrl.trim(),
    ogTitle: input.ogTitle.trim(),
    ogDescription: input.ogDescription.trim(),
    ogImage: input.ogImage.trim(),
  };

  const validation = validateBlogPostInput(prepared);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  if (prepared.slug !== existingPost.slug) {
    const unique = await isBlogSlugUnique(prepared.slug, blogId);
    if (!unique) {
      throw new Error(`A blog post with slug "${prepared.slug}" already exists. Choose a unique slug.`);
    }
  }

  const readingTime = calculateReadingTime(prepared.content);
  const publishedAtUpdate =
    prepared.status === 'Published'
      ? existingPost.publishedAt
        ? Timestamp.fromDate(new Date(existingPost.publishedAt))
        : serverTimestamp()
      : null;
  const scheduledTimestamp =
    prepared.status === 'Scheduled' && scheduledAtIso
      ? Timestamp.fromDate(new Date(scheduledAtIso))
      : null;

  const updatePayload = {
    ...prepared,
    readingTime,
    scheduledAt: scheduledTimestamp,
    publishedAt: publishedAtUpdate,
    updatedAt: serverTimestamp(),
    updatedBy: actor.uid,
  };

  try {
    await updateDoc(doc(db, 'blogs', blogId), updatePayload);
    invalidatePublicCache('public:blog');
    const actionName =
      existingPost.status !== prepared.status
        ? `blog_status_${prepared.status.toLowerCase()}`
        : 'blog_update';
    await recordActivityLog(
      actor,
      actionName,
      'blog',
      blogId,
      `Updated blog post "${prepared.title}" (status: ${prepared.status})`
    );
    const saved = await getDoc(doc(db, 'blogs', blogId));
    return mapBlogDoc(blogId, saved.data() || updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `blogs/${blogId}`);
  }
}

export async function deleteBlogPost(
  blogId: string,
  title: string,
  actor: AdminActor
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'blogs', blogId));
    invalidatePublicCache('public:blog');
    await recordActivityLog(actor, 'blog_delete', 'blog', blogId, `Deleted blog post "${title}"`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `blogs/${blogId}`);
  }
}

// ============================================================================
// Categories CRUD
// ============================================================================

// mapCategoryDoc is imported from ./publicServices

export async function listAdminCategories(): Promise<FirestoreBlogCategory[]> {
  try {
    const snap = await getDocs(query(collection(db, 'categories'), limit(50)));
    return snap.docs
      .map((d) => mapCategoryDoc(d.id, d.data()))
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  }
}

export async function createCategory(
  input: { name: string; slug?: string; description?: string },
  actor: AdminActor
): Promise<FirestoreBlogCategory> {
  const name = input.name.trim();
  const slug = slugifyTitle(input.slug || name);
  const description = (input.description || '').trim().slice(0, 500);
  if (name.length < 2 || name.length > 100) {
    throw new Error('Category name must be between 2 and 100 characters.');
  }
  if (slug.length < 2) {
    throw new Error('Category slug must be at least 2 characters.');
  }

  const categoryId = createSafeDocId('cat');
  try {
    await setDoc(doc(db, 'categories', categoryId), {
      name,
      slug,
      description,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    invalidatePublicCache('public:categories');
    await recordActivityLog(
      actor,
      'category_create',
      'category',
      categoryId,
      `Created category "${name}" (${slug})`
    );
    const snap = await getDoc(doc(db, 'categories', categoryId));
    return mapCategoryDoc(categoryId, snap.data() || { name, slug, description });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `categories/${categoryId}`);
  }
}

export async function updateCategory(
  categoryId: string,
  input: { name: string; slug?: string; description?: string },
  actor: AdminActor
): Promise<FirestoreBlogCategory> {
  const name = input.name.trim();
  const slug = slugifyTitle(input.slug || name);
  const description = (input.description || '').trim().slice(0, 500);
  if (name.length < 2 || name.length > 100) {
    throw new Error('Category name must be between 2 and 100 characters.');
  }
  if (slug.length < 2) {
    throw new Error('Category slug must be at least 2 characters.');
  }

  try {
    await updateDoc(doc(db, 'categories', categoryId), {
      name,
      slug,
      description,
      updatedAt: serverTimestamp(),
    });
    invalidatePublicCache('public:categories');
    await recordActivityLog(
      actor,
      'category_update',
      'category',
      categoryId,
      `Updated category "${name}" (${slug})`
    );
    const snap = await getDoc(doc(db, 'categories', categoryId));
    return mapCategoryDoc(categoryId, snap.data() || { name, slug, description });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `categories/${categoryId}`);
  }
}

export async function deleteCategory(
  categoryId: string,
  name: string,
  actor: AdminActor
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
    invalidatePublicCache('public:categories');
    await recordActivityLog(actor, 'category_delete', 'category', categoryId, `Deleted category "${name}"`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${categoryId}`);
  }
}

// ============================================================================
// SEO Metadata & Structured Data (pages collection)
// ============================================================================

// mapPageSeoDoc is imported from ./publicServices

export async function listAdminPageSeo(): Promise<PageSeoRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'pages'), limit(50)));
    return snap.docs.map((d) => mapPageSeoDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'pages');
  }
}

export async function savePageSeo(
  input: Omit<PageSeoRecord, 'updatedAt' | 'updatedBy'>,
  actor: AdminActor
): Promise<PageSeoRecord> {
  const prepared = {
    pageId: input.pageId.trim(),
    pageName: input.pageName.trim(),
    route: input.route.trim(),
    title: input.title.trim(),
    metaDescription: input.metaDescription.trim(),
    canonicalUrl: input.canonicalUrl.trim(),
    robots: input.robots.trim() || 'index,follow',
    ogTitle: input.ogTitle.trim(),
    ogDescription: input.ogDescription.trim(),
    ogImage: input.ogImage.trim(),
    twitterTitle: input.twitterTitle.trim(),
    twitterDescription: input.twitterDescription.trim(),
    twitterImage: input.twitterImage.trim(),
    structuredData: input.structuredData ?? null,
  };

  const validation = validatePageSeoInput(prepared);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const ref = doc(db, 'pages', prepared.pageId);
  const payload = {
    ...prepared,
    updatedAt: serverTimestamp(),
    updatedBy: actor.uid,
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        pageName: prepared.pageName,
        route: prepared.route,
        title: prepared.title,
        metaDescription: prepared.metaDescription,
        canonicalUrl: prepared.canonicalUrl,
        robots: prepared.robots,
        ogTitle: prepared.ogTitle,
        ogDescription: prepared.ogDescription,
        ogImage: prepared.ogImage,
        twitterTitle: prepared.twitterTitle,
        twitterDescription: prepared.twitterDescription,
        twitterImage: prepared.twitterImage,
        structuredData: prepared.structuredData,
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      });
    } else {
      await setDoc(ref, payload);
    }

    invalidatePublicCache(`public:pageSeo:${prepared.pageId}`);
    await recordActivityLog(
      actor,
      'seo_update',
      'page',
      prepared.pageId,
      `Saved SEO & structured data for ${prepared.pageName} (${prepared.route})`
    );
    const saved = await getDoc(ref);
    return mapPageSeoDoc(prepared.pageId, saved.data() || payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `pages/${prepared.pageId}`);
  }
}

// ============================================================================
// Site Settings (siteSettings/global)
// ============================================================================

// mapSiteSettingsDoc is imported from ./publicServices

export async function getAdminSiteSettings(): Promise<SiteSettingsRecord | null> {
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'global'));
    return snap.exists() ? mapSiteSettingsDoc(snap.data()) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'siteSettings/global');
  }
}

export async function saveSiteSettings(
  input: Omit<SiteSettingsRecord, 'updatedAt' | 'updatedBy'>,
  actor: AdminActor
): Promise<SiteSettingsRecord> {
  const prepared = {
    siteName: input.siteName.trim(),
    siteDescription: input.siteDescription.trim(),
    defaultTitle: input.defaultTitle.trim(),
    defaultMetaDescription: input.defaultMetaDescription.trim(),
    defaultOgImage: input.defaultOgImage.trim(),
    defaultCanonicalUrl: input.defaultCanonicalUrl.trim(),
    faviconUrl: input.faviconUrl.trim(),
    logoUrl: input.logoUrl.trim(),
    socialLinks: Object.fromEntries(
      Object.entries(input.socialLinks || {})
        .filter(([, v]) => typeof v === 'string' && v.trim().length > 0)
        .slice(0, 10)
        .map(([k, v]) => [k, (v as string).trim().slice(0, 300)])
    ),
    contactEmail: input.contactEmail.trim(),
    supportEmail: input.supportEmail.trim(),
    maintenanceMode: Boolean(input.maintenanceMode),
    defaultBlogAuthor: (input.defaultBlogAuthor || 'StudPal Editorial Team').trim().slice(0, 120),
    enquiryNotificationsEnabled: Boolean(input.enquiryNotificationsEnabled),
  };

  const validation = validateSiteSettingsInput(prepared);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const ref = doc(db, 'siteSettings', 'global');
  const payload = {
    ...prepared,
    updatedAt: serverTimestamp(),
    updatedBy: actor.uid,
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, payload);
    }
    invalidatePublicCache('public:siteSettings');
    await recordActivityLog(
      actor,
      'settings_update',
      'siteSettings',
      'global',
      `Updated global website settings (maintenanceMode: ${prepared.maintenanceMode})`
    );
    const saved = await getDoc(ref);
    return mapSiteSettingsDoc(saved.data() || payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteSettings/global');
  }
}

// ============================================================================
// Contact Enquiries Management (Support Manager & Super Admin)
// ============================================================================

function mapEnquiryDoc(id: string, data: DocumentData): ContactEnquiryRecord {
  const status: EnquiryStatus =
    data.status === 'In Progress' ||
    data.status === 'Resolved' ||
    data.status === 'Archived'
      ? data.status
      : 'New';

  return {
    id,
    name: String(data.name || ''),
    email: String(data.email || ''),
    subject: String(data.subject || 'General Enquiry'),
    helpTopic: String(data.helpTopic || ''),
    message: String(data.message || ''),
    enquiryType: String(data.enquiryType || ''),
    status,
    assignedTo: String(data.assignedTo || ''),
    isRead: typeof data.isRead === 'boolean' ? data.isRead : status !== 'New',
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

export async function listAdminEnquiries(options?: {
  pageSize?: number;
  cursor?: QueryDocumentSnapshot<DocumentData> | null;
}): Promise<{
  items: ContactEnquiryRecord[];
  lastDoc: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}> {
  const pageSize = Math.min(options?.pageSize ?? 25, 50);
  try {
    const baseQuery = options?.cursor
      ? query(
          collection(db, 'contactEnquiries'),
          orderBy('createdAt', 'desc'),
          startAfter(options.cursor),
          limit(pageSize + 1)
        )
      : query(
          collection(db, 'contactEnquiries'),
          orderBy('createdAt', 'desc'),
          limit(pageSize + 1)
        );
    const snap = await getDocs(baseQuery);
    const hasMore = snap.docs.length > pageSize;
    const pageDocs = hasMore ? snap.docs.slice(0, pageSize) : snap.docs;
    return {
      items: pageDocs.map((d) => mapEnquiryDoc(d.id, d.data())),
      lastDoc: pageDocs.length > 0 ? pageDocs[pageDocs.length - 1] : null,
      hasMore,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'contactEnquiries');
  }
}

export async function updateEnquiryStatus(
  enquiryId: string,
  status: EnquiryStatus,
  assignedTo: string,
  actor: AdminActor
): Promise<void> {
  try {
    await updateDoc(doc(db, 'contactEnquiries', enquiryId), {
      status,
      assignedTo: assignedTo.trim().slice(0, 128),
      ...(status !== 'New' ? { isRead: true } : {}),
      updatedAt: serverTimestamp(),
    });
    await recordActivityLog(
      actor,
      'enquiry_update',
      'contactEnquiry',
      enquiryId,
      `Set enquiry status to "${status}"${assignedTo ? ` (assigned: ${assignedTo})` : ''}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contactEnquiries/${enquiryId}`);
  }
}

export async function markEnquiryRead(
  enquiryId: string,
  isRead: boolean,
  actor: AdminActor
): Promise<void> {
  try {
    await updateDoc(doc(db, 'contactEnquiries', enquiryId), {
      isRead,
      updatedAt: serverTimestamp(),
    });
    await recordActivityLog(
      actor,
      isRead ? 'enquiry_mark_read' : 'enquiry_mark_unread',
      'contactEnquiry',
      enquiryId,
      `Marked contact enquiry as ${isRead ? 'read' : 'unread'}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contactEnquiries/${enquiryId}`);
  }
}

export async function deleteEnquiry(enquiryId: string, actor: AdminActor): Promise<void> {
  try {
    await deleteDoc(doc(db, 'contactEnquiries', enquiryId));
    await recordActivityLog(
      actor,
      'enquiry_delete',
      'contactEnquiry',
      enquiryId,
      'Deleted contact enquiry record'
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `contactEnquiries/${enquiryId}`);
  }
}

// ============================================================================
// Leads CRM Management & Follow-Up Notes (Support Manager & Super Admin)
// ============================================================================

function mapLeadDoc(id: string, data: DocumentData): LeadRecord {
  const status: LeadStatus =
    data.status === 'Contacted' ||
    data.status === 'Qualified' ||
    data.status === 'In discussion' ||
    data.status === 'Converted' ||
    data.status === 'Closed'
      ? data.status
      : 'New';

  const leadSource: LeadSource =
    data.leadSource === 'Contact Form' ||
    data.leadSource === 'Website CTA' ||
    data.leadSource === 'Partnership' ||
    data.leadSource === 'Organic Search' ||
    data.leadSource === 'Referral' ||
    data.leadSource === 'Other'
      ? data.leadSource
      : 'Manual';

  return {
    id,
    name: String(data.name || ''),
    email: String(data.email || ''),
    organisation: String(data.organisation || ''),
    leadSource,
    enquiryType: String(data.enquiryType || ''),
    notes: String(data.notes || ''),
    status,
    sourceEnquiryId: String(data.sourceEnquiryId || ''),
    assignedTo: String(data.assignedTo || ''),
    createdBy: String(data.createdBy || ''),
    updatedBy: String(data.updatedBy || ''),
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

function mapLeadNoteDoc(id: string, data: DocumentData): LeadNoteRecord {
  return {
    id,
    leadId: String(data.leadId || ''),
    note: String(data.note || ''),
    authorUid: String(data.authorUid || ''),
    authorEmail: String(data.authorEmail || ''),
    authorName: String(data.authorName || 'Administrator'),
    createdAt: toIso(data.createdAt),
  };
}

export interface SaveLeadInput {
  name: string;
  email: string;
  organisation?: string;
  leadSource: LeadSource;
  enquiryType?: string;
  notes?: string;
  status: LeadStatus;
  sourceEnquiryId?: string;
  assignedTo?: string;
}

export async function listAdminLeads(pageSize = 200): Promise<LeadRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'leads'), limit(Math.min(pageSize, 200)))
    );
    return snap.docs
      .map((d) => mapLeadDoc(d.id, d.data()))
      .sort((a, b) => {
        const aTime = Date.parse(a.updatedAt || a.createdAt || '') || 0;
        const bTime = Date.parse(b.updatedAt || b.createdAt || '') || 0;
        return bTime - aTime;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'leads');
  }
}

export async function findLeadBySourceEnquiry(enquiryId: string): Promise<LeadRecord | null> {
  const cleanId = enquiryId.trim();
  if (!cleanId) return null;
  try {
    const snap = await getDocs(
      query(collection(db, 'leads'), where('sourceEnquiryId', '==', cleanId), limit(1))
    );
    if (snap.empty) return null;
    const d = snap.docs[0];
    return mapLeadDoc(d.id, d.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'leads');
  }
}

export async function createLead(
  input: SaveLeadInput,
  actor: AdminActor
): Promise<LeadRecord> {
  const prepared = {
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    organisation: (input.organisation || '').trim(),
    leadSource: input.leadSource,
    enquiryType: (input.enquiryType || '').trim(),
    notes: (input.notes || '').trim(),
    status: input.status,
    sourceEnquiryId: (input.sourceEnquiryId || '').trim(),
    assignedTo: (input.assignedTo || '').trim(),
  };

  const validation = validateLeadInput(prepared);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const leadId = createSafeDocId('lead');
  const payload = {
    ...prepared,
    createdBy: actor.uid,
    updatedBy: actor.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'leads', leadId), payload);
    await recordActivityLog(
      actor,
      'lead_create',
      'lead',
      leadId,
      `Created lead "${prepared.name}" (${prepared.email}) [${prepared.status}]`
    );
    const saved = await getDoc(doc(db, 'leads', leadId));
    return mapLeadDoc(leadId, saved.data() || payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `leads/${leadId}`);
  }
}

export async function updateLead(
  leadId: string,
  existingLead: LeadRecord,
  input: Omit<SaveLeadInput, 'sourceEnquiryId'>,
  actor: AdminActor
): Promise<LeadRecord> {
  const prepared = {
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    organisation: (input.organisation || '').trim(),
    leadSource: input.leadSource,
    enquiryType: (input.enquiryType || '').trim(),
    notes: (input.notes || '').trim(),
    status: input.status,
    sourceEnquiryId: existingLead.sourceEnquiryId,
    assignedTo: (input.assignedTo || '').trim(),
  };

  const validation = validateLeadInput(prepared);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const updatePayload = {
    name: prepared.name,
    email: prepared.email,
    organisation: prepared.organisation,
    leadSource: prepared.leadSource,
    enquiryType: prepared.enquiryType,
    notes: prepared.notes,
    status: prepared.status,
    assignedTo: prepared.assignedTo,
    updatedAt: serverTimestamp(),
    updatedBy: actor.uid,
  };

  try {
    await updateDoc(doc(db, 'leads', leadId), updatePayload);
    const actionName =
      existingLead.status !== prepared.status
        ? `lead_status_${prepared.status.toLowerCase().replace(/\s+/g, '_')}`
        : 'lead_update';
    await recordActivityLog(
      actor,
      actionName,
      'lead',
      leadId,
      `Updated lead "${prepared.name}" (status: ${prepared.status})`
    );
    const saved = await getDoc(doc(db, 'leads', leadId));
    return mapLeadDoc(leadId, saved.data() || { ...existingLead, ...updatePayload });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `leads/${leadId}`);
  }
}

export async function deleteLead(
  leadId: string,
  leadName: string,
  actor: AdminActor
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'leads', leadId));
    await recordActivityLog(actor, 'lead_delete', 'lead', leadId, `Deleted lead "${leadName}"`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `leads/${leadId}`);
  }
}

export async function listLeadNotes(leadId: string): Promise<LeadNoteRecord[]> {
  try {
    const snap = await getDocs(
      query(
        collection(db, 'leads', leadId, 'notes'),
        orderBy('createdAt', 'desc'),
        limit(100)
      )
    );
    return snap.docs.map((d) => mapLeadNoteDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `leads/${leadId}/notes`);
  }
}

export async function addLeadNote(
  leadId: string,
  noteText: string,
  actor: AdminActor
): Promise<LeadNoteRecord> {
  const cleanNote = noteText.trim();
  const validation = validateLeadNoteInput({ leadId, note: cleanNote });
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const noteId = createSafeDocId('note');
  const payload = {
    leadId: leadId.trim(),
    note: cleanNote,
    authorUid: actor.uid,
    authorEmail: (auth.currentUser?.email || actor.email).trim(),
    authorName: (actor.displayName || actor.email.split('@')[0] || 'Administrator').slice(0, 120),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'leads', leadId, 'notes', noteId), payload);
    await recordActivityLog(
      actor,
      'lead_note_add',
      'lead',
      leadId,
      `Added follow-up note on lead (${leadId})`
    );
    const saved = await getDoc(doc(db, 'leads', leadId, 'notes', noteId));
    return mapLeadNoteDoc(noteId, saved.data() || payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `leads/${leadId}/notes/${noteId}`);
  }
}

export async function convertEnquiryToLead(
  enquiry: ContactEnquiryRecord,
  options: {
    organisation?: string;
    status?: LeadStatus;
    notes?: string;
  },
  actor: AdminActor
): Promise<{ lead: LeadRecord; alreadyExisted: boolean }> {
  const existing = await findLeadBySourceEnquiry(enquiry.id);
  if (existing) {
    return { lead: existing, alreadyExisted: true };
  }

  const leadSource: LeadSource =
    enquiry.subject === 'Partnership Enquiry' ? 'Partnership' : 'Contact Form';
  const combinedNotes = [
    options.notes?.trim(),
    `Topic: ${enquiry.helpTopic}`,
    `Original enquiry message:\n${enquiry.message}`,
  ]
    .filter(Boolean)
    .join('\n\n')
    .slice(0, 5000);

  const lead = await createLead(
    {
      name: enquiry.name,
      email: enquiry.email,
      organisation: options.organisation || '',
      leadSource,
      enquiryType: enquiry.subject,
      notes: combinedNotes,
      status: options.status || 'New',
      sourceEnquiryId: enquiry.id,
      assignedTo: enquiry.assignedTo || actor.uid,
    },
    actor
  );

  // Sync enquiry read/progress state cleanly
  try {
    await updateDoc(doc(db, 'contactEnquiries', enquiry.id), {
      isRead: true,
      status: enquiry.status === 'New' ? 'In Progress' : enquiry.status,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal if enquiry update is concurrently modified
  }

  await recordActivityLog(
    actor,
    'enquiry_convert_to_lead',
    'contactEnquiry',
    enquiry.id,
    `Promoted enquiry from "${enquiry.name}" (${enquiry.email}) into Leads CRM (${lead.id})`
  );

  return { lead, alreadyExisted: false };
}

// ============================================================================
// Firebase Storage & Media Library
// ============================================================================

function mapMediaDoc(id: string, data: DocumentData): MediaAssetRecord {
  const fileType =
    data.fileType === 'image/png' ||
    data.fileType === 'image/webp' ||
    data.fileType === 'image/svg+xml'
      ? data.fileType
      : 'image/jpeg';

  return {
    id,
    fileName: String(data.fileName || ''),
    originalName: String(data.originalName || ''),
    fileType,
    fileSize: typeof data.fileSize === 'number' ? data.fileSize : 0,
    downloadURL: String(data.downloadURL || ''),
    storagePath: String(data.storagePath || ''),
    altText: String(data.altText || ''),
    uploadedAt: toIso(data.uploadedAt),
    uploadedBy: String(data.uploadedBy || ''),
  };
}

export async function listAdminMedia(maxCount = 50): Promise<MediaAssetRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'media'), orderBy('uploadedAt', 'desc'), limit(Math.min(maxCount, 100)))
    );
    return snap.docs.map((d) => mapMediaDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'media');
  }
}

export async function uploadMediaAsset(
  file: File,
  altText: string,
  actor: AdminActor
): Promise<MediaAssetRecord> {
  const check = await validateMediaFile(file);
  if (!check.valid) {
    throw new Error(check.error);
  }

  const safeBaseName = file.name
    .replace(/[^a-zA-Z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 140);
  const mediaId = createSafeDocId('media');
  const fileName = `${mediaId}_${safeBaseName}`;
  const storagePath = `media/${fileName}`;

  const objectRef = storageRef(storage, storagePath);
  await uploadBytes(objectRef, file, {
    contentType: file.type,
    customMetadata: {
      uploadedBy: actor.uid,
      originalName: file.name.slice(0, 200),
    },
  });

  const downloadURL = await getDownloadURL(objectRef);

  const payload = {
    fileName,
    originalName: file.name.slice(0, 200),
    fileType: file.type,
    fileSize: file.size,
    downloadURL,
    storagePath,
    altText: altText.trim().slice(0, 240),
    uploadedAt: serverTimestamp(),
    uploadedBy: actor.uid,
  };

  try {
    await setDoc(doc(db, 'media', mediaId), payload);
    await recordActivityLog(
      actor,
      'media_upload',
      'media',
      mediaId,
      `Uploaded media asset "${file.name}" (${Math.round(file.size / 1024)} KB)`
    );
    const saved = await getDoc(doc(db, 'media', mediaId));
    return mapMediaDoc(mediaId, saved.data() || payload);
  } catch (error) {
    // Roll back Storage upload if Firestore metadata write fails
    void deleteObject(objectRef).catch(() => {});
    handleFirestoreError(error, OperationType.CREATE, `media/${mediaId}`);
  }
}

export async function updateMediaAltText(
  mediaId: string,
  altText: string,
  actor: AdminActor
): Promise<void> {
  try {
    await updateDoc(doc(db, 'media', mediaId), {
      altText: altText.trim().slice(0, 240),
    });
    await recordActivityLog(actor, 'media_update', 'media', mediaId, 'Updated media alt text');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `media/${mediaId}`);
  }
}

export async function findMediaReferences(downloadURL: string): Promise<string[]> {
  const refs: string[] = [];
  try {
    const [blogsSnap, pagesSnap, settingsSnap] = await Promise.all([
      getDocs(query(collection(db, 'blogs'), limit(100))),
      getDocs(query(collection(db, 'pages'), limit(50))),
      getDoc(doc(db, 'siteSettings', 'global')),
    ]);

    for (const d of blogsSnap.docs) {
      const data = d.data();
      if (
        data.featuredImage === downloadURL ||
        data.ogImage === downloadURL ||
        (typeof data.content === 'string' && data.content.includes(downloadURL))
      ) {
        refs.push(`Blog: "${String(data.title || d.id)}"`);
      }
    }
    for (const d of pagesSnap.docs) {
      const data = d.data();
      if (data.ogImage === downloadURL || data.twitterImage === downloadURL) {
        refs.push(`SEO Page: ${String(data.pageName || d.id)}`);
      }
    }
    if (settingsSnap.exists()) {
      const s = settingsSnap.data();
      if (
        s.defaultOgImage === downloadURL ||
        s.logoUrl === downloadURL ||
        s.faviconUrl === downloadURL
      ) {
        refs.push('Global Site Settings');
      }
    }
  } catch {
    // Non-fatal reference scan fallback
  }
  return refs;
}

export async function deleteMediaAsset(
  asset: MediaAssetRecord,
  actor: AdminActor
): Promise<void> {
  try {
    if (asset.storagePath) {
      await deleteObject(storageRef(storage, asset.storagePath)).catch(() => {
        // Proceed with metadata cleanup if object was already deleted from Storage
      });
    }
    await deleteDoc(doc(db, 'media', asset.id));
    await recordActivityLog(
      actor,
      'media_delete',
      'media',
      asset.id,
      `Deleted media asset "${asset.originalName}"`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `media/${asset.id}`);
  }
}

// ============================================================================
// Admin Users & RBAC Management (Super Admin only)
// ============================================================================

export async function listAdminUsers(): Promise<AdminUserRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        email: String(data.email || ''),
        displayName: String(data.displayName || 'Administrator'),
        role:
          data.role === 'super_admin' ||
          data.role === 'content_manager' ||
          data.role === 'support_manager'
            ? data.role
            : 'support_manager',
        status: data.status === 'suspended' ? 'suspended' : 'active',
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
        lastLoginAt: toIso(data.lastLoginAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function upsertAdminUser(
  input: {
    uid: string;
    email: string;
    displayName: string;
    role: AdminRole;
    status: AdminStatus;
  },
  actor: AdminActor
): Promise<void> {
  const uid = input.uid.trim();
  const email = input.email.trim().toLowerCase();
  const displayName = input.displayName.trim().slice(0, 120);

  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(uid)) {
    throw new Error('Firebase User UID must contain only letters, numbers, underscores, or hyphens.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new Error('Enter a valid email address.');
  }
  if (!displayName) {
    throw new Error('Display name is required.');
  }

  const bootstrapOwnerEmail = firebaseProjectMeta.bootstrapSuperAdminEmail.toLowerCase();
  if (email === bootstrapOwnerEmail && (input.role !== 'super_admin' || input.status !== 'active')) {
    throw new Error(`${firebaseProjectMeta.bootstrapSuperAdminEmail} must remain an active Super Admin.`);
  }

  const ref = doc(db, 'admins', uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        email,
        displayName,
        role: input.role,
        status: input.status,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid,
        email,
        displayName,
        role: input.role,
        status: input.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      });
    }
    await recordActivityLog(
      actor,
      'admin_role_upsert',
      'admin',
      uid,
      `Assigned ${input.role} (${input.status}) to ${email}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `admins/${uid}`);
  }
}

export async function updateOwnDisplayName(
  uid: string,
  displayName: string,
  actor: AdminActor
): Promise<void> {
  const clean = displayName.trim().slice(0, 120);
  if (!clean) throw new Error('Display name cannot be empty.');
  try {
    await updateDoc(doc(db, 'admins', uid), {
      displayName: clean,
      updatedAt: serverTimestamp(),
    });
    await recordActivityLog(actor, 'profile_update', 'admin', uid, `Updated display name to "${clean}"`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `admins/${uid}`);
  }
}

export async function deleteAdminUser(uid: string, email: string, actor: AdminActor): Promise<void> {
  if (uid === actor.uid) {
    throw new Error('You cannot delete your own administrator account.');
  }
  if (email.trim().toLowerCase() === firebaseProjectMeta.bootstrapSuperAdminEmail.toLowerCase()) {
    throw new Error(`The primary Super Admin (${firebaseProjectMeta.bootstrapSuperAdminEmail}) cannot be removed.`);
  }
  try {
    await deleteDoc(doc(db, 'admins', uid));
    await recordActivityLog(actor, 'admin_delete', 'admin', uid, `Removed admin record for ${email}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
  }
}

// ============================================================================
// Analytics Snapshots (Read-only from Firestore; written by authorized GA4 Function)
// ============================================================================

export async function listAnalyticsSnapshots(
  range: AnalyticsRange
): Promise<AnalyticsSnapshotRecord[]> {
  try {
    const q = query(
      collection(db, 'analyticsSnapshots'),
      where('range', '==', range),
      limit(12)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          date: String(data.date || ''),
          range:
            data.range === '7d' || data.range === '90d' ? data.range : ('28d' as AnalyticsRange),
          sessions: typeof data.sessions === 'number' ? data.sessions : 0,
          users: typeof data.users === 'number' ? data.users : 0,
          pageViews: typeof data.pageViews === 'number' ? data.pageViews : 0,
          engagementRate: typeof data.engagementRate === 'number' ? data.engagementRate : 0,
          topPages: Array.isArray(data.topPages) ? data.topPages : [],
          trafficSources: Array.isArray(data.trafficSources) ? data.trafficSources : [],
          deviceCategories: Array.isArray(data.deviceCategories) ? data.deviceCategories : [],
          updatedAt: toIso(data.updatedAt),
        };
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'analyticsSnapshots');
  }
}
