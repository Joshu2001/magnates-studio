(() => {
  const ASSET_ROOT = '/assets/ponzi-zoom-punch/';
  const ASSET_VER = '?v=1';
  const DURATION = 45.4;

  const clamp = (n, lo = 0, hi = 1) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeOutExpo = t => { const x = clamp(t); return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x); };
  const easeOutBackSoft = (t, s = 1.15) => {
    const x = clamp(t) - 1;
    return 1 + (s + 1) * x * x * x + s * x * x; // crisp ~4% settle overshoot, zero cartoon wobble
  };
  const easeInOutExpo = t => {
    const x = clamp(t);
    if (x === 0) return 0; if (x === 1) return 1;
    return x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2;
  };
  const easeInOutCubic = t => { const x = clamp(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const cleanText = (v, max = 48) => Array.from(String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, '')).slice(0, max).join('');
  const safeColor = (v, fb) => (typeof v === 'string' && v.trim() && v.length <= 36) ? v.trim() : fb;
  const imgW = im => (im && (im.naturalWidth || im.width)) || 0;
  const imgH = im => (im && (im.naturalHeight || im.height)) || 0;
  const ready = im => !!(im && (im.complete === undefined ? (im.width > 0 && im.height > 0) : (im.complete && im.naturalWidth > 0 && im.naturalHeight > 0)));
  const setHQ = ctx => { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; };
  const typeOn = (str, p) => {
    const arr = Array.from(String(str));
    return arr.slice(0, Math.round(arr.length * clamp(p))).join('');
  };

  const pw = (t, keys, ease = smooth) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) return mix(keys[i - 1][1], keys[i][1], ease(span(t, keys[i - 1][0], keys[i][0])));
    }
    return keys[keys.length - 1][1];
  };

  const fields = [
    ['pzName', 'Opening name', 'Charles Ponzi'],
    ['pzDate', 'Opening date', 'March 3rd, 1882'],
    ['pzAccent', 'Gold accent color', '#f4d324'],
    ['pzTeenWord', 'Finale slam word', 'TEENAGER'],
    ['pzHeroImg', 'Replace opening cutout', 'image', null, null, ''],
    ['pzWallImg', 'Replace library wall', 'image', null, null, ''],
    ['pzArchImg', 'Replace stone archway', 'image', null, null, '']
  ];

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

  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); };

  // Cached 128x128 metallic micro-grain pattern for burnished gold serif text (A-Z / a-z / 0-9 / punct)
  function ensureTextGrain() {
    const sz = 128;
    const entry = getBuf('textGrain', sz, sz);
    if (entry.sig === 'ready') return entry.c;
    const g = entry.ctx;
    const img = g.createImageData(sz, sz);
    const d = img.data;
    let seed = 88421;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < d.length; i += 4) {
      const v = rand() > 0.5 ? 255 : 18;
      d[i] = v; d[i + 1] = Math.round(v * 0.94); d[i + 2] = Math.round(v * 0.72);
      d[i + 3] = Math.round(rand() * 34);
    }
    g.putImageData(img, 0, 0);
    // Subtle horizontal brushed-gold lines
    for (let y = 0; y < sz; y += 3) {
      g.fillStyle = rand() > 0.5 ? 'rgba(255,250,200,0.08)' : 'rgba(110,68,8,0.08)';
      g.fillRect(0, y, sz, 1);
    }
    entry.sig = 'ready';
    return entry.c;
  }

  function parseHex(hex, fb = [244, 211, 36]) {
    if (typeof hex !== 'string') return fb;
    const m = hex.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!m) return fb;
    const s = m[1].length === 3 ? m[1].split('').map(c => c + c).join('') : m[1];
    return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
  }
  const rgbStr = (r, g, b, a = 1) => a >= 1
    ? `rgb(${Math.round(clamp(r, 0, 255))},${Math.round(clamp(g, 0, 255))},${Math.round(clamp(b, 0, 255))})`
    : `rgba(${Math.round(clamp(r, 0, 255))},${Math.round(clamp(g, 0, 255))},${Math.round(clamp(b, 0, 255))},${clamp(a, 0, 1).toFixed(3)})`;

  function drawCover(ctx, img, w, h, scale = 1, dx = 0, dy = 0, blurPx = 0, brightness = 1) {
    if (!ready(img)) return;
    const canFilter = typeof ctx.filter === 'string';
    const imgAsp = img.naturalWidth / Math.max(1, img.naturalHeight);
    const cvAsp = w / Math.max(1, h);
    let dw, dh;
    if (imgAsp > cvAsp) { dh = h * scale; dw = dh * imgAsp; }
    else { dw = w * scale; dh = dw / imgAsp; }
    ctx.save();
    setHQ(ctx);
    if (canFilter && (blurPx > 0.2 || Math.abs(brightness - 1) > 0.02)) {
      ctx.filter = `blur(${blurPx.toFixed(1)}px) brightness(${brightness.toFixed(2)})`;
    }
    ctx.drawImage(img, (w - dw) * 0.5 + dx, (h - dh) * 0.5 + dy, dw, dh);
    if (canFilter) ctx.filter = 'none';
    ctx.restore();
  }

  function getOpeningBlurWall(wallImg, w, h) {
    const sig = `${w}x${h}|${ready(wallImg) ? wallImg.src : 'none'}|openBlurV4`;
    const entry = getBuf('openBlurWall', w, h);
    if (entry.sig === sig) return entry.c;
    const g = entry.ctx;
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#462a16';
    g.fillRect(0, 0, w, h);
    if (ready(wallImg)) {
      drawCover(g, wallImg, w, h, 1.12, 0, h * 0.12, 8.5, 0.50);
    }
    // Sharper dark-framed B&W/sepia gallery-wall silhouettes at x~0.24w & x~0.74-0.90w
    const thumbFrames = [
      [0.24, 0.17, 0.13, 0.21], [0.75, 0.16, 0.13, 0.21], [0.90, 0.18, 0.13, 0.21],
      [0.23, 0.43, 0.14, 0.22], [0.74, 0.42, 0.14, 0.22], [0.89, 0.45, 0.13, 0.22]
    ];
    g.save();
    const canFilter = typeof g.filter === 'string';
    if (canFilter) g.filter = 'blur(5.0px)';
    for (let i = 0; i < thumbFrames.length; i++) {
      const [fx, fy, fw, fh] = thumbFrames[i];
      const rx = (fx - fw * 0.5) * w, ry = (fy - fh * 0.5) * h, rw = fw * w, rh = fh * h;
      g.fillStyle = 'rgba(14, 10, 8, 0.78)';
      g.fillRect(rx, ry, rw, rh);
      g.fillStyle = i % 2 === 0 ? 'rgba(182, 170, 156, 0.34)' : 'rgba(156, 144, 132, 0.30)';
      g.fillRect(rx + rw * 0.12, ry + rh * 0.12, rw * 0.76, rh * 0.76);
      g.fillStyle = 'rgba(24, 18, 12, 0.52)';
      g.beginPath();
      g.arc(rx + rw * 0.5, ry + rh * 0.38, rw * 0.14, 0, Math.PI * 2);
      g.fill();
      g.fillRect(rx + rw * 0.30, ry + rh * 0.50, rw * 0.40, rh * 0.32);
    }
    if (canFilter) g.filter = 'none';
    g.restore();

    // Rich warm dark sepia/amber multiply so fire arc stays gold-orange without clipping white
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = 'rgba(136, 78, 34, 0.36)';
    g.fillRect(0, 0, w, h);
    g.restore();

    // Warm dark studio vignette (outer vignette bumped to 0.72 / 0.46 mid)
    const vg = g.createRadialGradient(w * 0.50, h * 0.46, w * 0.14, w * 0.50, h * 0.50, Math.hypot(w, h) * 0.62);
    vg.addColorStop(0.0, 'rgba(30, 16, 6, 0.0)');
    vg.addColorStop(0.55, 'rgba(22, 11, 4, 0.46)');
    vg.addColorStop(1.0, 'rgba(10, 4, 2, 0.72)');
    g.fillStyle = vg;
    g.fillRect(0, 0, w, h);
    entry.sig = sig;
    return entry.c;
  }

  // Subdivided affine-triangle quad warp (draws src image into convex quad [tl, tr, bl, br] with zero cracks)
  function drawQuadImage(ctx, img, tl, tr, bl, br, grid = 6) {
    if (!ready(img)) return;
    const iw = imgW(img), ih = imgH(img);
    const lerpPt = (u, v) => {
      const topX = tl[0] + (tr[0] - tl[0]) * u;
      const topY = tl[1] + (tr[1] - tl[1]) * u;
      const botX = bl[0] + (br[0] - bl[0]) * u;
      const botY = bl[1] + (br[1] - bl[1]) * u;
      return [topX + (botX - topX) * v, topY + (botY - topY) * v];
    };
    const drawTri = (s0, s1, s2, d0, d1, d2) => {
      const sx1 = s1[0] - s0[0], sy1 = s1[1] - s0[1];
      const sx2 = s2[0] - s0[0], sy2 = s2[1] - s0[1];
      const det = sx1 * sy2 - sy1 * sx2;
      if (Math.abs(det) < 1e-4) return;
      const a = ((d1[0] - d0[0]) * sy2 - (d2[0] - d0[0]) * sy1) / det;
      const b = ((d1[1] - d0[1]) * sy2 - (d2[1] - d0[1]) * sy1) / det;
      const c = (sx1 * (d2[0] - d0[0]) - sx2 * (d1[0] - d0[0])) / det;
      const d = (sx1 * (d2[1] - d0[1]) - sx2 * (d1[1] - d0[1])) / det;
      const e = d0[0] - a * s0[0] - c * s0[1];
      const f = d0[1] - b * s0[0] - d * s0[1];
      // Expand clip triangle ~0.65px from centroid so adjacent cells have zero subpixel hairline seams
      const cx = (d0[0] + d1[0] + d2[0]) / 3;
      const cy = (d0[1] + d1[1] + d2[1]) / 3;
      const exp = p => {
        const dx = p[0] - cx, dy = p[1] - cy;
        const len = Math.hypot(dx, dy) || 1;
        return [p[0] + (dx / len) * 0.65, p[1] + (dy / len) * 0.65];
      };
      const e0 = exp(d0), e1 = exp(d1), e2 = exp(d2);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(e0[0], e0[1]);
      ctx.lineTo(e1[0], e1[1]);
      ctx.lineTo(e2[0], e2[1]);
      ctx.closePath();
      ctx.clip();
      ctx.transform(a, b, c, d, e, f);
      ctx.drawImage(img, 0, 0);
      ctx.restore();
    };
    ctx.save();
    setHQ(ctx);
    for (let gy = 0; gy < grid; gy++) {
      const v0 = gy / grid, v1 = (gy + 1) / grid;
      for (let gx = 0; gx < grid; gx++) {
        const u0 = gx / grid, u1 = (gx + 1) / grid;
        const d00 = lerpPt(u0, v0), d10 = lerpPt(u1, v0);
        const d01 = lerpPt(u0, v1), d11 = lerpPt(u1, v1);
        const s00 = [u0 * iw, v0 * ih], s10 = [u1 * iw, v0 * ih];
        const s01 = [u0 * iw, v1 * ih], s11 = [u1 * iw, v1 * ih];
        drawTri(s00, s10, s11, d00, d10, d11);
        drawTri(s00, s11, s01, d00, d11, d01);
      }
    }
    ctx.restore();
  }

  // Pre-composite a photo into gold-frame.webp (1024x836) inner aperture with zero edge seams
  function getFramedPictureBuf(key, photoImg, goldFrame, warmPaperTint = false) {
    if (!ready(goldFrame) || !ready(photoImg)) return null;
    const fw = goldFrame.naturalWidth, fh = goldFrame.naturalHeight;
    const sig = `${fw}x${fh}|${photoImg.src}|${goldFrame.src}|${warmPaperTint ? 1 : 0}|v4`;
    const entry = getBuf(`framed_${key}`, fw, fh);
    if (entry.sig === sig) return entry.c;
    const g = entry.ctx;
    g.clearRect(0, 0, fw, fh);
    // Inner aperture slightly tucked under opaque gold bezel so zero transparent gap ever appears
    const tl = [272, 256], tr = [853, 245], bl = [310, 733], br = [872, 660];
    if (warmPaperTint && typeof g.filter === 'string') {
      g.save();
      g.filter = 'brightness(0.94) contrast(0.90)';
      drawQuadImage(g, photoImg, tl, tr, bl, br, 6);
      g.filter = 'none';
      g.restore();
    } else {
      drawQuadImage(g, photoImg, tl, tr, bl, br, 6);
    }
      if (warmPaperTint) {
      g.save();
      g.beginPath();
      g.moveTo(tl[0], tl[1]); g.lineTo(tr[0], tr[1]); g.lineTo(br[0], br[1]); g.lineTo(bl[0], bl[1]);
      g.closePath();
      g.clip();
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = 'rgba(208, 188, 172, 0.16)';
      g.fillRect(0, 0, fw, fh);
      g.restore();
    }
    g.drawImage(goldFrame, 0, 0, fw, fh);
    entry.sig = sig;
    return entry.c;
  }

  // Split grandparents-clean.webp (1024x584) cleanly into independent Grandfather & Grandmother layers
  function getSplitGrandparents(gpImg) {
    if (!ready(gpImg)) return { gf: null, gm: null, gmJoin: null };
    const gw = gpImg.naturalWidth, gh = gpImg.naturalHeight;
    const sig = `${gw}x${gh}|${gpImg.src}|splitV3`;
    const gfEnt = getBuf('gp_gf', gw, gh);
    const gmEnt = getBuf('gp_gm', gw, gh);
    const gmJoinEnt = getBuf('gp_gm_join', gw, gh);
    if (gfEnt.sig === sig && gmEnt.sig === sig && gmJoinEnt.sig === sig) {
      return { gf: gfEnt.c, gm: gmEnt.c, gmJoin: gmJoinEnt.c };
    }

    const splitX = gw * (342 / 1024);
    const fz = gw * (10 / 1024);

    // Grandfather (left figure) — cleanly feathered into overlap zone
    const gf = gfEnt.ctx;
    gf.clearRect(0, 0, gw, gh);
    gf.drawImage(gpImg, 0, 0, gw, gh);
    gf.save();
    gf.globalCompositeOperation = 'destination-in';
    const gfMask = gf.createLinearGradient(splitX - fz * 0.6, 0, splitX + fz * 0.6, 0);
    gfMask.addColorStop(0.0, 'rgba(255,255,255,1)');
    gfMask.addColorStop(1.0, 'rgba(255,255,255,0)');
    gf.fillStyle = gfMask;
    gf.fillRect(0, 0, gw, gh);
    gf.restore();
    gfEnt.sig = sig;

    // Grandmother joined mask — stays 100% opaque 18px LEFT past splitX UNDER Grandfather (zero 0.75-alpha crack!)
    const gmJ = gmJoinEnt.ctx;
    gmJ.clearRect(0, 0, gw, gh);
    gmJ.drawImage(gpImg, 0, 0, gw, gh);
    gmJ.save();
    gmJ.globalCompositeOperation = 'destination-in';
    const gmMask = gmJ.createLinearGradient(splitX - fz * 2.2, 0, splitX - fz * 1.1, 0);
    gmMask.addColorStop(0.0, 'rgba(255,255,255,0)');
    gmMask.addColorStop(1.0, 'rgba(255,255,255,1)');
    gmJ.fillStyle = gmMask;
    gmJ.fillRect(0, 0, gw, gh);
    gmJ.restore();
    gmJoinEnt.sig = sig;

    // Grandmother solo entrance (with mirrored left sleeve silhouette; faded out as gf enters!)
    const gm = gmEnt.ctx;
    gm.clearRect(0, 0, gw, gh);
    gm.drawImage(gmJoinEnt.c, 0, 0, gw, gh);
    const extW = gw * (36 / 1024);
    const shTopY = gh * (276 / 584);
    gm.save();
    gm.beginPath();
    gm.moveTo(splitX + 6, shTopY);
    gm.quadraticCurveTo(splitX - extW * 0.85, shTopY + gh * 0.05, splitX - extW * 0.92, gh * 0.72);
    gm.lineTo(splitX - extW * 0.86, gh);
    gm.lineTo(splitX + 8, gh);
    gm.closePath();
    gm.clip();
    gm.translate(splitX * 2 + 12, 0);
    gm.scale(-1, 1);
    gm.drawImage(gpImg, 0, 0, gw, gh);
    gm.restore();
    gmEnt.sig = sig;

    return { gf: gfEnt.c, gm: gmEnt.c, gmJoin: gmJoinEnt.c };
  }

  // Cached clean parlor wall plate (preserves warm #c4b6aa wall-library.webp plaster; stamps 28x28 plaster patches over the 3 knob spots)
  function getCleanParlorWall(wallImg) {
    if (!ready(wallImg)) return null;
    const ww = wallImg.naturalWidth, wh = wallImg.naturalHeight;
    const sig = `${ww}x${wh}|${wallImg.src}|cleanWallV3`;
    const entry = getBuf('cleanParlorWall', ww, wh);
    if (entry.sig === sig) return entry.c;
    const g = entry.ctx;
    g.clearRect(0, 0, ww, wh);
    g.drawImage(wallImg, 0, 0, ww, wh);

    // Stamp tiny 28x28 warm plaster patches sampled from wallImg itself over the 3 brass knob spots
    const knobs = [[0.198, 0.045], [0.508, 0.055], [0.764, 0.065]];
    const patchSz = 28;
    const srcX = Math.round(ww * 0.26);
    const srcY = Math.round(wh * 0.12);
    for (const [kx, ky] of knobs) {
      const dx = Math.round(ww * kx - patchSz * 0.5);
      const dy = Math.round(wh * ky - patchSz * 0.5);
      g.save();
      g.beginPath();
      g.arc(ww * kx, wh * ky, patchSz * 0.55, 0, Math.PI * 2);
      g.clip();
      g.drawImage(wallImg, srcX, srcY, patchSz, patchSz, dx, dy, patchSz, patchSz);
      g.restore();
    }
    entry.sig = sig;
    return entry.c;
  }

  // Cached luma-thresholded & edge-feathered real fire sprite (melts pure black bg & eliminates rectangular edge seams!)
  function getFeatheredFireSprite(key, img, lumaLo = 20, lumaHi = 74) {
    if (!ready(img)) return null;
    const sw = Math.min(720, img.naturalWidth);
    const sh = Math.round(sw * (img.naturalHeight / Math.max(1, img.naturalWidth)));
    const sig = `${sw}x${sh}|${img.src}|${lumaLo}|${lumaHi}|v2`;
    const entry = getBuf(`fireSp_${key}`, sw, sh);
    if (entry.sig === sig) return entry.c;
    const g = entry.ctx;
    g.clearRect(0, 0, sw, sh);
    g.drawImage(img, 0, 0, sw, sh);
    try {
      const id = g.getImageData(0, 0, sw, sh);
      const d = id.data;
      const denom = Math.max(1, lumaHi - lumaLo);
      for (let y = 0; y < sh; y++) {
        const vy = y / sh;
        // Strong smooth cosine edge feather + soft bottom trim (zero straight cut lines anywhere!)
        const fy = Math.pow(Math.min(1, vy / 0.22), 1.5) * Math.pow(Math.min(1, (1 - vy) / 0.26), 1.5);
        for (let x = 0; x < sw; x++) {
          const idx = (y * sw + x) * 4;
          const vx = x / sw;
          const fx = Math.pow(Math.min(1, vx / 0.20), 1.5) * Math.pow(Math.min(1, (1 - vx) / 0.20), 1.5);
          const rx = (vx - 0.5) / 0.50;
          const ry = (vy - 0.50) / 0.50;
          const radFade = Math.pow(clamp(1 - Math.hypot(rx, ry) * 0.76), 1.05);
          const luma = 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
          const lt = clamp((luma - lumaLo) / denom);
          const gain = lt * fx * fy * radFade;
          d[idx] = Math.min(255, d[idx] * (0.96 + 0.18 * lt) * gain);
          d[idx + 1] = Math.min(255, d[idx + 1] * (0.86 + 0.16 * lt) * gain);
          d[idx + 2] = Math.min(255, d[idx + 2] * (0.58 + 0.12 * lt) * gain);
          d[idx + 3] = Math.round(255 * Math.min(1, gain * 1.25));
        }
      }
      g.putImageData(id, 0, 0);
    } catch (_) {
      // fallback if canvas tainted
    }
    entry.sig = sig;
    return entry.c;
  }

  // Soft ambient glow backing behind Ponzi during opening fire (zero blobby rings/circles!)
  function drawOpeningFireBack(ctx, w, h, r, fireWild) {
    if (r > 62.05) return;
    const fade = 1 - smooth(span(r, 60.28, 61.95));
    if (fade <= 0.01) return;
    const p = smooth(span(r, 60.00, 61.95));
    const tLocal = r - 60.00;

    // 1. Warm amber-orange ambient shadow wash (grounds the fiery left third without blowing white)
    ctx.save();
    ctx.globalAlpha = clamp(fade * 0.86);
    const baseWash = ctx.createRadialGradient(w * (0.10 - p * 0.05), h * 0.48, 8, w * (0.16 - p * 0.06), h * 0.48, w * 0.62);
    baseWash.addColorStop(0.00, 'rgba(235, 96, 10, 0.68)');
    baseWash.addColorStop(0.38, 'rgba(175, 52, 6, 0.36)');
    baseWash.addColorStop(0.75, 'rgba(110, 26, 4, 0.14)');
    baseWash.addColorStop(1.00, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = baseWash;
    ctx.fillRect(0, 0, w * 0.88, h);
    ctx.restore();

    // 2. Primary roaring wildfire wall rotated vertically along left edge (screen blend, counter-rising!)
    const spW = getFeatheredFireSprite('wild_back', fireWild, 18, 72);
    if (spW) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(fade * 0.94);
      const sway = Math.sin(tLocal * 7.8) * 0.025;
      const liftY = -tLocal * h * 0.14;
      // Wide fiery wall anchored left edge spanning y=-0.1..1.1h
      ctx.translate(w * (0.14 - p * 0.16), h * 0.56 + liftY * 0.35);
      ctx.rotate(1.42 + sway);
      ctx.drawImage(spW, -h * 0.76, -w * 0.36, h * 1.52, w * 0.72);
      ctx.restore();

      // Secondary hot incandescent golden core hugging x=0..0.24w (double-pass bright core matches REF 60.20s!)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(fade * 0.96);
      ctx.translate(w * (0.05 - p * 0.10), h * 0.50 - tLocal * h * 0.09);
      ctx.rotate(1.50 - sway * 0.8);
      ctx.scale(-1, 1);
      ctx.drawImage(spW, -h * 0.74, -w * 0.25, h * 1.48, w * 0.50);
      ctx.restore();

      // Tertiary roaring bright amber-yellow ridge right along x=0.05..0.22w
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(fade * 0.86);
      ctx.translate(w * (0.08 - p * 0.14), h * 0.58 - tLocal * h * 0.12);
      ctx.rotate(1.42 + sway * 0.6);
      ctx.drawImage(spW, -h * 0.66, -w * 0.20, h * 1.32, w * 0.40);
      ctx.restore();
    }
  }

  // Photorealistic curling flame tendrils & embers wrapping IN FRONT of Ponzi's paper/hat/shoulder & right wall!
  function drawOpeningFireFront(ctx, w, h, r, fireWild, fireTongues) {
    if (r > 62.05) return;
    const fade = 1 - smooth(span(r, 60.26, 61.95));
    if (fade <= 0.01) return;
    const p = smooth(span(r, 60.00, 61.95));
    const tLocal = r - 60.00;
    const spW = getFeatheredFireSprite('wild_front', fireWild, 22, 82);
    const spT = getFeatheredFireSprite('tongues', fireTongues, 24, 88);

    // 1. Lacy wildfire wisps sweeping diagonally across Ponzi's newspaper, left shoulder, and hat brim
    if (spW) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(fade * 0.58);
      ctx.translate(w * (0.24 - p * 0.25), h * 0.52 - tLocal * h * 0.16);
      ctx.rotate(1.18 + Math.sin(tLocal * 9.2 + 1.1) * 0.03);
      ctx.scale(-1, 1);
      ctx.drawImage(spW, -h * 0.68, -w * 0.30, h * 1.36, w * 0.60);
      ctx.restore();

      // Delicate translucent ember veil curling over top-right wall (0.55..0.95w, zero clip!)
      const veilA = (1 - smooth(span(r, 60.15, 61.15))) * 0.28;
      if (veilA > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = veilA;
        ctx.translate(w * (0.64 - p * 0.20), h * 0.36 - tLocal * h * 0.12);
        ctx.rotate(0.42);
        ctx.drawImage(spW, -w * 0.44, -h * 0.38, w * 0.88, h * 0.76);
        ctx.restore();
      }
    }

    // 2. Sharp organic flame tongues curling LEFT-UP along the unified -168 deg flow vector!
    if (spT) {
      const tA = (1 - smooth(span(r, 60.20, 61.42))) * 0.72;
      if (tA > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = tA;
        ctx.translate(w * (0.24 - p * 0.24), h * 0.84 - tLocal * h * 0.10);
        ctx.rotate(-0.22 + Math.sin(tLocal * 10.4) * 0.03);
        ctx.scale(-1, 1);
        ctx.drawImage(spT, -w * 0.26, -h * 0.66, w * 0.52, h * 0.78);
        ctx.restore();
      }
    }

    // 3. Hot drifting ember/firefly streaks LOCKED onto measured REF optical-flow vector (-168 deg: LEFT + slightly UP!)
    // Velocity decelerates cleanly from mag 12.4 -> 4.6 across 60.00 -> 61.50s (zero mismatched trail angle!)
    const flowAngBase = -168.0 * Math.PI / 180;
    const flowDisp = tLocal * (0.42 - 0.10 * clamp(tLocal));
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 40; i++) {
      const s = i * 5.71 + 1.3;
      const spdMul = 0.68 + hash(s + 1) * 0.68;
      const ang = flowAngBase + (hash(s + 6) - 0.5) * 0.14; // tight ±4° spread along exact -168° vector!
      const dxDir = Math.cos(ang); // ~ -0.978 (LEFT)
      const dyDir = Math.sin(ang); // ~ -0.208 (slightly UP)
      const baseX = hash(s) * 1.18 - 0.04;
      const baseY = hash(s + 2) * 1.06 - 0.03;
      const dist = flowDisp * spdMul;
      const px = ((((baseX + dxDir * dist) % 1.16) + 1.16) % 1.16) - 0.08;
      const py = ((((baseY + dyDir * dist) % 1.12) + 1.12) % 1.12) - 0.06;
      const streakLen = Math.max(2.5, h * (0.006 + hash(s + 4) * 0.015) * (0.65 + 0.55 * fade));
      const streakTh = Math.max(0.9, h * (0.0014 + hash(s + 4) * 0.0022));
      const a = fade * (0.40 + 0.48 * hash(s + 5)) * clamp(1.18 - px * 0.72);
      if (a <= 0.02) continue;
      ctx.fillStyle = i % 3 === 0 ? `rgba(255,246,170,${a.toFixed(3)})` : `rgba(255,146,28,${a.toFixed(3)})`;
      ctx.beginPath();
      // Trail axis ALWAYS aligned strictly parallel to the exact velocity vector!
      ctx.ellipse(px * w, py * h, streakLen, streakTh, ang, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Unified Continuous Room Wall + 3 Perspective Gold Frames + Right Walnut Wall-Break (ZERO left divider pole!)
  function drawParlorWallAndFrames(ctx, w, h, wallImg, framedBufs, camX, camY, camZoom, camRot = 0, flattenP = 0, wallBlur = 0, worldShiftX = 0, skipFrame1 = false) {
    const canFilter = typeof ctx.filter === 'string';
    const cleanWall = getCleanParlorWall(wallImg);
    const wallLeftWx = skipFrame1 ? -0.34 : -0.30;
    const wallRightWx = 0.96;
    const wallZoom = 1 + (camZoom - 1) * 0.90;
    const wxToWallSx = wx => w * (0.50 + worldShiftX + (wx - camX) * wallZoom);
    const wyToWallSy = wy => h * (0.50 + (wy - camY) * wallZoom);

    const sxLeft = wxToWallSx(wallLeftWx);
    const sxRight = wxToWallSx(wallRightWx);
    if (sxRight < -w * 0.15 || sxLeft > w * 1.15) return { sxLeft, sxRight };

    // Use offscreen feather buffer ONLY when the left wall edge enters the screen (smooth blend into crimson Merchant stage!)
    const useFeather = sxLeft > 0;
    const target = useFeather ? getBuf('parlorWallBuf', w, h) : null;
    const dc = useFeather ? target.ctx : ctx;
    if (useFeather) dc.clearRect(0, 0, w, h);

    dc.save();
    if (Math.abs(camRot) > 0.0005) {
      dc.translate(w * 0.5, h * 0.5);
      dc.rotate(camRot);
      dc.translate(-w * 0.5, -h * 0.5);
    }

    // Clip to parlor room panel [sxLeft .. sxRight]
    dc.save();
    dc.beginPath();
    dc.rect(sxLeft, -h * 0.5, sxRight - sxLeft, h * 2.0);
    dc.clip();

    const tileW = w * wallZoom;
    const tileH = h * wallZoom;
    const baseTileX = wxToWallSx(0.0);
    const baseTileY = wyToWallSy(0.0);

    // Warm plaster base fill (#c4b6aa) & walnut floor fill below credenza
    dc.fillStyle = '#c4b6aa';
    dc.fillRect(sxLeft - 4, -h * 0.5, (sxRight - sxLeft) + 8, h * 2.0);
    dc.fillStyle = '#180807';
    dc.fillRect(sxLeft - 4, baseTileY + tileH * 0.60, (sxRight - sxLeft) + 8, h * 1.5);

    const wallBlurBucket = wallBlur > 2.2 ? (wallBlur > 4.6 ? 5 : 3) : (wallBlur > 0.6 ? 1 : 0);
    if (ready(cleanWall)) {
      let wallSrc = cleanWall;
      if (canFilter && wallBlurBucket > 0) {
        const wbW = Math.max(128, Math.round(imgW(cleanWall) * 0.5));
        const wbH = Math.max(72, Math.round(imgH(cleanWall) * 0.5));
        const wb = getBuf(`cleanWallBlur_${wallBlurBucket}`, wbW, wbH);
        const wSig = `${imgW(cleanWall)}x${imgH(cleanWall)}|${wallBlurBucket}`;
        if (wb.sig !== wSig) {
          wb.ctx.clearRect(0, 0, wbW, wbH);
          wb.ctx.filter = `blur(${(wallBlurBucket * 0.5).toFixed(1)}px)`;
          wb.ctx.drawImage(cleanWall, 0, 0, wbW, wbH);
          wb.ctx.filter = 'none';
          wb.sig = wSig;
        }
        wallSrc = wb.c;
      }
      setHQ(dc);
      dc.drawImage(wallSrc, baseTileX, baseTileY, tileW, tileH);
      // Seamless mirrored extension on left [-1 .. 0] and right [1 .. 1.15]
      dc.save();
      dc.translate(baseTileX, baseTileY);
      dc.scale(-1, 1);
      dc.drawImage(wallSrc, 0, 0, tileW, tileH);
      dc.restore();
      dc.save();
      dc.translate(baseTileX + tileW * 2, baseTileY);
      dc.scale(-1, 1);
      dc.drawImage(wallSrc, 0, 0, tileW, tileH);
      dc.restore();
    }

    if (skipFrame1) {
      dc.fillStyle = 'rgba(198, 176, 154, 0.14)';
      dc.fillRect(sxLeft - 4, -h * 0.5, (sxRight - sxLeft) + 8, h * 2.0);
    }

    const roomVig = dc.createRadialGradient(w * 0.5, h * 0.45, w * 0.12, w * 0.5, h * 0.5, w * 0.85);
    roomVig.addColorStop(0.0, 'rgba(255,248,238,0.03)');
    roomVig.addColorStop(1.0, 'rgba(18,10,8,0.14)');
    dc.fillStyle = roomVig;
    dc.fillRect(sxLeft, -h * 0.5, sxRight - sxLeft, h * 2.0);

    // Draw the 3 framed pictures anchored to wall-library.webp brass knobs
    const fwWorld = 0.258;
    const fhWorld = fwWorld * (836 / 1024) * (w / h);
    const frameSpecs = [
      { buf: framedBufs[0], wx: 0.198, wy: 0.045 },
      { buf: framedBufs[1], wx: 0.508, wy: 0.055 },
      { buf: framedBufs[2], wx: 0.764, wy: 0.065 }
    ];

    for (let i = 0; i < frameSpecs.length; i++) {
      if (skipFrame1 && i === 0) continue;
      const sp = frameSpecs[i];
      if (!sp.buf) continue;
      const knobSx = w * (0.50 + worldShiftX + (sp.wx - camX) * camZoom);
      const knobSy = h * (0.50 + (sp.wy - camY) * camZoom);
      const drawW = fwWorld * w * camZoom;
      const drawH = fhWorld * h * camZoom;
      const fx = knobSx - 0.559 * drawW;
      const fy = knobSy - 0.018 * drawH;
      if (fx > sxRight + drawW * 0.2 || fx + drawW < sxLeft - drawW * 0.2) continue;

      let frameSrc = sp.buf;
      if (canFilter && wallBlurBucket > 0) {
        const fwB = Math.max(96, Math.round(sp.buf.width * 0.5));
        const fhB = Math.max(72, Math.round(sp.buf.height * 0.5));
        const fb = getBuf(`frameBlur_${i}_${wallBlurBucket}`, fwB, fhB);
        const fSig = `${sp.buf.width}x${sp.buf.height}|${wallBlurBucket}`;
        if (fb.sig !== fSig) {
          fb.ctx.clearRect(0, 0, fwB, fhB);
          fb.ctx.filter = `blur(${(wallBlurBucket * 0.45).toFixed(1)}px)`;
          fb.ctx.drawImage(sp.buf, 0, 0, fwB, fhB);
          fb.ctx.filter = 'none';
          fb.sig = fSig;
        }
        frameSrc = fb.c;
      }
      dc.save();
      if (flattenP > 0.02) {
        const sLift = flattenP * drawH * 0.042;
        const tl = [fx, fy], tr = [fx + drawW, fy - sLift * 0.2];
        const bl = [fx, fy + drawH], br = [fx + drawW, fy + drawH + sLift];
        dc.save();
        dc.fillStyle = 'rgba(18, 8, 4, 0.28)';
        dc.beginPath();
        dc.moveTo(fx + drawW * 0.22, fy + drawH * 0.25);
        dc.lineTo(fx + drawW * 0.87, fy + drawH * 0.25);
        dc.lineTo(fx + drawW * 0.90, fy + drawH * 0.88 + sLift);
        dc.lineTo(fx + drawW * 0.26, fy + drawH * 0.93);
        dc.closePath();
        dc.fill();
        dc.restore();
        drawQuadImage(dc, frameSrc, tl, tr, bl, br, 2);
      } else {
        // Fast translucent drop shadow behind frame (zero software shadowBlur overhead!)
        dc.fillStyle = 'rgba(18, 8, 4, 0.34)';
        dc.fillRect(fx + drawW * 0.020, fy + drawH * 0.028, drawW, drawH);
        dc.drawImage(frameSrc, fx, fy, drawW, drawH);
      }
      dc.restore();
    }
    dc.restore(); // end parlor room clip

    // Keep right-side walnut doorframe molding ONLY when it's on screen (Act 2 wall-break)
    const trimW = Math.max(10, w * 0.022 * Math.min(1.25, wallZoom));
    if (sxRight > -trimW * 2 && sxRight < w + trimW * 2) {
      dc.save();
      const outG = dc.createLinearGradient(sxRight, 0, sxRight + trimW * 1.6, 0);
      outG.addColorStop(0.0, 'rgba(6, 2, 2, 0.85)');
      outG.addColorStop(1.0, 'rgba(6, 2, 2, 0)');
      dc.fillStyle = outG;
      dc.fillRect(sxRight, 0, trimW * 1.6, h);
      const x0 = sxRight - trimW;
      const wg = dc.createLinearGradient(x0, 0, x0 + trimW, 0);
      wg.addColorStop(0.00, 'rgba(20, 8, 6, 0)');
      wg.addColorStop(0.22, '#2d120c');
      wg.addColorStop(0.55, '#1d0a09');
      wg.addColorStop(0.85, '#120504');
      wg.addColorStop(1.00, '#070202');
      dc.fillStyle = wg;
      dc.fillRect(x0, 0, trimW, h);
      dc.fillStyle = 'rgba(110, 68, 44, 0.28)';
      dc.fillRect(x0 + trimW * 0.34, 0, Math.max(1.5, trimW * 0.08), h);
      dc.restore();
    }
    dc.restore();

    if (useFeather) {
      // Soft feather mask along left edge [sxLeft .. sxLeft + 0.16w] — NO hard vertical pole!
      const fW = w * 0.16;
      dc.save();
      dc.globalCompositeOperation = 'destination-in';
      const fg = dc.createLinearGradient(sxLeft, 0, sxLeft + fW, 0);
      fg.addColorStop(0.0, 'rgba(255,255,255,0)');
      fg.addColorStop(1.0, 'rgba(255,255,255,1)');
      dc.fillStyle = fg;
      dc.fillRect(0, 0, sxLeft + fW, h);
      dc.fillStyle = '#fff';
      dc.fillRect(sxLeft + fW - 1, 0, w - (sxLeft + fW) + 2, h);
      dc.restore();
      ctx.drawImage(target.c, 0, 0);
    }
    return { sxLeft, sxRight };
  }

  // Word-by-word or single tilted script pop with upward vertical reveal + soft overshoot bounce
  function drawTiltedPopWord(ctx, drawFn, w, h, p, size) {
    const prog = clamp(p);
    if (prog <= 0.005) return;
    const oy = (1 - easeOutBackSoft(prog, 1.20)) * size * 0.38;
    const a = clamp(prog * 2.4);
    ctx.save();
    ctx.globalAlpha *= a;
    drawFn(ctx, oy);
    ctx.restore();
  }

  function getCrimsonArch(archImg, w, h) {
    const sig = `${w}x${h}|${ready(archImg) ? archImg.src : 'none'}|v5`;
    const entry = getBuf('crimsonArch', w, h);
    if (entry.sig === sig) return entry.c;
    const g = entry.ctx;
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#140101';
    g.fillRect(0, 0, w, h);
    if (ready(archImg)) drawCover(g, archImg, w, h, 1.04, 0, 0, 1.1, 0.92);
    g.save();
    g.globalCompositeOperation = 'multiply';
    const mg = g.createRadialGradient(w * 0.50, h * 0.36, w * 0.04, w * 0.50, h * 0.45, Math.hypot(w, h) * 0.62);
    mg.addColorStop(0.0, '#e81410');
    mg.addColorStop(0.42, '#a80606');
    mg.addColorStop(0.85, '#360202');
    mg.addColorStop(1.0, '#0d0101');
    g.fillStyle = mg;
    g.fillRect(0, 0, w, h);
    g.restore();

    const bg = g.createRadialGradient(w * 0.50, h * 0.30, w * 0.01, w * 0.50, h * 0.34, h * 0.52);
    bg.addColorStop(0.0, 'rgba(220, 18, 10, 0.32)');
    bg.addColorStop(0.55, 'rgba(155, 10, 8, 0.14)');
    bg.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    entry.sig = sig;
    return entry.c;
  }

  function drawMoodyCrimsonStage(ctx, w, h, sec, warmIntensity = 1.0, extraFire = false) {
    const bg = ctx.createRadialGradient(w * 0.48, h * 0.50, w * 0.04, w * 0.50, h * 0.50, Math.hypot(w, h) * 0.62);
    bg.addColorStop(0.0, `rgba(${Math.round(44 * warmIntensity)}, 10, 8, 1)`);
    bg.addColorStop(0.55, '#120404');
    bg.addColorStop(1.0, '#040101');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const blobs = [
      [0.18, 0.25, 0.24, 'rgba(175,38,16,0.13)'],
      [0.82, 0.72, 0.28, 'rgba(215,68,16,0.16)'],
      [0.12, 0.78, 0.22, 'rgba(195,52,14,0.12)'],
      [0.65, 0.28, 0.22, 'rgba(130,22,16,0.12)']
    ];
    if (extraFire) {
      blobs.push([0.82, 0.74, 0.34, 'rgba(235,92,16,0.26)']);
      blobs.push([0.64, 0.85, 0.28, 'rgba(220,76,14,0.22)']);
    }
    for (let i = 0; i < blobs.length; i++) {
      const [bx, by, br, col] = blobs[i];
      const px = (bx + Math.sin(sec * 0.35 + i * 2.1) * 0.03) * w;
      const py = (by + Math.cos(sec * 0.28 + i * 1.4) * 0.03) * h;
      const rg = ctx.createRadialGradient(px, py, 2, px, py, br * h);
      rg.addColorStop(0, col);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  // True 3D perspective camera projection helper (focalLength in px-normalized height units)
  // Maps world plane depth z (<0 behind hero, 0 hero, >0 foreground) to exact scale & parallax shift
  function plane3DTransform(z, cam, w, h) {
    const focal = h * 1.35;
    const dz = Math.max(h * 0.25, focal - z + cam.z * h);
    const persp = focal / dz;
    const px = (-cam.x * w + Math.sin(cam.rotY) * (z * 0.92)) * persp;
    const py = (-cam.y * h + Math.sin(cam.rotX) * (z * 0.92)) * persp;
    return { scale: persp, dx: px, dy: py, rot: cam.rotZ * (1 + z / (h * 4.5)) };
  }

  // Crisp 3D snowy/ash floating dust flakes (60%) + soft out-of-focus bokeh (40%) with genuine depth parallax
  function drawDustMotes(ctx, w, h, sec, count, warm = true, cam3D = null) {
    // Cached 64x64 soft bokeh circle sprite (zero per-frame createRadialGradient allocations!)
    const bkEnt = getBuf('bokehDot_v1', 64, 64);
    if (bkEnt.sig !== 'ready') {
      const bg = bkEnt.ctx;
      bg.clearRect(0, 0, 64, 64);
      const rg = bg.createRadialGradient(32, 32, 0, 32, 32, 32);
      rg.addColorStop(0.0, 'rgba(255,244,218,0.85)');
      rg.addColorStop(0.45, 'rgba(255,232,188,0.32)');
      rg.addColorStop(1.0, 'rgba(255,220,170,0.0)');
      bg.fillStyle = rg;
      bg.fillRect(0, 0, 64, 64);
      bkEnt.sig = 'ready';
    }
    const bokehSprite = bkEnt.c;
    const n = Math.max(8, count);
    ctx.save();
    for (let i = 0; i < n; i++) {
      const seed = i * 3.71 + 1.1;
      const isCrisp = hash(seed + 41.2) < 0.60;
      const zNorm = (hash(seed + 63.4) - 0.35) * 1.15; // depth layer: -0.40 (far) .. +0.75 (near)
      const pDepth = 0.55 + zNorm * 0.85;
      const pShiftX = cam3D ? (-cam3D.x * w * 0.38 + Math.sin(cam3D.rotY) * w * 0.14) * zNorm : 0;
      const pShiftY = cam3D ? (-cam3D.y * h * 0.42 + Math.sin(cam3D.rotX) * h * 0.16) * zNorm : 0;
      const xBase = hash(seed) * 1.16 - 0.08;
      const xDrift = sec * (0.005 + hash(seed + 3.3) * 0.011) * pDepth;
      const flutter = Math.sin(sec * (0.65 + hash(seed + 5.1) * 0.55) + seed) * 0.014 * pDepth;
      const x = (((xBase + xDrift + flutter) % 1.16) + 1.16) % 1.16 * w - w * 0.08 + pShiftX;
      const ySpeed = (0.020 + hash(seed + 11.7) * 0.032) * pDepth;
      const yWave = Math.sin(sec * 2.1 + seed) * 0.008 * h * pDepth;
      const y = (((hash(seed + 19.3) - sec * ySpeed) % 1.12) + 1.12) % 1.12 * h - h * 0.06 + yWave + pShiftY;
      const twinkle = 0.60 + 0.40 * Math.sin(sec * (0.9 + (i % 4) * 0.38) + seed * 1.7);

      if (isCrisp) {
        const r = Math.max(0.8, (0.0011 + hash(seed + 7.7) * 0.0015) * h * (0.8 + pDepth * 0.4));
        const asp = 1.0 + hash(seed + 23.1) * 0.85;
        const a = (0.45 + hash(seed + 29.4) * 0.45) * twinkle;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(hash(seed + 31.8) * Math.PI + sec * 0.2);
        ctx.fillStyle = warm && (i % 11 === 0)
          ? `rgba(255,222,160,${(a * 0.82).toFixed(3)})`
          : `rgba(255,253,248,${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * asp, r, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        const r = Math.max(3.0, (0.0038 + hash(seed + 7.7) * 0.0090) * h * (0.75 + pDepth * 0.5));
        const a = (0.12 + hash(seed + 29.4) * 0.20) * twinkle;
        ctx.save();
        ctx.globalAlpha *= a;
        ctx.drawImage(bokehSprite, x - r, y - r, r * 2, r * 2);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawFireStreaks(ctx, w, h, sec, alpha, layer = 'back') {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha *= clamp(alpha);
    if (layer === 'back') {
      const haze = ctx.createLinearGradient(0, h, 0, h * 0.68);
      haze.addColorStop(0.0, 'rgba(220,85,12,0.22)');
      haze.addColorStop(1.0, 'rgba(220,85,12,0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, h * 0.68, w, h * 0.32);
    }
    const count = layer === 'back' ? 42 : 7;
    for (let i = 0; i < count; i++) {
      const s = i * 5.13 + (layer === 'back' ? 0.7 : 91.3);
      const baseX = ((hash(s) * 1.3 - 0.15) * w + sec * (90 + hash(s + 2) * 130)) % (w * 1.25) - w * 0.12;
      const baseY = h * (layer === 'back' ? (0.70 + hash(s + 9) * 0.28) : (0.85 + hash(s + 9) * 0.14));
      const len = w * (0.045 + hash(s + 4) * 0.15);
      const th = Math.max(1.2, h * (0.002 + hash(s + 13) * 0.0045));
      const ang = -(0.06 + hash(s + 17) * 0.15);
      ctx.save();
      ctx.translate(baseX, baseY);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgba(255,92,14,0.45)';
      ctx.beginPath(); ctx.ellipse(len * 0.5, 0, len * 0.52, th * 1.45, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,244,170,0.92)';
      ctx.beginPath(); ctx.ellipse(len * 0.55, 0, len * 0.36, th * 0.58, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawLeftFireFlicker(ctx, w, h, sec, alpha, fgWrap = false) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha *= clamp(alpha);
    const tongues = fgWrap ? 3 : 5;
    for (let i = 0; i < tongues; i++) {
      const flick = 0.72 + 0.28 * Math.sin(sec * (10.5 + i * 2.3) + i * 1.9);
      const cx = w * (fgWrap ? 0.06 : 0.02 + (i % 2) * 0.04);
      const cy = h * (0.18 + (i / tongues) * 0.68);
      const rad = w * (fgWrap ? 0.14 : 0.20) * flick;
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
      g.addColorStop(0.0, fgWrap ? 'rgba(255,152,24,0.30)' : 'rgba(255,172,30,0.58)');
      g.addColorStop(0.45, fgWrap ? 'rgba(220,76,12,0.14)' : 'rgba(220,76,8,0.32)');
      g.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w * 0.32, h);
    }
    ctx.restore();
  }

  function drawPipeSmokePlume(ctx, originX, originY, w, h, sec, progress) {
    if (progress <= 0.01) return;
    const canFilter = typeof ctx.filter === 'string';
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    if (canFilter) ctx.filter = `blur(${Math.max(4, h * 0.012).toFixed(1)}px)`;
    for (let i = 0; i < 12; i++) {
      const phase = ((sec * 0.65 + i / 12) % 1.0);
      const sx = originX + phase * w * 0.11 + Math.sin(phase * 5.2 + i) * w * 0.016;
      const sy = originY - phase * h * 0.18;
      const r = h * (0.025 + phase * 0.095);
      const a = progress * Math.sin(phase * Math.PI) * 0.20;
      if (a <= 0.005) continue;
      const sg = ctx.createRadialGradient(sx, sy, 1, sx, sy, r);
      sg.addColorStop(0.0, `rgba(222,228,236,${a.toFixed(3)})`);
      sg.addColorStop(1.0, 'rgba(200,210,224,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
    }
    if (canFilter) ctx.filter = 'none';
    ctx.restore();
  }

  function drawRadialZoomBlur(ctx, srcCanvas, w, h, zoomAmt, panBlurX = 0) {
    ctx.drawImage(srcCanvas, 0, 0, w, h);
    if (zoomAmt <= 0.005 && Math.abs(panBlurX) <= 0.004) return;
    const samples = 4;
    ctx.save();
    for (let i = 1; i <= samples; i++) {
      const f = i / samples;
      const sc = 1.0 + f * zoomAmt * 0.16;
      const dx = f * panBlurX * w * 0.11;
      ctx.globalAlpha = clamp((Math.max(zoomAmt, Math.abs(panBlurX)) * 0.34) / i, 0, 0.26);
      ctx.drawImage(srcCanvas, (w - w * sc) * 0.5 + dx, (h - h * sc) * 0.5, w * sc, h * sc);
    }
    ctx.restore();
  }

  // Organic distressed dry-brush yellow highlighter (smooth flat band, feathery ends, micro-speckle distress — zero sawtooth!)
  function drawBrushHighlight(ctx, x, y, width, height, color, progress, seed = 1) {
    if (progress <= 0.01) return;
    const drawW = width * clamp(progress);
    const col = color || '#f8fc04';
    const padX = Math.ceil(width * 0.08) + 12;
    const padY = 10;
    const bw = Math.max(8, Math.ceil(width + padX * 2));
    const bh = Math.max(8, Math.ceil(height + padY * 2));
    const buf = getBuf(`brushV2_${seed.toFixed(1)}`, bw, bh);
    if (buf.sig !== `${bw}x${bh}|${col}|${seed}`) {
      const g = buf.ctx;
      g.clearRect(0, 0, bw, bh);
      g.save();
      const ox = padX, oy = padY;
      // Layer 1: Smooth main marker body (subtle gentle wobble, NO sawtooth zig-zag!)
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(ox, oy + height * 0.08);
      for (let i = 0; i <= 12; i++) {
        const f = i / 12;
        const wob = (Math.sin(f * Math.PI * 3.0 + seed) * 0.032 + Math.cos(f * Math.PI * 5.0 + seed * 1.7) * 0.018);
        g.lineTo(ox + f * width, oy + height * (0.04 + wob));
      }
      g.quadraticCurveTo(ox + width + height * 0.14, oy + height * 0.50, ox + width, oy + height * 0.94);
      for (let i = 12; i >= 0; i--) {
        const f = i / 12;
        const wob = (Math.sin(f * Math.PI * 2.5 + seed * 2.1) * 0.032 + Math.cos(f * Math.PI * 4.5 + seed) * 0.018);
        g.lineTo(ox + f * width, oy + height * (0.94 + wob));
      }
      g.quadraticCurveTo(ox - height * 0.14, oy + height * 0.50, ox, oy + height * 0.08);
      g.closePath();
      g.fill();

      // Layer 2: Soft tapered dry-brush bristle strokes at both ends (organic rounded capsules)
      for (let b = 0; b < 14; b++) {
        const fy = 0.08 + (b / 13) * 0.84;
        const rH = Math.max(1.0, height * (0.032 + hash(seed * 13 + b) * 0.055));
        const extL = width * (0.015 + hash(seed * 19 + b) * 0.055);
        const extR = width * (0.015 + hash(seed * 23 + b) * 0.062);
        g.globalAlpha = 0.52 + hash(seed * 29 + b) * 0.45;
        g.beginPath();
        g.ellipse(ox - extL * 0.35, oy + height * fy, extL * 0.75, rH, 0, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.ellipse(ox + width + extR * 0.35, oy + height * fy, extR * 0.78, rH, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1.0;

      // Layer 3: Subtle organic speckled paint distress & micro-streaks (NO boxy fillRect holes!)
      g.globalCompositeOperation = 'destination-out';
      for (let s = 0; s < 58; s++) {
        const fx = 0.03 + hash(seed * 41 + s * 1.3) * 0.94;
        const fy = 0.14 + hash(seed * 47 + s * 2.1) * 0.72;
        const sx = ox + width * fx;
        const sy = oy + height * fy;
        const rx = 1.2 + hash(seed * 59 + s) * (width * 0.022);
        const ry = Math.max(0.6, height * (0.014 + hash(seed * 61 + s) * 0.034));
        g.globalAlpha = 0.25 + hash(seed * 73 + s) * 0.65;
        g.beginPath();
        g.ellipse(sx, sy, rx, ry, (hash(seed * 79 + s) - 0.5) * 0.14, 0, Math.PI * 2);
        g.fill();
      }
      // 3-4 tiny clustered authentic brush-gap speckles inside mid-stroke
      for (let c = 0; c < 4; c++) {
        const cx = ox + width * (0.14 + hash(seed * 97 + c) * 0.72);
        const cy = oy + height * (0.34 + hash(seed * 101 + c) * 0.34);
        for (let k = 0; k < 5; k++) {
          g.globalAlpha = 0.55 + hash(seed * 109 + c * 9 + k) * 0.42;
          g.beginPath();
          g.ellipse(
            cx + (hash(seed * 113 + k) - 0.5) * width * 0.06,
            cy + (hash(seed * 127 + k) - 0.5) * height * 0.22,
            1.4 + hash(seed * 131 + k) * 3.8,
            Math.max(0.9, height * 0.035),
            0, 0, Math.PI * 2
          );
          g.fill();
        }
      }
      g.restore();
      buf.sig = `${bw}x${bh}|${col}|${seed}`;
    }

    ctx.save();
    ctx.shadowColor = 'rgba(248,252,4,0.22)';
    ctx.shadowBlur = 7;
    const visW = Math.min(bw, padX + drawW + 10);
    ctx.drawImage(buf.c, 0, 0, visW, bh, x - padX, y - padY, visW, bh);
    ctx.restore();
  }

  // Burnished metallic gold serif renderer (works for ANY A-Z / a-z / 0-9 / punctuation!)
  // Uses exact pixel-sampled vertical gold->amber gradient + micro-grain texture + dark umber grounding shadow (NO neon halo!)
  function drawBurnishedGoldSerif(ctx, text, x, y, size, align = 'left', alpha = 1, opts = {}) {
    if (alpha <= 0.01 || !text) return;
    const scaleX = opts.scaleX ?? 0.90;
    const weight = opts.weight ?? 400;
    const italic = opts.italic ? 'italic ' : '';
    const customAccent = opts.accent || '#f4d324';
    const isDefaultGold = customAccent.toLowerCase() === '#f4d324';
    const [ar, ag, ab] = parseHex(customAccent, [244, 211, 36]);
    const fontStr = `${italic}${weight} ${size.toFixed(1)}px "Georgia", "Libre Baskerville", "Times New Roman", serif`;

    ctx.save();
    ctx.font = fontStr;
    const met = ctx.measureText(text);
    const estW = Math.max(size * 0.8, (met.width || size * 0.55 * text.length) * scaleX);
    const pad = Math.ceil(size * 0.35);
    const bw = Math.ceil(estW + pad * 2);
    const bh = Math.ceil(size * 1.55);

    const sb = getBuf('goldSerifScratch', bw, bh);
    const sctx = sb.ctx;
    sctx.clearRect(0, 0, bw, bh);
    sctx.save();
    const ox = align === 'center' ? bw * 0.5 : (align === 'right' ? bw - pad : pad);
    sctx.translate(ox, bh * 0.5);
    sctx.scale(scaleX, 1.0);
    sctx.font = fontStr;
    sctx.textAlign = align;
    sctx.textBaseline = 'middle';

    // Exact pixel-sampled vertical gold-to-amber gradient in em-relative local coords
    const yTop = -size * 0.48, yBot = size * 0.40;
    const grad = sctx.createLinearGradient(0, yTop, 0, yBot);
    if (isDefaultGold) {
      grad.addColorStop(0.00, '#f8d622');
      grad.addColorStop(0.24, '#ffe41c');
      grad.addColorStop(0.50, '#ffec1c');
      grad.addColorStop(0.78, '#f6d20c');
      grad.addColorStop(1.00, '#e2a906');
    } else {
      grad.addColorStop(0.00, rgbStr(ar * 0.98, ag * 0.96, ab * 0.85));
      grad.addColorStop(0.48, rgbStr(Math.min(255, ar + 14), Math.min(255, ag + 20), Math.min(255, ab + 12)));
      grad.addColorStop(1.00, rgbStr(ar * 0.85, ag * 0.72, ab * 0.25));
    }
    sctx.fillStyle = grad;
    sctx.fillText(text, 0, 0);

    // Subtle metallic grain texture strictly masked inside glyphs
    sctx.globalCompositeOperation = 'source-atop';
    const gp = sctx.createPattern(ensureTextGrain(), 'repeat');
    if (gp) {
      sctx.globalAlpha = 0.24;
      sctx.fillStyle = gp;
      sctx.fillRect(-bw, -bh, bw * 2, bh * 2);
    }
    // Delicate upper cap rim highlight
    const rim = sctx.createLinearGradient(0, yTop, 0, yTop + size * 0.28);
    rim.addColorStop(0.0, 'rgba(255,252,210,0.28)');
    rim.addColorStop(1.0, 'rgba(255,252,210,0)');
    sctx.globalAlpha = 1.0;
    sctx.fillStyle = rim;
    sctx.fillRect(-bw, -bh, bw * 2, bh * 2);
    sctx.restore();

    // Composite onto main stage with TWO-LAYER DARK UMBER GROUNDING SHADOW (no cheap neon halo!)
    const dx = x - ox;
    const dy = y - bh * 0.5;
    ctx.globalAlpha *= clamp(alpha);
    if (opts.ambientGlow) {
      ctx.shadowColor = opts.ambientGlow;
      ctx.shadowBlur = Math.min(40, size * 0.26);
      ctx.drawImage(sb.c, dx, dy);
    } else {
      ctx.shadowColor = 'rgba(18, 6, 2, 0.78)';
      ctx.shadowBlur = Math.min(20, size * 0.22);
      ctx.shadowOffsetY = size * 0.045;
      ctx.drawImage(sb.c, dx, dy);
      ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
      ctx.shadowBlur = Math.max(2, size * 0.04);
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = Math.max(1.5, size * 0.025);
      ctx.drawImage(sb.c, dx, dy);
    }
    ctx.restore();
  }

  // Crisp editorial warm-white serif renderer with sleek weight-400 contrast & dark grounding shadow
  function drawCrispWhiteSerif(ctx, text, x, y, size, align = 'left', alpha = 1, opts = {}) {
    if (alpha <= 0.01 || !text) return;
    const scaleX = opts.scaleX ?? 0.94;
    const weight = opts.weight ?? 400;
    const italic = opts.italic ? 'italic ' : '';
    ctx.save();
    ctx.globalAlpha *= clamp(alpha);
    ctx.translate(x, y);
    ctx.scale(scaleX, 1.0);
    ctx.font = `${italic}${weight} ${size.toFixed(1)}px "Georgia", "Libre Baskerville", "Times New Roman", serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    if (opts.ls && 'letterSpacing' in ctx) ctx.letterSpacing = (opts.ls * size).toFixed(2) + 'px';

    const wg = ctx.createLinearGradient(0, -size * 0.45, 0, size * 0.40);
    wg.addColorStop(0.00, '#fffffb');
    wg.addColorStop(0.50, '#fffff9');
    wg.addColorStop(1.00, '#f4f2ec');

    // Soft dark ambient readability shadow
    ctx.shadowColor = 'rgba(8, 3, 2, 0.80)';
    ctx.shadowBlur = Math.min(20, size * 0.20);
    ctx.shadowOffsetY = size * 0.04;
    ctx.fillStyle = wg;
    ctx.fillText(text, 0, 0);
    // Tight contact edge
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = Math.max(2, size * 0.04);
    ctx.shadowOffsetY = 2;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  // True vertical feathered top->bottom reveal mask with subtle micro-bounce settle (matches 25fps strip!)
  function drawVerticalRevealText(ctx, drawFn, w, lineY, fontSize, p, opts = {}) {
    const prog = clamp(p);
    if (prog <= 0.005) return;
    if (prog >= 0.999) { drawFn(ctx, 0); return; }

    const featherFrac = opts.feather ?? 0.28;
    const lift = opts.lift ?? 0.32;
    const yOffset = (1 - easeOutBackSoft(prog, opts.overshoot ?? 1.15)) * fontSize * lift;

    const bandH = Math.ceil(fontSize * 2.1);
    const topY = Math.floor(lineY - bandH * 0.55);
    const buf = getBuf('vRevealMask', w, bandH);
    const g = buf.ctx;
    g.clearRect(0, 0, w, bandH);
    g.save();
    g.translate(0, -topY);
    drawFn(g, yOffset);
    g.restore();

    const revealY = bandH * mix(0.26, 1.04, smooth(prog));
    const fPx = Math.max(5, fontSize * featherFrac);
    const maskGrad = g.createLinearGradient(0, revealY - fPx, 0, revealY);
    maskGrad.addColorStop(0, 'rgba(255,255,255,1)');
    maskGrad.addColorStop(1, 'rgba(255,255,255,0)');
    g.save();
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = maskGrad;
    g.fillRect(0, 0, w, bandH);
    g.restore();
    ctx.drawImage(buf.c, 0, topY);
  }

  // True trimPath animated hollow neon chartreuse-yellow triangle Δ (BL -> left leg + bottom bar -> close!)
  function drawNeonTriangleTrim(ctx, cx, cy, h, trimP, glowScale = 1) {
    if (trimP <= 0.005) return;
    const bl = [-h * 0.230, h * 0.185];
    const top = [0, -h * 0.210];
    const br = [h * 0.230, h * 0.185];
    const legLen = Math.hypot(top[0] - bl[0], top[1] - bl[1]);
    const baseLen = br[0] - bl[0];
    const d = clamp(trimP) * (legLen + baseLen * 0.5);
    const midR = [(top[0] + br[0]) * 0.5, (top[1] + br[1]) * 0.5];

    const traceHalf = (pts, dist) => {
      ctx.moveTo(pts[0][0], pts[0][1]);
      let rem = dist;
      for (let i = 1; i < pts.length && rem > 0; i++) {
        const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1];
        const seg = Math.hypot(dx, dy);
        if (rem >= seg) { ctx.lineTo(pts[i][0], pts[i][1]); rem -= seg; }
        else { const f = rem / seg; ctx.lineTo(pts[i - 1][0] + dx * f, pts[i - 1][1] + dy * f); rem = 0; }
      }
    };
    const buildPath = () => {
      ctx.beginPath();
      if (trimP >= 0.995) {
        ctx.moveTo(top[0], top[1]); ctx.lineTo(br[0], br[1]); ctx.lineTo(bl[0], bl[1]); ctx.closePath();
      } else {
        // Phase 1 (0 -> 0.65): sharp ∠ corner drawn from BL up left leg to TOP and right along base to BR
        const legP = clamp(trimP / 0.65);
        ctx.moveTo(bl[0], bl[1]);
        ctx.lineTo(mix(bl[0], top[0], legP), mix(bl[1], top[1], legP));
        ctx.moveTo(bl[0], bl[1]);
        ctx.lineTo(mix(bl[0], br[0], legP), mix(bl[1], br[1], legP));
        // Phase 2 (0.65 -> 1.00): close right leg symmetrically from TOP and BR meeting at midR
        if (trimP > 0.65) {
          const closeP = clamp((trimP - 0.65) / 0.35);
          ctx.moveTo(top[0], top[1]);
          ctx.lineTo(mix(top[0], midR[0], closeP), mix(top[1], midR[1], closeP));
          ctx.moveTo(br[0], br[1]);
          ctx.lineTo(mix(br[0], midR[0], closeP), mix(br[1], midR[1], closeP));
        }
      }
    };

    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineJoin = 'miter';
    ctx.miterLimit = 6;
    ctx.lineCap = 'butt';
    const sg = ctx.createLinearGradient(0, -h * 0.21, 0, h * 0.19);
    sg.addColorStop(0.0, '#f8ff24');
    sg.addColorStop(1.0, '#e8e418');
    // Outer neon chartreuse bloom
    ctx.strokeStyle = sg;
    ctx.shadowColor = 'rgba(255, 240, 20, 0.68)';
    ctx.shadowBlur = Math.min(44, h * 0.055) * glowScale;
    ctx.lineWidth = Math.max(8, h * 0.036);
    buildPath(); ctx.stroke();
    // Hot inner neon core
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(251, 255, 94, 0.72)';
    ctx.lineWidth = Math.max(3, h * 0.015);
    buildPath(); ctx.stroke();
    ctx.restore();
  }

  function drawGoldScript(ctx, text, x, y, size, color, align = 'left', alpha = 1, opts = {}) {
    if (alpha <= 0.01 || !text) return;
    const scaleX = opts.scaleX ?? 0.90;
    const shadowCol = opts.shadowColor ?? 'rgba(20, 10, 4, 0.65)';
    const shadowBlur = opts.shadowBlur ?? Math.min(18, size * 0.22);
    ctx.save();
    ctx.globalAlpha *= clamp(alpha);
    ctx.translate(x, y);
    ctx.scale(scaleX, 1.0);
    ctx.font = `italic 700 ${size.toFixed(1)}px "Brush Script MT", "Snell Roundhand", "Apple Chancery", "Segoe Script", cursive`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    const gg = ctx.createLinearGradient(0, -size * 0.45, 0, size * 0.40);
    gg.addColorStop(0.0, color);
    gg.addColorStop(0.5, '#f6e719');
    gg.addColorStop(1.0, '#d8a60a');
    // Fast soft offset shadow instead of CPU-heavy ctx.shadowBlur!
    const oy = Math.max(2, size * 0.035);
    ctx.save();
    ctx.globalAlpha *= 0.44;
    ctx.fillStyle = shadowCol;
    ctx.fillText(text, Math.max(1, size * 0.018), oy);
    ctx.restore();
    ctx.fillStyle = gg;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  function drawWhiteScript(ctx, text, x, y, size, align = 'left', alpha = 1, scaleX = 0.90) {
    if (alpha <= 0.01 || !text) return;
    ctx.save();
    ctx.globalAlpha *= clamp(alpha);
    ctx.translate(x, y);
    ctx.scale(scaleX, 1.0);
    ctx.font = `italic 700 ${size.toFixed(1)}px "Brush Script MT", "Snell Roundhand", "Apple Chancery", "Segoe Script", cursive`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.68)';
    ctx.shadowBlur = Math.min(18, size * 0.24);
    ctx.fillStyle = '#f6f4ee';
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  function drawCutoutBottom(ctx, img, w, h, cxFrac, bottomFrac, hFrac, scale = 1, alpha = 1, blurPx = 0) {
    if (!ready(img) || alpha <= 0.01) return;
    const canFilter = typeof ctx.filter === 'string';
    const dh = h * hFrac * scale;
    const dw = dh * (imgW(img) / Math.max(1, imgH(img)));
    const dx = w * cxFrac - dw * 0.5;
    const dy = h * bottomFrac - dh;
    ctx.save();
    setHQ(ctx);
    ctx.globalAlpha *= clamp(alpha);
    if (canFilter && blurPx > 0.2) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
    ctx.drawImage(img, dx, dy, dw, dh);
    if (canFilter) ctx.filter = 'none';
    ctx.restore();
  }

  // Clean individual dollar bill sprite bounding boxes sliced straight from falling-bills.webp (1024x575)
  const BILL_RECTS = [
    [395, 0, 51, 72], [431, 88, 140, 65], [0, 190, 69, 95], [744, 202, 130, 101],
    [183, 205, 99, 54], [508, 214, 123, 40], [869, 215, 133, 114], [278, 243, 105, 51],
    [366, 283, 69, 107], [0, 306, 46, 137], [447, 423, 153, 71], [713, 490, 97, 61],
    [446, 493, 51, 82],
  ];

  // Continuous horizontal feathered alpha typing reveal (matches REF smooth dissolve on trailing chars like "wit" / "abou")
  function drawHorizontalRevealText(ctx, text, x, y, size, p, opts = {}) {
    const prog = clamp(p);
    if (prog <= 0.005 || !text) return;
    if (prog >= 0.995) { drawCrispWhiteSerif(ctx, text, x, y, size, 'left', 1, opts); return; }
    const scaleX = opts.scaleX ?? 0.91;
    const weight = opts.weight ?? 400;
    const italic = opts.italic ? 'italic ' : '';
    ctx.save();
    ctx.font = `${italic}${weight} ${size.toFixed(1)}px "Georgia", "Libre Baskerville", "Times New Roman", serif`;
    const met = ctx.measureText(text);
    const estW = Math.max(size, (met.width || size * 0.55 * text.length) * scaleX);
    ctx.restore();
    const padX = Math.ceil(size * 0.25);
    const bw = Math.ceil(estW + padX * 2);
    const bh = Math.ceil(size * 1.65);
    const sb = getBuf('hRevealBuf', bw, bh);
    const g = sb.ctx;
    g.clearRect(0, 0, bw, bh);
    drawCrispWhiteSerif(g, text, padX, bh * 0.5, size, 'left', 1, opts);
    const feather = Math.max(12, size * (opts.feather ?? 0.48));
    const revealX = padX + mix(-feather * 0.3, estW + feather * 0.65, prog);
    const mg = g.createLinearGradient(revealX - feather, 0, revealX, 0);
    mg.addColorStop(0.0, 'rgba(255,255,255,1)');
    mg.addColorStop(1.0, 'rgba(255,255,255,0)');
    g.save();
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = mg;
    g.fillRect(0, 0, bw, bh);
    g.restore();
    ctx.drawImage(sb.c, x - padX, y - bh * 0.5);
  }

  // Continuous 3D tumbling dollar-bill rain across born?rich and Enjoy a life of leisure
  // Respects faceExclusionX so foreground bills NEVER slash across Young Ponzi's face!
  function drawTumblingBills(ctx, bills, w, h, tSec, alphaMul = 1, layer = 'back', whipShiftX = 0, faceExclFrac = 1.5, sparse = false, crispAct3 = false) {
    if (!ready(bills) || alphaMul <= 0.01) return;
    const canFilter = typeof ctx.filter === 'string';
    const isFront = layer === 'front';
    const count = sparse ? (isFront ? 2 : 7) : (isFront ? 4 : 13);
    ctx.save();
    setHQ(ctx);
    for (let i = 0; i < count; i++) {
      const seed = i * 7.13 + (isFront ? 93.7 : 2.3);
      const rect = BILL_RECTS[(i + (isFront ? 4 : 0)) % BILL_RECTS.length];
      const depth = isFront ? (1.15 + hash(seed + 1) * 0.40) : (0.55 + hash(seed + 1) * 0.62);
      const speedY = (0.24 + hash(seed + 2) * 0.20) * depth;
      const speedX = (0.03 + hash(seed + 3) * 0.07) * depth;
      const phaseY = ((hash(seed + 4) + tSec * speedY) % 1.35) - 0.18;
      let phaseX = (((hash(seed + 5) + tSec * speedX + Math.sin(tSec * (1.1 + hash(seed + 6)) + seed) * 0.03) % 1.24) + 1.24) % 1.24 - 0.12;
      if (isFront && phaseX > faceExclFrac) {
        phaseX = phaseX % Math.max(0.25, faceExclFrac) - 0.04;
      }
      const px = phaseX * w + whipShiftX * depth;
      if (isFront && px > faceExclFrac * w) continue;
      const py = phaseY * h;
      const scale = (h / 575) * (1.10 + depth * 0.44) * (isFront ? 1.26 : 1.00) * (crispAct3 ? 1.18 : 1.00);
      const dw = rect[2] * scale;
      const dh = rect[3] * scale;
      const rot = hash(seed + 8) * Math.PI * 2 + tSec * ((hash(seed + 9) - 0.5) * 2.1);
      const tumbleX = 0.48 + 0.52 * Math.abs(Math.cos(tSec * (1.4 + hash(seed + 10)) + seed));
      const blurPx = crispAct3
        ? (isFront ? 1.2 : (depth < 0.78 ? 0.8 : 0.3))
        : (isFront ? 3.2 : (depth < 0.78 ? 2.2 : 0.9));
      const bBucket = crispAct3 ? (blurPx > 0.6 ? 'cb1' : 'cb0') : (blurPx > 2.5 ? 'sb2' : 'sb1');
      const spKey = `bill_${bBucket}_${rect[0]}_${rect[1]}`;
      const pad = 10;
      const ent = getBuf(spKey, rect[2] + pad * 2, rect[3] + pad * 2);
      const spSig = `${bills.src}|${bBucket}`;
      if (ent.sig !== spSig) {
        const bg = ent.ctx;
        bg.clearRect(0, 0, ent.c.width, ent.c.height);
        if (canFilter) {
          const parts = [];
          if (blurPx > 0.35) parts.push(`blur(${blurPx.toFixed(1)}px)`);
          if (crispAct3) parts.push('brightness(1.16) contrast(1.08)');
          if (parts.length) bg.filter = parts.join(' ');
        }
        bg.drawImage(bills, rect[0], rect[1], rect[2], rect[3], pad, pad, rect[2], rect[3]);
        if (canFilter) bg.filter = 'none';
        ent.sig = spSig;
      }
      ctx.save();
      ctx.globalAlpha = clamp((crispAct3 ? (isFront ? 0.86 : 0.94) : (isFront ? 0.62 : (0.68 + depth * 0.22))) * alphaMul);
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.scale(tumbleX, 1.0);
      ctx.drawImage(ent.c, -dw * 0.5 - pad * scale, -dh * 0.5 - pad * scale, dw + pad * 2 * scale, dh + pad * 2 * scale);
      ctx.restore();
    }
    ctx.restore();
  }

  // Authentic 180-degree directional shutter smear using a single offscreen bitmap (vivid center, zero washed-out alpha!)
  function drawDirectionalSmear(ctx, w, h, amtX, amtY, drawFn, bufKey = 'smearBuf') {
    const mag = Math.hypot(amtX, amtY);
    if (mag < 0.004) { drawFn(ctx); return; }
    const sb = getBuf(bufKey, w, h);
    sb.ctx.clearRect(0, 0, w, h);
    drawFn(sb.ctx);
    const steps = mag > 0.06 ? 5 : 3;
    ctx.save();
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) - 0.5;
      const dist = Math.abs(f) * 2;
      ctx.globalAlpha = i === Math.floor(steps / 2) ? 0.72 : (0.34 * (1 - dist * 0.45));
      ctx.drawImage(sb.c, f * amtX * w, f * amtY * h);
    }
    ctx.restore();
  }

  function drawBillsDepthPass(ctx, bills, w, h, p, cx, layer, alphaMul = 1) {
    if (!ready(bills)) return;
    if (layer === 'back') drawCutoutBottom(ctx, bills, w, h, cx, 1.04, 1.12, mix(0.98, 1.14, smooth(p)), 0.84 * alphaMul, 1.6);
    else drawCutoutBottom(ctx, bills, w, h, cx + mix(-0.02, 0.03, p), 1.06, 1.24, mix(1.06, 1.26, smooth(p)), 0.26 * alphaMul, 4.8);
  }

  function drawWhipStreak(ctx, w, h, alpha, yFrac = 0.62) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const g = ctx.createLinearGradient(0, h * (yFrac - 0.04), 0, h * (yFrac + 0.04));
    g.addColorStop(0.0, 'rgba(255,180,20,0)');
    g.addColorStop(0.5, `rgba(255,212,48,${(alpha * 0.72).toFixed(3)})`);
    g.addColorStop(1.0, 'rgba(255,180,20,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, h * (yFrac - 0.05), w, h * 0.10);
    ctx.restore();
  }

  function renderScene(ctx, w, h, sec, c, loadImage, capture) {
    const accent = safeColor(c.pzAccent, '#f4d324');
    const nameTxt = cleanText(c.pzName || 'Charles Ponzi', 28);
    const dateTxt = cleanText(c.pzDate || 'March 3rd, 1882', 28);
    const teenWord = cleanText(c.pzTeenWord || 'TEENAGER', 16).toUpperCase();

    const wallImg = loadImage(c.pzWallImg || (ASSET_ROOT + 'wall-library.webp' + ASSET_VER));
    const goldFrame = loadImage(ASSET_ROOT + 'gold-frame.webp' + ASSET_VER);
    const frmPostman = loadImage(ASSET_ROOT + 'frame-postman.webp' + ASSET_VER);
    const frmFire = loadImage(ASSET_ROOT + 'frame-fireplace.webp' + ASSET_VER);
    const frmMoney = loadImage(ASSET_ROOT + 'frame-money-man.webp' + ASSET_VER);
    const ponziChair = loadImage(c.pzHeroImg || (ASSET_ROOT + 'ponzi-chair.webp' + ASSET_VER));
    const gpClean = loadImage(ASSET_ROOT + 'grandparents-clean.webp' + ASSET_VER);
    const gpCigar = loadImage(ASSET_ROOT + 'grandparents-cigar.webp' + ASSET_VER);
    const merchant = loadImage(ASSET_ROOT + 'merchant.webp' + ASSET_VER);
    const bills = loadImage(ASSET_ROOT + 'falling-bills.webp' + ASSET_VER);
    const official = loadImage(ASSET_ROOT + 'official.webp' + ASSET_VER);
    const beard = loadImage(ASSET_ROOT + 'bearded-man.webp' + ASSET_VER);
    const ypR1 = loadImage(ASSET_ROOT + 'young-ponzi-r1.webp' + ASSET_VER);
    const ypR2 = loadImage(ASSET_ROOT + 'young-ponzi-r2.webp' + ASSET_VER);
    const ypC1 = loadImage(ASSET_ROOT + 'young-ponzi-c1.webp' + ASSET_VER);
    const ypC2 = loadImage(ASSET_ROOT + 'young-ponzi-c2-smoke.webp' + ASSET_VER);
    const bwSuit = loadImage(ASSET_ROOT + 'ponzi-suitcase-bw.webp' + ASSET_VER);
    const archImg = loadImage(c.pzArchImg || (ASSET_ROOT + 'stone-arch.webp' + ASSET_VER));
    const coinHand = loadImage(ASSET_ROOT + 'coin-hand.webp' + ASSET_VER);
    const womanImg = loadImage(ASSET_ROOT + 'woman-college.webp' + ASSET_VER);
    const manProf = loadImage(ASSET_ROOT + 'man-profile.webp' + ASSET_VER);
    const classBg = loadImage(ASSET_ROOT + 'classroom-bg.webp' + ASSET_VER);
    const manChair = loadImage(ASSET_ROOT + 'man-chair.webp' + ASSET_VER);
    const umbMan = loadImage(ASSET_ROOT + 'umbrella-man.webp' + ASSET_VER);
    const billBig = loadImage(ASSET_ROOT + 'bill-100-big.webp' + ASSET_VER);
    const ponziWine = loadImage(ASSET_ROOT + 'ponzi-wine.webp' + ASSET_VER);
    const waiterTray = loadImage(ASSET_ROOT + 'waiter-tray.webp' + ASSET_VER);
    const restBg = loadImage(ASSET_ROOT + 'restaurant-bg.webp' + ASSET_VER);
    const curtL = loadImage(ASSET_ROOT + 'curtain-left.webp' + ASSET_VER);
    const curtR = loadImage(ASSET_ROOT + 'curtain-right.webp' + ASSET_VER);
    const tSeats = loadImage(ASSET_ROOT + 'theater-seats.webp' + ASSET_VER);
    const tBg = loadImage(ASSET_ROOT + 'theater-bg.webp' + ASSET_VER);
    const operaW = loadImage(ASSET_ROOT + 'opera-woman.webp' + ASSET_VER);
    const dealers = loadImage(ASSET_ROOT + 'dealers-duo.webp' + ASSET_VER);
    const bjBg = loadImage(ASSET_ROOT + 'blackjack-bg.webp' + ASSET_VER);
    const cardsFan = loadImage(ASSET_ROOT + 'cards-fan.webp' + ASSET_VER);
    const cardsRib = loadImage(ASSET_ROOT + 'cards-ribbon.webp' + ASSET_VER);
    const fireWild = loadImage('/assets/fire-wildfire.jpg' + ASSET_VER);
    const fireTongues = loadImage('/assets/fire-flames-a.jpg' + ASSET_VER);

    // === SEGMENT I (0.00 -> 20.40s | mapped monotonically to REF 60.00 -> 88.20s!) ===
    const toRef1 = s => 60.00 + s * (28.20 / 20.40);
    const r = toRef1(sec);

    // === ACTS 1, 1B, 2, 3: Ponzi Intro -> Zoom Behind -> Framed Wall -> Grandparents -> Wall-Break -> Merchant/Official ===
    if (sec < 20.40 && r < 75.28) {
      const framedBufs = [
        getFramedPictureBuf('postman', frmPostman, goldFrame, false),
        getFramedPictureBuf('fireplace', frmFire, goldFrame, false),
        getFramedPictureBuf('money', frmMoney, goldFrame, true)
      ];

      // Act 1 (REF 60.00 -> 63.40s | our 0.00 -> 2.46s): Photorealistic Fire Sweep, Ponzi Intro & Zoom Behind Ponzi
      if (r < 63.40) {
        const gentleP = smoother(span(r, 60.00, 62.45));
        const exitP = smooth(span(r, 62.50, 63.40));
        const exitEase = 0.58 * Math.pow(exitP, 1.8) + 0.42 * Math.pow(exitP, 3.2);
        const pScale = mix(0.99, 1.035, gentleP) * mix(1.00, 1.54, exitEase);
        const pCx = 0.518 + gentleP * 0.008 + exitEase * 0.78;
        const pBot = 1.062 + gentleP * 0.012 + exitEase * 0.64;

        const rackP = smooth(span(r, 62.45, 63.40));
        const wallMix = smooth(span(r, 62.45, 63.10));
        const bgScale = mix(1.00, 1.18, gentleP);
        ctx.save();
        ctx.translate(w * 0.5, h * 0.5);
        ctx.scale(bgScale, bgScale);
        ctx.translate(-w * 0.5, -h * 0.5);
        ctx.drawImage(getOpeningBlurWall(wallImg, w, h), 0, 0, w, h);
        ctx.restore();

        if (wallMix > 0.01) {
          const wCamX = mix(0.31, 0.19, rackP);
          const wCamY = mix(0.30, 0.258, rackP);
          const wCamZ = mix(1.55, 2.55, rackP);
          const wBlur = mix(6.5, 2.5, rackP);
          ctx.save();
          ctx.globalAlpha = wallMix;
          drawParlorWallAndFrames(ctx, w, h, wallImg, framedBufs, wCamX, wCamY, wCamZ, 0, 0, wBlur, 0, false);
          ctx.restore();
        }

        // Layer A: Realistic roaring wildfire wall BEHIND Ponzi
        drawOpeningFireBack(ctx, w, h, r, fireWild);
        drawCutoutBottom(ctx, ponziChair, w, h, pCx, pBot, 0.94, pScale);

        // Warm amber bounce-light grading over Ponzi & left wall (never clips white!)
        const warmth = 1 - smooth(span(r, 60.20, 61.80));
        if (warmth > 0.01) {
          ctx.save();
          ctx.globalCompositeOperation = 'multiply';
          const wg = ctx.createLinearGradient(0, 0, w * 0.72, 0);
          wg.addColorStop(0.0, `rgba(255, 148, 36, ${(0.36 * warmth).toFixed(3)})`);
          wg.addColorStop(0.65, `rgba(255, 168, 72, ${(0.18 * warmth).toFixed(3)})`);
          wg.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = wg;
          ctx.fillRect(0, 0, w * 0.75, h);
          ctx.restore();
        }

        // Layer B: Curling wispy flame tendrils & drifting embers IN FRONT of Ponzi's paper, shoulder & hat!
        drawOpeningFireFront(ctx, w, h, r, fireWild, fireTongues);

        const txtFade = 1 - smooth(span(r, 62.62, 62.98));
        if (txtFade > 0.01) {
          const txtScale = mix(1.00, 1.07, gentleP) * mix(1.00, 1.44, exitEase);
          const txtX = w * (0.518 + gentleP * 0.006 + exitEase * 0.74);
          const txtY = h * (0.648 + gentleP * 0.010 + exitEase * 0.62);
          const tiltRad = -2.4 * Math.PI / 180;

          ctx.save();
          ctx.globalAlpha = txtFade;
          ctx.translate(txtX, txtY);
          ctx.rotate(tiltRad);
          ctx.scale(txtScale, txtScale);

          const nameP = span(r, 59.95, 60.26);
          drawTiltedPopWord(ctx, (gc, oy) => {
            drawGoldScript(gc, nameTxt, 0, oy, h * 0.118, '#f6c438', 'left', 1, { scaleX: 0.90 });
          }, w, h, nameP, h * 0.118);

          const dateWords = dateTxt.trim().split(/\s+/).filter(Boolean);
          const dateSize = h * 0.066;
          ctx.save();
          ctx.font = `italic 600 ${dateSize.toFixed(1)}px "Brush Script MT", "Snell Roundhand", "Apple Chancery", "Segoe Script", cursive`;
          let curWordX = -w * 0.004;
          const wordStarts = [60.52, 60.70, 60.90, 61.08];
          for (let wi = 0; wi < dateWords.length; wi++) {
            const wStr = dateWords[wi];
            const ws = wordStarts[Math.min(wi, wordStarts.length - 1)];
            const wp = span(r, ws, ws + 0.18);
            if (wp > 0.005) {
              drawTiltedPopWord(ctx, (gc, oy) => {
                drawWhiteScript(gc, wStr, curWordX, h * 0.095 + oy, dateSize, 'left', 1, 0.88);
              }, w, h, wp, dateSize);
            }
            curWordX += ctx.measureText(wStr + ' ').width * 0.88;
          }
          ctx.restore();
          ctx.restore();
        }

        if (capture) capture({ id: 'ponzi-hero', label: 'Charles Ponzi Intro', x: w * 0.5, y: h * 0.54, width: w * 0.68, height: h * 0.85, visible: true });
        return { zoomBlur: smooth(span(r, 62.55, 63.38)) * 0.72, vigInner: 0.26, vigAlpha: mix(0.46, 0.30, rackP) };
      }

      const isAct1B = r < 70.20;
      const isAct2 = r >= 70.20 && r < 72.92;
      // Smooth "Successful Businessmen" zoom with steady hold (72.06 -> 72.62s, hold through 72.92s)
      const bizZoomP = smoother(span(r, 72.06, 72.62));

      // Continuous C∞ 3D handheld camera breathing (layered harmonics -> never freezes like a static JPEG!)
      const breatheX = Math.sin(r * 1.15) * 0.0028 + Math.sin(r * 0.53 + 1.4) * 0.0018;
      const breatheY = Math.cos(r * 0.92 + 0.7) * 0.0026 + Math.sin(r * 1.64) * 0.0012;
      const breatheRot = Math.sin(r * 0.74 + 2.1) * 0.0018;
      const breatheZoom = 1.0 + Math.sin(r * 0.86 + 0.5) * 0.0045;

      const camX = pw(r, [
        [63.40, 0.205], [64.00, 0.202], [65.40, 0.196], [66.00, 0.506],
        [67.60, 0.514], [68.20, 0.760], [69.80, 0.768], [70.75, 0.618],
        [72.06, 0.605], [72.62, 0.558], [72.92, 0.552], [75.28, 0.552]
      ], smoother) + breatheX;
      const camY = pw(r, [
        [63.40, 0.260], [64.00, 0.260], [65.40, 0.256], [66.00, 0.282],
        [67.60, 0.282], [68.20, 0.288], [69.80, 0.288], [70.75, 0.492],
        [72.06, 0.492], [72.62, 0.448], [72.92, 0.444], [75.28, 0.444]
      ], smoother) + breatheY;
      const camZoom = pw(r, [
        [63.40, 2.55], [64.00, 2.66], [65.40, 2.74], [66.00, 2.94],
        [67.60, 3.02], [68.20, 2.92], [69.80, 2.86], [70.75, 1.26],
        [72.06, 1.22], [72.62, 1.54], [72.92, 1.56], [75.28, 1.56]
      ], smoother) * breatheZoom;
      const camRot = pw(r, [
        [63.40, 0.000], [64.00, -0.014], [65.40, -0.022], [66.00, -0.008],
        [67.60, 0.002], [69.80, 0.000], [72.96, 0.000]
      ], smoother) + breatheRot;
      const flattenP = smooth(span(r, 69.80, 70.85)) * 0.36;
      const enterRackBlur = (1 - smooth(span(r, 63.40, 63.65))) * 1.4;
      const act2DofBlur = smooth(span(r, 70.65, 71.10)) * 3.6;

      // C2-continuous analytic 3D whip-pan (strictly monotonic, zero stalls, zero linear kinks!)
      const evalWhip1 = (rt) => {
        const u = span(rt, 72.88, 73.58);
        if (u <= 0) return 0;
        if (u >= 1) return 1;
        return mix(smoother(u), 1 - Math.pow(1 - u, 3.2), 0.36);
      };
      const whip1P = evalWhip1(r);
      const drift1 = smoother(span(r, 73.52, 74.16)) * 0.026;
      const gfShiftX = whip1P * 0.960 + drift1;
      const wallShiftX = gfShiftX;
      // True instantaneous camera velocity dP/dt drives motion blur, streak & DoF physically!
      const whip1Vel = (r >= 72.88 && r <= 73.58)
        ? clamp((evalWhip1(r + 0.015) - evalWhip1(r - 0.015)) / 0.030 / 2.65, 0, 1)
        : 0;
      const wallDofBlur = Math.max(enterRackBlur, act2DofBlur + whip1Vel * 2.8);

      const whip2P = easeInOutCubic(span(r, 74.08, 74.52));
      const whip2Vel = (r >= 74.06 && r <= 74.54) ? Math.sin(span(r, 74.08, 74.52) * Math.PI) : 0;

      const whipOut = smooth(span(r, 75.10, 75.28));

      const pan12 = (r >= 65.40 && r <= 66.00) ? Math.sin(span(r, 65.40, 66.00) * Math.PI) * -0.78 : 0;
      const pan23 = (r >= 67.60 && r <= 68.20) ? Math.sin(span(r, 67.60, 68.20) * Math.PI) * -0.78 : 0;
      const panBlurX = pan12 + pan23 + whip1Vel * 0.85 + whip2Vel * 0.85 + whipOut * -0.95;

      // Warm shadowed hallway (#2c1a14) outside sxRight during Act 2, fading dark as whip1P starts
      ctx.fillStyle = r < 72.92 ? '#2c1a14' : '#0d0202';
      ctx.fillRect(0, 0, w, h);
      if (r >= 72.70) {
        ctx.save();
        ctx.globalAlpha = smooth(span(r, 72.70, 73.18));
        drawMoodyCrimsonStage(ctx, w, h, r - 60, r >= 74.08 ? 0.72 : 1.08);
        // Measured OpenCV luminance match to REF warm dusty burgundy Merchants stage (64,76,95 BGR)
        if (r >= 73.10 && r < 74.20) {
          const mLift = smooth(span(r, 73.10, 73.34)) * (1 - smooth(span(r, 74.06, 74.20)));
          if (mLift > 0.01) {
            ctx.fillStyle = `rgba(116, 90, 82, ${(mLift * 0.30).toFixed(3)})`;
            ctx.fillRect(0, 0, w, h);
          }
        }
        ctx.restore();
      }

      // Draw parlor wall FIRST (z deepest behind characters)
      if (r < 74.16) {
        drawParlorWallAndFrames(ctx, w, h, wallImg, framedBufs, camX, camY, camZoom, camRot, flattenP, wallDofBlur, wallShiftX, r >= 72.92);
      }

      // Z-DEPTH FIX: Merchant travels STRICTLY BEHIND Grandparents (z > wall, z < grandfather!)
      // At 0.645x GF speed so the Merchant->GF gap grows naturally 0.341w -> 0.427w (3D parallax!)
      let merchantTxt = null;
      if (r >= 70.95 && r <= 74.60) {
        const peekCx = mix(-0.002, 0.016, bizZoomP);
        const peekBot = mix(1.015, 1.075, bizZoomP);
        const peekScale = mix(0.95, 1.02, bizZoomP);
        // Smooth continuous 3D parallax ratio behind GF (zero mid-air freeze, pure depth lag!)
        const mWhipP = Math.pow(whip1P, 1.28);
        const mCx = (r < 72.88 ? peekCx : (mix(0.016, 0.478, mWhipP) + drift1 + whip2P * 0.96)) + breatheX * 0.9;
        const mBot = (r < 72.88 ? peekBot : mix(1.075, 1.022, smoother(span(r, 72.88, 73.32)))) + breatheY * 0.75;
        const mScale = (r < 72.88 ? peekScale : mix(1.02, 1.07, mWhipP)) * breatheZoom;
        const billAlpha = smooth(span(r, 73.12, 73.40));
        if (billAlpha > 0.01) {
          ctx.save();
          ctx.beginPath(); ctx.rect(0, 0, w * 0.62, h); ctx.clip();
          drawTumblingBills(ctx, bills, w, h, r - 72.8, billAlpha, 'back', (mCx - 0.478) * w * 0.35, 0.34, false, true);
          ctx.restore();
        }
        // Cached tinted Merchant cutout (zero per-frame ctx.filter!)
        let merchSrc = merchant;
        if (ready(merchant) && typeof ctx.filter === 'string') {
          const mMode = r < 72.88 ? 'peek' : 'main';
          const mw = merchant.naturalWidth, mh = merchant.naturalHeight;
          const mb = getBuf(`merchTint_${mMode}`, mw, mh);
          const mSig = `${merchant.src}|${mMode}`;
          if (mb.sig !== mSig) {
            mb.ctx.clearRect(0, 0, mw, mh);
            mb.ctx.filter = mMode === 'peek' ? 'brightness(0.88) sepia(0.06) blur(0.6px)' : 'brightness(0.96) sepia(0.06)';
            mb.ctx.drawImage(merchant, 0, 0, mw, mh);
            mb.ctx.filter = 'none';
            mb.sig = mSig;
          }
          merchSrc = mb.c;
        }
        drawCutoutBottom(ctx, merchSrc, w, h, mCx, mBot, 1.01, mScale);
        if (billAlpha > 0.01) {
          ctx.save();
          ctx.beginPath(); ctx.rect(0, 0, w * 0.56, h); ctx.clip();
          drawTumblingBills(ctx, bills, w, h, r - 72.8, billAlpha * 0.85, 'front', (mCx - 0.478) * w * 0.60, 0.32, true, true);
          ctx.restore();
        }
        merchantTxt = { mCx };
      }

      // Act 2 Split-Layer Grandparents IN FRONT of Merchant (GM stays 100% OPAQUE locked 1:1 to GF as she exits right!)
      if (r >= 70.18 && r < 74.16) {
        const { gf, gm, gmJoin } = getSplitGrandparents(gpClean);
        const gpZoomScale = mix(1.00, 1.32, bizZoomP);
        const gpHoldPush = mix(1.00, 1.015, smoother(span(r, 70.20, 72.06)));
        const gpScale = gpHoldPush * gpZoomScale * breatheZoom;
        const gpBot = mix(1.020, 1.310, bizZoomP) + breatheY * 0.95;
        const gmEnter = easeOutCubic(span(r, 70.18, 70.62));
        const gmJoinP = smooth(span(r, 70.85, 71.30));
        const gpBaseCx = mix(0.240, 0.482, gmJoinP) + mix(0.0, 0.092, bizZoomP) + span(r, 71.30, 72.06) * 0.010 + breatheX * 1.1;
        const gpHFrac = mix(1.18, 1.12, gmJoinP);
        const gmCx = mix(-0.18, gpBaseCx, gmEnter) + gfShiftX;
        const gfEnter = easeOutCubic(span(r, 70.92, 71.32));
        const gfCx = mix(-0.22, gpBaseCx, gfEnter) + gfShiftX;

        if (gm && gmJoin && gmCx < 1.55) {
          if (gfEnter < 0.98) drawCutoutBottom(ctx, gm, w, h, gmCx, gpBot, gpHFrac, gpScale, 1 - gfEnter);
          if (gfEnter > 0.02) drawCutoutBottom(ctx, gmJoin, w, h, gmCx, gpBot, gpHFrac, gpScale, gfEnter);
        }
        if (gf && r >= 70.92 && gfCx < 1.68) {
          drawCutoutBottom(ctx, gf, w, h, gfCx, gpBot, gpHFrac, gpScale);
        }
      }

      // Official + bright crisp $100 bills (REF 74.08..75.28s)
      let officialTxt = null;
      if (r >= 74.08) {
        const oDrift = span(r, 74.38, 75.24) * 0.06;
        const oCx = mix(-0.42, 0.335, whip2P) + oDrift + whipOut * 0.85;
        const oScale = mix(1.02, 1.10, span(r, 74.14, 75.20));
        drawTumblingBills(ctx, bills, w, h, r - 73.8, smooth(span(r, 74.16, 74.44)), 'back', (oCx - 0.335) * w * 0.35, 1.5, false, true);
        drawCutoutBottom(ctx, official, w, h, oCx, 1.16, 1.30, oScale);
        drawTumblingBills(ctx, bills, w, h, r - 73.8, smooth(span(r, 74.20, 74.48)) * 0.92, 'front', (oCx - 0.335) * w * 0.65, 1.5, true, true);
        officialTxt = { oDrift };
      }

      drawDustMotes(ctx, w, h, r - 60, 18, true);

      // Act 2 Typography (cleanly zooms & pushes right off edge during Businessmen zoom!)
      if (r >= 70.82 && r < 73.12) {
        const bizP = easeOutCubic(span(r, 72.10, 72.56));
        const bizSmear = (r >= 72.08 && r <= 72.58) ? Math.sin(span(r, 72.10, 72.56) * Math.PI) * 0.036 : 0;
        const gpTxtX = mix(0.468, 0.810, bizZoomP) + span(r, 71.36, 72.10) * 0.010 + whip1P * 1.05;
        const gpTxtY1 = mix(0.540, 0.710, bizZoomP);
        const gpTxtY2 = mix(0.625, 0.835, bizZoomP);
        const gpTxtSc = mix(1.00, 1.20, bizZoomP);
        const gpTxtA = 1 - smooth(span(r, 72.64, 72.94));
        if (gpTxtA > 0.02) {
          const gpOpts = { scaleX: 0.88, shadowColor: 'rgba(20,10,4,0.62)', shadowBlur: 12 };
          drawDirectionalSmear(ctx, w, h, bizSmear, 0, (tg) => {
            drawVerticalRevealText(tg, (gc, oy) => {
              gc.save();
              gc.translate(w * gpTxtX, h * gpTxtY1 + oy);
              gc.rotate(-2.2 * Math.PI / 180);
              drawGoldScript(gc, "Ponzi's grandparents", 0, 0, h * 0.082 * gpTxtSc, '#ffe230', 'left', gpTxtA, gpOpts);
              gc.restore();
            }, w, h * gpTxtY1, h * 0.082 * gpTxtSc, span(r, 70.84, 71.18));
            drawVerticalRevealText(tg, (gc, oy) => {
              gc.save();
              gc.translate(w * (gpTxtX - 0.010), h * gpTxtY2 + oy);
              gc.rotate(-2.2 * Math.PI / 180);
              drawGoldScript(gc, 'and great-grandparents', 0, 0, h * 0.078 * gpTxtSc, '#ffe230', 'left', gpTxtA, gpOpts);
              gc.restore();
            }, w, h * gpTxtY2, h * 0.078 * gpTxtSc, span(r, 71.18, 71.52));
          }, 'smearGpTxt');
        }
        if (bizP > 0.01 && r < 73.12) {
          // Exact REF bbox + golden horizontal EXIT SMEAR across 72.88 -> 73.10s!
          const bizExitSmear = (r >= 72.88 && r <= 73.10) ? Math.sin(span(r, 72.88, 73.10) * Math.PI) * 0.14 : 0;
          const bizExitA = 1 - smooth(span(r, 72.98, 73.10));
          const sbX = mix(-0.46, 0.088, bizP) + span(r, 72.56, 72.88) * 0.008 + whip1P * 1.12;
          const sbY = mix(0.655, 0.682, bizP);
          drawDirectionalSmear(ctx, w, h, Math.max(bizSmear * 0.65, bizExitSmear), 0, (tg) => {
            tg.save();
            tg.globalAlpha = bizExitA;
            tg.translate(w * sbX, h * sbY);
            tg.rotate(-2.2 * Math.PI / 180);
            drawGoldScript(tg, 'Successful Businessmen', 0, 0, h * 0.118, '#fff024', 'left', 1, { scaleX: 0.88, shadowColor: 'rgba(255,210,30,0.42)', shadowBlur: 14 });
            tg.restore();
          }, 'smearBizTxt');
        }
      }

      if (merchantTxt && r >= 73.02) {
        // Horizontal de-smear arrival (73.02 -> 73.28s) matching REF!
        const mTxtIn = smooth(span(r, 73.02, 73.24));
        const mTxtSmear = (1 - smooth(span(r, 73.04, 73.28))) * 0.11;
        const mTxtX = mix(-0.14, 0.215, whip1P) + drift1 * 0.4 + whip2P * 1.05;
        drawDirectionalSmear(ctx, w, h, mTxtSmear, 0, (tg) => {
          tg.save();
          tg.globalAlpha = mTxtIn;
          tg.translate(w * mTxtX, h * 0.692);
          tg.rotate(-3.8 * Math.PI / 180);
          drawGoldScript(tg, 'Merchants', 0, 0, h * 0.156, '#fff436', 'left', 1, { scaleX: 0.88, shadowColor: 'rgba(255,215,30,0.42)', shadowBlur: 14 });
          tg.restore();
        }, 'smearMerchTxt');
      }

      if (officialTxt) {
        const pTxtX = mix(-0.36, 0.080, whip2P) + officialTxt.oDrift * 0.35 + whipOut * 0.95;
        drawVerticalRevealText(ctx, (gc, oy) => {
          gc.save();
          gc.translate(w * pTxtX, h * 0.460 + oy);
          gc.rotate(-5.6 * Math.PI / 180);
          drawGoldScript(gc, 'Public', 0, 0, h * 0.186, '#f6db1a', 'left', 1, { scaleX: 0.90 });
          gc.restore();
        }, w, h * 0.460, h * 0.186, span(r, 74.18, 74.42));
        drawVerticalRevealText(ctx, (gc, oy) => {
          gc.save();
          gc.translate(w * pTxtX, h * 0.635 + oy);
          gc.rotate(-5.6 * Math.PI / 180);
          drawGoldScript(gc, 'Officials', 0, 0, h * 0.186, '#f6db1a', 'left', 1, { scaleX: 0.90 });
          gc.restore();
        }, w, h * 0.635, h * 0.186, span(r, 74.30, 74.54));
      }

      drawWhipStreak(ctx, w, h, Math.max(whip1Vel, whip2Vel), 0.62);

      if (capture) {
        if (isAct1B) {
          if (r < 65.80) capture({ id: 'ponzi-frame-postman', label: 'Framed Wall: Postman', x: w * 0.50, y: h * 0.48, width: w * 0.52, height: h * 0.64, visible: true });
          else if (r < 68.00) capture({ id: 'ponzi-frame-fireplace', label: 'Framed Wall: Family Portrait', x: w * 0.54, y: h * 0.50, width: w * 0.54, height: h * 0.64, visible: true });
          else capture({ id: 'ponzi-frame-money-man', label: 'Framed Wall: Money Rain', x: w * 0.54, y: h * 0.50, width: w * 0.52, height: h * 0.64, visible: true });
        } else if (isAct2) {
          capture({ id: 'ponzi-grandparents', label: 'Grandparents Pair', x: w * 0.38, y: h * 0.55, width: w * 0.56, height: h * 0.88, visible: true });
        } else if (r < 74.16) {
          capture({ id: 'ponzi-merchant', label: 'Merchant Cutout', x: w * 0.46, y: h * 0.55, width: w * 0.48, height: h * 0.86, visible: true });
        } else {
          capture({ id: 'ponzi-official', label: 'Public Official', x: w * 0.70, y: h * 0.58, width: w * 0.30, height: h * 0.78, visible: true });
        }
      }
      const darkMix = smooth(span(r, 72.96, 73.60));
      return { zoomBlur: 0, panBlurX, vigInner: mix(0.32, 0.26, darkMix), vigAlpha: mix(0.30, 0.54, darkMix) };
    }

    // Helper rendering grouped Act 4 (bearded-man + Δ + Ponzi + from a young age)
    // Persists blurred & scaled down on the left throughout Stage B (NEVER disappears randomly!)
    const drawAct4Group = (targetCtx, localA4, tC) => {
      const canFilter = typeof targetCtx.filter === 'string';
      const inStageB = tC >= 0 && tC > 0.001;
      const gScale = inStageB
        ? pw(tC, [[0.00, 0.90], [0.25, 0.70], [0.55, 0.63], [0.90, 0.61], [1.65, 0.61]], smooth)
        : mix(0.985, 1.055, smoother(span(localA4, 0, 3.20)));
      const gDx = inStageB
        ? pw(tC, [[0.00, -0.05], [0.25, -0.15], [0.55, -0.19], [0.90, -0.20], [1.65, -0.20]], smooth)
        : mix(0.010, -0.008, smoother(span(localA4, 0, 2.85)));
      const gDy = inStageB
        ? pw(tC, [[0.00, 0.01], [0.25, 0.04], [0.55, 0.05], [0.90, 0.03], [1.65, 0.03]], smooth)
        : 0;
      const gRot = inStageB
        ? 0.0
        : (mix(-0.014, 0.014, smoother(span(localA4, 0, 2.85))) + Math.sin(localA4 * 1.15) * 0.005);
      const gAlpha = inStageB
        ? pw(tC, [[0.00, 0.68], [0.18, 0.45], [0.40, 0.28], [0.90, 0.26], [1.65, 0.22]], smooth)
        : 1.0;
      const gBlur = inStageB
        ? pw(tC, [[0.00, 2.0], [0.25, 5.5], [0.55, 8.5], [0.90, 8.5], [1.65, 8.8]], smooth)
        : 0;

      targetCtx.save();
      targetCtx.globalAlpha = gAlpha;
      if (canFilter && gBlur > 0.3) targetCtx.filter = `blur(${gBlur.toFixed(1)}px)`;
      targetCtx.translate(w * (0.570 + gDx), h * (0.62 + gDy));
      targetCtx.rotate(gRot);
      targetCtx.scale(gScale, gScale);
      targetCtx.translate(-w * 0.570, -h * 0.62);

      drawCutoutBottom(targetCtx, beard, w, h, 0.570, 1.045, 1.065, 1.0);

      // REF timing: Ponzi 1.67s, from a young age 1.92s, Δ 2.17..2.50s (within 3.28s Act 4 span)
      const triTrimP = easeOutCubic(span(localA4, 2.17, 2.50));
      drawNeonTriangleTrim(targetCtx, w * 0.679, h * 0.677, h * 0.89, triTrimP, 1.0);

      const burstP = Math.sin(span(localA4, 2.38, 2.86) * Math.PI);
      drawFireStreaks(targetCtx, w, h, sec, smooth(span(localA4, 0.15, 0.85)) * 0.72 + burstP * 0.95, 'front');

      const txtFade = inStageB ? (1 - smooth(span(tC, 0.0, 0.32))) : 1.0;
      if (txtFade > 0.01) {
        targetCtx.save();
        targetCtx.globalAlpha = gAlpha * txtFade;
        drawVerticalRevealText(
          targetCtx,
          (gc, oy) => drawBurnishedGoldSerif(gc, 'Ponzi', w * 0.115, h * 0.548 + oy, h * 0.158, 'left', 1, { scaleX: 0.90, weight: 400, accent }),
          w, h * 0.548, h * 0.158, span(localA4, 1.60, 1.82)
        );
        drawVerticalRevealText(
          targetCtx,
          (gc, oy) => drawCrispWhiteSerif(gc, 'from a young age', w * 0.115, h * 0.718 + oy, h * 0.162, 'left', 1, { scaleX: 0.94, weight: 400 }),
          w, h * 0.718, h * 0.162, span(localA4, 1.88, 2.12)
        );
        targetCtx.restore();
      }

      if (canFilter) targetCtx.filter = 'none';
      targetCtx.restore();
    };

    // === ACT 4: Bearded Man, Vertical Mask Text & Δ TrimPath (REF 75.28 -> 78.56s | 3.28s ref) ===
    if (sec < 20.40 && r < 78.56) {
      const local = r - 75.28;
      const enterBlur = 1 - easeOutCubic(span(local, 0, 0.28));
      drawMoodyCrimsonStage(ctx, w, h, sec, 1.35, true);
      // Side amber glows (off center coat) + fire streaks behind shoulders
      for (const gx of [0.22, 0.78]) {
        const sGlow = ctx.createRadialGradient(w * gx, h * 0.90, 4, w * gx, h * 0.90, w * 0.28);
        sGlow.addColorStop(0.0, 'rgba(245, 118, 22, 0.28)');
        sGlow.addColorStop(0.55, 'rgba(185, 58, 10, 0.12)');
        sGlow.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sGlow;
        ctx.fillRect(0, h * 0.48, w, h * 0.52);
      }
      drawFireStreaks(ctx, w, h, sec, smooth(span(local, 0.15, 0.75)) * 1.30 + Math.sin(span(local, 2.38, 2.84) * Math.PI) * 0.55, 'back');
      drawDustMotes(ctx, w, h, sec, 24, true);

      drawAct4Group(ctx, local, 0);

      const preC = span(local, 3.18, 3.28);
      if (preC > 0.01) {
        ctx.save();
        ctx.translate(w * 0.71, h * 0.54);
        ctx.rotate(-0.175);
        ctx.scale(1.62, 1.62);
        drawBurnishedGoldSerif(ctx, 'Made him', 0, 0, h * 0.195, 'center', mix(0.18, 0.45, preC), { scaleX: 0.91, weight: 400, accent });
        ctx.restore();
      }

      if (capture) capture({ id: 'ponzi-beard', label: 'Bearded Man Portrait', x: w * 0.58, y: h * 0.52, width: w * 0.46, height: h * 0.92, visible: true });
      return { zoomBlur: enterBlur * 0.35, panBlurX: enterBlur * -0.65, vigInner: 0.26, vigAlpha: 0.56 };
    }

    // === STAGE B — CONTINUOUS YOUNG PONZI + COLLISION HANDOFF (REF 78.56 -> 88.20s | full 9.64s ref span!) ===
    if (sec < 20.40) {
      const local = r - 78.56; // 0.00 .. 9.64s (1:1 REF seconds inside Stage B!)
      // EXACT 90-FRAME WHIP TIMELINE (ref 82.60s -> 86.20s mapped to local = ref_sec - 78.56):
      // Whip #1: local 4.68 -> 5.24s (ref 83.24 -> 83.80s): Suffer whips RIGHT ->, smoking Young Ponzi + "born ? rich" whips IN from LEFT!
      // Whip #2: local 6.08 -> 6.44s (ref 84.64 -> 85.00s): "born ? rich" whips RIGHT ->, smoking Ponzi slides to RIGHT edge, "Enjoy..." types LEFT!
      const whip1P = easeInOutCubic(span(local, 4.62, 5.20));
      const whip2P = easeInOutCubic(span(local, 6.06, 6.38));
      const isRightSmoke = local >= 4.62;
      const isLeisure = local >= 6.24;
      const whip1Active = local >= 4.58 && local <= 5.26;
      const whip2Active = local >= 6.02 && local <= 6.44;
      const whip1Vel = whip1Active ? Math.sin(span(local, 4.62, 5.20) * Math.PI) : 0;
      const whip2Vel = whip2Active ? Math.sin(span(local, 6.06, 6.38) * Math.PI) : 0;

      drawMoodyCrimsonStage(ctx, w, h, sec, local >= 1.68 && local < 4.70 ? 1.45 : 1.18, local >= 1.68 && local < 4.70);
      drawDustMotes(ctx, w, h, sec, 20, isRightSmoke);

      let panBlurX = 0, zoomBlur = 0, hazeAmt = 0, overlayFn = null;

      // Helper to render the outgoing Suffer hero (used both solo AND during Whip #1 simultaneous overlap!)
      const renderSufferWorld = (targetCtx, shiftXFrac = 0, shiftYFrac = 0, smearAmt = 0) => {
        const facePx = 0.667, facePy = 0.285;
        const bounceOn = smooth(span(local, 1.55, 2.05));
        const bounceY = pw(local, [
          [1.88, 0.000], [2.48, 0.022], [2.76, 0.015], [3.00, 0.026],
          [3.56, -0.012], [3.84, 0.002], [4.20, 0.032], [4.68, 0.028]
        ], smooth) * bounceOn;
        const swayZ = (Math.sin(local * 2.85 + 0.4) * 0.009 + Math.sin(local * 1.15) * 0.006) * bounceOn;
        const rotX3D = Math.sin(local * 2.55) * 0.032 * bounceOn;
        const rotY3D = Math.cos(local * 1.75 + 0.8) * 0.042 * bounceOn;
        const cam3D = { x: Math.sin(local * 1.6) * 0.008 * bounceOn, y: bounceY * 0.72, z: Math.sin(local * 2.2) * 0.018 * bounceOn, rotX: rotX3D, rotY: rotY3D, rotZ: swayZ };

        const camRot = pw(local, [
          [0.00, 0.000], [1.28, 0.000], [1.52, -0.080], [1.64, -0.155], [1.84, -0.192],
          [2.16, -0.170], [2.72, -0.150], [2.88, -0.095], [3.08, -0.065], [3.56, -0.055], [4.68, -0.052]
        ], smooth) + swayZ;
        const camZoom = pw(local, [
          [0.00, 1.00], [1.28, 1.00], [1.52, 1.15], [1.64, 1.44], [1.84, 1.62],
          [2.16, 1.58], [2.72, 1.60], [2.88, 1.86], [3.08, 2.04], [3.56, 2.14], [4.68, 2.16]
        ], smooth) * (1 + Math.sin(local * 1.9) * 0.014 * bounceOn);
        const camTx = pw(local, [
          [0.00, facePx], [1.28, facePx], [1.52, 0.48], [1.64, 0.30], [1.84, 0.195],
          [2.16, 0.192], [2.72, 0.185], [2.88, 0.090], [3.08, 0.018], [3.56, -0.016], [4.68, -0.016]
        ], smooth) + cam3D.x + shiftXFrac;
        const camTy = pw(local, [
          [0.00, facePy], [1.28, facePy], [1.52, 0.36], [1.64, 0.43], [1.84, 0.495],
          [2.16, 0.490], [2.72, 0.500], [2.88, 0.510], [3.08, 0.518], [3.56, 0.525], [4.68, 0.525]
        ], smooth) + bounceY + shiftYFrac;

        const tilt1Blur = Math.sin(span(local, 1.24, 1.82) * Math.PI) * 0.55;
        const tilt2Blur = Math.sin(span(local, 2.62, 3.20) * Math.PI) * 0.95;
        if (local < 4.68) {
          panBlurX = tilt2Blur * -0.25;
          zoomBlur = Math.max(tilt1Blur, tilt2Blur);
          hazeAmt = Math.max(tilt1Blur * 0.30, tilt2Blur * 0.42);
        }

        const drawWorld = (g) => {
          const pHero = plane3DTransform(0, cam3D, w, h);
          const pMid = plane3DTransform(-h * 0.28, cam3D, w, h);
          g.save();
          g.translate(w * camTx + pHero.dx * 0.2, h * camTy + pHero.dy * 0.2);
          g.rotate(camRot);
          g.transform(1, Math.sin(rotX3D) * 0.18, Math.sin(rotY3D) * 0.12, 1, 0, 0);
          g.scale(camZoom * pHero.scale, camZoom * pHero.scale);
          g.translate(-w * facePx, -h * facePy);

          if (local < 2.95) {
            g.save();
            g.translate(pMid.dx * 0.28, pMid.dy * 0.28);
            drawFireStreaks(g, w, h, sec, (1 - smooth(span(local, 0, 0.55))) * 0.45, 'back');
            drawAct4Group(g, 3.28 + local, local);
            g.restore();
          }

          const ypCx = pw(local, [[0.00, 1.08], [0.25, 0.74], [0.52, 0.590], [0.90, 0.552], [4.70, 0.552]], smooth);
          const ypBot = pw(local, [[0.00, 1.30], [0.25, 1.22], [0.52, 1.08], [0.90, 1.07], [4.70, 1.07]], smooth);
          const ypH = pw(local, [[0.00, 1.45], [0.25, 1.34], [0.52, 1.15], [0.90, 1.12], [4.70, 1.12]], smooth);
          const ypBlur = pw(local, [[0.00, 9.0], [0.25, 4.2], [0.52, 0.8], [0.90, 0.0]], smooth);
          const yp = local > 0.72 && local < 1.42 ? ypR2 : ypR1;
          if (local >= 1.50) {
            const fgA = smooth(span(local, 1.50, 2.20)) * 0.32;
            const fg = g.createRadialGradient(w * 0.64, h * 0.72, 4, w * 0.64, h * 0.72, w * 0.30);
            fg.addColorStop(0.0, `rgba(245, 118, 22, ${fgA.toFixed(3)})`);
            fg.addColorStop(1.0, 'rgba(245, 118, 22, 0)');
            g.fillStyle = fg;
            g.fillRect(w * 0.30, h * 0.35, w * 0.70, h * 0.65);
            drawFireStreaks(g, w, h, sec, smooth(span(local, 1.65, 2.30)) * 0.55, 'back');
          }
          drawCutoutBottom(g, yp, w, h, ypCx, ypBot, ypH, 1.0, 1.0, ypBlur);

          if (local < 2.02) {
            const mCx = pw(local, [[0.00, 0.69], [0.16, 0.57], [0.32, 0.47], [0.52, 0.420], [0.88, 0.395], [1.28, 0.395]], smooth);
            const mY = pw(local, [[0.00, 0.540], [0.16, 0.544], [0.32, 0.548], [0.52, 0.550], [0.88, 0.550], [1.28, 0.548]], smooth);
            const mScale = pw(local, [[0.00, 1.62], [0.16, 1.42], [0.32, 1.26], [0.52, 1.08], [0.88, 1.00]], smooth);
            const mRot = pw(local, [[0.00, -0.175], [0.16, -0.125], [0.32, -0.075], [0.52, -0.022], [0.88, 0.000]], smooth);
            const mAlpha = pw(local, [[0.00, 0.45], [0.16, 0.94], [0.32, 1.00], [1.65, 0.96], [1.98, 0.0]], smooth);
            const mBlur = pw(local, [[0.00, 5.5], [0.16, 2.2], [0.32, 1.2], [0.52, 0.4], [0.88, 0.0]], smooth);
            const canF = typeof g.filter === 'string';
            g.save();
            if (canF && mBlur > 0.3) g.filter = `blur(${mBlur.toFixed(1)}px)`;
            g.translate(w * mCx, h * mY); g.rotate(mRot); g.scale(mScale, mScale);
            drawBurnishedGoldSerif(g, 'Made him', 0, 0, h * 0.195, 'center', mAlpha, { scaleX: 0.91, weight: 400, accent });
            if (canF) g.filter = 'none';
            g.restore();

            const bRevP = span(local, 0.44, 0.66);
            drawBrushHighlight(g, w * 0.070, h * 0.742, w * 0.238, h * 0.082, '#f8fc04', span(local, 0.62, 0.92), 1.2);
            drawBrushHighlight(g, w * 0.515, h * 0.742, w * 0.405, h * 0.084, '#f8fc04', span(local, 0.66, 0.96), 3.7);
            drawVerticalRevealText(g, (gc, oy) => drawCrispWhiteSerif(gc, 'bitter and resentful', w * 0.072, h * 0.706 + oy, h * 0.178, 'left', 1, { scaleX: 0.92, weight: 400 }), w, h * 0.706, h * 0.178, bRevP);
          }

          drawDustMotes(g, w, h, sec, 84, true, cam3D);
          g.restore();
        };

        drawDirectionalSmear(targetCtx, w, h, smearAmt, -smearAmt * 0.08, drawWorld, 'smearSuffer');

        if (local >= 1.90) {
          const pTxt = plane3DTransform(h * 0.14, cam3D, w, h);
          const drawSufferTxt = (tctx) => {
            if (local >= 2.10) {
              tctx.save();
              tctx.fillStyle = 'rgba(110, 46, 10, 0.22)';
              tctx.fillRect(0, 0, w, h);
              tctx.globalCompositeOperation = 'screen';
              const sGlow = tctx.createRadialGradient(w * 0.48, h * 0.65, 4, w * 0.48, h * 0.65, w * 0.36);
              sGlow.addColorStop(0.0, 'rgba(245, 118, 22, 0.24)');
              sGlow.addColorStop(1.0, 'rgba(245, 118, 22, 0)');
              tctx.fillStyle = sGlow;
              tctx.fillRect(0, h * 0.20, w, h * 0.80);
              tctx.restore();
            }
            const sX = pw(local, [[1.90, 0.405], [2.72, 0.400], [2.94, 0.295], [3.20, 0.245], [4.68, 0.245]], smooth) + shiftXFrac;
            const sY1 = pw(local, [[1.90, 0.460], [2.72, 0.465], [2.94, 0.470], [3.20, 0.472], [4.68, 0.472]], smooth) + shiftYFrac;
            const sLine = pw(local, [[1.90, 0.072], [3.20, 0.084], [4.68, 0.086]], smooth);
            const sSize = pw(local, [[1.90, 0.082], [2.72, 0.085], [3.04, 0.094], [3.34, 0.100], [4.68, 0.100]], smooth);
            const sRot = pw(local, [[1.90, -0.072], [2.72, -0.068], [3.20, -0.056], [4.68, -0.056]], smooth) + swayZ * 1.15;
            const yaw = pw(local, [[1.90, 0.16], [2.72, 0.12], [3.40, -0.02], [4.68, -0.03]], smooth) + Math.sin(rotY3D) * 0.65;
            const pad = w * 0.02, bw = Math.ceil(w * 0.96), bh = Math.ceil(h * 0.40);
            const sb = getBuf('sufferBuf', bw, bh);
            sb.ctx.clearRect(0, 0, bw, bh);
            const baseY = h * 0.12;
            drawCrispWhiteSerif(sb.ctx, typeOn('Why he had to suffer', span(local, 1.92, 2.40)), pad, baseY, h * sSize, 'left', 1, { weight: 400, scaleX: 1.00, ls: -0.035 });
            drawCrispWhiteSerif(sb.ctx, typeOn("for his family's failing fortunes?", span(local, 2.42, 3.44)), pad, baseY + h * sLine, h * sSize, 'left', 1, { weight: 400, scaleX: 0.90, ls: -0.035 });
            tctx.save();
            tctx.translate(w * sX + pTxt.dx * 0.55 - pad, h * sY1 + pTxt.dy * 0.55 + bounceY * h * 0.78 - baseY);
            tctx.translate(pad, baseY); tctx.rotate(sRot); tctx.scale(pTxt.scale, pTxt.scale); tctx.translate(-pad, -baseY);
            const N = 56, sliceW = bw / N;
            for (let i = 0; i < N; i++) {
              const u = (i + 0.5) / N;
              const sc = 1 + yaw * (0.5 - u);
              tctx.drawImage(sb.c, i * sliceW, 0, sliceW + 1, bh, i * sliceW, baseY - baseY * sc, sliceW + 1, bh * sc);
            }
            tctx.restore();
          };
          if (smearAmt > 0.005) {
            drawDirectionalSmear(targetCtx, w, h, smearAmt * 1.15, -smearAmt * 0.10, drawSufferTxt, 'smearSufTxt');
          } else {
            overlayFn = drawSufferTxt;
          }
        }
      };

      // Helper to render the continuous smoking Young Ponzi + "born ? rich" -> "Enjoy a life of leisure" world
      // P1 FIX: Replaced reversed pullBack shrink with TRUE FORWARD ZOOM PUNCH #2 (local 7.64 -> 7.88s / ref 86.20 -> 86.44s)!
      const renderBornLeisureWorld = (targetCtx, worldShiftX = 0, smearAmt = 0) => {
        const billsLocal = Math.max(0, local - 4.72);
        const punch2 = smooth(span(local, 7.60, 7.90));
        const driftSlow = span(local, 6.45, 7.60);
        const driftPost = span(local, 7.90, 9.64);
        const figCx = mix(0.585, 0.945, whip2P) + punch2 * 0.035 + driftPost * 0.010 - driftSlow * 0.006 + worldShiftX;
        const ypDrawCx = figCx - 0.102;
        const ypScale = mix(1.04, 1.20, whip2P) * mix(1.0, 1.06, punch2);
        const ypBot = mix(1.03, 1.09, whip2P) + punch2 * 0.05;
        const bobY = Math.sin(local * 2.15) * 0.008 * h + (driftSlow * -0.022 + driftPost * 0.020) * h;
        const settleScale = 1.0 + (1 - easeOutCubic(span(local, 4.90, 5.36))) * 0.07;
        const inLeisure = local >= 6.06;
        const faceExcl = inLeisure ? 0.55 : 1.5;

        const drawWorld = (g) => {
          drawTumblingBills(g, bills, w, h, billsLocal, smooth(span(local, 4.76, 5.10)), 'back', worldShiftX * w * 0.45, 1.5, true);

          g.save();
          g.translate(0, bobY);
          drawCutoutBottom(g, ypC1, w, h, ypDrawCx, ypBot, 1.06 * settleScale, ypScale, 1.0);
          const smokeP = smooth(span(local, 4.80, 5.34));
          drawCutoutBottom(g, ypC2, w, h, ypDrawCx, ypBot, 1.06 * settleScale, ypScale, Math.max(smokeP, punch2));
          drawPipeSmokePlume(g, w * (figCx - 0.04), h * 0.55, w, h, sec, Math.max(smokeP * (1 - whip2P * 0.35), 0.72));
          g.restore();

          const bGroupX = (0.612 + worldShiftX + whip2P * 1.18) * w;
          if (bGroupX < w * 1.65 && bGroupX > -w * 0.65) {
            const bY = h * 0.692 + bobY * 1.15;
            drawBurnishedGoldSerif(g, '?', bGroupX, h * 0.590 + bobY, h * 0.48, 'center', 1.0, { weight: 700, scaleX: 0.90, accent: '#fff014', ambientGlow: 'rgba(255,215,35,0.28)' });
            drawCrispWhiteSerif(g, 'born', bGroupX - w * 0.011, bY, h * 0.195, 'right', 1.0, { weight: 400, scaleX: 0.90 });
            drawCrispWhiteSerif(g, 'rich', bGroupX + w * 0.011, bY, h * 0.195, 'left', 1.0, { weight: 400, scaleX: 0.90 });
          }

          drawTumblingBills(g, bills, w, h, billsLocal, smooth(span(local, 4.84, 5.18)) * 0.85, 'front', worldShiftX * w * 0.85, faceExcl, true);
        };

        drawDirectionalSmear(targetCtx, w, h, smearAmt, 0, drawWorld, 'smearBorn');

        if (local >= 6.08) {
          const dIn = easeOutBackSoft(span(local, 9.08, 9.52), 1.45);
          const enjoyOffX = (1 - easeOutCubic(span(local, 6.26, 6.54))) * -w * 0.06;
          const tSize = h * mix(0.074, 0.079, punch2);
          const leading = tSize * 0.855;
          const tX = w * mix(0.095, 0.088, punch2) + enjoyOffX + (driftPost * 0.016 - driftSlow * 0.010) * w;
          const tY = h * pw(local, [[6.36, 0.448], [7.60, 0.444], [7.90, 0.456], [9.64, 0.468]], smooth);

          if (local >= 9.08) {
            const dA = smooth(span(local, 9.08, 9.20));
            const dY = mix(h * 0.78, h * 0.48, dIn);
            drawBurnishedGoldSerif(targetCtx, '$', w * 0.525, dY, h * 0.54 * mix(0.75, 1.0, dIn), 'center', dA, { weight: 700, scaleX: 0.90, accent: '#ffed14', ambientGlow: 'rgba(255,215,35,0.28)' });
          }

          targetCtx.save();
          targetCtx.translate(tX, tY);
          targetCtx.rotate(-1.05 * Math.PI / 180);
          drawHorizontalRevealText(targetCtx, 'Enjoy a life of leisure without having', 0, 0, tSize, span(local, 6.08, 7.42), { weight: 400, scaleX: 0.91, feather: 0.48 });
          if (local >= 7.42) {
            drawHorizontalRevealText(targetCtx, 'to worry about a job or money?', 0, leading, tSize, span(local, 7.42, 8.75), { weight: 400, scaleX: 0.91, feather: 0.48 });
          }
          targetCtx.restore();
        }
      };

      if (local < 4.62) {
        renderSufferWorld(ctx, 0, 0, 0);
        if (capture) capture({ id: local < 1.8 ? 'young-ponzi-bitter' : 'young-ponzi-suffer', label: 'Young Ponzi Pipe', x: w * 0.5, y: h * 0.52, width: w * 0.48, height: h * 0.90, visible: true });
      } else if (local <= 5.18) {
        // WHIP #1 (simultaneous continuous overlap — zero fade cut!):
        const outShiftX = whip1P * 1.42;
        const inShiftX = (whip1P - 1.0) * 1.08;
        const smear = whip1Vel * 0.14;
        panBlurX = whip1Vel * 0.52;
        renderSufferWorld(ctx, outShiftX, -whip1P * 0.05, smear);
        renderBornLeisureWorld(ctx, inShiftX, smear * 0.88);
        if (capture) capture({ id: 'ponzi-whip-1', label: 'Whip Transition 1', x: w * 0.5, y: h * 0.50, width: w * 0.56, height: h * 0.88, visible: true });
      } else {
        const smear2 = whip2Vel * 0.14;
        const punch2Kick = local >= 7.58 && local <= 7.92 ? Math.sin(span(local, 7.58, 7.92) * Math.PI) * 0.28 : 0;
        const exitSlam = smooth(span(local, 9.38, 9.64));
        panBlurX = whip2Vel * 0.58;
        zoomBlur = Math.max(punch2Kick, exitSlam * 0.80);
        renderBornLeisureWorld(ctx, 0, smear2);
        if (capture) capture({ id: isLeisure ? 'ponzi-dollar-slam' : 'ponzi-born-rich', label: 'Young Ponzi Finale', x: w * 0.55, y: h * 0.50, width: w * 0.48, height: h * 0.88, visible: true });
      }
      return { zoomBlur, panBlurX, haze: hazeAmt, overlay: overlayFn, vigInner: 0.26, vigAlpha: 0.56 };
    }

    // === ACTS 7–10 CONTINUATION (20.40 -> 37.00s | mapped 1:1 to REF 88.20 -> 104.80s!) ===
    const t = sec - 20.40;

    // Brief yellow-backed tilted greyscale Ponzi flash bridging $ slam into TEENAGER (REF 88.20-88.55s | t = 0.00..0.30s)
    if (t < 0.30) {
      const fP = span(t, 0.00, 0.30);
      const outMix = smooth(span(t, 0.22, 0.30));
      ctx.fillStyle = '#d8cec6';
      ctx.fillRect(0, 0, w, h);
      const wg = ctx.createRadialGradient(w * 0.52, h * 0.50, w * 0.06, w * 0.50, h * 0.50, Math.hypot(w, h) * 0.62);
      wg.addColorStop(0.0, 'rgba(255, 240, 165, 0.28)');
      wg.addColorStop(0.55, 'rgba(178, 108, 86, 0.22)');
      wg.addColorStop(1.0, 'rgba(90, 82, 76, 0.26)');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, w, h);

      if (ready(ypR1)) {
        const canF = typeof ctx.filter === 'string';
        const fSc = mix(2.25, 2.45, fP);
        ctx.save();
        ctx.translate(w * 0.50, h * 0.54);
        ctx.rotate((30 - fP * 4) * Math.PI / 180);
        ctx.scale(fSc, fSc);
        if (canF) ctx.filter = 'grayscale(0.72) sepia(0.32) contrast(1.08) brightness(1.14) blur(5.5px)';
        const dh = h * 0.92;
        const dw = dh * (imgW(ypR1) / Math.max(1, imgH(ypR1)));
        ctx.drawImage(ypR1, -dw * 0.52, -dh * 0.42, dw, dh);
        if (canF) ctx.filter = 'none';
        ctx.restore();
      }

      if (outMix > 0.01) {
        ctx.fillStyle = `rgba(13, 1, 1, ${outMix.toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
      if (capture) capture({ id: 'ponzi-yellow-flash', label: 'Ponzi Flash Transition', x: w * 0.50, y: h * 0.50, width: w * 0.65, height: h * 0.88, visible: true });
      return { zoomBlur: outMix * 0.75, vigInner: 0.34, vigAlpha: 0.24 };
    }

    // Cached procedural HANDWRITTEN chalk "E = mc²" sprites (3 organic stroke variants, zero sterile digital serif!)
    const getChalkEmc2Sprite = (variant = 0) => {
      const sig = `emc2_hand_v2_${variant}`;
      const bw = 360, bh = 128;
      const ent = getBuf(sig, bw, bh);
      if (ent.sig === sig) return ent.c;
      const g = ent.ctx;
      g.clearRect(0, 0, bw, bh);
      g.save();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      const slant = variant === 0 ? -0.14 : (variant === 1 ? -0.22 : -0.09);
      const jitter = (a, b) => (hash(a * 7.3 + variant * 19.1 + b * 3.7) - 0.5) * 4.5;
      g.translate(bw * 0.08, bh * 0.72);
      g.transform(1, 0, slant, 1, 0, 0);

      const strokeChalk = (drawPath, lw) => {
        // Outer soft dusty chalk halo
        g.strokeStyle = 'rgba(248, 240, 238, 0.20)';
        g.lineWidth = lw * 2.0;
        g.beginPath(); drawPath(); g.stroke();
        // Main bright chalk core
        g.strokeStyle = 'rgba(255, 252, 248, 0.94)';
        g.lineWidth = lw;
        g.beginPath(); drawPath(); g.stroke();
        // Secondary offset dry-chalk grain fiber
        g.save();
        g.translate(jitter(1, lw) * 0.3, jitter(2, lw) * 0.25);
        g.strokeStyle = 'rgba(255, 250, 245, 0.46)';
        g.lineWidth = Math.max(1.0, lw * 0.42);
        g.beginPath(); drawPath(); g.stroke();
        g.restore();
      };

      const lw = variant === 1 ? 3.8 : 4.4;
      // Handwritten cursive "E" (rounded 3-like/script E)
      strokeChalk(() => {
        g.moveTo(46, -64 + jitter(1,1));
        g.bezierCurveTo(18, -70, 2, -48, 12, -32);
        g.bezierCurveTo(22, -26, 40, -28, 44, -30);
        g.moveTo(14, -32);
        g.bezierCurveTo(0, -18, 4, 4, 34, 2);
        g.quadraticCurveTo(50, 1, 58, -6);
      }, lw);
      // Slightly uneven "="
      strokeChalk(() => {
        g.moveTo(86, -38 + jitter(3,1)); g.quadraticCurveTo(106, -40, 124, -36 + jitter(3,2));
        g.moveTo(88, -21 + jitter(4,1)); g.quadraticCurveTo(108, -23, 126, -19 + jitter(4,2));
      }, lw * 0.85);
      // Fluid handwritten "m"
      strokeChalk(() => {
        g.moveTo(156, -30); g.lineTo(152, 0 + jitter(5,1));
        g.moveTo(154, -22); g.bezierCurveTo(164, -38, 180, -34, 178, -2);
        g.moveTo(178, -22); g.bezierCurveTo(188, -38, 206, -34, 204, -2);
        g.quadraticCurveTo(208, 4, 218, -4);
      }, lw * 0.92);
      // Sweeping handwritten "c"
      strokeChalk(() => {
        g.moveTo(258, -28 + jitter(6,1));
        g.bezierCurveTo(234, -40, 218, -16, 228, -2);
        g.bezierCurveTo(238, 7, 256, 2, 268, -10);
      }, lw * 0.92);
      // Superscript handwritten "2"
      strokeChalk(() => {
        g.moveTo(276, -54 + jitter(7,1));
        g.bezierCurveTo(282, -70, 304, -68, 298, -50);
        g.quadraticCurveTo(292, -38, 274, -32);
        g.quadraticCurveTo(288, -30, 304, -33 + jitter(7,2));
      }, lw * 0.72);

      // Subtle chalk-dust erosion speckles inside glyph strokes
      g.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 90; i++) {
        const sx = hash(i * 11.3 + variant * 7) * bw;
        const sy = hash(i * 17.9 + variant * 13) * bh;
        g.fillStyle = `rgba(0,0,0,${(0.14 + hash(i * 5.1) * 0.28).toFixed(2)})`;
        g.fillRect(sx, sy, 2 + hash(i) * 3, 1.5);
      }
      g.restore();
      ent.sig = sig;
      return ent.c;
    };

    // Authentic 3-plane 3D-parallax HANDWRITTEN E = mc² chalk field (left/right/up/down drift per depth layer!)
    const drawMathChalk = (g, alpha, darkInk = false) => {
      if (alpha <= 0.01) return;
      const canF = typeof g.filter === 'string';
      const u = Math.max(0, t - 6.20); // 0.00 at REF 94.40s
      const camPush = pw(t, [
        [6.20, 0.00], [7.10, 0.14], [7.80, 0.44], [8.50, 0.72], [9.60, 0.94], [11.40, 1.18]
      ], smooth);
      const sprites = [getChalkEmc2Sprite(0), getChalkEmc2Sprite(1), getChalkEmc2Sprite(2)];

      // [x0, y0, sizeH, rotRad, layer (0=far, 1=mid, 2=near), vxMul, vyMul, variant]
      // Matches OpenCV multi-depth spread: far slow/subtle, mid steady L+drift, near fast L+vertical float
      const formulas = [
        // Far plane (z=-1): tiny, faint, slow left/right/up/down ambient drift
        [0.44, 0.18, 0.056, -0.06, 0, -0.09,  0.025, 2],
        [0.72, 0.12, 0.052,  0.04, 0, -0.06, -0.020, 0],
        [0.86, 0.40, 0.058, -0.04, 0, -0.11,  0.018, 1],
        [0.60, 0.64, 0.054,  0.06, 0, -0.08, -0.022, 2],
        [0.98, 0.26, 0.056, -0.05, 0, -0.10,  0.020, 0],
        [1.10, 0.56, 0.052,  0.03, 0, -0.07, -0.015, 1],
        [0.40, 0.76, 0.054, -0.04, 0, -0.06,  0.016, 0],
        [0.78, 0.82, 0.058,  0.05, 0, -0.09, -0.024, 2],
        // Mid plane (z=0): crisp handwritten chalk, varied L/R/U/D relative parallax
        [0.54, 0.15, 0.092, -0.06, 1, -0.24, -0.035, 0],
        [0.84, 0.28, 0.104,  0.04, 1, -0.29,  0.030, 1],
        [0.66, 0.50, 0.098, -0.04, 1, -0.22, -0.025, 2],
        [1.04, 0.36, 0.108, -0.05, 1, -0.32,  0.040, 0],
        [0.94, 0.70, 0.094,  0.04, 1, -0.26, -0.032, 1],
        [1.22, 0.50, 0.100, -0.03, 1, -0.28,  0.028, 2],
        [0.48, 0.40, 0.088,  0.05, 1, -0.20,  0.022, 1],
        // Near plane (z=+1): large foreground handwritten chalk rushing past with DoF blur
        [0.76, 0.30, 0.152, -0.05, 2, -0.48, -0.055, 1],
        [1.14, 0.46, 0.168, -0.03, 2, -0.54,  0.048, 0],
        [0.98, 0.14, 0.158,  0.04, 2, -0.44, -0.042, 2],
        [1.32, 0.24, 0.176, -0.06, 2, -0.56,  0.035, 1],
        [0.88, 0.74, 0.148, -0.04, 2, -0.42, -0.038, 0],
      ];

      const getChalkFiltered = (vIdx, layer, invert) => {
        const blurPx = layer === 0 ? 1.3 : (layer === 1 ? 0.0 : 1.0);
        if (blurPx <= 0.2 && !invert) return sprites[vIdx];
        const fKey = `emc2f_${vIdx}_${layer}_${invert ? 1 : 0}`;
        const base = sprites[vIdx];
        const fEnt = getBuf(fKey, base.width, base.height);
        if (fEnt.sig !== fKey) {
          const fg = fEnt.ctx;
          fg.clearRect(0, 0, base.width, base.height);
          if (canF) {
            const filters = [];
            if (blurPx > 0.2) filters.push(`blur(${blurPx.toFixed(1)}px)`);
            if (invert) filters.push('invert(0.85)');
            if (filters.length) fg.filter = filters.join(' ');
          }
          fg.drawImage(base, 0, 0);
          if (canF) fg.filter = 'none';
          fEnt.sig = fKey;
        }
        return fEnt.c;
      };

      g.save();
      for (const [x0, y0, shFrac, rot, layer, vxMul, vyMul, vIdx] of formulas) {
        const sp = getChalkFiltered(vIdx, layer, darkInk);
        const zoomGrow = 1.0 + camPush * (layer === 0 ? 0.14 : (layer === 1 ? 0.32 : 0.56));
        const px = x0 + camPush * vxMul + Math.sin(u * 0.55 + vIdx * 2.1) * (0.008 * (layer + 1));
        const py = y0 + camPush * vyMul + Math.cos(u * 0.72 + x0 * 5.0) * (0.010 + layer * 0.006);
        if (px < -0.35 || px > 1.32 || py < -0.20 || py > 1.18) continue;

        const dh = h * shFrac * zoomGrow;
        const dw = dh * (sp.width / sp.height);
        const layerAlpha = layer === 0 ? 0.26 : (layer === 1 ? 0.56 : 0.78);
        g.save();
        g.globalAlpha = clamp(alpha * layerAlpha * (darkInk ? 0.55 : 1.0));
        g.translate(px * w, py * h);
        g.rotate(rot + Math.sin(u * 0.4 + y0 * 4) * 0.015);
        g.drawImage(sp, -dw * 0.5, -dh * 0.5, dw, dh);
        g.restore();
      }
      g.restore();
    };

    // Cached warmer crimson bearded-man ghost (#c41c12) for Act 8 peek
    const getCrimsonGhostBeard = () => {
      if (!ready(beard)) return null;
      const bw = beard.naturalWidth, bh = beard.naturalHeight;
      const sig = `${bw}x${bh}|${beard.src}|crimsonGhostV2`;
      const ent = getBuf('crimsonGhostBeard', bw, bh);
      if (ent.sig === sig) return ent.c;
      const g = ent.ctx;
      g.clearRect(0, 0, bw, bh);
      g.drawImage(beard, 0, 0, bw, bh);
      g.save();
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = '#c41c12';
      g.globalAlpha = 0.72;
      g.fillRect(0, 0, bw, bh);
      g.globalAlpha = 1.0;
      g.restore();
      ent.sig = sig;
      return ent.c;
    };

    // Helper: rich deep-crimson & amber roaring flame wall (skipBgWash allows full-width roaring foreground flames!)
    const drawRoaringFlames = (g, riseFrac, intensity = 1, sideWrapOnly = false, skipBgWash = false) => {
      if (riseFrac <= 0.01) return;
      g.save();
      if (!sideWrapOnly && !skipBgWash) {
        const bg = g.createLinearGradient(0, h, 0, 0);
        bg.addColorStop(0.00, `rgba(180, 48, 4, ${(0.88 * intensity).toFixed(3)})`);
        bg.addColorStop(0.45, `rgba(92, 14, 2, ${(0.72 * intensity).toFixed(3)})`);
        bg.addColorStop(1.00, `rgba(18, 2, 1, ${(0.55 * intensity).toFixed(3)})`);
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
      }
      g.globalCompositeOperation = 'screen';
      const baseTop = h * (1.06 - riseFrac * 0.96);
      const fg = g.createLinearGradient(0, h, 0, baseTop - h * 0.14);
      fg.addColorStop(0.00, `rgba(255, 138, 12, ${(0.56 * intensity).toFixed(3)})`);
      fg.addColorStop(0.32, `rgba(205, 52, 6, ${(0.48 * intensity).toFixed(3)})`);
      fg.addColorStop(0.72, `rgba(96, 12, 2, ${(0.28 * intensity).toFixed(3)})`);
      fg.addColorStop(1.00, 'rgba(0,0,0,0)');
      g.fillStyle = fg;
      g.fillRect(0, Math.max(0, baseTop - h * 0.18), w, h);
      // Organic tongues concentrated along bottom & left/right margins
      for (let i = 0; i < 18; i++) {
        const s = i * 4.31 + 1.7;
        const sideBias = sideWrapOnly ? (i % 2 === 0 ? hash(s) * 0.28 : 0.72 + hash(s) * 0.28) : (hash(s) * 1.12 - 0.06);
        const fx = (sideBias + Math.sin(t * (3.1 + (i % 3)) + s) * 0.020) * w;
        const fh = h * (0.26 + hash(s + 2) * 0.44) * riseFrac * (0.85 + 0.15 * Math.sin(t * (6.2 + i * 0.7) + s));
        const fw = w * (0.055 + hash(s + 5) * 0.075);
        const fy = h - fh * (sideWrapOnly ? 0.45 : 0.30);
        const rg = g.createRadialGradient(fx, fy, fw * 0.08, fx, fy, Math.max(fw, fh * 0.62));
        rg.addColorStop(0.0, `rgba(255, 148, 22, ${(0.52 * intensity).toFixed(3)})`);
        rg.addColorStop(0.45, `rgba(185, 38, 4, ${(0.34 * intensity).toFixed(3)})`);
        rg.addColorStop(1.0, 'rgba(0,0,0,0)');
        g.fillStyle = rg;
        g.fillRect(fx - fw * 1.6, fy - fh, fw * 3.2, fh * 2);
      }
      g.restore();
    };

    // === ACT 7 + 7B + 7C: TEENAGER CW Spin -> Coin Hand Parallax -> COLLEGE -> Woman Slide + Math Chalk (t = 0.00 -> 10.00s) ===
    if (t < 11.75) {
      // Phase 1: TEENAGER CW spin-in (POSITIVE angle! +42deg -> 0deg, 4.2x -> 1.00x)
      // Phase 2: Two-layer parallax coin-hand (bg shrinks 1.00x -> 0.77x -> zooms back 1.01x -> 1.53x!)
      // Phase 3: COLLEGE 1-frame cut-off (4.76) + 3-frame L->R wipe-on (4.80..4.88), left pan -0.201w + 16% dim!
      const bgScale = pw(t, [
        [0.26, 4.20], [0.44, 3.30], [0.60, 1.95], [0.80, 1.35], [1.08, 1.04], [1.28, 1.00], [1.64, 1.00],
        [2.00, 0.84], [2.40, 0.77], [3.56, 0.77], [3.84, 0.85], [4.00, 1.01], [4.60, 1.46], [4.96, 1.53], [11.75, 1.53]
      ], smooth);
      const bgRotDeg = pw(t, [
        [0.26, 46.0], [0.44, 31.0], [0.60, 16.0], [0.80, 5.5], [1.08, 1.5], [1.28, 0.0], [11.75, 0.0]
      ], smooth);
      const bgPanX = pw(t, [
        [0.00, 0.0], [5.24, 0.0], [5.60, -0.09], [5.72, -0.145], [6.20, -0.201], [11.75, -0.215]
      ], smooth);
      const bgDim = pw(t, [
        [0.00, 1.0], [5.24, 1.0], [6.20, 0.83], [7.80, 0.38], [8.50, 0.24], [10.0, 0.22]
      ], smooth);

      // Draw background crimson arch + TEENAGER/COLLEGE + suitcase Ponzi
      ctx.fillStyle = '#0d0101';
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w * (0.50 + bgPanX), h * 0.50);
      ctx.rotate(bgRotDeg * Math.PI / 180);
      ctx.scale(bgScale, bgScale);
      ctx.translate(-w * 0.50, -h * 0.50);

      ctx.drawImage(getCrimsonArch(archImg, w, h), 0, 0, w, h);
      drawDustMotes(ctx, w, h, sec, 26, false);

      // TEENAGER (0..4.76) -> 1-frame cut OFF -> 3-frame L->R wipe COLLEGE (4.80..8.10)
      if (t < 4.76) {
        drawBurnishedGoldSerif(ctx, teenWord, w * 0.502, h * 0.350, h * 0.215, 'center', 1.0, { scaleX: 0.76, weight: 700, accent, ambientGlow: 'rgba(255,195,18,0.34)' });
      } else if (t >= 4.80 && t < 8.30) {
        const colAlpha = 1 - smooth(span(t, 6.80, 8.20));
        const colWipe = clamp(span(t, 4.78, 4.90));
        const colWord = 'COLLEGE';
        if (colAlpha > 0.01) {
          ctx.save();
          if (colWipe < 0.99) {
            ctx.beginPath();
            ctx.rect(w * 0.20, 0, w * 0.60 * colWipe, h);
            ctx.clip();
          }
          drawBurnishedGoldSerif(ctx, colWord, w * 0.504, h * 0.350, h * 0.215, 'center', colAlpha, { scaleX: 0.82, weight: 700, accent, ambientGlow: 'rgba(255,195,18,0.32)' });
          ctx.restore();
        }
      }

      // Ground shadow + black-and-white suitcase Ponzi
      const sg = ctx.createRadialGradient(w * 0.500, h * 0.99, w * 0.02, w * 0.500, h * 0.99, w * 0.14);
      sg.addColorStop(0, 'rgba(0,0,0,0.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg; ctx.fillRect(w * 0.34, h * 0.90, w * 0.33, h * 0.10);
      drawCutoutBottom(ctx, bwSuit, w, h, 0.500, 1.05, 1.14, 1.0, 1 - smooth(span(t, 6.20, 7.20)));
      ctx.restore();

      if (bgDim < 0.99) {
        ctx.fillStyle = `rgba(14, 2, 2, ${(1 - bgDim).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
      // Deep oxblood-mauve haze matching measured REF BGR (36,33,52) behind woman & handwritten E=mc² (96.00..98.20s)
      if (t >= 7.60 && t < 10.20) {
        const darkW = smooth(span(t, 7.60, 8.25)) * (1 - smooth(span(t, 9.85, 10.20)));
        if (darkW > 0.01) {
          ctx.fillStyle = `rgba(18, 5, 9, ${(darkW * 0.32).toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = `rgba(62, 36, 40, ${(darkW * 0.28).toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
        }
      }

      // Act 8B warm radial paper sky transition behind woman (t >= 9.95s: #eceae2 core -> #261812 lower-left)
      if (t >= 9.95) {
        const skyP = smooth(span(t, 9.95, 10.42));
        ctx.save();
        ctx.globalAlpha = skyP;
        const sg = ctx.createRadialGradient(w * 0.26, h * 0.30, w * 0.06, w * 0.26, h * 0.36, Math.hypot(w, h) * 0.62);
        sg.addColorStop(0.0, '#eceae2');
        sg.addColorStop(0.45, '#d6d2c4');
        sg.addColorStop(0.82, '#5a4236');
        sg.addColorStop(1.0, '#261812');
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      // Faint glowing chalk E=mc² overlay + pre-tinted crimson blurred portrait peek behind woman
      if (t >= 6.20) {
        const chA = pw(t, [[6.20, 0.0], [6.60, 0.30], [7.60, 0.18], [8.80, 0.44], [9.80, 0.36], [10.40, 0.32], [11.40, 0.28]], smooth);
        drawMathChalk(ctx, chA, t >= 10.08);
        const peekA = pw(t, [[8.10, 0.0], [8.40, 0.05], [9.20, 0.06], [9.85, 0.03], [10.15, 0.0]], smooth);
        const ghostBeard = peekA > 0.01 ? getCrimsonGhostBeard() : null;
        if (ghostBeard) {
          ctx.save();
          ctx.globalAlpha = peekA;
          ctx.globalCompositeOperation = 'screen';
          drawCutoutBottom(ctx, ghostBeard, w, h, 0.67, 0.96, 0.90, 1.0, 1.0, 12.0);
          ctx.restore();
        }
      }

      // Phase 2 foreground: Coin-Hand zoom BACK (1.64..2.40) -> Hold + word-by-word pop -> Zoom THROUGH (3.56..4.02)
      if (t >= 1.64 && t <= 4.04) {
        const inScale = pw(t, [[1.64, 3.80], [1.84, 2.25], [2.00, 1.48], [2.25, 1.06], [2.55, 1.00]], easeOutCubic);
        const outScale = pw(t, [[3.56, 1.00], [3.72, 1.24], [3.84, 2.15], [3.96, 3.80]], smooth);
        const hScale = t < 3.56 ? inScale : outScale;
        const hBlur = t < 3.56
          ? pw(t, [[1.64, 14.0], [1.92, 7.5], [2.16, 2.4], [2.38, 0.0]], smooth)
          : pw(t, [[3.56, 0.0], [3.72, 5.5], [3.88, 13.0]], smooth);
        const hAlpha = t > 3.88 ? (1 - span(t, 3.88, 4.02)) : smooth(span(t, 1.64, 1.82));
        drawCutoutBottom(ctx, coinHand, w, h, 0.504, 1.01 + (hScale - 1) * 0.24, 1.02, hScale, hAlpha, hBlur);

        // Exact 0.20s word-by-word pop cadence on left!
        if (t >= 2.54) {
          const txtOutX = t >= 3.56 ? -span(t, 3.56, 3.88) * w * 0.14 : 0;
          const txtOutA = t >= 3.56 ? (1 - span(t, 3.56, 3.86)) : 1.0;
          const tx = w * 0.088 + txtOutX;
          drawCrispWhiteSerif(ctx, 'following', tx, h * 0.440, h * 0.088, 'left', txtOutA, { weight: 400, scaleX: 0.90 });
          if (t >= 2.76) {
            const l2 = t >= 2.96 ? "his father's" : 'his';
            drawCrispWhiteSerif(ctx, l2, tx, h * 0.528, h * 0.088, 'left', txtOutA, { weight: 400, scaleX: 0.90 });
          }
          if (t >= 3.16) {
            drawCrispWhiteSerif(ctx, 'death', tx, h * 0.616, h * 0.088, 'left', txtOutA, { weight: 400, scaleX: 0.90 });
          }
        }
      }

      // Phase 3 foreground: Woman slides IN from right (5.56..6.20), holds, then slides LEFT (7.00..8.20)!
      if (t >= 5.56) {
        const wTorsoCx = pw(t, [
          [5.56, 1.24], [5.72, 0.85], [6.00, 0.73], [6.20, 0.70], [7.00, 0.70], [8.20, 0.270], [9.95, 0.270], [10.45, 0.14], [11.75, 0.14]
        ], smooth);
        const wDrawCx = wTorsoCx - 0.225;
        const wScale = pw(t, [[5.56, 1.02], [7.00, 1.00], [8.20, 1.00], [9.95, 1.00], [10.45, 1.18]], smooth);
        const wBot = pw(t, [[5.56, 1.01], [9.95, 1.01], [10.45, 1.07]], smooth);
        const wBlur = pw(t, [[5.56, 6.0], [5.95, 3.8], [6.30, 0.0], [7.20, 0.0], [7.60, 2.2], [8.20, 0.0]], smooth);
        drawCutoutBottom(ctx, womanImg, w, h, wDrawCx, wBot, 1.00, wScale, 1.0, wBlur);
      }

      // Act 8B: Organic bright cream-white cloud sweep revealing man-profile + burnt-orange "Other / Plans" (t = 10.00..11.75)
      if (t >= 9.95) {
        const clP = smooth(span(t, 9.98, 10.48));
        const clLeftX = mix(1.04, 0.33, clP) * w - smooth(span(t, 11.40, 11.75)) * w * 0.42;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(w * 1.1, h * 1.1);
        ctx.lineTo(clLeftX, h * 1.1);
        for (let i = 14; i >= 0; i--) {
          const fy = i / 14;
          const jag = Math.sin(fy * 11.2 + t * 1.8) * w * 0.032 + Math.cos(fy * 19.5) * w * 0.018;
          ctx.lineTo(clLeftX + jag + fy * w * 0.02, fy * h);
        }
        ctx.lineTo(w * 1.1, -h * 0.1);
        ctx.closePath();
        ctx.clip();

        // Warm cream cloud sky (#E9ECDB) + man-profile silhouette + soft cream mist over lower grass
        ctx.fillStyle = '#e9ecdb';
        ctx.fillRect(0, 0, w, h);
        drawCutoutBottom(ctx, manProf, w, h, 0.49, 1.04, 1.12, 1.0, 0.96);
        const mist = ctx.createLinearGradient(0, h * 0.70, 0, h);
        mist.addColorStop(0.0, 'rgba(233, 236, 219, 0)');
        mist.addColorStop(1.0, 'rgba(233, 236, 219, 0.90)');
        ctx.fillStyle = mist;
        ctx.fillRect(0, h * 0.70, w, h * 0.30);

        // Heavy condensed burnt-orange "Other / Plans" (#DE5812)
        if (t >= 10.35) {
          const opP = easeOutCubic(span(t, 10.35, 10.65));
          const opSc = mix(0.95, 1.05, span(t, 10.35, 11.55));
          ctx.save();
          ctx.globalAlpha = 0.88 * opP;
          ctx.globalCompositeOperation = 'multiply';
          ctx.translate(w * 0.390, h * 0.275);
          ctx.scale(opSc * 0.80, opSc);
          ctx.font = `900 ${(h * 0.42).toFixed(1)}px "Impact", "Arial Black", sans-serif`;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#de5812';
          ctx.fillText('Other', 0, 0);
          ctx.fillText('Plans', w * 0.02, h * 0.375);
          ctx.restore();
        }
        ctx.restore();
      }

      // White bloom wipe transition into Classroom (peaks at t = 11.75)
      const bloomIn = smooth(span(t, 11.48, 11.75));
      if (bloomIn > 0.01) {
        ctx.fillStyle = `rgba(244, 244, 224, ${(bloomIn * 0.92).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }

      if (capture) capture({ id: t < 4.76 ? 'ponzi-teenager' : (t < 6.0 ? 'ponzi-college' : 'ponzi-other-plans'), label: t < 4.76 ? 'TEENAGER & Coins' : 'COLLEGE & Other Plans', x: w * 0.50, y: h * 0.50, width: w * 0.72, height: h * 0.86, visible: true });
      const flashOut = t < 0.14 ? (1 - span(t, 0.0, 0.14)) * 0.55 : 0;
      return { zoomBlur: Math.max((1 - easeOutCubic(span(t, 0.0, 0.72))) * 0.92, t > 3.65 && t < 4.05 ? Math.sin(span(t, 3.65, 4.05) * Math.PI) * 0.55 : 0), haze: flashOut, vigInner: 0.34, vigAlpha: t >= 9.95 ? 0.16 : 0.44 };
    }

    // === ACT 9: Classroom + Chalkboard Yellow Text + Man in Chair (t = 11.75 -> 14.05s | REF 99.95 -> 102.25s) ===
    if (t < 14.05) {
      const cbZoom = pw(t, [[11.75, 1.44], [12.10, 1.38], [12.70, 1.28], [13.20, 1.12], [13.90, 1.00]], smooth);
      const cbDim = pw(t, [[11.75, 1.0], [13.60, 1.0], [14.05, 0.28]], smooth);
      ctx.fillStyle = '#181412';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(w * 0.5, h * 0.44);
      ctx.scale(cbZoom, cbZoom);
      ctx.translate(-w * 0.5, -h * 0.44);
      drawCover(ctx, classBg, w, h, 1.02, 0, 0, (1 - smooth(span(t, 11.75, 12.12))) * 12, cbDim);
      // Bright yellow chalk serif text (#F0F45F) centered cleanly inside the green chalkboard!
      const cbSize = h * 0.098;
      const cbX = w * 0.215;
      ctx.save();
      ctx.font = `400 ${cbSize.toFixed(1)}px "Georgia", "Libre Baskerville", serif`;
      ctx.fillStyle = '#f0f45f';
      ctx.shadowColor = 'rgba(0,0,0,0.52)'; ctx.shadowBlur = 7;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.globalAlpha = cbDim;
      ctx.fillText(typeOn('Instead of studying', span(t, 11.82, 12.24)), cbX, h * 0.405);
      if (t >= 12.42) {
        ctx.fillText(typeOn('and going to class', span(t, 12.42, 12.96)), cbX, h * 0.495);
      }
      ctx.restore();
      ctx.restore();

      // man-chair rises on bottom-right at t = 12.95, drifting cx 0.85 -> 0.80
      if (t >= 12.95) {
        const mcCx = pw(t, [[12.95, 0.89], [13.20, 0.85], [13.90, 0.80]], smooth);
        const mcY = pw(t, [[12.95, 1.18], [13.25, 1.02], [13.90, 1.02]], smooth);
        const mcH = pw(t, [[12.95, 0.90], [13.90, 0.85]], smooth);
        drawCutoutBottom(ctx, manChair, w, h, mcCx, mcY, mcH, 1.0, cbDim);
      }

      // White bloom fading out cleanly from Act 8B
      const bloomOut = 1 - smooth(span(t, 11.75, 12.10));
      if (bloomOut > 0.01) {
        ctx.fillStyle = `rgba(244, 244, 224, ${(bloomOut * 0.90).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
      if (capture) capture({ id: 'ponzi-classroom', label: 'Classroom Chalkboard', x: w * 0.50, y: h * 0.48, width: w * 0.76, height: h * 0.78, visible: true });
      return { zoomBlur: bloomOut * 0.35, vigInner: 0.36, vigAlpha: 0.32 };
    }

    // === ACT 10: Fire -> "burn through his savings" -> Burning $100 Bill + Umbrella Man (t = 14.05 -> 17.15s) ===
    if (t < 17.20) {
      ctx.fillStyle = '#140301';
      ctx.fillRect(0, 0, w, h);
      const fireRise = smooth(span(t, 14.05, 14.95));
      if (t < 14.58) {
        const cbFade = mix(0.28, 0.0, smooth(span(t, 14.05, 14.55)));
        if (cbFade > 0.01) {
          ctx.save();
          drawCover(ctx, classBg, w, h, 1.02, 0, 0, 1.5, cbFade);
          drawCutoutBottom(ctx, manChair, w, h, 0.80, 1.02, 0.85, 1.0, cbFade);
          ctx.globalCompositeOperation = 'multiply';
          ctx.fillStyle = 'rgba(110, 22, 6, 0.78)';
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }
      }
      drawRoaringFlames(ctx, fireRise, 0.88, false, false);

      if (t >= 14.12 && t <= 15.10) {
        const bP = easeOutCubic(span(t, 14.15, 15.05));
        const bScale = mix(0.88, 2.45, bP * bP);
        const bRot = pw(t, [[14.15, 0.0], [14.50, 0.14], [14.85, -0.38]], smooth);
        const bA = 1 - smooth(span(t, 14.82, 15.08));
        ctx.save();
        ctx.translate(w * 0.36, h * 0.395);
        ctx.rotate(bRot);
        ctx.scale(bScale, bScale);
        drawBurnishedGoldSerif(ctx, 'burn through', 0, -h * 0.050, h * 0.110, 'center', bA, { weight: 400, scaleX: 0.90, accent: '#f1ee64' });
        drawBurnishedGoldSerif(ctx, 'his savings', 0, h * 0.050, h * 0.110, 'center', bA, { weight: 400, scaleX: 0.90, accent: '#e5a424' });
        ctx.restore();
      }

      const swirlOut = smooth(span(t, 16.58, 17.08));
      ctx.save();
      if (swirlOut > 0.01) {
        ctx.translate(w * (0.5 + swirlOut * 0.04), h * (0.5 - swirlOut * 0.04));
        ctx.rotate(swirlOut * 0.68);
        ctx.scale(1 + swirlOut * 0.72, 1 + swirlOut * 0.72);
        ctx.translate(-w * 0.5, -h * 0.5);
        ctx.globalAlpha = 1 - swirlOut * 0.90;
      }
      if (t >= 14.85) {
        const billA = smooth(span(t, 14.85, 15.18));
        const billSc = mix(1.00, 1.06, span(t, 15.10, 16.60));
        ctx.save();
        ctx.translate(w * 0.540, h * 0.525);
        ctx.rotate(7.5 * Math.PI / 180);
        ctx.scale(billSc * 1.02, billSc);
        ctx.globalAlpha = billA;
        if (ready(billBig)) {
          const bh = h * 1.08;
          const bw = bh * (billBig.naturalWidth / Math.max(1, billBig.naturalHeight));
          ctx.drawImage(billBig, -bw * 0.541, -bh * 0.5, bw, bh);
        }
        ctx.restore();
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = swirlOut > 0.01 ? `rgba(255, 138, 36, ${(0.45 + swirlOut * 0.30).toFixed(3)})` : 'rgba(235, 130, 56, 0.45)';
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
        drawRoaringFlames(ctx, fireRise * 0.95, 0.84, true, false);
        // Rich golden-yellow foreground flame tongues along bottom y=0.62..1.00h
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = clamp(fireRise * 0.95);
        for (let fi = 0; fi < 14; fi++) {
          const fs = fi * 5.73 + 2.1;
          const fx = (hash(fs) * 1.04 - 0.02 + Math.sin(t * 3.2 + fs) * 0.02) * w;
          const fh = h * (0.18 + hash(fs + 1) * 0.24) * (0.85 + 0.15 * Math.sin(t * 6.5 + fs));
          const fw = w * (0.06 + hash(fs + 2) * 0.08);
          const fy = h - fh * 0.22;
          const fg = ctx.createRadialGradient(fx, fy, 2, fx, fy, Math.max(fw, fh * 0.7));
          fg.addColorStop(0.0, 'rgba(255, 195, 38, 0.62)');
          fg.addColorStop(0.48, 'rgba(230, 88, 10, 0.30)');
          fg.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = fg;
          ctx.fillRect(fx - fw * 1.4, h * 0.62, fw * 2.8, h * 0.38);
        }
        ctx.restore();
      }

      if (t >= 15.92) {
        const uP = easeOutCubic(span(t, 15.92, 16.45));
        const uBot = mix(1.12, 1.06, uP);
        const uH = mix(0.88, 0.94, uP);
        drawCutoutBottom(ctx, umbMan, w, h, 0.495, uBot, uH, 1.0, smooth(span(t, 15.92, 16.18)));
      }
      ctx.restore();

      if (capture) capture({ id: 'ponzi-fire-umbrella', label: 'Burning Bill & Umbrella', x: w * 0.50, y: h * 0.50, width: w * 0.60, height: h * 0.92, visible: true });
      return { zoomBlur: Math.max(t < 14.30 ? (1 - span(t, 14.05, 14.30)) * 0.45 : 0, swirlOut * 1.15), panBlurX: swirlOut * 0.35, vigInner: 0.30, vigAlpha: 0.42 };
    }

    // === ACTS 11–13 (37.00 -> 45.40s | mapped 1:1 to REF 104.80 -> 113.20s!) ===
    const u = sec - 37.00;

    // Helper: draw the full Restaurant scene (bg + blurred waiter + ponzi-wine + "fanciest restaurants in town")
    const renderRestaurant = (g, scaleMul = 1.0, rotDeg = 0.0, blurPx = 0, pivotY = 0.50, showText = true, fillCorners = false) => {
      g.save();
      g.translate(w * 0.5, h * pivotY);
      g.rotate(rotDeg * Math.PI / 180);
      g.scale(scaleMul, scaleMul);
      g.translate(-w * 0.5, -h * pivotY);

      const push = pw(u, [[0.50, 0.90], [1.25, 0.98], [2.00, 1.03], [2.65, 1.05]], smooth);
      // Overscale restaurant backdrop during swirl rotation so ZERO black corners ever appear!
      const cornerMul = fillCorners ? (1.0 + Math.abs(rotDeg) * 0.026 + Math.max(0, 1.0 - scaleMul) * 0.95) : 1.0;
      drawCover(g, restBg, w, h, 1.04 * push * cornerMul, 0, 0, 1.8 + blurPx, 1.06);
      drawDustMotes(g, w, h, sec, 26, true);

      // Blurred waiter on right (full-frame PNG cx=0.769 -> drawCx=0.536 matched corr=0.84)
      const wX = pw(u, [[0.55, 0.58], [1.25, 0.532], [2.00, 0.536], [2.65, 0.542]], smooth);
      drawCutoutBottom(g, waiterTray, w, h, wX, 1.005, 1.00, 0.99 * push, 1.0, 2.2 + blurPx);

      // Seated Ponzi holding wineglass (full-frame PNG matched corr=0.934 -> drawCx=0.488, hFrac=1.05 so hat breathes cleanly)
      const pSc = pw(u, [[0.50, 0.72], [0.85, 0.86], [1.25, 0.94], [2.00, 1.00], [2.65, 1.04]], smooth);
      drawCutoutBottom(g, ponziWine, w, h, 0.488, 1.010, 1.05, pSc, 1.0, blurPx * 0.7);

      // Golden italic serif "fanciest restaurants in town" (#F9EF2C)
      if (showText && u >= 0.72) {
        const txt = u < 1.05 ? 'fanciest restaurants' : (u < 1.38 ? 'fanciest restaurants in' : 'fanciest restaurants in town');
        const txtSize = h * pw(u, [[0.72, 0.080], [1.25, 0.092], [1.60, 0.098], [2.65, 0.100]], smooth);
        const txtRot = pw(u, [[0.72, -16.0], [1.05, -8.5], [1.25, -2.5], [1.52, 0.0]], easeOutCubic);
        g.save();
        g.translate(w * 0.500, h * 0.696);
        g.rotate(txtRot * Math.PI / 180);
        g.scale(0.99, 1.0);
        g.font = `italic 400 ${txtSize.toFixed(1)}px "Georgia", "Libre Baskerville", serif`;
        g.fillStyle = '#f9ef2c';
        g.shadowColor = 'rgba(12,6,2,0.86)'; g.shadowBlur = 7; g.shadowOffsetY = 2;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(txt, 0, 0);
        g.restore();
      }
      g.restore();
    };

    // Helper: draw full-height closed velvet curtains so hem covers stage floor behind seats
    const drawTheaterCurtains = (g, cOff) => {
      // curtain-left/right have velvet down to y=0.742 inside PNG -> bot=0.95, hFrac=1.28 covers cleanly behind aisle steps!
      drawCutoutBottom(g, curtL, w, h, 0.50 - cOff, 0.95, 1.28, 1.06);
      drawCutoutBottom(g, curtR, w, h, 0.50 + cOff, 0.95, 1.28, 1.06);
      if (cOff < 0.015) {
        const sg = g.createLinearGradient(w * 0.47, 0, w * 0.53, 0);
        sg.addColorStop(0, 'rgba(35,0,0,0)');
        sg.addColorStop(0.5, 'rgba(18,0,0,0.78)');
        sg.addColorStop(1, 'rgba(35,0,0,0)');
        g.fillStyle = sg;
        g.fillRect(w * 0.46, 0, w * 0.08, h * 0.62);
      }
    };

    // Helper: draw Opera Theater scene (curtains + seats + opera-woman + "the theater / or the opera")
    const renderTheater = (g, shiftX = 0) => {
      const punchZoom = pw(u, [[3.55, 2.02], [3.80, 1.92], [4.05, 1.44], [4.30, 1.14], [4.60, 1.03], [5.25, 1.00]], easeOutCubic);
      const opDriftX = -smooth(span(u, 4.20, 5.25)) * 0.008;
      g.save();
      g.translate(w * (0.50 + shiftX + opDriftX), h * 0.50);
      g.scale(punchZoom, punchZoom);
      g.translate(-w * 0.50, -h * 0.50);

      drawCover(g, tBg, w, h, 1.08, 0, 0, 0, 0.62);
      drawTheaterCurtains(g, 0.0);

      // Subtle deep-burgundy shadow over bare aisle wood right behind seats
      g.fillStyle = 'rgba(36, 4, 4, 0.72)';
      g.fillRect(w * 0.34, h * 0.48, w * 0.32, h * 0.14);

      // Theater seats covering bottom half cleanly (y_top ~ 0.54h)
      drawCutoutBottom(g, tSeats, w, h, 0.50, 1.01, 1.04, 1.06);

      // Opera-glasses woman (full-frame PNG matched corr=0.941 -> drawCx=0.503, bot=1.04, hFrac=1.05)
      if (u >= 3.40) {
        const owX = pw(u, [[3.40, 0.78], [3.70, 0.54], [4.20, 0.508], [4.85, 0.503], [5.25, 0.495]], smooth);
        const owBlur = pw(u, [[3.40, 4.5], [3.75, 1.2], [4.05, 0.0]], smooth);
        drawCutoutBottom(g, operaW, w, h, owX, 1.04, 1.05, 1.02, 1.0, owBlur);
      }

      // Bold bright yellow italic serif "the theater / or the opera" (#F8F635)
      if (u >= 3.55) {
        const tSc = pw(u, [[3.55, 1.12], [4.15, 1.04], [4.65, 1.00], [5.25, 0.99]], easeOutCubic);
        const tx = w * pw(u, [[3.55, 0.040], [4.30, 0.040], [4.85, 0.040]], smooth);
        const ty = h * pw(u, [[3.55, 0.470], [4.30, 0.468], [4.85, 0.468]], smooth);
        g.save();
        g.translate(tx, ty);
        g.scale(tSc * 0.92, tSc);
        g.font = `italic 700 ${(h * 0.150).toFixed(1)}px "Georgia", "Libre Baskerville", serif`;
        g.fillStyle = '#f8f635';
        g.shadowColor = 'rgba(0,0,0,0.88)'; g.shadowBlur = 12; g.shadowOffsetY = 3;
        g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillText('the theater', 0, 0);
        g.fillText('or the opera', 0, h * 0.122);
        g.restore();
      }
      g.restore();
    };

    // Helper: draw Casino Blackjack + Dealers + Right Fan + Flowing Card Ribbon underneath Dealers!
    const renderCasino = (g, shiftX = 0) => {
      const cZoom = pw(u, [[5.66, 1.00], [8.35, 1.08]], smooth);
      g.save();
      g.translate(w * (0.50 + shiftX), h * 0.50);
      g.scale(cZoom, cZoom);
      g.translate(-w * 0.50, -h * 0.50);

      // Layer 1: High-contrast B&W Blackjack table background
      g.save();
      if (typeof g.filter === 'string') g.filter = 'grayscale(1) contrast(1.18) brightness(1.04)';
      drawCover(g, bjBg, w, h, 1.04, 0, 0, 0.4, 1.0);
      if (typeof g.filter === 'string') g.filter = 'none';
      g.restore();

      // Layer 2: Playing-card ribbon emerging UNDERNEATH dealers after u=6.20
      if (u >= 6.20) {
        const ribX = pw(u, [[6.20, 0.34], [6.95, 0.495], [8.05, 0.425]], smooth);
        const ribY = pw(u, [[6.20, 1.08], [6.95, 0.895], [8.05, 0.855]], smooth);
        const ribA = smooth(span(u, 6.20, 6.50));
        g.save();
        if (typeof g.filter === 'string') g.filter = 'brightness(1.06) contrast(1.06)';
        drawCutoutBottom(g, cardsRib, w, h, ribX, ribY, 0.90, 1.0, ribA);
        if (typeof g.filter === 'string') g.filter = 'none';
        g.restore();
      }

      // Layer 3: Two dealers cutout
      const dCx = pw(u, [[5.66, 0.490], [6.05, 0.482], [6.95, 0.456], [8.05, 0.432]], smooth);
      drawCutoutBottom(g, dealers, w, h, dCx, 1.032, 1.10, 1.0, 1.0);

      // Layer 4: Right-side 10-J-Q-K playing card fan flush at RIGHT edge
      if (u >= 5.66) {
        const fanP = easeOutCubic(span(u, 5.66, 6.00));
        const fanX = mix(0.62, 0.500, fanP);
        g.save();
        drawCutoutBottom(g, cardsFan, w, h, fanX, 1.05, 1.06, 1.02);
        g.restore();
      }
      g.restore();
    };

    // === ACT 11: Swirl into Restaurant (u = 0.00 -> 2.52s | REF 104.80 -> 107.32s) ===
    if (u < 2.52) {
      const swP = smoother(span(u, 0.35, 1.30));
      const rot = mix(-42.0, 0.0, swP);
      const sc = mix(0.56, 1.00, swP);
      const bl = (1 - swP) * 5.2;
      const zb = u < 1.02 ? Math.sin(span(u, 0.14, 1.02) * Math.PI) * 0.92 : 0;
      renderRestaurant(ctx, sc, rot, bl, 0.50, true, swP < 0.99);
      if (capture) capture({ id: 'ponzi-restaurant', label: 'Restaurant & Wine', x: w * 0.50, y: h * 0.50, width: w * 0.68, height: h * 0.84, visible: true });
      return { zoomBlur: zb, vigInner: 0.34, vigAlpha: 0.30 };
    }

    // === ACT 12: Restaurant Shrinks -> Closing Curtains + Seats + Opera Woman (u = 2.52 -> 5.30s | REF 107.32 -> 110.10s) ===
    if (u < 5.30) {
      if (u < 3.20) {
        drawCover(ctx, tBg, w, h, 1.02, 0, 0, 0, 0.62);
        // Restaurant shrinks neatly inside the closing velvet curtains (centered at y=0.38h)
        const shP = easeOutCubic(span(u, 2.50, 3.00));
        const rSc = mix(1.00, 0.48, shP);
        renderRestaurant(ctx, rSc, 0.0, 0, 0.38, u < 3.05, false);
        const closeP = easeOutCubic(span(u, 2.56, 3.12));
        const cOff = mix(0.34, 0.0, closeP);
        drawTheaterCurtains(ctx, cOff);
        // Deep-burgundy shadow over bare aisle wood once curtains are mostly shut
        if (closeP > 0.65) {
          ctx.fillStyle = `rgba(36, 4, 4, ${((closeP - 0.65) / 0.35 * 0.72).toFixed(3)})`;
          ctx.fillRect(w * 0.34, h * 0.48, w * 0.32, h * 0.14);
        }
        const seatY = pw(u, [[2.52, 1.18], [2.88, 1.02], [3.20, 1.01]], easeOutCubic);
        drawCutoutBottom(ctx, tSeats, w, h, 0.50, seatY, 1.04, 1.02);
      } else {
        renderTheater(ctx, 0);
      }
      if (capture) capture({ id: 'ponzi-opera-theater', label: 'Theater & Opera', x: w * 0.50, y: h * 0.50, width: w * 0.72, height: h * 0.86, visible: true });
      return { zoomBlur: u >= 3.50 && u <= 3.85 ? Math.sin(span(u, 3.50, 3.85) * Math.PI) * 0.42 : 0, vigInner: 0.34, vigAlpha: 0.34 };
    }

    // === ACT 13: Horizontal R->L Whip-Pan -> Casino Dealers + Card Fan + Card Ribbon (u = 5.30 -> 8.40s) ===
    const whipCasP = easeInOutCubic(span(u, 5.30, 5.70));
    const whipVel = u >= 5.30 && u <= 5.74 ? Math.sin(span(u, 5.30, 5.70) * Math.PI) : 0;
    if (u <= 5.72) {
      drawDirectionalSmear(ctx, w, h, whipVel * 0.12, 0, (g) => {
        renderTheater(g, -whipCasP * 1.15);
        renderCasino(g, (1 - whipCasP) * 1.15);
      }, 'smearCas');
    } else {
      renderCasino(ctx, 0);
    }
    if (capture) capture({ id: 'ponzi-casino-cards', label: 'Casino & Card Ribbon', x: w * 0.50, y: h * 0.50, width: w * 0.74, height: h * 0.88, visible: true });
    return { panBlurX: whipVel * -0.58, vigInner: 0.34, vigAlpha: 0.28 };
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const sec = clamp(time, 0, 1) * DURATION;
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;

    const buf = getBuf('stage', w, h);
    buf.ctx.clearRect(0, 0, w, h);
    const meta = renderScene(buf.ctx, w, h, sec, c, loadImage, capture) || {};

    ctx.clearRect(0, 0, w, h);
    drawRadialZoomBlur(ctx, buf.c, w, h, meta.zoomBlur || 0, meta.panBlurX || 0);
    if ((meta.haze || 0) > 0.01) {
      // Quarter-resolution bloom ghost (~16x faster than full-frame blur(9px)!)
      const bw = Math.max(64, Math.round(w * 0.25));
      const bh = Math.max(36, Math.round(h * 0.25));
      const bb = getBuf('bloomQ', bw, bh);
      bb.ctx.clearRect(0, 0, bw, bh);
      if (typeof bb.ctx.filter === 'string') bb.ctx.filter = 'blur(2.4px) brightness(1.18)';
      bb.ctx.drawImage(buf.c, 0, 0, bw, bh);
      if (typeof bb.ctx.filter === 'string') bb.ctx.filter = 'none';
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(meta.haze, 0, 0.5);
      const hs = 1.03;
      ctx.drawImage(bb.c, (w - w * hs) * 0.5, (h - h * hs) * 0.5, w * hs, h * hs);
      ctx.restore();
    }
    // Crisp text overlay stays sharp (original keeps text crisp while the scene smears during zoom punches)
    if (typeof meta.overlay === 'function') meta.overlay(ctx);
    const vi = meta.vigInner ?? 0.28;
    const va = meta.vigAlpha ?? 0.48;
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, w * vi, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.62);
    vig.addColorStop(0.0, 'rgba(0,0,0,0)');
    vig.addColorStop(1.0, `rgba(0,0,0,${va.toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  window.PonziZoomPunch = { id: 'ponzi-zoom-punch', duration: DURATION, fields, draw };
})();
