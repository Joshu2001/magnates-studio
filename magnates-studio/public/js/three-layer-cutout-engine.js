/**
 * Three-Layer Cutout Template Engine
 * Template ID: 'three-layer-cutout'
 *
 * Static-first multi-layer cutout compositor with editable photographic layers,
 * dynamic add/remove/minimize/drag-drop layer management, stage resize/move,
 * universal contextual toolbar integration, and optional 2.5D parallax motion.
 */
(function () {
  'use strict';

  const TEMPLATE_ID = 'three-layer-cutout';

  const EXTRA_CUTOUT = '/parallax_hiker_cutout.png';

  function createDefaultLayers() {
    // Ordered front-to-back in the inspector list (index 0 = frontmost, last = backmost)
    return [
      {
        id: 'layer-foreground',
        name: 'Layer 1 – Ground / Foreground',
        role: 'foreground',
        src: '/parallax_foreground_ledge_cutout.png',
        x: 0,
        y: 45,
        scale: 1,
        widthPct: 100,
        heightPct: 100,
        opacity: 1,
        visible: true,
        minimized: false,
        locked: false,
        depthFactor: 1.0,
        dropShadow: true
      },
      {
        id: 'layer-atmosphere',
        name: 'Layer 2 – Mountain Ridge',
        role: 'midground',
        src: '/parallax_mountain_ridge_cutout.png',
        x: 0,
        y: 8,
        scale: 1,
        widthPct: 100,
        heightPct: 100,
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
        src: '/hiker_background_inpainted.png',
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
      selectedLayerId: null,
      layers: createDefaultLayers()
    };
  }

  const CANOPY = 'through-the-canopy';

  function getCanopyConfig() {
    const folder = '/assets/through-the-canopy/';
    const layer = (id, name, role, src, depthFactor) => ({
      id, name, role, src: folder + src, depthFactor, x: 0, y: 0,
      scale: 1, widthPct: 100, heightPct: 100, opacity: 1, visible: true
    });
    return {
      ...getDefaultConfig(), type: CANOPY, editingEnabled: false, motionMode: 'dolly',
      cameraStart: .35, cameraEnd: 7.45, cameraZoom: 2.2,
      cameraTargetX: 62, cameraTargetY: 48, cameraReverse: false, cameraEase: 'smooth',
      selectedLayerId: 'branches',
      layers: [
        layer('branches', 'Oak branches', 'foreground', 'branches.webp', 2.7),
        { ...layer('mist', 'Drifting mist', 'midground', 'mist.webp', .45), opacity: .45 },
        layer('house', 'Farmhouse and landscape', 'background', 'house.webp', 1)
      ]
    };
  }

  function cameraFrame(cfg, time, depth) {
    if (cfg.motionMode !== 'dolly') return { scale: 1, x: 0, y: 0 };
    const start = cfg.cameraStart;
    const end = Math.max(start + .05, cfg.cameraEnd);
    let p = Math.max(0, Math.min(1, (time - start) / (end - start)));
    if (cfg.cameraReverse) p = 1 - p;
    if (cfg.cameraEase === 'smooth') p = p * p * p * (10 + p * (-15 + 6 * p));
    const growth = (cfg.cameraZoom - 1) * depth * p;
    const scale = 1 + growth;
    const pan = target => Math.max(-growth * 50, Math.min(growth * 50, (50 - target) * scale * p));
    return { scale, x: pan(cfg.cameraTargetX), y: pan(cfg.cameraTargetY) };
  }

  const canopyImages = new Map();
  function canopyImage(src) {
    if (!canopyImages.has(src)) {
      const image = new Image();
      image.src = src;
      canopyImages.set(src, image);
    }
    return canopyImages.get(src);
  }

  async function prepareCanopy(data) {
    const cfg = cloneConfig({ ...data, type: CANOPY });
    await Promise.all(cfg.layers.filter(layer => layer.visible && layer.src)
      .map(layer => canopyImage(layer.src).decode()));
  }

  function drawCanopy(ctx, width, height, data, time) {
    const cfg = cloneConfig({ ...data, type: CANOPY });
    ctx.save();
    ctx.fillStyle = cfg.stageBg;
    ctx.fillRect(0, 0, width, height);
    for (const layer of [...cfg.layers].reverse()) {
      if (!layer.visible || !layer.src) continue;
      const image = canopyImage(layer.src);
      if (!image.naturalWidth) continue;
      const move = cameraFrame(cfg, time, layer.depthFactor);
      const boxW = width * layer.widthPct / 100;
      const boxH = height * layer.heightPct / 100;
      const fit = layer.role === 'background' ? Math.max : Math.min;
      const scale = fit(boxW / image.width, boxH / image.height) * layer.scale * move.scale;
      const w = image.width * scale;
      const h = image.height * scale;
      ctx.globalAlpha = layer.opacity;
      const drift = layer.id === 'mist' ? 2 * Math.sin(time * .6) : 0;
      ctx.drawImage(image, width / 2 + boxW * (layer.x + move.x + drift) / 100 - w / 2,
        height / 2 + boxH * (layer.y + move.y) / 100 - h / 2, w, h);
    }
    ctx.restore();
  }

  function cloneConfig(data) {
    const base = data?.type === CANOPY ? getCanopyConfig() : getDefaultConfig();
    const merged = Object.assign({}, base, data || {});
    if (Array.isArray(data && data.layers) && data.layers.length > 0) {
      merged.layers = data.layers.map((l, idx) => Object.assign({
        id: 'layer-' + (idx + 1),
        name: 'Layer ' + (idx + 1),
        role: 'cutout',
        src: EXTRA_CUTOUT,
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
      for (const layer of merged.layers) {
        const stockLayer = base.layers.find(item => item.id === layer.id);
        if (typeof layer.src === 'string' && layer.src.startsWith('data:image/svg+xml') && /tlc-(sky-grad|mtn-far|fg-ground)|Editable%20Cutout%20Placeholder/.test(layer.src)) {
          layer.src = stockLayer?.src || EXTRA_CUTOUT;
        }
      }
    } else {
      merged.layers = base.layers;
    }
    return merged;
  }

  function editingTemplateId() {
    return document.querySelector('#tpl-modal-dynamic-controls .rg-custom-layer-inspector, .rg-inspector-pane .rg-custom-layer-inspector')?.dataset.tpl || TEMPLATE_ID;
  }

  function getLiveData() {
    if (typeof window.tplGetContextualData === 'function') {
      return cloneConfig(window.tplGetContextualData(editingTemplateId()));
    }
    return cloneConfig(null);
  }

  function commitData(patch, opts) {
    const options = opts || {};
    const current = getLiveData();
    const next = Object.assign({}, current, patch || {});
    if (typeof window.tplSetContextualData === 'function') {
      window.tplSetContextualData(next.type, next);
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
    if (!cfg || !Array.isArray(cfg.layers) || !cfg.layers.length || !cfg.selectedLayerId) return null;
    return cfg.layers.find((l) => l.id === cfg.selectedLayerId) || null;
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
          window.tplSetContextualData(cur.type, cur);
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
    const cfg = cloneConfig(customData || (typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(editingTemplateId()) : null));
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
    if (cfg.type === CANOPY) stepThreeLayerCutoutAnimation(container, CANOPY, 0, cfg);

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
    const cfg = cloneConfig(customData || (typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(editingTemplateId()) : null));
    const root = stage.querySelector('#tlc-stage-root');
    if (!root) return;

    if (cfg.type === CANOPY && cfg.motionMode === 'dolly') {
      root.querySelectorAll('.tlc-layer-node').forEach(node => {
        const { depthFactor, baseX, baseY, baseScale, layerId } = node.dataset;
        const move = cameraFrame(cfg, localTime, Number(depthFactor));
        const drift = layerId === 'mist' ? 2 * Math.sin(localTime * .6) : 0;
        node.style.transform = `translate(calc(-50% + ${Number(baseX) + move.x + drift}%), calc(-50% + ${Number(baseY) + move.y}%)) scale(${Number(baseScale) * move.scale})`;
      });
      return;
    }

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
      <div class="rg-inspector-shell rg-custom-layer-inspector" data-tpl="${cfg.type}" style="display:flex; flex-direction:column; gap:12px; color:#e2e8f0; font-family:Inter,sans-serif; font-size:12px;">
        <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 12px; border-radius:10px; background:rgba(27,22,40,0.85); border:1px solid #3B2A5F;">
          <div>
            <div style="font-weight:700; color:#F3EFFE; font-size:12.5px;">Cutout Layer Stack</div>
            <div style="font-size:10.5px; color:#A89EC4;">${cfg.layers.length} layers · Add or remove layers</div>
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
                    ${cfg.type === CANOPY ? `
                      <label>Camera depth <input type="number" class="tlc-camera-depth" data-layer-id="${layer.id}" min="0" max="6" step=".05" value="${Number(layer.depthFactor)}"></label>
                    ` : ''}
                  </div>
                `}
              </div>
            `;
          }).join('')}
        </div>

        <details style="border-radius:10px; background:rgba(20,18,32,0.82); border:1px solid #3B2A5F; padding:10px 12px;">
          <summary style="cursor:pointer; font-weight:600; color:#F3EFFE; font-size:11.5px;">Motion &amp; Depth Settings (Optional Parallax)</summary>
          <div style="margin-top:10px; display:flex; flex-direction:column; gap:8px;">
            ${cfg.type === CANOPY ? `
              <label><input type="checkbox" data-camera="cameraReverse" ${cfg.cameraReverse ? 'checked' : ''}> Reverse camera move</label>
              <label>Easing <select data-camera="cameraEase"><option value="smooth" ${cfg.cameraEase === 'smooth' ? 'selected' : ''}>Ease in and out</option><option value="linear" ${cfg.cameraEase === 'linear' ? 'selected' : ''}>Linear</option></select></label>
              ${[
                ['cameraStart', 'Start (s)', 0, 60, .05],
                ['cameraEnd', 'End (s)', .05, 60, .05],
                ['cameraZoom', 'End zoom', 1, 8, .05],
                ['cameraTargetX', 'Target X (%)', 0, 100, .5],
                ['cameraTargetY', 'Target Y (%)', 0, 100, .5]
              ].map(([key, label, min, max, step]) =>
                `<label>${label} <input type="number" data-camera="${key}" min="${min}" max="${max}" step="${step}" value="${Number(cfg[key])}"></label>`
              ).join('')}
            ` : ''}
            <div style="display:flex; align-items:center; justify-content:space-between;">
              <span style="color:#A89EC4; font-size:11px;">Motion Mode</span>
              <select id="tlc-motion-mode" style="background:#1B1628; color:#F3EFFE; border:1px solid #3B2A5F; border-radius:6px; padding:4px 8px; font-size:11px;">
                ${cfg.type === CANOPY ? `<option value="dolly" ${cfg.motionMode === 'dolly' ? 'selected' : ''}>Camera push</option>` : ''}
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
      window.tplWireUniversalBgControls(cfg.type, ubgHost);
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
          src: EXTRA_CUTOUT,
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

    container.querySelectorAll('[data-camera]').forEach(input => {
      input.onchange = () => {
        const value = input.type === 'checkbox' ? input.checked :
          input.type === 'number' ? Math.max(Number(input.min), Math.min(Number(input.max), input.valueAsNumber)) : input.value;
        if (Number.isNaN(value)) return;
        if (input.type === 'number') input.value = value;
        commitData({ [input.dataset.camera]: value });
      };
    });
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
    container.querySelectorAll('.tlc-camera-depth').forEach(input => {
      input.onchange = () => {
        if (!Number.isFinite(input.valueAsNumber)) return;
        const depthFactor = Math.min(6, Math.max(0, input.valueAsNumber));
        input.value = depthFactor;
        updateLayerField(input.dataset.layerId, { depthFactor }, false);
      };
    });
    container.querySelectorAll('.tlc-rng-opacity').forEach((rng) => {
      rng.oninput = () => updateLayerField(rng.dataset.layerId, { opacity: parseFloat(rng.value) }, false);
    });
  }

  window.getThroughCanopyConfig = getCanopyConfig;
  window.drawThroughCanopy = drawCanopy;
  window.prepareThroughCanopy = prepareCanopy;
  window.getThreeLayerCutoutDefaultConfig = getDefaultConfig;
  window.tplMountThreeLayerCutoutStage = tplMountThreeLayerCutoutStage;
  window.stepThreeLayerCutoutAnimation = stepThreeLayerCutoutAnimation;
  window.tplBuildThreeLayerCutoutInspector = tplBuildThreeLayerCutoutInspector;
})();
