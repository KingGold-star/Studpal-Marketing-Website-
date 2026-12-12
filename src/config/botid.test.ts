import test from 'node:test';
import assert from 'node:assert/strict';
import { BOTID_PROTECTED_ROUTES } from './botid';
import {
  POST,
  resolveAllowedUpstreamEndpoint,
  validateContactSubmission,
} from '../../api/contact';

test('BOTID_PROTECTED_ROUTES includes POST /api/contact to match server checkBotId() protection', () => {
  assert.ok(
    BOTID_PROTECTED_ROUTES.some(
      (route) => route.path === '/api/contact' && route.method === 'POST'
    ),
    'Client initBotId() protect list must include POST /api/contact'
  );
});

test('resolveAllowedUpstreamEndpoint strictly allows HTTPS Formspree form URLs and blocks arbitrary/private hosts', () => {
  assert.equal(
    resolveAllowedUpstreamEndpoint('https://formspree.io/f/xyejebza'),
    'https://formspree.io/f/xyejebza'
  );
  assert.equal(resolveAllowedUpstreamEndpoint('http://formspree.io/f/xyejebza'), null);
  assert.equal(resolveAllowedUpstreamEndpoint('https://127.0.0.1/f/xyejebza'), null);
  assert.equal(resolveAllowedUpstreamEndpoint('https://169.254.169.254/latest/meta-data'), null);
  assert.equal(resolveAllowedUpstreamEndpoint('https://evil.example/f/xyejebza'), null);
  assert.equal(resolveAllowedUpstreamEndpoint('https://formspree.io/admin'), null);
});

test('validateContactSubmission validates fields strictly and rejects honeypot or invalid subjects', () => {
  const validResult = validateContactSubmission({
    fullName: 'Alex Taylor',
    email: 'alex@university.edu',
    subject: 'Technical Support',
    helpTopic: 'Study timetable sync',
    message: 'Need help syncing my study schedule.',
  });
  assert.equal(validResult.valid, true);

  const honeypotResult = validateContactSubmission({
    fullName: 'Alex Taylor',
    email: 'alex@university.edu',
    subject: 'Technical Support',
    helpTopic: 'Study timetable sync',
    message: 'Spam message',
    _gotcha: 'http://bot-spam.example',
  });
  assert.equal(honeypotResult.valid, false);

  const badSubjectResult = validateContactSubmission({
    fullName: 'Alex Taylor',
    email: 'alex@university.edu',
    subject: 'Injected Subject',
    helpTopic: 'Topic',
    message: 'Hello',
  });
  assert.equal(badSubjectResult.valid, false);

  const badEmailResult = validateContactSubmission({
    fullName: 'Alex Taylor',
    email: 'not-an-email',
    subject: 'General Enquiry',
    helpTopic: 'Topic',
    message: 'Hello',
  });
  assert.equal(badEmailResult.valid, false);
});

test('POST /api/contact runs checkBotId() cleanly in dev and rejects malformed JSON with 400', async () => {
  const req = new Request('http://localhost:3000/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{invalid-json',
  });
  const res = await POST(req);
  assert.equal(res.status, 400);
  const body = (await res.json()) as { error?: string };
  assert.ok(body.error?.includes('JSON'));
});
