import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  calculateReadingTime,
  normalizeTags,
  safeSerializeJsonLd,
  slugifyTitle,
  validateBlogPostInput,
  validateContactEnquiryInput,
  validateJsonLdInput,
  validateLeadInput,
  validateLeadNoteInput,
  validatePageSeoInput,
} from './validators';
import {
  canManageAdmins,
  canManageBlogs,
  canManageEnquiries,
  canManageLeads,
  canManageMedia,
  canManageSeo,
  canManageSettings,
  type FirestoreBlogPost,
} from './types';
import {
  adaptFirestoreBlogPost,
  adaptStaticArticleToAdminBlog,
  buildStaticAdminBlogId,
  mergeAdminBlogPosts,
  mergePublishedArticles,
  parseContentIntoSections,
  parseStaticAdminBlogSlug,
  serializeStaticArticleToContent,
} from './blogAdapter';
import { getPublishedArticles } from '../config/blogData';
import { getIndexableSitemapRoutes } from '../utils/blogFeeds';

test('slugifyTitle and normalizeTags enforce clean SEO-safe formatting', () => {
  assert.equal(slugifyTitle("How to Ace A-Level Maths in 2026!"), 'how-to-ace-a-level-maths-in-2026');
  assert.equal(slugifyTitle('   ---Hello   World---   '), 'hello-world');

  const tags = normalizeTags('a, b, a, c, d, e, f, g, h, i, j, k, l');
  assert.equal(tags.length, 10);
  assert.deepEqual(tags.slice(0, 3), ['a', 'b', 'c']);
});

test('validateBlogPostInput blocks empty content and invalid URLs', () => {
  const valid = validateBlogPostInput({
    title: 'Active Recall Study Method',
    slug: 'active-recall-study-method',
    excerpt: 'Learn how active recall improves long-term memory retention for exams.',
    content: 'Active recall forces your brain to retrieve concepts rather than passively rereading notes.',
    author: 'StudPal Editorial',
    category: 'Quizzes & Flashcards',
    categorySlug: 'quizzes-flashcards-and-active-recall',
    status: 'Published',
    featuredImage: 'https://firebasestorage.googleapis.com/v0/b/demo/o/img.webp',
    featuredImageAlt: 'Student revising flashcards',
    canonicalUrl: '/blog/active-recall-study-method',
    ogImage: '',
    seoTitle: 'Active Recall Study Method | StudPal',
    seoDescription: 'Evidence-based study guide for active recall.',
    ogTitle: '',
    ogDescription: '',
    tags: ['active recall', 'flashcards'],
  });
  assert.equal(valid.valid, true);

  const emptyContent = validateBlogPostInput({
    title: 'Short',
    slug: 'short',
    excerpt: 'Valid excerpt text here for test.',
    content: 'Too short',
    author: 'StudPal',
    category: 'Study',
    categorySlug: 'study',
    status: 'Published',
    featuredImage: '',
    featuredImageAlt: '',
    canonicalUrl: '',
    ogImage: '',
    seoTitle: '',
    seoDescription: '',
    ogTitle: '',
    ogDescription: '',
    tags: [],
  });
  assert.equal(emptyContent.valid, false);

  const jsUrl = validateBlogPostInput({
    title: 'Bad URL test',
    slug: 'bad-url-test',
    excerpt: 'Valid excerpt text here for test.',
    content: 'Long enough body text that meets minimum character validation rules cleanly.',
    author: 'StudPal',
    category: 'Study',
    categorySlug: 'study',
    status: 'Draft',
    featuredImage: 'javascript:alert(1)',
    featuredImageAlt: '',
    canonicalUrl: '',
    ogImage: '',
    seoTitle: '',
    seoDescription: '',
    ogTitle: '',
    ogDescription: '',
    tags: [],
  });
  assert.equal(jsUrl.valid, false);
});

test('validateJsonLdInput blocks invalid JSON, unsupported types, and script breakout payloads', () => {
  const invalidSyntax = validateJsonLdInput('{ "bad": ');
  assert.equal(invalidSyntax.valid, false);

  const xssPayload = validateJsonLdInput(
    JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: '</script><script>alert(1)</script>',
    })
  );
  assert.equal(xssPayload.valid, false);

  const jsHrefPayload = validateJsonLdInput(
    JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'StudPal',
      url: 'javascript:alert(1)',
    })
  );
  assert.equal(jsHrefPayload.valid, false);

  const missingRequired = validateJsonLdInput(
    JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      description: 'Missing headline',
    })
  );
  assert.equal(missingRequired.valid, false);

  const valid = validateJsonLdInput(
    JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'StudPal',
      applicationCategory: 'EducationalApplication',
    })
  );
  assert.equal(valid.valid, true);

  const escaped = safeSerializeJsonLd({ note: 'A < B & C > D' });
  assert.equal(escaped.includes('<'), false);
  assert.equal(escaped.includes('>'), false);
  assert.equal(escaped.includes('&'), false);
});

