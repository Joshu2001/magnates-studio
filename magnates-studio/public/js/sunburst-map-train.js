(() => {
  const ASSET_ROOT = '/assets/sunburst-map-train/';
  const DURATION = 7.6; // Maps directly to 16:36.00 (996.00s) -> 16:43.60 (1003.60s)
  const clamp = (n, lo = 0, hi = 1) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const safeColor = (v, fb) => (typeof v === 'string' && v.trim() && v.length <= 40) ? v.trim() : fb;
  const pw = (t, pts) => {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      if (t <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], smooth(span(t, pts[i - 1][0], pts[i][0])));
    }
    return pts[pts.length - 1][1];
  };
  const pwLin = (t, pts) => {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      if (t <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], span(t, pts[i - 1][0], pts[i][0]));
    }
    return pts[pts.length - 1][1];
  };

  const FLAGS = [
    'England Cross', 'United Kingdom', 'United States', 'France Tricolor',
    'Germany', 'Italy', 'Spain', 'Japan', 'Canada', 'Russia',
    'Netherlands', 'Ireland', 'Switzerland', 'Sweden', 'Scotland',
    'Brazil', 'Ukraine', 'Poland', 'Diagonal Split', 'Solid Color'
  ];
  const fields = [
    ['smtFlag', 'Destination flag', FLAGS],
    ['smtFlagColorMode', 'Flag palette', ['Flag preset', 'Custom colors']],
    ['smtFlagColor1', 'Flag color 1 (primary)', '#ae0026'],
    ['smtFlagColor2', 'Flag color 2 (secondary)', '#d4d4d4'],
    ['smtFlagColor3', 'Flag color 3 (accent)', '#1c387a'],
    ['smtCardTitle', 'Milestone stat card', '500,000'],
    ['smtCardNote', 'Card note', 'people had come to see General Tom Thumb'],
    ['smtCardSub', 'Card caption', 'by 1844'],
    ['smtRayA', 'Sunburst ray A (crimson)', '#950100'],
    ['smtRayB', 'Sunburst ray B (gold)', '#a38207'],
    ['smtTrainColor', 'Steam train silhouette', '#f7c809'],
    ['smtShowVictoria', 'Show foreground monarch', ['On', 'Off']],
    ['smtVictoriaImg', 'Replace foreground cutout', 'image', null, null, ''],
    ['smtPortrait', 'Replace card portrait', 'image', null, null, ''],
    ['smtCustomFlag', 'Replace flag / map photo', 'image', null, null, '']
  ];

  // Convert hex color to multiply-headroom boosted RGB string (1.15x so cloth crests never clip)
  function boostHex(hex, fb, factor = 1.15) {
    let s = (typeof hex === 'string' ? hex.trim() : '');
    if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s)) s = fb;
    if (s.length === 4) s = '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
    const r = Math.min(255, Math.round(parseInt(s.slice(1, 3), 16) * factor));
    const g = Math.min(255, Math.round(parseInt(s.slice(3, 5), 16) * factor));
    const b = Math.min(255, Math.round(parseInt(s.slice(5, 7), 16) * factor));
    return `rgb(${r},${g},${b})`;
  }

  // Default authentic documentary palettes [primary, secondary, accent] for each flag preset
  const FLAG_PALETTES = {
    'England Cross':    ['#ae0026', '#d4d4d4', '#1c387a'],
    'United Kingdom':   ['#ae0026', '#d8d8d8', '#142a63'],
    'United States':    ['#aa081c', '#d4d2ce', '#1a3068'],
    'France Tricolor':  ['#ae0620', '#d4d2d0', '#1c387a'],
    'Germany':          ['#b8161a', '#d8ab18', '#1a1918'],
    'Italy':            ['#b61b24', '#d6d4d0', '#146b38'],
    'Spain':            ['#9e0c18', '#d8a614', '#6c1614'],
    'Japan':            ['#b40a24', '#d8d6d2', '#7a0a1a'],
    'Canada':           ['#b80d1f', '#d8d6d2', '#820b16'],
    'Russia':           ['#b61b24', '#d6d6d6', '#1c3c8c'],
    'Netherlands':      ['#9f1826', '#d6d6d6', '#1c3e7c'],
    'Ireland':          ['#1a6d3f', '#d6d4d0', '#d4741c'],
    'Switzerland':      ['#be141b', '#dadada', '#8a1014'],
    'Sweden':           ['#19528e', '#dcaf1e', '#103b6b'],
    'Scotland':         ['#144a8e', '#d8d8d8', '#0e3668'],
    'Brazil':           ['#1c6e38', '#d8ae16', '#1c3576'],
    'Ukraine':          ['#1858a4', '#dcb418', '#103f7a'],
    'Poland':           ['#b8142b', '#dad8d4', '#8e0e20'],
    'Diagonal Split':   ['#ae0026', '#d4d4d4', '#1c387a'],
    'Solid Color':      ['#ae0026', '#d4d4d4', '#1c387a']
  };

  const ready = im => !!(im && im.complete && im.naturalWidth > 0 && im.naturalHeight > 0);
  const texCache = {};

  function getBuf(key, rw, rh) {
    const iw = Math.max(1, Math.round(rw));
    const ih = Math.max(1, Math.round(rh));
    let entry = texCache[key];
    if (!entry || entry.canvas.width !== iw || entry.canvas.height !== ih) {
      const c = document.createElement('canvas');
      c.width = iw; c.height = ih;
      entry = { canvas: c, ctx: c.getContext('2d'), img: null };
      texCache[key] = entry;
    }
    return entry;
  }

  // Deterministic 2D value noise for organic dry-brush bristle streaks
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
    0.52 * vnoise(x, y) +
    0.27 * vnoise(x * 2.03 + 11.3, y * 2.01 + 7.1) +
    0.14 * vnoise(x * 4.11 + 23.7, y * 4.07 + 19.4) +
    0.07 * vnoise(x * 8.23 + 3.9, y * 8.17 + 41.2)
  );

  // Precompute reusable 640x360 crisp tapered horizontal dry-brush FBM field
  // (elongated brush hairs along X so edges read as real painted bristles, never soft fog or hard paper!)
  function getBrushField() {
    if (texCache.brushField) return texCache.brushField;
    const fw = 640, fh = 360;
    const noiseL = new Float32Array(fw * fh);
    const noiseR = new Float32Array(fw * fh);
    for (let y = 0; y < fh; y++) {
      const ny = y / fh;
      for (let x = 0; x < fw; x++) {
        const nx = x / fw;
        const i = y * fw + x;
        const macro = fbm(nx * 3.8, ny * 6.8) - 0.5;
        // Strongly horizontally elongated paint tufts & fine bristles
        const tuft = fbm(nx * 4.5 + 3.1, ny * 38.0 + 17.5) - 0.5;
        const bristle = fbm(nx * 2.2 + 19.3, ny * 108.0 + 4.7) - 0.5;
        const env = 0.72 + 0.56 * vnoise(nx * 2.0 + 1.1, ny * 14.0 + 5.2);
        noiseL[i] = macro * 0.14 + (tuft * 0.22 + bristle * 0.34) * env;
        noiseR[i] = macro * 0.09 + tuft * 0.10 + bristle * 0.12;
      }
    }
    texCache.brushField = { fw, fh, noiseL, noiseR };
    return texCache.brushField;
  }

  // Cached 256x256 subtle native-pixel woven linen + film micro-grain (matches REF hp_std ~0.83)
  function getLinenGrain() {
    if (texCache.linenGrain) return texCache.linenGrain;
    const sz = 256;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    const img = g.createImageData(sz, sz);
    const d = img.data;
    for (let y = 0; y < sz; y++) {
      const weft = Math.sin(y * 1.57) * 4.0;
      for (let x = 0; x < sz; x++) {
        const warp = Math.sin(x * 1.57) * 4.0;
        const n = (hash2(x * 1.37, y * 1.91) - 0.5) * 18.0;
        const v = Math.min(255, Math.max(0, Math.round(128 + weft + warp + n)));
        const idx = (y * sz + x) * 4;
        d[idx] = v; d[idx + 1] = v; d[idx + 2] = v; d[idx + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    texCache.linenGrain = c;
    return c;
  }

  // Shared cloth wave height matching REF TR_white & BL_white diagonal (\) silk folds
  function flagWaveH(nx, ny, ph) {
    const warp = Math.sin(ny * 4.2 + nx * 2.0) * 0.55;
    const diag1 = nx * 16.5 - ny * 18.5 + ph + warp;
    const diag2 = nx * 6.5 - ny * 4.2 + ph * 0.55;
    const diag3 = nx * 28.0 - ny * 31.0 + ph * 1.15;
    return Math.sin(diag1) + Math.sin(diag2) * 0.45 + Math.sin(diag3) * 0.10;
  }

  // Left-anchored asymmetric key-light vignette matching REF (bright left 208 -> shaded right 105)
  function createKeyVignette(ctx, w, h) {
    const vg = ctx.createRadialGradient(w * 0.19, h * 0.58, w * 0.20, w * 0.19, h * 0.58, w * 0.86);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.56)');
    return vg;
  }

  // Helper: map flag UV (u, v) through cloth displacement into screen pixel coords
  function flagPt(w, h, u, v, flagScale, flagShiftX, ph) {
    const approxNx = 0.506 + (u + flagShiftX - 0.506) * flagScale;
    const approxNy = 0.440 + (v - 0.440) * flagScale;
    const hw = flagWaveH(approxNx, approxNy, ph);
    return [
      (0.506 + (u - hw * 0.0018 + flagShiftX - 0.506) * flagScale) * w,
      (0.440 + (v - hw * 0.0028 - 0.440) * flagScale) * h
    ];
  }

  // Helper: trace a cloth-displaced polygon (subdivided along every edge for smooth silky warp)
  function traceWarpedPoly(ctx, w, h, pts, flagScale, flagShiftX, ph, steps = 16, mode = 'fill', lineW = 0) {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      for (let s = (i === 0 ? 0 : 1); s <= steps; s++) {
        const t = s / steps;
        const [sx, sy] = flagPt(w, h, mix(a[0], b[0], t), mix(a[1], b[1], t), flagScale, flagShiftX, ph);
        if (i === 0 && s === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
    }
    if (mode === 'stroke') {
      ctx.lineWidth = lineW;
      ctx.lineCap = 'butt';
      ctx.stroke();
    } else {
      ctx.closePath();
      ctx.fill();
    }
  }

  function traceWarpedRect(ctx, w, h, u0, v0, u1, v1, flagScale, flagShiftX, ph, steps = 32) {
    traceWarpedPoly(ctx, w, h, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], flagScale, flagShiftX, ph, steps);
  }

  function drawWarpedLine(ctx, w, h, u0, v0, u1, v1, lineW, color, flagScale, flagShiftX, ph, steps = 28) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineW;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const [sx, sy] = flagPt(w, h, mix(u0, u1, t), mix(v0, v1, t), flagScale, flagShiftX, ph);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawWarpedStar(ctx, cx, cy, rOuter, rInner, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI * 0.5 + i * Math.PI * 0.2;
      const r = i % 2 === 0 ? rOuter : rInner;
      const x = cx + Math.cos(ang) * r;
      const y = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Stylized crisp vector maple leaf for Canada flag preset
  function drawWarpedMapleLeaf(ctx, w, h, cx, cy, sz, color, flagScale, flagShiftX, ph) {
    const raw = [
      [0, -1.0], [0.16, -0.58], [0.36, -0.68], [0.28, -0.22], [0.62, -0.34],
      [0.54, -0.10], [0.88, -0.02], [0.66, 0.20], [0.76, 0.36], [0.34, 0.34],
      [0.36, 0.58], [0.05, 0.54], [0.05, 0.96], [-0.05, 0.96], [-0.05, 0.54],
      [-0.36, 0.58], [-0.34, 0.34], [-0.76, 0.36], [-0.66, 0.20], [-0.88, -0.02],
      [-0.54, -0.10], [-0.62, -0.34], [-0.28, -0.22], [-0.36, -0.68], [-0.16, -0.58]
    ];
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < raw.length; i++) {
      const [px, py] = flagPt(w, h, cx + raw[i][0] * sz * 0.72, cy + raw[i][1] * sz, flagScale, flagShiftX, ph);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  // 100% PROCEDURAL 3D Cloth-Waving Flag rendered at FULL NATIVE (w x h) vector sharpness!
  // Supports 20 documentary flag presets + full Custom 3-Color override (c1 primary, c2 secondary, c3 accent).
  function renderWavingFlag(w, h, sec, flagName, customFlag, palette) {
    const rw = Math.max(1, Math.round(w));
    const rh = Math.max(1, Math.round(h));
    const buf = getBuf('flag', rw, rh);
    const fCtx = buf.ctx;
    fCtx.clearRect(0, 0, rw, rh);

    if (ready(customFlag)) {
      const fit = Math.max(rw / customFlag.naturalWidth, rh / customFlag.naturalHeight);
      fCtx.imageSmoothingEnabled = true;
      fCtx.imageSmoothingQuality = 'high';
      fCtx.drawImage(
        customFlag,
        (rw - customFlag.naturalWidth * fit) * 0.5,
        (rh - customFlag.naturalHeight * fit) * 0.5,
        customFlag.naturalWidth * fit,
        customFlag.naturalHeight * fit
      );
      return buf.canvas;
    }

    const useCustom = palette && palette.custom;
    const def = FLAG_PALETTES[flagName] || FLAG_PALETTES['England Cross'];
    const c1 = boostHex(useCustom ? palette.c1 : def[0], def[0]); // primary (crimson/red/etc.)
    const c2 = boostHex(useCustom ? palette.c2 : def[1], def[1]); // secondary (white/gold/etc.)
    const c3 = boostHex(useCustom ? palette.c3 : def[2], def[2]); // accent (navy/black/green/etc.)

    // Slow silky drift easing down during Queen Victoria hero hold
    const ph = sec < 5.8 ? sec * 0.95 : 5.8 * 0.95 + (sec - 5.8) * 0.25;
    const flagScale = pw(sec, [
      [2.20, 1.00], [5.30, 1.00], [5.55, 1.06], [5.75, 1.10],
      [6.00, 1.125], [6.20, 1.16], [6.65, 1.198], [7.60, 1.202]
    ]);
    const flagShiftX = pw(sec, [
      [2.20, 0.045], [2.85, 0.035], [3.05, 0.025], [3.50, 0.013],
      [3.95, 0.003], [4.20, 0.000], [7.60, 0.000]
    ]);

    fCtx.save();
    fCtx.globalCompositeOperation = 'source-over';
    const minDim = Math.min(rw, rh);
    if (flagName === 'United Kingdom') {
      fCtx.fillStyle = c3; fCtx.fillRect(0, 0, rw, rh);
      drawWarpedLine(fCtx, rw, rh, -0.1, -0.1, 1.1, 1.1, minDim * 0.19, c2, flagScale, flagShiftX, ph);
      drawWarpedLine(fCtx, rw, rh, -0.1, 1.1, 1.1, -0.1, minDim * 0.19, c2, flagScale, flagShiftX, ph);
      drawWarpedLine(fCtx, rw, rh, -0.1, -0.1, 1.1, 1.1, minDim * 0.085, c1, flagScale, flagShiftX, ph);
      drawWarpedLine(fCtx, rw, rh, -0.1, 1.1, 1.1, -0.1, minDim * 0.085, c1, flagScale, flagShiftX, ph);
      fCtx.fillStyle = c2;
      traceWarpedRect(fCtx, rw, rh, 0.405, -0.12, 0.605, 1.16, flagScale, flagShiftX, ph, 28);
      traceWarpedRect(fCtx, rw, rh, -0.12, 0.295, 1.16, 0.625, flagScale, flagShiftX, ph, 28);
      fCtx.fillStyle = c1;
      traceWarpedRect(fCtx, rw, rh, 0.440, -0.12, 0.571, 1.16, flagScale, flagShiftX, ph, 28);
      traceWarpedRect(fCtx, rw, rh, -0.12, 0.344, 1.16, 0.578, flagScale, flagShiftX, ph, 28);
    } else if (flagName === 'United States') {
      fCtx.fillStyle = c2; fCtx.fillRect(0, 0, rw, rh);
      fCtx.fillStyle = c1;
      for (let st = 0; st < 13; st += 2) {
        traceWarpedRect(fCtx, rw, rh, -0.15, st / 13, 1.15, (st + 1) / 13, flagScale, flagShiftX, ph, 20);
      }
      fCtx.fillStyle = c3;
      traceWarpedRect(fCtx, rw, rh, -0.15, -0.10, 0.44, 7 / 13, flagScale, flagShiftX, ph, 20);
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 6; col++) {
          const su = 0.045 + col * 0.068 + (row % 2 ? 0.025 : 0);
          const sv = 0.055 + row * 0.095;
          if (su < 0.41) {
            const [sx, sy] = flagPt(rw, rh, su, sv, flagScale, flagShiftX, ph);
            drawWarpedStar(fCtx, sx, sy, minDim * 0.022 * flagScale, minDim * 0.009 * flagScale, c2);
          }
        }
      }
    } else if (flagName === 'France Tricolor' || flagName === 'Italy' || flagName === 'Ireland') {
      fCtx.fillStyle = c2; fCtx.fillRect(0, 0, rw, rh);
      fCtx.fillStyle = flagName === 'Ireland' ? c1 : c3;
      traceWarpedRect(fCtx, rw, rh, -0.15, -0.10, 0.333, 1.15, flagScale, flagShiftX, ph, 24);
      fCtx.fillStyle = flagName === 'Ireland' ? c3 : c1;
      traceWarpedRect(fCtx, rw, rh, 0.666, -0.10, 1.15, 1.15, flagScale, flagShiftX, ph, 24);
    } else if (flagName === 'Germany') {
      fCtx.fillStyle = c1; fCtx.fillRect(0, 0, rw, rh);
      fCtx.fillStyle = c3;
      traceWarpedRect(fCtx, rw, rh, -0.15, -0.10, 1.15, 0.333, flagScale, flagShiftX, ph, 24);
      fCtx.fillStyle = c2;
      traceWarpedRect(fCtx, rw, rh, -0.15, 0.666, 1.15, 1.15, flagScale, flagShiftX, ph, 24);
    } else if (flagName === 'Russia' || flagName === 'Netherlands') {
      fCtx.fillStyle = flagName === 'Russia' ? c3 : c2; fCtx.fillRect(0, 0, rw, rh);
      fCtx.fillStyle = flagName === 'Russia' ? c2 : c1;
      traceWarpedRect(fCtx, rw, rh, -0.15, -0.10, 1.15, 0.333, flagScale, flagShiftX, ph, 24);
      fCtx.fillStyle = flagName === 'Russia' ? c1 : c3;
      traceWarpedRect(fCtx, rw, rh, -0.15, 0.666, 1.15, 1.15, flagScale, flagShiftX, ph, 24);
    } else if (flagName === 'Spain') {
      fCtx.fillStyle = c2; fCtx.fillRect(0, 0, rw, rh);
      fCtx.fillStyle = c1;
      traceWarpedRect(fCtx, rw, rh, -0.15, -0.10, 1.15, 0.25, flagScale, flagShiftX, ph, 24);
      traceWarpedRect(fCtx, rw, rh, -0.15, 0.75, 1.15, 1.15, flagScale, flagShiftX, ph, 24);
    } else if (flagName === 'Japan') {
      fCtx.fillStyle = c2; fCtx.fillRect(0, 0, rw, rh);
      const [cx, cy] = flagPt(rw, rh, 0.506, 0.46, flagScale, flagShiftX, ph);
      fCtx.fillStyle = c1;
      fCtx.beginPath();
      fCtx.arc(cx, cy, minDim * 0.285 * flagScale, 0, Math.PI * 2);
      fCtx.fill();
    } else if (flagName === 'Canada') {
      fCtx.fillStyle = c2; fCtx.fillRect(0, 0, rw, rh);
      fCtx.fillStyle = c1;
      traceWarpedRect(fCtx, rw, rh, -0.15, -0.10, 0.25, 1.15, flagScale, flagShiftX, ph, 24);
      traceWarpedRect(fCtx, rw, rh, 0.75, -0.10, 1.15, 1.15, flagScale, flagShiftX, ph, 24);
      drawWarpedMapleLeaf(fCtx, rw, rh, 0.50, 0.48, 0.28, c1, flagScale, flagShiftX, ph);
    } else if (flagName === 'Switzerland') {
      fCtx.fillStyle = c1; fCtx.fillRect(0, 0, rw, rh);
      fCtx.fillStyle = c2;
      traceWarpedRect(fCtx, rw, rh, 0.445, 0.20, 0.555, 0.76, flagScale, flagShiftX, ph, 24);
      traceWarpedRect(fCtx, rw, rh, 0.34, 0.38, 0.66, 0.58, flagScale, flagShiftX, ph, 24);
    } else if (flagName === 'Sweden') {
      fCtx.fillStyle = c1; fCtx.fillRect(0, 0, rw, rh);
      fCtx.fillStyle = c2;
      traceWarpedRect(fCtx, rw, rh, 0.34, -0.12, 0.47, 1.16, flagScale, flagShiftX, ph, 24);
      traceWarpedRect(fCtx, rw, rh, -0.12, 0.38, 1.16, 0.58, flagScale, flagShiftX, ph, 24);
    } else if (flagName === 'Scotland') {
      fCtx.fillStyle = c1; fCtx.fillRect(0, 0, rw, rh);
      drawWarpedLine(fCtx, rw, rh, -0.1, -0.1, 1.1, 1.1, minDim * 0.20, c2, flagScale, flagShiftX, ph);
      drawWarpedLine(fCtx, rw, rh, -0.1, 1.1, 1.1, -0.1, minDim * 0.20, c2, flagScale, flagShiftX, ph);
    } else if (flagName === 'Brazil') {
      fCtx.fillStyle = c1; fCtx.fillRect(0, 0, rw, rh);
      fCtx.fillStyle = c2;
      traceWarpedPoly(fCtx, rw, rh, [[0.50, 0.14], [0.88, 0.48], [0.50, 0.82], [0.12, 0.48]], flagScale, flagShiftX, ph, 20);
      const [cx, cy] = flagPt(rw, rh, 0.50, 0.48, flagScale, flagShiftX, ph);
      fCtx.fillStyle = c3;
      fCtx.beginPath(); fCtx.arc(cx, cy, minDim * 0.195 * flagScale, 0, Math.PI * 2); fCtx.fill();
      fCtx.strokeStyle = c2; fCtx.lineWidth = minDim * 0.028 * flagScale;
      fCtx.beginPath(); fCtx.arc(cx - minDim * 0.05 * flagScale, cy + minDim * 0.22 * flagScale, minDim * 0.29 * flagScale, -1.95, -0.82); fCtx.stroke();
    } else if (flagName === 'Ukraine' || flagName === 'Poland') {
      fCtx.fillStyle = flagName === 'Ukraine' ? c1 : c2; fCtx.fillRect(0, 0, rw, rh);
      fCtx.fillStyle = flagName === 'Ukraine' ? c2 : c1;
      traceWarpedRect(fCtx, rw, rh, -0.15, 0.48, 1.15, 1.15, flagScale, flagShiftX, ph, 24);
    } else if (flagName === 'Diagonal Split') {
      fCtx.fillStyle = c2; fCtx.fillRect(0, 0, rw, rh);
      fCtx.fillStyle = c1;
      traceWarpedPoly(fCtx, rw, rh, [[-0.15, -0.15], [1.15, -0.15], [0.25, 1.15], [-0.15, 1.15]], flagScale, flagShiftX, ph, 24);
      drawWarpedLine(fCtx, rw, rh, 1.12, -0.12, 0.24, 1.12, minDim * 0.06, c3, flagScale, flagShiftX, ph);
    } else if (flagName === 'Solid Color' || flagName === 'Solid Crimson') {
      fCtx.fillStyle = c1;
      fCtx.fillRect(0, 0, rw, rh);
    } else {
      // Measured England St. George's Cross: V-bar 0.440..0.571, H-bar 0.344..0.578
      fCtx.fillStyle = c2;
      fCtx.fillRect(0, 0, rw, rh);
      fCtx.fillStyle = c1;
      traceWarpedRect(fCtx, rw, rh, 0.440, -0.12, 0.571, 1.16, flagScale, flagShiftX, ph, 36);
      traceWarpedRect(fCtx, rw, rh, -0.12, 0.344, 1.16, 0.578, flagScale, flagShiftX, ph, 36);
    }

    // Smooth silk cloth lighting pass (computed fast @ 320x180, scaled smoothly via multiply!)
    const lw = 320, lh = 180;
    const lBuf = getBuf('flagLight', lw, lh);
    if (!lBuf.img || lBuf.img.width !== lw || lBuf.img.height !== lh) {
      lBuf.img = lBuf.ctx.createImageData(lw, lh);
    }
    const ld = lBuf.img.data;
    const normDiv = 1 / 1.15;
    for (let y = 0; y < lh; y++) {
      const ny = y / lh;
      const yTerm = -ny * 18.5 + ph;
      const yTerm2 = -ny * 4.2 + ph * 0.55;
      const yTerm3 = -ny * 31.0 + ph * 1.15;
      const nyLight = 0.04 * ny;
      for (let x = 0; x < lw; x++) {
        const nx = x / lw;
        const warp = Math.sin(ny * 4.2 + nx * 2.0) * 0.55;
        const diag1 = nx * 16.5 + yTerm + warp;
        const diag2 = nx * 6.5 + yTerm2;
        const diag3 = nx * 28.0 + yTerm3;
        const w3 = Math.sin(diag3) * 0.10;
        const crease = Math.cos(diag1) * 0.48 + Math.cos(diag2) * 0.34 + w3 * 0.45;
        const lightPlane = clamp(1.01 - 0.16 * nx + nyLight, 0.80, 1.03);
        const foldAmp = mix(0.45, 1.0, smooth(span(nx, 0.25, 0.65)));
        const foldMod = clamp(1.00 + foldAmp * (crease * 0.165 - (crease < 0 ? crease * crease * 0.10 : 0)), 0.70, 1.15);
        const gVal = Math.min(255, Math.max(0, Math.round(lightPlane * foldMod * normDiv * 255)));
        const idx = (y * lw + x) * 4;
        ld[idx] = gVal;
        ld[idx + 1] = gVal;
        ld[idx + 2] = gVal;
        ld[idx + 3] = 255;
      }
    }
    lBuf.ctx.putImageData(lBuf.img, 0, 0);

    fCtx.globalCompositeOperation = 'multiply';
    fCtx.imageSmoothingEnabled = true;
    fCtx.imageSmoothingQuality = 'high';
    fCtx.drawImage(lBuf.canvas, 0, 0, rw, rh);

    // Subtle crisp 1:1 native woven linen + film micro-grain (eliminates hazy plastic CG look!)
    const grain = getLinenGrain();
    if (!texCache.linenPattern) {
      texCache.linenPattern = fCtx.createPattern(grain, 'repeat');
    }
    if (texCache.linenPattern) {
      fCtx.globalCompositeOperation = 'overlay';
      fCtx.globalAlpha = 0.17;
      fCtx.fillStyle = texCache.linenPattern;
      fCtx.fillRect(0, 0, rw, rh);
      fCtx.globalAlpha = 1;
    }
    fCtx.globalCompositeOperation = 'source-over';
    fCtx.restore();
    return buf.canvas;
  }

  // Verified 18-point England/brush silhouette keyframes (measured directly from REF 998.60s -> 1003.10s!)
  const POLY_260 = [
    [0.415, 0.485], [0.485, 0.475], [0.500, 0.450], [0.560, 0.440], [0.635, 0.433],
    [0.692, 0.368], [0.720, 0.310], [0.734, 0.249], [0.734, 0.180], [0.730, 0.125],
    [0.650, 0.035], [0.527, 0.086], [0.455, 0.175], [0.428, 0.231], [0.442, 0.315],
    [0.400, 0.345], [0.390, 0.415], [0.390, 0.415]
  ];
  const POLY_305 = [
    [0.416, 0.662], [0.515, 0.715], [0.549, 0.646], [0.558, 0.560], [0.566, 0.482],
    [0.600, 0.440], [0.648, 0.402], [0.715, 0.358], [0.776, 0.312], [0.785, 0.147],
    [0.715, -0.01], [0.465, -0.01], [0.375, 0.125], [0.335, 0.233], [0.350, 0.310],
    [0.322, 0.421], [0.365, 0.530], [0.365, 0.530]
  ];
  const POLY_350 = [
    [0.315, 0.778], [0.605, 0.735], [0.612, 0.710], [0.592, 0.635], [0.576, 0.565],
    [0.588, 0.464], [0.605, 0.425], [0.635, 0.401], [0.748, 0.412], [0.807, 0.280],
    [0.766, -0.01], [0.415, -0.01], [0.330, 0.095], [0.268, 0.200], [0.295, 0.315],
    [0.295, 0.463], [0.330, 0.535], [0.330, 0.535]
  ];
  const POLY_395 = [
    [0.273, 0.740], [0.675, 0.745], [0.655, 0.700], [0.625, 0.665], [0.603, 0.625],
    [0.587, 0.489], [0.605, 0.435], [0.635, 0.401], [0.745, 0.455], [0.840, 0.320],
    [0.805, -0.01], [0.320, -0.01], [0.245, 0.125], [0.223, 0.265], [0.265, 0.370],
    [0.290, 0.580], [0.235, 0.645], [0.235, 0.645]
  ];
  const POLY_440 = [
    [0.245, 0.960], [0.662, 0.875], [0.710, 0.725], [0.655, 0.675], [0.612, 0.628],
    [0.612, 0.515], [0.622, 0.450], [0.640, 0.411], [0.773, 0.504], [0.870, 0.287],
    [0.874, -0.02], [0.247, -0.02], [0.189, 0.215], [0.250, 0.356], [0.255, 0.560],
    [0.168, 0.625], [0.262, 0.740], [0.263, 0.860]
  ];
  const POLY_485 = [
    [0.192, 0.990], [0.625, 0.960], [0.745, 0.740], [0.695, 0.690], [0.647, 0.650],
    [0.621, 0.510], [0.635, 0.450], [0.687, 0.410], [0.799, 0.529], [0.895, 0.300],
    [0.924, -0.02], [0.214, -0.02], [0.159, 0.230], [0.225, 0.347], [0.223, 0.575],
    [0.130, 0.660], [0.258, 0.740], [0.255, 0.860]
  ];
  const POLY_530 = [
    [0.150, 0.990], [0.660, 0.999], [0.759, 0.883], [0.695, 0.811], [0.791, 0.736],
    [0.660, 0.642], [0.640, 0.486], [0.684, 0.412], [0.840, 0.542], [0.973, 0.295],
    [0.914, -0.02], [0.202, -0.02], [0.120, 0.197], [0.203, 0.353], [0.186, 0.565],
    [0.096, 0.660], [0.252, 0.740], [0.250, 0.860]
  ];
  const POLY_575 = [
    [0.025, 0.999], [0.845, 0.999], [0.854, 0.771], [0.755, 0.710], [0.698, 0.661],
    [0.679, 0.510], [0.695, 0.455], [0.715, 0.429], [0.835, 0.575], [0.935, 0.530],
    [1.010, -0.02], [0.135, -0.02], [0.073, 0.190], [0.152, 0.340], [0.110, 0.535],
    [0.032, 0.630], [0.025, 0.750], [0.025, 0.880]
  ];
  const POLY_620 = [
    [-0.01, 1.03], [1.02, 1.03], [0.99, 0.865], [0.88, 0.745], [0.79, 0.655],
    [0.763, 0.565], [0.865, 0.605], [0.965, 0.615], [1.02, 0.565], [1.03, 0.320],
    [1.03, -0.03], [0.098, -0.03], [0.085, 0.085], [0.012, 0.185], [0.110, 0.315],
    [0.055, 0.405], [-0.01, 0.575], [-0.01, 0.820]
  ];
  const POLY_710 = [
    [-0.02, 1.05], [1.03, 1.05], [0.985, 0.795], [0.905, 0.720], [0.822, 0.648],
    [0.830, 0.595], [0.995, 0.620], [1.04, 0.580], [1.04, 0.480], [1.04, 0.280],
    [1.04, -0.03], [0.055, -0.03], [0.052, 0.075], [-0.01, 0.165], [0.045, 0.295],
    [-0.01, 0.375], [-0.02, 0.620], [-0.02, 0.820]
  ];

  const MASK_KEYS = [
    [2.20, POLY_260.map(([x, y]) => [mix(0.56, x, 0.12), mix(0.24, y, 0.12)])],
    [2.60, POLY_260],
    [3.05, POLY_305],
    [3.50, POLY_350],
    [3.95, POLY_395],
    [4.40, POLY_440],
    [4.85, POLY_485],
    [5.30, POLY_530],
    [5.75, POLY_575],
    [6.20, POLY_620],
    [7.10, POLY_710],
    [7.60, POLY_710]
  ];

  function interpPoly(sec) {
    if (sec <= MASK_KEYS[0][0]) return MASK_KEYS[0][1];
    for (let i = 1; i < MASK_KEYS.length; i++) {
      const [t1, p1] = MASK_KEYS[i];
      if (sec <= t1) {
        const [t0, p0] = MASK_KEYS[i - 1];
        const e = smooth(span(sec, t0, t1));
        return p0.map(([x, y], k) => [mix(x, p1[k][0], e), mix(y, p1[k][1], e)]);
      }
    }
    return MASK_KEYS[MASK_KEYS.length - 1][1];
  }

  // 100% PROCEDURAL high-res (640x360) crisp dry-brush England reveal mask
  // (16x more pixels than v6's 160x90 mask -> razor-crisp painted bristle edges, CORS-safe destination-in!)
  function applyBrushRevealMask(flagCanvas, sec) {
    const rw = flagCanvas.width, rh = flagCanvas.height;
    const { fw: sw, fh: sh, noiseL, noiseR } = getBrushField();
    const shapeBuf = getBuf('maskShape', sw, sh);
    const sCtx = shapeBuf.ctx;
    const poly = interpPoly(sec);

    sCtx.clearRect(0, 0, sw, sh);
    sCtx.save();
    if (typeof sCtx.filter === 'string') sCtx.filter = 'blur(4.6px)';
    sCtx.fillStyle = '#fff';
    sCtx.beginPath();
    sCtx.moveTo(poly[0][0] * sw, poly[0][1] * sh);
    for (let i = 1; i < poly.length; i++) {
      sCtx.lineTo(poly[i][0] * sw, poly[i][1] * sh);
    }
    sCtx.closePath();
    sCtx.fill();
    sCtx.restore();

    const sData = sCtx.getImageData(0, 0, sw, sh).data;
    const alphaBuf = getBuf('maskAlpha', sw, sh);
    if (!alphaBuf.img || alphaBuf.img.width !== sw || alphaBuf.img.height !== sh) {
      alphaBuf.img = alphaBuf.ctx.createImageData(sw, sh);
    }
    const out = alphaBuf.img.data;
    const open = smooth(span(sec, 2.22, 2.52));
    const splitX = Math.round(sw * 0.46);
    const total = sw * sh;

    for (let p = 0; p < total; p++) {
      const idx = p * 4;
      const baseA = sData[idx + 3] / 255;
      if (baseA <= 0.002) {
        out[idx + 3] = 0;
        continue;
      }
      if (baseA >= 0.998) {
        out[idx] = 255; out[idx + 1] = 255; out[idx + 2] = 255;
        out[idx + 3] = (open * 255) | 0;
        continue;
      }
      const x = p % sw;
      const isLeft = x < splitX;
      const noiseAmp = isLeft ? noiseL[p] : noiseR[p];
      const gain = isLeft ? 3.1 : 4.8; // tapered crisp horizontal dry-brush strokes (zero fog, zero paper-cut!)
      const a = clamp((baseA - 0.50 + noiseAmp) * gain + 0.5, 0, 1) * open;
      out[idx] = 255;
      out[idx + 1] = 255;
      out[idx + 2] = 255;
      out[idx + 3] = (a * 255) | 0;
    }
    alphaBuf.ctx.putImageData(alphaBuf.img, 0, 0);

    const compBuf = getBuf('flagComp', rw, rh);
    const cCtx = compBuf.ctx;
    cCtx.clearRect(0, 0, rw, rh);
    cCtx.globalCompositeOperation = 'source-over';
    cCtx.drawImage(flagCanvas, 0, 0, rw, rh);
    cCtx.globalCompositeOperation = 'destination-in';
    cCtx.imageSmoothingEnabled = true;
    cCtx.imageSmoothingQuality = 'high';
    cCtx.drawImage(alphaBuf.canvas, 0, 0, rw, rh);
    cCtx.globalCompositeOperation = 'source-over';
    return compBuf.canvas;
  }

  // Exact REF 19th-century 4-4-0 steam locomotive + coal tender + 2 LARGE passenger coaches!
  // Rendered onto reusable offscreen trainBuf so destination-out window cutouts NEVER punch through background!
  function drawSteamTrainToBuffer(w, h, frontX, trackY, color, sec) {
    const rw = Math.max(1, Math.round(w));
    const rh = Math.max(1, Math.round(h));
    const buf = getBuf('train', rw, rh);
    const t = buf.ctx;
    t.clearRect(0, 0, rw, rh);

    const s = h / 720; // exact pixel-matched 720p unit space
    t.save();
    t.translate(frontX, trackY);
    t.scale(s, s);
    t.fillStyle = color;
    t.strokeStyle = color;

    // 2 HUGE passenger coaches (total span ~1040px = 0.8125w @720p)
    const winCenters = [20, 56.5, 94.5, 125.5, 157.5, 194.5, 233];
    const winWidths = [15, 16, 16, 8, 14, 15, 16];
    const coachBodyStarts = [-694, -1017];

    for (const bx of coachBodyStarts) {
      t.fillRect(bx + 12, -24, 231, 6);
      t.fillRect(bx - 12, -26, 279, 3);
      t.fillRect(bx + 121, -24, 12, 16);
      t.fillRect(bx, -72, 255, 48);
      t.fillRect(bx - 25, -95, 300, 19);
      t.fillRect(bx + 6, -76, 10, 4);
      t.fillRect(bx + 122, -76, 10, 4);
      t.fillRect(bx + 238, -76, 10, 4);
      t.save();
      t.globalCompositeOperation = 'destination-out';
      for (let k = 0; k < 7; k++) {
        const ww = winWidths[k];
        t.fillRect(bx + winCenters[k] - ww * 0.5, -69, ww, 21);
      }
      t.restore();
      t.fillRect(bx + 255, -27, 25, 4);
      for (const wx of [bx + 25, bx + 229]) {
        t.beginPath(); t.arc(wx, -13.5, 13.5, 0, Math.PI * 2); t.fill();
        t.save(); t.globalCompositeOperation = 'destination-out';
        t.beginPath(); t.arc(wx, -13.5, 6.2, 0, Math.PI * 2); t.fill();
        t.restore();
        t.fillRect(wx - 6.5, -13.5, 13, 2.4);
        t.fillRect(wx - 1.2, -20, 2.4, 13);
      }
    }

    // Coal tender
    t.fillRect(-418, -28, 165, 5);
    t.fillRect(-388, -60, 126, 36);
    t.fillRect(-397, -63, 138, 4);
    t.fillRect(-262, -29, 17, 5);
    for (const wx of [-383, -350, -311, -279.5]) {
      t.beginPath(); t.arc(wx, -11.5, 11.5, 0, Math.PI * 2); t.fill();
      t.save(); t.globalCompositeOperation = 'destination-out';
      t.beginPath(); t.arc(wx, -11.5, 5.2, 0, Math.PI * 2); t.fill();
      t.restore();
      t.fillRect(wx - 5.5, -12.5, 11, 2);
      t.fillRect(wx - 1, -17, 2, 11);
    }

    // Locomotive cab + boiler + running board
    t.fillRect(-245, -80, 39, 56);
    t.fillRect(-274, -86, 72, 6);
    t.fillRect(-245, -68, 193, 35);
    t.fillRect(-245, -28, 219, 5);

    // 3 domes
    t.fillRect(-196, -86, 18, 20);
    t.beginPath(); t.arc(-187, -86, 9, Math.PI, 0); t.fill();
    t.fillRect(-158, -80, 16, 14);
    t.beginPath(); t.arc(-150, -80, 8, Math.PI, 0); t.fill();
    t.fillRect(-124, -80, 19, 14);
    t.beginPath(); t.arc(-114.5, -80, 9.5, Math.PI, 0); t.fill();

    // Tall flared diamond smokestack (REF matched crown -120, flare -84..-54)
    t.fillRect(-74, -95, 10, 29);
    t.beginPath();
    t.moveTo(-84, -110);
    t.lineTo(-69, -120);
    t.lineTo(-54, -110);
    t.lineTo(-64, -92);
    t.lineTo(-74, -92);
    t.closePath();
    t.fill();

    // Headlamp + front cylinder
    t.fillRect(-56, -90, 11, 21);
    t.fillRect(-84, -36, 26, 22);

    // Slatted triangular cowcatcher
    t.beginPath();
    t.moveTo(-40, -23);
    t.lineTo(4, -2);
    t.lineTo(-40, -2);
    t.closePath();
    t.fill();
    t.save();
    t.globalCompositeOperation = 'destination-out';
    for (let k = 0; k < 4; k++) {
      t.fillRect(-35 + k * 7, -18 + k * 3.5, 3, 12 - k * 2.5);
    }
    t.restore();

    // 2 large spoked drive wheels
    for (const wx of [-221, -154]) {
      t.beginPath(); t.arc(wx, -15.5, 15.5, 0, Math.PI * 2); t.fill();
      t.save(); t.globalCompositeOperation = 'destination-out';
      t.beginPath(); t.arc(wx, -15.5, 7.2, 0, Math.PI * 2); t.fill();
      t.restore();
      t.fillRect(wx - 7.5, -16.7, 15, 2.4);
      t.fillRect(wx - 1.2, -23, 2.4, 15);
    }

    // Animated horizontal connecting rod cycling with wheel rotation
    const wheelAng = (frontX / Math.max(1, 15.5 * s)) * 0.45 + sec * 3.0;
    const rodY = -15.5 + Math.sin(wheelAng) * 5.2;
    const rodXOff = Math.cos(wheelAng) * 4.5;
    t.fillRect(-221 + rodXOff, rodY - 3, 67, 6);
    t.fillRect(-154 + rodXOff, rodY - 2, 74, 4);

    // Front pilot wheels
    for (const wx of [-91, -47]) {
      t.beginPath(); t.arc(wx, -9.5, 9.5, 0, Math.PI * 2); t.fill();
      t.save(); t.globalCompositeOperation = 'destination-out';
      t.beginPath(); t.arc(wx, -9.5, 4.2, 0, Math.PI * 2); t.fill();
      t.restore();
    }

    t.restore();
    return buf.canvas;
  }

  // Exact square archival milestone card (0.3656w x 0.642h, yT=0.076h, yB=0.718h)
  function drawMilestoneCard(ctx, w, h, sec, title, note, sub, portrait) {
    const cw = w * 0.3656, ch = h * 0.6420;
    const xR = w * pwLin(sec, [
      [0.00, 0.558], [0.20, 0.443], [0.35, 0.349], [0.50, 0.281],
      [0.70, 0.191], [0.90, 0.113], [1.10, 0.046], [1.22, -0.02]
    ]);
    if (xR <= -0.01 * w) return;
    const cx = xR - cw;
    const cy = h * 0.076;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.48)';
    ctx.shadowBlur = 18;
    // Aged warm buff paper gradient matching REF #e5d6c2 -> #d4bfa6 -> #ab947c
    const pg = ctx.createLinearGradient(cx, cy, cx, cy + ch);
    pg.addColorStop(0, '#e5d6c2');
    pg.addColorStop(0.55, '#d4bfa6');
    pg.addColorStop(1, '#ab947c');
    ctx.fillStyle = pg;
    ctx.fillRect(cx, cy, cw, ch);
    ctx.shadowBlur = 0;

    // Subtle outer dark edge + single crisp dark inner border at 0.032 cw inset
    ctx.strokeStyle = '#7d634a';
    ctx.lineWidth = Math.max(1.5, cw * 0.005);
    ctx.strokeRect(cx + 1, cy + 1, cw - 2, ch - 2);
    const ins = cw * 0.032;
    ctx.strokeStyle = '#836f59';
    ctx.lineWidth = Math.max(1.5, cw * 0.006);
    ctx.strokeRect(cx + ins, cy + ins, cw - ins * 2, ch - ins * 2);

    // Full-width archival portrait frame (0.032..0.968 cw x 0.032..0.538 ch)
    const px = cx + ins, py = cy + ch * 0.032, pw_ = cw - ins * 2, ph_ = ch * 0.506;
    ctx.fillStyle = '#635547';
    ctx.fillRect(px, py, pw_, ph_);
    if (ready(portrait)) {
      const fit = Math.max(pw_ / portrait.naturalWidth, ph_ / portrait.naturalHeight);
      ctx.save();
      ctx.beginPath(); ctx.rect(px, py, pw_, ph_); ctx.clip();
      ctx.drawImage(
        portrait,
        px + (pw_ - portrait.naturalWidth * fit) * 0.5,
        py + (ph_ - portrait.naturalHeight * fit) * 0.5,
        portrait.naturalWidth * fit,
        portrait.naturalHeight * fit
      );
      ctx.restore();
    } else {
      const vgP = ctx.createRadialGradient(px + pw_ * 0.5, py + ph_ * 0.42, pw_ * 0.05, px + pw_ * 0.5, py + ph_ * 0.5, pw_ * 0.62);
      vgP.addColorStop(0, '#8d7962');
      vgP.addColorStop(1, '#3d3126');
      ctx.fillStyle = vgP;
      ctx.fillRect(px, py, pw_, ph_);
      ctx.fillStyle = '#241b13';
      ctx.beginPath(); ctx.arc(px + pw_ * 0.5, py + ph_ * 0.40, pw_ * 0.145, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(px + pw_ * 0.5, py + ph_ * 0.88, pw_ * 0.25, ph_ * 0.30, 0, Math.PI, 0); ctx.fill();
    }
    ctx.strokeStyle = '#836f59';
    ctx.lineWidth = Math.max(1, cw * 0.004);
    ctx.strokeRect(px, py, pw_, ph_);

    // Bold crimson-burgundy milestone figure (#70040c, width 0.66 cw, baseline 0.692 ch)
    ctx.fillStyle = '#70040c';
    ctx.textAlign = 'center';
    ctx.font = `900 ${(cw * 0.205).toFixed(1)}px "Times New Roman", Georgia, serif`;
    ctx.fillText(String(title || '500,000'), cx + cw * 0.5, cy + ch * 0.692, cw * 0.66);

    // Subtitle line (0.73 cw max, baseline 0.746 ch)
    ctx.fillStyle = '#3b2416';
    ctx.font = `italic 600 ${(cw * 0.030).toFixed(1)}px Georgia, serif`;
    ctx.fillText(String(note || 'people had come to see General Tom Thumb'), cx + cw * 0.5, cy + ch * 0.746, cw * 0.73);

    // "by 1844" caption (baseline 0.852 ch)
    ctx.fillStyle = '#52240c';
    ctx.font = `700 ${(cw * 0.044).toFixed(1)}px Georgia, serif`;
    ctx.fillText(String(sub || 'by 1844'), cx + cw * 0.5, cy + ch * 0.852);

    // Miniature engraved train vignette rule along bottom
    ctx.fillStyle = '#4a3525';
    const ry = cy + ch * 0.935;
    ctx.fillRect(cx + cw * 0.14, ry, cw * 0.72, Math.max(1.2, ch * 0.004));
    const mx = cx + cw * 0.54;
    ctx.fillRect(mx - cw * 0.24, ry - ch * 0.030, cw * 0.10, ch * 0.025);
    ctx.fillRect(mx - cw * 0.12, ry - ch * 0.030, cw * 0.10, ch * 0.025);
    ctx.fillRect(mx, ry - ch * 0.024, cw * 0.06, ch * 0.020);
    ctx.fillRect(mx + cw * 0.07, ry - ch * 0.032, cw * 0.09, ch * 0.028);
    ctx.fillRect(mx + cw * 0.14, ry - ch * 0.048, cw * 0.015, ch * 0.020);
    ctx.restore();
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    if (!ctx || !Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return;
    const c = (rawCfg && typeof rawCfg === 'object') ? rawCfg : {};
    const sec = clamp(Number(time), 0, 1) * DURATION;
    const rayA = safeColor(c.smtRayA, '#950100');
    const rayB = safeColor(c.smtRayB, '#a38207');
    const trainCol = safeColor(c.smtTrainColor, '#f7c809');
    const showVic = c.smtShowVictoria !== 'Off';
    const canLoad = typeof loadImage === 'function';
    const vicUrl = (typeof c.smtVictoriaImg === 'string' && c.smtVictoriaImg) ? c.smtVictoriaImg : ASSET_ROOT + 'queen-victoria.webp';
    const vicImg = (showVic && canLoad) ? loadImage(vicUrl) : null;
    const portrait = (canLoad && typeof c.smtPortrait === 'string' && c.smtPortrait) ? loadImage(c.smtPortrait) : null;
    const customFlag = (canLoad && typeof c.smtCustomFlag === 'string' && c.smtCustomFlag) ? loadImage(c.smtCustomFlag) : null;
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const canFilter = typeof ctx.filter === 'string';

    // 1. Measured 30-ray Crimson & Antique-Gold Sunburst (50/50 duty, CW +0.2098 rad/s, hub pans LEFT!)
    ctx.fillStyle = rayA;
    ctx.fillRect(0, 0, w, h);
    const ox = w * pwLin(sec, [
      [0.00, 0.427], [0.20, 0.355], [0.35, 0.313], [0.50, 0.267],
      [0.75, 0.199], [1.00, 0.154], [1.25, 0.103], [1.50, 0.069],
      [1.75, 0.038], [2.00, 0.015], [2.30, -0.008], [2.60, -0.030],
      [3.05, -0.051], [3.50, -0.060], [3.95, -0.068], [4.85, -0.069],
      [5.30, -0.071], [7.60, -0.075]
    ]);
    const oy = h * 0.580;
    const maxR = Math.hypot(w, h) * 1.45;
    const rays = 30, step = (Math.PI * 2) / rays;
    const rot = 0.015 + 0.2098 * sec; // exact CW 12.02 deg/s
    ctx.save();
    ctx.translate(ox, oy);
    ctx.fillStyle = rayB;
    for (let i = 0; i < rays; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, maxR, rot + i * step, rot + (i + 0.5) * step);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 2. 100% PROCEDURAL Cloth-Waving Flag + Crisp Tapered Dry-Brush Reveal Mask (2.22s -> 7.60s)
    if (sec >= 2.22) {
      const palette = {
        custom: c.smtFlagColorMode === 'Custom colors',
        c1: c.smtFlagColor1,
        c2: c.smtFlagColor2,
        c3: c.smtFlagColor3
      };
      const flagBuf = renderWavingFlag(w, h, sec, typeof c.smtFlag === 'string' ? c.smtFlag : FLAGS[0], customFlag, palette);
      const masked = applyBrushRevealMask(flagBuf, sec);
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(masked, 0, 0, w, h);
      ctx.restore();
      if (capture) {
        const poly = interpPoly(sec);
        let mnX = 1, mxX = 0, mnY = 1, mxY = 0;
        for (const [px, py] of poly) {
          if (px < mnX) mnX = px;
          if (px > mxX) mxX = px;
          if (py < mnY) mnY = py;
          if (py > mxY) mxY = py;
        }
        const bx = clamp(mnX, 0, 1) * w, by = clamp(mnY, 0, 1) * h;
        const bw = (clamp(mxX, 0, 1) - clamp(mnX, 0, 1)) * w;
        const bh = (clamp(mxY, 0, 1) - clamp(mnY, 0, 1)) * h;
        if (bw > 8 && bh > 8) {
          capture({ id: 'flag-map', label: 'Waving Flag Reveal', x: bx + bw * 0.5, y: by + bh * 0.5, width: bw, height: bh, visible: true });
        }
      }
    }

    // 3. Left archival milestone stat card exiting cleanly left (0.00 -> 1.22s)
    drawMilestoneCard(ctx, w, h, sec, c.smtCardTitle, c.smtCardNote, c.smtCardSub, portrait);

    // 4. SINGLE left-anchored asymmetric key-light vignette across Sunburst + Flag + Card!
    ctx.fillStyle = createKeyVignette(ctx, w, h);
    ctx.fillRect(0, 0, w, h);

    // 5. Supplied Queen Victoria Cutout — BEHIND Rail & Train at 5.30s, vignetted in offscreen buffer!
    if (showVic && sec >= 5.21 && ready(vicImg)) {
      const riseY = h * pw(sec, [
        [5.21, 0.94], [5.30, 0.765], [5.50, 0.50], [5.75, 0.275],
        [6.00, 0.148], [6.20, 0.072], [6.60, 0.005], [7.60, 0.000]
      ]);
      const vScale = pw(sec, [[5.21, 0.96], [5.80, 0.985], [6.60, 0.995], [7.60, 1.008]]);
      const fit = Math.max(w / vicImg.naturalWidth, h / vicImg.naturalHeight) * vScale;
      const vw = vicImg.naturalWidth * fit, vh = vicImg.naturalHeight * fit;
      const vx = (w - vw) * 0.5;
      const vy = (h - vh) * 0.5 + riseY;

      const vicBuf = getBuf('vic', w, h);
      const vc = vicBuf.ctx;
      const vbw = vicBuf.canvas.width, vbh = vicBuf.canvas.height;
      vc.clearRect(0, 0, vbw, vbh);
      vc.save();
      vc.imageSmoothingEnabled = true;
      vc.imageSmoothingQuality = 'high';
      if (canFilter) vc.filter = 'brightness(0.98) saturate(0.96)';
      vc.drawImage(vicImg, vx, vy, vw, vh);
      if (canFilter) vc.filter = 'none';
      // Per-context gradient inside Victoria's alpha silhouette
      vc.globalCompositeOperation = 'source-atop';
      vc.fillStyle = createKeyVignette(vc, vbw, vbh);
      vc.fillRect(0, 0, vbw, vbh);
      vc.globalCompositeOperation = 'source-over';
      vc.restore();

      ctx.drawImage(vicBuf.canvas, 0, 0, w, h);

      if (capture) {
        const lx = clamp(vx, 0, w), rx = clamp(vx + vw, 0, w);
        const ty = clamp(vy, 0, h), by = clamp(vy + vh, 0, h);
        const hw = rx - lx, hh = by - ty;
        if (hw > 8 && hh > 8) {
          capture({ id: 'hero-monarch', label: 'Foreground Monarch', x: lx + hw * 0.5, y: ty + hh * 0.5, width: hw, height: hh, visible: true });
        }
      }
    }

    // 6. UN-VIGNETTED Golden Rail + Offscreen 4-4-0 Steam Train (IN FRONT of Victoria at 5.30s!)
    const railAlpha = 1 - smoother(span(sec, 5.35, 5.70));
    if (railAlpha > 0.01) {
      const trackY = h * 0.8722;
      const railH = Math.max(2, h * 0.00556);
      const frontX = w * pwLin(sec, [
        [0.00, 0.873], [0.35, 0.684], [0.50, 0.628], [1.00, 0.501],
        [1.25, 0.479], [1.50, 0.480], [2.00, 0.525], [2.50, 0.617],
        [3.00, 0.745], [3.05, 0.765], [3.50, 0.902], [3.95, 1.067],
        [4.00, 1.079], [4.40, 1.235], [4.85, 1.416], [5.30, 1.591],
        [5.85, 1.820]
      ]);

      ctx.save();
      ctx.globalAlpha = railAlpha;
      ctx.fillStyle = trainCol;
      ctx.fillRect(0, trackY, w, railH);
      const trainCanvas = drawSteamTrainToBuffer(w, h, frontX, trackY, trainCol, sec);
      ctx.drawImage(trainCanvas, 0, 0, w, h);
      ctx.restore();

      const trainLen = 1040 * (h / 720);
      if (capture && frontX > 0 && frontX - trainLen < w) {
        const lx = Math.max(0, frontX - trainLen);
        const rx = Math.min(w, frontX);
        const tw = rx - lx;
        const th = 120 * (h / 720);
        if (tw > 8) {
          capture({ id: 'steam-train', label: 'Steam Train Wipe', x: lx + tw * 0.5, y: trackY - th * 0.5, width: tw, height: th, visible: true });
        }
      }
    }
  }

  window.SunburstMapTrain = { id: 'sunburst-map-train', duration: DURATION, fields, draw };
})();
