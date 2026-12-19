import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createSeedData, SEED_MEDIA_ASSETS, THEME_PRESETS } from './seedData.js';
import { MongoPortfolioStore } from './mongoStore.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..');

try {
  process.loadEnvFile?.(path.join(ROOT_DIR, '.env'));
} catch {
  // .env is optional if env vars are provided directly
}

let mongoStore = null;

function redactUri(uri) {
  if (!uri) return '';
  return uri.replace(/\/\/([^:@]+):([^@]+)@/, '//$1:***@');
}

function getStore() {
  if (!mongoStore) {
    throw new Error('MongoDB storage is not initialized.');
  }
  return mongoStore;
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

async function seedGridFsAssets(store) {
  for (const asset of SEED_MEDIA_ASSETS) {
    const exists = await store.hasMediaFile(asset.filename);
    if (!exists) {
      await store.saveMediaFile({
        filename: asset.filename,
        buffer: Buffer.from(asset.content, 'utf8'),
        mimetype: 'image/svg+xml',
        originalName: asset.filename,
      });
    }
  }
}

export async function initStorage() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is required. Set it in .env or environment variables.');
  }

  const candidate = new MongoPortfolioStore(uri);
  await candidate.connect();
  mongoStore = candidate;

  const alreadySeeded = await mongoStore.hasSeededPortfolio();
  if (!alreadySeeded) {
    await seedGridFsAssets(mongoStore);
    await mongoStore.writePortfolio(createSeedData());
  } else {
    // Ensure themePresets & seed GridFS images exist if upgrading an older DB document
    const current = await mongoStore.readPortfolio();
    if (!current.themePresets || Object.keys(current.themePresets).length === 0) {
      await mongoStore.writePortfolio({ ...current, themePresets: THEME_PRESETS });
    }
  }

  const existingAuth = await mongoStore.readAuthConfig();
  if (!existingAuth) {
    await mongoStore.writeAuthConfig(buildInitialAuthConfig());
  }

  console.log(`Storage: MongoDB connected (${redactUri(uri)})`);
  return getStorageStatus();
}

export async function closeStorage() {
  if (mongoStore) {
    await mongoStore.close();
    mongoStore = null;
  }
}

export async function getStorageStatus() {
  const store = getStore();
  const stats = await store.getStats();
  return {
    ...stats,
    uri: redactUri(store.uri),
    warning: '',
  };
}

export async function readPortfolio() {
  return getStore().readPortfolio();
}

export async function writePortfolio(nextData) {
  return getStore().writePortfolio(nextData);
}

export async function resetPortfolio() {
  const store = getStore();
  await seedGridFsAssets(store);
  return store.writePortfolio(createSeedData());
}

export async function readAuthConfig() {
  const store = getStore();
  const existing = await store.readAuthConfig();
  if (existing) return existing;
  return store.writeAuthConfig(buildInitialAuthConfig());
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
  return getStore().writeAuthConfig(next);
}

export async function createSessionToken() {
  const auth = await readAuthConfig();
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7;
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

export async function saveMediaFile(fileObj) {
  return getStore().saveMediaFile(fileObj);
}

export async function listMediaFiles() {
  return getStore().listMediaFiles();
}

export async function openMediaDownload(filename) {
  return getStore().openMediaDownload(filename);
}

export async function deleteMediaFile(filename) {
  return getStore().deleteMediaFile(path.basename(filename));
}
