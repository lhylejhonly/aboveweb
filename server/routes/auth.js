import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { findUserByEmail, findUserById, createUser, updateUser } from '../authStore.js';
import { setCode, verifyCode } from '../verificationStore.js';
import { sendVerificationCode } from '../emailService.js';

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'above-apparel-dev-secret';
const JWT_EXPIRES_IN = '7d';

/** Generate a signed JWT for a user. */
function signToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

/** Public user shape (no password hash). */
function publicUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

/**
 * POST /api/auth/register
 * Body: { email, password, firstName, lastName, phone? }
 * Creates the user locally, then sends a verification code via nodemailer.
 */
router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName = '', lastName = '', phone = '' } = req.body;

    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: 'Email is required.' });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = findUserByEmail(normalizedEmail);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();

    const user = createUser({
      email: normalizedEmail,
      passwordHash,
      fullName,
      phone: phone || '',
      role: 'customer',
    });

    // Send verification code
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setCode({ email: normalizedEmail, code, name: fullName });
    await sendVerificationCode({ email: normalizedEmail, code, name: fullName });

    return res.status(201).json({
      ok: true,
      message: 'Account created. A verification code has been sent to your email.',
      user: publicUser(user),
    });
  } catch (err) {
    console.error('[auth] Register error:', err);
    return res.status(500).json({ error: 'Failed to register. Please try again.' });
  }
});

/**
 * POST /api/auth/login
 * Body: { email, password }
 * Verifies credentials and sends a verification code via nodemailer.
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = findUserByEmail(normalizedEmail);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Send verification code
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setCode({ email: normalizedEmail, code, name: user.fullName });
    await sendVerificationCode({ email: normalizedEmail, code, name: user.fullName });

    return res.json({
      ok: true,
      message: 'A verification code has been sent to your email.',
      user: publicUser(user),
    });
  } catch (err) {
    console.error('[auth] Login error:', err);
    return res.status(500).json({ error: 'Failed to sign in. Please try again.' });
  }
});

/**
 * POST /api/auth/verify-code
 * Body: { email, code }
 * Verifies the nodemailer code and issues a JWT session token.
 */
router.post('/verify-code', (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({ error: 'Email and code are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const result = verifyCode({ email: normalizedEmail, code: code.trim() });

    if (!result.ok) {
      return res.status(400).json({ error: result.reason });
    }

    const user = findUserByEmail(normalizedEmail);
    if (!user) {
      return res.status(404).json({ error: 'Account not found.' });
    }

    const token = signToken(user);
    return res.json({ ok: true, token, user: publicUser(user) });
  } catch (err) {
    console.error('[auth] Verify code error:', err);
    return res.status(500).json({ error: 'Verification failed.' });
  }
});

/**
 * GET /api/auth/me
 * Auth: Bearer token
 * Returns the current user from the JWT.
 */
router.get('/me', (req, res) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: 'Not authenticated.' });
    }

    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRET);
    } catch {
      return res.status(401).json({ error: 'Invalid or expired session.' });
    }

    const user = findUserById(payload.sub);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    return res.json({ user: publicUser(user) });
  } catch (err) {
    console.error('[auth] Me error:', err);
    return res.status(500).json({ error: 'Failed to load user.' });
  }
});

/**
 * POST /api/auth/logout
 * Auth: Bearer token
 * Stateless logout — client discards the token.
 */
router.post('/logout', (req, res) => {
  return res.json({ ok: true, message: 'Signed out.' });
});

export default router;
