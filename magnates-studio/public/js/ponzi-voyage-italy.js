(() => {
  const ASSET_ROOT = '/assets/ponzi-voyage-italy/';
  const ASSET_VER = '?v=1';
  // Maps 0.00 -> 14.90s directly 1:1 to REF 152.00 -> 166.90s (2:32 -> 2:46.9)
  const DURATION = 14.9;

  // Idle prefetch of all lightweight WebP assets so first playback frame opens cleanly
  if (typeof window !== 'undefined' && typeof Image !== 'undefined') {
    const _prefetch = () => [
      'sky-blue.webp', 'cloud-veil.webp', 'boston-harbor.webp', 'clouds-overcast.webp',
      'birds-a.webp', 'birds-b.webp', 'woman-arms.webp', 'hat-man-back.webp',
      'storm-clouds.webp', 'italy-church.webp', 'money-rain.webp'
    ].forEach(fn => {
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
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); };
  const cleanText = (v, max = 36) => Array.from(String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, '')).slice(0, max).join('');
  const safeColor = (v, fb) => (typeof v === 'string' && v.trim() && v.length <= 36) ? v.trim() : fb;
  const imgW = im => (im && (im.naturalWidth || im.width)) || 0;
  const imgH = im => (im && (im.naturalHeight || im.height)) || 0;
  const ready = im => !!(im && (im.complete === undefined ? (im.width > 0 && im.height > 0) : (im.complete && im.naturalWidth > 0 && im.naturalHeight > 0)));
  const setHQ = ctx => { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; };

  const pw = (t, keys, ease = smoother) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) return mix(keys[i - 1][1], keys[i][1], ease(span(t, keys[i - 1][0], keys[i][0])));
    }
    return keys[keys.length - 1][1];
  };

  const fields = [
    ['pvYear', 'Year stamp', '1903'],
    ['pvCity', 'Arrival city', 'Boston'],
    ['pvShipName', 'Steamship name', 'SS Vancouver'],
    ['pvOrigin', 'Origin country', 'Italy'],
    ['pvAccent', 'Gold text color', '#fff028'],
    ['pvShipImg', 'Replace steamship cutout', 'image', null, null, ''],
    ['pvHarborImg', 'Replace harbor skyline', 'image', null, null, ''],
    ['pvWomanImg', 'Replace woman cutout', 'image', null, null, ''],
    ['pvHatManImg', 'Replace hat man cutout', 'image', null, null, ''],
    ['pvItalyImg', 'Replace Italy buildings', 'image', null, null, '']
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

  function getGlowDot() {
    const e = getBuf('pv_glow', 64, 64);
    if (e.sig === 'ready') return e.c;
    const g = e.ctx;
    g.clearRect(0, 0, 64, 64);
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0.00, 'rgba(255, 255, 255, 0.92)');
    rg.addColorStop(0.35, 'rgba(226, 236, 255, 0.36)');
    rg.addColorStop(1.00, 'rgba(200, 220, 255, 0.00)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
    e.sig = 'ready';
    return e.c;
  }

  function getSmokePuff() {
    const e = getBuf('pv_smoke', 96, 96);
    if (e.sig === 'ready') return e.c;
    const g = e.ctx;
    g.clearRect(0, 0, 96, 96);
    const rg = g.createRadialGradient(48, 48, 2, 48, 48, 46);
    rg.addColorStop(0.00, 'rgba(196, 192, 182, 0.78)');
    rg.addColorStop(0.45, 'rgba(130, 126, 122, 0.44)');
    rg.addColorStop(1.00, 'rgba(80, 78, 76, 0.00)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 96, 96);
    e.sig = 'ready';
    return e.c;
  }

  // Pre-cached 0.5x blurred sprite bucket for fast smooth rack-focus & transition blurs
  function getBlurred(key, img, blurPx) {
    if (!ready(img)) return null;
    if (blurPx <= 0.45) return img;
    const bucket = Math.min(10, Math.max(1, Math.round(blurPx)));
    const iw = imgW(img), ih = imgH(img);
    const sc = bucket >= 4 ? 0.42 : 0.56;
    const pad = Math.round(bucket * 2.0);
    const bw = Math.max(32, Math.round(iw * sc) + pad * 2);
    const bh = Math.max(32, Math.round(ih * sc) + pad * 2);
    const e = getBuf(`${key}_b${bucket}`, bw, bh);
    const sig = `${img.src || key}|${iw}x${ih}|${bucket}`;
    if (e.sig !== sig) {
      const g = e.ctx;
      g.clearRect(0, 0, bw, bh);
      if (typeof g.filter === 'string') g.filter = `blur(${(bucket * sc).toFixed(2)}px)`;
      g.drawImage(img, pad, pad, bw - pad * 2, bh - pad * 2);
      if (typeof g.filter === 'string') g.filter = 'none';
      e.sig = sig;
    }
    return { canvas: e.c, px: pad / bw, py: pad / bh };
  }

  function drawCover(ctx, key, img, w, h, scale = 1, dx = 0, dy = 0, alpha = 1, blurPx = 0) {
    if (!ready(img) || alpha <= 0.01) return;
    const iw = imgW(img), ih = imgH(img);
    const imgAsp = iw / Math.max(1, ih);
    const cvAsp = w / Math.max(1, h);
    let dw, dh;
    if (imgAsp > cvAsp) { dh = h * scale; dw = dh * imgAsp; }
    else { dw = w * scale; dh = dw / imgAsp; }
    const b = getBlurred(key, img, blurPx);
    ctx.save();
    setHQ(ctx);
    ctx.globalAlpha *= clamp(alpha);
    if (b && b.canvas) {
      const px = dw * b.px, py = dh * b.py;
      ctx.drawImage(b.canvas, (w - dw) * 0.5 + dx - px, (h - dh) * 0.5 + dy - py, dw + px * 2, dh + py * 2);
    } else {
      ctx.drawImage(img, (w - dw) * 0.5 + dx, (h - dh) * 0.5 + dy, dw, dh);
    }
    ctx.restore();
  }

  function drawCutoutBottom(ctx, key, img, w, h, cxFrac, botFrac, hFrac, scale = 1, alpha = 1, blurPx = 0, rotRad = 0, flipX = false) {
    if (!ready(img) || alpha <= 0.01) return;
    const dh = h * hFrac * scale;
    const dw = dh * (imgW(img) / Math.max(1, imgH(img)));
    const b = getBlurred(key, img, blurPx);
    ctx.save();
    setHQ(ctx);
    ctx.globalAlpha *= clamp(alpha);
    ctx.translate(w * cxFrac, h * botFrac - dh * 0.5);
    if (Math.abs(rotRad) > 0.0005) ctx.rotate(rotRad);
    if (flipX) ctx.scale(-1, 1);
    if (b && b.canvas) {
      const px = dw * b.px, py = dh * b.py;
      ctx.drawImage(b.canvas, -dw * 0.5 - px, -dh * 0.5 - py, dw + px * 2, dh + py * 2);
    } else {
      ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
    }
    ctx.restore();
  }

  // Cool blue-tinted bird flock silhouette sprite (cached once!)
  function getBlueBirds(key, img) {
    if (!ready(img)) return null;
    const iw = imgW(img), ih = imgH(img);
    const e = getBuf(`pv_bb_${key}`, iw, ih);
    const sig = `${img.src || key}|blueBird`;
    if (e.sig !== sig) {
      const g = e.ctx;
      g.clearRect(0, 0, iw, ih);
      g.drawImage(img, 0, 0, iw, ih);
      g.save();
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = '#1b3556';
      g.globalAlpha = 0.72;
      g.fillRect(0, 0, iw, ih);
      g.restore();
      e.sig = sig;
    }
    return e.c;
  }

  // Cool blue-tinted money-rain layer (cached once for L->R opacity ramp!)
  function getBlueMoney(img) {
    if (!ready(img)) return null;
    const iw = imgW(img), ih = imgH(img);
    const e = getBuf('pv_blue_money', iw, ih);
    const sig = `${img.src || 'money'}|blueMoney`;
    if (e.sig !== sig) {
      const g = e.ctx;
      g.clearRect(0, 0, iw, ih);
      g.drawImage(img, 0, 0, iw, ih);
      g.save();
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = '#2d4a62';
      g.globalAlpha = 0.24;
      g.fillRect(0, 0, iw, ih);
      g.restore();
      e.sig = sig;
    }
    return e.c;
  }

  // Fast soft metallic yellow serif typography with letter-by-letter reveal (zero CPU shadowBlur!)
  function drawGoldSerif(ctx, text, cx, cy, sizePx, opts = {}) {
    if (!text) return;
    const alpha = clamp(opts.alpha ?? 1);
    if (alpha <= 0.01) return;
    const scaleX = opts.scaleX ?? 0.86;
    const rotRad = (opts.rotDeg ?? 0) * Math.PI / 180;
    const accent = safeColor(opts.accent, '#fff028');
    const prog = clamp(opts.progress ?? 1);
    const chars = Array.from(text);
    const visCount = opts.letterByLetter ? Math.min(chars.length, Math.max(0, Math.ceil(prog * chars.length))) : chars.length;
    if (visCount <= 0) return;

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(cx, cy);
    if (Math.abs(rotRad) > 0.0005) ctx.rotate(rotRad);
    ctx.scale(scaleX, 1.0);
    ctx.font = `${opts.weight || 700} ${sizePx.toFixed(1)}px "Georgia", "Libre Baskerville", "Times New Roman", serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    const fullW = ctx.measureText(text).width || sizePx * 0.55 * chars.length;
    const startX = -fullW * 0.5;

    if (!opts.letterByLetter && prog < 0.995) {
      ctx.beginPath();
      ctx.rect(startX - sizePx * 0.15, -sizePx * 0.85, (fullW + sizePx * 0.3) * prog, sizePx * 1.7);
      ctx.clip();
    }

    const drawn = opts.letterByLetter ? chars.slice(0, visCount).join('') : text;
    // Deep cinematic shadow (two cheap offset passes instead of slow shadowBlur)
    const ox = Math.max(2, sizePx * 0.025);
    const oy = Math.max(2.5, sizePx * 0.042);
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.fillText(drawn, startX + ox * 2.1, oy * 2.0);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
    ctx.fillText(drawn, startX + ox, oy);
    ctx.restore();

    const grad = ctx.createLinearGradient(0, -sizePx * 0.48, 0, sizePx * 0.46);
    grad.addColorStop(0.00, '#fff96e');
    grad.addColorStop(0.32, accent);
    grad.addColorStop(0.75, '#e5b80c');
    grad.addColorStop(1.00, '#a87804');
    ctx.fillStyle = grad;
    ctx.fillText(drawn, startX, 0);
    ctx.restore();
  }

  // Procedural vintage SS Vancouver steamship side-profile (darker iron hull, crisp rigging, swappable via pvShipImg!)
  function getProceduralSteamship() {
    const bw = 1120, bh = 560;
    const e = getBuf('pv_proc_ship_v2', bw, bh);
    if (e.sig === 'ready') return e.c;
    const g = e.ctx;
    g.clearRect(0, 0, bw, bh);

    // Rigging cables between masts
    g.strokeStyle = 'rgba(22, 24, 28, 0.90)';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(300, 38); g.lineTo(870, 56);
    g.moveTo(300, 72); g.lineTo(48, 360);
    g.moveTo(300, 108); g.lineTo(185, 360);
    g.moveTo(300, 108); g.lineTo(405, 360);
    g.moveTo(870, 96); g.lineTo(745, 360);
    g.moveTo(870, 96); g.lineTo(1060, 360);
    g.moveTo(585, 250); g.lineTo(490, 98);
    g.stroke();

    // Forward & aft cargo derrick booms
    g.lineWidth = 4.5;
    g.strokeStyle = '#181a1e';
    g.beginPath();
    g.moveTo(298, 355); g.lineTo(195, 200);
    g.moveTo(306, 355); g.lineTo(435, 195);
    g.moveTo(864, 355); g.lineTo(765, 222);
    g.stroke();

    // Two tall dark masts
    g.fillStyle = '#16181b';
    g.fillRect(296, 34, 10, 340);
    g.fillRect(865, 52, 10, 322);

    // Tilted vintage dark smokestack/funnel
    g.save();
    g.translate(658, 290);
    g.rotate(0.12);
    g.fillStyle = '#1b1d21';
    g.fillRect(-21, -130, 42, 148);
    g.fillStyle = '#3c3e42';
    g.fillRect(-7, -130, 11, 148);
    g.fillStyle = '#090a0d';
    g.fillRect(-23, -132, 46, 16);
    g.restore();

    // Compact vintage white deckhouse & bridge (NOT oversized!)
    g.fillStyle = '#e5e2db';
    g.fillRect(425, 332, 460, 40);
    g.fillRect(465, 304, 240, 28);
    g.fillRect(486, 284, 72, 22);
    g.fillStyle = '#191c22';
    for (let x = 442; x < 870; x += 26) g.fillRect(x, 346, 11, 9);
    for (let x = 480; x < 690; x += 24) g.fillRect(x, 312, 10, 8);
    g.fillRect(496, 290, 14, 8); g.fillRect(516, 290, 14, 8); g.fillRect(536, 290, 14, 8);

    // Three slim white lifeboats
    g.fillStyle = '#dedbd2';
    g.strokeStyle = '#25272b';
    g.lineWidth = 2;
    for (const bx of [580, 668, 760]) {
      g.beginPath(); g.ellipse(bx, 326, 36, 10, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    }

    // Thin white upper bulwark band
    g.fillStyle = '#e8e6e0';
    g.beginPath();
    g.moveTo(32, 362); g.lineTo(1080, 364); g.lineTo(1072, 384); g.lineTo(36, 384);
    g.closePath(); g.fill();

    // Heavy deep-black iron hull filling bottom cleanly
    const hullGrad = g.createLinearGradient(0, 382, 0, 520);
    hullGrad.addColorStop(0.0, '#1e2024');
    hullGrad.addColorStop(0.45, '#0e0f12');
    hullGrad.addColorStop(1.0, '#040506');
    g.fillStyle = hullGrad;
    g.beginPath();
    g.moveTo(34, 382); g.lineTo(1074, 382); g.lineTo(1042, 520); g.lineTo(54, 520);
    g.closePath(); g.fill();

    // Crisp waterline stripe & small portholes
    g.strokeStyle = 'rgba(240,238,232,0.82)';
    g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(38, 404); g.lineTo(1066, 404); g.stroke();
    g.fillStyle = '#dcdad0';
    for (let x = 96; x < 1018; x += 48) {
      g.beginPath(); g.arc(x, 394, 2.8, 0, Math.PI * 2); g.fill();
    }
    e.sig = 'ready';
    return e.c;
  }

  // Animated billowing steamship smoke drifting up-right
  function drawFunnelSmoke(ctx, fx, fy, scale, t, alpha = 1) {
    if (alpha <= 0.01) return;
    const puff = getSmokePuff();
    ctx.save();
    for (let i = 0; i < 12; i++) {
      const ph = ((t * 0.42 + i / 12) % 1);
      const sx = fx + ph * 220 * scale + Math.sin(ph * 5.0 + i) * 14 * scale;
      const sy = fy - ph * 195 * scale - Math.cos(ph * 3.8 + i) * 8 * scale;
      const r = (24 + ph * 108) * scale;
      ctx.globalAlpha = clamp((1 - ph * 0.72) * 0.62 * alpha);
      ctx.drawImage(puff, sx - r, sy - r, r * 2, r * 2);
    }
    ctx.restore();
  }

  // Fast 0.5x directional shutter smear / zoom blur helper
  function drawZoomBlurLayer(ctx, w, h, zoomAmt, drawFn, bufKey = 'pvZoomBuf') {
    if (zoomAmt < 0.01) { drawFn(ctx); return; }
    const sw = Math.max(160, Math.round(w * 0.5));
    const sh = Math.max(90, Math.round(h * 0.5));
    const sb = getBuf(bufKey, sw, sh);
    sb.ctx.save();
    sb.ctx.setTransform(1, 0, 0, 1, 0, 0);
    sb.ctx.clearRect(0, 0, sw, sh);
    sb.ctx.scale(sw / w, sh / h);
    drawFn(sb.ctx);
    sb.ctx.restore();
    ctx.drawImage(sb.c, 0, 0, w, h);
    ctx.save();
    for (let i = 1; i <= 4; i++) {
      const f = i / 4;
      const sc = 1 + f * zoomAmt * 0.16;
      ctx.globalAlpha = clamp((zoomAmt * 0.34) / i, 0, 0.25);
      ctx.drawImage(sb.c, (w - w * sc) * 0.5, (h - h * sc) * 0.5, w * sc, h * sc);
    }
    ctx.restore();
  }

  function drawLightParticles(ctx, w, h, t, count, alpha = 1) {
    if (alpha <= 0.01) return;
    const dot = getGlowDot();
    ctx.save();
    for (let i = 0; i < count; i++) {
      const s = i * 6.31 + 1.9;
      const d = 0.4 + hash(s + 1) * 0.9;
      const x = (((hash(s) + t * 0.012 * d) % 1.12) + 1.12) % 1.12 - 0.06;
      const y = (((hash(s + 7) - t * 0.022 * d) % 1.12) + 1.12) % 1.12 - 0.06;
      const tw = 0.55 + 0.45 * Math.sin(t * (1.8 + (i % 4) * 0.5) + s);
      const r = h * (0.004 + hash(s + 13) * 0.014) * d;
      ctx.globalAlpha = clamp((0.16 + hash(s + 19) * 0.28) * tw * alpha);
      ctx.drawImage(dot, x * w - r, y * h - r, r * 2, r * 2);
    }
    ctx.restore();
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const t = clamp(time, 0, 1) * DURATION; // 0.00 .. 14.90s (REF = 152.00 + t)
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;

    const yearText = cleanText(c.pvYear ?? '1903', 12);
    const cityText = cleanText(c.pvCity ?? 'Boston', 24);
    const shipText = cleanText(c.pvShipName ?? 'SS Vancouver', 28);
    const originText = cleanText(c.pvOrigin ?? 'Italy', 24);
    const accent = safeColor(c.pvAccent, '#fff028');

    const skyBlue = loadImage(ASSET_ROOT + 'sky-blue.webp' + ASSET_VER);
    const cloudVeil = loadImage(ASSET_ROOT + 'cloud-veil.webp' + ASSET_VER);
    const overcast = loadImage(ASSET_ROOT + 'clouds-overcast.webp' + ASSET_VER);
    const harborImg = c.pvHarborImg ? loadImage(c.pvHarborImg) : loadImage(ASSET_ROOT + 'boston-harbor.webp' + ASSET_VER);
    const birdsA = loadImage(ASSET_ROOT + 'birds-a.webp' + ASSET_VER);
    const birdsB = loadImage(ASSET_ROOT + 'birds-b.webp' + ASSET_VER);
    const shipImg = c.pvShipImg ? loadImage(c.pvShipImg) : null;
    const stormImg = loadImage(ASSET_ROOT + 'storm-clouds.webp' + ASSET_VER);
    const womanImg = c.pvWomanImg ? loadImage(c.pvWomanImg) : loadImage(ASSET_ROOT + 'woman-arms.webp' + ASSET_VER);
    const hatManImg = c.pvHatManImg ? loadImage(c.pvHatManImg) : loadImage(ASSET_ROOT + 'hat-man-back.webp' + ASSET_VER);
    const italyImg = c.pvItalyImg ? loadImage(c.pvItalyImg) : loadImage(ASSET_ROOT + 'italy-church.webp' + ASSET_VER);
    const moneyImg = loadImage(ASSET_ROOT + 'money-rain.webp' + ASSET_VER);

    ctx.clearRect(0, 0, w, h);

    // === ACTS 1-3: Blue Sky / Clouds -> Slanted Boston Harbor + Birds + 1903 -> Boston -> SS Vancouver ===
    if (t < 8.86) {
      const veilDrop = smoother(span(t, 2.75, 3.45));
      const zoomThrough = easeInCubic(span(t, 8.20, 8.80));
      const harborBlur = Math.max(smooth(span(t, 5.10, 5.65)) * 1.4, zoomThrough * 6.0);
      const bobY = Math.sin(t * 2.2) * 0.006 * h;

      drawZoomBlurLayer(ctx, w, h, zoomThrough * 0.95, (g) => {
        // 1. Overcast clouds background (revealed once blue sky & veil part!)
        const skyDrift = t * w * 0.012;
        drawCover(g, 'pv_overcast', overcast, w, h, 1.16 + smooth(span(t, 3.0, 8.2)) * 0.14, -skyDrift * 0.25, 0, 1.0, zoomThrough * 4.5);

        // Soft blue sky wash during opening clouds parting (0.00 -> 3.25s)
        if (t < 3.45) {
          const blueA = 1 - smooth(span(t, 2.65, 3.35));
          drawCover(g, 'pv_skyblue', skyBlue, w, h, 1.08 + t * 0.03, 0, -t * h * 0.02, blueA, 0);
        }

        // 2. Slightly slanted Boston Harbor skyline + sailboats on water (raised slightly to lock horizon!)
        if (t >= 2.75) {
          const hScale = pw(t, [[2.80, 1.00], [5.15, 1.09], [6.20, 1.05], [8.20, 1.13]], smoother);
          const hRot = pw(t, [[2.80, -0.022], [4.60, -0.008], [6.00, 0.0], [8.20, 0.0]], smoother);
          const hPanX = -smooth(span(t, 5.30, 8.20)) * 0.06;
          drawCutoutBottom(g, 'pv_harbor', harborImg, w, h, 0.50 + hPanX, 1.01, 1.02, hScale, 1.0, harborBlur, hRot);
        }

        // 3. Cool blue-tinted bird flocks crossing L->R and R->L in the sky!
        if (t >= 3.05 && t < 8.60) {
          const bAlpha = smooth(span(t, 3.05, 3.45)) * (1 - smooth(span(t, 8.15, 8.60)));
          const ba = getBlueBirds('a', birdsA);
          const bb = getBlueBirds('b', birdsB);
          if (ba) {
            const pA = span(t, 3.05, 8.40);
            drawCutoutBottom(g, 'pv_ba', ba, w, h, mix(0.28, 0.88, pA), 0.54 - pA * 0.06, 0.52, mix(0.88, 1.18, pA), bAlpha * 0.92, zoomThrough * 3);
          }
          if (bb) {
            const pB = span(t, 3.15, 8.50);
            drawCutoutBottom(g, 'pv_bb', bb, w, h, mix(0.76, 0.14, pB), 0.50 - pB * 0.04, 0.50, mix(0.84, 1.12, pB), bAlpha * 0.88, zoomThrough * 3, 0, true);
          }
        }

        // 4. "1903" digit-by-digit reveal (3.30 -> 3.92s) -> zooms straight through lens (5.10 -> 5.46s)!
        if (t >= 3.25 && t < 5.52) {
          const yOut = easeInCubic(span(t, 5.06, 5.46));
          const yProg = span(t, 3.28, 3.95);
          const ySc = pw(t, [[3.28, 0.96], [4.80, 1.06], [5.46, 5.40]], smoother);
          const yA = (1 - smooth(span(t, 5.20, 5.48)));
          drawGoldSerif(g, yearText, w * 0.484, h * (0.22 + yOut * 0.18), h * 0.29 * ySc, {
            rotDeg: mix(-2.8, -4.3, span(t, 3.5, 4.9)), scaleX: 0.84, accent, progress: yProg, letterByLetter: true, alpha: yA
          });
        }

        // 5. "Boston" arrival text (5.40 -> 6.56s)
        if (t >= 5.38 && t < 6.60) {
          const bIn = easeOutCubic(span(t, 5.38, 5.72));
          const bOut = 1 - smooth(span(t, 6.32, 6.58));
          const bSc = mix(1.18, 1.00, bIn);
          drawGoldSerif(g, cityText, w * 0.493, h * 0.230, h * 0.305 * bSc, {
            rotDeg: 0, scaleX: 0.86, accent, progress: span(t, 5.38, 5.66), alpha: bOut
          });
        }

        // 6. Vintage SS Vancouver steamship (rising bow close-up -> full billowing smoke side pan -> zoom through!)
        if (t >= 5.48) {
          const sRise = easeOutQuart(span(t, 5.48, 6.30));
          const sPan = smoother(span(t, 6.10, 7.60));
          const shipSrc = ready(shipImg) ? shipImg : getProceduralSteamship();
          const shipSc = pw(t, [[5.48, 1.38], [6.40, 1.18], [7.60, 1.04], [8.20, 1.08], [8.80, 2.35]], smoother);
          const shipCx = mix(1.02, 0.68, sRise) - sPan * 0.22;
          const shipBot = mix(1.22, 1.09, sRise) + (bobY / h) + zoomThrough * 0.42;
          const sBlur = zoomThrough * 4.5;

          // Billowing thick warm-grey smoke rises right behind "r" of SS Vancouver
          const fX = w * (shipCx + 0.11 * shipSc);
          const fY = h * (shipBot - 0.56 * shipSc);
          drawFunnelSmoke(g, fX, fY, (h / 720) * shipSc * 1.48, t - 5.48, smooth(span(t, 6.15, 6.70)));
          drawCutoutBottom(g, 'pv_ship', shipSrc, w, h, shipCx, shipBot, 0.86, shipSc, 1.0, sBlur, Math.sin(t * 1.9) * 0.008);
        }

        // 7. "SS Vancouver" letter-by-letter write-on (6.54 -> 7.12s) -> zoom through!
        if (t >= 6.52) {
          const svProg = span(t, 6.54, 7.12);
          const svZoom = mix(1.00, 2.35, zoomThrough);
          const svA = 1 - smooth(span(t, 8.60, 8.84));
          drawGoldSerif(g, shipText, w * 0.505, h * 0.395 + bobY * 0.4, h * 0.215 * svZoom, {
            rotDeg: 0.6, scaleX: 0.84, accent, progress: svProg, letterByLetter: true, alpha: svA
          });
        }

        // 8. Opening blurred foreground cloud veil sweeps DOWN (0.00 -> 3.45s)
        if (t < 3.55) {
          const fadeIn = smooth(span(t, 0.00, 0.72));
          const driftX = (t * 0.03) * w;
          const dropY = veilDrop * h * 1.18;
          drawCover(g, 'pv_veil', cloudVeil, w, h, 1.14 + t * 0.02, driftX - w * 0.04, dropY, fadeIn * (1 - smooth(span(t, 3.05, 3.50))), 0);
        }

        // Opening dark-crimson fade-in matching REF 152.00s
        if (t < 0.75) {
          g.fillStyle = `rgba(26, 8, 6, ${(1 - smooth(span(t, 0.0, 0.75))).toFixed(3)})`;
          g.fillRect(0, 0, w, h);
        }
      }, 'pvZoom1');

      if (capture) {
        if (t < 3.20) capture({ id: 'pv-clouds', label: 'Parting Clouds', x: w * 0.50, y: h * 0.50, width: w * 0.90, height: h * 0.90, visible: true });
        else if (t < 5.30) {
          capture({ id: 'pv-harbor', label: 'Boston Harbor', x: w * 0.50, y: h * 0.68, width: w * 0.92, height: h * 0.56, visible: true });
          capture({ id: 'pv-year', label: `Year (${yearText})`, x: w * 0.48, y: h * 0.22, width: w * 0.44, height: h * 0.28, visible: true });
        } else {
          capture({ id: 'pv-ship', label: 'SS Vancouver Steamship', x: w * 0.52, y: h * 0.66, width: w * 0.84, height: h * 0.52, visible: true });
          capture({ id: 'pv-ship-text', label: t < 6.50 ? cityText : shipText, x: w * 0.50, y: h * (t < 6.50 ? 0.22 : 0.42), width: w * 0.62, height: h * 0.22, visible: true });
        }
      }
    }

    // === ACTS 4-5: Woman & Hat Man in Storm Clouds -> Italy Houses + Letter-by-Letter "Italy" + Blue Money Rain ===
    if (t >= 8.64) {
      const enterA = smooth(span(t, 8.64, 8.92));
      const exitZoom = easeInCubic(span(t, 14.42, 14.90));
      const stormPush = pw(t, [[8.64, 1.00], [12.00, 1.12], [14.42, 1.18], [14.90, 1.95]], smoother);
      const italyIn = smoother(span(t, 11.65, 12.22));
      const italyProg = span(t, 11.90, 12.48);
      const moneyRamp = smooth(span(t, 12.85, 14.35));

      ctx.save();
      ctx.globalAlpha = enterA;
      drawZoomBlurLayer(ctx, w, h, Math.max((1 - enterA) * 0.85, exitZoom * 0.95), (g) => {
        // 1. Storm clouds with glowing center opening
        drawCover(g, 'pv_storm', stormImg, w, h, stormPush, 0, 0, 1.0, exitZoom * 4.5);

        // Soft glowing light/cloud particles swirling gently
        drawLightParticles(g, w, h, t - 8.64, 34, mix(0.85, 0.45, italyIn));

        // 2. Woman in navy suit (zooms in on LEFT, pushed off left as Italy rises!)
        const wVis = t < 12.60;
        if (wVis) {
          const wPush = pw(t, [[8.64, 0.92], [9.50, 1.04], [11.60, 1.24], [12.35, 1.32]], smoother);
          const wCx = mix(0.28, 0.22, smooth(span(t, 8.64, 11.60))) - italyIn * 0.22;
          const wBlur = Math.max((1 - smooth(span(t, 8.64, 9.05))) * 5.0, italyIn * 3.0);
          drawCutoutBottom(g, 'pv_woman', womanImg, w, h, wCx, 1.06 + (wPush - 1) * 0.42, 0.94, wPush, 1 - smooth(span(t, 12.05, 12.55)), wBlur);
        }

        // 3. Italian Venetian church dome + bell tower rising behind Hat Man (11.65 -> 12.22s!)
        if (t >= 11.62) {
          const iSc = mix(0.96, 1.08, smooth(span(t, 11.62, 14.42))) * mix(1.0, 1.85, exitZoom);
          const iBot = mix(1.26, 1.04, italyIn) + exitZoom * 0.25;
          drawCutoutBottom(g, 'pv_italy', italyImg, w, h, 0.50, iBot, 0.98, iSc, italyIn, (1 - italyIn) * 3.5 + exitZoom * 4.0);
        }

        // 4. Huge shadowy golden-yellow serif "Italy" (letter-by-letter across top sky behind Hat Man!)
        if (t >= 11.90) {
          const itSc = mix(0.96, 1.08, smooth(span(t, 11.90, 14.42))) * mix(1.0, 2.8, exitZoom);
          drawGoldSerif(g, originText, w * 0.530, h * 0.340, h * 0.54 * itSc, {
            rotDeg: 0, scaleX: 0.84, accent, progress: italyProg, letterByLetter: true, alpha: 1 - smooth(span(t, 14.70, 14.90))
          });
        }

        // 5. Man in trench coat & fedora from behind (foreground center-right!)
        const mPush = pw(t, [[8.64, 0.86], [9.50, 0.98], [11.60, 1.18], [14.42, 1.24], [14.90, 2.15]], smoother);
        const mCx = mix(0.56, 0.515, smooth(span(t, 8.64, 12.10)));
        const mBlur = (1 - smooth(span(t, 8.64, 9.05))) * 4.0 + exitZoom * 3.5;
        drawCutoutBottom(g, 'pv_hatman', hatManImg, w, h, mCx, 1.04 + (mPush - 1) * 0.36, 0.72, mPush, 1.0, mBlur);

        // 6. Cool-blue falling US $100 bills ramping L->R from low opacity (12.85 -> 14.42s)!
        if (moneyRamp > 0.01) {
          const bm = getBlueMoney(moneyImg);
          if (bm) {
            const mW = w * 1.18 * mix(1.0, 1.5, exitZoom);
            const mH = h * 1.18 * mix(1.0, 1.5, exitZoom);
            const mSlideX = mix(-0.18, 0.04, moneyRamp) * w;
            const mFallY = ((t - 12.85) * 0.14) * h;
            // Back soft layer
            g.save();
            g.globalAlpha = clamp(moneyRamp * 0.58);
            g.drawImage(bm, -w * 0.09 + mSlideX * 0.6, -h * 0.14 + mFallY * 0.5, mW, mH);
            g.restore();
            // Foreground dense L->R feathered opacity ramp
            const wipeBuf = getBuf('pv_money_wipe', w, h);
            const wg = wipeBuf.ctx;
            wg.clearRect(0, 0, w, h);
            wg.drawImage(bm, -w * 0.06 + mSlideX, -h * 0.06 + mFallY, mW, mH);
            wg.save();
            wg.globalCompositeOperation = 'destination-in';
            const edge = mix(-0.15, 1.25, moneyRamp);
            const mg = wg.createLinearGradient(0, 0, w, 0);
            mg.addColorStop(0.0, `rgba(0,0,0,${clamp(moneyRamp * 1.35).toFixed(2)})`);
            mg.addColorStop(clamp(edge), `rgba(0,0,0,${clamp(moneyRamp * 1.1).toFixed(2)})`);
            mg.addColorStop(clamp(edge + 0.25), 'rgba(0,0,0,0)');
            wg.fillStyle = mg;
            wg.fillRect(0, 0, w, h);
            wg.restore();
            g.drawImage(wipeBuf.c, 0, 0);
          }
        }
      }, 'pvZoom2');
      ctx.restore();

      if (capture) {
        if (t < 11.90) {
          capture({ id: 'pv-woman', label: 'Woman in Storm', x: w * 0.22, y: h * 0.54, width: w * 0.34, height: h * 0.86, visible: true });
          capture({ id: 'pv-hatman', label: 'Hat Man Silhouette', x: w * 0.54, y: h * 0.66, width: w * 0.32, height: h * 0.66, visible: true });
        } else {
          capture({ id: 'pv-italy-church', label: 'Italian Church', x: w * 0.50, y: h * 0.58, width: w * 0.92, height: h * 0.80, visible: true });
          capture({ id: 'pv-italy-text', label: originText, x: w * 0.53, y: h * 0.34, width: w * 0.56, height: h * 0.42, visible: true });
        }
      }
    }

    // Subtle atmospheric edge vignette
    const vig = ctx.createRadialGradient(w * 0.50, h * 0.48, w * 0.30, w * 0.50, h * 0.50, Math.hypot(w, h) * 0.64);
    vig.addColorStop(0.0, 'rgba(0,0,0,0)');
    vig.addColorStop(1.0, 'rgba(0,0,0,0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  window.PonziVoyageItaly = { id: 'ponzi-voyage-italy', duration: DURATION, fields, draw };
})();
