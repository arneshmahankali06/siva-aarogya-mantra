const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const {
  CREATOR_PROFILE,
  SEED_THUMBNAILS,
  SEED_VIDEOS,
  buildThumbnailSvg,
} = require('./seedData');

const SCHEMA_VERSION = 'siva-aarogyamantra-v2';

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const VIDEOS_DIR = path.join(UPLOADS_DIR, 'videos');
const THUMBNAILS_DIR = path.join(UPLOADS_DIR, 'thumbnails');

const DEFAULT_ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'siva@sivagandhamsetty.com';
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

let store = null;

function ensureDirectories() {
  for (const dir of [DATA_DIR, UPLOADS_DIR, VIDEOS_DIR, THUMBNAILS_DIR]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}

function copySeedVideoIfNeeded(srcRelative, destFilename) {
  const srcPath = path.join(ROOT_DIR, srcRelative);
  const destPath = path.join(VIDEOS_DIR, destFilename);
  if (!fs.existsSync(srcPath)) {
    if (fs.existsSync(destPath)) {
      return true;
    }
    console.warn(`[Seed] Source video not found: ${srcPath}`);
    return false;
  }
  const srcStat = fs.statSync(srcPath);
  if (fs.existsSync(destPath)) {
    const destStat = fs.statSync(destPath);
    if (destStat.size === srcStat.size) {
      return true;
    }
  }
  fs.copyFileSync(srcPath, destPath);
  return true;
}

function seedMediaAssets() {
  ensureDirectories();
  copySeedVideoIfNeeded('1204 (1)(2).mp4', 'seed-demo-clip.mp4');
  copySeedVideoIfNeeded('1206.mp4', 'seed-full-clip.mp4');

  for (const thumb of SEED_THUMBNAILS) {
    const thumbPath = path.join(THUMBNAILS_DIR, thumb.filename);
    fs.writeFileSync(thumbPath, buildThumbnailSvg(thumb), 'utf8');
  }
}

function saveStore() {
  ensureDirectories();
  const payload = JSON.stringify(store, null, 2);
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, payload, 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function buildFreshStore() {
  return {
    schemaVersion: SCHEMA_VERSION,
    creator: CREATOR_PROFILE,
    admins: [
      {
        id: 'admin-1',
        name: 'Siva Gandhamsetty',
        email: DEFAULT_ADMIN_EMAIL.toLowerCase(),
        passwordHash: bcrypt.hashSync(DEFAULT_ADMIN_PASSWORD, 10),
        role: 'creator-admin',
        createdAt: new Date().toISOString(),
      },
    ],
    videos: SEED_VIDEOS.map((v) => ({ ...v })),
    purchases: [],
  };
}

function initStore() {
  seedMediaAssets();

  if (fs.existsSync(STORE_PATH)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
      if (parsed && parsed.schemaVersion === SCHEMA_VERSION && Array.isArray(parsed.videos)) {
        store = {
          schemaVersion: SCHEMA_VERSION,
          creator: CREATOR_PROFILE,
          admins: Array.isArray(parsed.admins) && parsed.admins.length > 0
            ? parsed.admins
            : buildFreshStore().admins,
          videos: parsed.videos,
          purchases: Array.isArray(parsed.purchases) ? parsed.purchases : [],
        };
        saveStore();
        return store;
      }
      console.log('[Store] Replacing legacy store schema with Weight Loss Series seed store.');
    } catch (err) {
      console.warn('[Store] Failed to parse store.json, re-seeding:', err.message);
    }
  }

  store = buildFreshStore();
  saveStore();
  return store;
}

function getStore() {
  if (!store) {
    initStore();
  }
  return store;
}

function getCreatorProfile() {
  return getStore().creator || CREATOR_PROFILE;
}

function findAdminByEmail(email) {
  const target = String(email || '').trim().toLowerCase();
  if (!target) return null;
  return getStore().admins.find((a) => String(a.email).toLowerCase() === target) || null;
}

function getVideos() {
  return [...getStore().videos];
}

function getVideoById(id) {
  return getStore().videos.find((v) => v.id === id) || null;
}

function createVideo({
  heading,
  description,
  category,
  seriesTag,
  durationLabel,
  isPaid,
  price,
  demoFilename,
  mainFilename,
  thumbnailFilename,
}) {
  const s = getStore();
  const paid = Boolean(isPaid);
  const numericPrice = paid ? Math.max(0, Number(price || 0)) : 0;
  const resolvedCategory = String(category || seriesTag || 'Knee Pain').trim();
  const video = {
    id: `vid-${crypto.randomBytes(4).toString('hex')}`,
    heading: String(heading).trim(),
    description: String(description || '').trim(),
    category: resolvedCategory,
    seriesTag: String(seriesTag || resolvedCategory).trim(),
    durationLabel: String(durationLabel || '01:00').trim(),
    isPaid: paid,
    price: numericPrice,
    demoFilename: demoFilename || null,
    mainFilename,
    thumbnailFilename: thumbnailFilename || null,
    createdAt: new Date().toISOString(),
  };
  s.videos.unshift(video);
  saveStore();
  return video;
}

function updateVideo(id, updates) {
  const s = getStore();
  const idx = s.videos.findIndex((v) => v.id === id);
  if (idx === -1) return null;

  const existing = s.videos[idx];
  const nextIsPaid =
    updates.isPaid !== undefined ? Boolean(updates.isPaid) : existing.isPaid;

  let nextPrice = existing.price;
  if (!nextIsPaid) {
    nextPrice = 0;
  } else if (updates.price !== undefined) {
    nextPrice = Math.max(0, Number(updates.price));
  }

  const nextCategory =
    updates.category !== undefined
      ? String(updates.category).trim()
      : updates.seriesTag !== undefined
      ? String(updates.seriesTag).trim()
      : existing.category || existing.seriesTag || 'Knee Pain';

  const updated = {
    ...existing,
    heading:
      updates.heading !== undefined
        ? String(updates.heading).trim()
        : existing.heading,
    description:
      updates.description !== undefined
        ? String(updates.description).trim()
        : existing.description,
    category: nextCategory,
    seriesTag:
      updates.seriesTag !== undefined
        ? String(updates.seriesTag).trim()
        : nextCategory,
    durationLabel:
      updates.durationLabel !== undefined
        ? String(updates.durationLabel).trim()
        : existing.durationLabel,
    isPaid: nextIsPaid,
    price: nextPrice,
    updatedAt: new Date().toISOString(),
  };

  s.videos[idx] = updated;
  saveStore();
  return updated;
}

function removeUnreferencedFile(dir, filename, remainingVideos, fieldNames) {
  if (!filename) return;
  const stillReferenced = remainingVideos.some((v) =>
    fieldNames.some((field) => v[field] === filename)
  );
  if (stillReferenced) return;

  const fullPath = path.join(dir, path.basename(filename));
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch (err) {
      console.warn(`[Store] Could not delete file ${fullPath}:`, err.message);
    }
  }
}