test('validateContactEnquiryInput and validatePageSeoInput enforce blueprint constraints', () => {
  assert.equal(
    validateContactEnquiryInput({
      name: 'Alex Taylor',
      email: 'alex@university.edu',
      subject: 'Technical Support',
      helpTopic: 'Sync issue',
      message: 'Need help with my study planner.',
    }).valid,
    true
  );

  assert.equal(
    validateContactEnquiryInput({
      name: 'Alex',
      email: 'not-an-email',
      subject: 'Technical Support',
      helpTopic: 'Sync',
      message: 'Help',
    }).valid,
    false
  );

  assert.equal(
    validatePageSeoInput({
      pageId: 'pricing',
      pageName: 'Pricing',
      route: '/pricing',
      title: 'StudPal Pricing',
      metaDescription: 'Compare StudPal Free and Premium.',
      canonicalUrl: 'https://studpal.app/pricing',
      robots: 'index,follow',
      ogTitle: '',
      ogDescription: '',
      ogImage: '',
      twitterTitle: '',
      twitterDescription: '',
      twitterImage: '',
    }).valid,
    true
  );
});

test('RBAC role helpers strictly separate Super Admin, Content Manager, and Support Manager', () => {
  assert.equal(canManageBlogs('super_admin'), true);
  assert.equal(canManageBlogs('content_manager'), true);
  assert.equal(canManageBlogs('support_manager'), false);

  assert.equal(canManageSeo('content_manager'), true);
  assert.equal(canManageMedia('content_manager'), true);
  assert.equal(canManageEnquiries('content_manager'), false);
  assert.equal(canManageLeads('content_manager'), false);

  assert.equal(canManageEnquiries('support_manager'), true);
  assert.equal(canManageLeads('support_manager'), true);
  assert.equal(canManageLeads('super_admin'), true);
  assert.equal(canManageLeads(null), false);

  assert.equal(canManageSeo('support_manager'), false);
  assert.equal(canManageSettings('content_manager'), false);
  assert.equal(canManageSettings('super_admin'), true);
  assert.equal(canManageAdmins('super_admin'), true);
  assert.equal(canManageAdmins('support_manager'), false);
});

test('blogAdapter parses structured sections safely and merges only Published Firestore posts', () => {
  const parsed = parseContentIntoSections(
    'Intro paragraph.\n\n## Section One\nBody text here.\n- Bullet A\n- Bullet B',
    'Fallback excerpt'
  );
  assert.equal(parsed.introduction, 'Intro paragraph.');
  assert.equal(parsed.sections.length, 1);
  assert.equal(parsed.sections[0].heading, 'Section One');
  assert.deepEqual(parsed.sections[0].bulletList, ['Bullet A', 'Bullet B']);
  assert.equal(calculateReadingTime('word '.repeat(450)), '3 min read');

  const draftPost: FirestoreBlogPost = {
    id: 'post_draft',
    title: 'Unpublished Draft',
    slug: 'unpublished-draft-post',
    excerpt: 'Should never be merged publicly.',
    content: 'Draft body text that is long enough to validate.',
    featuredImage: '',
    featuredImageAlt: '',
    author: 'StudPal',
    category: 'Study',
    categorySlug: 'study-planning-and-timetables',
    tags: [],
    status: 'Draft',
    scheduledAt: null,
    publishedAt: null,
    createdAt: '2026-12-13T00:00:00.000Z',
    updatedAt: '2026-12-13T00:00:00.000Z',
    createdBy: 'uid1',
    updatedBy: 'uid1',
    seoTitle: '',
    seoDescription: '',
    canonicalUrl: '',
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
    structuredData: null,
    readingTime: '1 min read',
  };

  const publishedPost: FirestoreBlogPost = {
    ...draftPost,
    id: 'post_pub',
    title: 'Published Dynamic Post',
    slug: 'published-dynamic-post',
    status: 'Published',
    publishedAt: '2026-12-13T01:00:00.000Z',
  };

  const scheduledPost: FirestoreBlogPost = {
    ...draftPost,
    id: 'post_sched',
    title: 'Scheduled Future Post',
    slug: 'scheduled-future-post',
    status: 'Scheduled',
    scheduledAt: '2027-01-01T10:00:00.000Z',
  };

  const adapted = adaptFirestoreBlogPost(publishedPost);
  assert.equal(adapted.slug, 'published-dynamic-post');
  assert.equal(adapted.source, 'firestore');

  const merged = mergePublishedArticles([draftPost, scheduledPost, publishedPost], getPublishedArticles());
  assert.equal(merged.some((a) => a.slug === 'published-dynamic-post'), true);
  assert.equal(merged.some((a) => a.slug === 'unpublished-draft-post'), false);
  assert.equal(merged.some((a) => a.slug === 'scheduled-future-post'), false);
});

