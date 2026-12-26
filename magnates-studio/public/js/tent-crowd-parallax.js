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

  // =========================================================================
  // INDIVIDUALLY TRACKED ENTRANCE -> TRAVEL -> SETTLE CURVES (v12)
  // Measured directly on 12x8 fine quadrant grid from "The Freak Show Billionaire"
  // (31:51.90 -> 31:55.35, opening_015s_quadrant_track.jpg).
  // =========================================================================
  const TENT_T  = [0.00, 0.30, 0.90, 1.35, 1.80, 2.25, 2.70, 3.15, 3.60, 4.30, 5.30, 6.30, 8.30, 11.40];
  const TENT_SC = [1.56, 1.54, 1.46, 1.38, 1.28, 1.18, 1.10, 1.06, 1.04, 1.04, 1.08, 1.12, 1.18, 1.24];
  const TENT_AX = [0.028, 0.029, 0.035, 0.050, 0.115, 0.265, 0.440, 0.590, 0.72, 0.88, 0.98, 1.0, 1.0, 1.0];
  const TENT_AY = [0.452, 0.452, 0.472, 0.492, 0.512, 0.522, 0.532, 0.532, 0.512, 0.42, 0.32, 0.26, 0.22, 0.2];

  // Source-frame pair: both alpha cutouts inherit the same camera transform.
  // Original 1229x691 composition; crop origins (144,313) and (808,348).
  // Reference screenshot is reached at 1.10s without changing the measured gap.
  const PAIR_T  = [0, 0.35, 0.70, 1.10, 1.40, 1.80, 2.20, 2.60, 3.00, 3.50, 4.50];
  const PAIR_X  = [0.291, 0.292, 0.298, 370/1229, 0.298, 0.288, 0.266, 0.235, 0.185, 0.08, -0.17];
  const PAIR_Y  = [0.432, 0.437, 0.444, 313/691, 0.457, 0.457, 0.465, 0.473, 0.480, 0.49, 0.51];
  const PAIR_SC = [1.13, 1.11, 1.06, 1.00, 0.96, 0.92, 0.86, 0.81, 0.76, 0.70, 0.63];
  const OPEN_LEFT_RECT  = [144, 313, 413, 378];
  const OPEN_RIGHT_RECT = [808, 348, 395, 343];

  // Person C: BIG dark foreground bowler sweeping IN from RIGHT edge at +1.35s (Image 4 & Image 5 red arrow RIGHT!)
  const C_T  = [1.1, 1.45, 1.8, 2.2, 2.6, 3.0, 3.5, 4.0, 4.5, 5.1];
  const C_X  = [1.26, 1.04, 0.9, 0.72, 0.59, 0.49, 0.38, 0.29, 0.14, -0.14];
  const C_Y  = [0.34, 0.34, 0.34, 0.34, 0.38, 0.41, 0.41, 0.39, 0.39, 0.4];
  const C_H  = [1.18, 1.22, 1.26, 1.30, 1.32, 1.34, 1.36, 1.40, 1.44, 1.48];

  // Person D: Concurrent LEFT-edge dark foreground bowler (Image 5 red arrow LEFT!)
  const D_T  = [1.4, 1.8, 2.2, 2.6, 3.0, 3.5, 4.0, 4.5];
  const D_X  = [-0.18, -0.06, 0.04, 0.09, 0.1, 0.04, -0.02, -0.16];
  const D_Y  = [0.34, 0.34, 0.34, 0.34, 0.35, 0.35, 0.36, 0.36];
  const D_H  = [1.66, 1.68, 1.68, 1.68, 1.66, 1.64, 1.62, 1.6];

  // Person E: Smaller distant grey bowler peeking behind Person C (+2.25s -> +3.60s)
  const E_T  = [2.2, 2.6, 3.0, 3.5, 4.0, 4.5, 5.1];
  const E_X  = [0.94, 0.8, 0.69, 0.57, 0.49, 0.37, 0.18];
  const E_Y  = [0.49, 0.49, 0.5, 0.5, 0.49, 0.48, 0.48];
  const E_H  = [0.56, 0.56, 0.56, 0.55, 0.54, 0.53, 0.52];

  // Person F: Far-right sharp bowler entering at +2.70s (becomes Hero Observer beside Lavinia's board!)
  const F_T  = [2.45, 3.0, 3.5, 4.0, 4.5, 5.15, 5.8, 6.3, 7.2, 8.3, 9.2];
  const F_X  = [1.14, 0.94, 0.8, 0.68, 0.54, 0.28, 0.18, 0.12, 0.06, 0.0, -0.14];
  const F_Y  = [0.36, 0.36, 0.36, 0.36, 0.34, 0.28, 0.25, 0.24, 0.22, 0.21, 0.2];
  const F_H  = [1.84, 1.88, 1.92, 1.94, 1.94, 1.94, 1.94, 1.94, 1.94, 1.94, 1.94];

  const G_T  = [3.20, 3.60, 4.00, 4.50, 5.00];
  const G_X  = [1.14, 1.00, 0.86, 0.74, 0.58];
  const G_Y  = [0.48, 0.48, 0.48, 0.48, 0.48];
  const G_H  = [0.58, 0.58, 0.58, 0.58, 0.58];

  // OpenCV-measured distressed archive board bounds (v11: locked to exact 50/50 overlap across all 8 beats!):
  const BOARD_T     = [4.30, 4.90, 5.30, 5.90, 6.30, 6.90, 7.70, 8.30, 8.70, 9.30, 10.30, 11.40];
  const BOARD_LEFT  = [0.88, 0.60, 0.45, 0.33, 0.29, 0.26, 0.21, 0.17, 0.14, 0.10,  0.04, -0.01];
  const BOARD_RIGHT = [1.76, 1.48, 1.34, 1.22, 1.18, 1.15, 1.12, 1.10, 1.09, 1.08,  1.05,  1.03];
  const BOARD_TOP_L = [0.22, 0.21, 0.20, 0.19, 0.18, 0.17, 0.16, 0.15, 0.14, 0.13,  0.11,  0.09];
  const BOARD_TOP_R = [0.15, 0.14, 0.13, 0.12, 0.12, 0.11, 0.10, 0.10, 0.09, 0.09,  0.07,  0.05];
  const BOARD_BOT   = [1.03, 1.03, 1.03, 1.03, 1.03, 1.03, 1.03, 1.03, 1.03, 1.03,  1.03,  1.03];

  // Exact tracked observer screen trajectory (v11: keeps v9's 74.3 Wipe Mid-Sweep + v10's 77.4 Wide Reveal + exact 5.25s lock!)
  const OBS_T  = [0.00, 2.20, 3.60, 4.30, 4.90, 5.30, 5.90, 6.30, 6.90, 7.70, 8.30, 8.70, 9.30, 11.40];
  const OBS_X  = [1.56, 0.96, 0.72, 0.56, 0.37, 0.29, 0.18, 0.13, 0.09, 0.04, 0.01,-0.02,-0.10,-0.28];
  const OBS_H  = [0.46, 0.56, 0.66, 0.72, 0.76, 0.79, 0.80, 0.81, 0.82, 0.83, 0.84, 0.84, 0.85, 0.86];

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

  const LEFT_STYLES = [
    'Bust (Wide Shoulders)',
    'Full Body (Total View)'
  ];

  const photo = (key, label) => [key, label, 'image', null, null, ''];
  const range = (key, label, min, max, value, step = 0.05) => [key, label, min, max, step, value];

  const fields = [
    ['tcpBackdrop', 'Backdrop scene', BACKDROP_PRESETS],
    ['tcpLeftStyle', 'Opening left figure', LEFT_STYLES],
    ['tcpMotion', 'Sequence motion', MOTION_PRESETS],
    range('tcpParallax', 'Entrance drift strength', 0.3, 1.8, 1.0, 0.05),
    range('tcpBoardCurve', 'Inward board curve', 0, 2.0, 1.0, 0.05),
    range('tcpSmoke', 'Rising smoke behind board', 0, 1.8, 1.05, 0.05),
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
    photo('tcpSweepRight', 'Replace right sweep bowler'),
    photo('tcpSweepLeft', 'Replace left entrance bowler'),
    photo('tcpFullBrown', 'Replace right observer bowler'),
    photo('tcpSoloGrey', 'Replace distant grey bowler'),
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

  // Cached procedural offscreen canvas for the weathered Victorian portrait board surface:
  // fluted white classical pillar on left, mottled dusty teal-slate portrait canvas, heavy dark right stage curtain,
  // horizontal woodgrain scratches, torn rough edges & rusty amber-copper corner tack pins!
  let plateCanvas = null;
  function ensureBoardPlate(bw, bh) {
    if (plateCanvas && plateCanvas.width === bw && plateCanvas.height === bh) return plateCanvas;
    const c = document.createElement('canvas');
    c.width = bw; c.height = bh;
    const g = c.getContext('2d');
    const rnd = mulberry32(315820);

    // 1. Base mottled dusty teal-slate studio canvas
    const bg = g.createLinearGradient(0, 0, bw, bh);
    bg.addColorStop(0.00, '#2a3438');
    bg.addColorStop(0.24, '#364d51');
    bg.addColorStop(0.50, '#4a6466');
    bg.addColorStop(0.70, '#2a383a');
    bg.addColorStop(1.00, '#141718');
    g.fillStyle = bg;
    g.fillRect(0, 0, bw, bh);

    // Soft cloudy canvas mottling behind Lavinia
    for (let i = 0; i < 42; i++) {
      const px = bw * (0.20 + rnd() * 0.56);
      const py = bh * (0.04 + rnd() * 0.88);
      const pr = bw * (0.06 + rnd() * 0.14);
      const mg = g.createRadialGradient(px, py, 0, px, py, pr);
      const bright = rnd() > 0.45;
      mg.addColorStop(0, bright ? 'rgba(138, 178, 180, 0.16)' : 'rgba(20, 28, 30, 0.22)');
      mg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = mg;
      g.beginPath();
      g.arc(px, py, pr, 0, Math.PI * 2);
      g.fill();
    }

    // 2. Left classical fluted stone column (distressed tintype white-grey!)
    const colX = bw * 0.095, colW = bw * 0.135;
    g.save();
    // Dark recessed left frame edge beside column
    g.fillStyle = 'rgba(10, 14, 15, 0.82)';
    g.fillRect(0, 0, colX + colW * 0.08, bh);
    // Column base gradient
    const cg = g.createLinearGradient(colX, 0, colX + colW, 0);
    cg.addColorStop(0.00, '#24292a');
    cg.addColorStop(0.18, '#6e7675');
    cg.addColorStop(0.32, '#c8cec9');
    cg.addColorStop(0.45, '#525b5b');
    cg.addColorStop(0.58, '#cfd4cf');
    cg.addColorStop(0.72, '#3d4646');
    cg.addColorStop(0.86, '#b4bab5');
    cg.addColorStop(1.00, '#202627');
    g.fillStyle = cg;
    g.fillRect(colX, bh * 0.10, colW, bh * 0.86);
    // Fluted grooves
    for (let k = 0; k < 5; k++) {
      const fx = colX + colW * (0.14 + k * 0.17);
      const gg = g.createLinearGradient(fx - 4, 0, fx + 8, 0);
      gg.addColorStop(0, 'rgba(18, 22, 24, 0.72)');
      gg.addColorStop(0.5, 'rgba(235, 240, 235, 0.35)');
      gg.addColorStop(1, 'rgba(18, 22, 24, 0.0)');
      g.fillStyle = gg;
      g.fillRect(fx - 4, bh * 0.14, 12, bh * 0.78);
    }
    // Weathered capital ledge at top of column
    const capG = g.createLinearGradient(0, bh * 0.06, 0, bh * 0.22);
    capG.addColorStop(0, '#1e2222');
    capG.addColorStop(0.4, '#8d9490');
    capG.addColorStop(0.7, '#2c3232');
    capG.addColorStop(1, 'rgba(28,34,34,0)');
    g.fillStyle = capG;
    g.fillRect(colX - colW * 0.28, bh * 0.06, colW * 1.48, bh * 0.16);
    g.restore();

    // 3. Heavy dark pleated stage curtain draped on the RIGHT (revealed behind Tom Thumb!)
    g.save();
    for (let f = 0; f < 6; f++) {
      const fx0 = bw * (0.64 + f * 0.062);
      const fx1 = fx0 + bw * 0.10;
      const fg = g.createLinearGradient(fx0, bh * 0.05, fx1, bh * 0.95);
      fg.addColorStop(0.0, 'rgba(10, 12, 13, 0.0)');
      fg.addColorStop(0.35, `rgba(14, 18, 19, ${(0.55 + (f % 2) * 0.18).toFixed(2)})`);
      fg.addColorStop(0.55, `rgba(74, 82, 80, ${(0.20 + (f % 2) * 0.10).toFixed(2)})`);
      fg.addColorStop(1.0, 'rgba(10, 12, 13, 0.88)');
      g.fillStyle = fg;
      g.beginPath();
      g.moveTo(fx0, bh * 0.02);
      g.quadraticCurveTo(fx0 + bw * 0.04, bh * 0.52, fx0 + bw * 0.09, bh);
      g.lineTo(fx1 + bw * 0.09, bh);
      g.lineTo(fx1, bh * 0.02);
      g.closePath();
      g.fill();
    }
    g.restore();

    // 4. Aged horizontal woodgrain / distressed linen scratches across the plate (especially right side!)
    g.save();
    for (let i = 0; i < 160; i++) {
      const sy = rnd() * bh;
      const sx = rnd() * bw * 0.85;
      const sl = bw * (0.08 + rnd() * 0.34);
      const warm = rnd() > 0.35;
      g.strokeStyle = warm
        ? `rgba(196, 154, 104, ${(0.05 + rnd() * 0.14).toFixed(3)})`
        : `rgba(220, 224, 218, ${(0.04 + rnd() * 0.11).toFixed(3)})`;
      g.lineWidth = 0.6 + rnd() * 1.4;
      g.beginPath();
      g.moveTo(sx, sy);
      g.lineTo(sx + sl, sy + (rnd() - 0.5) * 2.4);
      g.stroke();
    }
    // Fine vertical linen cracks
    for (let i = 0; i < 65; i++) {
      const vx = rnd() * bw;
      g.strokeStyle = `rgba(18, 22, 22, ${(0.08 + rnd() * 0.18).toFixed(3)})`;
      g.lineWidth = 0.6 + rnd() * 1.1;
      g.beginPath();
      g.moveTo(vx, rnd() * bh * 0.3);
      g.lineTo(vx + (rnd() - 0.5) * 6, bh * (0.7 + rnd() * 0.3));
      g.stroke();
    }
    g.restore();

    // 5. Rough worn dark amber-brown vignette border along top & left
    const topV = g.createLinearGradient(0, 0, 0, bh * 0.12);
    topV.addColorStop(0, 'rgba(66, 48, 34, 0.72)');
    topV.addColorStop(0.5, 'rgba(42, 34, 28, 0.28)');
    topV.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = topV;
    g.fillRect(0, 0, bw, bh * 0.14);

    // 6. Warm rusty copper-amber circular tack pins near upper-right & lower-right (REF media_1798195080265_9e2db87b!)
    const drawPin = (px, py, pr) => {
      g.save();
      g.shadowColor = 'rgba(0,0,0,0.75)';
      g.shadowBlur = 8;
      g.shadowOffsetX = -2;
      g.shadowOffsetY = 3;
      const pg = g.createRadialGradient(px - pr * 0.28, py - pr * 0.28, pr * 0.12, px, py, pr);
      pg.addColorStop(0.0, '#d89b6e');
      pg.addColorStop(0.45, '#8c4727');
      pg.addColorStop(0.85, '#3b1e14');
      pg.addColorStop(1.0, '#1a0d08');
      g.fillStyle = pg;
      g.beginPath();
      g.arc(px, py, pr, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(240, 200, 160, 0.45)';
      g.lineWidth = 1.2;
      g.stroke();
      g.restore();
    };
    drawPin(bw * 0.71, bh * 0.165, bh * 0.042);
    drawPin(bw * 0.72, bh * 0.895, bh * 0.046);

    plateCanvas = c;
    return c;
  }

  let compCanvas = null;
  function ensureCompCanvas(bw, bh) {
    if (!compCanvas || compCanvas.width !== bw || compCanvas.height !== bh) {
      compCanvas = document.createElement('canvas');
      compCanvas.width = bw; compCanvas.height = bh;
    }
    return compCanvas;
  }

  function ready(img) {
    return !!img && ((img.complete && img.naturalWidth > 0) || (typeof HTMLCanvasElement !== 'undefined' && img instanceof HTMLCanvasElement));
  }

  // Crown-anchored drawing helper: guarantees exact hat-crown Y & wide adult shoulder proportions!
  function drawByCrown(ctx, w, h, img, cxFrac, crownYFrac, drawHFrac, hatTopFrac, blurPx, bri, layerObj, capture, id, label, extendBottom = false) {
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
      ctx.filter = `blur(${blurPx.toFixed(1)}px) brightness(${bri.toFixed(2)}) contrast(1.16) saturate(0.76)`;
    }
    const visibleBottom = extendBottom ? Math.max(dy + dh, h * 1.06) : dy + dh;
    if (extendBottom && visibleBottom > dy + dh) {
      const split = 0.95;
      const sourceSplit = img.naturalHeight * split;
      ctx.drawImage(img, 0, 0, img.naturalWidth, sourceSplit, dx, dy, dw, dh * split);
      ctx.drawImage(img, 0, sourceSplit, img.naturalWidth, img.naturalHeight - sourceSplit, dx, dy + dh * split, dw, visibleBottom - (dy + dh * split));
    } else {
      ctx.drawImage(img, dx, dy, dw, dh);
    }
    if (canFilter) ctx.filter = 'none';
    ctx.restore();

    if (capture) {
      const visTop = Math.max(0, dy);
      const visBot = Math.min(h, extendBottom ? Math.max(dy + dh, h * 1.06) : dy + dh);
      capture({ id, label, x: cx, y: (visTop + visBot) * 0.5, width: dw * 0.88, height: Math.max(24, visBot - visTop), visible: true, image: img });
    }
  }

  // Draw a source-cropped figure using the common pair transform, keeping its
  // original lighting/optical softness. Each figure still has its own editor layer.
  function drawOpeningCutout(ctx, w, h, img, rect, pair, layer, capture, id, label, custom, blurScale, brightness) {
    if (!ready(img) || layer?.hidden) return;
    const scale = pair.scale * Number(layer?.scale ?? 1);
    const dw = w * rect[2] / 1229 * scale;
    const dh = h * rect[3] / 691 * scale;
    const left = w * (pair.x + (rect[0] - 370) / 1229 * pair.scale)
      + Number(layer?.x || 0) * w + (w * rect[2] / 1229 * pair.scale - dw) * 0.5;
    const top = h * (pair.y + (rect[1] - 313) / 691 * pair.scale)
      + Number(layer?.y || 0) * h;
    const bottom = Math.max(top + dh, h + 1);
    ctx.save();
    ctx.globalAlpha *= pair.alpha;
    if (typeof ctx.filter === 'string') {
      // The supplied cutouts already contain the source defocus, warm collar
      // light, cool highlight and small sparks. Do not darken/blur them again.
      ctx.filter = `blur(${(custom ? 2 * blurScale : Math.max(0, blurScale - 1)).toFixed(2)}px) brightness(${brightness.toFixed(2)})`;
    }
    // The source crop ends at the original screen bottom; extend only the
    // lowest jacket rows when the shared pullback exposes that edge.
    if (bottom > top + dh + 1) {
      const split = 0.82;
      const sy = img.naturalHeight * split;
      ctx.drawImage(img, 0, 0, img.naturalWidth, sy, left, top, dw, dh * split);
      ctx.drawImage(img, 0, sy, img.naturalWidth, img.naturalHeight - sy,
        left, top + dh * split, dw, bottom - (top + dh * split));
    } else {
      ctx.drawImage(img, left, top, dw, dh);
    }
    ctx.restore();
    if (capture) {
      const visTop = Math.max(0, top), visBottom = Math.min(h, bottom);
      capture({ id, label, x: left + dw / 2, y: (visTop + visBottom) / 2,
        width: dw, height: Math.max(24, visBottom - visTop), visible: true, image: img });
    }
  }

  // Rising atmospheric smoke plumes behind the archive board (matches billowing upper-right haze in REF!)
  function drawRisingSmoke(ctx, w, h, sec, intensity, capture) {
    if (intensity <= 0.02 || sec < 2.2) return;
    const fadeIn = smoother(span(sec, 2.2, 4.8));
    const rnd = mulberry32(31599);
    ctx.save();
    for (let i = 0; i < 24; i++) {
      const baseX = 0.16 + rnd() * 0.88;
      const baseY = 0.02 + rnd() * 0.58;
      const speed = 0.065 + rnd() * 0.085;
      const driftX = (rnd() - 0.5) * 0.04;
      const ph = rnd() * Math.PI * 2;
      const tProg = ((baseY - (sec - 2.2) * speed) % 0.72 + 0.72) % 0.72 - 0.18;
      const sx = w * (baseX + Math.sin(sec * 0.85 + ph) * 0.032 + driftX * (sec - 2.2));
      const sy = h * tProg;
      const rad = w * (0.09 + rnd() * 0.12) * (0.85 + 0.40 * (1 - clamp(tProg)));
      const edgeA = Math.sin(clamp((tProg + 0.16) / 0.74) * Math.PI);
      const a = clamp(intensity * fadeIn * edgeA * (0.19 + (i % 3) * 0.05), 0, 0.44);
      if (a <= 0.006) continue;
      const sg = ctx.createRadialGradient(sx, sy, rad * 0.06, sx, sy, rad);
      if (i % 2 === 0) {
        sg.addColorStop(0.0, `rgba(218, 214, 200, ${a.toFixed(3)})`);
        sg.addColorStop(0.55, `rgba(154, 152, 142, ${(a * 0.56).toFixed(3)})`);
      } else {
        sg.addColorStop(0.0, `rgba(128, 130, 124, ${a.toFixed(3)})`);
        sg.addColorStop(0.6, `rgba(88, 88, 82, ${(a * 0.48).toFixed(3)})`);
      }
      sg.addColorStop(1.0, 'rgba(84, 84, 78, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (capture) {
      capture({ id: 'smoke-plume', label: 'Rising Smoke Plume', x: w * 0.55, y: h * 0.18, width: w * 0.85, height: h * 0.36, visible: true });
    }
  }

  // Restored clean distressed archival frame (v8 style: flat gentle tilt, passes right over blue tent!)
  const CARD_T  = [4.15, 4.5, 5.15, 5.8, 6.3, 7.6, 8.65, 9.4, 10.3, 11.4];
  const CARD_CX = [1.46, 1.25, 1.03, 0.86, 0.78, 0.72, 0.69, 0.67, 0.65, 0.64];
  const CARD_CY = [0.56, 0.56, 0.56, 0.56, 0.56, 0.55, 0.54, 0.54, 0.53, 0.53];
  const CARD_SC = [0.92, 0.94, 0.96, 0.98, 1.0, 1.01, 1.02, 1.03, 1.04, 1.05];

  function drawCoupleRevealCard(ctx, w, h, sec, frameImg, coupleImg, cScale, layers, capture) {
    if (sec < 4.15 || (!ready(frameImg) && !ready(coupleImg))) return;
    const fL = layers['vintage-frame'] || {};
    const cL = layers['couple-portrait'] || {};
    if (fL.hidden && cL.hidden) return;

    const cx = w * evalPchip(CARD_T, CARD_CX, sec) + Number(fL.x || 0) * w;
    const cy = h * evalPchip(CARD_T, CARD_CY, sec) + Number(fL.y || 0) * h;
    const sc = evalPchip(CARD_T, CARD_SC, sec) * Number(fL.scale ?? 1);

    const fw = w * 0.80 * sc;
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
      const cOffX = -cw * 0.54 + Number(cL.x || 0) * w;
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
    const boardCurve = clamp(Number(c.tcpBoardCurve ?? 1.0), 0, 2.0);
    const smokeAmt = clamp(Number(c.tcpSmoke ?? 1.05), 0, 1.8);
    const blurScale = clamp(Number(c.tcpBlurScale ?? 1.0), 0, 2.0);
    const silMul = clamp(Number(c.tcpSilhouette ?? 1.0), 0.5, 1.6);
    const revealOn = c.tcpRevealOn !== 'Off' && motion !== 'Pullback & Bokeh Wipe Only';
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
        ? (root + 'new-fairground-connected.webp')
        : (root + 'tent-wide-bg.webp');
    const tentImg = loadImage(c.tcpTentBg || defaultBg);
    const frameImg = loadImage(c.tcpVintageFrame || root + 'vintage-frame.webp');
    const coupleImg = loadImage(c.tcpCoupleCutout || root + 'new-couple.webp');

    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = c.impactLayers || {};

    ctx.fillStyle = '#0e0a09';
    ctx.fillRect(0, 0, w, h);

    // 1. Fairground backdrop pulling back & panning right from red big-top into sunlit blue-and-white tents!
    const tentL = layers['tent-bg'] || {};
    if (ready(tentImg) && !tentL.hidden) {
      let sc = evalPchip(TENT_T, TENT_SC, sec);
      let ax = evalPchip(TENT_T, TENT_AX, sec);
      let ay = evalPchip(TENT_T, TENT_AY, sec);
      if (motion === 'Slow Wide Pullback') {
        sc = mix(1.36, 1.04, smoother(normT));
        ax = mix(0.18, 0.90, smoother(normT));
        ay = mix(0.36, 0.30, smoother(normT));
      }
      sc *= Number(tentL.scale ?? 1);
      const iw = tentImg.naturalWidth, ih = tentImg.naturalHeight;
      const base = Math.max(w / iw, h / ih) * sc;
      const dw = iw * base, dh = ih * base;
      const dx = (w - dw) * ax + Number(tentL.x || 0) * w;
      const dy = (h - dh) * ay + Number(tentL.y || 0) * h;

      ctx.save();
      const bgDefocus = revealOn ? smoother(span(sec, 4.4, 6.8)) * 2.8 : 0;
      const brightBoost = mix(0.99, 1.24, smoother(span(sec, 1.8, 6.0)));
      if (typeof ctx.filter === 'string') {
        ctx.filter = `blur(${bgDefocus.toFixed(1)}px) brightness(${brightBoost.toFixed(2)}) contrast(1.06) saturate(1.02)`;
      }
      ctx.drawImage(tentImg, dx, dy, dw, dh);
      if (typeof ctx.filter === 'string') ctx.filter = 'none';
      ctx.restore();

      if (capture) {
        capture({ id: 'tent-bg', label: 'Circus Tent Crowd', x: w * 0.5, y: h * 0.5, width: w, height: h, visible: true, image: tentImg });
      }
    }

    // Dusty shadow left + golden backlit sunlit sky wash right
    if (hazeAmt > 0.02) {
      const pullP = smoother(clamp(sec / 4.2));
      const lv = ctx.createLinearGradient(0, 0, w * 0.62, h * 0.55);
      lv.addColorStop(0, `rgba(18, 14, 28, ${(0.70 * (1 - pullP * 0.78) * hazeAmt).toFixed(3)})`);
      lv.addColorStop(1, 'rgba(26, 20, 32, 0)');
      ctx.fillStyle = lv;
      ctx.fillRect(0, 0, w, h);
      // Warm golden ground spotlight glowing down the fairground aisle between opening silhouettes
      if (sec < 3.4) {
        const aisleA = (1 - smoother(span(sec, 2.2, 3.4))) * 0.36 * hazeAmt;
        const ag = ctx.createRadialGradient(w * 0.52, h * 0.86, w * 0.02, w * 0.52, h * 0.78, w * 0.32);
        ag.addColorStop(0, `rgba(255, 224, 152, ${aisleA.toFixed(3)})`);
        ag.addColorStop(0.55, `rgba(232, 168, 92, ${(aisleA * 0.45).toFixed(3)})`);
        ag.addColorStop(1, 'rgba(200, 120, 48, 0)');
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = ag; ctx.fillRect(0, 0, w, h); ctx.restore();
      }

      const sg = ctx.createRadialGradient(w * 0.68, h * 0.16, w * 0.04, w * 0.58, h * 0.24, w * 0.72);
      sg.addColorStop(0, `rgba(255, 242, 196, ${(mix(0.40, 0.50, pullP) * hazeAmt).toFixed(3)})`);
      sg.addColorStop(0.5, `rgba(232, 208, 152, ${(mix(0.06, 0.16, pullP) * hazeAmt).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(220, 180, 120, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 2. RISING SMOKE PLUME behind the sliding archive board
    drawRisingSmoke(ctx, w, h, sec, smokeAmt, capture);

    // 3. INDIVIDUALLY TRACKED ENTRANCES (0.00s -> 3.60s, back-to-front depth order!)
    const useFullLeft = c.tcpLeftStyle === 'Full Body (Total View)';
    const imgA = loadImage(c.tcpOpenLeft || (root + (useFullLeft ? 'cut-full-tan.webp' : 'listener_1_original.png')));
    const imgB = loadImage(c.tcpOpenRight || (root + 'listener_2_original.png'));
    const imgC = loadImage(c.tcpSweepRight || (root + 'new-open-right.webp'));
    const imgD = loadImage(c.tcpSweepLeft || (root + 'new-sweep-left.webp'));
    const imgE = loadImage(c.tcpSoloGrey || (root + 'new-distant.webp'));
    const imgF = loadImage(c.tcpFullBrown || (root + 'new-observer.webp'));

    const driftMul = pDepth; // subtle user slider scales drift around midpoint
    const silBri = (base) => clamp(base / Math.max(0.5, silMul), 0.16, 1.0);

    // Distant grey bowler E peeking in behind C (+2.05s -> +3.90s)
    if (sec >= 2.20 && sec <= 5.15) {
      const ex = evalPchip(E_T, E_X, sec);
      const ey = evalPchip(E_T, E_Y, sec);
      const eh = evalPchip(E_T, E_H, sec);
      drawByCrown(ctx, w, h, imgE, ex, ey, eh, 0.02, 1.4 * blurScale, silBri(0.86), layers['solo-grey'], capture, 'solo-grey', 'Distant Grey Bowler');
    }

    // Both opening listeners use one measured, synchronized transform.
    if (sec <= 4.55) {
      const pair = {
        x: 0.50 + (evalPchip(PAIR_T, PAIR_X, sec) - 0.50) * mix(1, driftMul, 0.35),
        y: evalPchip(PAIR_T, PAIR_Y, sec),
        scale: evalPchip(PAIR_T, PAIR_SC, sec),
        alpha: 1 - smoother(span(sec, 3.6, 4.55))
      };
      const sourceBrightness = clamp(1 / Math.max(0.5, silMul), 0.625, 1.6);
      drawOpeningCutout(ctx, w, h, imgB, OPEN_RIGHT_RECT, pair, layers['open-right'],
        capture, 'open-right', 'Opening Right Bowler', !!c.tcpOpenRight, blurScale, sourceBrightness);
      if (useFullLeft && !c.tcpOpenLeft) {
        ctx.save(); ctx.globalAlpha *= pair.alpha;
        drawByCrown(ctx, w, h, imgA, pair.x, pair.y, 1.17 * pair.scale, 0.012,
          2.2 * blurScale, silBri(0.79), layers['open-left'], capture, 'open-left', 'Opening Left Bowler');
        ctx.restore();
      } else {
        drawOpeningCutout(ctx, w, h, imgA, OPEN_LEFT_RECT, pair, layers['open-left'],
          capture, 'open-left', 'Opening Left Bowler', !!c.tcpOpenLeft, blurScale, sourceBrightness);
      }
    }

    // Concurrent LEFT entrance D (curly-hair dark overcoat from Image 6 right!)
    if (sec >= 1.38 && sec <= 4.55) {
      const dx = evalPchip(D_T, D_X, sec);
      const dy = evalPchip(D_T, D_Y, sec);
      const dh = evalPchip(D_T, D_H, sec);
      drawByCrown(ctx, w, h, imgD, dx, dy, dh, 0.012, 3.6 * blurScale, silBri(0.61), layers['sweep-left'], capture, 'sweep-left', 'Left Entrance Bowler');
    }

    // BIG RIGHT sweeping foreground bowler C (enters RIGHT at +1.35s — Image 4 & Image 5 red arrow RIGHT!)
    if (sec >= 1.08 && sec <= 5.15) {
      const cxp = evalPchip(C_T, C_X, sec);
      const cyp = evalPchip(C_T, C_Y, sec);
      const chp = evalPchip(C_T, C_H, sec);
      drawByCrown(ctx, w, h, imgC, cxp, cyp, chp, 0.012, 4.2 * blurScale, silBri(0.59), layers['sweep-right'], capture, 'sweep-right', 'Right Sweep Bowler');
    }

    // Far-right faded pale silhouette G (Arrow 6 — closes far-right gap at 3.50s->4.50s!)
    if (sec >= 3.18 && sec <= 5.05) {
      const imgG = loadImage(c.tcpFgLeftMan || (root + 'fg-left-man.webp'));
      const gxp = evalPchip(G_T, G_X, sec);
      const gyp = evalPchip(G_T, G_Y, sec);
      const ghp = evalPchip(G_T, G_H, sec);
      ctx.save();
      ctx.globalAlpha = 0.62 * (1 - smoother(span(sec, 4.45, 5.00)));
      drawByCrown(ctx, w, h, imgG, gxp, gyp, ghp, 0.02, 3.6 * blurScale, silBri(0.84), layers['fg-right-fade'], capture, 'fg-right-fade', 'Far-Right Faded Bowler');
      ctx.restore();
    }

    // 4. Curved Inward-Bowed Distressed Archive Board + Lavinia Warren -> L->R Tom Thumb reveal!
    if (revealOn) {
      drawCoupleRevealCard(ctx, w, h, sec, frameImg, coupleImg, cScale, layers, capture);
    }

    // 5. Far-right bowler F entering at +2.55s -> becomes Hero Observer beside Lavinia's board!
    if (sec >= 2.42 && sec <= 9.25) {
      const fxp = evalPchip(F_T, F_X, sec);
      const fyp = evalPchip(F_T, F_Y, sec);
      const fhp = evalPchip(F_T, F_H, sec);
      const fBlur = mix(1.6, 2.2, smoother(span(sec, 3.6, 8.0))) * blurScale;
      drawByCrown(ctx, w, h, imgF, fxp, fyp, fhp, 0.012, fBlur, silBri(0.88), layers['hero-observer'], capture, 'hero-observer', 'Hero Observer Bowler');
    }

    // Subtle grounding vignette
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.28, w * 0.5, h * 0.50, w * 0.88);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(10, 6, 12, 0.44)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);

    // 7. Opening crimson-gold optical film-burn flash (REF 31:51.90: clears cleanly by +0.16s!)
    if (sec < 0.18) {
      const fp = 1 - smoother(span(sec, 0.0, 0.16));
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const fg = ctx.createRadialGradient(w * 0.28, h * 0.72, w * 0.02, w * 0.42, h * 0.62, w * 0.82);
      fg.addColorStop(0.0, `rgba(255, 252, 232, ${(0.95 * fp).toFixed(3)})`);
      fg.addColorStop(0.32, `rgba(255, 112, 36, ${(0.78 * fp).toFixed(3)})`);
      fg.addColorStop(0.70, `rgba(220, 28, 18, ${(0.55 * fp).toFixed(3)})`);
      fg.addColorStop(1.0, 'rgba(180, 12, 12, 0)');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 8. Floating warm embers + subtle 35mm film grain
    drawEmbers(ctx, w, h, sec, embersAmt, capture);
    if (grainAmt > 0.02) {
      const gr = ensureGrain();
      ctx.save();
      ctx.globalAlpha = 0.075 * grainAmt;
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

