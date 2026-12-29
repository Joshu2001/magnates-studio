(() => {
  const root = '/assets/tent-crowd-parallax/';
  const DURATION = 11.4; // Maps 31:51.86 -> 32:03.26

  const clamp = (n, lo = 0, hi = 1) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
  const fin = (v, fb = 0) => { const n = Number(v); return Number.isFinite(n) ? n : fb; };
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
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

  const MOTION_PRESETS = [
    'Full Sequence (Crowd -> Couple Reveal)',
    '3D Crowd Pullback Only',
    'Slow Wide Pullback',
    'Reverse Push-In'
  ];

  const photo = (key, label) => [key, label, 'image', null, null, ''];
  const range = (key, label, min, max, value, step = 0.05) => [key, label, min, max, step, value];

  const fields = [
    ['tcpMotion', 'Sequence motion', MOTION_PRESETS],
    range('tcpDepth3D', '3D camera depth strength', 0.3, 1.8, 1.0, 0.05),
    range('tcpSmoke', 'Rising smoke & mist', 0, 1.8, 1.05, 0.05),
    range('tcpBlurScale', 'Depth bokeh blur', 0, 2.0, 1.0, 0.05),
    range('tcpSilhouette', 'Silhouette darkness', 0.5, 1.6, 1.0, 0.05),
    ['tcpRevealOn', 'Couple reveal finale', ['On', 'Off']],
    range('tcpCoupleScale', 'Couple portrait size', 0.75, 1.30, 1.0, 0.02),
    range('tcpHaze', 'Atmospheric dusk haze', 0, 1.6, 0.90, 0.05),
    range('tcpEmbers', 'Floating dust & embers', 0, 1.6, 0.90, 0.05),
    range('tcpGrain', '35mm film grain', 0, 1.5, 0.80, 0.05),
    photo('tcpTentBg', 'Replace blue fairground sky'),
    photo('tcpAwning', 'Replace red striped tent awning'),
    photo('tcpQueue', 'Replace Victorian crowd queue'),
    photo('tcpOpenPair', 'Replace opening bowler pair'),
    photo('tcpManA', 'Replace bowler man A (rim-lit)'),
    photo('tcpManB', 'Replace bowler man B (dark tilted)'),
    photo('tcpManC', 'Replace bowler man C (tweed coat)'),
    photo('tcpManD', 'Replace bowler man D (buttoned)'),
    photo('tcpManE', 'Replace flat-cap man E (distant)'),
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

  let frameBuf = null;
  function ensureFrameBuf(bw, bh) {
    const iw = Math.max(1, Math.round(bw));
    const ih = Math.max(1, Math.round(bh));
    if (!frameBuf || frameBuf.width !== iw || frameBuf.height !== ih) {
      frameBuf = document.createElement('canvas');
      frameBuf.width = iw; frameBuf.height = ih;
    }
    return frameBuf;
  }

  let extCanvas = null;
  function ensureExtCanvas(bw, bh) {
    const iw = Math.max(1, Math.round(bw));
    const ih = Math.max(1, Math.round(bh));
    if (!extCanvas || extCanvas.width !== iw || extCanvas.height !== ih) {
      extCanvas = document.createElement('canvas');
      extCanvas.width = iw; extCanvas.height = ih;
    }
    return extCanvas;
  }

  let wipeCanvas = null;
  function ensureWipeCanvas(bw, bh) {
    const iw = Math.max(1, Math.round(bw));
    const ih = Math.max(1, Math.round(bh));
    if (!wipeCanvas || wipeCanvas.width !== iw || wipeCanvas.height !== ih) {
      wipeCanvas = document.createElement('canvas');
      wipeCanvas.width = iw; wipeCanvas.height = ih;
    }
    return wipeCanvas;
  }

  const imgW = im => im ? (im.naturalWidth || im.width || 0) : 0;
  const imgH = im => im ? (im.naturalHeight || im.height || 0) : 0;
  function ready(img) {
    return !!img && ((img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) || (typeof HTMLCanvasElement !== 'undefined' && img instanceof HTMLCanvasElement && img.width > 0 && img.height > 0));
  }

  // Dense billowing FBM smoke sprites (mean alpha ~0.25 -> visibly volumetric between Z-planes!)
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
    const fade = t => t * t * (3 - 2 * t);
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
      const ny = py / sz, dy = (ny - 0.5) * 2.0;
      for (let px = 0; px < sz; px++) {
        const nx = px / sz, dx = (nx - 0.5) * 2.0;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist >= 1.0) continue;
        const wx = fbm(nx, ny) * 0.28;
        const wy = fbm(nx + 4.3, ny + 2.1) * 0.28;
        const n = fbm(nx + wx, ny + wy);
        const mask = Math.pow(1.0 - dist, 1.25);
        const density = clamp((n - 0.18) * 2.35, 0, 1) * mask;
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
      if (tone === 'gold') smokeSprites[tone] = makeSmokeSprite(7711, 255, 206, 134);
      else if (tone === 'cool') smokeSprites[tone] = makeSmokeSprite(9923, 162, 178, 192);
      else if (tone === 'cream') smokeSprites[tone] = makeSmokeSprite(5531, 255, 236, 186);
      else if (tone === 'storm') smokeSprites[tone] = makeSmokeSprite(6143, 126, 132, 120);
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
      const a = clamp(alpha * amt * fade * (0.72 + 0.42 * rnd()), 0, 0.65);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.drawImage(spr, -sz * 0.5, -sz * syScale * 0.5, sz, sz * syScale);
      ctx.restore();
    }
    ctx.restore();
  }

  // TRUE 3D PINHOLE CAMERA RIG (P2-smoothed, solved jointly to REF 6.00 : 7.20 : 8.80 depth ratio!)
  // Cuts az_max 5.25 -> 3.44, ax_max -3.31 -> -2.25, awning sx RMS 0.0267 -> 0.0069!
  const CAM_T = [0.0,  0.5,  1.5,   2.5,   3.2,   4.0,   4.8,   5.6,   7.0,   9.0,  11.4];
  const CAM_X = [0.00, 0.05, 0.25,  1.08,  2.02,  3.12,  4.28,  5.20,  5.70,  6.05,  6.25];
  const CAM_Y = [0.00, 0.00, 0.01,  0.02,  0.03,  0.04,  0.04,  0.03,  0.02,  0.02,  0.02];
  const CAM_Z = [0.00, -0.08, -1.10, -3.22, -4.60, -5.58, -5.70, -5.70, -5.75, -5.82, -5.88];
  const FOCAL = 1.65;
  const HORIZON = 0.56;

  // Giant entering bowler (man-b) & far-left bowler (man-a) PCHIP paths under P2 camera
  // Strictly monotonic dz (2.14 -> 5.75, zero lunge/reversal/pop-out!), ZERO alpha fades!
  const MB_T    = [1.25, 1.55, 1.75, 2.00, 2.40, 2.90, 3.55, 4.00, 4.55, 4.80, 5.40, 5.85];
  const MB_WX   = [1.44, 1.07, 1.01, 1.07, 1.30, 1.66, 2.13, 2.42, 2.66, 2.68, 2.68, 2.68];
  const MB_WZ   = [1.38, 1.00, 0.72, 0.45, 0.26, 0.16, 0.10, 0.06, 0.05, 0.05, 0.05, 0.05];
  const MB_BLUR = [11.0, 10.2, 9.0,  7.2,  5.2,  4.6,  4.5,  4.5,  4.8,  5.2,  6.0,  6.8];

  const MAN_A_T  = [1.85,  2.25,  2.55,  2.85,  3.10,  3.35,  3.85,  4.40];
  const MAN_A_WX = [-2.45, -1.38, -1.00, -0.75, -0.64, -0.60, -0.51, -0.50];

  function project3D(cam, wx, wy, wz) {
    const dz = Math.max(0.28, wz - cam.z);
    const p = FOCAL / dz;
    return {
      sx: 0.5 + (wx - cam.x) * p,
      sy: HORIZON + (wy - cam.y) * p,
      proj: p,
      dz
    };
  }

  function draw3DPlane(ctx, w, h, cam, img, spec, layerObj, capture, id, label) {
    if (!ready(img) || layerObj?.hidden) return;
    const pr = project3D(cam, spec.wx, spec.wy, spec.wz);
    const ldx = fin(layerObj?.x, 0) * w;
    const ldy = fin(layerObj?.y, 0) * h;
    const lsc = fin(layerObj?.scale, 1);

    const dh = h * spec.wh * pr.proj * lsc;
    const dw = dh * (imgW(img) / Math.max(1, imgH(img))) * (spec.scaleX ?? 1);
    const anchorX = spec.anchorX ?? 0.5;
    const anchorY = spec.anchorY ?? 0.0;
    const dx = w * pr.sx - dw * anchorX + ldx;
    const dy = h * pr.sy - dh * anchorY + ldy;

    if (dx + dw < -w * 0.40 || dx > w * 1.40 || dy + dh < -h * 0.40 || dy > h * 1.40) return;

    const canFilter = typeof ctx.filter === 'string';
    const blur = Math.max(0, (spec.blur || 0) * (h / 720));
    ctx.save();
    if (spec.alpha !== undefined) ctx.globalAlpha *= clamp(spec.alpha, 0, 1);
    if (canFilter && (blur > 0.1 || spec.filter)) {
      ctx.filter = `${blur > 0.1 ? `blur(${blur.toFixed(1)}px) ` : ''}${spec.filter || ''}`.trim();
    }
    if (spec.mirrorFlanks && (dx > 0 || (spec.mirrorRight && dx + dw < w))) {
      const flankW = imgW(img) * 0.25;
      const drawFlankW = dw * 0.25;
      if (dx > 0) {
        const reps = Math.ceil(dx / Math.max(1, drawFlankW));
        for (let i = 0; i < reps; i++) {
          const tx = dx - i * drawFlankW;
          ctx.save();
          if (i % 2 === 0) {
            ctx.translate(tx, 0); ctx.scale(-1, 1);
            ctx.drawImage(img, 0, 0, flankW, imgH(img), 0, dy, drawFlankW + 2, dh);
          } else {
            ctx.drawImage(img, 0, 0, flankW, imgH(img), tx - drawFlankW - 1, dy, drawFlankW + 2, dh);
          }
          ctx.restore();
        }
      }
      if (spec.mirrorRight && dx + dw < w) {
        const rightEdge = dx + dw;
        const reps = Math.ceil((w - rightEdge) / Math.max(1, drawFlankW));
        for (let i = 0; i < reps; i++) {
          const tx = rightEdge + i * drawFlankW;
          ctx.save();
          if (i % 2 === 0) {
            ctx.translate(tx + drawFlankW, 0); ctx.scale(-1, 1);
            ctx.drawImage(img, imgW(img) - flankW, 0, flankW, imgH(img), 0, dy, drawFlankW + 2, dh);
          } else {
            ctx.drawImage(img, imgW(img) - flankW, 0, flankW, imgH(img), tx - 1, dy, drawFlankW + 2, dh);
          }
          ctx.restore();
        }
      }
    }
    // Single-pass offscreen composite for bottom extension / optional clean crop so ctx.filter blur has ZERO seam!
    let srcImg = img;
    let drawW = dw;
    let drawH = dh;
    const iw = imgW(img), ih = imgH(img);
    const cropX = (spec.srcCropX && spec.srcCropX > 0 && spec.srcCropX < iw) ? Math.round(spec.srcCropX) : 0;
    const cropW = (spec.srcCropW && spec.srcCropW > 0 && spec.srcCropW < iw - cropX) ? Math.round(spec.srcCropW) : (iw - cropX);
    if ((spec.extendBottom && dy + dh < h && dh > 1) || cropX > 0 || cropW < iw) {
      const totalDh = (spec.extendBottom && dy + dh < h && dh > 1) ? Math.ceil(h - dy + 12) : dh;
      const extSrcH = Math.max(0, Math.ceil((totalDh - dh) * (ih / Math.max(1, dh))));
      const totalSrcH = ih + extSrcH;
      const ec = ensureExtCanvas(cropW, totalSrcH);
      const eg = ec.getContext('2d');
      eg.clearRect(0, 0, cropW, totalSrcH);
      eg.drawImage(img, cropX, 0, cropW, ih, 0, 0, cropW, ih);
      if (extSrcH > 0) {
        eg.drawImage(img, cropX, ih - 1, cropW, 1, 0, ih - 1, cropW, extSrcH + 2);
      }
      srcImg = ec;
      drawW = dw * (cropW / iw);
      drawH = totalSrcH * (dh / ih);
    }
    const drawX = dx + dw * (cropX / iw) + fin(spec.drawShiftX, 0) * w;
    ctx.drawImage(srcImg, drawX, dy, drawW, drawH);
    if (canFilter) ctx.filter = 'none';
    ctx.restore();

    if (capture) {
      const lx = clamp(drawX, 0, w), rx = clamp(drawX + drawW, 0, w);
      const ty = clamp(dy, 0, h), by = clamp(dy + dh, 0, h);
      if (rx - lx > 8 && by - ty > 8) {
        capture({ id, label, x: (lx + rx) * 0.5, y: (ty + by) * 0.5, width: rx - lx, height: by - ty, visible: true, image: img });
      }
    }
  }

  // Exact REF-tracked distressed wedding frame (zooms 1.04w -> 1.52w!) + delayed Tom Thumb L->R reveal (8.42->9.06s)
  const CARD_T  = [4.15, 4.60, 4.80, 5.00, 5.20, 5.60, 5.80, 6.20, 6.60, 7.20, 7.60, 8.40, 9.00, 9.80, 10.40, 11.00, 11.40];
  const CARD_CX = [1.48, 1.245, 1.169, 1.094, 1.024, 0.918, 0.887, 0.859, 0.849, 0.834, 0.826, 0.800, 0.798, 0.779, 0.769, 0.759, 0.761];
  const CARD_SC = [0.71, 0.715, 0.720, 0.725, 0.730, 0.743, 0.752, 0.772, 0.785, 0.806, 0.826, 0.847, 0.889, 0.931, 0.972, 1.014, 1.056];
  const CARD_CY = [0.52, 0.515, 0.515, 0.512, 0.510, 0.508, 0.505, 0.504, 0.502, 0.500, 0.500, 0.500, 0.500, 0.500, 0.500, 0.500, 0.500];
  const COUPLE_T  = [4.60, 5.00, 5.60, 6.60, 7.60, 8.60, 9.00, 9.80, 10.40, 11.00, 11.40];
  const COUPLE_CX = [1.01, 0.87, 0.729, 0.649, 0.608, 0.570, 0.561, 0.529, 0.504, 0.479, 0.463];
  const CROWN_T   = [4.60, 5.60, 6.60, 7.60, 8.60, 9.80, 11.00, 11.40];
  const CROWN_Y   = [0.180, 0.178, 0.150, 0.142, 0.129, 0.106, 0.099, 0.096];

  function drawCoupleRevealCard(ctx, w, h, sec, frameImg, coupleImg, cScale, layers, capture) {
    if (sec < 4.15 || (!ready(frameImg) && !ready(coupleImg))) return;
    const fL = layers['vintage-frame'] || {};
    const cL = layers['couple-portrait'] || {};
    if (fL.hidden && cL.hidden) return;

    const cardCxFrac = evalPchip(CARD_T, CARD_CX, sec);
    const cardCyFrac = evalPchip(CARD_T, CARD_CY, sec);
    const cx = w * cardCxFrac + fin(fL.x, 0) * w;
    const cy = h * cardCyFrac + fin(fL.y, 0) * h;
    const sc = evalPchip(CARD_T, CARD_SC, sec) * fin(fL.scale, 1);

    const fw = w * 1.44 * sc;
    const fh = h * Math.max(1.08, 1.18 * sc); // prevent top/bottom gaps when sc < 0.91!
    const angle = 0; // REF left torn edge is dead vertical (0.00 +/- 0.27 deg)

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    if (!fL.hidden) {
      // Composite frame + asymmetric shading + bottom fade + top mist via source-atop on offscreen buffer
      // so zero gradient leaks past the irregular torn left edge!
      const fbw = Math.max(64, Math.round(fw));
      const fbh = Math.max(64, Math.round(fh));
      const fb = ensureFrameBuf(fbw, fbh);
      const fc = fb.getContext('2d');
      fc.clearRect(0, 0, fbw, fbh);
      fc.save();
      fc.globalCompositeOperation = 'source-over';
      if (ready(frameImg)) {
        if (typeof fc.filter === 'string') fc.filter = 'brightness(0.94) contrast(1.08) saturate(1.14)';
        fc.drawImage(frameImg, 0, 0, fbw, fbh);
        if (typeof fc.filter === 'string') fc.filter = 'none';
      } else {
        fc.fillStyle = '#14181a';
        fc.fillRect(0, 0, fbw, fbh);
      }

      fc.globalCompositeOperation = 'source-atop';
      const rDark = 0.06 + 0.42 * smoother(span(sec, 8.4, 9.6));
      const asymG = fc.createLinearGradient(0, 0, fbw, 0);
      asymG.addColorStop(0.0, 'rgba(170, 210, 214, 0.22)');
      asymG.addColorStop(0.45, 'rgba(84, 120, 128, 0.04)');
      asymG.addColorStop(1.0, `rgba(10, 16, 20, ${rDark.toFixed(3)})`);
      fc.fillStyle = asymG;
      fc.fillRect(0, 0, fbw, fbh);

      const botG = fc.createLinearGradient(0, fbh * 0.58, 0, fbh);
      botG.addColorStop(0, 'rgba(10, 12, 14, 0)');
      botG.addColorStop(1, 'rgba(10, 12, 14, 0.62)');
      fc.fillStyle = botG;
      fc.fillRect(0, fbh * 0.58, fbw, fbh * 0.42);

      const mistTopP = smoother(span(sec, 5.2, 8.2));
      if (mistTopP > 0.01) {
        const mgTop = fc.createLinearGradient(0, 0, 0, fbh * 0.50);
        mgTop.addColorStop(0, `rgba(210, 216, 208, ${(0.14 * mistTopP).toFixed(3)})`);
        mgTop.addColorStop(0.55, `rgba(148, 162, 164, ${(0.04 * mistTopP).toFixed(3)})`);
        mgTop.addColorStop(1, 'rgba(120, 134, 136, 0)');
        fc.fillStyle = mgTop;
        fc.fillRect(0, 0, fbw, fbh * 0.52);
      }
      fc.restore();

      ctx.save();
      ctx.shadowColor = 'rgba(12, 18, 22, 0.48)';
      ctx.shadowBlur = h * 0.036;
      ctx.shadowOffsetX = -w * 0.014;
      ctx.shadowOffsetY = h * 0.014;
      ctx.drawImage(fb, -fw * 0.5, -fh * 0.5, fw, fh);
      ctx.restore();

      if (capture) {
        const lx = clamp(cx - fw * 0.5, 0, w), rx = clamp(cx + fw * 0.5, 0, w);
        const ty = clamp(cy - fh * 0.5, 0, h), by = clamp(cy + fh * 0.5, 0, h);
        if (rx - lx > 8 && by - ty > 8) {
          capture({ id: 'vintage-frame', label: 'Distressed Archive Frame', x: (lx + rx) * 0.5, y: (ty + by) * 0.5, width: rx - lx, height: by - ty, visible: true, image: frameImg });
        }
      }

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
        ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(240, 204, 168, 0.55)';
        ctx.lineWidth = 1.1; ctx.stroke();
        ctx.restore();
      }
    }

    if (ready(coupleImg) && !cL.hidden) {
      // Exact REF Tom Thumb L->R reveal window: 8.42s -> 9.06s!
      const revealP = smoother(span(sec, 8.42, 9.06));
      const clipFrac = mix(0.56, 1.14, revealP);
      const ch = h * mix(0.92, 1.02, smoother(span(sec, 6.6, 11.2))) * cScale * fin(cL.scale, 1);
      const cw = ch * (imgW(coupleImg) / Math.max(1, imgH(coupleImg)));
      const targetCx = evalPchip(COUPLE_T, COUPLE_CX, sec);
      const targetCrownY = evalPchip(CROWN_T, CROWN_Y, sec);
      const cOffX = -cw * 0.48 + (targetCx - cardCxFrac) * w + fin(cL.x, 0) * w;
      const cOffY = h * targetCrownY - ch * 0.029 - h * cardCyFrac + fin(cL.y, 0) * h;

      const mw = Math.max(64, Math.round(cw));
      const mh = Math.max(64, Math.round(ch));
      const wc = ensureWipeCanvas(mw, mh);
      const wg = wc.getContext('2d');
      wg.clearRect(0, 0, mw, mh);
      wg.globalCompositeOperation = 'source-over';
      if (typeof wg.filter === 'string') wg.filter = 'contrast(1.02) brightness(1.12) sepia(0.03) blur(0.3px)';
      wg.drawImage(coupleImg, 0, 0, mw, mh);
      if (typeof wg.filter === 'string') wg.filter = 'none';

      if (revealP < 0.995) {
        const featherW = mw * 0.12;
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

      ctx.save();
      ctx.beginPath();
      ctx.rect(-fw * 0.48, -fh * 0.48, fw * 0.96, fh * 0.96);
      ctx.clip();
      ctx.drawImage(wc, cOffX, cOffY, cw, ch);
      ctx.restore();

      if (capture) {
        const visFrac = clamp(clipFrac, 0.56, 1.0);
        const lx = clamp(cx + cOffX, 0, w), rx = clamp(cx + cOffX + cw * visFrac, 0, w);
        const ty = clamp(cy + cOffY, 0, h), by = clamp(cy + cOffY + ch * 0.96, 0, h);
        if (rx - lx > 8 && by - ty > 8) {
          capture({ id: 'couple-portrait', label: revealP > 0.25 ? 'Lavinia & Tom Thumb' : 'Lavinia Warren Portrait', x: (lx + rx) * 0.5, y: (ty + by) * 0.5, width: rx - lx, height: by - ty, visible: true, image: coupleImg });
        }
      }
    }

    ctx.restore();
  }

  // Crisp vivid crimson & amber-gold embers (no oversized tap-stealing capture box!)
  function drawEmbers(ctx, w, h, sec, intensity) {
    if (intensity <= 0.02) return;
    const rnd = mulberry32(31517);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 44; i++) {
      const bx = rnd(), by = rnd();
      const spX = 0.018 + rnd() * 0.045;
      const spY = 0.032 + rnd() * 0.072;
      const ph = rnd() * Math.PI * 2;
      const fx = ((bx - sec * spX + Math.sin(sec * 1.3 + ph) * 0.015) % 1 + 1) % 1;
      const fy = ((by - sec * spY) % 1 + 1) % 1;
      const rad = (0.0012 + rnd() * 0.0018) * w * (0.75 + 0.35 * intensity);
      const tw = 0.4 + 0.6 * Math.sin(sec * (2.4 + (i % 4)) + ph);
      const a = clamp(intensity * (0.34 + 0.56 * tw), 0, 0.95);
      const gx = fx * w, gy = fy * h;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, rad);
      if (i % 10 < 5) {
        g.addColorStop(0, `rgba(255, 86, 44, ${a.toFixed(3)})`);
        g.addColorStop(0.45, `rgba(220, 46, 22, ${(a * 0.52).toFixed(3)})`);
      } else if (i % 10 < 9) {
        g.addColorStop(0, `rgba(255, 194, 102, ${a.toFixed(3)})`);
        g.addColorStop(0.45, `rgba(240, 146, 62, ${(a * 0.48).toFixed(3)})`);
      } else {
        g.addColorStop(0, `rgba(238, 228, 206, ${(a * 0.78).toFixed(3)})`);
        g.addColorStop(0.5, `rgba(196, 186, 166, ${(a * 0.28).toFixed(3)})`);
      }
      g.addColorStop(1, 'rgba(200, 40, 10, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(gx, gy, rad, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    if (!ctx || !Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return;
    const c = (rawCfg && typeof rawCfg === 'object') ? rawCfg : {};
    const motion = MOTION_PRESETS.includes(c.tcpMotion) ? c.tcpMotion : MOTION_PRESETS[0];
    const depth3D = clamp(fin(c.tcpDepth3D, 1.0), 0.3, 1.8);
    const smokeAmt = clamp(fin(c.tcpSmoke, 1.05), 0, 1.8);
    const blurScale = clamp(fin(c.tcpBlurScale, 1.0), 0, 2.0);
    const silMul = clamp(fin(c.tcpSilhouette, 1.0), 0.5, 1.6);
    const revealOn = c.tcpRevealOn !== 'Off' && motion !== '3D Crowd Pullback Only' && motion !== 'Slow Wide Pullback';
    const cScale = clamp(fin(c.tcpCoupleScale, 1.0), 0.75, 1.30);
    const hazeAmt = clamp(fin(c.tcpHaze, 0.90), 0, 1.6);
    const embersAmt = clamp(fin(c.tcpEmbers, 0.90), 0, 1.6);
    const grainAmt = clamp(fin(c.tcpGrain, 0.80), 0, 1.5);

    const normT = clamp(Number(time), 0, 1);
    const effT = motion === 'Reverse Push-In' ? (1 - normT) : normT;
    const sec = motion === '3D Crowd Pullback Only' ? (effT * 5.2) : (effT * DURATION);

    const canLoad = typeof loadImage === 'function';
    const getImg = (custom, file) => canLoad ? loadImage((typeof custom === 'string' && custom) ? custom : (root + file)) : null;

    // ONLY the 9 new user assets + kept bridegrooms (zero old crowd/fairground references!)
    const fairgroundImg = getImg(c.tcpTentBg, 'fairground-blue.webp');
    const awningImg     = getImg(c.tcpAwning, 'tent-awning.webp');
    const queueImg      = getImg(c.tcpQueue, 'crowd-queue.webp');
    const openPairImg   = getImg(c.tcpOpenPair, 'open-pair.webp');
    const manAImg       = getImg(c.tcpManA, 'man-a.webp');
    const manBImg       = getImg(c.tcpManB, 'man-b.webp');
    const manCImg       = getImg(c.tcpManC, 'man-c.webp');
    const manDImg       = getImg(c.tcpManD, 'man-d.webp');
    const manEImg       = getImg(c.tcpManE, 'man-e.webp');
    const frameImg      = getImg(c.tcpVintageFrame, 'vintage-frame.webp');
    const coupleImg     = getImg(c.tcpCoupleCutout, 'new-couple.webp');

    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = (c.impactLayers && typeof c.impactLayers === 'object') ? c.impactLayers : {};

    const cam = {
      x: evalPchip(CAM_T, CAM_X, sec) * depth3D,
      y: evalPchip(CAM_T, CAM_Y, sec) * depth3D,
      z: evalPchip(CAM_T, CAM_Z, sec) * depth3D
    };

    // Warm dusky sky backdrop base (prevents any flat black edge bar!)
    const skyBase = ctx.createLinearGradient(0, 0, 0, h);
    skyBase.addColorStop(0.0, '#3a2d2d');
    skyBase.addColorStop(0.45, '#5e4b40');
    skyBase.addColorStop(0.75, '#463125');
    skyBase.addColorStop(1.0, '#1e1513');
    ctx.fillStyle = skyBase;
    ctx.fillRect(0, 0, w, h);

    // ─── Z = 8.80: True 3D Sunlit Blue Big-Top Fairground (seamless left/right flank mirror eliminates dark edge bar!) ───
    draw3DPlane(ctx, w, h, cam, fairgroundImg, {
      wx: 4.17, wy: -0.05, wz: 8.80, wh: 10.80,
      anchorX: 0.5815, anchorY: 0.6058,
      mirrorFlanks: true,
      mirrorRight: !revealOn,
      blur: mix(0.9, 0.45, smoother(span(sec, 2.0, 5.2))) * blurScale,
      filter: `brightness(${mix(0.76, 1.00, smoother(span(sec, 1.5, 4.5))).toFixed(2)}) contrast(1.04) saturate(0.95)`
    }, layers['tent-bg'], capture, 'tent-bg', 'Blue Big-Top Fairground');

    // Dusk left shadow + warm sunlit cream sky haze
    if (hazeAmt > 0.02) {
      const pullP = smoother(span(sec, 1.8, 4.2));
      const lv = ctx.createLinearGradient(0, 0, w * 0.72, h * 0.65);
      const lShadowA = 0.82 * (1 - pullP * 0.80) * hazeAmt;
      lv.addColorStop(0, `rgba(20, 12, 22, ${lShadowA.toFixed(3)})`);
      lv.addColorStop(0.55, `rgba(30, 18, 26, ${(lShadowA * 0.55).toFixed(3)})`);
      lv.addColorStop(1, 'rgba(20, 16, 20, 0)');
      ctx.fillStyle = lv; ctx.fillRect(0, 0, w, h);

      const sg = ctx.createRadialGradient(w * 0.82, h * 0.24, w * 0.04, w * 0.74, h * 0.30, w * 0.62);
      sg.addColorStop(0, `rgba(255, 232, 168, ${(mix(0.42, 0.56, pullP) * hazeAmt).toFixed(3)})`);
      sg.addColorStop(0.50, `rgba(228, 206, 162, ${(mix(0.20, 0.28, pullP) * hazeAmt).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(200, 174, 130, 0)');
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = sg; ctx.fillRect(0, 0, w, h); ctx.restore();
    }

    // Sky cream smoke behind red awning + darker olive-slate storm plume upper-right!
    drawSmokePlumeLayer(ctx, w, h, sec, {
      amt: smokeAmt, tone: 'cream', seed: 41001, count: 10,
      xMin: 0.08, xMax: 0.96, yMin: 0.06, yMax: 0.46,
      sizeMin: 0.26, sizeMax: 0.44, driftX: -0.012, driftY: -0.012,
      alpha: 0.36, fade: 1 - smoother(span(sec, 6.8, 9.8)) * 0.65
    });
    drawSmokePlumeLayer(ctx, w, h, sec, {
      amt: smokeAmt, tone: 'storm', seed: 41117, count: 9,
      xMin: 0.64, xMax: 1.06, yMin: -0.04, yMax: 0.34,
      sizeMin: 0.26, sizeMax: 0.44, driftX: -0.014, driftY: -0.008,
      alpha: 0.24, blend: 'source-over',
      fade: smoother(span(sec, 3.2, 4.1)) * (1 - smoother(span(sec, 7.6, 10.6)) * 0.5)
    });

    // ─── Z = 7.20: Receding Red-and-Cream Striped Tent Awning (anchored at valance v=0.673 so ZERO top-left gap!) ───
    draw3DPlane(ctx, w, h, cam, awningImg, {
      wx: 2.18, wy: 0.247, wz: 7.20, wh: 7.17, scaleX: 1.62,
      anchorX: 0.506, anchorY: 0.673,
      blur: mix(0.35, 0.15, span(sec, 1.5, 4.5)) * blurScale,
      filter: 'brightness(0.95) contrast(1.08) saturate(1.04)'
    }, layers['tent-awning'], capture, 'tent-awning', 'Red Striped Tent Awning');

    // Subtle post-awning left dusk shadow (matches REF 0.5-2.5s upper-left falloff)
    if (hazeAmt > 0.02 && sec < 3.8) {
      const da = 0.34 * (1 - smoother(span(sec, 1.8, 3.8))) * hazeAmt;
      const dg = ctx.createLinearGradient(0, 0, w * 0.42, h * 0.50);
      dg.addColorStop(0, `rgba(18, 10, 22, ${da.toFixed(3)})`);
      dg.addColorStop(1, 'rgba(18, 10, 22, 0)');
      ctx.fillStyle = dg; ctx.fillRect(0, 0, w * 0.50, h * 0.58);
    }

    // Warm sunlit golden mist separating red awning & spectator queue (balanced for dense sprite!)
    drawSmokePlumeLayer(ctx, w, h, sec, {
      amt: smokeAmt, tone: 'gold', seed: 41319, count: 7,
      xMin: 0.34, xMax: 0.98, yMin: 0.36, yMax: 0.72,
      sizeMin: 0.22, sizeMax: 0.38, driftX: -0.010, driftY: -0.010,
      alpha: 0.20, fade: 1 - smoother(span(sec, 5.2, 7.6)) * 0.55
    });

    // ─── Z = 6.00: Victorian Spectator Queue (woman's feet anchored at u=0.1689, v=0.7561!) ───
    draw3DPlane(ctx, w, h, cam, queueImg, {
      wx: 0.165, wy: 1.24, wz: 6.00, wh: 5.11,
      anchorX: 0.1689, anchorY: 0.7561,
      blur: mix(0.15, 0.0, span(sec, 1.5, 4.5)) * blurScale,
      filter: 'brightness(0.96) contrast(1.08) saturate(0.98)'
    }, layers['crowd-queue'], capture, 'crowd-queue', 'Victorian Spectator Queue');

    // Billowing cool smoke strictly BETWEEN queue & foreground gentlemen
    drawSmokePlumeLayer(ctx, w, h, sec, {
      amt: smokeAmt, tone: 'cool', seed: 41479, count: 6,
      xMin: 0.18, xMax: 1.00, yMin: 0.38, yMax: 0.80,
      sizeMin: 0.24, sizeMax: 0.42, driftX: -0.011, driftY: -0.009,
      alpha: 0.16, fade: 1 - smoother(span(sec, 6.2, 8.8)) * 0.55
    });

    const silBri = clamp(0.86 / silMul, 0.50, 1.25);

    // ─── Foreground Crowd (strictly Z < 6.00, ZERO alpha fades, physical occlusions & exits!) ───
    // 1) Opening Bowler Pair (Z=5.20, P2-centered, single-pass seam-free coat grounding; R tucks smoothly under man-b dome before crop!)
    if (sec <= 3.55) {
      const opS = smoother(span(sec, 0.0, 2.75));
      const opBlur = mix(4.4, 5.4, smoother(span(sec, 0.8, 2.6))) * blurScale;
      const opFilter = `brightness(${(silBri * 0.82).toFixed(2)}) contrast(1.06) saturate(0.60)`;
      if (sec <= 1.85) {
        draw3DPlane(ctx, w, h, cam, openPairImg, {
          wx: 0.14, wy: 1.46, wz: 5.20, wh: 3.33 - 0.35 * opS,
          anchorX: 0.5, anchorY: 1.0, extendBottom: true,
          blur: opBlur, filter: opFilter
        }, layers['open-pair'], capture, 'open-pair', 'Opening Bowler Pair');
      } else {
        draw3DPlane(ctx, w, h, cam, openPairImg, {
          wx: 0.14, wy: 1.46, wz: 5.20, wh: 3.33 - 0.35 * opS,
          anchorX: 0.5, anchorY: 1.0, extendBottom: true, srcCropW: 560,
          blur: opBlur, filter: opFilter
        }, layers['open-pair'], capture, 'open-pair', 'Opening Bowler Pair');
        if (sec < 2.55) {
          draw3DPlane(ctx, w, h, cam, openPairImg, {
            wx: 0.14, wy: 1.46, wz: 5.20, wh: 3.33 - 0.35 * opS,
            anchorX: 0.5, anchorY: 1.0, extendBottom: true, srcCropX: 560,
            drawShiftX: 0.11 * smoother(span(sec, 1.85, 2.50)),
            blur: opBlur, filter: opFilter
          }, layers['open-pair'], null, 'open-pair', 'Opening Bowler Pair');
        }
      }
    }

    // 2) Man E — Flat-cap concurrent companion on Z=5.65 line (ZERO fade, revealed behind man-b at 2.3s!)
    if (sec >= 1.65 && sec <= 6.20) {
      const eS = smoother(span(sec, 3.70, 5.05));
      draw3DPlane(ctx, w, h, cam, manEImg, {
        wx: 2.98, wy: 3.20, wz: 5.65, wh: 3.32 + 0.46 * eS,
        anchorX: 0.5, anchorY: 1.0,
        blur: 3.2 * blurScale,
        filter: `brightness(${(silBri * 1.44).toFixed(2)}) contrast(0.84) saturate(0.42)`
      }, layers['man-e'], capture, 'man-e', 'Flat-Cap Observer E');
    }

    // 3) Man D — Misty backlit bowler on SAME Z=5.65 line (clean off-right entry at 3.00s, wiped over by card at 5.45s!)
    if (sec >= 3.00 && sec <= 5.45) {
      draw3DPlane(ctx, w, h, cam, manDImg, {
        wx: 5.55, wy: 3.20, wz: 5.65, wh: 3.48,
        anchorX: 0.5, anchorY: 1.0,
        blur: 3.0 * blurScale,
        filter: `brightness(${(silBri * 1.98).toFixed(2)}) contrast(0.64) saturate(0.32)`
      }, layers['man-d'], capture, 'man-d', 'Bowler Man D');
    }

    // 4) Man A — Left passing bowler (Z=4.80, ZERO fade, physical left-edge entrance & exit!)
    if (sec >= 1.85 && sec <= 4.35) {
      draw3DPlane(ctx, w, h, cam, manAImg, {
        wx: evalPchip(MAN_A_T, MAN_A_WX, sec), wy: 2.95, wz: 4.80, wh: 4.10,
        anchorX: 0.5, anchorY: 1.0,
        blur: mix(3.8, 3.2, smoother(span(sec, 1.9, 3.8))) * blurScale,
        filter: `brightness(${(silBri * 0.84).toFixed(2)}) contrast(1.06) saturate(0.58)`
      }, layers['man-a'], capture, 'man-a', 'Bowler Man A');
    }

    // 5) Man B — GIANT solid entering right bowler (monotonic dz, zero lunge, zero fade, clean off-left exit!)
    if (sec >= 1.25 && sec <= 5.85) {
      draw3DPlane(ctx, w, h, cam, manBImg, {
        wx: evalPchip(MB_T, MB_WX, sec),
        wy: 2.20,
        wz: evalPchip(MB_T, MB_WZ, sec),
        wh: 2.60, anchorX: 0.5, anchorY: 1.0,
        blur: evalPchip(MB_T, MB_BLUR, sec) * blurScale,
        filter: `brightness(${(silBri * 0.98).toFixed(2)}) contrast(1.06) saturate(0.58)`
      }, layers['man-b'], capture, 'man-b', 'Bowler Man B');
    }

    // Subtle cool-slate lower shadow wash keeping coat interiors cool (R-B ~ -3..-6)
    if (sec < 6.8) {
      const washA = 0.22 * (1 - smoother(span(sec, 5.2, 6.8)));
      const cw = ctx.createLinearGradient(0, h * 0.58, 0, h);
      cw.addColorStop(0, 'rgba(18, 22, 32, 0)');
      cw.addColorStop(1, `rgba(18, 22, 32, ${washA.toFixed(3)})`);
      ctx.fillStyle = cw; ctx.fillRect(0, h * 0.58, w, h * 0.42);
    }

    // 6) Man C — Tweed Coat Bowler hero walking forward right along card's left torn edge (real wz walk!)
    if (sec >= 2.55 && sec <= 9.80) {
      const mcWZ = 2.25 - 3.70 * smoother(span(sec, 4.0, 6.4));
      const mcWX = 4.20 + 0.34 * smoother(span(sec, 4.6, 6.8))
                        + 0.04 * smoother(span(sec, 6.8, 8.6))
                        - 0.80 * smoother(span(sec, 8.8, 9.75));
      draw3DPlane(ctx, w, h, cam, manCImg, {
        wx: mcWX, wy: 2.26, wz: mcWZ, wh: 3.20,
        anchorX: 0.5, anchorY: 1.0,
        blur: mix(3.6, 3.0, smoother(span(sec, 4.5, 6.5))) * blurScale,
        filter: `brightness(${(silBri * 0.82).toFixed(2)}) contrast(1.05) saturate(0.76)`
      }, layers['man-c'], capture, 'man-c', 'Bowler Man C (Tweed)');
    }

    // Subtle low foreground floor dust wisps (never washes over man-c coat!)
    drawSmokePlumeLayer(ctx, w, h, sec, {
      amt: smokeAmt, tone: 'gold', seed: 41897, count: 6,
      xMin: 0.06, xMax: 0.94, yMin: 0.72, yMax: 0.94,
      sizeMin: 0.24, sizeMax: 0.36, driftX: -0.009, driftY: -0.008,
      alpha: 0.06, fade: 1 - smoother(span(sec, 5.4, 7.4)) * 0.85
    });

    // ─── Kept UNCHANGED: Distressed Archive Frame + Lavinia & Tom Thumb Bridegrooms Reveal ───
    if (revealOn && sec >= 4.15) {
      drawCoupleRevealCard(ctx, w, h, sec, frameImg, coupleImg, cScale, layers, capture);
    }

    // Upper sunlit cream sky haze across finale card phase
    const cardMistP = smoother(span(sec, 5.2, 6.6));
    if (cardMistP > 0.01 && hazeAmt > 0.02) {
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      const cm = ctx.createLinearGradient(0, 0, 0, h * 0.20);
      cm.addColorStop(0, `rgba(218, 212, 182, ${(0.26 * cardMistP * hazeAmt).toFixed(3)})`);
      cm.addColorStop(1, 'rgba(218, 212, 182, 0)');
      ctx.fillStyle = cm; ctx.fillRect(0, 0, w, h * 0.22);
      ctx.restore();
    }

    // Vignette drawn BEFORE matte floor lift (keeps dark corners velvety, never crushed!)
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.28, w * 0.5, h * 0.50, w * 0.78);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(10, 12, 18, 0.44)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);

    // 35mm matte film-floor lift calibrated strictly to REF (INT_p1 ~ 9-11, 10-11, 14-15)
    {
      const liftP = 1 - smoother(span(sec, 0.4, 2.0));
      const fR = Math.round(mix(7, 12, liftP));
      const fG = Math.round(mix(8, 11, liftP));
      const fB = Math.round(mix(12, 15, liftP));
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgb(${fR}, ${fG}, ${fB})`; ctx.fillRect(0, 0, w, h); ctx.restore();
    }

    // Opening crimson-gold horizontal film-burn flare (clears cleanly by +0.22s!)
    if (sec < 0.22) {
      const fp = 1 - smoother(span(sec, 0.0, 0.20));
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      const lg = ctx.createRadialGradient(w * 0.04, h * 0.50, w * 0.01, w * 0.06, h * 0.50, w * 0.34);
      lg.addColorStop(0.0, `rgba(255, 255, 252, ${(0.98 * fp).toFixed(3)})`);
      lg.addColorStop(0.28, `rgba(255, 92, 42, ${(0.80 * fp).toFixed(3)})`);
      lg.addColorStop(0.72, `rgba(210, 22, 18, ${(0.42 * fp).toFixed(3)})`);
      lg.addColorStop(1.0, 'rgba(180, 12, 12, 0)');
      ctx.fillStyle = lg; ctx.fillRect(0, 0, w, h); ctx.restore();
    }

    // Crisp crimson & gold embers + balanced 35mm film grain
    drawEmbers(ctx, w, h, sec * 0.46, embersAmt * 1.05);
    if (grainAmt > 0.02) {
      const gr = ensureGrain();
      ctx.save();
      ctx.globalAlpha = 0.048 * grainAmt;
      const frame = Math.floor(sec * 24);
      const ox = (frame * 37) % 160, oy = (frame * 53) % 160;
      const pat = ctx.createPattern(gr, 'repeat');
      if (pat) { ctx.translate(-ox, -oy); ctx.fillStyle = pat; ctx.fillRect(ox, oy, w, h); }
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
