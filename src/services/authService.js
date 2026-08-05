import { apiUrl } from './apiClient.js';

/**
 * Frontend service for the nodemailer + JWT auth API.
 * Uses VITE_API_BASE_URL when provided, otherwise falls back to /api.
 */

export class AuthError extends Error {
  constructor(message, { status = 0 } = {}) {
    super(message);
    this.name = 'AuthError';
    this.status = status;
  }
}

async function parseResponse(res) {
  const contentType = res.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    return res.json().catch(() => null);
  }
  const text = await res.text().catch(() => '');
  return text ? { error: text } : null;
}

async function handle(res) {
  const data = await parseResponse(res);
  if (!res.ok) {
    throw new AuthError(data?.error || 'Request failed.', { status: res.status });
  }
  return data;
}

/**
 * Register a new account.
 * @param {{ email: string, password: string, firstName?: string, lastName?: string, phone?: string }} params
 */
export async function registerAccount({ email, password, firstName, lastName, phone }) {
  const res = await fetch(apiUrl('/auth/register'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, firstName, lastName, phone }),
  });
  return handle(res);
}

/**
 * Login with email + password (sends a verification code).
 * @param {{ email: string, password: string }} params
 */
export async function loginAccount({ email, password }) {
  const res = await fetch(apiUrl('/auth/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return handle(res);
}

/**
 * Verify a code and get a JWT session token.
 * @param {{ email: string, code: string }} params
 */
export async function verifyCodeAndGetToken({ email, code }) {
  const res = await fetch(apiUrl('/auth/verify-code'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code }),
  });
  return handle(res);
}

/**
 * Fetch the current user from the JWT.
 * @param {string} token
 */
export async function fetchMe(token) {
  const res = await fetch(apiUrl('/auth/me'), {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handle(res);
}

/**
 * Logout (stateless — client discards token).
 */
export async function logoutAccount(token) {
  const res = await fetch(apiUrl('/auth/logout'), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  return handle(res);
}
