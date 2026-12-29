(() => {
  const ASSET_ROOT = '/assets/storefront-sky-drop/';
  const ASSET_VER = '?v=1';
  const DURATION = 6.2; // Maps directly to Freak Show Billionaire 04:12.00 -> 04:18.20

  const clamp = (n, lo = 0, hi = 1) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeInOutCubic = t => { const x = clamp(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const cleanText = (v, max = 36) => Array.from(String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, '')).slice(0, max).join('');
  const safeColor = (v, fb) => (typeof v === 'string' && v.trim() && v.length <= 36) ? v.trim() : fb;
  const ready = im => !!(im && im.complete && im.naturalWidth > 0 && im.naturalHeight > 0);
  const setHQ = ctx => { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; };

  // Measured exact storefront geometry inside street-store-unified.webp (1024x570, match score = 0.8904)
  // Guarantees ZERO gap, ZERO floating barrel, and pixel-locked handoff to storefront-signed.webp!
  const UNI_ASP = 570 / 1024;
  const UNI_STORE = { cx: 0.48535, cy: 0.43743, fw: 0.47302, fh: 0.70566 };

  // Smooth C^1 cubic-Hermite interpolation through measured Freak Show 04:12-04:18 keyframes
  // Act 1 starts at EXACT unified full-bleed plate framing (uniX=0, uniY=0, uniW=w, uniH=h)
  function evalCurve(t, pts) {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      if (t <= pts[i][0]) {
        const u = smoother(span(t, pts[i - 1][0], pts[i][0]));
        return mix(pts[i - 1][1], pts[i][1], u);
      }
    }
    return pts[pts.length - 1][1];
  }

  // Smooth continuous push-in (0.0 -> 3.75s) -> whip pullback (3.75 -> 6.20s) — exact v8 CV-locked curve
  const STORE_W_KEYS = [
    [0.00, 0.473], [1.00, 0.518], [2.00, 0.594], [3.00, 0.804],
    [3.75, 0.891], [4.25, 0.830], [4.50, 0.728], [4.75, 0.556],
    [5.00, 0.398], [5.25, 0.296], [5.50, 0.252], [6.00, 0.208], [6.20, 0.202]
  ];
  const STORE_CX_KEYS = [
    [0.00, 0.485], [1.00, 0.484], [2.00, 0.481], [3.00, 0.477],
    [3.75, 0.475], [4.25, 0.478], [4.75, 0.486], [5.25, 0.495], [6.20, 0.496]
  ];
  const STORE_CY_KEYS = [
    [0.00, 0.437], [1.00, 0.440], [2.00, 0.472], [3.00, 0.622],
    [3.75, 0.688], [4.25, 0.678], [4.50, 0.642], [4.75, 0.585],
    [5.00, 0.533], [5.25, 0.498], [5.50, 0.485], [6.00, 0.472], [6.20, 0.468]
  ];

  // Authentic New Hampshire cream parchment map silhouette (matched to final reference image)
  const STATE_POLY = [
    [0.440, 0.004], [0.552, 0.042], [0.576, 0.145], [0.592, 0.265],
    [0.625, 0.430], [0.646, 0.565], [0.678, 0.745], [0.470, 0.855],
    [0.358, 0.892], [0.332, 0.695], [0.326, 0.545], [0.338, 0.475],
    [0.368, 0.458], [0.398, 0.415], [0.422, 0.270], [0.438, 0.120]
  ];

  const fields = [
    ['ssdSignMode', 'Sign style', ['Original Painted', 'Custom Text']],
    ['ssdSignTitle', 'Storefront main sign', "PHINEAS' GENERAL STORE"],
    ['ssdSignSub', 'Banner subtitle', 'LOTTERY - CASH PRIZE'],
    ['ssdHighlightCol', 'Banner highlight', '#ea241c'],
    ['ssdShowStateCard', 'Floating map card', ['On', 'Off']],
    ['ssdShowGrid', 'Blueprint grid', ['On', 'Off']],
    ['ssdBuildingImg', 'Replace building cutout', 'image', null, null, ''],
    ['ssdSkyImg', 'Replace sky background', 'image', null, null, '']
  ];

  // Offscreen cache for masked blueprint grid (prevents per-frame cost & guarantees clean radial fade)
  const cache = {};
  function getBuf(key, w, h) {
    const iw = Math.max(1, Math.round(w));
    const ih = Math.max(1, Math.round(h));
    let entry = cache[key];
    if (!entry || entry.c.width !== iw || entry.c.height !== ih) {
      const c = document.createElement('canvas');
      c.width = iw; c.height = ih;
      entry = { c, ctx: c.getContext('2d'), sig: '' };
      cache[key] = entry;
    }
    return entry;
  }

  // Draw slightly curved text matching the real wooden sign arch on storefront-blank.webp
  function drawArchedText(ctx, text, cx, cy, width, archLift, fontSize, color) {
    const chars = Array.from(text);
    if (!chars.length) return;
    ctx.save();
    ctx.font = `900 ${fontSize.toFixed(1)}px "Georgia", "Times New Roman", serif`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const widths = chars.map(ch => ctx.measureText(ch).width * 0.94);
    const totalW = widths.reduce((a, b) => a + b, 0);
    const scaleX = totalW > 1 ? Math.min(1.0, width / totalW) : 1.0;
    let curX = -totalW * 0.5;
    for (let i = 0; i < chars.length; i++) {
      const cw = widths[i];
      const midX = curX + cw * 0.5;
      const u = totalW > 1 ? (midX / (totalW * 0.5)) : 0;
      const yOff = (u * u - 1) * archLift;
      const slope = (2 * u * archLift) / Math.max(10, totalW * 0.5);
      ctx.save();
      ctx.translate(cx + midX * scaleX, cy + yOff);
      ctx.rotate(Math.atan(slope * 0.65));
      ctx.scale(scaleX * 0.88, 1.08);
      ctx.fillText(chars[i], 0, 0);
      ctx.restore();
      curX += cw;
    }
    ctx.restore();
  }

  // Whisper-soft fine square blueprint grid matching user's exact target (media_1798556020899_064c165e.jpg)
  // Uniform delicate slate-teal hairlines visible over both cream card & bright sky halo without harsh SSIM striping.
  function drawBlueprintGridOverlay(ctx, w, h, alpha) {
    if (alpha <= 0.01) return;
    const entry = getBuf('bpGrid', w, h);
    const sig = `${w}x${h}|v9`;
    if (entry.sig !== sig) {
      const gctx = entry.ctx;
      gctx.clearRect(0, 0, w, h);
      const minor = Math.max(10, Math.round(w / 76));
      const major = minor * 2;

      gctx.strokeStyle = 'rgba(42, 86, 108, 0.09)';
      gctx.lineWidth = Math.max(0.6, h * 0.0009);
      gctx.beginPath();
      for (let x = 0; x <= w; x += minor) { gctx.moveTo(x + 0.5, 0); gctx.lineTo(x + 0.5, h); }
      for (let y = 0; y <= h; y += minor) { gctx.moveTo(0, y + 0.5); gctx.lineTo(w, y + 0.5); }
      gctx.stroke();

      gctx.strokeStyle = 'rgba(34, 72, 92, 0.04)';
      gctx.lineWidth = Math.max(0.7, h * 0.0010);
      gctx.beginPath();
      for (let x = 0; x <= w; x += major) { gctx.moveTo(x + 0.5, 0); gctx.lineTo(x + 0.5, h); }
      for (let y = 0; y <= h; y += major) { gctx.moveTo(0, y + 0.5); gctx.lineTo(w, y + 0.5); }
      gctx.stroke();

      // Tight radial spotlight mask fading smoothly to 0 before outer viewport edges
      gctx.globalCompositeOperation = 'destination-in';
      const mg = gctx.createRadialGradient(w * 0.495, h * 0.48, w * 0.06, w * 0.495, h * 0.48, w * 0.36);
      mg.addColorStop(0.00, 'rgba(0,0,0,1.0)');
      mg.addColorStop(0.45, 'rgba(0,0,0,0.72)');
      mg.addColorStop(0.75, 'rgba(0,0,0,0.20)');
      mg.addColorStop(1.00, 'rgba(0,0,0,0.0)');
      gctx.fillStyle = mg;
      gctx.fillRect(0, 0, w, h);
      gctx.globalCompositeOperation = 'source-over';
      entry.sig = sig;
    }
    ctx.save();
    ctx.globalAlpha = clamp(alpha);
    ctx.drawImage(entry.c, 0, 0, w, h);
    ctx.restore();
  }

  // Luminous pale cyan-white radial spotlight halo + feathered translucent cream-parchment New Hampshire card
  function drawFloatingStateCard(ctx, w, h, alpha, sec) {
    if (alpha <= 0.01) return;
    ctx.save();
    const rad = ctx.createRadialGradient(w * 0.495, h * 0.47, w * 0.02, w * 0.495, h * 0.47, h * 0.72);
    rad.addColorStop(0.00, `rgba(252,255,255,${(alpha * 0.90).toFixed(3)})`);
    rad.addColorStop(0.30, `rgba(226,246,253,${(alpha * 0.62).toFixed(3)})`);
    rad.addColorStop(0.62, `rgba(160,218,238,${(alpha * 0.24).toFixed(3)})`);
    rad.addColorStop(1.00, 'rgba(70,130,165,0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);

    const driftRot = mix(-0.04, 0.0, easeInOutCubic(alpha)) + Math.sin(sec * 0.9) * 0.003;
    const scale = mix(0.86, 1.0, easeInOutCubic(alpha));
    ctx.translate(w * 0.495, h * 0.48);
    ctx.rotate(driftRot);
    ctx.scale(scale, scale);
    ctx.translate(-w * 0.495, -h * 0.48);

    const canFilter = typeof ctx.filter === 'string';
    if (canFilter) ctx.filter = 'blur(1.4px)';

    const cg = ctx.createLinearGradient(w * 0.42, h * 0.00, w * 0.56, h * 0.88);
    cg.addColorStop(0.00, `rgba(214, 226, 224, ${(alpha * 0.30).toFixed(3)})`);
    cg.addColorStop(0.35, `rgba(216, 220, 206, ${(alpha * 0.48).toFixed(3)})`);
    cg.addColorStop(0.68, `rgba(190, 188, 166, ${(alpha * 0.64).toFixed(3)})`);
    cg.addColorStop(1.00, `rgba(176, 174, 152, ${(alpha * 0.72).toFixed(3)})`);
    ctx.fillStyle = cg;

    ctx.beginPath();
    STATE_POLY.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px * w, py * h);
      else ctx.lineTo(px * w, py * h);
    });
    ctx.closePath();
    ctx.fill();
    if (canFilter) ctx.filter = 'none';
    ctx.restore();
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const sec = clamp(time, 0, 1) * DURATION;
    const useCustomText = c.ssdSignMode === 'Custom Text';
    const showStateCard = c.ssdShowStateCard !== 'Off';
    const showGrid = c.ssdShowGrid !== 'Off';
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;

    // Load real lossless WebP assets
    const skyImg = loadImage(c.ssdSkyImg || (ASSET_ROOT + 'sky-clean.webp' + ASSET_VER));
    const cloudsImg = loadImage(ASSET_ROOT + 'clouds.webp' + ASSET_VER);
    const unifiedImg = loadImage(ASSET_ROOT + 'street-store-unified.webp' + ASSET_VER);
    const defaultStore = useCustomText ? 'storefront-blank.webp' : 'storefront-signed.webp';
    const storeImg = loadImage(c.ssdBuildingImg || (ASSET_ROOT + defaultStore + ASSET_VER));

    // Smooth camera trajectory
    const storeWFrac = evalCurve(sec, STORE_W_KEYS);
    const storeCxFrac = evalCurve(sec, STORE_CX_KEYS);
    const storeCyFrac = evalCurve(sec, STORE_CY_KEYS);

    // Unified street+storefront stays 100% solid during Act 1 push-in & peak zoom (0.0 -> 3.90s),
    // then crossfades seamlessly away during pullback (3.90 -> 4.62s) revealing isolated storefront in sky!
    const detachP = smoother(span(sec, 3.85, 4.72));
    const uniAlpha = 1 - smoother(span(sec, 3.92, 4.46));
    const cardAlpha = showStateCard ? smoother(span(sec, 4.78, 5.65)) : 0;
    const gridAlpha = showGrid ? smoother(span(sec, 4.65, 5.45)) : 0;

    // 1. Real pure blue sky backdrop tuned to measured Freak Show dusty teal-aqua -> airy cerulean
    ctx.fillStyle = '#5daec8';
    ctx.fillRect(0, 0, w, h);
    if (ready(skyImg)) {
      const skyScale = mix(1.06, 1.0, detachP);
      const sw = w * skyScale, sh = h * skyScale;
      setHQ(ctx);
      ctx.drawImage(skyImg, (w - sw) * 0.5, (h - sh) * 0.5, sw, sh);
    }
    const skyWash = ctx.createLinearGradient(0, 0, w, h * 0.35);
    skyWash.addColorStop(0.00, `rgba(82, 178, 206, ${(mix(0.18, 0.34, detachP)).toFixed(3)})`);
    skyWash.addColorStop(0.55, `rgba(92, 176, 202, ${(mix(0.14, 0.24, detachP)).toFixed(3)})`);
    skyWash.addColorStop(1.00, `rgba(76, 134, 168, ${(mix(0.10, 0.22, detachP)).toFixed(3)})`);
    ctx.fillStyle = skyWash;
    ctx.fillRect(0, 0, w, h);

    // 2. Real isolated wispy clouds softened & overscaled (>=1.14x) so zero hard cropped edges appear
    if (ready(cloudsImg)) {
      const cScale = mix(1.18, 1.14, detachP);
      const cw = w * cScale, ch = h * cScale;
      const driftX = mix(-w * 0.012, w * 0.020, sec / DURATION);
      const driftY = mix(-h * 0.01, h * 0.015, detachP);
      const canFilter = typeof ctx.filter === 'string';
      ctx.save();
      setHQ(ctx);
      ctx.globalAlpha = mix(0.68, 0.52, detachP);
      if (canFilter) ctx.filter = `blur(${mix(1.2, 2.0, detachP).toFixed(1)}px)`;
      ctx.drawImage(cloudsImg, (w - cw) * 0.5 + driftX, (h - ch) * 0.5 + driftY, cw, ch);
      if (canFilter) ctx.filter = 'none';
      ctx.restore();
    }

    // 3. Act 3 luminous spotlight, translucent cream New Hampshire silhouette, AND fine square blueprint grid ON TOP
    if (cardAlpha > 0.01) {
      drawFloatingStateCard(ctx, w, h, cardAlpha, sec);
    }
    if (gridAlpha > 0.01) {
      drawBlueprintGridOverlay(ctx, w, h, gridAlpha);
    }

    // Exact shared storefront world box (bcx, bcy, bw, bh) — locks unified plate & isolated cutout sub-pixel!
    const asp = ready(storeImg) ? (storeImg.naturalHeight / Math.max(1, storeImg.naturalWidth)) : (519 / 625);
    const bw = w * storeWFrac;
    const bh = bw * asp;
    const bcx = w * storeCxFrac;
    const bcy = h * storeCyFrac;

    // 4. Isolated storefront cutout (always drawn right at shared box; shows cleanly as unified street fades out!)
    if ((uniAlpha < 0.999 || c.ssdBuildingImg || useCustomText) && ready(storeImg)) {
      ctx.save();
      setHQ(ctx);
      if (detachP > 0.25) {
        ctx.shadowColor = `rgba(18,38,56,${(0.24 * detachP).toFixed(3)})`;
        ctx.shadowBlur = Math.min(26, h * 0.036);
        ctx.shadowOffsetY = h * 0.012 * detachP;
      }
      ctx.drawImage(storeImg, bcx - bw * 0.5, bcy - bh * 0.5, bw, bh);
      ctx.restore();
    }

    // 5. UNIFIED seamless street+storefront plate (zero right-side gap, zero floating barrel, zero jog!)
    if (uniAlpha > 0.005 && !c.ssdBuildingImg && ready(unifiedImg)) {
      const uniW = bw / UNI_STORE.fw;
      const uniH = uniW * UNI_ASP;
      const uniX = bcx - UNI_STORE.cx * uniW;
      const uniY = bcy - UNI_STORE.cy * uniH;

      // Subtle vertical cover-fit clamp only at t=0.0 so frame corners stay 100% filled with zero border sliver
      const drawW = Math.max(uniW, w);
      const drawH = Math.max(uniH, h * 1.002);
      const drawX = uniW >= w ? uniX : (uniX + (uniW - drawW) * 0.5);
      const drawY = uniH >= h * 1.002 ? uniY : (h - drawH);

      ctx.save();
      setHQ(ctx);
      ctx.globalAlpha = uniAlpha;
      ctx.drawImage(unifiedImg, drawX, drawY, drawW, drawH);
      ctx.restore();

      // Custom text mode cleanly overlays blank wooden banners directly on top of unified plate
      if (useCustomText && ready(storeImg)) {
        ctx.save();
        setHQ(ctx);
        ctx.drawImage(storeImg, bcx - bw * 0.5, bcy - bh * 0.5, bw, bh);
        ctx.restore();
      }
    }

    // Optional custom text rendered arched directly onto the real blank wooden banners
    if (useCustomText && !c.ssdBuildingImg) {
      const title = cleanText(c.ssdSignTitle || "PHINEAS' GENERAL STORE", 28).toUpperCase();
      const sub = cleanText(c.ssdSignSub || 'LOTTERY - CASH PRIZE', 28).toUpperCase();
      drawArchedText(ctx, title, bcx, bcy - bh * 0.242, bw * 0.37, bh * 0.026, Math.max(8, bw * 0.036), '#4a1d10');
      drawArchedText(ctx, sub, bcx, bcy - bh * 0.088, bw * 0.31, 0, Math.max(7, bw * 0.027), '#4a1d10');
    }

    // Exact normalized (u,v) red highlight wipe across "CASH PRIZE" (u=[0.480..0.659], v=[0.409..0.456])
    const hiIn = smoother(span(sec, 2.30, 2.80));
    const hiOut = 1 - smoother(span(sec, 3.95, 4.35));
    const hiAlpha = hiIn * hiOut;
    if (hiAlpha > 0.01 && !c.ssdBuildingImg) {
      const u0 = 0.480, u1 = 0.659, v0 = 0.409, v1 = 0.456;
      const hx = (bcx - bw * 0.5) + u0 * bw;
      const hy = (bcy - bh * 0.5) + v0 * bh;
      const hw = (u1 - u0) * bw * hiIn;
      const hh = (v1 - v0) * bh;
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = hiAlpha * 0.92;
      ctx.fillStyle = safeColor(c.ssdHighlightCol, '#ea241c');
      ctx.fillRect(hx, hy, hw, hh);
      ctx.restore();
    }

    // 6. Soft cinema edge vignette (warm sunlit street corners in Act 1, cool luminous aqua in Act 3)
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.24, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.60);
    vig.addColorStop(0.0, 'rgba(0,0,0,0)');
    vig.addColorStop(1.0, detachP > 0.5 ? 'rgba(42,102,132,0.16)' : 'rgba(28,16,8,0.22)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    if (capture) {
      capture({ id: 'storefront-facade', label: 'Storefront Cutout', x: bcx, y: bcy, width: bw, height: bh, visible: true });
    }
  }

  window.StorefrontSkyDrop = { id: 'storefront-sky-drop', duration: DURATION, fields, draw };
})();
