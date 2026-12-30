(() => {
  const ASSET_ROOT = '/assets/ponzi-zoom-punch/';
  const ASSET_VER = '?v=1';
  const DURATION = 45.4;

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
  const easeInOutCubic = t => { const x = clamp(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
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

  // True 3D perspective camera projection helper (focalLength in px-normalized height units)
  // Maps world plane depth z (<0 behind hero, 0 hero, >0 foreground) to exact scale & parallax shift
  function plane3DTransform(z, cam, w, h) {
    const focal = h * 1.35;
    const dz = Math.max(h * 0.25, focal - z + cam.z * h);
    const persp = focal / dz;
    const px = (-cam.x * w + Math.sin(cam.rotY) * (z * 0.92)) * persp;
    const py = (-cam.y * h + Math.sin(cam.rotX) * (z * 0.92)) * persp;
    return { scale: persp, dx: px, dy: py, rot: cam.rotZ * (1 + z / (h * 4.5)) };
  }

  // Crisp 3D snowy/ash floating dust flakes (60%) + soft out-of-focus bokeh (40%) with genuine depth parallax
  function drawDustMotes(ctx, w, h, sec, count, warm = true, cam3D = null) {
    const n = Math.max(count, 76);
    ctx.save();
    for (let i = 0; i < n; i++) {
      const seed = i * 3.71 + 1.1;
      const isCrisp = hash(seed + 41.2) < 0.60;
      const zNorm = (hash(seed + 63.4) - 0.35) * 1.15; // depth layer: -0.40 (far) .. +0.75 (near)
      const pDepth = 0.55 + zNorm * 0.85;
      const pShiftX = cam3D ? (-cam3D.x * w * 0.38 + Math.sin(cam3D.rotY) * w * 0.14) * zNorm : 0;
      const pShiftY = cam3D ? (-cam3D.y * h * 0.42 + Math.sin(cam3D.rotX) * h * 0.16) * zNorm : 0;
      const xBase = hash(seed) * 1.16 - 0.08;
      const xDrift = sec * (0.005 + hash(seed + 3.3) * 0.011) * pDepth;
      const flutter = Math.sin(sec * (0.65 + hash(seed + 5.1) * 0.55) + seed) * 0.014 * pDepth;
      const x = (((xBase + xDrift + flutter) % 1.16) + 1.16) % 1.16 * w - w * 0.08 + pShiftX;
      const ySpeed = (0.020 + hash(seed + 11.7) * 0.032) * pDepth;
      const yWave = Math.sin(sec * 2.1 + seed) * 0.008 * h * pDepth;
      const y = (((hash(seed + 19.3) - sec * ySpeed) % 1.12) + 1.12) % 1.12 * h - h * 0.06 + yWave + pShiftY;
      const twinkle = 0.60 + 0.40 * Math.sin(sec * (0.9 + (i % 4) * 0.38) + seed * 1.7);

      if (isCrisp) {
        const r = Math.max(0.8, (0.0011 + hash(seed + 7.7) * 0.0015) * h * (0.8 + pDepth * 0.4));
        const asp = 1.0 + hash(seed + 23.1) * 0.85;
        const a = (0.45 + hash(seed + 29.4) * 0.45) * twinkle;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(hash(seed + 31.8) * Math.PI + sec * 0.2);
        ctx.fillStyle = warm && (i % 11 === 0)
          ? `rgba(255,222,160,${(a * 0.82).toFixed(3)})`
          : `rgba(255,253,248,${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * asp, r, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        const r = Math.max(3.0, (0.0038 + hash(seed + 7.7) * 0.0090) * h * (0.75 + pDepth * 0.5));
        const a = (0.12 + hash(seed + 29.4) * 0.20) * twinkle;
        const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
        rg.addColorStop(0.0, warm && (i % 9 === 0)
          ? `rgba(255,205,130,${a.toFixed(3)})`
          : `rgba(246,247,252,${a.toFixed(3)})`);
        rg.addColorStop(0.6, `rgba(242,244,250,${(a * 0.35).toFixed(3)})`);
        rg.addColorStop(1.0, 'rgba(242,244,250,0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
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

  // Organic distressed dry-brush yellow highlighter (smooth flat band, feathery ends, micro-speckle distress — zero sawtooth!)
  function drawBrushHighlight(ctx, x, y, width, height, color, progress, seed = 1) {
    if (progress <= 0.01) return;
    const drawW = width * clamp(progress);
    const col = color || '#f8fc04';
    const padX = Math.ceil(width * 0.08) + 12;
    const padY = 10;
    const bw = Math.max(8, Math.ceil(width + padX * 2));
    const bh = Math.max(8, Math.ceil(height + padY * 2));
    const buf = getBuf(`brushV2_${seed.toFixed(1)}`, bw, bh);
    if (buf.sig !== `${bw}x${bh}|${col}|${seed}`) {
      const g = buf.ctx;
      g.clearRect(0, 0, bw, bh);
      g.save();
      const ox = padX, oy = padY;
      // Layer 1: Smooth main marker body (subtle gentle wobble, NO sawtooth zig-zag!)
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(ox, oy + height * 0.08);
      for (let i = 0; i <= 12; i++) {
        const f = i / 12;
        const wob = (Math.sin(f * Math.PI * 3.0 + seed) * 0.032 + Math.cos(f * Math.PI * 5.0 + seed * 1.7) * 0.018);
        g.lineTo(ox + f * width, oy + height * (0.04 + wob));
      }
      g.quadraticCurveTo(ox + width + height * 0.14, oy + height * 0.50, ox + width, oy + height * 0.94);
      for (let i = 12; i >= 0; i--) {
        const f = i / 12;
        const wob = (Math.sin(f * Math.PI * 2.5 + seed * 2.1) * 0.032 + Math.cos(f * Math.PI * 4.5 + seed) * 0.018);
        g.lineTo(ox + f * width, oy + height * (0.94 + wob));
      }
      g.quadraticCurveTo(ox - height * 0.14, oy + height * 0.50, ox, oy + height * 0.08);
      g.closePath();
      g.fill();

      // Layer 2: Soft tapered dry-brush bristle strokes at both ends (organic rounded capsules)
      for (let b = 0; b < 14; b++) {
        const fy = 0.08 + (b / 13) * 0.84;
        const rH = Math.max(1.0, height * (0.032 + hash(seed * 13 + b) * 0.055));
        const extL = width * (0.015 + hash(seed * 19 + b) * 0.055);
        const extR = width * (0.015 + hash(seed * 23 + b) * 0.062);
        g.globalAlpha = 0.52 + hash(seed * 29 + b) * 0.45;
        g.beginPath();
        g.ellipse(ox - extL * 0.35, oy + height * fy, extL * 0.75, rH, 0, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.ellipse(ox + width + extR * 0.35, oy + height * fy, extR * 0.78, rH, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1.0;

      // Layer 3: Subtle organic speckled paint distress & micro-streaks (NO boxy fillRect holes!)
      g.globalCompositeOperation = 'destination-out';
      for (let s = 0; s < 58; s++) {
        const fx = 0.03 + hash(seed * 41 + s * 1.3) * 0.94;
        const fy = 0.14 + hash(seed * 47 + s * 2.1) * 0.72;
        const sx = ox + width * fx;
        const sy = oy + height * fy;
        const rx = 1.2 + hash(seed * 59 + s) * (width * 0.022);
        const ry = Math.max(0.6, height * (0.014 + hash(seed * 61 + s) * 0.034));
        g.globalAlpha = 0.25 + hash(seed * 73 + s) * 0.65;
        g.beginPath();
        g.ellipse(sx, sy, rx, ry, (hash(seed * 79 + s) - 0.5) * 0.14, 0, Math.PI * 2);
        g.fill();
      }
      // 3-4 tiny clustered authentic brush-gap speckles inside mid-stroke
      for (let c = 0; c < 4; c++) {
        const cx = ox + width * (0.14 + hash(seed * 97 + c) * 0.72);
        const cy = oy + height * (0.34 + hash(seed * 101 + c) * 0.34);
        for (let k = 0; k < 5; k++) {
          g.globalAlpha = 0.55 + hash(seed * 109 + c * 9 + k) * 0.42;
          g.beginPath();
          g.ellipse(
            cx + (hash(seed * 113 + k) - 0.5) * width * 0.06,
            cy + (hash(seed * 127 + k) - 0.5) * height * 0.22,
            1.4 + hash(seed * 131 + k) * 3.8,
            Math.max(0.9, height * 0.035),
            0, 0, Math.PI * 2
          );
          g.fill();
        }
      }
      g.restore();
      buf.sig = `${bw}x${bh}|${col}|${seed}`;
    }

    ctx.save();
    ctx.shadowColor = 'rgba(248,252,4,0.22)';
    ctx.shadowBlur = 7;
    const visW = Math.min(bw, padX + drawW + 10);
    ctx.drawImage(buf.c, 0, 0, visW, bh, x - padX, y - padY, visW, bh);
    ctx.restore();
  }

  // Burnished metallic gold serif renderer (works for ANY A-Z / a-z / 0-9 / punctuation!)
  // Uses exact pixel-sampled vertical gold->amber gradient + micro-grain texture + dark umber grounding shadow (NO neon halo!)
  function drawBurnishedGoldSerif(ctx, text, x, y, size, align = 'left', alpha = 1, opts = {}) {
    if (alpha <= 0.01 || !text) return;
    const scaleX = opts.scaleX ?? 0.90;
    const weight = opts.weight ?? 400;
    const italic = opts.italic ? 'italic ' : '';
    const customAccent = opts.accent || '#f4d324';
    const isDefaultGold = customAccent.toLowerCase() === '#f4d324';
    const [ar, ag, ab] = parseHex(customAccent, [244, 211, 36]);
    const fontStr = `${italic}${weight} ${size.toFixed(1)}px "Georgia", "Libre Baskerville", "Times New Roman", serif`;

    ctx.save();
    ctx.font = fontStr;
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
    sctx.font = fontStr;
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

  // Crisp editorial warm-white serif renderer with sleek weight-400 contrast & dark grounding shadow
  function drawCrispWhiteSerif(ctx, text, x, y, size, align = 'left', alpha = 1, opts = {}) {
    if (alpha <= 0.01 || !text) return;
    const scaleX = opts.scaleX ?? 0.94;
    const weight = opts.weight ?? 400;
    const italic = opts.italic ? 'italic ' : '';
    ctx.save();
    ctx.globalAlpha = clamp(alpha);
    ctx.translate(x, y);
    ctx.scale(scaleX, 1.0);
    ctx.font = `${italic}${weight} ${size.toFixed(1)}px "Georgia", "Libre Baskerville", "Times New Roman", serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    if (opts.ls && 'letterSpacing' in ctx) ctx.letterSpacing = (opts.ls * size).toFixed(2) + 'px';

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

  // Clean individual dollar bill sprite bounding boxes sliced straight from falling-bills.webp (1024x575)
  const BILL_RECTS = [
    [395, 0, 51, 72], [431, 88, 140, 65], [0, 190, 69, 95], [744, 202, 130, 101],
    [183, 205, 99, 54], [508, 214, 123, 40], [869, 215, 133, 114], [278, 243, 105, 51],
    [366, 283, 69, 107], [0, 306, 46, 137], [447, 423, 153, 71], [713, 490, 97, 61],
    [446, 493, 51, 82],
  ];

  // Continuous horizontal feathered alpha typing reveal (matches REF smooth dissolve on trailing chars like "wit" / "abou")
  function drawHorizontalRevealText(ctx, text, x, y, size, p, opts = {}) {
    const prog = clamp(p);
    if (prog <= 0.005 || !text) return;
    if (prog >= 0.995) { drawCrispWhiteSerif(ctx, text, x, y, size, 'left', 1, opts); return; }
    const scaleX = opts.scaleX ?? 0.91;
    const weight = opts.weight ?? 400;
    const italic = opts.italic ? 'italic ' : '';
    ctx.save();
    ctx.font = `${italic}${weight} ${size.toFixed(1)}px "Georgia", "Libre Baskerville", "Times New Roman", serif`;
    const met = ctx.measureText(text);
    const estW = Math.max(size, (met.width || size * 0.55 * text.length) * scaleX);
    ctx.restore();
    const padX = Math.ceil(size * 0.25);
    const bw = Math.ceil(estW + padX * 2);
    const bh = Math.ceil(size * 1.65);
    const sb = getBuf('hRevealBuf', bw, bh);
    const g = sb.ctx;
    g.clearRect(0, 0, bw, bh);
    drawCrispWhiteSerif(g, text, padX, bh * 0.5, size, 'left', 1, opts);
    const feather = Math.max(12, size * (opts.feather ?? 0.48));
    const revealX = padX + mix(-feather * 0.3, estW + feather * 0.65, prog);
    const mg = g.createLinearGradient(revealX - feather, 0, revealX, 0);
    mg.addColorStop(0.0, 'rgba(255,255,255,1)');
    mg.addColorStop(1.0, 'rgba(255,255,255,0)');
    g.save();
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = mg;
    g.fillRect(0, 0, bw, bh);
    g.restore();
    ctx.drawImage(sb.c, x - padX, y - bh * 0.5);
  }

  // Continuous 3D tumbling dollar-bill rain across born?rich and Enjoy a life of leisure
  // Respects faceExclusionX so foreground bills NEVER slash across Young Ponzi's face!
  function drawTumblingBills(ctx, bills, w, h, tSec, alphaMul = 1, layer = 'back', whipShiftX = 0, faceExclFrac = 1.5, sparse = false) {
    if (!ready(bills) || alphaMul <= 0.01) return;
    const canFilter = typeof ctx.filter === 'string';
    const isFront = layer === 'front';
    const count = sparse ? (isFront ? 2 : 7) : (isFront ? 4 : 13);
    ctx.save();
    setHQ(ctx);
    for (let i = 0; i < count; i++) {
      const seed = i * 7.13 + (isFront ? 93.7 : 2.3);
      const rect = BILL_RECTS[(i + (isFront ? 4 : 0)) % BILL_RECTS.length];
      const depth = isFront ? (1.15 + hash(seed + 1) * 0.40) : (0.55 + hash(seed + 1) * 0.62);
      const speedY = (0.24 + hash(seed + 2) * 0.20) * depth;
      const speedX = (0.03 + hash(seed + 3) * 0.07) * depth;
      const phaseY = ((hash(seed + 4) + tSec * speedY) % 1.35) - 0.18;
      let phaseX = (((hash(seed + 5) + tSec * speedX + Math.sin(tSec * (1.1 + hash(seed + 6)) + seed) * 0.03) % 1.24) + 1.24) % 1.24 - 0.12;
      if (isFront && phaseX > faceExclFrac) {
        phaseX = phaseX % Math.max(0.25, faceExclFrac) - 0.04;
      }
      const px = phaseX * w + whipShiftX * depth;
      if (isFront && px > faceExclFrac * w) continue;
      const py = phaseY * h;
      const scale = (h / 575) * (1.10 + depth * 0.44) * (isFront ? 1.26 : 1.00);
      const dw = rect[2] * scale;
      const dh = rect[3] * scale;
      const rot = hash(seed + 8) * Math.PI * 2 + tSec * ((hash(seed + 9) - 0.5) * 2.1);
      const tumbleX = 0.48 + 0.52 * Math.abs(Math.cos(tSec * (1.4 + hash(seed + 10)) + seed));
      const blurPx = isFront ? 3.2 : (depth < 0.78 ? 2.2 : 0.9);
      ctx.save();
      ctx.globalAlpha = clamp((isFront ? 0.62 : (0.68 + depth * 0.22)) * alphaMul);
      if (canFilter && blurPx > 0.4) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.scale(tumbleX, 1.0);
      ctx.drawImage(bills, rect[0], rect[1], rect[2], rect[3], -dw * 0.5, -dh * 0.5, dw, dh);
      if (canFilter) ctx.filter = 'none';
      ctx.restore();
    }
    ctx.restore();
  }

  // Authentic 180-degree directional shutter smear using a single offscreen bitmap (vivid center, zero washed-out alpha!)
  function drawDirectionalSmear(ctx, w, h, amtX, amtY, drawFn, bufKey = 'smearBuf') {
    const mag = Math.hypot(amtX, amtY);
    if (mag < 0.004) { drawFn(ctx); return; }
    const sb = getBuf(bufKey, w, h);
    sb.ctx.clearRect(0, 0, w, h);
    drawFn(sb.ctx);
    const steps = mag > 0.06 ? 9 : 5;
    ctx.save();
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) - 0.5;
      const dist = Math.abs(f) * 2;
      ctx.globalAlpha = i === Math.floor(steps / 2) ? 0.72 : (0.34 * (1 - dist * 0.45));
      ctx.drawImage(sb.c, f * amtX * w, f * amtY * h);
    }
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
    const coinHand = loadImage(ASSET_ROOT + 'coin-hand.webp' + ASSET_VER);
    const womanImg = loadImage(ASSET_ROOT + 'woman-college.webp' + ASSET_VER);
    const manProf = loadImage(ASSET_ROOT + 'man-profile.webp' + ASSET_VER);
    const classBg = loadImage(ASSET_ROOT + 'classroom-bg.webp' + ASSET_VER);
    const manChair = loadImage(ASSET_ROOT + 'man-chair.webp' + ASSET_VER);
    const umbMan = loadImage(ASSET_ROOT + 'umbrella-man.webp' + ASSET_VER);
    const billBig = loadImage(ASSET_ROOT + 'bill-100-big.webp' + ASSET_VER);
    const ponziWine = loadImage(ASSET_ROOT + 'ponzi-wine.webp' + ASSET_VER);
    const waiterTray = loadImage(ASSET_ROOT + 'waiter-tray.webp' + ASSET_VER);
    const restBg = loadImage(ASSET_ROOT + 'restaurant-bg.webp' + ASSET_VER);
    const curtL = loadImage(ASSET_ROOT + 'curtain-left.webp' + ASSET_VER);
    const curtR = loadImage(ASSET_ROOT + 'curtain-right.webp' + ASSET_VER);
    const tSeats = loadImage(ASSET_ROOT + 'theater-seats.webp' + ASSET_VER);
    const tBg = loadImage(ASSET_ROOT + 'theater-bg.webp' + ASSET_VER);
    const operaW = loadImage(ASSET_ROOT + 'opera-woman.webp' + ASSET_VER);
    const dealers = loadImage(ASSET_ROOT + 'dealers-duo.webp' + ASSET_VER);
    const bjBg = loadImage(ASSET_ROOT + 'blackjack-bg.webp' + ASSET_VER);
    const cardsFan = loadImage(ASSET_ROOT + 'cards-fan.webp' + ASSET_VER);
    const cardsRib = loadImage(ASSET_ROOT + 'cards-ribbon.webp' + ASSET_VER);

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

    // Helper rendering grouped Act 4 (bearded-man + Δ + Ponzi + from a young age)
    // Persists blurred & scaled down on the left throughout Stage B (NEVER disappears randomly!)
    const drawAct4Group = (targetCtx, localA4, tC) => {
      const canFilter = typeof targetCtx.filter === 'string';
      const inStageB = tC >= 0 && tC > 0.001;
      const gScale = inStageB
        ? pw(tC, [[0.00, 0.90], [0.25, 0.70], [0.55, 0.63], [0.90, 0.61], [1.65, 0.61]], smooth)
        : mix(0.985, 1.055, smoother(span(localA4, 0, 3.20)));
      const gDx = inStageB
        ? pw(tC, [[0.00, -0.05], [0.25, -0.15], [0.55, -0.19], [0.90, -0.20], [1.65, -0.20]], smooth)
        : mix(0.010, -0.008, smoother(span(localA4, 0, 2.85)));
      const gDy = inStageB
        ? pw(tC, [[0.00, 0.01], [0.25, 0.04], [0.55, 0.05], [0.90, 0.03], [1.65, 0.03]], smooth)
        : 0;
      const gRot = inStageB
        ? 0.0
        : (mix(-0.014, 0.014, smoother(span(localA4, 0, 2.85))) + Math.sin(localA4 * 1.15) * 0.005);
      const gAlpha = inStageB
        ? pw(tC, [[0.00, 0.92], [0.25, 0.78], [0.55, 0.68], [0.90, 0.65], [1.65, 0.62]], smooth)
        : 1.0;
      const gBlur = inStageB
        ? pw(tC, [[0.00, 2.0], [0.25, 5.5], [0.55, 8.5], [0.90, 8.5], [1.65, 8.8]], smooth)
        : 0;

      targetCtx.save();
      targetCtx.globalAlpha = gAlpha;
      if (canFilter && gBlur > 0.3) targetCtx.filter = `blur(${gBlur.toFixed(1)}px)`;
      targetCtx.translate(w * (0.562 + gDx), h * (0.62 + gDy));
      targetCtx.rotate(gRot);
      targetCtx.scale(gScale, gScale);
      targetCtx.translate(-w * 0.562, -h * 0.62);

      // Layer 1: Bearded man cutout
      drawCutoutBottom(targetCtx, beard, w, h, 0.562, 1.035, 1.055, 1.0);

      // Layer 2: Neon chartreuse-yellow triangle Δ positioned so "age" overlaps cleanly across it!
      const triTrimP = easeOutCubic(span(localA4, 0.96, 1.18));
      drawNeonTriangleTrim(targetCtx, w * 0.679, h * 0.677, h * 0.89, triTrimP, 1.0);

      // Layer 3: Fire streaks crossing cleanly in front of triangle lower hem (punchy burst on Δ close!)
      const burstP = Math.sin(span(localA4, 1.14, 1.56) * Math.PI);
      drawFireStreaks(targetCtx, w, h, sec, smooth(span(localA4, 0.15, 0.65)) * 0.34 + burstP * 0.95, 'front');

      // Layer 4: Sleek weight-400 editorial serif text IN FRONT of Δ ("age" overlaps inside triangle!)
      drawVerticalRevealText(
        targetCtx,
        (gc, oy) => drawBurnishedGoldSerif(gc, 'Ponzi', w * 0.140, h * 0.562 + oy, h * 0.165, 'left', 1, { scaleX: 0.90, weight: 400, accent }),
        w, h * 0.562, h * 0.165, span(localA4, 0.40, 0.58)
      );
      drawVerticalRevealText(
        targetCtx,
        (gc, oy) => drawCrispWhiteSerif(gc, 'from a young age', w * 0.140, h * 0.718 + oy, h * 0.162, 'left', 1, { scaleX: 0.94, weight: 400 }),
        w, h * 0.718, h * 0.162, span(localA4, 0.64, 0.82)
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

      // Final 0.08s overlap: "Made him" slams in tilted & huge right before collision!
      const preC = span(local, 3.24, 3.32);
      if (preC > 0.01) {
        ctx.save();
        ctx.translate(w * 0.71, h * 0.54);
        ctx.rotate(-0.175);
        ctx.scale(1.62, 1.62);
        drawBurnishedGoldSerif(ctx, 'Made him', 0, 0, h * 0.195, 'center', mix(0.18, 0.45, preC), { scaleX: 0.91, weight: 400, accent });
        ctx.restore();
      }

      if (capture) capture({ id: 'ponzi-beard', label: 'Bearded Man Portrait', x: w * 0.58, y: h * 0.52, width: w * 0.46, height: h * 0.92, visible: true });
      return { zoomBlur: enterBlur * 0.35, panBlurX: enterBlur * -0.65, vigInner: 0.26, vigAlpha: 0.56 };
    }

    // === STAGE B — CONTINUOUS YOUNG PONZI + COLLISION HANDOFF (12.12 -> 20.40s) ===
    if (sec < 20.40) {
      const local = sec - 12.12; // tC = 0.00 maps to ref 1:18.56 collision start!
      // EXACT 90-FRAME WHIP TIMELINE (ref 82.60s -> 86.20s mapped to local = ref_sec - 78.56):
      // Whip #1: local 4.68 -> 5.24s (ref 83.24 -> 83.80s): Suffer whips RIGHT ->, smoking Young Ponzi + "born ? rich" whips IN from LEFT!
      // Whip #2: local 6.08 -> 6.44s (ref 84.64 -> 85.00s): "born ? rich" whips RIGHT ->, smoking Ponzi slides to RIGHT edge, "Enjoy..." types LEFT!
      const whip1P = easeInOutCubic(span(local, 4.62, 5.20));
      const whip2P = easeInOutCubic(span(local, 6.06, 6.38));
      const pullBack = easeOutExpo(span(local, 7.82, 8.18));
      const isRightSmoke = local >= 4.62;
      const isLeisure = local >= 6.24;
      const whip1Active = local >= 4.58 && local <= 5.26;
      const whip2Active = local >= 6.02 && local <= 6.44;
      const whip1Vel = whip1Active ? Math.sin(span(local, 4.62, 5.20) * Math.PI) : 0;
      const whip2Vel = whip2Active ? Math.sin(span(local, 6.06, 6.38) * Math.PI) : 0;

      drawMoodyCrimsonStage(ctx, w, h, sec, local >= 1.68 && local < 4.70 ? 1.45 : 1.18, local >= 1.68 && local < 4.70);
      drawDustMotes(ctx, w, h, sec, 20, isRightSmoke);

      let panBlurX = 0, zoomBlur = 0, hazeAmt = 0, overlayFn = null;

      // Helper to render the outgoing Suffer hero (used both solo AND during Whip #1 simultaneous overlap!)
      const renderSufferWorld = (targetCtx, shiftXFrac = 0, shiftYFrac = 0, smearAmt = 0) => {
        const facePx = 0.667, facePy = 0.285;
        const bounceOn = smooth(span(local, 1.55, 2.05));
        const bounceY = pw(local, [
          [1.88, 0.000], [2.48, 0.022], [2.76, 0.015], [3.00, 0.026],
          [3.56, -0.012], [3.84, 0.002], [4.20, 0.032], [4.68, 0.028]
        ], smooth) * bounceOn;
        const swayZ = (Math.sin(local * 2.85 + 0.4) * 0.009 + Math.sin(local * 1.15) * 0.006) * bounceOn;
        const rotX3D = Math.sin(local * 2.55) * 0.032 * bounceOn;
        const rotY3D = Math.cos(local * 1.75 + 0.8) * 0.042 * bounceOn;
        const cam3D = { x: Math.sin(local * 1.6) * 0.008 * bounceOn, y: bounceY * 0.72, z: Math.sin(local * 2.2) * 0.018 * bounceOn, rotX: rotX3D, rotY: rotY3D, rotZ: swayZ };

        const camRot = pw(local, [
          [0.00, 0.000], [1.28, 0.000], [1.52, -0.080], [1.64, -0.155], [1.84, -0.192],
          [2.16, -0.170], [2.72, -0.150], [2.88, -0.095], [3.08, -0.065], [3.56, -0.055], [4.68, -0.052]
        ], smooth) + swayZ;
        const camZoom = pw(local, [
          [0.00, 1.00], [1.28, 1.00], [1.52, 1.15], [1.64, 1.44], [1.84, 1.62],
          [2.16, 1.58], [2.72, 1.60], [2.88, 1.88], [3.08, 2.08], [3.56, 2.20], [4.68, 2.24]
        ], smooth) * (1 + Math.sin(local * 1.9) * 0.014 * bounceOn);
        const camTx = pw(local, [
          [0.00, facePx], [1.28, facePx], [1.52, 0.48], [1.64, 0.30], [1.84, 0.195],
          [2.16, 0.192], [2.72, 0.185], [2.88, 0.090], [3.08, 0.018], [3.56, -0.022], [4.68, -0.026]
        ], smooth) + cam3D.x + shiftXFrac;
        const camTy = pw(local, [
          [0.00, facePy], [1.28, facePy], [1.52, 0.36], [1.64, 0.43], [1.84, 0.495],
          [2.16, 0.490], [2.72, 0.495], [2.88, 0.505], [3.08, 0.515], [3.56, 0.525], [4.68, 0.530]
        ], smooth) + bounceY + shiftYFrac;

        const tilt1Blur = Math.sin(span(local, 1.24, 1.82) * Math.PI) * 0.55;
        const tilt2Blur = Math.sin(span(local, 2.62, 3.20) * Math.PI) * 0.95;
        if (local < 4.68) {
          panBlurX = tilt2Blur * -0.25;
          zoomBlur = Math.max(tilt1Blur, tilt2Blur);
          hazeAmt = Math.max(tilt1Blur * 0.30, tilt2Blur * 0.42);
        }

        const drawWorld = (g) => {
          const pHero = plane3DTransform(0, cam3D, w, h);
          const pMid = plane3DTransform(-h * 0.28, cam3D, w, h);
          g.save();
          g.translate(w * camTx + pHero.dx * 0.2, h * camTy + pHero.dy * 0.2);
          g.rotate(camRot);
          g.transform(1, Math.sin(rotX3D) * 0.18, Math.sin(rotY3D) * 0.12, 1, 0, 0);
          g.scale(camZoom * pHero.scale, camZoom * pHero.scale);
          g.translate(-w * facePx, -h * facePy);

          if (local < 2.95) {
            g.save();
            g.translate(pMid.dx * 0.28, pMid.dy * 0.28);
            drawFireStreaks(g, w, h, sec, (1 - smooth(span(local, 0, 0.55))) * 0.45, 'back');
            drawAct4Group(g, 3.32 + local, local);
            g.restore();
          }

          const ypCx = pw(local, [[0.00, 1.08], [0.25, 0.74], [0.52, 0.585], [0.90, 0.545], [4.70, 0.545]], smooth);
          const ypBot = pw(local, [[0.00, 1.30], [0.25, 1.22], [0.52, 1.08], [0.90, 1.07], [4.70, 1.07]], smooth);
          const ypH = pw(local, [[0.00, 1.45], [0.25, 1.34], [0.52, 1.15], [0.90, 1.12], [4.70, 1.12]], smooth);
          const ypBlur = pw(local, [[0.00, 9.0], [0.25, 4.2], [0.52, 0.8], [0.90, 0.0]], smooth);
          const yp = local > 0.72 && local < 1.42 ? ypR2 : ypR1;
          drawCutoutBottom(g, yp, w, h, ypCx, ypBot, ypH, 1.0, 1.0, ypBlur);

          if (local < 2.02) {
            const mCx = pw(local, [[0.00, 0.69], [0.16, 0.57], [0.32, 0.48], [0.52, 0.415], [0.88, 0.375], [1.28, 0.375]], smooth);
            const mY = pw(local, [[0.00, 0.540], [0.16, 0.555], [0.32, 0.575], [0.52, 0.568], [0.88, 0.555], [1.28, 0.545]], smooth);
            const mScale = pw(local, [[0.00, 1.62], [0.16, 1.42], [0.32, 1.26], [0.52, 1.08], [0.88, 1.00]], smooth);
            const mRot = pw(local, [[0.00, -0.175], [0.16, -0.125], [0.32, -0.075], [0.52, -0.022], [0.88, 0.000]], smooth);
            const mAlpha = pw(local, [[0.00, 0.45], [0.16, 0.94], [0.32, 1.00], [1.65, 0.96], [1.98, 0.0]], smooth);
            const mBlur = pw(local, [[0.00, 5.5], [0.16, 2.2], [0.32, 1.2], [0.52, 0.4], [0.88, 0.0]], smooth);
            const canF = typeof g.filter === 'string';
            g.save();
            if (canF && mBlur > 0.3) g.filter = `blur(${mBlur.toFixed(1)}px)`;
            g.translate(w * mCx, h * mY); g.rotate(mRot); g.scale(mScale, mScale);
            drawBurnishedGoldSerif(g, 'Made him', 0, 0, h * 0.195, 'center', mAlpha, { scaleX: 0.91, weight: 400, accent });
            if (canF) g.filter = 'none';
            g.restore();

            const bRevP = span(local, 0.44, 0.66);
            drawBrushHighlight(g, w * 0.080, h * 0.796, w * 0.244, h * 0.078, '#f8fc04', span(local, 0.62, 0.92), 1.2);
            drawBrushHighlight(g, w * 0.502, h * 0.795, w * 0.398, h * 0.080, '#f8fc04', span(local, 0.66, 0.96), 3.7);
            drawVerticalRevealText(g, (gc, oy) => drawCrispWhiteSerif(gc, 'bitter and resentful', w * 0.079, h * 0.714 + oy, h * 0.172, 'left', 1, { scaleX: 0.96, weight: 400 }), w, h * 0.714, h * 0.172, bRevP);
          }

          drawDustMotes(g, w, h, sec, 84, true, cam3D);
          g.restore();
        };

        drawDirectionalSmear(targetCtx, w, h, smearAmt, -smearAmt * 0.08, drawWorld, 'smearSuffer');

        if (local >= 1.90) {
          const pTxt = plane3DTransform(h * 0.14, cam3D, w, h);
          const drawSufferTxt = (tctx) => {
            const sX = pw(local, [[1.90, 0.405], [2.72, 0.400], [2.94, 0.300], [3.20, 0.244], [4.68, 0.240]], smooth) + shiftXFrac;
            const sY1 = pw(local, [[1.90, 0.460], [2.72, 0.456], [2.94, 0.440], [3.20, 0.428], [4.68, 0.424]], smooth) + shiftYFrac;
            const sLine = pw(local, [[1.90, 0.072], [3.20, 0.084], [4.68, 0.086]], smooth);
            const sSize = pw(local, [[1.90, 0.082], [2.72, 0.085], [3.04, 0.094], [3.34, 0.100], [4.68, 0.102]], smooth);
            const sRot = pw(local, [[1.90, -0.082], [2.72, -0.086], [3.20, -0.068], [4.68, -0.065]], smooth) + swayZ * 1.15;
            const yaw = pw(local, [[1.90, 0.16], [2.72, 0.12], [3.40, -0.02], [4.68, -0.03]], smooth) + Math.sin(rotY3D) * 0.65;
            const pad = w * 0.02, bw = Math.ceil(w * 0.96), bh = Math.ceil(h * 0.40);
            const sb = getBuf('sufferBuf', bw, bh);
            sb.ctx.clearRect(0, 0, bw, bh);
            const baseY = h * 0.12;
            drawCrispWhiteSerif(sb.ctx, typeOn('Why he had to suffer', span(local, 1.92, 2.40)), pad, baseY, h * sSize, 'left', 1, { weight: 400, scaleX: 1.00, ls: -0.035 });
            drawCrispWhiteSerif(sb.ctx, typeOn("for his family's failing fortunes?", span(local, 2.42, 3.36)), pad, baseY + h * sLine, h * sSize, 'left', 1, { weight: 400, scaleX: 0.90, ls: -0.035 });
            tctx.save();
            tctx.translate(w * sX + pTxt.dx * 0.55 - pad, h * sY1 + pTxt.dy * 0.55 + bounceY * h * 0.78 - baseY);
            tctx.translate(pad, baseY); tctx.rotate(sRot); tctx.scale(pTxt.scale, pTxt.scale); tctx.translate(-pad, -baseY);
            const N = 56, sliceW = bw / N;
            for (let i = 0; i < N; i++) {
              const u = (i + 0.5) / N;
              const sc = 1 + yaw * (0.5 - u);
              tctx.drawImage(sb.c, i * sliceW, 0, sliceW + 1, bh, i * sliceW, baseY - baseY * sc, sliceW + 1, bh * sc);
            }
            tctx.restore();
          };
          if (smearAmt > 0.005) {
            drawDirectionalSmear(targetCtx, w, h, smearAmt * 1.15, -smearAmt * 0.10, drawSufferTxt, 'smearSufTxt');
          } else {
            overlayFn = drawSufferTxt;
          }
        }
      };

      // Helper to render the continuous smoking Young Ponzi + "born ? rich" -> "Enjoy a life of leisure" world
      // P1 FIX: Replaced reversed pullBack shrink with TRUE FORWARD ZOOM PUNCH #2 (local 7.64 -> 7.88s / ref 86.20 -> 86.44s)!
      const renderBornLeisureWorld = (targetCtx, worldShiftX = 0, smearAmt = 0) => {
        const billsLocal = Math.max(0, local - 4.72);
        const punch2 = smooth(span(local, 7.60, 7.90)); // Forward zoom punch! NEVER pulls back!
        const driftSlow = span(local, 6.45, 7.60);
        const driftPost = span(local, 7.90, 8.28);
        const figCx = mix(0.625, 1.050, whip2P) + punch2 * 0.056 + driftPost * 0.012 - driftSlow * 0.008 + worldShiftX;
        const ypDrawCx = figCx - 0.102;
        const ypScale = mix(1.06, 1.29, whip2P) * mix(1.0, 1.12, punch2);
        const ypBot = mix(1.03, 1.13, whip2P) + punch2 * 0.08;
        const bobY = Math.sin(local * 2.15) * 0.008 * h + (driftSlow * -0.022 + driftPost * 0.020) * h;
        const settleScale = 1.0 + (1 - easeOutCubic(span(local, 4.90, 5.36))) * 0.07;
        const inLeisure = local >= 6.06;
        const faceExcl = inLeisure ? 0.58 : 1.5;

        const drawWorld = (g) => {
          // Continuous 3D tumbling dollar-bill rain (back pass — thinned during Enjoy so stage stays calm & clean!)
          drawTumblingBills(g, bills, w, h, billsLocal, smooth(span(local, 4.76, 5.10)), 'back', worldShiftX * w * 0.45, 1.5, inLeisure);

          g.save();
          g.translate(0, bobY);
          drawCutoutBottom(g, ypC1, w, h, ypDrawCx, ypBot, 1.06 * settleScale, ypScale, 1.0);
          const smokeP = smooth(span(local, 4.80, 5.34));
          drawCutoutBottom(g, ypC2, w, h, ypDrawCx, ypBot, 1.06 * settleScale, ypScale, Math.max(smokeP, punch2));
          drawPipeSmokePlume(g, w * (figCx - 0.04), h * 0.55, w, h, sec, Math.max(smokeP * (1 - whip2P * 0.35), 0.72));
          g.restore();

          // "born ? rich" arrives ALREADY FORMED inside Whip #1, holds tightly around ?, then whips off RIGHT in Whip #2!
          const bGroupX = (0.618 + worldShiftX + whip2P * 1.18) * w;
          if (bGroupX < w * 1.65 && bGroupX > -w * 0.65) {
            const bY = h * 0.695 + bobY * 1.15;
            drawBurnishedGoldSerif(g, '?', bGroupX, h * 0.595 + bobY, h * 0.48, 'center', 1.0, { weight: 700, scaleX: 0.90, accent: '#fff014', ambientGlow: 'rgba(255,215,35,0.28)' });
            drawCrispWhiteSerif(g, 'born', bGroupX - w * 0.011, bY, h * 0.195, 'right', 1.0, { weight: 400, scaleX: 0.90 });
            drawCrispWhiteSerif(g, 'rich', bGroupX + w * 0.011, bY, h * 0.195, 'left', 1.0, { weight: 400, scaleX: 0.90 });
          }

          // Foreground blurred bills strictly excluded left of x=0.58w during Enjoy so NOTHING crosses Young Ponzi's face!
          drawTumblingBills(g, bills, w, h, billsLocal, smooth(span(local, 4.84, 5.18)) * 0.85, 'front', worldShiftX * w * 0.85, faceExcl, inLeisure);
        };

        drawDirectionalSmear(targetCtx, w, h, smearAmt, 0, drawWorld, 'smearBorn');

        // P3 + P4 FIX: "Enjoy a life of leisure without having / to worry about a job or money?"
        // Forward-zooming size (0.075 -> 0.083h), -1.05 deg CCW tilt, tight 0.855x leading, soft horizontal feathered reveal!
        if (local >= 6.08) {
          const dIn = easeOutExpo(span(local, 8.18, 8.28));
          const enjoyOffX = (1 - easeOutCubic(span(local, 6.26, 6.50))) * -w * 0.06;
          const tSize = h * mix(0.075, 0.083, punch2);
          const leading = tSize * 0.855;
          const tX = w * mix(0.145, 0.118, punch2) + enjoyOffX + (driftPost * 0.018 - driftSlow * 0.012) * w;
          const tY = h * pw(local, [[6.36, 0.478], [7.60, 0.440], [7.88, 0.472], [8.28, 0.498]], smooth);

          if (dIn > 0.01) {
            const dY = mix(h * 0.78, h * 0.48, dIn);
            drawBurnishedGoldSerif(targetCtx, '$', w * 0.568, dY, h * 0.54 * mix(0.75, 1.0, dIn), 'center', dIn, { weight: 700, scaleX: 0.90, accent: '#ffed14', ambientGlow: 'rgba(255,215,35,0.28)' });
          }

          targetCtx.save();
          targetCtx.translate(tX, tY);
          targetCtx.rotate(-1.05 * Math.PI / 180);
          drawHorizontalRevealText(targetCtx, 'Enjoy a life of leisure without having', 0, 0, tSize, span(local, 6.08, 7.28), { weight: 400, scaleX: 0.91, feather: 0.48 });
          if (local >= 7.38) {
            drawHorizontalRevealText(targetCtx, 'to worry about a job or money?', 0, leading, tSize, span(local, 7.38, 8.28), { weight: 400, scaleX: 0.91, feather: 0.48 });
          }
          targetCtx.restore();
        }
      };

      if (local < 4.62) {
        renderSufferWorld(ctx, 0, 0, 0);
        if (capture) capture({ id: local < 1.8 ? 'young-ponzi-bitter' : 'young-ponzi-suffer', label: 'Young Ponzi Pipe', x: w * 0.5, y: h * 0.52, width: w * 0.48, height: h * 0.90, visible: true });
      } else if (local <= 5.18) {
        // WHIP #1 (simultaneous continuous overlap — zero fade cut!):
        const outShiftX = whip1P * 1.42;
        const inShiftX = (whip1P - 1.0) * 1.08;
        const smear = whip1Vel * 0.14;
        panBlurX = whip1Vel * 0.52;
        renderSufferWorld(ctx, outShiftX, -whip1P * 0.05, smear);
        renderBornLeisureWorld(ctx, inShiftX, smear * 0.88);
        if (capture) capture({ id: 'ponzi-whip-1', label: 'Whip Transition 1', x: w * 0.5, y: h * 0.50, width: w * 0.56, height: h * 0.88, visible: true });
      } else {
        const smear2 = whip2Vel * 0.14;
        const punch2Kick = local >= 7.58 && local <= 7.90 ? Math.sin(span(local, 7.58, 7.90) * Math.PI) * 0.28 : 0;
        const exitSlam = smooth(span(local, 8.10, 8.28));
        panBlurX = whip2Vel * 0.58;
        zoomBlur = Math.max(punch2Kick, exitSlam * 0.80);
        renderBornLeisureWorld(ctx, 0, smear2);
        if (capture) capture({ id: isLeisure ? 'ponzi-dollar-slam' : 'ponzi-born-rich', label: 'Young Ponzi Finale', x: w * 0.55, y: h * 0.50, width: w * 0.48, height: h * 0.88, visible: true });
      }
      return { zoomBlur, panBlurX, haze: hazeAmt, overlay: overlayFn, vigInner: 0.26, vigAlpha: 0.56 };
    }

    // === ACTS 7–10 CONTINUATION (20.40 -> 37.00s | mapped 1:1 to REF 88.20 -> 104.80s!) ===
    const t = sec - 20.40;

    // Helper: faint chalk math formulas (E=mc², ∫, π, Σ) drifting in dark crimson background behind woman
    const drawMathChalk = (g, alpha) => {
      if (alpha <= 0.01) return;
      g.save();
      g.globalAlpha = clamp(alpha);
      g.fillStyle = '#f2eef0';
      const eqs = [
        ['E = mc²', 0.56, 0.24, 0.088, -0.06], ['E = mc²', 0.78, 0.44, 0.070, 0.05],
        ['E = mc²', 0.42, 0.58, 0.054, -0.03], ['E = mc²', 0.84, 0.16, 0.048, -0.08],
        ['∑ xᵢ = μ', 0.62, 0.66, 0.050, 0.04], ['Δy / Δx', 0.47, 0.14, 0.046, -0.04],
        ['a² + b² = c²', 0.66, 0.48, 0.044, -0.05], ['E = mc²', 0.26, 0.34, 0.062, 0.03],
        ['∫ f(x)dx', 0.86, 0.70, 0.052, -0.04], ['π ≈ 3.14', 0.36, 0.76, 0.042, 0.02],
      ];
      for (const [txt, fx, fy, fs, rot] of eqs) {
        g.save();
        g.translate(w * (fx + Math.sin(t * 0.4 + fy * 8) * 0.01), h * (fy + Math.cos(t * 0.35 + fx * 6) * 0.008));
        g.rotate(rot);
        g.font = `italic 400 ${(h * fs).toFixed(1)}px "Georgia", serif`;
        g.fillText(txt, 0, 0);
        g.restore();
      }
      g.restore();
    };

    // Helper: rich deep-crimson & amber roaring flame wall (NO washed-out white screen glare!)
    const drawRoaringFlames = (g, riseFrac, intensity = 1, sideWrapOnly = false) => {
      if (riseFrac <= 0.01) return;
      g.save();
      if (!sideWrapOnly) {
        const bg = g.createLinearGradient(0, h, 0, 0);
        bg.addColorStop(0.00, `rgba(180, 48, 4, ${(0.88 * intensity).toFixed(3)})`);
        bg.addColorStop(0.45, `rgba(92, 14, 2, ${(0.72 * intensity).toFixed(3)})`);
        bg.addColorStop(1.00, `rgba(18, 2, 1, ${(0.55 * intensity).toFixed(3)})`);
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
      }
      g.globalCompositeOperation = 'screen';
      const baseTop = h * (1.06 - riseFrac * 0.96);
      const fg = g.createLinearGradient(0, h, 0, baseTop - h * 0.14);
      fg.addColorStop(0.00, `rgba(255, 138, 12, ${(0.56 * intensity).toFixed(3)})`);
      fg.addColorStop(0.32, `rgba(205, 52, 6, ${(0.48 * intensity).toFixed(3)})`);
      fg.addColorStop(0.72, `rgba(96, 12, 2, ${(0.28 * intensity).toFixed(3)})`);
      fg.addColorStop(1.00, 'rgba(0,0,0,0)');
      g.fillStyle = fg;
      g.fillRect(0, Math.max(0, baseTop - h * 0.18), w, h);
      // Organic tongues concentrated along bottom & left/right margins
      for (let i = 0; i < 18; i++) {
        const s = i * 4.31 + 1.7;
        const sideBias = sideWrapOnly ? (i % 2 === 0 ? hash(s) * 0.28 : 0.72 + hash(s) * 0.28) : (hash(s) * 1.12 - 0.06);
        const fx = (sideBias + Math.sin(t * (3.1 + (i % 3)) + s) * 0.020) * w;
        const fh = h * (0.26 + hash(s + 2) * 0.44) * riseFrac * (0.85 + 0.15 * Math.sin(t * (6.2 + i * 0.7) + s));
        const fw = w * (0.055 + hash(s + 5) * 0.075);
        const fy = h - fh * (sideWrapOnly ? 0.45 : 0.30);
        const rg = g.createRadialGradient(fx, fy, fw * 0.08, fx, fy, Math.max(fw, fh * 0.62));
        rg.addColorStop(0.0, `rgba(255, 148, 22, ${(0.52 * intensity).toFixed(3)})`);
        rg.addColorStop(0.45, `rgba(185, 38, 4, ${(0.34 * intensity).toFixed(3)})`);
        rg.addColorStop(1.0, 'rgba(0,0,0,0)');
        g.fillStyle = rg;
        g.fillRect(fx - fw * 1.6, fy - fh, fw * 3.2, fh * 2);
      }
      g.restore();
    };

    // === ACT 7 + 7B + 7C: TEENAGER CW Spin -> Coin Hand Parallax -> COLLEGE -> Woman Slide + Math Chalk (t = 0.00 -> 10.00s) ===
    if (t < 11.75) {
      // Phase 1: TEENAGER CW spin-in (POSITIVE angle! +42deg -> 0deg, 4.2x -> 1.00x)
      // Phase 2: Two-layer parallax coin-hand (bg shrinks 1.00x -> 0.77x -> zooms back 1.01x -> 1.53x!)
      // Phase 3: COLLEGE 1-frame cut-off (4.76) + 3-frame L->R wipe-on (4.80..4.88), left pan -0.201w + 16% dim!
      const bgScale = pw(t, [
        [0.00, 4.20], [0.24, 3.80], [0.40, 2.08], [0.60, 1.40], [0.88, 1.09], [1.28, 1.00], [1.64, 1.00],
        [2.00, 0.84], [2.40, 0.77], [3.56, 0.77], [3.84, 0.85], [4.00, 1.01], [4.60, 1.46], [4.96, 1.53], [11.75, 1.53]
      ], smooth);
      const bgRotDeg = pw(t, [
        [0.00, 46.0], [0.24, 34.5], [0.40, 17.5], [0.60, 6.4], [0.88, 2.0], [1.28, 0.0], [11.75, 0.0]
      ], smooth);
      const bgPanX = pw(t, [
        [0.00, 0.0], [5.24, 0.0], [5.60, -0.09], [5.72, -0.145], [6.20, -0.201], [11.75, -0.215]
      ], smooth);
      const bgDim = pw(t, [
        [0.00, 1.0], [5.24, 1.0], [6.20, 0.83], [7.80, 0.58], [10.0, 0.45]
      ], smooth);

      // Draw background crimson arch + TEENAGER/COLLEGE + suitcase Ponzi
      ctx.fillStyle = '#0d0101';
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w * (0.50 + bgPanX), h * 0.50);
      ctx.rotate(bgRotDeg * Math.PI / 180);
      ctx.scale(bgScale, bgScale);
      ctx.translate(-w * 0.50, -h * 0.50);

      ctx.drawImage(getCrimsonArch(archImg, w, h), 0, 0, w, h);
      drawDustMotes(ctx, w, h, sec, 26, false);

      // TEENAGER (0..4.76) -> 1-frame cut OFF -> 3-frame L->R wipe COLLEGE (4.80..8.10)
      if (t < 4.76) {
        drawBurnishedGoldSerif(ctx, teenWord, w * 0.502, h * 0.350, h * 0.215, 'center', 1.0, { scaleX: 0.72, weight: 700, accent, ambientGlow: 'rgba(255,195,18,0.34)' });
      } else if (t >= 4.80 && t < 8.30) {
        const colAlpha = 1 - smooth(span(t, 6.80, 8.20));
        const colWipe = clamp(span(t, 4.78, 4.90));
        const colWord = 'COLLEGE';
        if (colAlpha > 0.01) {
          ctx.save();
          if (colWipe < 0.99) {
            ctx.beginPath();
            ctx.rect(w * 0.20, 0, w * 0.60 * colWipe, h);
            ctx.clip();
          }
          drawBurnishedGoldSerif(ctx, colWord, w * 0.504, h * 0.350, h * 0.215, 'center', colAlpha, { scaleX: 0.76, weight: 700, accent, ambientGlow: 'rgba(255,195,18,0.32)' });
          ctx.restore();
        }
      }

      // Ground shadow + black-and-white suitcase Ponzi
      const sg = ctx.createRadialGradient(w * 0.500, h * 0.99, w * 0.02, w * 0.500, h * 0.99, w * 0.14);
      sg.addColorStop(0, 'rgba(0,0,0,0.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg; ctx.fillRect(w * 0.34, h * 0.90, w * 0.33, h * 0.10);
      drawCutoutBottom(ctx, bwSuit, w, h, 0.500, 1.05, 1.14, 1.0, 1 - smooth(span(t, 6.80, 8.20)));
      ctx.restore();

      if (bgDim < 0.99) {
        ctx.fillStyle = `rgba(14, 2, 2, ${(1 - bgDim).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }

      // Faint glowing chalk E=mc² overlay + ghostly crimson blurred portrait peek behind woman (t = 6.40..10.20)
      if (t >= 6.20) {
        const chA = pw(t, [[6.20, 0.0], [6.60, 0.30], [7.60, 0.10], [8.80, 0.32], [9.80, 0.22], [11.40, 0.10]], smooth);
        drawMathChalk(ctx, chA);
        const peekA = pw(t, [[8.10, 0.0], [8.40, 0.14], [9.20, 0.16], [9.90, 0.08], [10.30, 0.0]], smooth);
        if (peekA > 0.01 && ready(beard)) {
          ctx.save();
          ctx.globalAlpha = peekA;
          ctx.globalCompositeOperation = 'screen';
          drawCutoutBottom(ctx, beard, w, h, 0.72, 1.06, 0.96, 1.0, 1.0, 10.0);
          ctx.restore();
          ctx.save();
          ctx.fillStyle = `rgba(110, 12, 10, ${(peekA * 0.65).toFixed(3)})`;
          ctx.fillRect(w * 0.45, 0, w * 0.55, h);
          ctx.restore();
        }
      }

      // Phase 2 foreground: Coin-Hand zoom BACK (1.64..2.40) -> Hold + word-by-word pop -> Zoom THROUGH (3.56..4.02)
      if (t >= 1.64 && t <= 4.04) {
        const inScale = pw(t, [[1.64, 3.80], [1.84, 2.25], [2.00, 1.48], [2.25, 1.06], [2.55, 1.00]], easeOutCubic);
        const outScale = pw(t, [[3.56, 1.00], [3.72, 1.24], [3.84, 2.15], [3.96, 3.80]], smooth);
        const hScale = t < 3.56 ? inScale : outScale;
        const hBlur = t < 3.56
          ? pw(t, [[1.64, 14.0], [1.92, 7.5], [2.16, 2.4], [2.38, 0.0]], smooth)
          : pw(t, [[3.56, 0.0], [3.72, 5.5], [3.88, 13.0]], smooth);
        const hAlpha = t > 3.88 ? (1 - span(t, 3.88, 4.02)) : smooth(span(t, 1.64, 1.82));
        drawCutoutBottom(ctx, coinHand, w, h, 0.504, 1.01 + (hScale - 1) * 0.24, 1.02, hScale, hAlpha, hBlur);

        // Exact 0.20s word-by-word pop cadence on left!
        if (t >= 2.54) {
          const txtOutX = t >= 3.56 ? -span(t, 3.56, 3.88) * w * 0.14 : 0;
          const txtOutA = t >= 3.56 ? (1 - span(t, 3.56, 3.86)) : 1.0;
          const tx = w * 0.078 + txtOutX;
          drawCrispWhiteSerif(ctx, 'following', tx, h * 0.440, h * 0.088, 'left', txtOutA, { weight: 400, scaleX: 0.90 });
          if (t >= 2.76) {
            const l2 = t >= 2.96 ? "his father's" : 'his';
            drawCrispWhiteSerif(ctx, l2, tx, h * 0.528, h * 0.088, 'left', txtOutA, { weight: 400, scaleX: 0.90 });
          }
          if (t >= 3.16) {
            drawCrispWhiteSerif(ctx, 'death', tx, h * 0.616, h * 0.088, 'left', txtOutA, { weight: 400, scaleX: 0.90 });
          }
        }
      }

      // Phase 3 foreground: Woman slides IN from right (5.56..6.20), holds, then slides LEFT (7.00..8.20)!
      // Note: woman-college.webp bbox cx = 0.734 -> offset -0.228 to place torso at target cx
      if (t >= 5.56) {
        const wTorsoCx = pw(t, [
          [5.56, 1.24], [5.72, 0.85], [6.00, 0.73], [6.20, 0.70], [7.00, 0.70], [8.20, 0.30], [11.75, 0.28]
        ], smooth);
        const wDrawCx = wTorsoCx - 0.225;
        const wScale = pw(t, [[5.56, 1.02], [7.00, 1.00], [8.20, 0.96]], smooth);
        const wBlur = pw(t, [[5.56, 6.0], [5.95, 3.8], [6.30, 0.0], [7.20, 0.0], [7.60, 2.2], [8.20, 0.0]], smooth);
        drawCutoutBottom(ctx, womanImg, w, h, wDrawCx, 1.01, 1.00, wScale, 1.0, wBlur);
      }

      // Act 8B: Organic bright cream-white cloud sweep revealing man-profile + burnt-orange "Other / Plans" (t = 10.00..11.75)
      if (t >= 9.95) {
        const clP = smooth(span(t, 9.98, 10.48));
        const clLeftX = mix(1.04, 0.36, clP) * w - smooth(span(t, 11.40, 11.75)) * w * 0.42;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(w * 1.1, h * 1.1);
        ctx.lineTo(clLeftX, h * 1.1);
        for (let i = 14; i >= 0; i--) {
          const fy = i / 14;
          const jag = Math.sin(fy * 11.2 + t * 1.8) * w * 0.032 + Math.cos(fy * 19.5) * w * 0.018;
          ctx.lineTo(clLeftX + jag + fy * w * 0.02, fy * h);
        }
        ctx.lineTo(w * 1.1, -h * 0.1);
        ctx.closePath();
        ctx.clip();

        // Warm cream cloud sky (#E9ECDB) + bigger man-profile silhouette
        ctx.fillStyle = '#e9ecdb';
        ctx.fillRect(0, 0, w, h);
        drawCutoutBottom(ctx, manProf, w, h, 0.52, 1.04, 1.12, 1.0);

        // Heavy condensed burnt-orange "Other / Plans" (#DE5812)
        if (t >= 10.35) {
          const opP = easeOutCubic(span(t, 10.35, 10.65));
          const opSc = mix(0.95, 1.05, span(t, 10.35, 11.55));
          ctx.save();
          ctx.globalAlpha = 0.88 * opP;
          ctx.globalCompositeOperation = 'multiply';
          ctx.translate(w * 0.415, h * 0.27);
          ctx.scale(opSc, opSc);
          ctx.font = `900 ${(h * 0.43).toFixed(1)}px "Impact", "Arial Black", sans-serif`;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#de5812';
          ctx.fillText('Other', 0, 0);
          ctx.fillText('Plans', w * 0.02, h * 0.38);
          ctx.restore();
        }
        ctx.restore();

        // Soft glowing billowing cream cloud edge highlight along seam
        if (clP < 0.99 || t > 11.35) {
          const eg = ctx.createLinearGradient(clLeftX - w * 0.09, 0, clLeftX + w * 0.09, 0);
          eg.addColorStop(0, 'rgba(233,236,219,0)');
          eg.addColorStop(0.5, 'rgba(255,255,246,0.92)');
          eg.addColorStop(1, 'rgba(233,236,219,0)');
          ctx.fillStyle = eg;
          ctx.fillRect(clLeftX - w * 0.09, 0, w * 0.18, h);
        }
      }

      // White bloom wipe transition into Classroom (peaks at t = 11.75)
      const bloomIn = smooth(span(t, 11.48, 11.75));
      if (bloomIn > 0.01) {
        ctx.fillStyle = `rgba(244, 244, 224, ${(bloomIn * 0.92).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }

      if (capture) capture({ id: t < 4.76 ? 'ponzi-teenager' : (t < 6.0 ? 'ponzi-college' : 'ponzi-other-plans'), label: t < 4.76 ? 'TEENAGER & Coins' : 'COLLEGE & Other Plans', x: w * 0.50, y: h * 0.50, width: w * 0.72, height: h * 0.86, visible: true });
      const flashOut = t < 0.14 ? (1 - span(t, 0.0, 0.14)) * 0.55 : 0;
      return { zoomBlur: Math.max((1 - easeOutCubic(span(t, 0.0, 0.72))) * 0.92, t > 3.65 && t < 4.05 ? Math.sin(span(t, 3.65, 4.05) * Math.PI) * 0.55 : 0), haze: flashOut, vigInner: 0.34, vigAlpha: t >= 9.95 ? 0.16 : 0.44 };
    }

    // === ACT 9: Classroom + Chalkboard Yellow Text + Man in Chair (t = 11.75 -> 14.05s | REF 99.95 -> 102.25s) ===
    if (t < 14.05) {
      const cbZoom = pw(t, [[11.75, 1.44], [12.10, 1.38], [12.70, 1.28], [13.20, 1.06], [13.90, 0.96]], smooth);
      const cbDim = pw(t, [[11.75, 1.0], [13.60, 1.0], [14.05, 0.25]], smooth);
      ctx.fillStyle = '#181412';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(w * 0.5, h * 0.44);
      ctx.scale(cbZoom, cbZoom);
      ctx.translate(-w * 0.5, -h * 0.44);
      drawCover(ctx, classBg, w, h, 1.02, 0, 0, (1 - smooth(span(t, 11.75, 12.12))) * 12, cbDim);
      // Bright yellow chalk serif text (#F0F45F) centered cleanly inside the green chalkboard!
      const cbSize = h * 0.098;
      const cbX = w * 0.205;
      ctx.save();
      ctx.font = `400 ${cbSize.toFixed(1)}px "Georgia", "Libre Baskerville", serif`;
      ctx.fillStyle = '#f0f45f';
      ctx.shadowColor = 'rgba(0,0,0,0.52)'; ctx.shadowBlur = 7;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.globalAlpha = cbDim;
      ctx.fillText(typeOn('Instead of studying', span(t, 11.82, 12.28)), cbX, h * 0.405);
      if (t >= 12.50) {
        ctx.fillText(typeOn('and going to class', span(t, 12.50, 13.18)), cbX, h * 0.495);
      }
      ctx.restore();
      ctx.restore();

      // man-chair rises on bottom-right at t = 12.95, drifting cx 0.85 -> 0.79
      if (t >= 12.95) {
        const mcCx = pw(t, [[12.95, 0.89], [13.20, 0.85], [13.90, 0.79]], smooth);
        const mcY = pw(t, [[12.95, 1.18], [13.25, 1.02], [13.90, 1.03]], smooth);
        const mcH = pw(t, [[12.95, 0.88], [13.90, 0.82]], smooth);
        drawCutoutBottom(ctx, manChair, w, h, mcCx, mcY, mcH, 1.0, cbDim);
      }

      // White bloom fading out cleanly from Act 8B
      const bloomOut = 1 - smooth(span(t, 11.75, 12.10));
      if (bloomOut > 0.01) {
        ctx.fillStyle = `rgba(244, 244, 224, ${(bloomOut * 0.90).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
      if (capture) capture({ id: 'ponzi-classroom', label: 'Classroom Chalkboard', x: w * 0.50, y: h * 0.48, width: w * 0.76, height: h * 0.78, visible: true });
      return { zoomBlur: bloomOut * 0.35, vigInner: 0.36, vigAlpha: 0.32 };
    }

    // === ACT 10: Fire -> "burn through his savings" -> Burning $100 Bill + Umbrella Man (t = 14.05 -> 16.60s) ===
    if (t < 17.20) {
      ctx.fillStyle = '#140301';
      ctx.fillRect(0, 0, w, h);
      const fireRise = smooth(span(t, 14.05, 14.95));
      drawRoaringFlames(ctx, fireRise, 0.90, false);

      if (t >= 14.12 && t <= 15.10) {
        const bP = easeOutCubic(span(t, 14.15, 15.05));
        const bScale = mix(0.85, 2.55, bP * bP);
        const bRot = pw(t, [[14.15, 0.0], [14.50, 0.14], [14.85, -0.38]], smooth);
        const bA = 1 - smooth(span(t, 14.82, 15.08));
        ctx.save();
        ctx.translate(w * 0.36, h * 0.39);
        ctx.rotate(bRot);
        ctx.scale(bScale, bScale);
        drawBurnishedGoldSerif(ctx, 'burn through', 0, -h * 0.048, h * 0.105, 'center', bA, { weight: 400, scaleX: 0.90, accent: '#f1ee64' });
        drawBurnishedGoldSerif(ctx, 'his savings', 0, h * 0.048, h * 0.105, 'center', bA, { weight: 400, scaleX: 0.90, accent: '#e5a424' });
        ctx.restore();
      }

      const swirlOut = smooth(span(t, 16.65, 17.20));
      ctx.save();
      if (swirlOut > 0.01) {
        ctx.translate(w * (0.5 + swirlOut * 0.04), h * (0.5 - swirlOut * 0.04));
        ctx.rotate(swirlOut * 0.68);
        ctx.scale(1 + swirlOut * 0.72, 1 + swirlOut * 0.72);
        ctx.translate(-w * 0.5, -h * 0.5);
        ctx.globalAlpha = 1 - swirlOut * 0.90;
      }
      if (t >= 14.85) {
        const billA = smooth(span(t, 14.85, 15.18));
        const billSc = mix(1.00, 1.05, span(t, 15.10, 16.60));
        ctx.save();
        ctx.translate(w * 0.525, h * 0.50);
        ctx.rotate(5.2 * Math.PI / 180);
        ctx.scale(billSc * 0.84, billSc);
        ctx.globalAlpha = billA;
        if (ready(billBig)) {
          const bh = h * 1.04;
          const bw = bh * (billBig.naturalWidth / Math.max(1, billBig.naturalHeight));
          ctx.drawImage(billBig, -bw * 0.541, -bh * 0.5, bw, bh);
        }
        ctx.restore();
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = swirlOut > 0.01 ? `rgba(255, 138, 36, ${(0.42 + swirlOut * 0.34).toFixed(3)})` : 'rgba(245, 148, 86, 0.38)';
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
        if (swirlOut > 0.01) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = `rgba(255, 152, 24, ${(swirlOut * 0.36).toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }
        drawRoaringFlames(ctx, fireRise * 0.95, 0.72, true);
      }

      if (t >= 15.92) {
        const uP = easeOutCubic(span(t, 15.92, 16.45));
        const uBot = mix(1.08, 0.99, uP);
        const uH = mix(0.80, 0.88, uP);
        drawCutoutBottom(ctx, umbMan, w, h, 0.495, uBot, uH, 1.0, smooth(span(t, 15.92, 16.18)));
      }
      ctx.restore();

      if (capture) capture({ id: 'ponzi-fire-umbrella', label: 'Burning Bill & Umbrella', x: w * 0.50, y: h * 0.50, width: w * 0.60, height: h * 0.92, visible: true });
      return { zoomBlur: Math.max(t < 14.30 ? (1 - span(t, 14.05, 14.30)) * 0.45 : 0, swirlOut * 1.15), panBlurX: swirlOut * 0.35, vigInner: 0.30, vigAlpha: 0.42 };
    }

    // === ACTS 11–13 (37.00 -> 45.40s | mapped 1:1 to REF 104.80 -> 113.20s!) ===
    const u = sec - 37.00;

    // Helper: draw the full Restaurant scene (bg + blurred waiter + ponzi-wine + "fanciest restaurants in town")
    const renderRestaurant = (g, scaleMul = 1.0, rotDeg = 0.0, blurPx = 0, pivotY = 0.50, showText = true, fillCorners = false) => {
      g.save();
      g.translate(w * 0.5, h * pivotY);
      g.rotate(rotDeg * Math.PI / 180);
      g.scale(scaleMul, scaleMul);
      g.translate(-w * 0.5, -h * pivotY);

      const push = pw(u, [[0.50, 0.90], [1.25, 0.98], [2.00, 1.03], [2.65, 1.05]], smooth);
      // Overscale restaurant backdrop during swirl rotation so ZERO black corners ever appear!
      const cornerMul = fillCorners ? (1.0 + Math.abs(rotDeg) * 0.026 + Math.max(0, 1.0 - scaleMul) * 0.95) : 1.0;
      drawCover(g, restBg, w, h, 1.04 * push * cornerMul, 0, 0, 1.8 + blurPx, 1.06);
      drawDustMotes(g, w, h, sec, 26, true);

      // Blurred waiter on right (full-frame PNG cx=0.769 -> drawCx=0.536 matched corr=0.84)
      const wX = pw(u, [[0.55, 0.58], [1.25, 0.532], [2.00, 0.536], [2.65, 0.542]], smooth);
      drawCutoutBottom(g, waiterTray, w, h, wX, 1.005, 1.00, 0.99 * push, 1.0, 2.2 + blurPx);

      // Seated Ponzi holding wineglass (full-frame PNG matched corr=0.934 -> drawCx=0.488, hFrac=1.05 so hat breathes cleanly)
      const pSc = pw(u, [[0.50, 0.72], [0.85, 0.86], [1.25, 0.94], [2.00, 1.00], [2.65, 1.04]], smooth);
      drawCutoutBottom(g, ponziWine, w, h, 0.488, 1.010, 1.05, pSc, 1.0, blurPx * 0.7);

      // Golden italic serif "fanciest restaurants in town" (#F9EF2C)
      if (showText && u >= 0.72) {
        const txt = u < 1.05 ? 'fanciest restaurants' : (u < 1.38 ? 'fanciest restaurants in' : 'fanciest restaurants in town');
        const txtSize = h * pw(u, [[0.72, 0.080], [1.25, 0.092], [1.60, 0.098], [2.65, 0.100]], smooth);
        const txtRot = pw(u, [[0.72, -16.0], [1.05, -8.5], [1.25, -2.5], [1.52, 0.0]], easeOutCubic);
        g.save();
        g.translate(w * 0.500, h * 0.726);
        g.rotate(txtRot * Math.PI / 180);
        g.scale(0.99, 1.0);
        g.font = `italic 400 ${txtSize.toFixed(1)}px "Georgia", "Libre Baskerville", serif`;
        g.fillStyle = '#f9ef2c';
        g.shadowColor = 'rgba(12,6,2,0.86)'; g.shadowBlur = 7; g.shadowOffsetY = 2;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(txt, 0, 0);
        g.restore();
      }
      g.restore();
    };

    // Helper: draw full-height closed velvet curtains so hem covers stage floor behind seats
    const drawTheaterCurtains = (g, cOff) => {
      // curtain-left/right have velvet down to y=0.742 inside PNG -> bot=0.95, hFrac=1.28 covers cleanly behind aisle steps!
      drawCutoutBottom(g, curtL, w, h, 0.50 - cOff, 0.95, 1.28, 1.06);
      drawCutoutBottom(g, curtR, w, h, 0.50 + cOff, 0.95, 1.28, 1.06);
      if (cOff < 0.015) {
        const sg = g.createLinearGradient(w * 0.47, 0, w * 0.53, 0);
        sg.addColorStop(0, 'rgba(35,0,0,0)');
        sg.addColorStop(0.5, 'rgba(18,0,0,0.78)');
        sg.addColorStop(1, 'rgba(35,0,0,0)');
        g.fillStyle = sg;
        g.fillRect(w * 0.46, 0, w * 0.08, h * 0.62);
      }
    };

    // Helper: draw Opera Theater scene (curtains + seats + opera-woman + "the theater / or the opera")
    const renderTheater = (g, shiftX = 0) => {
      const punchZoom = pw(u, [[3.55, 2.02], [3.80, 1.92], [4.05, 1.44], [4.30, 1.14], [4.60, 1.03], [5.40, 1.00]], easeOutCubic);
      g.save();
      g.translate(w * (0.50 + shiftX), h * 0.50);
      g.scale(punchZoom, punchZoom);
      g.translate(-w * 0.50, -h * 0.50);

      drawCover(g, tBg, w, h, 1.02, 0, 0, 0, 0.62);
      drawTheaterCurtains(g, 0.0);

      // Subtle deep-burgundy shadow over bare aisle wood right behind seats
      g.fillStyle = 'rgba(36, 4, 4, 0.72)';
      g.fillRect(w * 0.34, h * 0.48, w * 0.32, h * 0.14);

      // Theater seats covering bottom half cleanly (y_top ~ 0.54h)
      drawCutoutBottom(g, tSeats, w, h, 0.50, 1.01, 1.04, 1.02);

      // Opera-glasses woman (full-frame PNG matched corr=0.941 -> drawCx=0.503, bot=1.04, hFrac=1.05)
      if (u >= 3.40) {
        const owX = pw(u, [[3.40, 0.78], [3.70, 0.54], [4.20, 0.508], [4.85, 0.503], [5.25, 0.495]], smooth);
        const owBlur = pw(u, [[3.40, 4.5], [3.75, 1.2], [4.05, 0.0]], smooth);
        drawCutoutBottom(g, operaW, w, h, owX, 1.04, 1.05, 1.02, 1.0, owBlur);
      }

      // Bright yellow italic serif "the theater / or the opera" (#F8F635) locked onto REF baseline!
      if (u >= 3.55) {
        const tSc = pw(u, [[3.55, 1.12], [4.15, 1.04], [4.65, 1.00], [5.25, 0.99]], easeOutCubic);
        const tx = w * pw(u, [[3.55, 0.040], [4.30, 0.044], [4.85, 0.046]], smooth);
        const ty = h * pw(u, [[3.55, 0.482], [4.30, 0.478], [4.85, 0.476]], smooth);
        g.save();
        g.translate(tx, ty);
        g.scale(tSc * 0.90, tSc);
        g.font = `italic 500 ${(h * 0.146).toFixed(1)}px "Georgia", "Libre Baskerville", serif`;
        g.fillStyle = '#f8f635';
        g.shadowColor = 'rgba(0,0,0,0.88)'; g.shadowBlur = 12; g.shadowOffsetY = 3;
        g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillText('the theater', 0, 0);
        g.fillText('or the opera', 0, h * 0.128);
        g.restore();
      }
      g.restore();
    };

    // Helper: draw Casino Blackjack + Dealers + Right Fan + Flowing Card Ribbon underneath Dealers!
    const renderCasino = (g, shiftX = 0) => {
      const cZoom = pw(u, [[5.72, 1.00], [8.35, 1.08]], smooth);
      g.save();
      g.translate(w * (0.50 + shiftX), h * 0.50);
      g.scale(cZoom, cZoom);
      g.translate(-w * 0.50, -h * 0.50);

      // Layer 1: High-contrast B&W Blackjack table background
      g.save();
      if (typeof g.filter === 'string') g.filter = 'grayscale(1) contrast(1.18) brightness(1.04)';
      drawCover(g, bjBg, w, h, 1.04, 0, 0, 0.4, 1.0);
      if (typeof g.filter === 'string') g.filter = 'none';
      g.restore();

      // Layer 2: Single crisp playing-card ribbon emerging UNDERNEATH dealers ONLY after u=6.20 (matched corr=0.899!)
      if (u >= 6.20) {
        const ribX = pw(u, [[6.20, 0.30], [6.95, 0.490], [8.05, 0.412]], smooth);
        const ribY = pw(u, [[6.20, 1.12], [6.95, 0.924], [8.05, 0.882]], smooth);
        const ribA = smooth(span(u, 6.20, 6.50));
        g.save();
        if (typeof g.filter === 'string') g.filter = 'brightness(1.06) contrast(1.06)';
        drawCutoutBottom(g, cardsRib, w, h, ribX, ribY, 0.85, 1.0, ribA);
        if (typeof g.filter === 'string') g.filter = 'none';
        g.restore();
      }

      // Layer 3: Two dealers cutout (full-frame PNG matched corr=0.969 -> drawCx 0.482 -> 0.438, hFrac=1.10)
      const dCx = pw(u, [[5.72, 0.490], [6.05, 0.482], [6.95, 0.460], [8.05, 0.438]], smooth);
      drawCutoutBottom(g, dealers, w, h, dCx, 1.032, 1.10, 1.0, 1.0);

      // Layer 4: Right-side 10-J-Q-K playing card fan flush at RIGHT edge
      if (u >= 5.72) {
        const fanP = easeOutCubic(span(u, 5.72, 6.04));
        const fanX = mix(0.62, 0.500, fanP);
        g.save();
        drawCutoutBottom(g, cardsFan, w, h, fanX, 1.05, 1.06, 1.02);
        g.restore();
      }
      g.restore();
    };

    // === ACT 11: Swirl into Restaurant (u = 0.00 -> 2.52s | REF 104.80 -> 107.32s) ===
    if (u < 2.52) {
      const swP = smoother(span(u, 0.56, 1.30));
      const rot = mix(-32.0, 0.0, swP);
      const sc = mix(0.60, 1.00, swP);
      const bl = (1 - swP) * 5.2;
      const zb = u < 1.02 ? Math.sin(span(u, 0.14, 1.02) * Math.PI) * 0.92 : 0;
      renderRestaurant(ctx, sc, rot, bl, 0.50, true, swP < 0.99);
      if (capture) capture({ id: 'ponzi-restaurant', label: 'Restaurant & Wine', x: w * 0.50, y: h * 0.50, width: w * 0.68, height: h * 0.84, visible: true });
      return { zoomBlur: zb, vigInner: 0.34, vigAlpha: 0.30 };
    }

    // === ACT 12: Restaurant Shrinks -> Closing Curtains + Seats + Opera Woman (u = 2.52 -> 5.34s | REF 107.32 -> 110.14s) ===
    if (u < 5.34) {
      if (u < 3.20) {
        drawCover(ctx, tBg, w, h, 1.02, 0, 0, 0, 0.62);
        // Restaurant shrinks neatly inside the closing velvet curtains (centered at y=0.38h)
        const shP = easeOutCubic(span(u, 2.50, 3.00));
        const rSc = mix(1.00, 0.48, shP);
        renderRestaurant(ctx, rSc, 0.0, 0, 0.38, u < 3.05, false);
        const closeP = easeOutCubic(span(u, 2.56, 3.12));
        const cOff = mix(0.34, 0.0, closeP);
        drawTheaterCurtains(ctx, cOff);
        // Deep-burgundy shadow over bare aisle wood once curtains are mostly shut
        if (closeP > 0.65) {
          ctx.fillStyle = `rgba(36, 4, 4, ${((closeP - 0.65) / 0.35 * 0.72).toFixed(3)})`;
          ctx.fillRect(w * 0.34, h * 0.48, w * 0.32, h * 0.14);
        }
        const seatY = pw(u, [[2.52, 1.18], [2.88, 1.02], [3.20, 1.01]], easeOutCubic);
        drawCutoutBottom(ctx, tSeats, w, h, 0.50, seatY, 1.04, 1.02);
      } else {
        renderTheater(ctx, 0);
      }
      if (capture) capture({ id: 'ponzi-opera-theater', label: 'Theater & Opera', x: w * 0.50, y: h * 0.50, width: w * 0.72, height: h * 0.86, visible: true });
      return { zoomBlur: u >= 3.50 && u <= 3.85 ? Math.sin(span(u, 3.50, 3.85) * Math.PI) * 0.42 : 0, vigInner: 0.34, vigAlpha: 0.34 };
    }

    // === ACT 13: Horizontal R->L Whip-Pan -> Casino Dealers + Card Fan + Card Ribbon (u = 5.34 -> 8.40s) ===
    const whipCasP = easeInOutCubic(span(u, 5.34, 5.72));
    const whipVel = u >= 5.34 && u <= 5.76 ? Math.sin(span(u, 5.34, 5.72) * Math.PI) : 0;
    if (u <= 5.74) {
      drawDirectionalSmear(ctx, w, h, whipVel * 0.12, 0, (g) => {
        renderTheater(g, -whipCasP * 1.15);
        renderCasino(g, (1 - whipCasP) * 1.15);
      }, 'smearCas');
    } else {
      renderCasino(ctx, 0);
    }
    if (capture) capture({ id: 'ponzi-casino-cards', label: 'Casino & Card Ribbon', x: w * 0.50, y: h * 0.50, width: w * 0.74, height: h * 0.88, visible: true });
    return { panBlurX: whipVel * -0.58, vigInner: 0.34, vigAlpha: 0.28 };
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
    if ((meta.haze || 0) > 0.01 && typeof ctx.filter === 'string') {
      // Hazy bloom ghost (NOT a gaussian blur): soft screen-blended glow of the frame during zoom punches
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(meta.haze, 0, 0.5);
      ctx.filter = 'blur(9px) brightness(1.18)';
      const hs = 1.03;
      ctx.drawImage(buf.c, (w - w * hs) * 0.5, (h - h * hs) * 0.5, w * hs, h * hs);
      ctx.filter = 'none';
      ctx.restore();
    }
    // Crisp text overlay stays sharp (original keeps text crisp while the scene smears during zoom punches)
    if (typeof meta.overlay === 'function') meta.overlay(ctx);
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
