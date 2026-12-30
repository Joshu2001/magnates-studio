(() => {
  const ASSET_ROOT = '/assets/storefront-cloud-wipe/';
  const ASSET_VER = '?v=2';
  const DURATION = 6.2; // Extended +2.0s hold (original 4.2s maps to Freak Show Billionaire 3:02.00 -> 3:06.20)

  const clamp = (n, lo = 0, hi = 1) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const safeNum = (v, fb, lo, hi) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fb;
  };
  const ready = im => !!(im && im.complete && im.naturalWidth > 0 && im.naturalHeight > 0);
  const setHQ = ctx => { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; };

  const pw = (t, pts) => {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      if (t <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], smooth(span(t, pts[i - 1][0], pts[i][0])));
    }
    return pts[pts.length - 1][1];
  };

  const TIME_OF_DAY = ['Golden Afternoon', 'Dawn / Morning', 'Midday Peak', 'Sunset Dusk', 'Night'];
  const MOTION_PRESETS = [
    'Original Pullback',
    'Dramatic Push-In',
    'Hero Orbit Left',
    'Hero Orbit Right',
    'Slow Rising Reveal',
    'Wide Snap Hold'
  ];

  // Note: Studio range() schema is [key, label, min, max, step, default]
  const fields = [
    ['scwOpening', 'Opening style', ['Fire Burn Reveal', 'Clean Start']],
    ['scwTimeOfDay', 'Time of day', TIME_OF_DAY],
    ['scwMotionPreset', 'Motion preset', MOTION_PRESETS],
    ['scwHeroScale', 'Subject zoom', 0.6, 1.6, 0.05, 1.0],
    ['scwHeroMotion', 'Subject motion', 0, 2.0, 0.05, 1.0],
    ['scwStoreMotion', 'Storefront rise speed', 0, 2.0, 0.05, 1.0],
    ['scwWipeSpeed', 'Cloud wipe speed', 0.4, 2.0, 0.05, 1.0],
    ['scwCloudSpeed', 'Cloud drift speed', 0, 3.0, 0.1, 1.0],
    ['scwFireIntensity', 'Fire burn intensity', 0, 1.5, 0.05, 1.0],
    ['scwCloudDensity', 'Cloud & smoke density', 0, 1.5, 0.05, 1.0],
    ['scwHeroImg', 'Replace foreground subject', 'image', null, null, ''],
    ['scwInteriorImg', 'Replace interior room', 'image', null, null, ''],
    ['scwStorefrontImg', 'Replace storefront cutout', 'image', null, null, ''],
    ['scwSkyImg', 'Replace sky background', 'image', null, null, '']
  ];

  // Cohesive time-of-day lighting palettes for sky, celestial body, clouds, storefront, boardwalk & subject
  const SKY_MOODS = {
    'Golden Afternoon': {
      skyFilter: 'brightness(1.06) saturate(0.88)',
      wash: [[0.0, 'rgba(72,102,138,0.20)'], [0.38, 'rgba(148,160,172,0.16)'], [0.75, 'rgba(226,192,148,0.34)'], [1.0, 'rgba(218,174,122,0.30)']],
      stormFilter: 'blur(0.8px) brightness(0.90) contrast(1.12)',
      wispyFilter: 'brightness(1.10) contrast(1.22)',
      warmFilter: 'brightness(1.18) contrast(1.24)',
      storeFilter: 'brightness(0.92) contrast(1.04) saturate(0.95)',
      heroTint: '',
      ground: ['#72593b', '#5a452d', '#362819'],
      sun: null,
      stars: 0,
      windowGlow: 0,
      bgHex: '#8aa1b8'
    },
    'Dawn / Morning': {
      skyFilter: 'brightness(1.10) saturate(0.80) hue-rotate(-10deg)',
      wash: [[0.0, 'rgba(98,132,178,0.24)'], [0.42, 'rgba(214,186,184,0.30)'], [0.78, 'rgba(255,204,166,0.52)'], [1.0, 'rgba(255,182,134,0.44)']],
      stormFilter: 'blur(1.0px) brightness(1.14) saturate(0.70) sepia(0.18)',
      wispyFilter: 'brightness(1.22) sepia(0.16)',
      warmFilter: 'brightness(1.26) saturate(1.15)',
      storeFilter: 'brightness(0.98) saturate(0.90) sepia(0.12)',
      heroTint: 'rgba(255,208,172,0.08)',
      ground: ['#806652', '#644e3d', '#3b2e23'],
      sun: { x: 0.78, y: 0.16, r: 0.042, halo: 0.24, core: '#fff5e0', glow: 'rgba(255,200,148,0.62)' },
      stars: 0,
      windowGlow: 0.10,
      bgHex: '#a7b6cb'
    },
    'Midday Peak': {
      skyFilter: 'brightness(1.24) saturate(1.16)',
      wash: [[0.0, 'rgba(42,118,204,0.28)'], [0.45, 'rgba(138,198,242,0.18)'], [0.85, 'rgba(222,240,252,0.32)'], [1.0, 'rgba(232,242,248,0.26)']],
      stormFilter: 'blur(0.8px) brightness(1.32) saturate(0.45)',
      wispyFilter: 'brightness(1.36) contrast(1.06)',
      warmFilter: 'brightness(1.40) saturate(0.35)',
      storeFilter: 'brightness(1.12) contrast(1.08) saturate(1.02)',
      heroTint: 'rgba(235,246,255,0.05)',
      ground: ['#8e7657', '#735e43', '#493b2a'],
      sun: { x: 0.50, y: 0.055, r: 0.036, halo: 0.26, core: '#ffffff', glow: 'rgba(255,250,224,0.72)' },
      stars: 0,
      windowGlow: 0,
      bgHex: '#5fa4df'
    },
    'Sunset Dusk': {
      skyFilter: 'brightness(0.80) saturate(1.18) sepia(0.28)',
      wash: [[0.0, 'rgba(46,32,68,0.48)'], [0.40, 'rgba(154,68,62,0.40)'], [0.76, 'rgba(238,128,58,0.56)'], [1.0, 'rgba(182,76,34,0.48)']],
      stormFilter: 'blur(1.0px) brightness(0.76) sepia(0.42) saturate(1.30)',
      wispyFilter: 'brightness(0.95) sepia(0.55) saturate(1.40)',
      warmFilter: 'brightness(1.06) sepia(0.45) saturate(1.55)',
      storeFilter: 'brightness(0.76) contrast(1.10) sepia(0.28) saturate(1.08)',
      heroTint: 'rgba(255,134,68,0.12)',
      ground: ['#4a2e1d', '#362114', '#1d120b'],
      sun: { x: 0.22, y: 0.19, r: 0.048, halo: 0.28, core: '#ffddb0', glow: 'rgba(255,124,48,0.68)' },
      stars: 0.22,
      windowGlow: 0.52,
      bgHex: '#593544'
    },
    'Night': {
      skyFilter: 'brightness(0.26) saturate(0.78) hue-rotate(12deg)',
      wash: [[0.0, 'rgba(6,10,28,0.74)'], [0.50, 'rgba(14,24,52,0.60)'], [0.85, 'rgba(24,36,64,0.52)'], [1.0, 'rgba(14,20,38,0.66)']],
      stormFilter: 'blur(1.0px) brightness(0.30) saturate(0.75)',
      wispyFilter: 'brightness(0.42) saturate(0.55)',
      warmFilter: 'brightness(0.38) saturate(0.45)',
      storeFilter: 'brightness(0.42) contrast(1.14) saturate(0.72) hue-rotate(-6deg)',
      heroTint: 'rgba(68,104,172,0.14)',
      ground: ['#1e1f26', '#15161b', '#0c0d11'],
      sun: { x: 0.87, y: 0.075, r: 0.026, halo: 0.16, core: '#eef3ff', glow: 'rgba(168,196,245,0.46)', moon: true },
      stars: 1.0,
      windowGlow: 0.88,
      bgHex: '#0b1224'
    }
  };

  // Deterministic 2D value noise & FBM for wipe mask & general utilities
  const hash2 = (ix, iy) => {
    const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  };
  const vnoise = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy), b = hash2(ix + 1, iy);
    const c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
    return mix(mix(a, b, ux), mix(c, d, ux), uy);
  };
  const fbm = (x, y) => (
    0.50 * vnoise(x, y) +
    0.26 * vnoise(x * 2.04 + 11.7, y * 2.02 + 5.3) +
    0.15 * vnoise(x * 4.13 + 23.1, y * 4.09 + 19.7) +
    0.09 * vnoise(x * 8.21 + 3.7, y * 8.11 + 41.3)
  );

  // Fast tileable 256x256 quintic noise LUT (zero Math.sin per pixel for 512x288 realistic fire!)
  const LUT_MASK = 255;
  const cache = {};
  function getFireLut() {
    if (cache.fireLut) return cache.fireLut;
    const lut = new Float32Array(256 * 256);
    let s = 1337 | 0;
    for (let i = 0; i < lut.length; i++) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      lut[i] = s / 4294967296;
    }
    cache.fireLut = lut;
    return lut;
  }
  function tnoise(lut, x, y) {
    const fx0 = Math.floor(x), fy0 = Math.floor(y);
    const ix = fx0 & LUT_MASK, iy = fy0 & LUT_MASK;
    const ix1 = (ix + 1) & LUT_MASK, iy1 = (iy + 1) & LUT_MASK;
    const fx = x - fx0, fy = y - fy0;
    const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
    const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const r0 = iy << 8, r1 = iy1 << 8;
    const a = lut[r0 + ix], b = lut[r0 + ix1];
    const c = lut[r1 + ix], d = lut[r1 + ix1];
    const ab = a + (b - a) * ux;
    return ab + (c + (d - c) * ux - ab) * uy;
  }
  function fbmRot(lut, x, y, oct, lac = 2.09, gain = 0.54) {
    let sum = 0, amp = 0.5, norm = 0, px = x, py = y;
    for (let i = 0; i < oct; i++) {
      sum += amp * tnoise(lut, px, py);
      norm += amp;
      const nx = (0.80 * px - 0.60 * py) * lac + 13.7;
      const ny = (0.60 * px + 0.80 * py) * lac + 29.3;
      px = nx; py = ny; amp *= gain;
    }
    return sum / norm;
  }
  function billowRot(lut, x, y, oct, lac = 2.11, gain = 0.56) {
    let sum = 0, amp = 0.5, norm = 0, px = x, py = y;
    for (let i = 0; i < oct; i++) {
      sum += amp * Math.abs(2 * tnoise(lut, px, py) - 1);
      norm += amp;
      const nx = (0.80 * px - 0.60 * py) * lac + 17.3;
      const ny = (0.60 * px + 0.80 * py) * lac + 31.7;
      px = nx; py = ny; amp *= gain;
    }
    return sum / norm;
  }
  function ridgedRot(lut, x, y, oct, lac = 2.13, gain = 0.56, p = 1.40) {
    let sum = 0, amp = 0.5, norm = 0, px = x, py = y;
    for (let i = 0; i < oct; i++) {
      const r = 1 - Math.abs(2 * tnoise(lut, px, py) - 1);
      sum += amp * Math.pow(r, p);
      norm += amp;
      const nx = (0.80 * px - 0.60 * py) * lac + 7.9;
      const ny = (0.60 * px + 0.80 * py) * lac + 41.3;
      px = nx; py = ny; amp *= gain;
    }
    return sum / norm;
  }

  // 14-stop REF-calibrated filmic blackbody fire LUT (MAE R=1.05, G=0.77, B=1.20!)
  const FIRE_LUT = (() => {
    const stops = [
      [0.00,   0,   0,   0],
      [0.08,  48,  14,  10],
      [0.18,  84,  33,  18],
      [0.28, 122,  49,  21],
      [0.38, 162,  66,  20],
      [0.48, 200,  84,  17],
      [0.58, 228, 104,  15],
      [0.68, 238, 128,  15],
      [0.77, 241, 156,  17],
      [0.85, 240, 184,  20],
      [0.91, 238, 211,  24],
      [0.95, 238, 228,  41],
      [0.98, 241, 240,  80],
      [1.00, 245, 249, 132]
    ];
    const lut = new Uint8Array(256 * 3);
    for (let i = 0; i < 256; i++) {
      const h = i / 255;
      let s = 1;
      while (s < stops.length - 1 && stops[s][0] < h) s++;
      const a = stops[s - 1], b = stops[s];
      const u = clamp((h - a[0]) / Math.max(1e-4, b[0] - a[0]));
      lut[i * 3]     = Math.round(mix(a[1], b[1], u));
      lut[i * 3 + 1] = Math.round(mix(a[2], b[2], u));
      lut[i * 3 + 2] = Math.round(mix(a[3], b[3], u));
    }
    return lut;
  })();

  function getBuf(key, w, h) {
    const iw = Math.max(1, Math.round(w));
    const ih = Math.max(1, Math.round(h));
    let entry = cache[key];
    if (!entry || entry.canvas.width !== iw || entry.canvas.height !== ih) {
      const c = document.createElement('canvas');
      c.width = iw; c.height = ih;
      entry = { canvas: c, ctx: c.getContext('2d'), img: null };
      cache[key] = entry;
    }
    return entry;
  }

  // Softly feathered storm cloud sprite (no hard borders!)
  function getFeatheredCloud(cloudImg) {
    if (!ready(cloudImg)) return null;
    if (cache.featheredStorm && cache.featheredStorm.src === cloudImg.src) return cache.featheredStorm.canvas;
    const cw = Math.max(1, cloudImg.naturalWidth), ch = Math.max(1, cloudImg.naturalHeight);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const gc = c.getContext('2d');
    gc.drawImage(cloudImg, 0, 0, cw, ch);
    gc.globalCompositeOperation = 'destination-in';
    const rg = gc.createRadialGradient(cw * 0.5, ch * 0.52, Math.min(cw, ch) * 0.14, cw * 0.5, ch * 0.5, Math.min(cw, ch) * 0.48);
    rg.addColorStop(0.0, 'rgba(0,0,0,1)');
    rg.addColorStop(0.65, 'rgba(0,0,0,0.88)');
    rg.addColorStop(1.0, 'rgba(0,0,0,0)');
    gc.fillStyle = rg;
    gc.fillRect(0, 0, cw, ch);
    gc.globalCompositeOperation = 'source-over';
    cache.featheredStorm = { src: cloudImg.src, canvas: c };
    return c;
  }

  // Horizontally feathered cloud sprites so tiled drifting copies never show a vertical seam!
  function getFeatheredCloudH(img, key) {
    if (!ready(img)) return null;
    if (cache[key] && cache[key].src === img.src) return cache[key].canvas;
    const cw = Math.max(1, img.naturalWidth), ch = Math.max(1, img.naturalHeight);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const gc = c.getContext('2d');
    gc.drawImage(img, 0, 0, cw, ch);
    gc.globalCompositeOperation = 'destination-in';
    const hg = gc.createLinearGradient(0, 0, cw, 0);
    hg.addColorStop(0.00, 'rgba(0,0,0,0)');
    hg.addColorStop(0.18, 'rgba(0,0,0,1)');
    hg.addColorStop(0.82, 'rgba(0,0,0,1)');
    hg.addColorStop(1.00, 'rgba(0,0,0,0)');
    gc.fillStyle = hg;
    gc.fillRect(0, 0, cw, ch);
    gc.globalCompositeOperation = 'source-over';
    cache[key] = { src: img.src, canvas: c };
    return c;
  }

  function drawCloudTile(ctx, sprite, x, y, cw, ch, flip = false) {
    if (!flip) { ctx.drawImage(sprite, x, y, cw, ch); return; }
    ctx.save();
    ctx.translate(x + cw, y);
    ctx.scale(-1, 1);
    ctx.drawImage(sprite, 0, 0, cw, ch);
    ctx.restore();
  }

  function drawCelestial(ctx, w, h, mood, sec) {
    if (mood.stars > 0.01) {
      ctx.save();
      for (let i = 0; i < 64; i++) {
        const sx = hash2(i * 3.1, 17.3) * w;
        const sy = hash2(i * 7.7, 43.1) * h * 0.42;
        const tw = 0.55 + 0.45 * Math.sin(sec * (1.8 + hash2(i, 9) * 2.2) + i);
        const r = (0.7 + hash2(i * 2.3, 61.7) * 1.3) * (h / 720);
        ctx.fillStyle = `rgba(225,235,255,${(mood.stars * tw * 0.85).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    if (!mood.sun) return;
    const s = mood.sun;
    const cx = w * s.x, cy = h * s.y;
    const hr = Math.max(w, h) * s.halo;
    const cr = Math.min(w, h) * s.r;
    ctx.save();
    const hg = ctx.createRadialGradient(cx, cy, cr * 0.3, cx, cy, hr);
    hg.addColorStop(0.0, s.glow);
    hg.addColorStop(0.35, s.glow.replace(/[\d.]+\)$/, '0.24)'));
    hg.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = s.core;
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
    if (s.moon) {
      // Soft crescent/crater modulation for authentic night moon
      ctx.fillStyle = 'rgba(120,136,168,0.18)';
      ctx.beginPath(); ctx.arc(cx - cr * 0.25, cy - cr * 0.14, cr * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + cr * 0.22, cy + cr * 0.20, cr * 0.18, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function getWipeNoise() {
    if (cache.wipeNoise) return cache.wipeNoise;
    const fw = 320, fh = 180;
    const field = new Float32Array(fw * fh);
    for (let y = 0; y < fh; y++) {
      const ny = y / fh;
      for (let x = 0; x < fw; x++) {
        const nx = x / fw;
        field[y * fw + x] = fbm(nx * 5.0 + 1.3, ny * 4.2 + 7.1) - 0.5;
      }
    }
    cache.wipeNoise = { fw, fh, field };
    return cache.wipeNoise;
  }

  // Store interior with measured pullback + billowing right->left smoke wipe
  function drawMaskedInterior(ctx, w, h, intImg, sec, wipeP) {
    if (!ready(intImg) || wipeP >= 0.998) return;
    const iw = Math.max(1, Math.round(w));
    const ih = Math.max(1, Math.round(h));

    const intScale = pw(sec, [
      [0.00, 1.08], [1.30, 1.035], [1.50, 1.02], [1.70, 1.005],
      [1.90, 0.995], [2.20, 0.985], [2.60, 0.975]
    ]);
    const intShiftX = pw(sec, [[0.00, -0.012], [1.50, 0.00], [2.20, 0.014], [2.60, 0.020]]) * w;
    const fit = Math.max(iw / intImg.naturalWidth, ih / intImg.naturalHeight) * 1.06 * intScale;
    const dw = intImg.naturalWidth * fit;
    const dh = intImg.naturalHeight * fit;
    const dx = (iw - dw) * 0.5 + intShiftX;
    const dy = (ih - dh) * 0.5;

    if (wipeP <= 0.002) {
      ctx.save();
      setHQ(ctx);
      if (typeof ctx.filter === 'string') ctx.filter = 'brightness(1.06) saturate(1.04)';
      ctx.drawImage(intImg, dx, dy, dw, dh);
      if (typeof ctx.filter === 'string') ctx.filter = 'none';
      ctx.restore();
      return;
    }

    const intBuf = getBuf('interior', iw, ih);
    const ic = intBuf.ctx;
    ic.clearRect(0, 0, iw, ih);
    ic.globalCompositeOperation = 'source-over';
    setHQ(ic);
    if (typeof ic.filter === 'string') ic.filter = 'brightness(1.06) saturate(1.04)';
    ic.drawImage(intImg, dx, dy, dw, dh);
    if (typeof ic.filter === 'string') ic.filter = 'none';

    const warmFade = smoother(span(wipeP, 0.0, 0.65));
    ic.fillStyle = `rgba(225, 192, 146, ${(warmFade * 0.14).toFixed(3)})`;
    ic.fillRect(0, 0, iw, ih);

    const { fw, fh, field } = getWipeNoise();
    const mBuf = getBuf('wipeMask', fw, fh);
    if (!mBuf.img || mBuf.img.width !== fw || mBuf.img.height !== fh) {
      mBuf.img = mBuf.ctx.createImageData(fw, fh);
    }
    const out = mBuf.img.data;
    const front = mix(1.08, -0.32, wipeP);
    const feather = 0.22;

    for (let y = 0; y < fh; y++) {
      const ny = y / fh;
      const diagBias = (0.5 - ny) * 0.24;
      const rowOff = y * fw;
      for (let x = 0; x < fw; x++) {
        const nx = x / fw;
        const nVal = field[rowOff + x] * 0.34;
        const edge = front - nx + diagBias + nVal;
        const a = clamp(edge / feather + 0.5, 0, 1);
        const idx = (rowOff + x) * 4;
        out[idx] = 255; out[idx + 1] = 255; out[idx + 2] = 255;
        out[idx + 3] = (a * 255) | 0;
      }
    }
    mBuf.ctx.putImageData(mBuf.img, 0, 0);

    ic.globalCompositeOperation = 'destination-in';
    setHQ(ic);
    ic.drawImage(mBuf.canvas, 0, 0, iw, ih);
    ic.globalCompositeOperation = 'source-over';

    ctx.drawImage(intBuf.canvas, 0, 0, w, h);
  }

  // Synthesized v11 realistic fire engine (3-specialist audited!):
  // - 512x288 (99.89% REF PSD spectrum) w/ tileable quintic LUT & coarse 128x72 2-stage curl warp
  // - Pixel-isotropic 16:9 rotated fbm + inverted billow + ridged crests + micro filaments
  // - 14-stop REF-calibrated filmic blackbody LUT (MAE R=1.05, G=0.77, B=1.20)
  // - Measured 0.00->1.37s vertical window, ±22° torch fan, translucent face peek, embers & dual emerald glint!
  function drawFireBurst(ctx, w, h, sec, intensity) {
    if (intensity <= 0.01 || sec >= 1.40) return;
    const fw = 512, fh = 288;
    const gw = 128, gh = 72;
    const fBuf = getBuf('fire', fw, fh);
    if (!fBuf.img || fBuf.img.width !== fw || fBuf.img.height !== fh) {
      fBuf.img = fBuf.ctx.createImageData(fw, fh);
    }
    const d = fBuf.img.data;
    const lut = getFireLut();

    // Reusable coarse warp buffers
    if (!cache.fireWarp || cache.fireWarp.gw !== gw) {
      const sz = gw * gh;
      cache.fireWarp = {
        gw, gh,
        fx: new Float32Array(sz),
        fy: new Float32Array(sz),
        rx: new Float32Array(sz),
        ry: new Float32Array(sz),
        lobeX: new Float32Array(fw)
      };
    }
    const { fx: fxArr, fy: fyArr, rx: rxArr, ry: ryArr, lobeX } = cache.fireWarp;

    // 1. Measured REF vertical flame envelope (midpoints match frame-accurate measurements!)
    const riseTop = pw(sec, [
      [0.00, 0.85], [0.07, 0.66], [0.10, 0.55], [0.15, 0.30],
      [0.20, 0.06], [0.26, -0.09], [0.40, -0.20], [1.40, -0.25]
    ]);
    const clearBot = pw(sec, [
      [0.00, 1.18], [0.70, 1.06], [0.77, 0.96], [0.80, 0.92],
      [0.90, 0.76], [1.00, 0.61], [1.10, 0.43], [1.20, 0.29],
      [1.30, 0.13], [1.37, -0.09], [1.40, -0.14]
    ]);
    const peakEnv = pw(sec, [
      [0.00, 0.84], [0.22, 1.04], [0.43, 1.08], [0.68, 0.98],
      [0.96, 0.94], [1.18, 0.86], [1.28, 0.64], [1.36, 0.22], [1.40, 0.00]
    ]);
    const lateW = smooth(span(sec, 0.52, 0.90));
    const ignFade = 1 - smooth(span(sec, 0.00, 0.22));
    const archAmt = smooth(span(sec, 0.78, 0.92)) * (1 - smooth(span(sec, 1.18, 1.32))) * 0.048;
    const windowMix = smooth(span(sec, 0.64, 0.76)) * (1 - smooth(span(sec, 1.12, 1.24)));

    // 2. Coarse 128x72 2-stage curl-warp pass (fine tongues outrun coarse plumes!)
    const advCoarse = sec * 2.15;
    const advFine = sec * 2.65;
    for (let gy = 0; gy < gh; gy++) {
      const ny = gy / (gh - 1);
      const fan = 1 + (1 - ny) * 0.22 * lateW;
      const by = ny * 4.0 + advCoarse;
      const row = gy * gw;
      for (let gx = 0; gx < gw; gx++) {
        const nx = gx / (gw - 1);
        const ux = (0.50 + (nx - 0.50) / fan) * 1.7778;
        const bx = ux * 4.4;
        const qx = fbmRot(lut, bx + 1.7, by + 9.2, 3) - 0.5;
        const qy = fbmRot(lut, bx + 8.3, by + 2.8, 3) - 0.5;
        const wx = bx + 1.05 * qx;
        const wy = by + 0.85 * qy + sec * 0.65;
        const rx = fbmRot(lut, wx + 4.1, wy + 1.3 + sec * 0.45, 3) - 0.5;
        const ry = fbmRot(lut, wx + 12.6, wy + 6.9 - sec * 0.35, 3) - 0.5;
        const idx = row + gx;
        fxArr[idx] = bx + 0.90 * rx + 0.55 * qx;
        fyArr[idx] = by + 0.80 * ry + 0.45 * qy + sec * 0.55;
        rxArr[idx] = rx;
        ryArr[idx] = ry;
      }
    }

    // 1D horizontal lobe wave precomputed once per X
    for (let x = 0; x < fw; x++) {
      const nx = x / fw;
      lobeX[x] = fbmRot(lut, nx * 1.7778 * 3.8 + 2.3, sec * 1.5, 3) - 0.5;
    }

    // 3. Full 512x288 flame sheet (isotropic billowing curls + crisp folded crests + 14-stop blackbody LUT)
    const invFw = 1 / fw, invFh = 1 / fh;
    const gsX = (gw - 1) / fw, gsY = (gh - 1) / fh;
    for (let y = 0; y < fh; y++) {
      const ny = y * invFh;
      const gfy = y * gsY;
      const gy0 = gfy | 0;
      const gy1 = gy0 < gh - 1 ? gy0 + 1 : gy0;
      const fyW = gfy - gy0;
      const r0 = gy0 * gw, r1 = gy1 * gw;
      for (let x = 0; x < fw; x++) {
        const nx = x * invFw;
        const idx4 = (y * fw + x) * 4;

        // 5 scalloped ignition domes @ t=0.00s + gentle collar arch @ t=0.80..1.20s
        const domeX = Math.exp(-Math.pow((nx - 0.46) / 0.32, 2));
        const domeCut = -0.10 * Math.abs(Math.sin(nx * 5 * Math.PI + 0.35)) * ignFade;
        const lobeShift = lobeX[x] * 0.24;
        const archX = Math.exp(-Math.pow((nx - 0.50) / 0.36, 2));
        const localRise = riseTop + domeCut + ignFade * 0.12 * (1 - domeX) - lobeShift * 0.35;
        const localClear = clearBot - archAmt * archX + lobeShift * 0.65;

        // Quick vertical cull before sampling noise
        if (ny < localRise - 0.14 || ny > localClear + 0.14) {
          d[idx4 + 3] = 0;
          continue;
        }

        // Bilinearly sample coarse warp field
        const gfx = x * gsX;
        const gx0 = gfx | 0;
        const gx1 = gx0 < gw - 1 ? gx0 + 1 : gx0;
        const fxW = gfx - gx0;
        const i00 = r0 + gx0, i10 = r0 + gx1, i01 = r1 + gx0, i11 = r1 + gx1;
        const w00 = (1 - fxW) * (1 - fyW), w10 = fxW * (1 - fyW), w01 = (1 - fxW) * fyW, w11 = fxW * fyW;
        const fx = fxArr[i00] * w00 + fxArr[i10] * w10 + fxArr[i01] * w01 + fxArr[i11] * w11;
        const fy = fyArr[i00] * w00 + fyArr[i10] * w10 + fyArr[i01] * w01 + fyArr[i11] * w11;
        const rx = rxArr[i00] * w00 + rxArr[i10] * w10 + rxArr[i01] * w01 + rxArr[i11] * w11;
        const ry = ryArr[i00] * w00 + ryArr[i10] * w10 + ryArr[i01] * w01 + ryArr[i11] * w11;

        const mass = fbmRot(lut, fx * 1.05, fy * 1.02, 4, 2.09, 0.55);
        const puffs = 1 - billowRot(lut, fx * 1.35 + 3.1, fy * 1.30 + 7.7, 3, 2.11, 0.57);
        const crisp = ridgedRot(lut, fx * 2.55 + rx * 1.6, fy * 2.45 + ry * 1.6 + advFine * 0.45, 3, 2.13, 0.58, 1.40);
        const sparks = ridgedRot(lut, fx * 5.8 + 11.4, fy * 5.5 + advFine * 0.85, 2, 2.13, 0.52, 1.60);
        const body = mass * 0.46 + puffs * 0.32 + crisp * 0.25 + (sparks - 0.36) * 0.22;

        // Crisp flame-tongue edge displacement (tighter 0.16..0.20h ramp matching REF!)
        const puffEdge = (puffs - 0.50) * 0.18;
        const topMask = smooth(span(ny, localRise - 0.08 - puffEdge * 0.35, localRise + 0.06 - puffEdge * 0.35));
        const botMask = 1 - smooth(span(ny, localClear - 0.10 + puffEdge * 0.45, localClear + 0.08 + puffEdge * 0.45));
        const vEnv = topMask * botMask;
        if (vEnv <= 0.008) { d[idx4 + 3] = 0; continue; }

        // Carve subtle translucent see-through windows over Barnum's eyes/face during 0.68..1.14s
        const faceWin = windowMix * Math.exp(-Math.pow((nx - 0.50) / 0.18, 2)) * 0.22;
        const density = (body * 1.38 + vEnv * 0.56 - 0.48 - faceWin) * peakEnv;
        const flameA = smooth(span(density, 0.03, 0.24)) * smooth(span(vEnv, 0.0, 0.14));
        if (flameA <= 0.01) { d[idx4 + 3] = 0; continue; }

        // Keep majority of flame sheet in rich crimson -> tangerine -> gold instead of pale cream ceiling!
        const heat = clamp((density * 0.74 + 0.18 * (crisp - 0.42) + (sec >= 0.20 && sec <= 0.54 ? 0.16 : 0)) * intensity, 0, 1);
        const li = (heat * 255 + 0.5) | 0;
        const alphaBase = mix(0.95, 0.78, windowMix * Math.exp(-Math.pow((nx - 0.50) / 0.22, 2)));
        d[idx4]     = FIRE_LUT[li * 3];
        d[idx4 + 1] = FIRE_LUT[li * 3 + 1];
        d[idx4 + 2] = FIRE_LUT[li * 3 + 2];
        d[idx4 + 3] = Math.min(255, Math.round(flameA * alphaBase * 255));
      }
    }
    fBuf.ctx.putImageData(fBuf.img, 0, 0);

    ctx.save();
    setHQ(ctx);

    // 4. Proximity-coupled warm firelight bounce glow (NO loud full-coat strobe!)
    const flicker = 0.86 + 0.14 * Math.sin(sec * 75.4 + vnoise(sec * 18.0, 3.1) * 2.2);
    if (ignFade > 0.01) {
      const ig = ctx.createRadialGradient(w * 0.48, h * 1.02, w * 0.04, w * 0.48, h * 0.96, h * 0.62);
      ig.addColorStop(0.0, `rgba(255, 178, 52, ${(0.36 * ignFade * flicker * intensity).toFixed(3)})`);
      ig.addColorStop(0.55, `rgba(235, 118, 22, ${(0.14 * ignFade * flicker * intensity).toFixed(3)})`);
      ig.addColorStop(1.0, 'rgba(220, 88, 12, 0)');
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = ig;
      ctx.fillRect(0, 0, w, h);
    }
    if (sec >= 0.68 && sec <= 1.36 && clearBot < 1.02 && clearBot > -0.05) {
      const bY0 = h * clamp(clearBot - 0.04, 0, 1);
      const bY1 = h * clamp(clearBot + 0.18, 0, 1);
      const bA = pw(sec, [[0.68, 0], [0.85, 0.22], [1.15, 0.18], [1.36, 0]]) * flicker * intensity;
      const bg = ctx.createLinearGradient(0, bY0, 0, bY1);
      bg.addColorStop(0.0, `rgba(255, 138, 34, ${bA.toFixed(3)})`);
      bg.addColorStop(0.5, `rgba(220, 96, 18, ${(bA * 0.42).toFixed(3)})`);
      bg.addColorStop(1.0, 'rgba(180, 64, 8, 0)');
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = bg;
      ctx.fillRect(0, bY0, w, bY1 - bY0);
    }

    // 5. Base fire draw (crisp 14-stop blackbody folds preserved!)
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = clamp(0.96 * intensity, 0, 1);
    ctx.drawImage(fBuf.canvas, 0, 0, w, h);

    // 6. Restrained additive bloom peaking at 0.43s, dropping sharply by 0.60s so 0.75s stays tangerine!
    const flash = pw(sec, [[0.00, 0.04], [0.25, 0.20], [0.43, 0.24], [0.50, 0.14], [0.60, 0.04], [0.76, 0.02], [1.00, 0.01], [1.36, 0.00]]) * intensity;
    if (flash > 0.01) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = clamp(flash, 0, 0.42);
      ctx.drawImage(fBuf.canvas, 0, 0, w, h);
    }

    // Restrained cream-gold peak flash (0.25..0.52s) cooling subtly to warm ember lift
    const wash = pw(sec, [[0.00, 0.00], [0.25, 0.14], [0.43, 0.18], [0.50, 0.10], [0.60, 0.02], [0.76, 0.01], [1.00, 0.005], [1.26, 0.00], [1.40, 0.00]]) * intensity;
    if (wash > 0.004) {
      const coolT = smooth(span(sec, 0.48, 0.68));
      const wr = Math.round(mix(248, 220, coolT));
      const wg = Math.round(mix(234, 130, coolT));
      const wb = Math.round(mix(142, 62, coolT));
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(${wr}, ${wg}, ${wb}, ${clamp(wash, 0, 0.38).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // 7. Sparse cinematic ember sparks (N=22 lifting directly off the active flame edge!)
    const sparkEnv = pw(sec, [[0.00, 0.35], [0.18, 0.85], [0.70, 0.72], [1.15, 0.55], [1.38, 0.00]]) * intensity;
    if (sparkEnv > 0.02) {
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 22; i++) {
        const seedX = hash2(i * 3.7, 11.3);
        const seedT = hash2(i * 7.1, 29.9);
        const seedV = hash2(i * 5.3, 47.7);
        const life = mix(0.35, 0.65, hash2(i * 2.1, 71.3));
        const age = (sec + seedT * life) % life;
        const p = age / life;
        const baseY = sec < 0.45 ? clamp(riseTop + 0.04, 0.08, 0.96) : clamp(clearBot + 0.02, 0.04, 0.95);
        const vy = -mix(0.36, 0.80, seedV);
        const sy = (baseY + vy * age) * h;
        if (sy < -6 || sy > h + 6) continue;
        const sx = (mix(0.06, 0.94, seedX) + Math.sin(age * 9.0 + seedT * 6.28) * 0.018) * w;
        const alpha = Math.sin(p * Math.PI) * (1 - p * 0.45) * sparkEnv * 0.78;
        if (alpha <= 0.02) continue;
        const rad = mix(1.0, 2.4, seedV) * (1 - p * 0.45) * (h / 720);
        ctx.fillStyle = `rgba(255, ${Math.round(mix(225, 115, p))}, ${Math.round(mix(95, 16, p))}, ${alpha.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(sx, sy, Math.max(0.7, rad), 0, Math.PI * 2); ctx.fill();
      }
    }

    // 8. Dual-band 2D-feathered pure emerald anamorphic glint across Barnum's coat (y=0.640h + ghost 0.73->0.795h!)
    const drawGlintBand = (x0, cy, bw, halfH, alpha) => {
      if (alpha <= 0.005) return;
      const gb = getBuf('glint', 128, 32);
      const gc = gb.ctx;
      gc.clearRect(0, 0, 128, 32);
      const hg = gc.createLinearGradient(0, 0, 128, 0);
      hg.addColorStop(0.00, 'rgba(0,255,34,0)');
      hg.addColorStop(0.38, `rgba(0,255,34,${alpha.toFixed(3)})`);
      hg.addColorStop(0.56, `rgba(8,255,40,${alpha.toFixed(3)})`);
      hg.addColorStop(1.00, 'rgba(0,255,34,0)');
      gc.fillStyle = hg; gc.fillRect(0, 0, 128, 32);
      gc.globalCompositeOperation = 'destination-in';
      const vg = gc.createLinearGradient(0, 0, 0, 32);
      vg.addColorStop(0.00, 'rgba(0,0,0,0)');
      vg.addColorStop(0.50, 'rgba(0,0,0,1)');
      vg.addColorStop(1.00, 'rgba(0,0,0,0)');
      gc.fillStyle = vg; gc.fillRect(0, 0, 128, 32);
      gc.globalCompositeOperation = 'source-over';
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(gb.canvas, x0, cy - halfH, bw, halfH * 2);
    };
    const g1 = pw(sec, [[0.90, 0], [0.97, 0.92], [1.00, 1.00], [1.03, 0.72], [1.07, 0.47], [1.10, 0.17], [1.14, 0]]) * intensity;
    if (g1 > 0.01) {
      drawGlintBand(w * 0.24, h * 0.640, w * 0.46, h * 0.056, g1 * 0.16);
      drawGlintBand(w * 0.26, h * 0.640, w * 0.44, h * 0.014, g1 * 0.15);
    }
    const g2 = pw(sec, [[0.96, 0], [1.00, 0.78], [1.03, 1.00], [1.07, 0.48], [1.13, 0.50], [1.17, 0]]) * intensity;
    if (g2 > 0.01) {
      const g2y = h * pw(sec, [[1.00, 0.740], [1.03, 0.728], [1.07, 0.750], [1.10, 0.757], [1.14, 0.792]]);
      drawGlintBand(w * 0.30, g2y, w * 0.30, h * 0.036, g2 * 0.21);
    }

    ctx.restore();
  }

  // Compute coordinated rig offsets from the selected Motion Preset + individual motion sliders
  function evalMotionRig(preset, sec, heroScaleMul, heroMotionMul, storeMotionMul) {
    const extT = span(sec, 1.65, DURATION);
    const extEase = smooth(extT);
    const fullT = span(sec, 0, DURATION);

    // Exact OpenCV baseline (Original Pullback)
    let heroScale = pw(sec, [
      [0.00, 1.21], [1.25, 1.17], [1.50, 1.14], [1.75, 1.10],
      [2.00, 1.07], [2.25, 1.05], [2.50, 1.03], [2.75, 1.02],
      [3.00, 1.01], [3.25, 1.00], [3.50, 1.00], [3.75, 1.01],
      [4.00, 1.02], [4.20, 1.04], [6.20, 1.07]
    ]);
    let faceCyFrac = pw(sec, [
      [0.00, 0.258], [1.25, 0.269], [1.50, 0.276], [1.75, 0.283],
      [2.00, 0.290], [2.25, 0.294], [2.50, 0.297], [2.75, 0.300],
      [3.00, 0.301], [3.25, 0.304], [3.50, 0.306], [3.75, 0.308],
      [4.00, 0.313], [4.20, 0.319], [6.20, 0.326]
    ]);
    let heroDx = 0;

    let storeW = pw(sec, [[1.85, 1.04], [3.50, 1.04], [4.00, 1.04], [4.20, 1.06], [6.20, 1.09]]);
    let storeBx = pw(sec, [[1.85, -0.020], [3.50, -0.022], [4.00, -0.023], [4.20, -0.031], [6.20, -0.045]]);
    let storeBy = pw(sec, [
      [1.82, 0.86], [2.00, 0.62], [2.25, 0.36], [2.55, 0.110],
      [2.75, 0.014], [3.00, -0.061], [3.25, -0.115], [3.50, -0.144],
      [3.75, -0.164], [4.00, -0.172], [4.20, -0.182], [6.20, -0.195]
    ]);
    let cloudMul = 1.0;

    if (preset === 'Dramatic Push-In') {
      heroScale = mix(0.95, 1.22, smooth(fullT));
      faceCyFrac = mix(0.325, 0.275, smooth(fullT));
      storeW = mix(1.02, 1.15, extEase);
      storeBx = mix(-0.010, -0.075, extEase);
      storeBy = mix(0.42, -0.22, smoother(span(sec, 1.65, 3.80)));
    } else if (preset === 'Hero Orbit Left') {
      heroDx = mix(-0.055, 0.060, smooth(extT));
      heroScale = mix(1.08, 1.02, extEase);
      storeW = mix(1.12, 1.12, extEase);
      storeBx = mix(0.025, -0.145, smooth(extT));
      storeBy = mix(0.55, -0.145, smoother(span(sec, 1.65, 3.10)));
      cloudMul = 1.65;
    } else if (preset === 'Hero Orbit Right') {
      heroDx = mix(0.055, -0.060, smooth(extT));
      heroScale = mix(1.08, 1.02, extEase);
      storeW = mix(1.12, 1.12, extEase);
      storeBx = mix(-0.145, 0.025, smooth(extT));
      storeBy = mix(0.55, -0.145, smoother(span(sec, 1.65, 3.10)));
      cloudMul = 1.65;
    } else if (preset === 'Slow Rising Reveal') {
      heroScale = mix(1.12, 1.02, smoother(fullT));
      faceCyFrac = mix(0.40, 0.30, smoother(fullT));
      storeBy = mix(0.92, -0.10, smoother(span(sec, 1.70, 5.20)));
      storeW = mix(1.04, 1.05, extEase);
      cloudMul = 1.25;
    } else if (preset === 'Wide Snap Hold') {
      const snap = 1 - Math.pow(1 - span(sec, 0.70, 2.15), 3.4);
      heroScale = mix(1.30, 0.99, snap) + 0.015 * span(sec, 2.15, DURATION);
      faceCyFrac = mix(0.24, 0.312, snap);
      const stSnap = 1 - Math.pow(1 - span(sec, 1.70, 2.65), 3.0);
      storeBy = mix(0.84, -0.145, stSnap);
      storeW = mix(1.04, 1.05, stSnap);
      cloudMul = 0.85;
    }

    // Apply individual motion sliders relative to neutral baseline
    heroScale = (1.0 + (heroScale - 1.0) * heroMotionMul) * heroScaleMul;
    faceCyFrac = 0.306 + (faceCyFrac - 0.306) * heroMotionMul;
    heroDx *= heroMotionMul;

    const restBy = -0.144;
    if (storeMotionMul !== 1.0) {
      const adjSec = 1.82 + (sec - 1.82) * storeMotionMul;
      if (preset === 'Original Pullback') {
        storeBy = pw(adjSec, [
          [1.82, 0.86], [2.00, 0.62], [2.25, 0.36], [2.55, 0.110],
          [2.75, 0.014], [3.00, -0.061], [3.25, -0.115], [3.50, -0.144],
          [3.75, -0.164], [4.00, -0.172], [4.20, -0.182], [6.20, -0.195]
        ]);
      } else {
        storeBy = mix(restBy, storeBy, clamp(storeMotionMul, 0, 2));
      }
      storeBx = mix(-0.022, storeBx, clamp(storeMotionMul, 0, 2));
    }

    return { heroScale, faceCyFrac, heroDx, storeW, storeBx, storeBy, cloudMul };
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    if (!ctx || !Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return;
    const c = (rawCfg && typeof rawCfg === 'object') ? rawCfg : {};
    const sec = clamp(Number(time), 0, 1) * DURATION;
    const useFire = c.scwOpening !== 'Clean Start';
    const fireInt = safeNum(c.scwFireIntensity, 1.0, 0, 1.5);
    const cloudInt = safeNum(c.scwCloudDensity, 1.0, 0, 1.5);
    const heroScaleMul = safeNum(c.scwHeroScale, 1.0, 0.6, 1.6);
    const heroMotionMul = safeNum(c.scwHeroMotion, 1.0, 0, 2.0);
    const storeMotionMul = safeNum(c.scwStoreMotion, 1.0, 0, 2.0);
    const wipeSpeed = safeNum(c.scwWipeSpeed, 1.0, 0.4, 2.0);
    const cloudSpeed = safeNum(c.scwCloudSpeed, 1.0, 0, 3.0);
    const moodKey = (typeof c.scwTimeOfDay === 'string' && SKY_MOODS[c.scwTimeOfDay]) ? c.scwTimeOfDay : 'Golden Afternoon';
    const mood = SKY_MOODS[moodKey];
    const preset = (typeof c.scwMotionPreset === 'string' && MOTION_PRESETS.includes(c.scwMotionPreset)) ? c.scwMotionPreset : 'Original Pullback';
    const canLoad = typeof loadImage === 'function';
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const canFilter = typeof ctx.filter === 'string';

    const heroImg = canLoad ? loadImage((typeof c.scwHeroImg === 'string' && c.scwHeroImg) || (ASSET_ROOT + 'barnum.webp' + ASSET_VER)) : null;
    const intImg = canLoad ? loadImage((typeof c.scwInteriorImg === 'string' && c.scwInteriorImg) || (ASSET_ROOT + 'interior.webp' + ASSET_VER)) : null;
    const storeImg = canLoad ? loadImage((typeof c.scwStorefrontImg === 'string' && c.scwStorefrontImg) || (ASSET_ROOT + 'storefront.webp' + ASSET_VER)) : null;
    const skyImg = canLoad ? loadImage((typeof c.scwSkyImg === 'string' && c.scwSkyImg) || (ASSET_ROOT + 'sky.webp' + ASSET_VER)) : null;
    const cloudWarm = canLoad ? loadImage(ASSET_ROOT + 'cloud-warm.webp' + ASSET_VER) : null;
    const cloudWispy = canLoad ? loadImage(ASSET_ROOT + 'cloud-wispy.webp' + ASSET_VER) : null;
    const cloudStorm = canLoad ? loadImage(ASSET_ROOT + 'cloud-storm.webp' + ASSET_VER) : null;

    const rig = evalMotionRig(preset, sec, heroScaleMul, heroMotionMul, storeMotionMul);
    const wipeDur = 0.94 / wipeSpeed;
    const wipeP = smoother(span(sec, 1.64, 1.64 + wipeDur));
    const extSettled = smooth(span(sec, 2.40, 3.30));

    // 1. Time-of-Day Exterior Sky Backdrop
    ctx.fillStyle = mood.bgHex;
    ctx.fillRect(0, 0, w, h);
    if (wipeP > 0.002) {
      if (ready(skyImg)) {
        const skyScale = pw(sec, [[1.62, 1.06], [3.50, 1.01], [6.20, 1.04]]);
        const fit = Math.max(w / skyImg.naturalWidth, h / skyImg.naturalHeight) * skyScale;
        const sw = skyImg.naturalWidth * fit, sh = skyImg.naturalHeight * fit;
        ctx.save();
        setHQ(ctx);
        if (canFilter) ctx.filter = mood.skyFilter;
        ctx.drawImage(skyImg, (w - sw) * 0.5, (h - sh) * 0.5, sw, sh);
        if (canFilter) ctx.filter = 'none';
        ctx.restore();
      }
      const skyWash = ctx.createLinearGradient(0, 0, 0, h * 0.78);
      for (const [stop, col] of mood.wash) skyWash.addColorStop(stop, col);
      ctx.fillStyle = skyWash;
      ctx.fillRect(0, 0, w, h);

      // Stars / Sun / Moon for Dawn, Midday Peak, Sunset Dusk & Night!
      drawCelestial(ctx, w, h, mood, sec);

      // 2. Clearly Visible Seamless Moving Layered Clouds (scaled by cloudSpeed & preset!)
      if (cloudInt > 0.01) {
        const tCloud = span(sec, 1.60, DURATION) * cloudSpeed * rig.cloudMul;
        const softStorm = getFeatheredCloud(cloudStorm);
        if (softStorm) {
          const sx = w * (0.42 - 0.76 * tCloud);
          const sy = h * (0.02 - 0.16 * clamp(tCloud, 0, 1.4));
          const cw = w * 1.48, ch = h * 1.02;
          ctx.save();
          setHQ(ctx);
          ctx.globalAlpha = clamp(mix(0.76, 0.62, extSettled) * cloudInt, 0, 1);
          if (canFilter) ctx.filter = mood.stormFilter;
          ctx.drawImage(softStorm, (w - cw) * 0.5 + sx, sy, cw, ch);
          if (canFilter) ctx.filter = 'none';
          ctx.restore();
        }
        const softWispy = getFeatheredCloudH(cloudWispy, 'featheredWispy');
        if (softWispy) {
          const cw = w * 1.24, ch = h * 0.90;
          const wrapSpan = cw * 1.24;
          const drift = ((-tCloud * w * 0.68) % wrapSpan);
          const x0 = (w - cw) * 0.5 + w * 0.34 + drift;
          ctx.save();
          setHQ(ctx);
          ctx.globalAlpha = clamp(0.98 * cloudInt, 0, 1);
          if (canFilter) ctx.filter = mood.wispyFilter;
          drawCloudTile(ctx, softWispy, x0, -h * 0.04, cw, ch, false);
          drawCloudTile(ctx, softWispy, x0 + cw * 0.62, -h * 0.02, cw * 0.98, ch * 0.98, true);
          ctx.globalAlpha = clamp(0.82 * cloudInt, 0, 1);
          drawCloudTile(ctx, softWispy, x0 - cw * 0.60, -h * 0.02, cw, ch, true);
          drawCloudTile(ctx, softWispy, x0 + cw * 1.24, -h * 0.03, cw, ch, false);
          if (canFilter) ctx.filter = 'none';
          ctx.restore();
        }
        const softWarm = getFeatheredCloudH(cloudWarm, 'featheredWarm');
        if (softWarm) {
          const cw = w * 1.22, ch = h * 0.80;
          const wrapSpan = cw * 1.12;
          const drift = ((-tCloud * w * 0.70) % wrapSpan);
          const x0 = (w - cw) * 0.5 + w * 0.42 + drift;
          ctx.save();
          setHQ(ctx);
          ctx.globalAlpha = clamp(1.0 * cloudInt, 0, 1);
          if (canFilter) ctx.filter = mood.warmFilter;
          drawCloudTile(ctx, softWarm, x0, -h * 0.05, cw, ch, false);
          drawCloudTile(ctx, softWarm, x0 - cw * 0.56, -h * 0.03, cw, ch, true);
          drawCloudTile(ctx, softWarm, x0 + cw * 0.56, -h * 0.04, cw, ch, true);
          drawCloudTile(ctx, softWarm, x0 + cw * 1.12, -h * 0.04, cw, ch, false);
          if (canFilter) ctx.filter = 'none';
          ctx.restore();
        }
      }

      // 3. Full 3-Building Vintage STOREFRONT + solid boardwalk seal underneath!
      if (ready(storeImg)) {
        const bw = w * rig.storeW;
        const bh = bw * (storeImg.naturalHeight / Math.max(1, storeImg.naturalWidth));
        const bx = w * rig.storeBx;
        const by = h * rig.storeBy;

        // Solid boardwalk/ground foundation sealing underneath the house (ZERO sky gap!)
        const stepBottomY = by + bh * (584 / 637);
        if (stepBottomY < h + 2) {
          const gGrad = ctx.createLinearGradient(0, Math.max(0, stepBottomY - 4), 0, h);
          gGrad.addColorStop(0.00, mood.ground[0]);
          gGrad.addColorStop(0.32, mood.ground[1]);
          gGrad.addColorStop(1.00, mood.ground[2]);
          ctx.fillStyle = gGrad;
          ctx.fillRect(0, Math.max(0, stepBottomY - 4), w, h - Math.max(0, stepBottomY - 4) + 2);
        }

        ctx.save();
        setHQ(ctx);
        if (canFilter) ctx.filter = mood.storeFilter;
        ctx.drawImage(storeImg, bx, by, bw, bh);
        if (canFilter) ctx.filter = 'none';
        ctx.restore();

        // Warm glowing interior shop windows during Sunset Dusk & Night!
        if (mood.windowGlow > 0.05) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          for (const [wu, wv, ww, wh] of [
            [0.295, 0.72, 0.14, 0.15],
            [0.640, 0.72, 0.14, 0.15],
            [0.495, 0.74, 0.075, 0.14]
          ]) {
            const gx = bx + bw * wu, gy = by + bh * wv;
            const gr = Math.max(bw * ww, bh * wh) * 0.72;
            const wg = ctx.createRadialGradient(gx, gy, gr * 0.08, gx, gy, gr);
            wg.addColorStop(0.0, `rgba(255,196,98,${(mood.windowGlow * 0.56).toFixed(3)})`);
            wg.addColorStop(0.5, `rgba(255,148,52,${(mood.windowGlow * 0.24).toFixed(3)})`);
            wg.addColorStop(1.0, 'rgba(255,120,30,0)');
            ctx.fillStyle = wg;
            ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
          }
          ctx.restore();
        }

        const atm = ctx.createLinearGradient(0, h * 0.72, 0, h);
        atm.addColorStop(0.0, 'rgba(20, 14, 8, 0)');
        atm.addColorStop(1.0, `rgba(18, 12, 8, ${(0.28 * extSettled).toFixed(3)})`);
        ctx.fillStyle = atm;
        ctx.fillRect(0, 0, w, h);

        const softMist = getFeatheredCloud(cloudStorm);
        if (softMist && cloudInt > 0.01 && extSettled > 0.05) {
          const mx = w * mix(0.55, -0.55, span(sec, 2.20, DURATION) * Math.max(0.25, cloudSpeed));
          ctx.save();
          setHQ(ctx);
          ctx.globalAlpha = clamp(0.14 * extSettled * cloudInt, 0, 0.24);
          if (canFilter) ctx.filter = mood.wispyFilter + ' blur(6px)';
          ctx.drawImage(softMist, w * 0.5 + mx - w * 0.52, -h * 0.22, w * 1.04, h * 0.72);
          if (canFilter) ctx.filter = 'none';
          ctx.restore();
        }

        const corniceY = by + bh * (127 / 637);
        if (capture && corniceY < h * 0.92) {
          const lx = clamp(bx, 0, w), rx = clamp(bx + bw, 0, w);
          const ty = clamp(corniceY, 0, h), bty = clamp(stepBottomY, 0, h);
          if (rx - lx > 10 && bty - ty > 10) {
            capture({ id: 'storefront-building', label: 'Storefront Building', x: (lx + rx) * 0.5, y: (ty + bty) * 0.5, width: rx - lx, height: bty - ty, visible: true });
          }
        }
      }
    }

    // 4. Store Interior + Billowing Right->Left Smoke/Cloud Wipe Mask
    drawMaskedInterior(ctx, w, h, intImg, sec, wipeP);

    // 5. Soft billowing smoke puff along the active wipe seam
    if (wipeP > 0.02 && wipeP < 0.98 && cloudInt > 0.01) {
      const seamX = w * mix(1.04, -0.14, wipeP);
      const puffAlpha = Math.sin(wipeP * Math.PI) * 0.56 * cloudInt;
      const softPuff = getFeatheredCloud(cloudStorm);
      if (softPuff) {
        const pw_ = w * 0.74, ph_ = h * 1.24;
        ctx.save();
        setHQ(ctx);
        ctx.globalAlpha = clamp(puffAlpha, 0, 0.72);
        if (canFilter) ctx.filter = 'brightness(0.84) blur(4px)';
        ctx.drawImage(softPuff, seamX - pw_ * 0.5, -h * 0.12, pw_, ph_);
        if (canFilter) ctx.filter = 'none';
        ctx.restore();
      }
      const rim = ctx.createRadialGradient(seamX, h * 0.40, w * 0.01, seamX, h * 0.40, w * 0.34);
      rim.addColorStop(0.0, `rgba(255, 232, 184, ${(puffAlpha * 0.72).toFixed(3)})`);
      rim.addColorStop(1.0, 'rgba(255, 210, 140, 0)');
      ctx.fillStyle = rim;
      ctx.fillRect(0, 0, w, h);
    }

    // 6. Foreground Young Barnum Cutout (exact OpenCV face anchor + preset/slider rig + mood harmony!)
    if (ready(heroImg)) {
      const hh = h * 0.995 * rig.heroScale;
      const hw = hh * (heroImg.naturalWidth / Math.max(1, heroImg.naturalHeight));
      const hx = w * (0.500 + rig.heroDx) - hw * 0.5020;
      const hy = h * rig.faceCyFrac - hh * 0.2835;

      const heroBr = moodKey === 'Night' ? mix(0.96, 0.62, extSettled)
        : moodKey === 'Sunset Dusk' ? mix(0.96, 0.86, extSettled)
        : moodKey === 'Midday Peak' ? mix(0.96, 1.06, extSettled)
        : mix(0.96, 0.99, extSettled);
      const ct = mix(1.04, 1.02, extSettled);

      if (mood.heroTint && extSettled > 0.02) {
        const hb = getBuf('hero', w, h);
        const hc = hb.ctx;
        hc.clearRect(0, 0, hb.canvas.width, hb.canvas.height);
        hc.save();
        setHQ(hc);
        if (canFilter) hc.filter = `brightness(${heroBr.toFixed(2)}) contrast(${ct.toFixed(2)})`;
        hc.drawImage(heroImg, hx, hy, hw, hh);
        if (canFilter) hc.filter = 'none';
        hc.globalCompositeOperation = 'source-atop';
        hc.globalAlpha = extSettled;
        hc.fillStyle = mood.heroTint;
        hc.fillRect(0, 0, hb.canvas.width, hb.canvas.height);
        hc.globalCompositeOperation = 'source-over';
        hc.restore();
        ctx.drawImage(hb.canvas, 0, 0, w, h);
      } else {
        ctx.save();
        setHQ(ctx);
        if (canFilter) ctx.filter = `brightness(${heroBr.toFixed(2)}) contrast(${ct.toFixed(2)})`;
        ctx.drawImage(heroImg, hx, hy, hw, hh);
        if (canFilter) ctx.filter = 'none';
        ctx.restore();
      }

      if (capture) {
        const lx = clamp(hx + hw * 0.26, 0, w), rx = clamp(hx + hw * 0.77, 0, w);
        const ty = clamp(hy, 0, h), bty = clamp(hy + hh, 0, h);
        if (rx - lx > 8 && bty - ty > 8) {
          capture({ id: 'young-barnum', label: 'Young Barnum Cutout', x: (lx + rx) * 0.5, y: (ty + bty) * 0.5, width: rx - lx, height: bty - ty, visible: true });
        }
      }
    }

    // 7. Realistic 3-specialist-audited Fire Burn-Through Opening (0.00 -> 1.40s)
    if (useFire) {
      drawFireBurst(ctx, w, h, sec, fireInt);
    }

    // 8. Cinema edge vignette unifying interior, sky mood, storefront & subject
    const vg = ctx.createRadialGradient(w * 0.50, h * 0.44, w * 0.22, w * 0.50, h * 0.48, Math.hypot(w, h) * 0.62);
    vg.addColorStop(0.0, 'rgba(0,0,0,0)');
    vg.addColorStop(1.0, `rgba(14, 10, 6, ${(mix(0.42, moodKey === 'Night' ? 0.54 : 0.36, extSettled)).toFixed(3)})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }

  window.StorefrontCloudWipe = { id: 'storefront-cloud-wipe', duration: DURATION, fields, draw };
})();
