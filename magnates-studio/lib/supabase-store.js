'use strict';

const crypto = require('crypto');

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const MAGIC_LINK_TTL_MS = 15 * 60 * 1000;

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

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    avatarUrl: resolveAvatarUrl(row.avatar_url || row.avatarUrl, row.email),
    planId: row.plan_id || 'free',
    ownedPacks: Array.isArray(row.owned_packs) ? row.owned_packs : [],
    provider: row.provider || 'email',
    stripeCustomerId: row.stripe_customer_id || null,
    createdAt: row.created_at
  };
}

class SupabaseStore {
  constructor({ url, serviceRoleKey }) {
    this.baseUrl = String(url || '').replace(/\/+$/, '');
    this.key = String(serviceRoleKey || '');
  }

  async _rest(path, { method = 'GET', body = null, prefer = 'return=representation' } = {}) {
    const res = await fetch(`${this.baseUrl}/rest/v1/${path}`, {
      method,
      headers: {
        apikey: this.key,
        Authorization: `Bearer ${this.key}`,
        'Content-Type': 'application/json',
        Prefer: prefer
      },
      ...(body !== null ? { body: JSON.stringify(body) } : {})
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (_) {}
    if (!res.ok) {
      throw new Error(data?.message || data?.error || `Supabase REST error (${res.status})`);
    }
    return data;
  }

  async _createSession(userId) {
    const token = crypto.randomBytes(32).toString('hex');
    const now = Date.now();
    await this._rest('rg_sessions', {
      method: 'POST',
      body: { token, user_id: userId, created_at: now, expires_at: now + SESSION_TTL_MS }
    });
    return token;
  }

  async signupWithEmail({ name, email, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, status: 400, error: 'Please enter a valid email address.' };
    }
    if (!password || String(password).length < 6) {
      return { ok: false, status: 400, error: 'Password must be at least 6 characters.' };
    }

    const existing = await this._rest(`rg_users?email=eq.${encodeURIComponent(cleanEmail)}&select=id`);
    if (Array.isArray(existing) && existing.length > 0) {
      return { ok: false, status: 409, error: 'An account with this email already exists. Please log in.' };
    }

    const userId = 'usr_' + crypto.randomBytes(10).toString('hex');
    const cleanName = String(name || '').trim() || cleanEmail.split('@')[0];
    const rows = await this._rest('rg_users', {
      method: 'POST',
      body: {
        id: userId,
        name: cleanName,
        email: cleanEmail,
        password_hash: hashPassword(password),
        plan_id: 'free',
        owned_packs: [],
        provider: 'email',
        created_at: Date.now()
      }
    });
    const user = sanitizeUser(rows?.[0]);
    const token = await this._createSession(userId);
    return { ok: true, user, token };
  }

  async loginWithEmail({ email, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const rows = await this._rest(`rg_users?email=eq.${encodeURIComponent(cleanEmail)}&select=*`);
    const row = rows?.[0];
    if (!row || !row.password_hash || !verifyPassword(password, row.password_hash)) {
      return { ok: false, status: 401, error: 'Invalid email or password.' };
    }
    const token = await this._createSession(row.id);
    return { ok: true, user: sanitizeUser(row), token };
  }

  async requestMagicLink({ email, name }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, status: 400, error: 'Please enter a valid email address.' };
    }
    const token = crypto.randomBytes(24).toString('hex');
    const expiresAt = Date.now() + MAGIC_LINK_TTL_MS;
    await this._rest('rg_magic_links', {
      method: 'POST',
      body: { token, email: cleanEmail, name: String(name || '').trim() || cleanEmail.split('@')[0], expires_at: expiresAt }
    });
    return { ok: true, token, expiresAt };
  }

  async verifyMagicLink({ token }) {
    const rows = await this._rest(`rg_magic_links?token=eq.${encodeURIComponent(token)}&select=*`);
    const entry = rows?.[0];
    if (!entry) return { ok: false, status: 400, error: 'Magic link is invalid or already used.' };
    await this._rest(`rg_magic_links?token=eq.${encodeURIComponent(token)}`, { method: 'DELETE', prefer: 'return=minimal' });
    if (Date.now() > entry.expires_at) {
      return { ok: false, status: 400, error: 'Magic link has expired. Request a new one.' };
    }

    let userRows = await this._rest(`rg_users?email=eq.${encodeURIComponent(entry.email)}&select=*`);
    let row = userRows?.[0];
    if (!row) {
      const userId = 'usr_' + crypto.randomBytes(10).toString('hex');
      const inserted = await this._rest('rg_users', {
        method: 'POST',
        body: {
          id: userId,
          name: entry.name,
          email: entry.email,
          password_hash: null,
          plan_id: 'free',
          owned_packs: [],
          provider: 'magic_link',
          created_at: Date.now()
        }
      });
      row = inserted?.[0];
    }
    const sessionToken = await this._createSession(row.id);
    return { ok: true, user: sanitizeUser(row), token: sessionToken };
  }

