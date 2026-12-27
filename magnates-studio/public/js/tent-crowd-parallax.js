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
        ? (root + 'fairground-refined.webp')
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
      // Closer crop: the midground crowd fills the lower half, with feet near the frame bottom.
      // Preserve the wide source for the later panoramic stage.
      const closeFairground = backdrop === 'Moody Backlit Fairground';
      const openingPull = smoother(span(sec, 0.2, 1.4));
      let sc = closeFairground ? mix(1.70, 1.56, openingPull) : TENT_SC[0];
      let ax = closeFairground ? 0.0 : TENT_AX[0];
      if (closeFairground && sec > 1.4) {
        const cameraT = [1.4,1.85,2.35,2.85,3.35,4.10,4.85,5.60,6.35,11.4];
        sc = evalPchip(cameraT, [1.56,1.45,1.29,1.17,1.10,1.05,1.08,1.14,1.20,1.20], sec);
        ax = evalPchip(cameraT, [0,.20,.39,.48,.53,.57,.60,.62,.63,.63], sec);
      }
      let ay = closeFairground ? mix(0.78, 0.79, openingPull) : TENT_AY[0];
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
      const bgDefocus = 0.75 * h / 480;
      const brightBoost = 1.02;
      if (typeof ctx.filter === 'string') {
        ctx.filter = `blur(${bgDefocus.toFixed(1)}px) brightness(${brightBoost.toFixed(2)}) contrast(1.04) saturate(1.03)`;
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
      const pullP = 0;
      const lv = ctx.createLinearGradient(0, 0, w * 0.62, h * 0.55);
      lv.addColorStop(0, `rgba(18, 14, 28, ${(0.42 * (1 - pullP * 0.78) * hazeAmt).toFixed(3)})`);
      lv.addColorStop(1, 'rgba(26, 20, 32, 0)');
      ctx.fillStyle = lv;
      ctx.fillRect(0, 0, w, h);
      // Warm golden ground spotlight glowing down the fairground aisle between opening silhouettes
      if (true) {
        const aisleA = 0.36 * hazeAmt;
        const ag = ctx.createRadialGradient(w * 0.52, h * 0.86, w * 0.02, w * 0.52, h * 0.78, w * 0.32);
        ag.addColorStop(0, `rgba(255, 224, 152, ${aisleA.toFixed(3)})`);
        ag.addColorStop(0.55, `rgba(232, 168, 92, ${(aisleA * 0.45).toFixed(3)})`);
        ag.addColorStop(1, 'rgba(200, 120, 48, 0)');
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = ag; ctx.fillRect(0, 0, w, h); ctx.restore();
      }

      const sg = ctx.createRadialGradient(w * 0.94, h * 0.43, w * 0.03, w * 0.91, h * 0.42, w * 0.57);
      sg.addColorStop(0, `rgba(255, 242, 196, ${(mix(0.38, 0.48, pullP) * hazeAmt).toFixed(3)})`);
      sg.addColorStop(0.5, `rgba(232, 208, 152, ${(mix(0.16, 0.24, pullP) * hazeAmt).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(220, 180, 120, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Low, slowly drifting warm mist between the fairground and near cutouts.
    // Soft translucent gradients echo the 1810 scene's atmospheric veil.
    if (smokeAmt > .02) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 3; i++) {
        const px = w * (.46 + i * .23 + .025 * Math.sin(sec * .22 + i));
        const py = h * (.79 - i * .06 + .015 * Math.sin(sec * .16 + i * 2));
        const radius = w * (.19 + i * .035);
        const fog = ctx.createRadialGradient(px, py, 0, px, py, radius);
        fog.addColorStop(0, `rgba(223,205,170,${(.065 * smokeAmt).toFixed(3)})`);
        fog.addColorStop(.55, `rgba(193,182,158,${(.03 * smokeAmt).toFixed(3)})`);
        fog.addColorStop(1, 'rgba(180,170,150,0)');
        ctx.fillStyle = fog;
        ctx.fillRect(px-radius, py-radius, radius*2, radius*2);
      }
      ctx.restore();
    }

    // Reference observations on an 8-column x 6-row grid, each 0.25 s.
    // Each sample is [time, hat center X / W, crown Y / H, brim width / W].
    // Using width rather than whole-body height gives a physical depth cue.
    // No opacity animations: the cutouts get revealed by changing occlusion.
    const greyTrack = [
      [1.85,1.13,.53,.155], [2.10,1.00,.55,.145], [2.35,.87,.55,.133],
      [2.60,.79,.54,.115], [2.85,.70,.54,.100], [3.10,.65,.55,.090],
      [3.35,.60,.54,.089], [3.60,.56,.54,.082], [3.85,.52,.53,.081],
      [4.10,.47,.53,.080], [4.35,.42,.52,.081], [4.60,.36,.51,.086],
      [4.85,.30,.50,.090], [5.35,.24,.46,.098], [6.1,.21,.44,.105],
      [11.4,.21,.44,.105]
    ];
    const farTrack = [
      [2.45,1.22,.29,.235], [2.65,1.12,.32,.220], [2.85,1.015,.35,.205],
      [3.10,.92,.37,.190], [3.35,.83,.38,.170], [3.60,.75,.39,.157],
      [3.85,.69,.39,.144], [4.10,.63,.38,.140], [4.35,.55,.36,.143],
      [4.60,.47,.34,.151], [4.85,.38,.30,.160], [5.10,.30,.27,.175],
      [5.35,.20,.24,.184], [5.60,.13,.19,.193], [5.85,.10,.17,.200],
      [6.35,.085,.17,.200], [11.4,.085,.17,.200]
    ];
    // Hat landmarks in the default alpha cutouts (fractions of source dimensions).
    // Width drives UNIFORM scale; y is anchored at the hat crown. Farther subjects
    // have smaller scale and softer edges, not an independently sliding torso.
    function drawTracked(img, track, hatWidth, hatTop, blur, bri, id, label) {
      if (!ready(img) || sec < track[0][0]) return;
      const ts = track.map(k => k[0]);
      // A shared time curve keeps position and scale coupled as the near bowler recedes.
      // It travels briskly at first, then cushions into its next camera move.
      let trackTime = sec;
      if (id === 'sweep-right' && sec >= 1.2 && sec < 3.6) {
        const u = clamp((sec - 1.2) / 2.4);
        trackTime = 1.2 + 2.4 * (1 - Math.pow(1 - u, 2));
      }
      const sample = i => evalPchip(ts, track.map(k => k[i]), trackTime);
      const x = track[0][1] + (sample(1) - track[0][1]) * pDepth;
      const crown = sample(2);
      const dh = sample(3) * w / (hatWidth * (img.naturalWidth / img.naturalHeight) * h);
      drawByCrown(ctx, w, h, img, x, crown, dh, hatTop,
        blur * h / 480 * blurScale, clamp(bri / silMul, .48, 1.32),
        layers[id], capture, id, label, true);
    }
    drawTracked(loadImage(c.tcpRearGrey || root + 'new-distant.webp'),
      greyTrack, .29, .115, 2.25, .86, 'rear-grey', 'Grey-haired rear listener');

    // A fresh opening rig: the two listeners move as a single parent group.
    // Both retain independent image replacements and layer adjustments.
    const left = loadImage(c.tcpOpenLeft || root + 'elegant-listener-tall-taupe.webp');
    const right = loadImage(c.tcpOpenRight || root + 'elegant-listener-navy.webp');
    // Opening reference: hat landmarks measured in normalized frame coordinates.
    // The head sizes gently recede together while the gap narrows; the right
    // listener starts partially clipped by the right edge. No torso stretching.
    const pairT = [0, .2, .6, 1.0, 1.4, 1.8, 2.1, 2.35, 2.60, 2.85, 3.10, 3.6, 4.1, 5.0, 11.4];
    const pairScale = evalPchip(pairT, [1, 1, .98, .94, .90, .88, .83, .76, .71, .68, .65, .62, .62, .64, .64], sec);
    const leftX = evalPchip(pairT, [.289,.289,.292,.297,.300,.300,.25,.22,.17,.12,.08,.04,.02,.02,.02], sec);
    const rightX = evalPchip(pairT, [.925,.925,.889,.843,.795,.770,.65,.55,.49,.43,.38,.30,.20,.12,.12], sec);
    const leftTop = evalPchip(pairT, [.435,.435,.44,.447,.455,.460,.47,.48,.49,.50,.51,.52,.53,.53,.53], sec);
    const rightTop = leftTop + 0.055;
    function drawListener(img, x, top, height, layer, id, label) {
      if (!ready(img) || layer?.hidden) return;
      const ls = Number(layer?.scale ?? 1);
      const dh = height * h * pairScale * ls;
      const dw = dh * img.naturalWidth / Math.max(1, img.naturalHeight);
      const cx = w * x + Number(layer?.x || 0) * w;
      const dy = h * top + Number(layer?.y || 0) * h;
      ctx.save();
      if (typeof ctx.filter === 'string') {
        // Foreground is already closer to the lens than the crowd.
        const isRight = id === 'open-right';
        const softness = (isRight ? 2.65 : 2.15) * h / 480 * blurScale;
        const brightness = clamp((isRight ? 0.78 : 0.91) / silMul, 0.48, 1.32);
        ctx.filter = `blur(${softness.toFixed(2)}px) brightness(${brightness.toFixed(2)}) contrast(1.04)`;
      }
      ctx.drawImage(img, cx - dw / 2, dy, dw, dh);
      ctx.restore();
      if (id === 'open-right' && hazeAmt > 0.02) {
        // Cool optical bloom across the lower hat crown and brim, as seen in the reference.
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.translate(cx, dy + dh * 0.31);
        ctx.scale(1, 0.23);
        const radius = dw * 0.40;
        const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
        glow.addColorStop(0, `rgba(147, 177, 207, ${(0.25 * hazeAmt).toFixed(3)})`);
        glow.addColorStop(0.46, `rgba(104, 136, 166, ${(0.13 * hazeAmt).toFixed(3)})`);
        glow.addColorStop(1, 'rgba(104, 136, 166, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
        ctx.restore();
      }
      if (capture) capture({ id, label, x: cx, y: dy + dh / 2, width: dw, height: dh, visible: true, image: img });
    }
    drawListener(left, leftX, leftTop, 0.82, layers['open-left'], 'open-left', 'Opening Left Bowler');
    drawListener(right, rightX, rightTop, 0.83, layers['open-right'], 'open-right', 'Opening Right Bowler');

    // The nearer left and right silhouettes recede together during the camera
    // pullback. They reveal the smaller grey listener through parallax.
    const sweepLeftTrack = [
      [1.85,-.24,.09,.36], [2.10,-.015,.23,.28], [2.35,.055,.28,.24],
      [2.60,.075,.30,.21], [2.85,.075,.33,.195], [3.10,.06,.34,.183],
      [3.35,.045,.36,.17], [3.60,.02,.38,.16], [4.10,-.065,.39,.15],
      [5.10,-.12,.38,.15], [11.4,-.12,.38,.15]
    ];
    const sweepRightTrack = [
      [1.20,1.42,.19,.68], [1.60,1.09,.23,.62],
      [2.10,.76,.33,.43], [2.60,.56,.39,.26],
      [3.10,.45,.42,.185], [3.60,.38,.43,.16],
      [4.10,.28,.42,.153], [4.60,.10,.40,.15],
      [5.10,.02,.40,.15], [11.4,.02,.40,.15]
    ];
    drawTracked(loadImage(c.tcpSweepLeft || root + 'new-sweep-left.webp'),
      sweepLeftTrack, .39, .065, 3.8, .76, 'sweep-left', 'Left Entrance Bowler');
    drawTracked(loadImage(c.tcpSweepRight || root + 'new-open-right.webp'),
      sweepRightTrack, .57, .02, 3.8, .76, 'sweep-right', 'Right Entrance Bowler');
    // The last bowler is nearer than the grey listener; the board subsequently
    // occludes the group. Scale recedes on entry then increases on the later push.
    drawTracked(loadImage(c.tcpFarRight || root + 'new-observer.webp'),
      farTrack, .35, .012, 2.8, .84, 'far-right-listener', 'Far-right listener');

    // Restore the existing distressed board and its timed couple reveal.
    if (revealOn && sec >= 4.15) {
      drawCoupleRevealCard(ctx, w, h, sec, frameImg, coupleImg, cScale, layers, capture);
    }

    // Subtle grounding vignette
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.28, w * 0.5, h * 0.50, w * 0.88);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(10, 6, 12, 0.44)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);

    // 7. Opening crimson-gold optical film-burn flash (REF 31:51.90: clears cleanly by +0.16s!)
    if (false) {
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
    drawEmbers(ctx, w, h, sec * 0.40, embersAmt * 0.85, capture);
    if (grainAmt > 0.02) {
      const gr = ensureGrain();
      ctx.save();
      ctx.globalAlpha = 0.075 * grainAmt;
      const ox = 0;
      const oy = 0;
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


