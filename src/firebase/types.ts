export type AdminRole = 'super_admin' | 'content_manager' | 'support_manager';
export type AdminStatus = 'active' | 'suspended';

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  status: AdminStatus;
  createdAt: string | null;
  updatedAt: string | null;
  lastLoginAt: string | null;
}

export interface SiteSettingsRecord {
  siteName: string;
  siteDescription: string;
  defaultTitle: string;
  defaultMetaDescription: string;
  defaultOgImage: string;
  defaultCanonicalUrl: string;
  faviconUrl: string;
  logoUrl: string;
  socialLinks: {
    twitter?: string;
    instagram?: string;
    linkedin?: string;
    youtube?: string;
    tiktok?: string;
  };
  contactEmail: string;
  supportEmail: string;
  maintenanceMode: boolean;
  defaultBlogAuthor?: string;
  enquiryNotificationsEnabled?: boolean;
  updatedAt: string | null;
  updatedBy: string;
}

export interface PageSeoRecord {
  pageId: string;
  pageName: string;
  route: string;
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
  structuredData: Record<string, unknown> | null;
  updatedAt: string | null;
  updatedBy: string;
}

export type BlogPostStatus = 'Draft' | 'Scheduled' | 'Published' | 'Archived';

export interface FirestoreBlogPost {
  id: string;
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
  scheduledAt: string | null;
  publishedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  createdBy: string;
  updatedBy: string;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  structuredData: Record<string, unknown> | null;
  readingTime: string;
}

export interface FirestoreBlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  createdAt: string | null;
  updatedAt: string | null;
}

export type EnquiryStatus = 'New' | 'In Progress' | 'Resolved' | 'Archived';

export interface ContactEnquiryRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  helpTopic: string;
  message: string;
  enquiryType: string;
  status: EnquiryStatus;
  assignedTo: string;
  isRead: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Qualified'
  | 'In discussion'
  | 'Converted'
  | 'Closed';

export type LeadSource =
  | 'Contact Form'
  | 'Website CTA'
  | 'Partnership'
  | 'Organic Search'
  | 'Referral'
  | 'Manual'
  | 'Other';

export interface LeadRecord {
  id: string;
  name: string;
  email: string;
  organisation: string;
  leadSource: LeadSource;
  enquiryType: string;
  notes: string;
  status: LeadStatus;
  sourceEnquiryId: string;
  assignedTo: string;
  createdBy: string;
  updatedBy: string;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface LeadNoteRecord {
  id: string;
  leadId: string;
  note: string;
  authorUid: string;
  authorEmail: string;
  authorName: string;
  createdAt: string | null;
}

export interface MediaAssetRecord {
  id: string;
  fileName: string;
  originalName: string;
  fileType: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/svg+xml';
  fileSize: number;
  downloadURL: string;
  storagePath: string;
  altText: string;
  uploadedAt: string | null;
  uploadedBy: string;
}

export interface ActivityLogRecord {
  id: string;
  adminUid: string;
  adminEmail: string;
  action: string;
  resourceType: string;
  resourceId: string;
  description: string;
  timestamp: string | null;
}

export type AnalyticsRange = '7d' | '28d' | '90d';

export interface AnalyticsSnapshotRecord {
  id: string;
  date: string;
  range: AnalyticsRange;
  sessions: number;
  users: number;
  pageViews: number;
  engagementRate: number;
  topPages: Array<{ path: string; views: number; users?: number }>;
  trafficSources: Array<{ source: string; sessions: number }>;
  deviceCategories: Array<{ device: string; sessions: number }>;
  updatedAt: string | null;
}

export const ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: 'Super Admin',
  content_manager: 'Content Manager',
  support_manager: 'Support Manager',
};

export function canManageBlogs(role: AdminRole | null): boolean {
  return role === 'super_admin' || role === 'content_manager';
}

export function canManageSeo(role: AdminRole | null): boolean {
  return role === 'super_admin' || role === 'content_manager';
}

export function canManageMedia(role: AdminRole | null): boolean {
  return role === 'super_admin' || role === 'content_manager';
}

export function canManageEnquiries(role: AdminRole | null): boolean {
  return role === 'super_admin' || role === 'support_manager';
}

export function canManageLeads(role: AdminRole | null): boolean {
  return role === 'super_admin' || role === 'support_manager';
}

export function canManageSettings(role: AdminRole | null): boolean {
  return role === 'super_admin';
}

export function canManageAdmins(role: AdminRole | null): boolean {
  return role === 'super_admin';
}
