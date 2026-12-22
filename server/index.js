require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const store = require('./store');

const app = express();
const PORT = Number(process.env.PORT || 5000);
const JWT_SECRET =
  process.env.JWT_SECRET || 'siva-gandhamsetty-series-secret-2026';

store.initStore();

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/uploads/thumbnails', express.static(store.THUMBNAILS_DIR));

const VIDEO_EXTS = new Set(['.mp4', '.mov', '.webm', '.m4v', '.mkv']);
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg', '.gif']);

const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    if (file.fieldname === 'thumbnail') {
      cb(null, store.THUMBNAILS_DIR);
    } else {
      cb(null, store.VIDEOS_DIR);
    }
  },
  filename: (_req, file, cb) => {
    const fallbackExt = file.fieldname === 'thumbnail' ? '.jpg' : '.mp4';
    const ext =
      path.extname(file.originalname || fallbackExt).toLowerCase() || fallbackExt;
    const base = path
      .basename(file.originalname || file.fieldname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 40);
    const rand = crypto.randomBytes(3).toString('hex');
    cb(null, `${base || file.fieldname}-${Date.now()}-${rand}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 250 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (file.fieldname === 'thumbnail') {
      if (
        (file.mimetype && file.mimetype.startsWith('image/')) ||
        IMAGE_EXTS.has(ext)
      ) {
        return cb(null, true);
      }
      return cb(new Error('Thumbnail must be an image file.'));
    }
    if (file.fieldname === 'demoVideo' || file.fieldname === 'mainVideo') {
      if (
        (file.mimetype && file.mimetype.startsWith('video/')) ||
        VIDEO_EXTS.has(ext)
      ) {
        return cb(null, true);
      }
      return cb(new Error('Video files must be MP4, MOV, WebM, or M4V.'));
    }
    return cb(new Error(`Unexpected upload field: ${file.fieldname}`));
  },
});

const uploadVideoFields = upload.fields([
  { name: 'demoVideo', maxCount: 1 },
  { name: 'mainVideo', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 },
]);

function handleUploadMiddleware(req, res, next) {
  uploadVideoFields(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res
          .status(400)
          .json({ error: 'Uploaded file exceeds the 250 MB limit.' });
      }
      return res.status(400).json({ error: err.message });
    }
    return res.status(400).json({ error: err.message || 'File upload failed.' });
  });
}

function cleanupUploadedFiles(files) {
  if (!files) return;
  for (const fieldList of Object.values(files)) {
    for (const f of fieldList || []) {
      if (f.path && fs.existsSync(f.path)) {
        try {
          fs.unlinkSync(f.path);
        } catch {
          // ignore cleanup failure
        }
      }
    }
  }
}

function getViewerId(req) {
  const raw = req.query.viewerId || req.headers['x-viewer-id'] || '';
  return String(raw).trim();
}

function extractAdmin(req) {
  const header = req.headers.authorization || '';
  const bearerToken = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const queryToken = req.query.token ? String(req.query.token).trim() : '';
  const token = bearerToken || queryToken;
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

function requireAdmin(req, res, next) {
  const admin = extractAdmin(req);
  if (!admin) {
    return res.status(401).json({ error: 'Admin authentication required.' });
  }
  req.admin = admin;
  return next();
}

function getVideoMimeType(filename) {
  const ext = path.extname(filename || '').toLowerCase();
  if (ext === '.webm') return 'video/webm';
  if (ext === '.mov') return 'video/quicktime';
  if (ext === '.mkv') return 'video/x-matroska';
  return 'video/mp4';
}

function formatDurationSeconds(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '01:00';
  const rounded = Math.round(totalSeconds);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function extractMp4DurationLabel(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const stat = fs.fstatSync(fd);
    const size = stat.size;
    let offset = 0;

    const findBox = (start, end, targetName) => {
      let pos = start;
      const header = Buffer.alloc(16);
      while (pos + 8 <= end) {
        fs.readSync(fd, header, 0, 16, pos);
        let boxSize = header.readUInt32BE(0);
        const type = header.toString('ascii', 4, 8);
        let headerLen = 8;
        if (boxSize === 1) {
          boxSize = Number(header.readBigUInt64BE(8));
          headerLen = 16;
        } else if (boxSize === 0) {
          boxSize = end - pos;
        }
        if (boxSize < 8 || pos + boxSize > end) break;
        if (type === targetName) {
          return { offset: pos, size: boxSize, dataStart: pos + headerLen };
        }
        pos += boxSize;
      }
      return null;
    };

    const moov = findBox(offset, size, 'moov');
    if (moov) {
      const mvhd = findBox(moov.dataStart, moov.offset + moov.size, 'mvhd');
      if (mvhd && mvhd.size >= 32) {
        const buf = Buffer.alloc(36);
        fs.readSync(fd, buf, 0, 36, mvhd.dataStart);
        const version = buf.readUInt8(0);
        let timescale = 0;
        let duration = 0;
        if (version === 1) {
          timescale = buf.readUInt32BE(20);
          duration = Number(buf.readBigUInt64BE(24));
        } else {
          timescale = buf.readUInt32BE(12);
          duration = buf.readUInt32BE(16);
        }
        fs.closeSync(fd);
        if (timescale > 0 && duration > 0) {
          return formatDurationSeconds(duration / timescale);
        }
      }
    }
    fs.closeSync(fd);
  } catch {
    // fallback below
  }
  return null;
}

function serializeVideo(video, { viewerId = '', isAdmin = false } = {}) {
  const purchased = Boolean(viewerId && store.hasPurchased(viewerId, video.id));
  const hasAccess = Boolean(isAdmin || !video.isPaid || purchased);
  const hasDemo = Boolean(
    video.demoFilename &&
      fs.existsSync(path.join(store.VIDEOS_DIR, video.demoFilename))
  );
  const hasMain = Boolean(
    video.mainFilename &&
      fs.existsSync(path.join(store.VIDEOS_DIR, video.mainFilename))
  );

  const dto = {
    id: video.id,
    heading: video.heading,
    description: video.description,
    category: video.category || video.seriesTag || 'Knee Pain',
    seriesTag: video.seriesTag || video.category || 'Knee Pain',
    durationLabel: video.durationLabel,
    isPaid: Boolean(video.isPaid),
    price: Number(video.price || 0),
    hasDemo,
    hasMain,
    demoVideoUrl: hasDemo ? `/api/videos/${video.id}/stream?type=demo` : null,
    thumbnailUrl: video.thumbnailFilename
      ? `/uploads/thumbnails/${video.thumbnailFilename}`
      : null,
    createdAt: video.createdAt,
    purchased,
    hasAccess,
    purchaseCount: store.getPurchaseCountForVideo(video.id),
  };

  if (hasAccess && hasMain) {
    dto.fullVideoUrl = viewerId
      ? `/api/videos/${video.id}/stream?type=full&viewerId=${encodeURIComponent(
          viewerId
        )}`
      : `/api/videos/${video.id}/stream?type=full`;
  }

  return dto;
}

function parseBool(value) {
  if (typeof value === 'boolean') return value;
  const normalized = String(value || '')
    .trim()
    .toLowerCase();
  return normalized === 'true' || normalized === '1' || normalized === 'yes';
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    brand: 'Siva Gandhamsetty — Weight Loss Series',
    timestamp: new Date().toISOString(),
  });
});

// 1. Creator profile
app.get('/api/creator', (_req, res) => {
  res.json({ creator: store.getCreatorProfile() });
});

// 2. Video catalog & detail
app.get('/api/videos', (req, res) => {
  const viewerId = getViewerId(req);
  const isAdmin = Boolean(extractAdmin(req));
  const videos = store
    .getVideos()
    .map((v) => serializeVideo(v, { viewerId, isAdmin }));
  res.json({ videos, viewerId: viewerId || null });
});

app.get('/api/videos/:id', (req, res) => {
  const video = store.getVideoById(req.params.id);
  if (!video) {
    return res.status(404).json({ error: 'Video not found.' });
  }
  const viewerId = getViewerId(req);
  const isAdmin = Boolean(extractAdmin(req));
  return res.json({ video: serializeVideo(video, { viewerId, isAdmin }) });
});

// 3. Video streaming with HTTP Range (206 Partial Content)
app.get('/api/videos/:id/stream', (req, res) => {
  const video = store.getVideoById(req.params.id);
  if (!video) {
    return res.status(404).json({ error: 'Video not found.' });
  }

  const rawType = req.query.type ? String(req.query.type).toLowerCase() : 'full';
  if (rawType !== 'demo' && rawType !== 'full') {
    return res
      .status(400)
      .json({ error: 'Invalid stream type. Use type=demo or type=full.' });
  }

  const viewerId = getViewerId(req);
  const isAdmin = Boolean(extractAdmin(req));

  let targetFilename = null;
  if (rawType === 'demo') {
    if (!video.demoFilename) {
      return res
        .status(404)
        .json({ error: 'Demo preview is not available for this video.' });
    }
    targetFilename = video.demoFilename;
  } else {
    const allowed =
      isAdmin || !video.isPaid || (viewerId && store.hasPurchased(viewerId, video.id));
    if (!allowed) {
      return res.status(403).json({
        error: 'Purchase required to watch the full video.',
        code: 'PAYMENT_REQUIRED',
      });
    }
    targetFilename = video.mainFilename;
  }

  const filePath = path.join(store.VIDEOS_DIR, path.basename(targetFilename || ''));
  if (!targetFilename || !fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Video media file not found.' });
  }

  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const contentType = getVideoMimeType(filePath);
  const rangeHeader = req.headers.range;

  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Content-Type', contentType);
  if (rawType === 'full' && video.isPaid) {
    res.setHeader('Cache-Control', 'no-store');
  } else {
    res.setHeader('Cache-Control', 'public, max-age=3600');
  }

  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
    if (!match) {
      res.setHeader('Content-Range', `bytes */${fileSize}`);
      return res.status(416).end();
    }

    let start;
    let end;
    if (match[1] === '' && match[2] !== '') {
      const suffixLen = Number(match[2]);
      start = Math.max(0, fileSize - suffixLen);
      end = fileSize - 1;
    } else {
      start = match[1] ? Number(match[1]) : 0;
      end = match[2] ? Number(match[2]) : fileSize - 1;
    }

    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      end >= fileSize ||
      start > end
    ) {
      res.setHeader('Content-Range', `bytes */${fileSize}`);
      return res.status(416).end();
    }

    const chunkSize = end - start + 1;
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`);
    res.setHeader('Content-Length', chunkSize);

    if (req.method === 'HEAD') {
      return res.end();
    }

    const stream = fs.createReadStream(filePath, { start, end });
    res.on('close', () => stream.destroy());
    stream.on('error', () => {
      if (!res.headersSent) res.status(500).end();
      else res.end();
    });
    return stream.pipe(res);
  }

  res.status(200);
  res.setHeader('Content-Length', fileSize);
  if (req.method === 'HEAD') {
    return res.end();
  }

  const stream = fs.createReadStream(filePath);
  res.on('close', () => stream.destroy());
  stream.on('error', () => {
    if (!res.headersSent) res.status(500).end();
    else res.end();
  });
  return stream.pipe(res);
});

