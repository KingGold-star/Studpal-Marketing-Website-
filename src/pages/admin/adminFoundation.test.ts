import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  ADMIN_NAV_ITEMS,
  getAdminNavAccess,
  resolveAdminRouteMeta,
  resolveLegacyAdminRedirect,
} from '../../components/admin/adminNavigation';
import {
  evaluateAdminAccess,
  extractVerificationCode,
  parseAdminDocStrict,
  sanitizeAdminRedirect,
} from '../../components/admin/adminAuthPolicy';

test('Admin sidebar defines all 12 official /adminoffice modules in required order', () => {
  const labels = ADMIN_NAV_ITEMS.map((item) => item.label);
  const paths = ADMIN_NAV_ITEMS.map((item) => item.to);

  assert.deepEqual(labels, [
    'Dashboard',
    'Blog',
    'Categories',
    'SEO',
    'Structured Data',
    'Enquiries',
    'Leads',
    'Analytics',
    'Media Library',
    'Website Settings',
    'Administrators',
    'Activity Logs',
  ]);

  assert.deepEqual(paths, [
    '/adminoffice/dashboard',
    '/adminoffice/blog',
    '/adminoffice/categories',
    '/adminoffice/seo',
    '/adminoffice/structured-data',
    '/adminoffice/enquiries',
    '/adminoffice/leads',
    '/adminoffice/analytics',
    '/adminoffice/media',
    '/adminoffice/settings',
    '/adminoffice/users',
    '/adminoffice/activity',
  ]);

  const mediaItem = ADMIN_NAV_ITEMS.find((item) => item.id === 'media');
  assert.equal(mediaItem?.statusNote, 'Storage unavailable');
});

test('resolveAdminRouteMeta resolves title and breadcrumbs for every /adminoffice route including nested blog routes', () => {
  assert.deepEqual(resolveAdminRouteMeta('/adminoffice'), {
    title: 'Dashboard',
    breadcrumbs: [{ label: 'Admin Office' }, { label: 'Dashboard' }],
  });

  assert.deepEqual(resolveAdminRouteMeta('/adminoffice/dashboard'), {
    title: 'Dashboard',
    breadcrumbs: [{ label: 'Admin Office' }, { label: 'Dashboard' }],
  });

  assert.deepEqual(resolveAdminRouteMeta('/adminoffice/blog'), {
    title: 'Blog Management',
    breadcrumbs: [
      { label: 'Admin Office', to: '/adminoffice/dashboard' },
      { label: 'Blog Management' },
    ],
  });

  assert.deepEqual(resolveAdminRouteMeta('/adminoffice/blog/new'), {
    title: 'Create Article',
    breadcrumbs: [
      { label: 'Admin Office', to: '/adminoffice/dashboard' },
      { label: 'Blog Management', to: '/adminoffice/blog' },
      { label: 'Create Article' },
    ],
  });

  assert.deepEqual(resolveAdminRouteMeta('/adminoffice/blog/edit/post_abc123'), {
    title: 'Edit Article',
    breadcrumbs: [
      { label: 'Admin Office', to: '/adminoffice/dashboard' },
      { label: 'Blog Management', to: '/adminoffice/blog' },
      { label: 'Edit Article' },
    ],
  });

  assert.deepEqual(resolveAdminRouteMeta('/adminoffice/categories'), {
    title: 'Blog Categories',
    breadcrumbs: [
      { label: 'Admin Office', to: '/adminoffice/dashboard' },
      { label: 'Blog Categories' },
    ],
  });

  assert.deepEqual(resolveAdminRouteMeta('/adminoffice/leads'), {
    title: 'Leads Management',
    breadcrumbs: [
      { label: 'Admin Office', to: '/adminoffice/dashboard' },
      { label: 'Leads Management' },
    ],
  });

  assert.deepEqual(resolveAdminRouteMeta('/adminoffice/users'), {
    title: 'Administrators',
    breadcrumbs: [
      { label: 'Admin Office', to: '/adminoffice/dashboard' },
      { label: 'Administrators' },
    ],
  });

  assert.deepEqual(resolveAdminRouteMeta('/adminoffice/activity'), {
    title: 'Activity Logs',
    breadcrumbs: [
      { label: 'Admin Office', to: '/adminoffice/dashboard' },
      { label: 'Activity Logs' },
    ],
  });

  assert.deepEqual(resolveAdminRouteMeta('/adminoffice/profile'), {
    title: 'Administrator Profile',
    breadcrumbs: [
      { label: 'Admin Office', to: '/adminoffice/dashboard' },
      { label: 'Administrator Profile' },
    ],
  });
});

