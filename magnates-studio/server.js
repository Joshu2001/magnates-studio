const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const zlib = require('zlib');
const multer = require('multer');
const { exec, execFile } = require('child_process');

const app = express();
const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 3000;

// Directory setup
const isServerless = process.env.VERCEL === '1' || process.env.AWS_LAMBDA_FUNCTION_NAME;
const baseUploadsDir = isServerless ? path.join('/tmp', 'uploads') : path.join(__dirname, 'uploads');
const uploadsDir = baseUploadsDir;

try {
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
} catch (e) {
  console.warn('Could not initialize uploads directory:', e.message);
}

const proxiesDir = path.join(uploadsDir, 'proxies');
try {
  if (!fs.existsSync(proxiesDir)) {
    fs.mkdirSync(proxiesDir, { recursive: true });
  }
} catch (e) {
  console.warn('Could not initialize proxies directory:', e.message);
}

// Downloads folder
const userDownloads = process.env.USERPROFILE 
  ? path.join(process.env.USERPROFILE, 'Downloads')
  : uploadsDir;

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});
const upload = multer({ storage });

app.use((req, _res, next) => {
  if (req.url === '/motion' || req.url.startsWith('/motion/')) {
    req.baseMountPath = '/motion';
    req.url = req.url.slice('/motion'.length) || '/';
  } else {
    req.baseMountPath = '';
  }
  next();
});

app.use(express.json({
  limit: '100mb',
  verify: (req, _res, buf) => {
    if (
      req.originalUrl === '/api/webhooks/stripe' ||
      req.originalUrl === '/motion/api/webhooks/stripe' ||
      req.originalUrl === '/api/webhooks/creem' ||
      req.originalUrl === '/motion/api/webhooks/creem'
    ) {
      req.rawBody = buf;
    }
  }
}));
// Async Brotli/gzip + bounded LRU cache + smart Cache-Control for static assets
const util = require('util');
const brotliCompressAsync = util.promisify(zlib.brotliCompress);
const gzipAsync = util.promisify(zlib.gzip);

const publicRoot = path.join(__dirname, 'public');
const compressedCache = new Map();
const inFlightCompress = new Map();
let compressedCacheBytes = 0;
const MAX_CACHE_ENTRIES = 250;
const MAX_CACHE_BYTES = 64 * 1024 * 1024; // 64 MB cap

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

const IMMUTABLE_EXTS = new Set(['.ttf', '.woff', '.woff2', '.otf']);
const MEDIA_EXTS = new Set([
  '.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico',
  '.mp4', '.webm', '.mp3', '.wav', '.ogg', '.glb'
]);

function cacheGet(key) {
  const buf = compressedCache.get(key);
  if (!buf) return null;
  compressedCache.delete(key);
  compressedCache.set(key, buf);
  return buf;
}

function cacheSet(key, buf) {
  if (buf.length > MAX_CACHE_BYTES / 4) return;
  if (compressedCache.has(key)) {
    compressedCacheBytes -= compressedCache.get(key).length;
    compressedCache.delete(key);
  }
  while (
    compressedCache.size >= MAX_CACHE_ENTRIES ||
    compressedCacheBytes + buf.length > MAX_CACHE_BYTES
  ) {
    const oldestKey = compressedCache.keys().next().value;
    if (oldestKey === undefined) break;
    compressedCacheBytes -= compressedCache.get(oldestKey).length;
    compressedCache.delete(oldestKey);
  }
  compressedCache.set(key, buf);
  compressedCacheBytes += buf.length;
}

async function getCompressedAsset(cacheKey, resolved, encoding) {
  const cached = cacheGet(cacheKey);
  if (cached) return cached;
  let pending = inFlightCompress.get(cacheKey);
  if (!pending) {
    pending = (async () => {
      const raw = await fs.promises.readFile(resolved);
      const buf = encoding === 'br'
        ? await brotliCompressAsync(raw, {
            params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 }
          })
        : await gzipAsync(raw, { level: 6 });
      cacheSet(cacheKey, buf);
      return buf;
    })();
    inFlightCompress.set(cacheKey, pending);
    pending.finally(() => inFlightCompress.delete(cacheKey));
  }
  return pending;
}

