/**
 * In-memory store for verification codes.
 * Codes expire after 10 minutes.
 * A cleanup interval runs every 60 seconds to purge expired entries.
 */

const TTL_MS = 10 * 60 * 1000; // 10 minutes
const CLEANUP_INTERVAL_MS = 60 * 1000; // 1 minute

const store = new Map(); // email -> { code, expiresAt, name?, attempts }

let cleanupTimer = null;

function startCleanup() {
  if (cleanupTimer) return;
  cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [email, entry] of store) {
      if (entry.expiresAt <= now) {
        store.delete(email);
      }
    }
    // Stop timer if store is empty
    if (store.size === 0) {
      clearInterval(cleanupTimer);
      cleanupTimer = null;
    }
  }, CLEANUP_INTERVAL_MS);
}

/**
 * Store a verification code for an email.
 * @param {string} email
 * @param {string} code  6-digit code
 * @param {string} [name]
 */
export function setCode({ email, code, name }) {
  store.set(email.toLowerCase(), {
    code,
    name: name || null,
    expiresAt: Date.now() + TTL_MS,
    attempts: 0,
  });
  startCleanup();
}

/**
 * Retrieve stored entry for an email (or null if expired / not found).
 * @param {string} email
 * @returns {{ code: string, name: string|null, expiresAt: number, attempts: number } | null}
 */
export function getEntry(email) {
  const entry = store.get(email.toLowerCase());
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    store.delete(email.toLowerCase());
    return null;
  }
  return entry;
}

/**
 * Verify a code for an email. Returns true if valid, false otherwise.
 * Tracks attempts — after 5 failed attempts the code is invalidated.
 * @param {string} email
 * @param {string} code
 * @returns {{ ok: boolean, reason?: string }}
 */
export function verifyCode({ email, code }) {
  const entry = getEntry(email);
  if (!entry) {
    return { ok: false, reason: 'Code expired or not found. Request a new one.' };
  }

  entry.attempts += 1;

  if (entry.attempts > 5) {
    store.delete(email.toLowerCase());
    return { ok: false, reason: 'Too many failed attempts. Request a new code.' };
  }

  if (entry.code !== code.trim()) {
    return { ok: false, reason: 'Invalid code. Please try again.' };
  }

  // Success — remove the code so it can't be reused
  store.delete(email.toLowerCase());
  return { ok: true };
}

/**
 * Remove a code (e.g., after successful verification).
 * @param {string} email
 */
export function removeCode(email) {
  store.delete(email.toLowerCase());
}

