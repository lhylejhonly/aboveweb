import { supabase } from '../lib/supabaseClient';

const TOKEN_KEY = 'above_auth_token';
const REMEMBER_KEY = 'above_remember';

function readStoredToken() {
  const remembered = localStorage.getItem(REMEMBER_KEY) !== 'false';
  const storage = remembered ? localStorage : sessionStorage;
  return storage.getItem(TOKEN_KEY);
}

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() || import.meta.env.BASE_URL?.trim();

function normalizeApiBaseUrl(baseUrl) {
  if (!baseUrl || baseUrl === '/') return '/api';
  const normalized = baseUrl.replace(/\/+$/, '');
  return normalized.endsWith('/api') ? normalized : `${normalized}/api`;
}

// A relative default keeps the client deployable behind the same reverse proxy as
// the Express app. If the frontend is deployed under a subpath, VITE_API_BASE_URL
// can be omitted and the app will resolve /<base>/api automatically.
export const API_BASE_URL = normalizeApiBaseUrl(configuredBaseUrl);

export class ApiError extends Error {
  constructor(message, { status = 0, body = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

function browserStorage() {
  return typeof window === 'undefined' ? null : window.localStorage;
}

/**
 * The shipping API has its own JWT, so the storefront can keep using Supabase
 * authentication during a gradual migration. Guests intentionally return null.
 */
export async function getApiAccessToken() {
  const storedToken = browserStorage()?.getItem('shipping_access_token');
  if (storedToken) return storedToken;

  // Prefer the custom JWT from the nodemailer auth flow.
  const authToken = readStoredToken();
  if (authToken) return authToken;

  if (!supabase) return null;

  // Fallback to Supabase session for backward compatibility.
  try {
    const { data } = await supabase.auth.getSession();
    return data?.session?.access_token ?? null;
  } catch {
    return null;
  }
}

export function apiUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

async function parseResponse(response) {
  const contentType = response.headers.get('content-type') ?? '';

  if (contentType.includes('application/json')) {
    return response.json().catch(() => null);
  }

  const text = await response.text().catch(() => '');
  return text || null;
}

function messageFromPayload(payload, fallback) {
  if (typeof payload === 'string' && payload.trim()) return payload;
  if (payload && typeof payload === 'object') {
    return payload.message ?? payload.error ?? payload.details?.message ?? fallback;
  }
  return fallback;
}

/**
 * JSON API wrapper with consistent error objects and automatic bearer tokens.
 * `auth: false` is used only for public endpoints such as guest checkout.
 */
export async function apiRequest(path, {
  method = 'GET',
  body,
  headers = {},
  auth = true,
  signal,
} = {}) {
  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  if (body !== undefined) requestHeaders['Content-Type'] = 'application/json';

  if (auth) {
    const token = await getApiAccessToken();
    if (token) requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(apiUrl(path), {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new ApiError('Unable to reach the shipping service. Please try again.', { body: error });
  }

  const payload = await parseResponse(response);

  if (!response.ok) {
    throw new ApiError(
      messageFromPayload(payload, `Request failed (${response.status})`),
      { status: response.status, body: payload },
    );
  }

  return payload;
}

export function unwrapApiData(payload) {
  if (!payload || typeof payload !== 'object') return payload;
  return payload.data ?? payload;
}

