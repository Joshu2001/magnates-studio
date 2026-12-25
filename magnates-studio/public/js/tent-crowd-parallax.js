(() => {
  const root = '/assets/tent-crowd-parallax/';
  const DURATION = 5.4;

  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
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

  // Exact OpenCV homography + 4-quadrant flow curves measured from "The Freak Show Billionaire" (31:51.90 -> 31:57.10):
  //  - Tent background pulls back continuously (normalized scale 1.56 -> 1.02) while panning right -> left!
  //  - Each spectator depth layer tracks independently (NOT one rigid locked group!).
  const TENT_T  = [0.00, 1.00, 2.00, 3.00, 4.00, 5.40];
  const TENT_SC = [1.56, 1.42, 1.24, 1.08, 1.03, 1.01];
  const TENT_DX = [0.08, 0.06, 0.02, -0.02, -0.04, -0.06];
  const TENT_DY = [-0.08, -0.05, -0.01, 0.02, 0.03, 0.03];

  // Midground pair (pair-bowlers-close): anchors opening shot, pulls back & drifts left
  const MID_T  = [0.00, 1.00, 2.00, 3.00, 4.20, 5.40];
  const MID_X  = [0.46, 0.44, 0.36, 0.22, 0.04, -0.18];
  const MID_SC = [1.26, 1.18, 1.08, 0.96, 0.86, 0.80];

  // Farther pair (pair-bowlers-mid): enters from right during pullback, sharper & smaller
  const FAR_T  = [0.00, 1.80, 2.80, 3.80, 4.80, 5.40];
  const FAR_X  = [1.34, 1.16, 0.88, 0.68, 0.58, 0.52];
  const FAR_SC = [0.88, 0.86, 0.82, 0.76, 0.70, 0.66];

  // Closest bokeh foreground wipe pair (pair-tophat-bowler): sweeps dramatically R -> L past lens!
  const NEAR_T  = [0.00, 1.20, 1.95, 2.65, 3.40, 4.20, 5.40];
  const NEAR_X  = [1.55, 1.38, 1.04, 0.58, 0.08, -0.44, -0.92];
  const NEAR_SC = [1.38, 1.38, 1.42, 1.44, 1.36, 1.28, 1.20];

  const MOTION_PRESETS = [
    'Pullback & Bokeh Wipe',
    'Slow Wide Pullback',
    'Crowd Drift Left',
    'Reverse Push-In'
  ];

  const photo = (key, label) => [key, label, 'image', null, null, ''];
  const range = (key, label, min, max, value, step = 0.05) => [key, label, min, max, step, value];

  const fields = [
    ['tcpMotion', 'Camera motion', MOTION_PRESETS],
    range('tcpParallax', '2.5D parallax depth', 0.2, 2.0, 1.0, 0.05),
    range('tcpNearBlur', 'Foreground bokeh blur', 0, 16, 6.2, 0.2),
    range('tcpMidBlur', 'Midground depth blur', 0, 10, 2.6, 0.2),
    range('tcpFarBlur', 'Distant crowd blur', 0, 8, 1.0, 0.2),
    range('tcpHaze', 'Sunlit haze & bloom', 0, 1.6, 1.0, 0.05),
    range('tcpEmbers', 'Floating dust & embers', 0, 1.6, 0.9, 0.05),
    range('tcpGrain', '35mm film grain', 0, 1.5, 0.85, 0.05),
    photo('tcpTentBg', 'Replace circus tent backdrop'),
    photo('tcpNearPair', 'Replace foreground pair (Top hat)'),
    photo('tcpMidPair', 'Replace midground pair (Bowlers)'),
    photo('tcpFarPair', 'Replace distant pair (Bowlers)')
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

  function drawSpectatorPair(ctx, w, h, img, cxFrac, bottomYFrac, heightFrac, blurPx, bri, alpha, layerObj, capture, id, label) {
    if (!ready(img) || layerObj?.hidden || alpha <= 0.01) return;
    const ldx = Number(layerObj?.x || 0) * w;
    const ldy = Number(layerObj?.y || 0) * h;
    const lsc = Number(layerObj?.scale ?? 1);

    const dh = h * heightFrac * lsc;
    const dw = dh * (img.naturalWidth / Math.max(1, img.naturalHeight));
    const cx = w * cxFrac + ldx;
    const by = h * bottomYFrac + ldy;
    const dx = cx - dw * 0.5;
    const dy = by - dh;
    if (dx + dw < -w * 0.15 || dx > w * 1.15) return;

    const canFilter = typeof ctx.filter === 'string';
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    if (canFilter) {
      ctx.filter = `blur(${blurPx.toFixed(1)}px) brightness(${bri.toFixed(2)}) contrast(1.06)`;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
    if (canFilter) ctx.filter = 'none';
    ctx.restore();

    if (capture) {
      capture({
        id,
        label,
        x: cx,
        y: by - dh * 0.5,
        width: dw * 0.85,
        height: dh * 0.88,
        visible: true,
        image: img
      });
    }
  }

  function drawEmbers(ctx, w, h, sec, intensity, capture) {
    if (intensity <= 0.02) return;
    const rnd = mulberry32(31517);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 30; i++) {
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
    const pDepth = clamp(Number(c.tcpParallax ?? 1.0), 0.2, 2.0);
    const nearBlur = clamp(Number(c.tcpNearBlur ?? 6.2), 0, 16);
    const midBlur = clamp(Number(c.tcpMidBlur ?? 2.6), 0, 10);
    const farBlur = clamp(Number(c.tcpFarBlur ?? 1.0), 0, 8);
    const hazeAmt = clamp(Number(c.tcpHaze ?? 1.0), 0, 1.6);
    const embersAmt = clamp(Number(c.tcpEmbers ?? 0.9), 0, 1.6);
    const grainAmt = clamp(Number(c.tcpGrain ?? 0.85), 0, 1.5);

    const normT = clamp(time, 0, 1);
    let effT = normT;
    if (motion === 'Reverse Push-In') effT = 1 - normT;
    const sec = effT * DURATION;

    const imgs = {
      tent: loadImage(c.tcpTentBg || root + 'tent-bg.webp'),
      near: loadImage(c.tcpNearPair || root + 'pair-tophat-bowler.webp'),
      mid:  loadImage(c.tcpMidPair  || root + 'pair-bowlers-close.webp'),
      far:  loadImage(c.tcpFarPair  || root + 'pair-bowlers-mid.webp')
    };

    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = c.impactLayers || {};

    ctx.fillStyle = '#0d0906';
    ctx.fillRect(0, 0, w, h);

    // 1. Far Circus Tent & Crowd Line (measured pullback scale 1.56 -> 1.01 + smooth pan!)
    const tentL = layers['tent-bg'] || {};
    if (ready(imgs.tent) && !tentL.hidden) {
      let sc = evalPchip(TENT_T, TENT_SC, sec);
      let dxF = evalPchip(TENT_T, TENT_DX, sec);
      let dyF = evalPchip(TENT_T, TENT_DY, sec);
      if (motion === 'Slow Wide Pullback') {
        sc = mix(1.32, 1.01, smoother(effT));
        dxF = mix(0.03, -0.02, smoother(effT));
        dyF = mix(-0.04, 0.01, smoother(effT));
      } else if (motion === 'Crowd Drift Left') {
        sc = mix(1.18, 1.12, effT);
        dxF = mix(0.07, -0.07, effT);
        dyF = 0.0;
      }
      sc *= Number(tentL.scale ?? 1);
      const iw = imgs.tent.naturalWidth, ih = imgs.tent.naturalHeight;
      const base = Math.max(w / iw, h / ih) * sc;
      const dw = iw * base, dh = ih * base;
      const dx = (w - dw) * 0.5 + dxF * w * pDepth + Number(tentL.x || 0) * w;
      const dy = (h - dh) * 0.42 + dyF * h * pDepth + Number(tentL.y || 0) * h;

      ctx.save();
      ctx.drawImage(imgs.tent, dx, dy, dw, dh);
      ctx.restore();

      if (capture) {
        capture({ id: 'tent-bg', label: 'Circus Tent Crowd', x: w * 0.5, y: h * 0.5, width: w, height: h, visible: true, image: imgs.tent });
      }
    }

    // Golden-to-cool sunlit atmospheric haze bloom (matches REF brightening right horizon as camera pulls back!)
    if (hazeAmt > 0.02) {
      const pullP = smoother(clamp(sec / DURATION));
      const sg = ctx.createRadialGradient(w * 0.84, h * 0.28, w * 0.04, w * 0.72, h * 0.36, w * 0.65);
      sg.addColorStop(0, `rgba(255, 238, 196, ${(mix(0.24, 0.42, pullP) * hazeAmt).toFixed(3)})`);
      sg.addColorStop(0.5, `rgba(232, 196, 134, ${(mix(0.10, 0.18, pullP) * hazeAmt).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(220, 180, 120, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 2. Distant spectator pair (sharpest, smaller, glides in on right during pullback)
    const farX = mix(0.52, evalPchip(FAR_T, FAR_X, sec), pDepth);
    const farSc = evalPchip(FAR_T, FAR_SC, sec);
    drawSpectatorPair(ctx, w, h, imgs.far, farX, 1.06, 0.80 * farSc, farBlur, 0.90, 0.96, layers['spectators-far'], capture, 'spectators-far', 'Distant Spectators');

    // 3. Midground spectator pair (bowlers — anchors opening composition & drifts left)
    const midX = mix(0.42, evalPchip(MID_T, MID_X, sec), pDepth);
    const midSc = evalPchip(MID_T, MID_SC, sec);
    drawSpectatorPair(ctx, w, h, imgs.mid, midX, 1.08, 0.68 * midSc, midBlur, 0.88, 0.98, layers['spectators-mid'], capture, 'spectators-mid', 'Midground Spectators');

    // 4. Close foreground bokeh wipe pair (top hat + bowler sweeping R -> L past lens!)
    if (motion !== 'Slow Wide Pullback') {
      const nearX = mix(0.50, evalPchip(NEAR_T, NEAR_X, sec), Math.max(0.6, pDepth));
      const nearSc = evalPchip(NEAR_T, NEAR_SC, sec);
      drawSpectatorPair(ctx, w, h, imgs.near, nearX, 1.12, 0.72 * nearSc, nearBlur, 0.78, 0.98, layers['spectators-near'], capture, 'spectators-near', 'Foreground Spectators');
    }

    // Soft moody lower-edge ground vignette unifying foreground shoulders into the sunlit dirt
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.24, w * 0.5, h * 0.50, w * 0.82);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(12, 8, 5, 0.50)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);

    // 5. Drifting golden-orange embers + subtle 35mm film grain
    drawEmbers(ctx, w, h, sec, embersAmt, capture);
    if (grainAmt > 0.02) {
      const gr = ensureGrain();
      ctx.save();
      ctx.globalAlpha = 0.09 * grainAmt;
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
