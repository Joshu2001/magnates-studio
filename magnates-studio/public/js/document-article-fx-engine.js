/**
 * ============================================================================
 * REGAARDER STUDIO — UNIFIED DOCUMENT & ARTICLE FX ENGINE
 * ============================================================================
 * Replaces the legacy hardcoded Whiteout Fade Focus mock with an authentic,
 * Studio-matched Document & Article FX engine supporting:
 * - Whiteout Fade (exact Studio focus-box whiteout)
 * - Dark Spotlight
 * - Loupe Callout (magnifying lens)
 * - Animated Highlighter (sweep)
 * - Motion Blur Crowds
 * - Document Camera Scroll (Down / Up)
 * Plus direct on-canvas drag & resize of the focus/highlight/loupe shape and
 * granular inspector controls.
 * ============================================================================
 */
(function () {
  'use strict';

  const FX_ACTIONS = [
    { id: 'punch-zoom', label: 'Add Punch Zoom', badge: 'Vox Zoom', key: 'enablePunchZoom' },
    { id: 'loupe', label: 'Add Loupe Callout', badge: 'Lens', key: 'enableLoupe' },
    { id: 'dark-spotlight', label: 'Add Dark Spotlight', badge: 'Spotlight', style: 'dark-spotlight' },
    { id: 'whiteout', label: 'Add Whiteout Fade', badge: 'Whiteout', style: 'whiteout' },
    { id: 'highlighter', label: 'Add Animated Highlighter', badge: 'Sweep', key: 'enableHighlighter' },
    { id: 'motion-blur', label: 'Motion Blur Crowds', badge: 'Motion Blur', key: 'enableMotionBlur' },
    { id: 'camera-scroll', label: 'Document Camera Scroll (Down)', badge: 'Flow', key: 'enableScroll' }
  ];

  const FX_STYLES = [
    { id: 'whiteout', label: 'Whiteout Fade' },
    { id: 'dark-spotlight', label: 'Dark Spotlight' },
    { id: 'loupe', label: 'Loupe Callout' },
    { id: 'highlighter', label: 'Animated Highlighter' },
    { id: 'motion-blur', label: 'Motion Blur Crowds' },
    { id: 'camera-scroll', label: 'Document Camera Scroll' }
  ];

  const DEFAULTS = {
    type: 'anim-whiteout-fade',
    docImage: '/sec_audit_confidential_document.svg',
    fxStyle: 'whiteout',
    // Focus / Whiteout / Highlight region in normalized [0..1] coords
    boxX: 0.19,
    boxY: 0.37,
    boxW: 0.62,
    boxH: 0.22,
    boxRadius: 6,
    fadeLevel: 0.86,
    focusZoom: 1.08,
    enablePunchZoom: false,
    // Stackable FX toggles
    enableHighlighter: false,
    highlightColor: '#facc15',
    highlightOpacity: 0.45,
    enableLoupe: false,
    loupeSize: 138,
    loupeZoom: 2.0,
    loupeBorder: '#06b6d4',
    enableMotionBlur: false,
    blurStrength: 8,
    enableScroll: false,
    scrollDirection: 'Down',
    scrollDistance: 0.18,
    startAt: 0.15,
    duration: 1.2
  };

  window.DOCUMENT_ARTICLE_FX_DEFAULTS = DEFAULTS;

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);

  function normalize(raw) {
    return Object.assign({}, DEFAULTS, raw || {});
  }

  function commitPatch(patch) {
    window.tplSetContextualData?.('anim-whiteout-fade', patch);
  }

  function renderHtml(d, isInteractive) {
    const src = d.docImage || '/sec_audit_confidential_document.svg';
    const bx = clamp(d.boxX, 0.02, 0.92) * 100;
    const by = clamp(d.boxY, 0.02, 0.92) * 100;
    const bw = clamp(d.boxW, 0.08, 0.96) * 100;
    const bh = clamp(d.boxH, 0.05, 0.92) * 100;

    return `
      <div data-dafx-root style="position:relative;width:100%;height:100%;overflow:hidden;background:#f4f4f2;user-select:none;">
        <div data-dafx-camera style="position:absolute;inset:0;width:100%;height:100%;transform-origin:${(bx + bw / 2).toFixed(1)}% ${(by + bh / 2).toFixed(1)}%;will-change:transform;">
          <img data-dafx-base src="${src}" alt="Document" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;" />

          <!-- Whiteout Fade / Dark Spotlight Matte Overlay with crisp cutout hole -->
          <div data-dafx-matte style="position:absolute;inset:0;pointer-events:none;z-index:2;"></div>

          <!-- Crisp Focus Window (keeps paragraph sharp over blurred/faded surround) -->
          <div data-dafx-focus-box style="position:absolute;left:${bx}%;top:${by}%;width:${bw}%;height:${bh}%;border-radius:${d.boxRadius}px;overflow:hidden;pointer-events:none;z-index:4;">
            <img data-dafx-focus-img src="${src}" alt="" style="position:absolute;max-width:none;pointer-events:none;" />
            <div data-dafx-highlighter style="position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;transform-origin:left center;"></div>
          </div>

          <!-- Loupe Callout Magnifier -->
          <div data-dafx-loupe style="position:absolute;border-radius:50%;overflow:hidden;pointer-events:none;z-index:8;display:none;">
            <img data-dafx-loupe-img src="${src}" alt="" style="position:absolute;max-width:none;pointer-events:none;" />
          </div>
        </div>

        ${isInteractive ? `
        <button type="button" data-dafx-menu-btn style="position:absolute;top:10px;left:10px;z-index:25;padding:5px 10px;border-radius:8px;background:rgba(15,18,29,0.88);backdrop-filter:blur(8px);border:1px solid rgba(148,163,184,0.28);color:#f1f5f9;font-size:11px;font-weight:600;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,0.35);">FX Actions ▾</button>
        <div data-dafx-handle-box style="position:absolute;left:${bx}%;top:${by}%;width:${bw}%;height:${bh}%;border:1.5px dashed rgba(139,92,246,0.9);border-radius:${d.boxRadius}px;box-shadow:0 0 0 1px rgba(255,255,255,0.45);cursor:move;z-index:20;">
          <div data-dafx-resize style="position:absolute;right:-6px;bottom:-6px;width:12px;height:12px;border-radius:3px;background:#8b5cf6;border:2px solid #fff;cursor:nwse-resize;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>
        </div>
        <div data-dafx-menu style="display:none;position:absolute;top:42px;left:12px;width:270px;background:rgba(16,18,26,0.96);backdrop-filter:blur(12px);border:1px solid rgba(148,163,184,0.24);border-radius:10px;box-shadow:0 16px 40px rgba(0,0,0,0.65);padding:8px;z-index:40;color:#f1f5f9;font-family:Inter,sans-serif;">
          <div style="font-size:10px;font-weight:700;color:#94a3b8;letter-spacing:0.06em;padding:2px 4px 6px;display:flex;justify-content:space-between;">
            <span>DOCUMENT FX ACTIONS</span>
            <span>RIGHT-CLICK</span>
          </div>
          <input type="text" data-dafx-menu-search placeholder="Search actions (e.g. zoom, whiteout)..." style="width:100%;box-sizing:border-box;padding:6px 8px;border-radius:7px;background:#0b0d14;color:#f8fafc;border:1px solid rgba(59,130,246,0.65);font-size:11px;margin-bottom:6px;outline:none;" />
          <div data-dafx-menu-list style="display:flex;flex-direction:column;gap:2px;max-height:210px;overflow-y:auto;"></div>
        </div>` : ''}
      </div>
    `;
  }

  function applyFrame(container, timeSec, rawData) {
    if (!container) return;
    const root = container.querySelector('[data-dafx-root]');
    if (!root) return;
    const d = normalize(rawData);
    const t = Number.isFinite(timeSec) ? timeSec : 1.4;
    const p = easeOut((t - (Number(d.startAt) || 0)) / Math.max(0.15, Number(d.duration) || 1.2));

    const style = d.fxStyle || 'whiteout';
    const isWhiteout = style === 'whiteout';
    const isDark = style === 'dark-spotlight';
    const isLoupe = style === 'loupe' || !!d.enableLoupe;
    const isHighlight = style === 'highlighter' || !!d.enableHighlighter;
    const isBlur = style === 'motion-blur' || !!d.enableMotionBlur;
    const isScroll = style === 'camera-scroll' || !!d.enableScroll;

    const bx = clamp(d.boxX, 0.02, 0.92);
    const by = clamp(d.boxY, 0.02, 0.92);
    const bw = clamp(d.boxW, 0.08, 0.96);
    const bh = clamp(d.boxH, 0.05, 0.92);

    const camera = root.querySelector('[data-dafx-camera]');
    const baseImg = root.querySelector('[data-dafx-base]');
    const matte = root.querySelector('[data-dafx-matte]');
    const focusBox = root.querySelector('[data-dafx-focus-box]');
    const focusImg = root.querySelector('[data-dafx-focus-img]');
    const hiEl = root.querySelector('[data-dafx-highlighter]');
    const loupe = root.querySelector('[data-dafx-loupe]');
    const loupeImg = root.querySelector('[data-dafx-loupe-img]');

    // Camera zoom + scroll
    const targetZoom = d.enablePunchZoom ? Math.max(1.35, Number(d.focusZoom) || 1.35) : (Number(d.focusZoom) || 1.08);
    const zoom = 1 + (targetZoom - 1) * p;
    const scrollY = isScroll
      ? ((d.scrollDirection === 'Up' ? 1 : -1) * (Number(d.scrollDistance) || 0.18) * 100 * p)
      : 0;
    if (camera) {
      camera.style.transform = `translateY(${scrollY.toFixed(2)}%) scale(${zoom.toFixed(3)})`;
    }

    // Background blur for Motion Blur Crowds
    if (baseImg) {
      const blurPx = isBlur ? (Number(d.blurStrength) || 8) * p : 0;
      baseImg.style.filter = blurPx > 0.1 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
    }

    // Matte overlay (Whiteout Fade or Dark Spotlight) with rectangular/radial cutout
    if (matte) {
      if (isWhiteout || isDark) {
        const alpha = clamp(Number(d.fadeLevel) ?? 0.86) * p;
        const bgRgb = isWhiteout ? '244,244,242' : '6,8,14';
        root.style.background = isDark ? '#06080e' : '#f4f4f2';
        const l = (bx * 100).toFixed(2), r = ((bx + bw) * 100).toFixed(2);
        const top = (by * 100).toFixed(2), bot = ((by + bh) * 100).toFixed(2);
        matte.style.display = 'block';
        matte.style.background = `rgba(${bgRgb},${alpha.toFixed(3)})`;
        matte.style.clipPath = `polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% ${top}%, ${l}% ${top}%, ${l}% ${bot}%, ${r}% ${bot}%, ${r}% ${top}%, 0% ${top}%)`;
      } else {
        matte.style.display = 'none';
      }
    }

    // Focus Box alignment (exact 1:1 crop of base document)
    if (focusBox && focusImg) {
      focusBox.style.left = `${(bx * 100).toFixed(2)}%`;
      focusBox.style.top = `${(by * 100).toFixed(2)}%`;
      focusBox.style.width = `${(bw * 100).toFixed(2)}%`;
      focusBox.style.height = `${(bh * 100).toFixed(2)}%`;
      focusBox.style.borderRadius = `${d.boxRadius || 6}px`;
      focusBox.style.boxShadow = (isWhiteout || isDark) && p > 0.05
        ? `0 12px 30px rgba(0,0,0,${(0.24 * p).toFixed(2)})`
        : 'none';

      focusImg.style.width = `${(100 / bw).toFixed(2)}%`;
      focusImg.style.height = `${(100 / bh).toFixed(2)}%`;
      focusImg.style.left = `${(-bx / bw * 100).toFixed(2)}%`;
      focusImg.style.top = `${(-by / bh * 100).toFixed(2)}%`;
      focusImg.style.objectFit = 'contain';
    }

    // Animated Highlighter Sweep
    if (hiEl) {
      if (isHighlight) {
        hiEl.style.display = 'block';
        hiEl.style.background = d.highlightColor || '#facc15';
        hiEl.style.opacity = String(clamp(Number(d.highlightOpacity) ?? 0.45));
        hiEl.style.transform = `scaleX(${p.toFixed(3)})`;
      } else {
        hiEl.style.display = 'none';
      }
    }

    // Loupe Callout Magnifier
    if (loupe && loupeImg) {
      if (isLoupe) {
        const size = Number(d.loupeSize) || 138;
        const lZoom = Number(d.loupeZoom) || 2.0;
        const cx = bx + bw * 0.5;
        const cy = by + bh * 0.5;
        const rw = root.clientWidth || 640;
        const rh = root.clientHeight || 360;
        loupe.style.display = 'block';
        loupe.style.width = `${size}px`;
        loupe.style.height = `${size}px`;
        loupe.style.left = `calc(${(cx * 100).toFixed(2)}% - ${size / 2}px)`;
        loupe.style.top = `calc(${(cy * 100).toFixed(2)}% - ${size / 2}px)`;
        loupe.style.border = `3px solid ${d.loupeBorder || '#06b6d4'}`;
        loupe.style.boxShadow = '0 14px 34px rgba(0,0,0,0.45), inset 0 0 18px rgba(6,182,212,0.35)';
        loupe.style.transform = `scale(${(0.4 + 0.6 * p).toFixed(3)})`;
        loupeImg.style.width = `${(rw * lZoom).toFixed(1)}px`;
        loupeImg.style.height = `${(rh * lZoom).toFixed(1)}px`;
        loupeImg.style.left = `${(size / 2 - cx * rw * lZoom).toFixed(1)}px`;
        loupeImg.style.top = `${(size / 2 - cy * rh * lZoom).toFixed(1)}px`;
        loupeImg.style.objectFit = 'contain';
      } else {
        loupe.style.display = 'none';
      }
    }

    const handleBox = root.querySelector('[data-dafx-handle-box]');
    if (handleBox) {
      handleBox.style.left = `${(bx * 100).toFixed(2)}%`;
      handleBox.style.top = `${(by * 100).toFixed(2)}%`;
      handleBox.style.width = `${(bw * 100).toFixed(2)}%`;
      handleBox.style.height = `${(bh * 100).toFixed(2)}%`;
      handleBox.style.borderRadius = `${d.boxRadius || 6}px`;
    }
  }

  function mount(container, rawData) {
    if (!container) return;
    const d = normalize(rawData);
    const isInteractive = container.id === 'tpl-modal-preview-stage';
    container.innerHTML = renderHtml(d, isInteractive);
    applyFrame(container, isInteractive ? (window.topCustomizerState?.currentTime ?? 1.4) : 1.4, d);

    if (!isInteractive) return;
    const root = container.querySelector('[data-dafx-root]');
    const handleBox = container.querySelector('[data-dafx-handle-box]');
    const resizeHandle = container.querySelector('[data-dafx-resize]');
    if (!root || !handleBox) return;

    let drag = null;
    const getLive = () => normalize(window.tplGetContextualData?.('anim-whiteout-fade') || d);

    handleBox.addEventListener('pointerdown', e => {
      e.preventDefault();
      e.stopPropagation();
      const cur = getLive();
      const rect = root.getBoundingClientRect();
      drag = {
        mode: e.target === resizeHandle ? 'resize' : 'move',
        sx: e.clientX, sy: e.clientY,
        rw: Math.max(1, rect.width), rh: Math.max(1, rect.height),
        orig: { boxX: cur.boxX, boxY: cur.boxY, boxW: cur.boxW, boxH: cur.boxH }
      };
      handleBox.setPointerCapture?.(e.pointerId);
    });

    handleBox.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = (e.clientX - drag.sx) / drag.rw;
      const dy = (e.clientY - drag.sy) / drag.rh;
      const cur = getLive();
      let patch;
      if (drag.mode === 'move') {
        patch = {
          boxX: clamp(drag.orig.boxX + dx, 0.02, 0.98 - drag.orig.boxW),
          boxY: clamp(drag.orig.boxY + dy, 0.02, 0.98 - drag.orig.boxH)
        };
      } else {
        patch = {
          boxW: clamp(drag.orig.boxW + dx, 0.08, 0.98 - drag.orig.boxX),
          boxH: clamp(drag.orig.boxH + dy, 0.05, 0.98 - drag.orig.boxY)
        };
      }
      const next = Object.assign({}, cur, patch);
      commitPatch(patch);
      applyFrame(container, window.topCustomizerState?.currentTime ?? 1.4, next);
    });

    handleBox.addEventListener('pointerup', () => { drag = null; });

    // Studio-style searchable Right-Click / FX Actions dropdown menu
    const menu = root.querySelector('[data-dafx-menu]');
    const menuBtn = root.querySelector('[data-dafx-menu-btn]');
    const menuSearch = root.querySelector('[data-dafx-menu-search]');
    const menuList = root.querySelector('[data-dafx-menu-list]');
    if (menu && menuList && menuSearch) {
      const renderMenuItems = (query = '') => {
        const cur = getLive();
        const q = query.trim().toLowerCase();
        const items = FX_ACTIONS.filter(a => !q || a.label.toLowerCase().includes(q) || a.badge.toLowerCase().includes(q));
        menuList.innerHTML = items.map(a => {
          const isActive = a.style ? cur.fxStyle === a.style : !!cur[a.key];
          return `
            <button type="button" data-dafx-act="${a.id}" style="display:flex;align-items:center;justify-content:space-between;width:100%;padding:6px 8px;border-radius:6px;border:none;background:${isActive ? 'rgba(139,92,246,0.22)' : 'transparent'};color:#e2e8f0;font-size:11.5px;cursor:pointer;text-align:left;">
              <span>${a.label}</span>
              <span style="font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;background:${isActive ? '#8b5cf6' : 'rgba(56,189,248,0.14)'};color:${isActive ? '#fff' : '#38bdf8'};">${isActive ? '1 Active' : a.badge}</span>
            </button>
          `;
        }).join('');
        menuList.querySelectorAll('[data-dafx-act]').forEach(btn => {
          btn.addEventListener('click', () => {
            const act = FX_ACTIONS.find(x => x.id === btn.dataset.dafxAct);
            if (!act) return;
            const latest = getLive();
            const patch = act.style
              ? { fxStyle: act.style }
              : { [act.key]: !latest[act.key] };
            const next = Object.assign({}, latest, patch);
            commitPatch(patch);
            applyFrame(container, window.topCustomizerState?.currentTime ?? 1.4, next);
            window.tplBuildDocumentArticleFxInspector?.(document.getElementById('tpl-modal-dynamic-controls'), next);
            renderMenuItems(menuSearch.value);
          });
        });
      };

      const openMenu = (x, y) => {
        renderMenuItems(menuSearch.value);
        menu.style.display = 'block';
        if (x !== undefined && y !== undefined) {
          const rect = root.getBoundingClientRect();
          menu.style.left = `${Math.max(8, Math.min(rect.width - 280, x - rect.left))}px`;
          menu.style.top = `${Math.max(8, Math.min(rect.height - 260, y - rect.top))}px`;
        }
        menuSearch.focus();
      };

      menuBtn?.addEventListener('click', e => {
        e.stopPropagation();
        if (menu.style.display === 'block') menu.style.display = 'none';
        else openMenu();
      });
      root.addEventListener('contextmenu', e => {
        e.preventDefault();
        openMenu(e.clientX, e.clientY);
      });
      menuSearch.addEventListener('input', () => renderMenuItems(menuSearch.value));
      menu.addEventListener('pointerdown', e => e.stopPropagation());
      document.addEventListener('pointerdown', e => {
        if (!menu.contains(e.target) && e.target !== menuBtn) menu.style.display = 'none';
      });
    }
  }

  function step(container, timeSec, rawData) {
    if (!container) return;
    if (!container.querySelector('[data-dafx-root]')) {
      mount(container, rawData);
      return;
    }
    applyFrame(container, timeSec, rawData);
  }

  function buildInspector(container, rawData) {
    if (!container) return;
    const d = normalize(rawData);

    container.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:11px;width:100%;">
        <label style="display:flex;flex-direction:column;gap:4px;font-size:11px;color:#cbd5e1;">
          Document / Screenshot
          <input type="file" accept="image/*" data-dafx-file style="font-size:11px;color:#94a3b8;" />
        </label>

        <label style="display:flex;flex-direction:column;gap:4px;font-size:11px;color:#cbd5e1;">
          Primary FX Style
          <select data-dafx-field="fxStyle" style="padding:6px 8px;border-radius:8px;background:#121521;color:#f8fafc;border:1px solid rgba(255,255,255,0.14);">
            ${FX_STYLES.map(s => `<option value="${s.id}" ${d.fxStyle === s.id ? 'selected' : ''}>${s.label}</option>`).join('')}
          </select>
        </label>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          ${[
            ['enableHighlighter', '+ Highlighter'],
            ['enableLoupe', '+ Loupe Lens'],
            ['enableMotionBlur', '+ Motion Blur'],
            ['enableScroll', '+ Camera Scroll']
          ].map(([k, lbl]) => `
            <label style="display:flex;align-items:center;gap:6px;font-size:11px;color:#e2e8f0;background:rgba(255,255,255,0.04);padding:5px 8px;border-radius:7px;cursor:pointer;">
              <input type="checkbox" data-dafx-check="${k}" ${d[k] ? 'checked' : ''} />
              <span>${lbl}</span>
            </label>
          `).join('')}
        </div>

        <label style="display:flex;flex-direction:column;gap:3px;font-size:11px;color:#cbd5e1;">
          <span>Whiteout / Dim level: <b>${Math.round(d.fadeLevel * 100)}%</b></span>
          <input type="range" min="0" max="1" step="0.02" data-dafx-field="fadeLevel" value="${d.fadeLevel}" />
        </label>

        <label style="display:flex;flex-direction:column;gap:3px;font-size:11px;color:#cbd5e1;">
          <span>Focus zoom: <b>${Number(d.focusZoom).toFixed(2)}x</b></span>
          <input type="range" min="1" max="2.2" step="0.02" data-dafx-field="focusZoom" value="${d.focusZoom}" />
        </label>

        <label style="display:flex;flex-direction:column;gap:3px;font-size:11px;color:#cbd5e1;">
          <span>Shape corner radius: <b>${d.boxRadius}px</b></span>
          <input type="range" min="0" max="32" step="1" data-dafx-field="boxRadius" value="${d.boxRadius}" />
        </label>

        <div style="display:flex;gap:8px;align-items:center;">
          <label style="flex:1;display:flex;flex-direction:column;gap:3px;font-size:11px;color:#cbd5e1;">
            Highlight color
            <input type="color" data-dafx-field="highlightColor" value="${d.highlightColor}" style="width:100%;height:28px;border:none;background:none;cursor:pointer;" />
          </label>
          <label style="flex:1;display:flex;flex-direction:column;gap:3px;font-size:11px;color:#cbd5e1;">
            <span>Opacity: <b>${Math.round(d.highlightOpacity * 100)}%</b></span>
            <input type="range" min="0.1" max="0.9" step="0.05" data-dafx-field="highlightOpacity" value="${d.highlightOpacity}" />
          </label>
        </div>

        <label style="display:flex;flex-direction:column;gap:3px;font-size:11px;color:#cbd5e1;">
          <span>Loupe zoom: <b>${Number(d.loupeZoom).toFixed(1)}x</b></span>
          <input type="range" min="1.3" max="3.5" step="0.1" data-dafx-field="loupeZoom" value="${d.loupeZoom}" />
        </label>

        <label style="display:flex;flex-direction:column;gap:3px;font-size:11px;color:#cbd5e1;">
          <span>Motion blur strength: <b>${d.blurStrength}px</b></span>
          <input type="range" min="0" max="24" step="1" data-dafx-field="blurStrength" value="${d.blurStrength}" />
        </label>

        <label style="display:flex;flex-direction:column;gap:3px;font-size:11px;color:#cbd5e1;">
          <span>Effect start: <b>${Number(d.startAt).toFixed(2)}s</b></span>
          <input type="range" min="0" max="2.5" step="0.05" data-dafx-field="startAt" value="${d.startAt}" />
        </label>

        <label style="display:flex;flex-direction:column;gap:3px;font-size:11px;color:#cbd5e1;">
          <span>Transition duration: <b>${Number(d.duration).toFixed(2)}s</b></span>
          <input type="range" min="0.2" max="3" step="0.05" data-dafx-field="duration" value="${d.duration}" />
        </label>
      </div>
    `;

    const refresh = (next) => {
      const stage = document.getElementById('tpl-modal-preview-stage');
      applyFrame(stage, window.topCustomizerState?.currentTime ?? 1.4, next);
    };

    container.querySelectorAll('[data-dafx-field]').forEach(el => {
      const ev = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(ev, () => {
        const key = el.dataset.dafxField;
        const numKeys = new Set(['fadeLevel', 'focusZoom', 'boxRadius', 'highlightOpacity', 'loupeZoom', 'blurStrength', 'startAt', 'duration']);
        const val = numKeys.has(key) ? parseFloat(el.value) : el.value;
        const cur = normalize(window.tplGetContextualData?.('anim-whiteout-fade') || d);
        const next = Object.assign({}, cur, { [key]: val });
        commitPatch({ [key]: val });
        if (el.type === 'range') {
          const b = el.parentElement?.querySelector('b');
          if (b) {
            if (key === 'fadeLevel' || key === 'highlightOpacity') b.textContent = `${Math.round(val * 100)}%`;
            else if (key === 'focusZoom') b.textContent = `${val.toFixed(2)}x`;
            else if (key === 'loupeZoom') b.textContent = `${val.toFixed(1)}x`;
            else if (key === 'boxRadius' || key === 'blurStrength') b.textContent = `${val}px`;
            else b.textContent = `${val.toFixed(2)}s`;
          }
        }
        refresh(next);
      });
    });

    container.querySelectorAll('[data-dafx-check]').forEach(el => {
      el.addEventListener('change', () => {
        const key = el.dataset.dafxCheck;
        const cur = normalize(window.tplGetContextualData?.('anim-whiteout-fade') || d);
        const next = Object.assign({}, cur, { [key]: el.checked });
        commitPatch({ [key]: el.checked });
        refresh(next);
      });
    });

    container.querySelector('[data-dafx-file]')?.addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const docImage = String(reader.result || '');
        const cur = normalize(window.tplGetContextualData?.('anim-whiteout-fade') || d);
        const next = Object.assign({}, cur, { docImage });
        commitPatch({ docImage });
        mount(document.getElementById('tpl-modal-preview-stage'), next);
      };
      reader.readAsDataURL(file);
    });
  }

  window.DocumentArticleFxEngine = { mount, step, buildInspector, DEFAULTS, actions: FX_ACTIONS };
  window.tplMountDocumentArticleFxStage = mount;
  window.stepDocumentArticleFxAnimation = step;
  window.tplBuildDocumentArticleFxInspector = buildInspector;
})();
