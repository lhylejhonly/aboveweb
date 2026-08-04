import { randomInt } from 'crypto';
import { Router } from 'express';
import { sendVerificationCode } from '../emailService.js';
import { setCode, verifyCode } from '../verificationStore.js';

const router = Router();

/**
 * Generate a random 6-digit code.
 */
function generateCode() {
  return String(randomInt(100000, 1000000));
}

/**
 * POST /api/send-verification-code
 * Body: { email, name? }
 */
router.post('/send-verification-code', async (req, res) => {
  try {
    const { email, name } = req.body;

    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: 'Email is required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Generate code
    const code = generateCode();

    // Store it
    setCode({ email: normalizedEmail, code, name: name || null });

    // Send it
    await sendVerificationCode({ email: normalizedEmail, code, name });

    return res.json({ ok: true, message: 'Verification code sent.' });
  } catch (err) {
    console.error('[verification] Error sending code:', err);
    return res.status(500).json({ error: 'Failed to send verification code.' });
  }
});

/**
 * POST /api/verify-code
 * Body: { email, code }
 */
router.post('/verify-code', (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({ error: 'Email and code are required.' });
    }

    const result = verifyCode({ email: email.trim().toLowerCase(), code: code.trim() });

    if (!result.ok) {
      return res.status(400).json({ error: result.reason });
    }

    return res.json({ ok: true, message: 'Code verified successfully.' });
  } catch (err) {
    console.error('[verification] Error verifying code:', err);
    return res.status(500).json({ error: 'Verification failed.' });
  }
});

export default router;

