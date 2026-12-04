/**
 * Three-Layer Cutout Template Engine
 * Template ID: 'three-layer-cutout'
 *
 * Static-first multi-layer cutout compositor with procedural editable placeholders,
 * dynamic add/remove/minimize/drag-drop layer management, stage resize/move,
 * universal contextual toolbar integration, and optional 2.5D parallax motion.
 */
(function () {
  'use strict';

  const TEMPLATE_ID = 'three-layer-cutout';

  function svgToDataUri(svg) {
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg.trim());
  }

  function buildSkyPlaceholder() {
    return svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
        <defs>
          <linearGradient id="tlc-sky-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#050b1f"/>
            <stop offset="55%" stop-color="#0d2149"/>
            <stop offset="100%" stop-color="#1b3b6f"/>
          </linearGradient>
          <radialGradient id="tlc-moon-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="rgba(226,242,255,0.95)"/>
            <stop offset="45%" stop-color="rgba(147,197,253,0.35)"/>
            <stop offset="100%" stop-color="rgba(147,197,253,0)"/>
          </radialGradient>
        </defs>
        <rect width="1280" height="720" fill="url(#tlc-sky-grad)"/>
        <g fill="#e2e8f0" opacity="0.75">
          <circle cx="140" cy="90" r="2"/><circle cx="280" cy="140" r="1.5"/>
          <circle cx="420" cy="70" r="2.2"/><circle cx="560" cy="115" r="1.4"/>
          <circle cx="690" cy="60" r="2"/><circle cx="810" cy="150" r="1.6"/>
          <circle cx="930" cy="85" r="2.1"/><circle cx="1180" cy="120" r="1.8"/>
          <circle cx="210" cy="240" r="1.3"/><circle cx="490" cy="210" r="1.8"/>
          <circle cx="740" cy="230" r="1.5"/><circle cx="1010" cy="250" r="1.4"/>
        </g>
        <circle cx="1060" cy="140" r="110" fill="url(#tlc-moon-glow)"/>
        <circle cx="1060" cy="140" r="46" fill="#f1f5f9"/>
        <circle cx="1044" cy="128" r="10" fill="#cbd5e1" opacity="0.5"/>
        <circle cx="1074" cy="154" r="14" fill="#cbd5e1" opacity="0.4"/>
      </svg>
    `);
  }

  function buildAtmospherePlaceholder() {
    return svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 540" width="1280" height="540">
        <defs>
          <linearGradient id="tlc-mtn-far" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#3b5b8c" stop-opacity="0.92"/>
            <stop offset="100%" stop-color="#1e293b" stop-opacity="0.95"/>
          </linearGradient>
          <linearGradient id="tlc-mist" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="rgba(186,214,255,0.45)"/>
            <stop offset="100%" stop-color="rgba(148,163,184,0.08)"/>
          </linearGradient>
        </defs>
        <path d="M0,330 Q180,240 340,295 T620,250 L740,185 L890,285 Q1070,220 1280,290 L1280,540 L0,540 Z" fill="url(#tlc-mtn-far)"/>
        <path d="M0,370 Q220,315 440,360 T880,340 Q1090,295 1280,350 L1280,540 L0,540 Z" fill="#172554" opacity="0.72"/>
        <ellipse cx="260" cy="390" rx="280" ry="52" fill="url(#tlc-mist)"/>
        <ellipse cx="780" cy="405" rx="340" ry="60" fill="url(#tlc-mist)"/>
        <ellipse cx="1120" cy="380" rx="240" ry="48" fill="url(#tlc-mist)"/>
      </svg>
    `);
  }

  function buildForegroundPlaceholder() {
    return svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 420" width="1280" height="420">
        <defs>
          <linearGradient id="tlc-fg-ground" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#14532d"/>
            <stop offset="55%" stop-color="#052e16"/>
            <stop offset="100%" stop-color="#02140a"/>
          </linearGradient>
        </defs>
        <path d="M0,260 Q220,210 470,255 T960,245 Q1130,220 1280,255 L1280,420 L0,420 Z" fill="url(#tlc-fg-ground)"/>
        <ellipse cx="290" cy="300" rx="115" ry="48" fill="#1e293b"/>
        <ellipse cx="275" cy="290" rx="85" ry="32" fill="#334155"/>
        <ellipse cx="980" cy="310" rx="95" ry="38" fill="#1e293b"/>
        <path d="M120,280 L110,165 L138,165 L146,280 Z" fill="#1c1917"/>
        <circle cx="128" cy="130" r="68" fill="#14532d" opacity="0.95"/>
        <circle cx="176" cy="152" r="46" fill="#166534" opacity="0.9"/>
        <circle cx="84" cy="155" r="44" fill="#15803d" opacity="0.88"/>
      </svg>
    `);
  }

  function buildProceduralCutoutPlaceholder(index, label) {
    const palette = ['#823cf0', '#38bdf8', '#10b981', '#f59e0b', '#ec4899'];
    const accent = palette[(index - 1) % palette.length];
    const safeLabel = String(label || ('Cutout Layer ' + index)).replace(/[<>&"]/g, '');
    return svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" width="640" height="420">
        <rect x="24" y="24" width="592" height="372" rx="24" fill="rgba(23,23,34,0.68)" stroke="${accent}" stroke-width="3" stroke-dasharray="12 8"/>
        <circle cx="320" cy="175" r="48" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="2.5"/>
        <path d="M298,175 L342,175 M320,153 L320,197" stroke="#f8fafc" stroke-width="3" stroke-linecap="round"/>
        <text x="320" y="268" text-anchor="middle" fill="#f8fafc" font-family="Inter, sans-serif" font-size="22" font-weight="700">${safeLabel}</text>
        <text x="320" y="298" text-anchor="middle" fill="#94a3b8" font-family="Inter, sans-serif" font-size="14">Editable Cutout Placeholder — Replace or Resize</text>
      </svg>
    `);
  }

  function createDefaultLayers() {
    // Ordered front-to-back in the inspector list (index 0 = frontmost, last = backmost)
    return [
      {
        id: 'layer-foreground',
        name: 'Layer 1 – Ground / Foreground',
        role: 'foreground',
        src: buildForegroundPlaceholder(),
        x: 0,
        y: 20,
        scale: 1,
        widthPct: 100,
        heightPct: 58,
        opacity: 1,
        visible: true,
        minimized: false,
        locked: false,
        depthFactor: 1.0,
        dropShadow: true
      },
      {
        id: 'layer-atmosphere',
        name: 'Layer 2 – Atmosphere / Clouds',
        role: 'midground',
        src: buildAtmospherePlaceholder(),
        x: 0,
        y: 8,
        scale: 1,
        widthPct: 100,
        heightPct: 74,
        opacity: 1,
        visible: true,
        minimized: false,
        locked: false,
        depthFactor: 0.5,
        dropShadow: false
      },
      {
        id: 'layer-sky',
        name: 'Layer 3 – Sky / Background',
        role: 'background',
        src: buildSkyPlaceholder(),
        x: 0,
        y: 0,
        scale: 1,
        widthPct: 100,
        heightPct: 100,
        opacity: 1,
        visible: true,
        minimized: false,
        locked: false,
        depthFactor: 0.15,
        dropShadow: false
      }
    ];
  }

  function getDefaultConfig() {
    return {
      type: TEMPLATE_ID,
      editingEnabled: true,
      motionMode: 'static', // 'static' by default; 'parallax' can be enabled afterwards
      parallaxStrength: 0.5,
      parallaxSpeed: 1.0,
      stageBg: '#060913',
      vignetteStrength: 0.2,
      selectedLayerId: 'layer-foreground',
      layers: createDefaultLayers()
    };
  }

  function cloneConfig(data) {
    const base = getDefaultConfig();
    const merged = Object.assign({}, base, data || {});
    if (Array.isArray(data && data.layers) && data.layers.length > 0) {
      merged.layers = data.layers.map((l, idx) => Object.assign({
        id: 'layer-' + (idx + 1),
        name: 'Layer ' + (idx + 1),
        role: 'cutout',
        src: buildProceduralCutoutPlaceholder(idx + 1, 'Layer ' + (idx + 1)),
        x: 0,
        y: 0,
        scale: 1,
        widthPct: 70,
        heightPct: 70,
        opacity: 1,
        visible: true,
        minimized: false,
        locked: false,
        depthFactor: 0.6,
        dropShadow: false
      }, l));
    } else {
      merged.layers = createDefaultLayers();
    }
    return merged;
  }

  function getLiveData() {
    if (typeof window.tplGetContextualData === 'function') {
      return cloneConfig(window.tplGetContextualData(TEMPLATE_ID));
    }
    return cloneConfig(null);
  }

  function commitData(patch, opts) {
    const options = opts || {};
    const current = getLiveData();
    const next = Object.assign({}, current, patch || {});
    if (typeof window.tplSetContextualData === 'function') {
      window.tplSetContextualData(TEMPLATE_ID, next);
    }
    if (!options.skipStageRender) {
      const stage = document.getElementById('tpl-modal-preview-stage');
      if (stage) {
        tplMountThreeLayerCutoutStage(stage, next);
      }
    }
    if (options.rebuildInspector) {
      const container = document.getElementById('tpl-modal-dynamic-controls');
      if (container) {
        tplBuildThreeLayerCutoutInspector(container, next);
      }
    }
    return next;
  }

  function getSelectedLayer(cfg) {
    if (!cfg || !Array.isArray(cfg.layers) || !cfg.layers.length) return null;
    return cfg.layers.find((l) => l.id === cfg.selectedLayerId) || cfg.layers[0];
  }

  function syncToolbarForLayer(stage, cfg, layerEl, layer) {
    const toolbar = window.RegaarderContextualToolbar;
    if (!toolbar || !cfg.editingEnabled || !layer || !layerEl) {
      if (toolbar && typeof toolbar.hide === 'function') toolbar.hide();
      return;
    }
    if (typeof toolbar.showForObject === 'function') {
      toolbar.showForObject({
        contextType: 'template',
        objectKey: layer.id,
        label: layer.name,
        variant: 'media',
        anchorElement: layerEl
      });
    }
  }

  function attachStageInteractions(stage, root, cfg) {
    if (!cfg.editingEnabled) return;

    root.addEventListener('pointerdown', (e) => {
      const handle = e.target.closest('.tlc-resize-handle');
      const layerEl = e.target.closest('.tlc-layer-node');
      if (!layerEl && !handle) {
        if (cfg.selectedLayerId) {
          commitData({ selectedLayerId: null });
          if (window.RegaarderContextualToolbar) window.RegaarderContextualToolbar.hide();
        }
        return;
      }

      const layerId = (handle ? handle.dataset.layerId : layerEl.dataset.layerId);
      const latest = getLiveData();
      const layerIdx = latest.layers.findIndex((l) => l.id === layerId);
      if (layerIdx === -1) return;
      const layer = latest.layers[layerIdx];

      if (latest.selectedLayerId !== layerId) {
        latest.selectedLayerId = layerId;
        commitData({ selectedLayerId: layerId }, { rebuildInspector: true });
      }

      if (layer.locked) return;

      e.preventDefault();
      e.stopPropagation();

      const stageRect = root.getBoundingClientRect();
      const startX = e.clientX;
      const startY = e.clientY;
      const origX = Number(layer.x) || 0;
      const origY = Number(layer.y) || 0;
      const origScale = Number(layer.scale) || 1;
      const isResize = Boolean(handle);

      function onMove(ev) {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        const cur = getLiveData();
        const idx = cur.layers.findIndex((l) => l.id === layerId);
        if (idx === -1) return;
        const updated = Object.assign({}, cur.layers[idx]);

        if (isResize) {
          const deltaScale = (dx + dy) / Math.max(180, stageRect.width * 0.45);
          updated.scale = Math.max(0.2, Math.min(3.0, Number((origScale + deltaScale).toFixed(2))));
        } else {
          updated.x = Math.max(-100, Math.min(100, Number((origX + (dx / stageRect.width) * 100).toFixed(1))));
          updated.y = Math.max(-100, Math.min(100, Number((origY + (dy / stageRect.height) * 100).toFixed(1))));
        }

        cur.layers[idx] = updated;
        if (typeof window.tplSetContextualData === 'function') {
          window.tplSetContextualData(TEMPLATE_ID, cur);
        }

        const node = root.querySelector(`.tlc-layer-node[data-layer-id="${layerId}"]`);
        if (node) {
          node.style.transform = `translate(calc(-50% + ${updated.x}%), calc(-50% + ${updated.y}%)) scale(${updated.scale})`;
        }
        if (window.RegaarderContextualToolbar && window.RegaarderContextualToolbar.getState().visible) {
          window.RegaarderContextualToolbar.updatePosition();
        }
      }

      function onUp() {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        const container = document.getElementById('tpl-modal-dynamic-controls');
        if (container) {
          tplBuildThreeLayerCutoutInspector(container, getLiveData());
        }
      }

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
  }

  function tplMountThreeLayerCutoutStage(container, customData) {
    if (!container) return;
    const cfg = cloneConfig(customData || (typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(TEMPLATE_ID) : null));
    const isModalStage = container.id === 'tpl-modal-preview-stage';

    container.innerHTML = '';
    const root = document.createElement('div');
    root.id = 'tlc-stage-root';
    root.style.cssText = `
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: ${cfg.stageBg || '#060913'};
      user-select: none;
    `;

    const total = cfg.layers.length;
    // Render back-to-front so index 0 in cfg.layers is frontmost (highest z-index)
    for (let i = total - 1; i >= 0; i--) {
      const layer = cfg.layers[i];
      if (!layer.visible) continue;

      const zIndex = total - i;
      const isSelected = isModalStage && cfg.editingEnabled && cfg.selectedLayerId === layer.id;

      const node = document.createElement('div');
      node.className = 'tlc-layer-node';
      node.dataset.layerId = layer.id;
      node.dataset.depthFactor = String(layer.depthFactor ?? 0.5);
      node.dataset.baseX = String(layer.x || 0);
      node.dataset.baseY = String(layer.y || 0);
      node.dataset.baseScale = String(layer.scale || 1);
      node.style.cssText = `
        position: absolute;
        left: 50%;
        top: 50%;
        width: ${layer.widthPct || 100}%;
        height: ${layer.heightPct || 100}%;
        transform: translate(calc(-50% + ${layer.x || 0}%), calc(-50% + ${layer.y || 0}%)) scale(${layer.scale || 1});
        transform-origin: center center;
        opacity: ${typeof layer.opacity === 'number' ? layer.opacity : 1};
        z-index: ${zIndex};
        cursor: ${isModalStage && cfg.editingEnabled ? (layer.locked ? 'not-allowed' : 'grab') : 'default'};
        pointer-events: ${isModalStage && cfg.editingEnabled ? 'auto' : 'none'};
        box-sizing: border-box;
        ${isSelected ? 'outline: 2px solid #9B6BFF; box-shadow: 0 0 24px rgba(155,107,255,0.45);' : ''}
      `;

      const img = document.createElement('img');
      img.src = layer.src;
      img.alt = layer.name || 'Cutout Layer';
      img.draggable = false;
      img.style.cssText = `
        width: 100%;
        height: 100%;
        object-fit: ${layer.role === 'background' ? 'cover' : 'contain'};
        display: block;
        pointer-events: none;
        ${layer.dropShadow ? 'filter: drop-shadow(0 12px 24px rgba(0,0,0,0.65));' : ''}
      `;
      if (layer.role !== 'background' && layer.silhouette) {
        const fill = document.createElement('div');
        fill.style.cssText = 'position:absolute;inset:0;pointer-events:none;mask-size:contain;mask-position:center;mask-repeat:no-repeat';
        fill.style.maskImage = `url(${JSON.stringify(layer.src)})`;
        fill.style.backgroundColor = /^#[0-9a-f]{6}$/i.test(layer.silhouetteColor || '') ? layer.silhouetteColor : '#101521';
        fill.setAttribute('role','img'); fill.setAttribute('aria-label',img.alt);
        node.appendChild(fill);
      } else node.appendChild(img);

      if (isSelected && !layer.locked) {
        const corners = ['nw', 'ne', 'sw', 'se'];
        corners.forEach((pos) => {
          const handle = document.createElement('div');
          handle.className = 'tlc-resize-handle';
          handle.dataset.layerId = layer.id;
          handle.dataset.corner = pos;
          const vPos = pos.startsWith('n') ? 'top: -6px;' : 'bottom: -6px;';
          const hPos = pos.endsWith('w') ? 'left: -6px;' : 'right: -6px;';
          handle.style.cssText = `
            position: absolute;
            ${vPos} ${hPos}
            width: 11px;
            height: 11px;
            border-radius: 3px;
            background: #F5F0FF;
            border: 2px solid #823CF0;
            cursor: ${pos === 'nw' || pos === 'se' ? 'nwse-resize' : 'nesw-resize'};
            z-index: 20;
          `;
          node.appendChild(handle);
        });
      }

      root.appendChild(node);
    }

    if ((cfg.vignetteStrength || 0) > 0) {
      const vig = document.createElement('div');
      vig.style.cssText = `
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: ${total + 5};
        background: radial-gradient(circle at center, transparent 48%, rgba(0,0,0,${Math.min(0.85, cfg.vignetteStrength)}) 100%);
      `;
      root.appendChild(vig);
    }

    container.appendChild(root);

    if (typeof window.tplSyncUniversalBgStageLayer === 'function') {
      const hasAnyFx = Boolean(cfg.fxGrid || cfg.fxEmbers || cfg.fxFire || cfg.fxFireReplica || cfg.fxBirds || cfg.fxCash || cfg.fxRain || cfg.fxSnow || cfg.fxStars || cfg.fxGroundFog || cfg.fxHaze || cfg.fxClouds || cfg.fxDust || cfg.fxWaterDrops || cfg.fxLightning || cfg.fxLeaves || cfg.fxSilhouette || cfg.bgMediaUrl);
      if (hasAnyFx) {
        window.tplSyncUniversalBgStageLayer(root, cfg);
      }
    }

    if (isModalStage) {
      attachStageInteractions(container, root, cfg);
      const selected = getSelectedLayer(cfg);
      if (selected && cfg.editingEnabled) {
        const selectedEl = root.querySelector(`.tlc-layer-node[data-layer-id="${selected.id}"]`);
        if (selectedEl) {
          syncToolbarForLayer(container, cfg, selectedEl, selected);
        }
      }
    }
  }

  function stepThreeLayerCutoutAnimation(stage, tplId, localTime, customData) {
    if (!stage) return;
    const cfg = cloneConfig(customData || (typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(TEMPLATE_ID) : null));
    const root = stage.querySelector('#tlc-stage-root');
    if (!root) return;

    // Static by default — only animate if user explicitly enables Parallax motion afterwards
    if (cfg.motionMode !== 'parallax') {
      return;
    }

    const speed = Math.max(0.1, Number(cfg.parallaxSpeed) || 1.0);
    const strength = Number(cfg.parallaxStrength) || 0.5;
    const phase = (Number(localTime) || 0) * speed;
    const wave = Math.sin(phase * 1.15);

    root.querySelectorAll('.tlc-layer-node').forEach((node) => {
      const depth = parseFloat(node.dataset.depthFactor || '0.5');
      const baseX = parseFloat(node.dataset.baseX || '0');
      const baseY = parseFloat(node.dataset.baseY || '0');
      const baseScale = parseFloat(node.dataset.baseScale || '1');
      const zoomBoost = 1 + (0.04 * strength * depth * (0.5 + 0.5 * wave));
      const panX = wave * 3.5 * strength * depth;
      node.style.transform = `translate(calc(-50% + ${(baseX + panX).toFixed(2)}%), calc(-50% + ${baseY}%)) scale(${(baseScale * zoomBoost).toFixed(3)})`;
    });
  }

  function tplBuildThreeLayerCutoutInspector(container, data) {
    if (!container) return;
    const cfg = cloneConfig(data || getLiveData());
    let dragSourceIndex = null;

    container.innerHTML = `
      <div class="rg-inspector-shell rg-custom-layer-inspector" data-tpl="${TEMPLATE_ID}" style="display:flex; flex-direction:column; gap:12px; color:#e2e8f0; font-family:Inter,sans-serif; font-size:12px;">
        <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 12px; border-radius:10px; background:rgba(27,22,40,0.85); border:1px solid #3B2A5F;">
          <div>
            <div style="font-weight:700; color:#F3EFFE; font-size:12.5px;">Cutout Layer Stack</div>
            <div style="font-size:10.5px; color:#A89EC4;">${cfg.layers.length} layers · Static composition</div>
          </div>
          <div style="display:flex; align-items:center; gap:6px;">
            <label style="display:flex; align-items:center; gap:4px; font-size:11px; color:#c4b5fd; cursor:pointer;">
              <input type="checkbox" id="tlc-toggle-editing" ${cfg.editingEnabled ? 'checked' : ''} style="accent-color:#823CF0;" />
              Edit
            </label>
            <button type="button" id="tlc-btn-add-layer" style="padding:5px 10px; border-radius:7px; border:1px solid #9B6BFF; background:linear-gradient(180deg,#9353F5,#823CF0); color:#fff; font-size:11px; font-weight:600; cursor:pointer;">+ Add Layer</button>
          </div>
        </div>

        <div id="tlc-layer-list" style="display:flex; flex-direction:column; gap:8px;">
          ${cfg.layers.map((layer, index) => {
            const isSelected = cfg.selectedLayerId === layer.id;
            return `
              <div class="tlc-layer-card" data-layer-id="${layer.id}" data-layer-index="${index}" draggable="true"
                style="border-radius:10px; background:${isSelected ? 'rgba(38,28,61,0.95)' : 'rgba(20,18,32,0.82)'}; border:1px solid ${isSelected ? '#9B6BFF' : 'rgba(59,42,95,0.85)'}; padding:9px 10px; transition:border-color 0.15s;">
                <div style="display:flex; align-items:center; gap:6px;">
                  <span class="tlc-drag-handle" title="Drag to reorder layer" style="cursor:grab; color:#A89EC4; font-size:13px; padding:2px 4px; user-select:none;">⋮⋮</span>
                  <button type="button" class="tlc-btn-minimize" data-layer-id="${layer.id}" title="${layer.minimized ? 'Expand layer' : 'Minimize layer'}"
                    style="width:22px; height:22px; border-radius:5px; border:1px solid rgba(255,255,255,0.12); background:rgba(255,255,255,0.05); color:#e2e8f0; cursor:pointer; font-size:11px;">
                    ${layer.minimized ? '▸' : '▾'}
                  </button>
                  <input type="text" class="tlc-input-name" data-layer-id="${layer.id}" value="${String(layer.name || '').replace(/"/g, '&quot;')}"
                    style="flex:1; min-width:0; background:transparent; border:1px solid transparent; border-radius:5px; color:#F3EFFE; font-size:11.5px; font-weight:600; padding:2px 5px;" />
                  <button type="button" class="tlc-btn-visible" data-layer-id="${layer.id}" title="${layer.visible ? 'Hide layer' : 'Show layer'}"
                    style="padding:3px 6px; border-radius:5px; border:1px solid rgba(255,255,255,0.12); background:${layer.visible ? 'rgba(130,60,240,0.2)' : 'rgba(255,255,255,0.04)'}; color:${layer.visible ? '#e9d5ff' : '#64748b'}; cursor:pointer; font-size:10.5px;">
                    ${layer.visible ? 'Visible' : 'Hidden'}
                  </button>
                  <button type="button" class="tlc-btn-remove" data-layer-id="${layer.id}" title="Remove layer" ${cfg.layers.length <= 1 ? 'disabled' : ''}
                    style="padding:3px 7px; border-radius:5px; border:1px solid rgba(248,113,113,0.35); background:rgba(239,68,68,0.12); color:#f87171; cursor:${cfg.layers.length <= 1 ? 'not-allowed' : 'pointer'}; font-size:11px; opacity:${cfg.layers.length <= 1 ? '0.4' : '1'};">
                    ✕
                  </button>
                </div>

                ${layer.minimized ? '' : `
                  <div style="margin-top:9px; padding-top:9px; border-top:1px solid rgba(255,255,255,0.08); display:flex; flex-direction:column; gap:8px;">
                    ${layer.role !== 'background' ? `
                      <label><input type="checkbox" class="tlc-silhouette" ${layer.silhouette?'checked':''}> Silhouette</label>
                      <label>Silhouette color <input type="color" class="tlc-silhouette-color" value="${/^#[0-9a-f]{6}$/i.test(layer.silhouetteColor || '')?layer.silhouetteColor:'#101521'}"></label>
                    ` : ''}

                    <div style="display:flex; align-items:center; gap:6px;">
                      <img src="${layer.src}" alt="" style="width:48px; height:32px; object-fit:cover; border-radius:6px; border:1px solid rgba(255,255,255,0.15); background:#0b0e18;" />
                      <button type="button" class="tlc-btn-cutout" data-layer-id="${layer.id}" style="padding:5px 8px; border-radius:6px; background:rgba(56,189,248,0.14); border:1px solid rgba(56,189,248,0.35); color:#bae6fd; font-size:10.5px; font-weight:600; cursor:pointer;">Cutout</button>
                      <label style="flex:1; text-align:center; padding:5px 8px; border-radius:6px; background:rgba(130,60,240,0.18); border:1px solid rgba(155,107,255,0.4); color:#e9d5ff; font-size:10.5px; font-weight:600; cursor:pointer;">
                        Replace
                        <input type="file" class="tlc-input-file" data-layer-id="${layer.id}" accept="image/*" style="display:none;" />
                      </label>
                    </div>

                    <div>
                      <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#A89EC4; margin-bottom:2px;">
                        <span>Layer Size (Scale)</span>
                        <span class="tlc-lbl-scale">${Number(layer.scale || 1).toFixed(2)}x</span>
                      </div>
                      <input type="range" class="tlc-rng-scale" data-layer-id="${layer.id}" min="0.2" max="3.0" step="0.05" value="${layer.scale || 1}" style="width:100%; accent-color:#9B6BFF;" />
                    </div>

                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                      <div>
                        <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#A89EC4; margin-bottom:2px;">
                          <span>Width</span>
                          <span>${Math.round(layer.widthPct || 100)}%</span>
                        </div>
                        <input type="range" class="tlc-rng-width" data-layer-id="${layer.id}" min="15" max="150" step="1" value="${layer.widthPct || 100}" style="width:100%; accent-color:#9B6BFF;" />
                      </div>
                      <div>
                        <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#A89EC4; margin-bottom:2px;">
                          <span>Height</span>
                          <span>${Math.round(layer.heightPct || 100)}%</span>
                        </div>
                        <input type="range" class="tlc-rng-height" data-layer-id="${layer.id}" min="15" max="150" step="1" value="${layer.heightPct || 100}" style="width:100%; accent-color:#9B6BFF;" />
                      </div>
                    </div>

                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                      <div>
                        <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#A89EC4; margin-bottom:2px;">
                          <span>Pos X</span>
                          <span>${Math.round(layer.x || 0)}%</span>
                        </div>
                        <input type="range" class="tlc-rng-x" data-layer-id="${layer.id}" min="-80" max="80" step="1" value="${layer.x || 0}" style="width:100%; accent-color:#38bdf8;" />
                      </div>
                      <div>
                        <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#A89EC4; margin-bottom:2px;">
                          <span>Pos Y</span>
                          <span>${Math.round(layer.y || 0)}%</span>
                        </div>
                        <input type="range" class="tlc-rng-y" data-layer-id="${layer.id}" min="-80" max="80" step="1" value="${layer.y || 0}" style="width:100%; accent-color:#38bdf8;" />
                      </div>
                    </div>

                    <div>
                      <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#A89EC4; margin-bottom:2px;">
                        <span>Opacity</span>
                        <span>${Math.round((typeof layer.opacity === 'number' ? layer.opacity : 1) * 100)}%</span>
                      </div>
                      <input type="range" class="tlc-rng-opacity" data-layer-id="${layer.id}" min="0" max="1" step="0.02" value="${typeof layer.opacity === 'number' ? layer.opacity : 1}" style="width:100%; accent-color:#9B6BFF;" />
                    </div>
                  </div>
                `}
              </div>
            `;
          }).join('')}
        </div>

        <details style="border-radius:10px; background:rgba(20,18,32,0.82); border:1px solid #3B2A5F; padding:10px 12px;">
          <summary style="cursor:pointer; font-weight:600; color:#F3EFFE; font-size:11.5px;">Motion &amp; Depth Settings (Optional Parallax)</summary>
          <div style="margin-top:10px; display:flex; flex-direction:column; gap:8px;">
            <div style="display:flex; align-items:center; justify-content:space-between;">
              <span style="color:#A89EC4; font-size:11px;">Motion Mode</span>
              <select id="tlc-motion-mode" style="background:#1B1628; color:#F3EFFE; border:1px solid #3B2A5F; border-radius:6px; padding:4px 8px; font-size:11px;">
                <option value="static" ${cfg.motionMode === 'static' ? 'selected' : ''}>Static (Default)</option>
                <option value="parallax" ${cfg.motionMode === 'parallax' ? 'selected' : ''}>2.5D Depth Parallax</option>
              </select>
            </div>
            ${cfg.motionMode === 'parallax' ? `
              <div>
                <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#A89EC4; margin-bottom:2px;">
                  <span>Parallax Strength</span>
                  <span>${Number(cfg.parallaxStrength || 0.5).toFixed(2)}x</span>
                </div>
                <input type="range" id="tlc-parallax-strength" min="0" max="2" step="0.05" value="${cfg.parallaxStrength || 0.5}" style="width:100%; accent-color:#9B6BFF;" />
              </div>
            ` : ''}
            <div style="display:flex; align-items:center; justify-content:space-between;">
              <span style="color:#A89EC4; font-size:11px;">Stage Background</span>
              <input type="color" id="tlc-stage-bg" value="${cfg.stageBg || '#060913'}" style="width:32px; height:24px; border:none; background:transparent; cursor:pointer;" />
            </div>
          </div>
        </details>
        <details style="border-radius:10px; background:rgba(20,18,32,0.82); border:1px solid #3B2A5F; padding:10px 12px;">
          <summary style="cursor:pointer; font-weight:600; color:#F3EFFE; font-size:11.5px;">Stage Backdrop &amp; FX (Birds, Fire, Grid · Ctrl+V)</summary>
          <div class="ubg-backdrop-host" style="margin-top:8px;">
            ${typeof window.tplBuildUniversalBgHtml === 'function' ? window.tplBuildUniversalBgHtml(cfg) : ''}
          </div>
        </details>
      </div>
    `;

    const ubgHost = container.querySelector('.ubg-backdrop-host');
    if (ubgHost && typeof window.tplWireUniversalBgControls === 'function') {
      window.tplWireUniversalBgControls(TEMPLATE_ID, ubgHost);
    }

    const toggleEdit = container.querySelector('#tlc-toggle-editing');
    if (toggleEdit) {
      toggleEdit.onchange = (e) => {
        commitData({ editingEnabled: e.target.checked }, { rebuildInspector: true });
      };
    }

    const addBtn = container.querySelector('#tlc-btn-add-layer');
    if (addBtn) {
      addBtn.onclick = () => {
        const latest = getLiveData();
        const nextNum = latest.layers.length + 1;
        const label = `Layer ${nextNum} – Cutout`;
        const newLayer = {
          id: 'layer-' + Date.now(),
          name: label,
          role: 'cutout',
          src: buildProceduralCutoutPlaceholder(nextNum, label),
          x: 0,
          y: 0,
          scale: 0.85,
          widthPct: 65,
          heightPct: 65,
          opacity: 1,
          visible: true,
          minimized: false,
          locked: false,
          depthFactor: 0.8,
          dropShadow: true
        };
        const layers = [newLayer, ...latest.layers];
        commitData({ layers, selectedLayerId: newLayer.id }, { rebuildInspector: true });
      };
    }

    const motionSel = container.querySelector('#tlc-motion-mode');
    if (motionSel) {
      motionSel.onchange = (e) => {
        commitData({ motionMode: e.target.value }, { rebuildInspector: true });
      };
    }

    const parallaxRange = container.querySelector('#tlc-parallax-strength');
    if (parallaxRange) {
      parallaxRange.oninput = (e) => {
        commitData({ parallaxStrength: parseFloat(e.target.value) });
      };
    }

    const bgPicker = container.querySelector('#tlc-stage-bg');
    if (bgPicker) {
      bgPicker.oninput = (e) => {
        commitData({ stageBg: e.target.value });
      };
    }

    function updateLayerField(layerId, patch, rebuild) {
      const latest = getLiveData();
      const idx = latest.layers.findIndex((l) => l.id === layerId);
      if (idx === -1) return;
      const layers = latest.layers.slice();
      layers[idx] = Object.assign({}, layers[idx], patch);
      commitData({ layers }, { rebuildInspector: Boolean(rebuild) });
    }

    container.querySelectorAll('.tlc-layer-card').forEach((card) => {
      const layerId = card.dataset.layerId;
      const idx = Number(card.dataset.layerIndex);
      card.querySelector('.tlc-silhouette')?.addEventListener('change',e=>updateLayerField(layerId,{silhouette:e.target.checked}));
      card.querySelector('.tlc-silhouette-color')?.addEventListener('input',e=>updateLayerField(layerId,{silhouetteColor:e.target.value}));

      card.addEventListener('click', (e) => {
        if (e.target.closest('button, input, label')) return;
        commitData({ selectedLayerId: layerId }, { rebuildInspector: true });
      });

      card.addEventListener('dragstart', (e) => {
        dragSourceIndex = idx;
        card.style.opacity = '0.5';
        if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
      });
      card.addEventListener('dragend', () => {
        card.style.opacity = '1';
        dragSourceIndex = null;
      });
      card.addEventListener('dragover', (e) => {
        e.preventDefault();
        card.style.borderColor = '#38bdf8';
      });
      card.addEventListener('dragleave', () => {
        card.style.borderColor = cfg.selectedLayerId === layerId ? '#9B6BFF' : 'rgba(59,42,95,0.85)';
      });
      card.addEventListener('drop', (e) => {
        e.preventDefault();
        if (dragSourceIndex === null || dragSourceIndex === idx) return;
        const latest = getLiveData();
        const layers = latest.layers.slice();
        const [moved] = layers.splice(dragSourceIndex, 1);
        layers.splice(idx, 0, moved);
        commitData({ layers, selectedLayerId: moved.id }, { rebuildInspector: true });
      });
    });

    container.querySelectorAll('.tlc-btn-minimize').forEach((btn) => {
      btn.onclick = () => {
        const layer = getLiveData().layers.find((l) => l.id === btn.dataset.layerId);
        if (layer) updateLayerField(layer.id, { minimized: !layer.minimized }, true);
      };
    });

    container.querySelectorAll('.tlc-btn-visible').forEach((btn) => {
      btn.onclick = () => {
        const layer = getLiveData().layers.find((l) => l.id === btn.dataset.layerId);
        if (layer) updateLayerField(layer.id, { visible: !layer.visible }, true);
      };
    });

    container.querySelectorAll('.tlc-btn-remove').forEach((btn) => {
      btn.onclick = () => {
        const latest = getLiveData();
        if (latest.layers.length <= 1) return;
        const layers = latest.layers.filter((l) => l.id !== btn.dataset.layerId);
        const nextSel = latest.selectedLayerId === btn.dataset.layerId ? layers[0].id : latest.selectedLayerId;
        commitData({ layers, selectedLayerId: nextSel }, { rebuildInspector: true });
      };
    });

    container.querySelectorAll('.tlc-input-name').forEach((inp) => {
      inp.onchange = () => updateLayerField(inp.dataset.layerId, { name: inp.value.trim() || 'Cutout Layer' }, false);
    });

    container.querySelectorAll('.tlc-btn-cutout').forEach((btn) => {
      btn.onclick = () => {
        const layer = getLiveData().layers.find((l) => l.id === btn.dataset.layerId);
        const stage = document.getElementById('tpl-modal-preview-stage');
        const target = stage ? stage.querySelector(`.tlc-layer-node[data-layer-id="${btn.dataset.layerId}"]`) : null;
        if (layer && window.RegaarderCutoutStudio && typeof window.RegaarderCutoutStudio.openForSelection === 'function') {
          window.RegaarderCutoutStudio.openForSelection({ target: target || stage, src: layer.src });
        }
      };
    });

    container.querySelectorAll('.tlc-input-file').forEach((inp) => {
      inp.onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        updateLayerField(inp.dataset.layerId, { src: url }, true);
      };
    });

    container.querySelectorAll('.tlc-rng-scale').forEach((rng) => {
      rng.oninput = () => updateLayerField(rng.dataset.layerId, { scale: parseFloat(rng.value) }, false);
    });
    container.querySelectorAll('.tlc-rng-width').forEach((rng) => {
      rng.oninput = () => updateLayerField(rng.dataset.layerId, { widthPct: parseFloat(rng.value) }, false);
    });
    container.querySelectorAll('.tlc-rng-height').forEach((rng) => {
      rng.oninput = () => updateLayerField(rng.dataset.layerId, { heightPct: parseFloat(rng.value) }, false);
    });
    container.querySelectorAll('.tlc-rng-x').forEach((rng) => {
      rng.oninput = () => updateLayerField(rng.dataset.layerId, { x: parseFloat(rng.value) }, false);
    });
    container.querySelectorAll('.tlc-rng-y').forEach((rng) => {
      rng.oninput = () => updateLayerField(rng.dataset.layerId, { y: parseFloat(rng.value) }, false);
    });
    container.querySelectorAll('.tlc-rng-opacity').forEach((rng) => {
      rng.oninput = () => updateLayerField(rng.dataset.layerId, { opacity: parseFloat(rng.value) }, false);
    });
  }

  window.getThreeLayerCutoutDefaultConfig = getDefaultConfig;
  window.tplMountThreeLayerCutoutStage = tplMountThreeLayerCutoutStage;
  window.stepThreeLayerCutoutAnimation = stepThreeLayerCutoutAnimation;
  window.tplBuildThreeLayerCutoutInspector = tplBuildThreeLayerCutoutInspector;
})();
