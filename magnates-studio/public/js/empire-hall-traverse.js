(() => {
  const root = '/assets/empire-hall-traverse/';
  const DURATION = 10.63;

  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };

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

  const MOTION_PRESETS = [
    'Classic 3-Room Traverse',
    'Reverse Gallery → Crowd',
    'Slow Documentary Drift'
  ];

  const photo = (key, label) => [key, label, 'image', null, null, ''];
  const range = (key, label, min, max, value, step = 0.05) => [key, label, min, max, step, value];

  const fields = [
    ['ehMotion', 'Camera motion', MOTION_PRESETS],
    range('ehParallax', '2.5D parallax depth', 0.4, 2.0, 1.0, 0.05),
    range('ehGlow', 'Sunbeams & window glow', 0, 1.6, 1.0, 0.05),
    range('ehMotionBlur', 'Whip transition blur', 0, 1.6, 1.0, 0.05),
    ['ehRedMarksOn', 'Red highlight scribbles', ['On', 'Off']],
    ['ehRedColor', 'Highlight scribble color', '#c83434'],
    range('ehGrain', 'Film grain & vignette', 0, 1.6, 0.85, 0.05),
    photo('ehPalaceSky', 'Replace palace & sky'),
    photo('ehCrowdGroup', 'Replace crowd group cutout'),
    photo('ehCrowdHero', 'Replace hero silhouette cutout'),
    photo('ehTreeWipe', 'Replace sunlit tree wipe'),
    photo('ehBookcase', 'Replace bookcase pillar'),
    photo('ehDeskMan', 'Replace seated man & desk'),
    photo('ehMuseumHall', 'Replace museum hall'),
    photo('ehCurator', 'Replace exhibit reveal photo'),
    photo('ehGalleryVault', 'Replace vaulted gallery photo')
  ];

  let grainCanvas = null;
  function ensureGrain() {
    if (grainCanvas) return grainCanvas;
    const c = document.createElement('canvas');
    c.width = 160; c.height = 160;
    const g = c.getContext('2d');
    const img = g.createImageData(160, 160);
    let seed = 29191;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(rnd() * 255);
      img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v;
      img.data[i + 3] = 24;
    }
    g.putImageData(img, 0, 0);
    grainCanvas = c;
    return c;
  }

  const ready = img => img && img.complete && img.naturalWidth > 0;

  function drawCover(ctx, img, w, h, opts = {}) {
    if (!ready(img)) return;
    const scale = opts.scale ?? 1;
    const ox = opts.x ?? 0;
    const oy = opts.y ?? 0;
    const ax = opts.ax ?? 0.5;
    const ay = opts.ay ?? 0.5;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const base = Math.max(w / iw, h / ih) * scale;
    const dw = iw * base, dh = ih * base;
    ctx.drawImage(img, (w - dw) * ax + ox, (h - dh) * ay + oy, dw, dh);
  }

  function drawSunBloom(ctx, x, y, r, alpha, tint = '255, 226, 152') {
    if (alpha <= 0.008) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${tint}, ${alpha.toFixed(3)})`);
    g.addColorStop(0.38, `rgba(${tint}, ${(alpha * 0.42).toFixed(3)})`);
    g.addColorStop(1, `rgba(${tint}, 0)`);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDustMotes(ctx, w, h, sec, alpha, seedBase = 71) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 20; i++) {
      const s = seedBase + i * 17.3;
      const fx = ((Math.sin(s * 1.37) * 0.5 + 0.5) - sec * (0.012 + (i % 5) * 0.003) + 2) % 1;
      const fy = ((Math.cos(s * 2.13) * 0.5 + 0.5) - sec * (0.008 + (i % 4) * 0.002) + 2) % 1;
      const rad = (0.0018 + (i % 3) * 0.0014) * w;
      const tw = 0.45 + 0.55 * Math.sin(sec * 2.4 + s);
      ctx.fillStyle = `rgba(255, 232, 176, ${(alpha * tw * 0.5).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(fx * w, fy * h, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Heavy directional horizontal whip-pan streak draw (7-pass horizontal streak + base optical blur!)
  function drawWhipSprite(ctx, img, x, y, dw, dh, velBlur, opts = {}) {
    if (!ready(img)) return;
    const canFilter = typeof ctx.filter === 'string';
    const bAmt = clamp(velBlur, 0, 1.6);
    const bright = opts.brightness ?? 1.0;
    const extraFilter = opts.filter || '';
    const solidDarkCore = !!opts.solidDarkCore;
    const coreRgb = opts.coreRgb || '20, 13, 8';
    const coreAlpha = opts.coreAlpha ?? 0.96;
    const baseBlur = opts.baseBlur ?? 3.8;

    // Optional solid/warm feathered backing behind wipe occluders so bright outgoing scenes NEVER bleed through gaps!
    if (solidDarkCore) {
      ctx.save();
      const pad = dw * 0.14;
      const g = ctx.createLinearGradient(x - pad, 0, x + dw + pad, 0);
      g.addColorStop(0.00, `rgba(${coreRgb}, 0)`);
      g.addColorStop(0.18, `rgba(${coreRgb}, ${coreAlpha.toFixed(2)})`);
      g.addColorStop(0.82, `rgba(${coreRgb}, ${coreAlpha.toFixed(2)})`);
      g.addColorStop(1.00, `rgba(${coreRgb}, 0)`);
      ctx.fillStyle = g;
      ctx.fillRect(x - pad, y, dw + pad * 2, dh);
      ctx.restore();
    }

    if (bAmt > 0.08) {
      const steps = [-3, -2, -1, 1, 2, 3];
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i];
        ctx.save();
        ctx.globalAlpha = (0.24 - Math.abs(s) * 0.048) * Math.min(1, bAmt);
        const f = `${extraFilter} blur(${(1.2 + Math.abs(s) * 1.15 * bAmt).toFixed(1)}px) brightness(${bright.toFixed(2)})`.trim();
        if (canFilter) ctx.filter = f;
        ctx.drawImage(img, x + s * dw * 0.052 * bAmt, y, dw, dh);
        ctx.restore();
      }
    }
    ctx.save();
    const mainF = `${extraFilter} blur(${(Math.max(0.6, bAmt * baseBlur)).toFixed(1)}px) brightness(${bright.toFixed(2)})`.trim();
    if (canFilter) ctx.filter = mainF;
    ctx.drawImage(img, x, y, dw, dh);
    if (canFilter) ctx.filter = 'none';
    ctx.restore();
  }

  // Draw an animated partial quadratic/bezier stroke for procedural red highlight scribbles in Shot 3
  function drawScribbleArc(ctx, x0, y0, cx, cy, x1, y1, prog, color, lineW) {
    const p = clamp(prog);
    if (p <= 0.01) return;
    const steps = 28;
    const maxI = Math.max(2, Math.floor(steps * p));
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineW;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(0,0,0,0.42)';
    ctx.shadowBlur = 4;
    ctx.beginPath();
    for (let i = 0; i <= maxI; i++) {
      const t = i / steps;
      const m = 1 - t;
      const px = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const py = m * m * y0 + 2 * m * t * cy + t * t * y1;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  // SCENE 1 (0.00s -> 3.95s): Golden Palace + Sky + Cheering Crowd Group + Top-Hat Hero Silhouette
  function drawScene1(ctx, w, h, sec, imgs, pDepth, glow, mBlur, layers, capture) {
    const panP = smoother(span(sec, 0.20, 3.65));
    const whipP = Math.pow(span(sec, 2.38, 3.45), 1.55);
    const bgPanX = (-0.07 * panP - 0.18 * whipP * pDepth) * w;
    const canFilter = typeof ctx.filter === 'string';

    // Optical opening rack-focus blur (deep 6.5px at 0.85s -> crisp 0.75px by 1.32s so 1.40s stays razor sharp!)
    const openBlur = mix(6.5, 0.75, smoother(span(sec, 0.55, 1.32)));
    const whipStreak = whipP * mBlur;
    const treeSkyWash = smoother(span(sec, 2.66, 3.16));
    const whipLower = smoother(span(sec, 2.55, 3.12));

    // 1. Golden Palace + bright overcast sky (warm champagne exposure matching REF p90 ~210!)
    const bgL = layers['palace-sky'] || {};
    if (!bgL.hidden) {
      ctx.save();
      if (canFilter) {
        const pBright = mix(0.86, 1.24, panP);
        ctx.filter = `blur(${(openBlur + whipStreak * 3.8).toFixed(1)}px) brightness(${pBright.toFixed(2)}) contrast(1.16) sepia(0.11) saturate(0.92)`;
      }
      drawCover(ctx, imgs.palaceSky, w, h, {
        scale: 1.24 + panP * 0.08,
        x: bgPanX - w * 0.06 + Number(bgL.x || 0) * w,
        y: h * (0.01 - panP * 0.04) + Number(bgL.y || 0) * h
      });
      if (canFilter) ctx.filter = 'none';
      ctx.restore();

      // When the sunlit tree whips past (2.66s -> 4.10s), bathe sky in bright warm backlit morning cream-amber!
      if (treeSkyWash > 0.02) {
        const tg = ctx.createLinearGradient(0, 0, w, h * 0.90);
        tg.addColorStop(0.0, `rgba(232, 206, 134, ${(0.72 * treeSkyWash).toFixed(3)})`);
        tg.addColorStop(0.45, `rgba(255, 240, 196, ${(0.88 * treeSkyWash).toFixed(3)})`);
        tg.addColorStop(1.0, `rgba(248, 232, 186, ${(0.74 * treeSkyWash).toFixed(3)})`);
        ctx.fillStyle = tg;
        ctx.fillRect(0, 0, w, h);
      }

      // Bright overcast morning sky lift on upper-left sky peak (warm ivory, pushing p90 -> ~210!)
      drawSunBloom(ctx, w * 0.24, h * 0.14, w * 0.62, 0.62 * glow, '255, 246, 224');
      // Subtle cool taupe shadow darkening along palace bottom base to anchor crowd silhouettes
      const baseG = ctx.createLinearGradient(0, h * 0.52, 0, h);
      baseG.addColorStop(0, 'rgba(18, 16, 18, 0)');
      baseG.addColorStop(1, `rgba(10, 9, 9, ${(0.58 * (1 - treeSkyWash * 0.65)).toFixed(3)})`);
      ctx.fillStyle = baseG;
      ctx.fillRect(0, h * 0.52, w, h * 0.48);

      if (capture) {
        capture({ id: 'palace-sky', label: 'Palace & Sky Backdrop', x: w * 0.5, y: h * 0.38, width: w, height: h * 0.72, visible: true, image: imgs.palaceSky });
      }
    }

    // 2. Full-width dense cheering crowd group cutout (drops lower & thins slightly during tree whip so sky shines through!)
    const cgL = layers['crowd-group'] || {};
    if (ready(imgs.crowdGroup) && !cgL.hidden) {
      const riseP = smoother(span(sec, 0.08, 1.32));
      const cgW = w * 1.44 * Number(cgL.scale ?? 1);
      const cgH = cgW * (imgs.crowdGroup.naturalHeight / Math.max(1, imgs.crowdGroup.naturalWidth));
      const cgX = -w * 0.22 + bgPanX * 1.25 * pDepth + Number(cgL.x || 0) * w;
      const cgY = h * (mix(0.68, 0.38, riseP) + whipLower * 0.24) + Number(cgL.y || 0) * h;

      ctx.save();
      ctx.globalAlpha = mix(1.0, 0.58, whipLower);
      if (canFilter) {
        const cb = mix(1.8, 0.9, smoother(span(sec, 0.65, 1.50))) + whipStreak * 4.5;
        ctx.filter = `brightness(${mix(0.11, 0.30, whipLower).toFixed(2)}) sepia(${(whipLower * 0.85).toFixed(2)}) blur(${cb.toFixed(1)}px)`;
      }
      ctx.drawImage(imgs.crowdGroup, cgX, cgY, cgW, cgH);
      ctx.drawImage(imgs.crowdGroup, cgX - w * 0.42, cgY + h * 0.04, cgW * 0.85, cgH * 0.90);
      ctx.drawImage(imgs.crowdGroup, cgX + w * 0.52, cgY + h * 0.02, cgW * 0.85, cgH * 0.92);
      if (canFilter) ctx.filter = 'none';
      ctx.fillStyle = whipLower > 0.25 ? '#261a10' : '#090807';
      ctx.fillRect(-w * 0.3, cgY + cgH - 6, w * 1.6, h);
      ctx.restore();

      if (capture) {
        capture({ id: 'crowd-group', label: 'Crowd Silhouette Row', x: w * 0.5, y: Math.min(h * 0.72, cgY + cgH * 0.5), width: w, height: Math.min(h, cgH), visible: true, image: imgs.crowdGroup });
      }
    }

    // 3. Sweeping blurred foreground arms during opening (0.35->1.42s)
    if (ready(imgs.crowdHero) && sec < 1.45) {
      const opP = span(sec, 0.35, 1.42);
      const opAlpha = Math.sin(clamp(opP) * Math.PI) * 0.84;
      if (opAlpha > 0.02) {
        const oh = h * 1.18;
        const ow = oh * (imgs.crowdHero.naturalWidth / Math.max(1, imgs.crowdHero.naturalHeight));
        const ox = w * mix(0.28, -0.36, smoother(opP));
        const oy = h * mix(0.20, 0.44, smoother(opP));
        ctx.save();
        ctx.globalAlpha = opAlpha;
        if (canFilter) ctx.filter = `blur(${(mix(4.2, 2.0, opP) * Math.max(0.5, mBlur)).toFixed(1)}px) brightness(0.10)`;
        ctx.drawImage(imgs.crowdHero, ox, oy, ow, oh);
        ctx.restore();
      }
    }

    // 4. Foreground Top-Hat Hero Silhouette raising both fists (drops slightly lower during tree whip!)
    const heroL = layers['crowd-hero'] || {};
    if (ready(imgs.crowdHero) && !heroL.hidden && sec >= 1.10) {
      const hIn = smoother(span(sec, 1.10, 1.98));
      const hH = h * 0.76 * Number(heroL.scale ?? 1);
      const hW = hH * (imgs.crowdHero.naturalWidth / Math.max(1, imgs.crowdHero.naturalHeight));
      const hX = w * mix(0.84, 0.72, hIn) + bgPanX * 1.65 * pDepth - hW * 0.5 + Number(heroL.x || 0) * w;
      const hY = h * (mix(0.70, 0.28, hIn) + whipLower * 0.22) + Number(heroL.y || 0) * h;

      ctx.save();
      ctx.globalAlpha = mix(1.0, 0.55, whipLower);
      if (canFilter) {
        const hb = 0.9 + whipStreak * 5.0;
        ctx.filter = `brightness(${mix(0.09, 0.26, whipLower).toFixed(2)}) sepia(${(whipLower * 0.7).toFixed(2)}) blur(${hb.toFixed(1)}px)`;
      }
      ctx.drawImage(imgs.crowdHero, hX, hY, hW, hH);
      if (canFilter) ctx.filter = 'none';
      ctx.restore();

      if (capture) {
        capture({ id: 'crowd-hero', label: 'Top-Hat Hero Silhouette', x: hX + hW * 0.5, y: hY + hH * 0.5, width: hW, height: hH, visible: true, image: imgs.crowdHero });
      }
    }

    // 5. Sunlit golden-olive leafy tree wipe rushing LEFT (positioned on LEFT X=-10..44% @ 3.28s, heavy whip blur, trailing left edge at 3.82s!)
    const treeL = layers['tree-wipe'] || {};
    if (ready(imgs.treeWipe) && !treeL.hidden && sec >= 2.48 && sec <= 4.18) {
      const tp = span(sec, 2.48, 4.16);
      const tH = h * 1.32;
      const tW = tH * (imgs.treeWipe.naturalWidth / Math.max(1, imgs.treeWipe.naturalHeight));
      // Faster early sweep so center sky opens up by 3.28s while left foliage lingers past 3.82s!
      const tx = mix(w * 0.62, -tW * 0.84, Math.pow(smoother(tp), 0.72)) + Number(treeL.x || 0) * w;
      const ty = -h * 0.22 + Number(treeL.y || 0) * h;
      const vel = Math.sin(clamp(tp) * Math.PI) * mBlur;
      drawWhipSprite(ctx, imgs.treeWipe, tx, ty, tW, tH, Math.max(0.85, vel * 1.55), {
        brightness: 1.55,
        baseBlur: 3.6,
        filter: 'sepia(0.36) saturate(1.24)'
      });
      if (capture) {
        capture({ id: 'tree-wipe', label: 'Sunlit Tree Wipe', x: tx + tW * 0.5, y: h * 0.45, width: tW * 0.85, height: h * 0.9, visible: true, image: imgs.treeWipe });
      }
    }

    drawDustMotes(ctx, w, h, sec, 0.35 * glow, 19);
  }

  // SCENE 2 (3.60s -> 6.45s): Man in Fedora at Desk in front of Procedural Victorian Arched Windows
  function drawScene2(ctx, w, h, sec, imgs, pDepth, glow, mBlur, layers, capture) {
    const glide = span(sec, 3.60, 6.20);
    const driftX = mix(0.08, -0.14, glide);
    const pushS = mix(1.00, 1.08, smoother(glide));
    const canFilter = typeof ctx.filter === 'string';

    // 1. Soft warm-sepia estate sky & garden behind window glass (slightly warmer, -3 green tint!)
    const skyG = ctx.createLinearGradient(0, 0, 0, h * 0.72);
    skyG.addColorStop(0, '#a89f96');
    skyG.addColorStop(0.38, '#d9c6ab');
    skyG.addColorStop(0.76, '#cda87b');
    skyG.addColorStop(1, '#3a3326');
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, w, h);

    // Soft blurred distant garden domes & sunlit trees drifting slowly behind glass
    ctx.save();
    if (canFilter) ctx.filter = 'blur(3.2px)';
    ctx.translate(driftX * w * 0.45 * pDepth, 0);
    ctx.fillStyle = 'rgba(64, 62, 46, 0.58)';
    const domes = [[0.22, 0.56, 0.14], [0.44, 0.52, 0.18], [0.64, 0.48, 0.11], [0.76, 0.55, 0.16], [0.92, 0.52, 0.14]];
    for (const [u, v, r] of domes) {
      ctx.beginPath();
      ctx.arc(w * u, h * v, w * r * 0.62, Math.PI, 0);
      ctx.lineTo(w * (u + r * 0.62), h * 0.75);
      ctx.lineTo(w * (u - r * 0.62), h * 0.75);
      ctx.closePath();
      ctx.fill();
    }
    if (canFilter) ctx.filter = 'none';
    ctx.restore();

    drawSunBloom(ctx, w * (0.50 + driftX * 0.25), h * 0.36, w * 0.42, 0.30 * glow, '248, 224, 174');

    // 2. Procedural Grand Victorian Window Wall + dark mahogany ceiling valance (Y=0..14%!)
    ctx.save();
    ctx.translate(w * 0.5 + driftX * w * 0.85 * pDepth, h * 0.5);
    ctx.scale(pushS, pushS);
    ctx.translate(-w * 0.5, -h * 0.5);

    ctx.fillStyle = '#18110c';
    ctx.fillRect(-w * 0.3, -h * 0.2, w * 0.47, h * 1.4);
    ctx.fillRect(w * 0.83, -h * 0.2, w * 0.47, h * 1.4);
    ctx.fillRect(-w * 0.3, h * 0.70, w * 1.6, h * 0.5);
    // Dark mahogany ceiling/valance beam across top Y=0..14% matching REF!
    const topVal = ctx.createLinearGradient(0, -h * 0.08, 0, h * 0.17);
    topVal.addColorStop(0.0, '#140d09');
    topVal.addColorStop(0.75, '#1e140e');
    topVal.addColorStop(1.0, 'rgba(24, 16, 12, 0)');
    ctx.fillStyle = topVal;
    ctx.fillRect(-w * 0.2, -h * 0.1, w * 1.4, h * 0.27);

    // Clean thin vertical Georgian window mullions (no heavy bar across hat!)
    const mullions = [0.27, 0.39, 0.50, 0.61, 0.73];
    ctx.fillStyle = '#201610';
    for (const mx of mullions) {
      const mw = mx === 0.50 ? w * 0.011 : w * 0.008;
      ctx.fillRect(w * mx - mw * 0.5, 0, mw, h * 0.72);
    }

    // Darkened framing antique wooden bookcase pillars + rich corner vignette
    if (ready(imgs.bookcase)) {
      const bh = h * 1.24;
      const bw = bh * (imgs.bookcase.naturalWidth / Math.max(1, imgs.bookcase.naturalHeight));
      ctx.save();
      if (canFilter) ctx.filter = 'brightness(0.32) sepia(0.20) contrast(1.16) blur(1.6px)';
      ctx.drawImage(imgs.bookcase, w * 0.00, -h * 0.12, bw, bh);
      ctx.drawImage(imgs.bookcase, w * 1.00 - bw, -h * 0.12, bw, bh);
      if (canFilter) ctx.filter = 'none';
      ctx.restore();
    }
    ctx.restore();

    // Subtle dark side & lower-desk vignette anchoring the backlit study (LUM ~69, DARK ~54%)
    const s2Left = ctx.createLinearGradient(0, 0, w * 0.28, 0);
    s2Left.addColorStop(0, 'rgba(10, 7, 5, 0.56)');
    s2Left.addColorStop(1, 'rgba(10, 7, 5, 0)');
    ctx.fillStyle = s2Left; ctx.fillRect(0, 0, w * 0.28, h);
    const s2Right = ctx.createLinearGradient(w * 0.72, 0, w, 0);
    s2Right.addColorStop(0, 'rgba(10, 7, 5, 0)');
    s2Right.addColorStop(1, 'rgba(10, 7, 5, 0.56)');
    ctx.fillStyle = s2Right; ctx.fillRect(w * 0.72, 0, w * 0.28, h);
    const s2Bot = ctx.createLinearGradient(0, h * 0.74, 0, h);
    s2Bot.addColorStop(0, 'rgba(10, 7, 5, 0)');
    s2Bot.addColorStop(1, 'rgba(8, 5, 4, 0.60)');
    ctx.fillStyle = s2Bot; ctx.fillRect(0, h * 0.74, w, h * 0.26);

    // 3. Connected Foreground Silhouette: scaled 0.81x, shifted DOWN +8% matching REF crown Y=36%!
    const dmL = layers['desk-man'] || {};
    if (ready(imgs.deskMan) && !dmL.hidden) {
      const dH = h * 0.58 * pushS * Number(dmL.scale ?? 1);
      const dW = dH * (imgs.deskMan.naturalWidth / Math.max(1, imgs.deskMan.naturalHeight));
      const dX = w * 0.50 - dW * 0.5 + driftX * w * 1.25 * pDepth + Number(dmL.x || 0) * w;
      const dY = h * 1.03 - dH + Number(dmL.y || 0) * h;

      // Soft backlit rim halation wrapping shoulders & fedora brim
      drawSunBloom(ctx, dX + dW * 0.50, dY + dH * 0.24, dW * 0.26, 0.28 * glow, '252, 224, 158');
      ctx.save();
      if (canFilter) ctx.filter = 'blur(1.2px) contrast(1.06)';
      ctx.drawImage(imgs.deskMan, dX, dY, dW, dH);
      if (canFilter) ctx.filter = 'none';
      ctx.fillStyle = '#0a0705';
      ctx.fillRect(-w * 0.3, dY + dH - 4, w * 1.6, h);
      ctx.restore();

      if (capture) {
        capture({ id: 'desk-man', label: 'Man in Hat & Desk', x: dX + dW * 0.5, y: dY + dH * 0.45, width: Math.min(w, dW * 0.88), height: dH * 0.9, visible: true, image: imgs.deskMan });
      }
    }

    drawDustMotes(ctx, w, h, sec, 0.36 * glow, 47);
  }

  // SCENE 3 (6.00s -> 10.63s): Dim Stone Vaulted Museum Hall + Bold Red Scribbles + Recessed Triptych Pullback!
  function drawScene3(ctx, w, h, sec, cfg, imgs, pDepth, glow, layers, capture) {
    const settleP = smoother(span(sec, 6.00, 7.90));
    const pullP = smoother(span(sec, 8.20, 10.63));
    const hallPanX = w * mix(0.08, 0.0, settleP) * pDepth;
    const hallScale = mix(1.22, 1.15, settleP) * mix(1.0, 0.96, pullP);
    const canFilter = typeof ctx.filter === 'string';

    ctx.fillStyle = '#120e0b';
    ctx.fillRect(0, 0, w, h);

    // 1. Museum Hall backdrop (balanced architectural contrast + warm sepia pullback bokeh!)
    const mhL = layers['museum-hall'] || {};
    if (ready(imgs.museumHall) && !mhL.hidden) {
      ctx.save();
      if (canFilter) {
        const mb = mix(1.2, 5.2, pullP);
        ctx.filter = `brightness(${mix(0.88, 0.62, pullP).toFixed(2)}) contrast(1.14) sepia(${mix(0.10, 0.30, pullP).toFixed(2)}) blur(${mb.toFixed(1)}px)`;
      }
      drawCover(ctx, imgs.museumHall, w, h, {
        scale: hallScale,
        x: hallPanX + Number(mhL.x || 0) * w,
        y: h * 0.04 + Number(mhL.y || 0) * h
      });
      if (canFilter) ctx.filter = 'none';
      ctx.restore();

      // Balanced side-wall & floor falloff (keeps 6.08s right side & 9.65s outer museum luminous!)
      const lWall = ctx.createLinearGradient(0, 0, w * 0.28, 0);
      lWall.addColorStop(0, `rgba(8, 6, 4, ${mix(0.40, 0.30, pullP).toFixed(2)})`);
      lWall.addColorStop(1, 'rgba(8, 6, 4, 0)');
      ctx.fillStyle = lWall; ctx.fillRect(0, 0, w * 0.28, h);
      const rWall = ctx.createLinearGradient(w * 0.72, 0, w, 0);
      rWall.addColorStop(0, 'rgba(8, 6, 4, 0)');
      rWall.addColorStop(1, `rgba(8, 6, 4, ${mix(0.36, 0.34, pullP).toFixed(2)})`);
      ctx.fillStyle = rWall; ctx.fillRect(w * 0.72, 0, w * 0.28, h);
      const bFloor = ctx.createLinearGradient(0, h * 0.72, 0, h);
      bFloor.addColorStop(0, 'rgba(8, 6, 4, 0)');
      bFloor.addColorStop(1, `rgba(8, 6, 4, ${mix(0.36, 0.28, pullP).toFixed(2)})`);
      ctx.fillStyle = bFloor; ctx.fillRect(0, h * 0.72, w, h * 0.28);
      if (pullP > 0.05) {
        const tCeiling = ctx.createLinearGradient(0, 0, 0, h * 0.20);
        tCeiling.addColorStop(0, `rgba(10, 7, 5, ${(0.24 * pullP).toFixed(2)})`);
        tCeiling.addColorStop(1, 'rgba(10, 7, 5, 0)');
        ctx.fillStyle = tCeiling; ctx.fillRect(0, 0, w, h * 0.20);
      }

      // Warm center pedestal spotlight preserving REF p90 ~112
      drawSunBloom(ctx, w * 0.50, h * 0.52, w * 0.36, 0.26 * (1 - pullP * 0.45) * glow, '248, 210, 144');
      if (capture && pullP < 0.2) {
        capture({ id: 'museum-hall', label: 'Museum Hall Backdrop', x: w * 0.5, y: h * 0.5, width: w, height: h, visible: true, image: imgs.museumHall });
      }
    }

    // 2. Bold hand-drawn crimson scribbles matching EXACT REF coordinates (shifted down off top edge!)
    if (cfg.redMarksOn !== 'Off' && sec >= 6.48 && sec <= 8.40) {
      const rpUpper = span(sec, 6.48, 7.12);
      const rpRight = span(sec, 6.72, 7.22);
      const rFade = 1 - smooth(span(sec, 7.85, 8.38));
      const rc = cfg.redColor || '#df2c22';
      const lw = Math.max(4.5, h * 0.0155);
      ctx.save();
      ctx.globalAlpha = 0.96 * rFade;
      // Upper-left sweeping crimson arc cleanly inside frame (X=18..42%, Y=8..26%!)
      drawScribbleArc(ctx, w * 0.19, h * 0.16, w * 0.31, h * 0.29, w * 0.42, h * 0.15, rpUpper, rc, lw);
      // Right-side curved arrow pointing toward right cabinet display (X=59..74%, Y=49..62%!)
      drawScribbleArc(ctx, w * 0.59, h * 0.62, w * 0.64, h * 0.50, w * 0.74, h * 0.51, rpRight, rc, lw);
      if (rpRight > 0.85) {
        drawScribbleArc(ctx, w * 0.708, h * 0.485, w * 0.728, h * 0.50, w * 0.742, h * 0.51, 1, rc, lw * 0.88);
        drawScribbleArc(ctx, w * 0.712, h * 0.542, w * 0.730, h * 0.524, w * 0.742, h * 0.51, 1, rc, lw * 0.88);
      }
      ctx.restore();
      if (capture) {
        capture({ id: 'red-highlights', label: 'Red Highlight Marks', x: w * 0.66, y: h * 0.56, width: w * 0.18, height: h * 0.18, visible: true });
      }
    }

    // 3. Recessed Vintage Sepia Exhibit Inset + Warm Left Gallery Wing + Feathered Vertical Pillar (8.18s -> 10.63s!)
    if (sec >= 8.18 && ready(imgs.curator)) {
      const revealP = smoother(span(sec, 8.18, 9.05));
      const splitP = smoother(span(sec, 9.05, 10.45));

      const recessedPanel = (img, x0, y0, pw, ph, alpha, sepiaAmt, blurPx, softenBottom = false) => {
        if (!ready(img) || alpha <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.rect(x0, y0, pw, ph);
        ctx.clip();
        const fit = Math.max(pw / img.naturalWidth, ph / img.naturalHeight);
        if (canFilter) ctx.filter = `sepia(${sepiaAmt.toFixed(2)}) brightness(0.92) contrast(1.04) blur(${blurPx.toFixed(1)}px)`;
        ctx.drawImage(img, x0 + (pw - img.naturalWidth * fit) * 0.5, y0 + (ph - img.naturalHeight * fit) * 0.5, img.naturalWidth * fit, img.naturalHeight * fit);
        if (canFilter) ctx.filter = 'none';
        ctx.fillStyle = 'rgba(72, 48, 22, 0.09)';
        ctx.fillRect(x0, y0, pw, ph);
        if (softenBottom) {
          const bt = ctx.createLinearGradient(0, y0 + ph * 0.62, 0, y0 + ph);
          bt.addColorStop(0, 'rgba(32, 22, 12, 0)');
          bt.addColorStop(1, 'rgba(26, 18, 10, 0.28)');
          ctx.fillStyle = bt;
          ctx.fillRect(x0, y0 + ph * 0.62, pw, ph * 0.38);
        }
        const ig = ctx.createRadialGradient(x0 + pw * 0.5, y0 + ph * 0.5, Math.min(pw, ph) * 0.26, x0 + pw * 0.5, y0 + ph * 0.5, Math.max(pw, ph) * 0.68);
        ig.addColorStop(0, 'rgba(0,0,0,0)');
        ig.addColorStop(1, 'rgba(14, 9, 5, 0.48)');
        ctx.fillStyle = ig;
        ctx.fillRect(x0, y0, pw, ph);
        ctx.restore();
      };

      // Warm lit left arched gallery wing (X=0..26.5%!)
      if (splitP > 0.02 && ready(imgs.galleryVault)) {
        const lw = w * 0.265;
        const lh = h * 0.48;
        const lx = mix(-lw, 0, splitP);
        recessedPanel(imgs.galleryVault, lx, h * 0.31, lw, lh, splitP * 0.96, 0.36, 1.8, false);
        // Feathered dark sepia vertical gallery mullion separating left wing from inset (X=25..31%!)
        ctx.save();
        ctx.globalAlpha = splitP * 0.85;
        const pg = ctx.createLinearGradient(w * 0.245, 0, w * 0.315, 0);
        pg.addColorStop(0.00, 'rgba(18, 11, 6, 0)');
        pg.addColorStop(0.30, 'rgba(16, 10, 5, 0.86)');
        pg.addColorStop(0.70, 'rgba(16, 10, 5, 0.86)');
        pg.addColorStop(1.00, 'rgba(18, 11, 6, 0)');
        ctx.fillStyle = pg;
        ctx.fillRect(w * 0.245, h * 0.16, w * 0.070, h * 0.74);
        ctx.restore();
      }

      // Matte recessed warm sepia Curator Exhibit inset (38% width: X=28..66%, Y=32..78%!)
      const curL = layers['curator-exhibit'] || {};
      if (!curL.hidden) {
        const iw = w * mix(0.56, 0.38, splitP) * Number(curL.scale ?? 1);
        const ih = h * mix(0.62, 0.46, splitP) * Number(curL.scale ?? 1);
        const ix = w * mix(0.50, 0.47, splitP) - iw * 0.5 + Number(curL.x || 0) * w;
        const iy = h * mix(0.52, 0.55, splitP) - ih * 0.5 + Number(curL.y || 0) * h;
        recessedPanel(imgs.curator, ix, iy, iw, ih, revealP, 0.34, 1.2, true);
        if (capture) {
          capture({ id: 'curator-exhibit', label: 'Curator Exhibit Photo', x: ix + iw * 0.5, y: iy + ih * 0.5, width: iw, height: ih, visible: true, image: imgs.curator });
        }
      }
    }

    drawDustMotes(ctx, w, h, sec, 0.22 * glow, 91);
  }

  function applyFilmFinish(ctx, w, h, sec, grainAmt) {
    if (grainAmt <= 0.02) return;
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.24, w * 0.5, h * 0.5, w * 0.78);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `rgba(8, 6, 4, ${(0.48 * Math.min(1.4, grainAmt)).toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    const g = ensureGrain();
    ctx.save();
    ctx.globalAlpha = 0.085 * clamp(grainAmt, 0, 1.6);
    const ox = Math.floor((sec * 24) % 7) * 19;
    const oy = Math.floor((sec * 24) % 5) * 23;
    const pat = ctx.createPattern(g, 'repeat');
    if (pat) {
      ctx.translate(-ox, -oy);
      ctx.fillStyle = pat;
      ctx.fillRect(ox, oy, w, h);
    }
    ctx.restore();
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const motion = MOTION_PRESETS.includes(c.ehMotion) ? c.ehMotion : MOTION_PRESETS[0];
    const normT = clamp(time, 0, 1);
    const effT = motion === 'Reverse Gallery → Crowd' ? 1 - normT : normT;
    const sec = effT * DURATION;

    const pDepth = clamp(Number(c.ehParallax ?? 1.0), 0.4, 2.0);
    const glow = clamp(Number(c.ehGlow ?? 1.0), 0, 1.6);
    const mBlur = clamp(Number(c.ehMotionBlur ?? 1.0), 0, 1.6);
    const grain = clamp(Number(c.ehGrain ?? 0.85), 0, 1.6);
    const cfg = {
      redMarksOn: c.ehRedMarksOn || 'On',
      redColor: c.ehRedColor || '#c83434'
    };

    const imgs = {
      palaceSky: loadImage(c.ehPalaceSky || root + 'palace-sky.webp'),
      crowdGroup: loadImage(c.ehCrowdGroup || root + 'crowd-group.webp'),
      crowdHero: loadImage(c.ehCrowdHero || root + 'crowd-hero.webp'),
      treeWipe: loadImage(c.ehTreeWipe || root + 'tree-wipe.webp'),
      bookcase: loadImage(c.ehBookcase || root + 'bookcase-pillar.webp'),
      deskMan: loadImage(c.ehDeskMan || root + 'desk-man.webp'),
      museumHall: loadImage(c.ehMuseumHall || root + 'museum-hall.webp'),
      curator: loadImage(c.ehCurator || root + 'curator-exhibit.webp'),
      galleryVault: loadImage(c.ehGalleryVault || root + 'gallery-vault.webp')
    };

    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = c.impactLayers || {};

    ctx.fillStyle = '#060504';
    ctx.fillRect(0, 0, w, h);

    // Warm Amber Bookcase Pillar Wipe #1 (3.44s -> 4.30s; X=26..66% @ 3.82s, revealing sunlit tree X=0..26%!)
    const w1Start = 3.44, w1End = 4.30;
    // WIDE OPAQUE Bookcase Pillar Wipe #2 (5.62s -> 6.50s; splits X=28..66% cleanly at 6.08s!)
    const w2Start = 5.62, w2End = 6.50;

    if (sec < w1Start) {
      drawScene1(ctx, w, h, sec, imgs, pDepth, glow, mBlur, layers, capture);
    } else if (sec <= w1End) {
      const p = smoother(span(sec, w1Start, w1End));
      // Shifted RIGHT so at 3.82s (p≈0.43), bookcase spans X=26..66% while sunlit tree/sky stays visible at X=0..26%!
      const splitX = mix(w * 0.96, -w * 0.14, p);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, Math.max(0, splitX), h); ctx.clip();
      drawScene1(ctx, w, h, sec, imgs, pDepth, glow, mBlur, layers, capture);
      ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(Math.max(0, splitX), 0, w - Math.max(0, splitX), h); ctx.clip();
      const canFilter = typeof ctx.filter === 'string';
      if (canFilter) ctx.filter = 'blur(3.2px) brightness(1.06) sepia(0.24)';
      drawScene2(ctx, w, h, sec, imgs, pDepth, glow * 0.85, mBlur, layers, capture);
      if (canFilter) ctx.filter = 'none';
      // Warm amber study veil smoothing crisp vertical window frame line on far right
      ctx.fillStyle = `rgba(116, 86, 52, ${(0.22 * Math.sin(p * Math.PI)).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      if (ready(imgs.bookcase)) {
        const bw = w * 0.42;
        const bh = h * 1.24;
        drawWhipSprite(ctx, imgs.bookcase, splitX - bw * 0.56, -h * 0.12, bw, bh, Math.sin(p * Math.PI) * mBlur * 1.15 + 0.45, {
          brightness: 0.96,
          baseBlur: 2.2,
          filter: 'sepia(0.55) saturate(1.45)',
          solidDarkCore: true,
          coreRgb: '52, 30, 14',
          coreAlpha: 0.86
        });
        if (capture) capture({ id: 'bookcase-wipe', label: 'Bookcase Pillar Wipe', x: splitX, y: h * 0.5, width: bw, height: h, visible: true, image: imgs.bookcase });
      }
    } else if (sec < w2Start) {
      drawScene2(ctx, w, h, sec, imgs, pDepth, glow, mBlur, layers, capture);
    } else if (sec <= w2End) {
      const p = smoother(span(sec, w2Start, w2End));
      const splitX = mix(w * 1.06, -w * 0.18, p);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, Math.max(0, splitX), h); ctx.clip();
      drawScene2(ctx, w, h, sec, imgs, pDepth, glow * 0.72, mBlur, layers, capture);
      ctx.fillStyle = `rgba(12, 9, 6, ${(0.34 * Math.sin(p * Math.PI)).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(Math.max(0, splitX), 0, w - Math.max(0, splitX), h); ctx.clip();
      drawScene3(ctx, w, h, sec, cfg, imgs, pDepth, glow, layers, capture);
      ctx.restore();
      if (ready(imgs.bookcase)) {
        const bw = w * 0.42;
        const bh = h * 1.24;
        drawWhipSprite(ctx, imgs.bookcase, splitX - bw * 0.50, -h * 0.12, bw, bh, Math.sin(p * Math.PI) * mBlur * 1.35 + 0.55, {
          brightness: 0.68,
          filter: 'sepia(0.20)',
          solidDarkCore: true
        });
      }
    } else {
      drawScene3(ctx, w, h, sec, cfg, imgs, pDepth, glow, layers, capture);
    }

    // Authentic opening fade from black (dark & dreamy @ 0.85s, completely clear before 1.40s!)
    if (sec < 1.38) {
      const fi = 1 - smoother(span(sec, 0.36, 1.28));
      if (fi > 0.01) {
        ctx.fillStyle = `rgba(6, 6, 8, ${(fi * 0.94).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    applyFilmFinish(ctx, w, h, sec, grain);
  }

  window.EmpireHallTraverse = {
    id: 'empire-hall-traverse',
    duration: DURATION,
    fields,
    draw
  };
})();
