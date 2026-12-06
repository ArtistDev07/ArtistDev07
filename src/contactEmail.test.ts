import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildContactEmailContent,
  createContactAbuseGuard,
  DEFAULT_CONTACT_RECIPIENT,
  escapeContactHtml,
  processContactRequest,
  validateAndSanitizeContactSubmission,
} from './contactEmail.ts';

test('validateAndSanitizeContactSubmission rejects empty required fields, invalid emails, header injection, and honeypot', () => {
  assert.equal(validateAndSanitizeContactSubmission({ name: '', email: 'a@b.com', message: 'hi' }).valid, false);
  assert.equal(validateAndSanitizeContactSubmission({ name: 'Yogesh', email: 'not-email', message: 'hi' }).valid, false);
  assert.equal(validateAndSanitizeContactSubmission({ name: 'Yogesh', email: 'a@b.com', message: '   ' }).valid, false);
  assert.equal(
    validateAndSanitizeContactSubmission({ name: 'Yogesh\r\nBcc: evil@test.com', email: 'a@b.com', message: 'hi' }).valid,
    false
  );
  const spam = validateAndSanitizeContactSubmission({
    name: 'Bot',
    email: 'bot@example.com',
    message: 'Buy links',
    website: 'https://spam.example',
  });
  assert.equal(spam.valid, false);
  assert.equal(spam.spam, true);
});

test('validateAndSanitizeContactSubmission preserves complete multi-line message and optional timeline/scopes', () => {
  const fullMessage = 'Line one of inquiry.\n\nLine two with details <script>alert(1)</script> & budget.';
  const result = validateAndSanitizeContactSubmission({
    name: '  Aarav Mehta  ',
    email: ' aarav@studio.dev ',
    timeline: ' Q2 2026 / Full-Time ',
    message: fullMessage,
    scopes: ['01 — AI PRODUCT ENGINEERING', '03 — FULL-STACK DEVELOPMENT'],
    website: '',
  });
  assert.equal(result.valid, true);
  assert.equal(result.sanitized?.name, 'Aarav Mehta');
  assert.equal(result.sanitized?.email, 'aarav@studio.dev');
  assert.equal(result.sanitized?.message, fullMessage);
  assert.equal(
    result.sanitized?.collaborationDisplay,
    'Q2 2026 / Full-Time (01 — AI PRODUCT ENGINEERING, 03 — FULL-STACK DEVELOPMENT)'
  );
});

test('buildContactEmailContent formats exact subject, body, recipient, reply_to, and escapes HTML', () => {
  const sanitized = validateAndSanitizeContactSubmission({
    name: 'Priya & Team <Org>',
    email: 'priya@acme.io',
    timeline: 'Freelance — 4 Weeks',
    message: 'Need interactive 3D product.\nLet us discuss <details>.',
  }).sanitized!;

  const mail = buildContactEmailContent(sanitized, {
    toEmail: DEFAULT_CONTACT_RECIPIENT,
    fromEmail: 'Portfolio <noreply@artistdev.in>',
  });

  assert.deepEqual(mail.to, ['yogeshsharma9425903357@gmail.com']);
  assert.equal(mail.reply_to, 'priya@acme.io');
  assert.equal(mail.from, 'Portfolio <noreply@artistdev.in>');
  assert.equal(mail.subject, '[NEW PORTFOLIO INQUIRY] — Priya & Team <Org>');
  assert.ok(mail.text.includes('NEW CONTACT FORM SUBMISSION'));
  assert.ok(mail.text.includes('Name / Organization:\nPriya & Team <Org>'));
  assert.ok(mail.text.includes('Email Address:\npriya@acme.io'));
  assert.ok(mail.text.includes('Collaboration Type / Timeline:\nFreelance — 4 Weeks'));
  assert.ok(mail.text.includes('Project Brief / Message:\nNeed interactive 3D product.\nLet us discuss <details>.'));
  assert.ok(mail.text.includes('Received through:\nYogesh Sharma Portfolio Contact Form'));
  assert.equal(mail.html.includes('<script>'), false);
  assert.ok(mail.html.includes(escapeContactHtml('Priya & Team <Org>')));
  assert.ok(mail.html.includes('&lt;details&gt;'));
});

