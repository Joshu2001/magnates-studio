/**
 * ============================================================================
 * REGAARDER STUDIO — ASSETS & TOOLS WORKBENCH STUDIO
 * ============================================================================
 * Ported from Regaarder-Motion (asset-workbench.js, asset-catalog.js,
 * asset-manifest.json) into Magnates Studio's unified stage, 4-Tab Contextual
 * Inspector, and design system tokens.
 *
 * Features:
 *   1. Central Project Media & Asset Registry with Review Filters & Search.
 *   2. 3D Image Animator Studio (flat 2D image projected onto 3D perspective plane).
 *   3. Manual Cutout Studio (interactive canvas polygon contouring with live feather & alpha export).
 * ============================================================================
 */
(function () {
  'use strict';

  // 1. STATE & STORAGE
  const DB_NAME = 'regaarder-assets-db';
  const DB_VERSION = 1;

  let manifestAssets = [];
  let userAssets = [];
  const assetOverrides = {};
  const assetMedia = new Map();

  try {
    const raw = localStorage.getItem('motion-user-assets');
    if (raw) userAssets = JSON.parse(raw);
  } catch (e) {}

  // Fetch asset-manifest.json if available
  fetch('asset-manifest.json?v=motion-v70')
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (data && Array.isArray(data.assets)) {
        manifestAssets = data.assets;
        restoreStoredBlobs();
      }
    })
    .catch(() => {});

  // IndexedDB Helper for Large Blobs
  function openAssetDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('assets')) {
          db.createObjectStore('assets');
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveStoredBlob(key, blob) {
    try {
      const db = await openAssetDB();
      const tx = db.transaction('assets', 'readwrite');
      tx.objectStore('assets').put(blob, key);
      return new Promise((res) => {
        tx.oncomplete = () => res(true);
        tx.onerror = () => res(false);
      });
    } catch (e) {
      return false;
    }
  }

  async function restoreStoredBlobs() {
    try {
      const db = await openAssetDB();
      const tx = db.transaction('assets', 'readonly');
      const store = tx.objectStore('assets');
      const all = getAllAssets();
      all.forEach((a) => {
        const req = store.get('studio-' + a.id);
        req.onsuccess = () => {
          if (req.result instanceof Blob) {
            assetOverrides[a.id] = URL.createObjectURL(req.result);
            assetMedia.delete(a.id);
          }
        };
      });
    } catch (e) {}
  }

  function getAllAssets() {
    return [...manifestAssets, ...userAssets];
  }

  function getAssetById(id) {
    return getAllAssets().find((a) => a.id === id);
  }

  function getAssetURL(a) {
    if (!a) return '';
    return assetOverrides[a.id] || a.src || '';
  }

  function getMediaElement(id) {
    if (assetMedia.has(id)) return assetMedia.get(id);
    const a = getAssetById(id);
    if (!a) return null;
    const url = getAssetURL(a);
    if (!url) return null;

    if (a.kind === 'video') {
      const v = document.createElement('video');
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.preload = 'auto';
      v.src = url;
      assetMedia.set(id, v);
      return v;
    } else {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onerror = () => {
        if (img.crossOrigin) {
          img.crossOrigin = null;
          img.src = url;
        } else {
          img._rgFailed = true;
        }
      };
      img.src = url;
      assetMedia.set(id, img);
      return img;
    }
  }

  function isMediaReady(media) {
    if (!media) return false;
    if (media instanceof HTMLVideoElement) return media.readyState >= 2;
    return media.complete && media.naturalWidth > 0;
  }

  function ensureWorkbenchStyles() {
    if (document.getElementById('rg-workbench-theme')) return;
    const st = document.createElement('style');
    st.id = 'rg-workbench-theme';
    st.textContent = `
      #modal-regaarder-assets-tools, #modal-regaarder-assets-tools * { box-sizing: border-box; }
      #modal-regaarder-assets-tools .vector-modal-box { background: #07080f !important; color: #f1f5f9; }
      #modal-regaarder-assets-tools .rg-global-topbar { background: #0a0b12 !important; border-bottom: 1px solid rgba(255,255,255,0.08) !important; }
      #modal-regaarder-assets-tools #workbench-tab-content { background: #07080f !important; }
      #modal-regaarder-assets-tools aside { background: #0a0b12 !important; border-left: 1px solid rgba(255,255,255,0.08) !important; }
      #modal-regaarder-assets-tools .rg-control-row { display: flex; flex-direction: column; gap: 5px; width: 100%; min-width: 0; }
      #modal-regaarder-assets-tools .rg-control-label { font-size: 11px; font-weight: 600; color: #9ca3b8; }
      #modal-regaarder-assets-tools .rg-input-text,
      #modal-regaarder-assets-tools .rg-select {
        width: 100%; min-width: 0; height: 32px; padding: 0 10px;
        border-radius: 8px; border: 1px solid rgba(255,255,255,0.12);
        background: #141622; color: #f1f5f9; font-family: inherit; font-size: 12px; outline: none;
      }
      #modal-regaarder-assets-tools .rg-input-text:focus,
      #modal-regaarder-assets-tools .rg-select:focus { border-color: #8b5cf6; box-shadow: 0 0 0 2px rgba(139,92,246,0.2); }
      #modal-regaarder-assets-tools .rg-slider { width: 100%; accent-color: #8b5cf6; cursor: pointer; }
      #modal-regaarder-assets-tools #btn-close-assets-studio { white-space: nowrap; flex-shrink: 0; }
    `;
    document.head.appendChild(st);
  }

  // 2. MAIN WORKBENCH MODAL
  let activeTab = 'registry'; // 'registry' | 'animator' | 'cutout'
  let currentSearchQuery = '';
  let currentReviewFilter = 'all';

  function openAssetsToolsStudio(initialTab = 'registry', targetAssetId = null) {
    ensureWorkbenchStyles();
    activeTab = initialTab;
    let modal = document.getElementById('modal-regaarder-assets-tools');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-regaarder-assets-tools';
      modal.className = 'vector-export-modal rg-shell-mounted';
      modal.style.cssText = 'display: none; z-index: 100010; backdrop-filter: blur(14px); background: rgba(5,6,12,0.96); padding: 0; overflow: hidden;';
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="vector-modal-box rg-aw-shell" style="width: 100vw; max-width: 100vw; height: 100vh; max-height: 100vh; display: flex; flex-direction: column; background: #0A0A12; border: none; border-radius: 0; overflow: hidden;">
        <!-- Top Studio Bar -->
        <header class="rg-global-topbar rg-aw-topbar">
          <div class="rg-aw-topbar-left">
            <div class="rg-aw-brand">
              <span class="rg-aw-brand-ico" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
              </span>
              <span class="rg-aw-brand-title">Assets &amp; Tools</span>
            </div>

            <!-- Segmented Top Tabs -->
            <div class="rg-aw-tabs" role="tablist" aria-label="Assets workbench views">
              <button type="button" class="btn-workbench-tab rg-aw-tab ${activeTab === 'registry' ? 'active' : ''}" data-tab="registry" role="tab" aria-selected="${activeTab === 'registry'}">Asset Registry</button>
              <button type="button" class="btn-workbench-tab rg-aw-tab ${activeTab === 'animator' ? 'active' : ''}" data-tab="animator" role="tab" aria-selected="${activeTab === 'animator'}">3D Image Animator</button>
              <button type="button" class="btn-workbench-tab rg-aw-tab" data-tab="cutout" role="tab" aria-selected="false">Edit Cutout ↗</button>
            </div>
          </div>

          <div class="rg-aw-topbar-right">
            <button type="button" class="rg-aw-btn is-primary" id="btn-workbench-upload">+ Upload Media</button>
            <input type="file" id="file-workbench-upload" accept="image/*,video/mp4,video/webm" style="display: none;">
            <button type="button" class="rg-aw-btn" id="btn-export-recipe-json">Export JSON</button>
            <button type="button" class="rg-aw-close" id="btn-close-assets-studio" title="Close (Esc)" aria-label="Close Assets">&times;</button>
          </div>
        </header>

        <!-- Main Body Content Area -->
        <div id="workbench-tab-content" class="rg-aw-body"></div>
      </div>
    `;

    // Bind Tab Switching (Edit Cutout opens the single unified Edit Cutout modal directly!)
    modal.querySelectorAll('.btn-workbench-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const nextTab = tab.getAttribute('data-tab');
        if (nextTab === 'cutout') {
          openUnifiedEditCutout(targetAssetId);
          return;
        }
        activeTab = nextTab;
        modal.querySelectorAll('.btn-workbench-tab').forEach((t) => {
          const isAct = t.getAttribute('data-tab') === activeTab;
          t.classList.toggle('active', isAct);
          t.setAttribute('aria-selected', String(isAct));
        });
        renderWorkbenchTabContent(targetAssetId);
      });
    });

    // Upload Media Button
    const uploadBtn = document.getElementById('btn-workbench-upload');
    const uploadInput = document.getElementById('file-workbench-upload');
    if (uploadBtn && uploadInput) {
      uploadBtn.addEventListener('click', () => {
        uploadInput.value = '';
        uploadInput.click();
      });
      uploadInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        await handleMediaUpload(file);
        renderWorkbenchTabContent();
      });
    }

    // Segmented Top Tabs & Export JSON (Blob-backed for full 401-asset export)
    const exportBtn = document.getElementById('btn-export-recipe-json');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        try {
          const recipe = {
            schemaVersion: 1,
            style: 'regaarder-studio',
            assets: getAllAssets(),
            imageMotion,
            exportedAt: new Date().toISOString()
          };
          const blob = new Blob([JSON.stringify(recipe, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'regaarder-studio-assets.json';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1500);
          window.showTextTimingAlert?.('Exported regaarder-studio-assets.json', 'success');
        } catch (err) {
          console.error('[AssetsWorkbench] Export JSON failed:', err);
          window.showTextTimingAlert?.('Export failed — see console.', 'error');
        }
      });
    }

    // Close Button
    const closeBtn = document.getElementById('btn-close-assets-studio');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        stopWorkbenchTimers();
      });
    }

    modal.style.display = 'flex';
    renderWorkbenchTabContent(targetAssetId);
  }

  async function handleMediaUpload(file) {
    const id = 'user-' + Date.now().toString(36);
    const kind = file.type.startsWith('video/') ? 'video' : 'image';
    const newAsset = {
      id,
      label: file.name.replace(/\.[^/.]+$/, ''),
      src: '',
      kind,
      alpha: false,
      method: 'uploaded user media',
      active: true,
      reviewStatus: 'accepted'
    };

    await saveStoredBlob('studio-' + id, file);
    assetOverrides[id] = URL.createObjectURL(file);
    userAssets.push(newAsset);
    try {
      localStorage.setItem('motion-user-assets', JSON.stringify(userAssets));
    } catch (e) {}
    return id;
  }

  function stopWorkbenchTimers() {
    animatorPlaying = false;
  }

  // 3. TAB 1: ASSET REGISTRY VIEW (Unified Regaarder Motion UI — fixes collapsed grid rows!)
  function renderAssetRegistryView(host) {
    const all = getAllAssets();
    const isCutoutAsset = (a) => !!(a.alpha || (a.method && a.method.toLowerCase().includes('alpha')));

    host.innerHTML = `
      <div class="rg-aw-registry">
        <div class="rg-aw-controls">
          <div class="rg-aw-search-wrap">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
            <input type="text" id="asset-search-input" value="${escapeHtml(currentSearchQuery)}" placeholder="Search assets, tags, or methods...">
          </div>

          <div class="rg-aw-filter-pills" role="group" aria-label="Filter assets">
            ${[
              ['all', `All (${all.length})`],
              ['accepted', 'Accepted'],
              ['cutouts', 'Cutouts'],
              ['videos', 'Video'],
              ['alternate', 'Alternates'],
              ['rejected', 'Archived']
            ].map(([val, label]) => `
              <button type="button" class="rg-aw-pill ${currentReviewFilter === val ? 'is-active' : ''}" data-aw-filter="${val}">${label}</button>
            `).join('')}
          </div>
        </div>

        <div class="rg-aw-scroll">
          <div id="rg-aw-asset-grid" class="rg-aw-grid"></div>
        </div>
      </div>
    `;

    const gridEl = host.querySelector('#rg-aw-asset-grid');
    const paintGrid = () => {
      if (!gridEl) return;
      const q = currentSearchQuery.trim().toLowerCase();
      const filtered = all.filter((a) => {
        const matchesQ = !q || (a.label + ' ' + (a.src || '') + ' ' + (a.method || '')).toLowerCase().includes(q);
        if (!matchesQ) return false;
        if (currentReviewFilter === 'all') return true;
        if (currentReviewFilter === 'cutouts') return isCutoutAsset(a);
        if (currentReviewFilter === 'videos') return a.kind === 'video';
        return a.reviewStatus === currentReviewFilter;
      });

      if (!filtered.length) {
        gridEl.innerHTML = `
          <div class="rg-aw-empty">
            <strong>No matching assets</strong>
            <span>Try a different search term or switch the filter above.</span>
          </div>
        `;
        return;
      }

      gridEl.innerHTML = filtered.map((a) => {
        const rawUrl = getAssetURL(a);
        const isCutout = isCutoutAsset(a);
        const isVideo = a.kind === 'video';
        const isImage = !isVideo && a.kind !== 'documentation' && a.kind !== 'text' && !/\.(txt|md|json)$/i.test(rawUrl || '');
        const fallback1 = rawUrl && rawUrl.startsWith('assets/') && !rawUrl.startsWith('assets/regaarder-motion/')
          ? 'assets/regaarder-motion/' + rawUrl.slice('assets/'.length)
          : '';
        const fallback2 = rawUrl && rawUrl.startsWith('assets/') && !rawUrl.startsWith('assets/final-chapter/')
          ? 'assets/final-chapter/' + rawUrl.slice('assets/'.length)
          : '';
        const docIcon = `<span class="rg-aw-thumb-fallback"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" style="opacity:0.55;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg><span>${escapeHtml(a.kind || 'media')}</span></span>`;
        return `
          <article class="asset-card-item rg-aw-card">
            <div class="rg-aw-thumb${isCutout ? ' is-cutout' : ''}">
              ${rawUrl && isVideo
                ? `<video src="${escapeHtml(rawUrl)}" muted playsinline preload="metadata"></video>`
                : (rawUrl && isImage
                  ? `<img src="${escapeHtml(rawUrl)}" data-fb1="${escapeHtml(fallback1)}" data-fb2="${escapeHtml(fallback2)}" alt="${escapeHtml(a.label)}" loading="lazy" decoding="async">`
                  : docIcon)}
              ${isCutout ? '<span class="rg-aw-badge">Cutout</span>' : (isVideo ? '<span class="rg-aw-badge is-video">Video</span>' : '')}
            </div>
            <div class="rg-aw-card-body">
              <div class="rg-aw-card-meta">
                <strong title="${escapeHtml(a.label)}">${escapeHtml(a.label)}</strong>
                <small>${escapeHtml(a.method || a.kind || 'Media asset')}</small>
              </div>
              <div class="rg-aw-card-actions">
                <button type="button" class="rg-aw-card-btn btn-animate-asset" data-id="${escapeHtml(a.id)}">Animate 3D</button>
                ${!isVideo && isImage ? `<button type="button" class="rg-aw-card-btn btn-cutout-asset" data-id="${escapeHtml(a.id)}">Cutout</button>` : ''}
                ${rawUrl ? `<a href="${escapeHtml(rawUrl)}" download="${escapeHtml(a.label)}" class="rg-aw-card-icon" title="Download source" aria-label="Download ${escapeHtml(a.label)}">↓</a>` : ''}
              </div>
            </div>
          </article>
        `;
      }).join('');

      // Gracefully resolve moved manifest files (assets/regaarder-motion/*, assets/final-chapter/*)
      // and swap any unavailable asset to a clean placeholder instead of a broken-image icon.
      gridEl.querySelectorAll('.rg-aw-thumb img').forEach((img) => {
        img.addEventListener('error', () => {
          const fb1 = img.getAttribute('data-fb1');
          const fb2 = img.getAttribute('data-fb2');
          if (fb1) {
            img.removeAttribute('data-fb1');
            img.src = fb1;
            return;
          }
          if (fb2) {
            img.removeAttribute('data-fb2');
            img.src = fb2;
            return;
          }
          const wrap = img.parentElement;
          img.remove();
          if (wrap && !wrap.querySelector('.rg-aw-thumb-fallback')) {
            const ph = document.createElement('span');
            ph.className = 'rg-aw-thumb-fallback';
            ph.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" style="opacity:0.45;"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg><span>Preview unavailable</span>';
            wrap.prepend(ph);
          }
        });
      });

      gridEl.querySelectorAll('.btn-animate-asset').forEach((b) => {
        b.addEventListener('click', () => openAssetsToolsStudio('animator', b.getAttribute('data-id')));
      });
      gridEl.querySelectorAll('.btn-cutout-asset').forEach((b) => {
        b.addEventListener('click', () => openUnifiedEditCutout(b.getAttribute('data-id')));
      });
    };

    paintGrid();

    // Update grid only so typing in the search bar never steals focus!
    host.querySelector('#asset-search-input')?.addEventListener('input', (e) => {
      currentSearchQuery = e.target.value;
      paintGrid();
    });

    host.querySelectorAll('[data-aw-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentReviewFilter = btn.getAttribute('data-aw-filter') || 'all';
        host.querySelectorAll('[data-aw-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
        paintGrid();
      });
    });
  }

  // 4. TAB 2: 3D IMAGE ANIMATOR STUDIO
  let animatorAssetId = null;
  let animatorTime = 0;
  let animatorPlaying = false;
  let animatorLast = 0;
  let animatorPickMode = null; // 'start' | 'end' | 'trace'
  let animatorTracedPoints = [];

  const DEFAULT_IMAGE_MOTION = {
    cityDuration: 8,
    cityFlyTime: 8,
    cityStartDistance: 24,
    cityEndDistance: 16,
    cityStartElevation: 45,
    cityEndElevation: 80,
    cityRoll: -8,
    cityEndRoll: 0,
    cityHeading: 0,
    cityTurns: 0.15,
    cityEdgeBlur: 4,
    cityStartU: 0.5,
    cityStartV: 0.5,
    cityEndU: 0.5,
    cityEndV: 0.5,
    cityRegions: []
  };

  let imageMotion = { ...DEFAULT_IMAGE_MOTION };

  const ANIMATOR_PRESETS = [
    { id: 'push', label: 'Slow Push-In', vals: { cityStartDistance: 28, cityEndDistance: 16, cityStartElevation: 12, cityEndElevation: 22, cityRoll: 0, cityEndRoll: 0 } },
    { id: 'orbit', label: '3D Orbit', vals: { cityStartDistance: 24, cityEndDistance: 18, cityStartElevation: 32, cityEndElevation: 48, cityRoll: -10, cityEndRoll: 8 } },
    { id: 'drone', label: 'Drone Dive', vals: { cityStartDistance: 36, cityEndDistance: 14, cityStartElevation: 62, cityEndElevation: 18, cityRoll: -6, cityEndRoll: 0 } },
    { id: 'top', label: 'Top-Down', vals: { cityStartDistance: 26, cityEndDistance: 20, cityStartElevation: 70, cityEndElevation: 52, cityRoll: 0, cityEndRoll: 0 } },
    { id: 'drift', label: 'Dutch Drift', vals: { cityStartDistance: 22, cityEndDistance: 19, cityStartElevation: 20, cityEndElevation: 34, cityRoll: -8, cityEndRoll: 6 } }
  ];

  function resolveAnimatorMedia(id) {
    let media = id ? getMediaElement(id) : null;
    if (media && isMediaReady(media)) return media;
    // Try safe bundled portraits/references so the 3D stage is NEVER blank
    const bundledFallbacks = ['/portrait_cutout_clean.png', '/hiker_parallax_reference.png', '/printer_hero_cutout.png'];
    if (!window.__rgAwFallbackImgs) {
      window.__rgAwFallbackImgs = bundledFallbacks.map((src) => {
        const im = new Image();
        im.src = src;
        return im;
      });
    }
    const readyFb = window.__rgAwFallbackImgs.find((im) => im.complete && im.naturalWidth > 0);
    return readyFb || null;
  }

  function openUnifiedEditCutout(assetId) {
    const asset = assetId ? getAssetById(assetId) : getAllAssets().find((a) => a.kind === 'image');
    let src = asset ? getAssetURL(asset) : '';
    if (!src || (src.startsWith('assets/') && !src.startsWith('assets/regaarder-motion/'))) {
      src = src ? ('assets/regaarder-motion/' + src.slice('assets/'.length)) : '/portrait_cutout_clean.png';
    }
    // Close the workbench overlay so the real Edit Cutout modal sits cleanly on top
    const wbModal = document.getElementById('modal-assets-tools-studio');
    if (wbModal) wbModal.style.display = 'none';
    stopWorkbenchTimers();

    if (typeof window.openCutoutTraceEditor === 'function') {
      window.openCutoutTraceEditor(src || '/portrait_cutout_clean.png');
    } else if (typeof window.openImageCutoutEditor === 'function') {
      window.openImageCutoutEditor(src || '/portrait_cutout_clean.png');
    } else {
      const m = document.getElementById('modal-image-cutout-editor');
      if (m) m.style.display = 'flex';
    }
  }

  function renderImageAnimatorView(host, initialAssetId) {
    if (initialAssetId) animatorAssetId = initialAssetId;
    if (!animatorAssetId) {
      const first = getAllAssets().find((a) => a.kind === 'image');
      if (first) animatorAssetId = first.id;
    }

    const imageAssets = getAllAssets().filter((a) => a.kind === 'image');

    host.innerHTML = `
      <div class="rg-aw-anim-layout">
        <!-- Left Stage & Scrubber -->
        <div class="rg-aw-anim-stage-col">
          <div class="rg-aw-anim-stage-wrap">
            <div class="rg-aw-anim-canvas-box">
              <canvas id="animator-canvas" width="960" height="540"></canvas>
              <span class="rg-aw-anim-badge">3D Projection · 16:9</span>
            </div>
          </div>

          <div class="rg-aw-anim-transport">
            <button type="button" id="btn-animator-play" class="rg-aw-play-btn" title="Play / Pause">
              <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            </button>
            <input type="range" id="animator-timeline-scrub" class="ts-uni-slider rg-aw-scrub" min="0" max="${imageMotion.cityDuration}" step="0.02" value="${animatorTime}">
            <span id="animator-clock" class="rg-aw-clock">${animatorTime.toFixed(1)}s / ${imageMotion.cityDuration}s</span>
          </div>
        </div>

        <!-- Right Controls Inspector (Unified Regaarder Motion UI) -->
        <aside class="rg-aw-anim-sidebar">
          <div class="rg-aw-anim-sb-head">
            <span>3D Camera Rig</span>
            <select id="animator-asset-picker" class="rg-aw-select">
              ${imageAssets.map((a) => `<option value="${escapeHtml(a.id)}" ${a.id === animatorAssetId ? 'selected' : ''}>${escapeHtml(a.label)}</option>`).join('')}
            </select>
          </div>

          <div class="rg-aw-anim-sb-body">
            <div class="rg-aw-sec">
              <span class="rg-aw-sec-title">Camera Presets</span>
              <div class="rg-aw-preset-grid">
                ${ANIMATOR_PRESETS.map((p) => `<button type="button" class="rg-aw-preset-btn" data-anim-preset="${p.id}">${p.label}</button>`).join('')}
              </div>
            </div>

            <div class="rg-aw-sec">
              <span class="rg-aw-sec-title">Timing &amp; Distance</span>
              <label class="rg-aw-field">
                <span>Duration <em id="lbl-anim-dur">${imageMotion.cityDuration}s</em></span>
                <input type="range" class="ts-uni-slider" id="ctl-anim-dur" min="2" max="20" step="0.5" value="${imageMotion.cityDuration}">
              </label>
              <label class="rg-aw-field">
                <span>Start tilt <em id="lbl-anim-stilt">${imageMotion.cityStartElevation}°</em></span>
                <input type="range" class="ts-uni-slider" id="ctl-anim-start-tilt" min="0" max="80" step="1" value="${imageMotion.cityStartElevation}">
              </label>
              <label class="rg-aw-field">
                <span>End tilt <em id="lbl-anim-etilt">${imageMotion.cityEndElevation}°</em></span>
                <input type="range" class="ts-uni-slider" id="ctl-anim-end-tilt" min="0" max="80" step="1" value="${imageMotion.cityEndElevation}">
              </label>
              <label class="rg-aw-field">
                <span>Start roll <em id="lbl-anim-sroll">${imageMotion.cityRoll}°</em></span>
                <input type="range" class="ts-uni-slider" id="ctl-anim-start-roll" min="-30" max="30" step="1" value="${imageMotion.cityRoll}">
              </label>
              <label class="rg-aw-field">
                <span>End roll <em id="lbl-anim-eroll">${imageMotion.cityEndRoll}°</em></span>
                <input type="range" class="ts-uni-slider" id="ctl-anim-end-roll" min="-30" max="30" step="1" value="${imageMotion.cityEndRoll}">
              </label>
              <label class="rg-aw-field">
                <span>Edge vignette <em id="lbl-anim-blur">${imageMotion.cityEdgeBlur}</em></span>
                <input type="range" class="ts-uni-slider" id="ctl-anim-blur" min="0" max="25" step="1" value="${imageMotion.cityEdgeBlur}">
              </label>
            </div>

            <div class="rg-aw-sec">
              <span class="rg-aw-sec-title">Focus &amp; Color Split</span>
              <div class="rg-aw-btn-row">
                <button type="button" class="rg-aw-card-btn" id="btn-pick-start-focus">Start Focus</button>
                <button type="button" class="rg-aw-card-btn" id="btn-pick-end-focus">End Focus</button>
              </div>
              <div id="anim-pick-status" class="rg-aw-status"></div>
              <div class="rg-aw-btn-row">
                <button type="button" class="rg-aw-card-btn" id="btn-add-anim-split">+ Color Split</button>
                <button type="button" class="rg-aw-card-btn" id="btn-clear-anim-regions">Clear</button>
              </div>
            </div>

            <button type="button" class="rg-aw-btn is-primary" id="btn-download-image-motion" style="width:100%;height:34px;margin-top:auto;">
              Export Motion JSON
            </button>
          </div>
        </aside>
      </div>
    `;

    // Wire live slider controls
    const bindAnimSlider = (id, key, lblId, suffix) => {
      const el = host.querySelector('#' + id);
      el?.addEventListener('input', (e) => {
        const val = Number(e.target.value);
        imageMotion[key] = val;
        if (key === 'cityDuration') {
          imageMotion.cityFlyTime = val;
          const sc = document.getElementById('animator-timeline-scrub');
          if (sc) sc.max = String(val);
        }
        const lbl = host.querySelector('#' + lblId);
        if (lbl) lbl.textContent = val + suffix;
      });
    };
    bindAnimSlider('ctl-anim-dur', 'cityDuration', 'lbl-anim-dur', 's');
    bindAnimSlider('ctl-anim-start-tilt', 'cityStartElevation', 'lbl-anim-stilt', '°');
    bindAnimSlider('ctl-anim-end-tilt', 'cityEndElevation', 'lbl-anim-etilt', '°');
    bindAnimSlider('ctl-anim-start-roll', 'cityRoll', 'lbl-anim-sroll', '°');
    bindAnimSlider('ctl-anim-end-roll', 'cityEndRoll', 'lbl-anim-eroll', '°');
    bindAnimSlider('ctl-anim-blur', 'cityEdgeBlur', 'lbl-anim-blur', '');

    host.querySelectorAll('[data-anim-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = ANIMATOR_PRESETS.find((x) => x.id === btn.dataset.animPreset);
        if (!p) return;
        Object.assign(imageMotion, p.vals);
        host.querySelectorAll('[data-anim-preset]').forEach((b) => b.classList.toggle('is-active', b === btn));
        animatorTime = 0;
        animatorPlaying = true;
        renderImageAnimatorView(host, animatorAssetId);
      });
    });

    const canvas = document.getElementById('animator-canvas');
    if (canvas) {
      canvas.addEventListener('click', (e) => {
        if (!animatorPickMode) return;
        const r = canvas.getBoundingClientRect();
        const u = (e.clientX - r.left) / r.width;
        const v = (e.clientY - r.top) / r.height;
        if (animatorPickMode === 'start') {
          imageMotion.cityStartU = u;
          imageMotion.cityStartV = v;
        } else if (animatorPickMode === 'end') {
          imageMotion.cityEndU = u;
          imageMotion.cityEndV = v;
        }
        animatorPickMode = null;
        const st = document.getElementById('anim-pick-status');
        if (st) st.textContent = 'Focus point saved.';
        setTimeout(() => { if (st) st.textContent = ''; }, 2000);
      });
    }

    document.getElementById('animator-asset-picker')?.addEventListener('change', (e) => {
      animatorAssetId = e.target.value;
      getMediaElement(animatorAssetId);
    });

    document.getElementById('btn-pick-start-focus')?.addEventListener('click', () => {
      animatorPickMode = 'start';
      const st = document.getElementById('anim-pick-status');
      if (st) st.textContent = 'Click the canvas to set Start focus.';
    });

    document.getElementById('btn-pick-end-focus')?.addEventListener('click', () => {
      animatorPickMode = 'end';
      const st = document.getElementById('anim-pick-status');
      if (st) st.textContent = 'Click the canvas to set End focus.';
    });

    document.getElementById('btn-add-anim-split')?.addEventListener('click', () => {
      imageMotion.cityRegions.push(
        { type: 'split', side: 'left', position: 0.5, color: '#6b4ba8', opacity: 0.34 },
        { type: 'split', side: 'right', position: 0.5, color: '#277eb3', opacity: 0.28 }
      );
      const st = document.getElementById('anim-pick-status');
      if (st) st.textContent = 'Two-color split applied.';
      setTimeout(() => { if (st) st.textContent = ''; }, 2000);
    });

    document.getElementById('btn-clear-anim-regions')?.addEventListener('click', () => {
      imageMotion.cityRegions = [];
    });

    document.getElementById('btn-download-image-motion')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(imageMotion, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'image-motion.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    });

    const playBtn = document.getElementById('btn-animator-play');
    if (playBtn) {
      playBtn.innerHTML = animatorPlaying
        ? '<svg viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>'
        : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
      playBtn.addEventListener('click', () => {
        animatorPlaying = !animatorPlaying;
        playBtn.innerHTML = animatorPlaying
          ? '<svg viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>'
          : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
      });
    }

    const scrub = document.getElementById('animator-timeline-scrub');
    if (scrub) {
      scrub.addEventListener('input', (e) => {
        animatorPlaying = false;
        animatorTime = Number(e.target.value);
        if (playBtn) {
          playBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
        }
      });
    }

    requestAnimationFrame(stepAnimatorLoop);
  }

  function stepAnimatorLoop(timestamp) {
    if (activeTab === 'animator') {
      if (animatorPlaying) {
        if (!animatorLast) animatorLast = timestamp;
        const dt = (timestamp - animatorLast) / 1000;
        animatorLast = timestamp;
        animatorTime += dt;
        if (animatorTime >= imageMotion.cityDuration) {
          animatorTime = 0;
        }
        const scrub = document.getElementById('animator-timeline-scrub');
        const clock = document.getElementById('animator-clock');
        if (scrub) scrub.value = animatorTime;
        if (clock) clock.textContent = `${animatorTime.toFixed(1)}s / ${imageMotion.cityDuration}s`;
      } else {
        animatorLast = 0;
      }

      const canvas = document.getElementById('animator-canvas');
      if (canvas) {
        paintImageAnimatorStage(canvas, animatorTime);
      }
      requestAnimationFrame(stepAnimatorLoop);
    }
  }

  function paintImageAnimatorStage(canvas, time) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#07080f';
    ctx.fillRect(0, 0, w, h);

    const media = resolveAnimatorMedia(animatorAssetId);
    if (!media) {
      ctx.fillStyle = '#9ca3b8';
      ctx.font = '600 14px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Upload or select an image to preview in 3D', w / 2, h / 2);
      return;
    }

    const dur = Math.max(0.1, imageMotion.cityFlyTime);
    const q = Math.min(1, time / dur);

    // Interpolate camera parameters
    const tilt = imageMotion.cityStartElevation + (imageMotion.cityEndElevation - imageMotion.cityStartElevation) * q;
    const roll = imageMotion.cityRoll + (imageMotion.cityEndRoll - imageMotion.cityRoll) * q;
    const dist = imageMotion.cityStartDistance + (imageMotion.cityEndDistance - imageMotion.cityStartDistance) * q;
    const scale = 28 / Math.max(1, dist);

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate((roll * Math.PI) / 180);
    // Perspective foreshortening using cosine of tilt
    ctx.scale(scale, scale * Math.cos((tilt * Math.PI) / 180));

    // Draw textured plane
    const mw = media.naturalWidth || media.videoWidth || 800;
    const mh = media.naturalHeight || media.videoHeight || 600;
    ctx.drawImage(media, -mw / 2, -mh / 2, mw, mh);

    // Color split regions
    if (imageMotion.cityRegions && imageMotion.cityRegions.length) {
      imageMotion.cityRegions.forEach((reg) => {
        if (reg.type === 'split') {
          ctx.save();
          ctx.fillStyle = reg.color || '#277eb3';
          ctx.globalAlpha = reg.opacity != null ? reg.opacity : 0.35;
          if (reg.side === 'left') {
            ctx.fillRect(-mw / 2, -mh / 2, mw * (reg.position || 0.5), mh);
          } else {
            const startX = -mw / 2 + mw * (reg.position || 0.5);
            ctx.fillRect(startX, -mh / 2, mw * (1 - (reg.position || 0.5)), mh);
          }
          ctx.restore();
        }
      });
    }

    ctx.restore();

    // Edge blur filter
    if (imageMotion.cityEdgeBlur > 0) {
      ctx.save();
      const edgeGrad = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.55);
      edgeGrad.addColorStop(0, 'rgba(8, 19, 28, 0)');
      edgeGrad.addColorStop(1, 'rgba(8, 19, 28, 0.85)');
      ctx.fillStyle = edgeGrad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  // 5. TAB 3: Removed duplicate Manual Cutout Studio — delegates directly to the unified Edit Cutout modal!
  function renderWorkbenchTabContent(targetAssetId) {
    const host = document.getElementById('workbench-tab-content');
    if (!host) return;

    if (activeTab === 'registry') {
      renderAssetRegistryView(host);
    } else if (activeTab === 'animator') {
      renderImageAnimatorView(host, targetAssetId);
    } else if (activeTab === 'cutout') {
      activeTab = 'registry';
      openUnifiedEditCutout(targetAssetId);
    }
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  // 6. EXPOSE TO WINDOW
  window.RegaarderAssetWorkbench = {
    open: openAssetsToolsStudio,
    openImageAnimator: (id) => openAssetsToolsStudio('animator', id),
    openCutout: (id) => openUnifiedEditCutout(id),
    getAllAssets,
    getAssetById,
    uploadMedia: handleMediaUpload
  };

  // Compatibility hook for NoirExpose
  window.NoirExpose = {
    version: 1,
    styleId: 'regaarder-studio',
    listAssets: getAllAssets
  };
})();
