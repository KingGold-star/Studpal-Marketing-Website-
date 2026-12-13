import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, Timestamp, getFirestore } from 'firebase-admin/firestore';
import { onCall, onRequest, HttpsError } from 'firebase-functions/v2/https';
import { onDocumentWritten } from 'firebase-functions/v2/firestore';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { defineSecret } from 'firebase-functions/params';
import { BetaAnalyticsDataClient } from '@google-analytics/data';

initializeApp();

const DATABASE_ID =
  process.env.FIRESTORE_DATABASE_ID ||
  'ai-studio-studpalmarketing-306f8339-ccff-46c2-8f24-6009449f6570';

const db = getFirestore(DATABASE_ID);
const auth = getAuth();

// Stored securely in Google Cloud Secret Manager — never committed to code
const GA4_PROPERTY_ID = defineSecret('GA4_PROPERTY_ID');

type AdminRole = 'super_admin' | 'content_manager' | 'support_manager';
const VALID_ROLES: readonly AdminRole[] = [
  'super_admin',
  'content_manager',
  'support_manager',
];

const BOOTSTRAP_SUPER_ADMIN_EMAIL = 'studpalappofficial@gmail.com';

function isVerifiedBootstrapOwner(token?: {
  email?: string;
  email_verified?: boolean;
}): boolean {
  return Boolean(
    token?.email_verified === true &&
      typeof token.email === 'string' &&
      token.email.trim().toLowerCase() === BOOTSTRAP_SUPER_ADMIN_EMAIL
  );
}

async function assertSuperAdminCaller(authContext?: {
  uid: string;
  token?: { email?: string; email_verified?: boolean };
}): Promise<{ uid: string; email: string }> {
  const uid = authContext?.uid;
  if (!uid) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }
  if (isVerifiedBootstrapOwner(authContext?.token)) {
    return { uid, email: String(authContext?.token?.email || BOOTSTRAP_SUPER_ADMIN_EMAIL) };
  }
  const snap = await db.collection('admins').doc(uid).get();
  if (!snap.exists) {
    throw new HttpsError('permission-denied', 'Administrator record not found.');
  }
  const data = snap.data();
  if (!data || data.role !== 'super_admin' || data.status !== 'active') {
    throw new HttpsError('permission-denied', 'Super Admin privileges required.');
  }
  return { uid, email: String(data.email || '') };
}

/**
 * 1. Assigns Firebase Auth custom claims (`role`, `admin: true`) and syncs /admins/{uid}.
 *    Callable only by an active Super Admin.
 */
export const setAdminRole = onCall(async (request) => {
  const caller = await assertSuperAdminCaller(request.auth);

  const targetUid = String(request.data?.uid || '').trim();
  const role = String(request.data?.role || '') as AdminRole;
  const status = request.data?.status === 'suspended' ? 'suspended' : 'active';
  const displayName = String(request.data?.displayName || '').trim().slice(0, 120);

  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(targetUid)) {
    throw new HttpsError('invalid-argument', 'Valid target Firebase UID is required.');
  }
  if (!VALID_ROLES.includes(role)) {
    throw new HttpsError('invalid-argument', 'Invalid administrator role.');
  }
  if (targetUid === caller.uid && status === 'suspended') {
    throw new HttpsError('failed-precondition', 'Super Admin cannot suspend themselves.');
  }

  const targetUser = await auth.getUser(targetUid);
  await auth.setCustomUserClaims(targetUid, {
    admin: status === 'active',
    role: status === 'active' ? role : null,
  });

  const adminRef = db.collection('admins').doc(targetUid);
  const existing = await adminRef.get();
  const payload = {
    uid: targetUid,
    email: targetUser.email || '',
    displayName: displayName || targetUser.displayName || 'Administrator',
    role,
    status,
    updatedAt: FieldValue.serverTimestamp(),
    ...(existing.exists
      ? {}
      : {
          createdAt: FieldValue.serverTimestamp(),
          lastLoginAt: FieldValue.serverTimestamp(),
        }),
  };
  await adminRef.set(payload, { merge: true });

  await db.collection('activityLogs').add({
    adminUid: caller.uid,
    adminEmail: caller.email,
    action: 'custom_claims_set',
    resourceType: 'admin',
    resourceId: targetUid,
    description: `Set custom claims role=${role} status=${status} for ${targetUser.email || targetUid}`,
    timestamp: FieldValue.serverTimestamp(),
  });

  return { ok: true, uid: targetUid, role, status };
});

