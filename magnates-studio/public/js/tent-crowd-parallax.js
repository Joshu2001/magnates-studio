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

  // Rising atmospheric smoke plumes behind the archive board (matches billowing haze in Original +5.15s->+10.30s)
  function drawRisingSmoke(ctx, w, h, sec, intensity, capture) {
    if (intensity <= 0.02 || sec < 2.4) return;
    const fadeIn = smoother(span(sec, 2.4, 5.2));
    const rnd = mulberry32(31599);
    ctx.save();
    for (let i = 0; i < 20; i++) {
      const baseX = 0.14 + rnd() * 0.88;
      const baseY = 0.02 + rnd() * 0.55;
      const speed = 0.055 + rnd() * 0.075;
      const driftX = (rnd() - 0.5) * 0.035;
      const ph = rnd() * Math.PI * 2;
      const tProg = ((baseY - (sec - 2.4) * speed) % 0.72 + 0.72) % 0.72 - 0.18;
      const sx = w * (baseX + Math.sin(sec * 0.75 + ph) * 0.028 + driftX * (sec - 2.4));
      const sy = h * tProg;
      const rad = w * (0.09 + rnd() * 0.12) * (0.85 + 0.35 * (1 - clamp(tProg)));
      const edgeA = Math.sin(clamp((tProg + 0.16) / 0.74) * Math.PI);
      const a = clamp(intensity * fadeIn * edgeA * (0.14 + (i % 3) * 0.04), 0, 0.34);
      if (a <= 0.006) continue;
      const sg = ctx.createRadialGradient(sx, sy, rad * 0.08, sx, sy, rad);
      if (i % 2 === 0) {
        sg.addColorStop(0.0, `rgba(218, 214, 200, ${a.toFixed(3)})`);
        sg.addColorStop(0.55, `rgba(154, 152, 142, ${(a * 0.52).toFixed(3)})`);
      } else {
        sg.addColorStop(0.0, `rgba(128, 130, 124, ${a.toFixed(3)})`);
        sg.addColorStop(0.6, `rgba(88, 88, 82, ${(a * 0.45).toFixed(3)})`);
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

    // Full-bleed distressed archival frame — slow, smooth R->L lateral glide (almost zero zoom feel!)
  const CARD_T  = [4.15, 4.60, 5.00, 5.80, 6.20, 6.60, 7.20, 8.40, 9.00, 9.80, 10.40, 11.40];
  const CARD_CX = [1.66, 1.47, 1.27, 1.02, 0.92, 0.85, 0.80, 0.74, 0.67, 0.58, 0.52, 0.465];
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
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = h * 0.055;
    ctx.shadowOffsetX = -w * 0.020;
    ctx.shadowOffsetY = h * 0.020;
    if (ready(frameImg) && !fL.hidden) {
      ctx.filter = 'brightness(1.20) contrast(1.04) saturate(1.04)';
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
      const bgDefocus = 0.75 * h / 480;
      const brightBoost = mix(1.06, 1.18, smoother(span(sec, 1.8, 5.2)));
      if (typeof ctx.filter === 'string') {
        ctx.filter = `blur(${bgDefocus.toFixed(1)}px) brightness(${brightBoost.toFixed(2)}) contrast(1.03) saturate(0.96)`;
      }
      ctx.drawImage(tentImg, dx, dy, dw, dh);
      if (typeof ctx.filter === 'string') ctx.filter = 'none';
      ctx.restore();

      if (capture) {
        capture({ id: 'tent-bg', label: 'Circus Tent Crowd', x: w * 0.5, y: h * 0.5, width: w, height: h, visible: true, image: tentImg });
      }
    }

    // Eased shadow left + sunlit sky wash right + aisle spotlight (smoothly fades as board arrives!)
    const pullP = smoother(span(sec, 1.5, 4.5));
    if (hazeAmt > 0.02) {
      const lv = ctx.createLinearGradient(0, 0, w * 0.62, h * 0.55);
      lv.addColorStop(0, `rgba(18, 14, 28, ${(0.42 * (1 - pullP * 0.78) * hazeAmt).toFixed(3)})`);
      lv.addColorStop(1, 'rgba(26, 20, 32, 0)');
      ctx.fillStyle = lv;
      ctx.fillRect(0, 0, w, h);

      const aisleFade = 1 - smoother(span(sec, 3.6, 5.0));
      if (aisleFade > 0.01) {
        const aisleA = 0.34 * aisleFade * hazeAmt;
        const ag = ctx.createRadialGradient(w * 0.52, h * 0.86, w * 0.02, w * 0.52, h * 0.78, w * 0.32);
        ag.addColorStop(0, `rgba(255, 224, 152, ${aisleA.toFixed(3)})`);
        ag.addColorStop(0.55, `rgba(232, 168, 92, ${(aisleA * 0.45).toFixed(3)})`);
        ag.addColorStop(1, 'rgba(200, 120, 48, 0)');
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = ag; ctx.fillRect(0, 0, w, h); ctx.restore();
      }

      const sg = ctx.createRadialGradient(w * 0.86, h * 0.30, w * 0.04, w * 0.76, h * 0.34, w * 0.68);
      sg.addColorStop(0, `rgba(255, 246, 208, ${(mix(0.46, 0.60, pullP) * hazeAmt).toFixed(3)})`);
      sg.addColorStop(0.5, `rgba(236, 214, 164, ${(mix(0.20, 0.28, pullP) * hazeAmt).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(220, 180, 120, 0)');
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

    // Arrow 4: Billowing cool slate-cream sky smoke bank behind the blue big-top & bunting
    const skySmokeFade = 1 - smoother(span(sec, 6.2, 8.6)) * 0.45;
    drawMistBand(sec, 0.092 * skySmokeFade, 0.18, 0.30, 0.56, 1.04, '214, 212, 198', 31801, 7);
    drawMistBand(sec, 0.070 * skySmokeFade, 0.26, 0.26, 0.66, 1.06, '166, 174, 172', 31819, 6);

    // Arrow 3: Luminous golden backlit mist directly behind the old man / middle aisle
    const midMistFade = smoother(span(sec, 0.6, 2.2)) * (1 - smoother(span(sec, 5.2, 7.2)) * 0.55);
    drawMistBand(sec, 0.092 * midMistFade, 0.62, 0.34, 0.42, 0.84, '238, 224, 186', 31847, 7);

    // Rising billowing smoke plume behind the archive board (+2.4s -> +11.4s)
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
      const crownY = CAM_HORIZON_Y + spec.wy * proj;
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
        blur * h / 480 * blurScale, clamp(spec.bri / silMul, 0.48, 1.32), 0.98, 0.85,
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

    // 1) Farthest crowd silhouette in mid-aisle (wz = 5.20)
    drawPinholeCutout(loadImage(c.tcpRearGrey || root + 'new-distant.webp'),
      { wx: 1.48, wy: -0.351, wz: 5.20, pw: 0.74, hatWidth: 0.29, hatTop: 0.115, tIn: 1.9, tOut: 5.8, fadeIn: 0.55, fadeOut: 0.65, blur: 3.1, bri: 0.92 },
      'rear-grey', 'Grey-haired rear listener');

    // Inter-layer mist behind the opening pair (softly wraps rear-grey's shoulders & blue tent base)
    drawMistBand(sec, 0.046 * (1 - smoother(span(sec, 4.4, 6.2)) * 0.75), 0.70, 0.30, 0.22, 0.92, '222, 208, 176', 31873, 5);

    // 2) Opening paired listeners — unified onto drawByCrown with exact alpha hatWidth/hatTop! (wz = 3.60 / 3.20)
    drawPinholeCutout(loadImage(c.tcpOpenLeft || root + 'elegant-listener-tall-taupe.webp'),
      { wx: -0.36, wy: -0.336, wz: 3.60, pw: 0.455, hatWidth: 0.28, hatTop: 0.005, tIn: 0.0, tOut: 4.35, fadeIn: 0.0, fadeOut: 0.55, blur: 2.8, bri: 0.88 },
      'open-left', 'Opening Left Bowler');
    drawPinholeCutout(loadImage(c.tcpOpenRight || root + 'elegant-listener-navy.webp'),
      { wx: 0.96, wy: -0.297, wz: 3.20, pw: 0.515, hatWidth: 0.37, hatTop: 0.005, tIn: 0.0, tOut: 4.05, fadeIn: 0.0, fadeOut: 0.55, blur: 3.3, bri: 0.86 },
      'open-right', 'Opening Right Bowler');

    // Arrows 1 & 2: Subtle waist/brim-level smoke veil passing BETWEEN standing crowd silhouettes
    drawMistBand(sec, 0.038 * (1 - smoother(span(sec, 4.6, 6.6)) * 0.80), 0.64, 0.32, 0.04, 0.76, '216, 202, 174', 31907, 5);

    // 3) Near left & right sweepers — zero reversal, strict depth ordering (wz = 2.75 / 2.05)
    drawPinholeCutout(loadImage(c.tcpSweepLeft || root + 'new-sweep-left.webp'),
      { wx: -0.72, wy: -0.588, wz: 2.75, pw: 0.66, hatWidth: 0.34, hatTop: 0.065, tIn: 1.25, tOut: 4.75, fadeIn: 0.45, fadeOut: 0.55, blur: 4.2, bri: 0.88 },
      'sweep-left', 'Left Entrance Bowler');
    drawPinholeCutout(loadImage(c.tcpSweepRight || root + 'foreground-bowler-first.png'),
      { wx: 1.32, wy: -0.44, wz: 2.05, pw: 0.98, hatWidth: 0.47, hatTop: 0.19, tIn: 1.05, tOut: 5.20, fadeIn: 0.45, fadeOut: 0.55, blur: 4.5, bri: 0.86 },
      'sweep-right', 'Right Entrance Bowler');

    // Delicate foreground mist separating the hero observer & arriving board from the mid-ground crowd
    drawMistBand(sec, 0.032 * smoother(span(sec, 2.2, 4.2)) * (1 - smoother(span(sec, 6.8, 8.8)) * 0.85), 0.74, 0.28, 0.08, 0.86, '210, 202, 186', 31957, 4);

    // 4) Distressed archive frame (full-bleed smooth glide) + feathered Tom Thumb reveal wipe
    if (revealOn && sec >= 4.15) {
      drawCoupleRevealCard(ctx, w, h, sec, frameImg, coupleImg, cScale, layers, capture);
    }

    // 5) Hero foreground observer passing smoothly in front of arriving board (wz = 1.65, ZERO teleport!)
    drawPinholeCutout(loadImage(c.tcpFarRight || root + 'new-observer.webp'),
      { wx: 2.56, wy: -0.60, wz: 1.65, pw: 0.67, hatWidth: 0.36, hatTop: 0.012, tIn: 2.40, tOut: 8.60, fadeIn: 0.45, fadeOut: 0.60,
        walkVx: -0.37, tWalk0: 2.40, blur: s => mix(3.4, 4.0, smoother(span(s, 4.4, 5.6))), bri: 0.92 },
      'far-right-listener', 'Far-right listener');

    // Subtle grounding vignette
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.28, w * 0.5, h * 0.50, w * 0.88);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(10, 6, 12, 0.40)');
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

    // Floating warm embers + animated per-frame 35mm film grain
    drawEmbers(ctx, w, h, sec * 0.40, embersAmt * 0.85, capture);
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
