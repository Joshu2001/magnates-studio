/**
 * ============================================================================
 * REGAARDER STUDIO — INTERACTIVE CONNECTION WEB ENGINE
 * ============================================================================
 * Editable node, shape, logo & line-drawing canvas with per-element
 * customizable animations, glow reveals, and timeline sequencing.
 * ============================================================================
 */
(function () {
  'use strict';

  const LOGO_PRESETS = {
    none: { label: 'None (Icon)', color: '#8b5cf6', glyph: '●' },
    person: { label: 'Person', color: '#38bdf8', glyph: 'USER' },
    company: { label: 'Company', color: '#a855f7', glyph: 'CORP' },
    bank: { label: 'Bank / Fund', color: '#10b981', glyph: 'BANK' },
    shell: { label: 'Shell Co.', color: '#f59e0b', glyph: 'SHELL' },
    media: { label: 'Media', color: '#ec4899', glyph: 'MEDIA' }
  };

  const ANIM_OPTIONS = [
    { id: 'glow-appear', label: 'Glow Appear' },
    { id: 'draw-trace', label: 'Draw / Trace' },
    { id: 'pop-in', label: 'Pop In' },
    { id: 'pulse-glow', label: 'Pulse Glow' },
    { id: 'fade-in', label: 'Fade In' },
    { id: 'steps', label: 'Step reveal' },
    { id: 'slide-in', label: 'Slide in' },
    { id: 'instant', label: 'Cut in' },
    { id: 'none', label: 'Always Visible' }
  ];

  function cloneElements(list) {
    return JSON.parse(JSON.stringify(list || []));
  }

  function createDefaultElements() {
    return [
      {
        id: 'n1', kind: 'person', x: 0.24, y: 0.34, r: 0.065,
        label: 'Founder', logoPreset: 'person', logoUrl: '',
        color: '#38bdf8', strokeWidth: 2.5, anim: 'glow-appear',
        startAt: 0.0, duration: 0.65, glow: 0.85
      },
      {
        id: 'l1', kind: 'arrow', x1: 0.30, y1: 0.34, x2: 0.69, y2: 0.30,
        color: '#8b5cf6', strokeWidth: 2.6, anim: 'draw-trace',
        startAt: 0.45, duration: 0.75, glow: 0.85
      },
      {
        id: 'n2', kind: 'company', x: 0.75, y: 0.30, r: 0.07,
        label: 'Apex Holdings', logoPreset: 'company', logoUrl: '',
        color: '#a855f7', strokeWidth: 2.5, anim: 'glow-appear',
        startAt: 1.05, duration: 0.65, glow: 0.9
      },
      {
        id: 'l2', kind: 'line', x1: 0.72, y1: 0.36, x2: 0.54, y2: 0.66,
        color: '#f59e0b', strokeWidth: 2.4, anim: 'draw-trace',
        startAt: 1.55, duration: 0.7, glow: 0.8
      },
      {
        id: 'n3', kind: 'company', x: 0.50, y: 0.72, r: 0.068,
        label: 'Offshore Bank', logoPreset: 'bank', logoUrl: '',
        color: '#10b981', strokeWidth: 2.5, anim: 'pulse-glow',
        startAt: 2.1, duration: 0.7, glow: 0.9
      },
      {
        id: 'l3', kind: 'line', x1: 0.44, y1: 0.68, x2: 0.27, y2: 0.40,
        color: '#38bdf8', strokeWidth: 2.0, dashed: true, anim: 'draw-trace',
        startAt: 2.6, duration: 0.65, glow: 0.7
      }
    ];
  }

  const DEFAULTS = {
    type: 'connection-web',
    bgStyle: 'dark-grid',
    globalGlow: 0.85,
    tool: 'select',
    activeColor: '#8b5cf6',
    strokeWidth: 2.5,
    selectedId: 'n1',
    elements: createDefaultElements()
  };

  window.CONNECTION_WEB_DEFAULTS = DEFAULTS;

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeBack = t => {
    const c1 = 1.70158, c3 = c1 + 1;
    const x = clamp(t);
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };

  const imgCache = new Map();
  function getImg(url) {
    if (!url) return null;
    if (imgCache.has(url)) return imgCache.get(url);
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.src = url;
    imgCache.set(url, im);
    return im;
  }

  function normalizeData(raw) {
    const d = Object.assign({}, DEFAULTS, raw || {});
    if (!Array.isArray(d.elements)) d.elements = createDefaultElements();
    return d;
  }

  function drawGridBackground(ctx, w, h, bgStyle) {
    if (bgStyle === 'transparent') {
      ctx.clearRect(0, 0, w, h);
      return;
    }
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.05, w * 0.5, h * 0.5, w * 0.78);
    if (bgStyle === 'deep-navy') {
      bg.addColorStop(0, '#121b33');
      bg.addColorStop(1, '#050812');
    } else if (bgStyle === 'charcoal') {
      bg.addColorStop(0, '#1a1a22');
      bg.addColorStop(1, '#09090d');
    } else {
      bg.addColorStop(0, '#111526');
      bg.addColorStop(1, '#06070d');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (bgStyle === 'dark-grid' || bgStyle === 'deep-navy') {
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
      ctx.lineWidth = 1;
      const step = Math.max(24, Math.round(w / 24));
      for (let x = step; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = step; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawPresetGlyph(ctx, preset, cx, cy, rad, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1.5, rad * 0.1);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (preset === 'person') {
      ctx.beginPath();
      ctx.arc(cx, cy - rad * 0.22, rad * 0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + rad * 0.52, rad * 0.48, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else if (preset === 'bank') {
      ctx.beginPath();
      ctx.moveTo(cx - rad * 0.48, cy - rad * 0.14);
      ctx.lineTo(cx, cy - rad * 0.5);
      ctx.lineTo(cx + rad * 0.48, cy - rad * 0.14);
      ctx.closePath();
      ctx.stroke();
      for (const dx of [-0.28, 0, 0.28]) {
        ctx.beginPath();
        ctx.moveTo(cx + rad * dx, cy - rad * 0.1);
        ctx.lineTo(cx + rad * dx, cy + rad * 0.34);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - rad * 0.5, cy + rad * 0.38);
      ctx.lineTo(cx + rad * 0.5, cy + rad * 0.38);
      ctx.stroke();
    } else if (preset === 'shell') {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rad * 0.46);
      ctx.lineTo(cx + rad * 0.44, cy - rad * 0.2);
      ctx.lineTo(cx + rad * 0.44, cy + rad * 0.26);
      ctx.lineTo(cx, cy + rad * 0.5);
      ctx.lineTo(cx - rad * 0.44, cy + rad * 0.26);
      ctx.lineTo(cx - rad * 0.44, cy - rad * 0.2);
      ctx.closePath();
      ctx.stroke();
    } else if (preset === 'media') {
      ctx.beginPath();
      ctx.moveTo(cx - rad * 0.24, cy - rad * 0.34);
      ctx.lineTo(cx + rad * 0.38, cy);
      ctx.lineTo(cx - rad * 0.24, cy + rad * 0.34);
      ctx.closePath();
      ctx.fill();
    } else {
      // Company building
      ctx.strokeRect(cx - rad * 0.36, cy - rad * 0.42, rad * 0.72, rad * 0.84);
      for (let ry = -0.22; ry <= 0.18; ry += 0.2) {
        ctx.fillRect(cx - rad * 0.2, cy + rad * ry, rad * 0.14, rad * 0.1);
        ctx.fillRect(cx + rad * 0.06, cy + rad * ry, rad * 0.14, rad * 0.1);
      }
    }
    ctx.restore();
  }

  function connectorPoint(el, w, h, p) {
    const x1 = el.x1 * w, y1 = el.y1 * h;
    const x2 = el.x2 * w, y2 = el.y2 * h;
    if (el.connectorPath === 'elbow') {
      const middle = (x1 + x2) / 2;
      if (p < .25) return [x1 + (middle - x1) * p * 4, y1];
      if (p < .75) return [middle, y1 + (y2 - y1) * (p - .25) * 2];
      return [middle + (x2 - middle) * (p - .75) * 4, y2];
    }
    const bend = el.connectorPath === 'curved' ? Math.sin(Math.PI * p) * .22 : 0;
    return [x1 + (x2 - x1) * p - (y2 - y1) * bend, y1 + (y2 - y1) * p + (x2 - x1) * bend];
  }

  function renderElement(ctx, el, w, h, t, globalGlow, interactive, isSelected) {
    const startAt = Number(el.startAt) || 0;
    const dur = Math.max(0.1, Number(el.duration) || 0.6);
    const anim = el.anim || 'glow-appear';
    let rawP = anim === 'none' ? 1 : (t - startAt) / dur;
    const isFuture = rawP < 0;

    if (isFuture && !interactive) return;
    const exiting = el.exit && el.exit !== 'none';
    const exitProgress = exiting ? clamp((t - (el.exitAt ?? 2.5)) / Math.max(.1, el.exitDuration ?? .5)) : 0;

    const p = anim === 'none' ? 1 : clamp(rawP);
    const eased = easeOut(p);
    const glowAmt = (el.glow ?? 0.8) * globalGlow;
    const color = el.color || '#8b5cf6';
    const sw = (el.strokeWidth || 2.5) * (w / 640);

    ctx.save();
    if (isFuture && interactive) {
      ctx.globalAlpha = (el.opacity ?? 1) * (isSelected ? 0.75 : 0.4);
    } else {
      let alpha = 1;
      let scale = 1;
      if (anim === 'steps') alpha = Math.floor(p * 4) / 4;
      if (anim === 'slide-in') ctx.translate((eased - 1) * w * .15, 0);
      if (el.exit === 'slide') ctx.translate(exitProgress * w * .18, 0);
      if (anim === 'fade-in') alpha = eased;
      else if (anim === 'glow-appear') {
        alpha = eased;
        scale = 0.72 + 0.28 * eased;
      } else if (anim === 'pop-in') {
        alpha = clamp(p * 2.5);
        scale = 0.25 + 0.75 * easeBack(p);
      } else if (anim === 'pulse-glow') {
        alpha = eased;
        const pulse = p >= 1 ? 1 + 0.04 * Math.sin((t - startAt) * 5) : 1;
        scale = (0.8 + 0.2 * eased) * pulse;
      }
      ctx.globalAlpha = alpha * (el.opacity ?? 1) * (1 - exitProgress);
      if (scale !== 1 && (el.x !== undefined && el.y !== undefined)) {
        const cx = el.x * w, cy = el.y * h;
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);
        ctx.translate(-cx, -cy);
      }
    }

    const activeGlow = (anim === 'glow-appear' && p > 0 && p < 1)
      ? glowAmt * (1 + Math.sin(p * Math.PI) * 1.1)
      : (anim === 'pulse-glow' && p >= 1)
        ? glowAmt * (0.85 + 0.45 * Math.sin((t - startAt) * 5))
        : glowAmt;

    ctx.shadowColor = color;
    ctx.shadowBlur = activeGlow * 5 * (w / 640);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = sw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if ((el.strokePattern ?? (el.dashed ? 'dashed' : 'solid')) === 'dashed') ctx.setLineDash([sw * 3, sw * 2]);
    if (el.strokePattern === 'dotted') ctx.setLineDash([sw * .15, sw * 2.5]);
    if (el.shimmer > 0 && !isFuture) {
      const pulse = Math.pow(.5 + .5 * Math.cos((t - startAt) * Math.PI * 2 * (el.shimmerSpeed ?? 1)), 5);
      ctx.shadowColor = el.shimmerColor || '#ffffff';
      ctx.shadowBlur += pulse * el.shimmer * 18;
      const phase = ((t - startAt) * (el.shimmerSpeed ?? 1)) % 1;
      const reverse = el.shimmerDirection === 'left';
      const edge = (reverse ? 1 - phase : phase) * 1.35 - .175;
      const shimmer = ctx.createLinearGradient(w * (edge - .09), 0, w * (edge + .09), 0);
      shimmer.addColorStop(0, color);
      shimmer.addColorStop(.5, el.shimmerColor || '#ffffff');
      shimmer.addColorStop(1, color);
      ctx.strokeStyle = el.shimmer >= .5 ? shimmer : color;
    }

    const traceFrac = (anim === 'draw-trace' && !isFuture) ? eased : 1;

    if (el.kind === 'line' || el.kind === 'arrow') {
      const [cx2, cy2] = connectorPoint(el, w, h, traceFrac);
      ctx.beginPath();
      ctx.moveTo(...connectorPoint(el, w, h, 0));
      for (let point = 1; point <= 32; point++) {
        ctx.lineTo(...connectorPoint(el, w, h, traceFrac * point / 32));
      }
      ctx.stroke();
      ctx.setLineDash([]);

      if (traceFrac > 0.05 && traceFrac < 1 && anim === 'draw-trace') {
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(cx2, cy2, sw * 1.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (el.kind === 'arrow' && traceFrac > 0.15) {
        const [tailX, tailY] = connectorPoint(el, w, h, Math.max(0, traceFrac - .01));
        const ang = Math.atan2(cy2 - tailY, cx2 - tailX);
        const head = Math.max(8, sw * 3.8);
        ctx.beginPath();
        ctx.moveTo(cx2, cy2);
        ctx.lineTo(cx2 - head * Math.cos(ang - 0.42), cy2 - head * Math.sin(ang - 0.42));
        if (el.arrowHead !== 'filled') ctx.moveTo(cx2, cy2);
        ctx.lineTo(cx2 - head * Math.cos(ang + 0.42), cy2 - head * Math.sin(ang + 0.42));
        if (el.arrowHead === 'filled') {
          ctx.closePath();
          ctx.fillStyle = el.fillColor || color;
          ctx.fill();
        }
        ctx.stroke();
      }
    } else if (el.kind === 'freehand' && Array.isArray(el.points) && el.points.length > 1) {
      const limit = Math.max(2, Math.ceil(el.points.length * traceFrac));
      ctx.beginPath();
      ctx.moveTo(el.points[0][0] * w, el.points[0][1] * h);
      for (let i = 1; i < limit; i++) {
        ctx.lineTo(el.points[i][0] * w, el.points[i][1] * h);
      }
      ctx.stroke();
    } else if (['rect', 'diamond', 'triangle'].includes(el.kind)) {
      const rx = (el.x - (el.w || 0.14) / 2) * w;
      const ry = (el.y - (el.h || 0.12) / 2) * h;
      const rw = (el.w || 0.14) * w;
      const rh = (el.h || 0.12) * h;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath();
      if (el.kind === 'rect') ctx.roundRect(rx, ry, rw, rh, 8 * (w / 640));
      else {
        ctx.moveTo(rx + rw / 2, ry);
        if (el.kind === 'diamond') {
          ctx.lineTo(rx + rw, ry + rh / 2);
          ctx.lineTo(rx + rw / 2, ry + rh);
          ctx.lineTo(rx, ry + rh / 2);
        } else {
          ctx.lineTo(rx + rw, ry + rh);
          ctx.lineTo(rx, ry + rh);
        }
        ctx.closePath();
      }
      if (el.fillMode !== 'hollow') {
        if (el.fillMode === 'solid') ctx.fillStyle = el.fillColor || color;
        ctx.fill();
      }
      ctx.stroke();
      if (el.label) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#f8fafc';
        ctx.font = `600 ${Math.max(10, Math.round(h * 0.03))}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(el.label, el.x * w, el.y * h);
      }
    } else if (el.kind === 'circle' && !el.logoUrl && !el.logoPreset) {
      const cx = el.x * w, cy = el.y * h, rad = (el.r || 0.065) * Math.min(w, h);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.beginPath();
      ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * traceFrac);
      if (traceFrac >= 0.99 && el.fillMode !== 'hollow') {
        if (el.fillMode === 'solid') ctx.fillStyle = el.fillColor || color;
        ctx.fill();
      }
      ctx.stroke();
      if (el.label) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#f8fafc';
        ctx.font = `600 ${Math.max(10, Math.round(h * 0.028))}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(el.label, cx, cy + rad + 6);
      }
    } else if (el.kind === 'text') {
      ctx.shadowBlur = 0;
      ctx.fillStyle = color;
      ctx.font = `700 ${Math.max(12, Math.round(h * 0.042))}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(el.label ?? 'Label', el.x * w, el.y * h);
    } else {
      // person or company logo node
      const cx = el.x * w, cy = el.y * h, rad = (el.r || 0.068) * Math.min(w, h);
      ctx.fillStyle = 'rgba(13, 18, 34, 0.9)';
      ctx.beginPath();
      ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * traceFrac);
      if (traceFrac >= .99 && el.fillMode !== 'hollow') {
        if (el.fillMode === 'solid') ctx.fillStyle = el.fillColor || color;
        ctx.fill();
      }
      ctx.stroke();

      ctx.shadowBlur = 0;
      const customImg = el.logoUrl ? getImg(el.logoUrl) : null;
      if (customImg && customImg.complete && customImg.naturalWidth > 0) {
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(cx, cy, rad * 0.86, 0, Math.PI * 2);
        ctx.clip();
        const ratio = customImg.naturalWidth / customImg.naturalHeight;
        const size = rad * 1.72 * (el.logoScale ?? 1);
        const iw = size * Math.min(1, ratio);
        const ih = size * Math.min(1, 1 / ratio);
        ctx.drawImage(customImg, cx - iw / 2 + rad * (el.logoX ?? 0), cy - ih / 2 + rad * (el.logoY ?? 0), iw, ih);
        ctx.restore();
      } else {
        if (el.logoPreset !== 'none') drawPresetGlyph(ctx, el.logoPreset || (el.kind === 'person' ? 'person' : 'company'), cx, cy, rad * 0.72, el.iconColor || color);
      }

      if (el.label) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#f1f5f9';
        ctx.font = `600 ${Math.max(10, Math.round(h * 0.03))}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(el.label, cx, cy + rad + 7);
      }
    }

    if (interactive && isSelected) {
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      if (el.kind === 'line' || el.kind === 'arrow') {
        ctx.beginPath();
        ctx.arc(el.x1 * w, el.y1 * h, 5, 0, Math.PI * 2);
        ctx.arc(el.x2 * w, el.y2 * h, 5, 0, Math.PI * 2);
        ctx.stroke();
      } else if (el.x !== undefined && el.y !== undefined) {
        const pad = ((el.r || 0.07) * Math.min(w, h)) + 8;
        ctx.strokeRect(el.x * w - pad, el.y * h - pad, pad * 2, pad * 2);
        if (['person', 'company', 'circle'].includes(el.kind)) {
          ctx.fillStyle = '#fff';
          ctx.fillRect(el.x * w + pad - 4, el.y * h + pad - 4, 8, 8);
        }
      }
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function renderScene(canvas, data, timeSec, interactive) {
    if (!canvas) return;
    const d = normalizeData(data);
    const ctx = canvas.getContext('2d');
    const w = 960;
    const h = 540;
    if (interactive) {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const density = Math.max(1, canvas.clientWidth * pixelRatio / w, canvas.clientHeight * pixelRatio / h);
      const width = Math.ceil(w * density);
      const height = Math.ceil(h * density);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
    }
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const t = Number.isFinite(timeSec) ? timeSec : 3.2;
    const [x,y,scale]=window.tplBackdropPose?.(d,t) || [0,0,1];
    ctx.save();
    ctx.translate(w*(.5+x),h*(.5+y));
    ctx.scale(scale,scale);
    ctx.translate(-w/2,-h/2);
    drawGridBackground(ctx,w,h,d.bgStyle);
    ctx.restore();
    for (const el of d.elements) {
      renderElement(ctx, el, w, h, t, d.globalGlow ?? 0.85, interactive, el.id === d.selectedId);
    }
  }

  function hitTestElement(el, nx, ny, w, h) {
    if (el.kind === 'line' || el.kind === 'arrow') {
      for (let point = 0; point <= 40; point++) {
        const [x, y] = connectorPoint(el, w, h, point / 40);
        if (Math.hypot(nx * w - x, ny * h - y) < 16) return true;
      }
      return false;
    }
    if (el.kind === 'freehand' && Array.isArray(el.points)) {
      return el.points.some(([px, py]) => Math.hypot((nx - px) * w, (ny - py) * h) < 16);
    }
    const rad = Math.max(24, (el.r || 0.075) * Math.min(w, h) + 8);
    return Math.hypot((nx - el.x) * w, (ny - el.y) * h) <= rad;
  }

  let undoStack = [];
  let restoring = false;
  function commitPatch(tplId, patch) {
    if (patch.elements && !restoring) {
      const previous = normalizeData(window.tplGetContextualData?.(tplId));
      if (previous && JSON.stringify(previous.elements) !== JSON.stringify(patch.elements)) {
        undoStack.push({ elements: cloneElements(previous.elements), selectedId: previous.selectedId });
        if (undoStack.length > 80) undoStack.shift();
      }
    }
    window.tplSetContextualData?.(tplId, patch);
  }

  function nextStartAt(elements) {
    if (!elements.length) return 0;
    const last = elements[elements.length - 1];
    return Math.round(((Number(last.startAt) || 0) + 0.45) * 20) / 20;
  }

  const PRIMARY_TOOLS = [['select','Select','↖'], ['circle','Circle','○'], ['line','Line','╱'], ['arrow','Arrow','↗'], ['text','Text','T']];
  const MORE_TOOLS = [['rect','Box','□'], ['diamond','Diamond','◇'], ['triangle','Triangle','△'], ['freehand','Draw','∿'], ['person','Person',''], ['company','Logo','']];
  function renderTools(tools) {
    return tools.map(([id, name, icon]) => `<button type="button" data-cw-tool="${id}" aria-pressed="false">
      <span aria-hidden="true">${icon || `<canvas data-cw-tool-icon="${id}" width="24" height="24"></canvas>`}</span>
      <span>${name}</span>
    </button>`).join('');
  }

  function readLogo(file, onLoad) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => onLoad(String(reader.result || ''));
    reader.readAsDataURL(file);
  }

  function mount(container, rawData) {
    if (!container) return;
    const data = normalizeData(rawData);
    const isInteractive = container.id === 'tpl-modal-preview-stage';

    container.innerHTML = `
      <div data-cw-root style="position:relative;width:100%;height:100%;overflow:hidden;user-select:none;background:#06070d;">
        <canvas data-cw-canvas width="960" height="540" style="width:100%;height:100%;display:block;cursor:${isInteractive ? 'crosshair' : 'default'};"></canvas>
        ${isInteractive ? `
        <div class="cw-toolbar">
          ${renderTools(PRIMARY_TOOLS)}
          <div class="cw-shapes">
            <button type="button" data-cw-toggle aria-expanded="false">More shapes <span class="cw-chevron" aria-hidden="true"></span></button>
            <div data-cw-dock hidden aria-label="Shape tools">
          ${renderTools(MORE_TOOLS)}
            </div>
          </div>
          <div class="cw-color">${window.tplBuildColorSwatchHtml?.('connectionColor', 'Color', data.activeColor) || ''}</div>
          <button type="button" data-cw-edit-label>Edit label</button>
          <button type="button" data-cw-add-logo hidden>Add logo</button>
          <input type="file" data-cw-canvas-logo accept="image/*" hidden>
          <button type="button" data-cw-action="undo">Undo</button>
          <button type="button" data-cw-action="clear">Clear canvas</button>
        </div>` : ''}
      </div>
    `;

    const canvas = container.querySelector('[data-cw-canvas]');
    renderScene(canvas, data, isInteractive ? (window.topCustomizerState?.currentTime ?? 3.2) : 3.2, isInteractive);

    if (!isInteractive) return;
    undoStack = [];

    const logoInput = container.querySelector('[data-cw-canvas-logo]');
    container.querySelector('[data-cw-add-logo]').onclick = () => logoInput.click();
    logoInput.addEventListener('change', () => {
      syncLive();
      const id = live.selectedId;
      readLogo(logoInput.files[0], logoUrl => {
        syncLive();
        const elements = cloneElements(live.elements);
        const item = elements.find(el => el.id === id);
        if (!item) return;
        item.logoUrl = logoUrl;
        live = { ...live, elements };
        commitPatch('connection-web', { elements });
        window.tplBuildConnectionWebInspector?.(document.getElementById('tpl-modal-dynamic-controls'), live);
        renderScene(canvas, live, window.topCustomizerState?.currentTime ?? 3.2, true);
      });
      logoInput.value = '';
    });
    const toolsButton=container.querySelector('[data-cw-toggle]');
    const dock=container.querySelector('[data-cw-dock]');
    dock.querySelectorAll('[data-cw-tool-icon]').forEach(icon => {
      drawPresetGlyph(icon.getContext('2d'), icon.dataset.cwToolIcon, 12, 12, 17, '#f1f5f9');
    });
    function setShapesOpen(open) {
      dock.hidden = !open;
      toolsButton.setAttribute('aria-expanded', String(open));
    }
    toolsButton.onclick = () => setShapesOpen(dock.hidden);
    dock.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      setShapesOpen(false);
      toolsButton.focus();
    });
    let live = data;
    const syncLive = () => {
      live = normalizeData(window.tplGetContextualData?.('connection-web') || live);
    };

    const refreshDock = () => {
      container.querySelectorAll('[data-cw-tool]').forEach(btn => {
        const active = btn.dataset.cwTool === live.tool;
        btn.setAttribute('aria-pressed', String(active));
      });
      const item = live.elements.find(el => el.id === live.selectedId);
      container.querySelector('[data-cw-add-logo]').hidden = !item || !['person','company','circle'].includes(item.kind);
    };
    refreshDock();

    container.querySelectorAll('[data-cw-tool]').forEach(btn => {
      btn.addEventListener('click', () => {
        syncLive();
        const tool = btn.dataset.cwTool;
        if (dock.contains(btn)) toolsButton.focus();
        setShapesOpen(false);
        if (tool === 'person' || tool === 'company' || tool === 'text') {
          const els = cloneElements(live.elements);
          const id = 'el_' + Date.now().toString(36);
          const offset = (els.length % 5) * 0.06;
          const item = tool === 'text'
            ? { id, kind: 'text', x: 0.42 + offset, y: 0.42 + offset, label: 'Connection', color: live.activeColor, strokeWidth: live.strokeWidth, anim: 'glow-appear', startAt: nextStartAt(els), duration: 0.6, glow: 0.85 }
            : { id, kind: tool, x: 0.42 + offset, y: 0.42 + offset, r: 0.068, label: tool === 'person' ? 'Person' : 'Company', logoPreset: tool === 'person' ? 'person' : 'company', logoUrl: '', color: live.activeColor, strokeWidth: live.strokeWidth, anim: 'glow-appear', startAt: nextStartAt(els), duration: 0.65, glow: 0.85 };
          els.push(item);
          live = { ...live, tool: 'select', selectedId: id, elements: els };
          commitPatch('connection-web', { tool: 'select', selectedId: id, elements: els });
          window.tplBuildConnectionWebInspector?.(document.getElementById('tpl-modal-dynamic-controls'), live);
        } else {
          live = { ...live, tool };
          commitPatch('connection-web', { tool });
        }
        refreshDock();
        renderScene(canvas, live, window.topCustomizerState?.currentTime ?? 3.2, true);
      });
    });

    const colorHost = container.querySelector('.cw-color');
    const colorPanel = colorHost.querySelector('.rg-cp-panel');
    if (colorPanel) {
      const shades = document.createElement('div');
      shades.className = 'cw-shades';
      for (const color of ['#f8fafc','#94a3b8','#1e293b','#5b3aa7','#8b5cf6','#c4b5fd','#2563eb','#38bdf8','#0f766e','#34d399','#f59e0b','#ef4444']) {
        const button = document.createElement('button');
        button.type = 'button';
        button.style.backgroundColor = color;
        button.setAttribute('aria-label', color);
        button.onclick = () => {
          const hex = colorHost.querySelector('.rg-cp-hex-inp');
          if (!hex) return;
          hex.value = color;
          hex.dispatchEvent(new Event('input', { bubbles: true }));
        };
        shades.append(button);
      }
      colorPanel.append(shades);
    }
    window.tplWireColorPickers?.(colorHost, (_key, activeColor) => {
      syncLive();
      const els = cloneElements(live.elements);
        const sel = els.find(e => e.id === live.selectedId);
        if (sel) sel.color = activeColor;
        live = { ...live, activeColor, elements: els };
        commitPatch('connection-web', { activeColor, elements: els });
        refreshDock();
        renderScene(canvas, live, window.topCustomizerState?.currentTime ?? 3.2, true);
    });

    container.querySelector('[data-cw-action="undo"]')?.addEventListener('click', () => {
      syncLive();
      const previous = undoStack.pop();
      if (!previous) return;
      live = { ...live, ...previous };
      restoring = true;
      try { commitPatch('connection-web', previous); }
      finally { restoring = false; }
      refreshDock();
      window.tplBuildConnectionWebInspector?.(document.getElementById('tpl-modal-dynamic-controls'), live);
      renderScene(canvas, live, window.topCustomizerState?.currentTime ?? 3.2, true);
    });

    container.querySelector('[data-cw-action="clear"]')?.addEventListener('click', () => {
      syncLive();
      live = { ...live, elements: [], selectedId: '' };
      commitPatch('connection-web', { elements: [], selectedId: '' });
      window.tplBuildConnectionWebInspector?.(document.getElementById('tpl-modal-dynamic-controls'), live);
      renderScene(canvas, live, window.topCustomizerState?.currentTime ?? 3.2, true);
    });

    function editLabel() {
      if (container.querySelector('[data-cw-label-editor]')) return;
      syncLive();
      const item = live.elements.find(el => el.id === live.selectedId);
      if (!item || item.x == null) return;
      const editor = document.createElement('input');
      editor.dataset.cwLabelEditor = '';
      editor.value = item.label || '';
      editor.setAttribute('aria-label', 'Element label');
      editor.style.cssText = 'position:absolute;z-index:12;transform:translateX(-50%);width:150px;padding:6px;background:#161722;color:white;border:1px solid #a78bfa;border-radius:6px;';
      editor.style.left = Math.max(.12, Math.min(.88, item.x)) * 100 + '%';
      const labelOffset = ['text','rect','diamond','triangle'].includes(item.kind) ? -.025 : (item.r ?? .068) + .012;
      editor.style.top = Math.max(0, Math.min(.9, item.y + labelOffset)) * 100 + '%';
      container.querySelector('[data-cw-root]').append(editor);
      let cancelled = false;
      editor.addEventListener('keydown', event => {
        event.stopPropagation();
        if (event.key === 'Escape') cancelled = true;
        if (event.key === 'Escape' || event.key === 'Enter') editor.blur();
      });
      editor.addEventListener('blur', () => {
        const elements = cloneElements(live.elements);
        const element = elements.find(el => el.id === item.id);
        if (!cancelled && element) {
          element.label = editor.value;
          live = { ...live, elements };
          commitPatch('connection-web', { elements });
          window.tplBuildConnectionWebInspector?.(document.getElementById('tpl-modal-dynamic-controls'), live);
          renderScene(canvas, live, window.topCustomizerState?.currentTime ?? 3.2, true);
        }
        editor.remove();
      }, { once: true });
      editor.focus();
      editor.select();
    }
    container.querySelector('[data-cw-edit-label]').onclick = editLabel;
    canvas.addEventListener('dblclick', editLabel);

    let dragState = null;
    const toNorm = evt => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: clamp((evt.clientX - rect.left) / Math.max(1, rect.width)),
        y: clamp((evt.clientY - rect.top) / Math.max(1, rect.height))
      };
    };

    canvas.addEventListener('pointerdown', evt => {
      setShapesOpen(false);
      syncLive();
      const pt = toNorm(evt);
      canvas.setPointerCapture?.(evt.pointerId);
      if (live.tool === 'select') {
        const selected = live.elements.find(el => el.id === live.selectedId);
        if (selected && ['person', 'company', 'circle'].includes(selected.kind)) {
          const pad = (selected.r || .07) * 540 + 8;
          if (Math.hypot((pt.x - selected.x) * 960 - pad, (pt.y - selected.y) * 540 - pad) < 16) {
            dragState = { mode: 'resize', id: selected.id };
            return;
          }
        }
        const labelHit = [...live.elements].reverse().find(el => {
          if (!el.label || el.x == null) return false;
          const inside = ['text','rect','diamond','triangle'].includes(el.kind);
          const y = el.y * 540 + (inside ? 0 : (el.r ?? .068) * 540 + 15);
          const half = Math.max(16, el.label.length * (el.kind === 'text' ? 6 : 4.5));
          return Math.abs(pt.x * 960 - el.x * 960) < half && Math.abs(pt.y * 540 - y) < 11;
        });
        if (labelHit) {
          commitPatch('connection-web', { selectedId: labelHit.id });
          syncLive();
          refreshDock();
          editLabel();
          return;
        }
        const hit = [...live.elements].reverse().find(el => hitTestElement(el, pt.x, pt.y, 960, 540));
        if (hit) {
          live = { ...live, selectedId: hit.id };
          commitPatch('connection-web', { selectedId: hit.id });
          window.tplBuildConnectionWebInspector?.(document.getElementById('tpl-modal-dynamic-controls'), live);
          refreshDock();
          dragState = { mode: 'move', id: hit.id, startPt: pt, orig: cloneElements([hit])[0] };
        }
        renderScene(canvas, live, window.topCustomizerState?.currentTime ?? 3.2, true);
        return;
      }

      const els = cloneElements(live.elements);
      const id = 'el_' + Date.now().toString(36);
      const startAt = nextStartAt(els);
      let newEl;
      if (live.tool === 'line' || live.tool === 'arrow') {
        newEl = { id, kind: live.tool, x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y, color: live.activeColor, strokeWidth: live.strokeWidth, anim: 'draw-trace', startAt, duration: 0.7, glow: 0.85 };
      } else if (live.tool === 'freehand') {
        newEl = { id, kind: 'freehand', points: [[pt.x, pt.y]], color: live.activeColor, strokeWidth: live.strokeWidth, anim: 'draw-trace', startAt, duration: 0.75, glow: 0.8 };
      } else if (['rect', 'diamond', 'triangle'].includes(live.tool)) {
        newEl = { id, kind: live.tool, x: pt.x, y: pt.y, w: 0.14, h: 0.12, label: 'Entity', color: live.activeColor, strokeWidth: live.strokeWidth, anim: 'glow-appear', startAt, duration: 0.65, glow: 0.85 };
      } else {
        newEl = { id, kind: 'circle', x: pt.x, y: pt.y, r: 0.05, label: '', color: live.activeColor, strokeWidth: live.strokeWidth, anim: 'glow-appear', startAt, duration: 0.65, glow: 0.85 };
      }
      els.push(newEl);
      live = { ...live, elements: els, selectedId: id };
      dragState = { mode: 'draw', id, startPt: pt };
      renderScene(canvas, live, window.topCustomizerState?.currentTime ?? 3.2, true);
    });

    canvas.addEventListener('pointermove', evt => {
      if (!dragState) return;
      const pt = toNorm(evt);
      const els = cloneElements(live.elements);
      const el = els.find(item => item.id === dragState.id);
      if (!el) return;

      if (dragState.mode === 'resize') {
        el.r = Math.max(.025, Math.min(.2, ((pt.x - el.x) * 960 + (pt.y - el.y) * 540 - 16) / 1080));
      } else if (dragState.mode === 'move') {
        const dx = pt.x - dragState.startPt.x;
        const dy = pt.y - dragState.startPt.y;
        const o = dragState.orig;
        if (el.kind === 'line' || el.kind === 'arrow') {
          el.x1 = clamp(o.x1 + dx); el.y1 = clamp(o.y1 + dy);
          el.x2 = clamp(o.x2 + dx); el.y2 = clamp(o.y2 + dy);
        } else if (el.kind === 'freehand') {
          el.points = o.points.map(([px, py]) => [clamp(px + dx), clamp(py + dy)]);
        } else {
          el.x = clamp(o.x + dx); el.y = clamp(o.y + dy);
        }
      } else {
        if (el.kind === 'line' || el.kind === 'arrow') {
          el.x2 = pt.x; el.y2 = pt.y;
        } else if (el.kind === 'freehand') {
          el.points.push([pt.x, pt.y]);
        } else if (['rect', 'diamond', 'triangle'].includes(el.kind)) {
          el.w = Math.max(0.06, Math.abs(pt.x - dragState.startPt.x) * 2);
          el.h = Math.max(0.05, Math.abs(pt.y - dragState.startPt.y) * 2);
        } else {
          el.r = Math.max(0.03, Math.hypot(pt.x - dragState.startPt.x, pt.y - dragState.startPt.y));
        }
      }
      live = { ...live, elements: els };
      renderScene(canvas, live, window.topCustomizerState?.currentTime ?? 3.2, true);
    });

    canvas.addEventListener('pointerup', () => {
      if (!dragState) return;
      dragState = null;
      commitPatch('connection-web', { elements: live.elements, selectedId: live.selectedId });
      window.tplBuildConnectionWebInspector?.(document.getElementById('tpl-modal-dynamic-controls'), live);
    });
  }

  function step(container, timeSec, rawData) {
    if (!container) return;
    const canvas = container.querySelector('[data-cw-canvas]');
    if (!canvas) {
      mount(container, rawData);
      return;
    }
    const isInteractive = container.id === 'tpl-modal-preview-stage';
    renderScene(canvas, rawData, timeSec, isInteractive);
  }

  function escapeInspectorText(value) {
    const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
    return String(value ?? '').replace(/[&<>"]/g, char => entities[char]);
  }

  function buildInspector(container, rawData) {
    if (!container) return;
    const d = normalizeData(rawData);
    const sel = d.elements.find(e => e.id === d.selectedId) || d.elements[0] || null;

    const pick = (key, label, options, fallback) => `<label><span>${label}</span><select data-cw-el="${key}" aria-label="${label}">${options.map(([value, name]) => `<option value="${value}" ${(sel[key] ?? fallback) === value ? 'selected' : ''}>${name}</option>`).join('')}</select></label>`;
    const range = (key, label, min, max, step, fallback) => `<label><span>${label}</span><input data-cw-el="${key}" aria-label="${label}" type="range" min="${min}" max="${max}" step="${step}" value="${sel[key] ?? fallback}"></label>`;
    const colorField = (key, label, fallback) => `<label><span>${label}</span><input data-cw-el="${key}" aria-label="${label}" type="color" value="${/^#[0-9a-f]{6}$/i.test(sel[key]) ? sel[key] : fallback}"></label>`;
    const isNode = sel && ['person', 'company', 'circle'].includes(sel.kind);
    const isShape = sel && ['person', 'company', 'circle', 'rect', 'diamond', 'triangle'].includes(sel.kind);

    container.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;width:100%;">
        <div style="display:flex;gap:6px;">
          <button type="button" data-cw-preset="default" style="flex:1;padding:7px 8px;border-radius:8px;border:1px solid rgba(139,92,246,0.45);background:rgba(139,92,246,0.18);color:#e9d5ff;font-size:11px;font-weight:600;cursor:pointer;">Default Web</button>
          <button type="button" data-cw-preset="blank" style="flex:1;padding:7px 8px;border-radius:8px;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.06);color:#e2e8f0;font-size:11px;font-weight:600;cursor:pointer;">Blank Canvas</button>
        </div>

        <label style="display:flex;flex-direction:column;gap:4px;font-size:11px;color:#cbd5e1;">
          <span>Backdrop</span>
          <select data-cw-global="bgStyle" aria-label="Backdrop" style="padding:6px 8px;border-radius:8px;background:#121521;color:#f8fafc;border:1px solid rgba(255,255,255,0.14);">
            <option value="dark-grid" ${d.bgStyle === 'dark-grid' ? 'selected' : ''}>Dark Grid</option>
            <option value="deep-navy" ${d.bgStyle === 'deep-navy' ? 'selected' : ''}>Deep Navy</option>
            <option value="charcoal" ${d.bgStyle === 'charcoal' ? 'selected' : ''}>Charcoal</option>
            <option value="transparent" ${d.bgStyle === 'transparent' ? 'selected' : ''}>Transparent</option>
          </select>
        </label>

        <canvas data-cw-backdrop-preview class="rm-preset-frame" width="320" height="180" aria-hidden="true" style="width:100%;height:auto"></canvas>
        <label><span>Backdrop motion</span> <select data-cw-global="stageBackdropMotion" aria-label="Backdrop motion">
          ${(window.tplBackdropMotionOptions || ['Static']).map(name=>`<option ${name===(d.stageBackdropMotion || 'Static')?'selected':''}>${name}</option>`).join('')}
        </select></label>
        <div data-cw-motion-preview></div>
        <label><span>Travel / zoom</span> <input data-cw-global="stageBackdropAmount" aria-label="Backdrop travel / zoom" type="range" min="0" max=".4" step=".01" value="${Number(d.stageBackdropAmount ?? .16)}"></label>
        <label><span>Motion speed</span> <input data-cw-global="stageBackdropSpeed" aria-label="Backdrop motion speed" type="range" min=".1" max="3" step=".1" value="${Number(d.stageBackdropSpeed ?? 1)}"></label>
        <label><span>Element glow</span> <input data-cw-global="globalGlow" type="range" min="0" max="2" step=".05" value="${Number(d.globalGlow)}"></label>

        <div style="display:flex;flex-direction:column;gap:4px;">
          <div style="font-size:11px;color:#94a3b8;font-weight:600;">Elements (${d.elements.length})</div>
          <div style="display:flex;flex-direction:column;gap:4px;max-height:130px;overflow-y:auto;">
            ${d.elements.length ? d.elements.map((el, idx) => `
              <div data-cw-select="${el.id}" style="display:flex;align-items:center;justify-content:space-between;padding:5px 8px;border-radius:7px;font-size:11px;cursor:pointer;border:1px solid ${sel && sel.id === el.id ? '#8b5cf6' : 'rgba(255,255,255,0.09)'};background:${sel && sel.id === el.id ? 'rgba(139,92,246,0.2)' : 'rgba(255,255,255,0.03)'};color:#f1f5f9;">
                <span>${idx + 1}. ${escapeInspectorText(el.label || el.kind)} · ${(Number(el.startAt) || 0).toFixed(1)}s</span>
                <button type="button" data-cw-del="${el.id}" style="border:none;background:none;color:#f87171;cursor:pointer;font-size:12px;">✕</button>
              </div>
            `).join('') : '<div style="font-size:11px;color:#64748b;padding:6px;">Blank canvas — use the + button to draw shapes or add logos.</div>'}
          </div>
        </div>

        ${sel ? `
        <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:10px;display:flex;flex-direction:column;gap:9px;">
          <div style="font-size:11px;font-weight:700;color:#e2e8f0;">Selected: ${escapeInspectorText(sel.label || sel.kind)}</div>
          ${['person', 'company', 'rect', 'circle', 'diamond', 'triangle', 'text'].includes(sel.kind) ? `
          <label style="display:flex;flex-direction:column;gap:4px;font-size:11px;color:#cbd5e1;">
            Label
            <input type="text" data-cw-el="label" aria-label="Element label" value="${escapeInspectorText(sel.label)}" style="padding:6px 8px;border-radius:8px;background:#121521;color:#f8fafc;border:1px solid rgba(255,255,255,0.14);" />
          </label>` : ''}
          ${isNode ? `
          <label style="display:flex;flex-direction:column;gap:4px;font-size:11px;color:#cbd5e1;">
            Logo / Icon
            <select data-cw-el="logoPreset" aria-label="Node icon" style="padding:6px 8px;border-radius:8px;background:#121521;color:#f8fafc;border:1px solid rgba(255,255,255,0.14);">
              ${Object.entries(LOGO_PRESETS).map(([k, v]) => `<option value="${k}" ${sel.logoPreset === k ? 'selected' : ''}>${v.label}</option>`).join('')}
            </select>
          </label>
          <label style="display:flex;flex-direction:column;gap:4px;font-size:11px;color:#cbd5e1;">
            Custom Logo Image
            <input type="file" accept="image/*" data-cw-logo-file aria-label="Custom logo image" style="font-size:11px;color:#94a3b8;" />
          </label>` : ''}
          ${colorField('color', 'Element color', '#8b5cf6')}
          ${sel.kind !== 'text' ? pick('strokePattern', 'Stroke pattern', [['solid','Solid'],['dashed','Dashed'],['dotted','Dotted']], sel.dashed ? 'dashed' : 'solid') : ''}
          ${sel.kind !== 'text' ? range('strokeWidth', 'Border width', .5, 12, .1, 2.5) : ''}
          ${isShape ? pick('fillMode', 'Fill style', [['tinted','Tinted'],['hollow','Hollow'],['solid','Solid color']], 'tinted') : ''}
          ${isShape || sel.kind === 'arrow' ? colorField('fillColor', 'Fill color', '#8b5cf6') : ''}
          ${['line','arrow'].includes(sel.kind) ? pick('connectorPath', 'Connector path', [['straight','Straight'],['curved','Curved'],['elbow','Elbow']], 'straight') : ''}
          ${sel.kind === 'arrow' ? pick('arrowHead', 'Arrow head', [['open','Outline'],['filled','Filled']], 'open') : ''}
          ${isNode ? colorField('iconColor', 'Icon color', '#f1f5f9') : ''}
          ${isNode && sel.logoUrl ? range('logoScale', 'Logo scale', .25, 3, .05, 1) + range('logoX','Logo horizontal position',-1,1,.025,0) + range('logoY','Logo vertical position',-1,1,.025,0) : ''}
          ${pick('exit', 'Exit animation', [['none','None'],['fade','Fade out'],['slide','Slide out']], 'none')}
          ${range('exitAt','Exit start time (seconds)',0,10,.05,2.5)}
          ${range('exitDuration','Exit duration (seconds)',.1,3,.05,.5)}
          ${range('shimmer','Shimmer intensity',0,1,.01,0)}
          ${range('shimmerSpeed','Shimmer speed',.1,4,.05,1)}
          ${pick('shimmerDirection','Shimmer direction',[['right','Left to right'],['left','Right to left']],'right')}
          ${colorField('shimmerColor','Shimmer color','#ffffff')}
          <label><span>Opacity</span><input data-cw-el="opacity" aria-label="Element opacity" type="range" min="0" max="1" step=".01" value="${sel.opacity ?? 1}"></label>
          ${['person', 'company', 'circle'].includes(sel.kind) ? `<label><span>Diameter</span><input data-cw-el="r" aria-label="Node diameter" type="range" min=".025" max=".2" step=".001" value="${sel.r ?? .068}"></label>` : ''}
          <label style="display:flex;flex-direction:column;gap:4px;font-size:11px;color:#cbd5e1;">
            Animation
            <select data-cw-el="anim" aria-label="Element animation" style="padding:6px 8px;border-radius:8px;background:#121521;color:#f8fafc;border:1px solid rgba(255,255,255,0.14);">
              ${ANIM_OPTIONS.map(o => `<option value="${o.id}" ${sel.anim === o.id ? 'selected' : ''}>${o.label}</option>`).join('')}
            </select>
          </label>
          <label style="display:flex;flex-direction:column;gap:4px;font-size:11px;color:#cbd5e1;">
            <span>Appear at: <b>${(Number(sel.startAt) || 0).toFixed(2)}s</b></span>
            <input type="range" min="0" max="5" step="0.05" data-cw-el="startAt" aria-label="Appear at (seconds)" value="${Number(sel.startAt) || 0}" />
          </label>
          <label style="display:flex;flex-direction:column;gap:4px;font-size:11px;color:#cbd5e1;">
            <span>Transition duration: <b>${(Number(sel.duration) || 0.6).toFixed(2)}s</b></span>
            <input type="range" min="0.15" max="2.5" step="0.05" data-cw-el="duration" aria-label="Transition duration (seconds)" value="${Number(sel.duration) || 0.6}" />
          </label>
          <label style="display:flex;flex-direction:column;gap:4px;font-size:11px;color:#cbd5e1;">
            <span>Glow intensity: <b>${Math.round((sel.glow ?? 0.8) * 100)}%</b></span>
            <input type="range" min="0" max="1" step="0.05" data-cw-el="glow" aria-label="Glow intensity" value="${sel.glow ?? 0.8}" />
          </label>
        </div>` : ''}
      </div>
    `;

    const refresh = (next) => {
      const stage = document.getElementById('tpl-modal-preview-stage');
      step(stage, window.topCustomizerState?.currentTime ?? 3.2, next);
    };

    container.querySelector('[data-cw-preset="default"]')?.addEventListener('click', () => {
      const els = createDefaultElements();
      const next = { ...d, elements: els, selectedId: els[0].id };
      commitPatch('connection-web', { elements: els, selectedId: els[0].id });
      buildInspector(container, next);
      refresh(next);
    });

    container.querySelector('[data-cw-preset="blank"]')?.addEventListener('click', () => {
      const next = { ...d, elements: [], selectedId: '' };
      commitPatch('connection-web', { elements: [], selectedId: '' });
      buildInspector(container, next);
      refresh(next);
    });

    function attachSample(selector, paint) {
      const field = container.querySelector(selector);
      if (field) field.inspectorSample = (ctx, w, h, t) => paint(ctx, w, h, t, field.value);
    }
    attachSample('[data-cw-global="bgStyle"]', (ctx, w, h, t, style) => drawGridBackground(ctx, w, h, style));
    attachSample('[data-cw-global="stageBackdropMotion"]', (ctx, w, h, t, mode) => {
      const [x, y, scale] = window.tplBackdropPose({ ...d, stageBackdropMotion: mode }, t * 8);
      ctx.save();
      ctx.translate(w * (.5 + x), h * (.5 + y));
      ctx.scale(scale, scale);
      ctx.translate(-w / 2, -h / 2);
      drawGridBackground(ctx, w, h, 'dark-grid');
      ctx.strokeStyle = '#a78bfa';
      ctx.strokeRect(w * .34, h * .32, w * .32, h * .36);
      ctx.restore();
    });
    for (const key of ['anim', 'exit', 'logoPreset', 'r', 'opacity', 'strokePattern', 'fillMode', 'arrowHead', 'connectorPath']) {
      attachSample('[data-cw-el="' + key + '"]', (ctx, w, h, t, value) => {
        drawGridBackground(ctx, w, h, 'dark-grid');
        const item = { ...d.elements.find(element => element.id === sel.id), startAt: 0, x: .5, y: .38, x1: .2, y1: .7, x2: .8, y2: .35 };
        item[key] = key === 'r' || key === 'opacity' ? Number(value) : value;
        renderElement(ctx, item, w, h, key === 'anim' ? t * 2.5 : key === 'exit' ? (item.exitAt ?? 2.5) + t * (item.exitDuration ?? .5) : Math.min(2, item.exitAt ?? 2.5), d.globalGlow, false, false);
      });
    }
    const backdropPreview = container.querySelector('[data-cw-backdrop-preview]');
    const motionPreview = container.querySelector('[data-cw-motion-preview]');
    const refreshSamples = () => {
      const ctx = backdropPreview.getContext('2d');
      drawGridBackground(ctx, backdropPreview.width, backdropPreview.height, d.bgStyle);
      motionPreview.refreshSample?.();
    };
    window.tplMountInspectorSample?.(motionPreview, (ctx, w, h, progress) => {
      const [x, y, scale] = window.tplBackdropPose(d, progress * 8);
      ctx.save();
      ctx.translate(w * (.5 + x), h * (.5 + y));
      ctx.scale(scale, scale);
      ctx.translate(-w / 2, -h / 2);
      drawGridBackground(ctx, w, h, 'dark-grid');
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 2;
      ctx.strokeRect(w * .34, h * .32, w * .32, h * .36);
      ctx.restore();
    });
    refreshSamples();

    container.querySelectorAll('[data-cw-global]').forEach(field=>{
      field.addEventListener('change',()=>{
        const key=field.dataset.cwGlobal;
        const value=field.type==='range'?Number(field.value):field.value;
        d[key]=value;
        commitPatch('connection-web',{[key]:value});
        refresh(d);
        refreshSamples();
      });
    });

    container.querySelectorAll('[data-cw-select]').forEach(row => {
      row.addEventListener('click', e => {
        if (e.target?.dataset?.cwDel) return;
        const next = { ...d, selectedId: row.dataset.cwSelect };
        commitPatch('connection-web', { selectedId: row.dataset.cwSelect });
        buildInspector(container, next);
        refresh(next);
      });
    });

    container.querySelectorAll('[data-cw-del]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const els = cloneElements(d.elements).filter(item => item.id !== btn.dataset.cwDel);
        const selectedId = els.length ? els[0].id : '';
        const next = { ...d, elements: els, selectedId };
        commitPatch('connection-web', { elements: els, selectedId });
        buildInspector(container, next);
        refresh(next);
      });
    });

    container.querySelectorAll('[data-cw-el]').forEach(input => {
      const ev = input.tagName === 'SELECT' ? 'change' : 'input';
      input.addEventListener(ev, () => {
        const els = cloneElements(d.elements);
        const item = els.find(x => x.id === sel.id);
        if (!item) return;
        const key = input.dataset.cwEl;
        item[key] = input.type === 'range' ? parseFloat(input.value) : input.value;
        d.elements = els;
        const next = { ...d, elements: els };
        commitPatch('connection-web', { elements: els });
        if (input.type === 'range') {
          const b = input.parentElement?.querySelector('b');
          if (b) b.textContent = key === 'glow' ? `${Math.round(item[key] * 100)}%` : `${item[key].toFixed(2)}s`;
        }
        refresh(next);
      });
    });

    container.querySelector('[data-cw-logo-file]')?.addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file || !sel) return;
      const reader = new FileReader();
      reader.onload = () => {
        const els = cloneElements(d.elements);
        const item = els.find(x => x.id === sel.id);
        if (!item) return;
        item.logoUrl = String(reader.result || '');
        d.elements = els;
        d.elements = els;
        const next = { ...d, elements: els };
        commitPatch('connection-web', { elements: els });
        refresh(next);
      };
      reader.readAsDataURL(file);
    });
  }

  window.ConnectionWebEngine = { mount, step, buildInspector, createDefaultElements, DEFAULTS };
  window.tplMountConnectionWebStage = mount;
  window.stepConnectionWebAnimation = step;
  window.tplBuildConnectionWebInspector = buildInspector;
})();