/**
 * 2. Fetches live Google Analytics 4 Data API metrics securely server-side
 *    and persists a snapshot into /analyticsSnapshots for the StudPal Admin Dashboard.
 */
export const fetchGa4Report = onCall(
  { secrets: [GA4_PROPERTY_ID] },
  async (request) => {
    const uid = request.auth?.uid;
    if (!uid) {
      throw new HttpsError('unauthenticated', 'Administrator authentication required.');
    }
    if (!isVerifiedBootstrapOwner(request.auth?.token)) {
      const adminSnap = await db.collection('admins').doc(uid).get();
      const adminData = adminSnap.data();
      if (!adminSnap.exists || !adminData || adminData.status !== 'active') {
        throw new HttpsError('permission-denied', 'Active administrator access required.');
      }
    }

    const propertyId = GA4_PROPERTY_ID.value().trim();
    if (!propertyId) {
      return {
        status: 'connection_required',
        message: 'GA4_PROPERTY_ID secret is not yet configured in Firebase Secret Manager.',
      };
    }

    const range =
      request.data?.range === '7d' || request.data?.range === '90d' ? request.data.range : '28d';
    const startDate = range === '7d' ? '7daysAgo' : range === '90d' ? '90daysAgo' : '28daysAgo';

    const analyticsClient = new BetaAnalyticsDataClient();
    const [summaryResp] = await analyticsClient.runReport({
      property: `properties/${propertyId}`,
      dateRanges: [{ startDate, endDate: 'today' }],
      metrics: [
        { name: 'activeUsers' },
        { name: 'sessions' },
        { name: 'screenPageViews' },
        { name: 'engagementRate' },
      ],
    });

    const [pagesResp] = await analyticsClient.runReport({
      property: `properties/${propertyId}`,
      dateRanges: [{ startDate, endDate: 'today' }],
      dimensions: [{ name: 'pagePath' }],
      metrics: [{ name: 'screenPageViews' }, { name: 'activeUsers' }],
      limit: 10,
    });

    const [sourcesResp] = await analyticsClient.runReport({
      property: `properties/${propertyId}`,
      dateRanges: [{ startDate, endDate: 'today' }],
      dimensions: [{ name: 'sessionSourceMedium' }],
      metrics: [{ name: 'sessions' }],
      limit: 8,
    });

    const [devicesResp] = await analyticsClient.runReport({
      property: `properties/${propertyId}`,
      dateRanges: [{ startDate, endDate: 'today' }],
      dimensions: [{ name: 'deviceCategory' }],
      metrics: [{ name: 'sessions' }],
      limit: 5,
    });

    const metricRow = summaryResp.rows?.[0]?.metricValues || [];
    const todayIso = new Date().toISOString().slice(0, 10);
    const docId = `${range}_${todayIso}`;

    const snapshot = {
      date: todayIso,
      range,
      users: Number(metricRow[0]?.value || 0),
      sessions: Number(metricRow[1]?.value || 0),
      pageViews: Number(metricRow[2]?.value || 0),
      engagementRate: Number(metricRow[3]?.value || 0),
      topPages: (pagesResp.rows || []).map((row) => ({
        path: row.dimensionValues?.[0]?.value || '/',
        views: Number(row.metricValues?.[0]?.value || 0),
        users: Number(row.metricValues?.[1]?.value || 0),
      })),
      trafficSources: (sourcesResp.rows || []).map((row) => ({
        source: row.dimensionValues?.[0]?.value || '(direct)',
        sessions: Number(row.metricValues?.[0]?.value || 0),
      })),
      deviceCategories: (devicesResp.rows || []).map((row) => ({
        device: row.dimensionValues?.[0]?.value || 'desktop',
        sessions: Number(row.metricValues?.[0]?.value || 0),
      })),
      updatedAt: FieldValue.serverTimestamp(),
    };

    await db.collection('analyticsSnapshots').doc(docId).set(snapshot);
    return { status: 'ok', snapshotId: docId, snapshot };
  }
);

