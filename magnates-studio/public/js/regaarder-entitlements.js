(() => {
  'use strict';

  const STORAGE_KEY_PROJECT = 'magnates_project_state';
  const STORAGE_KEY_SYNC_META = 'regaarder_project_sync_meta';

  const DEFAULT_ENTITLEMENTS = {
    isAuthenticated: false,
    userId: null,
    planId: 'free',
    planName: 'Free',
    tierRank: 0,
    watermarkRequired: true,
    maxResolution: 720,
    monthlyExportAllowance: 5,
    exportsUsedThisMonth: 0,
    remainingExports: 5,
    monthlyPremiumAssetAllowance: 0,
    premiumAssetsUsedThisMonth: 0,
    remainingPremiumAssets: 0,
    cloudProjectsLimit: 0,
    advanced3dControls: false,
    brandPresets: false,
    commercialRights: 'personal_watermarked',
    ownedPacks: []
  };

  let state = {
    user: null,
    entitlements: { ...DEFAULT_ENTITLEMENTS },
    plans: [],
    licenseTypes: [],
    pendingAuthCallback: null,
    pendingAuthMessage: null,
    loaded: false
  };

  function getSyncMeta() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_SYNC_META) || '{}');
    } catch (_) {
      return {};
    }
  }

  function setSyncMeta(patch) {
    const next = { ...getSyncMeta(), ...patch };
    try {
      localStorage.setItem(STORAGE_KEY_SYNC_META, JSON.stringify(next));
    } catch (_) {}
    emitStateChange();
    return next;
  }

  function emitStateChange() {
    window.dispatchEvent(
      new CustomEvent('regaarder:entitlements-updated', {
        detail: {
          user: state.user,
          entitlements: state.entitlements,
          saveStatus: getSaveStatus()
        }
      })
    );
  }

  function inferTemplateTier(tpl) {
    if (!tpl) return 'free';
    if (tpl.tier === 'free' || tpl.tier === 'creator' || tpl.tier === 'pro') return tpl.tier;

    const id = String(tpl.id || '').toLowerCase();
    const text = `${tpl.title || ''} ${tpl.badge || ''} ${tpl.category || ''}`.toLowerCase();

    if (/native3d|spatial-3d|hp-full|ponzi-minute7|document-3d-fx|pyramid-collapse|fraud-dossier|deal-term-sheet/.test(id) || /3d suite|full documentary|master/.test(text)) {
      return 'pro';
    }
    if (/jani-|vane-|wire-transfer|money-stack|tactical-decode|red-string|forbes-3d|newspaper-3d|corporate-logo-wall/.test(id) || /combo|suite|sequence|3d/.test(text)) {
      return 'creator';
    }
    return 'free';
  }

  function enrichTemplateMetadata(tpl) {
    if (!tpl || typeof tpl !== 'object') return tpl;
    const tier = inferTemplateTier(tpl);
    const licenseType =
      tpl.licenseType ||
      (tier === 'pro' ? 'pro_included' : tier === 'creator' ? 'creator_included' : 'free_standard');

    tpl.tier = tier;
    tpl.tierLabel = tier === 'pro' ? 'Pro' : tier === 'creator' ? 'Creator' : 'Free';
    tpl.licenseType = licenseType;
    tpl.commercialRights = tpl.commercialRights !== undefined ? Boolean(tpl.commercialRights) : true;
    tpl.attributionRequired = tpl.attributionRequired !== undefined ? Boolean(tpl.attributionRequired) : false;
    tpl.previewMode = tier === 'free' ? 'full_free' : 'watermarked_draft';
    tpl.rightsSummary =
      tpl.rightsSummary ||
      (tier === 'free'
        ? 'Editable and exportable for free (watermarked on Free plan; clean on paid plans).'
        : `Preview & edit in draft mode for free. Clean export requires ${tpl.tierLabel} or matching pack.`);
    return tpl;
  }

  function enrichCatalog() {
    if (typeof window.EFFECT_TEMPLATES_DATA === 'undefined' || !Array.isArray(window.EFFECT_TEMPLATES_DATA)) {
      return [];
    }
    for (const tpl of window.EFFECT_TEMPLATES_DATA) {
      enrichTemplateMetadata(tpl);
    }
    return window.EFFECT_TEMPLATES_DATA;
  }

  async function refresh() {
    try {
      const res = await fetch('/api/entitlements', { credentials: 'same-origin' });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          state.user = data.user || null;
          state.entitlements = data.entitlements || { ...DEFAULT_ENTITLEMENTS };
          state.loaded = true;
          emitStateChange();
        }
      }
    } catch (_) {}
    return state.entitlements;
  }

  async function loadPlans() {
    if (state.plans.length) return state.plans;
    try {
      const res = await fetch('/api/pricing/plans', { credentials: 'same-origin' });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          state.plans = data.plans || [];
          state.licenseTypes = data.licenseTypes || [];
        }
      }
    } catch (_) {}
    return state.plans;
  }

  async function syncLocalProjectToCloud() {
    if (!state.user) return { ok: false, reason: 'unauthenticated' };
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PROJECT);
      if (!raw) return { ok: true, skipped: true };
      const projectState = JSON.parse(raw);
      if (!projectState || typeof projectState !== 'object') return { ok: true, skipped: true };

      const res = await fetch('/api/cloud/projects/sync', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectState)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSyncMeta({
          lastCloudSyncAt: data.project?.syncedAt || Date.now(),
          syncedUserId: state.user.id,
          storageMode: 'cloud'
        });
        return { ok: true, project: data.project };
      }
      return { ok: false, error: data.error || 'Sync failed' };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  function markLocalSave(timestamp = Date.now()) {
    setSyncMeta({
      lastLocalSaveAt: timestamp,
      storageMode: state.user ? getSyncMeta().storageMode || 'local' : 'local'
    });
  }

  function markCloudSync(timestamp = Date.now()) {
    setSyncMeta({
      lastCloudSyncAt: timestamp,
      syncedUserId: state.user?.id || null,
      storageMode: 'cloud'
    });
  }

  function getSaveStatus() {
    const meta = getSyncMeta();
    const hasLocal = Boolean(localStorage.getItem(STORAGE_KEY_PROJECT));
    if (state.user) {
      const synced = Boolean(meta.lastCloudSyncAt && meta.syncedUserId === state.user.id);
      return {
        mode: synced ? 'cloud' : 'local_pending_sync',
        label: synced ? 'Cloud synced' : 'Saved on this device',
        warning: synced
          ? 'Your project is backed up to your Regaarder account.'
          : 'Changes are saved locally. Click Sync to back up to your account.'
      };
    }
    return {
      mode: 'local_only',
      label: hasLocal ? 'Saved on this device' : 'Unsaved draft',
      warning: 'Browser-only project: clearing site data or switching devices may lose unsaved work. Sign in to sync and back up.'
    };
  }

  function requireAuthForAction(contextMessage, onAuthed) {
    if (state.user) {
      if (typeof onAuthed === 'function') onAuthed(state.user);
      return true;
    }
    state.pendingAuthMessage = contextMessage || 'Create an account to sync and back up your project.';
    state.pendingAuthCallback = typeof onAuthed === 'function' ? onAuthed : null;
    if (typeof window.openRegaarderAuthModal === 'function') {
      window.openRegaarderAuthModal('signup', state.pendingAuthMessage);
    }
    return false;
  }

  async function completeAuth(user, entitlements) {
    state.user = user || null;
    if (entitlements) state.entitlements = entitlements;
    window.RegaarderAnalytics?.track?.('signup_completed', { provider: user?.provider || 'email' });
    await syncLocalProjectToCloud();
    emitStateChange();
    const cb = state.pendingAuthCallback;
    state.pendingAuthCallback = null;
    state.pendingAuthMessage = null;
    if (typeof cb === 'function') {
      try {
        cb(state.user);
      } catch (err) {
        console.error('[RegaarderEntitlements] Post-auth callback failed:', err);
      }
    }
  }

  async function evaluateExport(options = {}) {
    try {
      const res = await fetch('/api/entitlements/evaluate', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(options)
      });
      if (res.ok) return await res.json();
    } catch (_) {}
    return null;
  }

  window.RegaarderEntitlements = {
    getUser: () => state.user,
    getEntitlements: () => state.entitlements,
    getPlans: () => state.plans,
    getSaveStatus,
    enrichTemplateMetadata,
    enrichCatalog,
    refresh,
    loadPlans,
    syncLocalProjectToCloud,
    markLocalSave,
    markCloudSync,
    requireAuthForAction,
    completeAuth,
    evaluateExport
  };

  // Initial hydration
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      enrichCatalog();
      refresh();
      loadPlans();
    });
  } else {
    enrichCatalog();
    refresh();
    loadPlans();
  }
})();