// 4. Viewer purchases
app.post('/api/videos/:id/purchase', (req, res) => {
  const video = store.getVideoById(req.params.id);
  if (!video) {
    return res.status(404).json({ error: 'Video not found.' });
  }

  const body = req.body || {};
  const viewerId = String(
    body.viewerId || req.headers['x-viewer-id'] || ''
  ).trim();

  if (!viewerId) {
    return res.status(400).json({ error: 'viewerId is required to purchase.' });
  }

  if (!video.isPaid) {
    return res.json({
      purchased: false,
      alreadyFree: true,
      video: serializeVideo(video, { viewerId }),
    });
  }

  const { purchase, created } = store.createPurchase({
    video,
    viewerId,
    payerName: body.payerName,
    payerEmail: body.payerEmail,
    paymentMethod: body.paymentMethod,
  });

  return res.status(created ? 201 : 200).json({
    purchased: true,
    alreadyPurchased: !created,
    purchase,
    video: serializeVideo(video, { viewerId }),
  });
});

app.get('/api/viewer/purchases', (req, res) => {
  const viewerId = getViewerId(req);
  if (!viewerId) {
    return res.status(400).json({ error: 'viewerId query param or x-viewer-id header is required.' });
  }
  const purchases = store.getPurchasesByViewer(viewerId);
  const unlockedVideoIds = purchases.map((p) => p.videoId);
  return res.json({
    viewerId,
    purchases,
    unlockedVideoIds,
  });
});

