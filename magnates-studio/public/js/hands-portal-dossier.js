(() => {
  const ASSET_ROOT = '/assets/hands-portal-dossier/';
  const DURATION = 18.2; // Maps directly to 2:42.40 (162.40s) -> 3:00.60 (180.60s)
  const clamp = (n, lo = 0, hi = 1) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t), 3);
  const safeColor = (v, fb) => (typeof v === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim())) ? v.trim() : fb;
  const pw = (t, pts, col = 1) => {
    if (t <= pts[0][0]) return pts[0][col];
    for (let i = 1; i < pts.length; i++) {
      if (t <= pts[i][0]) {
        const u = smooth(span(t, pts[i - 1][0], pts[i][0]));
        return mix(pts[i - 1][col], pts[i][col], u);
      }
    }
    return pts[pts.length - 1][col];
  };
  const pwLin = (t, pts, col = 1) => {
    if (t <= pts[0][0]) return pts[0][col];
    for (let i = 1; i < pts.length; i++) {
      if (t <= pts[i][0]) {
        return mix(pts[i - 1][col], pts[i][col], span(t, pts[i - 1][0], pts[i][0]));
      }
    }
    return pts[pts.length - 1][col];
  };

  // Minimal, 60-30-10 inspector fields (15 clean controls)
  const fields = [
    ['hpdCardPhoto', 'Replace card photo', 'image', null, null, ''],
    ['hpdHandsImg', 'Replace hands cutout', 'image', null, null, ''],
    ['hpdFarmerImg', 'Replace farmer cutout', 'image', null, null, ''],
    ['hpdGraveyardImg', 'Replace graveyard scene', 'image', null, null, ''],
    ['hpdSkyImg', 'Replace sky backdrop', 'image', null, null, ''],
    ['hpdBoardTitle', 'Board title', "PHINEAS' FATHER"],
    ['hpdBoardSub', 'Board subtitle', 'OCCUPATIONS'],
    ['hpdOcc1', 'Occupation 1', 'TAILORING'],
    ['hpdOcc2', 'Occupation 2', 'FARMING'],
    ['hpdOcc3', 'Occupation 3', 'RUNNING STABLES'],
    ['hpdOcc4', 'Occupation 4', 'RUNNING TAVERN'],
    ['hpdOcc5', 'Occupation 5', 'WAGON DRIVER'],
    ['hpdRedXOn', 'Red X strike', ['On', 'Off']],
    ['hpdRedXColor', 'Red X color', '#cd2323'],
    ['hpdInkBlotOn', 'Ink-blot transition', ['On', 'Off']]
  ];

  const ready = im => !!(im && im.complete && im.naturalWidth > 0 && im.naturalHeight > 0);
  const texCache = {};

  function getBuf(key, rw, rh) {
    const iw = Math.max(1, Math.round(rw));
    const ih = Math.max(1, Math.round(rh));
    let entry = texCache[key];
    if (!entry || entry.canvas.width !== iw || entry.canvas.height !== ih) {
      const c = document.createElement('canvas');
      c.width = iw; c.height = ih;
      entry = { canvas: c, ctx: c.getContext('2d') };
      texCache[key] = entry;
    }
    return entry;
  }

  // Deterministic pseudo-noise for deckled parchment edges, paper mottling, ink blots & acrylic X
  const hash1 = n => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  };
  const hash2 = (x, y) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return s - Math.floor(s);
  };
  const vnoise = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    return mix(mix(hash2(ix, iy), hash2(ix + 1, iy), ux), mix(hash2(ix, iy + 1), hash2(ix + 1, iy + 1), ux), uy);
  };
  const fbm = (x, y) => (
    0.52 * vnoise(x, y) +
    0.27 * vnoise(x * 2.03 + 11.3, y * 2.01 + 7.1) +
    0.14 * vnoise(x * 4.11 + 23.7, y * 4.07 + 19.4) +
    0.07 * vnoise(x * 8.23 + 3.9, y * 8.17 + 41.2)
  );

  // ---- MEASURED ACT 1 KEYFRAMES (162.40s -> 168.00s, t = 0.00 -> 5.60s) ----
  // [t, scale, cx, cy, rotDeg]
  const HANDS_KEYS = [
    [0.00, 1.240, 0.500, 0.495, -0.34],
    [0.20, 1.090, 0.501, 0.497, +0.12],
    [0.40, 1.006, 0.502, 0.500, +0.12],
    [0.60, 0.958, 0.500, 0.501, +0.85],
    [0.80, 0.926, 0.502, 0.500, +1.35],
    [1.10, 0.894, 0.503, 0.499, +1.80],
    [1.40, 0.890, 0.502, 0.502, +1.65],
    [1.60, 0.886, 0.501, 0.502, +1.45],
    [1.80, 0.886, 0.501, 0.502, +1.45],
    [2.00, 0.882, 0.501, 0.501, +1.45],
    [2.40, 0.886, 0.501, 0.503, +1.25],
    [2.80, 0.892, 0.501, 0.505, +1.30],
    [3.20, 0.920, 0.502, 0.512, +1.25],
    [3.60, 0.966, 0.502, 0.518, +1.20],
    [3.80, 1.014, 0.502, 0.524, +1.25],
    [4.00, 1.070, 0.502, 0.527, +1.25],
    [4.20, 1.140, 0.502, 0.530, +1.10],
    [4.40, 1.250, 0.501, 0.532, +0.85],
    [4.60, 1.520, 0.499, 0.534, +0.40],
    [4.80, 1.820, 0.498, 0.556, -0.50],
    [5.00, 2.320, 0.498, 0.538, -1.00],
    [5.25, 3.150, 0.500, 0.540, -0.80],
    [5.60, 3.650, 0.502, 0.540, -0.40]
  ];

  // [t, scale, cx, cy, rotDeg, sharpMix, extraBlurPx, exposure]
  const BG_KEYS = [
    [0.00, 1.050, 0.495, 0.505, +0.00, 0.00, 6.0, 1.35],
    [0.30, 1.008, 0.500, 0.504, +0.10, 0.00, 1.5, 1.03],
    [0.40, 0.999, 0.501, 0.500, -0.01, 0.00, 0.0, 1.00],
    [0.60, 0.991, 0.502, 0.497, -0.09, 0.16, 0.0, 1.00],
    [0.80, 0.984, 0.502, 0.496, -0.01, 0.27, 0.0, 1.00],
    [1.10, 0.980, 0.502, 0.495, +0.08, 0.30, 0.0, 1.00],
    [1.40, 0.980, 0.502, 0.495, +0.08, 0.29, 0.0, 1.00],
    [1.50, 0.974, 0.500, 0.500, +0.25, 0.15, 1.0, 0.95],
    [1.60, 0.967, 0.498, 0.505, +0.50, 0.00, 3.0, 0.74],
    [1.70, 0.968, 0.498, 0.505, +0.50, 0.00, 4.0, 0.04], // dramatic black shutter blink
    [1.80, 0.968, 0.498, 0.506, +0.50, 0.00, 3.0, 0.74],
    [1.90, 0.980, 0.501, 0.501, +0.20, 0.12, 1.0, 0.95],
    [2.00, 0.992, 0.503, 0.497, +0.00, 0.24, 0.0, 1.00],
    [2.40, 1.002, 0.503, 0.500, -0.17, 0.22, 0.0, 1.00],
    [2.60, 1.006, 0.503, 0.500, -0.29, 0.22, 0.0, 1.00],
    [3.00, 1.019, 0.504, 0.500, -1.03, 0.18, 0.0, 1.00],
    [3.40, 1.037, 0.506, 0.500, -1.73, 0.16, 0.0, 1.00],
    [3.60, 1.050, 0.507, 0.501, -2.03, 0.15, 0.0, 1.00],
    [3.80, 1.066, 0.507, 0.502, -2.24, 0.13, 0.0, 1.00],
    [4.00, 1.074, 0.504, 0.503, -2.24, 0.14, 0.0, 1.00],
    [4.20, 1.098, 0.504, 0.505, -2.24, 0.11, 0.0, 1.00],
    [4.40, 1.124, 0.506, 0.505, -2.56, 0.11, 0.0, 1.00],
    [4.60, 1.155, 0.502, 0.505, -1.68, 0.14, 0.0, 1.00],
    [4.80, 1.213, 0.502, 0.483, -2.38, 0.06, 0.0, 1.00]
  ];

  // Inner photo card transform (gentle zoom decoupled from hands zoom-through!)
  // [t, scale, cx, cy, rotDeg, sepiaMix, stormSkyMix, brightness]
  const PORTAL_FARMER_KEYS = [
    [0.00, 0.603, 0.495, 0.469, -1.30, 0.85, 0.00, 0.98],
    [0.20, 0.565, 0.494, 0.474, -1.26, 0.92, 0.00, 0.82],
    [0.40, 0.543, 0.495, 0.476, -0.80, 0.96, 0.00, 0.80],
    [1.10, 0.540, 0.495, 0.479, -0.20, 0.96, 0.00, 0.79],
    [2.00, 0.540, 0.496, 0.473, +0.03, 0.96, 0.00, 0.76],
    [2.80, 0.537, 0.496, 0.471, -0.18, 0.96, 0.00, 0.76],
    [3.60, 0.551, 0.497, 0.481, +0.18, 0.94, 0.00, 0.76],
    [4.00, 0.582, 0.499, 0.487, +0.50, 0.88, 0.02, 0.72],
    [4.40, 0.637, 0.499, 0.492, +0.62, 0.68, 0.14, 0.80],
    [4.60, 0.659, 0.500, 0.492, +0.80, 0.52, 0.28, 0.86],
    [4.80, 0.714, 0.502, 0.492, +0.80, 0.40, 0.44, 0.94],
    [5.00, 0.764, 0.502, 0.491, +0.80, 0.28, 0.60, 0.96],
    [5.20, 0.819, 0.502, 0.489, +0.69, 0.18, 0.72, 0.98],
    [5.40, 0.877, 0.502, 0.488, +0.27, 0.10, 0.84, 0.99],
    [5.60, 0.932, 0.507, 0.487,  0.00, 0.04, 0.94, 1.00],
    [6.00, 1.040, 0.505, 0.486,  0.00, 0.00, 1.00, 1.00]
  ];

  // Unified Act 2 + Act 3 Farmer Motion (asset width = scale * W, center x = xc * W, bottom = yb * H)
  // [t, xc, yb, scaleRelW]
  const FARMER_WORLD_KEYS = [
    [5.60, 0.5075, 0.9787, 0.932],
    [6.10, 0.5041, 1.0477, 1.066],
    [6.60, 0.5019, 1.1019, 1.170],
    [7.10, 0.5008, 1.1530, 1.258],
    [7.30, 0.4973, 1.1677, 1.286], // left-pan begins
    [7.40, 0.4946, 1.1765, 1.304],
    [7.60, 0.4854, 1.1942, 1.340],
    [7.80, 0.4689, 1.2090, 1.374],
    [8.00, 0.4423, 1.2342, 1.430],
    [8.10, 0.4235, 1.2476, 1.464],
    [8.30, 0.3771, 1.2906, 1.562],
    [8.60, 0.3051, 1.3458, 1.698],
    [8.90, 0.2549, 1.3874, 1.798],
    [9.10, 0.2358, 1.4038, 1.838],
    [9.60, 0.2166, 1.4274, 1.888],
    [10.10, 0.2043, 1.4379, 1.914],
    [10.60, 0.1950, 1.4460, 1.932],
    [11.10, 0.1884, 1.4571, 1.956],
    [11.60, 0.1829, 1.4623, 1.967],
    [12.10, 0.1776, 1.4617, 1.970],
    [12.60, 0.1739, 1.4726, 1.990],
    [13.10, 0.1704, 1.4719, 1.990],
    [13.60, 0.1670, 1.4850, 2.015],
    [14.60, 0.1640, 1.4950, 2.040],
    [14.90, 0.1660, 1.5050, 2.048],
    [15.40, 0.1920, 1.5150, 2.040],
    [15.80, 0.2390, 1.5550, 2.070],
    [16.00, 0.2810, 1.6220, 2.150],
    [16.20, 0.3245, 1.6920, 2.230],
    [16.40, 0.3610, 1.7550, 2.310],
    [16.60, 0.3890, 1.8000, 2.350],
    [16.80, 0.4110, 1.8380, 2.390],
    [17.00, 0.4290, 1.8680, 2.430],
    [17.20, 0.4440, 1.8940, 2.470],
    [17.40, 0.4570, 1.9180, 2.510],
    [17.60, 0.4685, 1.9270, 2.510],
    [17.80, 0.4780, 1.9300, 2.510],
    [18.00, 0.4860, 1.9320, 2.510],
    [18.20, 0.4930, 1.9240, 2.470]
  ];

  // [t, scaleRelW, cx, cy]
  const SKY_KEYS = [
    [5.60, 1.000, 0.503, 0.519],
    [6.10, 1.025, 0.512, 0.496],
    [6.60, 1.050, 0.522, 0.478],
    [7.10, 1.100, 0.537, 0.470],
    [7.60, 1.125, 0.540, 0.450],
    [8.10, 1.150, 0.543, 0.427],
    [9.10, 1.180, 0.545, 0.395],
    [11.60, 1.220, 0.512, 0.367],
    [13.10, 1.240, 0.498, 0.356],
    [16.00, 1.290, 0.545, 0.340],
    [18.20, 1.335, 0.590, 0.328]
  ];

  // Parchment board slide-in (7.27->14.80s, level text baselines!) + downward drop-exit (14.80->16.90s)
  // [t, xR, yT, relScale, tiltDeg]
  const BOARD_KEYS = [
    [7.27, 0.500, 0.292, 0.74, 0.0],
    [7.33, 0.564, 0.290, 0.75, 0.0],
    [7.47, 0.620, 0.288, 0.76, 0.0],
    [7.60, 0.718, 0.285, 0.76, 0.0],
    [7.80, 0.858, 0.262, 0.82, 0.0],
    [8.00, 0.956, 0.244, 0.85, 0.0],
    [8.20, 0.993, 0.232, 0.87, 0.0],
    [8.60, 0.999, 0.214, 0.93, 0.0],
    [9.10, 0.999, 0.196, 0.97, 0.0],
    [9.60, 0.999, 0.189, 0.99, 0.0],
    [11.60, 0.995, 0.180, 1.00, 0.0],
    [13.10, 0.995, 0.185, 1.01, 0.0],
    [14.80, 0.996, 0.190, 1.01, 0.4],
    [15.10, 1.004, 0.192, 1.01, 0.4],
    [15.40, 1.023, 0.198, 1.01, 0.2],
    [15.60, 1.043, 0.208, 1.02, 0.0],
    [15.80, 1.080, 0.220, 1.03, -0.3],
    [16.00, 1.150, 0.272, 1.07, -0.8],
    [16.20, 1.225, 0.350, 1.12, -1.0],
    [16.40, 1.245, 0.460, 1.16, -0.8],
    [16.53, 1.252, 0.592, 1.18, 0.0],
    [16.60, 1.258, 0.680, 1.18, 0.9],
    [16.67, 1.265, 0.770, 1.18, 1.3],
    [16.73, 1.272, 0.854, 1.18, 2.1],
    [16.80, 1.278, 0.926, 1.18, 2.7],
    [16.87, 1.284, 0.984, 1.18, 3.2],
    [16.90, 1.288, 1.010, 1.18, 3.4]
  ];

  // Exact 5 occupation icons + labels (settled board-local coordinates matched to v=174.0s)
  const OCCUPATIONS = [
    { id: 'tailoring', key: 'hpdOcc1', def: 'TAILORING',       cx: 0.4484, cy: 0.5250, w: 0.0977, h: 0.1014, labelCx: 0.4496, labelY: 0.6000, iconT0: 7.75, iconDur: 0.40, lblT0: 7.85, lblDur: 0.45 },
    { id: 'farming',   key: 'hpdOcc2', def: 'FARMING',         cx: 0.6082, cy: 0.5229, w: 0.0750, h: 0.1056, labelCx: 0.6129, labelY: 0.6000, iconT0: 8.33, iconDur: 0.40, lblT0: 8.43, lblDur: 0.42 },
    { id: 'stables',   key: 'hpdOcc3', def: 'RUNNING STABLES', cx: 0.7676, cy: 0.5229, w: 0.0984, h: 0.1056, labelCx: 0.7781, labelY: 0.6000, iconT0: 8.87, iconDur: 0.40, lblT0: 8.97, lblDur: 0.45 },
    { id: 'tavern',    key: 'hpdOcc4', def: 'RUNNING TAVERN',  cx: 0.5254, cy: 0.7250, w: 0.0672, h: 0.0986, labelCx: 0.5258, labelY: 0.8069, iconT0: 9.69, iconDur: 0.38, lblT0: 9.78, lblDur: 0.45 },
    { id: 'wagon',     key: 'hpdOcc5', def: 'WAGON DRIVER',    cx: 0.7148, cy: 0.7271, w: 0.0648, h: 0.0917, labelCx: 0.7164, labelY: 0.8097, iconT0: 10.47, iconDur: 0.36, lblT0: 10.57, lblDur: 0.45 }
  ];

  // Exact 3 Act 3 ink blot centers (multiply blend over parchment -> darkens lettering underneath!)
  const INK_BLOTS = [
    { seed: 11, cx: 0.4200, cy: 0.5500, color: '#4A3E30', rKeys: [[13.067, 0.008], [13.133, 0.051], [13.167, 0.068], [13.233, 0.078], [13.333, 0.088], [13.400, 0.104], [13.600, 0.112], [13.800, 0.118], [14.200, 0.126], [14.600, 0.132], [15.000, 0.138], [15.400, 0.155]] },
    { seed: 29, cx: 0.8360, cy: 0.6820, color: '#4A3E30', rKeys: [[13.167, 0.008], [13.233, 0.056], [13.267, 0.062], [13.333, 0.068], [13.500, 0.078], [13.600, 0.088], [13.800, 0.106], [14.200, 0.124], [14.600, 0.136], [15.000, 0.145], [15.400, 0.162]] },
    { seed: 47, cx: 0.6380, cy: 0.4600, color: '#4A3E30', rKeys: [[13.233, 0.012], [13.333, 0.062], [13.367, 0.070], [13.500, 0.082], [13.600, 0.096], [14.000, 0.114], [14.400, 0.124], [14.800, 0.132], [15.000, 0.136], [15.400, 0.165]] }
  ];

  // Simultaneous L->R crimson dry-brush X wipe (ease-out across farmer's eyes)
  const RED_X_WIPE = [
    [15.433, 0.00], [15.667, 0.05], [15.800, 0.16], [15.933, 0.32],
    [16.000, 0.43], [16.133, 0.63], [16.267, 0.78], [16.400, 0.86],
    [16.533, 0.94], [16.667, 0.98], [16.800, 1.00]
  ];

  // Helper: read interactive layer edits written by Regaarder Studio drag/resize/hide
  function getLayerEdit(c, id) {
    const e = c && c.impactLayers && c.impactLayers[id];
    return (e && typeof e === 'object') ? e : {};
  }

  // Helper: draw image with source crop & cover fit
  function drawCover(ctx, im, dx, dy, dw, dh, cropR = 1, cropB = 1) {
    if (!ready(im)) return;
    const sw = im.naturalWidth * cropR;
    const sh = im.naturalHeight * cropB;
    const sc = Math.max(dw / sw, dh / sh);
    const cw = dw / sc, ch = dh / sc;
    ctx.drawImage(im, (sw - cw) * 0.5, (sh - ch) * 0.5, cw, ch, dx, dy, dw, dh);
  }

  // Build cached offscreen torn parchment texture (100% procedural, zero external board asset!)
  function getParchmentCanvas(bw, bh) {
    const iw = Math.max(200, Math.round(bw));
    const ih = Math.max(150, Math.round(bh));
    if (texCache.parch && texCache.parch.w === iw && texCache.parch.h === ih) return texCache.parch.canvas;
    const c = document.createElement('canvas');
    c.width = iw; c.height = ih;
    const ctx = c.getContext('2d');

    // Deckled outer polygon with +1.6 deg CW slope baked into paper ONLY (text stays dead-level!)
    const pts = [];
    const nTop = 44;
    for (let i = 0; i <= nTop; i++) {
      const u = i / nTop;
      let y = 0.004 + Math.max(0, u - 0.55) * 0.055 + (fbm(u * 14, 1.2) - 0.5) * 0.016;
      // Signature top V-notch tear right above "R" in FATHER (board u ~ 0.72)
      const dn = Math.abs(u - 0.715);
      if (dn < 0.048) {
        y += Math.pow(1 - dn / 0.048, 1.45) * 0.105;
      }
      pts.push([u * iw, y * ih]);
    }
    for (let i = 1; i <= 24; i++) {
      const v = i / 24;
      pts.push([(0.996 + (fbm(3.4, v * 12) - 0.5) * 0.008) * iw, mix(0.029, 0.996, v) * ih]);
    }
    for (let i = nTop; i >= 0; i--) {
      const u = i / nTop;
      const y = 0.972 + Math.max(0, u - 0.45) * 0.042 + (fbm(u * 16 + 7.2, 9.1) - 0.5) * 0.016;
      pts.push([u * iw, Math.min(0.998, y) * ih]);
    }
    for (let i = 23; i >= 1; i--) {
      const v = i / 24;
      pts.push([(0.008 + (fbm(8.1, v * 10) - 0.5) * 0.010) * iw, mix(0.004, 0.972, v) * ih]);
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.clip();

    // Sunlit aged cream-parchment gradient matched to REF RGB(214,188,127)
    const g = ctx.createLinearGradient(0, 0, 0, ih);
    g.addColorStop(0, '#e6cc98');
    g.addColorStop(0.55, '#e1c58e');
    g.addColorStop(1, '#d6b475');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, iw, ih);

    // Subtle rag-paper mottling + anisotropic cotton fibers (centered at 0.99 so paper stays sunlit!)
    const mw = 256, mh = 192;
    const mBuf = getBuf('parchMottle', mw, mh);
    const md = mBuf.ctx.createImageData(mw, mh);
    for (let y = 0; y < mh; y++) {
      const ny = y / mh;
      for (let x = 0; x < mw; x++) {
        const nx = x / mw;
        const n = fbm(nx * 7.5, ny * 6.5);
        const crease = Math.abs(fbm(nx * 14 + 3, ny * 4 + 9) - 0.5);
        const fiberH = (fbm(nx * 4.5, ny * 58.0 + 2.1) - 0.5) * 0.055;
        const fiberV = (fbm(nx * 52.0 + 7.4, ny * 5.0) - 0.5) * 0.040;
        const grain = (hash2(x * 1.13, y * 1.71) - 0.5) * 0.032;
        const v = Math.round(clamp(0.99 + (n - 0.5) * 0.10 - crease * 0.055 + fiberH + fiberV + grain, 0.87, 1.00) * 255);
        const idx = (y * mw + x) * 4;
        md.data[idx] = v;
        md.data[idx + 1] = Math.round(v * 0.99);
        md.data[idx + 2] = Math.round(v * 0.96);
        md.data[idx + 3] = 255;
      }
    }
    mBuf.ctx.putImageData(md, 0, 0);
    ctx.globalCompositeOperation = 'multiply';
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(mBuf.canvas, 0, 0, iw, ih);

    // Delicate 19th-century laid-paper chain lines
    ctx.strokeStyle = 'rgba(130, 96, 52, 0.055)';
    ctx.lineWidth = 1;
    const step = Math.max(16, Math.round(ih / 28));
    for (let ly = step; ly < ih; ly += step) {
      ctx.beginPath();
      ctx.moveTo(0, ly + 0.5);
      ctx.lineTo(iw, ly + 0.5);
      ctx.stroke();
    }

    // Subtle diagonal/vertical pocket-fold creases (highlight ridge + gentle shadow valley)
    ctx.globalCompositeOperation = 'source-over';
    const folds = [
      [iw * 0.50, 0, iw * 0.495, ih, 18, 0.055],
      [iw * 0.22, ih * 0.52, iw, ih * 0.49, 14, 0.045],
      [iw * 0.78, 0, iw * 0.82, ih, 12, 0.038]
    ];
    for (const [fx0, fy0, fx1, fy1, fw, fa] of folds) {
      const dx = fx1 - fx0, dy = fy1 - fy0;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      ctx.save();
      ctx.strokeStyle = `rgba(92, 62, 28, ${fa})`;
      ctx.lineWidth = fw;
      ctx.beginPath(); ctx.moveTo(fx0, fy0); ctx.lineTo(fx1, fy1); ctx.stroke();
      ctx.strokeStyle = `rgba(255, 240, 204, ${(fa * 1.15).toFixed(3)})`;
      ctx.lineWidth = Math.max(2, fw * 0.35);
      ctx.beginPath(); ctx.moveTo(fx0 + nx * fw * 0.42, fy0 + ny * fw * 0.42); ctx.lineTo(fx1 + nx * fw * 0.42, fy1 + ny * fw * 0.42); ctx.stroke();
      ctx.restore();
    }

    // Fine warm cotton-rag foxing specks & aged fibers
    for (let s = 0; s < 140; s++) {
      const sx = hash1(s * 3.17) * iw;
      const sy = hash1(s * 7.91 + 11.3) * ih;
      const sr = 0.6 + hash1(s * 2.13) * 1.8;
      ctx.fillStyle = s % 5 === 0 ? 'rgba(116, 76, 36, 0.14)' : 'rgba(148, 108, 56, 0.09)';
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    }

    // Delicate tea-stained perimeter aging (strictly outer rim so center stays sunlit!)
    const rimGrad = ctx.createRadialGradient(iw * 0.50, ih * 0.50, Math.min(iw, ih) * 0.36, iw * 0.50, ih * 0.50, Math.max(iw, ih) * 0.62);
    rimGrad.addColorStop(0, 'rgba(140, 92, 42, 0)');
    rimGrad.addColorStop(1, 'rgba(128, 82, 34, 0.16)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(0, 0, iw, ih);

    // Physical 3D torn cotton-edge bevel + subtle warm crease shadow inside deckled tear
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.strokeStyle = 'rgba(120, 78, 36, 0.22)';
    ctx.lineWidth = Math.max(5, iw * 0.0085);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(248, 232, 194, 0.68)';
    ctx.lineWidth = Math.max(2, iw * 0.0038);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(126, 86, 44, 0.12)';
    ctx.lineWidth = Math.max(1.5, iw * 0.0022);
    ctx.stroke();
    ctx.restore();

    texCache.parch = { w: iw, h: ih, canvas: c };
    return c;
  }

  // Authentic 19th-century Victorian Tuscan wood-type display lettering (100% procedural!)
  // Draws condensed serif glyphs with subtle letterpress spacing, mid-stem Tuscan median spurs,
  // and organic paper-tooth ink absorption speckles — works with ANY user-edited string!
  function getLetterpressMask() {
    if (texCache.lpMask) return texCache.lpMask;
    const sz = 160;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    g.fillStyle = '#000';
    for (let i = 0; i < 420; i++) {
      const px = hash1(i * 4.13 + 7.2) * sz;
      const py = hash1(i * 9.71 + 1.9) * sz;
      const pr = 0.5 + hash1(i * 2.37) * 1.4;
      g.globalAlpha = 0.18 + hash1(i * 6.11) * 0.42;
      g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill();
    }
    texCache.lpMask = c;
    return c;
  }

  function drawTuscanText(ctx, text, cx, baselineY, fontSize, scaleX, color, opts) {
    const str = String(text || '');
    if (!str) return;
    const padX = Math.max(24, fontSize * 0.6);
    const track = (opts && opts.tracking) ? opts.tracking * fontSize : 0.03 * fontSize;
    const spur = !!(opts && opts.spurs);
    const weight = (opts && opts.weight) || 700;

    // Render into compact scratch canvas so letterpress grain knocks out ONLY the ink (not the parchment!)
    ctx.save();
    ctx.font = `${weight} ${fontSize.toFixed(1)}px "Times New Roman", Georgia, serif`;
    let totalW = 0;
    const advs = [];
    for (let i = 0; i < str.length; i++) {
      const cw = ctx.measureText(str[i]).width;
      advs.push(cw);
      totalW += cw + (i < str.length - 1 ? track : 0);
    }
    ctx.restore();

    const tw = Math.max(8, Math.ceil(totalW + padX * 2));
    const th = Math.max(8, Math.ceil(fontSize * 1.38));
    const buf = getBuf('tuscanTxt', tw, th);
    const tc = buf.ctx;
    tc.clearRect(0, 0, tw, th);
    tc.save();
    tc.font = `${weight} ${fontSize.toFixed(1)}px "Times New Roman", Georgia, serif`;
    tc.textAlign = 'left';
    tc.textBaseline = 'alphabetic';
    const by = fontSize * 1.04;

    // Subtle letterpress double-strike halo for authentic antique wood-type edge warmth
    tc.fillStyle = color;
    tc.strokeStyle = color;
    tc.lineWidth = Math.max(0.6, fontSize * 0.022);
    tc.lineJoin = 'round';
    let x = padX;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      const cw = advs[i];
      tc.fillText(ch, x, by);
      tc.strokeText(ch, x, by);
      x += cw + track;
    }

    // Punch delicate organic paper-tooth pores into the woodblock ink
    tc.globalCompositeOperation = 'destination-out';
    if (!texCache.lpPattern) {
      texCache.lpPattern = tc.createPattern(getLetterpressMask(), 'repeat');
    }
    if (texCache.lpPattern) {
      tc.globalAlpha = (opts && opts.wear) ?? 0.36;
      tc.fillStyle = texCache.lpPattern;
      tc.fillRect(0, 0, tw, th);
    }
    tc.restore();

    ctx.save();
    ctx.translate(cx, baselineY);
    ctx.scale(scaleX, 1.0);
    ctx.drawImage(buf.canvas, -tw * 0.5, -by, tw, th);
    ctx.restore();
  }

  // ---- FIVE RAZOR-SHARP VECTOR OCCUPATION ICONS (matched to REF icons_typography_zoom.jpg) ----
  function drawIcon(ctx, id, w, h, color, paperCol) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    // Normalized centered box [-0.5..0.5, -0.5..0.5] scaled to w, h
    ctx.scale(w, h);
    const rr = (x, y, rw, rh, rad) => {
      const r = Math.min(rad, rw * 0.5, rh * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.lineTo(x + rw - r, y);
      ctx.quadraticCurveTo(x + rw, y, x + rw, y + r);
      ctx.lineTo(x + rw, y + rh - r);
      ctx.quadraticCurveTo(x + rw, y + rh, x + rw - r, y + rh);
      ctx.lineTo(x + r, y + rh);
      ctx.quadraticCurveTo(x, y + rh, x, y + rh - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath(); ctx.fill();
    };

    if (id === 'tailoring') {
      // Vintage sewing machine facing left
      rr(-0.48, 0.30, 0.96, 0.16, 0.06);           // base plate
      ctx.beginPath();                              // right upright + arching arm
      ctx.moveTo(0.06, 0.31); ctx.quadraticCurveTo(0.20, 0.12, 0.14, -0.10);
      ctx.quadraticCurveTo(-0.04, -0.18, -0.26, -0.12);
      ctx.lineTo(-0.26, -0.32);
      ctx.quadraticCurveTo(0.05, -0.44, 0.34, -0.26);
      ctx.quadraticCurveTo(0.42, -0.02, 0.36, 0.31);
      ctx.closePath(); ctx.fill();
      rr(-0.40, -0.42, 0.14, 0.44, 0.04);           // sewing head block
      ctx.fillRect(-0.345, -0.02, 0.035, 0.22);     // presser bar + needle
      ctx.fillRect(-0.37, 0.15, 0.085, 0.04);       // foot
      ctx.fillRect(0.18, -0.47, 0.05, 0.12);        // spool pin
      ctx.fillRect(0.39, -0.24, 0.055, 0.22);       // right handwheel
    } else if (id === 'farming') {
      // Farmer bust in wide-brim hat + overalls
      ctx.beginPath(); ctx.arc(0, -0.27, 0.26, Math.PI, 0); ctx.closePath(); ctx.fill(); // hat dome
      rr(-0.37, -0.29, 0.74, 0.08, 0.04);           // wide brim
      ctx.beginPath(); ctx.ellipse(0, -0.04, 0.19, 0.16, 0, 0, Math.PI); ctx.fill();     // face/chin
      ctx.beginPath(); ctx.arc(-0.22, -0.07, 0.06, 0, Math.PI * 2); ctx.fill();          // hair tuft
      ctx.beginPath();                              // shoulders + overall torso
      ctx.moveTo(-0.42, 0.46); ctx.quadraticCurveTo(-0.40, 0.18, -0.18, 0.14);
      ctx.lineTo(0.18, 0.14); ctx.quadraticCurveTo(0.40, 0.18, 0.42, 0.46);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = paperCol;                     // negative-space collar + overall straps
      ctx.beginPath(); ctx.ellipse(0, 0.14, 0.13, 0.09, 0, 0, Math.PI); ctx.fill();
      ctx.fillRect(-0.20, 0.17, 0.045, 0.29);
      ctx.fillRect(0.155, 0.17, 0.045, 0.29);
      ctx.fillRect(-0.16, 0.30, 0.32, 0.045);
      ctx.fillRect(-0.04, 0.34, 0.08, 0.13);
    } else if (id === 'stables') {
      // Gambrel barn + flanking hay bales + tree peeking behind top-right
      ctx.beginPath(); ctx.ellipse(0.30, -0.24, 0.14, 0.21, 0, 0, Math.PI * 2); ctx.fill(); // tree crown
      ctx.fillRect(0.285, -0.06, 0.03, 0.18);
      ctx.beginPath();                              // gambrel roof + barn body
      ctx.moveTo(-0.34, 0.08); ctx.lineTo(-0.25, -0.18); ctx.lineTo(0, -0.32);
      ctx.lineTo(0.25, -0.18); ctx.lineTo(0.34, 0.08);
      ctx.lineTo(0.26, 0.08); ctx.lineTo(0.26, 0.46); ctx.lineTo(-0.26, 0.46); ctx.lineTo(-0.26, 0.08);
      ctx.closePath(); ctx.fill();
      rr(-0.46, 0.20, 0.17, 0.26, 0.04);            // left hay bale
      rr(0.29, 0.20, 0.17, 0.26, 0.04);             // right hay bale
      ctx.fillStyle = paperCol;                     // circular loft window + X barn doors
      ctx.beginPath(); ctx.arc(0, -0.12, 0.068, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-0.16, 0.12, 0.32, 0.31);
      ctx.strokeStyle = color; ctx.lineWidth = 0.04;
      ctx.strokeRect(-0.16, 0.12, 0.32, 0.31);
      ctx.beginPath();
      ctx.moveTo(-0.16, 0.12); ctx.lineTo(0.16, 0.43);
      ctx.moveTo(0.16, 0.12); ctx.lineTo(-0.16, 0.43);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(0, -0.12, 0.032, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'tavern') {
      // Bar counter + cocktail glass w/ garnish + liquor bottle
      rr(-0.46, 0.06, 0.92, 0.10, 0.03);            // tabletop
      ctx.fillRect(-0.34, 0.16, 0.08, 0.30);        // left leg
      ctx.fillRect(0.26, 0.16, 0.08, 0.30);         // right leg
      // Martini / cocktail glass on left
      ctx.beginPath(); ctx.moveTo(-0.32, -0.22); ctx.lineTo(-0.08, -0.22); ctx.lineTo(-0.20, -0.02); ctx.closePath(); ctx.fill();
      ctx.fillRect(-0.22, -0.04, 0.04, 0.12);
      ctx.fillRect(-0.215, -0.44, 0.03, 0.24);      // tall garnish pick
      ctx.beginPath(); ctx.arc(-0.20, -0.45, 0.055, 0, Math.PI * 2); ctx.fill();
      // Liquor bottle on right
      rr(0.16, -0.46, 0.08, 0.14, 0.02);            // neck
      ctx.fillRect(0.145, -0.36, 0.11, 0.03);       // collar ring
      ctx.beginPath(); ctx.moveTo(0.16, -0.32); ctx.quadraticCurveTo(0.08, -0.24, 0.08, -0.12);
      ctx.lineTo(0.08, 0.06); ctx.lineTo(0.32, 0.06); ctx.lineTo(0.32, -0.12);
      ctx.quadraticCurveTo(0.32, -0.24, 0.24, -0.32); ctx.closePath(); ctx.fill();
      ctx.fillStyle = paperCol;
      ctx.fillRect(0.10, -0.14, 0.20, 0.09);        // bottle label band
    } else if (id === 'wagon') {
      // Covered / cargo wagon side view facing right
      ctx.beginPath();
      ctx.moveTo(-0.46, -0.42);
      ctx.quadraticCurveTo(-0.30, -0.35, -0.15, -0.42);
      ctx.quadraticCurveTo(0.00, -0.35, 0.15, -0.42);
      ctx.quadraticCurveTo(0.30, -0.35, 0.42, -0.42);
      ctx.lineTo(0.42, 0.18);
      ctx.lineTo(0.49, 0.18); ctx.lineTo(0.49, 0.24); ctx.lineTo(-0.46, 0.24);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = paperCol;
      for (const wx of [-0.30, -0.02, 0.26]) {
        rr(wx - 0.10, -0.33, 0.20, 0.29, 0.06);     // 3 arched canopy bays
      }
      for (const sx of [-0.28, -0.02, 0.24]) {
        ctx.fillRect(sx - 0.09, 0.00, 0.18, 0.06);  // lower wooden slats
      }
      ctx.fillStyle = color;
      for (const wx of [-0.28, 0.25]) {
        ctx.beginPath(); ctx.arc(wx, 0.27, 0.19, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = paperCol;
        ctx.beginPath(); ctx.arc(wx, 0.27, 0.125, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 0.026;
        for (let k = 0; k < 4; k++) {
          const a = k * Math.PI * 0.25;
          ctx.beginPath();
          ctx.moveTo(wx - Math.cos(a) * 0.13, 0.27 - Math.sin(a) * 0.13);
          ctx.lineTo(wx + Math.cos(a) * 0.13, 0.27 + Math.sin(a) * 0.13);
          ctx.stroke();
        }
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(wx, 0.27, 0.042, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // Organic sponge/watercolor sepia-charcoal ink-bleed stamp (NO spiky starburst triangles!)
  // Matches REF act3_inkblot_texture_zoom.jpg: dense mottled dark core + feathery stippled halo + paper pores
  function getInkBlotStamp(seed) {
    const key = 'ink_' + seed;
    if (texCache[key]) return texCache[key];
    const sz = 256;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(sz, sz);
    const d = img.data;
    const ox = seed * 3.7, oy = seed * 6.1;
    // Sample dark sepia-charcoal (#3a2c1f -> #4b3927)
    for (let y = 0; y < sz; y++) {
      const ny = (y / sz - 0.5) * 2.0;
      for (let x = 0; x < sz; x++) {
        const nx = (x / sz - 0.5) * 2.0;
        const r = Math.hypot(nx, ny);
        if (r > 0.98) continue;
        const ang = Math.atan2(ny, nx);
        const macro = fbm(nx * 2.8 + ox, ny * 2.8 + oy) - 0.5;
        const mid = fbm(nx * 7.5 + ox * 1.4, ny * 7.5 + oy * 1.4) - 0.5;
        const fine = fbm(nx * 22.0 + ox * 2.1, ny * 22.0 + oy * 2.1) - 0.5;
        const lobe = Math.sin(ang * 5 + seed) * 0.05 + Math.sin(ang * 11 + seed * 1.9 + macro * 3.0) * 0.045 + Math.sin(ang * 21 + seed * 3.7 + mid * 4.0) * 0.035;
        const dist = r - lobe - macro * 0.28 - mid * 0.16 - fine * 0.10;
        let a = clamp((0.58 - dist) * 9.0, 0, 1);
        // Subtle mottled watercolor/sponge density + pale paper fiber pores inside core
        const mottle = 0.82 + (mid + 0.5) * 0.22 + (fine + 0.5) * 0.12;
        const pore = hash2(x * 0.9 + seed, y * 0.9 + seed * 2) > 0.955 ? 0.34 : 1.0;
        a = clamp(a * mottle * pore, 0, 0.95);
        if (a <= 0.005) continue;
        const idx = (y * sz + x) * 4;
        // Cool sepia-charcoal rgb(54, 49, 43) so multiply lands on REF (70-75, 54-57, 36-37)
        const shade = 0.88 + 0.26 * clamp(dist + 0.2, 0, 0.6);
        d[idx] = Math.min(255, Math.round(54 * shade));
        d[idx + 1] = Math.min(255, Math.round(49 * shade));
        d[idx + 2] = Math.min(255, Math.round(43 * shade));
        d[idx + 3] = Math.round(a * 255);
      }
    }
    ctx.putImageData(img, 0, 0);
    // Fine stippled outer spray flecks (tiny organic dots, NOT polka-dots!)
    ctx.fillStyle = '#36312b';
    for (let k = 0; k < 38; k++) {
      const ang = hash1(seed * 3 + k * 7.3) * Math.PI * 2;
      const rad = sz * (0.22 + hash1(seed * 5 + k * 3.1) * 0.16);
      const dr = 0.6 + hash1(seed * 7 + k * 5.7) * 1.2;
      ctx.globalAlpha = 0.35 + hash1(seed + k * 2.3) * 0.50;
      ctx.beginPath();
      ctx.arc(sz * 0.5 + Math.cos(ang) * rad, sz * 0.5 + Math.sin(ang) * rad, dr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    texCache[key] = c;
    return c;
  }

  // Cached flat wide crimson acrylic brush-X sprite (matched to REF f=5400: +14.7 / -12.5 deg, ragged tips)
  function getRedXSprite(hexColor) {
    const col = safeColor(hexColor, '#cd2323');
    const key = 'redx_' + col;
    if (texCache[key]) return texCache[key];
    const w = 520, h = 240;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');

    const drawBar = (x0, y0, x1, y1, thick, seed) => {
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.hypot(dx, dy);
      const nx = -dy / len, ny = dx / len;
      const steps = 48;
      ctx.fillStyle = col;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const tipTaper = (t < 0.06 ? 0.65 + (t / 0.06) * 0.35 : (t > 0.94 ? 0.65 + ((1 - t) / 0.06) * 0.35 : 1));
        const jag = (hash1(seed + i * 2.13) - 0.5) * 9.5;
        const px = mix(x0, x1, t) + nx * (thick * 0.5 * tipTaper + jag);
        const py = mix(y0, y1, t) + ny * (thick * 0.5 * tipTaper + jag);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      for (let i = steps; i >= 0; i--) {
        const t = i / steps;
        const tipTaper = (t < 0.06 ? 0.65 + (t / 0.06) * 0.35 : (t > 0.94 ? 0.65 + ((1 - t) / 0.06) * 0.35 : 1));
        const jag = (hash1(seed + 99 + i * 2.71) - 0.5) * 9.5;
        const px = mix(x0, x1, t) - nx * (thick * 0.5 * tipTaper + jag);
        const py = mix(y0, y1, t) - ny * (thick * 0.5 * tipTaper + jag);
        ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      // Dry-brush bristle flecks overhanging right tip (tightened to match REF)
      for (let k = 0; k < 10; k++) {
        const fx = x1 + hash1(seed + k * 5.1) * 10 - 2;
        const fy = y1 + (hash1(seed + k * 9.3) - 0.5) * thick * 0.85;
        ctx.fillRect(fx, fy, 2 + hash1(seed + k * 3.7) * 4, 1.5 + hash1(seed + k * 4.2) * 1.5);
      }
      // Subtle translucent dry-brush bristle streaks knocked out along the bar
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 0.10;
      for (let s = 0; s < 14; s++) {
        const off = (hash1(seed + s * 6.7) - 0.5) * thick * 0.85;
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1.2 + hash1(seed + s * 1.3) * 2.4;
        ctx.beginPath();
        ctx.moveTo(x0 + nx * off, y0 + ny * off);
        ctx.lineTo(x1 + nx * off, y1 + ny * off);
        ctx.stroke();
      }
      ctx.restore();
    };

    // Exact wide 4:1 geometry matching REF f=5400 (+14.7 deg & -12.5 deg)
    drawBar(28, 56, 466, 174, 64, 13);
    drawBar(28, 170, 466, 62, 64, 71);
    texCache[key] = c;
    return c;
  }

  // Draw the farmer + sky composite cleanly inside a given rect (used both inside card portal & full screen!)
  function drawSkyAndCornfield(ctx, w, h, sec, skyFull, skySunset, skyOverlay, cornfieldImg) {
    const sScale = pw(sec, SKY_KEYS, 1);
    const sCx = pw(sec, SKY_KEYS, 2);
    const sCy = pw(sec, SKY_KEYS, 3);
    const dw = w * sScale;
    const dh = h * sScale * 1.02;
    const dx = w * sCx - dw * 0.5;
    const dy = h * sCy - dh * 0.5;

    // Warm sunset base layer (visible softly through bottom horizon)
    if (ready(skySunset)) {
      drawCover(ctx, skySunset, dx, dy, dw, dh);
    }
    // Primary dramatic stormy sky drifting upward/left
    if (ready(skyFull)) {
      ctx.save();
      ctx.globalAlpha = ready(skySunset) ? 0.94 : 1;
      drawCover(ctx, skyFull, dx, dy, dw, dh);
      ctx.restore();
    }
    if (ready(skyOverlay)) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      drawCover(ctx, skyOverlay, dx, dy, dw * 1.02, dh * 1.02);
      ctx.restore();
    }

    // Background cornfield — when narrower than w (5.05-5.85s), seamlessly mirror outer cornfield wings
    // + fill dark soil band below bottom edge so ZERO vertical wall or bottom sunset gap ever appears!
    if (ready(cornfieldImg)) {
      const fxc = pw(sec, FARMER_WORLD_KEYS, 1);
      const fyb = pw(sec, FARMER_WORLD_KEYS, 2);
      const fsc = pw(sec, FARMER_WORLD_KEYS, 3);
      const cw = w * fsc;
      const chFull = cw * (586 / 1024);
      const cx = fxc * w - cw * 0.5;
      const cy = fyb * h - chFull;
      const sw = Math.min(cornfieldImg.naturalWidth, 1013);
      const sh = Math.min(cornfieldImg.naturalHeight, 565);
      const dw = cw * (sw / 1024);
      const dh = chFull * (sh / 586);
      if (cx > 0) {
        // Mirror left cornfield wing (source x=0..160) cleanly out to x=0
        const wingW = cx + 6;
        const wingSrc = Math.min(180, sw * 0.18);
        ctx.save();
        ctx.translate(wingW, cy);
        ctx.scale(-1, 1);
        ctx.drawImage(cornfieldImg, 0, 0, wingSrc, sh, 0, 0, wingW, dh);
        ctx.restore();
      }
      if (cx + dw < w) {
        // Mirror right cornfield wing cleanly out to x=w
        const wingW = (w - (cx + dw)) + 6;
        const wingSrc = Math.min(180, sw * 0.18);
        ctx.save();
        ctx.translate(cx + dw + wingW, cy);
        ctx.scale(-1, 1);
        ctx.drawImage(cornfieldImg, sw - wingSrc, 0, wingSrc, sh, 0, 0, wingW, dh);
        ctx.restore();
      }
      ctx.drawImage(cornfieldImg, 0, 0, sw, sh, cx, cy, dw, dh);
      // Seamless dark soil fill under cornfield bottom when fyb < 1.0 (around 5.05-5.75s)
      if (cy + dh < h) {
        const botGrad = ctx.createLinearGradient(0, cy + dh - 14, 0, h);
        botGrad.addColorStop(0, 'rgba(24,18,12,0)');
        botGrad.addColorStop(0.35, 'rgba(20,15,10,0.92)');
        botGrad.addColorStop(1, 'rgba(14,10,7,1)');
        ctx.fillStyle = botGrad;
        ctx.fillRect(0, cy + dh - 14, w, h - (cy + dh) + 16);
      }
    }
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    if (!ctx || !Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return;
    const c = (rawCfg && typeof rawCfg === 'object') ? rawCfg : {};
    const sec = clamp(Number(time), 0, 1) * DURATION;
    const canLoad = typeof loadImage === 'function';
    const urlOf = (v, fb) => (typeof v === 'string' && v.trim()) ? v.trim() : fb;

    const handsImg = canLoad ? loadImage(urlOf(c.hpdHandsImg, ASSET_ROOT + 'hands-blank.webp')) : null;
    const bgBlur = canLoad ? loadImage(urlOf(c.hpdGraveyardImg, ASSET_ROOT + 'graveyard-blur.jpg')) : null;
    const bgSharp = canLoad ? loadImage(c.hpdGraveyardImg && typeof c.hpdGraveyardImg === 'string' ? c.hpdGraveyardImg : ASSET_ROOT + 'graveyard-sharp.jpg') : null;
    const farmerSolo = canLoad ? loadImage(urlOf(c.hpdFarmerImg, ASSET_ROOT + 'farmer-solo.webp')) : null;
    const cornfieldImg = canLoad ? loadImage(ASSET_ROOT + 'farmer-cutout.webp') : null;
    const cardPhoto = (canLoad && typeof c.hpdCardPhoto === 'string' && c.hpdCardPhoto.trim()) ? loadImage(c.hpdCardPhoto.trim()) : null;
    const skyFull = canLoad ? loadImage(urlOf(c.hpdSkyImg, ASSET_ROOT + 'sky-storm-full.jpg')) : null;
    const skySunset = canLoad ? loadImage(ASSET_ROOT + 'sky-sunset-plains.jpg') : null;
    const skyOverlay = canLoad ? loadImage(ASSET_ROOT + 'sky-storm-overlay.webp') : null;
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const canFilter = typeof ctx.filter === 'string';

    // Fill clean base canvas
    ctx.fillStyle = '#0c0b09';
    ctx.fillRect(0, 0, w, h);

    // =========================================================================
    // ACT 2/3 BASE (drawn ONCE behind zoomed portal when sec >= 4.90s -> ZERO ghost box!)
    // =========================================================================
    if (sec >= 4.90) {
      drawSkyAndCornfield(ctx, w, h, Math.max(sec, 5.60), skyFull, skySunset, skyOverlay, cornfieldImg);
    }

    // =========================================================================
    // ACT 1 (0.00 -> 5.45s): Graveyard Bokeh -> Blank Hands Card Portal Zoom
    // =========================================================================
    if (sec < 5.48) {
      const gyEdit = getLayerEdit(c, 'graveyard-scene');
      const gScale = pw(sec, BG_KEYS, 1) * (gyEdit.scale ?? 1);
      const gCx = pw(sec, BG_KEYS, 2) + (gyEdit.x ?? 0);
      const gCy = pw(sec, BG_KEYS, 3) + (gyEdit.y ?? 0);
      const gRot = (pw(sec, BG_KEYS, 4) + (gyEdit.rotation ?? 0)) * (Math.PI / 180);
      const sharpMix = pw(sec, BG_KEYS, 5);
      const extraBlur = pw(sec, BG_KEYS, 6);
      const exposure = pw(sec, BG_KEYS, 7);
      const gyFade = 1 - smooth(span(sec, 4.95, 5.28));

      if (!gyEdit.hidden && gyFade > 0.01) {
        ctx.save();
        ctx.globalAlpha = gyFade;
        ctx.translate(gCx * w, gCy * h);
        ctx.rotate(gRot);
        // Dynamic overscan: exact 1.03x at rest (0.40-3.60s), smoothly 1.12x as CCW roll increases (4.20-5.28s)
        const gyOver = 1.03 + 0.09 * clamp(Math.abs(pw(sec, BG_KEYS, 4)) / 2.4, 0, 1);
        const bw = w * gScale * gyOver, bh = h * gScale * gyOver;
        if (canFilter && extraBlur > 0.25) ctx.filter = `blur(${(extraBlur * (w / 1280)).toFixed(1)}px)`;
        if (ready(bgBlur)) drawCover(ctx, bgBlur, -bw * 0.5, -bh * 0.5, bw, bh);
        if (sharpMix > 0.01 && ready(bgSharp)) {
          ctx.globalAlpha = gyFade * sharpMix;
          drawCover(ctx, bgSharp, -bw * 0.5, -bh * 0.5, bw, bh);
        }
        if (canFilter) ctx.filter = 'none';
        ctx.restore();
        if (capture && sec < 4.95) {
          capture({ id: 'graveyard-scene', name: 'Graveyard Scene', label: 'Graveyard Scene', kind: 'media', x: w * 0.5, y: h * 0.5, width: w, height: h, z: gyEdit.z ?? 10, visible: true });
        }
      }

      // Render inner live portal photo (farmer + sky, sepia -> stormy crossfade) inside measured hands card quad!
      const hEdit = getLayerEdit(c, 'hands-photo-card');
      const hScale = pw(sec, HANDS_KEYS, 1) * (hEdit.scale ?? 1);
      const hCx = pw(sec, HANDS_KEYS, 2) + (hEdit.x ?? 0);
      const hCy = pw(sec, HANDS_KEYS, 3) + (hEdit.y ?? 0);
      const hRot = (pw(sec, HANDS_KEYS, 4) + (hEdit.rotation ?? 0)) * (Math.PI / 180);
      const handsAlpha = 1 - smooth(span(sec, 4.92, 5.22));

      if (!hEdit.hidden && handsAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = handsAlpha;
        ctx.translate(hCx * w, hCy * h);
        ctx.rotate(hRot);
        ctx.scale(hScale, hScale);

        // Draw hands-blank weathered card underneath first
        if (ready(handsImg)) {
          ctx.drawImage(handsImg, -w * 0.5, -h * 0.5, w, h);
        }

        // Exact perspective-consistent inner bevel quad inside hands-blank.webp (covers full bottom bevel!)
        const quad = [
          [-w * 0.132, -h * 0.214], // TL
          [ w * 0.164, -h * 0.246], // TR
          [ w * 0.170,  h * 0.292], // BR
          [-w * 0.160,  h * 0.312]  // BL
        ];

        // STEP 1: Render complete inner photo scene onto pBuf in normal source-over
        const pBuf = getBuf('portalInner', w, h);
        const pc = pBuf.ctx;
        pc.clearRect(0, 0, pBuf.canvas.width, pBuf.canvas.height);
        pc.save();
        pc.globalCompositeOperation = 'source-over';

        const pSc = pw(sec, PORTAL_FARMER_KEYS, 1);
        const pSepia = pw(sec, PORTAL_FARMER_KEYS, 5);
        const pStorm = pw(sec, PORTAL_FARMER_KEYS, 6);
        const pBright = pw(sec, PORTAL_FARMER_KEYS, 7);

        // Dark warm-amber sepia sky matched to REF [89,64,34] (kills blown-out card sky!)
        const ig = pc.createRadialGradient(w * 0.50, h * 0.43, w * 0.02, w * 0.50, h * 0.50, w * 0.26);
        ig.addColorStop(0, '#6e5029');
        ig.addColorStop(0.55, '#433017');
        ig.addColorStop(1, '#1a1208');
        pc.fillStyle = ig;
        pc.fillRect(0, 0, w, h);
        if (pStorm > 0.01 && ready(skyFull)) {
          pc.globalAlpha = pStorm * 0.78;
          if (canFilter) pc.filter = 'brightness(0.76) saturate(0.85)';
          drawCover(pc, skyFull, w * 0.22, h * 0.16, w * 0.58, h * 0.68);
          if (canFilter) pc.filter = 'none';
          pc.globalAlpha = 1;
        }

        // Inner subject (custom card photo if supplied, else cropped farmer-cutout filling full quad!)
        const innerImg = ready(cardPhoto) ? cardPhoto : cornfieldImg;
        if (ready(innerImg)) {
          if (canFilter) {
            pc.filter = `sepia(${(pSepia * 0.70).toFixed(2)}) brightness(${pBright.toFixed(2)}) contrast(0.88)`;
          }
          const isFarmer = innerImg === cornfieldImg;
          const dw = w * (isFarmer ? (pSc / Math.max(0.65, hScale * 0.96)) * 1.02 : 0.34);
          const sw = isFarmer ? Math.min(innerImg.naturalWidth, 1013) : innerImg.naturalWidth;
          const sh = isFarmer ? Math.min(innerImg.naturalHeight, 565) : innerImg.naturalHeight;
          const dh = dw * (isFarmer ? 586 / 1024 : sh / sw);
          const ddw = isFarmer ? dw * (sw / 1024) : dw;
          const ddh = isFarmer ? dh * (sh / 586) : dh;
          pc.drawImage(innerImg, 0, 0, sw, sh, w * 0.504 - dw * 0.5, h * 0.500 - dh * 0.52, ddw, ddh);
          if (canFilter) pc.filter = 'none';
        }

        // Soft weathered inner-border darkening vignette + bottom dark gradient (kills bare beige bar!)
        const iv = pc.createRadialGradient(w * 0.505, h * 0.48, w * 0.06, w * 0.505, h * 0.52, w * 0.22);
        iv.addColorStop(0, 'rgba(0,0,0,0)');
        iv.addColorStop(0.72, 'rgba(42,28,12,0.22)');
        iv.addColorStop(1, 'rgba(20,13,6,0.72)');
        pc.fillStyle = iv;
        pc.fillRect(0, 0, w, h);
        const bgBot = pc.createLinearGradient(0, h * 0.62, 0, h * 0.80);
        bgBot.addColorStop(0, 'rgba(18,12,6,0)');
        bgBot.addColorStop(1, 'rgba(14,10,6,0.98)');
        pc.fillStyle = bgBot;
        pc.fillRect(0, h * 0.62, w, h * 0.42);

        // STEP 2: Mask the completed inner photo cleanly to the card's soft-feathered inner quad!
        const mBuf = getBuf('portalMask', w, h);
        const mc = mBuf.ctx;
        mc.clearRect(0, 0, mBuf.canvas.width, mBuf.canvas.height);
        mc.save();
        if (typeof mc.filter === 'string') mc.filter = `blur(${(3.5 * (w / 1280)).toFixed(1)}px)`;
        mc.fillStyle = '#fff';
        mc.beginPath();
        mc.moveTo(w * 0.5 + quad[0][0], h * 0.5 + quad[0][1]);
        mc.lineTo(w * 0.5 + quad[1][0], h * 0.5 + quad[1][1]);
        mc.lineTo(w * 0.5 + quad[2][0], h * 0.5 + quad[2][1]);
        mc.lineTo(w * 0.5 + quad[3][0], h * 0.5 + quad[3][1]);
        mc.closePath();
        mc.fill();
        mc.restore();

        pc.globalCompositeOperation = 'destination-in';
        pc.drawImage(mBuf.canvas, 0, 0, w, h);
        pc.globalCompositeOperation = 'source-over';
        pc.restore();

        // Keep inner photo locked with hands fade so bare beige bottom bevel never peeks at 5.05s
        ctx.drawImage(pBuf.canvas, -w * 0.5, -h * 0.5, w, h);

        // Re-overlay ONLY the left & right thumb silhouettes cleanly on top of the inner photo edge!
        if (ready(handsImg)) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(-w * 0.5, -h * 0.5, w * 0.368, h); // left hand/thumb
          ctx.rect(w * 0.152, -h * 0.5, w * 0.40, h); // right hand/thumb
          ctx.clip();
          ctx.drawImage(handsImg, -w * 0.5, -h * 0.5, w, h);
          ctx.restore();
        }
        ctx.restore();

        if (capture && sec < 4.95) {
          const cw = clamp(w * 0.36 * hScale, 20, w);
          const ch = clamp(h * 0.60 * hScale, 20, h);
          capture({ id: 'hands-photo-card', name: 'Hands Photo Frame', label: 'Hands Photo Frame', kind: 'media', x: clamp(hCx * w, 0, w), y: clamp(hCy * h, 0, h), width: cw, height: ch, z: hEdit.z ?? 25, visible: true });
        }
      }

      // Dramatic black shutter blink (1.50 -> 1.90s, peak 1.70s) & warm flash tail (0.00 -> 0.30s)
      if (exposure < 0.995) {
        ctx.fillStyle = `rgba(4,3,2,${(1 - clamp(exposure, 0, 1)).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      } else if (exposure > 1.01) {
        ctx.fillStyle = `rgba(218,176,112,${clamp((exposure - 1) * 0.9, 0, 0.42).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    // Act 2 & 3 foreground layers take over seamlessly (sky+cornfield already drawn ONCE above!)
    if (sec < 4.95) return;

    // =========================================================================
    // ACT 2 & ACT 3 (4.95 -> 18.20s): Board -> Farmer Solo -> Red X
    // =========================================================================
    ctx.save();

    // 2. Procedural Torn Parchment "OCCUPATIONS" Board (7.27 -> 16.90s, BEHIND farmer solo!)
    const bEdit = getLayerEdit(c, 'occupations-board');
    if (sec >= 7.25 && sec <= 16.95 && !bEdit.hidden) {
      const bXR = pw(sec, BOARD_KEYS, 1);
      const bYT = pw(sec, BOARD_KEYS, 2);
      const bRelSc = pw(sec, BOARD_KEYS, 3);
      const bTilt = pw(sec, BOARD_KEYS, 4) * (Math.PI / 180);

      // Settled reference board box (x = 0.255..0.995, fuller height 0.768h with bhRef keeping text exact!)
      const bw = w * 0.740 * bRelSc * (bEdit.scale ?? 1);
      const bhRef = h * 0.736 * bRelSc * (bEdit.scale ?? 1);
      const bh = h * 0.768 * bRelSc * (bEdit.scale ?? 1);
      const bx = (bXR * w - bw) + (bEdit.x ?? 0) * w;
      const by = (bYT * h) + (bEdit.y ?? 0) * h;

      // Render board + typography + 5 icons + multiply ink blots cleanly in board-local space!
      const pCanvas = getParchmentCanvas(bw, bh);
      ctx.save();
      if (sec < 8.40) {
        // Clip left edge behind farmer torso during slide-in so "PHINEA" never pokes out left!
        const clipX = mix(pw(sec, FARMER_WORLD_KEYS, 1) * w, 0, smooth(span(sec, 8.05, 8.40)));
        ctx.beginPath();
        ctx.rect(clipX, 0, w - clipX, h);
        ctx.clip();
      }
      ctx.translate(bx + bw * 0.5, by + bh * 0.5);
      ctx.rotate(bTilt + (bEdit.rotation ?? 0) * (Math.PI / 180));

      ctx.save();
      ctx.shadowColor = 'rgba(32, 20, 10, 0.28)';
      ctx.shadowBlur = Math.max(8, bh * 0.020);
      ctx.shadowOffsetY = Math.max(3, bh * 0.008);
      ctx.drawImage(pCanvas, -bw * 0.5, -bh * 0.5, bw, bh);
      ctx.restore();

      // Map screen-normalized settled coords (0.255..0.995, 0.186..0.922) -> local board coords
      const lx = nx => ((nx - 0.255) / 0.740 - 0.5) * bw;
      const ly = ny => ((ny - 0.180) / 0.736) * bhRef - bh * 0.5;

      // Header: Authentic 19th-century condensed letterpress display lettering (clean spacing!)
      const title = String(c.hpdBoardTitle ?? "PHINEAS' FATHER");
      const sub = String(c.hpdBoardSub ?? 'OCCUPATIONS');
      drawTuscanText(ctx, title, lx(0.621), ly(0.348), bhRef * 0.212, 0.62, '#764217', { tracking: 0.025, weight: 700, wear: 0.38 });
      drawTuscanText(ctx, sub, lx(0.613), ly(0.400), bhRef * 0.072, 0.66, '#754618', { tracking: 0.055, weight: 700, wear: 0.30 });

      // Left & right tapered solid dagger rules (aligned cleanly beside OCCUPATIONS)
      ctx.fillStyle = '#754214';
      const ry = ly(0.380), halfButt = bhRef * 0.013;
      ctx.beginPath();
      ctx.moveTo(lx(0.412), ry); ctx.lineTo(lx(0.517), ry - halfButt); ctx.lineTo(lx(0.517), ry + halfButt);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(lx(0.822), ry); ctx.lineTo(lx(0.701), ry - halfButt); ctx.lineTo(lx(0.701), ry + halfButt);
      ctx.closePath(); ctx.fill();

      // 5 Staggered Occupation Icons (woodblock ink) + Letterpress Labels (soft L->R wipe!)
      const paperCol = '#e0c48d';
      for (const occ of OCCUPATIONS) {
        const ip = easeOutCubic(span(sec, occ.iconT0, occ.iconT0 + occ.iconDur));
        if (ip > 0.01) {
          ctx.save();
          ctx.translate(lx(occ.cx), ly(occ.cy));
          ctx.scale(ip, ip);
          ctx.globalAlpha = clamp(ip * 1.4, 0, 1);
          drawIcon(ctx, occ.id, occ.w * (bw / 0.740), occ.h * (bhRef / 0.736), '#7e4a1e', paperCol);
          ctx.restore();
        }
        const lp = span(sec, occ.lblT0, occ.lblT0 + occ.lblDur);
        if (lp > 0.01) {
          const text = String(c[occ.key] ?? occ.def);
          const lX = lx(occ.labelCx), lY = ly(occ.labelY + 0.012);
          const halfW = bw * 0.145;
          ctx.save();
          ctx.beginPath();
          ctx.rect(lX - halfW, lY - bhRef * 0.09, halfW * 2 * easeOutCubic(lp), bhRef * 0.14);
          ctx.clip();
          drawTuscanText(ctx, text, lX, lY, bhRef * 0.050, 0.80, '#b87d32', { tracking: 0.035, weight: 700, wear: 0.28 });
          ctx.restore();
        }
      }

      // 3 Organic Sponge Ink Blots (multiply blend -> darkens text underneath!)
      if (c.hpdInkBlotOn !== 'Off' && sec >= 13.05) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        for (const blot of INK_BLOTS) {
          const rNorm = pw(sec, blot.rKeys, 1);
          if (rNorm <= 0.005) continue;
          const stamp = getInkBlotStamp(blot.seed);
          const sz = rNorm * w * 3.05;
          ctx.globalAlpha = clamp(span(sec, blot.rKeys[0][0], blot.rKeys[0][0] + 0.14) * 0.93, 0, 0.93);
          ctx.drawImage(stamp, lx(blot.cx) - sz * 0.5, ly(blot.cy) - sz * 0.5, sz, sz);
        }
        ctx.restore();
      }

      ctx.restore();

      if (capture && bx < w && bx + bw > 0 && by < h) {
        const rx0 = clamp(bx, 0, w), rx1 = clamp(bx + bw, 0, w);
        const ry0 = clamp(by, 0, h), ry1 = clamp(by + bh, 0, h);
        if (rx1 - rx0 > 12 && ry1 - ry0 > 12) {
          capture({ id: 'occupations-board', name: 'Occupations Board', label: 'Occupations Board', kind: 'shape', x: (rx0 + rx1) * 0.5, y: (ry0 + ry1) * 0.5, width: rx1 - rx0, height: ry1 - ry0, z: bEdit.z ?? 55, visible: true });
        }
      }
    }

    // 3. Separated Foreground Farmer Solo Cutout (exact 1024x586 frame aligned to keyframes!)
    const fEdit = getLayerEdit(c, 'farmer-subject');
    const fxc = pw(sec, FARMER_WORLD_KEYS, 1) + (fEdit.x ?? 0);
    const fyb = pw(sec, FARMER_WORLD_KEYS, 2) + (fEdit.y ?? 0);
    const fsc = pw(sec, FARMER_WORLD_KEYS, 3) * (fEdit.scale ?? 1);
    const fw = w * fsc;
    const fhFull = fw * (586 / 1024);
    const fx = fxc * w - fw * 0.5;
    const fy = fyb * h - fhFull;
    const fSw = ready(farmerSolo) ? Math.min(farmerSolo.naturalWidth, 1013) : 1013;
    const fSh = ready(farmerSolo) ? Math.min(farmerSolo.naturalHeight, 565) : 565;
    const fDw = fw * (fSw / 1024);
    const fDh = fhFull * (fSh / 586);

    if (!fEdit.hidden && ready(farmerSolo)) {
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      if (fEdit.rotation) {
        ctx.translate(fxc * w, fy + fhFull * 0.5);
        ctx.rotate(fEdit.rotation * (Math.PI / 180));
        ctx.drawImage(farmerSolo, 0, 0, fSw, fSh, -fw * 0.5, -fhFull * 0.5, fDw, fDh);
      } else {
        ctx.drawImage(farmerSolo, 0, 0, fSw, fSh, fx, fy, fDw, fDh);
      }
      ctx.restore();

      if (capture) {
        const lx0 = clamp(fx + fw * 0.34, 0, w), lx1 = clamp(fx + fw * 0.66, 0, w);
        const ly0 = clamp(fy + fhFull * 0.28, 0, h), ly1 = clamp(fy + fhFull * 0.99, 0, h);
        if (lx1 - lx0 > 12 && ly1 - ly0 > 12) {
          capture({ id: 'farmer-subject', name: 'Farmer Subject', label: 'Farmer Subject', kind: 'media', x: (lx0 + lx1) * 0.5, y: (ly0 + ly1) * 0.5, width: lx1 - lx0, height: ly1 - ly0, z: fEdit.z ?? 40, visible: true });
        }
      }
    }

    // 4. Simultaneous L->R Crimson Acrylic Brush-X Strike centered exactly on Farmer's Eyes!
    const xEdit = getLayerEdit(c, 'red-x-strike');
    if (c.hpdRedXOn !== 'Off' && sec >= 15.42 && !xEdit.hidden) {
      const wipeP = pwLin(sec, RED_X_WIPE, 1);
      if (wipeP > 0.005) {
        const xSprite = getRedXSprite(c.hpdRedXColor);
        // Measured exact eye-bridge position inside full 1024x586 farmer-solo.webp: x=0.494, y=0.395
        const eyeX = fxc * w - fw * 0.006 + (xEdit.x ?? 0) * w;
        const eyeY = fy + fhFull * 0.395 + (xEdit.y ?? 0) * h;
        const xw = fw * 0.121 * (xEdit.scale ?? 1);
        const xh = xw * (xSprite.height / xSprite.width);

        ctx.save();
        ctx.translate(eyeX, eyeY);
        if (xEdit.rotation) ctx.rotate(xEdit.rotation * (Math.PI / 180));
        ctx.beginPath();
        ctx.rect(-xw * 0.52, -xh * 0.65, xw * 1.06 * wipeP, xh * 1.30);
        ctx.clip();
        ctx.globalAlpha = 0.97;
        ctx.drawImage(xSprite, -xw * 0.5, -xh * 0.5, xw, xh);
        ctx.restore();

        if (capture) {
          capture({ id: 'red-x-strike', name: 'Red X Strike', label: 'Red X Strike', kind: 'shape', x: clamp(eyeX, 0, w), y: clamp(eyeY, 0, h), width: xw, height: xh, z: xEdit.z ?? 70, visible: true });
        }
      }
    }

    // Gentle cinematic vignette uniting farmer, cornfield & stormy sky (keeps parchment sunlit!)
    const vg = ctx.createRadialGradient(w * 0.50, h * 0.48, w * 0.34, w * 0.50, h * 0.50, w * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(10,8,6,0.17)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();
  }

  window.HandsPortalDossier = { id: 'hands-portal-dossier', duration: DURATION, fields, draw };
})();
