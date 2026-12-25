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

  // SINGLE UNIFIED 3D PINHOLE CAMERA RIG (matched to "The Freak Show Billionaire" 31:51.90 -> 32:03.30):
  // Every spectator stands PHYSICALLY STILL at (wx, wz) on the fairground while ONE camera pulls back & pans right!
  // Zero disconnected sideways sliding — true simultaneous 3D parallax!
  const CAM_T = [0.00, 0.30, 1.30, 2.00, 2.60, 3.60, 4.50, 5.60, 6.80, 11.40];
  const CAM_Z = [0.00, -0.02, -0.14, -0.34, -0.52, -0.74, -0.88, -1.04, -1.18, -1.24];
  const CAM_X = [0.00, 0.01, 0.05, 0.12, 0.18, 0.25, 0.31, 0.44, 0.62, 0.66];
  const FOCAL = 0.90;

  // Tent background rides the SAME smooth camera pullback & rightward pan!
  const TENT_T  = [0.00, 0.30, 1.30, 2.00, 2.60, 3.60, 4.50, 5.80, 7.60, 11.40];
  const TENT_SC = [1.72, 1.68, 1.48, 1.28, 1.12, 1.03, 1.01, 1.00, 1.00, 1.00];
  const TENT_AX = [0.05, 0.06, 0.14, 0.32, 0.56, 0.80, 0.90, 0.98, 1.00, 1.00];
  const TENT_AY = [0.28, 0.30, 0.36, 0.42, 0.46, 0.48, 0.50, 0.50, 0.50, 0.50];

  // Physical world-space spectators (sorted back-to-front by wz — ALL move simultaneously via project()!)
  const WORLD_CROWD = [
    { id: 'solo-grey',      label: 'Distant Bowler (Grey Hair)',       field: 'tcpSoloGrey',     file: 'solo-grey.webp',     wx:  0.80, wz: 1.98, baseH: 0.41, refZ: 2.72, by: 1.04, blur: 1.1, bri: 0.66 },
    { id: 'solo-tan',       label: 'Mid-Left Bowler (Shadowed)',       field: 'tcpSoloTan',      file: 'solo-tan.webp',      wx:  0.04, wz: 1.66, baseH: 0.42, refZ: 2.40, by: 1.05, blur: 2.4, bri: 0.54 },
    { id: 'solo-scarf',     label: 'Opening Left Bowler (Scarf)',      field: 'tcpSoloScarf',    file: 'solo-scarf.webp',    wx: -0.44, wz: 1.50, baseH: 0.44, refZ: 2.24, by: 1.06, blur: 2.8, bri: 0.56 },
    { id: 'solo-brown',     label: 'Right Foreground Bowler',          field: 'tcpSoloBrown',    file: 'solo-brown.webp',    wx:  1.16, wz: 1.16, baseH: 0.55, refZ: 1.90, by: 1.08, blur: 2.5, bri: 0.50 },
    { id: 'fg-center-man',  label: 'Hero Center Bowler (Red Arrow R)', field: 'tcpFgCenterMan',  file: 'fg-center-man.webp', wx:  0.34, wz: 1.08, baseH: 0.59, refZ: 1.82, by: 1.10, blur: 3.4, bri: 0.46 },
    { id: 'fg-left-man',    label: 'Hero Left Silhouette (Red Arrow L)',field:'tcpFgLeftMan',    file: 'fg-left-man.webp',   wx: -0.60, wz: 1.04, baseH: 0.59, refZ: 1.78, by: 1.10, blur: 4.4, bri: 0.40 }
  ];

  // Tracked distressed archival frame slide-in & hero settle (31:56.05 -> 32:03.30)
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
    'Moody Backlit Fairground',
    'Wide Fairground (Bright)',
    'Red Big-Top Close'
  ];

  const photo = (key, label) => [key, label, 'image', null, null, ''];
  const range = (key, label, min, max, value, step = 0.05) => [key, label, min, max, step, value];

  const fields = [
    ['tcpBackdrop', 'Backdrop scene', BACKDROP_PRESETS],
    ['tcpMotion', 'Sequence motion', MOTION_PRESETS],
    range('tcpParallax', '3D camera pullback strength', 0.3, 1.8, 1.0, 0.05),
    range('tcpBlurScale', 'Depth bokeh blur', 0, 2.0, 1.0, 0.05),
    range('tcpSilhouette', 'Silhouette darkness', 0.5, 1.6, 1.0, 0.05),
    ['tcpRevealOn', 'Couple reveal finale', ['On', 'Off']],
    range('tcpCoupleScale', 'Couple portrait size', 0.75, 1.30, 1.0, 0.02),
    range('tcpHaze', 'Atmospheric dusk haze', 0, 1.6, 1.0, 0.05),
    range('tcpEmbers', 'Floating dust & embers', 0, 1.6, 0.95, 0.05),
    range('tcpGrain', '35mm film grain', 0, 1.5, 0.85, 0.05),
    photo('tcpTentBg', 'Replace circus tent backdrop'),
    photo('tcpFgLeftMan', 'Replace left hero silhouette'),
    photo('tcpFgCenterMan', 'Replace center hero bowler'),
    photo('tcpSoloScarf', 'Replace opening left bowler'),
    photo('tcpSoloTan', 'Replace mid-left bowler'),
    photo('tcpSoloGrey', 'Replace distant grey bowler'),
    photo('tcpSoloBrown', 'Replace right bowler'),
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
    if (dx + dw < -w * 0.16 || dx > w * 1.16) return;

    const canFilter = typeof ctx.filter === 'string';
    ctx.save();
    if (canFilter) {
      ctx.filter = `blur(${blurPx.toFixed(1)}px) brightness(${bri.toFixed(2)}) contrast(1.14) saturate(0.76)`;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
    if (canFilter) ctx.filter = 'none';
    ctx.restore();

    if (capture) {
      capture({ id, label, x: cx, y: by - dh * 0.5, width: dw * 0.85, height: dh * 0.90, visible: true, image: img });
    }
  }

  function drawCoupleRevealCard(ctx, w, h, sec, frameImg, coupleImg, cScale, layers, capture) {
    if (sec < 4.35 || (!ready(frameImg) && !ready(coupleImg))) return;
    const fL = layers['vintage-frame'] || {};
    const cL = layers['couple-portrait'] || {};
    if (fL.hidden && cL.hidden) return;

    const cx = w * evalPchip(CARD_T, CARD_CX, sec) + Number(fL.x || 0) * w;
    const cy = h * evalPchip(CARD_T, CARD_CY, sec) + Number(fL.y || 0) * h;
    const sc = evalPchip(CARD_T, CARD_SC, sec) * Number(fL.scale ?? 1);

    const fw = w * 0.90 * sc;
    const fh = h * 0.86 * sc;
    const angle = -0.020 * (1 - smoother(span(sec, 8.6, 11.4)) * 0.5);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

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

    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    const plateGrad = ctx.createRadialGradient(-fw * 0.06, -fh * 0.06, fw * 0.08, 0, 0, fw * 0.48);
    plateGrad.addColorStop(0, 'rgba(130, 185, 190, 0.42)');
    plateGrad.addColorStop(1, 'rgba(20, 26, 28, 0.16)');
    ctx.fillStyle = plateGrad;
    ctx.fillRect(-fw * 0.42, -fh * 0.44, fw * 0.84, fh * 0.88);
    ctx.restore();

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

    if (ready(coupleImg) && !cL.hidden) {
      const revealP = smoother(span(sec, 8.35, 9.05));
      const clipFrac = mix(0.57, 1.00, revealP);

      const ch = fh * 0.98 * cScale * Number(cL.scale ?? 1);
      const cw = ch * (coupleImg.naturalWidth / Math.max(1, coupleImg.naturalHeight));
      const cOffX = -cw * 0.50 + Number(cL.x || 0) * w;
      const cOffY = -fh * 0.46 + Number(cL.y || 0) * h;
      const revealEdgeX = cOffX + cw * clipFrac;

      ctx.save();
      ctx.beginPath();
      ctx.rect(-fw * 0.48, -fh * 0.48, Math.max(0, revealEdgeX - (-fw * 0.48)), fh * 0.98);
      ctx.clip();
      ctx.filter = 'contrast(1.14) brightness(1.12) sepia(0.06)';
      ctx.drawImage(coupleImg, cOffX, cOffY, cw, ch);
      ctx.filter = 'none';
      ctx.restore();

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
    const pDepth = clamp(Number(c.tcpParallax ?? 1.0), 0.3, 1.8);
    const blurScale = clamp(Number(c.tcpBlurScale ?? 1.0), 0, 2.0);
    const silMul = clamp(Number(c.tcpSilhouette ?? 1.0), 0.5, 1.6);
    const revealOn = c.tcpRevealOn !== 'Off' && motion !== 'Pullback & Bokeh Wipe Only';
    const cScale = clamp(Number(c.tcpCoupleScale ?? 1.0), 0.75, 1.30);
    const hazeAmt = clamp(Number(c.tcpHaze ?? 1.0), 0, 1.6);
    const embersAmt = clamp(Number(c.tcpEmbers ?? 0.95), 0, 1.6);
    const grainAmt = clamp(Number(c.tcpGrain ?? 0.85), 0, 1.5);

    const normT = clamp(time, 0, 1);
    let effT = normT;
    if (motion === 'Reverse Push-In') effT = 1 - normT;
    const sec = (motion === 'Pullback & Bokeh Wipe Only') ? (effT * 5.4) : (effT * DURATION);

    const defaultBg = backdrop === 'Red Big-Top Close'
      ? (root + 'tent-bg.webp')
      : backdrop === 'Wide Fairground (Bright)'
        ? (root + 'tent-wide-bg.webp')
        : (root + 'tent-cinematic-bg.webp');
    const tentImg = loadImage(c.tcpTentBg || defaultBg);
    const frameImg = loadImage(c.tcpVintageFrame || root + 'vintage-frame.webp');
    const coupleImg = loadImage(c.tcpCoupleCutout || root + 'couple-warren-thumb.webp');

    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = c.impactLayers || {};

    ctx.fillStyle = '#0e0a09';
    ctx.fillRect(0, 0, w, h);

    // 1. Evaluate unified 3D camera position (camX, camZ)
    const camZ = evalPchip(CAM_T, CAM_Z, sec) * pDepth;
    const camX = evalPchip(CAM_T, CAM_X, sec) * pDepth;

    // Far circus fairground backdrop pulling back & panning right with moody twilight-gold haze!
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
      const bgDefocus = revealOn ? smoother(span(sec, 5.2, 7.6)) * 4.5 : 0;
      const gradeFilter = backdrop === 'Moody Backlit Fairground'
        ? `contrast(1.08) saturate(0.92) brightness(${mix(0.86, 0.96, smoother(clamp(sec / 4.0))).toFixed(2)})`
        : '';
      if (typeof ctx.filter === 'string' && (bgDefocus > 0.2 || gradeFilter)) {
        const bf = bgDefocus > 0.2 ? `blur(${bgDefocus.toFixed(1)}px) brightness(${mix(1.0, 0.78, bgDefocus / 4.5).toFixed(2)})` : '';
        ctx.filter = `${gradeFilter} ${bf}`.trim();
      }
      ctx.drawImage(tentImg, dx, dy, dw, dh);
      if (typeof ctx.filter === 'string') ctx.filter = 'none';
      ctx.restore();

      if (capture) {
        capture({ id: 'tent-bg', label: 'Circus Tent Crowd', x: w * 0.5, y: h * 0.5, width: w, height: h, visible: true, image: tentImg });
      }
    }

    // Moody dusty violet-brown shadow veil on upper-left tent + warm sunlit right-horizon glow (Image 4!)
    if (hazeAmt > 0.02) {
      const pullP = smoother(clamp(sec / 4.2));
      const lv = ctx.createLinearGradient(0, 0, w * 0.65, h * 0.5);
      lv.addColorStop(0, `rgba(28, 22, 34, ${(0.34 * (1 - pullP * 0.4) * hazeAmt).toFixed(3)})`);
      lv.addColorStop(1, 'rgba(28, 22, 34, 0)');
      ctx.fillStyle = lv;
      ctx.fillRect(0, 0, w, h);

      const sg = ctx.createRadialGradient(w * 0.80, h * 0.26, w * 0.04, w * 0.72, h * 0.34, w * 0.65);
      sg.addColorStop(0, `rgba(255, 240, 200, ${(mix(0.24, 0.44, pullP) * hazeAmt).toFixed(3)})`);
      sg.addColorStop(0.5, `rgba(232, 196, 134, ${(mix(0.10, 0.16, pullP) * hazeAmt).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(220, 180, 120, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 2. Render ALL 6 WORLD-SPACE SPECTATORS through ONE unified 3D pinhole projection!
    //    (Everyone moves simultaneously in physically exact perspective — zero disconnected gliding!)
    for (let i = 0; i < WORLD_CROWD.length; i++) {
      const sp = WORLD_CROWD[i];
      if (motion === 'Slow Wide Pullback' && sp.id === 'fg-left-man') continue;
      const dz = sp.wz - camZ;
      if (dz < 0.32) continue;
      const projScale = sp.refZ / dz;
      const screenX = 0.50 + (sp.wx - camX) * (FOCAL / dz);
      const heightFrac = sp.baseH * projScale;
      const blurPx = sp.blur * Math.min(1.6, Math.max(0.75, projScale)) * blurScale;
      const bri = clamp(sp.bri / Math.max(0.5, silMul), 0.16, 1.0);
      const img = loadImage(c[sp.field] || (root + sp.file));
      drawSpectator(ctx, w, h, img, screenX, sp.by, heightFrac, blurPx, bri, layers[sp.id], capture, sp.id, sp.label);
    }

    // 3. Sequences 2 & 3: Distressed Frame + Lavinia Warren -> L-to-R wipe reveals General Tom Thumb!
    if (revealOn) {
      drawCoupleRevealCard(ctx, w, h, sec, frameImg, coupleImg, cScale, layers, capture);
    }

    // Grounding dusty vignette
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.24, w * 0.5, h * 0.50, w * 0.84);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(12, 8, 10, 0.46)');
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
