(() => {
  const ASSET_ROOT = '/assets/ponzi-zoom-punch/';
  const ASSET_VER = '?v=1';
  const DURATION = 22.8;

  const clamp = (n, lo = 0, hi = 1) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeOutExpo = t => { const x = clamp(t); return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x); };
  const easeOutBackSoft = (t, s = 1.15) => {
    const x = clamp(t) - 1;
    return 1 + (s + 1) * x * x * x + s * x * x; // crisp ~4% settle overshoot, zero cartoon wobble
  };
  const easeInOutExpo = t => {
    const x = clamp(t);
    if (x === 0) return 0; if (x === 1) return 1;
    return x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2;
  };
  const cleanText = (v, max = 48) => Array.from(String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, '')).slice(0, max).join('');
  const safeColor = (v, fb) => (typeof v === 'string' && v.trim() && v.length <= 36) ? v.trim() : fb;
  const ready = im => !!(im && im.complete && im.naturalWidth > 0 && im.naturalHeight > 0);
  const setHQ = ctx => { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; };
  const typeOn = (str, p) => {
    const arr = Array.from(String(str));
    return arr.slice(0, Math.round(arr.length * clamp(p))).join('');
  };

  const pw = (t, keys, ease = smooth) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) return mix(keys[i - 1][1], keys[i][1], ease(span(t, keys[i - 1][0], keys[i][0])));
    }
    return keys[keys.length - 1][1];
  };

  const fields = [
    ['pzName', 'Opening name', 'Charles Ponzi'],
    ['pzDate', 'Opening date', 'March 3rd, 1882'],
    ['pzAccent', 'Gold accent color', '#f4d324'],
    ['pzTeenWord', 'Finale slam word', 'TEENAGER'],
    ['pzHeroImg', 'Replace opening cutout', 'image', null, null, ''],
    ['pzWallImg', 'Replace library wall', 'image', null, null, ''],
    ['pzArchImg', 'Replace stone archway', 'image', null, null, '']
  ];

  const cache = {};
  function getBuf(key, w, h) {
    const iw = Math.max(1, Math.round(w));
    const ih = Math.max(1, Math.round(h));
    let entry = cache[key];
    if (!entry || entry.c.width !== iw || entry.c.height !== ih) {
      const c = document.createElement('canvas');
      c.width = iw; c.height = ih;
      entry = { c, ctx: c.getContext('2d'), sig: '' };
      cache[key] = entry;
    }
    return entry;
  }

  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); };

  // Cached 128x128 metallic micro-grain pattern for burnished gold serif text (A-Z / a-z / 0-9 / punct)
  function ensureTextGrain() {
    const sz = 128;
    const entry = getBuf('textGrain', sz, sz);
    if (entry.sig === 'ready') return entry.c;
    const g = entry.ctx;
    const img = g.createImageData(sz, sz);
    const d = img.data;
    let seed = 88421;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < d.length; i += 4) {
      const v = rand() > 0.5 ? 255 : 18;
      d[i] = v; d[i + 1] = Math.round(v * 0.94); d[i + 2] = Math.round(v * 0.72);
      d[i + 3] = Math.round(rand() * 34);
    }
    g.putImageData(img, 0, 0);
    // Subtle horizontal brushed-gold lines
    for (let y = 0; y < sz; y += 3) {
      g.fillStyle = rand() > 0.5 ? 'rgba(255,250,200,0.08)' : 'rgba(110,68,8,0.08)';
      g.fillRect(0, y, sz, 1);
    }
    entry.sig = 'ready';
    return entry.c;
  }

  function parseHex(hex, fb = [244, 211, 36]) {
    if (typeof hex !== 'string') return fb;
    const m = hex.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!m) return fb;
    const s = m[1].length === 3 ? m[1].split('').map(c => c + c).join('') : m[1];
    return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
  }
  const rgbStr = (r, g, b, a = 1) => a >= 1
    ? `rgb(${Math.round(clamp(r, 0, 255))},${Math.round(clamp(g, 0, 255))},${Math.round(clamp(b, 0, 255))})`
    : `rgba(${Math.round(clamp(r, 0, 255))},${Math.round(clamp(g, 0, 255))},${Math.round(clamp(b, 0, 255))},${clamp(a, 0, 1).toFixed(3)})`;

  function drawCover(ctx, img, w, h, scale = 1, dx = 0, dy = 0, blurPx = 0, brightness = 1) {
    if (!ready(img)) return;
    const canFilter = typeof ctx.filter === 'string';
    const imgAsp = img.naturalWidth / Math.max(1, img.naturalHeight);
    const cvAsp = w / Math.max(1, h);
    let dw, dh;
    if (imgAsp > cvAsp) { dh = h * scale; dw = dh * imgAsp; }
    else { dw = w * scale; dh = dw / imgAsp; }
    ctx.save();
    setHQ(ctx);
    if (canFilter && (blurPx > 0.2 || Math.abs(brightness - 1) > 0.02)) {
      ctx.filter = `blur(${blurPx.toFixed(1)}px) brightness(${brightness.toFixed(2)})`;
    }
    ctx.drawImage(img, (w - dw) * 0.5 + dx, (h - dh) * 0.5 + dy, dw, dh);
    if (canFilter) ctx.filter = 'none';
    ctx.restore();
  }

  function getWallPlate(wallImg, w, h, variant) {
    const key = `wall_${variant}`;
    const sig = `${w}x${h}|${ready(wallImg) ? wallImg.src : 'none'}|${variant}|v5`;
    const entry = getBuf(key, w, h);
    if (entry.sig === sig) return entry.c;
    const g = entry.ctx;
    g.clearRect(0, 0, w, h);
    const isBright = variant === 'bright';
    g.fillStyle = isBright ? '#dcd6cc' : '#9e958a';
    g.fillRect(0, 0, w, h);
    if (ready(wallImg)) {
      drawCover(g, wallImg, w, h, isBright ? 1.14 : 1.08, 0, isBright ? h * 0.14 : h * 0.10, isBright ? 14 : 11, isBright ? 1.18 : 0.82);
    }
    const frames = isBright
      ? [[0.14, 0.24, 0.20, 0.28], [0.43, 0.25, 0.18, 0.26], [0.71, 0.27, 0.17, 0.25]]
      : [[0.16, 0.18, 0.17, 0.23], [0.44, 0.18, 0.18, 0.23], [0.73, 0.20, 0.18, 0.22]];
    g.save();
    const canFilter = typeof g.filter === 'string';
    if (canFilter) g.filter = isBright ? 'blur(12px)' : 'blur(10px)';
    for (const [fx, fy, fw, fh] of frames) {
      g.fillStyle = isBright ? 'rgba(78,58,42,0.28)' : 'rgba(20,14,12,0.46)';
      g.fillRect((fx - fw * 0.5) * w, (fy - fh * 0.5) * h, fw * w, fh * h);
      g.strokeStyle = isBright ? 'rgba(145,108,58,0.36)' : 'rgba(42,30,22,0.48)';
      g.lineWidth = Math.max(3, h * 0.012);
      g.strokeRect((fx - fw * 0.5) * w, (fy - fh * 0.5) * h, fw * w, fh * h);
    }
    if (canFilter) g.filter = 'none';
    g.restore();

    const rg = g.createLinearGradient(w * (isBright ? 0.85 : 0.88), 0, w, 0);
    rg.addColorStop(0, 'rgba(18,10,8,0)');
    rg.addColorStop(0.55, isBright ? 'rgba(28,18,14,0.28)' : 'rgba(18,10,8,0.56)');
    rg.addColorStop(1, isBright ? 'rgba(24,14,10,0.48)' : 'rgba(10,4,4,0.88)');
    g.fillStyle = rg;
    g.fillRect(w * 0.84, 0, w * 0.16, h);

    entry.sig = sig;
    return entry.c;
  }

  function getCrimsonArch(archImg, w, h) {
    const sig = `${w}x${h}|${ready(archImg) ? archImg.src : 'none'}|v5`;
    const entry = getBuf('crimsonArch', w, h);
    if (entry.sig === sig) return entry.c;
    const g = entry.ctx;
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#140101';
    g.fillRect(0, 0, w, h);
    if (ready(archImg)) drawCover(g, archImg, w, h, 1.04, 0, 0, 1.1, 0.92);
    g.save();
    g.globalCompositeOperation = 'multiply';
    const mg = g.createRadialGradient(w * 0.50, h * 0.36, w * 0.04, w * 0.50, h * 0.45, Math.hypot(w, h) * 0.62);
    mg.addColorStop(0.0, '#e81410');
    mg.addColorStop(0.42, '#a80606');
    mg.addColorStop(0.85, '#360202');
    mg.addColorStop(1.0, '#0d0101');
    g.fillStyle = mg;
    g.fillRect(0, 0, w, h);
    g.restore();

    const bg = g.createRadialGradient(w * 0.50, h * 0.30, w * 0.01, w * 0.50, h * 0.34, h * 0.52);
    bg.addColorStop(0.0, 'rgba(220, 18, 10, 0.32)');
    bg.addColorStop(0.55, 'rgba(155, 10, 8, 0.14)');
    bg.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    entry.sig = sig;
    return entry.c;
  }

  function drawMoodyCrimsonStage(ctx, w, h, sec, warmIntensity = 1.0, extraFire = false) {
    const bg = ctx.createRadialGradient(w * 0.48, h * 0.50, w * 0.04, w * 0.50, h * 0.50, Math.hypot(w, h) * 0.62);
    bg.addColorStop(0.0, `rgba(${Math.round(44 * warmIntensity)}, 10, 8, 1)`);
    bg.addColorStop(0.55, '#120404');
    bg.addColorStop(1.0, '#040101');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const blobs = [
      [0.18, 0.25, 0.24, 'rgba(175,38,16,0.13)'],
      [0.82, 0.72, 0.28, 'rgba(215,68,16,0.16)'],
      [0.12, 0.78, 0.22, 'rgba(195,52,14,0.12)'],
      [0.65, 0.28, 0.22, 'rgba(130,22,16,0.12)']
    ];
    if (extraFire) {
      blobs.push([0.82, 0.74, 0.34, 'rgba(235,92,16,0.26)']);
      blobs.push([0.64, 0.85, 0.28, 'rgba(220,76,14,0.22)']);
    }
    for (let i = 0; i < blobs.length; i++) {
      const [bx, by, br, col] = blobs[i];
      const px = (bx + Math.sin(sec * 0.35 + i * 2.1) * 0.03) * w;
      const py = (by + Math.cos(sec * 0.28 + i * 1.4) * 0.03) * h;
      const rg = ctx.createRadialGradient(px, py, 2, px, py, br * h);
      rg.addColorStop(0, col);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  function drawDustMotes(ctx, w, h, sec, count, warm = true) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < count; i++) {
      const seed = i * 3.71 + 1.1;
      const x = ((hash(seed) * 1.1 - 0.05) * w + Math.sin(sec * 0.6 + seed) * 26 + w) % w;
      const y = ((hash(seed + 19.3) * h) - sec * (10 + (i % 4) * 7) + h * 10) % h;
      const r = Math.max(0.9, (0.0018 + hash(seed + 7.7) * 0.0038) * h);
      const a = 0.25 + 0.55 * Math.pow(Math.sin(sec * (1.2 + (i % 3) * 0.5) + seed) * 0.5 + 0.5, 2);
      ctx.fillStyle = warm ? `rgba(255,212,130,${(a * 0.62).toFixed(3)})` : `rgba(255,244,238,${(a * 0.40).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawFireStreaks(ctx, w, h, sec, alpha, layer = 'back') {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = clamp(alpha);
    if (layer === 'back') {
      const haze = ctx.createLinearGradient(0, h, 0, h * 0.68);
      haze.addColorStop(0.0, 'rgba(220,85,12,0.22)');
      haze.addColorStop(1.0, 'rgba(220,85,12,0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, h * 0.68, w, h * 0.32);
    }
    const count = layer === 'back' ? 42 : 7;
    for (let i = 0; i < count; i++) {
      const s = i * 5.13 + (layer === 'back' ? 0.7 : 91.3);
      const baseX = ((hash(s) * 1.3 - 0.15) * w + sec * (90 + hash(s + 2) * 130)) % (w * 1.25) - w * 0.12;
      const baseY = h * (layer === 'back' ? (0.70 + hash(s + 9) * 0.28) : (0.85 + hash(s + 9) * 0.14));
      const len = w * (0.045 + hash(s + 4) * 0.15);
      const th = Math.max(1.2, h * (0.002 + hash(s + 13) * 0.0045));
      const ang = -(0.06 + hash(s + 17) * 0.15);
      ctx.save();
      ctx.translate(baseX, baseY);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgba(255,92,14,0.45)';
      ctx.beginPath(); ctx.ellipse(len * 0.5, 0, len * 0.52, th * 1.45, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,244,170,0.92)';
      ctx.beginPath(); ctx.ellipse(len * 0.55, 0, len * 0.36, th * 0.58, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawLeftFireFlicker(ctx, w, h, sec, alpha, fgWrap = false) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = clamp(alpha);
    const tongues = fgWrap ? 3 : 5;
    for (let i = 0; i < tongues; i++) {
      const flick = 0.72 + 0.28 * Math.sin(sec * (10.5 + i * 2.3) + i * 1.9);
      const cx = w * (fgWrap ? 0.06 : 0.02 + (i % 2) * 0.04);
      const cy = h * (0.18 + (i / tongues) * 0.68);
      const rad = w * (fgWrap ? 0.14 : 0.20) * flick;
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
      g.addColorStop(0.0, fgWrap ? 'rgba(255,152,24,0.30)' : 'rgba(255,172,30,0.58)');
      g.addColorStop(0.45, fgWrap ? 'rgba(220,76,12,0.14)' : 'rgba(220,76,8,0.32)');
      g.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w * 0.32, h);
    }
    ctx.restore();
  }

  function drawPipeSmokePlume(ctx, originX, originY, w, h, sec, progress) {
    if (progress <= 0.01) return;
    const canFilter = typeof ctx.filter === 'string';
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    if (canFilter) ctx.filter = `blur(${Math.max(4, h * 0.012).toFixed(1)}px)`;
    for (let i = 0; i < 12; i++) {
      const phase = ((sec * 0.65 + i / 12) % 1.0);
      const sx = originX + phase * w * 0.11 + Math.sin(phase * 5.2 + i) * w * 0.016;
      const sy = originY - phase * h * 0.18;
      const r = h * (0.025 + phase * 0.095);
      const a = progress * Math.sin(phase * Math.PI) * 0.20;
      if (a <= 0.005) continue;
      const sg = ctx.createRadialGradient(sx, sy, 1, sx, sy, r);
      sg.addColorStop(0.0, `rgba(222,228,236,${a.toFixed(3)})`);
      sg.addColorStop(1.0, 'rgba(200,210,224,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
    }
    if (canFilter) ctx.filter = 'none';
    ctx.restore();
  }

  function drawRadialZoomBlur(ctx, srcCanvas, w, h, zoomAmt, panBlurX = 0) {
    ctx.drawImage(srcCanvas, 0, 0, w, h);
    if (zoomAmt <= 0.005 && Math.abs(panBlurX) <= 0.004) return;
    const samples = 8;
    ctx.save();
    for (let i = 1; i <= samples; i++) {
      const f = i / samples;
      const sc = 1.0 + f * zoomAmt * 0.16;
      const dx = f * panBlurX * w * 0.11;
      ctx.globalAlpha = clamp((Math.max(zoomAmt, Math.abs(panBlurX)) * 0.34) / i, 0, 0.26);
      ctx.drawImage(srcCanvas, (w - w * sc) * 0.5 + dx, (h - h * sc) * 0.5, w * sc, h * sc);
    }
    ctx.restore();
  }

  function drawBrushHighlight(ctx, x, y, width, height, color, progress, seed = 1) {
    if (progress <= 0.01) return;
    const drawW = width * clamp(progress);
    const strokePass = (yOff, alpha) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      if (alpha >= 0.9) { ctx.shadowColor = 'rgba(244,232,18,0.32)'; ctx.shadowBlur = 7; }
      ctx.beginPath();
      ctx.moveTo(x, y + yOff + height * 0.16);
      for (let i = 0; i <= 14; i++) {
        const px = x + (i / 14) * drawW;
        ctx.lineTo(px, y + yOff + Math.sin(i * 2.1 + seed) * height * 0.12);
      }
      for (let i = 14; i >= 0; i--) {
        const px = x + (i / 14) * drawW;
        ctx.lineTo(px, y + yOff + height + Math.cos(i * 1.9 + seed * 2) * height * 0.14);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    strokePass(0, 0.95);
    strokePass(2.5, 0.42);
  }

  // Burnished metallic gold serif renderer (works for ANY A-Z / a-z / 0-9 / punctuation!)
  // Uses exact pixel-sampled vertical gold->amber gradient + micro-grain texture + dark umber grounding shadow (NO neon halo!)
  function drawBurnishedGoldSerif(ctx, text, x, y, size, align = 'left', alpha = 1, opts = {}) {
    if (alpha <= 0.01 || !text) return;
    const scaleX = opts.scaleX ?? 0.90;
    const weight = opts.weight ?? 700;
    const italic = opts.italic ? 'italic ' : '';
    const customAccent = opts.accent || '#f4d324';
    const isDefaultGold = customAccent.toLowerCase() === '#f4d324';
    const [ar, ag, ab] = parseHex(customAccent, [244, 211, 36]);

    ctx.save();
    ctx.font = `${italic}${weight} ${size.toFixed(1)}px "Playfair Display", "Libre Baskerville", "Georgia", "Times New Roman", serif`;
    const met = ctx.measureText(text);
    const estW = Math.max(size * 0.8, (met.width || size * 0.55 * text.length) * scaleX);
    const pad = Math.ceil(size * 0.35);
    const bw = Math.ceil(estW + pad * 2);
    const bh = Math.ceil(size * 1.55);

    const sb = getBuf('goldSerifScratch', bw, bh);
    const sctx = sb.ctx;
    sctx.clearRect(0, 0, bw, bh);
    sctx.save();
    const ox = align === 'center' ? bw * 0.5 : (align === 'right' ? bw - pad : pad);
    sctx.translate(ox, bh * 0.5);
    sctx.scale(scaleX, 1.0);
    sctx.font = `${italic}${weight} ${size.toFixed(1)}px "Playfair Display", "Libre Baskerville", "Georgia", "Times New Roman", serif`;
    sctx.textAlign = align;
    sctx.textBaseline = 'middle';

    // Exact pixel-sampled vertical gold-to-amber gradient in em-relative local coords
    const yTop = -size * 0.48, yBot = size * 0.40;
    const grad = sctx.createLinearGradient(0, yTop, 0, yBot);
    if (isDefaultGold) {
      grad.addColorStop(0.00, '#f8d622');
      grad.addColorStop(0.24, '#ffe41c');
      grad.addColorStop(0.50, '#ffec1c');
      grad.addColorStop(0.78, '#f6d20c');
      grad.addColorStop(1.00, '#e2a906');
    } else {
      grad.addColorStop(0.00, rgbStr(ar * 0.98, ag * 0.96, ab * 0.85));
      grad.addColorStop(0.48, rgbStr(Math.min(255, ar + 14), Math.min(255, ag + 20), Math.min(255, ab + 12)));
      grad.addColorStop(1.00, rgbStr(ar * 0.85, ag * 0.72, ab * 0.25));
    }
    sctx.fillStyle = grad;
    sctx.fillText(text, 0, 0);

    // Subtle metallic grain texture strictly masked inside glyphs
    sctx.globalCompositeOperation = 'source-atop';
    const gp = sctx.createPattern(ensureTextGrain(), 'repeat');
    if (gp) {
      sctx.globalAlpha = 0.24;
      sctx.fillStyle = gp;
      sctx.fillRect(-bw, -bh, bw * 2, bh * 2);
    }
    // Delicate upper cap rim highlight
    const rim = sctx.createLinearGradient(0, yTop, 0, yTop + size * 0.28);
    rim.addColorStop(0.0, 'rgba(255,252,210,0.28)');
    rim.addColorStop(1.0, 'rgba(255,252,210,0)');
    sctx.globalAlpha = 1.0;
    sctx.fillStyle = rim;
    sctx.fillRect(-bw, -bh, bw * 2, bh * 2);
    sctx.restore();

    // Composite onto main stage with TWO-LAYER DARK UMBER GROUNDING SHADOW (no cheap neon halo!)
    const dx = x - ox;
    const dy = y - bh * 0.5;
    ctx.globalAlpha = clamp(alpha);
    if (opts.ambientGlow) {
      ctx.shadowColor = opts.ambientGlow;
      ctx.shadowBlur = Math.min(40, size * 0.26);
      ctx.drawImage(sb.c, dx, dy);
    } else {
      ctx.shadowColor = 'rgba(18, 6, 2, 0.78)';
      ctx.shadowBlur = Math.min(20, size * 0.22);
      ctx.shadowOffsetY = size * 0.045;
      ctx.drawImage(sb.c, dx, dy);
      ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
      ctx.shadowBlur = Math.max(2, size * 0.04);
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = Math.max(1.5, size * 0.025);
      ctx.drawImage(sb.c, dx, dy);
    }
    ctx.restore();
  }

  // Crisp editorial warm-white serif renderer with subtle vertical shading & dark grounding shadow
  function drawCrispWhiteSerif(ctx, text, x, y, size, align = 'left', alpha = 1, opts = {}) {
    if (alpha <= 0.01 || !text) return;
    const scaleX = opts.scaleX ?? 0.90;
    const weight = opts.weight ?? 700;
    const italic = opts.italic ? 'italic ' : '';
    ctx.save();
    ctx.globalAlpha = clamp(alpha);
    ctx.translate(x, y);
    ctx.scale(scaleX, 1.0);
    ctx.font = `${italic}${weight} ${size.toFixed(1)}px "Playfair Display", "Libre Baskerville", "Georgia", "Times New Roman", serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';

    const wg = ctx.createLinearGradient(0, -size * 0.45, 0, size * 0.40);
    wg.addColorStop(0.00, '#fffffb');
    wg.addColorStop(0.50, '#fffff9');
    wg.addColorStop(1.00, '#f4f2ec');

    // Soft dark ambient readability shadow
    ctx.shadowColor = 'rgba(8, 3, 2, 0.80)';
    ctx.shadowBlur = Math.min(20, size * 0.20);
    ctx.shadowOffsetY = size * 0.04;
    ctx.fillStyle = wg;
    ctx.fillText(text, 0, 0);
    // Tight contact edge
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = Math.max(2, size * 0.04);
    ctx.shadowOffsetY = 2;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  // True vertical feathered top->bottom reveal mask with subtle micro-bounce settle (matches 25fps strip!)
  function drawVerticalRevealText(ctx, drawFn, w, lineY, fontSize, p, opts = {}) {
    const prog = clamp(p);
    if (prog <= 0.005) return;
    if (prog >= 0.999) { drawFn(ctx, 0); return; }

    const featherFrac = opts.feather ?? 0.28;
    const lift = opts.lift ?? 0.32;
    const yOffset = (1 - easeOutBackSoft(prog, opts.overshoot ?? 1.15)) * fontSize * lift;

    const bandH = Math.ceil(fontSize * 2.1);
    const topY = Math.floor(lineY - bandH * 0.55);
    const buf = getBuf('vRevealMask', w, bandH);
    const g = buf.ctx;
    g.clearRect(0, 0, w, bandH);
    g.save();
    g.translate(0, -topY);
    drawFn(g, yOffset);
    g.restore();

    const revealY = bandH * mix(0.26, 1.04, smooth(prog));
    const fPx = Math.max(5, fontSize * featherFrac);
    const maskGrad = g.createLinearGradient(0, revealY - fPx, 0, revealY);
    maskGrad.addColorStop(0, 'rgba(255,255,255,1)');
    maskGrad.addColorStop(1, 'rgba(255,255,255,0)');
    g.save();
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = maskGrad;
    g.fillRect(0, 0, w, bandH);
    g.restore();
    ctx.drawImage(buf.c, 0, topY);
  }

  // True trimPath animated hollow neon chartreuse-yellow triangle Δ (BL -> left leg + bottom bar -> close!)
  function drawNeonTriangleTrim(ctx, cx, cy, h, trimP, glowScale = 1) {
    if (trimP <= 0.005) return;
    const bl = [-h * 0.230, h * 0.185];
    const top = [0, -h * 0.210];
    const br = [h * 0.230, h * 0.185];
    const legLen = Math.hypot(top[0] - bl[0], top[1] - bl[1]);
    const baseLen = br[0] - bl[0];
    const d = clamp(trimP) * (legLen + baseLen * 0.5);
    const midR = [(top[0] + br[0]) * 0.5, (top[1] + br[1]) * 0.5];

    const traceHalf = (pts, dist) => {
      ctx.moveTo(pts[0][0], pts[0][1]);
      let rem = dist;
      for (let i = 1; i < pts.length && rem > 0; i++) {
        const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1];
        const seg = Math.hypot(dx, dy);
        if (rem >= seg) { ctx.lineTo(pts[i][0], pts[i][1]); rem -= seg; }
        else { const f = rem / seg; ctx.lineTo(pts[i - 1][0] + dx * f, pts[i - 1][1] + dy * f); rem = 0; }
      }
    };
    const buildPath = () => {
      ctx.beginPath();
      if (trimP >= 0.995) {
        ctx.moveTo(top[0], top[1]); ctx.lineTo(br[0], br[1]); ctx.lineTo(bl[0], bl[1]); ctx.closePath();
      } else {
        // Phase 1 (0 -> 0.65): sharp ∠ corner drawn from BL up left leg to TOP and right along base to BR
        const legP = clamp(trimP / 0.65);
        ctx.moveTo(bl[0], bl[1]);
        ctx.lineTo(mix(bl[0], top[0], legP), mix(bl[1], top[1], legP));
        ctx.moveTo(bl[0], bl[1]);
        ctx.lineTo(mix(bl[0], br[0], legP), mix(bl[1], br[1], legP));
        // Phase 2 (0.65 -> 1.00): close right leg symmetrically from TOP and BR meeting at midR
        if (trimP > 0.65) {
          const closeP = clamp((trimP - 0.65) / 0.35);
          ctx.moveTo(top[0], top[1]);
          ctx.lineTo(mix(top[0], midR[0], closeP), mix(top[1], midR[1], closeP));
          ctx.moveTo(br[0], br[1]);
          ctx.lineTo(mix(br[0], midR[0], closeP), mix(br[1], midR[1], closeP));
        }
      }
    };

    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineJoin = 'miter';
    ctx.miterLimit = 6;
    ctx.lineCap = 'butt';
    const sg = ctx.createLinearGradient(0, -h * 0.21, 0, h * 0.19);
    sg.addColorStop(0.0, '#f8ff24');
    sg.addColorStop(1.0, '#e8e418');
    // Outer neon chartreuse bloom
    ctx.strokeStyle = sg;
    ctx.shadowColor = 'rgba(255, 240, 20, 0.68)';
    ctx.shadowBlur = Math.min(44, h * 0.055) * glowScale;
    ctx.lineWidth = Math.max(8, h * 0.036);
    buildPath(); ctx.stroke();
    // Hot inner neon core
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(251, 255, 94, 0.72)';
    ctx.lineWidth = Math.max(3, h * 0.015);
    buildPath(); ctx.stroke();
    ctx.restore();
  }

  function drawGoldScript(ctx, text, x, y, size, color, align = 'left', alpha = 1, opts = {}) {
    if (alpha <= 0.01 || !text) return;
    const scaleX = opts.scaleX ?? 0.90;
    const shadowCol = opts.shadowColor ?? 'rgba(20, 10, 4, 0.65)';
    const shadowBlur = opts.shadowBlur ?? Math.min(18, size * 0.22);
    ctx.save();
    ctx.globalAlpha = clamp(alpha);
    ctx.translate(x, y);
    ctx.scale(scaleX, 1.0);
    ctx.font = `italic 700 ${size.toFixed(1)}px "Brush Script MT", "Snell Roundhand", "Apple Chancery", "Segoe Script", cursive`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    const gg = ctx.createLinearGradient(0, -size * 0.45, 0, size * 0.40);
    gg.addColorStop(0.0, color);
    gg.addColorStop(0.5, '#f6e719');
    gg.addColorStop(1.0, '#d8a60a');
    ctx.shadowColor = shadowCol;
    ctx.shadowBlur = shadowBlur;
    ctx.shadowOffsetY = Math.max(2, size * 0.035);
    ctx.fillStyle = gg;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  function drawWhiteScript(ctx, text, x, y, size, align = 'left', alpha = 1, scaleX = 0.90) {
    if (alpha <= 0.01 || !text) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha);
    ctx.translate(x, y);
    ctx.scale(scaleX, 1.0);
    ctx.font = `italic 700 ${size.toFixed(1)}px "Brush Script MT", "Snell Roundhand", "Apple Chancery", "Segoe Script", cursive`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.68)';
    ctx.shadowBlur = Math.min(18, size * 0.24);
    ctx.fillStyle = '#f6f4ee';
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  function drawCutoutBottom(ctx, img, w, h, cxFrac, bottomFrac, hFrac, scale = 1, alpha = 1, blurPx = 0) {
    if (!ready(img) || alpha <= 0.01) return;
    const canFilter = typeof ctx.filter === 'string';
    const dh = h * hFrac * scale;
    const dw = dh * (img.naturalWidth / Math.max(1, img.naturalHeight));
    const dx = w * cxFrac - dw * 0.5;
    const dy = h * bottomFrac - dh;
    ctx.save();
    setHQ(ctx);
    ctx.globalAlpha = clamp(alpha);
    if (canFilter && blurPx > 0.2) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
    ctx.drawImage(img, dx, dy, dw, dh);
    if (canFilter) ctx.filter = 'none';
    ctx.restore();
  }

  function drawBillsDepthPass(ctx, bills, w, h, p, cx, layer, alphaMul = 1) {
    if (!ready(bills)) return;
    if (layer === 'back') drawCutoutBottom(ctx, bills, w, h, cx, 1.04, 1.12, mix(0.98, 1.14, smooth(p)), 0.84 * alphaMul, 1.6);
    else drawCutoutBottom(ctx, bills, w, h, cx + mix(-0.02, 0.03, p), 1.06, 1.24, mix(1.06, 1.26, smooth(p)), 0.26 * alphaMul, 4.8);
  }

  function drawWhipStreak(ctx, w, h, alpha, yFrac = 0.62) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const g = ctx.createLinearGradient(0, h * (yFrac - 0.04), 0, h * (yFrac + 0.04));
    g.addColorStop(0.0, 'rgba(255,180,20,0)');
    g.addColorStop(0.5, `rgba(255,212,48,${(alpha * 0.72).toFixed(3)})`);
    g.addColorStop(1.0, 'rgba(255,180,20,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, h * (yFrac - 0.05), w, h * 0.10);
    ctx.restore();
  }

  function renderScene(ctx, w, h, sec, c, loadImage, capture) {
    const accent = safeColor(c.pzAccent, '#f4d324');
    const nameTxt = cleanText(c.pzName || 'Charles Ponzi', 28);
    const dateTxt = cleanText(c.pzDate || 'March 3rd, 1882', 28);
    const teenWord = cleanText(c.pzTeenWord || 'TEENAGER', 16).toUpperCase();

    const wallImg = loadImage(c.pzWallImg || (ASSET_ROOT + 'wall-library.webp' + ASSET_VER));
    const ponziChair = loadImage(c.pzHeroImg || (ASSET_ROOT + 'ponzi-chair.webp' + ASSET_VER));
    const gpClean = loadImage(ASSET_ROOT + 'grandparents-clean.webp' + ASSET_VER);
    const gpCigar = loadImage(ASSET_ROOT + 'grandparents-cigar.webp' + ASSET_VER);
    const merchant = loadImage(ASSET_ROOT + 'merchant.webp' + ASSET_VER);
    const bills = loadImage(ASSET_ROOT + 'falling-bills.webp' + ASSET_VER);
    const official = loadImage(ASSET_ROOT + 'official.webp' + ASSET_VER);
    const beard = loadImage(ASSET_ROOT + 'bearded-man.webp' + ASSET_VER);
    const ypR1 = loadImage(ASSET_ROOT + 'young-ponzi-r1.webp' + ASSET_VER);
    const ypR2 = loadImage(ASSET_ROOT + 'young-ponzi-r2.webp' + ASSET_VER);
    const ypC1 = loadImage(ASSET_ROOT + 'young-ponzi-c1.webp' + ASSET_VER);
    const ypC2 = loadImage(ASSET_ROOT + 'young-ponzi-c2-smoke.webp' + ASSET_VER);
    const bwSuit = loadImage(ASSET_ROOT + 'ponzi-suitcase-bw.webp' + ASSET_VER);
    const archImg = loadImage(c.pzArchImg || (ASSET_ROOT + 'stone-arch.webp' + ASSET_VER));

    // === ACT 1: Charles Ponzi Intro + Hard Zoom Punch (0.00 -> 2.80s) ===
    if (sec < 2.80) {
      const punchP = smoother(span(sec, 1.55, 2.75));
      const zoom = mix(1.0, 1.24, punchP);
      const panX = mix(0.0, -w * 0.035, punchP);
      ctx.drawImage(getWallPlate(wallImg, w, h, 'dark'), 0, 0, w, h);
      const fireA = (1 - smooth(span(sec, 0.20, 1.15))) * 0.50;
      drawLeftFireFlicker(ctx, w, h, sec, fireA, false);
      drawCutoutBottom(ctx, ponziChair, w, h, 0.503 + panX / w, 1.015, 1.07, zoom);
      drawLeftFireFlicker(ctx, w, h, sec, fireA * 0.45, true);

      const tX = w * 0.475 + panX * 1.3;
      drawVerticalRevealText(ctx, (gc, oy) => drawGoldScript(gc, nameTxt, tX, h * 0.705 + oy, h * 0.114 * mix(1.0, 1.12, punchP), accent, 'left', 1, { scaleX: 0.90 }), w, h * 0.705, h * 0.114, span(sec, 0.22, 0.52));
      drawVerticalRevealText(ctx, (gc, oy) => drawWhiteScript(gc, dateTxt, tX + w * 0.02, h * 0.81 + oy, h * 0.074 * mix(1.0, 1.10, punchP), 'left', 1, 0.90), w, h * 0.81, h * 0.074, span(sec, 0.52, 0.82));

      if (capture) capture({ id: 'ponzi-hero', label: 'Charles Ponzi Intro', x: w * 0.5, y: h * 0.54, width: w * 0.68, height: h * 0.85, visible: true });
      return { zoomBlur: smooth(span(sec, 1.95, 2.75)) * 0.80, vigInner: 0.26, vigAlpha: 0.54 };
    }

    // === STAGE A — CONTINUOUS HORIZONTAL 2.5D GALLERY PAN (2.80 -> 8.80s) ===
    if (sec < 8.80) {
      const local = sec - 2.80;
      const camX = pw(local, [
        [0.00, 0.42], [0.65, 0.16], [1.15, 0.00], [2.20, -0.02], [2.95, -0.06],
        [3.38, -1.08], [4.28, -1.08], [4.68, -2.14], [5.65, -2.16], [6.00, -2.72]
      ], easeInOutExpo);

      const whip1 = smooth(span(local, 2.95, 3.16)) * (1 - smooth(span(local, 3.16, 3.42)));
      const whip2 = smooth(span(local, 4.28, 4.48)) * (1 - smooth(span(local, 4.48, 4.74)));
      const whipOut = smooth(span(local, 5.65, 6.00));
      const panBlurX = (whip1 * -0.95) + (whip2 * -0.95) + (whipOut * -1.0);

      const darkMix = smooth(span(local, 2.90, 3.55));
      ctx.drawImage(getWallPlate(wallImg, w, h, 'bright'), -camX * w * 0.12, 0, w, h);
      if (darkMix > 0.01) {
        ctx.save(); ctx.globalAlpha = darkMix;
        drawMoodyCrimsonStage(ctx, w, h, sec, local > 4.2 ? 0.65 : 1.05);
        ctx.restore();
      }
      drawDustMotes(ctx, w, h, sec, 18, true);

      const wx = worldX => 0.50 + (worldX - camX);

      const gpScreenX = wx(0.00);
      if (gpScreenX > -0.65 && gpScreenX < 1.38) {
        const bizP = smoother(span(local, 2.00, 2.55));
        const gpImg = local > 1.75 ? gpCigar : gpClean;
        const gpPush = mix(1.02, 1.09, smoother(span(local, 0.0, 2.95)));
        drawCutoutBottom(ctx, gpImg, w, h, gpScreenX - 0.048, 1.015, 1.06, gpPush);

        const gpShift = bizP * 0.34;
        const gpOpts = { scaleX: 0.88, shadowColor: 'rgba(20,10,4,0.62)', shadowBlur: 12 };
        drawGoldScript(ctx, typeOn("Ponzi's grandparents", span(local, 0.78, 1.48)), w * (gpScreenX - 0.025 + gpShift), h * 0.56, h * 0.066, '#e5c13a', 'left', 1 - bizP * 0.15, gpOpts);
        drawGoldScript(ctx, typeOn('and great-grandparents', span(local, 1.25, 1.95)), w * (gpScreenX - 0.032 + gpShift), h * 0.65, h * 0.062, '#e5c13a', 'left', 1 - bizP * 0.15, gpOpts);

        if (bizP > 0.01) {
          const sbX = mix(-0.45, gpScreenX - 0.41, bizP);
          drawGoldScript(ctx, 'Successful Businessmen', w * sbX, h * 0.63, h * 0.100, '#fff024', 'left', 1, { scaleX: 0.92 });
        }
      }

      const mScreenX = wx(-1.08);
      if (mScreenX > -0.65 && mScreenX < 1.65) {
        const mLocal = local - 3.30;
        drawBillsDepthPass(ctx, bills, w, h, clamp(mLocal / 1.1), mScreenX - 0.25, 'back', 0.95);
        drawCutoutBottom(ctx, merchant, w, h, mScreenX - 0.022, 1.03, 1.10, mix(0.98, 1.06, clamp(mLocal / 1.1)));
        drawVerticalRevealText(ctx, (gc, oy) => drawGoldScript(gc, 'Merchants', w * (mScreenX - 0.26), h * 0.685 + oy, h * 0.142, '#f7db18', 'left', 1, { scaleX: 0.88 }), w, h * 0.685, h * 0.142, span(local, 3.08, 3.38));
      }

      const oScreenX = wx(-2.14);
      if (oScreenX > -0.65 && oScreenX < 1.65) {
        const oLocal = local - 4.65;
        drawBillsDepthPass(ctx, bills, w, h, clamp(oLocal / 1.1), oScreenX, 'back', 1.0);
        drawCutoutBottom(ctx, official, w, h, oScreenX - 0.005, 1.01, 1.04, mix(0.97, 1.07, clamp(oLocal / 1.1)));
        drawVerticalRevealText(ctx, (gc, oy) => drawGoldScript(gc, 'Public', w * (oScreenX - 0.255), h * 0.435 + oy, h * 0.168, '#f6db1a', 'left', 1, { scaleX: 0.90 }), w, h * 0.435, h * 0.168, span(local, 4.42, 4.64));
        drawVerticalRevealText(ctx, (gc, oy) => drawGoldScript(gc, 'Officials', w * (oScreenX - 0.255), h * 0.650 + oy, h * 0.168, '#f6db1a', 'left', 1, { scaleX: 0.90 }), w, h * 0.650, h * 0.168, span(local, 4.54, 4.78));
      }

      drawWhipStreak(ctx, w, h, Math.max(whip1, whip2), 0.63);
      if (capture) {
        if (local < 2.95) capture({ id: 'ponzi-grandparents', label: 'Grandparents Pair', x: w * 0.35, y: h * 0.55, width: w * 0.58, height: h * 0.88, visible: true });
        else if (local < 4.45) capture({ id: 'ponzi-merchant', label: 'Merchant Cutout', x: w * 0.48, y: h * 0.55, width: w * 0.48, height: h * 0.86, visible: true });
        else capture({ id: 'ponzi-official', label: 'Public Official', x: w * 0.70, y: h * 0.58, width: w * 0.28, height: h * 0.76, visible: true });
      }
      return { zoomBlur: (1 - easeOutCubic(span(local, 0, 0.28))) * 0.42, panBlurX, vigInner: mix(0.32, 0.26, darkMix), vigAlpha: mix(0.34, 0.56, darkMix) };
    }

    // Helper rendering grouped Act 4 (bearded-man + Δ + Ponzi + from a young age) so it smoothly tilts/recedes during collision!
    const drawAct4Group = (targetCtx, localA4, tC) => {
      const canFilter = typeof targetCtx.filter === 'string';
      const outP = tC > 0 ? easeOutCubic(clamp(tC / 0.64)) : 0;
      const bScale = mix(0.985, 1.065, smoother(span(localA4, 0, 3.20))) * mix(1.0, 0.66, outP);
      const bRot = mix(-0.018, 0.020, smoother(span(localA4, 0, 2.85))) + Math.sin(localA4 * 1.15) * 0.006 - outP * 0.045;
      const bDx = mix(0.010, -0.008, smoother(span(localA4, 0, 2.85))) - outP * 0.36;
      const gAlpha = tC > 0 ? mix(1.0, 0.16, smooth(span(tC, 0, 0.75))) : 1.0;
      const gBlur = outP * 11;

      targetCtx.save();
      targetCtx.globalAlpha = gAlpha;
      if (canFilter && gBlur > 0.3) targetCtx.filter = `blur(${gBlur.toFixed(1)}px)`;
      targetCtx.translate(w * (0.562 + bDx), h * 0.62);
      targetCtx.rotate(bRot);
      targetCtx.scale(bScale, bScale);
      targetCtx.translate(-w * 0.562, -h * 0.62);

      // Layer 1: Bearded man cutout
      drawCutoutBottom(targetCtx, beard, w, h, 0.562, 1.035, 1.055, 1.0);

      // Layer 2: Neon chartreuse-yellow triangle Δ (trimPath BL -> left leg + bottom bar -> close!)
      const triTrimP = easeOutCubic(span(localA4, 0.96, 1.18));
      drawNeonTriangleTrim(targetCtx, w * 0.715, h * 0.650, h, triTrimP, 1.0);

      // Layer 3: Fire streaks crossing cleanly in front of triangle lower hem (punchy burst on Δ close!)
      const burstP = Math.sin(span(localA4, 1.14, 1.56) * Math.PI);
      drawFireStreaks(targetCtx, w, h, sec, smooth(span(localA4, 0.15, 0.65)) * 0.34 + burstP * 0.95, 'front');

      // Layer 4: Vertical top->bottom feathered mask reveal text (IN FRONT of Δ!)
      drawVerticalRevealText(
        targetCtx,
        (gc, oy) => drawBurnishedGoldSerif(gc, 'Ponzi', w * 0.125, h * 0.555 + oy, h * 0.135, 'left', 1, { scaleX: 0.90, accent }),
        w, h * 0.555, h * 0.135, span(localA4, 0.40, 0.58)
      );
      drawVerticalRevealText(
        targetCtx,
        (gc, oy) => drawCrispWhiteSerif(gc, 'from a young age', w * 0.095, h * 0.715 + oy, h * 0.116, 'left', 1, { scaleX: 0.91 }),
        w, h * 0.715, h * 0.116, span(localA4, 0.64, 0.82)
      );

      if (canFilter) targetCtx.filter = 'none';
      targetCtx.restore();
    };

    // === ACT 4: Bearded Man, Vertical Mask Text & Δ TrimPath (8.80 -> 12.12s) ===
    if (sec < 12.12) {
      const local = sec - 8.80;
      const enterBlur = 1 - easeOutCubic(span(local, 0, 0.28));
      drawMoodyCrimsonStage(ctx, w, h, sec, 1.25);
      drawFireStreaks(ctx, w, h, sec, smooth(span(local, 0.15, 0.70)) * 0.95 + Math.sin(span(local, 1.16, 1.48) * Math.PI) * 0.45, 'back');
      drawDustMotes(ctx, w, h, sec, 24, true);

      drawAct4Group(ctx, local, 0);

      // Final 0.08s overlap: "Made him" glides in translucently from right edge right before collision!
      const preC = span(local, 3.24, 3.32);
      if (preC > 0.01) {
        drawBurnishedGoldSerif(ctx, 'Made him', w * mix(0.92, 0.68, preC), h * 0.565, h * 0.158, 'left', mix(0.25, 0.45, preC), { scaleX: 0.90, accent });
      }

      if (capture) capture({ id: 'ponzi-beard', label: 'Bearded Man Portrait', x: w * 0.58, y: h * 0.52, width: w * 0.46, height: h * 0.92, visible: true });
      return { zoomBlur: enterBlur * 0.35, panBlurX: enterBlur * -0.65, vigInner: 0.26, vigAlpha: 0.56 };
    }

    // === STAGE B — CONTINUOUS YOUNG PONZI + COLLISION HANDOFF (12.12 -> 20.40s) ===
    if (sec < 20.40) {
      const local = sec - 12.12; // tC = 0.00 maps to ref 1:18.56 collision start!
      const isRightSmoke = local >= 4.53;
      const isLeisure = local >= 5.93;
      drawMoodyCrimsonStage(ctx, w, h, sec, local >= 1.68 && local < 4.53 ? 1.45 : 1.18, local >= 1.68 && local < 4.53);
      drawDustMotes(ctx, w, h, sec, 20, isRightSmoke);

      let panBlurX = 0, zoomBlur = 0;

      if (!isRightSmoke) {
        // Grouped receding Act 4 tail (smooth blur + shrink + CCW drift behind Young Ponzi!)
        if (local < 0.88) {
          drawFireStreaks(ctx, w, h, sec, (1 - smooth(span(local, 0, 0.55))) * 0.65, 'back');
          drawAct4Group(ctx, 3.32 + local, local);
        }

        // Smooth incoming Young Ponzi glide + subtle shoulder-pivoted tilt settle + rotated zoom-punch!
        const inP = easeOutCubic(span(local, 0.00, 0.48));
        const zp = smoother(span(local, 1.33, 1.93));
        const idleRot = Math.sin(local * 0.95) * 0.009;
        const ypCx = mix(1.08, 0.498, inP) + mix(0, -0.543, zp);
        const ypBot = mix(1.015, 1.20, zp);
        const ypH = mix(1.10, 1.40, zp) * mix(1.0, 1.07, span(local, 1.93, 4.43)) * mix(1.0, 1.028, smoother(span(local, 0.25, 1.33)));
        const ypRot = mix(0.032, 0.0, inP) + idleRot + Math.sin(zp * Math.PI) * -0.115;

        const whipToBorn = smooth(span(local, 4.26, 4.53));
        panBlurX = whipToBorn * -0.95;
        zoomBlur = Math.sin(zp * Math.PI) * 0.48;

        ctx.save();
        ctx.translate(w * ypCx, h * 0.62);
        ctx.rotate(ypRot);
        ctx.translate(-w * ypCx, -h * 0.62);
        const yp = local > 0.72 && local < 1.42 ? ypR2 : ypR1;
        drawCutoutBottom(ctx, yp, w, h, ypCx, ypBot, ypH, 1.0);
        ctx.restore();

        // "Made him" glides smoothly IN from right during collision, then sweeps off bottom-left on zoom-punch!
        const mOffX = -zp * w * 0.55;
        const mOffY = zp * h * 0.25;
        if (zp < 0.98) {
          const mSlide = easeOutCubic(span(local, 0.00, 0.34));
          const mX = mix(0.68, 0.125, mSlide) * w + mOffX;
          const mAlpha = mix(0.42, 1.0, smooth(span(local, 0.00, 0.24)));
          drawBurnishedGoldSerif(ctx, 'Made him', mX, h * 0.565 + mOffY, h * 0.158, 'left', mAlpha, { scaleX: 0.90, accent });

          // "bitter and resentful" vertical reveal starts at tC = 0.40, highlighter AFTER 0.64!
          const bRevP = span(local, 0.40, 0.58);
          const hiP = span(local, 0.64, 1.02);
          drawBrushHighlight(ctx, w * 0.068 + mOffX, h * 0.748 + mOffY, w * 0.236, h * 0.056, '#f4e812', hiP, 1.2);
          drawBrushHighlight(ctx, w * 0.494 + mOffX, h * 0.748 + mOffY, w * 0.376, h * 0.056, '#f4e812', span(local, 0.72, 1.08), 3.7);
          drawVerticalRevealText(
            ctx,
            (gc, oy) => drawCrispWhiteSerif(gc, 'bitter and resentful', w * 0.072 + mOffX, h * 0.735 + mOffY + oy, h * 0.125, 'left', 1, { scaleX: 0.91 }),
            w, h * 0.735 + mOffY, h * 0.125, bRevP
          );
        }

        if (local >= 1.83) {
          drawCrispWhiteSerif(ctx, typeOn('Why he had to suffer', span(local, 1.88, 2.58)), w * 0.205, h * 0.390, h * 0.092, 'left', 1, { weight: 500, italic: true, scaleX: 0.90 });
          drawCrispWhiteSerif(ctx, typeOn("for his family's failing fortunes?", span(local, 2.48, 3.53)), w * 0.205, h * 0.485, h * 0.092, 'left', 1, { weight: 500, italic: true, scaleX: 0.90 });
        }
        if (capture) capture({ id: zp < 0.5 ? 'young-ponzi-bitter' : 'young-ponzi-suffer', label: 'Young Ponzi Pipe', x: w * 0.5, y: h * 0.52, width: w * 0.48, height: h * 0.90, visible: true });
      } else {
        // Sub-beat 6A & 6B: continuous whip-pan sliding SAME Young Ponzi center -> right edge -> pullback smoke!
        const slideRight = easeInOutExpo(span(local, 5.83, 6.28));
        const pullBack = easeOutExpo(span(local, 7.73, 8.13));
        const billsLocal = local - 4.53;
        const ypCx = mix(0.511, 1.00, slideRight) - pullBack * 0.14;
        const ypScale = mix(1.0, 1.06, slideRight) * mix(1.0, 0.90, pullBack);
        const whipBorn = 1 - easeOutCubic(span(local, 4.53, 4.86));
        const whipLeis = smooth(span(local, 5.80, 6.06)) * (1 - smooth(span(local, 6.06, 6.32)));
        const exitSlam = smooth(span(local, 8.08, 8.28));
        panBlurX = whipBorn * -0.90 + whipLeis * 0.95;
        zoomBlur = exitSlam * 0.85;

        drawBillsDepthPass(ctx, bills, w, h, clamp(billsLocal / 3.5), mix(0.48, 0.34, slideRight), 'back', 0.95);
        drawCutoutBottom(ctx, ypC1, w, h, ypCx, 1.015, 1.12, ypScale, 1.0);
        const smokeP = smooth(span(local, 4.73, 5.38));
        drawCutoutBottom(ctx, ypC2, w, h, ypCx, 1.015, 1.12, ypScale, Math.max(smokeP, pullBack));
        drawPipeSmokePlume(ctx, w * (ypCx + 0.01), h * 0.52, w, h, sec, Math.max(smokeP * (1 - slideRight), pullBack));

        if (slideRight < 0.95) {
          const bOffX = -slideRight * w * 0.65;
          const qIn = easeOutExpo(span(local, 4.68, 5.13));
          drawBurnishedGoldSerif(ctx, '?', w * 0.750 + bOffX, h * 0.585, h * 0.39 * mix(0.62, 1.0, qIn), 'center', qIn, { weight: 900, scaleX: 0.95, ambientGlow: 'rgba(255,215,35,0.28)' });
          drawVerticalRevealText(ctx, (gc, oy) => drawCrispWhiteSerif(gc, 'born', w * 0.700 + bOffX, h * 0.655 + oy, h * 0.142, 'right', 1, { scaleX: 0.92 }), w, h * 0.655, h * 0.142, span(local, 4.58, 4.78));
          drawVerticalRevealText(ctx, (gc, oy) => drawCrispWhiteSerif(gc, 'rich', w * 0.790 + bOffX, h * 0.655 + oy, h * 0.142, 'left', 1, { scaleX: 0.92 }), w, h * 0.655, h * 0.142, span(local, 4.72, 4.92));
        }

        if (local >= 6.03) {
          const dIn = easeOutExpo(span(local, 7.20, 7.63));
          const textSc = mix(1.0, 0.86, pullBack);
          if (dIn > 0.01) {
            drawBurnishedGoldSerif(ctx, '$', w * mix(0.572, 0.535, pullBack), h * mix(0.465, 0.50, pullBack), h * 0.60 * mix(0.65, 1.0, dIn) * textSc, 'center', dIn, { weight: 900, scaleX: 0.95, ambientGlow: 'rgba(255,215,35,0.26)' });
          }
          drawCrispWhiteSerif(ctx, typeOn('Enjoy a life of leisure without having', span(local, 6.08, 6.83)), w * 0.125, h * 0.515, h * 0.075 * textSc, 'left', 1, { weight: 500, italic: true, scaleX: 0.92 });
          drawCrispWhiteSerif(ctx, typeOn('to worry about a job or money?', span(local, 6.73, 7.43)), w * 0.125, h * 0.595, h * 0.075 * textSc, 'left', 1, { weight: 500, italic: true, scaleX: 0.92 });
        }
        drawBillsDepthPass(ctx, bills, w, h, clamp(billsLocal / 3.5), 0.22, 'front', 0.20);
        if (capture) capture({ id: isLeisure ? 'ponzi-dollar-slam' : 'ponzi-born-rich', label: 'Young Ponzi Finale', x: w * 0.55, y: h * 0.50, width: w * 0.48, height: h * 0.88, visible: true });
      }
      return { zoomBlur, panBlurX, vigInner: 0.26, vigAlpha: 0.56 };
    }

    // === ACT 7: TEENAGER Epic Rotated Zoom-Slam Finale (20.40 -> 22.80s) ===
    const local = sec - 20.40;
    const slamP = easeOutExpo(span(local, 0.0, 0.72));
    const zoom = mix(2.55, 1.0, slamP) * mix(1.0, 1.04, span(local, 0.72, 2.40));
    const rot = mix(-0.66, 0.0, slamP);

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(rot);
    ctx.scale(zoom, zoom);
    ctx.translate(-w * 0.5, -h * 0.5);

    ctx.drawImage(getCrimsonArch(archImg, w, h), 0, 0, w, h);
    drawDustMotes(ctx, w, h, sec, 22, false);
    drawBurnishedGoldSerif(ctx, teenWord, w * 0.505, h * 0.362, h * 0.205, 'center', 1, { scaleX: 0.73, accent, ambientGlow: 'rgba(255,195,18,0.34)' });

    const sg = ctx.createRadialGradient(w * 0.505, h * 0.99, w * 0.02, w * 0.505, h * 0.99, w * 0.14);
    sg.addColorStop(0, 'rgba(0,0,0,0.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg; ctx.fillRect(w * 0.34, h * 0.90, w * 0.33, h * 0.10);

    drawCutoutBottom(ctx, bwSuit, w, h, 0.505, 1.05, 1.14, 1.0);
    ctx.restore();

    if (capture) capture({ id: 'ponzi-teenager', label: 'TEENAGER Finale', x: w * 0.50, y: h * 0.48, width: w * 0.70, height: h * 0.84, visible: true });
    return { zoomBlur: (1 - slamP) * 0.95, vigInner: 0.34, vigAlpha: 0.48 };
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const sec = clamp(time, 0, 1) * DURATION;
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;

    const buf = getBuf('stage', w, h);
    buf.ctx.clearRect(0, 0, w, h);
    const meta = renderScene(buf.ctx, w, h, sec, c, loadImage, capture) || {};

    ctx.clearRect(0, 0, w, h);
    drawRadialZoomBlur(ctx, buf.c, w, h, meta.zoomBlur || 0, meta.panBlurX || 0);

    const vi = meta.vigInner ?? 0.28;
    const va = meta.vigAlpha ?? 0.48;
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, w * vi, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.62);
    vig.addColorStop(0.0, 'rgba(0,0,0,0)');
    vig.addColorStop(1.0, `rgba(0,0,0,${va.toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  window.PonziZoomPunch = { id: 'ponzi-zoom-punch', duration: DURATION, fields, draw };
})();
