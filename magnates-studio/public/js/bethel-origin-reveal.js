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

  const fields = [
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

  function drawGlowingWriteOn(ctx, text, cx, cy, size, progress, opts = {}) {
    if (!text || progress <= 0.002) return;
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
      tctx.shadowColor = 'rgba(18, 12, 4, 0.70)';
      tctx.shadowBlur = size * 0.24;
      tctx.shadowOffsetY = size * 0.05;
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
    // 1. Far Sky / Moody Sunburst Clouds (Z = 4.2: locked early, then gently drifts AFTER 3.8s + visible live cloud drift!)
    const delayedSkyDrop = smoother(span(sec, 3.70, 5.40)) * 0.11;
    const skyP = project(0, -0.46, 4.6, cam, pDepth);
    const liveCloudDriftX = sec * 0.018;
    if (cfg.cloudPreset === 'Golden Horizon Only') {
      drawCover(ctx, imgs.horizonSky, w, h, {
        scale: 1.30 * skyP.scale,
        x: (skyP.dx + liveCloudDriftX) * w,
        y: (skyP.dy - delayedSkyDrop) * h
      });
    } else {
      // Keep the dramatic moody sunburst clouds right behind the farmhouse treetops with alive horizontal drift
      drawCover(ctx, imgs.moodyClouds, w, h, {
        scale: 1.42 * skyP.scale,
        x: (skyP.dx + liveCloudDriftX * 0.65) * w,
        y: (skyP.dy - delayedSkyDrop) * h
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

    // 2. Warm Sun Break Bloom anchored in the far sky plane (Z = 4.0)
    const sunP = project(-0.04, -0.34, 4.2, cam, pDepth);
    drawSunBloom(
      ctx,
      w * (0.48 + sunP.dx + liveCloudDriftX * 0.35),
      h * (0.34 + sunP.dy - delayedSkyDrop * 0.6),
      w * 0.44 * sunP.scale,
      (0.36 + 0.07 * Math.sin(sec * 1.1)) * glow
    );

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

    // 4. Handwritten glowing "1810" anchored in 3D sky space:
    //    - 1.40–2.50s: LARGE & crisp in center clouds (y=0.52*h, pure sky!)
    //    - 2.50–4.45s: rides smoothly up to y=0.145*h cleanly ABOVE the farmhouse roofline!
    const yearWrite = span(sec, 1.40, 2.50);
    const craneP = smoother(span(sec, 2.45, 4.45));
    const yrX = w * (0.50 + (0.00 - cam.x) * 0.42);
    const yrY = h * mix(0.52, 0.145, craneP);
    const yrSize = h * mix(0.27, 0.155, craneP);

    // 5. Hero Farmhouse-v2 cutout (`right_house top_y=0.240`, `left_trees top_y=0.305`):
    //    100% hidden until ~2.45s, rises smoothly through 1:27.75 treetops -> 1:28.40 full farm (matches red arrow!)
    if (ready(imgs.farmhouse)) {
      const pullP = smoother(span(sec, 2.40, 4.45));
      const farmScale = mix(1.18, 1.00, pullP);
      const drawW = w * 1.14 * farmScale;
      const drawH = drawW * (imgs.farmhouse.naturalHeight / imgs.farmhouse.naturalWidth);
      const rawDx = (w - drawW) * 0.5 - cam.x * w * 0.85;
      const dx = Math.min(0, Math.max(w - drawW, rawDx));

      // At settled (drawH ~ 0.64h): topWhenSettled ~ 0.36h -> right_house top sits ~ 0.51h? Wait:
      // drawH = 1.14 * w * (571/1024) = 1.14 * 16/9 * 0.5576 * h = 1.13 * h!
      // So topWhenSettled = h * 1.03 - 1.13h = -0.10h -> right_house top sits at -0.10 + 0.24*1.13 = +0.17h (cleanly below 1810!)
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
    }

    // Draw "1810" cleanly IN FRONT of the horizon haze so it glows crisp & bright above the treetops!
    drawGlowingWriteOn(
      ctx,
      cfg.year,
      yrX,
      yrY,
      yrSize,
      yearWrite,
      {
        color: cfg.yearColor,
        glowColor: 'rgba(250, 206, 80, 0.92)',
        glowPower: glow,
        angle: -0.042,
        weight: '700',
        tracking: 4
      }
    );

    // 6. Location caption ("CONNECTICUT, BETHEL") in near foreground (Z = -0.35: slight parallax over fence/grass)
    const locWrite = span(sec, 4.15, 5.25);
    if (locWrite > 0.01) {
      const locP = project(0.00, 0.00, -0.35, cam, pDepth);
      const legGrad = ctx.createLinearGradient(0, h * 0.72, 0, h);
      legGrad.addColorStop(0, 'rgba(8, 10, 6, 0)');
      legGrad.addColorStop(1, `rgba(8, 10, 6, ${0.42 * smooth(span(locWrite, 0, 0.4))})`);
      ctx.fillStyle = legGrad;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);

      drawGlowingWriteOn(
        ctx,
        cfg.location,
        w * (0.50 + locP.dx * 0.65),
        h * (0.855 + locP.dy * 0.35),
        h * 0.106 * (0.94 + 0.06 * locP.scale),
        locWrite,
        {
          color: cfg.locationColor,
          coreColor: '#fff9e6',
          glowColor: 'rgba(255, 234, 158, 0.72)',
          glowPower: glow * 0.75,
          shadowDark: true,
          angle: -0.008,
          weight: '700',
          tracking: 2
        }
      );
    }

    // Floating golden dust motes
    drawDustMotes(ctx, w, h, sec, smooth(span(sec, 2.5, 4.5)) * 0.55, 18);

    // Subtle dark opening cloud floor (never pure dead black on paused t=0)
    const fadeIn = mix(0.28, 1.0, smoother(span(sec, 0.0, 1.32)));
    if (fadeIn < 0.999) {
      ctx.fillStyle = `rgba(6, 7, 10, ${1 - fadeIn})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // Scene B — continuous camera deceleration & gentle dolly push-in on the young boy
  function drawSceneB(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam) {
    const pushP = easeOut(span(sec, 6.20, 8.40));
    const panSettle = (cam.x - 0.140) * -0.55; // gently finishes horizontal whip into center

    drawCover(ctx, imgs.horizonSky, w, h, {
      scale: 1.08 + pushP * 0.05,
      x: (panSettle * 0.3 - pushP * 0.012 * pDepth) * w,
      y: -h * 0.04
    });

    drawSunBloom(ctx, w * 0.44, h * 0.35, w * 0.46, 0.42 * glow, '255, 236, 182');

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
      ctx.shadowColor = 'rgba(255, 230, 168, 0.25)';
      ctx.shadowBlur = 18 * glow;
      ctx.drawImage(imgs.boy, bx, by, bw, bh);
      ctx.restore();
    }

    if (ready(imgs.wildflowers)) {
      const sway = Math.sin(sec * 1.6) * w * 0.008;
      const flScale = mix(1.06, 1.18, pushP);
      const fw = w * flScale;
      const fh = fw * (imgs.wildflowers.naturalHeight / imgs.wildflowers.naturalWidth);
      const fx = (w - fw) * 0.5 + sway + panSettle * w * 1.0 * pDepth;
      const fy = h - fh * mix(0.68, 0.78, pushP);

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
    ctx.globalAlpha = 0.24 * clamp(grade, 0, 1.4);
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
    const sec = clamp(time, 0, 1) * DURATION;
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

    const cam = evalCamera(sec, pDepth);

    // Dual-trunk oak tree wipe timed precisely to REF 1:30.20 (5.87s) -> 1:31.20 (6.87s)
    const wipeStart = 5.90;
    const wipeEnd = 7.02;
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
        const th = h * 1.56;
        const tw = th * (imgs.oakTree.naturalWidth / imgs.oakTree.naturalHeight);
        // Primary dark silhouette trunk enters left at 1:30.50 (splitX ~ 0.28w), sweeping smoothly across!
        const tx = splitX - tw * 0.58;
        const ty = -h * 0.08;
        const canFilter = typeof ctx.filter === 'string';
        const vel = Math.sin(wipeP * Math.PI);

        // Trailing secondary dark trunk wider to the left so the boy frames cleanly between both trunks at 1:30.80!
        const trailX = tx - w * 0.80;
        if (trailX + tw > -40 && trailX < w + 40) {
          ctx.save();
          if (canFilter) ctx.filter = 'brightness(0.24) contrast(1.28)';
          ctx.drawImage(imgs.oakTree, trailX, ty + h * 0.04, tw * 0.92, th * 0.96);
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
        if (canFilter) ctx.filter = 'brightness(0.30) contrast(1.25)';
        ctx.drawImage(imgs.oakTree, tx, ty, tw, th);
        ctx.restore();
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