app.use(async (req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const reqPath = req.path === '/' || req.path === '' ? '/index.html' : req.path;
  const ext = path.extname(reqPath).toLowerCase();
  const mime = MIME_TYPES[ext];
  if (!mime) return next();

  const resolved = path.resolve(publicRoot, '.' + reqPath);
  if (!resolved.startsWith(publicRoot + path.sep)) return next();

  try {
    const stat = await fs.promises.stat(resolved);
    if (!stat.isFile()) return next();

    const etag = `W/"${stat.size}-${Math.floor(stat.mtimeMs)}"`;
    const isVersioned = ext !== '.html' && typeof req.query.v === 'string' && req.query.v.length > 0;
    res.setHeader('Content-Type', mime);
    res.setHeader('ETag', etag);
    res.setHeader(
      'Cache-Control',
      isVersioned ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate'
    );
    res.setHeader('Vary', 'Accept-Encoding');

    if (req.headers['if-none-match'] === etag) {
      return res.sendStatus(304);
    }

    const acceptEncoding = req.headers['accept-encoding'] || '';
    const encoding = stat.size >= 1024
      ? (/\bbr\b/i.test(acceptEncoding) ? 'br' : (/\bgzip\b/i.test(acceptEncoding) ? 'gzip' : null))
      : null;

    if (!encoding) {
      return res.sendFile(reqPath.replace(/^\/+/, ''), { root: publicRoot });
    }

    const cacheKey = `${resolved}:${stat.mtimeMs}:${encoding}`;
    const compressed = await getCompressedAsset(cacheKey, resolved, encoding);

    res.setHeader('Content-Encoding', encoding);
    res.setHeader('Content-Length', String(compressed.length));
    return res.end(req.method === 'HEAD' ? undefined : compressed);
  } catch {
    return next();
  }
});
app.use(express.static(publicRoot, {
  setHeaders: (res, filePath) => {
    const ext = path.extname(filePath).toLowerCase();
    const reqUrl = res.req && res.req.originalUrl ? res.req.originalUrl : '';
    if (IMMUTABLE_EXTS.has(ext)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    } else if (MEDIA_EXTS.has(ext)) {
      res.setHeader(
        'Cache-Control',
        /[?&]v=[^&]+/.test(reqUrl)
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=86400, stale-while-revalidate=604800'
      );
    }
  }
}));
// Restored documentary assets are immutable source files from the user's original
// repository. Keep the 550 MB media pack out of the editor's deployment bundle.
// Local vendored media wins above; otherwise stream the pinned original asset.
app.get(/^\/regaarder-documentary(?:-v[234])?\/(.+)$/,  async (req, res) => {
  const relative = req.params[0];
  if (!relative || relative.split('/').some(part => part === '..' || part === '.') || !/^[a-zA-Z0-9_./%() +@-]+$/.test(relative)) return res.sendStatus(400);
  const revision = 'dd0646757b042248d99b171166fc9e6dea5af1f8';
  // The source repo reused these filenames for later chapters. Early directors
  // require the archived implementations and their original named exports.
  const earlyModules = new Set(['chapter-sequence.js', 'city-engine.js', 'depot-finale.js', 'grounded-walk.js', 'sequence-expansion.js', 'animation-library-director.js']);
  const sourcePath = earlyModules.has(relative) ? 'assets/archive/v70-refinement/' + relative : relative;
  const url = 'https://raw.githubusercontent.com/Joshu2001/Regaarder-Motion/' + revision + '/dist/' + sourcePath.split('/').map(encodeURIComponent).join('/');
  try {
    const headers = { 'Accept-Encoding': 'identity', ...(req.headers.range ? { Range: req.headers.range } : {}) };
    const upstream = await fetch(url, { headers, signal: AbortSignal.timeout(30000) });
    if (!upstream.ok) return res.sendStatus(upstream.status);
    res.status(upstream.status);
    for (const name of ['content-type', 'content-range', 'accept-ranges']) {
      const value = upstream.headers.get(name); if (value) res.setHeader(name, value);
    }
    // fetch() may decode upstream compression. A copied compressed Content-Length
    // would truncate the decoded JavaScript response in browsers. Let HTTP frame it.
    res.type(path.extname(relative));
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=86400');
    const { Readable } = require('node:stream');
    const stream = Readable.fromWeb(upstream.body);
    res.on('close', () => stream.destroy());
    stream.on('error', () => res.destroy());
    stream.pipe(res);
  } catch (error) {
    console.error('Documentary asset unavailable:', relative, error.message);
    if (!res.headersSent) res.sendStatus(502); else res.destroy();
  }
});

app.use('/media/uploads', express.static(uploadsDir));
app.use('/media/uploads/proxies', express.static(proxiesDir));
if (fs.existsSync(userDownloads)) {
  app.use('/media/downloads', express.static(userDownloads));
}

// Background Proxy Transcoder for Zero-Lag Timeline Scrubbing
function generateVideoProxy(inputPath, originalName, callback) {
  try {
    const parsed = path.parse(originalName);
    const proxyFileName = `proxy_${parsed.name}.mp4`;
    const proxyPath = path.join(proxiesDir, proxyFileName);

    if (fs.existsSync(proxyPath)) {
      if (callback) callback(null, { filename: proxyFileName, url: `/media/uploads/proxies/${encodeURIComponent(proxyFileName)}` });
      return;
    }

    const cmd = `ffmpeg -y -i "${inputPath}" -vf "scale=-2:540" -c:v libx264 -preset ultrafast -tune fastdecode -crf 28 -g 15 -pix_fmt yuv420p -c:a aac -b:a 128k "${proxyPath}"`;
    console.log(`[Proxy] Generating proxy for ${originalName}...`);
    exec(cmd, (err) => {
      if (err) {
        console.error(`[Proxy] Error generating proxy for ${originalName}:`, err.message);
        if (callback) callback(err);
      } else {
        console.log(`[Proxy] Successfully generated proxy: ${proxyFileName}`);
        if (callback) callback(null, { filename: proxyFileName, url: `/media/uploads/proxies/${encodeURIComponent(proxyFileName)}` });
      }
    });
  } catch (err) {
    if (callback) callback(err);
  }
}