test('resolveLegacyAdminRedirect maps legacy /admin paths cleanly to /adminoffice equivalents', () => {
  assert.equal(resolveLegacyAdminRedirect('/admin'), '/adminoffice/dashboard');
  assert.equal(resolveLegacyAdminRedirect('/admin/'), '/adminoffice/dashboard');
  assert.equal(resolveLegacyAdminRedirect('/admin/login'), '/adminoffice/login');
  assert.equal(resolveLegacyAdminRedirect('/admin/dashboard'), '/adminoffice/dashboard');
  assert.equal(resolveLegacyAdminRedirect('/admin/blogs'), '/adminoffice/blog');
  assert.equal(resolveLegacyAdminRedirect('/admin/blog'), '/adminoffice/blog');
  assert.equal(resolveLegacyAdminRedirect('/admin/blog/new'), '/adminoffice/blog/new');
  assert.equal(
    resolveLegacyAdminRedirect('/admin/blog/edit/post_42'),
    '/adminoffice/blog/edit/post_42'
  );
  assert.equal(resolveLegacyAdminRedirect('/admin/categories'), '/adminoffice/categories');
  assert.equal(resolveLegacyAdminRedirect('/admin/leads'), '/adminoffice/leads');
  assert.equal(resolveLegacyAdminRedirect('/admin/activity-logs'), '/adminoffice/activity');
  assert.equal(resolveLegacyAdminRedirect('/admin/activity'), '/adminoffice/activity');
  assert.equal(resolveLegacyAdminRedirect('/admin/users'), '/adminoffice/users');
  assert.equal(resolveLegacyAdminRedirect('/admin/unknown-subpath'), '/adminoffice/dashboard');
});

test('getAdminNavAccess enforces RBAC visibility for super_admin, content_manager, support_manager, and unauthenticated users', () => {
  const superNav = getAdminNavAccess('super_admin');
  assert.equal(superNav.every((item) => item.permitted), true);

  const contentNav = Object.fromEntries(
    getAdminNavAccess('content_manager').map((item) => [item.id, item.permitted])
  );
  assert.equal(contentNav.dashboard, true);
  assert.equal(contentNav.blog, true);
  assert.equal(contentNav.categories, true);
  assert.equal(contentNav.seo, true);
  assert.equal(contentNav['structured-data'], true);
  assert.equal(contentNav.media, true);
  assert.equal(contentNav.analytics, true);
  assert.equal(contentNav.activity, true);
  assert.equal(contentNav.leads, false);
  assert.equal(contentNav.enquiries, false);
  assert.equal(contentNav.settings, false);
  assert.equal(contentNav.users, false);

  const supportNav = Object.fromEntries(
    getAdminNavAccess('support_manager').map((item) => [item.id, item.permitted])
  );
  assert.equal(supportNav.dashboard, true);
  assert.equal(supportNav.leads, true);
  assert.equal(supportNav.enquiries, true);
  assert.equal(supportNav.analytics, true);
  assert.equal(supportNav.activity, true);
  assert.equal(supportNav.blog, false);
  assert.equal(supportNav.categories, false);
  assert.equal(supportNav.seo, false);
  assert.equal(supportNav.media, false);
  assert.equal(supportNav.settings, false);
  assert.equal(supportNav.users, false);

  const anonNav = getAdminNavAccess(null);
  assert.equal(anonNav.every((item) => item.permitted === false), true);
});

