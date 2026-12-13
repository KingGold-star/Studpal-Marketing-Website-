import type { BlogPostStatus, EnquiryStatus, LeadSource, LeadStatus } from './types';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const DOC_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export const ALLOWED_ENQUIRY_SUBJECTS = [
  'General Enquiry',
  'Technical Support',
  'Account Assistance',
  'Subscription and Billing',
  'Product Feedback',
  'Partnership Enquiry',
  'Other',
] as const;

export const ALLOWED_LEAD_STATUSES: readonly LeadStatus[] = [
  'New',
  'Contacted',
  'Qualified',
  'In discussion',
  'Converted',
  'Closed',
];

export const ALLOWED_LEAD_SOURCES: readonly LeadSource[] = [
  'Contact Form',
  'Website CTA',
  'Partnership',
  'Organic Search',
  'Referral',
  'Manual',
  'Other',
];

export const ALLOWED_MEDIA_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
] as const;

export const MAX_MEDIA_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export const SUPPORTED_JSONLD_TYPES = [
  'Organization',
  'WebSite',
  'WebPage',
  'Article',
  'BlogPosting',
  'BreadcrumbList',
  'SoftwareApplication',
  'FAQPage',
  'ContactPage',
  'Blog',
  'CollectionPage',
] as const;

export function slugifyTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
}

export function isValidSlug(slug: string): boolean {
  return slug.length >= 2 && slug.length <= 140 && SLUG_REGEX.test(slug);
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length >= 5 && trimmed.length <= 254 && EMAIL_REGEX.test(trimmed);
}

export function isValidOptionalUrl(url: string, maxLength = 500): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.length > maxLength) return false;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//') && !/[<>"']/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function calculateReadingTime(content: string): string {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return `${minutes} min read`;
}

export function normalizeTags(rawTags: string[] | string): string[] {
  const list = Array.isArray(rawTags)
    ? rawTags
    : rawTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

  const unique: string[] = [];
  for (const tag of list) {
    const clean = tag.trim().slice(0, 40);
    if (clean && !unique.includes(clean)) {
      unique.push(clean);
    }
    if (unique.length >= 10) break;
  }
  return unique;
}

export function validateBlogPostInput(input: {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  author: string;
  category: string;
  categorySlug: string;
  status: BlogPostStatus;
  scheduledAt?: string | null;
  featuredImage: string;
  featuredImageAlt: string;
  canonicalUrl: string;
  ogImage: string;
  seoTitle: string;
  seoDescription: string;
  ogTitle: string;
  ogDescription: string;
  tags: string[];
}): { valid: true } | { valid: false; error: string } {
  if (!isValidBlogStatus(input.status)) {
    return { valid: false, error: 'Invalid blog publication status.' };
  }
  if (input.status === 'Scheduled') {
    const rawSchedule = (input.scheduledAt || '').trim();
    const parsedTime = rawSchedule ? Date.parse(rawSchedule) : Number.NaN;
    if (!rawSchedule || !Number.isFinite(parsedTime)) {
      return {
        valid: false,
        error: 'Scheduled posts require a valid publication date and time.',
      };
    }
  }
  if (input.title.trim().length < 3 || input.title.trim().length > 180) {
    return { valid: false, error: 'Title must be between 3 and 180 characters.' };
  }
  if (!isValidSlug(input.slug.trim())) {
    return {
      valid: false,
      error: 'Slug must use lowercase letters, numbers, and hyphens only (2–140 chars).',
    };
  }
  if (input.excerpt.trim().length < 10 || input.excerpt.trim().length > 600) {
    return { valid: false, error: 'Excerpt must be between 10 and 600 characters.' };
  }
  if (input.content.trim().length < 20 || input.content.trim().length > 100000) {
    return {
      valid: false,
      error:
        input.status === 'Published' || input.status === 'Scheduled'
          ? 'Cannot publish or schedule an empty or minimal article. Content must be at least 20 characters.'
          : 'Article content must be between 20 and 100,000 characters.',
    };
  }
  if (input.author.trim().length < 1 || input.author.trim().length > 120) {
    return { valid: false, error: 'Author name is required (max 120 characters).' };
  }
  if (input.category.trim().length < 1 || !isValidSlug(input.categorySlug.trim())) {
    return { valid: false, error: 'Please select a valid blog category.' };
  }
  if (!isValidOptionalUrl(input.featuredImage, 1000)) {
    return { valid: false, error: 'Featured image must be a valid HTTPS URL or relative path.' };
  }
  if (input.featuredImage.trim() && input.featuredImageAlt.trim().length > 240) {
    return { valid: false, error: 'Featured image alt text must be 240 characters or fewer.' };
  }
  if (!isValidOptionalUrl(input.canonicalUrl, 300)) {
    return { valid: false, error: 'Canonical URL must be an HTTPS URL or relative path.' };
  }
  if (!isValidOptionalUrl(input.ogImage, 1000)) {
    return { valid: false, error: 'Open Graph image must be an HTTPS URL or relative path.' };
  }
  if (input.seoTitle.length > 160 || input.ogTitle.length > 160) {
    return { valid: false, error: 'SEO / OG titles must be 160 characters or fewer.' };
  }
  if (input.seoDescription.length > 320 || input.ogDescription.length > 320) {
    return { valid: false, error: 'SEO / OG descriptions must be 320 characters or fewer.' };
  }
  if (input.tags.length > 10) {
    return { valid: false, error: 'A maximum of 10 tags is allowed per blog post.' };
  }
  return { valid: true };
}

