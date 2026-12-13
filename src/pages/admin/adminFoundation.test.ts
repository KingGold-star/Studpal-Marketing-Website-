import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  ADMIN_NAV_ITEMS,
  getAdminNavAccess,
  resolveAdminRouteMeta,
} from '../../components/admin/adminNavigation';
import {
  evaluateAdminAccess,
  parseAdminDocStrict,
  sanitizeAdminRedirect,
} from '../../components/admin/adminAuthPolicy';

test('Phase 1 sidebar defines the exact 9 admin modules in required order', () => {
  const labels = ADMIN_NAV_ITEMS.map((item) => item.label);
  const paths = ADMIN_NAV_ITEMS.map((item) => item.to);

  assert.deepEqual(labels, [
    'Overview',
    'Blog Management',
    'SEO Management',
    'Structured Data',
    'Contact Enquiries',
    'Media Library',
    'Analytics',
    'Website Settings',
    'Activity Logs',
  ]);

  assert.deepEqual(paths, [
    '/adminoffice',
    '/adminoffice/blogs',
    '/adminoffice/seo',
    '/adminoffice/structured-data',
    '/adminoffice/enquiries',
    '/adminoffice/media',
    '/adminoffice/analytics',
    '/adminoffice/settings',
    '/adminoffice/activity-logs',
  ]);

  const mediaItem = ADMIN_NAV_ITEMS.find((item) => item.id === 'media');
  assert.equal(mediaItem?.statusNote, 'Storage unavailable');
});

test('resolveAdminRouteMeta resolves title and breadcrumbs for every admin route', () => {
  assert.deepEqual(resolveAdminRouteMeta('/adminoffice'), {
    title: 'Overview',
    breadcrumbs: [{ label: 'Admin' }, { label: 'Overview' }],
  });

  assert.deepEqual(resolveAdminRouteMeta('/adminoffice/'), {
    title: 'Overview',
    breadcrumbs: [{ label: 'Admin' }, { label: 'Overview' }],
  });

  assert.deepEqual(resolveAdminRouteMeta('/adminoffice/profile'), {
    title: 'Administrator Profile',
    breadcrumbs: [
      { label: 'Admin', to: '/adminoffice' },
      { label: 'Administrator Profile' },
    ],
  });

  assert.deepEqual(resolveAdminRouteMeta('/adminoffice/blogs'), {
    title: 'Blog Management',
    breadcrumbs: [
      { label: 'Admin', to: '/adminoffice' },
      { label: 'Blog Management' },
    ],
  });

  assert.deepEqual(resolveAdminRouteMeta('/adminoffice/enquiries'), {
    title: 'Contact Enquiries',
    breadcrumbs: [
      { label: 'Admin', to: '/adminoffice' },
      { label: 'Contact Enquiries' },
    ],
  });

  assert.deepEqual(resolveAdminRouteMeta('/adminoffice/media'), {
    title: 'Media Library',
    breadcrumbs: [
      { label: 'Admin', to: '/adminoffice' },
      { label: 'Media Library' },
    ],
  });
});

test('getAdminNavAccess enforces RBAC visibility for super_admin, content_manager, support_manager, and unauthenticated users', () => {
  const superNav = getAdminNavAccess('super_admin');
  assert.equal(superNav.every((item) => item.permitted), true);

  const contentNav = Object.fromEntries(
    getAdminNavAccess('content_manager').map((item) => [item.id, item.permitted])
  );
  assert.equal(contentNav.overview, true);
  assert.equal(contentNav.blogs, true);
  assert.equal(contentNav.seo, true);
  assert.equal(contentNav['structured-data'], true);
  assert.equal(contentNav.media, true);
  assert.equal(contentNav.enquiries, false);
  assert.equal(contentNav.settings, false);

  const supportNav = Object.fromEntries(
    getAdminNavAccess('support_manager').map((item) => [item.id, item.permitted])
  );
  assert.equal(supportNav.overview, true);
  assert.equal(supportNav.enquiries, true);
  assert.equal(supportNav.analytics, true);
  assert.equal(supportNav['activity-logs'], true);
  assert.equal(supportNav.blogs, false);
  assert.equal(supportNav.seo, false);
  assert.equal(supportNav.media, false);
  assert.equal(supportNav.settings, false);

  const anonNav = getAdminNavAccess(null);
  assert.equal(anonNav.every((item) => item.permitted === false), true);
});