test('processContactRequest delivers via Resend API once, sets Reply-To, and blocks duplicates & rate bursts', async () => {
  const guard = createContactAbuseGuard({ maxRequestsPerWindow: 3, duplicateWindowMs: 60000 });
  const sentCalls: Array<{ url: string; body: Record<string, unknown>; headers: Record<string, string> }> = [];

  const mockFetch = (async (url: string | URL | Request, init?: RequestInit) => {
    sentCalls.push({
      url: String(url),
      body: JSON.parse(String(init?.body || '{}')),
      headers: (init?.headers || {}) as Record<string, string>,
    });
    return new Response(JSON.stringify({ id: 'email_123' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  const env = {
    RESEND_API_KEY: 're_test_dummy_key',
    CONTACT_TO_EMAIL: 'yogeshsharma9425903357@gmail.com',
    CONTACT_FROM_EMAIL: 'ArtistDev <noreply@verified.example.com>',
  };

  // Valid request succeeds
  const okRes = await processContactRequest(
    'POST',
    {
      name: 'Rohan Sharma',
      email: 'rohan@company.com',
      timeline: 'Immediate',
      message: 'Full inquiry text here.',
      submissionId: 'sub-001',
    },
    { 'x-forwarded-for': '203.0.113.10' },
    '203.0.113.10',
    { fetchImpl: mockFetch, env, guard }
  );
  assert.equal(okRes.status, 200);
  assert.equal(okRes.body.ok, true);
  assert.equal(sentCalls.length, 1);
  assert.equal(sentCalls[0].url, 'https://api.resend.com/emails');
  assert.deepEqual(sentCalls[0].body.to, ['yogeshsharma9425903357@gmail.com']);
  assert.equal(sentCalls[0].body.reply_to, 'rohan@company.com');
  assert.equal(sentCalls[0].headers['Idempotency-Key'], 'sub-001');

  // Duplicate submission is blocked before calling Resend again
  const dupRes = await processContactRequest(
    'POST',
    {
      name: 'Rohan Sharma',
      email: 'rohan@company.com',
      timeline: 'Immediate',
      message: 'Full inquiry text here.',
      submissionId: 'sub-001',
    },
    { 'x-forwarded-for': '203.0.113.10' },
    '203.0.113.10',
    { fetchImpl: mockFetch, env, guard }
  );
  assert.equal(dupRes.status, 409);
  assert.equal(dupRes.body.ok, false);
  assert.equal(sentCalls.length, 1);

  // Missing provider config fails safely without exposing internal error details
  const unconfRes = await processContactRequest(
    'POST',
    { name: 'Test', email: 'test@example.com', message: 'Hello' },
    {},
    '198.51.100.1',
    { fetchImpl: mockFetch, env: {}, guard: createContactAbuseGuard() }
  );
  assert.equal(unconfRes.status, 503);
  assert.equal(unconfRes.body.ok, false);
});

test('processContactRequest rejects GET method and Resend upstream failures cleanly', async () => {
  const getRes = await processContactRequest('GET', {}, {}, '127.0.0.1');
  assert.equal(getRes.status, 405);

  const failingFetch = (async () => {
    return new Response(JSON.stringify({ message: 'Forbidden domain' }), { status: 403 });
  }) as typeof fetch;

  const failRes = await processContactRequest(
    'POST',
    { name: 'Test', email: 'test@example.com', message: 'Hello' },
    {},
    '198.51.100.2',
    {
      fetchImpl: failingFetch,
      env: {
        RESEND_API_KEY: 're_test_dummy_key',
        CONTACT_FROM_EMAIL: 'noreply@example.com',
      },
      guard: createContactAbuseGuard(),
    }
  );
  assert.equal(failRes.status, 502);
  assert.equal(failRes.body.ok, false);
  assert.equal(String(failRes.body.error).includes('Forbidden'), false);
});
