'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const MAGIC_LINK_TTL_MS = 15 * 60 * 1000; // 15 minutes

function getDefaultStorePath() {
  const isServerless = process.env.VERCEL === '1' || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
  if (isServerless) return path.join('/tmp', 'regaarder_studio_store.json');
  return path.join(__dirname, '..', 'data', 'studio_store.json');
}

function emptyStore() {
  return {
    users: {},
    usersByEmail: {},
    sessions: {},
    magicLinks: {},
    cloudProjects: {},
    usageByUserMonth: {},
    funnelEvents: []
  };
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(String(password), salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function currentMonthKey(date = new Date()) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function resolveAvatarUrl(rawUrl, email) {
  const clean = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (/^https?:\/\//i.test(clean)) return clean;
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) return null;
  const hash = crypto.createHash('sha256').update(cleanEmail).digest('hex');
  return `https://www.gravatar.com/avatar/${hash}?d=404&s=80`;
}

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: resolveAvatarUrl(user.avatarUrl, user.email),
    planId: user.planId || 'free',
    ownedPacks: Array.isArray(user.ownedPacks) ? user.ownedPacks : [],
    provider: user.provider || 'email',
    createdAt: user.createdAt
  };
}

class AuthStore {
  constructor(storePath = getDefaultStorePath()) {
    this.storePath = storePath;
    this.store = this._load();
  }

  _load() {
    try {
      if (fs.existsSync(this.storePath)) {
        const parsed = JSON.parse(fs.readFileSync(this.storePath, 'utf8'));
        return { ...emptyStore(), ...parsed };
      }
    } catch (err) {
      console.warn('[AuthStore] Failed to load store, starting fresh:', err.message);
    }
    return emptyStore();
  }

  _save(throwOnFailure = false) {
    try {
      const dir = path.dirname(this.storePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(this.storePath, JSON.stringify(this.store, null, 2), 'utf8');
    } catch (err) {
      if (throwOnFailure) throw err;
      console.warn('[AuthStore] Failed to persist store:', err.message);
    }
  }

  _createSession(userId) {
    const token = crypto.randomBytes(32).toString('hex');
    this.store.sessions[token] = {
      token,
      userId,
      createdAt: Date.now(),
      expiresAt: Date.now() + SESSION_TTL_MS
    };
    this._save();
    return token;
  }

  signupWithEmail({ name, email, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, status: 400, error: 'Please enter a valid email address.' };
    }
    if (!password || String(password).length < 6) {
      return { ok: false, status: 400, error: 'Password must be at least 6 characters.' };
    }
    if (this.store.usersByEmail[cleanEmail]) {
      return { ok: false, status: 409, error: 'An account with this email already exists. Please log in.' };
    }

    const userId = 'usr_' + crypto.randomBytes(10).toString('hex');
    const cleanName = String(name || '').trim() || cleanEmail.split('@')[0];
    const user = {
      id: userId,
      name: cleanName,
      email: cleanEmail,
      passwordHash: hashPassword(password),
      planId: 'free',
      ownedPacks: [],
      provider: 'email',
      createdAt: Date.now()
    };

    this.store.users[userId] = user;
    this.store.usersByEmail[cleanEmail] = userId;
    const token = this._createSession(userId);
    return { ok: true, user: sanitizeUser(user), token };
  }

  loginWithEmail({ email, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const userId = this.store.usersByEmail[cleanEmail];
    const user = userId ? this.store.users[userId] : null;
    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      return { ok: false, status: 401, error: 'Invalid email or password.' };
    }
    const token = this._createSession(user.id);
    return { ok: true, user: sanitizeUser(user), token };
  }

