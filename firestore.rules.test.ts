import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rules = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
const blueprint = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'firebase-blueprint.json'), 'utf8')
) as {
  entities: Record<string, { properties: Record<string, { maxLength?: number; pattern?: string }>; required?: string[] }>;
  firestore: Record<string, { schema: { $ref: string }; description: string }>;
};

test('firestore.rules begins with rules_version 2 and default-deny safety net', () => {
  assert.ok(rules.includes("rules_version = '2';"));
  assert.ok(rules.includes('match /{document=**}'));
  assert.ok(rules.includes('allow read, write: if false;'));
});

test('every collection declared in firebase-blueprint.json has an explicit match block in firestore.rules', () => {
  const paths = Object.keys(blueprint.firestore);
  assert.equal(paths.length, 11, 'Expected all 11 StudPal collections/subcollections in firebase-blueprint.json');
  for (const collectionPath of paths) {
    if (collectionPath === '/leads/{leadId}/notes/{noteId}') {
      const leadsSection = rules.slice(rules.indexOf('match /leads/{leadId}'));
      assert.ok(
        leadsSection.includes('match /notes/{noteId}'),
        'Missing nested match /notes/{noteId} inside match /leads/{leadId}'
      );
      continue;
    }
    assert.ok(
      rules.includes(`match ${collectionPath}`),
      `Missing match block in firestore.rules for ${collectionPath}`
    );
  }
});

test('Dirty Dozen security invariants are enforced across RBAC, PII isolation, temporal integrity, and schema validation', () => {
  // 1 & 2: Verified email required and no self-escalation
  assert.ok(rules.includes('request.auth.token.email_verified == true'));
  assert.ok(rules.includes("incoming().role == existing().role"));
  assert.ok(rules.includes("incoming().status == existing().status"));

  // 3: Shadow update prevention (hasAll + hasOnly + affectedKeys)
  assert.ok(rules.includes('data.keys().hasAll('));
  assert.ok(rules.includes('data.keys().hasOnly('));
  assert.ok(rules.includes('incoming().diff(existing()).affectedKeys().hasOnly('));

  // 4: Contact enquiries private PII isolation + isRead tracking
  const enquiryBlock = rules.slice(rules.indexOf('match /contactEnquiries/{enquiryId}'), rules.indexOf('match /media/{mediaId}'));
  assert.ok(enquiryBlock.includes('allow get: if isSupportManagerOrSuper()'));
  assert.ok(enquiryBlock.includes('allow list: if isSupportManagerOrSuper()'));
  assert.ok(enquiryBlock.includes("incoming().status == 'New'"));
  assert.ok(enquiryBlock.includes("'isRead'"));
  assert.ok(enquiryBlock.includes("existing().status != 'Archived' || isSuperAdmin()"));

  // 4b: Leads CRM & follow-up notes strictly restricted to Support Manager & Super Admin (delete Super Admin only)
  const leadsBlock = rules.slice(rules.indexOf('match /leads/{leadId}'));
  assert.ok(leadsBlock.includes('allow get: if isSupportManagerOrSuper()'));
  assert.ok(leadsBlock.includes('allow list: if isSupportManagerOrSuper()'));
  assert.ok(leadsBlock.includes('allow create: if isSupportManagerOrSuper()'));
  assert.ok(leadsBlock.includes('allow update: if isSupportManagerOrSuper()'));
  assert.ok(leadsBlock.includes('allow delete: if isSuperAdmin()'));
  assert.ok(leadsBlock.includes('match /notes/{noteId}'));
  assert.ok(leadsBlock.includes('allow update: if false;'));

  // 5: Draft/Scheduled/Archived blog isolation
  const blogBlock = rules.slice(rules.indexOf('match /blogs/{blogId}'), rules.indexOf('match /categories/{categoryId}'));
  assert.ok(blogBlock.includes("existing().status == 'Published' || isContentManagerOrSuper()"));
  assert.ok(rules.includes("'Scheduled'"));
  assert.ok(rules.includes("'scheduledAt'"));

  // 6 & 7: Server timestamps & immutability
  assert.ok(rules.includes('incoming().createdAt == request.time'));
  assert.ok(rules.includes('incoming().updatedAt == request.time'));
  assert.ok(rules.includes('incoming().createdAt == existing().createdAt'));

  // 8: Bounded array guarding for blog tags (<= 10)
  assert.ok(rules.includes('tags.size() <= 10'));

  // 9: Append-only activityLogs & read-only analyticsSnapshots
  const logsBlock = rules.slice(rules.indexOf('match /activityLogs/{logId}'), rules.indexOf('match /analyticsSnapshots/{snapshotId}'));
  assert.ok(logsBlock.includes('allow update: if false;'));
  assert.ok(logsBlock.includes('allow delete: if false;'));

  const analyticsBlock = rules.slice(rules.indexOf('match /analyticsSnapshots/{snapshotId}'), rules.indexOf('match /leads/{leadId}'));
  assert.ok(analyticsBlock.includes('allow create, update, delete: if false;'));
});
