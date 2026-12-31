/* On-demand + idle loader for 44 self-contained template engines (~2.23 MB raw).
 * Keeps signed-out landing & initial homepage paint fast while guaranteeing
 * original execution order (script.async = false) before templates open. */
(function () {
  'use strict';

  const ENGINE_SCRIPTS = [
  "js/region-spotlight-engine.js?v=3",
  "js/herald-courtroom-engine.js?v=2",
  "js/editorial-cutout-card-engine.js?v=1",
  "js/regaarder-stage-overlays.js?v=1",
  "js/archival-pedestal-engine.js?v=1",
  "js/corporate-logo-wall-engine.js?v=6",
  "js/google-search-pill-engine.js?v=2",
  "js/google-search-typing-engine.js?v=4",
  "js/imessage-chat-engine.js?v=1",
  "js/device-screen-mockup-engine.js?v=20",
  "js/connection-web-engine.js?v=7",
  "js/window-flythrough-engine.js?v=exec-3d-v3",
  "js/zoom-product-3d-engine.js?v=1",
  "js/jani-cinematic-letterbox-engine.js?v=14",
  "js/kinetic-3d-engine.js?v=1",
  "js/tactical-decode-3d-engine.js?v=2",
  "js/search-3d-engine.js?v=1",
  "js/forbes-3d-engine.js?v=7",
  "js/ponzi-minute7-engine.js?v=4",
  "js/vane-parallax-engine.js?v=1",
  "js/jani-cross-section-engine.js?v=5",
  "js/jani-puzzle-engine.js?v=4",
  "js/money-stack-3d-engine.js?v=4",
  "js/wire-transfer-3d-engine.js?v=1",
  "js/deal-term-sheet-3d-engine.js?v=26",
  "js/pyramid-collapse-3d-engine.js?v=2",
  "js/fraud-dossier-3d-engine.js?v=5",
  "js/red-string-3d-engine.js?v=1",
  "js/checklist-3d-engine.js?v=3",
  "js/instagram-3d-engine.js?v=4",
  "js/jani-grunge-paper-engine.js?v=2",
  "js/hypnotic-vertigo-engine.js?v=1",
  "js/countdown-3d-engine.js?v=1",
  "js/jani-ftx-logo-engine.js?v=1",
  "js/jani-flash-quad-engine.js?v=7",
  "js/jani-spin-flash-glitch-engine.js?v=6",
  "js/regaarder-origins-slow-reveal-engine.js?v=1",
  "js/whip-pan-kinetic-engine.js?v=1",
  "js/aether-3d-objects-engine.js?v=1",
  "js/three-layer-cutout-engine.js?v=6",
  "js/podcast-speaker-split-engine.js?v=13",
  "js/podcast-pip-factcheck-engine.js?v=4",
  "js/stop-motion-collage-engine.js?v=1",
  "js/chronicle-timeline-engine.js?v=1",
  "js/newspaper-3d-engine.js?v=2",
  "js/headline-fly-3d-engine.js?v=7"
];

  let loadPromise = null;
  let loaded = false;

  function loadAll() {
    if (loaded) return Promise.resolve();
    if (loadPromise) return loadPromise;

    loadPromise = new Promise((resolve) => {
      if (!ENGINE_SCRIPTS.length) {
        loaded = true;
        resolve();
        return;
      }
      let remaining = ENGINE_SCRIPTS.length;
      const done = () => {
        remaining--;
        if (remaining <= 0) {
          loaded = true;
          try { window.dispatchEvent(new CustomEvent('rg:engines-loaded')); } catch (_) {}
          resolve();
        }
      };
      const frag = document.createDocumentFragment();
      for (const src of ENGINE_SCRIPTS) {
        const s = document.createElement('script');
        s.src = src;
        // async=false enables parallel HTTP download with strict in-order execution.
        s.async = false;
        s.addEventListener('load', done, { once: true });
        s.addEventListener('error', () => {
          console.warn('[RegaarderEngineLoader] Failed to load:', src);
          done();
        }, { once: true });
        frag.appendChild(s);
      }
      document.head.appendChild(frag);
    });

    return loadPromise;
  }

  function scheduleIdleWarmup() {
    const landing = document.getElementById('rg-landing-overlay');
    // Skip warmup while the signed-out landing page is visible; hideLanding() calls loadAll().
    if (landing && !landing.classList.contains('is-hidden')) return;
    if (document.documentElement.classList.contains('rg-lp-boot')) return;
    const run = () => { void loadAll(); };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(run, { timeout: 2500 });
    } else {
      setTimeout(run, 1200);
    }
  }

  window.RegaarderEngineLoader = {
    count: ENGINE_SCRIPTS.length,
    isLoaded: () => loaded,
    loadAll,
  };

  if (document.readyState === 'complete') {
    setTimeout(scheduleIdleWarmup, 400);
  } else {
    window.addEventListener('load', () => setTimeout(scheduleIdleWarmup, 400), { once: true });
  }
})();
