export const DEFAULT_CONTACT_RECIPIENT = 'yogeshsharma9425903357@gmail.com';
export const MAX_NAME_LENGTH = 160;
export const MAX_EMAIL_LENGTH = 254;
export const MAX_TIMELINE_LENGTH = 200;
export const MAX_MESSAGE_LENGTH = 5000;
export const MAX_SCOPES_COUNT = 10;
export const MAX_SCOPE_LENGTH = 80;

export const CONTACT_SUCCESS_MESSAGE =
  'MESSAGE TRANSMITTED SUCCESSFULLY. THANK YOU FOR REACHING OUT.';
export const CONTACT_ERROR_MESSAGE =
  'MESSAGE COULD NOT BE SENT. PLEASE TRY AGAIN.';

export interface ContactSubmissionInput {
  name?: unknown;
  email?: unknown;
  timeline?: unknown;
  message?: unknown;
  scopes?: unknown;
  website?: unknown;
  submissionId?: unknown;
}

export interface SanitizedContactSubmission {
  name: string;
  email: string;
  timeline: string;
  message: string;
  scopes: string[];
  collaborationDisplay: string;
  submissionId: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: string[];
  spam?: boolean;
  sanitized?: SanitizedContactSubmission;
}

const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:\s"]+@[^\s@<>()[\]\\,;:\s"]+\.[^\s@<>()[\]\\,;:\s"]{2,}$/;

export const stripControlChars = (value: string, preserveNewlines = false): string => {
  if (preserveNewlines) {
    return value.replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  }
  return value.replace(/[\r\n]+/g, ' ').replace(/[\u0000-\u001F\u007F]/g, '');
};

export const escapeContactHtml = (value: string): string => {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

export const validateAndSanitizeContactSubmission = (
  input: ContactSubmissionInput
): ContactValidationResult => {
  if (!input || typeof input !== 'object') {
    return { valid: false, errors: ['Invalid submission payload.'] };
  }

  const honeypot = typeof input.website === 'string' ? input.website.trim() : '';
  if (honeypot.length > 0) {
    return { valid: false, spam: true, errors: ['Unable to process submission.'] };
  }

  const rawName = typeof input.name === 'string' ? input.name : '';
  const rawEmail = typeof input.email === 'string' ? input.email : '';
  const rawTimeline = typeof input.timeline === 'string' ? input.timeline : '';
  const rawMessage = typeof input.message === 'string' ? input.message : '';

  if (/[\r\n]/.test(rawName) || /[\r\n]/.test(rawEmail)) {
    return { valid: false, errors: ['Invalid characters in header fields.'] };
  }

  const name = stripControlChars(rawName, false).trim();
  const email = stripControlChars(rawEmail, false).trim();
  const timeline = stripControlChars(rawTimeline, false).trim();
  const message = stripControlChars(rawMessage, true).trim();

  const scopes: string[] = Array.isArray(input.scopes)
    ? input.scopes
        .filter((s): s is string => typeof s === 'string')
        .map((s) => stripControlChars(s, false).trim())
        .filter((s) => s.length > 0 && s.length <= MAX_SCOPE_LENGTH)
        .slice(0, MAX_SCOPES_COUNT)
    : [];

  const submissionId =
    typeof input.submissionId === 'string'
      ? stripControlChars(input.submissionId, false).trim().slice(0, 80)
      : '';

  const errors: string[] = [];

  if (!name) {
    errors.push('Name or team is required.');
  } else if (name.length > MAX_NAME_LENGTH) {
    errors.push(`Name must be ${MAX_NAME_LENGTH} characters or fewer.`);
  }

  if (!email || email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    errors.push('A valid email address is required.');
  }

  if (timeline.length > MAX_TIMELINE_LENGTH) {
    errors.push(`Collaboration type or timeline must be ${MAX_TIMELINE_LENGTH} characters or fewer.`);
  }

  if (!message) {
    errors.push('Project brief or message is required.');
  } else if (message.length > MAX_MESSAGE_LENGTH) {
    errors.push(`Project brief or message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`);
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const scopeText = scopes.join(', ');
  let collaborationDisplay = 'Not specified';
  if (timeline && scopeText) {
    collaborationDisplay = `${timeline} (${scopeText})`;
  } else if (timeline) {
    collaborationDisplay = timeline;
  } else if (scopeText) {
    collaborationDisplay = scopeText;
  }

  return {
    valid: true,
    errors: [],
    sanitized: {
      name,
      email,
      timeline,
      message,
      scopes,
      collaborationDisplay,
      submissionId,
    },
  };
};

export const buildContactEmailContent = (
  submission: SanitizedContactSubmission,
  options?: { toEmail?: string; fromEmail?: string }
) => {
  const toEmail = (options?.toEmail || DEFAULT_CONTACT_RECIPIENT).trim();
  const fromEmail = (options?.fromEmail || '').trim();
  const subject = `[NEW PORTFOLIO INQUIRY] \u2014 ${submission.name}`;

  const text = [
    'NEW CONTACT FORM SUBMISSION',
    '',
    'Name / Organization:',
    submission.name,
    '',
    'Email Address:',
    submission.email,
    '',
    'Collaboration Type / Timeline:',
    submission.collaborationDisplay,
    '',
    'Project Brief / Message:',
    submission.message,
    '',
    '--------------------------------',
    'Received through:',
    'Yogesh Sharma Portfolio Contact Form',
  ].join('\n');

  const safeName = escapeContactHtml(submission.name);
  const safeEmail = escapeContactHtml(submission.email);
  const safeCollab = escapeContactHtml(submission.collaborationDisplay);
  const safeMessage = escapeContactHtml(submission.message);

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeContactHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:16px;background-color:#0a0a0b;color:#f4f1ea;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto;border:1px solid #2a2a2d;background-color:#111114;">
      <tr>
        <td style="padding:24px 24px 16px 24px;border-bottom:1px solid #2a2a2d;">
          <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;letter-spacing:1.4px;color:#8d8b86;text-transform:uppercase;">
            NEW CONTACT FORM SUBMISSION
          </div>
          <h1 style="margin:10px 0 0 0;font-size:20px;line-height:1.3;font-weight:600;color:#f4f1ea;">
            [NEW PORTFOLIO INQUIRY] &mdash; ${safeName}
          </h1>
        </td>
      </tr>
      <tr>
        <td style="padding:20px 24px;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
            <tr>
              <td style="padding:0 0 16px 0;">
                <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;letter-spacing:1px;color:#8d8b86;text-transform:uppercase;margin-bottom:4px;">Name / Organization</div>
                <div style="font-size:15px;line-height:1.5;color:#f4f1ea;word-break:break-word;">${safeName}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:0 0 16px 0;">
                <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;letter-spacing:1px;color:#8d8b86;text-transform:uppercase;margin-bottom:4px;">Email Address</div>
                <div style="font-size:15px;line-height:1.5;color:#f4f1ea;word-break:break-word;">
                  <a href="mailto:${safeEmail}" style="color:#f4f1ea;text-decoration:underline;">${safeEmail}</a>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:0 0 16px 0;">
                <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;letter-spacing:1px;color:#8d8b86;text-transform:uppercase;margin-bottom:4px;">Collaboration Type / Timeline</div>
                <div style="font-size:15px;line-height:1.5;color:#f4f1ea;word-break:break-word;">${safeCollab}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:0 0 8px 0;">
                <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;letter-spacing:1px;color:#8d8b86;text-transform:uppercase;margin-bottom:6px;">Project Brief / Message</div>
                <div style="padding:14px;background-color:#0a0a0b;border:1px solid #2a2a2d;font-size:14px;line-height:1.6;color:#f4f1ea;white-space:pre-wrap;word-break:break-word;">${safeMessage}</div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 24px 20px 24px;border-top:1px solid #2a2a2d;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;line-height:1.5;color:#8d8b86;">
          Received through: Yogesh Sharma Portfolio Contact Form
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return {
    from: fromEmail,
    to: [toEmail],
    reply_to: submission.email,
    subject,
    text,
    html,
  };
};

export interface RateLimitGuard {
  allowRequest: (ip: string, fingerprint: string, nowMs?: number) => {
    allowed: boolean;
    reason?: 'rate_limit' | 'duplicate';
  };
  reset: () => void;
}

export const createContactAbuseGuard = (options?: {
  windowMs?: number;
  maxRequestsPerWindow?: number;
  duplicateWindowMs?: number;
}): RateLimitGuard => {
  const windowMs = options?.windowMs ?? 15 * 60 * 1000;
  const maxRequests = options?.maxRequestsPerWindow ?? 5;
  const duplicateWindowMs = options?.duplicateWindowMs ?? 60 * 1000;

  const ipTimestamps = new Map<string, number[]>();
  const recentFingerprints = new Map<string, number>();

  const prune = (now: number) => {
    for (const [ip, list] of ipTimestamps.entries()) {
      const fresh = list.filter((ts) => now - ts < windowMs);
      if (fresh.length === 0) ipTimestamps.delete(ip);
      else ipTimestamps.set(ip, fresh);
    }
    for (const [fp, ts] of recentFingerprints.entries()) {
      if (now - ts >= duplicateWindowMs) {
        recentFingerprints.delete(fp);
      }
    }
  };

  return {
    allowRequest(ip: string, fingerprint: string, nowMs = Date.now()) {
      prune(nowMs);
      const key = ip || 'unknown';
      const hits = ipTimestamps.get(key) ?? [];
      if (hits.length >= maxRequests) {
        return { allowed: false, reason: 'rate_limit' };
      }

      if (fingerprint && recentFingerprints.has(fingerprint)) {
        return { allowed: false, reason: 'duplicate' };
      }

      hits.push(nowMs);
      ipTimestamps.set(key, hits);
      if (fingerprint) {
        recentFingerprints.set(fingerprint, nowMs);
      }
      return { allowed: true };
    },
    reset() {
      ipTimestamps.clear();
      recentFingerprints.clear();
    },
  };
};

export const extractClientIp = (
  headers: Record<string, string | string[] | undefined>,
  remoteAddress?: string
): string => {
  const forwarded = headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  if (typeof raw === 'string' && raw.trim()) {
    return raw.split(',')[0].trim();
  }
  const realIp = headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return remoteAddress || 'unknown';
};

export interface ContactServiceDeps {
  fetchImpl?: typeof fetch;
  env?: Record<string, string | undefined>;
  guard?: RateLimitGuard;
}

const defaultGuard = createContactAbuseGuard();

export const processContactRequest = async (
  method: string | undefined,
  body: unknown,
  headers: Record<string, string | string[] | undefined>,
  remoteAddress: string | undefined,
  deps?: ContactServiceDeps
): Promise<{ status: number; body: Record<string, unknown> }> => {
  if (method !== 'POST') {
    return { status: 405, body: { ok: false, error: 'Method not allowed.' } };
  }

  const validation = validateAndSanitizeContactSubmission(body as ContactSubmissionInput);
  if (!validation.valid || !validation.sanitized) {
    return {
      status: 400,
      body: {
        ok: false,
        error: validation.errors[0] || 'Invalid form submission.',
      },
    };
  }

  const sanitized = validation.sanitized;
  const env = deps?.env ?? process.env;
  const apiKey = (env.RESEND_API_KEY || '').trim();
  const fromEmail = (env.CONTACT_FROM_EMAIL || '').trim();
  const toEmail = (env.CONTACT_TO_EMAIL || DEFAULT_CONTACT_RECIPIENT).trim();

  if (!apiKey || !fromEmail) {
    return {
      status: 503,
      body: {
        ok: false,
        error: CONTACT_ERROR_MESSAGE,
      },
    };
  }

  const guard = deps?.guard ?? defaultGuard;
  const ip = extractClientIp(headers, remoteAddress);
  const fingerprint = sanitized.submissionId
    ? `id:${sanitized.submissionId}`
    : `${ip}:${sanitized.email.toLowerCase()}:${sanitized.message}`;

  const guardCheck = guard.allowRequest(ip, fingerprint);
  if (!guardCheck.allowed) {
    const status = guardCheck.reason === 'duplicate' ? 409 : 429;
    return {
      status,
      body: {
        ok: false,
        error:
          guardCheck.reason === 'duplicate'
            ? 'Duplicate submission detected.'
            : 'Too many requests. Please try again later.',
      },
    };
  }

  const emailPayload = buildContactEmailContent(sanitized, { toEmail, fromEmail });
  const fetchImpl = deps?.fetchImpl ?? fetch;

  try {
    const resendHeaders: Record<string, string> = {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    };
    if (sanitized.submissionId) {
      resendHeaders['Idempotency-Key'] = sanitized.submissionId;
    }

    const upstream = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: resendHeaders,
      body: JSON.stringify(emailPayload),
      signal: AbortSignal.timeout(10000),
    });

    if (!upstream.ok) {
      return {
        status: 502,
        body: { ok: false, error: CONTACT_ERROR_MESSAGE },
      };
    }

    const resData = (await upstream.json().catch(() => null)) as { id?: string } | null;
    if (!resData || typeof resData.id !== 'string' || !resData.id) {
      return {
        status: 502,
        body: { ok: false, error: CONTACT_ERROR_MESSAGE },
      };
    }

    return {
      status: 200,
      body: {
        ok: true,
        message: CONTACT_SUCCESS_MESSAGE,
        id: resData.id,
      },
    };
  } catch {
    return {
      status: 502,
      body: { ok: false, error: CONTACT_ERROR_MESSAGE },
    };
  }
};
