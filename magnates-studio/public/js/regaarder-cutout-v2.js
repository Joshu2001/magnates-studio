/* Regaarder Studio — Full-Screen Cutout Studio Enhancer (v4)
   No vertical rail. Dedicated top bar, Cutout Tools panel, Zoom/Fit/Guides HUD,
   bottom Scene/Apply pill, and interactive Layers panel (hide, lock, select, + Add Cutout). */
(function () {
  'use strict';

  const ICO = {
    scissors: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="2.7"/><circle cx="6" cy="18" r="2.7"/><line x1="20" y1="4.5" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="19.5"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>',
    layers: '<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 3 3 8 12 13 21 8 12 3"/><polyline points="3 12.5 12 17.5 21 12.5"/><polyline points="3 17 12 22 21 17"/></svg>',
    arrowLeft: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 8H3.5M7 4.2 3.2 8 7 11.8"/></svg>',
    eye: '<svg viewBox="0 0 24 24" width="14.5" height="14.5" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" width="14.5" height="14.5" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 10.6a2.6 2.6 0 0 0 3.7 3.7"/><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.2 0 10 7 10 7a17 17 0 0 1-3.1 4M6.6 6.7C3.8 8.6 2 12 2 12s3.8 7 10 7c1.6 0 3.1-.4 4.4-1"/></svg>',
    assets: '<svg viewBox="0 0 24 24" width="14.5" height="14.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    unlock: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.6-1.7"/></svg>'
  };

  function enhanceCutoutStudio() {
    const modal = document.getElementById('modal-image-cutout-editor');
    if (!modal || modal.dataset.rgCutoutV4 === '1') return;
    modal.dataset.rgCutoutV4 = '1';
    modal.classList.add('rg-cutout-v4');

    const headerLeft = modal.querySelector('.rg-cutout-header-left');
    const left = modal.querySelector('.rg-cutout-sidebar-left');
    const right = modal.querySelector('.rg-cutout-sidebar-right');
    const stage = modal.querySelector('.rg-cutout-canvas-stage');
    const toolGroup = left?.querySelector('.rg-cutout-tool-group');
    if (!headerLeft || !left || !right || !stage || !toolGroup) return;

    // 1. Top Header Left: <- Back to editor | <Live Project Title> v
    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'rg-cs-back-btn';
    backBtn.innerHTML = `${ICO.arrowLeft}<span>Back to editor</span>`;
    backBtn.addEventListener('click', () => document.getElementById('btn-cutout-editor-close')?.click());

    const sep = document.createElement('span');
    sep.className = 'rg-cs-top-sep';
    const titleEl = document.createElement('span');
    titleEl.className = 'rg-cs-project-title';
    const syncProjectTitle = () => {
      const t = document.getElementById('tpl-modal-title')?.textContent?.trim()
        || window.topCustomizerState?.currentTpl?.title
        || 'Cutout Studio';
      titleEl.innerHTML = `<span>${t.replace(/</g, '&lt;')}</span><svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4.2 6.2 8 10l3.8-3.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    };
    syncProjectTitle();
    headerLeft.prepend(titleEl);
    headerLeft.prepend(sep);
    headerLeft.prepend(backBtn);

    // Top Header Right: Replace duplicate Apply to scene with Assets button (opens canonical Studio Library / Assets Workbench)
    const headerActions = modal.querySelector('.rg-cutout-header-actions');
    const closeBtn = document.getElementById('btn-cutout-editor-close');
    if (headerActions && !headerActions.querySelector('[data-cs-assets]')) {
      const assetsBtn = document.createElement('button');
      assetsBtn.type = 'button';
      assetsBtn.className = 'rg-cs-assets-btn';
      assetsBtn.setAttribute('data-cs-assets', '');
      assetsBtn.title = 'Open Assets & Studio Library';
      assetsBtn.innerHTML = `${ICO.assets}<span>Assets</span>`;
      assetsBtn.addEventListener('click', () => {
        if (window.RegaarderAssetWorkbench?.open) {
          window.RegaarderAssetWorkbench.open('registry');
          const awModal = document.getElementById('modal-regaarder-assets-tools');
          if (awModal) awModal.style.zIndex = '100060';
        } else if (typeof window.showTextTimingAlert === 'function') {
          window.showTextTimingAlert('Assets library is still loading.', 'info');
        }
      });
      if (closeBtn) headerActions.insertBefore(assetsBtn, closeBtn);
      else headerActions.appendChild(assetsBtn);
    }

    // Rename "Shape" -> "Shape mask"
    const shapeLbl = document.getElementById('cutout-shape-label');
    if (shapeLbl && shapeLbl.textContent.trim() === 'Shape') shapeLbl.textContent = 'Shape mask';

    // 2. Left Panel: Scissor Cutout Tools header + Manual | Auto Cut segmented toggle
    const leftHead = document.createElement('div');
    leftHead.className = 'rg-cs-panel-head';
    leftHead.innerHTML = `${ICO.scissors}<span>Cutout Tools</span>`;

    const modeSeg = document.createElement('div');
    modeSeg.className = 'rg-cs-seg';
    modeSeg.setAttribute('role', 'tablist');
    modeSeg.innerHTML = `
      <button type="button" class="rg-cs-seg-btn is-active" role="tab" data-cs-mode="manual" aria-selected="true">Manual</button>
      <button type="button" class="rg-cs-seg-btn" role="tab" data-cs-mode="auto" aria-selected="false">Auto Cut</button>
    `;
    left.insertBefore(modeSeg, toolGroup);
    left.insertBefore(leftHead, modeSeg);

    // Subtle divider + TOOLS sub-header between Manual | Auto Cut and tool list
    const toolsSec = document.createElement('div');
    toolsSec.className = 'rg-cs-tools-sec';
    toolsSec.innerHTML = '<div class="rg-cs-subhead">TOOLS</div>';
    left.insertBefore(toolsSec, toolGroup);
    toolsSec.appendChild(toolGroup);

    const setMode = (mode) => {
      modeSeg.querySelectorAll('[data-cs-mode]').forEach((b) => {
        const on = b.dataset.csMode === mode;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
    };
    modeSeg.querySelectorAll('[data-cs-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = btn.dataset.csMode;
        setMode(m);
        if (m === 'auto') document.getElementById('btn-cutout-ai-auto')?.click();
        else document.getElementById('btn-tool-mode-freehand')?.click();
      });
    });

    // 3. Inline BRUSH SETTINGS (Brush size + Edge softness + Brush smoothing) + Reset selection
    const brushBlock = document.getElementById('cutout-brush-settings');
    const featherBlock = document.getElementById('cutout-slider-feather')?.closest('.rg-cutout-slider-block');
    const smoothBlock = document.getElementById('cutout-slider-smooth')?.closest('.rg-cutout-slider-block');
    if (brushBlock) {
      const brushSec = document.createElement('div');
      brushSec.className = 'rg-cs-brush-sec';
      brushSec.innerHTML = '<div class="rg-cs-brush-title">BRUSH SETTINGS</div>';
      brushBlock.parentNode.insertBefore(brushSec, brushBlock);
      brushSec.appendChild(brushBlock);
      if (featherBlock) brushSec.appendChild(featherBlock);
      if (smoothBlock) brushSec.appendChild(smoothBlock);
    }

    const headPairs = [
      [brushBlock?.querySelector('.rg-cutout-slider-head span:first-child'), 'Brush size:'],
      [featherBlock?.querySelector('.rg-cutout-slider-head span:first-child'), 'Edge softness:'],
      [smoothBlock?.querySelector('.rg-cutout-slider-head span:first-child'), 'Brush smoothing:']
    ];
    headPairs.forEach(([el, txt]) => { if (el) el.textContent = txt; });

    const syncSliderTrack = (input) => {
      if (!input) return;
      const min = Number(input.min || 0);
      const max = Number(input.max || 100);
      const val = Number(input.value || 0);
      const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
      input.style.background = `linear-gradient(90deg, #B8C0CF 0%, #B8C0CF ${pct}%, rgba(255, 255, 255, 0.10) ${pct}%, rgba(255, 255, 255, 0.10) 100%)`;
    };
    ['cutout-slider-brush-size', 'cutout-slider-feather', 'cutout-slider-smooth'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      syncSliderTrack(el);
      el.addEventListener('input', () => syncSliderTrack(el));
    });

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'rg-cs-reset-btn';
    resetBtn.textContent = 'Reset selection';
    resetBtn.addEventListener('click', () => {
      document.getElementById('btn-cutout-clear-all')?.click();
    });
    left.appendChild(resetBtn);

    // 4. Center Stage: Top HUD ([- 44% + Fit] [Guides v]) + Bottom Pill (Scene 01 · 9.0s | Apply to scene)
    const topHud = document.createElement('div');
    topHud.className = 'rg-cs-top-hud';
    stage.prepend(topHud);

    const adoptHud = () => {
      const zoomHud = stage.querySelector('.rg-cutout-zoom-hud');
      if (zoomHud && zoomHud.parentElement !== topHud) topHud.prepend(zoomHud);
      const guidesWrap = stage.querySelector('.rg-dg-pill-wrap');
      if (guidesWrap && guidesWrap.parentElement !== topHud) topHud.appendChild(guidesWrap);
      const guidesBtn = guidesWrap?.querySelector('#btn-cutout-guides-pill');
      if (guidesBtn && !guidesBtn.querySelector('.rg-dg-chevron')) {
        const chev = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        chev.setAttribute('viewBox', '0 0 16 16');
        chev.setAttribute('class', 'rg-dg-chevron');
        chev.setAttribute('aria-hidden', 'true');
        chev.innerHTML = '<path d="M4.2 6.2 8 10l3.8-3.8" stroke-linecap="round" stroke-linejoin="round"/>';
        guidesBtn.appendChild(chev);
      }
    };
    adoptHud();
    new MutationObserver(adoptHud).observe(stage, { childList: true });

    const bottomPill = document.createElement('div');
    bottomPill.className = 'rg-cs-bottom-pill';
    bottomPill.innerHTML = `
      <span class="rg-cs-scene-meta" data-cs-scene-meta>Scene 01 &middot; 9.0s</span>
      <button type="button" class="rg-cs-scene-apply" data-cs-apply title="Apply cutout to scene &amp; save to Assets (Ctrl+S)">Apply to scene</button>
    `;
    stage.appendChild(bottomPill);
    bottomPill.querySelector('[data-cs-apply]')?.addEventListener('click', () => {
      document.getElementById('btn-cutout-editor-save')?.click();
    });

    // Ctrl+S / Cmd+S shortcut to apply cutout to scene & save to Assets
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 's') {
        if (modal.style.display === 'none' || getComputedStyle(modal).display === 'none') return;
        e.preventDefault();
        document.getElementById('btn-cutout-editor-save')?.click();
      }
    });

    const syncSceneMeta = () => {
      const idx = Number(window.activeStoryboardSceneIndex) || 0;
      const sc = Array.isArray(window.projectScenes) ? window.projectScenes[idx] : null;
      const dur = Number(sc?.duration || window.topCustomizerState?.duration || 9).toFixed(1);
      const metaEl = bottomPill.querySelector('[data-cs-scene-meta]');
      if (metaEl) metaEl.textContent = `Scene ${String(idx + 1).padStart(2, '0')} · ${dur}s`;
    };
    syncSceneMeta();

    // 5. Right Interactive Layers Panel (Background plate + Cutout 1 + Add Cutout)
    const layersHead = document.createElement('div');
    layersHead.className = 'rg-cs-panel-head';
    layersHead.innerHTML = `${ICO.layers}<span>Layers</span>`;
    right.prepend(layersHead);

    const layersList = document.createElement('div');
    layersList.className = 'rg-cs-layers-list';
    layersHead.after(layersList);

    const addCutoutBtn = document.createElement('button');
    addCutoutBtn.type = 'button';
    addCutoutBtn.className = 'rg-cs-add-btn';
    addCutoutBtn.textContent = '+ Add Cutout';
    layersList.after(addCutoutBtn);

    let bgLocked = false;
    let bgVisible = true;
    let cutouts = [{ id: 'cutout-1', name: 'Cutout 1', sub: '- Subject', visible: true, thumb: '' }];
    let selectedLayerId = 'cutout-1';
    let lastOpenKey = '';

    const getSceneKey = () => {
      const idx = Number(window.activeStoryboardSceneIndex) || 0;
      const t = document.getElementById('tpl-modal-title')?.textContent?.trim() || '';
      return `${idx}|${t}`;
    };

    const resetLayers = () => {
      bgLocked = false;
      bgVisible = true;
      cutouts = [{ id: 'cutout-1', name: 'Cutout 1', sub: '- Subject', visible: true, thumb: '' }];
      selectedLayerId = 'cutout-1';
      renderLayers();
      applyCanvasLayerVisibility();
    };

    const getThumbUrl = (id) => {
      const el = document.getElementById(id);
      if (!el || el.dataset.empty === '1') return '';
      return el.getAttribute('src') || '';
    };

    const applyCanvasLayerVisibility = () => {
      const wrap = document.getElementById('cutout-canvas-wrapper');
      if (!wrap) return;
      const activeCut = cutouts.find((c) => c.id === selectedLayerId);
      wrap.classList.toggle('is-bg-hidden', !bgVisible);
      wrap.classList.toggle('is-cutout-hidden', activeCut ? !activeCut.visible : false);
    };

    const renderLayers = () => {
      const bgUrl = getThumbUrl('cutout-preview-bg-thumb');
      const fgUrl = getThumbUrl('cutout-preview-fg-thumb');
      const activeCutout = cutouts.find((c) => c.id === selectedLayerId);
      if (activeCutout && fgUrl) activeCutout.thumb = fgUrl;

      const bgRowHtml = `
        <div class="rg-cs-layer-row${selectedLayerId === 'bg' ? ' is-selected' : ''}${!bgVisible ? ' is-hidden' : ''}" data-layer-id="bg">
          <div class="rg-cs-layer-thumb">${bgUrl ? `<img src="${bgUrl}" alt="" />` : ''}</div>
          <div class="rg-cs-layer-meta">
            <span class="rg-cs-layer-name">Background</span>
            <span class="rg-cs-layer-sub">plate</span>
          </div>
          <div class="rg-cs-layer-actions">
            <button type="button" class="rg-cs-ico-btn${bgLocked ? ' is-off' : ''}" data-bg-lock aria-label="${bgLocked ? 'Unlock background' : 'Lock background'}" title="${bgLocked ? 'Locked' : 'Lock'}">${bgLocked ? ICO.lock : ICO.unlock}</button>
            <button type="button" class="rg-cs-ico-btn${!bgVisible ? ' is-off' : ''}" data-bg-vis aria-label="Toggle background visibility" title="Toggle visibility">${bgVisible ? ICO.eye : ICO.eyeOff}</button>
          </div>
        </div>
      `;

      const cutRowsHtml = cutouts.map((c, idx) => {
        const isSel = selectedLayerId === c.id;
        return `
          <div class="rg-cs-layer-row${isSel ? ' is-selected' : ''}${!c.visible ? ' is-hidden' : ''}" data-layer-id="${c.id}">
            <div class="rg-cs-layer-thumb">${c.thumb ? `<img src="${c.thumb}" alt="" />` : ''}</div>
            <div class="rg-cs-layer-meta">
              <span class="rg-cs-layer-name">${c.name}</span>
              <span class="rg-cs-layer-sub">${c.sub}</span>
            </div>
            <div class="rg-cs-layer-actions">
              <button type="button" class="rg-cs-ico-btn${!c.visible ? ' is-off' : ''}" data-cut-vis="${c.id}" aria-label="Toggle ${c.name} visibility" title="Toggle visibility">${c.visible ? ICO.eye : ICO.eyeOff}</button>
            </div>
          </div>
        `;
      }).join('');

      layersList.innerHTML = bgRowHtml + cutRowsHtml;

      layersList.querySelectorAll('[data-layer-id]').forEach((row) => {
        row.addEventListener('click', (e) => {
          if (e.target.closest('button')) return;
          selectedLayerId = row.dataset.layerId;
          renderLayers();
          applyCanvasLayerVisibility();
        });
      });

      layersList.querySelector('[data-bg-lock]')?.addEventListener('click', (e) => {
        e.stopPropagation();
        bgLocked = !bgLocked;
        renderLayers();
      });

      layersList.querySelector('[data-bg-vis]')?.addEventListener('click', (e) => {
        e.stopPropagation();
        bgVisible = !bgVisible;
        renderLayers();
        applyCanvasLayerVisibility();
      });

      layersList.querySelectorAll('[data-cut-vis]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const c = cutouts.find((item) => item.id === btn.dataset.cutVis);
          if (c) c.visible = !c.visible;
          renderLayers();
          applyCanvasLayerVisibility();
        });
      });
    };

    addCutoutBtn.addEventListener('click', () => {
      // Auto-snapshot current active cutout thumbnail before starting a new blank cutout layer
      const fgUrl = getThumbUrl('cutout-preview-fg-thumb');
      const prevCutout = cutouts.find((c) => c.id === selectedLayerId);
      if (prevCutout && fgUrl) prevCutout.thumb = fgUrl;

      const nextNum = cutouts.length + 1;
      const newId = `cutout-${Date.now()}`;
      cutouts.push({ id: newId, name: `Cutout ${nextNum}`, sub: '- Custom mask', visible: true, thumb: '' });
      selectedLayerId = newId;
      document.getElementById('btn-cutout-clear-all')?.click();
      document.getElementById('btn-tool-mode-freehand')?.click();
      setMode('manual');
      renderLayers();
      applyCanvasLayerVisibility();
    });

    // Keep thumbnails, title, scene pill, and zoom synced
    const fgThumb = document.getElementById('cutout-preview-fg-thumb');
    const bgThumb = document.getElementById('cutout-preview-bg-thumb');
    const thumbObs = new MutationObserver(renderLayers);
    if (fgThumb) thumbObs.observe(fgThumb, { attributes: true, attributeFilter: ['src', 'data-empty'] });
    if (bgThumb) thumbObs.observe(bgThumb, { attributes: true, attributeFilter: ['src', 'data-empty'] });

    const refitCanvas = () => {
      if (getComputedStyle(modal).display === 'none') return;
      document.getElementById('btn-cutout-zoom-reset')?.click();
    };
    new MutationObserver(() => {
      if (modal.style.display !== 'none') {
        const key = getSceneKey();
        if (lastOpenKey && key !== lastOpenKey) resetLayers();
        lastOpenKey = key;
        syncProjectTitle();
        syncSceneMeta();
        renderLayers();
        applyCanvasLayerVisibility();
        requestAnimationFrame(refitCanvas);
        setTimeout(refitCanvas, 140);
        setTimeout(refitCanvas, 340);
      }
    }).observe(modal, { attributes: true, attributeFilter: ['style'] });
    window.addEventListener('resize', refitCanvas);

    const workspace = modal.querySelector('.rg-cutout-workspace');
    const canvasWrap = document.getElementById('cutout-canvas-wrapper');
    if (canvasWrap) {
      let lastInvScale = '';
      const syncInvScale = () => {
        const m = String(canvasWrap.style.transform || '').match(/scale\(([\d.]+)\)/);
        const s = m ? parseFloat(m[1]) : 1;
        if (s > 0.05 && Number.isFinite(s)) {
          const inv = Math.min(3.5, Math.max(0.8, 1 / s)).toFixed(3);
          if (inv !== lastInvScale) {
            lastInvScale = inv;
            canvasWrap.style.setProperty('--cs-inv-scale', inv);
          }
        }
      };
      syncInvScale();
      new MutationObserver(syncInvScale).observe(canvasWrap, { attributes: true, attributeFilter: ['style'] });
    }

    // Inversely coupled Z-depth plane: Cutout Tools vs entire right workspace (HUD + Canvas + Scene Pill + Layers)
    if (workspace) {
      const setPlane = (plane) => {
        workspace.classList.toggle('is-right-elevated', plane === 'right');
        workspace.classList.toggle('is-tools-elevated', plane === 'tools');
        canvasWrap?.classList.toggle('is-elevated', plane === 'right');
      };
      left.addEventListener('pointerenter', () => setPlane('tools'));
      stage.addEventListener('pointerenter', () => setPlane('right'));
      right.addEventListener('pointerenter', () => setPlane('right'));
      workspace.addEventListener('pointerleave', () => setPlane('rest'));
    }

    lastOpenKey = getSceneKey();
    renderLayers();
    applyCanvasLayerVisibility();
    window.RegaarderCutoutV2 = { init: enhanceCutoutStudio, resetLayers };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhanceCutoutStudio);
  } else {
    enhanceCutoutStudio();
  }
  window.RegaarderCutoutV2 = window.RegaarderCutoutV2 || { init: enhanceCutoutStudio };
})();