test('Security, Spark-plan Storage deferral, /adminoffice exclusivity, and public bundle isolation invariants hold', () => {
  const root = process.cwd();

  const mediaSource = fs.readFileSync(path.join(root, 'src/pages/admin/AdminMedia.tsx'), 'utf8');
  assert.equal(mediaSource.includes('type="file"'), false);
  assert.equal(mediaSource.includes('uploadMediaAsset'), false);
  assert.match(mediaSource, /Firebase Storage Unavailable/i);

  const blogEditorSource = fs.readFileSync(
    path.join(root, 'src/pages/admin/AdminBlogEditor.tsx'),
    'utf8'
  );
  assert.equal(blogEditorSource.includes('type="file"'), false);
  assert.equal(blogEditorSource.includes('uploadMediaAsset'), false);

  const blogsSource = fs.readFileSync(path.join(root, 'src/pages/admin/AdminBlogs.tsx'), 'utf8');
  assert.equal(blogsSource.includes('type="file"'), false);
  assert.equal(blogsSource.includes('uploadMediaAsset'), false);

  const profileSource = fs.readFileSync(path.join(root, 'src/pages/admin/AdminProfile.tsx'), 'utf8');
  assert.equal(profileSource.includes('upsertAdminUser'), false);
  assert.equal(profileSource.includes('deleteAdminUser'), false);
  assert.equal(profileSource.includes('Firebase UID'), false);

  const loginSource = fs.readFileSync(path.join(root, 'src/pages/admin/AdminLogin.tsx'), 'utf8');
  assert.equal(loginSource.includes('createUserWithEmailAndPassword'), false);
  assert.match(loginSource, /Public sign-up is disabled/i);

  const publicServicesSource = fs.readFileSync(
    path.join(root, 'src/firebase/publicServices.ts'),
    'utf8'
  );
  assert.equal(publicServicesSource.includes('firebase/auth'), false);
  assert.equal(publicServicesSource.includes('firebase/storage'), false);

  const appRoutesSource = fs.readFileSync(path.join(root, 'src/routes/AppRoutes.tsx'), 'utf8');
  assert.match(appRoutesSource, /path="\/adminoffice\/\*"\s+element=\{<AdminRoutes \/>\}/);
  assert.equal(appRoutesSource.includes('path="/admin/*" element={<AdminRoutes />}'), false);
  assert.match(appRoutesSource, /path="\/admin\/\*"\s+element=\{<LegacyAdminRedirect \/>\}/);

  const firestoreClientSource = fs.readFileSync(
    path.join(root, 'src/firebase/firestoreClient.ts'),
    'utf8'
  );
  const firestoreRulesSource = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
  const storageRulesSource = fs.readFileSync(path.join(root, 'storage.rules'), 'utf8');
  assert.equal(firestoreClientSource.includes("'studpalappofficial@gmail.com'"), true);
  assert.equal(firestoreRulesSource.includes("'studpalappofficial@gmail.com'"), true);
  assert.equal(storageRulesSource.includes("'studpalappofficial@gmail.com'"), true);
  assert.equal(firestoreClientSource.includes('botopcollection26@gmail.com'), false);
  assert.equal(firestoreRulesSource.includes('botopcollection26@gmail.com'), false);
  assert.equal(storageRulesSource.includes('botopcollection26@gmail.com'), false);
});

test('parseAdminDocStrict fails closed on invalid roles, invalid statuses, or mismatched identities', () => {
  const valid = parseAdminDocStrict('uid_1', 'admin@studpal.app', {
    uid: 'uid_1',
    email: 'admin@studpal.app',
    displayName: 'StudPal Admin',
    role: 'super_admin',
    status: 'active',
  });
  assert.equal(valid?.role, 'super_admin');
  assert.equal(valid?.status, 'active');

  assert.equal(
    parseAdminDocStrict('uid_1', 'admin@studpal.app', {
      uid: 'uid_1',
      email: 'admin@studpal.app',
      role: 'unknown_role',
      status: 'active',
    }),
    null
  );

  assert.equal(
    parseAdminDocStrict('uid_1', 'admin@studpal.app', {
      uid: 'uid_1',
      email: 'admin@studpal.app',
      role: 'super_admin',
      status: 'pending',
    }),
    null
  );

  assert.equal(
    parseAdminDocStrict('uid_1', 'admin@studpal.app', {
      uid: 'uid_2',
      email: 'admin@studpal.app',
      role: 'super_admin',
      status: 'active',
    }),
    null
  );

  assert.equal(
    parseAdminDocStrict('uid_1', 'admin@studpal.app', {
      uid: 'uid_1',
      email: 'other@studpal.app',
      role: 'super_admin',
      status: 'active',
    }),
    null
  );
});