export function validatePageSeoInput(input: {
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
}): { valid: true } | { valid: false; error: string } {
  if (!/^[a-z0-9-]{1,64}$/.test(input.pageId)) {
    return { valid: false, error: 'Page ID must be lowercase alphanumeric with hyphens.' };
  }
  if (!input.route.startsWith('/') || input.route.length > 200) {
    return { valid: false, error: 'Route must begin with / and be 200 characters or fewer.' };
  }
  if (input.title.trim().length < 1 || input.title.trim().length > 160) {
    return { valid: false, error: 'SEO title is required (1–160 characters).' };
  }
  if (input.metaDescription.trim().length < 1 || input.metaDescription.trim().length > 320) {
    return { valid: false, error: 'Meta description is required (1–320 characters).' };
  }
  if (!isValidOptionalUrl(input.canonicalUrl, 300)) {
    return { valid: false, error: 'Canonical URL must be an HTTPS URL or relative path.' };
  }
  if (!input.robots.trim() || input.robots.trim().length > 100) {
    return { valid: false, error: 'Robots directive is required (max 100 characters).' };
  }
  if (!isValidOptionalUrl(input.ogImage, 500) || !isValidOptionalUrl(input.twitterImage, 500)) {
    return { valid: false, error: 'Social image URLs must use HTTPS or start with /.' };
  }
  if (input.ogTitle.length > 160 || input.twitterTitle.length > 160) {
    return { valid: false, error: 'OG and Twitter titles must be 160 characters or fewer.' };
  }
  if (input.ogDescription.length > 320 || input.twitterDescription.length > 320) {
    return { valid: false, error: 'OG and Twitter descriptions must be 320 characters or fewer.' };
  }
  return { valid: true };
}

export function validateSiteSettingsInput(input: {
  siteName: string;
  siteDescription: string;
  defaultTitle: string;
  defaultMetaDescription: string;
  defaultOgImage: string;
  defaultCanonicalUrl: string;
  faviconUrl: string;
  logoUrl: string;
  contactEmail: string;
  supportEmail: string;
  defaultBlogAuthor?: string;
}): { valid: true } | { valid: false; error: string } {
  if (input.siteName.trim().length < 1 || input.siteName.trim().length > 120) {
    return { valid: false, error: 'Site name is required (max 120 characters).' };
  }
  if (input.siteDescription.trim().length < 1 || input.siteDescription.trim().length > 500) {
    return { valid: false, error: 'Site description is required (max 500 characters).' };
  }
  if (input.defaultTitle.trim().length < 1 || input.defaultTitle.trim().length > 160) {
    return { valid: false, error: 'Default SEO title is required (max 160 characters).' };
  }
  if (
    input.defaultMetaDescription.trim().length < 1 ||
    input.defaultMetaDescription.trim().length > 320
  ) {
    return { valid: false, error: 'Default meta description is required (max 320 characters).' };
  }
  if (
    !isValidOptionalUrl(input.defaultOgImage, 500) ||
    !isValidOptionalUrl(input.defaultCanonicalUrl, 300) ||
    !isValidOptionalUrl(input.faviconUrl, 500) ||
    !isValidOptionalUrl(input.logoUrl, 500)
  ) {
    return { valid: false, error: 'All asset and canonical URLs must use HTTPS or start with /.' };
  }
  if (input.contactEmail.trim() && !isValidEmail(input.contactEmail)) {
    return { valid: false, error: 'Contact email must be a valid email address.' };
  }
  if (input.supportEmail.trim() && !isValidEmail(input.supportEmail)) {
    return { valid: false, error: 'Support email must be a valid email address.' };
  }
  if (input.defaultBlogAuthor && input.defaultBlogAuthor.trim().length > 120) {
    return { valid: false, error: 'Default blog author must be 120 characters or fewer.' };
  }
  return { valid: true };
}