test('storage.rules enforces 5MB image allowlist and default-deny fallback', () => {
  const storageRules = fs.readFileSync(path.resolve(process.cwd(), 'storage.rules'), 'utf8');
  assert.match(storageRules, /match \/media\/\{fileName\}/);
  assert.match(storageRules, /5 \* 1024 \* 1024/);
  assert.match(storageRules, /image\/\(jpeg\|png\|webp\|svg\\\\\+xml\)/);
  assert.match(storageRules, /match \/\{allPaths=\*\*\}\s*\{\s*allow read, write: if false;/);
});

test('mergeAdminBlogPosts unifies all /blog articles with Firestore posts without duplicates and preserves newest-first order', () => {
  const staticArticles = getPublishedArticles();
  assert.ok(staticArticles.length > 0);

  const firstStatic = staticArticles[0];
  assert.equal(parseStaticAdminBlogSlug(buildStaticAdminBlogId(firstStatic.slug)), firstStatic.slug);
  assert.equal(parseStaticAdminBlogSlug('post_abc123'), null);

  // Every serialized static article must be valid for Firestore saving via AdminBlogEditor
  const adaptedStatic = adaptStaticArticleToAdminBlog(firstStatic);
  assert.ok(serializeStaticArticleToContent(firstStatic).length >= 20);
  assert.equal(
    validateBlogPostInput({
      title: adaptedStatic.title,
      slug: adaptedStatic.slug,
      excerpt: adaptedStatic.excerpt,
      content: adaptedStatic.content,
      author: adaptedStatic.author,
      category: adaptedStatic.category,
      categorySlug: adaptedStatic.categorySlug,
      status: adaptedStatic.status,
      featuredImage: adaptedStatic.featuredImage,
      featuredImageAlt: adaptedStatic.featuredImageAlt,
      canonicalUrl: adaptedStatic.canonicalUrl,
      ogImage: adaptedStatic.ogImage,
      seoTitle: adaptedStatic.seoTitle,
      seoDescription: adaptedStatic.seoDescription,
      ogTitle: adaptedStatic.ogTitle,
      ogDescription: adaptedStatic.ogDescription,
      tags: adaptedStatic.tags,
    }).valid,
    true
  );

  const overridePost: FirestoreBlogPost = {
    ...adaptedStatic,
    id: 'post_override_1',
    title: 'Updated Feynman Guide',
    updatedAt: '2026-12-13T10:00:00.000Z',
    publishedAt: '2026-12-13T10:00:00.000Z',
  };

  const brandNewPost: FirestoreBlogPost = {
    ...adaptedStatic,
    id: 'post_new_1',
    title: 'Brand New Admin Article',
    slug: 'brand-new-admin-article',
    updatedAt: '2026-12-13T12:00:00.000Z',
    publishedAt: '2026-12-13T12:00:00.000Z',
  };

  const mergedAdmin = mergeAdminBlogPosts([overridePost, brandNewPost], staticArticles);
  // Total count should be staticArticles.length + 1 (brandNewPost added, overridePost deduplicated)
  assert.equal(mergedAdmin.length, staticArticles.length + 1);
  assert.equal(mergedAdmin[0].slug, 'brand-new-admin-article');
  assert.equal(mergedAdmin[1].slug, firstStatic.slug);
  assert.equal(mergedAdmin[1].title, 'Updated Feynman Guide');
  assert.equal(mergedAdmin[1].source, 'firestore');

  // Public /blog merge should place the newest published post at index 0
  const mergedPublic = mergePublishedArticles([overridePost, brandNewPost], staticArticles);
  assert.equal(mergedPublic.length, staticArticles.length + 1);
  assert.equal(mergedPublic[0].slug, 'brand-new-admin-article');
  assert.equal(mergedPublic[1].slug, firstStatic.slug);
  assert.equal(mergedPublic[1].title, 'Updated Feynman Guide');
});

test('Scheduled blog validation, rich markdown parsing, and sitemap exclusion behave cleanly', () => {
  const missingSchedule = validateBlogPostInput({
    title: 'Scheduled Revision Guide',
    slug: 'scheduled-revision-guide',
    excerpt: 'Summary excerpt for a scheduled post.',
    content: 'Detailed revision content exceeding twenty characters easily.',
    author: 'StudPal Editorial',
    category: 'Exam Preparation',
    categorySlug: 'exam-preparation',
    status: 'Scheduled',
    scheduledAt: '',
    featuredImage: '',
    featuredImageAlt: '',
    canonicalUrl: '',
    ogImage: '',
    seoTitle: '',
    seoDescription: '',
    ogTitle: '',
    ogDescription: '',
    tags: [],
  });
  assert.equal(missingSchedule.valid, false);

  const validSchedule = validateBlogPostInput({
    title: 'Scheduled Revision Guide',
    slug: 'scheduled-revision-guide',
    excerpt: 'Summary excerpt for a scheduled post.',
    content: 'Detailed revision content exceeding twenty characters easily.',
    author: 'StudPal Editorial',
    category: 'Exam Preparation',
    categorySlug: 'exam-preparation',
    status: 'Scheduled',
    scheduledAt: '2027-01-15T09:00:00.000Z',
    featuredImage: '',
    featuredImageAlt: '',
    canonicalUrl: '',
    ogImage: '',
    seoTitle: '',
    seoDescription: '',
    ogTitle: '',
    ogDescription: '',
    tags: [],
  });
  assert.equal(validSchedule.valid, true);

  const richParsed = parseContentIntoSections(
    [
      'Overview intro paragraph.',
      '',
      '## Plan Steps',
      '1. Pick three priority subjects',
      '2. Schedule 45-minute recall blocks',
      '> Spaced retrieval outperforms passive rereading.',
      '| Method | Retention |',
      '| --- | --- |',
      '| Active Recall | High |',
    ].join('\n'),
    'Fallback excerpt'
  );
  assert.equal(richParsed.sections.length, 1);
  assert.deepEqual(richParsed.sections[0].numberedSteps, [
    { title: 'Step 1', detail: 'Pick three priority subjects' },
    { title: 'Step 2', detail: 'Schedule 45-minute recall blocks' },
  ]);
  assert.deepEqual(richParsed.sections[0].evidenceNote, {
    type: 'practical-opinion',
    text: 'Spaced retrieval outperforms passive rereading.',
  });
  assert.ok(richParsed.sections[0].table);
  assert.deepEqual(richParsed.sections[0].table?.headers, ['Method', 'Retention']);

  const routes = getIndexableSitemapRoutes([
    {
      id: 'post_sched_only',
      title: 'Scheduled Hidden Post',
      slug: 'scheduled-hidden-post',
      excerpt: 'Hidden until scheduledAt arrives.',
      content: 'Hidden content text.',
      featuredImage: '',
      featuredImageAlt: '',
      author: 'StudPal',
      category: 'Study',
      categorySlug: 'study-planning-and-timetables',
      tags: [],
      status: 'Scheduled',
      scheduledAt: '2027-01-01T10:00:00.000Z',
      publishedAt: null,
      createdAt: null,
      updatedAt: null,
      createdBy: 'uid1',
      updatedBy: 'uid1',
      seoTitle: '',
      seoDescription: '',
      canonicalUrl: '',
      ogTitle: '',
      ogDescription: '',
      ogImage: '',
      structuredData: null,
      readingTime: '1 min read',
    },
  ]);
  assert.equal(routes.some((r) => r.path.includes('scheduled-hidden-post')), false);
  assert.equal(routes.some((r) => r.path.startsWith('/admin')), false);
});

test('validateLeadInput and validateLeadNoteInput enforce Leads CRM schema invariants', () => {
  assert.equal(
    validateLeadInput({
      name: 'Jordan Patel',
      email: 'jordan@school.edu',
      organisation: 'Kings Academy',
      leadSource: 'Partnership',
      enquiryType: 'Partnership Enquiry',
      notes: 'Interested in pilot licenses for Year 12 students.',
      status: 'New',
      assignedTo: '',
    }).valid,
    true
  );

  assert.equal(
    validateLeadInput({
      name: 'Jordan',
      email: 'invalid-email',
      leadSource: 'Manual',
      status: 'New',
    }).valid,
    false
  );

  assert.equal(
    validateLeadInput({
      name: 'Jordan',
      email: 'jordan@school.edu',
      leadSource: 'UnknownSource',
      status: 'New',
    }).valid,
    false
  );

  assert.equal(validateLeadNoteInput({ leadId: 'lead_1', note: '' }).valid, false);
  assert.equal(
    validateLeadNoteInput({ leadId: 'lead_1', note: 'Called school coordinator; follow up Friday.' })
      .valid,
    true
  );
});

