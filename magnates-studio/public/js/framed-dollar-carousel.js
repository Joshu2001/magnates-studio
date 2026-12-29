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

  // Pre-rendered organic vintage mottled paper/linen grain tile (adds tactile realism to borders & sunburst)
  function ensureGrainTile() {
    const sz = 200;
    const g = getBuf('grain', sz, sz);
    if (g.sig === 'ready') return g.c;
    const img = g.ctx.createImageData(sz, sz);
    const d = img.data;
    let seed = 133791;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < d.length; i += 4) {
      const r = rand();
      const v = r > 0.5 ? 248 : 28;
      d[i] = v; d[i + 1] = v * 0.94; d[i + 2] = v * 0.84;
      d[i + 3] = Math.round(rand() * 24);
    }
    g.ctx.putImageData(img, 0, 0);
    // Soft seamless toroidal mottling blotches (wrapped across edges so zero tile seams appear!)
    for (let i = 0; i < 40; i++) {
      const bx = rand() * sz, by = rand() * sz, br = 10 + rand() * 28;
      const dark = rand() > 0.45;
      for (let ox = -sz; ox <= sz; ox += sz) {
        for (let oy = -sz; oy <= sz; oy += sz) {
          const px = bx + ox, py = by + oy;
          if (px + br < 0 || px - br > sz || py + br < 0 || py - br > sz) continue;
          const bg = g.ctx.createRadialGradient(px, py, 1, px, py, br);
          bg.addColorStop(0, dark ? 'rgba(92,62,32,0.065)' : 'rgba(255,248,225,0.06)');
          bg.addColorStop(1, 'rgba(0,0,0,0)');
          g.ctx.fillStyle = bg;
          g.ctx.beginPath(); g.ctx.arc(px, py, br, 0, Math.PI * 2); g.ctx.fill();
        }
      }
    }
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

  // Photorealistic vintage circus proscenium border matching Freak Show 30:10-30:16.5:
  // textured crimson velvet, wavy felt inner lip, aged mottled parchment cartouche, painted ear-scalloped gold frame,
  // directional warm-gold -> ochre-brown bevel shading, and subtle cinema DOF softness.
  function getCarnivalBorderCanvas(w, h, trimHex) {
    const sig = `${w}x${h}|${trimHex}|v6`;
    const entry = getBuf('border', w, h);
    if (entry.sig === sig) return entry.c;
    const work = getBuf('borderWork', w, h);
    const bctx = work.ctx;
    bctx.clearRect(0, 0, w, h);

    const [tr, tg, tb] = parseHex(trimHex, [185, 24, 27]);
    const trimDeep = rgbStr(tr * 0.52, tg * 0.34, tb * 0.38);
    const trimMid = rgbStr(tr * 0.96, tg * 0.82, tb * 0.82);
    const trimBright = rgbStr(tr * 1.18 + 16, tg * 1.05 + 6, tb * 1.05 + 6);
    const grain = ensureGrainTile();
    const grainPat = bctx.createPattern(grain, 'repeat');

    // Measured wavy crimson inner ribbon profile lining top & bottom stage opening
    const ribbonY = (x, isTop) => {
      const u = x / w;
      // Gently lifted near x=0.35..0.65, dipping slightly around x=0.14 & 0.86
      const centerArch = Math.sin(u * Math.PI) * h * 0.028;
      const wave =
        Math.sin(u * Math.PI * 5.2 + (isTop ? 0.5 : 1.7)) * h * 0.0115 +
        Math.sin(u * Math.PI * 9.8 + (isTop ? 2.2 : 0.6)) * h * 0.0052 +
        Math.cos(u * Math.PI * 16.0 + (isTop ? 0.4 : 1.2)) * h * 0.0020;
      const base = h * (isTop ? 0.122 : 0.118) - centerArch + wave;
      return isTop ? base : h - base;
    };

    // Authentic ear-scalloped gold cartouche path (matching ref_zoom_top_banner.jpg & ref_zoom_bot_banner.jpg!)
    const buildCartouchePath = (ctx2, isTop) => {
      const yE = isTop ? -12 : h + 12;
      const yF = (f) => isTop ? (f * h) : (h - f * h);
      ctx2.beginPath();
      ctx2.moveTo(w * 0.068, yF(0.088));
      // Rounded outer left ear curving up/in
      ctx2.bezierCurveTo(w * 0.056, yF(0.044), w * 0.086, yF(0.024), w * 0.118, yF(0.026));
      // Concave step notch into wide main arch
      ctx2.bezierCurveTo(w * 0.124, yF(0.006), w * 0.138, yF(-0.008), w * 0.156, yF(-0.012));
      ctx2.lineTo(w * 0.156, yE);
      ctx2.lineTo(w * 0.844, yE);
      ctx2.lineTo(w * 0.844, yF(-0.012));
      // Mirror right ear notch
      ctx2.bezierCurveTo(w * 0.862, yF(-0.008), w * 0.876, yF(0.006), w * 0.882, yF(0.026));
      ctx2.bezierCurveTo(w * 0.914, yF(0.024), w * 0.944, yF(0.044), w * 0.932, yF(0.088));
      // Inner lower scalloped dip hugging above the wavy red lip
      ctx2.bezierCurveTo(w * 0.86, yF(0.066), w * 0.72, yF(0.072), w * 0.50, yF(0.070));
      ctx2.bezierCurveTo(w * 0.28, yF(0.072), w * 0.14, yF(0.066), w * 0.068, yF(0.088));
      ctx2.closePath();
    };

    const steps = 180;
    const drawEdge = (isTop) => {
      // 1. Wide soft cast shadow from the proscenium ribbon onto the sunburst rays behind
      bctx.save();
      bctx.beginPath();
      bctx.moveTo(0, isTop ? 0 : h);
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * w;
        bctx.lineTo(x, ribbonY(x, isTop) + (isTop ? h * 0.014 : -h * 0.014));
      }
      bctx.lineTo(w, isTop ? 0 : h);
      bctx.closePath();
      const sg = bctx.createLinearGradient(0, isTop ? 0 : h, 0, isTop ? h * 0.20 : h * 0.80);
      sg.addColorStop(0.0, 'rgba(35,6,4,0.48)');
      sg.addColorStop(0.62, 'rgba(42,8,4,0.32)');
      sg.addColorStop(1.0, 'rgba(42,8,4,0.0)');
      bctx.fillStyle = sg;
      bctx.fill();
      bctx.restore();

      // 2. Draped velvet crimson outer border filling cleanly to left/right/top/bottom edges
      bctx.save();
      bctx.beginPath();
      bctx.moveTo(0, isTop ? 0 : h);
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * w;
        bctx.lineTo(x, ribbonY(x, isTop));
      }
      bctx.lineTo(w, isTop ? 0 : h);
      bctx.closePath();
      const rg = bctx.createLinearGradient(0, isTop ? 0 : h, 0, isTop ? h * 0.16 : h * 0.84);
      rg.addColorStop(0.0, trimDeep);
      rg.addColorStop(0.45, trimMid);
      rg.addColorStop(0.88, trimBright);
      rg.addColorStop(1.0, trimMid);
      bctx.fillStyle = rg;
      bctx.fill();

      // Subtle velvet corner darkening & fold highlights on left/right sides
      bctx.clip();
      const lf = bctx.createRadialGradient(0, isTop ? 0 : h, w * 0.02, w * 0.04, isTop ? h * 0.04 : h * 0.96, w * 0.22);
      lf.addColorStop(0, 'rgba(45,2,4,0.45)');
      lf.addColorStop(1, 'rgba(0,0,0,0)');
      bctx.fillStyle = lf; bctx.fillRect(0, 0, w, h);
      const rf = bctx.createRadialGradient(w, isTop ? 0 : h, w * 0.02, w * 0.96, isTop ? h * 0.04 : h * 0.96, w * 0.22);
      rf.addColorStop(0, 'rgba(45,2,4,0.45)');
      rf.addColorStop(1, 'rgba(0,0,0,0)');
      bctx.fillStyle = rf; bctx.fillRect(0, 0, w, h);
      bctx.restore();

      // 3. Soft warm-cream aged parchment scalloped panel nestled behind the wavy red lip
      bctx.save();
      // Clip cream strictly above/below the wavy red felt inner border lip!
      bctx.beginPath();
      bctx.moveTo(0, isTop ? 0 : h);
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * w;
        const inset = isTop ? -h * 0.017 : h * 0.017;
        bctx.lineTo(x, ribbonY(x, isTop) + inset);
      }
      bctx.lineTo(w, isTop ? 0 : h);
      bctx.closePath();
      bctx.clip();

      // Draw scalloped ear-lobed parchment cartouche
      buildCartouchePath(bctx, isTop);
      const cg = bctx.createLinearGradient(0, isTop ? 0 : h, 0, isTop ? h * 0.11 : h * 0.89);
      cg.addColorStop(0.0, '#eae3cf');
      cg.addColorStop(0.55, '#f6f2e4');
      cg.addColorStop(1.0, '#ddd3b8');
      bctx.fillStyle = cg;
      bctx.fill();

      // Aged mottled parchment texture over cream panel only
      if (grainPat) {
        bctx.save();
        bctx.globalCompositeOperation = 'source-atop';
        bctx.globalAlpha = 0.72;
        bctx.fillStyle = grainPat;
        bctx.fillRect(0, 0, w, h);
        bctx.restore();
      }

      // Soft warm gold-yellow painted frame contour shaded bright-yellow (left) -> warm ochre-brown (right bottom!)
      buildCartouchePath(bctx, isTop);
      bctx.save();
      bctx.shadowColor = 'rgba(42,18,6,0.34)';
      bctx.shadowBlur = Math.max(5, h * 0.012);
      const gg = bctx.createLinearGradient(w * 0.08, isTop ? 0 : h * 0.90, w * 0.92, isTop ? h * 0.10 : h);
      if (isTop) {
        gg.addColorStop(0.0, '#e5b828');
        gg.addColorStop(0.28, '#f4e032');
        gg.addColorStop(0.58, '#e8d028');
        gg.addColorStop(0.85, '#f0d82e');
        gg.addColorStop(1.0, '#c89b1c');
      } else {
        gg.addColorStop(0.0, '#df8f20');
        gg.addColorStop(0.25, '#e8ae28');
        gg.addColorStop(0.55, '#eed234');
        gg.addColorStop(0.82, '#c87c20');
        gg.addColorStop(1.0, '#8f3f1c');
      }
      bctx.strokeStyle = gg;
      bctx.lineWidth = Math.max(6, h * 0.022);
      bctx.lineJoin = 'round';
      bctx.stroke();
      // Very soft inner warm highlight along gold bevel
      bctx.strokeStyle = 'rgba(255,250,185,0.42)';
      bctx.lineWidth = Math.max(2, h * 0.006);
      bctx.stroke();
      bctx.restore();
      bctx.restore();

      // 4. Center double-dip gold filigree arch peak right at the top/bottom frame edge (iconic Freak Show detail!)
      bctx.save();
      const peakY = isTop ? h * 0.016 : h - h * 0.016;
      const archFn = (x0, x1) => {
        const mx = (x0 + x1) * 0.5;
        bctx.beginPath();
        bctx.moveTo(x0, isTop ? -4 : h + 4);
        bctx.quadraticCurveTo(mx, peakY + (isTop ? h * 0.024 : -h * 0.024), x1, isTop ? -4 : h + 4);
        bctx.stroke();
      };
      bctx.lineWidth = Math.max(5, h * 0.018);
      bctx.strokeStyle = isTop ? '#9e7c14' : '#945218';
      bctx.lineCap = 'round';
      archFn(w * 0.30, w * 0.49);
      archFn(w * 0.51, w * 0.70);
      bctx.lineWidth = Math.max(3, h * 0.011);
      bctx.strokeStyle = isTop ? '#f2dc32' : '#e8c42a';
      archFn(w * 0.30, w * 0.49);
      archFn(w * 0.51, w * 0.70);
      bctx.restore();

      // 5. Soft inner velvety highlight tracing the wavy red ribbon lip
      bctx.save();
      bctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * w;
        const y = ribbonY(x, isTop) + (isTop ? -h * 0.004 : h * 0.004);
        if (i === 0) bctx.moveTo(x, y);
        else bctx.lineTo(x, y);
      }
      bctx.strokeStyle = rgbStr(tr * 1.24 + 24, tg * 1.05 + 14, tb * 1.05 + 14, 0.55);
      bctx.lineWidth = Math.max(1.8, h * 0.0045);
      bctx.stroke();
      bctx.restore();
    };

    drawEdge(true);
    drawEdge(false);

    // Subtle film/felt texture across entire border
    if (grainPat) {
      bctx.save();
      bctx.globalCompositeOperation = 'source-atop';
      bctx.globalAlpha = 0.28;
      bctx.fillStyle = grainPat;
      bctx.fillRect(0, 0, w, h);
      bctx.restore();
    }

    // Apply gentle camera DOF softness (ONLY on border, never on hero frames/hand/bill!)
    const octx = entry.ctx;
    octx.clearRect(0, 0, w, h);
    const canFilter = typeof octx.filter === 'string';
    octx.save();
    if (canFilter) octx.filter = `blur(${Math.max(1.2, h * 0.0022).toFixed(2)}px)`;
    octx.drawImage(work.c, 0, 0);
    if (canFilter) octx.filter = 'none';
    octx.restore();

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

    // 1. Soft outer golden marquee halation bloom (bleeds warmly across sunburst behind letters!)
    tctx.save();
    tctx.translate(cx, cy);
    tctx.scale(scaleX, scaleY);
    tctx.shadowColor = rgbStr(cr, cg * 0.94, cb * 0.25, 0.85);
    tctx.shadowBlur = Math.min(64, h * 0.095);
    tctx.fillStyle = rgbStr(cr, cg, cb, 0.55);
    tctx.fillText(text, 0, 0);
    tctx.restore();

    // 2. Crisp 3D recessed extrusion layers receding down-right
    const depth = Math.max(6, Math.round(h * 0.017));
    tctx.save();
    tctx.translate(cx, cy);
    tctx.scale(scaleX, scaleY);
    for (let i = depth; i >= 1; i--) {
      const f = i / depth;
      tctx.fillStyle = rgbStr(
        mix(cr * 0.38, 12, f),
        mix(cg * 0.32, 10, f),
        mix(cb * 0.12, 8, f),
        0.96
      );
      tctx.fillText(text, i * 0.95 / scaleX, i * 1.15 / scaleY);
    }
    tctx.restore();

    // 3. Main glossy face with measured Freak Show 30:16.50 diagonal key lighting:
    // Left ($9) vivid canary-yellow -> Right (00) bright top arch fading into deep glossy obsidian-black base!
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

    // Base rich vivid canary-gold vertical gradient
    const vg = fctx.createLinearGradient(0, h * 0.16, 0, h * 0.78);
    vg.addColorStop(0.0, rgbStr(Math.min(255, cr + 18), Math.min(255, cg + 28), Math.min(255, cb + 28)));
    vg.addColorStop(0.24, rgbStr(Math.min(255, cr + 4), Math.min(255, cg + 10), cb * 0.72));
    vg.addColorStop(0.62, rgbStr(cr * 0.88, cg * 0.84, cb * 0.25));
    vg.addColorStop(0.95, rgbStr(cr * 0.62, cg * 0.56, cb * 0.12));
    vg.addColorStop(1.0, rgbStr(cr * 0.44, cg * 0.38, cb * 0.08));
    fctx.fillStyle = vg;
    fctx.fillRect(0, 0, w, h);

    // Switch to source-atop so shading overlays preserve the filled glyph alpha!
    fctx.globalCompositeOperation = 'source-atop';

    // Dramatic diagonal right-bottom glossy shadow falloff matching measured REF RGB probes:
    // $(0.10): low=(203,196,30) | 0_r1(0.77): low=(57,48,19) | 0_r2(0.91): low=(39,30,31)
    const dg = fctx.createLinearGradient(w * 0.42, h * 0.24, w * 0.94, h * 0.69);
    dg.addColorStop(0.0, 'rgba(255,255,205,0.20)');
    dg.addColorStop(0.42, 'rgba(0,0,0,0.0)');
    dg.addColorStop(0.70, 'rgba(18,16,6,0.48)');
    dg.addColorStop(0.88, 'rgba(12,10,6,0.82)');
    dg.addColorStop(1.0, 'rgba(10,8,8,0.92)');
    fctx.fillStyle = dg;
    fctx.fillRect(0, 0, w, h);

    // Soft electric cream-yellow top rim highlight matching the bright studio overhead key
    const hg = fctx.createLinearGradient(0, h * 0.16, 0, h * 0.35);
    hg.addColorStop(0.0, 'rgba(255,255,235,0.62)');
    hg.addColorStop(0.48, 'rgba(255,248,150,0.16)');
    hg.addColorStop(1.0, 'rgba(255,248,150,0.0)');
    fctx.fillStyle = hg;
    fctx.fillRect(0, 0, w, h);

    // Subtle satin micro-grain sheen across lacquered surface
    const gPat = fctx.createPattern(ensureGrainTile(), 'repeat');
    if (gPat) {
      fctx.globalAlpha = 0.22;
      fctx.fillStyle = gPat;
      fctx.fillRect(0, 0, w, h);
      fctx.globalAlpha = 1.0;
    }

    fctx.globalCompositeOperation = 'source-over';
    fctx.restore();

    tctx.drawImage(face.c, 0, 0);

    entry.sig = sig;
    return entry.c;
  }

  // Photorealistic stacked antique banknote bundles flanking the left & right edges (matching ref_zoom_act3_bg.jpg!)
  function getMoneyStacksCanvas(w, h) {
    const sig = `${w}x${h}|stacks_v6`;
    const entry = getBuf('moneyStacks', w, h);
    if (entry.sig === sig) return entry.c;
    const work = getBuf('moneyStacksWork', w, h);
    const sctx = work.ctx;
    sctx.clearRect(0, 0, w, h);

    let seed = 429173;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

    // Draw a realistic bundle of stacked horizontal paper banknotes with fine edge striations & paper strap
    const drawBundle = (x, y, bw, bh, tilt, shade) => {
      sctx.save();
      sctx.translate(x, y);
      sctx.rotate(tilt);

      // Soft contact shadow between stacked bundles
      sctx.fillStyle = 'rgba(24,14,6,0.48)';
      sctx.fillRect(-bw * 0.5 + 2, bh * 0.5 - 2, bw, Math.max(4, bh * 0.24));

      // Warm cream/sage antique paper block body
      const baseR = mix(198, 224, shade);
      const baseG = mix(190, 218, shade);
      const baseB = mix(156, 184, shade);
      const bg = sctx.createLinearGradient(0, -bh * 0.5, 0, bh * 0.5);
      bg.addColorStop(0.0, rgbStr(baseR + 14, baseG + 14, baseB + 12));
      bg.addColorStop(0.5, rgbStr(baseR, baseG, baseB));
      bg.addColorStop(1.0, rgbStr(baseR * 0.68, baseG * 0.66, baseB * 0.58));
      sctx.fillStyle = bg;
      sctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);

      // Dense horizontal sheet-edge striations (authentic layered bill stack!)
      const sheets = Math.max(6, Math.round(bh / 2.6));
      for (let i = 0; i < sheets; i++) {
        const ly = -bh * 0.5 + (i / sheets) * bh;
        const lum = rand();
        sctx.fillStyle = lum > 0.45
          ? `rgba(70,64,46,${(0.18 + rand() * 0.24).toFixed(2)})`
          : `rgba(245,240,220,${(0.22 + rand() * 0.22).toFixed(2)})`;
        const jx = (rand() - 0.5) * 4;
        sctx.fillRect(-bw * 0.5 + jx, ly, bw - Math.abs(jx), 1.15);
      }

      // Subtle vertical cream/tan currency strap band
      if (rand() > 0.35) {
        const bandX = (rand() - 0.5) * bw * 0.35;
        sctx.fillStyle = `rgba(232,224,198,${(0.45 + rand() * 0.25).toFixed(2)})`;
        sctx.fillRect(bandX - bw * 0.08, -bh * 0.5, bw * 0.16, bh);
        sctx.fillStyle = 'rgba(130,98,64,0.28)';
        sctx.fillRect(bandX - bw * 0.08, -bh * 0.5, 1.4, bh);
        sctx.fillRect(bandX + bw * 0.08, -bh * 0.5, 1.4, bh);
      }

      // Subtle top edge highlight
      sctx.fillStyle = 'rgba(255,250,230,0.34)';
      sctx.fillRect(-bw * 0.5, -bh * 0.5, bw, 1.8);
      sctx.restore();
    };

    // Left towering background currency stacks (behind "$")
    const drawColumn = (cx, yBottom, count, bw, bhBase, dir) => {
      let y = yBottom;
      for (let i = 0; i < count; i++) {
        const bh = bhBase * (0.85 + rand() * 0.32);
        const jitterX = (rand() - 0.5) * bw * 0.14;
        const tilt = dir * (0.015 + rand() * 0.032) + (rand() - 0.5) * 0.025;
        drawBundle(cx + jitterX, y - bh * 0.5, bw * (0.94 + rand() * 0.12), bh, tilt, 0.35 + rand() * 0.55);
        y -= bh * 0.92;
      }
    };

    drawColumn(w * 0.06, h * 0.94, 16, w * 0.22, h * 0.052, -1);
    drawColumn(w * 0.16, h * 0.92, 6, w * 0.18, h * 0.044, -0.5);
    // Right towering background currency stacks (behind "00")
    drawColumn(w * 0.94, h * 0.94, 16, w * 0.22, h * 0.052, 1);
    drawColumn(w * 0.83, h * 0.92, 7, w * 0.19, h * 0.046, 0.6);

    // Warm dark terracotta accent plinth under right-center "00" (matching ref_zoom_act3_bg.jpg!)
    const drawPlinth = (px, py, pw, ph) => {
      const pg = sctx.createLinearGradient(px - pw * 0.5, py, px + pw * 0.5, py);
      pg.addColorStop(0, '#5a1f0e');
      pg.addColorStop(0.5, '#8a3519');
      pg.addColorStop(1, '#3d1208');
      sctx.fillStyle = pg;
      sctx.fillRect(px - pw * 0.5, py, pw, ph);
    };
    drawPlinth(w * 0.835, h * 0.725, w * 0.075, h * 0.16);
    drawPlinth(w * 0.835, h * 0.715, w * 0.088, h * 0.018);

    // Softly feather inner edges so stacks blend naturally into the spinning sunburst center!
    sctx.save();
    sctx.globalCompositeOperation = 'destination-in';
    const mask = sctx.createLinearGradient(0, 0, w, 0);
    mask.addColorStop(0.00, 'rgba(0,0,0,0.92)');
    mask.addColorStop(0.14, 'rgba(0,0,0,0.72)');
    mask.addColorStop(0.28, 'rgba(0,0,0,0.0)');
    mask.addColorStop(0.72, 'rgba(0,0,0,0.0)');
    mask.addColorStop(0.86, 'rgba(0,0,0,0.72)');
    mask.addColorStop(1.00, 'rgba(0,0,0,0.92)');
    sctx.fillStyle = mask;
    sctx.fillRect(0, 0, w, h);
    sctx.restore();

    // Subtle cinema DOF blur + warm sepia integration grade onto final cache canvas
    const octx = entry.ctx;
    octx.clearRect(0, 0, w, h);
    const canFilter = typeof octx.filter === 'string';
    octx.save();
    if (canFilter) octx.filter = `blur(${Math.max(1.8, h * 0.0032).toFixed(2)}px) sepia(0.18) brightness(0.88)`;
    octx.drawImage(work.c, 0, 0);
    if (canFilter) octx.filter = 'none';
    octx.restore();

    entry.sig = sig;
    return entry.c;
  }

  function drawEdgeBillStacks(ctx, w, h, _billImg, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    setHQ(ctx);
    ctx.globalAlpha = clamp(alpha, 0, 0.92);
    ctx.drawImage(getMoneyStacksCanvas(w, h), 0, 0, w, h);
    ctx.restore();
  }

  // Cached base sunburst texture with gentle painterly softness & measured Freak Show radial contrast
  function getSunburstDisc(size, rayA, rayB) {
    const sz = Math.max(256, Math.round(size));
    const sig = `${sz}|${rayA}|${rayB}|v6`;
    const entry = getBuf('sunburstDisc', sz, sz);
    if (entry.sig === sig) return entry.c;
    const work = getBuf('sunburstWork', sz, sz);
    const sctx = work.ctx;
    sctx.clearRect(0, 0, sz, sz);

    const r = sz * 0.52;
    sctx.fillStyle = rayA;
    sctx.fillRect(0, 0, sz, sz);

    const step = (Math.PI * 2) / RAY_PAIRS;
    sctx.save();
    sctx.translate(sz * 0.5, sz * 0.5);
    sctx.fillStyle = rayB;
    sctx.beginPath();
    for (let i = 0; i < RAY_PAIRS; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.48;
      sctx.moveTo(0, 0);
      sctx.arc(0, 0, r, a0, a1);
      sctx.closePath();
    }
    sctx.fill();
    sctx.restore();

    // Soften ray edges slightly so sunburst reads like authentic vintage printed/filmed artwork
    const octx = entry.ctx;
    octx.clearRect(0, 0, sz, sz);
    const canFilter = typeof octx.filter === 'string';
    octx.save();
    if (canFilter) octx.filter = `blur(${Math.max(1.0, sz * 0.0011).toFixed(2)}px)`;
    octx.drawImage(work.c, 0, 0);
    if (canFilter) octx.filter = 'none';
    octx.restore();

    entry.sig = sig;
    return entry.c;
  }

  function drawSunburst(ctx, w, h, sec, rayA, rayB) {
    const diag = Math.hypot(w, h) * 1.06;
    const disc = getSunburstDisc(diag, rayA, rayB);
    // Smooth velvety clockwise rotation (true unaliased speed ~0.10 rad/s)
    const rot = sec * 0.10;

    ctx.fillStyle = rayA;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    setHQ(ctx);
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(rot);
    ctx.drawImage(disc, -diag * 0.5, -diag * 0.5, diag, diag);
    ctx.restore();

    // Measured Freak Show radial glow & warm dark corner vignette:
    // Center mean ~138, mid ~132, outer ~122 (subtle warm amber center, deep burgundy-rust outer falloff)
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.50, w * 0.01, w * 0.5, h * 0.50, Math.hypot(w, h) * 0.54);
    glow.addColorStop(0.0, 'rgba(248, 200, 128, 0.24)');
    glow.addColorStop(0.28, 'rgba(225, 138, 66, 0.08)');
    glow.addColorStop(0.68, 'rgba(30, 8, 4, 0.10)');
    glow.addColorStop(1.0, 'rgba(42, 8, 4, 0.54)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Subtle aged mottled paper/linen texture across background stage
    const grain = ensureGrainTile();
    const pat = ctx.createPattern(grain, 'repeat');
    if (pat) {
      ctx.save();
      ctx.globalAlpha = 0.42;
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

      // Realistic stacked antique banknote bundles flanking the far left & right edges
      drawEdgeBillStacks(ctx, w, h, billImg, totalAlpha * 0.85);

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
