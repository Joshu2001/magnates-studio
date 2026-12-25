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

  // Exact OpenCV homography measured from "The Freak Show Billionaire" (31:51.90 -> 31:57.10):
  // ONE continuous wide circus fairground image — starts zoomed onto red/gold big top (ax=0.06, sc=1.68)
  // then smoothly pulls back & pans RIGHT to reveal the sunlit blue-and-white tents!
  const TENT_T  = [0.00, 0.30, 1.30, 2.00, 2.60, 3.60, 4.50, 5.40];
  const TENT_SC = [1.70, 1.66, 1.48, 1.28, 1.12, 1.03, 1.01, 1.00];
  const TENT_AX = [0.04, 0.06, 0.14, 0.32, 0.56, 0.80, 0.90, 0.96];
  const TENT_AY = [0.30, 0.32, 0.36, 0.42, 0.46, 0.48, 0.50, 0.50];

  // 6 INDEPENDENT standalone spectator tracks (back-to-front Z order) measured from ref_3151_*.jpg:
  const SOLO_TRACKS = [
    {
      id: 'solo-grey',
      label: 'Distant Bowler (Grey Hair)',
      field: 'tcpSoloGrey',
      file: 'solo-grey.webp',
      t:    [0.00, 1.30, 2.00, 2.60, 3.60, 4.50, 5.40],
      x:    [1.36, 1.20, 0.98, 0.78, 0.56, 0.45, 0.36],
      h:    [0.44, 0.44, 0.46, 0.48, 0.47, 0.45, 0.44],
      by:   [1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04],
      blur: [1.2,  1.2,  1.2,  1.2,  1.1,  1.1,  1.2],
      bri:  0.88,
      depthMul: 0.72
    },
    {
      id: 'solo-pale',
      label: 'Right Silhouette (Pale Coat)',
      field: 'tcpSoloPale',
      file: 'solo-pale.webp',
      t:    [0.00, 1.30, 2.00, 2.60, 3.60, 4.50, 5.40],
      x:    [1.60, 1.44, 1.26, 1.12, 0.96, 0.88, 0.80],
      h:    [0.50, 0.50, 0.50, 0.50, 0.49, 0.48, 0.48],
      by:   [1.05, 1.05, 1.05, 1.05, 1.05, 1.05, 1.05],
      blur: [2.4,  2.4,  2.4,  2.6,  2.6,  2.6,  2.6],
      bri:  0.86,
      depthMul: 0.80
    },
    {
      id: 'solo-dark',
      label: 'Midground Bowler (Dark Coat)',
      field: 'tcpSoloDark',
      file: 'solo-dark.webp',
      t:    [0.00, 0.30, 1.30, 2.00, 2.60, 3.60, 4.50, 5.40],
      x:    [0.92, 0.89, 0.76, 0.62, 0.42, 0.28, 0.14, 0.02],
      h:    [0.54, 0.54, 0.56, 0.54, 0.56, 0.54, 0.52, 0.50],
      by:   [1.05, 1.05, 1.05, 1.05, 1.06, 1.06, 1.06, 1.06],
      blur: [3.6,  3.6,  3.2,  2.8,  2.4,  2.2,  2.2,  2.4],
      bri:  0.80,
      depthMul: 0.95
    },
    {
      id: 'solo-brown',
      label: 'Hero Closing Bowler (Brown Coat)',
      field: 'tcpSoloBrown',
      file: 'solo-brown.webp',
      t:    [0.00, 1.30, 2.00, 2.60, 3.60, 4.50, 5.40],
      x:    [1.62, 1.46, 1.24, 1.00, 0.78, 0.66, 0.56],
      h:    [0.66, 0.66, 0.66, 0.66, 0.64, 0.64, 0.62],
      by:   [1.07, 1.07, 1.07, 1.07, 1.07, 1.07, 1.07],
      blur: [1.8,  1.8,  1.8,  1.6,  1.4,  1.4,  1.4],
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
      t:    [0.00, 1.30, 2.00, 2.60, 3.60, 4.50, 5.40],
      x:    [1.42, 1.24, 0.94, 0.60, 0.39, 0.16, -0.12],
      h:    [0.78, 0.78, 0.80, 0.74, 0.60, 0.56, 0.54],
      by:   [1.09, 1.09, 1.10, 1.08, 1.07, 1.07, 1.07],
      blur: [7.0,  7.0,  6.8,  5.4,  4.2,  3.8,  3.8],
      bri:  0.74,
      depthMul: 1.18
    }
  ];

  const MOTION_PRESETS = [
    'Pullback & Bokeh Wipe',
    'Slow Wide Pullback',
    'Crowd Drift Left',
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
    ['tcpMotion', 'Camera motion', MOTION_PRESETS],
    range('tcpParallax', '2.5D parallax depth', 0.2, 2.0, 1.0, 0.05),
    range('tcpBlurScale', 'Depth bokeh blur', 0, 2.0, 1.0, 0.05),
    range('tcpHaze', 'Sunlit haze & bloom', 0, 1.6, 1.0, 0.05),
    range('tcpEmbers', 'Floating dust & embers', 0, 1.6, 0.9, 0.05),
    range('tcpGrain', '35mm film grain', 0, 1.5, 0.85, 0.05),
    photo('tcpTentBg', 'Replace circus tent backdrop'),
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
    if (dx + dw < -w * 0.12 || dx > w * 1.12) return;

    const canFilter = typeof ctx.filter === 'string';
    ctx.save();
    if (canFilter && (blurPx > 0.1 || bri !== 1.0)) {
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
        height: dh * 0.90,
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
    const backdrop = BACKDROP_PRESETS.includes(c.tcpBackdrop) ? c.tcpBackdrop : BACKDROP_PRESETS[0];
    const pDepth = clamp(Number(c.tcpParallax ?? 1.0), 0.2, 2.0);
    const blurScale = clamp(Number(c.tcpBlurScale ?? 1.0), 0, 2.0);
    const hazeAmt = clamp(Number(c.tcpHaze ?? 1.0), 0, 1.6);
    const embersAmt = clamp(Number(c.tcpEmbers ?? 0.9), 0, 1.6);
    const grainAmt = clamp(Number(c.tcpGrain ?? 0.85), 0, 1.5);

    const normT = clamp(time, 0, 1);
    let effT = normT;
    if (motion === 'Reverse Push-In') effT = 1 - normT;
    const sec = effT * DURATION;

    const defaultBg = backdrop === 'Red Big-Top Close' ? (root + 'tent-bg.webp') : (root + 'tent-wide-bg.webp');
    const tentImg = loadImage(c.tcpTentBg || defaultBg);

    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = c.impactLayers || {};

    ctx.fillStyle = '#0d0906';
    ctx.fillRect(0, 0, w, h);

    // 1. ONE continuous wide circus fairground pulling back from red big-top -> blue/white tents!
    const tentL = layers['tent-bg'] || {};
    if (ready(tentImg) && !tentL.hidden) {
      let sc = evalPchip(TENT_T, TENT_SC, sec);
      let ax = evalPchip(TENT_T, TENT_AX, sec);
      let ay = evalPchip(TENT_T, TENT_AY, sec);
      if (motion === 'Slow Wide Pullback') {
        sc = mix(1.36, 1.01, smoother(effT));
        ax = mix(0.18, 0.82, smoother(effT));
        ay = mix(0.36, 0.50, smoother(effT));
      } else if (motion === 'Crowd Drift Left') {
        sc = mix(1.22, 1.14, effT);
        ax = mix(0.08, 0.88, effT);
        ay = 0.44;
      }
      sc *= Number(tentL.scale ?? 1);
      const iw = tentImg.naturalWidth, ih = tentImg.naturalHeight;
      const base = Math.max(w / iw, h / ih) * sc;
      const dw = iw * base, dh = ih * base;
      const dx = (w - dw) * ax + Number(tentL.x || 0) * w;
      const dy = (h - dh) * ay + Number(tentL.y || 0) * h;
      ctx.drawImage(tentImg, dx, dy, dw, dh);

      if (capture) {
        capture({ id: 'tent-bg', label: 'Circus Tent Crowd', x: w * 0.5, y: h * 0.5, width: w, height: h, visible: true, image: tentImg });
      }
    }

    // Golden-to-cool sunlit atmospheric haze bloom (matches right-side blue-tent horizon glow!)
    if (hazeAmt > 0.02) {
      const pullP = smoother(clamp(sec / DURATION));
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
      const img = loadImage(c[tr.field] || (root + tr.file));
      const rawX = evalPchip(tr.t, tr.x, sec);
      const x = mix(0.50, rawX, mix(1.0, tr.depthMul, pDepth - 1.0));
      const hFrac = evalPchip(tr.t, tr.h, sec);
      const by = evalPchip(tr.t, tr.by, sec);
      const blurPx = evalPchip(tr.t, tr.blur, sec) * blurScale;
      drawSpectator(ctx, w, h, img, x, by, hFrac, blurPx, tr.bri, layers[tr.id], capture, tr.id, tr.label);
    }

    // Subtle lower-edge warm dark vignette grounding all shoulders into the dirt foreground
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.24, w * 0.5, h * 0.50, w * 0.84);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(12, 8, 5, 0.44)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);

    // 3. Floating warm dust embers + subtle 35mm film grain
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