test('Phase 1 security and honesty invariants hold across Media, Profile, Login, and public isolation', () => {
  const root = process.cwd();

  const mediaSource = fs.readFileSync(path.join(root, 'src/pages/admin/AdminMedia.tsx'), 'utf8');
  assert.equal(mediaSource.includes('type="file"'), false);
  assert.equal(mediaSource.includes('uploadMediaAsset'), false);
  assert.match(mediaSource, /Firebase Storage Unavailable/i);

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
  assert.match(appRoutesSource, /path="\/adminoffice\/\*"/);
  assert.equal(appRoutesSource.includes('path="/admin/*"'), false);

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

  // Ordinary authenticated user without an /admins/{uid} record
  assert.equal(
    evaluateAdminAccess({
      authReady: true,
      verifyingAccess: false,
      user: { uid: 'uid_user', email: 'student@example.com', emailVerified: true },
      adminProfile: null,
    }),
    'unauthorized'
  );

  // Unverified email
  assert.equal(
    evaluateAdminAccess({
      authReady: true,
      verifyingAccess: false,
      user: { uid: 'uid_admin', email: 'admin@studpal.app', emailVerified: false },
      adminProfile: activeAdmin,
    }),
    'unauthorized'
  );

  // Suspended admin
  assert.equal(
    evaluateAdminAccess({
      authReady: true,
      verifyingAccess: false,
      user: { uid: 'uid_admin', email: 'admin@studpal.app', emailVerified: true },
      adminProfile: { ...activeAdmin, status: 'suspended' },
    }),
    'unauthorized'
  );

  // UID mismatch between Firebase Auth user and Firestore admin profile
  assert.equal(
    evaluateAdminAccess({
      authReady: true,
      verifyingAccess: false,
      user: { uid: 'uid_other', email: 'admin@studpal.app', emailVerified: true },
      adminProfile: activeAdmin,
    }),
    'unauthorized'
  );

  // Active admin lacking module role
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

  // Authorized active admin with permitted role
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

test('sanitizeAdminRedirect confines post-login redirects strictly to /adminoffice routes', () => {
  assert.equal(sanitizeAdminRedirect('/adminoffice'), '/adminoffice');
  assert.equal(sanitizeAdminRedirect('/adminoffice/enquiries'), '/adminoffice/enquiries');
  assert.equal(sanitizeAdminRedirect('/adminoffice/login'), '/adminoffice');
  assert.equal(sanitizeAdminRedirect('/adminoffice/login?next=/'), '/adminoffice');
  assert.equal(sanitizeAdminRedirect('https://evil.example/phish'), '/adminoffice');
  assert.equal(sanitizeAdminRedirect('//evil.example/phish'), '/adminoffice');
  assert.equal(sanitizeAdminRedirect('/pricing'), '/adminoffice');
  assert.equal(sanitizeAdminRedirect(undefined), '/adminoffice');
});

test('resolveFirebaseAuthDomain uses same-origin Vercel auth proxy on studpalapp.vercel.app', async () => {
  const { resolveFirebaseAuthDomain } = await import('../../firebase/firestoreClient');
  assert.equal(
    resolveFirebaseAuthDomain('', 'studpalapp.vercel.app', 'prefab-kit-r8p5g.firebaseapp.com'),
    'studpalapp.vercel.app'
  );
  assert.equal(
    resolveFirebaseAuthDomain('', 'localhost:3000', 'prefab-kit-r8p5g.firebaseapp.com'),
    'prefab-kit-r8p5g.firebaseapp.com'
  );
  assert.equal(
    resolveFirebaseAuthDomain(
      'custom.example.com',
      'studpalapp.vercel.app',
      'prefab-kit-r8p5g.firebaseapp.com'
    ),
    'custom.example.com'
  );
});