test('evaluateAdminAccess blocks unauthenticated, unverified, non-admin, suspended, mismatched, and wrong-role access', () => {
  const activeAdmin = {
    uid: 'uid_admin',
    email: 'admin@studpal.app',
    displayName: 'Admin',
    role: 'content_manager' as const,
    status: 'active' as const,
    createdAt: null,
    updatedAt: null,
    lastLoginAt: null,
  };

  assert.equal(
    evaluateAdminAccess({
      authReady: false,
      verifyingAccess: false,
      user: null,
      adminProfile: null,
    }),
    'loading'
  );

  assert.equal(
    evaluateAdminAccess({
      authReady: true,
      verifyingAccess: true,
      user: { uid: 'uid_admin', email: 'admin@studpal.app', emailVerified: true },
      adminProfile: null,
    }),
    'loading'
  );

  assert.equal(
    evaluateAdminAccess({
      authReady: true,
      verifyingAccess: false,
      user: null,
      adminProfile: null,
    }),
    'unauthenticated'
  );

  assert.equal(
    evaluateAdminAccess({
      authReady: true,
      verifyingAccess: false,
      user: { uid: 'uid_user', email: 'student@example.com', emailVerified: true },
      adminProfile: null,
    }),
    'unauthorized'
  );

  assert.equal(
    evaluateAdminAccess({
      authReady: true,
      verifyingAccess: false,
      user: { uid: 'uid_admin', email: 'admin@studpal.app', emailVerified: false },
      adminProfile: activeAdmin,
    }),
    'unauthorized'
  );

  assert.equal(
    evaluateAdminAccess({
      authReady: true,
      verifyingAccess: false,
      user: { uid: 'uid_admin', email: 'admin@studpal.app', emailVerified: true },
      adminProfile: { ...activeAdmin, status: 'suspended' },
    }),
    'unauthorized'
  );

  assert.equal(
    evaluateAdminAccess({
      authReady: true,
      verifyingAccess: false,
      user: { uid: 'uid_other', email: 'admin@studpal.app', emailVerified: true },
      adminProfile: activeAdmin,
    }),
    'unauthorized'
  );

  assert.equal(
    evaluateAdminAccess({
      authReady: true,
      verifyingAccess: false,
      user: { uid: 'uid_admin', email: 'admin@studpal.app', emailVerified: true },
      adminProfile: activeAdmin,
      allowedRoles: ['super_admin'],
    }),
    'forbidden_role'
  );

  assert.equal(
    evaluateAdminAccess({
      authReady: true,
      verifyingAccess: false,
      user: { uid: 'uid_admin', email: 'admin@studpal.app', emailVerified: true },
      adminProfile: activeAdmin,
      allowedRoles: ['super_admin', 'content_manager'],
    }),
    'authorized'
  );
});

