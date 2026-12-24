(() => {
  const root = '/assets/bethel-origin-reveal/';
  const DURATION = 8.4;

  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeOut = t => { const x = clamp(t); return 1 - Math.pow(1 - x, 3); };

  // C1-continuous monotone cubic Hermite (PCHIP) spline — zero overshoot, zero kinks!
  function evalPchip(ks, vs, t) {
    const n = ks.length;
    if (t <= ks[0]) return vs[0];
    if (t >= ks[n - 1]) return vs[n - 1];
    const h = new Array(n - 1);
    const d = new Array(n - 1);
    for (let i = 0; i < n - 1; i++) {
      h[i] = Math.max(1e-5, ks[i + 1] - ks[i]);
      d[i] = (vs[i + 1] - vs[i]) / h[i];
    }
    const m = new Array(n);
    m[0] = d[0];
    m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) {
      m[i] = (d[i - 1] * d[i] > 0) ? (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]) : 0;
    }
    let idx = 0;
    for (let i = 0; i < n - 1; i++) {
      if (t >= ks[i] && t <= ks[i + 1]) { idx = i; break; }
    }
    const s = (t - ks[idx]) / h[idx];
    const s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * vs[idx]
      + (s3 - 2 * s2 + s) * h[idx] * m[idx]
      + (-2 * s3 + 3 * s2) * vs[idx + 1]
      + (s3 - s2) * h[idx] * m[idx + 1];
  }

  // Unified 3D camera rig fitted to 0.15s OpenCV quadrant optical-flow & treeline-tip tracking
  // of "The Freak Show Billionaire" (84.33s – 92.73s):
  //  - 0.00–1.72s: Pure drifting sunlit moody clouds (no trees, no text yet)
  //  - 1.72–2.77s: "1810" writes on ALONE in sky; very first tree tips barely peek at 2.6–2.9s
  //  - 2.92–5.32s: Long silky 2.4s crane-down + pull-back (peak divZ=-24.7 at ~4.0s); sky follows with delay after 3.8s!
  //  - 5.32–6.75s: Continuous horizontal whip into oak tree wipe (farmhouse clamped wide so zero right-edge gap!)
  const CAM_T = [0.00, 1.55, 2.25, 2.75, 3.25, 3.75, 4.15, 4.65, 5.20, 5.70, 6.20, 6.80, 8.40];
  // Vertical crane position (world Y: very negative = high in pure sky, 0.0 = settled wide farm)
  const CAM_Y = [-0.88, -0.84, -0.78, -0.68, -0.52, -0.32, -0.15, -0.05, -0.01, 0.00, 0.00, 0.00, 0.00];
  // Dolly zoom (high = close-up in clouds/roofs, 1.00 = full wide revealing fence & cow)
  const CAM_Z = [1.58, 1.56, 1.52, 1.46, 1.38, 1.26, 1.13, 1.04, 1.00, 1.00, 1.01, 1.06, 1.13];
  // Continuous horizontal drift / whip flowing seamlessly into the tree wipe
  const CAM_X = [0.00, 0.00, 0.00, -0.006, -0.010, -0.006, 0.00, 0.004, 0.016, 0.058, 0.098, 0.118, 0.125];

  function evalCamera(sec, pDepth) {
    const rawY = evalPchip(CAM_T, CAM_Y, sec);
    const rawZ = evalPchip(CAM_T, CAM_Z, sec);
    const rawX = evalPchip(CAM_T, CAM_X, sec);
    return {
      x: rawX,
      y: rawY,
      zoom: 1 + (rawZ - 1) * Math.max(0.35, pDepth)
    };
  }

  // Single unified 3D perspective projection for every layer in the rig
  function project(worldX, worldY, layerZ, cam, pDepth) {
    const factor = 1 / Math.max(0.28, 1 + layerZ * 0.48 * pDepth);
    const scale = 1 + (cam.zoom - 1) * factor;
    const dx = (worldX - cam.x) * factor;
    const dy = (worldY - cam.y) * factor;
    return { dx, dy, scale, factor };
  }

  // Studio-compatible field tuples: [key, label, ...]
  const photo = (key, label) => [key, label, 'image', null, null, ''];
  const range = (key, label, min, max, value, step = 0.05) => [key, label, min, max, step, value];

  const CLOUD_PRESETS = [
    'Preset Cumulus + Moody',
    'Moody Sunburst Only',
    'Golden Horizon Only'
  ];

  // 5 coordinated continuous C1 3D camera rig presets selectable in the inspector bar
  const MOTION_PRESETS = [
    'Classic Crane Down + Tree Wipe',
    'Reverse Meadow → Sky',
    'Diagonal Drift Right-to-Left',
    'Slow Orbit Zoom-In',
    'Low-Angle Hero Rise'
  ];

  const fields = [
    ['boMotion', '3D Camera Motion', MOTION_PRESETS],
    ['boYear', 'Sky year / title', '1810'],
    ['boLocation', 'Location caption', 'CONNECTICUT, BETHEL'],
    ['boYearColor', 'Year glow color', '#fbe178'],
    ['boLocationColor', 'Location color', '#fff5d6'],
    ['boCloudPreset', 'Cloud preset', CLOUD_PRESETS],
    photo('boMoodyClouds', 'Replace moody clouds'),
    photo('boHorizonSky', 'Replace horizon sky'),
    photo('boFarmhouse', 'Replace farmhouse cutout'),
    photo('boOakTree', 'Replace wipe tree cutout'),
    photo('boBoy', 'Replace hero boy cutout'),
    photo('boWildflowers', 'Replace wildflowers foreground'),
    range('boParallax', '2.5D parallax depth', 0, 2, 1.15, 0.05),
    range('boGlow', 'Text bloom & sun glow', 0, 1.5, 1.0, 0.05),
    range('boFilmGrade', '35mm warmth & grain', 0, 1.5, 1.0, 0.05)
  ];

  let grainCanvas = null;
  let scratchText = null;

  function ensureGrain() {
    if (grainCanvas) return grainCanvas;
    const c = document.createElement('canvas');
    c.width = 160;
    c.height = 160;
    const g = c.getContext('2d');
    const img = g.createImageData(c.width, c.height);
    let seed = 181077;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(rnd() * 255);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 26;
    }
    g.putImageData(img, 0, 0);
    grainCanvas = c;
    return c;
  }

  function ensureScratch(cur, w, h) {
    if (!cur || cur.width !== w || cur.height !== h) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return c;
    }
    const g = cur.getContext('2d');
    g.clearRect(0, 0, w, h);
    return cur;
  }

  function ready(img) {
    return img && img.complete && img.naturalWidth > 0;
  }

  function drawCover(ctx, img, w, h, opts = {}) {
    if (!ready(img)) return;
    const scale = opts.scale ?? 1;
    const ox = opts.x ?? 0;
    const oy = opts.y ?? 0;
    const ax = opts.ax ?? 0.5;
    const ay = opts.ay ?? 0.5;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const base = Math.max(w / iw, h / ih) * scale;
    const dw = iw * base;
    const dh = ih * base;
    const dx = (w - dw) * ax + ox;
    const dy = (h - dh) * ay + oy;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  // Smooth organic calligraphic Bézier digit paths (1 -> 8 -> 1 -> 0, with 0 drawing bottom->right->top!)
  const DIGIT_PATHS = {
    '1': [
      [[0.18, 0.28], [0.40, 0.14], [0.58, 0.08], [0.48, 0.50], [0.38, 0.90]],
      [[0.16, 0.91], [0.42, 0.89], [0.68, 0.86]]
    ],
    '8': [
      [[0.58, 0.12], [0.30, 0.10], [0.22, 0.28], [0.34, 0.44], [0.54, 0.50], [0.76, 0.64], [0.72, 0.84], [0.46, 0.94], [0.22, 0.84], [0.18, 0.64], [0.38, 0.50], [0.66, 0.38], [0.76, 0.22], [0.62, 0.10]]
    ],
    '0': [
      [[0.18, 0.78], [0.42, 0.92], [0.70, 0.84], [0.84, 0.56], [0.78, 0.24], [0.56, 0.10], [0.30, 0.18], [0.16, 0.48], [0.18, 0.78]]
    ]
  };

  // Subdivide control points smoothly via Catmull-Rom so digits render as silky curves (zero polygon corners!)
  function densifySmooth(pts, segs = 6) {
    if (pts.length < 3) return pts;
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        out.push([x, y]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  function strokePolylineProg(ctx, pts, p) {
    if (p <= 0.002 || pts.length < 2) return null;
    const lens = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i][0] - pts[i - 1][0];
      const dy = pts[i][1] - pts[i - 1][1];
      const l = Math.hypot(dx, dy);
      lens.push(l);
      total += l;
    }
    const target = total * clamp(p);
    let acc = 0;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    let tip = pts[0];
    for (let i = 0; i < lens.length; i++) {
      if (acc + lens[i] <= target) {
        ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
        tip = pts[i + 1];
        acc += lens[i];
      } else {
        const f = lens[i] > 1e-5 ? (target - acc) / lens[i] : 0;
        tip = [mix(pts[i][0], pts[i + 1][0], f), mix(pts[i][1], pts[i + 1][1], f)];
        ctx.lineTo(tip[0], tip[1]);
        break;
      }
    }
    ctx.stroke();
    return tip;
  }

  function drawHandwrittenYear(ctx, text, cx, cy, size, progress, opts = {}) {
    if (!text || progress <= 0.002) return false;
    const chars = String(text).split('');
    // Use bespoke layered pen strokes strictly when every char is in DIGIT_PATHS (e.g. "1810")
    if (!chars.every(ch => DIGIT_PATHS[ch])) return false;
    const glowPower = opts.glowPower ?? 1;
    const color = opts.color || '#fde46c';
    const angle = opts.angle ?? -0.045;
    const cellW = size * 0.84;
    const cellH = size * 0.96;
    const gap = size * 0.14;
    const totalW = chars.length * cellW + (chars.length - 1) * gap;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    // Natural handwritten italic slant matching REF 1810
    ctx.transform(1, 0, -0.20, 1, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const canFilter = typeof ctx.filter === 'string';

    // 3 layered passes for true multi-layer neon-pen glow + silky smooth texture
    const passes = [
      { blur: size * 0.28 * glowPower, width: size * 0.205, stroke: 'rgba(252, 206, 68, 0.52)', alpha: 0.92 },
      { blur: size * 0.09 * glowPower, width: size * 0.118, stroke: color, alpha: 0.97 },
      { blur: 0, width: size * 0.046, stroke: '#fffee8', alpha: 0.99 }
    ];

    passes.forEach(ps => {
      ctx.save();
      ctx.globalAlpha = ps.alpha;
      ctx.strokeStyle = ps.stroke;
      ctx.lineWidth = Math.max(1.6, ps.width);
      if (canFilter && ps.blur > 0.6) ctx.filter = `blur(${ps.blur.toFixed(1)}px)`;
      else if (canFilter) ctx.filter = 'none';
      chars.forEach((ch, ci) => {
        // Staggered per-digit reveal synced precisely to REF 1:26.05 -> 1:27.35!
        const cp = smoother(span(progress, ci * 0.20, Math.min(1.0, ci * 0.20 + 0.40)));
        if (cp <= 0.002) return;
        const ox = -totalW * 0.5 + ci * (cellW + gap);
        const oy = -cellH * 0.5;
        const strokes = DIGIT_PATHS[ch];
        strokes.forEach((st, si) => {
          const sp = span(cp, si / strokes.length, (si + 1) / strokes.length);
          const smoothPts = densifySmooth(st, 6);
          const worldPts = smoothPts.map(([px, py]) => [ox + px * cellW, oy + py * cellH]);
          strokePolylineProg(ctx, worldPts, sp);
        });
      });
      ctx.restore();
    });

    // Subtle moving glowing pen tip spark during active writing
    if (progress > 0.02 && progress < 0.985 && glowPower > 0.1) {
      const ci = Math.min(chars.length - 1, Math.floor(progress * chars.length));
      const ch = chars[ci];
      const ox = -totalW * 0.5 + ci * (cellW + gap);
      const oy = -cellH * 0.5;
      const st = DIGIT_PATHS[ch][0];
      const tipIdx = Math.min(st.length - 1, Math.floor(clamp((progress * chars.length) % 1) * st.length));
      const tx = ox + st[tipIdx][0] * cellW;
      const ty = oy + st[tipIdx][1] * cellH;
      const rad = size * 0.36;
      const g = ctx.createRadialGradient(tx, ty, 0, tx, ty, rad);
      g.addColorStop(0, 'rgba(255, 252, 224, 0.75)');
      g.addColorStop(0.4, 'rgba(252, 214, 92, 0.35)');
      g.addColorStop(1, 'rgba(252, 214, 92, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(tx, ty, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    return true;
  }

  function drawGlowingWriteOn(ctx, text, cx, cy, size, progress, opts = {}) {
    if (!text || progress <= 0.002) return;
    if (opts.useDigitStrokes && drawHandwrittenYear(ctx, text, cx, cy, size, progress, opts)) return;
    const p = clamp(progress);
    const color = opts.color || '#fbe178';
    const glowColor = opts.glowColor || 'rgba(250, 204, 72, 0.85)';
    const glowPower = opts.glowPower ?? 1;
    const angle = opts.angle ?? 0;
    const weight = opts.weight || '700';
    const fontFamily = opts.font || "'Caveat', 'Segoe Print', 'Bradley Hand', 'Brush Script MT', Georgia, cursive";
    const tracking = opts.tracking ?? 0;
    const alpha = opts.alpha ?? 1;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;
    ctx.font = `${weight} ${size}px ${fontFamily}`;
    if ('letterSpacing' in ctx && tracking) ctx.letterSpacing = `${tracking}px`;

    const metrics = ctx.measureText(text);
    const tw = Math.max(size * 1.2, metrics.width + size * 0.65);
    const th = size * 2.2;
    const revealW = tw * smoother(p);

    scratchText = ensureScratch(scratchText, Math.ceil(tw), Math.ceil(th));
    const tctx = scratchText.getContext('2d');
    tctx.save();
    tctx.translate(scratchText.width * 0.5, scratchText.height * 0.5);
    tctx.font = `${weight} ${size}px ${fontFamily}`;
    tctx.textAlign = 'center';
    tctx.textBaseline = 'middle';
    if ('letterSpacing' in tctx && tracking) tctx.letterSpacing = `${tracking}px`;

    if (opts.shadowDark) {
      tctx.save();
      tctx.shadowColor = 'rgba(18, 12, 4, 0.48)';
      tctx.shadowBlur = size * 0.22;
      tctx.shadowOffsetY = size * 0.04;
      tctx.fillStyle = color;
      tctx.fillText(text, 0, 0);
      tctx.restore();
    }

    if (glowPower > 0.05) {
      tctx.save();
      tctx.shadowColor = glowColor;
      tctx.shadowBlur = size * 0.44 * glowPower;
      tctx.fillStyle = color;
      tctx.globalAlpha = 0.52;
      tctx.fillText(text, 0, 0);
      tctx.restore();

      tctx.save();
      tctx.shadowColor = glowColor;
      tctx.shadowBlur = size * 0.16 * glowPower;
      tctx.strokeStyle = glowColor;
      tctx.lineWidth = Math.max(1.2, size * 0.032);
      tctx.lineJoin = 'round';
      tctx.globalAlpha = 0.48;
      tctx.strokeText(text, 0, 0);
      tctx.restore();
    }

    tctx.fillStyle = opts.coreColor || color;
    tctx.fillText(text, 0, 0);

    if (p < 0.995) {
      const feather = Math.max(18, size * 0.42);
      const edgeX = -scratchText.width * 0.5 + revealW;
      tctx.globalCompositeOperation = 'destination-in';
      const mask = tctx.createLinearGradient(edgeX - feather, 0, edgeX + feather * 0.45, 0);
      mask.addColorStop(0, 'rgba(0,0,0,1)');
      mask.addColorStop(1, 'rgba(0,0,0,0)');
      tctx.fillStyle = mask;
      tctx.fillRect(-scratchText.width * 0.5, -scratchText.height * 0.5, scratchText.width, scratchText.height);
    }
    tctx.restore();

    ctx.drawImage(scratchText, -scratchText.width * 0.5, -scratchText.height * 0.5);

    if (p > 0.02 && p < 0.985 && glowPower > 0.1) {
      const tipX = -tw * 0.5 + revealW;
      const tipAlpha = Math.sin(p * Math.PI) * 0.72 * glowPower * alpha;
      const rad = size * 0.55;
      const grad = ctx.createRadialGradient(tipX, 0, 0, tipX, 0, rad);
      grad.addColorStop(0, `rgba(255, 250, 210, ${tipAlpha})`);
      grad.addColorStop(0.35, `rgba(251, 212, 92, ${tipAlpha * 0.5})`);
      grad.addColorStop(1, 'rgba(251, 212, 92, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(tipX, 0, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawSunBloom(ctx, x, y, r, alpha, tint = '255, 232, 168') {
    if (alpha <= 0.005) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${tint}, ${alpha})`);
    g.addColorStop(0.32, `rgba(${tint}, ${alpha * 0.45})`);
    g.addColorStop(0.7, `rgba(${tint}, ${alpha * 0.12})`);
    g.addColorStop(1, `rgba(${tint}, 0)`);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDustMotes(ctx, w, h, sec, alpha, seedBase = 41) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 22; i++) {
      const s = seedBase + i * 19.7;
      const fx = ((Math.sin(s * 1.37) * 0.5 + 0.5) + sec * (0.009 + (i % 5) * 0.003)) % 1;
      const fy = ((Math.cos(s * 2.13) * 0.5 + 0.5) - sec * (0.007 + (i % 4) * 0.002) + 2) % 1;
      const rad = (0.002 + (i % 3) * 0.0014) * w;
      const twinkle = 0.5 + 0.5 * Math.sin(sec * 2.1 + s);
      ctx.fillStyle = `rgba(255, 236, 178, ${alpha * (0.18 + 0.45 * twinkle)})`;
      ctx.beginPath();
      ctx.arc(fx * w, fy * h, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Scene A — driven by ONE unified 3D camera rig (every layer projected by its Z depth!)
  function drawSceneA(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam) {
    // 1. Far Sky / Moody Sunburst Clouds with continuous downward sky-swipe motion (1:24.0 -> 1:27.5)
    const skySwipeDown = smoother(span(sec, 0.0, 2.95)) * 0.22;
    const delayedSkyDrop = smoother(span(sec, 3.70, 5.40)) * 0.11;
    const skyP = project(0, -0.46, 4.6, cam, pDepth);
    const liveCloudDriftX = sec * 0.018;
    if (cfg.cloudPreset === 'Golden Horizon Only') {
      drawCover(ctx, imgs.horizonSky, w, h, {
        scale: 1.34 * skyP.scale,
        x: (skyP.dx + liveCloudDriftX) * w,
        y: (skyP.dy + skySwipeDown - delayedSkyDrop) * h
      });
    } else {
      // Keep the dramatic moody sunburst clouds drifting smoothly downward while 1810 writes on!
      drawCover(ctx, imgs.moodyClouds, w, h, {
        scale: 1.46 * skyP.scale,
        x: (skyP.dx + liveCloudDriftX * 0.65) * w,
        y: (skyP.dy + skySwipeDown - delayedSkyDrop) * h
      });
      // Soft golden atmospheric tint near horizon as the camera lowers into the valley
      const valleyWarm = smooth(span(cam.y, -0.58, -0.02));
      if (valleyWarm > 0.01) {
        const g = ctx.createLinearGradient(0, 0, 0, h * 0.72);
        g.addColorStop(0, `rgba(255, 224, 152, ${0.06 * valleyWarm})`);
        g.addColorStop(0.55, `rgba(248, 214, 138, ${0.18 * valleyWarm})`);
        g.addColorStop(1, `rgba(240, 200, 120, ${0.24 * valleyWarm})`);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h * 0.72);
        ctx.restore();
      }
    }

    // 2. Warm Sun Break Bloom anchored higher-left & center-top (matches user red arrows at 1:29.60!)
    const sunP = project(-0.04, -0.34, 4.2, cam, pDepth);
    drawSunBloom(
      ctx,
      w * (0.48 + sunP.dx + liveCloudDriftX * 0.35),
      h * (0.34 + sunP.dy - delayedSkyDrop * 0.6),
      w * 0.44 * sunP.scale,
      (0.36 + 0.07 * Math.sin(sec * 1.1)) * glow
    );
    // Soft warm sunlit sky lift across upper-left & upper-right behind rooftops (clears 72-loss dark corner!)
    const skyLift = smooth(span(cam.y, -0.45, -0.02));
    if (skyLift > 0.01) {
      drawSunBloom(ctx, w * 0.16, h * 0.18, w * 0.42, 0.38 * skyLift * glow, '255, 240, 198');
      drawSunBloom(ctx, w * 0.84, h * 0.18, w * 0.34, 0.24 * skyLift * glow, '255, 236, 190');
    }

    // 3. Preset layered clouds drifting visibly across the sky for true 2.5D atmosphere
    if (cfg.cloudPreset === 'Preset Cumulus + Moody') {
      const midP = project(-0.03, -0.38, 3.3, cam, pDepth);
      ctx.save();
      ctx.globalAlpha = 0.38;
      drawCover(ctx, imgs.cloudOvercast, w, h, {
        scale: 1.56 * midP.scale,
        x: (midP.dx + sec * 0.024) * w,
        y: (midP.dy - delayedSkyDrop * 0.85) * h
      });
      ctx.restore();

      const lowP = project(0.05, -0.28, 2.5, cam, pDepth);
      const lowFade = 1 - smooth(span(cam.y, -0.30, -0.02)) * 0.55;
      ctx.save();
      ctx.globalAlpha = 0.30 * lowFade;
      drawCover(ctx, imgs.cloudCumulus, w, h, {
        scale: 1.54 * lowP.scale,
        x: (lowP.dx - sec * 0.020) * w,
        y: (lowP.dy - delayedSkyDrop * 1.05) * h
      });
      ctx.restore();
    }

    // 4. Handwritten glowing "1810" locked onto exact 50/50 overlap coordinates across 1:26.50 -> 1:29.60!
    const yearWrite = span(sec, 1.32, 2.75);
    const craneP = smoother(span(sec, 2.76, 4.38));
    const yrX = w * (mix(0.455, 0.480, craneP) + (0.00 - cam.x) * 0.42);
    const yrY = h * mix(0.555, 0.138, craneP);
    const yrSize = h * mix(0.278, 0.155, craneP);

    // 5. Hero Farmhouse-v2 cutout: pure sky until ~2.85s (1:27.18s), treetops peek at 1:27.60s -> full farm by 1:28.9s!
    if (ready(imgs.farmhouse)) {
      const pullP = smoother(span(sec, 2.88, 4.65));
      const farmScale = mix(1.18, 1.00, pullP);
      const drawW = w * 1.14 * farmScale;
      const drawH = drawW * (imgs.farmhouse.naturalHeight / imgs.farmhouse.naturalWidth);
      const rawDx = (w - drawW) * 0.5 - cam.x * w * 0.85;
      const dx = Math.min(0, Math.max(w - drawW, rawDx));

      const topWhenSettled = h * 1.03 - drawH;
      const topWhenHidden = h * 0.82;
      const farmTopY = mix(topWhenHidden, topWhenSettled, pullP);
      if (farmTopY < h + 20) {
        ctx.drawImage(imgs.farmhouse, dx, farmTopY, drawW, drawH);
      }

      // Soft warm horizon bloom from top edge down past the trees (zero hard horizontal seam!)
      const haze = ctx.createLinearGradient(0, 0, 0, h * 0.65);
      haze.addColorStop(0, 'rgba(255, 232, 178, 0)');
      haze.addColorStop(0.55, 'rgba(255, 232, 178, 0.08)');
      haze.addColorStop(1, 'rgba(255, 232, 178, 0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, w, h * 0.65);

      // 5b. Near-Foreground Left & Right 3D Depth-Framing Oak Trees (anchored tightly to outer edges so sunlit sky stays open!)
      if (ready(imgs.oakTree) && pullP > 0.05) {
        const treeIn = smoother(span(pullP, 0.08, 0.88));
        const ftH = h * mix(1.32, 1.14, pullP);
        const ftW = ftH * (imgs.oakTree.naturalWidth / imgs.oakTree.naturalHeight);
        const canFilter = typeof ctx.filter === 'string';
        ctx.save();
        ctx.globalAlpha = treeIn * 0.34;
        if (canFilter) ctx.filter = 'brightness(0.32) contrast(1.16) blur(2.0px)';
        const leftTx = -ftW * mix(0.92, 0.96, pullP);
        ctx.drawImage(imgs.oakTree, leftTx, -ftH * 0.04 + mix(h * 0.06, 0, treeIn), ftW, ftH);
        ctx.save();
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
        const rightTx = -ftW * mix(0.92, 0.96, pullP);
        ctx.drawImage(imgs.oakTree, rightTx, -ftH * 0.06 + mix(h * 0.08, 0, treeIn), ftW, ftH);
        ctx.restore();
        ctx.restore();
      }
    }

    // Draw "1810" with multi-layer rounded handwritten pen strokes cleanly IN FRONT of the horizon haze!
    drawGlowingWriteOn(
      ctx,
      cfg.year,
      yrX,
      yrY,
      yrSize,
      yearWrite,
      {
        useDigitStrokes: true,
        color: cfg.yearColor,
        glowColor: 'rgba(250, 206, 80, 0.94)',
        glowPower: glow,
        angle: -0.055,
        weight: '700',
        tracking: 4
      }
    );

    // 6. Location caption ("CONNECTICUT, BETHEL") — skipped during wipe since wipe overlay renders it cleanly in front of the trunk!
    const locWrite = span(sec, 4.15, 5.25);
    if (locWrite > 0.01 && sec < 5.90) {
      const locP = project(0.00, 0.00, -0.35, cam, pDepth);
      const legGrad = ctx.createLinearGradient(0, h * 0.72, 0, h);
      legGrad.addColorStop(0, 'rgba(8, 10, 6, 0)');
      legGrad.addColorStop(1, `rgba(8, 10, 6, ${0.34 * smooth(span(locWrite, 0, 0.4))})`);
      ctx.fillStyle = legGrad;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);

      drawGlowingWriteOn(
        ctx,
        cfg.location,
        w * (0.50 + locP.dx * 0.65),
        h * (0.798 + locP.dy * 0.35),
        h * 0.120 * (0.94 + 0.06 * locP.scale),
        locWrite,
        {
          color: cfg.locationColor,
          coreColor: '#fff6d2',
          glowColor: 'rgba(255, 232, 152, 0.76)',
          glowPower: glow * 0.80,
          shadowDark: true,
          angle: -0.018,
          weight: '700',
          tracking: 3
        }
      );
    }

    // Floating golden dust motes
    drawDustMotes(ctx, w, h, sec, smooth(span(sec, 2.5, 4.5)) * 0.55, 18);

    // Soft top-to-bottom dark sky swipe veil (matches REF 1:24.00 -> 1:25.25 unveiling sunlit clouds!)
    const swipeOut = smoother(span(sec, 0.0, 1.26));
    if (swipeOut < 0.995) {
      const veilTop = mix(-h * 0.15, h * 0.95, swipeOut);
      const vg = ctx.createLinearGradient(0, veilTop - h * 0.35, 0, veilTop + h * 0.38);
      vg.addColorStop(0, `rgba(6, 7, 10, ${(1 - swipeOut * 0.88).toFixed(3)})`);
      vg.addColorStop(0.65, `rgba(6, 7, 10, ${(0.48 * (1 - swipeOut)).toFixed(3)})`);
      vg.addColorStop(1, 'rgba(6, 7, 10, 0)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // Scene B — continuous camera deceleration & gentle dolly push-in on the young boy
  function drawSceneB(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam) {
    const pushP = easeOut(span(sec, 6.20, 8.40));
    const panSettle = (cam.x - 0.140) * -0.55; // gently finishes horizontal whip into center

    // v15: Cool olive-grey overcast stormy sky matching REF 1:31.70!
    ctx.save();
    if (typeof ctx.filter === 'string') ctx.filter = 'brightness(0.90) contrast(1.04) saturate(0.62)';
    drawCover(ctx, imgs.horizonSky, w, h, {
      scale: 1.08 + pushP * 0.05,
      x: (panSettle * 0.3 - pushP * 0.012 * pDepth) * w,
      y: -h * 0.04
    });
    ctx.restore();
    // Soft overcast ceiling gradient across upper sky (leaves central cloud break glowing softly)
    const stormTop = ctx.createLinearGradient(0, 0, 0, h * 0.38);
    stormTop.addColorStop(0, 'rgba(30, 34, 34, 0.42)');
    stormTop.addColorStop(0.55, 'rgba(34, 36, 34, 0.18)');
    stormTop.addColorStop(1, 'rgba(30, 34, 34, 0)');
    ctx.fillStyle = stormTop;
    ctx.fillRect(0, 0, w, h * 0.38);
    // Single restrained warm horizon break low behind the boy's shoulders
    drawSunBloom(ctx, w * 0.48, h * 0.46, w * 0.46, 0.24 * glow, '248, 232, 186');

    if (ready(imgs.cloudHorizon)) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      drawCover(ctx, imgs.cloudHorizon, w, h, {
        scale: 1.22,
        x: (w * 0.04 + panSettle * 0.5 * w - pushP * w * 0.025 * pDepth),
        y: -h * 0.14
      });
      ctx.restore();
    }

    if (ready(imgs.farmhouse)) {
      ctx.save();
      const canBlur = typeof ctx.filter === 'string';
      if (canBlur) ctx.filter = 'blur(7px) brightness(0.86) saturate(0.68)';
      drawCover(ctx, imgs.farmhouse, w, h, {
        scale: 1.28 + pushP * 0.06,
        x: (w * 0.08 + panSettle * 0.7 * w - pushP * w * 0.02 * pDepth),
        y: h * 0.06,
        ay: 0.72
      });
      if (canBlur) ctx.filter = 'none';
      ctx.restore();

      const mist = ctx.createLinearGradient(0, h * 0.2, 0, h * 0.78);
      mist.addColorStop(0, 'rgba(255, 240, 198, 0.16)');
      mist.addColorStop(0.6, 'rgba(248, 224, 152, 0.14)');
      mist.addColorStop(1, 'rgba(42, 46, 20, 0.18)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, w, h);
    }

    if (ready(imgs.boy)) {
      const boyZoom = mix(0.96, 1.09, pushP);
      const iw = imgs.boy.naturalWidth;
      const ih = imgs.boy.naturalHeight;
      const bh = h * 1.12 * boyZoom;
      const bw = bh * (iw / ih);
      const bx = w * 0.495 - bw * 0.5 + panSettle * w * 0.45 * pDepth;
      const by = h * mix(0.145, 0.105, pushP);

      drawSunBloom(ctx, bx + bw * 0.5, by + bh * 0.22, bw * 0.65, 0.26 * glow, '255, 232, 165');

      ctx.save();
      ctx.shadowColor = 'rgba(255, 230, 168, 0.22)';
      ctx.shadowBlur = 12 * glow;
      ctx.drawImage(imgs.boy, bx, by, bw, bh);
      ctx.restore();
    }

    if (ready(imgs.wildflowers)) {
      const sway = Math.sin(sec * 1.6) * w * 0.008;
      const flScale = mix(1.06, 1.18, pushP);
      const fw = w * flScale;
      const fh = fw * (imgs.wildflowers.naturalHeight / imgs.wildflowers.naturalWidth);
      const fx = (w - fw) * 0.5 + sway + panSettle * w * 1.0 * pDepth;
      const fy = h - fh * mix(0.72, 0.82, pushP);

      ctx.save();
      const canBlur = typeof ctx.filter === 'string';
      if (canBlur) ctx.filter = 'blur(2.2px)';
      ctx.drawImage(imgs.wildflowers, fx, fy, fw, fh);
      if (canBlur) ctx.filter = 'none';
      ctx.restore();
    }

    drawDustMotes(ctx, w, h, sec, 0.65, 73);
  }

  function applyFilmFinish(ctx, w, h, sec, grade) {
    if (grade <= 0.02) return;
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, h * 0.28, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `rgba(10, 8, 5, ${0.42 * clamp(grade, 0, 1.4)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = `rgba(255, 218, 148, ${0.09 * clamp(grade, 0, 1.4)})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    const grain = ensureGrain();
    ctx.save();
    // Smoother, cleaner 35mm texture (down from 0.24 -> 0.11 per user feedback!)
    ctx.globalAlpha = 0.11 * clamp(grade, 0, 1.4);
    const ox = Math.floor((sec * 24) % 7) * 19;
    const oy = Math.floor((sec * 24) % 5) * 23;
    const pat = ctx.createPattern(grain, 'repeat');
    if (pat) {
      ctx.translate(-ox, -oy);
      ctx.fillStyle = pat;
      ctx.fillRect(ox, oy, w, h);
    }
    ctx.restore();
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const motion = MOTION_PRESETS.includes(c.boMotion) ? c.boMotion : MOTION_PRESETS[0];
    const normT = clamp(time, 0, 1);
    // Drive reverse mode cleanly along the exact same coordinated 3D spline backward!
    const effT = motion === 'Reverse Meadow → Sky' ? (1 - normT) : normT;
    const sec = effT * DURATION;
    const pDepth = Number(c.boParallax ?? 1.15);
    const glow = Number(c.boGlow ?? 1.0);
    const grade = Number(c.boFilmGrade ?? 1.0);

    const cfg = {
      year: (c.boYear ?? '1810').toString(),
      location: (c.boLocation ?? 'CONNECTICUT, BETHEL').toString(),
      yearColor: c.boYearColor || '#fbe178',
      locationColor: c.boLocationColor || '#fff5d6',
      cloudPreset: c.boCloudPreset || CLOUD_PRESETS[0]
    };

    const imgs = {
      moodyClouds: loadImage(c.boMoodyClouds || root + 'moody-clouds.webp'),
      horizonSky: loadImage(c.boHorizonSky || root + 'horizon-sky.webp'),
      farmhouse: loadImage(c.boFarmhouse || root + 'farmhouse-v2.webp'),
      oakTree: loadImage(c.boOakTree || root + 'oak-tree.webp'),
      boy: loadImage(c.boBoy || root + 'boy-cutout.webp'),
      wildflowers: loadImage(c.boWildflowers || root + 'wildflowers.webp'),
      cloudCumulus: loadImage('/assets/cloud-cumulus.png'),
      cloudOvercast: loadImage('/assets/cloud-overcast.png'),
      cloudHorizon: loadImage('/assets/cloud-cumulus-horizon.png')
    };

    const baseCam = evalCamera(sec, pDepth);
    // Coordinate alternate 3D camera rigs smoothly on top of the same continuous PCHIP spline
    const cam = { x: baseCam.x, y: baseCam.y, zoom: baseCam.zoom };
    if (motion === 'Diagonal Drift Right-to-Left') {
      cam.x = baseCam.x + mix(0.085, -0.075, smoother(normT));
      cam.y = baseCam.y + mix(-0.08, 0.04, smoother(normT));
      cam.zoom = baseCam.zoom * mix(1.06, 1.12, smoother(normT));
    } else if (motion === 'Slow Orbit Zoom-In') {
      cam.x = baseCam.x + Math.sin(normT * Math.PI * 1.15) * 0.055;
      cam.y = baseCam.y * 0.72;
      cam.zoom = baseCam.zoom * mix(1.00, 1.24, smoother(normT));
    } else if (motion === 'Low-Angle Hero Rise') {
      cam.x = baseCam.x * 0.65;
      cam.y = baseCam.y + mix(0.24, -0.14, smoother(normT));
      cam.zoom = baseCam.zoom * mix(1.16, 1.02, smoother(normT));
    }

    // Dual-trunk oak tree whip timed to nail BOTH 1:30.50 (far left) AND 1:30.80 (boy clear on left, trunk right!)
    const wipeStart = 5.98;
    const wipeEnd = 6.76;
    const wipeP = smoother(span(sec, wipeStart, wipeEnd));

    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, w, h);

    if (sec < wipeStart) {
      drawSceneA(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam);
    } else if (sec > wipeEnd) {
      drawSceneB(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam);
    } else {
      const splitX = mix(-w * 0.16, w * 1.16, wipeP);

      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.max(0, splitX), 0, w - Math.max(0, splitX), h);
      ctx.clip();
      drawSceneA(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, Math.min(w, Math.max(0, splitX)), h);
      ctx.clip();
      drawSceneB(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam);
      ctx.restore();

      if (ready(imgs.oakTree)) {
        const th = h * 1.48;
        const tw = th * (imgs.oakTree.naturalWidth / imgs.oakTree.naturalHeight);
        // Primary dark silhouette trunk balanced cleanly between 1:30.50 (far left) and 1:30.80 (right of boy!)
        const tx = splitX - tw * 0.56;
        const ty = -h * 0.06;
        const canFilter = typeof ctx.filter === 'string';
        const vel = Math.sin(wipeP * Math.PI);

        // Trailing secondary narrow trunk clipped cleanly to slim bark strip on extreme left edge
        const trailX = tx - w * 0.78;
        if (trailX + tw * 0.48 > -40 && trailX < w + 40) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(trailX + tw * 0.39, 0, tw * 0.14, h);
          ctx.clip();
          if (canFilter) ctx.filter = 'brightness(0.24) contrast(1.28)';
          ctx.drawImage(imgs.oakTree, trailX, ty + h * 0.02, tw * 0.92, th * 0.98);
          ctx.restore();
        }

        if (vel > 0.08) {
          for (let g = -2; g <= 2; g++) {
            if (g === 0) continue;
            ctx.save();
            ctx.globalAlpha = (0.14 - Math.abs(g) * 0.04) * vel;
            if (canFilter) ctx.filter = 'brightness(0.28) contrast(1.22)';
            ctx.drawImage(imgs.oakTree, tx + g * w * 0.018 * vel, ty, tw, th);
            ctx.restore();
          }
        }

        ctx.save();
        if (canFilter) ctx.filter = 'brightness(0.28) contrast(1.26)';
        ctx.drawImage(imgs.oakTree, tx, ty, tw, th);
        ctx.restore();

        // Subtle high overhanging canopy arches (kept high so boy's head & sky stay crisp at 1:30.80!)
        const branchAlpha = Math.sin(wipeP * Math.PI) * 0.32;
        if (branchAlpha > 0.04) {
          ctx.save();
          ctx.globalAlpha = branchAlpha;
          if (canFilter) ctx.filter = 'brightness(0.24) contrast(1.28)';
          ctx.drawImage(imgs.oakTree, -tw * 0.20 + wipeP * w * 0.08, -th * 0.50, tw * 0.72, th * 0.54);
          ctx.translate(w, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(imgs.oakTree, -tw * 0.24 + (1 - wipeP) * w * 0.06, -th * 0.48, tw * 0.68, th * 0.52);
          ctx.restore();
        }

        // Clip "CONNECTICUT, BETHEL" strictly to Scene A right side of trunk so Scene B boy stays 100% clean (matches REF 1:30.80 "CUT, B"!)
        const locPersist = 1 - smooth(span(sec, 6.45, 6.80));
        if (locPersist > 0.04) {
          const locP = project(0.00, 0.00, -0.35, cam, pDepth);
          ctx.save();
          ctx.beginPath();
          ctx.rect(Math.max(0, splitX - tw * 0.06), 0, w, h);
          ctx.clip();
          drawGlowingWriteOn(
            ctx,
            cfg.location,
            w * (0.50 + locP.dx * 0.65),
            h * (0.798 + locP.dy * 0.35),
            h * 0.120 * (0.94 + 0.06 * locP.scale),
            1.0,
            {
              color: cfg.locationColor,
              coreColor: '#fff6d2',
              glowColor: 'rgba(255, 232, 152, 0.76)',
              glowPower: glow * 0.80,
              shadowDark: true,
              alpha: locPersist * 0.90,
              angle: -0.018,
              weight: '700',
              tracking: 3
            }
          );
          ctx.restore();
        }
      } else {
        const wg = ctx.createLinearGradient(splitX - 60, 0, splitX + 60, 0);
        wg.addColorStop(0, 'rgba(10,12,8,0)');
        wg.addColorStop(0.5, 'rgba(10,12,8,0.92)');
        wg.addColorStop(1, 'rgba(10,12,8,0)');
        ctx.fillStyle = wg;
        ctx.fillRect(splitX - 60, 0, 120, h);
      }
    }

    applyFilmFinish(ctx, w, h, sec, grade);
  }

  window.BethelOriginReveal = {
    id: 'bethel-origin-reveal',
    duration: DURATION,
    fields,
    draw
  };
})();
