(() => {
  const ASSET_ROOT = '/assets/ponzi-desk-collapse/';
  const ASSET_VER = '?v=2';
  // Maps 0.00 -> 9.00s directly 1:1 to REF 126.00 -> 135.00s (2:06 -> 2:15)
  const DURATION = 9.0;

  // Prefetch the 3 lightweight WebP cutouts on idle so first frame opens instantaneously (zero pop-in!)
  if (typeof window !== 'undefined' && typeof Image !== 'undefined') {
    const _prefetch = () => ['sofa-man.webp', 'uncle-cigar.webp', 'desk-clerk.webp'].forEach(fn => {
      const im = new Image(); im.decoding = 'async'; im.src = ASSET_ROOT + fn + ASSET_VER;
    });
    if (window.requestIdleCallback) window.requestIdleCallback(_prefetch, { timeout: 1500 });
    else setTimeout(_prefetch, 400);
  }

  const clamp = (n, lo = 0, hi = 1) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeOutQuart = t => 1 - Math.pow(1 - clamp(t), 4);
  const easeInCubic = t => { const x = clamp(t); return x * x * x; };
  const easeInOutCubic = t => { const x = clamp(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); };
  const cleanText = (v, max = 48) => Array.from(String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, '')).slice(0, max).join('');
  const safeColor = (v, fb) => (typeof v === 'string' && v.trim() && v.length <= 36) ? v.trim() : fb;
  const imgW = im => (im && (im.naturalWidth || im.width)) || 0;
  const imgH = im => (im && (im.naturalHeight || im.height)) || 0;
  const ready = im => !!(im && (im.complete === undefined ? (im.width > 0 && im.height > 0) : (im.complete && im.naturalWidth > 0 && im.naturalHeight > 0)));
  const setHQ = ctx => { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; };

  // Continuous smooth piecewise interpolation (no linear velocity kinks!)
  const pw = (t, keys, ease = smoother) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) return mix(keys[i - 1][1], keys[i][1], ease(span(t, keys[i - 1][0], keys[i][0])));
    }
    return keys[keys.length - 1][1];
  };

  const fields = [
    ['pdStudiesLine1', 'Studies line 1', 'His studies had been'],
    ['pdStudiesLine2', 'Studies line 2', 'completely neglected'],
    ['pdUncleLine1', 'Uncle line 1', 'His uncle offered him'],
    ['pdUncleLine2', 'Uncle line 2', 'work as a clerk'],
    ['pdRepulsedText', 'Clerk headline', 'repulsed Ponzi'],
    ['pdAccent', 'Gold text color', '#fff428'],
    ['pdSlashColor', 'Slash paint color', '#eb1414'],
    ['pdSofaImg', 'Replace sofa cutout', 'image', null, null, ''],
    ['pdUncleImg', 'Replace uncle cutout', 'image', null, null, ''],
    ['pdDeskImg', 'Replace desk clerk cutout', 'image', null, null, ''],
    ['pdClockImg', 'Replace pocket watch', 'image', null, null, '']
  ];

  const cache = {};
  function getBuf(key, w, h) {
    const iw = Math.max(1, Math.round(w));
    const ih = Math.max(1, Math.round(h));
    let e = cache[key];
    if (!e || e.c.width !== iw || e.c.height !== ih) {
      const c = document.createElement('canvas');
      c.width = iw; c.height = ih;
      e = { c, ctx: c.getContext('2d'), sig: '' };
      cache[key] = e;
    }
    return e;
  }

  // Single cached soft bokeh dot sprite (zero per-mote createRadialGradient!)
  function getBokehDot() {
    const e = getBuf('pd_bokeh', 64, 64);
    if (e.sig === 'ready') return e.c;
    const g = e.ctx;
    g.clearRect(0, 0, 64, 64);
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0.00, 'rgba(255, 246, 224, 0.90)');
    rg.addColorStop(0.38, 'rgba(255, 234, 194, 0.34)');
    rg.addColorStop(1.00, 'rgba(255, 210, 160, 0.00)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
    e.sig = 'ready';
    return e.c;
  }

  // Pre-cached 0.5x-resolution blurred copy of any cutout/canvas (fast smooth rack focus!)
  function getBlurredCutout(key, img, blurPx) {
    if (!ready(img)) return null;
    if (blurPx <= 0.45) return img;
    const bucket = Math.min(10, Math.max(1, Math.round(blurPx)));
    const iw = imgW(img), ih = imgH(img);
    const scale = bucket >= 4 ? 0.42 : 0.56;
    const pad = Math.round(bucket * 2.2);
    const bw = Math.max(32, Math.round(iw * scale) + pad * 2);
    const bh = Math.max(32, Math.round(ih * scale) + pad * 2);
    const cKey = `${key}_b${bucket}`;
    const e = getBuf(cKey, bw, bh);
    const sig = `${img.src || key}|${iw}x${ih}|${bucket}`;
    if (e.sig !== sig) {
      const g = e.ctx;
      g.clearRect(0, 0, bw, bh);
      if (typeof g.filter === 'string') g.filter = `blur(${(bucket * scale).toFixed(2)}px)`;
      g.drawImage(img, pad, pad, bw - pad * 2, bh - pad * 2);
      if (typeof g.filter === 'string') g.filter = 'none';
      e.sig = sig;
    }
    return { canvas: e.c, padFracX: pad / bw, padFracY: pad / bh };
  }

  // Draw cutout anchored cleanly at bottom-center with optional cached rack-focus blur
  function drawCutoutBottom(ctx, key, img, w, h, cxFrac, botFrac, hFrac, scale = 1, alpha = 1, blurPx = 0, rotRad = 0) {
    if (!ready(img) || alpha <= 0.01) return;
    const dh = h * hFrac * scale;
    const dw = dh * (imgW(img) / Math.max(1, imgH(img)));
    const blurred = getBlurredCutout(key, img, blurPx);
    ctx.save();
    setHQ(ctx);
    ctx.globalAlpha *= clamp(alpha);
    ctx.translate(w * cxFrac, h * botFrac - dh * 0.5);
    if (Math.abs(rotRad) > 0.0005) ctx.rotate(rotRad);
    if (blurred && blurred.canvas) {
      const pX = dw * blurred.padFracX;
      const pY = dh * blurred.padFracY;
      ctx.drawImage(blurred.canvas, -dw * 0.5 - pX, -dh * 0.5 - pY, dw + pX * 2, dh + pY * 2);
    } else {
      ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
    }
    ctx.restore();
  }

  // Atmospheric dark void with drifting crisp dust specks & warm bokeh motes
  function drawDustyStage(ctx, w, h, t, bgHex, parallaxX = 0) {
    const bg = ctx.createRadialGradient(w * 0.46, h * 0.42, w * 0.05, w * 0.50, h * 0.50, Math.hypot(w, h) * 0.62);
    bg.addColorStop(0.0, bgHex);
    bg.addColorStop(0.62, '#0b0403');
    bg.addColorStop(1.0, '#020101');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const bokeh = getBokehDot();
    ctx.save();
    for (let i = 0; i < 42; i++) {
      const s = i * 5.17 + 1.3;
      const isBokeh = hash(s + 31) > 0.62;
      const depth = 0.45 + hash(s + 7) * 0.95;
      const bx = (((hash(s) + t * 0.008 * depth - parallaxX * 0.16 * depth) % 1.18) + 1.18) % 1.18 - 0.09;
      const by = (((hash(s + 13) - t * 0.018 * depth) % 1.14) + 1.14) % 1.14 - 0.07;
      const tw = 0.58 + 0.42 * Math.sin(t * (1.2 + (i % 4) * 0.35) + s);
      const px = bx * w + Math.sin(t * 0.9 + s) * 6 * depth;
      const py = by * h;
      if (isBokeh) {
        const r = Math.max(4, h * (0.008 + hash(s + 19) * 0.018) * depth);
        ctx.globalAlpha = clamp((0.08 + hash(s + 23) * 0.16) * tw);
        ctx.drawImage(bokeh, px - r, py - r, r * 2, r * 2);
      } else {
        const r = Math.max(0.8, h * (0.0014 + hash(s + 29) * 0.0022));
        ctx.globalAlpha = clamp((0.35 + hash(s + 37) * 0.45) * tw);
        ctx.fillStyle = i % 5 === 0 ? '#ffe7b8' : '#f7f4ee';
        ctx.fillRect(px, py, r * 1.4, r);
      }
    }
    ctx.restore();
  }

  // Fast soft metallic gold italic serif typography (zero CPU shadowBlur!)
  function drawGoldItalicSerif(ctx, text, cx, cy, sizePx, opts = {}) {
    if (!text) return;
    const alpha = clamp(opts.alpha ?? 1);
    if (alpha <= 0.01) return;
    const scaleX = opts.scaleX ?? 0.88;
    const rotRad = (opts.rotDeg ?? 0) * Math.PI / 180;
    const align = opts.align || 'center';
    const accent = safeColor(opts.accent, '#f6d61e');
    const prog = clamp(opts.progress ?? 1);

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(cx, cy);
    if (Math.abs(rotRad) > 0.0005) ctx.rotate(rotRad);
    ctx.scale(scaleX, 1.0);
    ctx.font = `italic 600 ${sizePx.toFixed(1)}px "Georgia", "Libre Baskerville", "Times New Roman", serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';

    // Feathered L->R soft write-on clip when progress < 1
    if (prog < 0.995) {
      const m = ctx.measureText(text);
      const tw = (m.width || sizePx * 0.52 * text.length) * 1.06;
      const x0 = align === 'center' ? -tw * 0.5 : (align === 'right' ? -tw : 0);
      ctx.beginPath();
      ctx.rect(x0 - sizePx * 0.15, -sizePx * 0.9, (tw + sizePx * 0.30) * prog, sizePx * 1.8);
      ctx.clip();
    }

    // Soft offset dark shadow + subtle warm glow halo (zero shadowBlur lag!)
    const ox = Math.max(1.5, sizePx * 0.022);
    const oy = Math.max(2.0, sizePx * 0.036);
    ctx.save();
    ctx.globalAlpha *= 0.42;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.95)';
    ctx.fillText(text, ox * 1.7, oy * 1.7);
    ctx.globalAlpha *= 1.15;
    ctx.fillText(text, ox, oy);
    ctx.restore();

    const grad = ctx.createLinearGradient(0, -sizePx * 0.48, 0, sizePx * 0.46);
    grad.addColorStop(0.00, '#fff478');
    grad.addColorStop(0.32, accent);
    grad.addColorStop(0.75, '#e2b10c');
    grad.addColorStop(1.00, '#a87606');
    ctx.fillStyle = grad;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  // Cached distressed crimson paint-brush slash (matches REF 127.28 -> 128.40s jagged dry-brush texture!)
  function getRedSlashSprite(key, bw, bh, color, seed = 1) {
    const e = getBuf(`pdSlash_${key}`, bw, bh);
    const sig = `${bw}x${bh}|${color}|${seed}`;
    if (e.sig === sig) return e.c;
    const g = e.ctx;
    g.clearRect(0, 0, bw, bh);
    const col = safeColor(color, '#dc1212');
    const padX = bw * 0.04;
    const usableW = bw - padX * 2;
    const midY = bh * 0.50;
    const coreH = bh * 0.52;

    g.fillStyle = col;
    g.beginPath();
    g.moveTo(padX, midY - coreH * 0.34);
    for (let i = 0; i <= 26; i++) {
      const f = i / 26;
      const taper = 0.85 + 0.15 * Math.sin(f * Math.PI);
      const jag = (hash(seed * 19 + i * 3.1) - 0.5) * bh * 0.16;
      g.lineTo(padX + usableW * f, midY - coreH * 0.50 * taper + jag);
    }
    for (let i = 26; i >= 0; i--) {
      const f = i / 26;
      const taper = 0.82 + 0.18 * Math.sin(f * Math.PI);
      const jag = (hash(seed * 23 + i * 4.7) - 0.5) * bh * 0.18;
      g.lineTo(padX + usableW * f, midY + coreH * 0.52 * taper + jag);
    }
    g.closePath();
    g.fill();

    // Bristle drag streaks extending left & right edges
    for (let i = 0; i < 16; i++) {
      const fy = 0.18 + hash(seed * 7 + i * 2.3) * 0.64;
      const extL = hash(seed * 11 + i) * bw * 0.04;
      const extR = hash(seed * 13 + i) * bw * 0.045;
      const sh = Math.max(2, bh * (0.04 + hash(seed * 17 + i) * 0.07));
      g.fillRect(padX - extL, bh * fy - sh * 0.5, usableW + extL + extR, sh);
    }

    // Dry-brush internal distress streaks (destination-out)
    g.save();
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 34; i++) {
      const fx = hash(seed * 31 + i * 1.9);
      const fy = 0.08 + hash(seed * 37 + i * 2.7) * 0.84;
      const sw = bw * (0.02 + hash(seed * 41 + i) * 0.12);
      const sh = Math.max(1.2, bh * (0.015 + hash(seed * 43 + i) * 0.04));
      g.globalAlpha = 0.25 + hash(seed * 47 + i) * 0.65;
      g.fillRect(padX + usableW * fx, bh * fy, sw, sh);
    }
    g.restore();

    e.sig = sig;
    return e.c;
  }

  function drawRedSlash(ctx, key, cx, cy, sw, sh, rotDeg, progress, color, seed = 1, alpha = 1) {
    const prog = clamp(progress);
    if (prog <= 0.01 || alpha <= 0.01) return;
    const sp = getRedSlashSprite(key, Math.round(Math.max(64, sw)), Math.round(Math.max(24, sh)), color, seed);
    ctx.save();
    ctx.globalAlpha *= clamp(alpha);
    ctx.translate(cx, cy);
    ctx.rotate(rotDeg * Math.PI / 180);
    ctx.beginPath();
    ctx.rect(-sw * 0.52, -sh * 0.60, sw * 1.04 * prog, sh * 1.20);
    ctx.clip();
    ctx.drawImage(sp, -sw * 0.5, -sh * 0.5, sw, sh);
    ctx.restore();
  }

  // Procedural vintage brass pocket watch (swappable via pdClockImg when user provides PNG!)
  function getProceduralPocketWatch(sizePx) {
    const sz = Math.max(128, Math.round(sizePx));
    const e = getBuf('pd_proc_clock', sz, sz);
    const sig = `procClock_${sz}`;
    if (e.sig === sig) return e.c;
    const g = e.ctx;
    g.clearRect(0, 0, sz, sz);
    const cx = sz * 0.50;
    const cy = sz * 0.54;
    const r = sz * 0.40;

    // Top crown stem & bow ring
    g.save();
    g.strokeStyle = '#d4a63a';
    g.lineWidth = Math.max(4, r * 0.08);
    g.beginPath();
    g.ellipse(cx, cy - r * 1.18, r * 0.22, r * 0.16, 0, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#c8962e';
    g.fillRect(cx - r * 0.11, cy - r * 1.12, r * 0.22, r * 0.20);
    g.restore();

    // Outer antique gold-brass bezel
    const bezel = g.createRadialGradient(cx - r * 0.22, cy - r * 0.22, r * 0.72, cx, cy, r * 1.04);
    bezel.addColorStop(0.00, '#f5d976');
    bezel.addColorStop(0.45, '#b88524');
    bezel.addColorStop(0.85, '#5a3a0e');
    bezel.addColorStop(1.00, '#2a1804');
    g.fillStyle = bezel;
    g.beginPath();
    g.arc(cx, cy, r * 1.02, 0, Math.PI * 2);
    g.fill();

    // Inner bevel ring
    g.strokeStyle = '#e8c458';
    g.lineWidth = Math.max(2, r * 0.035);
    g.beginPath();
    g.arc(cx, cy, r * 0.90, 0, Math.PI * 2);
    g.stroke();

    // Warm antique ivory dial face
    const dial = g.createRadialGradient(cx - r * 0.14, cy - r * 0.18, r * 0.08, cx, cy, r * 0.88);
    dial.addColorStop(0.00, '#f4e9cb');
    dial.addColorStop(0.65, '#dfd0a4');
    dial.addColorStop(1.00, '#b59d6a');
    g.fillStyle = dial;
    g.beginPath();
    g.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
    g.fill();

    // Minute track ticks
    g.save();
    g.translate(cx, cy);
    for (let i = 0; i < 60; i++) {
      const ang = (i / 60) * Math.PI * 2;
      const major = i % 5 === 0;
      g.strokeStyle = major ? '#1e150a' : 'rgba(30,21,10,0.55)';
      g.lineWidth = major ? Math.max(2, r * 0.022) : Math.max(1, r * 0.009);
      const rIn = r * (major ? 0.73 : 0.78);
      const rOut = r * 0.84;
      g.beginPath();
      g.moveTo(Math.sin(ang) * rIn, -Math.cos(ang) * rIn);
      g.lineTo(Math.sin(ang) * rOut, -Math.cos(ang) * rOut);
      g.stroke();
    }
    // Arabic numerals matching REF (1..12)
    g.fillStyle = '#191008';
    g.font = `700 ${(r * 0.21).toFixed(1)}px "Georgia", "Times New Roman", serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let n = 1; n <= 12; n++) {
      const ang = (n / 12) * Math.PI * 2;
      const nr = r * 0.60;
      g.fillText(String(n), Math.sin(ang) * nr, -Math.cos(ang) * nr);
    }
    g.restore();

    // Subtle glass sheen arc
    const sheen = g.createLinearGradient(cx - r * 0.7, cy - r * 0.7, cx + r * 0.6, cy + r * 0.6);
    sheen.addColorStop(0.0, 'rgba(255,252,235,0.22)');
    sheen.addColorStop(0.45, 'rgba(255,252,235,0.0)');
    sheen.addColorStop(1.0, 'rgba(40,20,4,0.16)');
    g.fillStyle = sheen;
    g.beginPath();
    g.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
    g.fill();

    e.sig = sig;
    return e.c;
  }

  function drawPocketWatch(ctx, clockImg, cx, cy, sizePx, tSec, tiltRad, scale = 1, alpha = 1, blurPx = 0) {
    if (alpha <= 0.01) return;
    const isCustom = ready(clockImg);
    const base = isCustom ? clockImg : getProceduralPocketWatch(Math.min(512, Math.round(sizePx)));
    const d = sizePx * scale;
    const dw = isCustom ? d * (imgW(base) / Math.max(1, imgH(base))) : d;
    const dh = d;
    const blurred = getBlurredCutout(isCustom ? 'pd_clock_cust' : 'pd_clock_proc', base, blurPx);

    ctx.save();
    setHQ(ctx);
    ctx.globalAlpha *= clamp(alpha);
    ctx.translate(cx, cy);
    ctx.rotate(tiltRad);
    if (blurred && blurred.canvas) {
      const pX = dw * blurred.padFracX;
      const pY = dh * blurred.padFracY;
      ctx.drawImage(blurred.canvas, -dw * 0.5 - pX, -dh * 0.5 - pY, dw + pX * 2, dh + pY * 2);
    } else {
      ctx.drawImage(base, -dw * 0.5, -dh * 0.5, dw, dh);
    }

    // Live animated clock hands on procedural watch (skip if user supplies custom clock PNG)
    if (!isCustom) {
      const r = d * 0.40;
      const cyOff = d * 0.04;
      ctx.translate(0, cyOff);
      // Fast spinning minute hand conveying wasted clerk hours!
      const minAng = tSec * 3.8 + 1.1;
      const hrAng = tSec * 0.35 + 2.4;
      ctx.strokeStyle = '#180f07';
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(3, r * 0.055);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(hrAng) * r * 0.46, -Math.cos(hrAng) * r * 0.46); ctx.stroke();
      ctx.lineWidth = Math.max(2, r * 0.036);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(minAng) * r * 0.68, -Math.cos(minAng) * r * 0.68); ctx.stroke();
      ctx.fillStyle = '#c4922c';
      ctx.beginPath(); ctx.arc(0, 0, Math.max(3, r * 0.065), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Fast 0.5x-resolution directional shutter smear (~4x faster during whip-pans, silkier motion blur!)
  function drawDirectionalSmear(ctx, w, h, amtX, amtY, drawFn, bufKey = 'pdSmear') {
    const mag = Math.hypot(amtX, amtY);
    if (mag < 0.005) { drawFn(ctx); return; }
    const sw = Math.max(160, Math.round(w * 0.5));
    const sh = Math.max(90, Math.round(h * 0.5));
    const sb = getBuf(bufKey, sw, sh);
    sb.ctx.save();
    sb.ctx.setTransform(1, 0, 0, 1, 0, 0);
    sb.ctx.clearRect(0, 0, sw, sh);
    sb.ctx.scale(sw / w, sh / h);
    drawFn(sb.ctx);
    sb.ctx.restore();
    const steps = mag > 0.055 ? 5 : 3;
    ctx.save();
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) - 0.5;
      const dist = Math.abs(f) * 2;
      ctx.globalAlpha = i === Math.floor(steps / 2) ? 0.78 : (0.34 * (1 - dist * 0.42));
      ctx.drawImage(sb.c, f * amtX * w, f * amtY * h, w, h);
    }
    ctx.restore();
  }

  // Subtle curling cigar smoke wisps rising from Uncle's cigar tip
  function drawCigarSmoke(ctx, x, y, h, t, alpha = 1) {
    if (alpha <= 0.01) return;
    const bokeh = getBokehDot();
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const phase = ((t * 0.38 + i / 6) % 1);
      const sx = x + Math.sin(phase * 5.2 + i * 1.4) * h * 0.025 + phase * h * 0.02;
      const sy = y - phase * h * 0.19;
      const r = h * (0.016 + phase * 0.055);
      ctx.globalAlpha = clamp((1 - phase) * 0.22 * alpha);
      ctx.drawImage(bokeh, sx - r, sy - r, r * 2, r * 2);
    }
    ctx.restore();
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const t = clamp(time, 0, 1) * DURATION; // 0.00 .. 9.00s (REF = 126.00 + t)
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;

    const studies1 = cleanText(c.pdStudiesLine1 ?? 'His studies had been', 42);
    const studies2 = cleanText(c.pdStudiesLine2 ?? 'completely neglected', 42);
    const uncle1 = cleanText(c.pdUncleLine1 ?? 'His uncle offered him', 42);
    const uncle2 = cleanText(c.pdUncleLine2 ?? 'work as a clerk', 42);
    const repulsed = cleanText(c.pdRepulsedText ?? 'repulsed Ponzi', 42);
    const accent = safeColor(c.pdAccent, '#fff428');
    const slashCol = safeColor(c.pdSlashColor, '#eb1414');

    const sofaImg = c.pdSofaImg ? loadImage(c.pdSofaImg) : loadImage(ASSET_ROOT + 'sofa-man.webp' + ASSET_VER);
    const uncleImg = c.pdUncleImg ? loadImage(c.pdUncleImg) : loadImage(ASSET_ROOT + 'uncle-cigar.webp' + ASSET_VER);
    const deskImg = c.pdDeskImg ? loadImage(c.pdDeskImg) : loadImage(ASSET_ROOT + 'desk-clerk.webp' + ASSET_VER);
    const clockImg = c.pdClockImg ? loadImage(c.pdClockImg) : null;

    // Single unified calm camera drift (NO independent per-layer jitter -> text & props stay locked together!)
    const camDriftX = Math.sin(t * 0.65) * 0.0018;
    const camDriftY = Math.cos(t * 0.52 + 0.4) * 0.0015;

    // === Global continuous transition curves ===
    // Transition 1->2: R->L whip pushes Sofa Man left into background & pulls Uncle in from right (2.78 -> 3.30s)
    const whip12 = smoother(span(t, 2.78, 3.30));
    const whip12Vel = (t >= 2.76 && t <= 3.32) ? Math.sin(span(t, 2.78, 3.30) * Math.PI) : 0;
    // Transition 2->3: L->R pan pushes Uncle far right while Desk Clerk emerges from left-center (4.55 -> 5.15s)
    const whip23 = smoother(span(t, 4.55, 5.15));
    const whip23Vel = (t >= 4.53 && t <= 5.17) ? Math.sin(span(t, 4.55, 5.15) * Math.PI) : 0;
    // Exit whip: clockwise tilt + upward diagonal whip out (7.92 -> 8.46s)
    const exitP = easeInCubic(span(t, 7.92, 8.46));
    const exitVel = (t >= 7.90 && t <= 8.50) ? Math.sin(span(t, 7.92, 8.46) * Math.PI) : 0;

    // Background tone smoothly tracks active act (#0a0101 -> #201414 -> #1b0f0d)
    const bgHex = t < 2.95 ? '#120504' : (t < 4.90 ? '#241614' : '#1b0f0d');
    const bgParallax = whip12 * 0.9 - whip23 * 0.8 + camDriftX;

    ctx.clearRect(0, 0, w, h);
    drawDustyStage(ctx, w, h, t, bgHex, bgParallax);

    // === ACT 1: Sofa Man (tight chest-up close-up, crown locked at y=-0.02h!) + Bright Scarlet Slashes ===
    const sofaVis = t < 3.90;
    if (sofaVis) {
      const enterP = easeOutCubic(span(t, 0.00, 0.30));
      const holdZoom = pw(t, [[0.00, 0.96], [0.32, 1.02], [1.40, 1.08], [2.78, 1.16]], smoother);
      const sHFrac = 1.32;
      const sScale = holdZoom * mix(1.00, 0.68, whip12);
      // Crown-locked algebra: topY = sBot - sHFrac * sScale -> keeps hair/eyes right in rows 0-3!
      const sCx = mix(0.58, 0.505, enterP) - whip12 * 0.28 + camDriftX;
      const sBot = sHFrac * sScale - mix(0.01, 0.04, smooth(span(t, 0.32, 2.78))) + (1 - enterP) * 0.04 + camDriftY;
      const sBlur = Math.max((1 - enterP) * 4.5, whip12 * 5.2, whip12Vel * 4.0);
      const sAlpha = 1 - smooth(span(t, 3.30, 3.85));
      const sRot = mix(-0.03, 0.0, enterP) - whip12 * 0.02;

      // Red brush slash progress measured straight from REF 127.24 -> 128.28s
      const slash1P = easeOutCubic(span(t, 1.24, 1.66));
      const slash2P = easeOutCubic(span(t, 1.66, 2.22));

      drawDirectionalSmear(ctx, w, h, -whip12Vel * 0.065, 0, (g) => {
        drawCutoutBottom(g, 'pd_sofa', sofaImg, w, h, sCx, sBot, sHFrac, sScale, sAlpha * mix(1.0, 0.58, whip12), sBlur, sRot);

        // Text locked 1:1 to Sofa Man's plane (zero relative drift!)
        const txtCx = sCx;
        const txtCy = h * (0.635 + camDriftY);
        const txtSc = mix(0.98, 1.12, smoother(span(t, 0.0, 2.78))) * mix(1.00, 0.66, whip12);
        const l1P = span(t, 0.00, 0.16);
        const l2P = span(t, 0.06, 0.34);
        const txtA = sAlpha * mix(1.0, 0.80, whip12);

        drawGoldItalicSerif(g, studies1, w * txtCx, txtCy - h * 0.062 * txtSc, h * 0.114 * txtSc, {
          rotDeg: -5.7, scaleX: 0.86, accent, progress: l1P, alpha: txtA
        });
        drawGoldItalicSerif(g, studies2, w * txtCx, txtCy + h * 0.050 * txtSc, h * 0.114 * txtSc, {
          rotDeg: -5.7, scaleX: 0.86, accent, progress: l2P, alpha: txtA
        });

        // Two bold vivid scarlet distressed brush slashes covering lines 1 & 2 (REF 127.28 -> 128.40s)
        if (slash1P > 0.01) {
          drawRedSlash(g, 's1', w * txtCx - w * 0.008 * txtSc, txtCy - h * 0.064 * txtSc, w * 0.84 * txtSc, h * 0.150 * txtSc, -7.2, slash1P, slashCol, 1, txtA);
        }
        if (slash2P > 0.01) {
          drawRedSlash(g, 's2', w * txtCx + w * 0.008 * txtSc, txtCy + h * 0.048 * txtSc, w * 0.86 * txtSc, h * 0.150 * txtSc, -7.2, slash2P, slashCol, 2, txtA);
        }
      }, 'pdSmear1');

      if (capture && t < 3.00) {
        capture({ id: 'pd-sofa-man', label: 'Sofa Man', x: w * sCx, y: h * 0.52, width: w * 0.72, height: h * 0.86, visible: true });
        if (slash1P > 0.05) {
          capture({ id: 'pd-red-slash', label: 'Red Strike-Through', x: w * 0.505, y: h * 0.65, width: w * 0.62, height: h * 0.24, visible: true });
        } else {
          capture({ id: 'pd-studies-text', label: 'Studies Text', x: w * 0.505, y: h * 0.65, width: w * 0.60, height: h * 0.24, visible: true });
        }
      }
    }

    // === ACT 2: Bearded Uncle (tight chest-up close-up, crown locked!) + Left-aligned Clerk Offer Text ===
    const uncleVis = t >= 2.75 && t < 5.75;
    if (uncleVis) {
      const uZoomP = smoother(span(t, 3.65, 4.15));
      const uHFrac = 1.38;
      const uZoom = pw(t, [[2.80, 0.94], [3.65, 1.00], [4.15, 1.18], [4.55, 1.20]], smoother);
      const uCx = mix(1.24, 0.700, whip12) - uZoomP * 0.055 + whip23 * 0.72 + camDriftX;
      // Crown-locked algebra: keeps Uncle's glasses, beard & cigar HUGE matching REF!
      const uBot = uHFrac * uZoom - mix(-0.02, 0.04, uZoomP) + camDriftY;
      const uBlur = Math.max(whip12Vel * 3.8, whip23 * 6.5);
      const uAlpha = 1 - smooth(span(t, 4.88, 5.50));
      const uTxtA = 1 - smooth(span(t, 4.65, 5.05));

      drawDirectionalSmear(ctx, w, h, -whip12Vel * 0.07 + whip23Vel * 0.09, 0, (g) => {
        drawCutoutBottom(g, 'pd_uncle', uncleImg, w, h, uCx, uBot, uHFrac, uZoom, uAlpha, uBlur, 0);
        // Subtle rising cigar smoke
        if (uBlur < 3.5 && uAlpha > 0.2) {
          drawCigarSmoke(g, w * (uCx + 0.08 * uZoom), h * (uBot - uHFrac * 0.68 * uZoom), h * uZoom, t, uAlpha);
        }
        // "His uncle offered him / work as a clerk" locked cleanly at cx~0.38w matching REF!
        if (t >= 3.16 && uTxtA > 0.01) {
          const ul1P = span(t, 3.16, 3.82);
          const ul2P = span(t, 3.70, 4.16);
          const tx = w * (uCx - mix(0.22, 0.265, uZoomP));
          const ty = h * (mix(0.515, 0.618, uZoomP) + camDriftY);
          const tSc = mix(0.88, 1.08, uZoomP);
          drawGoldItalicSerif(g, uncle1, tx, ty - h * 0.052 * tSc, h * 0.098 * tSc, {
            rotDeg: -4.2, scaleX: 0.86, accent, progress: ul1P, alpha: uTxtA
          });
          if (ul2P > 0.01) {
            drawGoldItalicSerif(g, uncle2, tx, ty + h * 0.048 * tSc, h * 0.098 * tSc, {
              rotDeg: -4.2, scaleX: 0.86, accent, progress: ul2P, alpha: uTxtA
            });
          }
        }
      }, 'pdSmear2');

      if (capture && t >= 3.10 && t < 4.75) {
        capture({ id: 'pd-uncle', label: 'Uncle with Cigar', x: w * uCx, y: h * 0.52, width: w * 0.44, height: h * 0.88, visible: true });
        if (t >= 3.30) {
          capture({ id: 'pd-uncle-text', label: 'Clerk Offer Text', x: w * 0.40, y: h * 0.62, width: w * 0.56, height: h * 0.24, visible: true });
        }
      }
    }

    // === ACT 3: Legless Tabletop Screaming Clerk + Giant Brass Pocket Watch + "repulsed Ponzi" + Exit Whip ===
    if (t >= 4.82) {
      const dEnter = smoother(span(t, 4.82, 5.55));
      const dZoomP = smoother(span(t, 6.80, 7.35));
      const dPush = pw(t, [[4.82, 0.86], [5.55, 0.98], [6.65, 1.02], [7.35, 1.24], [7.92, 1.26]], smoother);
      const dBlur = pw(t, [[4.82, 6.4], [5.25, 3.2], [5.78, 0.0], [7.92, 0.0]], smooth);
      const cPop = easeOutQuart(span(t, 5.66, 6.12));
      const cBlur = pw(t, [[5.66, 6.0], [5.95, 1.4], [6.15, 0.0]], smooth);
      const repP = smoother(span(t, 6.72, 7.22));

      // Unified desk camera transform (clock, clerk, stacks, and text ALL move smoothly together!)
      const exitTiltDeg = 7.5 * exitP;
      const exitDy = -h * 0.96 * exitP;
      const exitDx = -w * 0.03 * exitP;

      drawDirectionalSmear(ctx, w, h, -exitVel * 0.03, -exitVel * 0.14, (g) => {
        g.save();
        g.translate(w * (0.50 + camDriftX) + exitDx, h * (0.50 + camDriftY) + exitDy);
        if (Math.abs(exitTiltDeg) > 0.05) g.rotate(exitTiltDeg * Math.PI / 180);
        g.scale(dPush, dPush);
        g.translate(-w * 0.50, -h * 0.50);

        // 1. Giant Vintage Pocket Watch tucked neatly behind clerk's right arm/paper stacks
        if (t >= 5.64) {
          const clkCx = w * (0.785 - dZoomP * 0.02);
          const clkCy = h * (0.505 + (1 - cPop) * 0.07);
          const clkSize = h * 0.82 * mix(0.42, 1.00, cPop);
          drawPocketWatch(g, clockImg, clkCx, clkCy, clkSize, t - 5.64, 0.18, 1.0, cPop, cBlur);
        }

        // 2. Legless Tabletop Screaming Clerk scaled flush to LEFT border (col 0) matching REF 133.40s!
        const dCx = mix(0.32, 0.375, dEnter) + dZoomP * 0.015;
        const dBot = mix(1.06, 1.05, dEnter) + dZoomP * 0.06;
        drawCutoutBottom(g, 'pd_desk', deskImg, w, h, dCx, dBot, 1.06, 1.0, smooth(span(t, 4.82, 5.05)), dBlur, 0);

        // 3. "repulsed Ponzi" rigidly locked to desk plane — nearly level (-1.6deg), pure yellow, y=0.445h!
        if (repP > 0.01) {
          const rx = w * 0.455;
          const ry = h * 0.445;
          drawGoldItalicSerif(g, repulsed, rx, ry, h * 0.132, {
            rotDeg: -1.6, scaleX: 0.88, accent, progress: repP, alpha: 1.0
          });
        }
        g.restore();
      }, 'pdSmear3');

      if (capture && t >= 5.10 && t < 8.15) {
        capture({ id: 'pd-desk-clerk', label: 'Desk Clerk', x: w * 0.38, y: h * 0.56, width: w * 0.62, height: h * 0.86, visible: true });
        if (t >= 5.75) {
          capture({ id: 'pd-pocket-watch', label: 'Brass Pocket Watch', x: w * 0.80, y: h * 0.50, width: w * 0.38, height: h * 0.72, visible: true });
        }
        if (repP > 0.10) {
          capture({ id: 'pd-repulsed-text', label: 'Repulsed Ponzi Text', x: w * 0.49, y: h * 0.49, width: w * 0.56, height: h * 0.18, visible: true });
        }
      }
    }

    // Soft moody edge vignette
    const vig = ctx.createRadialGradient(w * 0.50, h * 0.48, w * 0.26, w * 0.50, h * 0.50, Math.hypot(w, h) * 0.62);
    vig.addColorStop(0.0, 'rgba(0,0,0,0)');
    vig.addColorStop(1.0, 'rgba(0,0,0,0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  window.PonziDeskCollapse = { id: 'ponzi-desk-collapse', duration: DURATION, fields, draw };
})();