// 5. Admin Auth & CRUD
app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const admin = store.findAdminByEmail(email);
  if (!admin || !bcrypt.compareSync(String(password), admin.passwordHash)) {
    return res.status(401).json({ error: 'Invalid admin credentials.' });
  }
  const token = jwt.sign(
    { id: admin.id, email: admin.email, name: admin.name, role: admin.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
  return res.json({
    token,
    admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
  });
});

app.get('/api/admin/me', requireAdmin, (req, res) => {
  res.json({ admin: req.admin });
});

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const rawVideos = store.getVideos();
  const purchases = store.getAllPurchases();

  const totalVideos = rawVideos.length;
  const paidVideos = rawVideos.filter((v) => v.isPaid).length;
  const freeVideos = totalVideos - paidVideos;
  const totalPurchases = purchases.length;
  const totalRevenue = purchases.reduce(
    (sum, p) => sum + Number(p.amountPaid || 0),
    0
  );

  const videos = rawVideos.map((v) => {
    const dto = serializeVideo(v, { isAdmin: true });
    const videoPurchases = purchases.filter((p) => p.videoId === v.id);
    dto.revenue = videoPurchases.reduce(
      (sum, p) => sum + Number(p.amountPaid || 0),
      0
    );
    return dto;
  });

  res.json({
    totalVideos,
    freeVideos,
    paidVideos,
    totalPurchases,
    totalRevenue,
    stats: {
      totalVideos,
      freeVideos,
      paidVideos,
      totalPurchases,
      totalRevenue,
    },
    recentPurchases: purchases.slice(0, 25),
    videos,
  });
});