  async loginWithOAuth({ provider = 'Google', email, name, avatarUrl = null }) {
    const cleanEmail = String(email || 'creator@regaarder.studio').trim().toLowerCase();
    const cleanAvatarUrl = typeof avatarUrl === 'string' && /^https?:\/\//i.test(avatarUrl.trim())
      ? avatarUrl.trim()
      : null;
    let userRows = await this._rest(`rg_users?email=eq.${encodeURIComponent(cleanEmail)}&select=*`);
    let row = userRows?.[0];
    if (!row) {
      const userId = 'usr_' + crypto.randomBytes(10).toString('hex');
      const baseBody = {
        id: userId,
        name: String(name || '').trim() || 'Creator Studio',
        email: cleanEmail,
        password_hash: null,
        plan_id: 'free',
        owned_packs: [],
        provider: String(provider || 'Google').toLowerCase(),
        created_at: Date.now()
      };
      let inserted;
      if (cleanAvatarUrl) {
        try {
          inserted = await this._rest('rg_users', {
            method: 'POST',
            body: { ...baseBody, avatar_url: cleanAvatarUrl }
          });
        } catch (err) {
          if (/avatar_url/i.test(String(err.message || ''))) {
            inserted = await this._rest('rg_users', { method: 'POST', body: baseBody });
          } else {
            throw err;
          }
        }
      } else {
        inserted = await this._rest('rg_users', { method: 'POST', body: baseBody });
      }
      row = inserted?.[0];
    } else if (cleanAvatarUrl && row.avatar_url !== cleanAvatarUrl) {
      try {
        const patched = await this._rest(`rg_users?id=eq.${encodeURIComponent(row.id)}`, {
          method: 'PATCH',
          body: { avatar_url: cleanAvatarUrl }
        });
        if (patched?.[0]) row = patched[0];
      } catch (err) {
        if (!/avatar_url/i.test(String(err.message || ''))) {
          throw err;
        }
      }
    }
    if (row && cleanAvatarUrl && !row.avatar_url) {
      row = { ...row, avatar_url: cleanAvatarUrl };
    }
    const token = await this._createSession(row.id);
    return { ok: true, user: sanitizeUser(row), token };
  }

  async getUserBySessionToken(token) {
    if (!token) return null;
    const rows = await this._rest(`rg_sessions?token=eq.${encodeURIComponent(token)}&select=*`);
    const sess = rows?.[0];
    if (!sess) return null;
    if (Date.now() > sess.expires_at) {
      await this._rest(`rg_sessions?token=eq.${encodeURIComponent(token)}`, { method: 'DELETE', prefer: 'return=minimal' });
      return null;
    }
    const userRows = await this._rest(`rg_users?id=eq.${encodeURIComponent(sess.user_id)}&select=*`);
    return sanitizeUser(userRows?.[0]);
  }

  async logoutSession(token) {
    if (token) {
      await this._rest(`rg_sessions?token=eq.${encodeURIComponent(token)}`, { method: 'DELETE', prefer: 'return=minimal' });
    }
    return { ok: true };
  }

  async getUserUsage(userId) {
    if (!userId) return { exportsThisMonth: 0, premiumAssetsThisMonth: 0 };
    const monthKey = currentMonthKey();
    const rows = await this._rest(`rg_usage_monthly?user_id=eq.${encodeURIComponent(userId)}&month_key=eq.${encodeURIComponent(monthKey)}&select=*`);
    const r = rows?.[0];
    return r
      ? { exportsThisMonth: r.exports_this_month, premiumAssetsThisMonth: r.premium_assets_this_month, lastExportAt: r.last_export_at }
      : { exportsThisMonth: 0, premiumAssetsThisMonth: 0 };
  }

