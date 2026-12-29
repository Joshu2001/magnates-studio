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

  // Smooth piecewise evaluator for continuous world-space camera rigs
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
    const sig = `${w}x${h}|${ready(wallImg) ? wallImg.src : 'none'}|${variant}|v4`;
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
    const sig = `${w}x${h}|${ready(archImg) ? archImg.src : 'none'}|v4`;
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

  // Neutral-exposure radial zoom blur + directional horizontal whip-pan smear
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
      if (alpha >= 0.9) { ctx.shadowColor = 'rgba(244,232,18,0.35)'; ctx.shadowBlur = 8; }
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

  function drawGoldScript(ctx, text, x, y, size, color, align = 'left', alpha = 1, opts = {}) {
    if (alpha <= 0.01 || !text) return;
    const scaleX = opts.scaleX ?? 0.90;
    const shadowCol = opts.shadowColor ?? 'rgba(220, 168, 12, 0.48)';
    const shadowBlur = opts.shadowBlur ?? Math.min(22, size * 0.25);
    ctx.save();
    ctx.globalAlpha = clamp(alpha);
    ctx.translate(x, y);
    ctx.scale(scaleX, 1.0);
    ctx.font = `italic 700 ${size.toFixed(1)}px "Brush Script MT", "Snell Roundhand", "Apple Chancery", "Segoe Script", cursive`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.shadowColor = shadowCol;
    ctx.shadowBlur = shadowBlur;
    ctx.fillStyle = color;
    ctx.fillText(text, 0, 0);
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,250,195,0.16)';
    ctx.fillText(text, 0, -1);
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

  function drawSerif(ctx, text, x, y, size, color, align = 'left', alpha = 1, weight = 700, glow = null, opts = {}) {
    if (alpha <= 0.01 || !text) return;
    const italic = opts.italic ? 'italic ' : '';
    const scaleX = opts.scaleX ?? 1.0;
    ctx.save();
    ctx.globalAlpha = clamp(alpha);
    ctx.translate(x, y);
    ctx.scale(scaleX, 1.0);
    ctx.font = `${italic}${weight} ${size.toFixed(1)}px "Georgia", "Times New Roman", serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    if (glow) {
      ctx.shadowColor = glow;
      ctx.shadowBlur = Math.min(46, size * 0.30);
      ctx.fillStyle = color;
      ctx.fillText(text, 0, 0);
      ctx.shadowColor = 'rgba(255,238,90,0.45)';
      ctx.shadowBlur = Math.min(14, size * 0.08);
      ctx.fillText(text, 0, 0);
    } else {
      ctx.shadowColor = 'rgba(0,0,0,0.72)';
      ctx.shadowBlur = Math.min(18, size * 0.25);
      ctx.fillStyle = color;
      ctx.fillText(text, 0, 0);
    }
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
    if (layer === 'back') {
      drawCutoutBottom(ctx, bills, w, h, cx, 1.04, 1.12, mix(0.98, 1.14, smooth(p)), 0.84 * alphaMul, 1.6);
    } else {
      drawCutoutBottom(ctx, bills, w, h, cx + mix(-0.02, 0.03, p), 1.06, 1.24, mix(1.06, 1.26, smooth(p)), 0.26 * alphaMul, 4.8);
    }
  }

  // Golden horizontal flare streak during high-speed whip-pan transitions (matches 1:13.00 & 1:14.20)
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

    // === ACT 1: Charles Ponzi Intro + Hard Zoom Punch (0.00 -> 2.80s | ref 1:00.0 -> 1:03.2) ===
    if (sec < 2.80) {
      const punchP = smoother(span(sec, 1.55, 2.75));
      const zoom = mix(1.0, 1.24, punchP);
      const panX = mix(0.0, -w * 0.035, punchP);

      ctx.drawImage(getWallPlate(wallImg, w, h, 'dark'), 0, 0, w, h);
      const fireA = (1 - smooth(span(sec, 0.20, 1.15))) * 0.50;
      drawLeftFireFlicker(ctx, w, h, sec, fireA, false);
      drawCutoutBottom(ctx, ponziChair, w, h, 0.503 + panX / w, 1.015, 1.07, zoom);
      drawLeftFireFlicker(ctx, w, h, sec, fireA * 0.45, true);

      const tIn = span(sec, 0.22, 0.90);
      const tX = w * 0.475 + panX * 1.3;
      drawGoldScript(ctx, typeOn(nameTxt, tIn), tX, h * 0.705, h * 0.114 * mix(1.0, 1.12, punchP), '#f2c922', 'left', 1, { scaleX: 0.90 });
      drawWhiteScript(ctx, typeOn(dateTxt, span(sec, 0.58, 1.25)), tX + w * 0.02, h * 0.81, h * 0.074 * mix(1.0, 1.10, punchP), 'left', 1, 0.90);

      if (capture) capture({ id: 'ponzi-hero', label: 'Charles Ponzi Intro', x: w * 0.5, y: h * 0.54, width: w * 0.68, height: h * 0.85, visible: true });
      return { zoomBlur: smooth(span(sec, 1.95, 2.75)) * 0.80, vigInner: 0.26, vigAlpha: 0.54 };
    }

    // === STAGE A — CONTINUOUS HORIZONTAL 2.5D GALLERY PAN (2.80 -> 8.80s | ref 1:10.00 -> 1:15.20) ===
    // Single world coordinate X:
    //   Grandparents @ worldX = 0.00
    //   Merchant     @ worldX = -0.92 (slides IN from left as camera pans left!)
    //   Official     @ worldX = -1.96 (slides IN from left as camera pans left again!)
    if (sec < 8.80) {
      const local = sec - 2.80; // 0..6.0s maps to ref 1:10.00..1:15.20
      // World camera pan X (in canvas width units; moving negative shifts world RIGHT -> reveals objects entering LEFT)
      const camX = pw(local, [
        [0.00, 0.42],  // Grandma peeking on left edge (ref 1:10.00 -> 1:10.30)
        [0.65, 0.16],  // Grandma centered, grandfather emerging (ref 1:10.60)
        [1.15, 0.00],  // Both grandparents locked (ref 1:11.00 -> 1:11.60)
        [2.20, -0.02], // Cigar peeking left, "Successful Businessmen" slides in (ref 1:12.20)
        [2.95, -0.06], // Hold on Successful Businessmen (ref 1:12.80)
        [3.38, -1.08], // FAST WHIP-PAN LEFT -> Merchant slides IN, Grandparents exit cleanly RIGHT! (ref 1:13.20)
        [4.28, -1.08], // Hold Merchant + bills (ref 1:14.00)
        [4.68, -2.14], // FAST WHIP-PAN LEFT -> Official slides IN, Merchant exits RIGHT! (ref 1:14.40)
        [5.65, -2.16], // Hold Official + Public Officials + bills (ref 1:15.00)
        [6.00, -2.72]  // Whip-pan exit right! (ref 1:15.20)
      ], easeInOutExpo);

      // Dynamic horizontal whip velocity -> authentic directional motion blur!
      const whip1 = smooth(span(local, 2.95, 3.16)) * (1 - smooth(span(local, 3.16, 3.42)));
      const whip2 = smooth(span(local, 4.28, 4.48)) * (1 - smooth(span(local, 4.48, 4.74)));
      const whipOut = smooth(span(local, 5.65, 6.00));
      const panBlurX = (whip1 * -0.95) + (whip2 * -0.95) + (whipOut * -1.0);

      // Crossfade bright gallery wall -> moody dark crimson chamber as Merchant enters!
      const darkMix = smooth(span(local, 2.90, 3.55));
      ctx.drawImage(getWallPlate(wallImg, w, h, 'bright'), -camX * w * 0.12, 0, w, h);
      if (darkMix > 0.01) {
        ctx.save();
        ctx.globalAlpha = darkMix;
        drawMoodyCrimsonStage(ctx, w, h, sec, local > 4.2 ? 0.65 : 1.05);
        ctx.restore();
      }
      drawDustMotes(ctx, w, h, sec, 18, true);

      // World-space helper converting worldX -> screen cxFrac
      const wx = worldX => 0.50 + (worldX - camX);

      // 1. GRANDPARENTS (worldX = 0.00; reveals grandma FIRST, then grandfather!)
      const gpScreenX = wx(0.00);
      if (gpScreenX > -0.65 && gpScreenX < 1.38) {
        const bizP = smoother(span(local, 2.00, 2.55));
        const gpImg = local > 1.75 ? gpCigar : gpClean;
        const gpPush = mix(1.02, 1.09, smoother(span(local, 0.0, 2.95)));
        drawCutoutBottom(ctx, gpImg, w, h, gpScreenX - 0.048, 1.015, 1.06, gpPush);

        // Character-by-character write-on locked to grandparents' world space!
        const g1 = typeOn("Ponzi's grandparents", span(local, 0.78, 1.48));
        const g2 = typeOn('and great-grandparents', span(local, 1.25, 1.95));
        const gpShift = bizP * 0.34; // Slides off right edge as Successful Businessmen slides in!
        const gpOpts = { scaleX: 0.88, shadowColor: 'rgba(20,10,4,0.62)', shadowBlur: 12 };
        drawGoldScript(ctx, g1, w * (gpScreenX - 0.025 + gpShift), h * 0.56, h * 0.066, '#e5c13a', 'left', 1 - bizP * 0.15, gpOpts);
        drawGoldScript(ctx, g2, w * (gpScreenX - 0.032 + gpShift), h * 0.65, h * 0.062, '#e5c13a', 'left', 1 - bizP * 0.15, gpOpts);

        // "Successful Businessmen" slides in from left right across grandparents!
        if (bizP > 0.01) {
          const sbX = mix(-0.45, gpScreenX - 0.41, bizP);
          drawGoldScript(ctx, 'Successful Businessmen', w * sbX, h * 0.63, h * 0.100, '#fff024', 'left', 1, { scaleX: 0.92 });
        }
      }

      // 2. MERCHANT (worldX = -1.08; slides in from LEFT cleanly with zero cropped sliver!)
      const mScreenX = wx(-1.08);
      if (mScreenX > -0.65 && mScreenX < 1.65) {
        const mLocal = local - 3.30;
        drawBillsDepthPass(ctx, bills, w, h, clamp(mLocal / 1.1), mScreenX - 0.25, 'back', 0.95);
        drawCutoutBottom(ctx, merchant, w, h, mScreenX - 0.022, 1.03, 1.10, mix(0.98, 1.06, clamp(mLocal / 1.1)));
        const mt = typeOn('Merchants', span(local, 3.08, 3.55));
        drawGoldScript(ctx, mt, w * (mScreenX - 0.26), h * 0.685, h * 0.142, '#f7db18', 'left', 1, { scaleX: 0.88, shadowColor: 'rgba(0,0,0,0.68)', shadowBlur: 14 });
      }

      // 3. PUBLIC OFFICIAL (worldX = -2.14; slides in from LEFT next to merchant!)
      const oScreenX = wx(-2.14);
      if (oScreenX > -0.65 && oScreenX < 1.65) {
        const oLocal = local - 4.65;
        drawBillsDepthPass(ctx, bills, w, h, clamp(oLocal / 1.1), oScreenX, 'back', 1.0);
        drawCutoutBottom(ctx, official, w, h, oScreenX - 0.005, 1.01, 1.04, mix(0.97, 1.07, clamp(oLocal / 1.1)));
        const op1 = typeOn('Public', span(local, 4.42, 4.78));
        const op2 = typeOn('Officials', span(local, 4.55, 4.95));
        drawGoldScript(ctx, op1, w * (oScreenX - 0.255), h * 0.435, h * 0.168, '#f6db1a', 'left', 1, { scaleX: 0.90 });
        drawGoldScript(ctx, op2, w * (oScreenX - 0.255), h * 0.650, h * 0.168, '#f6db1a', 'left', 1, { scaleX: 0.90 });
      }

      // Golden horizontal flare streak during fast whip pans (matches 1:13.00 & 1:14.20)
      drawWhipStreak(ctx, w, h, Math.max(whip1, whip2), 0.63);

      if (capture) {
        if (local < 2.95) capture({ id: 'ponzi-grandparents', label: 'Grandparents Pair', x: w * 0.35, y: h * 0.55, width: w * 0.58, height: h * 0.88, visible: true });
        else if (local < 4.45) capture({ id: 'ponzi-merchant', label: 'Merchant Cutout', x: w * 0.48, y: h * 0.55, width: w * 0.48, height: h * 0.86, visible: true });
        else capture({ id: 'ponzi-official', label: 'Public Official', x: w * 0.70, y: h * 0.58, width: w * 0.28, height: h * 0.76, visible: true });
      }
      return {
        zoomBlur: (1 - easeOutCubic(span(local, 0, 0.28))) * 0.42,
        panBlurX,
        vigInner: mix(0.32, 0.26, darkMix),
        vigAlpha: mix(0.34, 0.56, darkMix)
      };
    }

    // === ACT 4: Bearded Man & Neon Yellow Triangle (8.80 -> 12.20s | ref 1:15.30 -> 1:18.65) ===
    if (sec < 12.20) {
      const local = sec - 8.80;
      const p = local / 3.40;
      const enterBlur = 1 - easeOutCubic(span(local, 0, 0.28));
      const exitWhip = smooth(span(local, 3.02, 3.40));
      const panOutX = -exitWhip * 0.58;

      drawMoodyCrimsonStage(ctx, w, h, sec, 1.25);
      drawFireStreaks(ctx, w, h, sec, smooth(span(local, 0.15, 0.70)) * 0.95, 'back');
      drawDustMotes(ctx, w, h, sec, 24, true);

      drawCutoutBottom(ctx, beard, w, h, 0.562 + panOutX, 1.035, 1.055, mix(0.98, 1.07, smooth(p)));

      const triP = easeOutExpo(span(local, 0.85, 1.45));
      if (triP > 0.01) {
        ctx.save();
        ctx.translate(w * (0.720 + panOutX), h * 0.650);
        ctx.scale(mix(0.72, 1.0, triP), mix(0.72, 1.0, triP));
        const triPath = () => {
          ctx.beginPath();
          ctx.moveTo(0, -h * 0.210);
          ctx.lineTo(h * 0.230, h * 0.185);
          ctx.lineTo(-h * 0.230, h * 0.185);
          ctx.closePath();
        };
        ctx.strokeStyle = '#ffdf18';
        ctx.shadowColor = 'rgba(255, 205, 0, 0.60)';
        ctx.shadowBlur = Math.min(44, h * 0.060);
        ctx.lineWidth = Math.max(8, h * 0.036);
        triPath(); ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#fff22a';
        ctx.lineWidth = Math.max(5, h * 0.020);
        triPath(); ctx.stroke();
        ctx.restore();
      }
      drawFireStreaks(ctx, w, h, sec, smooth(span(local, 0.15, 0.70)) * 0.26, 'front');

      drawSerif(ctx, typeOn('Ponzi', span(local, 0.40, 0.78)), w * (0.125 + panOutX), h * 0.555, h * 0.135, '#f4d41e', 'left', 1, 700, 'rgba(244,208,32,0.52)');
      drawSerif(ctx, typeOn('from a young age', span(local, 0.75, 1.40)), w * (0.095 + panOutX), h * 0.715, h * 0.116, '#f6f4ee', 'left', 1, 700, null, { scaleX: 0.92 });

      if (capture) capture({ id: 'ponzi-beard', label: 'Bearded Man Portrait', x: w * 0.58, y: h * 0.52, width: w * 0.46, height: h * 0.92, visible: true });
      return { zoomBlur: enterBlur * 0.35, panBlurX: enterBlur * -0.65 + exitWhip * -0.85, vigInner: 0.26, vigAlpha: 0.56 };
    }

    // === STAGE B — CONTINUOUS YOUNG PONZI ZOOM-PUNCH & CAMERA RIG (12.20 -> 20.40s | ref 1:18.65 -> 1:28.30) ===
    // ONE continuous actor moving through rotated zoom-punches, typewriter write-ons, whip-pans, and smoke pullback!
    if (sec < 20.40) {
      const local = sec - 12.20; // 0..8.2s maps to ref 1:18.65..1:28.30

      // Continuous beat phases:
      //  0.00 -> 1.35s: Made him / bitter and resentful (ref 1:18.65 -> 1:20.00)
      //  1.35 -> 1.85s: FAST ROTATED ZOOM-PUNCH sliding Ponzi far-left! (ref 1:20.00 -> 1:20.40)
      //  1.85 -> 4.35s: Continuous slow zoom-in + typewriter "Why he had to suffer..." (ref 1:20.40 -> 1:23.20)
      //  4.35 -> 4.75s: WHIP-PAN into centered Young Ponzi + "born ? rich" + falling bills (ref 1:23.40 -> 1:24.60)
      //  5.75 -> 6.15s: WHIP-PAN sliding Young Ponzi to RIGHT edge + typewriter "Enjoy a life..." (ref 1:24.80 -> 1:27.20)
      //  7.15 -> 8.20s: Giant "$" slams IN -> pullback revealing smoke! (ref 1:27.40 -> 1:28.30)
      const isRightSmoke = local >= 4.45;
      const isLeisure = local >= 5.85;
      drawMoodyCrimsonStage(ctx, w, h, sec, local >= 1.6 && local < 4.45 ? 1.45 : 1.18, local >= 1.6 && local < 4.45);
      drawDustMotes(ctx, w, h, sec, 20, isRightSmoke);

      let panBlurX = 0, zoomBlur = 0;

      if (!isRightSmoke) {
        // Sub-beat 5A & 5B: continuous rotated zoom-punch carrying same Young Ponzi cutout!
        const zp = smoother(span(local, 1.25, 1.85));
        const ypCx = mix(0.498, -0.045, zp);
        const ypBot = mix(1.015, 1.20, zp);
        const ypH = mix(1.10, 1.40, zp) * mix(1.0, 1.07, span(local, 1.85, 4.35));
        const ypRot = Math.sin(zp * Math.PI) * -0.14; // Authentic mid-punch camera Dutch tilt!
        const whipIn = 1 - easeOutCubic(span(local, 0.0, 0.30));
        const whipToBorn = smooth(span(local, 4.18, 4.45));
        panBlurX = whipIn * -0.70 + whipToBorn * -0.95;
        zoomBlur = Math.sin(zp * Math.PI) * 0.52;

        // Incoming beard tail fading fast
        const ghostA = (1 - smooth(span(local, 0.0, 0.60))) * 0.30;
        if (ghostA > 0.01) drawCutoutBottom(ctx, beard, w, h, mix(0.28, 0.10, span(local, 0, 0.60)), 1.04, 0.90, 1.0, ghostA, 12);

        ctx.save();
        ctx.translate(w * 0.5, h * 0.5);
        ctx.rotate(ypRot);
        ctx.translate(-w * 0.5, -h * 0.5);
        const yp = local > 0.65 && local < 1.35 ? ypR2 : ypR1;
        drawCutoutBottom(ctx, yp, w, h, ypCx + whipIn * 0.42, ypBot, ypH, 1.0);

        // Text 5A moves down & off left with the rotated zoom-punch!
        const mOffX = -zp * w * 0.55;
        const mOffY = zp * h * 0.25;
        if (zp < 0.98) {
          const bIn = easeOutCubic(span(local, 0.25, 0.72));
          drawBrushHighlight(ctx, w * 0.068 + mOffX, h * 0.758 + mOffY, w * 0.262, h * 0.060, '#f4e812', bIn, 1.2);
          drawBrushHighlight(ctx, w * 0.496 + mOffX, h * 0.758 + mOffY, w * 0.418, h * 0.060, '#f4e812', span(local, 0.38, 0.85), 3.7);
          drawSerif(ctx, typeOn('Made him', span(local, 0.02, 0.35)), w * 0.125 + mOffX, h * 0.595 + mOffY, h * 0.138, accent, 'left', 1, 700, 'rgba(244,210,32,0.40)');
          drawSerif(ctx, typeOn('bitter and resentful', span(local, 0.22, 0.75)), w * 0.072 + mOffX, h * 0.735 + mOffY, h * 0.125, '#faf8f2', 'left', 1, 700);
        }
        ctx.restore();

        // Text 5B: continuous character-by-character typewriter while camera pushes closer!
        if (local >= 1.75) {
          drawSerif(ctx, typeOn('Why he had to suffer', span(local, 1.80, 2.50)), w * 0.205, h * 0.390, h * 0.092, '#f6f4ee', 'left', 1, 500, null, { italic: true, scaleX: 0.90 });
          drawSerif(ctx, typeOn("for his family's failing fortunes?", span(local, 2.40, 3.45)), w * 0.205, h * 0.485, h * 0.092, '#f6f4ee', 'left', 1, 500, null, { italic: true, scaleX: 0.90 });
        }
        if (capture) capture({ id: zp < 0.5 ? 'young-ponzi-bitter' : 'young-ponzi-suffer', label: 'Young Ponzi Pipe', x: w * 0.5, y: h * 0.52, width: w * 0.48, height: h * 0.90, visible: true });
      } else {
        // Sub-beat 6A & 6B: continuous whip-pan sliding SAME Young Ponzi from center -> right edge -> pullback smoke!
        const slideRight = easeInOutExpo(span(local, 5.75, 6.20));
        const pullBack = easeOutExpo(span(local, 7.65, 8.05));
        const billsLocal = local - 4.45;
        const ypCx = mix(0.511, 1.00, slideRight) - pullBack * 0.14;
        const ypScale = mix(1.0, 1.06, slideRight) * mix(1.0, 0.90, pullBack);
        const whipBorn = 1 - easeOutCubic(span(local, 4.45, 4.78));
        const whipLeis = smooth(span(local, 5.72, 5.98)) * (1 - smooth(span(local, 5.98, 6.24)));
        const exitSlam = smooth(span(local, 8.00, 8.20));
        panBlurX = whipBorn * -0.90 + whipLeis * 0.95;
        zoomBlur = exitSlam * 0.85;

        drawBillsDepthPass(ctx, bills, w, h, clamp(billsLocal / 3.5), mix(0.48, 0.34, slideRight), 'back', 0.95);
        drawCutoutBottom(ctx, ypC1, w, h, ypCx, 1.015, 1.12, ypScale, 1.0);
        const smokeP = smooth(span(local, 4.65, 5.30));
        drawCutoutBottom(ctx, ypC2, w, h, ypCx, 1.015, 1.12, ypScale, Math.max(smokeP, pullBack));
        drawPipeSmokePlume(ctx, w * (ypCx + 0.01), h * 0.52, w, h, sec, Math.max(smokeP * (1 - slideRight), pullBack));

        // Text 6A: "born ? rich" glides off left during whip to leisure
        if (slideRight < 0.95) {
          const bOffX = -slideRight * w * 0.65;
          const qIn = easeOutExpo(span(local, 4.60, 5.05));
          drawSerif(ctx, '?', w * 0.750 + bOffX, h * 0.585, h * 0.39 * mix(0.62, 1.0, qIn), '#f8ee18', 'center', qIn, 900, 'rgba(248,225,18,0.72)');
          drawSerif(ctx, typeOn('born', span(local, 4.50, 4.78)), w * 0.700 + bOffX, h * 0.655, h * 0.142, '#f6f4ee', 'right', 1, 700);
          drawSerif(ctx, typeOn('rich', span(local, 4.70, 4.95)), w * 0.790 + bOffX, h * 0.655, h * 0.142, '#f6f4ee', 'left', 1, 700);
        }

        // Text 6B: continuous character-by-character typewriter + giant "$" slam!
        if (local >= 5.95) {
          const dIn = easeOutExpo(span(local, 7.12, 7.55));
          const textSc = mix(1.0, 0.86, pullBack);
          if (dIn > 0.01) {
            drawSerif(ctx, '$', w * mix(0.572, 0.535, pullBack), h * mix(0.465, 0.50, pullBack), h * 0.60 * mix(0.65, 1.0, dIn) * textSc, '#f8f01e', 'center', dIn, 900, 'rgba(255,205,10,0.62)');
          }
          drawSerif(ctx, typeOn('Enjoy a life of leisure without having', span(local, 6.00, 6.75)), w * 0.125, h * 0.515, h * 0.075 * textSc, '#f6f4ee', 'left', 1, 500, null, { italic: true });
          drawSerif(ctx, typeOn('to worry about a job or money?', span(local, 6.65, 7.35)), w * 0.125, h * 0.595, h * 0.075 * textSc, '#f6f4ee', 'left', 1, 500, null, { italic: true });
        }
        drawBillsDepthPass(ctx, bills, w, h, clamp(billsLocal / 3.5), 0.22, 'front', 0.20);
        if (capture) capture({ id: isLeisure ? 'ponzi-dollar-slam' : 'ponzi-born-rich', label: 'Young Ponzi Finale', x: w * 0.55, y: h * 0.50, width: w * 0.48, height: h * 0.88, visible: true });
      }
      return { zoomBlur, panBlurX, vigInner: 0.26, vigAlpha: 0.56 };
    }

    // === ACT 7: TEENAGER Epic Rotated Zoom-Slam Finale (20.40 -> 22.80s | ref 1:28.35 -> 1:29.60) ===
    const local = sec - 20.40;
    const slamP = easeOutExpo(span(local, 0.0, 0.72));
    const zoom = mix(2.55, 1.0, slamP) * mix(1.0, 1.04, span(local, 0.72, 2.40));
    const rot = mix(-0.66, 0.0, slamP); // Dramatic rotated slam matching ref 1:28.40 -> 1:29.00!

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(rot);
    ctx.scale(zoom, zoom);
    ctx.translate(-w * 0.5, -h * 0.5);

    ctx.drawImage(getCrimsonArch(archImg, w, h), 0, 0, w, h);
    drawDustMotes(ctx, w, h, sec, 22, false);
    drawSerif(ctx, teenWord, w * 0.505, h * 0.362, h * 0.205, '#f4dc14', 'center', 1, 700, 'rgba(255, 185, 12, 0.48)', { scaleX: 0.73 });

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
