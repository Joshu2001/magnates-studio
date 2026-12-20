/* ============================================================================
   Cutout Drafting Guides (Geometry Box Overlay)
   Strictly scoped to #modal-image-cutout-editor — zero impact on studio shell.
   Provides: Ruler, Parallel (2x), Triangle, Compass, Frame, Portrait silhouette
   with Depth-view-style SVG cards, Lock ("Tap to lock"), Opacity, Angle/Size,
   and real edge snapping.
   ============================================================================ */
(function () {
  'use strict';

  const STATE = {
    enabled: false,
    locked: false,
    popoverOpen: false,
    type: 'ruler', // 'ruler' | 'parallel' | 'triangle' | 'compass' | 'frame' | 'portrait'
    snap: true,
    opacity: 0.68,
    cx: 0.5,
    cy: 0.5,
    angle: 0,
    size: 260,
    gap: 54,
    height: 190,
  };

  let mounted = false;
  let stageEl = null;
  let layerEl = null;
  let guideEl = null;
  let popEl = null;
  let toggleBtn = null;
  let lockBtn = null;
  let dragMode = null; // 'move' | 'rotate' | 'resize'
  let dragStart = null;

  const ICONS = {
    ruler: '<svg viewBox="0 0 44 28" class="rg-dg-card-svg"><rect x="3" y="8" width="38" height="12" rx="2"/><line x1="10" y1="8" x2="10" y2="13"/><line x1="17" y1="8" x2="17" y2="12"/><line x1="22" y1="8" x2="22" y2="15"/><line x1="27" y1="8" x2="27" y2="12"/><line x1="34" y1="8" x2="34" y2="13"/></svg>',
    parallel: '<svg viewBox="0 0 44 28" class="rg-dg-card-svg"><rect x="3" y="4" width="38" height="5" rx="1"/><line x1="5" y1="14" x2="39" y2="14" stroke-dasharray="3 3" opacity="0.7"/><rect x="3" y="19" width="38" height="5" rx="1"/></svg>',
    triangle: '<svg viewBox="0 0 44 28" class="rg-dg-card-svg"><path d="M10 24L10 4l24 20H10z"/><path d="M14 20v-7l8 7h-8z" opacity="0.5"/></svg>',
    compass: '<svg viewBox="0 0 44 28" class="rg-dg-card-svg"><circle cx="22" cy="14" r="10"/><circle cx="22" cy="14" r="6" stroke-dasharray="2 2" opacity="0.5"/><line x1="19" y1="14" x2="25" y2="14"/><line x1="22" y1="11" x2="22" y2="17"/></svg>',
    frame: '<svg viewBox="0 0 44 28" class="rg-dg-card-svg"><rect x="7" y="4" width="30" height="20" rx="4.5"/><rect x="12" y="8" width="20" height="12" rx="2" stroke-dasharray="2 2" opacity="0.45"/></svg>',
    portrait: '<svg viewBox="0 0 44 28" class="rg-dg-card-svg"><ellipse cx="22" cy="9.5" rx="4.6" ry="5.5"/><path d="M10 25c0-5.2 5.4-8.2 12-8.2s12 3 12 8.2"/></svg>',
    pillRuler: '<svg viewBox="0 0 24 24" class="rg-dg-ico"><rect x="2.5" y="7" width="19" height="10" rx="1.5"/><line x1="7" y1="7" x2="7" y2="11"/><line x1="12" y1="7" x2="12" y2="12.5"/><line x1="17" y1="7" x2="17" y2="11"/></svg>',
    lockOpen: '<svg viewBox="0 0 24 24" class="rg-dg-ico"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.6-1.6"/></svg>',
    lockClosed: '<svg viewBox="0 0 24 24" class="rg-dg-ico"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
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
    if (lockBtn) {
      lockBtn.hidden = !STATE.enabled;
      lockBtn.classList.toggle('is-active', STATE.locked);
      lockBtn.innerHTML = STATE.locked ? ICONS.lockClosed : ICONS.lockOpen;
      lockBtn.title = STATE.locked ? 'Locked — tap to unlock' : 'Tap to lock';
      lockBtn.setAttribute('aria-label', lockBtn.title);
    }
    if (!STATE.enabled) return;

    const sw = stageEl.clientWidth || 700;
    const sh = stageEl.clientHeight || 500;
    guideEl.style.left = `${STATE.cx * sw}px`;
    guideEl.style.top = `${STATE.cy * sh}px`;
    guideEl.style.opacity = String(STATE.opacity);
    guideEl.style.transform = `translate(-50%, -50%) rotate(${STATE.angle}deg)`;
    guideEl.dataset.guideType = STATE.type;
    guideEl.classList.toggle('is-locked', STATE.locked);

    const L = Math.max(100, STATE.size);
    const H = Math.max(80, STATE.height);
    const G = Math.max(16, STATE.gap);
    const handles = STATE.locked ? '' : `
      <button type="button" class="rg-dg-handle rg-dg-rot" data-dg-drag="rotate" title="Drag to rotate (Shift: 15° snap)"></button>
      <button type="button" class="rg-dg-handle rg-dg-size" data-dg-drag="resize" title="Drag to resize"></button>
    `;

    if (STATE.type === 'ruler') {
      const rH = 38;
      guideEl.style.width = `${L}px`;
      guideEl.style.height = `${rH}px`;
      guideEl.innerHTML = `
        <div class="rg-dg-acrylic rg-dg-ruler">
          <svg viewBox="0 0 ${L} ${rH}" width="${L}" height="${rH}" aria-hidden="true">${buildTickMarks(L, 12)}</svg>
          <span class="rg-dg-edge-label">${Math.round(STATE.angle)}°</span>
        </div>
        ${handles}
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
        ${handles}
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
        ${handles}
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
        ${STATE.locked ? '' : '<button type="button" class="rg-dg-handle rg-dg-size" data-dg-drag="resize" title="Drag to resize radius"></button>'}
      `;
    } else if (STATE.type === 'frame') {
      guideEl.style.width = `${L}px`;
      guideEl.style.height = `${H}px`;
      guideEl.innerHTML = `
        <div class="rg-dg-acrylic rg-dg-frame">
          <span class="rg-dg-edge-label">${Math.round(L)}×${Math.round(H)}</span>
        </div>
        ${handles}
      `;
    } else if (STATE.type === 'portrait') {
      const pH = Math.round(L * 1.18);
      guideEl.style.width = `${L}px`;
      guideEl.style.height = `${pH}px`;
      guideEl.innerHTML = `
        <svg viewBox="0 0 200 236" width="${L}" height="${pH}" class="rg-dg-portrait-svg" aria-hidden="true">
          <path d="M100 18 C72 18 56 42 56 76 C56 108 72 132 100 132 C128 132 144 108 144 76 C144 42 128 18 100 18 Z" class="rg-dg-tri-body"/>
          <path d="M80 128 L80 148 C44 156 18 182 14 232 L186 232 C182 182 156 156 120 148 L120 128" class="rg-dg-tri-body"/>
          <line x1="100" y1="10" x2="100" y2="232" stroke="rgba(169,132,220,0.35)" stroke-dasharray="4 4" stroke-width="1"/>
          <line x1="56" y1="74" x2="144" y2="74" stroke="rgba(169,132,220,0.3)" stroke-dasharray="3 3" stroke-width="1"/>
        </svg>
        ${handles}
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

    if (STATE.type === 'portrait') {
      // Snap head oval + shoulder centerline
      const rx = STATE.size * 0.22;
      const ry = STATE.size * 1.18 * 0.24;
      const headCy = gy - STATE.size * 1.18 * 0.18;
      const dx = (clientX - gx) / rx;
      const dy = (clientY - headCy) / ry;
      const ellDist = Math.hypot(dx, dy);
      if (ellDist > 0.2 && Math.abs(ellDist - 1) * Math.min(rx, ry) <= SNAP_PX) {
        return { x: gx + (dx / ellDist) * rx, y: headCy + (dy / ellDist) * ry };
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

  function addGuideSubpath(ctx, toImg) {
    const halfL = Math.max(100, STATE.size) / 2;
    if (STATE.type === 'compass') {
      const r = halfL - 2;
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const p = toImg(Math.cos(a) * r, Math.sin(a) * r);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
    } else if (STATE.type === 'triangle') {
      const p1 = toImg(-halfL + 2, halfL - 2);
      const p2 = toImg(-halfL + 2, -halfL + 2);
      const p3 = toImg(halfL - 2, halfL - 2);
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
    } else if (STATE.type === 'portrait') {
      // Protect head oval + shoulders torso silhouette
      const pH = Math.max(100, STATE.size) * 1.18;
      const halfH = pH / 2;
      const headRx = halfL * 0.44;
      const headRy = pH * 0.24;
      const headCy = -halfH + pH * 0.32;
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const p = toImg(Math.cos(a) * headRx, headCy + Math.sin(a) * headRy);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      // Shoulders polygon
      const sPts = [
        toImg(-halfL * 0.20, -halfH + pH * 0.54),
        toImg(halfL * 0.20, -halfH + pH * 0.54),
        toImg(halfL * 0.86, -halfH + pH * 0.72),
        toImg(halfL * 0.93, halfH - 2),
        toImg(-halfL * 0.93, halfH - 2),
        toImg(-halfL * 0.86, -halfH + pH * 0.72),
      ];
      ctx.moveTo(sPts[0].x, sPts[0].y);
      for (let i = 1; i < sPts.length; i++) ctx.lineTo(sPts[i].x, sPts[i].y);
      ctx.closePath();
    } else if (STATE.type === 'parallel') {
      const hy = (Math.max(16, STATE.gap) + 24) / 2;
      const pts = [toImg(-halfL, -hy), toImg(halfL, -hy), toImg(halfL, hy), toImg(-halfL, hy)];
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
    } else if (STATE.type === 'frame') {
      const hy = Math.max(80, STATE.height) / 2;
      const pts = [toImg(-halfL, -hy), toImg(halfL, -hy), toImg(halfL, hy), toImg(-halfL, hy)];
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
    } else {
      // Straight ruler acrylic bar
      const hy = 19;
      const pts = [toImg(-halfL, -hy), toImg(halfL, -hy), toImg(halfL, hy), toImg(-halfL, hy)];
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
    }
  }

  // Inverse ('evenodd') clip: protects everything UNDER the active guide from being erased!
  function clipOutside(ctx, baseCanvas) {
    if (!STATE.enabled || !ctx || !baseCanvas || !stageEl) return false;
    const sr = stageEl.getBoundingClientRect();
    const br = baseCanvas.getBoundingClientRect();
    const scaleX = br.width / baseCanvas.width;
    const scaleY = br.height / baseCanvas.height;
    if (!scaleX || !scaleY) return false;

    const gx = sr.left + STATE.cx * sr.width;
    const gy = sr.top + STATE.cy * sr.height;
    const rad = (STATE.angle * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const toImg = (lx, ly) => {
      const wx = gx + lx * cos - ly * sin;
      const wy = gy + lx * sin + ly * cos;
      return {
        x: (wx - br.left) / scaleX,
        y: (wy - br.top) / scaleY,
      };
    };

    ctx.beginPath();
    ctx.rect(0, 0, baseCanvas.width, baseCanvas.height);
    addGuideSubpath(ctx, toImg);
    ctx.clip('evenodd');
    return true;
  }

  function mount() {
    if (mounted) return;
    const modal = document.getElementById('modal-image-cutout-editor');
    stageEl = modal?.querySelector('.rg-cutout-canvas-stage');
    if (!stageEl) return;
    mounted = true;

    const pillWrap = document.createElement('div');
    pillWrap.className = 'rg-dg-pill-wrap';
    pillWrap.innerHTML = `
      <button type="button" id="btn-cutout-guides-pill" class="rg-dg-pill-btn" title="Drafting guides (ruler, triangle, compass, portrait)">
        ${ICONS.pillRuler}
        <span>Guides</span>
      </button>
      <button type="button" id="btn-cutout-guides-lock" class="rg-dg-lock-btn" title="Tap to lock" aria-label="Tap to lock" hidden>
        ${ICONS.lockOpen}
      </button>
      <div id="rg-dg-popover" class="rg-dg-popover" hidden>
        <div class="rg-dg-pop-head">
          <span>Drafting Guides</span>
          <button type="button" id="dg-vis-toggle" class="rg-dg-chip is-active">Visible</button>
        </div>
        <div class="rg-dg-shapes">
          <button type="button" class="rg-dg-shape-btn is-active" data-dg-type="ruler">${ICONS.ruler}<span>Ruler</span></button>
          <button type="button" class="rg-dg-shape-btn" data-dg-type="parallel">${ICONS.parallel}<span>Parallel</span></button>
          <button type="button" class="rg-dg-shape-btn" data-dg-type="triangle">${ICONS.triangle}<span>Triangle</span></button>
          <button type="button" class="rg-dg-shape-btn" data-dg-type="compass">${ICONS.compass}<span>Compass</span></button>
          <button type="button" class="rg-dg-shape-btn" data-dg-type="frame">${ICONS.frame}<span>Frame</span></button>
          <button type="button" class="rg-dg-shape-btn" data-dg-type="portrait">${ICONS.portrait}<span>Portrait</span></button>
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
    lockBtn = pillWrap.querySelector('#btn-cutout-guides-lock');
    popEl = pillWrap.querySelector('#rg-dg-popover');

    layerEl = document.createElement('div');
    layerEl.id = 'rg-dg-layer';
    layerEl.className = 'rg-dg-layer';
    layerEl.hidden = true;
    guideEl = document.createElement('div');
    guideEl.id = 'rg-dg-guide';
    guideEl.className = 'rg-dg-guide';
    layerEl.appendChild(guideEl);
    stageEl.appendChild(layerEl);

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

    lockBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      STATE.locked = !STATE.locked;
      renderGuideVisual();
    });

    popEl.querySelectorAll('[data-dg-type]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.type = btn.dataset.dgType;
        STATE.enabled = true;
        renderGuideVisual();
        syncPopoverUI();
      });
    });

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
      STATE.locked = false;
      renderGuideVisual();
      syncPopoverUI();
    });

    document.addEventListener('mousedown', (e) => {
      if (STATE.popoverOpen && !pillWrap.contains(e.target)) {
        STATE.popoverOpen = false;
        syncPopoverUI();
      }
    });

    guideEl.addEventListener('mousedown', (e) => {
      if (STATE.locked) return;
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
      if (!dragMode || !dragStart || STATE.locked) return;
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

  // In-editor Assets Drawer (keeps Edit cutout open; click or drag onto canvas)
  let assetsDrawerEl = null;

  function collectCutoutAssets() {
    const out = [];
    const seen = new Set();
    const push = (name, src) => {
      if (!src || seen.has(src)) return;
      seen.add(src);
      out.push({ name: name || 'Image asset', src });
    };
    const st = window.topCustomizerState || {};
    if (st.originalPhotoUrl) push('Current original', st.originalPhotoUrl);
    if (st.primaryUrl) push('Current subject', st.primaryUrl);
    if (st.secondaryUrl) push('Current background', st.secondaryUrl);
    try {
      const saved = window.RgInspectorUI?.getImportedAssets?.() || [];
      saved.forEach(a => {
        if (a?.src && /^data:image|^blob:|^\/|^https?:/.test(a.src)) push(a.name || 'Imported', a.src);
      });
    } catch (_) {}
    [
      ['Portrait cutout', '/portrait_cutout_clean.png'],
      ['Executive portrait', '/ceo_portrait_cutout.jpg'],
      ['Creator portrait', '/ai_creator_portrait_cutout.png'],
      ['Hiker photo', '/hiker_parallax_reference.png'],
      ['Hiker cutout', '/hiker_cutout.png'],
    ].forEach(([n, s]) => push(n, s));
    return out;
  }

  function ensureAssetsDrawer() {
    if (assetsDrawerEl) return assetsDrawerEl;
    const modal = document.getElementById('modal-image-cutout-editor');
    const dialog = modal?.querySelector('.rg-cutout-dialog');
    if (!dialog) return null;
    const d = document.createElement('div');
    d.id = 'rg-cutout-assets-drawer';
    d.className = 'rg-cutout-assets-drawer';
    d.hidden = true;
    d.innerHTML = `
      <div class="rg-cutout-assets-head">
        <span>Assets</span>
        <div class="rg-cutout-assets-actions">
          <label class="rg-cutout-assets-upload" for="cutout-tool-upload-image">Import</label>
          <button type="button" class="rg-cutout-assets-close" id="rg-cutout-assets-close" aria-label="Close assets">×</button>
        </div>
      </div>
      <div class="rg-cutout-assets-hint">Click or drag any image onto the canvas</div>
      <div class="rg-cutout-assets-grid" id="rg-cutout-assets-grid"></div>
    `;
    dialog.appendChild(d);
    d.querySelector('#rg-cutout-assets-close')?.addEventListener('click', () => { d.hidden = true; });
    assetsDrawerEl = d;
    return d;
  }

  function renderAssetsDrawer() {
    const d = ensureAssetsDrawer();
    const grid = d?.querySelector('#rg-cutout-assets-grid');
    if (!grid) return;
    const items = collectCutoutAssets();
    grid.innerHTML = '';
    items.forEach(({ name, src }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rg-cutout-asset-tile';
      btn.draggable = true;
      btn.title = name;
      btn.innerHTML = `<img class="rg-cutout-asset-thumb" src="${src.replace(/"/g, '&quot;')}" alt="${name.replace(/"/g, '&quot;')}" loading="lazy" /><span class="rg-cutout-asset-name">${name.replace(/</g, '&lt;')}</span>`;
      btn.addEventListener('click', () => {
        if (typeof window.loadCutoutImage === 'function') window.loadCutoutImage(src);
        d.hidden = true;
      });
      btn.addEventListener('dragstart', (e) => {
        e.dataTransfer?.setData('text/plain', `regaarder-image:${src}`);
        e.dataTransfer?.setData('text/uri-list', src);
      });
      grid.appendChild(btn);
    });
  }

  function toggleAssetsDrawer() {
    const d = ensureAssetsDrawer();
    if (!d) return;
    if (d.hidden) {
      renderAssetsDrawer();
      d.hidden = false;
    } else {
      d.hidden = true;
    }
  }

  function closeAssetsDrawer() {
    if (assetsDrawerEl) assetsDrawerEl.hidden = true;
  }

  window.CutoutDraftingGuides = {
    snap: snapCoords,
    clipOutside,
    toggleAssetsDrawer,
    closeAssetsDrawer,
    isEnabled: () => STATE.enabled,
    isLocked: () => STATE.locked,
    mount,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
