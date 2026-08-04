import nodemailer from 'nodemailer';
import 'dotenv/config';

let transporter = null;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getTransporter() {
  if (transporter) return transporter;

  // Prefer explicit SMTP_* variables, but fall back to EMAIL_* names if present
  const host = process.env.SMTP_HOST || process.env.EMAIL_HOST;
  const port = parseInt(process.env.SMTP_PORT || process.env.EMAIL_PORT || '587', 10);
  const user = process.env.SMTP_USER || process.env.EMAIL_USER;
  const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;

  // If no SMTP is configured, use a dummy/ethereal transport for dev
  if (!host || !user || !pass) {
    console.warn(
      '[emailService] No SMTP credentials found. Creating Ethereal test account…'
    );
    // Will be set up lazily below
    return null;
  }

  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  return transporter;
}

async function ensureTransporter() {
  let t = getTransporter();
  if (t) return t;

  // Fallback: create Ethereal test account (emails are viewable at ethereal.email)
  const testAccount = await nodemailer.createTestAccount();
  transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: { user: testAccount.user, pass: testAccount.pass },
  });
  console.warn(
    `[emailService] Using Ethereal email — preview URL will be logged for each message.`
  );
  return transporter;
}

/**
 * Send a 6-digit verification code to the given email address.
 * @param {string} email  Recipient address
 * @param {string} code   6-digit code
 * @param {string} [name] Optional recipient name
 * @returns {Promise<{messageId: string, previewURL: string|null}>}
 */
export async function sendVerificationCode({ email, code, name }) {
  const t = await ensureTransporter();
  const from = process.env.SMTP_FROM || 'noreply@aboveapparel.com';
  const safeName = name ? escapeHtml(name) : '';

  const info = await t.sendMail({
    from: `"Above Apparel" <${from}>`,
    to: email,
    subject: 'Your verification code – Above Apparel',
    text: `Your Above Apparel verification code is: ${code}\n\nThis code expires in 10 minutes.\n\nIf you didn't request this, you can safely ignore this email.`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        </head>
        <body style="margin:0;padding:0;background:#F5F2EC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#F5F2EC;padding:40px 20px;">
            <tr>
              <td align="center">
                <table width="480" cellpadding="0" cellspacing="0" style="max-width:480px;width:100%;">
                  <!-- Logo -->
                  <tr>
                    <td align="center" style="padding-bottom:28px;">
                      <span style="font-size:24px;font-weight:900;letter-spacing:4px;color:#2C2C2C;">ABOVE</span>
                      <span style="font-size:24px;font-weight:300;letter-spacing:4px;color:#B89F7A;">APPAREL</span>
                    </td>
                  </tr>
                  <!-- Card -->
                  <tr>
                    <td style="background:#ffffff;border-radius:24px;padding:40px 36px;text-align:center;">
                      <h1 style="margin:0 0 8px;font-size:22px;font-weight:800;color:#2C2C2C;letter-spacing:0.5px;">
                        Verify your email
                      </h1>
                      ${safeName ? `<p style="margin:0 0 16px;font-size:15px;color:#6B5B4B;">Hi ${safeName},</p>` : ''}
                      <p style="margin:0 0 24px;font-size:15px;color:#6B5B4B;line-height:1.5;">
                        Use the code below to sign in to your account.
                      </p>
                      <!-- Code -->
                      <div style="background:#F5F2EC;border-radius:16px;padding:24px 20px;margin-bottom:24px;letter-spacing:12px;font-size:42px;font-weight:900;color:#2C2C2C;">
                        ${code.split('').join(' ')}
                      </div>
                      <p style="margin:0 0 4px;font-size:13px;color:#6B5B4B;">
                        This code expires in <strong>10 minutes</strong>.
                      </p>
                      <p style="margin:0;font-size:13px;color:#6B5B4B;">
                        If you didn't request this, please ignore this email.
                      </p>
                    </td>
                  </tr>
                  <!-- Footer -->
                  <tr>
                    <td align="center" style="padding-top:24px;">
                      <p style="margin:0;font-size:11px;color:#B89F7A;">
                        Above Apparel &bull; Premium Streetwear
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `,
  });

  let previewURL = null;
  if (info.messageId) {
    previewURL = nodemailer.getTestMessageUrl(info);
  }

  if (previewURL) {
    console.log(`[emailService] Preview URL for ${email}: ${previewURL}`);
  }

  return { messageId: info.messageId, previewURL };
}
