(() => {
  const root = '/assets/sideshow-archive-scroll/';
  const DURATION = 7.2;

  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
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

  // Exact 12fps OpenCV phaseCorrelate motion curve from "The Freak Show Billionaire" (31:34.50 -> 31:40.75):
  //   - Far wooden wall pans smoothly RIGHT -> LEFT (1.00x)
  //   - Foreground torn archival prints travel at EXACT measured 1.50x parallax speed!
  //   - Accelerate smoothly into each whip transition, decelerate gracefully to breathe over each exhibit!
  const CAM_T = [0.00, 0.50, 1.05, 1.54, 2.25, 2.85, 3.60, 4.20, 4.78, 5.26, 5.75, 6.45, 7.20];
  const CAM_X = [-0.14, 0.16, 0.60, 0.84, 1.12, 1.58, 1.88, 2.20, 2.54, 2.71, 2.88, 3.26, 3.72];

  // Exact 8fps hand-tracked foreground reach curves (measured from hand_motion_strip.jpg):
  // Hand rises smoothly from bottom-right to push each archival print right -> left,
  // dips cleanly below frame between exhibits, and clears completely for the hero Feejee Mermaid hold!
  const HAND_PASSES = [
    // Pass 1: Bearded Man push (matches curve_grid_bearded.jpg: cx=0.80, topY=0.57 at center hold!)
    {
      t:    [0.52, 0.85, 1.18, 1.54, 1.82, 2.12],
      cx:   [0.92, 0.86, 0.82, 0.79, 0.68, 0.56],
      topY: [1.06, 0.74, 0.60, 0.57, 0.64, 1.08],
      rot:  [0.14, 0.08, 0.02, -0.02, -0.10, -0.18],
      sc:   [0.94, 0.98, 1.02, 1.04, 1.00, 0.96]
    },
    // Pass 2: Conjoined Twins push (matches curve_grid_twins.jpg: cx=0.61, topY=0.65!)
    {
      t:    [2.78, 3.08, 3.35, 3.60, 3.84, 4.06],
      cx:   [0.84, 0.76, 0.68, 0.61, 0.52, 0.44],
      topY: [1.08, 0.76, 0.65, 0.64, 0.72, 1.08],
      rot:  [0.10, 0.04, -0.02, -0.06, -0.12, -0.16],
      sc:   [0.92, 0.96, 1.00, 1.00, 0.96, 0.92]
    },
    // Pass 3: Feejee Mermaid push (matches +3.92s -> +4.30s hand sweep, clears by 4.92s before hero hold!)
    {
      t:    [4.06, 4.26, 4.48, 4.68, 4.86, 5.02],
      cx:   [0.92, 0.84, 0.75, 0.67, 0.60, 0.54],
      topY: [1.08, 0.76, 0.63, 0.68, 0.84, 1.10],
      rot:  [0.12, 0.05, -0.01, -0.08, -0.14, -0.18],
      sc:   [0.92, 0.98, 1.00, 0.96, 0.92, 0.90]
    },
    // Optional Pass 4: only plays if user uploads Photo 4!
    {
      t:    [5.90, 6.20, 6.50, 6.80, 7.12],
      cx:   [0.90, 0.80, 0.70, 0.60, 0.52],
      topY: [1.08, 0.70, 0.61, 0.72, 1.08],
      rot:  [0.10, 0.02, -0.04, -0.10, -0.16],
      sc:   [0.92, 0.98, 1.00, 0.96, 0.92],
      onlyWithP4: true
    }
  ];

  const MOTION_PRESETS = [
    'Sideshow Scroll (R→L)',
    'Smooth Museum Glide',
    'Reverse Scroll (L→R)',
    'Pause on Hero Print'
  ];

  const TEAR_STYLES = [
    'Torn Left Edge (Authentic)',
    'Torn All Sides',
    'Clean Vintage Print'
  ];

  const photo = (key, label) => [key, label, 'image', null, null, ''];
  const range = (key, label, min, max, value, step = 0.05) => [key, label, min, max, step, value];

  const fields = [
    ['sasMotion', 'Scroll motion', MOTION_PRESETS],
    range('sasParallax', '2.5D parallax depth', 0.8, 2.0, 1.50, 0.05),
    range('sasScrollSpeed', 'Scroll pace', 0.5, 1.6, 1.0, 0.05),
    ['sasTearStyle', 'Photo frame edge', TEAR_STYLES],
    range('sasFrameCurve', 'Inward frame curve', 0, 2.0, 1.0, 0.05),
    range('sasTearAmount', 'Tear jaggedness', 0, 1.8, 1.0, 0.05),
    ['sasPaperColor', 'Torn fiber color', '#ece5d6'],
    range('sasShadow', 'Drop shadow depth', 0, 1.4, 0.85, 0.05),
    ['sasHandOn', 'Foreground hand', ['On', 'Off']],
    range('sasHandOpacity', 'Hand opacity', 0, 1, 0.96, 0.02),
    range('sasHandBlur', 'Hand depth blur', 0, 12, 3.4, 0.2),
    range('sasHandScale', 'Hand scale', 0.6, 1.6, 1.0, 0.05),
    range('sasEmbers', 'Floating embers', 0, 1.8, 1.0, 0.05),
    range('sasDust', 'Film crease & grain', 0, 1.6, 0.90, 0.05),
    photo('sasHand', 'Replace hand cutout'),
    photo('sasWoodWall', 'Replace wood backdrop'),
    photo('sasPhoto1', 'Replace photo 1 (Bearded Man)'),
    photo('sasPhoto2', 'Replace photo 2 (Conjoined Twins)'),
    photo('sasPhoto3', 'Replace photo 3 (Feejee Mermaid)'),
    photo('sasPhoto4', 'Add optional photo 4')
  ];

  // Deterministic seeded PRNG for consistent torn paper edges & embers across frames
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
    const rnd = mulberry32(313488);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(rnd() * 255);
      img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v;
      img.data[i + 3] = 28;
    }
    g.putImageData(img, 0, 0);
    grainCanvas = c;
    return c;
  }

  function ready(img) {
    return img && img.complete && img.naturalWidth > 0;
  }

  // Exact inward-bowed pincushion warp helper (matches curve_grid_mermaid.jpg top/bottom inward bow!)
  // Maps normalized card coords (u, v) in [-0.5, 0.5] -> bowed normalized coords (u', v')
  function applyInwardBow(u, v, bowY, bowX) {
    const fx = 1 - Math.pow(u * 2, 2); // 1 at horizontal center, 0 at left/right corners
    const fy = 1 - Math.pow(v * 2, 2); // 1 at vertical center, 0 at top/bottom corners
    // Top edge (v = -0.5) bows DOWN (+bowY); bottom edge (v = +0.5) bows UP (-bowY)
    const vOut = v - Math.sign(v) * (Math.abs(v) * 2) * bowY * fx;
    // Left edge (u = -0.5) bows RIGHT (+bowX); right edge (u = +0.5) bows LEFT (-bowX)
    const uOut = u - Math.sign(u) * (Math.abs(u) * 2) * bowX * fy;
    return [uOut, vOut];
  }

  // Generate a cached organic torn-paper polygon warped cleanly to the inward-bowed pincushion frame!
  const tornCache = {};
  function getTornPoints(seed, style, tearAmt, notchedLeft, frameCurve) {
    const key = `${seed}|${style}|${tearAmt.toFixed(2)}|${notchedLeft ? 1 : 0}|${frameCurve.toFixed(2)}`;
    if (tornCache[key]) return tornCache[key];
    const rnd = mulberry32(seed);
    const amp = tearAmt * 0.012;
    // Measured inward bow from curve_grid_mermaid.jpg (+2.2%h at center vs corners -> bowY=0.030, bowX=0.012)
    const bowY = 0.030 * frameCurve;
    const bowX = 0.012 * frameCurve;
    const pts = [];

    const pushWarped = (u, v) => {
      pts.push(applyInwardBow(u, v, bowY, bowX));
    };

    const jitterSide = (x0, y0, x1, y1, steps, nx, ny, scale) => {
      for (let i = 0; i < steps; i++) {
        const u = i / steps;
        const bx = mix(x0, x1, u);
        const by = mix(y0, y1, u);
        const jag = (rnd() - 0.5) * 2 * amp * scale + Math.sin(u * Math.PI * 7 + seed) * amp * 0.35 * scale;
        pushWarped(bx + nx * jag, by + ny * jag);
      }
    };

    const allTorn = style === 'Torn All Sides';
    const leftTorn = style !== 'Clean Vintage Print';

    // Top edge (left -> right, gently bowed INWARD)
    jitterSide(-0.5, -0.5, 0.5, -0.5, 34, 0, 1, allTorn ? 0.52 : 0.08);
    // Right edge (top -> bottom, gently bowed INWARD)
    jitterSide(0.5, -0.5, 0.5, 0.5, 26, -1, 0, allTorn ? 0.58 : 0.07);
    // Bottom edge (right -> left, gently bowed INWARD)
    jitterSide(0.5, 0.5, -0.5, 0.5, 34, 0, -1, allTorn ? 0.52 : 0.08);
    // Left edge (bottom -> top) — fine high-frequency organic ripped paper fiber edge
    const stepsL = 68;
    for (let i = 0; i < stepsL; i++) {
      const u = i / stepsL;
      const by = mix(0.5, -0.5, u);
      let prof = 0;
      let jag = 0;
      if (leftTorn) {
        if (notchedLeft) {
          const midRip = Math.max(0, 1 - Math.abs(u - 0.72) / 0.16) * 0.028 * tearAmt;
          const upperTaper = Math.pow(Math.max(0, u - 0.76) / 0.24, 1.5) * 0.018 * tearAmt;
          const lowNotch = Math.max(0, 1 - Math.abs(u - 0.28) / 0.14) * 0.010 * tearAmt;
          prof = midRip + upperTaper + lowNotch;
        } else {
          prof = Math.sin(u * Math.PI * 1.45) * 0.011 * tearAmt
               + Math.pow(Math.max(0, u - 0.78) / 0.22, 1.6) * 0.018 * tearAmt;
        }
        jag = (rnd() - 0.5) * 0.0052 * tearAmt
            + Math.sin(u * 29.0 + seed) * 0.0024 * tearAmt
            + Math.cos(u * 61.0 + seed * 1.7) * 0.0014 * tearAmt;
      } else {
        jag = (rnd() - 0.5) * 0.0012;
      }
      pushWarped(-0.5 + prof + jag, by);
    }

    tornCache[key] = pts;
    return pts;
  }

  function tracePoly(ctx, pts, dw, dh, ox = 0, oy = 0, padX = 0, padY = 0) {
    if (!pts.length) return;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const px = pts[i][0] * (dw + padX * 2) + ox;
      const py = pts[i][1] * (dh + padY * 2) + oy;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  // Render photo content with genuine subtle inward vertical pincushion bend (vertical slices!)
  // so the photograph itself bends gracefully inward along the curved frame instead of staying flat!
  function drawCurvedCardImage(ctx, img, dw, dh, frameCurve) {
    const bowY = 0.030 * frameCurve;
    if (Math.abs(bowY) < 0.002) {
      ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
      return;
    }
    const slices = 28;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const srcW = iw / slices;
    const dstW = dw / slices;
    for (let i = 0; i < slices; i++) {
      const u = (i + 0.5) / slices - 0.5;
      const fx = 1 - Math.pow(u * 2, 2);
      const colH = dh * (1 - bowY * 2 * fx);
      ctx.drawImage(
        img,
        i * srcW, 0, srcW + 0.6, ih,
        -dw * 0.5 + i * dstW - 0.4, -colH * 0.5, dstW + 0.9, colH
      );
    }
  }

  // Draw seamless mirror-tiled wooden plank wall scrolling smoothly behind the prints
  function drawWoodWall(ctx, img, w, h, scrollXFrac) {
    if (!ready(img)) {
      ctx.fillStyle = '#24180f';
      ctx.fillRect(0, 0, w, h);
      return;
    }
    const scale = 1.06;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const fit = Math.max(w / iw, h / ih) * scale;
    const dw = iw * fit;
    const dh = ih * fit;
    const dy = (h - dh) * 0.42;

    const period = dw * 2;
    const rawShift = ((scrollXFrac * w) % period + period) % period;
    for (let tx = -2; tx <= 3; tx++) {
      const xBase = tx * dw - rawShift;
      if (xBase + dw < -4 || xBase > w + 4) continue;
      const mirrored = ((tx % 2) + 2) % 2 === 1;
      ctx.save();
      if (mirrored) {
        ctx.translate(xBase + dw, dy);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, dw, dh);
      } else {
        ctx.drawImage(img, xBase, dy, dw, dh);
      }
      ctx.restore();
    }

    const vg = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.16, w * 0.5, h * 0.5, w * 0.78);
    vg.addColorStop(0, 'rgba(255, 200, 128, 0.06)');
    vg.addColorStop(0.65, 'rgba(18, 10, 4, 0.18)');
    vg.addColorStop(1, 'rgba(8, 5, 2, 0.56)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }

  // Draw a single archival inward-curved torn-paper photo print
  function drawTornPrint(ctx, w, h, img, spec, screenCx, camVel, cfg, layerObj, capture) {
    if (!ready(img) || layerObj?.hidden) return;
    const ldx = Number(layerObj?.x || 0) * w;
    const ldy = Number(layerObj?.y || 0) * h;
    const lsc = Number(layerObj?.scale ?? 1);

    const dist = screenCx - 0.50;
    if (dist < -0.98 || dist > 0.98) return;

    const entryRise = Math.max(0, dist) * 0.16;
    const exitDrop = Math.max(0, -dist - 0.18) * 0.06;
    const centerFocus = Math.max(0, 1 - Math.abs(dist) / 0.58);
    const scale = mix(0.94, 1.03, smoother(centerFocus)) * lsc;

    const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    const baseH = h * (spec.hFrac || 0.76);
    const baseW = Math.min(w * 0.84, baseH * aspect);
    const dw = baseW * scale;
    const dh = dw / aspect;

    const cx = w * screenCx + ldx;
    const cy = h * ((spec.yFrac || 0.54) + entryRise + exitDrop) + ldy;

    const baseAng = (spec.tiltDeg || 0) * Math.PI / 180;
    const velTilt = clamp(camVel * 0.014, -0.055, 0.055);
    const angle = baseAng + velTilt;

    const pts = getTornPoints(spec.seed, cfg.tearStyle, cfg.tearAmount, spec.notchedLeft, cfg.frameCurve);
    const fiberRimX = cfg.tearStyle === 'Clean Vintage Print' ? 0 : Math.max(1.8, w * 0.0050 * Math.max(0.35, cfg.tearAmount));
    const fiberRimY = cfg.tearStyle === 'Torn All Sides' ? fiberRimX * 0.82 : Math.max(1.2, w * 0.0022);

    // Subtle directional horizontal whip-blur ghosts at peak velocity
    const blurAmt = Math.min(1, Math.max(0, (Math.abs(camVel) - 0.95) / 1.45));
    if (blurAmt > 0.08) {
      for (let g = -1; g <= 1; g += 2) {
        ctx.save();
        ctx.translate(cx + g * w * 0.014 * blurAmt, cy);
        ctx.rotate(angle);
        ctx.globalAlpha = 0.14 * blurAmt;
        tracePoly(ctx, pts, dw, dh);
        ctx.clip();
        drawCurvedCardImage(ctx, img, dw, dh, cfg.frameCurve);
        ctx.restore();
      }
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    // 1. Deep grounded drop shadow onto wooden table
    if (cfg.shadow > 0.01) {
      ctx.save();
      ctx.shadowColor = `rgba(6, 4, 2, ${(0.78 * clamp(cfg.shadow, 0, 1.3)).toFixed(3)})`;
      ctx.shadowBlur = h * 0.044 * clamp(cfg.shadow, 0.3, 1.3);
      ctx.shadowOffsetX = -w * 0.010;
      ctx.shadowOffsetY = h * 0.024;
      ctx.fillStyle = cfg.paperColor;
      tracePoly(ctx, pts, dw, dh, -fiberRimX * 0.45, 0, fiberRimX, fiberRimY);
      ctx.fill();
      ctx.restore();
    }

    // 2. Exposed cream cellulose torn-paper fiber deckle border following the inward curve!
    if (cfg.tearStyle !== 'Clean Vintage Print') {
      ctx.save();
      ctx.fillStyle = cfg.paperColor;
      tracePoly(ctx, pts, dw, dh, -fiberRimX * 0.42, 0, fiberRimX, fiberRimY);
      ctx.fill();
      const seam = ctx.createLinearGradient(-dw * 0.5 - fiberRimX, 0, -dw * 0.5 + dw * 0.04, 0);
      seam.addColorStop(0, 'rgba(255, 252, 244, 0.32)');
      seam.addColorStop(0.35, 'rgba(40, 32, 22, 0.22)');
      seam.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = seam;
      tracePoly(ctx, pts, dw, dh, -fiberRimX * 0.42, 0, fiberRimX, fiberRimY);
      ctx.fill();
      ctx.restore();
    }

    // 3. Clipped & subtly inward-bent vintage photograph inside curved torn frame
    ctx.save();
    tracePoly(ctx, pts, dw, dh);
    ctx.clip();
    drawCurvedCardImage(ctx, img, dw, dh, cfg.frameCurve);

    const warmGrad = ctx.createLinearGradient(-dw * 0.5, -dh * 0.5, dw * 0.5, dh * 0.5);
    warmGrad.addColorStop(0, 'rgba(255, 232, 192, 0.06)');
    warmGrad.addColorStop(1, 'rgba(18, 12, 6, 0.14)');
    ctx.fillStyle = warmGrad;
    ctx.fillRect(-dw * 0.5, -dh * 0.5, dw, dh);

    // Archival horizontal fold crease following gentle inward curvature
    if (cfg.dust > 0.08) {
      ctx.save();
      ctx.strokeStyle = `rgba(248, 242, 230, ${(0.20 * Math.min(1.2, cfg.dust)).toFixed(3)})`;
      ctx.lineWidth = Math.max(1, h * 0.0022);
      ctx.beginPath();
      ctx.moveTo(-dw * 0.5, dh * 0.02);
      ctx.quadraticCurveTo(0, dh * (0.02 - 0.006 * cfg.frameCurve), dw * 0.5, dh * 0.015);
      ctx.stroke();

      ctx.strokeStyle = `rgba(248, 242, 230, ${(0.11 * Math.min(1.2, cfg.dust)).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(-dw * 0.18, -dh * 0.5);
      ctx.lineTo(-dw * 0.175, dh * 0.5);
      ctx.stroke();
      ctx.restore();
    }

    // Top-edge glossy highlight curving inward smoothly
    if (cfg.frameCurve > 0.02) {
      const bowY = 0.030 * cfg.frameCurve;
      ctx.strokeStyle = 'rgba(255, 248, 232, 0.22)';
      ctx.lineWidth = Math.max(1, h * 0.0022);
      ctx.beginPath();
      ctx.moveTo(-dw * 0.48, -dh * 0.495);
      ctx.quadraticCurveTo(0, -dh * (0.495 - bowY), dw * 0.48, -dh * 0.495);
      ctx.stroke();
    }

    ctx.restore();
    ctx.restore();

    if (capture) {
      capture({
        id: spec.id,
        label: spec.label,
        x: cx,
        y: cy,
        width: dw,
        height: dh,
        rotation: angle,
        visible: true,
        image: img
      });
    }
  }

  // Exact CV-tracked out-of-focus foreground hand sliding archival prints across the desk!
  function drawForegroundHand(ctx, w, h, img, sec, hasP4, cfg, layerObj, capture) {
    if (cfg.handOn === 'Off' || !ready(img) || layerObj?.hidden) return;
    let active = null;
    for (let i = 0; i < HAND_PASSES.length; i++) {
      const p = HAND_PASSES[i];
      if (p.onlyWithP4 && !hasP4) continue;
      if (sec >= p.t[0] && sec <= p.t[p.t.length - 1]) {
        active = p;
        break;
      }
    }
    if (!active) return;

    const ldx = Number(layerObj?.x || 0) * w;
    const ldy = Number(layerObj?.y || 0) * h;
    const lsc = Number(layerObj?.scale ?? 1);

    const cx = w * evalPchip(active.t, active.cx, sec) + ldx;
    const topY = h * evalPchip(active.t, active.topY, sec) + ldy;
    const rot = evalPchip(active.t, active.rot, sec);
    const sc = evalPchip(active.t, active.sc, sec) * cfg.handScale * lsc;

    // Height sized to match curve_grid_bearded.jpg & curve_grid_twins.jpg (~0.62h so wrist stays cleanly offscreen below!)
    const hh = h * 0.62 * sc;
    const hw = hh * (img.naturalWidth / Math.max(1, img.naturalHeight));

    const canFilter = typeof ctx.filter === 'string';
    ctx.save();
    ctx.translate(cx, topY + hh * 0.50);
    ctx.rotate(rot);
    ctx.globalAlpha = clamp(cfg.handOpacity, 0, 1);

    // Grounded soft shadow cast onto the photograph right behind the hand
    ctx.shadowColor = 'rgba(0, 0, 0, 0.54)';
    ctx.shadowBlur = Math.max(8, h * 0.036);
    ctx.shadowOffsetX = w * 0.012;
    ctx.shadowOffsetY = h * 0.012;

    if (canFilter) {
      // Shallow lens depth-of-field blur + cool monochrome tone matching original footage!
      ctx.filter = `blur(${cfg.handBlur.toFixed(1)}px) saturate(0.18) contrast(1.06) brightness(0.96)`;
    }
    ctx.drawImage(img, -hw * 0.5, -hh * 0.5, hw, hh);
    if (canFilter) ctx.filter = 'none';
    ctx.restore();

    if (capture) {
      capture({
        id: 'foreground-hand',
        label: 'Foreground Hand',
        x: cx,
        y: topY + hh * 0.42,
        width: hw * 0.9,
        height: hh * 0.85,
        rotation: rot,
        visible: true,
        image: img
      });
    }
  }

  // Warm museum fire/dust embers drifting upward & slightly leftward across the wood table & prints
  function drawEmbers(ctx, w, h, sec, intensity, capture) {
    if (intensity <= 0.02) return;
    const rnd = mulberry32(9137);
    const count = 28;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < count; i++) {
      const bx = rnd();
      const by = rnd();
      const spX = 0.025 + rnd() * 0.055;
      const spY = 0.045 + rnd() * 0.095;
      const ph = rnd() * Math.PI * 2;
      const fx = ((bx - sec * spX + Math.sin(sec * 1.4 + ph) * 0.018) % 1 + 1) % 1;
      const fy = ((by - sec * spY) % 1 + 1) % 1;
      const rad = (0.0022 + rnd() * 0.0046) * w * (0.75 + 0.35 * Math.min(1.4, intensity));
      const twinkle = 0.45 + 0.55 * Math.sin(sec * (2.6 + (i % 4)) + ph);
      const a = clamp(intensity * (0.28 + 0.46 * twinkle), 0, 0.95);
      const gx = fx * w, gy = fy * h;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, rad);
      if (i % 3 === 0) {
        g.addColorStop(0, `rgba(255, 224, 150, ${a.toFixed(3)})`);
        g.addColorStop(0.4, `rgba(255, 118, 38, ${(a * 0.65).toFixed(3)})`);
      } else {
        g.addColorStop(0, `rgba(255, 146, 56, ${a.toFixed(3)})`);
        g.addColorStop(0.45, `rgba(218, 56, 20, ${(a * 0.52).toFixed(3)})`);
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

  function applyFilmFinish(ctx, w, h, sec, dust) {
    if (dust <= 0.02) return;
    const grain = ensureGrain();
    ctx.save();
    ctx.globalAlpha = 0.095 * clamp(dust, 0, 1.6);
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
    const motion = MOTION_PRESETS.includes(c.sasMotion) ? c.sasMotion : MOTION_PRESETS[0];
    const parallax = clamp(Number(c.sasParallax ?? 1.50), 0.8, 2.0);
    const pace = clamp(Number(c.sasScrollSpeed ?? 1.0), 0.5, 1.6);
    const normT = clamp(time, 0, 1);

    let effT = normT;
    if (motion === 'Reverse Scroll (L→R)') effT = 1 - normT;
    const sec = clamp(effT * DURATION * pace, 0, DURATION * Math.max(1, pace));
    const secClamped = Math.min(DURATION, effT * DURATION);

    const cfg = {
      tearStyle: TEAR_STYLES.includes(c.sasTearStyle) ? c.sasTearStyle : TEAR_STYLES[0],
      frameCurve: clamp(Number(c.sasFrameCurve ?? 1.0), 0, 2.0),
      tearAmount: clamp(Number(c.sasTearAmount ?? 1.0), 0, 1.8),
      paperColor: c.sasPaperColor || '#ece5d6',
      shadow: clamp(Number(c.sasShadow ?? 0.85), 0, 1.4),
      handOn: c.sasHandOn || 'On',
      handOpacity: clamp(Number(c.sasHandOpacity ?? 0.96), 0, 1),
      handBlur: clamp(Number(c.sasHandBlur ?? 3.4), 0, 12),
      handScale: clamp(Number(c.sasHandScale ?? 1.0), 0.6, 1.6),
      embers: clamp(Number(c.sasEmbers ?? 1.0), 0, 1.8),
      dust: clamp(Number(c.sasDust ?? 0.90), 0, 1.6)
    };

    const imgs = {
      wood: loadImage(c.sasWoodWall || root + 'wood-wall.webp'),
      hand: loadImage(c.sasHand || root + 'hand-cutout.webp'),
      p1: loadImage(c.sasPhoto1 || root + 'photo-1.webp'),
      p2: loadImage(c.sasPhoto2 || root + 'photo-2.webp'),
      p3: loadImage(c.sasPhoto3 || root + 'photo-3.webp'),
      p4: c.sasPhoto4 ? loadImage(c.sasPhoto4) : null
    };

    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = c.impactLayers || {};

    let camX, camVel;
    const hasP4 = !!(c.sasPhoto4 && ready(imgs.p4));
    const endX = hasP4 ? 3.72 : 2.86;
    if (motion === 'Smooth Museum Glide') {
      camX = mix(-0.18, endX + 0.16, normT);
      camVel = (endX + 0.34) / DURATION;
    } else if (motion === 'Pause on Hero Print') {
      const p = smoother(clamp(normT / 0.72));
      camX = mix(0.25, 2.78, p) + (normT - 0.72) * 0.04;
      camVel = normT < 0.72 ? 1.1 : 0.08;
    } else {
      camX = evalPchip(CAM_T, CAM_X, secClamped);
      const dtEps = 0.04;
      const cx2 = evalPchip(CAM_T, CAM_X, Math.min(DURATION, secClamped + dtEps));
      camVel = (cx2 - camX) / dtEps;
    }

    // 1. Far wood wall backdrop (true 2.5D parallax: 1/1.50 speed!)
    const wallL = layers['wood-wall'] || {};
    if (!wallL.hidden) {
      drawWoodWall(ctx, imgs.wood, w, h, camX / parallax + Number(wallL.x || 0));
      if (capture) {
        capture({ id: 'wood-wall', label: 'Wooden Table Backdrop', x: w * 0.5, y: h * 0.5, width: w, height: h, visible: true, image: imgs.wood });
      }
    } else {
      ctx.fillStyle = '#120d08';
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Archival inward-bowed torn-edge photo prints
    const cards = [
      { id: 'photo-1', label: 'Archive Photo 1', img: imgs.p1, wx: 0.88, yFrac: 0.545, hFrac: 0.79, tiltDeg:  1.1, seed: 103, notchedLeft: false },
      { id: 'photo-2', label: 'Archive Photo 2', img: imgs.p2, wx: 1.84, yFrac: 0.555, hFrac: 0.77, tiltDeg:  0.8, seed: 241, notchedLeft: false },
      { id: 'photo-3', label: 'Archive Photo 3', img: imgs.p3, wx: 2.78, yFrac: 0.535, hFrac: 0.76, tiltDeg: -1.6, seed: 389, notchedLeft: true  }
    ];
    if (hasP4) {
      cards.push({ id: 'photo-4', label: 'Archive Photo 4', img: imgs.p4, wx: 3.72, yFrac: 0.54, hFrac: 0.76, tiltDeg: 1.0, seed: 521, notchedLeft: true });
    }

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const screenCx = 0.50 + (card.wx - camX);
      drawTornPrint(ctx, w, h, card.img, card, screenCx, camVel, cfg, layers[card.id], capture);
    }

    // 3. Real CV-tracked foreground hand pushing archival prints across the table!
    drawForegroundHand(ctx, w, h, imgs.hand, secClamped, hasP4, cfg, layers['foreground-hand'], capture);

    // 4. Drifting warm orange museum embers + subtle 35mm grain
    drawEmbers(ctx, w, h, sec, cfg.embers, capture);
    applyFilmFinish(ctx, w, h, sec, cfg.dust);
  }

  window.SideshowArchiveScroll = {
    id: 'sideshow-archive-scroll',
    duration: DURATION,
    fields,
    draw
  };
})();
