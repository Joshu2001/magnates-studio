(() => {
  const ASSET_ROOT = '/assets/ponzi-zoom-punch/';
  const ASSET_VER = '?v=1';
  const DURATION = 22.0;

  const clamp = (n, lo = 0, hi = 1) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeOutExpo = t => { const x = clamp(t); return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x); };
  const cleanText = (v, max = 48) => Array.from(String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, '')).slice(0, max).join('');
  const safeColor = (v, fb) => (typeof v === 'string' && v.trim() && v.length <= 36) ? v.trim() : fb;
  const ready = im => !!(im && im.complete && im.naturalWidth > 0 && im.naturalHeight > 0);
  const setHQ = ctx => { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; };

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

  // Cached heavy-DOF wall plate (v2: deeper blur, softer frames, tuned warm brightness per act)
  function getWallPlate(wallImg, w, h, variant) {
    const key = `wall_${variant}`;
    const sig = `${w}x${h}|${ready(wallImg) ? wallImg.src : 'none'}|${variant}|v2`;
    const entry = getBuf(key, w, h);
    if (entry.sig === sig) return entry.c;
    const g = entry.ctx;
    g.clearRect(0, 0, w, h);
    const isBright = variant === 'bright';
    g.fillStyle = isBright ? '#dcd6cc' : '#9e958a';
    g.fillRect(0, 0, w, h);
    if (ready(wallImg)) {
      drawCover(
        g, wallImg, w, h,
        isBright ? 1.14 : 1.08,
        0,
        isBright ? h * 0.14 : h * 0.10,
        isBright ? 14 : 11,
        isBright ? 1.18 : 0.82
      );
    }
    // Softened gallery frames matching background optical DOF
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

    // Softened doorway edge column
    const rg = g.createLinearGradient(w * (isBright ? 0.85 : 0.88), 0, w, 0);
    rg.addColorStop(0, 'rgba(18,10,8,0)');
    rg.addColorStop(0.55, isBright ? 'rgba(28,18,14,0.28)' : 'rgba(18,10,8,0.56)');
    rg.addColorStop(1, isBright ? 'rgba(24,14,10,0.48)' : 'rgba(10,4,4,0.88)');
    g.fillStyle = rg;
    g.fillRect(w * 0.84, 0, w * 0.16, h);

    entry.sig = sig;
    return entry.c;
  }

  // Deep blood-crimson stone archway plate preserving brick texture
  function getCrimsonArch(archImg, w, h) {
    const sig = `${w}x${h}|${ready(archImg) ? archImg.src : 'none'}|v2`;
    const entry = getBuf('crimsonArch', w, h);
    if (entry.sig === sig) return entry.c;
    const g = entry.ctx;
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#140101';
    g.fillRect(0, 0, w, h);
    if (ready(archImg)) {
      drawCover(g, archImg, w, h, 1.04, 0, 0, 1.1, 0.92);
    }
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

  // Deep crimson-black stage floor (v2: richer dark crimson vs muddy brown)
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
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Tapered angled diagonal ember streaks + lower ambient glow (replaces rigid v1 fillRect bars!)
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
      const ang = -(0.06 + hash(s + 17) * 0.15); // -3.4 to -12 deg rising left->right
      ctx.save();
      ctx.translate(baseX, baseY);
      ctx.rotate(ang);
      // Outer warm orange glow streak
      ctx.fillStyle = 'rgba(255,92,14,0.45)';
      ctx.beginPath();
      ctx.ellipse(len * 0.5, 0, len * 0.52, th * 1.45, 0, 0, Math.PI * 2);
      ctx.fill();
      // Hot inner yellow-white needle core
      ctx.fillStyle = 'rgba(255,244,170,0.92)';
      ctx.beginPath();
      ctx.ellipse(len * 0.55, 0, len * 0.36, th * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // Flickering multi-tongue left fire flare for Act 1 opening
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

  // Volumetric curling pipe smoke puffs for Act 6 exhale transition
  function drawPipeSmokePlume(ctx, originX, originY, w, h, local, progress) {
    if (progress <= 0.01) return;
    const canFilter = typeof ctx.filter === 'string';
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    if (canFilter) ctx.filter = `blur(${Math.max(4, h * 0.012).toFixed(1)}px)`;
    for (let i = 0; i < 12; i++) {
      const phase = ((local * 0.65 + i / 12) % 1.0);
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

  // Neutral-exposure source-over radial zoom blur + directional whip-pan smear (fixes v1 'lighter' blowout!)
  function drawRadialZoomBlur(ctx, srcCanvas, w, h, zoomAmt, panBlurX = 0) {
    ctx.drawImage(srcCanvas, 0, 0, w, h);
    if (zoomAmt <= 0.005 && Math.abs(panBlurX) <= 0.002) return;
    const samples = 7;
    ctx.save();
    for (let i = 1; i <= samples; i++) {
      const f = i / samples;
      const sc = 1.0 + f * zoomAmt * 0.15;
      const dx = f * panBlurX * w * 0.055;
      ctx.globalAlpha = clamp((Math.max(zoomAmt, Math.abs(panBlurX)) * 0.30) / i, 0, 0.24);
      ctx.drawImage(srcCanvas, (w - w * sc) * 0.5 + dx, (h - h * sc) * 0.5, w * sc, h * sc);
    }
    ctx.restore();
  }

  // Multi-plane parallax bills helper (midground behind subject + soft foreground outer-edge bills)
  function drawBillsDepthPass(ctx, bills, w, h, p, cx, layer, alphaMul = 1) {
    if (!ready(bills)) return;
    if (layer === 'back') {
      drawCutoutBottom(ctx, bills, w, h, cx, 1.04, 1.12, mix(0.98, 1.12, smooth(p)), 0.84 * alphaMul, 1.6);
    } else {
      // Subtle defocused faster-parallax outer bills
      drawCutoutBottom(ctx, bills, w, h, cx + mix(-0.02, 0.03, p), 1.06, 1.24, mix(1.06, 1.26, smooth(p)), 0.28 * alphaMul, 5.0);
    }
  }

  // Distressed dual-pass yellow highlighter brush underline
  function drawBrushHighlight(ctx, x, y, width, height, color, progress, seed = 1) {
    if (progress <= 0.01) return;
    const drawW = width * clamp(progress);
    const strokePass = (yOff, alpha) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      if (alpha >= 0.9) {
        ctx.shadowColor = 'rgba(244,232,18,0.35)';
        ctx.shadowBlur = 8;
      }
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

  // Brush Script MT-first gold script stack with optional boldStroke & horizontal scaleX
  function drawGoldScript(ctx, text, x, y, size, color, align = 'left', alpha = 1, opts = {}) {
    if (alpha <= 0.01) return;
    const scaleX = opts.scaleX ?? 0.90;
    const boldStroke = !!opts.boldStroke;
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
    if (boldStroke) {
      ctx.shadowBlur = 0;
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.4, size * 0.024);
      ctx.lineJoin = 'round';
      ctx.strokeText(text, 0, 0);
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,250,195,0.16)';
    ctx.fillText(text, 0, -1);
    ctx.restore();
  }

  function drawWhiteScript(ctx, text, x, y, size, align = 'left', alpha = 1, scaleX = 0.90) {
    if (alpha <= 0.01) return;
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

  // Serif helper with optional italic, scaleX condensation, and two-pass luminous neon bloom
  function drawSerif(ctx, text, x, y, size, color, align = 'left', alpha = 1, weight = 700, glow = null, opts = {}) {
    if (alpha <= 0.01) return;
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
      // Pass 1: wide outer warm bloom
      ctx.shadowColor = glow;
      ctx.shadowBlur = Math.min(46, size * 0.30);
      ctx.fillStyle = color;
      ctx.fillText(text, 0, 0);
      // Pass 2: tight luminous core halo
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

    // === ACT 1: Charles Ponzi Intro + Zoom Punch (0.00 -> 2.80s) ===
    if (sec < 2.80) {
      const local = sec;
      const punchP = smoother(span(local, 1.55, 2.75));
      const zoom = mix(1.0, 1.18, punchP);
      const panX = mix(0.0, -w * 0.025, punchP);

      ctx.drawImage(getWallPlate(wallImg, w, h, 'dark'), 0, 0, w, h);

      const fireA = (1 - smooth(span(local, 0.20, 1.15))) * 0.50;
      drawLeftFireFlicker(ctx, w, h, sec, fireA, false);

      // Pass 3 micro-lock placement (cx=0.503, bot=1.015, h=1.07)
      drawCutoutBottom(ctx, ponziChair, w, h, 0.503 + panX / w, 1.015, 1.07, zoom);
      // Warm left rim light wrap onto Ponzi's chair/shoulder
      drawLeftFireFlicker(ctx, w, h, sec, fireA * 0.45, true);

      const tIn = easeOutCubic(span(local, 0.25, 0.90));
      const tX = w * 0.475 + panX * 1.3 + (1 - tIn) * w * 0.035;
      drawGoldScript(ctx, nameTxt, tX, h * 0.705, h * 0.114 * mix(1.0, 1.12, punchP), '#f2c922', 'left', tIn, { scaleX: 0.90 });
      drawWhiteScript(ctx, dateTxt, tX + w * 0.02, h * 0.81, h * 0.074 * mix(1.0, 1.10, punchP), 'left', easeOutCubic(span(local, 0.55, 1.20)), 0.90);

      if (capture) capture({ id: 'ponzi-hero', label: 'Charles Ponzi Intro', x: w * 0.5, y: h * 0.54, width: w * 0.68, height: h * 0.85, visible: true });
      return { zoomBlur: smooth(span(local, 1.95, 2.75)) * 0.72, vigInner: 0.26, vigAlpha: 0.54 };
    }

    // === ACT 2: Grandparents & Successful Businessmen (2.80 -> 6.00s) ===
    if (sec < 6.00) {
      const local = sec - 2.80;
      const push = mix(1.0, 1.11, smoother(span(local, 0, 3.2)));
      ctx.drawImage(getWallPlate(wallImg, w, h, 'bright'), 0, 0, w, h);
      drawDustMotes(ctx, w, h, sec, 18, true);

      const bizIn = smoother(span(local, 2.00, 2.45));
      const gpImg = bizIn > 0.25 ? gpCigar : gpClean;
      // Exact Geometry Critic v2 placement (cx=0.452, bot=1.015, h=1.06)
      drawCutoutBottom(ctx, gpImg, w, h, 0.452 - bizIn * 0.04, 1.015, 1.06, push);

      const tIn = easeOutCubic(span(local, 0.35, 1.00));
      const tFade = 1 - bizIn;
      // Antique gold with darker soft shadow & safe right-edge breathing room
      const gpOpts = { scaleX: 0.88, shadowColor: 'rgba(20,10,4,0.62)', shadowBlur: 12 };
      drawGoldScript(ctx, "Ponzi's grandparents", w * 0.470, h * 0.56, h * 0.065, '#e5c13a', 'left', tIn * tFade, gpOpts);
      drawGoldScript(ctx, 'and great-grandparents', w * 0.462, h * 0.65, h * 0.061, '#e5c13a', 'left', tIn * tFade, gpOpts);

      if (bizIn > 0.01) {
        drawGoldScript(ctx, 'Successful Businessmen', w * 0.09, h * 0.63, h * 0.100, '#fff024', 'left', bizIn, { scaleX: 0.92, boldStroke: true });
      }

      if (capture) capture({ id: 'ponzi-grandparents', label: 'Grandparents Pair', x: w * 0.35, y: h * 0.55, width: w * 0.58, height: h * 0.88, visible: true });
      return {
        zoomBlur: (1 - easeOutExpo(span(local, 0, 0.30))) * 0.50 + smooth(span(local, 2.85, 3.20)) * 0.72,
        panBlurX: (1 - easeOutCubic(span(local, 0, 0.25))) * -0.45 + smooth(span(local, 2.90, 3.20)) * 0.55,
        vigInner: 0.32, vigAlpha: 0.34
      };
    }

    // === ACT 3: Merchants & Public Officials (6.00 -> 8.60s) ===
    if (sec < 8.60) {
      const local = sec - 6.00;
      const isOff = local >= 1.30;
      drawMoodyCrimsonStage(ctx, w, h, sec, isOff ? 0.62 : 1.05);

      if (!isOff) {
        const p = local / 1.30;
        const sc = mix(0.97, 1.08, smooth(p));
        // Crisp background bills + very light edge parallax
        drawBillsDepthPass(ctx, bills, w, h, p, 0.22, 'back', 0.95);
        // Subtle crisp shoulder peek on far right edge matching REF whip continuity
        drawCutoutBottom(ctx, official, w, h, 0.91, 1.02, 1.08, 1.0, 0.94, 1.2);
        // Pass 3 lock (cx=0.478, bot=1.03, h=1.10)
        drawCutoutBottom(ctx, merchant, w, h, 0.478, 1.03, 1.10, sc);
        drawBillsDepthPass(ctx, bills, w, h, p, 0.08, 'front', 0.24);
        drawGoldScript(ctx, 'Merchants', w * 0.235, h * 0.685, h * 0.138, '#f7db18', 'left', easeOutCubic(span(local, 0.08, 0.38)), { scaleX: 0.88, boldStroke: false, shadowColor: 'rgba(0,0,0,0.68)', shadowBlur: 14 });
        if (capture) capture({ id: 'ponzi-merchant', label: 'Merchant Cutout', x: w * 0.48, y: h * 0.55, width: w * 0.48, height: h * 0.86, visible: true });
        return {
          zoomBlur: (1 - easeOutCubic(span(local, 0, 0.22))) * 0.55 + smooth(span(local, 1.05, 1.30)) * 0.55,
          panBlurX: smooth(span(local, 1.05, 1.30)) * -0.45,
          vigInner: 0.26, vigAlpha: 0.56
        };
      } else {
        const oLoc = local - 1.30;
        const p = oLoc / 1.30;
        drawBillsDepthPass(ctx, bills, w, h, p, 0.50, 'back', 1.0);
        // Pass 3 lock (cx=0.495, bot=1.01, h=1.03)
        drawCutoutBottom(ctx, official, w, h, 0.495, 1.01, 1.03, mix(0.97, 1.07, smooth(p)));
        drawBillsDepthPass(ctx, bills, w, h, p, 0.86, 'front', 0.16);
        const tIn = easeOutCubic(span(oLoc, 0.05, 0.38));
        // Restores v1 exact X/Y lock without boldStroke double-ghost
        drawGoldScript(ctx, 'Public', w * 0.245, h * 0.435, h * 0.168, '#f6db1a', 'left', tIn, { scaleX: 0.90, boldStroke: false });
        drawGoldScript(ctx, 'Officials', w * 0.245, h * 0.650, h * 0.168, '#f6db1a', 'left', tIn, { scaleX: 0.90, boldStroke: false });
        if (capture) capture({ id: 'ponzi-official', label: 'Public Official', x: w * 0.70, y: h * 0.58, width: w * 0.28, height: h * 0.76, visible: true });
        return {
          zoomBlur: (1 - easeOutCubic(span(oLoc, 0, 0.22))) * 0.55 + smooth(span(oLoc, 1.08, 1.30)) * 0.55,
          vigInner: 0.26, vigAlpha: 0.56
        };
      }
    }

    // === ACT 4: Bearded Man & Neon Yellow Triangle (8.60 -> 11.80s) ===
    if (sec < 11.80) {
      const local = sec - 8.60;
      const p = local / 3.20;
      drawMoodyCrimsonStage(ctx, w, h, sec, 1.25);
      drawFireStreaks(ctx, w, h, sec, smooth(span(local, 0.2, 0.8)) * 0.95, 'back');
      drawDustMotes(ctx, w, h, sec, 24, true);

      // Pass 3 lock: draw bearded man first so the glowing neon triangle reads cleanly across shoulder/chin!
      drawCutoutBottom(ctx, beard, w, h, 0.562, 1.035, 1.055, mix(0.98, 1.07, smooth(p)));

      // 2-pass glowing neon yellow triangle visible cleanly across dark shoulder/jaw (matching REF!)
      const triP = easeOutExpo(span(local, 0.85, 1.45));
      if (triP > 0.01) {
        ctx.save();
        ctx.translate(w * 0.720, h * 0.650);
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

      // Tamed foreground sparks hugging only the very bottom hem
      drawFireStreaks(ctx, w, h, sec, smooth(span(local, 0.2, 0.8)) * 0.26, 'front');

      drawSerif(ctx, 'Ponzi', w * 0.125, h * 0.555, h * 0.135, '#f4d41e', 'left', easeOutCubic(span(local, 0.45, 0.95)), 700, 'rgba(244,208,32,0.52)');
      drawSerif(ctx, 'from a young age', w * 0.095, h * 0.715, h * 0.116, '#f6f4ee', 'left', easeOutCubic(span(local, 0.80, 1.35)), 700, null, { scaleX: 0.92 });

      if (capture) capture({ id: 'ponzi-beard', label: 'Bearded Man Portrait', x: w * 0.58, y: h * 0.52, width: w * 0.46, height: h * 0.92, visible: true });
      return { zoomBlur: (1 - easeOutCubic(span(local, 0, 0.22))) * 0.55, vigInner: 0.26, vigAlpha: 0.56 };
    }

    // === ACT 5: Young Ponzi — Bitter & Resentful -> Suffer (11.80 -> 16.00s) ===
    if (sec < 16.00) {
      const local = sec - 11.80;
      const isSuffer = local >= 2.15;
      drawMoodyCrimsonStage(ctx, w, h, sec, isSuffer ? 1.45 : 1.15, isSuffer);
      drawDustMotes(ctx, w, h, sec, 20, false);

      if (!isSuffer) {
        const p = local / 2.15;
        // Quick decaying cut tail ghost (gone completely by local=0.55s!)
        const ghostA = (1 - smooth(span(local, 0.0, 0.55))) * 0.28;
        if (ghostA > 0.01) {
          drawCutoutBottom(ctx, beard, w, h, mix(0.32, 0.16, span(local, 0, 0.55)), 1.04, 0.90, 1.0, ghostA, 12);
        }
        const yp = local > 1.0 ? ypR2 : ypR1;
        // Pass 3 lock (cx=0.498, bot=1.015, h=1.10)
        drawCutoutBottom(ctx, yp, w, h, 0.498, 1.015, 1.10, mix(0.98, 1.06, smooth(p)));

        const mIn = easeOutCubic(span(local, 0.15, 0.55));
        const bIn = easeOutCubic(span(local, 0.45, 0.88));
        // Flush brush highlighters hugging descenders, right tail trimmed flush with "l"
        drawBrushHighlight(ctx, w * 0.068, h * 0.758, w * 0.262, h * 0.060, '#f4e812', bIn, 1.2);
        drawBrushHighlight(ctx, w * 0.496, h * 0.758, w * 0.418, h * 0.060, '#f4e812', span(local, 0.58, 1.0), 3.7);
        drawSerif(ctx, 'Made him', w * 0.125, h * 0.595, h * 0.138, accent, 'left', mIn, 700, 'rgba(244,210,32,0.40)');
        drawSerif(ctx, 'bitter and resentful', w * 0.072, h * 0.735, h * 0.125, '#faf8f2', 'left', bIn, 700);
        if (capture) capture({ id: 'young-ponzi-bitter', label: 'Young Ponzi Pipe', x: w * 0.62, y: h * 0.52, width: w * 0.44, height: h * 0.90, visible: true });
        return {
          zoomBlur: (1 - easeOutCubic(span(local, 0, 0.22))) * 0.50 + smooth(span(local, 1.92, 2.15)) * 0.65,
          panBlurX: smooth(span(local, 1.92, 2.15)) * 0.45,
          vigInner: 0.26, vigAlpha: 0.56
        };
      } else {
        const sLoc = local - 2.15;
        const p = sLoc / 2.05;
        // Pass 3 tight-left close-up (cx=-0.045, bot=1.20, h=1.40)
        drawCutoutBottom(ctx, ypR1, w, h, -0.045, 1.20, 1.40, mix(1.0, 1.05, smooth(p)));
        const tIn = easeOutCubic(span(sLoc, 0.10, 0.65));
        drawSerif(ctx, 'Why he had to suffer', w * 0.205, h * 0.390, h * 0.092, '#f6f4ee', 'left', tIn, 500, null, { italic: true, scaleX: 0.90 });
        drawSerif(ctx, "for his family's failing fortunes?", w * 0.205, h * 0.485, h * 0.092, '#f6f4ee', 'left', easeOutCubic(span(sLoc, 0.35, 0.95)), 500, null, { italic: true, scaleX: 0.90 });
        if (capture) capture({ id: 'young-ponzi-suffer', label: 'Young Ponzi Close-Up', x: w * 0.18, y: h * 0.55, width: w * 0.36, height: h * 0.92, visible: true });
        return {
          zoomBlur: (1 - easeOutCubic(span(sLoc, 0, 0.24))) * 0.60 + smooth(span(sLoc, 1.80, 2.05)) * 0.55,
          vigInner: 0.26, vigAlpha: 0.56
        };
      }
    }

    // === ACT 6: Born ? Rich & Leisure $ (16.00 -> 20.00s) ===
    if (sec < 20.00) {
      const local = sec - 16.00;
      const isLeisure = local >= 1.85;
      drawMoodyCrimsonStage(ctx, w, h, sec, 1.18);
      drawDustMotes(ctx, w, h, sec, 20, true);

      if (!isLeisure) {
        const p = local / 1.85;
        drawBillsDepthPass(ctx, bills, w, h, p, 0.48, 'back', 0.95);
        // Base c1 always at full opacity underneath so zero mid-transition luminance dip!
        drawCutoutBottom(ctx, ypC1, w, h, 0.511, 1.007, 1.12, mix(0.98, 1.05, smooth(p)), 1.0);
        const smokeP = smooth(span(local, 0.30, 0.95));
        drawCutoutBottom(ctx, ypC2, w, h, 0.511, 1.007, 1.12, mix(0.98, 1.05, smooth(p)), smokeP);
        // Volumetric curling smoke plume near mouth/pipe
        drawPipeSmokePlume(ctx, w * 0.52, h * 0.52, w, h, local, smokeP);
        drawBillsDepthPass(ctx, bills, w, h, p, 0.46, 'front', 0.22);

        const qIn = easeOutExpo(span(local, 0.20, 0.70));
        // Clean separately anchored "born" / "?" / "rich" so glyphs never collide!
        drawSerif(ctx, '?', w * 0.750, h * 0.585, h * 0.39 * mix(0.62, 1.0, qIn), '#f8ee18', 'center', qIn, 900, 'rgba(248,225,18,0.72)');
        const brIn = easeOutCubic(span(local, 0.08, 0.48));
        drawSerif(ctx, 'born', w * 0.700, h * 0.655, h * 0.142, '#f6f4ee', 'right', brIn, 700);
        drawSerif(ctx, 'rich', w * 0.790, h * 0.655, h * 0.142, '#f6f4ee', 'left', brIn, 700);
        if (capture) capture({ id: 'ponzi-born-rich', label: 'Born Rich Portrait', x: w * 0.55, y: h * 0.54, width: w * 0.48, height: h * 0.92, visible: true });
        return {
          zoomBlur: (1 - easeOutCubic(span(local, 0, 0.22))) * 0.55 + smooth(span(local, 1.60, 1.85)) * 0.55,
          vigInner: 0.26, vigAlpha: 0.56
        };
      } else {
        const lLoc = local - 1.85;
        const p = lLoc / 2.15;
        drawBillsDepthPass(ctx, bills, w, h, p, 0.36, 'back', 0.92);
        // Subtle blurred right-edge peek pushed to 1.02 matching REF 1:27.7
        drawCutoutBottom(ctx, ypC1, w, h, 1.02, 1.06, 1.14, 1.05, 0.92, 1.6);

        const dIn = easeOutExpo(span(lLoc, 0.45, 0.95));
        if (dIn > 0.01) {
          drawSerif(ctx, '$', w * 0.572, h * 0.465, h * 0.60 * mix(0.65, 1.0, dIn), '#f8f01e', 'center', dIn, 900, 'rgba(255,205,10,0.62)');
        }
        const tIn = easeOutCubic(span(lLoc, 0.08, 0.55));
        drawSerif(ctx, 'Enjoy a life of leisure without having', w * 0.125, h * 0.515, h * 0.075, '#f6f4ee', 'left', tIn, 500, null, { italic: true });
        drawSerif(ctx, 'to worry about a job or money?', w * 0.125, h * 0.595, h * 0.075, '#f6f4ee', 'left', tIn, 500, null, { italic: true });
        drawBillsDepthPass(ctx, bills, w, h, p, 0.22, 'front', 0.18);
        if (capture) capture({ id: 'ponzi-dollar-slam', label: 'Dollar Sign Slam', x: w * 0.57, y: h * 0.46, width: w * 0.26, height: h * 0.58, visible: true });
        return {
          zoomBlur: (1 - easeOutCubic(span(lLoc, 0, 0.22))) * 0.50 + smooth(span(lLoc, 1.88, 2.15)) * 0.72,
          vigInner: 0.26, vigAlpha: 0.56
        };
      }
    }

    // === ACT 7: TEENAGER Crimson Stone Arch Finale (20.00 -> 22.00s) ===
    const local = sec - 20.00;
    const slamP = easeOutExpo(span(local, 0.0, 0.62));
    const zoom = mix(1.92, 1.0, slamP) * mix(1.0, 1.04, span(local, 0.62, 2.0));
    const rot = mix(-0.32, 0.0, slamP);

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(rot);
    ctx.scale(zoom, zoom);
    ctx.translate(-w * 0.5, -h * 0.5);

    ctx.drawImage(getCrimsonArch(archImg, w, h), 0, 0, w, h);
    drawDustMotes(ctx, w, h, sec, 22, false);

    // Pass 3 final polish: natural serif proportions (fs=0.205h, scaleX=0.73), rich cinema gold #f4dc14
    drawSerif(ctx, teenWord, w * 0.505, h * 0.362, h * 0.205, '#f4dc14', 'center', 1, 700, 'rgba(255, 185, 12, 0.48)', { scaleX: 0.73 });

    // Subtle grounded contact shadow beneath suitcase feet
    const sg = ctx.createRadialGradient(w * 0.505, h * 0.99, w * 0.02, w * 0.505, h * 0.99, w * 0.14);
    sg.addColorStop(0, 'rgba(0,0,0,0.55)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(w * 0.34, h * 0.90, w * 0.33, h * 0.10);

    // Pass 3 lock (cx=0.505, bot=1.05, h=1.14)
    drawCutoutBottom(ctx, bwSuit, w, h, 0.505, 1.05, 1.14, 1.0);
    ctx.restore();

    if (capture) capture({ id: 'ponzi-teenager', label: 'TEENAGER Finale', x: w * 0.50, y: h * 0.48, width: w * 0.70, height: h * 0.84, visible: true });
    return { zoomBlur: (1 - slamP) * 0.80, vigInner: 0.34, vigAlpha: 0.48 };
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

    // Per-act calibrated film vignette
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
