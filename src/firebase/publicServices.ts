import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  type DocumentData,
} from 'firebase/firestore';
import { db } from './firestoreClient';
import type {
  BlogPostStatus,
  FirestoreBlogCategory,
  FirestoreBlogPost,
  PageSeoRecord,
  SiteSettingsRecord,
} from './types';
import { validateContactEnquiryInput } from './validators';

// ============================================================================
// Short-lived in-memory cache for public reads to minimize Firestore quota usage
// ============================================================================

const PUBLIC_CACHE_TTL_MS = 60_000;
const publicCache = new Map<string, { expiresAt: number; value: unknown }>();

function getCached<T>(key: string): T | undefined {
  const hit = publicCache.get(key);
  if (!hit) return undefined;
  if (Date.now() > hit.expiresAt) {
    publicCache.delete(key);
    return undefined;
  }
  return hit.value as T;
}

function setCached<T>(key: string, value: T): T {
  publicCache.set(key, { expiresAt: Date.now() + PUBLIC_CACHE_TTL_MS, value });
  return value;
}

export function invalidatePublicCache(prefix?: string): void {
  if (!prefix) {
    publicCache.clear();
    return;
  }
  for (const key of publicCache.keys()) {
    if (key.startsWith(prefix)) {
      publicCache.delete(key);
    }
  }
}

export function toIso(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === 'string') return value;
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return null;
}

export function createSafeDocId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 14);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function mapBlogDoc(id: string, data: DocumentData): FirestoreBlogPost {
  const status: BlogPostStatus =
    data.status === 'Published' ||
    data.status === 'Scheduled' ||
    data.status === 'Archived'
      ? data.status
      : 'Draft';
  return {
    id,
    title: String(data.title || ''),
    slug: String(data.slug || ''),
    excerpt: String(data.excerpt || ''),
    content: String(data.content || ''),
    featuredImage: String(data.featuredImage || ''),
    featuredImageAlt: String(data.featuredImageAlt || ''),
    author: String(data.author || 'StudPal Editorial Team'),
    category: String(data.category || ''),
    categorySlug: String(data.categorySlug || ''),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    status,
    scheduledAt: toIso(data.scheduledAt),
    publishedAt: toIso(data.publishedAt),
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
    createdBy: String(data.createdBy || ''),
    updatedBy: String(data.updatedBy || ''),
    seoTitle: String(data.seoTitle || ''),
    seoDescription: String(data.seoDescription || ''),
    canonicalUrl: String(data.canonicalUrl || ''),
    ogTitle: String(data.ogTitle || ''),
    ogDescription: String(data.ogDescription || ''),
    ogImage: String(data.ogImage || ''),
    structuredData:
      data.structuredData && typeof data.structuredData === 'object' && !Array.isArray(data.structuredData)
        ? (data.structuredData as Record<string, unknown>)
        : null,
    readingTime: String(data.readingTime || '1 min read'),
  };
}

export function mapCategoryDoc(id: string, data: DocumentData): FirestoreBlogCategory {
  return {
    id,
    name: String(data.name || ''),
    slug: String(data.slug || ''),
    description: String(data.description || ''),
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

export function mapPageSeoDoc(id: string, data: DocumentData): PageSeoRecord {
  return {
    pageId: String(data.pageId || id),
    pageName: String(data.pageName || id),
    route: String(data.route || '/'),
    title: String(data.title || ''),
    metaDescription: String(data.metaDescription || ''),
    canonicalUrl: String(data.canonicalUrl || ''),
    robots: String(data.robots || 'index,follow'),
    ogTitle: String(data.ogTitle || ''),
    ogDescription: String(data.ogDescription || ''),
    ogImage: String(data.ogImage || ''),
    twitterTitle: String(data.twitterTitle || ''),
    twitterDescription: String(data.twitterDescription || ''),
    twitterImage: String(data.twitterImage || ''),
    structuredData:
      data.structuredData && typeof data.structuredData === 'object' && !Array.isArray(data.structuredData)
        ? (data.structuredData as Record<string, unknown>)
        : null,
    updatedAt: toIso(data.updatedAt),
    updatedBy: String(data.updatedBy || ''),
  };
}

export function mapSiteSettingsDoc(data: DocumentData): SiteSettingsRecord {
  const socialLinks =
    data.socialLinks && typeof data.socialLinks === 'object' && !Array.isArray(data.socialLinks)
      ? (data.socialLinks as SiteSettingsRecord['socialLinks'])
      : {};
  return {
    siteName: String(data.siteName || 'StudPal'),
    siteDescription: String(data.siteDescription || ''),
    defaultTitle: String(data.defaultTitle || ''),
    defaultMetaDescription: String(data.defaultMetaDescription || ''),
    defaultOgImage: String(data.defaultOgImage || ''),
    defaultCanonicalUrl: String(data.defaultCanonicalUrl || ''),
    faviconUrl: String(data.faviconUrl || ''),
    logoUrl: String(data.logoUrl || ''),
    socialLinks,
    contactEmail: String(data.contactEmail || ''),
    supportEmail: String(data.supportEmail || ''),
    maintenanceMode: Boolean(data.maintenanceMode),
    defaultBlogAuthor:
      typeof data.defaultBlogAuthor === 'string' && data.defaultBlogAuthor.trim()
        ? data.defaultBlogAuthor.trim()
        : 'StudPal Editorial Team',
    enquiryNotificationsEnabled:
      typeof data.enquiryNotificationsEnabled === 'boolean'
        ? data.enquiryNotificationsEnabled
        : false,
    updatedAt: toIso(data.updatedAt),
    updatedBy: String(data.updatedBy || ''),
  };
}

// ============================================================================
// Public Site Settings, Page SEO, Published Blogs & Contact Form Submission
// ============================================================================

export async function fetchPublicSiteSettings(): Promise<SiteSettingsRecord | null> {
  const cacheKey = 'public:siteSettings:global';
  const cached = getCached<SiteSettingsRecord | null>(cacheKey);
  if (cached !== undefined) return cached;

  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'global'));
    if (!snap.exists()) return setCached(cacheKey, null);
    return setCached(cacheKey, mapSiteSettingsDoc(snap.data()));
  } catch {
    return null;
  }
}

