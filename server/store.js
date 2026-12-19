import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createSeedData } from './seedData.js';
import { MongoPortfolioStore } from './mongoStore.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..');
export const DATA_DIR = path.join(ROOT_DIR, 'data');
export const UPLOADS_DIR = path.join(ROOT_DIR, 'uploads');
const PORTFOLIO_FILE = path.join(DATA_DIR, 'portfolio.json');
const AUTH_FILE = path.join(DATA_DIR, 'auth.json');

// Load .env if present (Node 20.12+ native helper)
try {
  process.loadEnvFile?.(path.join(ROOT_DIR, '.env'));
} catch {
  // .env is optional
}

let mongoStore = null;
let storageWarning = '';

function redactUri(uri) {
  if (!uri) return '';
  return uri.replace(/\/\/([^:@]+):([^@]+)@/, '//$1:***@');
}

export async function ensureDirs() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

async function atomicWriteJson(filePath, data) {
  await ensureDirs();
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmpPath, filePath);
}

async function readLocalPortfolioOrNull() {
  try {
    const raw = await fs.readFile(PORTFOLIO_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function readLocalAuthOrNull() {
  try {
    const raw = await fs.readFile(AUTH_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasswordHash(password, salt, expectedHash) {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function buildInitialAuthConfig() {
  const defaultPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const { salt, hash } = hashPassword(defaultPassword);
  return {
    secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
    salt,
    hash,
    isDefaultPassword: !process.env.ADMIN_PASSWORD,
  };
}

async function migrateLocalUploadsToMongo(store) {
  try {
    const entries = await fs.readdir(UPLOADS_DIR, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const buf = await fs.readFile(path.join(UPLOADS_DIR, entry.name));
      const ext = path.extname(entry.name).toLowerCase();
      const mimeMap = {
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.webp': 'image/webp',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml',
        '.pdf': 'application/pdf',
      };
      await store.saveMediaFile({
        filename: entry.name,
        buffer: buf,
        mimetype: mimeMap[ext] || 'application/octet-stream',
        originalName: entry.name,
      });
    }
  } catch {
    // uploads dir may not exist yet
  }
}

export async function initStorage() {
  await ensureDirs();
  storageWarning = '';

  const useJsonOnly = process.env.PORTFOLIO_STORAGE === 'json';
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/portfolio_cms';
  const requireMongo = process.env.REQUIRE_MONGODB === 'true';

  if (!useJsonOnly) {
    const candidate = new MongoPortfolioStore(uri);
    try {
      await candidate.connect();
      mongoStore = candidate;

      const alreadySeeded = await mongoStore.hasSeededPortfolio();
      if (!alreadySeeded) {
        const localPortfolio = await readLocalPortfolioOrNull();
        await mongoStore.writePortfolio(localPortfolio || createSeedData());
        await migrateLocalUploadsToMongo(mongoStore);
      }

      const existingAuth = await mongoStore.readAuthConfig();
      if (!existingAuth) {
        const localAuth = await readLocalAuthOrNull();
        await mongoStore.writeAuthConfig(localAuth || buildInitialAuthConfig());
      }

      console.log(`Storage: MongoDB connected (${redactUri(uri)})`);
      return getStorageStatus();
    } catch (err) {
      await candidate.close().catch(() => {});
      mongoStore = null;
      if (requireMongo) {
        throw new Error(`MongoDB connection failed (${redactUri(uri)}): ${err.message}`);
      }
      storageWarning = `MongoDB unavailable (${err.message}). Using local JSON fallback in data/.`;
      console.warn(storageWarning);
    }
  }

  await readPortfolio();
  await readAuthConfig();
  return getStorageStatus();
}

export async function closeStorage() {
  if (mongoStore) {
    await mongoStore.close();
    mongoStore = null;
  }
}

export async function getStorageStatus() {
  if (mongoStore) {
    const stats = await mongoStore.getStats();
    return {
      ...stats,
      uri: redactUri(mongoStore.uri),
      warning: '',
    };
  }
  const local = await readPortfolio();
  const media = await listMediaFiles();
  return {
    mode: 'json',
    dbName: 'data/portfolio.json',
    uri: redactUri(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/portfolio_cms'),
    warning: storageWarning || 'Running in local JSON storage mode.',
    collections: {
      works: (local.works || []).length,
      graphics: (local.graphics || []).length,
      research: (local.research || []).length,
      mediaFiles: media.length,
    },
  };
}

export async function readPortfolio() {
  if (mongoStore) {
    return mongoStore.readPortfolio();
  }
  await ensureDirs();
  const local = await readLocalPortfolioOrNull();
  if (local) return local;
  const seed = createSeedData();
  await atomicWriteJson(PORTFOLIO_FILE, seed);
  return seed;
}

export async function writePortfolio(nextData) {
  if (mongoStore) {
    return mongoStore.writePortfolio(nextData);
  }
  await atomicWriteJson(PORTFOLIO_FILE, nextData);
  return nextData;
}

export async function resetPortfolio() {
  const seed = createSeedData();
  if (mongoStore) {
    return mongoStore.writePortfolio(seed);
  }
  await atomicWriteJson(PORTFOLIO_FILE, seed);
  return seed;
}

export async function readAuthConfig() {
  if (mongoStore) {
    const existing = await mongoStore.readAuthConfig();
    if (existing) return existing;
    return mongoStore.writeAuthConfig(buildInitialAuthConfig());
  }
  await ensureDirs();
  const local = await readLocalAuthOrNull();
  if (local) return local;
  const config = buildInitialAuthConfig();
  await atomicWriteJson(AUTH_FILE, config);
  return config;
}

export async function verifyAdminPassword(password) {
  if (typeof password !== 'string' || !password) return false;
  const auth = await readAuthConfig();
  return verifyPasswordHash(password, auth.salt, auth.hash);
}

export async function updateAdminPassword(newPassword) {
  const auth = await readAuthConfig();
  const { salt, hash } = hashPassword(newPassword);
  const next = {
    ...auth,
    salt,
    hash,
    isDefaultPassword: false,
  };
  if (mongoStore) {
    return mongoStore.writeAuthConfig(next);
  }
  await atomicWriteJson(AUTH_FILE, next);
  return next;
}

export async function createSessionToken() {
  const auth = await readAuthConfig();
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', auth.secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export async function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const auth = await readAuthConfig();
  const expectedSig = crypto.createHmac('sha256', auth.secret).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export async function saveMediaFile({ filename, buffer, mimetype, originalName }) {
  if (mongoStore) {
    return mongoStore.saveMediaFile({ filename, buffer, mimetype, originalName });
  }
  await ensureDirs();
  await fs.writeFile(path.join(UPLOADS_DIR, filename), buffer);
  return {
    url: `/uploads/${filename}`,
    filename,
    originalName: originalName || filename,
    size: buffer.length,
    mimetype: mimetype || 'application/octet-stream',
  };
}

export async function listMediaFiles() {
  if (mongoStore) {
    return mongoStore.listMediaFiles();
  }
  await ensureDirs();
  const entries = await fs.readdir(UPLOADS_DIR, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const stat = await fs.stat(path.join(UPLOADS_DIR, entry.name));
    files.push({
      filename: entry.name,
      url: `/uploads/${entry.name}`,
      size: stat.size,
      updatedAt: stat.mtime.toISOString(),
    });
  }
  files.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return files;
}

export async function openMediaDownload(filename) {
  if (mongoStore) {
    return mongoStore.openMediaDownload(filename);
  }
  return null;
}

export async function deleteMediaFile(filename) {
  const safeName = path.basename(filename);
  if (mongoStore) {
    return mongoStore.deleteMediaFile(safeName);
  }
  try {
    await fs.unlink(path.join(UPLOADS_DIR, safeName));
    return true;
  } catch {
    return false;
  }
}