const ALLOWED_ENQUIRY_SUBJECTS = new Set([
  'General Enquiry',
  'Technical Support',
  'Account Assistance',
  'Subscription and Billing',
  'Product Feedback',
  'Partnership Enquiry',
  'Other',
]);

/**
 * 3. Optional server-side contact enquiry ingestion endpoint with strict validation.
 */
export const submitContactEnquiryServer = onRequest({ cors: true }, async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const body = (req.body || {}) as Record<string, unknown>;
  if (typeof body._gotcha === 'string' && body._gotcha.trim().length > 0) {
    res.status(400).json({ error: 'Invalid submission.' });
    return;
  }

  const name = String(body.name || body.fullName || '').trim();
  const email = String(body.email || '').trim();
  const subject = String(body.subject || 'General Enquiry').trim();
  const helpTopic = String(body.helpTopic || '').trim();
  const message = String(body.message || '').trim();

  if (name.length < 2 || name.length > 120) {
    res.status(400).json({ error: 'Valid name is required.' });
    return;
  }
  if (email.length < 5 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    res.status(400).json({ error: 'Valid email address is required.' });
    return;
  }
  if (!ALLOWED_ENQUIRY_SUBJECTS.has(subject)) {
    res.status(400).json({ error: 'Valid subject is required.' });
    return;
  }
  if (!helpTopic || helpTopic.length > 200 || !message || message.length > 5000) {
    res.status(400).json({ error: 'Help topic and message are required.' });
    return;
  }

  const docRef = await db.collection('contactEnquiries').add({
    name,
    email,
    subject,
    helpTopic,
    message,
    enquiryType: subject,
    status: 'New',
    assignedTo: '',
    isRead: false,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  res.status(201).json({ ok: true, id: docRef.id });
});

/**
 * 4. Server-side Firestore trigger logging siteSettings changes to activityLogs.
 */
export const onSiteSettingsWritten = onDocumentWritten(
  { document: 'siteSettings/{docId}', database: DATABASE_ID },
  async (event) => {
    const after = event.data?.after?.data();
    if (!after) return;
    await db.collection('activityLogs').add({
      adminUid: String(after.updatedBy || 'system'),
      adminEmail: 'server-trigger@firebase-functions.local',
      action: 'server_settings_audit',
      resourceType: 'siteSettings',
      resourceId: event.params.docId,
      description: `Server-verified write to siteSettings/${event.params.docId}`,
      timestamp: FieldValue.serverTimestamp(),
    });
  }
);

/**
 * 5. Scheduled publisher: transitions due "Scheduled" blog posts to "Published" every 5 minutes.
 */
export const publishScheduledBlogs = onSchedule('every 5 minutes', async () => {
  const now = Timestamp.now();
  const dueSnap = await db
    .collection('blogs')
    .where('status', '==', 'Scheduled')
    .where('scheduledAt', '<=', now)
    .limit(25)
    .get();

  if (dueSnap.empty) return;

  const batch = db.batch();
  for (const docSnap of dueSnap.docs) {
    const data = docSnap.data();
    batch.update(docSnap.ref, {
      status: 'Published',
      publishedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    const logRef = db.collection('activityLogs').doc();
    batch.set(logRef, {
      adminUid: String(data.updatedBy || data.createdBy || 'scheduler'),
      adminEmail: 'system-scheduler@firebase-functions.local',
      action: 'blog_scheduled_publish',
      resourceType: 'blog',
      resourceId: docSnap.id,
      description: `Auto-published scheduled blog post "${String(data.title || docSnap.id)}"`,
      timestamp: FieldValue.serverTimestamp(),
    });
  }

  await batch.commit();
});
