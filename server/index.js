import express from 'express';
import multer from 'multer';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  ROOT_DIR,
  UPLOADS_DIR,
  initStorage,
  closeStorage,
  getStorageStatus,
  readPortfolio,
  writePortfolio,
  resetPortfolio,
  readAuthConfig,
  verifyAdminPassword,
  updateAdminPassword,
  createSessionToken,
  verifySessionToken,
  saveMediaFile,
  listMediaFiles,
  openMediaDownload,
  deleteMediaFile,
} from './store.js';
import { THEME_PRESETS } from './seedData.js';

const PORT = Number(process.env.PORT || 3001);
const SESSION_COOKIE = 'pf_admin_session';

const ALLOWED_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.pdf']);

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const result = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const key = part.slice(0, idx).trim();
      const val = part.slice(idx + 1).trim();
      result[key] = decodeURIComponent(val);
    }
  }
  return result;
}

async function isAuthenticated(req) {
  const cookies = parseCookies(req);
  return verifySessionToken(cookies[SESSION_COOKIE]);
}

async function requireAdmin(req, res, next) {
  const authed = await isAuthenticated(req);
  if (!authed) {
    return res.status(401).json({ error: 'Unauthorized. Please log in to the admin panel.' });
  }
  return next();
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXTS.has(ext)) {
      return cb(new Error(`Unsupported file type (${ext}). Allowed: png, jpg, jpeg, webp, gif, svg, pdf`));
    }
    return cb(null, true);
  },
});

function buildSafeFilename(originalName) {
  const ext = path.extname(originalName || '').toLowerCase();
  const base =
    path
      .basename(originalName || 'file', ext)
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'asset';
  const suffix = crypto.randomBytes(4).toString('hex');
  return `${Date.now()}-${base}-${suffix}${ext}`;
}

export async function startServer(port = PORT) {
  await initStorage();

  const app = express();
  app.use(express.json({ limit: '5mb' }));

  // Serve uploaded files from MongoDB GridFS (or fall back to local uploads/)
  app.get('/uploads/:filename', async (req, res, next) => {
    try {
      const safeName = path.basename(req.params.filename);
      const gridFile = await openMediaDownload(safeName);
      if (gridFile) {
        res.setHeader('Content-Type', gridFile.contentType);
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        gridFile.stream.on('error', () => res.status(404).end());
        return gridFile.stream.pipe(res);
      }
      return next();
    } catch (err) {
      return next(err);
    }
  });
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Public + Admin Portfolio Data
  app.get('/api/portfolio', async (req, res) => {
    try {
      const data = await readPortfolio();
      const authed = await isAuthenticated(req);
      const includeDrafts = authed && req.query.includeDrafts === '1';

      const payload = {
        ...data,
        works: includeDrafts ? data.works : (data.works || []).filter((w) => w.published !== false),
        research: includeDrafts ? data.research : (data.research || []).filter((r) => r.published !== false),
        themePresets: THEME_PRESETS,
      };
      res.json(payload);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Storage status (MongoDB vs JSON fallback)
  app.get('/api/storage', requireAdmin, async (_req, res) => {
    try {
      const status = await getStorageStatus();
      res.json(status);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Auth status
  app.get('/api/auth/me', async (req, res) => {
    const authed = await isAuthenticated(req);
    const auth = await readAuthConfig();
    res.json({
      authenticated: authed,
      isDefaultPassword: Boolean(auth.isDefaultPassword),
    });
  });

  app.post('/api/auth/login', async (req, res) => {
    const { password } = req.body || {};
    const valid = await verifyAdminPassword(password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid admin password.' });
    }
    const token = await createSessionToken();
    res.cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 1000 * 60 * 60 * 24 * 7,
    });
    const auth = await readAuthConfig();
    return res.json({
      ok: true,
      isDefaultPassword: Boolean(auth.isDefaultPassword),
    });
  });

  app.post('/api/auth/logout', (_req, res) => {
    res.clearCookie(SESSION_COOKIE, { path: '/' });
    res.json({ ok: true });
  });

  app.post('/api/auth/password', requireAdmin, async (req, res) => {
    const { currentPassword, newPassword } = req.body || {};
    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }
    const valid = await verifyAdminPassword(currentPassword);
    if (!valid) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    await updateAdminPassword(newPassword);
    return res.json({ ok: true });
  });

  // Save full or partial portfolio
  app.put('/api/portfolio', requireAdmin, async (req, res) => {
    try {
      const current = await readPortfolio();
      const body = req.body || {};
      const next = {
        profile: body.profile ?? current.profile,
        home: body.home ?? current.home,
        about: body.about ?? current.about,
        works: body.works ?? current.works,
        graphics: body.graphics ?? current.graphics,
        research: body.research ?? current.research,
        researchStats: body.researchStats ?? current.researchStats,
      };
      const saved = await writePortfolio(next);
      res.json({ ...saved, themePresets: THEME_PRESETS });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/portfolio/reset', requireAdmin, async (_req, res) => {
    const data = await resetPortfolio();
    res.json({ ...data, themePresets: THEME_PRESETS });
  });

  app.post('/api/portfolio/import', requireAdmin, async (req, res) => {
    try {
      const body = req.body;
      if (!body || typeof body !== 'object' || !body.profile || !Array.isArray(body.works)) {
        return res.status(400).json({ error: 'Invalid portfolio JSON structure.' });
      }
      const { themePresets: _ignore, ...clean } = body;
      const saved = await writePortfolio(clean);
      return res.json({ ...saved, themePresets: THEME_PRESETS });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  });

  // Media upload -> GridFS (MongoDB) or local disk fallback
  app.post('/api/upload', requireAdmin, (req, res) => {
    upload.single('file')(req, res, async (err) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      if (!req.file) {
        return res.status(400).json({ error: 'No file received.' });
      }
      try {
        const filename = buildSafeFilename(req.file.originalname);
        const saved = await saveMediaFile({
          filename,
          buffer: req.file.buffer,
          mimetype: req.file.mimetype,
          originalName: req.file.originalname,
        });
        return res.json(saved);
      } catch (uploadErr) {
        return res.status(500).json({ error: uploadErr.message });
      }
    });
  });

  app.get('/api/media', requireAdmin, async (_req, res) => {
    try {
      const files = await listMediaFiles();
      res.json({ files });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/media/:filename', requireAdmin, async (req, res) => {
    const deleted = await deleteMediaFile(req.params.filename);
    if (!deleted) {
      return res.status(404).json({ error: 'File not found.' });
    }
    return res.json({ ok: true });
  });

  // Production static bundle
  const distDir = path.join(ROOT_DIR, 'dist');
  try {
    await fs.access(distDir);
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } catch {
    // In dev mode Vite handles the frontend on port 5173
  }

  return new Promise((resolve) => {
    const server = app.listen(port, () => {
      console.log(`Portfolio CMS API running on http://localhost:${port}`);
      const originalClose = server.close.bind(server);
      server.close = (cb) => {
        originalClose(async (err) => {
          await closeStorage().catch(() => {});
          cb?.(err);
        });
      };
      resolve(server);
    });
  });
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  startServer();
}