  async recordUserExport(userId, { watermarked = true } = {}) {
    if (!userId) return { exportsThisMonth: 0, premiumAssetsThisMonth: 0 };
    const monthKey = currentMonthKey();
    const current = await this.getUserUsage(userId);
    const next = {
      user_id: userId,
      month_key: monthKey,
      exports_this_month: current.exportsThisMonth + 1,
      premium_assets_this_month: current.premiumAssetsThisMonth + (watermarked ? 0 : 1),
      last_export_at: Date.now()
    };
    await this._rest('rg_usage_monthly?on_conflict=user_id,month_key', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates,return=minimal',
      body: next
    });
    return {
      exportsThisMonth: next.exports_this_month,
      premiumAssetsThisMonth: next.premium_assets_this_month,
      lastExportAt: next.last_export_at
    };
  }

  async saveUserProject(userId, projectState) {
    if (!userId) return { ok: false, status: 401, error: 'Authentication required' };
    if (!projectState || typeof projectState !== 'object') {
      return { ok: false, status: 400, error: 'Invalid project payload' };
    }
    const projectId = String(projectState.projectId || `proj_${Date.now()}`);
    const now = Date.now();
    const record = { ...projectState, projectId, ownerId: userId, syncedAt: now, savedAt: projectState.savedAt || now };
    await this._rest('rg_cloud_projects?on_conflict=user_id,project_id', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates,return=minimal',
      body: {
        user_id: userId,
        project_id: projectId,
        project_name: projectState.projectName || 'Untitled Project',
        state: record,
        saved_at: record.savedAt,
        synced_at: now
      }
    });
    return { ok: true, project: record };
  }

  async listUserProjects(userId) {
    if (!userId) return [];
    const rows = await this._rest(`rg_cloud_projects?user_id=eq.${encodeURIComponent(userId)}&order=synced_at.desc&select=state`);
    return (rows || []).map((r) => r.state);
  }

  async getUserProject(userId, projectId) {
    if (!userId || !projectId) return null;
    const rows = await this._rest(`rg_cloud_projects?user_id=eq.${encodeURIComponent(userId)}&project_id=eq.${encodeURIComponent(projectId)}&select=state`);
    return rows?.[0]?.state || null;
  }

  async updateUserBilling(userId, patch = {}) {
    const rows = await this._rest(`rg_users?id=eq.${encodeURIComponent(userId)}&select=*`);
    const existing = rows?.[0];
    if (!existing) return { ok: false, status: 404, error: 'User not found' };

    const updateBody = {};
    if (patch.planId) updateBody.plan_id = patch.planId;
    if (patch.stripeCustomerId) updateBody.stripe_customer_id = patch.stripeCustomerId;
    if (patch.stripeSubscriptionId) updateBody.stripe_subscription_id = patch.stripeSubscriptionId;
    if (patch.subscriptionStatus) updateBody.subscription_status = patch.subscriptionStatus;
    if (patch.addPackId) {
      const packs = Array.isArray(existing.owned_packs) ? [...existing.owned_packs] : [];
      if (!packs.includes(patch.addPackId)) packs.push(patch.addPackId);
      updateBody.owned_packs = packs;
    }

    const updated = await this._rest(`rg_users?id=eq.${encodeURIComponent(userId)}`, {
      method: 'PATCH',
      body: updateBody
    });
    return { ok: true, user: sanitizeUser(updated?.[0] || existing) };
  }

  async findUserByStripeCustomerId(customerId) {
    if (!customerId) return null;
    const rows = await this._rest(`rg_users?stripe_customer_id=eq.${encodeURIComponent(customerId)}&select=*`);
    return sanitizeUser(rows?.[0]);
  }

  async recordFunnelEvent(evt = {}) {
    const entry = {
      id: 'evt_' + crypto.randomBytes(6).toString('hex'),
      event: String(evt.event || 'unknown'),
      variant: evt.variant || 'core',
      user_id: evt.userId || null,
      session_id: evt.sessionId || null,
      meta: evt.meta && typeof evt.meta === 'object' ? evt.meta : {},
      created_at: Date.now()
    };
    await this._rest('rg_funnel_events', { method: 'POST', prefer: 'return=minimal', body: entry });
    return { ...entry, userId: entry.user_id, sessionId: entry.session_id, timestamp: entry.created_at };
  }

  async getFunnelSummary() {
    const rows = await this._rest('rg_funnel_events?order=created_at.desc&limit=2000&select=event,variant');
    const byEvent = {};
    const byVariant = {};
    for (const e of rows || []) {
      byEvent[e.event] = (byEvent[e.event] || 0) + 1;
      if (!byVariant[e.variant]) byVariant[e.variant] = {};
      byVariant[e.variant][e.event] = (byVariant[e.variant][e.event] || 0) + 1;
    }
    return { totalEvents: (rows || []).length, byEvent, byVariant };
  }

  async exportUserData(userId) {
    const rows = await this._rest(`rg_users?id=eq.${encodeURIComponent(userId)}&select=*`);
    const user = sanitizeUser(rows?.[0]);
    if (!user) return null;
    const cloudProjects = await this.listUserProjects(userId);
    const usageRows = await this._rest(`rg_usage_monthly?user_id=eq.${encodeURIComponent(userId)}&select=*`);
    const eventRows = await this._rest(`rg_funnel_events?user_id=eq.${encodeURIComponent(userId)}&select=*`);
    return {
      exportedAt: new Date().toISOString(),
      account: user,
      cloudProjects,
      monthlyUsage: usageRows || [],
      analyticsEvents: eventRows || []
    };
  }

  async deleteUserAccount(userId) {
    const rows = await this._rest(`rg_users?id=eq.${encodeURIComponent(userId)}&select=id`);
    if (!rows || rows.length === 0) return { ok: false, status: 404, error: 'Account not found.' };
    await this._rest(`rg_users?id=eq.${encodeURIComponent(userId)}`, { method: 'DELETE', prefer: 'return=minimal' });
    return { ok: true };
  }
}

module.exports = { SupabaseStore };
