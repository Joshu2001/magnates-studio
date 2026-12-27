(() => {
  const root = '/assets/tent-crowd-parallax/';
  const DURATION = 11.4;

  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };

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

  // Fallback camera curve shared by 'Wide Fairground (Bright Sunlit)' & 'Red Big-Top Close' presets
  const TENT_T  = [0.00, 0.30, 0.90, 1.35, 1.80, 2.25, 2.70, 3.15, 3.60, 4.30, 5.30, 6.30, 8.30, 11.40];
  const TENT_SC = [1.56, 1.54, 1.46, 1.38, 1.28, 1.18, 1.10, 1.06, 1.04, 1.04, 1.08, 1.12, 1.18, 1.24];
  const TENT_AX = [0.028, 0.029, 0.035, 0.050, 0.115, 0.265, 0.440, 0.590, 0.72, 0.88, 0.98, 1.0, 1.0, 1.0];
  const TENT_AY = [0.452, 0.452, 0.472, 0.492, 0.512, 0.522, 0.532, 0.532, 0.512, 0.42, 0.32, 0.26, 0.22, 0.20];

  const MOTION_PRESETS = [
    'Full Sequence (Crowd → Couple Reveal)',
    'Pullback & Bokeh Wipe Only',
    'Slow Wide Pullback',
    'Reverse Push-In'
  ];

  const BACKDROP_PRESETS = [
    'Moody Backlit Fairground',
    'Wide Fairground (Bright Sunlit)',
    'Red Big-Top Close'
  ];

  const photo = (key, label) => [key, label, 'image', null, null, ''];
  const range = (key, label, min, max, value, step = 0.05) => [key, label, min, max, step, value];

  const fields = [
    ['tcpBackdrop', 'Backdrop scene', BACKDROP_PRESETS],
    ['tcpMotion', 'Sequence motion', MOTION_PRESETS],
    range('tcpParallax', 'Entrance drift strength', 0.3, 1.8, 1.0, 0.05),
    range('tcpSmoke', 'Rising smoke & mist', 0, 1.8, 1.05, 0.05),
    range('tcpBlurScale', 'Depth bokeh blur', 0, 2.0, 1.0, 0.05),
    range('tcpSilhouette', 'Silhouette darkness', 0.5, 1.6, 1.0, 0.05),
    ['tcpRevealOn', 'Couple reveal finale', ['On', 'Off']],
    range('tcpCoupleScale', 'Couple portrait size', 0.75, 1.30, 1.0, 0.02),
    range('tcpHaze', 'Atmospheric dusk haze', 0, 1.6, 0.90, 0.05),
    range('tcpEmbers', 'Floating dust & embers', 0, 1.6, 0.90, 0.05),
    range('tcpGrain', '35mm film grain', 0, 1.5, 0.80, 0.05),
    photo('tcpTentBg', 'Replace circus tent backdrop'),
    photo('tcpOpenLeft', 'Replace opening left bowler'),
    photo('tcpOpenRight', 'Replace opening right bowler'),
    photo('tcpSweepRight', 'Replace right entrance bowler'),
    photo('tcpSweepLeft', 'Replace left entrance bowler'),
    photo('tcpRearGrey', 'Replace grey-haired rear listener'),
    photo('tcpFarRight', 'Replace far-right listener'),
    photo('tcpVintageFrame', 'Replace distressed frame'),
    photo('tcpCoupleCutout', 'Replace couple cutout')
  ];

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  let grainCanvas = null;
  function ensureGrain() {
    if (grainCanvas) return grainCanvas;
    const c = document.createElement('canvas');
    c.width = 160; c.height = 160;
    const g = c.getContext('2d');
    const img = g.createImageData(160, 160);
    const rnd = mulberry32(315100);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(rnd() * 255);
      img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v;
      img.data[i + 3] = 24;
    }
    g.putImageData(img, 0, 0);
    grainCanvas = c;
    return c;
  }

  // Reusable scratch canvas for the feathered Tom Thumb reveal wipe (no razor-hard rect clip!)
  let wipeCanvas = null;
  function ensureWipeCanvas(bw, bh) {
    if (!wipeCanvas || wipeCanvas.width !== bw || wipeCanvas.height !== bh) {
      wipeCanvas = document.createElement('canvas');
      wipeCanvas.width = bw; wipeCanvas.height = bh;
    }
    return wipeCanvas;
  }

  function ready(img) {
    return !!img && ((img.complete && img.naturalWidth > 0) || (typeof HTMLCanvasElement !== 'undefined' && img instanceof HTMLCanvasElement));
  }

  // Crown-anchored drawing helper with soft dusk contrast & authentic DoF blur
  function drawByCrown(ctx, w, h, img, cxFrac, crownYFrac, drawHFrac, hatTopFrac, blurPx, bri, contrast, sat, layerObj, capture, id, label) {
    if (!ready(img) || layerObj?.hidden) return;
    const ldx = Number(layerObj?.x || 0) * w;
    const ldy = Number(layerObj?.y || 0) * h;
    const lsc = Number(layerObj?.scale ?? 1);

    const dh = h * drawHFrac * lsc;
    const dw = dh * (img.naturalWidth / Math.max(1, img.naturalHeight));
    const cx = w * cxFrac + ldx;
    const dx = cx - dw * 0.5;
    const dy = h * crownYFrac - dh * hatTopFrac + ldy;
    if (dx + dw < -w * 0.25 || dx > w * 1.25) return;

    const canFilter = typeof ctx.filter === 'string';
    ctx.save();
    if (canFilter) {
      ctx.filter = `blur(${blurPx.toFixed(1)}px) brightness(${bri.toFixed(2)}) contrast(${contrast.toFixed(2)}) saturate(${sat.toFixed(2)})`;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
    if (canFilter) ctx.filter = 'none';
    ctx.restore();

    if (capture) {
      const visTop = Math.max(0, dy);
      const visBot = Math.min(h, dy + dh);
      capture({ id, label, x: cx, y: (visTop + visBot) * 0.5, width: dw * 0.88, height: Math.max(24, visBot - visTop), visible: true, image: img });
    }
  }

  // Reusable procedural FBM billowing smoke sprites (2 variants: warm sunlit cream & cool slate-blue)
  // Generated once with 4-octave domain-warped value noise + smooth radial feather (zero hard edges!)
  const smokeSprites = {};
  function makeSmokeSprite(seed, r, g, b) {
    const sz = 256;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(sz, sz);
    const d = img.data;
    const rnd = mulberry32(seed);
    const gw = 16;
    const grid = new Float32Array((gw + 1) * (gw + 1));
    for (let i = 0; i < grid.length; i++) grid[i] = rnd();
    const fade = (t) => t * t * (3 - 2 * t);
    const vnoise = (x, y, freq) => {
      const fx = x * freq, fy = y * freq;
      const ix = Math.floor(fx) % gw, iy = Math.floor(fy) % gw;
      const ix1 = (ix + 1) % gw, iy1 = (iy + 1) % gw;
      const tx = fade(fx - Math.floor(fx)), ty = fade(fy - Math.floor(fy));
      const a = grid[iy * (gw + 1) + ix], b1 = grid[iy * (gw + 1) + ix1];
      const c1 = grid[iy1 * (gw + 1) + ix], d1 = grid[iy1 * (gw + 1) + ix1];
      return (a + (b1 - a) * tx) + ((c1 + (d1 - c1) * tx) - (a + (b1 - a) * tx)) * ty;
    };
    const fbm = (x, y) => (
      0.50 * vnoise(x, y, 2) +
      0.28 * vnoise(x + 3.1, y + 1.7, 4) +
      0.14 * vnoise(x + 7.4, y + 5.2, 8) +
      0.08 * vnoise(x + 1.9, y + 9.3, 14)
    );
    for (let py = 0; py < sz; py++) {
      const ny = py / sz;
      const dy = (ny - 0.5) * 2.0;
      for (let px = 0; px < sz; px++) {
        const nx = px / sz;
        const dx = (nx - 0.5) * 2.0;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist >= 1.0) continue;
        // Domain warp for authentic curling smoke tendrils
        const wx = fbm(nx, ny) * 0.28;
        const wy = fbm(nx + 4.3, ny + 2.1) * 0.28;
        const n = fbm(nx + wx, ny + wy);
        const mask = Math.pow(1.0 - dist, 1.85);
        const density = clamp((n - 0.28) * 1.95, 0, 1) * mask;
        const idx = (py * sz + px) * 4;
        d[idx] = r; d[idx + 1] = g; d[idx + 2] = b;
        d[idx + 3] = Math.round(density * 255);
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  function getSmokeSprite(tone) {
    if (!smokeSprites[tone]) {
      if (tone === 'gold') smokeSprites[tone] = makeSmokeSprite(7711, 248, 232, 192);
      else if (tone === 'cool') smokeSprites[tone] = makeSmokeSprite(9923, 186, 200, 206);
      else if (tone === 'cream') smokeSprites[tone] = makeSmokeSprite(5531, 242, 236, 220);
      else smokeSprites[tone] = makeSmokeSprite(3317, 226, 188, 158);
    }
    return smokeSprites[tone];
  }

  function drawSmokePlumeLayer(ctx, w, h, sec, cfg) {
    const { amt, tone, seed, count, xMin, xMax, yMin, yMax, sizeMin, sizeMax, driftX, driftY, alpha, blend = 'screen', fade = 1 } = cfg;
    if (amt <= 0.02 || alpha * fade <= 0.004) return;
    const spr = getSmokeSprite(tone);
    const rnd = mulberry32(seed);
    ctx.save();
    ctx.globalCompositeOperation = blend;
    for (let i = 0; i < count; i++) {
      const bx = xMin + rnd() * (xMax - xMin);
      const by = yMin + rnd() * (yMax - yMin);
      const sz = w * (sizeMin + rnd() * (sizeMax - sizeMin));
      const syScale = 0.56 + rnd() * 0.34;
      const rot = (rnd() - 0.5) * 0.9 + Math.sin(sec * 0.22 + i * 1.4) * 0.14;
      const ph = rnd() * Math.PI * 2;
      const px = w * (bx + driftX * sec + Math.sin(sec * (0.26 + rnd() * 0.16) + ph) * 0.028);
      const py = h * (by + driftY * sec + Math.cos(sec * 0.22 + ph) * 0.018);
      const a = clamp(alpha * amt * fade * (0.72 + 0.42 * rnd()), 0, 0.55);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.drawImage(spr, -sz * 0.5, -sz * syScale * 0.5, sz, sz * syScale);
      ctx.restore();
    }
    ctx.restore();
  }

  // Rising atmospheric FBM smoke plumes behind archive board & distant tents (zero circular puffs!)
  function drawRisingSmoke(ctx, w, h, sec, intensity, capture) {
    if (intensity <= 0.02 || sec < 2.5) return;
    const fadeIn = smoother(span(sec, 2.5, 4.4));
    drawSmokePlumeLayer(ctx, w, h, sec, {
      amt: intensity, tone: 'cream', seed: 42011, count: 9,
      xMin: 0.20, xMax: 1.02, yMin: 0.08, yMax: 0.56,
      sizeMin: 0.26, sizeMax: 0.44, driftX: -0.012, driftY: -0.022,
      alpha: 0.26, fade: fadeIn
    });
    drawSmokePlumeLayer(ctx, w, h, sec, {
      amt: intensity, tone: 'cool', seed: 42089, count: 7,
      xMin: 0.36, xMax: 1.06, yMin: 0.24, yMax: 0.66,
      sizeMin: 0.24, sizeMax: 0.42, driftX: -0.010, driftY: -0.018,
      alpha: 0.22, fade: fadeIn
    });
    if (capture) {
      capture({ id: 'smoke-plume', label: 'Rising Smoke Plume', x: w * 0.58, y: h * 0.28, width: w * 0.85, height: h * 0.44, visible: true });
    }
  }

    // Full-bleed distressed archival frame — slow, smooth R->L lateral glide (almost zero zoom feel!)
  const CARD_T  = [4.15, 4.60, 5.00, 5.80, 6.20, 6.60, 7.20, 8.40, 9.00, 9.80, 10.40, 11.40];
  const CARD_CX = [1.72, 1.54, 1.32, 1.02, 0.92, 0.85, 0.80, 0.74, 0.67, 0.58, 0.52, 0.465];
  const CARD_CY = [0.54, 0.535, 0.53, 0.52, 0.515, 0.51, 0.505, 0.50, 0.50, 0.50, 0.50, 0.50];
  const CARD_SC = [0.95, 0.96, 0.97, 0.985, 0.995, 1.00, 1.005, 1.015, 1.02, 1.025, 1.03, 1.035];

  // Smooth continuous background camera — pulls back cleanly, then holds calm R->L glide (no late zoom punch!)
  const CAM_T  = [0.0, 0.6, 1.2, 1.8, 2.4, 3.0, 3.8, 4.8, 6.0, 11.4];
  const CAM_SC = [1.70, 1.63, 1.48, 1.26, 1.10, 1.03, 1.01, 1.015, 1.02, 1.035];
  const CAM_AX = [0.000, 0.005, 0.021, 0.084, 0.228, 0.434, 0.639, 0.806, 0.910, 0.955];
  const CAM_WZ_BG = 4.6;
  const CAM_PAN_G = 4.2;
  const CAM_FOCAL = 1.6;
  const CAM_HORIZON_Y = 0.56;

  // Couple center drift (screen-space) — exact OpenCV cross-corr +0.06W lock to REF Lavinia & Tom (+4.60s -> +11.40s)
  const COUPLE_T  = [4.60, 5.00, 5.80, 6.60, 7.20, 8.40, 9.00, 9.80, 10.40, 11.40];
  const COUPLE_CX = [1.05, 0.90, 0.74, 0.65, 0.62, 0.56, 0.545, 0.515, 0.49, 0.45];

  function drawCoupleRevealCard(ctx, w, h, sec, frameImg, coupleImg, cScale, layers, capture) {
    if (sec < 4.15 || (!ready(frameImg) && !ready(coupleImg))) return;
    const fL = layers['vintage-frame'] || {};
    const cL = layers['couple-portrait'] || {};
    if (fL.hidden && cL.hidden) return;

    const cardCxFrac = evalPchip(CARD_T, CARD_CX, sec);
    const cardCyFrac = evalPchip(CARD_T, CARD_CY, sec);
    const cx = w * cardCxFrac + Number(fL.x || 0) * w;
    const cy = h * cardCyFrac + Number(fL.y || 0) * h;
    const sc = evalPchip(CARD_T, CARD_SC, sec) * Number(fL.scale ?? 1);

    const fw = w * 1.44 * sc;
    const fh = h * 1.18 * sc;
    const angle = -0.016 * (1 - smoother(span(sec, 7.4, 10.4)) * 0.72);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    ctx.save();
    ctx.shadowColor = 'rgba(12, 18, 22, 0.42)';
    ctx.shadowBlur = h * 0.035;
    ctx.shadowOffsetX = -w * 0.014;
    ctx.shadowOffsetY = h * 0.014;
    if (ready(frameImg) && !fL.hidden) {
      ctx.filter = 'brightness(1.32) contrast(1.02) saturate(1.12)';
      ctx.drawImage(frameImg, -fw * 0.5, -fh * 0.5, fw, fh);
      ctx.filter = 'none';
    } else {
      ctx.fillStyle = '#14181a';
      ctx.fillRect(-fw * 0.5, -fh * 0.5, fw, fh);
    }
    ctx.restore();

    if (capture && !fL.hidden) {
      capture({ id: 'vintage-frame', label: 'Distressed Archive Frame', x: cx, y: cy, width: fw, height: fh, rotation: angle, visible: true, image: frameImg });
    }

    // Soft dusty cyan-slate studio tint + upper sunlit mist glaze inside the mount (matches REF +6.2->+11.0 luminance!)
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    const plateGrad = ctx.createRadialGradient(-fw * 0.04, -fh * 0.06, fw * 0.06, 0, 0, fw * 0.48);
    plateGrad.addColorStop(0, 'rgba(162, 208, 216, 0.40)');
    plateGrad.addColorStop(0.65, 'rgba(84, 120, 128, 0.24)');
    plateGrad.addColorStop(1, 'rgba(24, 34, 36, 0.12)');
    ctx.fillStyle = plateGrad;
    ctx.fillRect(-fw * 0.46, -fh * 0.46, fw * 0.92, fh * 0.92);
    ctx.restore();

    const mistTopP = smoother(span(sec, 5.2, 8.2));
    if (mistTopP > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const mgTop = ctx.createLinearGradient(0, -fh * 0.48, 0, fh * 0.02);
      mgTop.addColorStop(0, `rgba(210, 216, 208, ${(0.28 * mistTopP).toFixed(3)})`);
      mgTop.addColorStop(0.55, `rgba(148, 162, 164, ${(0.10 * mistTopP).toFixed(3)})`);
      mgTop.addColorStop(1, 'rgba(120, 134, 136, 0)');
      ctx.fillStyle = mgTop;
      ctx.fillRect(-fw * 0.48, -fh * 0.48, fw * 0.96, fh * 0.52);
      ctx.restore();
    }

    // 1810s seam-locked mist veil riding directly along the distressed board's left torn edge!
    const seamAlpha = clamp(smoother(span(sec, 4.15, 4.85)) * (1 - smoother(span(sec, 7.6, 9.2))), 0, 1);
    if (seamAlpha > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const seamG = ctx.createLinearGradient(-fw * 0.56, 0, -fw * 0.42, 0);
      seamG.addColorStop(0.0, 'rgba(214, 210, 198, 0)');
      seamG.addColorStop(0.45, `rgba(212, 216, 208, ${(0.22 * seamAlpha).toFixed(3)})`);
      seamG.addColorStop(0.72, `rgba(182, 196, 198, ${(0.12 * seamAlpha).toFixed(3)})`);
      seamG.addColorStop(1.0, 'rgba(160, 178, 180, 0)');
      ctx.fillStyle = seamG;
      ctx.fillRect(-fw * 0.56, -fh * 0.50, fw * 0.14, fh * 1.00);
      ctx.restore();
    }

    // Crisp metallic amber-copper tack pin near upper-right (aligned to Original +6.30s/+8.65s)
    if (sec < 9.6) {
      const pinA = 1 - smoother(span(sec, 8.95, 9.55));
      const px = fw * 0.22, py = -fh * 0.30, pr = fh * 0.029;
      ctx.save();
      ctx.globalAlpha *= pinA;
      ctx.shadowColor = 'rgba(0,0,0,0.75)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetX = -1.5;
      ctx.shadowOffsetY = 2.5;
      const pg = ctx.createRadialGradient(px - pr * 0.28, py - pr * 0.28, pr * 0.10, px, py, pr);
      pg.addColorStop(0.0, '#dfa578');
      pg.addColorStop(0.45, '#8c4727');
      pg.addColorStop(0.85, '#3b1e14');
      pg.addColorStop(1.0, '#1a0d08');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(240, 204, 168, 0.55)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    }

    // Feathered L->R Tom Thumb reveal — decoupled height & crown locked to REF (0.11-0.12h)!
    if (ready(coupleImg) && !cL.hidden) {
      const revealP = smoother(span(sec, 7.80, 8.55));
      const clipFrac = mix(0.56, 1.14, revealP);

      const ch = h * mix(0.92, 1.02, smoother(span(sec, 7.2, 11.2))) * cScale * Number(cL.scale ?? 1);
      const cw = ch * (coupleImg.naturalWidth / Math.max(1, coupleImg.naturalHeight));
      const targetCx = evalPchip(COUPLE_T, COUPLE_CX, sec);
      const targetCrownY = mix(0.130, 0.105, smoother(span(sec, 7.2, 11.2)));
      // Note: new-couple.webp has 0.029 top alpha margin; crownY aligns hair top cleanly to REF
      const cOffX = -cw * 0.48 + (targetCx - cardCxFrac) * w + Number(cL.x || 0) * w;
      const cOffY = h * targetCrownY - ch * 0.029 - h * cardCyFrac + Number(cL.y || 0) * h;

      const mw = Math.max(64, Math.round(cw));
      const mh = Math.max(64, Math.round(ch));
      const wc = ensureWipeCanvas(mw, mh);
      const wg = wc.getContext('2d');
      wg.clearRect(0, 0, mw, mh);
      wg.globalCompositeOperation = 'source-over';
      wg.filter = 'contrast(1.10) brightness(1.18) sepia(0.04)';
      wg.drawImage(coupleImg, 0, 0, mw, mh);
      wg.filter = 'none';

      // Soft horizontal alpha feather instead of a hard rect clip (never reverse gradient when solidEnd >= mw!)
      if (revealP < 0.995) {
        const featherW = mw * 0.16;
        const solidEnd = mw * clipFrac - featherW * 0.5;
        if (solidEnd < mw) {
          const x0 = Math.max(0, solidEnd);
          const x1 = Math.min(mw, solidEnd + featherW);
          if (x1 > x0 + 1) {
            wg.globalCompositeOperation = 'destination-in';
            const mg = wg.createLinearGradient(x0, 0, x1, 0);
            mg.addColorStop(0.0, 'rgba(255,255,255,1)');
            mg.addColorStop(1.0, 'rgba(255,255,255,0)');
            wg.fillStyle = mg;
            wg.fillRect(0, 0, mw, mh);
            wg.globalCompositeOperation = 'source-over';
          }
        }
      }

      // Clip cleanly only to outer frame interior so dress never spills outside torn mount edges
      ctx.save();
      ctx.beginPath();
      ctx.rect(-fw * 0.48, -fh * 0.48, fw * 0.96, fh * 0.96);
      ctx.clip();
      ctx.drawImage(wc, cOffX, cOffY, cw, ch);
      ctx.restore();

      if (capture) {
        const visFrac = clamp(clipFrac, 0.56, 1.0);
        capture({ id: 'couple-portrait', label: revealP > 0.25 ? 'Lavinia & Tom Thumb' : 'Lavinia Warren Portrait', x: cx + cOffX + cw * visFrac * 0.5, y: cy + cOffY + ch * 0.48, width: cw * visFrac, height: ch * 0.92, rotation: angle, visible: true, image: coupleImg });
      }
    }

    ctx.restore();
  }

  function drawEmbers(ctx, w, h, sec, intensity, capture) {
    if (intensity <= 0.02) return;
    const rnd = mulberry32(31517);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 32; i++) {
      const bx = rnd(), by = rnd();
      const spX = 0.018 + rnd() * 0.045;
      const spY = 0.032 + rnd() * 0.072;
      const ph = rnd() * Math.PI * 2;
      const fx = ((bx - sec * spX + Math.sin(sec * 1.3 + ph) * 0.015) % 1 + 1) % 1;
      const fy = ((by - sec * spY) % 1 + 1) % 1;
      const rad = (0.002 + rnd() * 0.004) * w * (0.7 + 0.35 * intensity);
      const tw = 0.4 + 0.6 * Math.sin(sec * (2.4 + (i % 4)) + ph);
      const a = clamp(intensity * (0.24 + 0.44 * tw), 0, 0.9);
      const gx = fx * w, gy = fy * h;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, rad);
      // Soft glowing orange-red pinpoints matching REF dark-coat embers + cool-gold dust specks
      if (i % 4 === 0) {
        g.addColorStop(0, `rgba(255, 240, 200, ${a.toFixed(3)})`);
        g.addColorStop(0.45, `rgba(250, 178, 92, ${(a * 0.50).toFixed(3)})`);
      } else if (i % 4 === 1) {
        g.addColorStop(0, `rgba(255, 110, 58, ${a.toFixed(3)})`);
        g.addColorStop(0.45, `rgba(224, 58, 28, ${(a * 0.48).toFixed(3)})`);
      } else {
        g.addColorStop(0, `rgba(232, 224, 204, ${(a * 0.72).toFixed(3)})`);
        g.addColorStop(0.5, `rgba(196, 186, 166, ${(a * 0.28).toFixed(3)})`);
      }
      g.addColorStop(1, 'rgba(200, 40, 10, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(gx, gy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (capture) {
      capture({ id: 'embers-fx', label: 'Floating Embers', x: w * 0.5, y: h * 0.5, width: w * 0.9, height: h * 0.8, visible: true });
    }
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const motion = MOTION_PRESETS.includes(c.tcpMotion) ? c.tcpMotion : MOTION_PRESETS[0];
    const backdrop = BACKDROP_PRESETS.includes(c.tcpBackdrop) ? c.tcpBackdrop : BACKDROP_PRESETS[0];
    const pDepth = clamp(Number(c.tcpParallax ?? 1.0), 0.3, 1.8);
    const smokeAmt = clamp(Number(c.tcpSmoke ?? 1.05), 0, 1.8);
    const blurScale = clamp(Number(c.tcpBlurScale ?? 1.0), 0, 2.0);
    const silMul = clamp(Number(c.tcpSilhouette ?? 1.0), 0.5, 1.6);
    const revealOn = c.tcpRevealOn !== 'Off'
      && motion !== 'Pullback & Bokeh Wipe Only'
      && motion !== 'Slow Wide Pullback';
    const cScale = clamp(Number(c.tcpCoupleScale ?? 1.0), 0.75, 1.30);
    const hazeAmt = clamp(Number(c.tcpHaze ?? 0.90), 0, 1.6);
    const embersAmt = clamp(Number(c.tcpEmbers ?? 0.90), 0, 1.6);
    const grainAmt = clamp(Number(c.tcpGrain ?? 0.80), 0, 1.5);

    const normT = clamp(time, 0, 1);
    let effT = normT;
    if (motion === 'Reverse Push-In') effT = 1 - normT;
    const sec = (motion === 'Pullback & Bokeh Wipe Only') ? (effT * 5.4) : (effT * DURATION);

    const defaultBg = backdrop === 'Red Big-Top Close'
      ? (root + 'tent-bg.webp')
      : backdrop === 'Moody Backlit Fairground'
        ? (root + 'fairground-refined.webp')
        : (root + 'tent-wide-bg.webp');
    const tentImg = loadImage(c.tcpTentBg || defaultBg);
    const frameImg = loadImage(c.tcpVintageFrame || root + 'vintage-frame.webp');
    const coupleImg = loadImage(c.tcpCoupleCutout || root + 'new-couple.webp');

    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = c.impactLayers || {};

    ctx.fillStyle = '#0e0a09';
    ctx.fillRect(0, 0, w, h);

    // 1. Fairground backdrop — smooth continuous PCHIP camera across ALL 3 backdrop presets!
    const tentL = layers['tent-bg'] || {};
    const bgScNow = evalPchip(CAM_T, CAM_SC, sec);
    const bgAxNow = evalPchip(CAM_T, CAM_AX, sec);
    const bgDw0 = (3.0 / (16 / 9)) * CAM_SC[0];
    const bgU0 = 0.5 / bgDw0;
    const bgDwNow = (3.0 / (16 / 9)) * bgScNow;
    const bgDxNow = (1.0 - bgDwNow) * bgAxNow;
    const bgUNow = (0.5 - bgDxNow) / bgDwNow;
    const camZ = CAM_WZ_BG * (1.0 - CAM_SC[0] / bgScNow);
    const camX = (bgUNow - bgU0) * CAM_PAN_G * mix(1, pDepth, 0.55) + 0.045 * Math.max(0, sec - 4.6) * mix(1, pDepth, 0.55);

    if (ready(tentImg) && !tentL.hidden) {
      const closeFairground = backdrop === 'Moody Backlit Fairground';
      let sc, ax, ay;
      if (motion === 'Slow Wide Pullback') {
        sc = mix(1.42, 1.04, smoother(normT));
        ax = mix(0.12, 0.88, smoother(normT));
        ay = mix(0.46, 0.30, smoother(normT));
      } else if (closeFairground) {
        sc = bgScNow;
        ax = bgAxNow;
        ay = evalPchip([0.0, 1.4, 3.0, 5.2, 11.4], [0.78, 0.79, 0.79, 0.77, 0.74], sec);
      } else {
        sc = evalPchip(TENT_T, TENT_SC, sec);
        ax = evalPchip(TENT_T, TENT_AX, sec);
        ay = evalPchip(TENT_T, TENT_AY, sec);
      }
      sc *= Number(tentL.scale ?? 1);
      const iw = tentImg.naturalWidth, ih = tentImg.naturalHeight;
      const base = Math.max(w / iw, h / ih) * sc;
      const dw = iw * base, dh = ih * base;
      const dx = (w - dw) * ax + Number(tentL.x || 0) * w;
      const dy = (h - dh) * ay + Number(tentL.y || 0) * h;

      ctx.save();
      const bgDefocus = mix(1.10, 0.90, smoother(span(sec, 2.0, 5.2))) * h / 480;
      const brightBoost = mix(1.00, 1.12, smoother(span(sec, 1.6, 4.8)));
      if (typeof ctx.filter === 'string') {
        ctx.filter = `blur(${bgDefocus.toFixed(1)}px) brightness(${brightBoost.toFixed(2)}) contrast(1.04) saturate(1.04)`;
      }
      ctx.drawImage(tentImg, dx, dy, dw, dh);
      if (typeof ctx.filter === 'string') ctx.filter = 'none';
      ctx.restore();

      if (capture) {
        capture({ id: 'tent-bg', label: 'Circus Tent Crowd', x: w * 0.5, y: h * 0.5, width: w, height: h, visible: true, image: tentImg });
      }
    }

    // Rich plum-burgundy left shadow + soft-light warm bloom
    const pullP = smoother(span(sec, 1.4, 4.6));
    if (hazeAmt > 0.02) {
      const lv = ctx.createLinearGradient(0, 0, w * 0.62, h * 0.56);
      const lShadowA = (0.42 * (1 - pullP * 0.62) * hazeAmt);
      lv.addColorStop(0, `rgba(42, 24, 34, ${lShadowA.toFixed(3)})`);
      lv.addColorStop(0.55, `rgba(48, 28, 34, ${(lShadowA * 0.48).toFixed(3)})`);
      lv.addColorStop(1, 'rgba(26, 20, 28, 0)');
      ctx.fillStyle = lv;
      ctx.fillRect(0, 0, w, h);

      // Soft-light warm amber-rose bloom across left striped awning
      const roseP = smoother(span(sec, 2.0, 4.4)) * (1 - smoother(span(sec, 6.2, 8.8)) * 0.5);
      if (roseP > 0.01) {
        const rg = ctx.createRadialGradient(w * 0.16, h * 0.24, w * 0.04, w * 0.24, h * 0.30, w * 0.52);
        rg.addColorStop(0, `rgba(218, 162, 126, ${(0.28 * roseP * hazeAmt).toFixed(3)})`);
        rg.addColorStop(0.55, `rgba(168, 118, 94, ${(0.14 * roseP * hazeAmt).toFixed(3)})`);
        rg.addColorStop(1, 'rgba(110, 82, 74, 0)');
        ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rg; ctx.fillRect(0, 0, w, h); ctx.restore();
      }

      // Luminous golden backlit aisle spotlight inside the V-gap between #1L & #2
      const aisleFade = 1 - smoother(span(sec, 3.8, 5.6));
      if (aisleFade > 0.01) {
        const aisleA = mix(0.24, 0.36, smoother(span(sec, 0.8, 2.1))) * aisleFade * hazeAmt;
        const ag = ctx.createRadialGradient(w * 0.46, h * 0.82, w * 0.02, w * 0.48, h * 0.72, w * 0.30);
        ag.addColorStop(0, `rgba(255, 226, 158, ${aisleA.toFixed(3)})`);
        ag.addColorStop(0.50, `rgba(232, 174, 102, ${(aisleA * 0.48).toFixed(3)})`);
        ag.addColorStop(1, 'rgba(200, 128, 56, 0)');
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = ag; ctx.fillRect(0, 0, w, h); ctx.restore();
      }

      // Soft sunlit cream-gold haze softening distant blue big-tops
      const sg = ctx.createRadialGradient(w * 0.86, h * 0.22, w * 0.04, w * 0.76, h * 0.30, w * 0.62);
      sg.addColorStop(0, `rgba(255, 246, 210, ${(mix(0.32, 0.48, pullP) * hazeAmt).toFixed(3)})`);
      sg.addColorStop(0.46, `rgba(234, 216, 172, ${(mix(0.14, 0.22, pullP) * hazeAmt).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(210, 184, 138, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 1810-style multi-depth smoke helper (places drifting atmospheric fog BETWEEN silhouettes & in sky)
    function drawMistBand(secNow, alphaBase, yCenter, ySpread, xMin, xMax, colorRGB, seed, nPuffs) {
      if (smokeAmt <= 0.02 || alphaBase <= 0.003) return;
      const rnd = mulberry32(seed);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < nPuffs; i++) {
        const bx = xMin + rnd() * (xMax - xMin);
        const by = yCenter + (rnd() - 0.5) * ySpread;
        const driftX = (0.012 + rnd() * 0.018) * (i % 2 === 0 ? -1 : 1);
        const px = w * (bx + Math.sin(secNow * (0.28 + rnd() * 0.22) + i * 1.7) * 0.032 + driftX * Math.sin(secNow * 0.2 + i));
        const py = h * (by + Math.cos(secNow * 0.24 + i * 1.3) * 0.018);
        const rad = w * (0.11 + rnd() * 0.13);
        const a = clamp(alphaBase * smokeAmt * (0.75 + 0.35 * (i % 2)), 0, 0.42);
        const fg = ctx.createRadialGradient(px, py, rad * 0.06, px, py, rad);
        fg.addColorStop(0.0, `rgba(${colorRGB}, ${a.toFixed(3)})`);
        fg.addColorStop(0.50, `rgba(${colorRGB}, ${(a * 0.48).toFixed(3)})`);
        fg.addColorStop(1.0, `rgba(${colorRGB}, 0)`);
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // PROCEDURAL FBM BILLOWING SMOKE — Background Sky & Awning Plumes
    const skySmokeFade = 1 - smoother(span(sec, 6.4, 9.0)) * 0.42;
    // Upper-left sunlit smoke blooming across red/white striped awning (+2.4s -> +4.8s)
    const leftAwningSmoke = smoother(span(sec, 1.8, 3.6)) * skySmokeFade;
    drawSmokePlumeLayer(ctx, w, h, sec, {
      amt: smokeAmt, tone: 'cream', seed: 41001, count: 6,
      xMin: 0.02, xMax: 0.36, yMin: 0.04, yMax: 0.34,
      sizeMin: 0.26, sizeMax: 0.42, driftX: 0.012, driftY: -0.010,
      alpha: 0.26, fade: leftAwningSmoke
    });
    // Thick billowing smoke rising between striped red-white awning & blue big-top peaks
    drawSmokePlumeLayer(ctx, w, h, sec, {
      amt: smokeAmt, tone: 'cream', seed: 41117, count: 8,
      xMin: 0.28, xMax: 0.72, yMin: 0.06, yMax: 0.44,
      sizeMin: 0.24, sizeMax: 0.42, driftX: -0.010, driftY: -0.016,
      alpha: 0.22, fade: skySmokeFade
    });
    drawSmokePlumeLayer(ctx, w, h, sec, {
      amt: smokeAmt, tone: 'cool', seed: 41203, count: 7,
      xMin: 0.52, xMax: 1.04, yMin: 0.08, yMax: 0.44,
      sizeMin: 0.26, sizeMax: 0.46, driftX: -0.008, driftY: -0.012,
      alpha: 0.20, fade: skySmokeFade
    });

    // Subtle luminous backlit mist behind mid-ground crowd & open V-aisle
    const midMistFade = mix(0.65, 1.0, smoother(span(sec, 0.4, 2.0))) * (1 - smoother(span(sec, 5.4, 7.6)) * 0.52);
    drawSmokePlumeLayer(ctx, w, h, sec, {
      amt: smokeAmt, tone: 'gold', seed: 41319, count: 8,
      xMin: 0.34, xMax: 0.96, yMin: 0.42, yMax: 0.78,
      sizeMin: 0.22, sizeMax: 0.38, driftX: -0.010, driftY: -0.010,
      alpha: 0.24, fade: midMistFade
    });

    // Rising sky smoke plume behind archive board (delays until +3.6s so crowd stays velvety dark!)
    drawRisingSmoke(ctx, w, h, sec, smokeAmt, capture);

    // Unified 3D pinhole cutout projector — ALL 6 silhouettes strictly obey v_i ∝ 1/(wz_i - camZ)!
    // Depth order: rear-grey (5.20) > open-left (3.60) > open-right (3.20) > sweep-left (2.75) > sweep-right (2.05) > far-right (1.65)
    function drawPinholeCutout(img, spec, id, label) {
      if (!ready(img) || sec < spec.tIn || sec > spec.tOut) return;
      const depth = spec.wz - camZ;
      if (depth <= 0.25) return;
      const proj = CAM_FOCAL / depth;
      // Optional gentle world walk (used smoothly only for far-right foreground audience pass)
      const wxNow = spec.wx + (spec.walkVx ? spec.walkVx * Math.max(0, sec - spec.tWalk0) : 0);
      const sx = 0.5 + (wxNow - camX) * proj;
      const wyNow = spec.wy + (spec.riseFrom && sec < spec.tIn + (spec.riseDur || 0.45)
        ? spec.riseFrom * (1 - smoother(span(sec, spec.tIn, spec.tIn + (spec.riseDur || 0.45))))
        : 0);
      const crownY = CAM_HORIZON_Y + wyNow * proj;
      const hatWFrac = spec.pw * proj;
      const dh = hatWFrac * w / (spec.hatWidth * (img.naturalWidth / Math.max(1, img.naturalHeight)) * h);
      const fadeIn = spec.fadeIn > 0 ? smoother(span(sec, spec.tIn, spec.tIn + spec.fadeIn)) : 1;
      const fadeOut = spec.fadeOut > 0 ? (1 - smoother(span(sec, spec.tOut - spec.fadeOut, spec.tOut))) : 1;
      const alpha = fadeIn * fadeOut;
      if (alpha <= 0.005) return;
      const blur = typeof spec.blur === 'function' ? spec.blur(sec) : spec.blur;
      ctx.save();
      ctx.globalAlpha *= alpha;
      drawByCrown(ctx, w, h, img, sx, crownY, dh, spec.hatTop,
        blur * h / 480 * blurScale, clamp(spec.bri / silMul, 0.52, 1.24), 1.02, 0.88,
        layers[id], capture, id, label);
      ctx.restore();
      if (id === 'open-right' && hazeAmt > 0.02 && !layers[id]?.hidden) {
        const lObj = layers[id] || {};
        const dw = dh * h * Number(lObj.scale ?? 1) * (img.naturalWidth / Math.max(1, img.naturalHeight));
        const cxR = w * sx + Number(lObj.x || 0) * w;
        const dyR = h * crownY - dh * h * Number(lObj.scale ?? 1) * spec.hatTop + Number(lObj.y || 0) * h;
        ctx.save();
        ctx.globalAlpha *= alpha;
        ctx.globalCompositeOperation = 'screen';
        ctx.translate(cxR, dyR + dh * h * Number(lObj.scale ?? 1) * 0.31);
        ctx.scale(1, 0.22);
        const radius = dw * 0.32;
        const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
        glow.addColorStop(0, `rgba(147, 177, 207, ${(0.05 * hazeAmt).toFixed(3)})`);
        glow.addColorStop(0.5, `rgba(104, 136, 166, ${(0.025 * hazeAmt).toFixed(3)})`);
        glow.addColorStop(1, 'rgba(104, 136, 166, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
        ctx.restore();
      }
    }

    // Thick billowing FBM smoke directly behind the old man (rear-grey) — key focal haze flagged in diff diagnostic!
    const oldManSmokeFade = smoother(span(sec, 1.2, 2.4)) * (1 - smoother(span(sec, 6.2, 8.8)) * 0.62);
    drawSmokePlumeLayer(ctx, w, h, sec, {
      amt: smokeAmt, tone: 'cream', seed: 41443, count: 9,
      xMin: 0.30, xMax: 0.94, yMin: 0.30, yMax: 0.72,
      sizeMin: 0.26, sizeMax: 0.44, driftX: -0.012, driftY: -0.014,
      alpha: 0.34, fade: oldManSmokeFade
    });
    drawSmokePlumeLayer(ctx, w, h, sec, {
      amt: smokeAmt, tone: 'cool', seed: 41479, count: 7,
      xMin: 0.38, xMax: 1.02, yMin: 0.38, yMax: 0.78,
      sizeMin: 0.24, sizeMax: 0.40, driftX: -0.010, driftY: -0.010,
      alpha: 0.26, fade: oldManSmokeFade
    });

    // 1) Farthest crowd silhouette in mid-aisle — 100% solid physical parallax (ZERO fake alpha fade!)
    drawPinholeCutout(loadImage(c.tcpRearGrey || root + 'new-distant.webp'),
      { wx: 1.52, wy: -0.355, wz: 5.20, pw: 0.70, hatWidth: 0.261, hatTop: 0.116, tIn: 0.0, tOut: 11.4, fadeIn: 0, fadeOut: 0, blur: 3.6, bri: 0.86 },
      'rear-grey', 'Grey-haired rear listener');

    // Swirling golden-cream FBM smoke wrapping in FRONT of the old man's lower coat & BEHIND the opening pair!
    drawSmokePlumeLayer(ctx, w, h, sec, {
      amt: smokeAmt, tone: 'gold', seed: 41519, count: 7,
      xMin: 0.22, xMax: 0.90, yMin: 0.44, yMax: 0.82,
      sizeMin: 0.20, sizeMax: 0.34, driftX: -0.010, driftY: -0.011,
      alpha: 0.21, fade: (1 - smoother(span(sec, 5.2, 7.6)) * 0.68)
    });

    // 2) Opening paired listeners — 100% solid physical exit off the LEFT frame edge (matches REF +0.25->+4.25s!)
    drawPinholeCutout(loadImage(c.tcpOpenLeft || root + 'elegant-listener-tall-taupe.webp'),
      { wx: -0.42, wy: -0.39, wz: 3.75, pw: 0.49, hatWidth: 0.267, hatTop: 0.003, tIn: 0.0, tOut: 11.4, fadeIn: 0, fadeOut: 0,
        blur: s => mix(3.0, 4.0, smoother(span(s, 0.6, 2.8))), bri: 0.82 },
      'open-left', 'Opening Left Bowler');
    drawPinholeCutout(loadImage(c.tcpOpenRight || root + 'elegant-listener-navy.webp'),
      { wx: 0.94, wy: -0.34, wz: 3.20, pw: 0.55, hatWidth: 0.357, hatTop: 0.003, tIn: 0.0, tOut: 11.4, fadeIn: 0, fadeOut: 0,
        blur: s => mix(3.4, 5.0, smoother(span(s, 0.5, 2.0))), bri: 0.80 },
      'open-right', 'Opening Right Bowler');

    // Billowing inter-character smoke strictly BETWEEN opening pair & arriving #2/#3/#4 (fills the golden V-gap & wraps shoulders!)
    drawSmokePlumeLayer(ctx, w, h, sec, {
      amt: smokeAmt, tone: 'cream', seed: 41609, count: 8,
      xMin: 0.14, xMax: 0.88, yMin: 0.40, yMax: 0.82,
      sizeMin: 0.18, sizeMax: 0.32, driftX: -0.008, driftY: -0.012,
      alpha: 0.19, fade: (1 - smoother(span(sec, 5.4, 7.8)) * 0.72)
    });
    const g4SmokeP = smoother(span(sec, 1.8, 3.6)) * (1 - smoother(span(sec, 6.8, 9.0)) * 0.78);
    drawSmokePlumeLayer(ctx, w, h, sec, {
      amt: smokeAmt, tone: 'cool', seed: 41729, count: 7,
      xMin: 0.40, xMax: 1.04, yMin: 0.34, yMax: 0.76,
      sizeMin: 0.22, sizeMax: 0.36, driftX: -0.010, driftY: -0.008,
      alpha: 0.22, fade: g4SmokeP
    });

    // 3) Guy #2 (right-center entrance) & Guy #3 (TOWERING far-left bowler) — 100% solid physical edge entry & exit!
    drawPinholeCutout(loadImage(c.tcpSweepRight || root + 'foreground-bowler-first.png'),
      { wx: 1.22, wy: -0.60, wz: 2.15, pw: 0.82, hatWidth: 0.308, hatTop: 0.192, tIn: 0.0, tOut: 11.4, fadeIn: 0, fadeOut: 0,
        blur: s => mix(3.8, 4.6, smoother(span(s, 1.6, 3.8))), bri: 0.68 },
      'sweep-right', 'Right Entrance Bowler');
    drawPinholeCutout(loadImage(c.tcpSweepLeft || root + 'new-sweep-left.webp'),
      { wx: -0.12, wy: -0.88, wz: 2.95, pw: 0.72, hatWidth: 0.248, hatTop: 0.063, tIn: 1.65, tOut: 11.4, fadeIn: 0, fadeOut: 0,
        riseFrom: 1.25, riseDur: 0.48, blur: s => mix(3.6, 4.4, smoother(span(s, 2.0, 4.0))), bri: 0.68 },
      'sweep-left', 'Left Entrance Bowler');

    // 4) Distressed archive frame (full-bleed smooth glide) + feathered Tom Thumb reveal wipe
    if (revealOn && sec >= 4.15) {
      drawCoupleRevealCard(ctx, w, h, sec, frameImg, coupleImg, cScale, layers, capture);
    }

    // 5) Guy #4 — smooth continuous R->L walk (eased onset, no 3.2s kink!) locking REF +2.80->+6.60s!
    drawPinholeCutout(loadImage(c.tcpFarRight || root + 'new-observer.webp'),
      { wx: 2.66, wy: -0.72, wz: 1.65, pw: 0.56, hatWidth: 0.275, hatTop: 0.011, tIn: 0.0, tOut: 11.4, fadeIn: 0, fadeOut: 0,
        walkVx: -0.36, tWalk0: 2.60, blur: s => mix(3.0, 3.8, smoother(span(s, 3.8, 5.6))), bri: 0.72 },
      'far-right-listener', 'Far-right listener');

    // Whisper-thin foreground FBM smoke wisp tying #2/#3/#4 softly into the dusty fairground air
    drawSmokePlumeLayer(ctx, w, h, sec, {
      amt: smokeAmt, tone: 'gold', seed: 41897, count: 5,
      xMin: 0.06, xMax: 0.94, yMin: 0.58, yMax: 0.94,
      sizeMin: 0.24, sizeMax: 0.36, driftX: -0.009, driftY: -0.008,
      alpha: 0.095, fade: (1 - smoother(span(sec, 6.0, 8.8)) * 0.75)
    });

    // Subtle 35mm matte film-floor lift calibrated strictly to REF measured p5 (24 at +0.4s -> 11 at +3.4s)
    {
      const liftP = 1 - smoother(span(sec, 1.0, 2.8));
      const floorR = Math.round(mix(5, 22, liftP));
      const floorG = Math.round(mix(4, 15, liftP));
      const floorB = Math.round(mix(6, 20, liftP));
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgb(${floorR}, ${floorG}, ${floorB})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Subtle grounding vignette matching REF dark frame edges
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.28, w * 0.5, h * 0.50, w * 0.88);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(18, 12, 18, 0.36)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);

    // Opening crimson-gold horizontal bottom film-burn flare (soft tail clears cleanly by +0.22s)
    if (sec < 0.22) {
      const fp = 1 - smoother(span(sec, 0.0, 0.20));
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const bgFlare = ctx.createLinearGradient(0, h * 0.45, 0, h);
      bgFlare.addColorStop(0.0, 'rgba(235, 42, 24, 0)');
      bgFlare.addColorStop(0.45, `rgba(245, 78, 28, ${(0.70 * fp).toFixed(3)})`);
      bgFlare.addColorStop(0.78, `rgba(255, 220, 170, ${(0.92 * fp).toFixed(3)})`);
      bgFlare.addColorStop(1.0, `rgba(255, 252, 245, ${(1.00 * fp).toFixed(3)})`);
      ctx.fillStyle = bgFlare;
      ctx.fillRect(0, 0, w, h);
      const lg = ctx.createRadialGradient(w * 0.04, h * 0.50, w * 0.01, w * 0.06, h * 0.50, w * 0.34);
      lg.addColorStop(0.0, `rgba(255, 255, 252, ${(0.98 * fp).toFixed(3)})`);
      lg.addColorStop(0.28, `rgba(255, 92, 42, ${(0.80 * fp).toFixed(3)})`);
      lg.addColorStop(0.72, `rgba(210, 22, 18, ${(0.42 * fp).toFixed(3)})`);
      lg.addColorStop(1.0, 'rgba(180, 12, 12, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Floating warm orange-red embers + fine pale dust specks + animated 35mm film grain
    drawEmbers(ctx, w, h, sec * 0.46, embersAmt * 1.15, capture);
    if (grainAmt > 0.02) {
      const gr = ensureGrain();
      ctx.save();
      ctx.globalAlpha = 0.075 * grainAmt;
      const frame = Math.floor(sec * 24);
      const ox = (frame * 37) % 160;
      const oy = (frame * 53) % 160;
      const pat = ctx.createPattern(gr, 'repeat');
      if (pat) {
        ctx.translate(-ox, -oy);
        ctx.fillStyle = pat;
        ctx.fillRect(ox, oy, w, h);
      }
      ctx.restore();
    }
  }

  window.TentCrowdParallax = {
    id: 'tent-crowd-parallax',
    duration: DURATION,
    fields,
    draw
  };
})();
