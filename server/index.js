import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import verificationRoutes from './routes/verification.js';
import authRoutes from './routes/auth.js';

dotenv.config({
  path: process.env.NODE_ENV === 'production' ? '.env.production' : '.env',
});

const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);
const isProduction = process.env.NODE_ENV === 'production';
const requiredProductionEnv = [
  'CLIENT_ORIGIN',
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASS',
  'SMTP_FROM',
  'VITE_SUPABASE_URL',
  'VITE_SUPABASE_ANON_KEY',
];
const missingProductionEnv = requiredProductionEnv.filter((name) => !process.env[name]?.trim());

if (isProduction && missingProductionEnv.length > 0) {
  throw new Error(`Missing required production environment variables: ${missingProductionEnv.join(', ')}`);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDirectory = path.resolve(__dirname, '../dist');
const hasStaticAssets = fs.existsSync(distDirectory);

// ── Middleware ────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

if (isProduction && hasStaticAssets) {
  app.use(express.static(distDirectory));
}

// ── Health check ─────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// ── Routes ───────────────────────────────────────────────────────────────
app.use('/api', verificationRoutes);
app.use('/api/auth', authRoutes);

if (isProduction && hasStaticAssets) {
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(distDirectory, 'index.html'));
  });
}

// ── Start ────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n  ✦ Above Apparel API server running on http://localhost:${PORT}\n`);
  if (isProduction) {
    console.log(`  ✦ Serving production static assets from ${distDirectory}`);
  }
});

