/* ============================================================================
   Cutout Drafting Guides (Geometry Box Overlay)
   Strictly scoped to #modal-image-cutout-editor — zero impact on studio shell.
   Provides: Straight Ruler, Parallel Pair (2x), Set Square Triangle, Compass, Frame
   with Opacity, Angle/Scale, Gap, Drag/Rotate handles, and real edge snapping.
   ============================================================================ */
(function () {
  'use strict';

  const STATE = {
    enabled: false,
    popoverOpen: false,
    type: 'ruler', // 'ruler' | 'parallel' | 'triangle' | 'compass' | 'frame'
    snap: true,
    opacity: 0.68,
    cx: 0.5,       // normalized center inside stage (0..1)
    cy: 0.5,
    angle: 0,      // degrees (0..360)
    size: 260,     // px length/diameter/width on screen
    gap: 54,       // px spacing for parallel pair
    height: 190,   // px height for frame/triangle
  };

  let mounted = false;
  let stageEl = null;
  let layerEl = null;
  let guideEl = null;
  let popEl = null;
  let toggleBtn = null;
  let dragMode = null; // 'move' | 'rotate' | 'resize'
  let dragStart = null;

  const ICONS = {
    ruler: '<svg viewBox="0 0 24 24" class="rg-dg-ico"><rect x="2.5" y="7" width="19" height="10" rx="1.5"/><line x1="7" y1="7" x2="7" y2="11"/><line x1="12" y1="7" x2="12" y2="12.5"/><line x1="17" y1="7" x2="17" y2="11"/></svg>',
    parallel: '<svg viewBox="0 0 24 24" class="rg-dg-ico"><line x1="3" y1="7" x2="21" y2="7"/><line x1="3" y1="17" x2="21" y2="17"/><line x1="5" y1="12" x2="19" y2="12" stroke-dasharray="2.5 2.5"/></svg>',
    triangle: '<svg viewBox="0 0 24 24" class="rg-dg-ico"><path d="M4 19L4 5l14 14H4z"/><path d="M7.5 16v-5l5 5h-5z" opacity="0.55"/></svg>',
    compass: '<svg viewBox="0 0 24 24" class="rg-dg-ico"><circle cx="12" cy="12" r="8"/><line x1="12" y1="9" x2="12" y2="15"/><line x1="9" y1="12" x2="15" y2="12"/></svg>',
    frame: '<svg viewBox="0 0 24 24" class="rg-dg-ico"><rect x="4" y="5" width="16" height="14" rx="3.5"/></svg>',
  };

  function buildTickMarks(length, step) {
    const parts = [];
    for (let x = step; x < length - step / 2; x += step) {
      const major = Math.round(x / step) % 4 === 0;
      parts.push(`<line x1="${x}" y1="0" x2="${x}" y2="${major ? 12 : 6}" stroke="currentColor" stroke-width="${major ? 1.2 : 0.8}" opacity="${major ? 0.85 : 0.45}"/>`);
    }
    return parts.join('');
  }

  function renderGuideVisual() {
    if (!layerEl || !guideEl || !stageEl) return;
    layerEl.hidden = !STATE.enabled;
    toggleBtn?.classList.toggle('is-active', STATE.enabled);
    if (!STATE.enabled) return;

    const sw = stageEl.clientWidth || 700;
    const sh = stageEl.clientHeight || 500;
    const px = STATE.cx * sw;
    const py = STATE.cy * sh;
    guideEl.style.left = `${px}px`;
    guideEl.style.top = `${py}px`;
    guideEl.style.opacity = String(STATE.opacity);
    guideEl.style.transform = `translate(-50%, -50%) rotate(${STATE.angle}deg)`;
    guideEl.dataset.guideType = STATE.type;

    const L = Math.max(100, STATE.size);
    const H = Math.max(80, STATE.height);
    const G = Math.max(16, STATE.gap);

    if (STATE.type === 'ruler') {
      const rH = 38;
      guideEl.style.width = `${L}px`;
      guideEl.style.height = `${rH}px`;
      guideEl.innerHTML = `
        <div class="rg-dg-acrylic rg-dg-ruler">
          <svg viewBox="0 0 ${L} ${rH}" width="${L}" height="${rH}" aria-hidden="true">${buildTickMarks(L, 12)}</svg>
          <span class="rg-dg-edge-label">${Math.round(STATE.angle)}°</span>
        </div>
        <button type="button" class="rg-dg-handle rg-dg-rot" data-dg-drag="rotate" title="Drag to rotate (Shift: 15° snap)"></button>
        <button type="button" class="rg-dg-handle rg-dg-size" data-dg-drag="resize" title="Drag to resize"></button>
      `;
    } else if (STATE.type === 'parallel') {
      const totalH = G + 24;
      guideEl.style.width = `${L}px`;
      guideEl.style.height = `${totalH}px`;
      guideEl.innerHTML = `
        <div class="rg-dg-parallel-wrap">
          <div class="rg-dg-rail rg-dg-rail-top"></div>
          <div class="rg-dg-center-dash" title="Center snap line"></div>
          <div class="rg-dg-rail rg-dg-rail-bot"></div>
          <span class="rg-dg-edge-label">${G}px · ${Math.round(STATE.angle)}°</span>
        </div>
        <button type="button" class="rg-dg-handle rg-dg-rot" data-dg-drag="rotate" title="Drag to rotate (Shift: 15° snap)"></button>
        <button type="button" class="rg-dg-handle rg-dg-size" data-dg-drag="resize" title="Drag to resize"></button>
      `;
    } else if (STATE.type === 'triangle') {
      guideEl.style.width = `${L}px`;
      guideEl.style.height = `${L}px`;
      guideEl.innerHTML = `
        <svg viewBox="0 0 ${L} ${L}" width="${L}" height="${L}" class="rg-dg-tri-svg" aria-hidden="true">
          <path d="M2 ${L - 2} L2 2 L${L - 2} ${L - 2} Z" class="rg-dg-tri-body"/>
          <path d="M${Math.round(L * 0.2)} ${Math.round(L * 0.8)} L${Math.round(L * 0.2)} ${Math.round(L * 0.36)} L${Math.round(L * 0.64)} ${Math.round(L * 0.8)} Z" class="rg-dg-tri-hole"/>
          <text x="12" y="${L - 12}" class="rg-dg-svg-lbl">90°</text>
        </svg>
        <button type="button" class="rg-dg-handle rg-dg-rot" data-dg-drag="rotate" title="Drag to rotate (Shift: 15° snap)"></button>
        <button type="button" class="rg-dg-handle rg-dg-size" data-dg-drag="resize" title="Drag to resize"></button>
      `;
    } else if (STATE.type === 'compass') {
      const r = L / 2;
      guideEl.style.width = `${L}px`;
      guideEl.style.height = `${L}px`;
      guideEl.innerHTML = `
        <svg viewBox="0 0 ${L} ${L}" width="${L}" height="${L}" class="rg-dg-compass-svg" aria-hidden="true">
          <circle cx="${r}" cy="${r}" r="${r - 2}" class="rg-dg-circle-ring"/>
          <circle cx="${r}" cy="${r}" r="${r - 12}" class="rg-dg-circle-inner"/>
          <line x1="${r - 10}" y1="${r}" x2="${r + 10}" y2="${r}" stroke="currentColor" stroke-width="1"/>
          <line x1="${r}" y1="${r - 10}" x2="${r}" y2="${r + 10}" stroke="currentColor" stroke-width="1"/>
        </svg>
        <button type="button" class="rg-dg-handle rg-dg-size" data-dg-drag="resize" title="Drag to resize radius"></button>
      `;
    } else if (STATE.type === 'frame') {
      guideEl.style.width = `${L}px`;
      guideEl.style.height = `${H}px`;
      guideEl.innerHTML = `
        <div class="rg-dg-acrylic rg-dg-frame">
          <span class="rg-dg-edge-label">${Math.round(L)}×${Math.round(H)}</span>
        </div>
        <button type="button" class="rg-dg-handle rg-dg-rot" data-dg-drag="rotate" title="Drag to rotate (Shift: 15° snap)"></button>
        <button type="button" class="rg-dg-handle rg-dg-size" data-dg-drag="resize" title="Drag to resize"></button>
      `;
    }
  }

  function syncPopoverUI() {
    if (!popEl) return;
    popEl.hidden = !STATE.popoverOpen;
    popEl.querySelectorAll('[data-dg-type]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.dgType === STATE.type);
    });
    const op = popEl.querySelector('#dg-opacity');
    const opVal = popEl.querySelector('#dg-opacity-val');
    if (op) {
      op.value = String(Math.round(STATE.opacity * 100));
      op.style.setProperty('--rg-pct', `${((STATE.opacity - 0.1) / 0.9) * 100}%`);
    }
    if (opVal) opVal.textContent = `${Math.round(STATE.opacity * 100)}%`;

    const ang = popEl.querySelector('#dg-angle');
    const angVal = popEl.querySelector('#dg-angle-val');
    if (ang) {
      ang.value = String(Math.round(STATE.angle));
      ang.style.setProperty('--rg-pct', `${(STATE.angle / 360) * 100}%`);
    }
    if (angVal) angVal.textContent = `${Math.round(STATE.angle)}°`;

    const gapWrap = popEl.querySelector('#dg-gap-wrap');
    if (gapWrap) gapWrap.hidden = STATE.type !== 'parallel';
    const gap = popEl.querySelector('#dg-gap');
    const gapVal = popEl.querySelector('#dg-gap-val');
    if (gap) {
      gap.value = String(Math.round(STATE.gap));
      gap.style.setProperty('--rg-pct', `${((STATE.gap - 16) / 184) * 100}%`);
    }
    if (gapVal) gapVal.textContent = `${Math.round(STATE.gap)} px`;

    const snapBtn = popEl.querySelector('#dg-snap-toggle');
    if (snapBtn) {
      snapBtn.classList.toggle('is-active', STATE.snap);
      snapBtn.textContent = STATE.snap ? 'Snap: On' : 'Snap: Off';
    }
    const visBtn = popEl.querySelector('#dg-vis-toggle');
    if (visBtn) {
      visBtn.classList.toggle('is-active', STATE.enabled);
      visBtn.textContent = STATE.enabled ? 'Visible' : 'Hidden';
    }
  }

  function pointToSegmentDist(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq < 1e-6) return { x: ax, y: ay, dist: Math.hypot(px - ax, py - ay) };
    const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
    const cx = ax + abx * t;
    const cy = ay + aby * t;
    return { x: cx, y: cy, dist: Math.hypot(px - cx, py - cy) };
  }

  function snapScreenPoint(clientX, clientY) {
    if (!STATE.enabled || !STATE.snap || !guideEl || !stageEl) return null;
    const sr = stageEl.getBoundingClientRect();
    const gx = sr.left + STATE.cx * sr.width;
    const gy = sr.top + STATE.cy * sr.height;
    const rad = (STATE.angle * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const toWorld = (lx, ly) => ({ x: gx + lx * cos - ly * sin, y: gy + lx * sin + ly * cos });
    const SNAP_PX = 12;

    if (STATE.type === 'compass') {
      const r = STATE.size / 2 - 2;
      const dx = clientX - gx;
      const dy = clientY - gy;
      const d = Math.hypot(dx, dy);
      if (d > 1 && Math.abs(d - r) <= SNAP_PX) {
        return { x: gx + (dx / d) * r, y: gy + (dy / d) * r };
      }
      return null;
    }

    let segments = [];
    const halfL = STATE.size / 2;
    if (STATE.type === 'ruler') {
      const hy = 19;
      segments = [
        [toWorld(-halfL, -hy), toWorld(halfL, -hy)],
        [toWorld(-halfL, hy), toWorld(halfL, hy)],
      ];
    } else if (STATE.type === 'parallel') {
      const hy = STATE.gap / 2;
      segments = [
        [toWorld(-halfL, -hy), toWorld(halfL, -hy)],
        [toWorld(-halfL, 0), toWorld(halfL, 0)],
        [toWorld(-halfL, hy), toWorld(halfL, hy)],
      ];
    } else if (STATE.type === 'triangle') {
      const p1 = toWorld(-halfL + 2, halfL - 2);
      const p2 = toWorld(-halfL + 2, -halfL + 2);
      const p3 = toWorld(halfL - 2, halfL - 2);
      segments = [[p1, p2], [p2, p3], [p3, p1]];
    } else if (STATE.type === 'frame') {
      const hy = STATE.height / 2;
      const p1 = toWorld(-halfL, -hy);
      const p2 = toWorld(halfL, -hy);
      const p3 = toWorld(halfL, hy);
      const p4 = toWorld(-halfL, hy);
      segments = [[p1, p2], [p2, p3], [p3, p4], [p4, p1]];
    }

    let best = null;
    for (const [a, b] of segments) {
      const cand = pointToSegmentDist(clientX, clientY, a.x, a.y, b.x, b.y);
      if (cand.dist <= SNAP_PX && (!best || cand.dist < best.dist)) best = cand;
    }
    return best ? { x: best.x, y: best.y } : null;
  }

  function snapCoords(coords, clientX, clientY, baseCanvas) {
    if (!STATE.enabled || !STATE.snap || !baseCanvas || !coords) return coords;
    const hit = snapScreenPoint(clientX, clientY);
    if (!hit) return coords;
    const rect = baseCanvas.getBoundingClientRect();
    const scaleX = rect.width / baseCanvas.width;
    const scaleY = rect.height / baseCanvas.height;
    if (!scaleX || !scaleY) return coords;
    return {
      x: Math.round((hit.x - rect.left) / scaleX),
      y: Math.round((hit.y - rect.top) / scaleY),
    };
  }

  function mount() {
    if (mounted) return;
    const modal = document.getElementById('modal-image-cutout-editor');
    stageEl = modal?.querySelector('.rg-cutout-canvas-stage');
    if (!stageEl) return;
    mounted = true;

    // Floating toggle button next to zoom pill
    const pillWrap = document.createElement('div');
    pillWrap.className = 'rg-dg-pill-wrap';
    pillWrap.innerHTML = `
      <button type="button" id="btn-cutout-guides-pill" class="rg-dg-pill-btn" title="Drafting guides (ruler, triangle, compass)">
        ${ICONS.ruler}
        <span>Guides</span>
      </button>
      <div id="rg-dg-popover" class="rg-dg-popover" hidden>
        <div class="rg-dg-pop-head">
          <span>Drafting Guides</span>
          <button type="button" id="dg-vis-toggle" class="rg-dg-chip is-active">Visible</button>
        </div>
        <div class="rg-dg-shapes">
          <button type="button" class="rg-dg-shape-btn is-active" data-dg-type="ruler" title="Straight Ruler">${ICONS.ruler}<span>Ruler</span></button>
          <button type="button" class="rg-dg-shape-btn" data-dg-type="parallel" title="Parallel Pair (2x)">${ICONS.parallel}<span>Parallel</span></button>
          <button type="button" class="rg-dg-shape-btn" data-dg-type="triangle" title="Set Square Triangle">${ICONS.triangle}<span>Triangle</span></button>
          <button type="button" class="rg-dg-shape-btn" data-dg-type="compass" title="Compass Circle">${ICONS.compass}<span>Compass</span></button>
          <button type="button" class="rg-dg-shape-btn" data-dg-type="frame" title="Rounded Frame">${ICONS.frame}<span>Frame</span></button>
        </div>
        <div class="rg-dg-control">
          <div class="rg-dg-control-head"><span>Opacity</span><span id="dg-opacity-val">68%</span></div>
          <input type="range" id="dg-opacity" class="rg-cutout-slider" min="10" max="100" step="2" value="68" />
        </div>
        <div class="rg-dg-control">
          <div class="rg-dg-control-head"><span>Angle</span><span id="dg-angle-val">0°</span></div>
          <input type="range" id="dg-angle" class="rg-cutout-slider" min="0" max="360" step="1" value="0" />
        </div>
        <div class="rg-dg-control" id="dg-gap-wrap" hidden>
          <div class="rg-dg-control-head"><span>Rail gap</span><span id="dg-gap-val">54 px</span></div>
          <input type="range" id="dg-gap" class="rg-cutout-slider" min="16" max="200" step="2" value="54" />
        </div>
        <div class="rg-dg-actions">
          <button type="button" id="dg-snap-toggle" class="rg-dg-chip is-active">Snap: On</button>
          <button type="button" id="dg-reset" class="rg-dg-chip">Reset</button>
        </div>
      </div>
    `;
    stageEl.appendChild(pillWrap);
    toggleBtn = pillWrap.querySelector('#btn-cutout-guides-pill');
    popEl = pillWrap.querySelector('#rg-dg-popover');

    // Overlay layer inside canvas stage
    layerEl = document.createElement('div');
    layerEl.id = 'rg-dg-layer';
    layerEl.className = 'rg-dg-layer';
    layerEl.hidden = true;
    guideEl = document.createElement('div');
    guideEl.id = 'rg-dg-guide';
    guideEl.className = 'rg-dg-guide';
    layerEl.appendChild(guideEl);
    stageEl.appendChild(layerEl);

    // Toggle pill click
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!STATE.enabled) {
        STATE.enabled = true;
        STATE.popoverOpen = true;
      } else {
        STATE.popoverOpen = !STATE.popoverOpen;
      }
      renderGuideVisual();
      syncPopoverUI();
    });

    // Shape selection
    popEl.querySelectorAll('[data-dg-type]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.type = btn.dataset.dgType;
        STATE.enabled = true;
        renderGuideVisual();
        syncPopoverUI();
      });
    });

    // Sliders & chips
    popEl.querySelector('#dg-opacity')?.addEventListener('input', (e) => {
      STATE.opacity = Math.max(0.1, Math.min(1, Number(e.target.value) / 100));
      renderGuideVisual();
      syncPopoverUI();
    });
    popEl.querySelector('#dg-angle')?.addEventListener('input', (e) => {
      STATE.angle = Number(e.target.value) % 360;
      renderGuideVisual();
      syncPopoverUI();
    });
    popEl.querySelector('#dg-gap')?.addEventListener('input', (e) => {
      STATE.gap = Number(e.target.value);
      renderGuideVisual();
      syncPopoverUI();
    });
    popEl.querySelector('#dg-snap-toggle')?.addEventListener('click', () => {
      STATE.snap = !STATE.snap;
      syncPopoverUI();
    });
    popEl.querySelector('#dg-vis-toggle')?.addEventListener('click', () => {
      STATE.enabled = !STATE.enabled;
      renderGuideVisual();
      syncPopoverUI();
    });
    popEl.querySelector('#dg-reset')?.addEventListener('click', () => {
      STATE.cx = 0.5;
      STATE.cy = 0.5;
      STATE.angle = 0;
      STATE.size = 260;
      STATE.height = 190;
      STATE.gap = 54;
      renderGuideVisual();
      syncPopoverUI();
    });

    // Close popover when clicking outside pill & popover (guide stays visible!)
    document.addEventListener('mousedown', (e) => {
      if (STATE.popoverOpen && !pillWrap.contains(e.target)) {
        STATE.popoverOpen = false;
        syncPopoverUI();
      }
    });

    // Direct manipulation: drag body to move, rotate handle, resize handle
    guideEl.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      const sr = stageEl.getBoundingClientRect();
      const action = e.target.closest('[data-dg-drag]')?.dataset.dgDrag || 'move';
      dragMode = action;
      dragStart = {
        mx: e.clientX,
        my: e.clientY,
        cx: STATE.cx,
        cy: STATE.cy,
        gx: sr.left + STATE.cx * sr.width,
        gy: sr.top + STATE.cy * sr.height,
        angle: STATE.angle,
        size: STATE.size,
        height: STATE.height,
        sw: sr.width || 1,
        sh: sr.height || 1,
        startAng: (Math.atan2(e.clientY - (sr.top + STATE.cy * sr.height), e.clientX - (sr.left + STATE.cx * sr.width)) * 180) / Math.PI,
      };
    });

    window.addEventListener('mousemove', (e) => {
      if (!dragMode || !dragStart) return;
      if (dragMode === 'move') {
        STATE.cx = Math.max(0.05, Math.min(0.95, dragStart.cx + (e.clientX - dragStart.mx) / dragStart.sw));
        STATE.cy = Math.max(0.05, Math.min(0.95, dragStart.cy + (e.clientY - dragStart.my) / dragStart.sh));
      } else if (dragMode === 'rotate') {
        const ang = (Math.atan2(e.clientY - dragStart.gy, e.clientX - dragStart.gx) * 180) / Math.PI;
        let next = (dragStart.angle + (ang - dragStart.startAng)) % 360;
        if (next < 0) next += 360;
        if (e.shiftKey) next = Math.round(next / 15) * 15;
        STATE.angle = next;
      } else if (dragMode === 'resize') {
        const dist = Math.hypot(e.clientX - dragStart.gx, e.clientY - dragStart.gy);
        STATE.size = Math.max(100, Math.min(680, dist * 1.85));
        if (STATE.type === 'frame') {
          STATE.height = Math.max(80, Math.min(540, dragStart.height + (e.clientY - dragStart.my) * 1.4));
        }
      }
      renderGuideVisual();
      syncPopoverUI();
    });

    window.addEventListener('mouseup', () => {
      dragMode = null;
      dragStart = null;
    });

    syncPopoverUI();
  }

  window.CutoutDraftingGuides = {
    snap: snapCoords,
    isEnabled: () => STATE.enabled,
    mount,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