app.post(
  '/api/admin/videos',
  requireAdmin,
  handleUploadMiddleware,
  (req, res) => {
    const files = req.files || {};
    const mainFile = files.mainVideo?.[0] || null;
    const demoFile = files.demoVideo?.[0] || null;
    const thumbFile = files.thumbnail?.[0] || null;

    const { heading, description, category, seriesTag, durationLabel, isPaid, price } =
      req.body || {};

    if (!heading || !String(heading).trim()) {
      cleanupUploadedFiles(files);
      return res.status(400).json({ error: 'Video heading is required.' });
    }
    if (!demoFile) {
      cleanupUploadedFiles(files);
      return res
        .status(400)
        .json({ error: 'Free Demo preview video (demoVideo) is required for every episode.' });
    }
    if (!mainFile) {
      cleanupUploadedFiles(files);
      return res
        .status(400)
        .json({ error: 'Main full video file (mainVideo) is required.' });
    }

    const paid = isPaid === undefined ? true : parseBool(isPaid);
    const numericPrice = paid ? Number(price || 0) : 0;
    if (paid && (!Number.isFinite(numericPrice) || numericPrice <= 0)) {
      cleanupUploadedFiles(files);
      return res.status(400).json({
        error: 'Paid videos require a valid positive price in INR.',
      });
    }

    const detectedDuration =
      (durationLabel && String(durationLabel).trim()) ||
      extractMp4DurationLabel(mainFile.path) ||
      '01:00';

    const resolvedCategory = String(category || seriesTag || 'Knee Pain').trim();

    const created = store.createVideo({
      heading: String(heading).trim(),
      description: String(description || '').trim(),
      category: resolvedCategory,
      seriesTag: String(seriesTag || resolvedCategory).trim(),
      durationLabel: detectedDuration,
      isPaid: paid,
      price: numericPrice,
      demoFilename: demoFile.filename,
      mainFilename: mainFile.filename,
      thumbnailFilename: thumbFile ? thumbFile.filename : null,
    });

    return res.status(201).json({
      video: serializeVideo(created, { isAdmin: true }),
    });
  }
);

app.patch('/api/admin/videos/:id', requireAdmin, (req, res) => {
  const existing = store.getVideoById(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Video not found.' });
  }

  const body = req.body || {};
  const nextIsPaid =
    body.isPaid !== undefined ? parseBool(body.isPaid) : existing.isPaid;

  let nextPrice = existing.price;
  if (!nextIsPaid) {
    nextPrice = 0;
  } else if (body.price !== undefined) {
    nextPrice = Number(body.price);
    if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
      return res.status(400).json({
        error: 'Paid videos require a valid positive price in INR.',
      });
    }
  } else if (nextPrice <= 0) {
    return res.status(400).json({
      error: 'Please provide a positive price when switching a video to Paid.',
    });
  }

  if (body.heading !== undefined && !String(body.heading).trim()) {
    return res.status(400).json({ error: 'Video heading cannot be empty.' });
  }

  const updated = store.updateVideo(req.params.id, {
    heading: body.heading,
    description: body.description,
    category: body.category,
    seriesTag: body.seriesTag,
    durationLabel: body.durationLabel,
    isPaid: nextIsPaid,
    price: nextPrice,
  });

  return res.json({
    video: serializeVideo(updated, { isAdmin: true }),
  });
});

app.delete('/api/admin/videos/:id', requireAdmin, (req, res) => {
  const removed = store.deleteVideo(req.params.id);
  if (!removed) {
    return res.status(404).json({ error: 'Video not found.' });
  }
  return res.json({ deleted: true, id: removed.id });
});

// Production Static Serving
const DIST_DIR = path.join(__dirname, '..', 'dist');
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get(/^(?!\/api|\/uploads).*/, (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(
    `[Siva Aarogya Mantra API] Running on http://0.0.0.0:${PORT}`
  );
});