// Batch file upload API
app.post('/api/upload', upload.array('files', 100), (req, res) => {
  try {
    const uploaded = (req.files || []).map(f => {
      const isVid = ['.mp4', '.mov', '.webm', '.mkv'].includes(path.extname(f.originalname).toLowerCase());
      if (isVid) {
        // Trigger background proxy generation immediately
        generateVideoProxy(f.path, f.originalname);
      }
      return {
        name: f.originalname,
        url: `/media/uploads/${encodeURIComponent(f.originalname)}`,
        size: f.size,
        path: f.path,
        isAudio: ['.wav', '.mp3', '.ogg', '.m4a', '.aac'].includes(path.extname(f.originalname).toLowerCase()),
        isVideo: isVid,
        isImage: ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(path.extname(f.originalname).toLowerCase())
      };
    });
    res.json({ success: true, files: uploaded });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List all media from uploads + downloads
app.get('/api/media', (req, res) => {
  try {
    const result = [];
    const seen = new Set();

    // 1. Scan uploads directory
    if (fs.existsSync(uploadsDir)) {
      const uploadFiles = fs.readdirSync(uploadsDir);
      for (const f of uploadFiles) {
        const fullPath = path.join(uploadsDir, f);
        try {
          const stat = fs.statSync(fullPath);
          if (!stat.isFile()) continue;
          seen.add(f.toLowerCase());
          result.push({
            name: f,
            path: fullPath,
            url: `/media/uploads/${encodeURIComponent(f)}`,
            size: stat.size,
            modified: stat.mtimeMs,
            isAudio: ['.wav', '.mp3', '.ogg', '.m4a', '.aac'].includes(path.extname(f).toLowerCase()),
            isVideo: ['.mp4', '.mov', '.webm', '.mkv'].includes(path.extname(f).toLowerCase()),
            isImage: ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(path.extname(f).toLowerCase())
          });
        } catch(e) {}
      }
    }

    // 2. Scan Downloads directory
    if (fs.existsSync(userDownloads)) {
      const dlFiles = fs.readdirSync(userDownloads);
      for (const f of dlFiles) {
        if (seen.has(f.toLowerCase())) continue;
        const ext = path.extname(f).toLowerCase();
        if (['.wav', '.mp3', '.mp4', '.mov', '.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
          const fullPath = path.join(userDownloads, f);
          try {
            const stat = fs.statSync(fullPath);
            result.push({
              name: f,
              path: fullPath,
              url: `/media/downloads/${encodeURIComponent(f)}`,
              size: stat.size,
              modified: stat.mtimeMs,
              isAudio: ['.wav', '.mp3'].includes(ext),
              isVideo: ['.mp4', '.mov'].includes(ext),
              isImage: ['.png', '.jpg', '.jpeg', '.webp'].includes(ext)
            });
          } catch(e) {}
        }
      }
    }

    const royalAssets = [
      ['King on throne', 'royal-king-concept-01.png'],
      ['Historical character concepts', 'historical-character-concepts.png'],
      ['Royal valet', 'royal-valet.webp'],
      ['Royal guard', 'royal-guard.webp'],
      ['Royal noblewoman', 'royal-noblewoman.webp'],
      ['Royal herald', 'royal-herald.webp'],
      ['Royal chancellor', 'royal-chancellor.webp'],
      ['Royal servant', 'royal-servant.webp'],
      ['Royal soldier', 'royal-soldier.webp'],
      ['Royal attendant', 'royal-attendant.webp'],
      ['Previous royal king', 'royal-king-blond.webp'],
    ];
    for (const [name, filename] of royalAssets) {
      const assetPath = path.join(__dirname, 'public', 'assets', 'landing', filename);
      if (!fs.existsSync(assetPath)) continue;
      const stat = fs.statSync(assetPath);
      result.push({
        name,
        url: `/assets/landing/${filename}`,
        size: stat.size,
        modified: stat.mtimeMs,
        isAudio: false,
        isVideo: false,
        isImage: true,
        isBuiltIn: true,
      });
    }

    result.sort((a, b) => b.modified - a.modified);
    res.json({ files: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Project persistence endpoints
const projectFile = path.join(__dirname, 'project_state.json');

// Pricing, Entitlements, Auth & Cloud Project Sync (Steps 1 & 2)
const { getPlanCatalog, getAssetPackCatalog, LICENSE_TYPES } = require('./lib/pricing-config');
const { resolveUserEntitlements, evaluateProjectExportEntitlement } = require('./lib/entitlements');
const { AuthStore } = require('./lib/auth-store');
const { SupabaseStore } = require('./lib/supabase-store');
const {
  isStripeConfigured,
  createCheckoutSession,
  createCustomerPortalSession,
  verifyStripeWebhookSignature
} = require('./lib/stripe-billing');
const {
  isCreemConfigured,
  createCreemCheckoutSession,
  verifyCreemWebhookSignature
} = require('./lib/creem-billing');
const authStore = process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  ? new SupabaseStore({ url: process.env.SUPABASE_URL, serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY })
  : new AuthStore();

function parseCookieValue(req, name) {
  const cookieHeader = req.headers.cookie || '';
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function parseSessionToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) return authHeader.slice(7).trim();
  return parseCookieValue(req, 'rg_session');
}

function getRequestOrigin(req) {
  const envUrl = String(process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (envUrl && envUrl !== 'MY_APP_URL') return envUrl;
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.get('host') || `localhost:${DEFAULT_PORT}`).split(',')[0].trim();
  return `${proto}://${host}`;
}

function sanitizeNextPath(raw) {
  const s = String(raw || '/').trim();
  if (!s.startsWith('/') || s.startsWith('//')) return '/';
  return s;
}

function setSessionCookie(res, token) {
  res.append(
    'Set-Cookie',
    `rg_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * 24 * 60 * 60}`
  );
}

function clearSessionCookie(res) {
  res.append('Set-Cookie', 'rg_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
}

app.use(async (req, _res, next) => {
  try {
    const token = parseSessionToken(req);
    req.sessionToken = token;
    req.currentUser = token ? await authStore.getUserBySessionToken(token) : null;
  } catch (_) {
    req.currentUser = null;
  }
  next();
});

app.get('/api/pricing/plans', (_req, res) => {
  res.json({
    success: true,
    plans: getPlanCatalog(),
    packs: getAssetPackCatalog(),
    licenseTypes: Object.values(LICENSE_TYPES),
    stripeEnabled: isStripeConfigured()
  });
});

app.post('/api/billing/checkout', async (req, res) => {
  if (!req.currentUser) {
    return res.status(401).json({ success: false, error: 'Sign in required before checkout.' });
  }
  const { planId = null, packId = null, returnTo = 'export' } = req.body || {};
  const origin = `${req.protocol}://${req.get('host')}${req.baseMountPath || ''}`;
  const session = isCreemConfigured()
    ? await createCreemCheckoutSession({ user: req.currentUser, planId, packId, origin, returnTo })
    : await createCheckoutSession({ user: req.currentUser, planId, packId, origin, returnTo });
  if (!session.ok) {
    return res.status(session.status || 400).json({ success: false, error: session.error });
  }
  res.json({ success: true, ...session });
});

app.post('/api/webhooks/creem', (req, res) => {
  const sig = req.headers['creem-signature'];
  const verified = verifyCreemWebhookSignature(req.rawBody || JSON.stringify(req.body), sig);
  if (!verified.ok) {
    return res.status(400).json({ success: false, error: verified.error });
  }

  const event = req.body || {};
  const eventType = event.eventType || event.type;
  const obj = event.object || event.data?.object || {};
  const meta = obj.metadata || {};
  const userId = meta.userId;

  if (eventType === 'checkout.completed' && userId) {
    authStore.updateUserBilling(userId, {
      ...(meta.planId ? { planId: meta.planId, subscriptionStatus: 'active' } : {}),
      ...(meta.packId ? { addPackId: meta.packId } : {}),
      ...(obj.customer?.id ? { stripeCustomerId: obj.customer.id } : {})
    });
  } else if ((eventType === 'subscription.canceled' || eventType === 'subscription.expired') && userId) {
    authStore.updateUserBilling(userId, { planId: 'free', subscriptionStatus: 'canceled' });
  }

  res.json({ received: true });
});

app.post('/api/billing/checkout/complete-test', async (req, res) => {
  if (isStripeConfigured()) {
    return res.status(403).json({ success: false, error: 'Test checkout completion is disabled when Stripe is live.' });
  }
  if (!req.currentUser) {
    return res.status(401).json({ success: false, error: 'Authentication required.' });
  }
  const { planId = null, packId = null } = req.body || {};
  const updated = await authStore.updateUserBilling(req.currentUser.id, {
    ...(planId ? { planId, subscriptionStatus: 'active' } : {}),
    ...(packId ? { addPackId: packId } : {})
  });
  if (!updated.ok) return res.status(updated.status || 400).json({ success: false, error: updated.error });
  const usage = await authStore.getUserUsage(updated.user.id);
  res.json({
    success: true,
    user: updated.user,
    entitlements: resolveUserEntitlements(updated.user, usage)
  });
});

app.post('/api/billing/portal', async (req, res) => {
  if (!req.currentUser) {
    return res.status(401).json({ success: false, error: 'Authentication required.' });
  }
  const origin = `${req.protocol}://${req.get('host')}${req.baseMountPath || ''}`;
  const result = await createCustomerPortalSession({
    stripeCustomerId: req.currentUser.stripeCustomerId,
    origin
  });
  if (!result.ok) return res.status(result.status || 400).json({ success: false, error: result.error });
  res.json({ success: true, ...result });
});

app.post('/api/webhooks/stripe', (req, res) => {
  const sig = req.headers['stripe-signature'];
  const verified = verifyStripeWebhookSignature(req.rawBody || JSON.stringify(req.body), sig);
  if (!verified.ok) {
    return res.status(400).json({ success: false, error: verified.error });
  }

  const event = req.body || {};
  const type = event.type;
  const obj = event.data?.object || {};

  if (type === 'checkout.session.completed') {
    const userId = obj.client_reference_id || obj.metadata?.userId;
    const planId = obj.metadata?.planId || null;
    const packId = obj.metadata?.packId || null;
    if (userId) {
      authStore.updateUserBilling(userId, {
        ...(planId ? { planId, subscriptionStatus: 'active' } : {}),
        ...(packId ? { addPackId: packId } : {}),
        ...(obj.customer ? { stripeCustomerId: obj.customer } : {}),
        ...(obj.subscription ? { stripeSubscriptionId: obj.subscription } : {})
      });
    }
  } else if (type === 'customer.subscription.deleted') {
    const user = authStore.findUserByStripeCustomerId(obj.customer);
    if (user) {
      authStore.updateUserBilling(user.id, { planId: 'free', subscriptionStatus: 'canceled' });
    }
  }

  res.json({ received: true });
});

app.post('/api/analytics/event', async (req, res) => {
  const { event, variant, sessionId, meta } = req.body || {};
  if (!event) return res.status(400).json({ success: false, error: 'Event name required' });
  const recorded = await authStore.recordFunnelEvent({
    event,
    variant,
    sessionId,
    meta,
    userId: req.currentUser?.id || null
  });
  res.json({ success: true, event: recorded });
});

app.get('/api/analytics/summary', async (_req, res) => {
  res.json({ success: true, summary: await authStore.getFunnelSummary() });
});

app.get('/api/entitlements', async (req, res) => {
  const usage = req.currentUser ? await authStore.getUserUsage(req.currentUser.id) : { exportsThisMonth: 0, premiumAssetsThisMonth: 0 };
  res.json({
    success: true,
    user: req.currentUser,
    entitlements: resolveUserEntitlements(req.currentUser, usage)
  });
});

app.post('/api/entitlements/evaluate', async (req, res) => {
  const usage = req.currentUser ? await authStore.getUserUsage(req.currentUser.id) : { exportsThisMonth: 0, premiumAssetsThisMonth: 0 };
  const evaluation = evaluateProjectExportEntitlement(req.currentUser, usage, req.body || {});
  res.json({ success: true, ...evaluation });
});

app.post('/api/entitlements/record-export', async (req, res) => {
  if (!req.currentUser) {
    return res.json({ success: true, recorded: false, anonymous: true });
  }
  const usage = await authStore.recordUserExport(req.currentUser.id, req.body || {});
  res.json({
    success: true,
    recorded: true,
    usage,
    entitlements: resolveUserEntitlements(req.currentUser, usage)
  });
});

app.get('/api/auth/me', async (req, res) => {
  const usage = req.currentUser ? await authStore.getUserUsage(req.currentUser.id) : { exportsThisMonth: 0, premiumAssetsThisMonth: 0 };
  res.json({
    success: true,
    authenticated: Boolean(req.currentUser),
    user: req.currentUser,
    entitlements: resolveUserEntitlements(req.currentUser, usage)
  });
});

app.post('/api/auth/signup', async (req, res) => {
  const result = await authStore.signupWithEmail(req.body || {});
  if (!result.ok) return res.status(result.status || 400).json({ success: false, error: result.error });
  setSessionCookie(res, result.token);
  const usage = await authStore.getUserUsage(result.user.id);
  res.json({
    success: true,
    user: result.user,
    token: result.token,
    entitlements: resolveUserEntitlements(result.user, usage)
  });
});

app.post('/api/auth/login', async (req, res) => {
  const result = await authStore.loginWithEmail(req.body || {});
  if (!result.ok) return res.status(result.status || 401).json({ success: false, error: result.error });
  setSessionCookie(res, result.token);
  const usage = await authStore.getUserUsage(result.user.id);
  res.json({
    success: true,
    user: result.user,
    token: result.token,
    entitlements: resolveUserEntitlements(result.user, usage)
  });
});

app.post('/api/auth/magic-link', async (req, res) => {
  const result = await authStore.requestMagicLink(req.body || {});
  if (!result.ok) return res.status(result.status || 400).json({ success: false, error: result.error });
  res.json({
    success: true,
    message: 'Magic link ready. Verify using the token or one-click button below.',
    magicToken: result.token,
    expiresAt: result.expiresAt
  });
});

app.post('/api/auth/magic-link/verify', async (req, res) => {
  const result = await authStore.verifyMagicLink(req.body || {});
  if (!result.ok) return res.status(result.status || 400).json({ success: false, error: result.error });
  setSessionCookie(res, result.token);
  const usage = await authStore.getUserUsage(result.user.id);
  res.json({
    success: true,
    user: result.user,
    token: result.token,
    entitlements: resolveUserEntitlements(result.user, usage)
  });
});

app.get('/api/auth/oauth/google', (req, res) => {
  const supabaseUrl = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceRoleKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!supabaseUrl || !serviceRoleKey) {
    return res.redirect(`/?rg_oauth_error=${encodeURIComponent('Google OAuth requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.')}`);
  }

  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');
  const nextPath = sanitizeNextPath(req.query.next);
  const redirectTo = `${getRequestOrigin(req)}/api/auth/oauth/google/callback`;

  res.append('Set-Cookie', `rg_oauth_verifier=${encodeURIComponent(codeVerifier)}; Path=/api/auth/oauth/google; HttpOnly; SameSite=Lax; Max-Age=600`);
  res.append('Set-Cookie', `rg_oauth_next=${encodeURIComponent(nextPath)}; Path=/api/auth/oauth/google; HttpOnly; SameSite=Lax; Max-Age=600`);

  const authorizeUrl = `${supabaseUrl}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectTo)}&code_challenge=${encodeURIComponent(codeChallenge)}&code_challenge_method=s256`;
  res.redirect(authorizeUrl);
});

app.get('/api/auth/oauth/google/callback', async (req, res) => {
  const nextPath = sanitizeNextPath(parseCookieValue(req, 'rg_oauth_next'));
  const codeVerifier = parseCookieValue(req, 'rg_oauth_verifier');
  res.append('Set-Cookie', 'rg_oauth_verifier=; Path=/api/auth/oauth/google; HttpOnly; SameSite=Lax; Max-Age=0');
  res.append('Set-Cookie', 'rg_oauth_next=; Path=/api/auth/oauth/google; HttpOnly; SameSite=Lax; Max-Age=0');

  const redirectWithError = (message) => {
    const sep = nextPath.includes('?') ? '&' : '?';
    return res.redirect(`${nextPath}${sep}rg_oauth_error=${encodeURIComponent(message)}`);
  };

  if (req.query.error || req.query.error_description) {
    return redirectWithError(String(req.query.error_description || req.query.error));
  }

  const code = String(req.query.code || '').trim();
  if (!code || !codeVerifier) {
    return redirectWithError('Google sign-in session expired. Please try again.');
  }

  const supabaseUrl = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceRoleKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!supabaseUrl || !serviceRoleKey) {
    return redirectWithError('Google OAuth is not configured on the server.');
  }

  try {
    const tokenRes = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=pkce`, {
      method: 'POST',
      headers: {
        apikey: serviceRoleKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ auth_code: code, code_verifier: codeVerifier })
    });
    const tokenData = await tokenRes.json().catch(() => null);
    const supaUser = tokenData?.user;
    const email = String(supaUser?.email || '').trim().toLowerCase();
    if (!tokenRes.ok || !email) {
      return redirectWithError(tokenData?.error_description || tokenData?.msg || tokenData?.error || 'Could not verify Google account.');
    }

    const name = String(
      supaUser?.user_metadata?.full_name ||
      supaUser?.user_metadata?.name ||
      email.split('@')[0]
    ).trim();
    const avatarUrl = String(
      supaUser?.user_metadata?.avatar_url ||
      supaUser?.user_metadata?.picture ||
      ''
    ).trim() || null;

    const result = await authStore.loginWithOAuth({ provider: 'google', email, name, avatarUrl });
    if (!result.ok) {
      return redirectWithError(result.error || 'Could not complete Google sign-in.');
    }
    setSessionCookie(res, result.token);
    const sep = nextPath.includes('?') ? '&' : '?';
    return res.redirect(`${nextPath}${sep}rg_oauth=success`);
  } catch (err) {
    console.error('[OAuth Google Callback]', err);
    return redirectWithError('Network error while completing Google sign-in.');
  }
});

app.post('/api/auth/oauth', async (req, res) => {
  const result = await authStore.loginWithOAuth(req.body || {});
  if (!result.ok) return res.status(result.status || 400).json({ success: false, error: result.error });
  setSessionCookie(res, result.token);
  const usage = await authStore.getUserUsage(result.user.id);
  res.json({
    success: true,
    user: result.user,
    token: result.token,
    entitlements: resolveUserEntitlements(result.user, usage)
  });
});

app.post('/api/auth/logout', async (req, res) => {
  await authStore.logoutSession(req.sessionToken);
  clearSessionCookie(res);
  res.json({
    success: true,
    entitlements: resolveUserEntitlements(null, { exportsThisMonth: 0, premiumAssetsThisMonth: 0 })
  });
});

app.get('/api/auth/export-data', async (req, res) => {
  if (!req.currentUser) {
    return res.status(401).json({ success: false, error: 'Authentication required to export account data.' });
  }
  const bundle = await authStore.exportUserData(req.currentUser.id);
  if (!bundle) return res.status(404).json({ success: false, error: 'Account not found.' });
  res.setHeader('Content-Disposition', `attachment; filename="regaarder-data-${req.currentUser.id}.json"`);
  res.json({ success: true, data: bundle });
});

app.delete('/api/auth/account', async (req, res) => {
  if (!req.currentUser) {
    return res.status(401).json({ success: false, error: 'Authentication required to delete account.' });
  }
  const result = await authStore.deleteUserAccount(req.currentUser.id);
  if (!result.ok) {
    return res.status(result.status || 400).json({ success: false, error: result.error });
  }
  clearSessionCookie(res);
  res.json({
    success: true,
    message: 'Your account and cloud data have been permanently deleted.',
    entitlements: resolveUserEntitlements(null, { exportsThisMonth: 0, premiumAssetsThisMonth: 0 })
  });
});

// Public Product, Pricing & Legal Compliance page routes
const PUBLIC_SEO_PAGES = [
  'pricing',
  'terms',
  'privacy',
  'refunds',
  'licensing',
  'cinematic-video-editor',
  'cutout-animation',
  'parallax-photo-animation',
  'documentary-video-templates',
];
for (const page of PUBLIC_SEO_PAGES) {
  app.get(`/${page}`, (_req, res) => {
    res.sendFile(`${page}.html`, { root: publicRoot });
  });
}

app.post('/api/cloud/projects/share-copy', (req, res) => {
  if (!req.currentUser) return res.status(401).json({ error: 'Sign in to share a project.' });
  const { email, snapshot } = req.body || {};
  const address = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (address.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) ||
      !snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) {
    return res.status(400).json({ error: 'Enter a valid email and open a project to share.' });
  }
  try {
    if (!authStore.shareProjectCopy(req.currentUser.id, address, snapshot)) {
      return res.status(400).json({ error: 'Use the email of another existing Regaarder account.' });
    }
    return res.json({ success: true });
  } catch (_) {
    return res.status(500).json({ error: 'Could not save the shared copy. Please try again.' });
  }
});

app.get('/api/cloud/projects', (req, res) => {
  if (!req.currentUser) {
    return res.status(401).json({ success: false, error: 'Sign in required to access cloud projects.' });
  }
  const projects = authStore.listUserProjects(req.currentUser.id);
  res.json({ success: true, projects });
});

app.get('/api/cloud/projects/:id', (req, res) => {
  if (!req.currentUser) {
    return res.status(401).json({ success: false, error: 'Sign in required to access cloud projects.' });
  }
  const project = authStore.getUserProject(req.currentUser.id, req.params.id);
  if (!project) return res.status(404).json({ success: false, error: 'Cloud project not found.' });
  res.json({ success: true, project });
});

app.delete('/api/cloud/projects/:id', (req, res) => {
  if (!req.currentUser) {
    return res.status(401).json({ success: false, error: 'Sign in required.' });
  }
  if (!authStore.deleteUserProject(req.currentUser.id, req.params.id)) {
    return res.status(404).json({ success: false, error: 'Cloud project not found.' });
  }
  res.json({ success: true });
});

app.post('/api/cloud/projects/sync', (req, res) => {
  if (!req.currentUser) {
    return res.status(401).json({ success: false, error: 'Sign in required to sync projects to cloud.' });
  }
  const result = authStore.saveUserProject(req.currentUser.id, req.body);
  if (!result.ok) return res.status(result.status || 400).json({ success: false, error: result.error });
  res.json({ success: true, project: result.project });
});

app.get('/api/project/state', (req, res) => {
  try {
    if (req.currentUser) {
      const cloudList = authStore.listUserProjects(req.currentUser.id);
      if (cloudList.length > 0) {
        return res.json({ success: true, state: cloudList[0], storage: 'cloud' });
      }
    }
    if (fs.existsSync(projectFile)) {
      const data = fs.readFileSync(projectFile, 'utf8');
      res.json({ success: true, state: JSON.parse(data), storage: 'local_server' });
    } else {
      res.json({ success: true, state: null, storage: 'none' });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/project/state', (req, res) => {
  try {
    const state = req.body;
    if (req.currentUser) {
      const synced = authStore.saveUserProject(req.currentUser.id, state);
      if (synced.ok) {
        return res.json({ success: true, message: 'Project synced to cloud', storage: 'cloud', project: synced.project });
      }
    }
    fs.writeFileSync(projectFile, JSON.stringify(state, null, 2), 'utf8');
    res.json({ success: true, message: 'Project state saved successfully', storage: 'local_server' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Project access & collaborator synchronization endpoints
const projectAccessFile = path.join(__dirname, 'project_access_state.json');
const VALID_GENERAL_ACCESS = new Set(['private', 'view', 'preview', 'comment', 'edit']);
const VALID_MEMBER_ROLES = new Set(['owner', 'edit', 'comment', 'preview', 'view']);

function readProjectAccessStore() {
  try {
    if (fs.existsSync(projectAccessFile)) {
      const parsed = JSON.parse(fs.readFileSync(projectAccessFile, 'utf8'));
      return parsed && typeof parsed === 'object' ? parsed : {};
    }
  } catch (_) {}
  return {};
}

function writeProjectAccessStore(store) {
  fs.writeFileSync(projectAccessFile, JSON.stringify(store, null, 2), 'utf8');
}

app.get('/api/projects/:id/access', (req, res) => {
  try {
    const projectId = String(req.params.id || 'default').slice(0, 120);
    const store = readProjectAccessStore();
    const record = store[projectId] || {
      projectId,
      accessLevel: 'private',
      collaborators: [],
      updatedAt: 0,
      version: 1
    };
    res.json({ success: true, ...record });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/projects/:id/access', (req, res) => {
  try {
    const projectId = String(req.params.id || 'default').slice(0, 120);
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const store = readProjectAccessStore();
    const existing = store[projectId] || {
      projectId,
      accessLevel: 'private',
      collaborators: [],
      updatedAt: 0,
      version: 0
    };

    const clientUpdatedAt = Number(body.clientUpdatedAt) || Date.now();
    // Preserve newer server state if an older offline payload arrives, unless forceSync is set
    if (!body.forceSync && existing.updatedAt && clientUpdatedAt < existing.updatedAt) {
      return res.json({
        success: true,
        ...existing,
        mergedFromServer: true,
        syncedAt: Date.now()
      });
    }

    const accessLevel = VALID_GENERAL_ACCESS.has(body.accessLevel) ? body.accessLevel : existing.accessLevel;
    const rawCollabs = Array.isArray(body.collaborators) ? body.collaborators : existing.collaborators;
    const seen = new Set();
    const collaborators = [];
    for (const item of rawCollabs) {
      if (!item || typeof item !== 'object') continue;
      const identifier = String(item.email || item.name || '').trim().slice(0, 140);
      if (!identifier) continue;
      const key = identifier.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      collaborators.push({
        id: String(item.id || key).slice(0, 80),
        name: String(item.name || identifier).trim().slice(0, 80),
        email: String(item.email || identifier).trim().slice(0, 140),
        role: VALID_MEMBER_ROLES.has(item.role) ? item.role : 'view',
        addedAt: Number(item.addedAt) || Date.now()
      });
    }

    const updated = {
      projectId,
      accessLevel,
      collaborators,
      updatedAt: Math.max(clientUpdatedAt, Date.now()),
      version: (existing.version || 0) + 1
    };
    store[projectId] = updated;
    writeProjectAccessStore(store);
    res.json({ success: true, ...updated, syncedAt: Date.now() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Templates persistence endpoints
const templatesFile = path.join(__dirname, 'templates_state.json');

app.get('/api/templates', (req, res) => {
  try {
    if (fs.existsSync(templatesFile)) {
      const data = fs.readFileSync(templatesFile, 'utf8');
      res.json({ success: true, templates: JSON.parse(data) });
    } else {
      res.json({ success: true, templates: [] });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message, templates: [] });
  }
});

app.post('/api/templates', (req, res) => {
  try {
    const newTemplate = req.body;
    if (!newTemplate || !newTemplate.id || !newTemplate.name) {
      return res.status(400).json({ success: false, error: 'Invalid template payload' });
    }
    let list = [];
    if (fs.existsSync(templatesFile)) {
      try {
        list = JSON.parse(fs.readFileSync(templatesFile, 'utf8'));
      } catch (e) { list = []; }
    }
    const existingIdx = list.findIndex(t => t.id === newTemplate.id);
    if (existingIdx >= 0) {
      list[existingIdx] = newTemplate;
    } else {
      list.unshift(newTemplate);
    }
    fs.writeFileSync(templatesFile, JSON.stringify(list, null, 2), 'utf8');
    res.json({ success: true, message: 'Template saved successfully', template: newTemplate });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/templates/:id', (req, res) => {
  try {
    const templateId = req.params.id;
    if (!fs.existsSync(templatesFile)) {
      return res.json({ success: true });
    }
    let list = JSON.parse(fs.readFileSync(templatesFile, 'utf8'));
    list = list.filter(t => t.id !== templateId);
    fs.writeFileSync(templatesFile, JSON.stringify(list, null, 2), 'utf8');
    res.json({ success: true, message: 'Template deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Server-side Universal Video Transcoder & Export Processor

app.post('/api/export/transcode', upload.single('video'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No video file received.' });
  }

  const {
    aspectRatio = '16:9',
    width = 1920,
    height = 1080,
    fps = 30,
    bitrate = '15M',
    format = 'mp4',
    projectName = 'Regaarder_Export',
    timelineDuration
  } = req.body;

  const inputPath = req.file.path;
  const safeName = (projectName || 'Regaarder_Export').replace(/[^a-zA-Z0-9_-]/g, '_');
  const outputFileName = `${safeName}_${String(aspectRatio).replace(':', 'x')}_${width}x${height}_${Date.now()}.${format}`;
  const outputPath = path.join(uploadsDir, outputFileName);

  const bitrateStr = typeof bitrate === 'string' && (bitrate.endsWith('M') || bitrate.endsWith('k')) 
    ? bitrate 
    : `${bitrate}M`;

  // Limit the encoded file to the timeline's whole-frame duration. Capture
  // startup and encoder shutdown can add or remove frames from the raw stream.
  const requestedDuration = Number(timelineDuration);
  const outputFps = Number(fps);
  const frameCount = Number.isFinite(requestedDuration) && requestedDuration > 0 && requestedDuration <= 86400
    && Number.isFinite(outputFps) && outputFps > 0 && outputFps <= 240
    ? Math.ceil(requestedDuration * outputFps)
    : 0;
  let captureScale = 1;
  if (frameCount > 1) {
    const timestamps = await new Promise(resolve => {
      execFile('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries',
        'packet=pts_time', '-of', 'csv=p=0', inputPath], { maxBuffer: 32 * 1024 * 1024 },
      (error, stdout) => resolve(error ? [] : stdout.trim().split("\n").map(line => Number.parseFloat(line)).filter(Number.isFinite)));
    });
    if (timestamps.length > 1) {
      const first = timestamps.reduce((min, time) => Math.min(min, time), Infinity);
      const last = timestamps.reduce((max, time) => Math.max(max, time), -Infinity);
      if (last > first) {
        // Leave one output frame for the fully revealed image. The fps filter
        // can otherwise round the capture's final timestamp past the trim.
        captureScale = Math.max(1, frameCount - 2) / outputFps / (last - first);
      }
    }
  }
  // Keep audio aligned with the same timestamp correction, within atempo's
  // supported range per filter.
  const audioTempo = [];
  let tempo = 1 / captureScale;
  while (tempo > 2) { audioTempo.push('atempo=2'); tempo /= 2; }
  while (tempo < .5) { audioTempo.push('atempo=.5'); tempo *= 2; }
  if (captureScale !== 1) audioTempo.push(`atempo=${tempo.toFixed(9)}`);
  const audioFilter = audioTempo.length ? ` -af "${audioTempo.join(',')}"` : '';
  const baseFilter = `scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:color=black`;
  const videoFilter = frameCount
    ? `${baseFilter},setpts=(PTS-STARTPTS)*${captureScale.toFixed(12)},tpad=stop_mode=clone:stop_duration=0.1,fps=${outputFps}:round=near,tpad=stop_mode=clone:stop=${frameCount},trim=end_frame=${frameCount}`
    : baseFilter;
  const timelineLimit = frameCount ? ` -t ${(frameCount / outputFps).toFixed(9)}` : '';

  let ffmpegCmd = '';
  if (format === 'mp4') {
    ffmpegCmd = `ffmpeg -y -i "${inputPath}" -vf "${videoFilter}" -c:v libx264 -preset veryfast -threads 0 -b:v ${bitrateStr} -maxrate ${bitrateStr} -bufsize 20M -r ${fps} -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 192k${audioFilter}${timelineLimit} "${outputPath}"`;
  } else if (format === 'gif') {
    const gifFps = Math.max(8, Math.min(20, Number(fps) || 15));
    const gifW = Math.min(960, Math.max(320, Number(width) || 640));
    const gifFilter = `fps=${gifFps},scale=${gifW}:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3`;
    ffmpegCmd = `ffmpeg -y -i "${inputPath}" -vf "${gifFilter}"${timelineLimit} -loop 0 "${outputPath}"`;
  } else {
    ffmpegCmd = `ffmpeg -y -i "${inputPath}" -vf "${videoFilter}" -c:v libvpx-vp9 -deadline realtime -cpu-used 4 -threads 0 -b:v ${bitrateStr} -r ${fps} -c:a libopus -b:a 192k${audioFilter}${timelineLimit} "${outputPath}"`;
  }

  console.log(`[Export] Executing FFmpeg: ${ffmpegCmd}`);
  exec(ffmpegCmd, (error, stdout, stderr) => {
    // Delete temp raw file to prevent memory/disk leaks
    try { fs.unlinkSync(inputPath); } catch(e) {}

    if (error) {
      console.error('[Export] FFmpeg error:', stderr);
      return res.status(500).json({ error: 'FFmpeg transcode failed', details: stderr });
    }

    const stat = fs.statSync(outputPath);
    res.json({
      success: true,
      filename: outputFileName,
      url: `/media/uploads/${encodeURIComponent(outputFileName)}`,
      size: stat.size
    });
  });
});

// Proxy Status and Request API
app.get('/api/proxy/status', (req, res) => {
  const filename = req.query.filename;
  if (!filename) return res.status(400).json({ error: 'Filename query required' });

  const parsed = path.parse(filename);
  const proxyFileName = `proxy_${parsed.name}.mp4`;
  const proxyPath = path.join(proxiesDir, proxyFileName);

  if (fs.existsSync(proxyPath)) {
    return res.json({
      ready: true,
      filename: proxyFileName,
      url: `/media/uploads/proxies/${encodeURIComponent(proxyFileName)}`
    });
  }
  res.json({ ready: false });
});

app.post('/api/proxy/generate', (req, res) => {
  const { filename, path: clientPath } = req.body;
  if (!filename) return res.status(400).json({ error: 'Filename required' });

  // Locate input file in uploads or downloads
  let inputPath = clientPath;
  if (!inputPath || !fs.existsSync(inputPath)) {
    const uploadCandidate = path.join(uploadsDir, filename);
    const dlCandidate = path.join(userDownloads, filename);
    if (fs.existsSync(uploadCandidate)) inputPath = uploadCandidate;
    else if (fs.existsSync(dlCandidate)) inputPath = dlCandidate;
    else return res.status(404).json({ error: 'Source video file not found' });
  }

  generateVideoProxy(inputPath, filename, (err, proxyInfo) => {
    if (err) return res.status(500).json({ error: 'Failed to generate proxy', details: err.message });
    res.json({ success: true, ...proxyInfo });
  });
});

// AI Agent Harness API (Manifest, Single Execute, Batch Pipeline, Client Bridge)
const { createAIHarnessRouter } = require('./ai-harness');
const aiDataDir = process.env.AI_HARNESS_DATA_DIR || __dirname;
app.use('/api/ai', createAIHarnessRouter({
  templatesFile: path.join(aiDataDir, 'templates_state.json'),
  projectFile: path.join(aiDataDir, 'project_state.json'),
  uploadsDir,
  userDownloads,
}));

// Watch-only cached video registry endpoints
const watchVideosFile = path.join(aiDataDir, 'watch_videos.json');

function readWatchVideos() {
  try {
    if (fs.existsSync(watchVideosFile)) {
      const parsed = JSON.parse(fs.readFileSync(watchVideosFile, 'utf8'));
      return parsed && typeof parsed === 'object' ? parsed : {};
    }
  } catch (e) {}
  return {};
}

function writeWatchVideos(data) {
  fs.writeFileSync(watchVideosFile, JSON.stringify(data, null, 2), 'utf8');
}

app.get('/watch', (req, res) => {
  res.sendFile(path.join(publicRoot, 'watch.html'));
});

app.get('/api/watch', (req, res) => {
  try {
    const videos = readWatchVideos();
    res.json({ success: true, videos: Object.values(videos).sort((a, b) => (b.renderedAt || 0) - (a.renderedAt || 0)) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/watch/:id', (req, res) => {
  try {
    const videos = readWatchVideos();
    const entry = videos[req.params.id];
    if (!entry) {
      return res.status(404).json({ success: false, error: 'Watch video not found' });
    }
    res.json({ success: true, video: entry });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/watch', (req, res) => {
  try {
    const {
      id,
      projectId,
      projectName = 'Untitled Project',
      videoUrl,
      filename,
      aspectRatio = '16:9',
      width = 1920,
      height = 1080,
      duration = 0,
      renderedAt = Date.now(),
      projectSavedAt = null,
    } = req.body || {};

    const watchId = String(id || projectId || '').trim();
    if (!watchId || !videoUrl) {
      return res.status(400).json({ success: false, error: 'id/projectId and videoUrl are required' });
    }

    const videos = readWatchVideos();
    const entry = {
      id: watchId,
      projectId: projectId || watchId,
      projectName,
      videoUrl,
      filename: filename || path.basename(videoUrl),
      aspectRatio,
      width,
      height,
      duration,
      renderedAt,
      projectSavedAt,
    };
    videos[watchId] = entry;
    writeWatchVideos(videos);
    res.json({ success: true, video: entry, watchUrl: `/watch?v=${encodeURIComponent(watchId)}` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Customer Support Tickets & Real-Time Notifications (SSE)
const { createSupportAndNotificationsRouter } = require('./support-notifications');
app.use('/api', createSupportAndNotificationsRouter({
  dataDir: aiDataDir,
  uploadsDir,
}));

function startServer(port) {
  const host = process.env.HOST;
  const server = host ? app.listen(port, host) : app.listen(port);
  
  server.on('listening', () => {
    const addr = server.address();
    const actualPort = addr.port;
    console.log(`Magnates Studio running at http://localhost:${actualPort} (bind ${addr.address})`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`Port ${port} is in use, trying port ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error('Server error:', err);
    }
  });
}

if (!isServerless) {
  startServer(DEFAULT_PORT);
}

module.exports = app;