export function validateContactEnquiryInput(input: {
  name: string;
  email: string;
  subject: string;
  helpTopic: string;
  message: string;
}): { valid: true } | { valid: false; error: string } {
  if (input.name.trim().length < 2 || input.name.trim().length > 120) {
    return { valid: false, error: 'Name must be between 2 and 120 characters.' };
  }
  if (!isValidEmail(input.email)) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }
  if (
    !ALLOWED_ENQUIRY_SUBJECTS.includes(
      input.subject as (typeof ALLOWED_ENQUIRY_SUBJECTS)[number]
    )
  ) {
    return { valid: false, error: 'Please select a valid enquiry subject.' };
  }
  if (input.helpTopic.trim().length < 1 || input.helpTopic.trim().length > 200) {
    return { valid: false, error: 'Help topic is required (max 200 characters).' };
  }
  if (input.message.trim().length < 1 || input.message.trim().length > 5000) {
    return { valid: false, error: 'Message is required (max 5,000 characters).' };
  }
  return { valid: true };
}

export function isValidEnquiryStatus(value: string): value is EnquiryStatus {
  return value === 'New' || value === 'In Progress' || value === 'Resolved' || value === 'Archived';
}

export function isValidBlogStatus(value: string): value is BlogPostStatus {
  return (
    value === 'Draft' ||
    value === 'Scheduled' ||
    value === 'Published' ||
    value === 'Archived'
  );
}

export function isValidLeadStatus(value: string): value is LeadStatus {
  return ALLOWED_LEAD_STATUSES.includes(value as LeadStatus);
}

export function isValidLeadSource(value: string): value is LeadSource {
  return ALLOWED_LEAD_SOURCES.includes(value as LeadSource);
}

export function validateLeadInput(input: {
  name: string;
  email: string;
  organisation?: string;
  leadSource: string;
  enquiryType?: string;
  notes?: string;
  status: string;
  sourceEnquiryId?: string;
  assignedTo?: string;
}): { valid: true } | { valid: false; error: string } {
  if (input.name.trim().length < 1 || input.name.trim().length > 120) {
    return { valid: false, error: 'Lead name must be between 1 and 120 characters.' };
  }
  if (!isValidEmail(input.email)) {
    return { valid: false, error: 'Please enter a valid lead email address.' };
  }
  if ((input.organisation || '').trim().length > 160) {
    return { valid: false, error: 'Organisation name must be 160 characters or fewer.' };
  }
  if (!isValidLeadSource(input.leadSource)) {
    return { valid: false, error: 'Please select a valid lead source.' };
  }
  if ((input.enquiryType || '').trim().length > 80) {
    return { valid: false, error: 'Enquiry type must be 80 characters or fewer.' };
  }
  if ((input.notes || '').trim().length > 5000) {
    return { valid: false, error: 'Lead notes must be 5,000 characters or fewer.' };
  }
  if (!isValidLeadStatus(input.status)) {
    return { valid: false, error: 'Please select a valid lead status.' };
  }
  if ((input.sourceEnquiryId || '').trim().length > 128) {
    return { valid: false, error: 'Source enquiry reference is invalid.' };
  }
  if ((input.assignedTo || '').trim().length > 128) {
    return { valid: false, error: 'Assignee identifier must be 128 characters or fewer.' };
  }
  return { valid: true };
}

export function validateLeadNoteInput(input: {
  leadId: string;
  note: string;
}): { valid: true } | { valid: false; error: string } {
  if (!DOC_ID_REGEX.test(input.leadId.trim())) {
    return { valid: false, error: 'Valid lead identifier is required.' };
  }
  if (input.note.trim().length < 1 || input.note.trim().length > 2000) {
    return { valid: false, error: 'Follow-up note must be between 1 and 2,000 characters.' };
  }
  return { valid: true };
}

const UNSAFE_JSONLD_PATTERNS = [
  /<\s*\/?\s*script/i,
  /javascript\s*:/i,
  /data\s*:\s*text\/html/i,
  /on(?:load|error|click|mouseover)\s*=/i,
];

function containsUnsafeScriptPayload(value: unknown): boolean {
  if (typeof value === 'string') {
    return UNSAFE_JSONLD_PATTERNS.some((pattern) => pattern.test(value));
  }
  if (Array.isArray(value)) {
    return value.some(containsUnsafeScriptPayload);
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).some(
      ([k, v]) => containsUnsafeScriptPayload(k) || containsUnsafeScriptPayload(v)
    );
  }
  return false;
}

/**
 * Validates JSON-LD syntax, required fields per supported schema.org @type,
 * and rejects any executable JavaScript / script-breakout payloads.
 */
