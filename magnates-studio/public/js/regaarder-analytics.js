(() => {
  'use strict';

  const VARIANT_KEY = 'regaarder_positioning_variant_v1';
  const SESSION_KEY = 'regaarder_funnel_session_v1';
  const VISITED_KEY = 'regaarder_visited_before_v1';

  const POSITIONING_VARIANTS = {
    core: 'For YouTube creators who need polished visual storytelling, Regaarder turns a template into an editable motion scene you can finish and export quickly.',
    cinematic: 'Make cinematic YouTube visuals without learning a complex motion graphics tool.',
    '3d': 'Turn a template into an editable 3D scene.',
    doc: 'Build documentary maps, evidence boards, and title sequences in minutes.'
  };

  function getOrCreateSessionId() {
    try {
      let sid = sessionStorage.getItem(SESSION_KEY);
      if (!sid) {
        sid = `fs_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        sessionStorage.setItem(SESSION_KEY, sid);
      }
      return sid;
    } catch (_) {
      return `fs_${Date.now()}`;
    }
  }

  function resolveVariant() {
    try {
      const params = new URLSearchParams(window.location.search || '');
      const forced = params.get('pos');
      if (forced && POSITIONING_VARIANTS[forced]) {
        localStorage.setItem(VARIANT_KEY, forced);
        return forced;
      }
      const saved = localStorage.getItem(VARIANT_KEY);
      if (saved && POSITIONING_VARIANTS[saved]) return saved;

      const keys = Object.keys(POSITIONING_VARIANTS);
      const picked = keys[Math.floor(Math.random() * keys.length)] || 'core';
      localStorage.setItem(VARIANT_KEY, picked);
      return picked;
    } catch (_) {
      return 'core';
    }
  }

  const activeVariant = resolveVariant();
  const sessionId = getOrCreateSessionId();

  function track(event, meta = {}) {
    if (!event) return;
    const payload = {
      event,
      variant: activeVariant,
      sessionId,
      meta
    };
    try {
      fetch('/api/analytics/event', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(() => {});
    } catch (_) {}
  }

  function applyPositioningHero() {
    const heroSub = document.querySelector('#home-templates-discovery .rm-library-hero p, #home-templates-discovery p.home-hero-sub');
    if (heroSub && POSITIONING_VARIANTS[activeVariant]) {
      heroSub.dataset.rmPositioningVariant = activeVariant;
      heroSub.textContent = POSITIONING_VARIANTS[activeVariant];
    }
  }

  async function handleCheckoutReturn() {
    try {
      const params = new URLSearchParams(window.location.search || '');
      const status = params.get('rg_checkout_status');
      if (!status) return;

      const returnTo = params.get('rg_return');
      const planId = params.get('planId') || '';
      const packId = params.get('packId') || '';

      if (status === 'success') {
        await window.RegaarderEntitlements?.refresh?.();
        track('checkout_completed', { planId, packId, mode: 'stripe_return' });
        if (returnTo === 'export' && typeof window.openExportStudioModal === 'function') {
          setTimeout(() => window.openExportStudioModal(), 250);
        }
      }

      params.delete('rg_checkout_status');
      params.delete('rg_return');
      params.delete('planId');
      params.delete('packId');
      params.delete('session_id');
      const qs = params.toString();
      const nextUrl = window.location.pathname + (qs ? `?${qs}` : '') + window.location.hash;
      window.history.replaceState({}, '', nextUrl);
    } catch (_) {}
  }

  function initHooks() {
    applyPositioningHero();
    track('positioning_variant_seen', { path: window.location.pathname });

    try {
      if (localStorage.getItem(VISITED_KEY)) {
        track('user_returned');
      } else {
        localStorage.setItem(VISITED_KEY, String(Date.now()));
      }
    } catch (_) {}

    handleCheckoutReturn();

    // Hook template start & export modal open without modifying core signatures
    const origApply = window.applySelectedHomepageTemplate;
    if (typeof origApply === 'function' && !origApply.__rgTracked) {
      const wrapped = function (templateId, ...rest) {
        track('project_started', { templateId });
        return origApply.call(this, templateId, ...rest);
      };
      wrapped.__rgTracked = true;
      window.applySelectedHomepageTemplate = wrapped;
    }

    const origOpenExport = window.openExportStudioModal;
    if (typeof origOpenExport === 'function' && !origOpenExport.__rgTracked) {
      const wrappedExport = function (...args) {
        track('export_screen_opened');
        return origOpenExport.apply(this, args);
      };
      wrappedExport.__rgTracked = true;
      window.openExportStudioModal = wrappedExport;
    }
  }

  window.RegaarderAnalytics = {
    track,
    getVariant: () => activeVariant,
    getVariantsMap: () => ({ ...POSITIONING_VARIANTS })
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHooks);
  } else {
    initHooks();
  }
})();
