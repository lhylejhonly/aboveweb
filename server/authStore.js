import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

/** Load users from the JSON file. Returns a Map of id -> user. */
function loadUsers() {
  if (!fs.existsSync(USERS_FILE)) return new Map();
  try {
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    const arr = JSON.parse(raw);
    return new Map(arr.map((u) => [u.id, u]));
  } catch (err) {
    console.error('[authStore] Failed to read users file:', err);
    return new Map();
  }
}

/** Persist the users map to the JSON file. */
function saveUsers(users) {
  const arr = Array.from(users.values());
  fs.writeFileSync(USERS_FILE, JSON.stringify(arr, null, 2), 'utf8');
}

/**
 * Find a user by email (case-insensitive).
 * @param {string} email
 * @returns {object|undefined}
 */
export function findUserByEmail(email) {
  const users = loadUsers();
  const normalized = String(email || '').trim().toLowerCase();
  for (const user of users.values()) {
    if (user.email.toLowerCase() === normalized) return user;
  }
  return undefined;
}

/**
 * Find a user by ID.
 * @param {string} id
 * @returns {object|undefined}
 */
export function findUserById(id) {
  const users = loadUsers();
  return users.get(id);
}

/**
 * Create a new user.
 * @param {{ email: string, passwordHash: string, fullName?: string, phone?: string, role?: string }} params
 * @returns {object} The created user (without passwordHash).
 */
export function createUser({ email, passwordHash, fullName = '', phone = '', role = 'customer' }) {
  const users = loadUsers();
  const normalizedEmail = String(email || '').trim().toLowerCase();

  // Enforce unique email
  for (const user of users.values()) {
    if (user.email.toLowerCase() === normalizedEmail) {
      throw new Error('An account with this email already exists.');
    }
  }

  const user = {
    id: randomUUID(),
    email: normalizedEmail,
    passwordHash,
    fullName: fullName || '',
    phone: phone || '',
    role,
    createdAt: new Date().toISOString(),
  };

  users.set(user.id, user);
  saveUsers(users);
  return { ...user };
}

/**
 * Update user fields.
 * @param {string} id
 * @param {object} updates
 * @returns {object|undefined} The updated user (without passwordHash), or undefined if not found.
 */
export function updateUser(id, updates) {
  const users = loadUsers();
  const user = users.get(id);
  if (!user) return undefined;

  const allowed = ['fullName', 'phone', 'role', 'passwordHash'];
  for (const key of allowed) {
    if (updates[key] !== undefined) {
      user[key] = updates[key];
    }
  }

  users.set(id, user);
  saveUsers(users);

  const { passwordHash, ...safe } = user;
  return safe;
}

/**
 * List all users (without password hashes).
 * @returns {object[]}
 */
export function listUsers() {
  const users = loadUsers();
  return Array.from(users.values()).map(({ passwordHash, ...safe }) => safe);
}

/**
 * Delete a user.
 * @param {string} id
 * @returns {boolean} True if a user was removed.
 */
export function deleteUser(id) {
  const users = loadUsers();
  const deleted = users.delete(id);
  if (deleted) saveUsers(users);
  return deleted;
}