  requestMagicLink({ email, name }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, status: 400, error: 'Please enter a valid email address.' };
    }
    const token = crypto.randomBytes(24).toString('hex');
    this.store.magicLinks[token] = {
      token,
      email: cleanEmail,
      name: String(name || '').trim() || cleanEmail.split('@')[0],
      expiresAt: Date.now() + MAGIC_LINK_TTL_MS
    };
    this._save();
    return {
      ok: true,
      token,
      expiresAt: this.store.magicLinks[token].expiresAt
    };
  }

  verifyMagicLink({ token }) {
    const entry = this.store.magicLinks[token];
    if (!entry) {
      return { ok: false, status: 400, error: 'Magic link is invalid or already used.' };
    }
    delete this.store.magicLinks[token];
    if (Date.now() > entry.expiresAt) {
      this._save();
      return { ok: false, status: 400, error: 'Magic link has expired. Request a new one.' };
    }

    let userId = this.store.usersByEmail[entry.email];
    let user = userId ? this.store.users[userId] : null;
    if (!user) {
      userId = 'usr_' + crypto.randomBytes(10).toString('hex');
      user = {
        id: userId,
        name: entry.name,
        email: entry.email,
        passwordHash: null,
        planId: 'free',
        ownedPacks: [],
        provider: 'magic_link',
        createdAt: Date.now()
      };
      this.store.users[userId] = user;
      this.store.usersByEmail[entry.email] = userId;
    }

    const sessionToken = this._createSession(user.id);
    return { ok: true, user: sanitizeUser(user), token: sessionToken };
  }

  loginWithOAuth({ provider = 'Google', email, name, avatarUrl = null }) {
    const cleanEmail = String(email || 'creator@regaarder.studio').trim().toLowerCase();
    const cleanAvatarUrl = typeof avatarUrl === 'string' && /^https?:\/\//i.test(avatarUrl.trim())
      ? avatarUrl.trim()
      : null;
    let userId = this.store.usersByEmail[cleanEmail];
    let user = userId ? this.store.users[userId] : null;

    if (!user) {
      userId = 'usr_' + crypto.randomBytes(10).toString('hex');
      user = {
        id: userId,
        name: String(name || '').trim() || 'Creator Studio',
        email: cleanEmail,
        avatarUrl: cleanAvatarUrl,
        passwordHash: null,
        planId: 'free',
        ownedPacks: [],
        provider: String(provider || 'Google').toLowerCase(),
        createdAt: Date.now()
      };
      this.store.users[userId] = user;
      this.store.usersByEmail[cleanEmail] = userId;
    } else if (cleanAvatarUrl && user.avatarUrl !== cleanAvatarUrl) {
      user.avatarUrl = cleanAvatarUrl;
      this._save();
    }

    const token = this._createSession(user.id);
    return { ok: true, user: sanitizeUser(user), token };
  }

  getUserBySessionToken(token) {
    if (!token) return null;
    const session = this.store.sessions[token];
    if (!session) return null;
    if (Date.now() > session.expiresAt) {
      delete this.store.sessions[token];
      this._save();
      return null;
    }
    const user = this.store.users[session.userId];
    return sanitizeUser(user);
  }

  logoutSession(token) {
    if (token && this.store.sessions[token]) {
      delete this.store.sessions[token];
      this._save();
    }
    return { ok: true };
  }

  getUserUsage(userId) {
    if (!userId) return { exportsThisMonth: 0, premiumAssetsThisMonth: 0 };
    const key = `${userId}:${currentMonthKey()}`;
    return this.store.usageByUserMonth[key] || { exportsThisMonth: 0, premiumAssetsThisMonth: 0 };
  }

  recordUserExport(userId, { watermarked = true } = {}) {
    if (!userId) return { exportsThisMonth: 0, premiumAssetsThisMonth: 0 };
    const key = `${userId}:${currentMonthKey()}`;
    const current = this.store.usageByUserMonth[key] || { exportsThisMonth: 0, premiumAssetsThisMonth: 0 };
    const next = {
      exportsThisMonth: current.exportsThisMonth + 1,
      premiumAssetsThisMonth: current.premiumAssetsThisMonth + (watermarked ? 0 : 1),
      lastExportAt: Date.now()
    };
    this.store.usageByUserMonth[key] = next;
    this._save();
    return next;
  }

  saveUserProject(userId, projectState) {
    if (!userId) return { ok: false, status: 401, error: 'Authentication required' };
    if (!projectState || typeof projectState !== 'object') {
      return { ok: false, status: 400, error: 'Invalid project payload' };
    }
    const projectId = String(projectState.projectId || `proj_${Date.now()}`);
    const now = Date.now();
    if (!this.store.cloudProjects[userId]) {
      this.store.cloudProjects[userId] = {};
    }
    const record = {
      ...projectState,
      projectId,
      ownerId: userId,
      syncedAt: now,
      savedAt: projectState.savedAt || now
    };
    this.store.cloudProjects[userId][projectId] = record;
    this._save();
    return { ok: true, project: record };
  }

  shareProjectCopy(senderId, email, snapshot) {
    if (!Object.hasOwn(this.store.usersByEmail, email)) return false;
    const recipientId = this.store.usersByEmail[email];
    if (recipientId === senderId || !this.store.users[recipientId]) return false;
    const previous = this.store.cloudProjects[recipientId];
    const projectId = 'proj_' + crypto.randomUUID();
    const now = Date.now();
    this.store.cloudProjects[recipientId] = {
      ...previous,
      [projectId]: { ...snapshot, projectId, ownerId: recipientId, syncedAt: now, savedAt: now }
    };
    try {
      this._save(true);
    } catch (error) {
      if (previous) this.store.cloudProjects[recipientId] = previous;
      else delete this.store.cloudProjects[recipientId];
      throw error;
    }
    return true;
  }

  listUserProjects(userId) {
    if (!userId) return [];
    const map = this.store.cloudProjects[userId] || {};
    return Object.values(map).sort((a, b) => (b.syncedAt || b.savedAt || 0) - (a.syncedAt || a.savedAt || 0));
  }

  getUserProject(userId, projectId) {
    if (!userId || !projectId) return null;
    return this.store.cloudProjects[userId]?.[projectId] || null;
  }

  deleteUserProject(userId, projectId) {
    const projects = this.store.cloudProjects[userId];
    if (!projects || !Object.hasOwn(projects, projectId)) return false;
    const project = projects[projectId];
    delete projects[projectId];
    try {
      this._save(true);
    } catch (error) {
      projects[projectId] = project;
      throw error;
    }
    return true;
  }

  updateUserBilling(userId, patch = {}) {
    const user = this.store.users[userId];
    if (!user) return { ok: false, status: 404, error: 'User not found' };
    if (patch.planId) user.planId = patch.planId;
    if (patch.stripeCustomerId) user.stripeCustomerId = patch.stripeCustomerId;
    if (patch.stripeSubscriptionId) user.stripeSubscriptionId = patch.stripeSubscriptionId;
    if (patch.subscriptionStatus) user.subscriptionStatus = patch.subscriptionStatus;
    if (patch.addPackId) {
      user.ownedPacks = Array.isArray(user.ownedPacks) ? user.ownedPacks : [];
      if (!user.ownedPacks.includes(patch.addPackId)) {
        user.ownedPacks.push(patch.addPackId);
      }
    }
    this._save();
    return { ok: true, user: sanitizeUser(user) };
  }

  findUserByStripeCustomerId(customerId) {
    if (!customerId) return null;
    const found = Object.values(this.store.users).find((u) => u.stripeCustomerId === customerId);
    return found ? sanitizeUser(found) : null;
  }

  recordFunnelEvent(evt = {}) {
    if (!Array.isArray(this.store.funnelEvents)) this.store.funnelEvents = [];
    const entry = {
      id: 'evt_' + crypto.randomBytes(6).toString('hex'),
      event: String(evt.event || 'unknown'),
      variant: evt.variant || 'core',
      userId: evt.userId || null,
      sessionId: evt.sessionId || null,
      meta: evt.meta && typeof evt.meta === 'object' ? evt.meta : {},
      timestamp: Date.now()
    };
    this.store.funnelEvents.push(entry);
    if (this.store.funnelEvents.length > 2000) {
      this.store.funnelEvents = this.store.funnelEvents.slice(-2000);
    }
    this._save();
    return entry;
  }

  getFunnelSummary() {
    const events = Array.isArray(this.store.funnelEvents) ? this.store.funnelEvents : [];
    const byEvent = {};
    const byVariant = {};
    for (const e of events) {
      byEvent[e.event] = (byEvent[e.event] || 0) + 1;
      if (!byVariant[e.variant]) byVariant[e.variant] = {};
      byVariant[e.variant][e.event] = (byVariant[e.variant][e.event] || 0) + 1;
    }
    return { totalEvents: events.length, byEvent, byVariant };
  }

  exportUserData(userId) {
    const user = this.store.users[userId];
    if (!user) return null;
    const cloudProjects = this.listUserProjects(userId);
    const usage = {};
    for (const [k, v] of Object.entries(this.store.usageByUserMonth || {})) {
      if (k.startsWith(`${userId}:`)) usage[k] = v;
    }
    const analyticsEvents = (this.store.funnelEvents || []).filter((e) => e.userId === userId);
    return {
      exportedAt: new Date().toISOString(),
      account: sanitizeUser(user),
      cloudProjects,
      monthlyUsage: usage,
      analyticsEvents
    };
  }

  deleteUserAccount(userId) {
    const user = this.store.users[userId];
    if (!user) return { ok: false, status: 404, error: 'Account not found.' };

    if (user.email) {
      delete this.store.usersByEmail[user.email];
    }
    delete this.store.users[userId];
    delete this.store.cloudProjects[userId];

    for (const [token, sess] of Object.entries(this.store.sessions || {})) {
      if (sess.userId === userId) delete this.store.sessions[token];
    }
    for (const key of Object.keys(this.store.usageByUserMonth || {})) {
      if (key.startsWith(`${userId}:`)) delete this.store.usageByUserMonth[key];
    }
    if (Array.isArray(this.store.funnelEvents)) {
      this.store.funnelEvents = this.store.funnelEvents.filter((e) => e.userId !== userId);
    }

    this._save();
    return { ok: true };
  }
}

module.exports = {
  AuthStore,
  sanitizeUser
};
