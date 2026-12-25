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

  // Exact OpenCV homography measured from "The Freak Show Billionaire" (31:51.90 -> 32:03.30):
  // Seq 1 (0.00-5.40s): ONE continuous wide fairground pulling back from red big-top -> blue/white tents!
  // Seq 2 (4.45-8.35s): Distressed weathered frame + Lavinia Warren slides in R -> L while crowd exits left!
  // Seq 3 (8.35-11.40s): Crisp L -> R wipe reveals General Tom Thumb arm-in-arm beside Lavinia + slow push-in!
  const TENT_T  = [0.00, 0.30, 1.30, 2.00, 2.60, 3.60, 4.50, 5.80, 7.60, 11.40];
  const TENT_SC = [1.76, 1.72, 1.50, 1.28, 1.12, 1.03, 1.01, 1.00, 1.00, 1.00];
  const TENT_AX = [0.04, 0.06, 0.14, 0.32, 0.56, 0.80, 0.90, 0.98, 1.00, 1.00];
  const TENT_AY = [0.26, 0.28, 0.36, 0.42, 0.46, 0.48, 0.50, 0.50, 0.50, 0.50];

  // 6 INDEPENDENT standalone spectator tracks (refined from v2 quadrant audit!)
  const SOLO_TRACKS = [
    {
      id: 'solo-grey',
      label: 'Distant Bowler (Grey Hair)',
      field: 'tcpSoloGrey',
      file: 'solo-grey.webp',
      t:    [0.00, 1.30, 2.00, 2.60, 3.60, 4.50, 5.80, 7.40],
      x:    [1.36, 1.20, 0.98, 0.78, 0.56, 0.45, 0.14, -0.35],
      h:    [0.44, 0.44, 0.46, 0.48, 0.47, 0.45, 0.44, 0.44],
      by:   [1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04],
      blur: [1.2,  1.2,  1.2,  1.2,  1.1,  1.1,  1.8,  2.4],
      bri:  0.88,
      depthMul: 0.72
    },
    {
      id: 'solo-pale',
      label: 'Right Silhouette (Pale Coat)',
      field: 'tcpSoloPale',
      file: 'solo-pale.webp',
      t:    [0.00, 1.30, 2.00, 2.60, 3.60, 4.50, 5.80, 7.00],
      x:    [1.60, 1.44, 1.26, 1.12, 0.96, 0.88, 0.58, -0.30],
      h:    [0.50, 0.50, 0.50, 0.50, 0.49, 0.48, 0.48, 0.48],
      by:   [1.05, 1.05, 1.05, 1.05, 1.05, 1.05, 1.05, 1.05],
      blur: [2.4,  2.4,  2.4,  2.6,  2.6,  2.6,  3.2,  3.8],
      bri:  0.86,
      depthMul: 0.80
    },
    {
      id: 'solo-dark',
      label: 'Midground Bowler (Dark Coat)',
      field: 'tcpSoloDark',
      file: 'solo-dark.webp',
      t:    [0.00, 0.30, 1.30, 2.00, 2.60, 3.60, 4.50, 5.80, 7.20],
      x:    [0.92, 0.89, 0.76, 0.62, 0.42, 0.28, 0.14, -0.18, -0.45],
      h:    [0.58, 0.58, 0.58, 0.55, 0.56, 0.54, 0.52, 0.52, 0.52],
      by:   [1.05, 1.05, 1.05, 1.05, 1.06, 1.06, 1.06, 1.06, 1.06],
      blur: [3.6,  3.6,  3.2,  2.8,  2.4,  2.2,  2.2,  3.0,  3.4],
      bri:  0.80,
      depthMul: 0.95
    },
    {
      id: 'solo-brown',
      label: 'Hero Closing Bowler (Brown Coat)',
      field: 'tcpSoloBrown',
      file: 'solo-brown.webp',
      t:    [0.00, 1.30, 2.00, 2.60, 3.60, 4.50, 5.40, 6.30, 7.80, 9.20],
      x:    [1.62, 1.46, 1.24, 1.00, 0.78, 0.66, 0.28, 0.10, -0.06, -0.34],
      h:    [0.66, 0.66, 0.66, 0.66, 0.64, 0.64, 0.74, 0.78, 0.80, 0.80],
      by:   [1.07, 1.07, 1.07, 1.07, 1.07, 1.07, 1.08, 1.08, 1.08, 1.08],
      blur: [1.8,  1.8,  1.8,  1.6,  1.4,  1.4,  2.2,  3.4,  4.0,  4.4],
      bri:  0.82,
      depthMul: 1.02
    },
    {
      id: 'solo-scarf',
      label: 'Opening Left Bowler (Scarf)',
      field: 'tcpSoloScarf',
      file: 'solo-scarf.webp',
      t:    [0.00, 0.30, 1.30, 2.00, 2.60, 3.60, 4.50, 5.40],
      x:    [0.29, 0.28, 0.27, 0.23, 0.06, -0.18, -0.34, -0.46],
      h:    [0.60, 0.59, 0.59, 0.58, 0.66, 0.68, 0.68, 0.68],
      by:   [1.06, 1.06, 1.06, 1.06, 1.07, 1.08, 1.08, 1.08],
      blur: [2.8,  2.8,  2.8,  3.2,  4.8,  5.6,  5.6,  5.6],
      bri:  0.82,
      depthMul: 1.06
    },
    {
      id: 'solo-tan',
      label: 'Foreground Bokeh Wipe (Tan Coat)',
      field: 'tcpSoloTan',
      file: 'solo-tan.webp',
      t:    [0.00, 1.30, 2.00, 2.60, 3.60, 4.50, 5.40, 6.40],
      x:    [1.42, 1.24, 0.86, 0.56, 0.39, 0.16, -0.16, -0.45],
      h:    [0.78, 0.78, 0.80, 0.74, 0.60, 0.56, 0.54, 0.54],
      by:   [1.09, 1.09, 1.10, 1.08, 1.07, 1.07, 1.07, 1.07],
      blur: [7.0,  7.0,  6.6,  5.2,  4.2,  3.8,  3.8,  4.2],
      bri:  0.74,
      depthMul: 1.18
    }
  ];

  // Exact tracked frame slide-in & hero settle (refined from v3 50/50 quadrant audit!)
  const CARD_T  = [4.35, 4.90, 5.65, 6.30, 7.60, 8.65, 9.40, 10.30, 11.40];
  const CARD_CX = [1.56, 1.22, 0.96, 0.78, 0.64, 0.56, 0.52, 0.50, 0.49];
  const CARD_CY = [0.56, 0.56, 0.56, 0.56, 0.56, 0.55, 0.54, 0.54, 0.53];
  const CARD_SC = [0.96, 0.98, 1.00, 1.02, 1.04, 1.06, 1.08, 1.12, 1.16];

  const MOTION_PRESETS = [
    'Full Sequence (Crowd → Couple Reveal)',
    'Pullback & Bokeh Wipe Only',
    'Slow Wide Pullback',
    'Reverse Push-In'
  ];

  const BACKDROP_PRESETS = [
    'Wide Fairground (Continuous)',
    'Red Big-Top Close'
  ];

  const photo = (key, label) => [key, label, 'image', null, null, ''];
  const range = (key, label, min, max, value, step = 0.05) => [key, label, min, max, step, value];

  const fields = [
    ['tcpBackdrop', 'Backdrop scene', BACKDROP_PRESETS],
    ['tcpMotion', 'Sequence motion', MOTION_PRESETS],
    range('tcpParallax', '2.5D parallax depth', 0.2, 2.0, 1.0, 0.05),
    range('tcpBlurScale', 'Depth bokeh blur', 0, 2.0, 1.0, 0.05),
    ['tcpRevealOn', 'Couple reveal finale', ['On', 'Off']],
    range('tcpCoupleScale', 'Couple portrait size', 0.75, 1.30, 1.0, 0.02),
    range('tcpHaze', 'Sunlit haze & bloom', 0, 1.6, 1.0, 0.05),
    range('tcpEmbers', 'Floating dust & embers', 0, 1.6, 0.95, 0.05),
    range('tcpGrain', '35mm film grain', 0, 1.5, 0.85, 0.05),
    photo('tcpTentBg', 'Replace circus tent backdrop'),
    photo('tcpVintageFrame', 'Replace distressed frame'),
    photo('tcpCoupleCutout', 'Replace couple cutout'),
    photo('tcpSoloScarf', 'Replace opening left bowler'),
    photo('tcpSoloDark', 'Replace midground dark bowler'),
    photo('tcpSoloTan', 'Replace bokeh wipe bowler'),
    photo('tcpSoloGrey', 'Replace distant grey bowler'),
    photo('tcpSoloBrown', 'Replace closing hero bowler'),
    photo('tcpSoloPale', 'Replace right silhouette')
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

  function ready(img) {
    return img && img.complete && img.naturalWidth > 0;
  }

  function drawSpectator(ctx, w, h, img, cxFrac, bottomYFrac, heightFrac, blurPx, bri, layerObj, capture, id, label) {
    if (!ready(img) || layerObj?.hidden) return;
    const ldx = Number(layerObj?.x || 0) * w;
    const ldy = Number(layerObj?.y || 0) * h;
    const lsc = Number(layerObj?.scale ?? 1);

    const dh = h * heightFrac * lsc;
    const dw = dh * (img.naturalWidth / Math.max(1, img.naturalHeight));
    const cx = w * cxFrac + ldx;
    const by = h * bottomYFrac + ldy;
    const dx = cx - dw * 0.5;
    const dy = by - dh;
    if (dx + dw < -w * 0.14 || dx > w * 1.14) return;

    const canFilter = typeof ctx.filter === 'string';
    ctx.save();
    if (canFilter && (blurPx > 0.1 || bri !== 1.0)) {
      ctx.filter = `blur(${blurPx.toFixed(1)}px) brightness(${bri.toFixed(2)}) contrast(1.06)`;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
    if (canFilter) ctx.filter = 'none';
    ctx.restore();

    if (capture) {
      capture({ id, label, x: cx, y: by - dh * 0.5, width: dw * 0.85, height: dh * 0.90, visible: true, image: img });
    }
  }

  // Draw weathered distressed dark slate frame + Lavinia Warren (stage 1) -> L-to-R wipe reveals General Tom Thumb (stage 2)!
  function drawCoupleRevealCard(ctx, w, h, sec, frameImg, coupleImg, cScale, layers, capture) {
    if (sec < 4.35 || (!ready(frameImg) && !ready(coupleImg))) return;
    const fL = layers['vintage-frame'] || {};
    const cL = layers['couple-portrait'] || {};
    if (fL.hidden && cL.hidden) return;

    const cx = w * evalPchip(CARD_T, CARD_CX, sec) + Number(fL.x || 0) * w;
    const cy = h * evalPchip(CARD_T, CARD_CY, sec) + Number(fL.y || 0) * h;
    const sc = evalPchip(CARD_T, CARD_SC, sec) * Number(fL.scale ?? 1);

    // Match ref_3156_lavinia.jpg & ref_3156_couple_hold.jpg frame size (~0.88w x 0.86h with slight -1.2 deg angle)
    const fw = w * 0.90 * sc;
    const fh = h * 0.86 * sc;
    const angle = -0.020 * (1 - smoother(span(sec, 8.6, 11.4)) * 0.5);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    // Grounded deep shadow behind sliding weathered frame
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = h * 0.055;
    ctx.shadowOffsetX = -w * 0.018;
    ctx.shadowOffsetY = h * 0.022;
    if (ready(frameImg) && !fL.hidden) {
      ctx.filter = 'brightness(1.14) contrast(1.08)';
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

    // Subtle cool cyan-teal archival tint matching the inner weathered plate in ref_3156_lavinia.jpg
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    const plateGrad = ctx.createRadialGradient(-fw * 0.06, -fh * 0.06, fw * 0.08, 0, 0, fw * 0.48);
    plateGrad.addColorStop(0, 'rgba(130, 185, 190, 0.42)');
    plateGrad.addColorStop(1, 'rgba(20, 26, 28, 0.16)');
    ctx.fillStyle = plateGrad;
    ctx.fillRect(-fw * 0.42, -fh * 0.44, fw * 0.84, fh * 0.88);
    ctx.restore();

    // Subtle warm brass pin/seal highlight (upper right, matches ref_3156_lavinia.jpg!)
    if (sec < 9.3) {
      const pinA = 1 - smoother(span(sec, 8.65, 9.25));
      const pg = ctx.createRadialGradient(fw * 0.28, -fh * 0.28, 1, fw * 0.28, -fh * 0.28, fw * 0.045);
      pg.addColorStop(0, `rgba(218, 148, 92, ${(0.72 * pinA).toFixed(3)})`);
      pg.addColorStop(0.55, `rgba(142, 68, 38, ${(0.42 * pinA).toFixed(3)})`);
      pg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(fw * 0.28, -fh * 0.28, fw * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }

    // Couple portrait inside the distressed frame:
    //  Stage 1 (4.35s - 8.35s): clip to left 0.57 width -> Lavinia Warren ALONE!
    //  Stage 2 (8.35s - 9.05s): crisp L -> R vertical wipe (0.57 -> 1.00) -> General Tom Thumb revealed!
    if (ready(coupleImg) && !cL.hidden) {
      const revealP = smoother(span(sec, 8.35, 9.05));
      const clipFrac = mix(0.57, 1.00, revealP);

      const ch = fh * 0.98 * cScale * Number(cL.scale ?? 1);
      const cw = ch * (coupleImg.naturalWidth / Math.max(1, coupleImg.naturalHeight));
      const cOffX = -cw * 0.50 + Number(cL.x || 0) * w;
      const cOffY = -fh * 0.46 + Number(cL.y || 0) * h;
      const revealEdgeX = cOffX + cw * clipFrac;

      ctx.save();
      // Clip cleanly to the weathered inner frame + animated L->R Tom Thumb reveal edge!
      ctx.beginPath();
      ctx.rect(-fw * 0.48, -fh * 0.48, Math.max(0, revealEdgeX - (-fw * 0.48)), fh * 0.98);
      ctx.clip();
      ctx.filter = 'contrast(1.14) brightness(1.12) sepia(0.06)';
      ctx.drawImage(coupleImg, cOffX, cOffY, cw, ch);
      ctx.filter = 'none';
      ctx.restore();

      // Subtle atmospheric sheen right along the active L->R wipe edge (matches ref_3156_tom_enter.jpg!)
      if (revealP > 0.02 && revealP < 0.98) {
        const edgeA = Math.sin(revealP * Math.PI) * 0.45;
        const eg = ctx.createLinearGradient(revealEdgeX - fw * 0.035, 0, revealEdgeX + fw * 0.015, 0);
        eg.addColorStop(0, 'rgba(255, 240, 200, 0)');
        eg.addColorStop(0.75, `rgba(255, 240, 200, ${edgeA.toFixed(3)})`);
        eg.addColorStop(1, 'rgba(255, 240, 200, 0)');
        ctx.fillStyle = eg;
        ctx.fillRect(revealEdgeX - fw * 0.035, -fh * 0.46, fw * 0.050, fh * 0.92);
      }

      if (capture) {
        capture({ id: 'couple-portrait', label: revealP > 0.3 ? 'Lavinia & Tom Thumb' : 'Lavinia Warren Portrait', x: cx + Number(cL.x || 0) * w, y: cy + Number(cL.y || 0) * h, width: cw * clipFrac, height: ch * 0.92, rotation: angle, visible: true, image: coupleImg });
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
      if (i % 3 === 0) {
        g.addColorStop(0, `rgba(255, 224, 152, ${a.toFixed(3)})`);
        g.addColorStop(0.45, `rgba(248, 128, 48, ${(a * 0.55).toFixed(3)})`);
      } else {
        g.addColorStop(0, `rgba(255, 118, 48, ${a.toFixed(3)})`);
        g.addColorStop(0.5, `rgba(218, 62, 24, ${(a * 0.45).toFixed(3)})`);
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
    const pDepth = clamp(Number(c.tcpParallax ?? 1.0), 0.2, 2.0);
    const blurScale = clamp(Number(c.tcpBlurScale ?? 1.0), 0, 2.0);
    const revealOn = c.tcpRevealOn !== 'Off' && motion !== 'Pullback & Bokeh Wipe Only';
    const cScale = clamp(Number(c.tcpCoupleScale ?? 1.0), 0.75, 1.30);
    const hazeAmt = clamp(Number(c.tcpHaze ?? 1.0), 0, 1.6);
    const embersAmt = clamp(Number(c.tcpEmbers ?? 0.95), 0, 1.6);
    const grainAmt = clamp(Number(c.tcpGrain ?? 0.85), 0, 1.5);

    const normT = clamp(time, 0, 1);
    let effT = normT;
    if (motion === 'Reverse Push-In') effT = 1 - normT;
    const sec = (motion === 'Pullback & Bokeh Wipe Only') ? (effT * 5.4) : (effT * DURATION);

    const defaultBg = backdrop === 'Red Big-Top Close' ? (root + 'tent-bg.webp') : (root + 'tent-wide-bg.webp');
    const tentImg = loadImage(c.tcpTentBg || defaultBg);
    const frameImg = loadImage(c.tcpVintageFrame || root + 'vintage-frame.webp');
    const coupleImg = loadImage(c.tcpCoupleCutout || root + 'couple-warren-thumb.webp');

    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = c.impactLayers || {};

    ctx.fillStyle = '#0d0906';
    ctx.fillRect(0, 0, w, h);

    // 1. ONE continuous wide circus fairground backdrop
    const tentL = layers['tent-bg'] || {};
    if (ready(tentImg) && !tentL.hidden) {
      let sc = evalPchip(TENT_T, TENT_SC, sec);
      let ax = evalPchip(TENT_T, TENT_AX, sec);
      let ay = evalPchip(TENT_T, TENT_AY, sec);
      if (motion === 'Slow Wide Pullback') {
        sc = mix(1.36, 1.01, smoother(normT));
        ax = mix(0.18, 0.82, smoother(normT));
        ay = mix(0.36, 0.50, smoother(normT));
      }
      sc *= Number(tentL.scale ?? 1);
      const iw = tentImg.naturalWidth, ih = tentImg.naturalHeight;
      const base = Math.max(w / iw, h / ih) * sc;
      const dw = iw * base, dh = ih * base;
      const dx = (w - dw) * ax + Number(tentL.x || 0) * w;
      const dy = (h - dh) * ay + Number(tentL.y || 0) * h;

      ctx.save();
      // Gently defocus tent backdrop once distressed couple card slides into foreground
      const bgDefocus = revealOn ? smoother(span(sec, 5.2, 7.6)) * 4.5 : 0;
      if (bgDefocus > 0.2 && typeof ctx.filter === 'string') {
        ctx.filter = `blur(${bgDefocus.toFixed(1)}px) brightness(${mix(1.0, 0.78, bgDefocus / 4.5).toFixed(2)})`;
      }
      ctx.drawImage(tentImg, dx, dy, dw, dh);
      if (typeof ctx.filter === 'string') ctx.filter = 'none';
      ctx.restore();

      if (capture) {
        capture({ id: 'tent-bg', label: 'Circus Tent Crowd', x: w * 0.5, y: h * 0.5, width: w, height: h, visible: true, image: tentImg });
      }
    }

    // Golden-to-cool sunlit haze bloom
    if (hazeAmt > 0.02) {
      const pullP = smoother(clamp(sec / 5.4));
      const sg = ctx.createRadialGradient(w * 0.82, h * 0.28, w * 0.04, w * 0.72, h * 0.34, w * 0.62);
      sg.addColorStop(0, `rgba(255, 240, 202, ${(mix(0.20, 0.34, pullP) * hazeAmt).toFixed(3)})`);
      sg.addColorStop(0.5, `rgba(230, 198, 142, ${(mix(0.08, 0.14, pullP) * hazeAmt).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(220, 180, 120, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 2. Render all 6 INDEPENDENT spectators back-to-front at their exact Z-depths!
    for (let i = 0; i < SOLO_TRACKS.length; i++) {
      const tr = SOLO_TRACKS[i];
      if (motion === 'Slow Wide Pullback' && tr.id === 'solo-tan') continue;
      if (sec > tr.t[tr.t.length - 1]) continue;
      const img = loadImage(c[tr.field] || (root + tr.file));
      const rawX = evalPchip(tr.t, tr.x, sec);
      const x = mix(0.50, rawX, mix(1.0, tr.depthMul, pDepth - 1.0));
      const hFrac = evalPchip(tr.t, tr.h, sec);
      const by = evalPchip(tr.t, tr.by, sec);
      const blurPx = evalPchip(tr.t, tr.blur, sec) * blurScale;
      drawSpectator(ctx, w, h, img, x, by, hFrac, blurPx, tr.bri, layers[tr.id], capture, tr.id, tr.label);
    }

    // 3. Sequences 2 & 3: Distressed Frame + Lavinia Warren -> L-to-R wipe reveals General Tom Thumb!
    if (revealOn) {
      drawCoupleRevealCard(ctx, w, h, sec, frameImg, coupleImg, cScale, layers, capture);
    }

    // Subtle grounding vignette
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.24, w * 0.5, h * 0.50, w * 0.84);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(12, 8, 5, 0.44)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);

    // 4. Floating warm embers + subtle 35mm film grain
    drawEmbers(ctx, w, h, sec, embersAmt, capture);
    if (grainAmt > 0.02) {
      const gr = ensureGrain();
      ctx.save();
      ctx.globalAlpha = 0.085 * grainAmt;
      const ox = Math.floor((sec * 24) % 7) * 19;
      const oy = Math.floor((sec * 24) % 5) * 23;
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
