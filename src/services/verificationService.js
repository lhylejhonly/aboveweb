import { apiUrl } from './apiClient.js';

/**
 * Frontend service for the custom Nodemailer-based verification API.
 * Uses VITE_API_BASE_URL when provided, otherwise falls back to /api.
 */

export class VerificationError extends Error {
  constructor(message, { status = 0 } = {}) {
    super(message);
    this.name = 'VerificationError';
    this.status = status;
  }
}

/**
 * Send a 6-digit verification code to the given email.
 * @param {{ email: string, name?: string }} params
 */
async function parseVerificationResponse(res) {
  const contentType = res.headers.get('content-type') ?? '';

  if (contentType.includes('application/json')) {
    return res.json().catch(() => null);
  }

  const text = await res.text().catch(() => '');
  return text ? { error: text } : null;
}

export async function sendVerificationCode({ email, name }) {
  const res = await fetch(apiUrl('/send-verification-code'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name }),
  });

  const data = await parseVerificationResponse(res);

  if (!res.ok) {
    throw new VerificationError(data?.error || 'Failed to send code.', {
      status: res.status,
    });
  }

  return data;
}

/**
 * Verify a code against the server.
 * @param {{ email: string, code: string }} params
 */
export async function verifyCode({ email, code }) {
  const res = await fetch(apiUrl('/verify-code'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code }),
  });

  const data = await parseVerificationResponse(res);

  if (!res.ok) {
    throw new VerificationError(data?.error || 'Verification failed.', {
      status: res.status,
    });
  }

  return data;
}