export async function fetchPublicPageSeo(pageId: string): Promise<PageSeoRecord | null> {
  if (!/^[a-z0-9-]{1,64}$/.test(pageId)) return null;
  const cacheKey = `public:pageSeo:${pageId}`;
  const cached = getCached<PageSeoRecord | null>(cacheKey);
  if (cached !== undefined) return cached;

  try {
    const snap = await getDoc(doc(db, 'pages', pageId));
    if (!snap.exists()) return setCached(cacheKey, null);
    return setCached(cacheKey, mapPageSeoDoc(snap.id, snap.data()));
  } catch {
    return null;
  }
}

export async function fetchPublicPublishedBlogs(maxCount = 200): Promise<FirestoreBlogPost[]> {
  const cacheKey = `public:blogs:published:${maxCount}`;
  const cached = getCached<FirestoreBlogPost[]>(cacheKey);
  if (cached !== undefined) return cached;

  try {
    const q = query(
      collection(db, 'blogs'),
      where('status', '==', 'Published'),
      limit(Math.min(maxCount, 200))
    );
    const snap = await getDocs(q);
    const posts = snap.docs
      .map((d) => mapBlogDoc(d.id, d.data()))
      .sort((a, b) => {
        const aTime = Date.parse(a.publishedAt || a.updatedAt || a.createdAt || '') || 0;
        const bTime = Date.parse(b.publishedAt || b.updatedAt || b.createdAt || '') || 0;
        return bTime - aTime;
      });
    return setCached(cacheKey, posts);
  } catch {
    return [];
  }
}

export async function fetchPublicBlogBySlug(slug: string): Promise<FirestoreBlogPost | null> {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;
  const cacheKey = `public:blog:slug:${normalized}`;
  const cached = getCached<FirestoreBlogPost | null>(cacheKey);
  if (cached !== undefined) return cached;

  try {
    const q = query(
      collection(db, 'blogs'),
      where('status', '==', 'Published'),
      where('slug', '==', normalized),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return setCached(cacheKey, null);
    const d = snap.docs[0];
    return setCached(cacheKey, mapBlogDoc(d.id, d.data()));
  } catch {
    return null;
  }
}

export async function fetchPublicCategories(): Promise<FirestoreBlogCategory[]> {
  const cacheKey = 'public:categories';
  const cached = getCached<FirestoreBlogCategory[]>(cacheKey);
  if (cached !== undefined) return cached;

  try {
    const q = query(collection(db, 'categories'), limit(50));
    const snap = await getDocs(q);
    const categories = snap.docs
      .map((d) => mapCategoryDoc(d.id, d.data()))
      .sort((a, b) => a.name.localeCompare(b.name));
    return setCached(cacheKey, categories);
  } catch {
    return [];
  }
}

export async function submitPublicContactEnquiry(input: {
  name: string;
  email: string;
  subject: string;
  helpTopic: string;
  message: string;
  enquiryType?: string;
}): Promise<{ id: string }> {
  const validation = validateContactEnquiryInput(input);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const enquiryId = createSafeDocId('enq');
  const payload = {
    name: input.name.trim().slice(0, 120),
    email: input.email.trim().slice(0, 254),
    subject: input.subject.trim(),
    helpTopic: input.helpTopic.trim().slice(0, 200),
    message: input.message.trim().slice(0, 5000),
    enquiryType: (input.enquiryType || input.subject).trim().slice(0, 80),
    status: 'New' as const,
    assignedTo: '',
    isRead: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(doc(db, 'contactEnquiries', enquiryId), payload);
  return { id: enquiryId };
}
