import { checkBotId } from 'botid/server';

const ALLOWED_SUBJECTS = new Set([
  'General Enquiry',
  'Technical Support',
  'Account Assistance',
  'Subscription and Billing',
  'Product Feedback',
  'Partnership Enquiry',
  'Other',
]);

const DEFAULT_FORMSPREE_ENDPOINT = 'https://formspree.io/f/xyejebza';
const MAX_PAYLOAD_BYTES = 16 * 1024;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface ContactPayload {
  fullName: string;
  email: string;
  subject: string;
  helpTopic: string;
  message: string;
  _gotcha?: string;
}

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

/**
 * Validates that the upstream Formspree endpoint is strictly an HTTPS Formspree form URL,
 * preventing unintended outbound requests to arbitrary or private hosts.
 */
export function resolveAllowedUpstreamEndpoint(rawUrl?: string | null): string | null {
  const candidate = (rawUrl || DEFAULT_FORMSPREE_ENDPOINT).trim();
  if (!candidate) return null;

  try {
    const parsed = new URL(candidate);
    if (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'formspree.io' &&
      /^\/f\/[a-zA-Z0-9_-]{4,64}$/.test(parsed.pathname)
    ) {
      return `https://formspree.io${parsed.pathname}`;
    }
    return null;
  } catch {
    return null;
  }
}

export function validateContactSubmission(input: unknown):
  | { valid: true; data: Omit<ContactPayload, '_gotcha'> }
  | { valid: false; error: string; status: number } {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, error: 'Invalid request body.', status: 400 };
  }

  const record = input as Record<string, unknown>;

  // Anti-spam honeypot check
  if (typeof record._gotcha === 'string' && record._gotcha.trim().length > 0) {
    return { valid: false, error: 'Invalid submission.', status: 400 };
  }

  const fullName = typeof record.fullName === 'string' ? record.fullName.trim() : '';
  const email = typeof record.email === 'string' ? record.email.trim() : '';
  const subject = typeof record.subject === 'string' ? record.subject.trim() : '';
  const helpTopic = typeof record.helpTopic === 'string' ? record.helpTopic.trim() : '';
  const message = typeof record.message === 'string' ? record.message.trim() : '';

  if (fullName.length < 2 || fullName.length > 120) {
    return { valid: false, error: 'Please enter a valid full name (2–120 characters).', status: 400 };
  }
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return { valid: false, error: 'Please enter a valid email address.', status: 400 };
  }
  if (!ALLOWED_SUBJECTS.has(subject)) {
    return { valid: false, error: 'Please select a valid enquiry subject.', status: 400 };
  }
  if (helpTopic.length < 1 || helpTopic.length > 200) {
    return { valid: false, error: 'Please enter a brief help topic (max 200 characters).', status: 400 };
  }
  if (message.length < 1 || message.length > 5000) {
    return { valid: false, error: 'Please enter a message (max 5,000 characters).', status: 400 };
  }

  return {
    valid: true,
    data: { fullName, email, subject, helpTopic, message },
  };
}

export async function POST(request: Request): Promise<Response> {
  // 1. Server-side Vercel BotID verification
  try {
    const verification = await checkBotId();
    if (verification.isBot) {
      return jsonResponse({ error: 'Access denied.' }, 403);
    }
  } catch (err) {
    console.error('[api/contact] BotID verification error:', err);
    return jsonResponse({ error: 'Unable to verify request.' }, 403);
  }

  // 2. Enforce payload size limit and parse JSON
  const contentLength = Number(request.headers.get('content-length') || '0');
  if (Number.isFinite(contentLength) && contentLength > MAX_PAYLOAD_BYTES) {
    return jsonResponse({ error: 'Message payload is too large.' }, 413);
  }

  let rawBodyText: string;
  try {
    rawBodyText = await request.text();
  } catch {
    return jsonResponse({ error: 'Unable to read request body.' }, 400);
  }

  if (new TextEncoder().encode(rawBodyText).length > MAX_PAYLOAD_BYTES) {
    return jsonResponse({ error: 'Message payload is too large.' }, 413);
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawBodyText);
  } catch {
    return jsonResponse({ error: 'Request body must be valid JSON.' }, 400);
  }

  // 3. Validate contact fields
  const validation = validateContactSubmission(parsedBody);
  if (!validation.valid) {
    return jsonResponse({ error: validation.error }, validation.status);
  }

  // 4. Forward validated payload server-side to Formspree
  const upstreamUrl = resolveAllowedUpstreamEndpoint(
    typeof process !== 'undefined' ? process.env?.CONTACT_FORMSPREE_ENDPOINT : undefined
  );

  if (!upstreamUrl) {
    return jsonResponse(
      { error: 'Contact forwarding endpoint is not validly configured.' },
      500
    );
  }

  const { fullName, email, subject, helpTopic, message } = validation.data;

  try {
    const upstreamResponse = await fetch(upstreamUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        fullName,
        email,
        _replyto: email,
        _subject: `[StudPal Support] ${subject}: ${helpTopic}`,
        subject,
        helpTopic,
        message,
        source: 'studpal_contact_page',
        submittedAt: new Date().toISOString(),
      }),
    });

    if (!upstreamResponse.ok) {
      let upstreamError = 'Unable to deliver your message right now. Please try again later.';
      try {
        const errorData = (await upstreamResponse.json()) as {
          error?: string;
          errors?: Array<{ message?: string }>;
        };
        if (Array.isArray(errorData?.errors) && errorData.errors.length > 0) {
          const joined = errorData.errors
            .map((item) => item.message)
            .filter(Boolean)
            .join(', ');
          if (joined) upstreamError = joined;
        } else if (typeof errorData?.error === 'string' && errorData.error.trim()) {
          upstreamError = errorData.error.trim();
        }
      } catch {
        // Keep generic error message when upstream response is not JSON
      }
      return jsonResponse({ error: upstreamError }, 502);
    }

    const resendApiKey =
      typeof process !== 'undefined' ? process.env?.RESEND_API_KEY?.trim() : '';
    const notifyTo =
      typeof process !== 'undefined' ? process.env?.CONTACT_NOTIFICATION_EMAIL?.trim() : '';
    const notifyFrom =
      (typeof process !== 'undefined' ? process.env?.RESEND_FROM_EMAIL?.trim() : '') ||
      'onboarding@resend.dev';

    let emailNotificationSent = false;
    if (resendApiKey && notifyTo && EMAIL_PATTERN.test(notifyTo)) {
      try {
        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: notifyFrom,
            to: [notifyTo],
            reply_to: email,
            subject: `[StudPal Enquiry] ${subject}: ${helpTopic}`,
            text: [
              `New StudPal Contact Enquiry`,
              `From: ${fullName} <${email}>`,
              `Subject: ${subject}`,
              `Topic: ${helpTopic}`,
              `Submitted At: ${new Date().toISOString()}`,
              ``,
              message,
            ].join('\n'),
          }),
        });
        emailNotificationSent = resendRes.ok;
        if (!resendRes.ok) {
          console.warn('[api/contact] Resend notification failed with status:', resendRes.status);
        }
      } catch (notifyErr) {
        console.warn('[api/contact] Resend notification request error:', notifyErr);
      }
    }

    return jsonResponse({ success: true, subject, emailNotificationSent }, 200);
  } catch (err) {
    console.error('[api/contact] Upstream submission failed:', err);
    return jsonResponse(
      { error: 'Unable to deliver your message due to a network error. Please try again.' },
      502
    );
  }
}
