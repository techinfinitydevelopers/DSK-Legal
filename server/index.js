import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { home } from './data/home.js';
import { menu } from './data/menu.js';
import { testimonialsAll } from './data/testimonials.js';
import { awardsByPractice } from './data/awards.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5001;
// The CMS needs a writable disk, so it is off on Vercel (read-only serverless); the site then serves its built-in content.
const CMS = !process.env.VERCEL;
const dist = path.resolve(__dirname, '../client/dist');

app.set('trust proxy', 1);
app.use(cors());
// admin + form routes carry their own (larger) body limits
const small = express.json({ limit: '100kb' });
app.use((req, res, next) => (/^\/api\/(admin|forms)\b/.test(req.path) ? next() : small(req, res, next)));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/home', async (_req, res) => {
  const out = { ...home, menu, testimonialsAll, awardsByPractice };
  if (CMS) { const { getSettings } = await import('./cms/settings.js'); const st = getSettings(); if (st.contactEmail) out.email = st.contactEmail; const { footerForSite } = await import('./cms/footer.js'); const ft = footerForSite(); if (ft) out.footer = { ...out.footer, ...ft }; const { applyHomeTexts } = await import('./cms/texts.js'); Object.assign(out, applyHomeTexts(out)); }
  res.json(out);
});

// Fee payment: returns the hosted checkout URL. Set PAYMENT_CHECKOUT_URL (gateway payment page/link) to enable; amount, ref and email are appended as query parameters.
app.post('/api/payments/checkout', (req, res) => {
  const amount = Math.round(Number(req.body?.amount));
  if (!(amount >= 1 && amount <= 10000000)) return res.status(400).json({ error: 'Enter a valid amount in INR.' });
  const base = process.env.PAYMENT_CHECKOUT_URL;
  if (!base) return res.status(503).json({ error: 'Online payment is being set up and is not yet available.' });
  const u = new URL(base);
  u.searchParams.set('amount', String(amount));
  const ref = String(req.body?.ref || '').slice(0, 40); if (ref) u.searchParams.set('ref', ref);
  const email = String(req.body?.email || '').slice(0, 120); if (email) u.searchParams.set('email', email);
  res.json({ url: u.toString() });
});

if (CMS) {
  const { mountCms } = await import('./cms/mount.js');
  await mountCms(app, dist);
} else {
  app.post('/api/subscribe', (req, res) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(req.body?.email || '').trim()) ? res.json({ ok: true }) : res.status(400).json({ error: 'Valid email required' })));
  if (fs.existsSync(dist)) {
    app.use(express.static(dist));
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }
}

// On Vercel the app is exported and run as a serverless function (see /api/index.js).
if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log(`DSK Legal server on http://localhost:${PORT}`));
}

export default app;
