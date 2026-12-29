(() => {
  const ASSET_ROOT = '/assets/framed-dollar-carousel/';
  const ASSET_VER = '?v=1';
  const DURATION = 6.5;

  const clamp = (n, lo = 0, hi = 1) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeInCubic = t => { const x = clamp(t); return x * x * x; };
  const easeInOutCubic = t => { const x = clamp(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const easeOutBack = (t, c1 = 1.35) => {
    const x = clamp(t);
    return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };
  const cleanText = (v, max = 16) => Array.from(String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, '')).slice(0, max).join('');
  const safeColor = (v, fb) => (typeof v === 'string' && v.trim() && v.length <= 36) ? v.trim() : fb;
  const ready = im => !!(im && im.complete && im.naturalWidth > 0 && im.naturalHeight > 0);
  const setHQ = ctx => { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; };

  // Measured frame.webp inner opening (332x390 lossless RGBA)
  const FRAME_OPENING = { x0: 0.235, x1: 0.783, y0: 0.192, y1: 0.787 };
  // Measured FFT ray pairs from Freak Show Billionaire 30:10.00 (K=33, peak 60,705 vs 2,806)
  const RAY_PAIRS = 33;

  const fields = [
    ['fdcSymbol', 'Plaque symbol', '$'],
    ['fdcBigTotal', 'Final slam counter', '$90,000'],
    ['fdcRayA', 'Sunburst ray A', '#b54c1b'],
    ['fdcRayB', 'Sunburst ray B', '#c98143'],
    ['fdcTotalColor', 'Counter fill color', '#f7df1e'],
    ['fdcBannerColor', 'Banner trim color', '#b9181b'],
    ['fdcShowBorder', 'Carnival border', ['On', 'Off']],
    ['fdcFrameImg', 'Replace wooden frame', 'image', null, null, ''],
    ['fdcHandImg', 'Replace hand cutout', 'image', null, null, ''],
    ['fdcBillImg', 'Replace held banknote', 'image', null, null, '']
  ];

  // Offscreen canvas cache (reused across frames, resized only when dims change)
  const cache = {};
  function getBuf(key, w, h) {
    const iw = Math.max(1, Math.round(w));
    const ih = Math.max(1, Math.round(h));
    let entry = cache[key];
    if (!entry || entry.c.width !== iw || entry.c.height !== ih) {
      const c = document.createElement('canvas');
      c.width = iw;
      c.height = ih;
      entry = { c, ctx: c.getContext('2d'), sig: '' };
      cache[key] = entry;
    }
    return entry;
  }

  // Color helpers for deriving dark shadow / bright highlight from user fdcTotalColor
  function parseHex(hex, fb = [247, 223, 30]) {
    if (typeof hex !== 'string') return fb;
    const m = hex.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!m) return fb;
    const s = m[1].length === 3 ? m[1].split('').map(ch => ch + ch).join('') : m[1];
    return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
  }
  const rgbStr = (r, g, b, a = 1) => a >= 1
    ? `rgb(${Math.round(clamp(r, 0, 255))},${Math.round(clamp(g, 0, 255))},${Math.round(clamp(b, 0, 255))})`
    : `rgba(${Math.round(clamp(r, 0, 255))},${Math.round(clamp(g, 0, 255))},${Math.round(clamp(b, 0, 255))},${clamp(a, 0, 1).toFixed(3)})`;

  // Pre-rendered subtle vintage paper grain tile
  function ensureGrainTile() {
    const sz = 160;
    const g = getBuf('grain', sz, sz);
    if (g.sig === 'ready') return g.c;
    const img = g.ctx.createImageData(sz, sz);
    const d = img.data;
    let seed = 133791;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < d.length; i += 4) {
      const v = rand() > 0.5 ? 245 : 22;
      d[i] = v; d[i + 1] = v * 0.96; d[i + 2] = v * 0.88;
      d[i + 3] = Math.round(rand() * 20);
    }
    g.ctx.putImageData(img, 0, 0);
    g.sig = 'ready';
    return g.c;
  }

  // Tall ultra-condensed "$" glyph matching the exact Freak Show typography
  function drawTallDollar(ctx, cx, cy, gh, color) {
    ctx.save();
    ctx.translate(cx, cy);
    const sw = gh * 0.105; // vertical stem thickness
    const hw = gh * 0.125; // outer loop half-width (total ~0.25*gh, tall & narrow)
    const topY = -gh * 0.36;
    const botY = gh * 0.36;
    const barHalf = gh * 0.455;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';

    // Vertical stem bar (drawn behind/through loops)
    const barW = Math.max(2.5, gh * 0.056);
    ctx.fillRect(-barW * 0.5, -barHalf, barW, barHalf * 2);

    // Tall pill-shaped "S" spine with authentic bold condensed proportions
    ctx.lineWidth = gh * 0.118;
    ctx.beginPath();
    ctx.moveTo(hw * 0.90, topY + hw * 1.18);
    ctx.lineTo(hw * 0.90, topY + hw * 0.72);
    ctx.arc(0, topY + hw * 0.72, hw * 0.90, 0, Math.PI, true);
    ctx.lineTo(-hw * 0.90, -gh * 0.045);
    ctx.bezierCurveTo(-hw * 0.90, gh * 0.06, hw * 0.90, -gh * 0.035, hw * 0.90, gh * 0.08);
    ctx.lineTo(hw * 0.90, botY - hw * 0.72);
    ctx.arc(0, botY - hw * 0.72, hw * 0.90, 0, Math.PI, false);
    ctx.lineTo(-hw * 0.90, botY - hw * 1.18);
    ctx.stroke();

    ctx.restore();
  }

  // Pre-rendered scratch canvas for uniform single-tone tall "$" glyph (avoids double-multiply overlap)
  function drawTallDollarUniform(targetCtx, cx, cy, gh, color) {
    const gw = Math.ceil(gh * 0.48);
    const ghh = Math.ceil(gh * 1.06);
    const sb = getBuf('glyphScratch', gw, ghh);
    sb.ctx.clearRect(0, 0, gw, ghh);
    drawTallDollar(sb.ctx, gw * 0.5, ghh * 0.5, gh, color);
    targetCtx.drawImage(sb.c, cx - gw * 0.5, cy - ghh * 0.5);
  }

  // Pre-bake a framed plaque offscreen canvas (real frame.webp + recessed multiplied symbol)
  function getPlaqueCanvas(frameImg, sym, targetH) {
    const ih = Math.max(120, Math.round(clamp(targetH, 120, 680)));
    const asp = ready(frameImg) ? (frameImg.naturalWidth / Math.max(1, frameImg.naturalHeight)) : (332 / 390);
    const iw = Math.round(ih * asp);
    const sig = `${ready(frameImg) ? frameImg.src : 'proc'}|${sym}|${iw}x${ih}`;
    const entry = getBuf('plaque', iw, ih);
    if (entry.sig === sig) return entry.c;

    const pctx = entry.ctx;
    pctx.clearRect(0, 0, iw, ih);
    setHQ(pctx);

    if (ready(frameImg)) {
      pctx.drawImage(frameImg, 0, 0, iw, ih);
    } else {
      // Clean fallback while image loads
      pctx.fillStyle = '#3c291b'; pctx.fillRect(0, 0, iw, ih);
      pctx.strokeStyle = '#9e7c4d'; pctx.lineWidth = Math.max(3, iw * 0.05);
      pctx.strokeRect(iw * 0.08, ih * 0.08, iw * 0.84, ih * 0.84);
      pctx.fillStyle = '#eef1ea';
      pctx.fillRect(
        iw * FRAME_OPENING.x0, ih * FRAME_OPENING.y0,
        iw * (FRAME_OPENING.x1 - FRAME_OPENING.x0),
        ih * (FRAME_OPENING.y1 - FRAME_OPENING.y0)
      );
    }

    // Center symbol cleanly inside measured inner opening using multiply so natural bevel shadows stay intact
    const cx = iw * (FRAME_OPENING.x0 + FRAME_OPENING.x1) * 0.5;
    const cy = ih * (FRAME_OPENING.y0 + FRAME_OPENING.y1) * 0.5;
    const openW = iw * (FRAME_OPENING.x1 - FRAME_OPENING.x0);
    const openH = ih * (FRAME_OPENING.y1 - FRAME_OPENING.y0);

    pctx.save();
    pctx.beginPath();
    pctx.rect(iw * FRAME_OPENING.x0, ih * FRAME_OPENING.y0, openW, openH);
    pctx.clip();
    pctx.globalCompositeOperation = 'multiply';
    if (sym === '$') {
      drawTallDollarUniform(pctx, cx, cy, openH * 0.83, '#20211f');
    } else {
      const len = Math.max(1, Array.from(sym).length);
      const fs = Math.min(openH * 0.66, (openW * 0.88) / Math.max(0.55, len * 0.52));
      pctx.fillStyle = '#212220';
      pctx.font = `900 ${fs.toFixed(1)}px "Impact", "Arial Narrow", "Arial Black", sans-serif`;
      pctx.textAlign = 'center';
      pctx.textBaseline = 'middle';
      pctx.save();
      pctx.translate(cx, cy + fs * 0.03);
      pctx.scale(len <= 2 ? 0.66 : 0.84, 1.0);
      pctx.fillText(sym, 0, 0);
      pctx.restore();
    }
    pctx.restore();

    entry.sig = sig;
    return entry.c;
  }

  // Render a frame with subtle 3D perspective keystone (outer edge taller than inner edge)
  function drawPerspectiveFrame(ctx, srcCanvas, cx, cy, fw, fh, tiltAmount, shadowAlpha = 0.52) {
    // tiltAmount > 0 => left edge taller (left wing frame facing slightly right toward viewer)
    // tiltAmount < 0 => right edge taller (right wing frame facing slightly left toward viewer)
    ctx.save();
    setHQ(ctx);

    const k = clamp(Math.abs(tiltAmount), 0, 0.25);
    if (k < 0.004) {
      ctx.shadowColor = `rgba(0,0,0,${shadowAlpha.toFixed(3)})`;
      ctx.shadowBlur = Math.min(34, fh * 0.065);
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = fh * 0.025;
      ctx.drawImage(srcCanvas, cx - fw * 0.5, cy - fh * 0.5, fw, fh);
      ctx.restore();
      return;
    }

    // Soft cast shadow quad matching the trapezoid
    const xL = cx - fw * 0.5;
    const xR = cx + fw * 0.5;
    const hL = fh * (tiltAmount > 0 ? 1 + k * 0.42 : 1 - k * 0.42);
    const hR = fh * (tiltAmount < 0 ? 1 + k * 0.42 : 1 - k * 0.42);
    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${(shadowAlpha * 0.72).toFixed(3)})`;
    ctx.shadowColor = `rgba(0,0,0,${(shadowAlpha * 0.85).toFixed(3)})`;
    ctx.shadowBlur = Math.min(30, fh * 0.06);
    ctx.shadowOffsetX = tiltAmount * -fh * 0.05;
    ctx.shadowOffsetY = fh * 0.025;
    ctx.beginPath();
    ctx.moveTo(xL + fw * 0.02, cy - hL * 0.48);
    ctx.lineTo(xR - fw * 0.02, cy - hR * 0.48);
    ctx.lineTo(xR - fw * 0.02, cy + hR * 0.48);
    ctx.lineTo(xL + fw * 0.02, cy + hL * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Vertical strip perspective warp with 0.8px overlap to eliminate hairline seams
    const strips = Math.max(24, Math.min(56, Math.round(fw / 7)));
    const sw = srcCanvas.width / strips;
    const dw = fw / strips;
    for (let i = 0; i < strips; i++) {
      const u = i / (strips - 1);
      // Perspective-corrected sampling bias for natural foreshortening
      const uMid = (i + 0.5) / strips;
      const shCur = mix(hL, hR, uMid);
      const dx = xL + i * dw;
      const dy = cy - shCur * 0.5;
      const sx = i * sw;
      ctx.drawImage(
        srcCanvas,
        sx, 0, Math.min(srcCanvas.width - sx, sw + 0.6), srcCanvas.height,
        dx - 0.35, dy, dw + 0.9, shCur
      );
    }

    // Subtle directional rim shading on angled plane (brighter toward center light)
    const shade = ctx.createLinearGradient(xL, 0, xR, 0);
    if (tiltAmount > 0) {
      shade.addColorStop(0, `rgba(0,0,0,${(k * 0.45).toFixed(3)})`);
      shade.addColorStop(0.5, 'rgba(0,0,0,0)');
      shade.addColorStop(1, `rgba(255,235,190,${(k * 0.14).toFixed(3)})`);
    } else {
      shade.addColorStop(0, `rgba(255,235,190,${(k * 0.14).toFixed(3)})`);
      shade.addColorStop(0.5, 'rgba(0,0,0,0)');
      shade.addColorStop(1, `rgba(0,0,0,${(k * 0.45).toFixed(3)})`);
    }
    ctx.beginPath();
    ctx.moveTo(xL, cy - hL * 0.5);
    ctx.lineTo(xR, cy - hR * 0.5);
    ctx.lineTo(xR, cy + hR * 0.5);
    ctx.lineTo(xL, cy + hL * 0.5);
    ctx.closePath();
    ctx.fillStyle = shade;
    ctx.fill();

    ctx.restore();
  }

  // Layered vintage circus proscenium border (matching Freak Show 30:12.50 - organic scalloped arches, zero boxy corners)
  function getCarnivalBorderCanvas(w, h, trimHex) {
    const sig = `${w}x${h}|${trimHex}`;
    const entry = getBuf('border', w, h);
    if (entry.sig === sig) return entry.c;
    const bctx = entry.ctx;
    bctx.clearRect(0, 0, w, h);

    const [tr, tg, tb] = parseHex(trimHex, [185, 24, 27]);
    const trimDeep = rgbStr(tr * 0.58, tg * 0.45, tb * 0.48);
    const trimMid = rgbStr(tr, tg, tb);
    const trimBright = rgbStr(tr * 1.14 + 14, tg * 1.05 + 8, tb * 1.05 + 8);

    // Smooth wavy inner ribbon profile lining the sunburst stage opening
    const ribbonY = (x, isTop) => {
      const u = x / w;
      const arch = Math.sin(u * Math.PI) * h * 0.042;
      const wave =
        Math.sin(u * Math.PI * 5.6 + (isTop ? 0.4 : 1.5)) * h * 0.011 +
        Math.sin(u * Math.PI * 10.4 + (isTop ? 2.1 : 0.7)) * h * 0.004;
      const y = h * (isTop ? 0.128 : 0.124) - arch + wave;
      return isTop ? y : h - y;
    };

    // Smooth flowing cream/gold scalloped marquee plaque contour (flush to top/bottom edge, rounded ears at sides)
    const buildScallopPath = (ctx2, isTop, insetY = 0, insetX = 0) => {
      const edgeY = isTop ? -4 : h + 4;
      const xL = w * 0.072 + insetX;
      const xR = w * 0.928 - insetX;
      const s = isTop ? 1 : -1;
      const yBase = (f) => isTop ? (f * h + insetY) : (h - f * h - insetY);

      ctx2.beginPath();
      ctx2.moveTo(xL, edgeY);
      // Left rounded outer scallop ear descending smoothly into lower wave
      ctx2.bezierCurveTo(xL - w * 0.012, yBase(0.055), xL + w * 0.018, yBase(0.085), xL + w * 0.058, yBase(0.082));
      // Smooth curved swoop into left-mid dip
      ctx2.bezierCurveTo(xL + w * 0.115, yBase(0.078), w * 0.21, yBase(0.052), w * 0.255, yBase(0.048));
      // Smooth wide center vintage marquee dip -> peak -> dip
      ctx2.bezierCurveTo(w * 0.31, yBase(0.044), w * 0.36, yBase(0.068), w * 0.415, yBase(0.060));
      ctx2.bezierCurveTo(w * 0.455, yBase(0.054), w * 0.478, yBase(0.070), w * 0.500, yBase(0.070));
      ctx2.bezierCurveTo(w * 0.522, yBase(0.070), w * 0.545, yBase(0.054), w * 0.585, yBase(0.060));
      ctx2.bezierCurveTo(w * 0.64, yBase(0.068), w * 0.69, yBase(0.044), w * 0.745, yBase(0.048));
      ctx2.bezierCurveTo(w * 0.79, yBase(0.052), xR - w * 0.115, yBase(0.078), xR - w * 0.058, yBase(0.082));
      ctx2.bezierCurveTo(xR - w * 0.018, yBase(0.085), xR + w * 0.012, yBase(0.055), xR, edgeY);
      ctx2.closePath();
    };

    const steps = 160;
    const drawEdge = (isTop) => {
      // 1. Full-width draped velvet crimson backing with soft drop shadow onto stage
      bctx.save();
      bctx.shadowColor = 'rgba(0,0,0,0.44)';
      bctx.shadowBlur = Math.max(10, h * 0.024);
      bctx.shadowOffsetY = isTop ? h * 0.012 : -h * 0.012;
      bctx.beginPath();
      bctx.moveTo(0, isTop ? 0 : h);
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * w;
        bctx.lineTo(x, ribbonY(x, isTop));
      }
      bctx.lineTo(w, isTop ? 0 : h);
      bctx.closePath();
      const rg = bctx.createLinearGradient(0, isTop ? 0 : h, 0, isTop ? h * 0.16 : h * 0.84);
      rg.addColorStop(0, trimDeep);
      rg.addColorStop(0.50, trimMid);
      rg.addColorStop(0.85, trimBright);
      rg.addColorStop(1, trimMid);
      bctx.fillStyle = rg;
      bctx.fill();
      bctx.restore();

      // 2. Crisp dark-red outer scallop backing cream area (flush top/bottom, organic rounded sides)
      bctx.save();
      bctx.beginPath();
      const xL0 = w * 0.048, xR0 = w * 0.952;
      const edgeY = isTop ? -2 : h + 2;
      bctx.moveTo(xL0, edgeY);
      bctx.quadraticCurveTo(w * 0.095, ribbonY(w * 0.10, isTop) - (isTop ? h * 0.012 : -h * 0.012), w * 0.15, ribbonY(w * 0.15, isTop) - (isTop ? h * 0.018 : -h * 0.018));
      for (let i = 0; i <= 80; i++) {
        const x = mix(w * 0.15, w * 0.85, i / 80);
        const y = ribbonY(x, isTop) - (isTop ? h * 0.020 : -h * 0.020);
        bctx.lineTo(x, y);
      }
      bctx.quadraticCurveTo(w * 0.905, ribbonY(w * 0.90, isTop) - (isTop ? h * 0.012 : -h * 0.012), xR0, edgeY);
      bctx.closePath();
      const cg = bctx.createLinearGradient(0, isTop ? 0 : h, 0, isTop ? h * 0.12 : h * 0.88);
      cg.addColorStop(0, '#eee8d6');
      cg.addColorStop(0.65, '#f6f2e6');
      cg.addColorStop(1, '#dfd6bf');
      bctx.fillStyle = cg;
      bctx.fill();
      bctx.restore();

      // 3. Organic golden-yellow marquee scalloped contour (no boxy walls, soft inner shadow!)
      bctx.save();
      buildScallopPath(bctx, isTop, -h * 0.008, 0);
      bctx.shadowColor = 'rgba(0,0,0,0.22)';
      bctx.shadowBlur = Math.max(4, h * 0.010);
      bctx.strokeStyle = '#9c7812';
      bctx.lineWidth = Math.max(3, h * 0.017);
      bctx.lineJoin = 'round';
      bctx.stroke();
      bctx.strokeStyle = '#efd232';
      bctx.lineWidth = Math.max(2, h * 0.010);
      bctx.stroke();
      bctx.restore();

      // 4. Subtle inner glossy highlight on the wavy red ribbon lip
      bctx.save();
      bctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * w;
        const y = ribbonY(x, isTop) - (isTop ? h * 0.004 : -h * 0.004);
        if (i === 0) bctx.moveTo(x, y);
        else bctx.lineTo(x, y);
      }
      bctx.strokeStyle = rgbStr(tr * 1.2 + 22, tg * 1.05 + 14, tb * 1.05 + 14, 0.55);
      bctx.lineWidth = Math.max(1.5, h * 0.004);
      bctx.stroke();
      bctx.restore();
    };

    drawEdge(true);
    drawEdge(false);

    // Subtle vintage grain across border only
    const grain = ensureGrainTile();
    const pat = bctx.createPattern(grain, 'repeat');
    if (pat) {
      bctx.save();
      bctx.globalCompositeOperation = 'source-atop';
      bctx.globalAlpha = 0.38;
      bctx.fillStyle = pat;
      bctx.fillRect(0, 0, w, h);
      bctx.restore();
    }

    entry.sig = sig;
    return entry.c;
  }

  // Render giant edge-to-edge glossy 3D "$90,000" matching Freak Show 30:16.50
  function getGiantTotalCanvas(w, h, text, totalColorHex) {
    const sig = `${w}x${h}|${text}|${totalColorHex}`;
    const entry = getBuf('total3d', w, h);
    if (entry.sig === sig) return entry.c;
    const tctx = entry.ctx;
    tctx.clearRect(0, 0, w, h);

    const [cr, cg, cb] = parseHex(totalColorHex, [247, 223, 30]);
    const chars = Math.max(1, Array.from(text).length);
    // Ultra-condensed tall lettering spanning ~93% of canvas width, ~56% height
    const targetW = w * 0.925;
    const targetH = h * 0.56;
    const baseFs = targetH * 1.18;
    const fontStr = `900 ${baseFs.toFixed(1)}px "Impact", "Anton", "Arial Narrow", "Arial Black", sans-serif`;
    tctx.font = fontStr;
    tctx.textAlign = 'center';
    tctx.textBaseline = 'middle';

    const naturalW = Math.max(10, tctx.measureText(text).width);
    // Slightly compress horizontally so "$90,000" has the iconic tall narrow silhouette
    const scaleX = clamp(targetW / naturalW, 0.48, 1.35);
    const scaleY = chars <= 4 ? 1.0 : 1.08;
    const cx = w * 0.5;
    const cy = h * 0.465;

    // 1. Soft outer golden marquee glow
    tctx.save();
    tctx.translate(cx, cy);
    tctx.scale(scaleX, scaleY);
    tctx.shadowColor = rgbStr(cr, cg * 0.92, cb * 0.35, 0.72);
    tctx.shadowBlur = Math.min(48, h * 0.068);
    tctx.fillStyle = rgbStr(cr, cg, cb, 0.45);
    tctx.fillText(text, 0, 0);
    tctx.restore();

    // 2. Crisp 3D recessed extrusion layers receding down-right
    const depth = Math.max(5, Math.round(h * 0.016));
    tctx.save();
    tctx.translate(cx, cy);
    tctx.scale(scaleX, scaleY);
    for (let i = depth; i >= 1; i--) {
      const f = i / depth;
      tctx.fillStyle = rgbStr(
        mix(cr * 0.42, 16, f),
        mix(cg * 0.34, 14, f),
        mix(cb * 0.14, 10, f),
        0.95
      );
      tctx.fillText(text, i * 0.95 / scaleX, i * 1.15 / scaleY);
    }
    tctx.restore();

    // 3. Main glossy face with diagonal key light (bright warm canary top-left -> deep glossy shadow bottom-right)
    const face = getBuf('totalFace', w, h);
    const fctx = face.ctx;
    fctx.clearRect(0, 0, w, h);
    fctx.save();
    fctx.translate(cx, cy);
    fctx.scale(scaleX, scaleY);
    fctx.font = fontStr;
    fctx.textAlign = 'center';
    fctx.textBaseline = 'middle';
    fctx.fillStyle = '#ffffff';
    fctx.fillText(text, 0, 0);
    fctx.globalCompositeOperation = 'source-in';
    fctx.setTransform(1, 0, 0, 1, 0, 0);

    // Base rich vivid canary-gold vertical gradient (matching Freak Show 30:16.50 punch!)
    const vg = fctx.createLinearGradient(0, h * 0.16, 0, h * 0.78);
    vg.addColorStop(0.0, rgbStr(Math.min(255, cr + 20), Math.min(255, cg + 28), Math.min(255, cb + 58)));
    vg.addColorStop(0.18, rgbStr(Math.min(255, cr + 8), Math.min(255, cg + 12), cb * 0.75));
    vg.addColorStop(0.56, rgbStr(cr * 0.90, cg * 0.86, cb * 0.35));
    vg.addColorStop(0.92, rgbStr(cr * 0.56, cg * 0.50, cb * 0.12));
    vg.addColorStop(1.0, rgbStr(cr * 0.30, cg * 0.26, cb * 0.06));
    fctx.fillStyle = vg;
    fctx.fillRect(0, 0, w, h);

    // Switch to source-atop so shading overlays preserve the filled glyph alpha!
    fctx.globalCompositeOperation = 'source-atop';

    // Dramatic diagonal right-bottom shadow falloff matching Freak Show 30:16.50 ("000" fading dark!)
    const dg = fctx.createLinearGradient(w * 0.38, h * 0.22, w * 0.96, h * 0.74);
    dg.addColorStop(0.0, 'rgba(255,255,195,0.18)');
    dg.addColorStop(0.45, 'rgba(0,0,0,0.0)');
    dg.addColorStop(0.76, 'rgba(18,16,6,0.42)');
    dg.addColorStop(1.0, 'rgba(8,7,3,0.86)');
    fctx.fillStyle = dg;
    fctx.fillRect(0, 0, w, h);

    // Crisp luminous top rim highlight along upper curves of the digits
    const hg = fctx.createLinearGradient(0, h * 0.16, 0, h * 0.34);
    hg.addColorStop(0.0, 'rgba(255,255,245,0.65)');
    hg.addColorStop(0.45, 'rgba(255,248,168,0.18)');
    hg.addColorStop(1.0, 'rgba(255,248,168,0.0)');
    fctx.fillStyle = hg;
    fctx.fillRect(0, 0, w, h);
    fctx.globalCompositeOperation = 'source-over';
    fctx.restore();

    tctx.drawImage(face.c, 0, 0);

    entry.sig = sig;
    return entry.c;
  }

  // Subtle softly-blurred stacked banknote pillars along outer edges (depth without clutter)
  function drawEdgeBillStacks(ctx, w, h, billImg, alpha) {
    if (!ready(billImg) || alpha <= 0.01) return;
    const canFilter = typeof ctx.filter === 'string';
    ctx.save();
    setHQ(ctx);
    ctx.globalAlpha = clamp(alpha, 0, 0.55);
    if (canFilter) ctx.filter = 'blur(4px) brightness(0.76) sepia(0.22)';
    const bw = w * 0.16;
    const bh = bw * (billImg.naturalHeight / Math.max(1, billImg.naturalWidth));
    const drawStack = (xCenter, baseY, count, tilt) => {
      for (let i = 0; i < count; i++) {
        ctx.save();
        ctx.translate(xCenter + Math.sin(i * 1.9) * w * 0.008, baseY - i * h * 0.022);
        ctx.rotate(tilt + (i % 2 === 0 ? -0.02 : 0.02));
        ctx.drawImage(billImg, -bw * 0.5, -bh * 0.5, bw, bh);
        ctx.restore();
      }
    };
    drawStack(w * 0.03, h * 0.80, 9, -0.05);
    drawStack(w * 0.05, h * 0.30, 5, -0.03);
    drawStack(w * 0.96, h * 0.82, 9, 0.05);
    drawStack(w * 0.95, h * 0.31, 5, 0.04);
    if (canFilter) ctx.filter = 'none';
    ctx.restore();
  }

  function drawSunburst(ctx, w, h, sec, rayA, rayB) {
    ctx.fillStyle = rayA;
    ctx.fillRect(0, 0, w, h);

    const step = (Math.PI * 2) / RAY_PAIRS;
    const maxR = Math.hypot(w, h) * 0.65;
    // Smooth velvety clockwise rotation (true unaliased speed ~0.08–0.12 rad/s)
    const rot = sec * 0.11;

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.fillStyle = rayB;
    ctx.beginPath();
    for (let i = 0; i < RAY_PAIRS; i++) {
      const a0 = rot + i * step;
      const a1 = a0 + step * 0.48;
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, maxR, a0, a1);
      ctx.closePath();
    }
    ctx.fill();
    ctx.restore();

    // Soft warm center glow + gentle outer vignette for cinematic depth
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.02, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.56);
    glow.addColorStop(0.0, 'rgba(255, 224, 150, 0.22)');
    glow.addColorStop(0.32, 'rgba(240, 152, 72, 0.05)');
    glow.addColorStop(0.75, 'rgba(0, 0, 0, 0.08)');
    glow.addColorStop(1.0, 'rgba(30, 8, 4, 0.42)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Subtle film/print grain
    const grain = ensureGrainTile();
    const pat = ctx.createPattern(grain, 'repeat');
    if (pat) {
      ctx.save();
      ctx.globalAlpha = 0.26;
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  function drawHand(ctx, w, h, handImg, sec, liftP, capture) {
    // Smooth interpolation from Act 1 resting palm (low, framing below plaques)
    // to exact measured REF 1816.5 hero palm (x=0..0.687w, y=0.660..1.000h)
    const enterP = easeOutCubic(span(sec, 0.08, 0.85));
    const hwHero = w * 0.687;
    const hwRest = w * 0.565;
    const hw = mix(hwRest, hwHero, liftP);
    const asp = ready(handImg) ? (handImg.naturalHeight / Math.max(1, handImg.naturalWidth)) : (192 / 709);
    const hh = hw * asp;

    const breathe = Math.sin(sec * 1.65) * h * 0.0045;
    // Slide smoothly in from left during intro, flush left edge once settled
    const x = mix(-w * 0.22, 0, enterP);
    // Act 1 keeps palm slightly lower cradling below the frames; Act 3 rises to flush bottom anchor
    const yRest = h - hh * 0.68;
    const yHero = h - hh + h * 0.010;
    const y = mix(yRest, yHero, liftP) + breathe + (1 - enterP) * h * 0.14;

    ctx.save();
    setHQ(ctx);
    ctx.shadowColor = 'rgba(0,0,0,0.48)';
    ctx.shadowBlur = Math.min(24, h * 0.032);
    ctx.shadowOffsetX = w * 0.005;
    ctx.shadowOffsetY = h * 0.016;
    if (ready(handImg)) {
      ctx.drawImage(handImg, x, y, hw, hh);
    } else {
      const hg = ctx.createLinearGradient(x, y, x + hw, y + hh);
      hg.addColorStop(0, '#c8c4be'); hg.addColorStop(0.55, '#ece8e0'); hg.addColorStop(1, '#4c4844');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.moveTo(x, y + hh * 0.72);
      ctx.quadraticCurveTo(x + hw * 0.35, y + hh * 0.18, x + hw * 0.58, y + hh * 0.20);
      ctx.quadraticCurveTo(x + hw * 0.85, y + hh * 0.04, x + hw, y + hh * 0.12);
      ctx.quadraticCurveTo(x + hw * 0.76, y + hh * 0.65, x + hw * 0.24, y + hh);
      ctx.lineTo(x, y + hh);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    if (capture) {
      capture({
        id: 'hand-palm',
        label: 'Foreground Palm',
        x: x + hw * 0.52,
        y: y + hh * 0.45,
        width: hw * 0.92,
        height: hh * 0.85,
        visible: true
      });
    }
  }

  function drawHeldNote(ctx, w, h, billImg, sec, popP, capture) {
    // Exact measured REF 1816.5 placement: cx=0.501w, cy=0.456h, w=0.434w
    const asp = ready(billImg) ? (billImg.naturalHeight / Math.max(1, billImg.naturalWidth)) : (184 / 425);
    const scaleIn = mix(0.68, 1.0, easeOutBack(popP, 1.28));
    const bw = w * 0.434 * scaleIn;
    const bh = bw * asp;
    const hover = Math.sin(sec * 2.1 + 0.8) * h * 0.0065 * clamp(popP);
    const cx = w * 0.501;
    const cy = h * mix(0.62, 0.456, easeOutCubic(popP)) + hover;
    const rot = mix(-0.045, 0.0, easeOutCubic(popP)) + Math.sin(sec * 1.4) * 0.006 * clamp(popP);

    ctx.save();
    setHQ(ctx);
    ctx.globalAlpha = clamp(span(popP, 0, 0.28));
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    // Realistic soft shadow floating over the giant $90,000
    ctx.shadowColor = 'rgba(0,0,0,0.58)';
    ctx.shadowBlur = Math.min(32, h * 0.044);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = h * 0.022;

    if (ready(billImg)) {
      ctx.drawImage(billImg, -bw * 0.5, -bh * 0.5, bw, bh);
    } else {
      ctx.fillStyle = '#dde0d2'; ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
      ctx.strokeStyle = '#33402b'; ctx.lineWidth = Math.max(2, bh * 0.03);
      ctx.strokeRect(-bw * 0.46, -bh * 0.42, bw * 0.92, bh * 0.84);
    }
    ctx.restore();

    if (capture && popP > 0.25) {
      capture({
        id: 'bill-100',
        label: 'Held $100 Banknote',
        x: cx,
        y: cy,
        width: bw,
        height: bh,
        visible: true
      });
    }
  }

  function drawShimmerGlint(ctx, w, h, sec, alpha, layer = 'back') {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    if (layer === 'back') {
      // Soft feathered warm lens aura tucked BEHIND the crisp $100 bill (no hard geometric ring edge)
      const glowX = w * 0.495, glowY = h * 0.455;
      const gRad = h * 0.34;
      const rg = ctx.createRadialGradient(glowX, glowY, h * 0.08, glowX, glowY, gRad);
      rg.addColorStop(0.0, `rgba(255,252,218,${(alpha * 0.34).toFixed(3)})`);
      rg.addColorStop(0.48, `rgba(255,246,180,${(alpha * 0.16).toFixed(3)})`);
      rg.addColorStop(1.0, 'rgba(255,235,140,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(glowX, glowY, gRad, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Sparse golden dust sparks drifting softly upward around outer digits
      for (let i = 0; i < 12; i++) {
        const seed = (i + 1) * 7.31;
        const sx = ((Math.sin(seed * 13.7) * 0.5 + 0.5) * 0.9 + 0.05) * w;
        const base = (Math.cos(seed * 9.1) * 0.5 + 0.5) * h * 0.70 + h * 0.15;
        const sy = base - ((sec * 16 + i * 23) % (h * 0.25));
        const r = Math.max(1.2, (0.0028 + (i % 3) * 0.0014) * h);
        const twinkle = 0.35 + 0.65 * Math.pow(Math.sin(sec * (1.8 + (i % 4) * 0.35) + seed) * 0.5 + 0.5, 2);
        ctx.fillStyle = `rgba(255,244,178,${(alpha * 0.52 * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const sec = clamp(time, 0, 1) * DURATION;
    const sym = cleanText(c.fdcSymbol || '$', 6) || '$';
    const total = cleanText(c.fdcBigTotal || '$90,000', 14) || '$90,000';
    const rayA = safeColor(c.fdcRayA, '#b54c1b');
    const rayB = safeColor(c.fdcRayB, '#c98143');
    const totalColor = safeColor(c.fdcTotalColor, '#f7df1e');
    const bannerColor = safeColor(c.fdcBannerColor, '#b9181b');
    const showBorder = c.fdcShowBorder !== 'Off';
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;

    // Load real lossless WebP assets (with user swap fields taking priority!)
    const frameImg = loadImage(c.fdcFrameImg || (ASSET_ROOT + 'frame.webp' + ASSET_VER));
    const handImg = loadImage(c.fdcHandImg || (ASSET_ROOT + 'hand.webp' + ASSET_VER));
    const billImg = loadImage(c.fdcBillImg || (ASSET_ROOT + 'bill-100.webp' + ASSET_VER));

    // 1. Exact K=33 terracotta & peach-gold sunburst + soft radial stage glow
    drawSunburst(ctx, w, h, sec, rayA, rayB);

    // 2. Act 1 + Act 2: Three ornate wooden "$" plaques rising, gliding, center-drop & split (0.0 -> 4.00s)
    const splitDropP = easeInOutCubic(span(sec, 3.00, 3.68));
    const splitSideP = easeInOutCubic(span(sec, 3.02, 3.92));
    const framesFade = 1 - span(sec, 3.72, 4.04);

    if (framesFade > 0.01) {
      // Exact Freak Show 30:12.50 frame proportions & tight balanced spacing
      const fh = h * 0.70;
      const asp = ready(frameImg) ? (frameImg.naturalWidth / Math.max(1, frameImg.naturalHeight)) : (332 / 390);
      const fw = fh * asp;
      const baseY = h * 0.452;
      const plaqueCanvas = getPlaqueCanvas(frameImg, sym, fh);

      // Gentle continuous rail parallax drift while frames are on display
      const drift = Math.sin(span(sec, 0.4, 3.0) * Math.PI * 1.15) * w * 0.012;
      const slots = [
        { xBase: 0.140, tilt: 0.095, delay: 0.00, role: 'left' },
        { xBase: 0.500, tilt: 0.000, delay: 0.09, role: 'center' },
        { xBase: 0.860, tilt: -0.095, delay: 0.18, role: 'right' }
      ];

      ctx.save();
      ctx.globalAlpha = clamp(framesFade);
      for (const s of slots) {
        const riseP = easeOutCubic(span(sec, s.delay, s.delay + 0.68));
        const bob = Math.sin(sec * 1.5 + s.delay * 10) * h * 0.004 * (1 - splitDropP);
        let cx = w * s.xBase + drift * (s.role === 'center' ? 1.0 : 0.72);
        let cy = mix(h * 1.24, baseY, riseP) + bob;
        let tilt = s.tilt;

        if (s.role === 'center') {
          // Signature Freak Show move: center plaque drops straight down behind bottom ribbon!
          cy += splitDropP * h * 0.82;
        } else if (s.role === 'left') {
          cx -= splitSideP * w * 0.34;
          tilt += splitSideP * 0.06;
        } else {
          cx += splitSideP * w * 0.34;
          tilt -= splitSideP * 0.06;
        }

        drawPerspectiveFrame(ctx, plaqueCanvas, cx, cy, fw, fh, tilt, 0.52);
      }
      ctx.restore();

      if (capture && splitDropP < 0.45) {
        capture({
          id: 'dollar-carousel',
          label: 'Framed $ Carousel',
          x: w * 0.5,
          y: baseY,
          width: w * 0.92,
          height: fh,
          visible: true
        });
      }
    }

    // 3. Act 3: Giant glossy 3D "$90,000" slam + flanking blurred bill stacks + crisp floating "$100" bill (3.68 -> 6.5s)
    const totalIn = span(sec, 3.68, 4.30);
    const liftP = easeInOutCubic(span(sec, 3.25, 4.18));
    if (totalIn > 0.001) {
      const popScale = mix(0.86, 1.0, easeOutBack(totalIn, 1.2));
      const totalAlpha = clamp(span(totalIn, 0, 0.42));

      // Subtle blurred bill stacks flanking the far left & right for depth
      drawEdgeBillStacks(ctx, w, h, billImg, totalAlpha * 0.42);

      // Giant glossy 3D counter behind the floating $100 bill
      const totalCanvas = getGiantTotalCanvas(w, h, total, totalColor);
      ctx.save();
      setHQ(ctx);
      ctx.globalAlpha = totalAlpha;
      ctx.translate(w * 0.5, h * 0.48);
      ctx.scale(popScale, popScale);
      ctx.drawImage(totalCanvas, -w * 0.5, -h * 0.48, w, h);
      ctx.restore();

      // Delicate warm backlight shimmer arc strictly BEHIND the crisp $100 bill
      const glintAlpha = clamp(span(sec, 4.05, 4.65));
      drawShimmerGlint(ctx, w, h, sec, glintAlpha, 'back');

      if (capture) {
        capture({
          id: 'big-total',
          label: 'Final Amount Slam',
          x: w * 0.5,
          y: h * 0.46,
          width: w * 0.90,
          height: h * 0.56,
          visible: true
        });
      }

      // Crisp floating real $100 bill hovering above the palm
      const billPop = span(sec, 3.82, 4.48);
      if (billPop > 0.001) {
        drawHeldNote(ctx, w, h, billImg, sec, billPop, capture);
      }

      // Sparse golden dust sparks softly drifting in front
      drawShimmerGlint(ctx, w, h, sec, glintAlpha, 'front');
    }

    // 4. Layered vintage scalloped carnival proscenium borders (sits cleanly over frame drop & bottom edge)
    if (showBorder) {
      const borderCanvas = getCarnivalBorderCanvas(w, h, bannerColor);
      ctx.drawImage(borderCanvas, 0, 0, w, h);
    }

    // 5. Real B&W foreground palm anchoring the entire composition (in front of ribbon & bottom frames!)
    drawHand(ctx, w, h, handImg, sec, liftP, capture);
  }

  window.FramedDollarCarousel = { id: 'framed-dollar-carousel', duration: DURATION, fields, draw };
})();