export function validateJsonLdInput(
  rawJson: string
):
  | { valid: true; data: Record<string, unknown> | null; serialized: string }
  | { valid: false; error: string } {
  const trimmed = rawJson.trim();
  if (!trimmed) {
    return { valid: true, data: null, serialized: '' };
  }

  if (trimmed.length > 25000) {
    return { valid: false, error: 'Structured data JSON must be 25,000 characters or fewer.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch (err) {
    return {
      valid: false,
      error: `Invalid JSON syntax: ${err instanceof Error ? err.message : 'Unable to parse JSON.'}`,
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { valid: false, error: 'JSON-LD root must be a JSON object.' };
  }

  if (containsUnsafeScriptPayload(parsed)) {
    return {
      valid: false,
      error: 'Structured data cannot contain executable script tags, event handlers, or javascript: URLs.',
    };
  }

  const record = parsed as Record<string, unknown>;
  if (Object.keys(record).length > 30) {
    return { valid: false, error: 'Structured data object cannot exceed 30 top-level properties.' };
  }

  const context = record['@context'];
  if (
    typeof context !== 'string' ||
    (context !== 'https://schema.org' && context !== 'http://schema.org')
  ) {
    return {
      valid: false,
      error: 'JSON-LD must specify "@context": "https://schema.org".',
    };
  }

  const nodes: Record<string, unknown>[] = Array.isArray(record['@graph'])
    ? (record['@graph'].filter(
        (item) => Boolean(item) && typeof item === 'object' && !Array.isArray(item)
      ) as Record<string, unknown>[])
    : [record];

  if (nodes.length === 0) {
    return { valid: false, error: 'JSON-LD @graph must include at least one schema node.' };
  }

  for (const node of nodes) {
    const typeVal = node['@type'];
    if (
      typeof typeVal !== 'string' ||
      !SUPPORTED_JSONLD_TYPES.includes(typeVal as (typeof SUPPORTED_JSONLD_TYPES)[number])
    ) {
      return {
        valid: false,
        error: `Unsupported or missing @type "${String(typeVal ?? '')}". Supported types: ${SUPPORTED_JSONLD_TYPES.join(', ')}.`,
      };
    }

    if (
      (typeVal === 'Article' || typeVal === 'BlogPosting') &&
      (typeof node.headline !== 'string' || node.headline.trim().length < 3)
    ) {
      return { valid: false, error: `${typeVal} requires a non-empty "headline" string.` };
    }
    if (
      (typeVal === 'Organization' ||
        typeVal === 'WebSite' ||
        typeVal === 'SoftwareApplication') &&
      (typeof node.name !== 'string' || node.name.trim().length < 1)
    ) {
      return { valid: false, error: `${typeVal} requires a non-empty "name" string.` };
    }
    if (
      typeVal === 'WebPage' &&
      (typeof node.name !== 'string' || node.name.trim().length < 1)
    ) {
      return { valid: false, error: 'WebPage requires a non-empty "name" string.' };
    }
    if (typeVal === 'BreadcrumbList') {
      if (!Array.isArray(node.itemListElement) || node.itemListElement.length === 0) {
        return { valid: false, error: 'BreadcrumbList requires a non-empty "itemListElement" array.' };
      }
    }
    if (typeVal === 'FAQPage') {
      if (!Array.isArray(node.mainEntity) || node.mainEntity.length === 0) {
        return {
          valid: false,
          error: 'FAQPage requires a non-empty "mainEntity" array of qualifying FAQ questions.',
        };
      }
    }
  }

  return {
    valid: true,
    data: record,
    serialized: safeSerializeJsonLd(record),
  };
}

/**
 * Safely serializes validated JSON-LD, escaping HTML/script breakout characters.
 */
export function safeSerializeJsonLd(schemaObject: Record<string, unknown>): string {
  return JSON.stringify(schemaObject)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export async function validateMediaFile(
  file: File
): Promise<{ valid: true } | { valid: false; error: string }> {
  if (!ALLOWED_MEDIA_TYPES.includes(file.type as (typeof ALLOWED_MEDIA_TYPES)[number])) {
    return {
      valid: false,
      error: 'Unsupported image format. Allowed formats: JPEG, PNG, WebP, and safe SVG.',
    };
  }
  if (file.size <= 0 || file.size > MAX_MEDIA_FILE_BYTES) {
    return {
      valid: false,
      error: 'Image file size must be greater than 0 bytes and at most 5 MB.',
    };
  }
  if (file.type === 'image/svg+xml') {
    const svgText = await file.text();
    if (/<\s*script|on\w+\s*=|javascript\s*:/i.test(svgText)) {
      return {
        valid: false,
        error: 'SVG files containing scripts or inline event handlers are blocked for security.',
      };
    }
  }
  return { valid: true };
}