function deleteVideo(id) {
  const s = getStore();
  const idx = s.videos.findIndex((v) => v.id === id);
  if (idx === -1) return null;

  const [removed] = s.videos.splice(idx, 1);
  saveStore();

  removeUnreferencedFile(VIDEOS_DIR, removed.demoFilename, s.videos, [
    'demoFilename',
    'mainFilename',
  ]);
  removeUnreferencedFile(VIDEOS_DIR, removed.mainFilename, s.videos, [
    'demoFilename',
    'mainFilename',
  ]);
  removeUnreferencedFile(THUMBNAILS_DIR, removed.thumbnailFilename, s.videos, [
    'thumbnailFilename',
  ]);

  return removed;
}

function getAllPurchases() {
  return [...getStore().purchases].sort(
    (a, b) => new Date(b.purchasedAt).getTime() - new Date(a.purchasedAt).getTime()
  );
}

function getPurchasesByViewer(viewerId) {
  const id = String(viewerId || '').trim();
  if (!id) return [];
  return getAllPurchases().filter((p) => p.viewerId === id);
}

function findPurchase(viewerId, videoId) {
  const vId = String(viewerId || '').trim();
  if (!vId || !videoId) return null;
  return (
    getStore().purchases.find((p) => p.viewerId === vId && p.videoId === videoId) ||
    null
  );
}

function hasPurchased(viewerId, videoId) {
  return Boolean(findPurchase(viewerId, videoId));
}

function getPurchaseCountForVideo(videoId) {
  return getStore().purchases.filter((p) => p.videoId === videoId).length;
}

function createPurchase({
  video,
  viewerId,
  payerName,
  payerEmail,
  paymentMethod,
}) {
  const s = getStore();
  const cleanViewerId = String(viewerId).trim();
  const existing = findPurchase(cleanViewerId, video.id);
  if (existing) {
    return { purchase: existing, created: false };
  }

  const purchase = {
    id: `pur-${crypto.randomBytes(5).toString('hex')}`,
    videoId: video.id,
    videoHeading: video.heading,
    viewerId: cleanViewerId,
    payerName: String(payerName || 'Guest Viewer').trim(),
    payerEmail: String(payerEmail || '').trim(),
    paymentMethod: String(paymentMethod || 'UPI').trim(),
    amountPaid: Number(video.price || 0),
    currency: 'INR',
    status: 'paid',
    transactionRef: `SIVA-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`,
    purchasedAt: new Date().toISOString(),
  };

  s.purchases.unshift(purchase);
  saveStore();
  return { purchase, created: true };
}

module.exports = {
  UPLOADS_DIR,
  VIDEOS_DIR,
  THUMBNAILS_DIR,
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_PASSWORD,
  initStore,
  getCreatorProfile,
  findAdminByEmail,
  getVideos,
  getVideoById,
  createVideo,
  updateVideo,
  deleteVideo,
  getAllPurchases,
  getPurchasesByViewer,
  findPurchase,
  hasPurchased,
  getPurchaseCountForVideo,
  createPurchase,
};