test('sanitizeAdminRedirect confines post-login redirects strictly to /adminoffice routes and defaults to /adminoffice/dashboard', () => {
  assert.equal(sanitizeAdminRedirect('/adminoffice'), '/adminoffice/dashboard');
  assert.equal(sanitizeAdminRedirect('/adminoffice/'), '/adminoffice/dashboard');
  assert.equal(sanitizeAdminRedirect('/adminoffice/dashboard'), '/adminoffice/dashboard');
  assert.equal(sanitizeAdminRedirect('/adminoffice/enquiries'), '/adminoffice/enquiries');
  assert.equal(sanitizeAdminRedirect('/adminoffice/blog/new'), '/adminoffice/blog/new');
  assert.equal(sanitizeAdminRedirect('/adminoffice/blogs'), '/adminoffice/blog');
  assert.equal(sanitizeAdminRedirect('/adminoffice/activity-logs'), '/adminoffice/activity');
  assert.equal(sanitizeAdminRedirect('/adminoffice/login'), '/adminoffice/dashboard');
  assert.equal(sanitizeAdminRedirect('/adminoffice/login?next=/'), '/adminoffice/dashboard');
  assert.equal(sanitizeAdminRedirect('https://evil.example/phish'), '/adminoffice/dashboard');
  assert.equal(sanitizeAdminRedirect('//evil.example/phish'), '/adminoffice/dashboard');
  assert.equal(sanitizeAdminRedirect('/pricing'), '/adminoffice/dashboard');
  assert.equal(sanitizeAdminRedirect(undefined), '/adminoffice/dashboard');
});

test('resolveFirebaseAuthDomain uses same-origin Vercel auth proxy on studpalapp.vercel.app', async () => {
  const { resolveFirebaseAuthDomain } = await import('../../firebase/firestoreClient');
  assert.equal(
    resolveFirebaseAuthDomain('', 'studpalapp.vercel.app', 'gen-lang-client-0872216871.firebaseapp.com'),
    'studpalapp.vercel.app'
  );
  assert.equal(
    resolveFirebaseAuthDomain('', 'localhost:3000', 'gen-lang-client-0872216871.firebaseapp.com'),
    'gen-lang-client-0872216871.firebaseapp.com'
  );
  assert.equal(
    resolveFirebaseAuthDomain(
      'custom.example.com',
      'studpalapp.vercel.app',
      'gen-lang-client-0872216871.firebaseapp.com'
    ),
    'custom.example.com'
  );
});

test('extractVerificationCode parses oobCode from full Firebase verification links, wrapped links, and raw codes', () => {
  assert.equal(
    extractVerificationCode(
      'https://gen-lang-client-0872216871.firebaseapp.com/__/auth/action?mode=verifyEmail&oobCode=AbCdEf1234567890_xyz&apiKey=AIzaTest'
    ),
    'AbCdEf1234567890_xyz'
  );
  assert.equal(
    extractVerificationCode(
      'https://click.mail.example/?url=https%3A%2F%2Fgen-lang-client-0872216871.firebaseapp.com%2F__%2Fauth%2Faction%3Fmode%3DverifyEmail%26oobCode%3DWrappedCode_987654321'
    ),
    'WrappedCode_987654321'
  );
  assert.equal(
    extractVerificationCode('RawOobCode_1234567890abcdef'),
    'RawOobCode_1234567890abcdef'
  );
  assert.equal(extractVerificationCode(''), null);
  assert.equal(extractVerificationCode('not a valid link'), null);
});

test('Admin modules contain no unpurchased studpal.app strings and enforce Super Admin enquiry & self-email safety', () => {
  const root = process.cwd();
  const checkedAdminFiles = [
    'src/pages/admin/AdminStructuredData.tsx',
    'src/pages/admin/AdminSeo.tsx',
    'src/pages/admin/AdminSettings.tsx',
    'src/pages/admin/AdminEnquiries.tsx',
    'src/pages/admin/AdminLeads.tsx',
    'src/pages/admin/AdminUsers.tsx',
  ];

  for (const relPath of checkedAdminFiles) {
    const src = fs.readFileSync(path.join(root, relPath), 'utf8');
    assert.equal(
      src.includes('studpal.app'),
      false,
      `${relPath} must not contain unpurchased studpal.app URLs or placeholders`
    );
  }

  const enquiriesSource = fs.readFileSync(
    path.join(root, 'src/pages/admin/AdminEnquiries.tsx'),
    'utf8'
  );
  assert.match(enquiriesSource, /selected\.status === 'Archived' && role !== 'super_admin'/);

  const usersSource = fs.readFileSync(path.join(root, 'src/pages/admin/AdminUsers.tsx'), 'utf8');
  assert.match(usersSource, /disabled=\{isEditingSelf\}/);
  assert.match(usersSource, /actor\.email\.toLowerCase\(\)/);
});
