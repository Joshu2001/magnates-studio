(() => {
  const ASSET_ROOT = '/assets/storefront-cloud-wipe/';
  const ASSET_VER = '?v=1';
  const DURATION = 4.2; // Maps directly to Freak Show Billionaire 3:02.00 (182.0s) -> 3:06.20 (186.2s)

  const clamp = (n, lo = 0, hi = 1) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const safeNum = (v, fb, lo, hi) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fb;
  };
  const ready = im => !!(im && im.complete && im.naturalWidth > 0 && im.naturalHeight > 0);
  const setHQ = ctx => { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; };

  const pw = (t, pts) => {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      if (t <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], smooth(span(t, pts[i - 1][0], pts[i][0])));
    }
    return pts[pts.length - 1][1];
  };

  const fields = [
    ['scwOpening', 'Opening style', ['Fire Burn Reveal', 'Clean Start']],
    ['scwFireIntensity', 'Fire burn intensity', 0, 1.5, 1.0, 0.05],
    ['scwCloudDensity', 'Cloud & smoke density', 0, 1.5, 1.0, 0.05],
    ['scwHeroImg', 'Replace foreground subject', 'image', null, null, ''],
    ['scwInteriorImg', 'Replace interior room', 'image', null, null, ''],
    ['scwStorefrontImg', 'Replace storefront cutout', 'image', null, null, ''],
    ['scwSkyImg', 'Replace sky background', 'image', null, null, '']
  ];

  // Deterministic 2D value noise & FBM for turbulent fire burn + organic cloud-smoke wipe
  const hash2 = (ix, iy) => {
    const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  };
  const vnoise = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy), b = hash2(ix + 1, iy);
    const c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
    return mix(mix(a, b, ux), mix(c, d, ux), uy);
  };
  const fbm = (x, y) => (
    0.50 * vnoise(x, y) +
    0.26 * vnoise(x * 2.04 + 11.7, y * 2.02 + 5.3) +
    0.15 * vnoise(x * 4.13 + 23.1, y * 4.09 + 19.7) +
    0.09 * vnoise(x * 8.21 + 3.7, y * 8.11 + 41.3)
  );

  const cache = {};
  function getBuf(key, w, h) {
    const iw = Math.max(1, Math.round(w));
    const ih = Math.max(1, Math.round(h));
    let entry = cache[key];
    if (!entry || entry.canvas.width !== iw || entry.canvas.height !== ih) {
      const c = document.createElement('canvas');
      c.width = iw; c.height = ih;
      entry = { canvas: c, ctx: c.getContext('2d'), img: null };
      cache[key] = entry;
    }
    return entry;
  }

  // Cache a softly feathered version of cloud-storm so none of its 4 image borders ever cut a hard seam!
  function getFeatheredCloud(cloudImg) {
    if (!ready(cloudImg)) return null;
    if (cache.featheredStorm && cache.featheredStorm.src === cloudImg.src) return cache.featheredStorm.canvas;
    const cw = Math.max(1, cloudImg.naturalWidth), ch = Math.max(1, cloudImg.naturalHeight);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const gc = c.getContext('2d');
    gc.drawImage(cloudImg, 0, 0, cw, ch);
    gc.globalCompositeOperation = 'destination-in';
    const rg = gc.createRadialGradient(cw * 0.5, ch * 0.52, Math.min(cw, ch) * 0.14, cw * 0.5, ch * 0.5, Math.min(cw, ch) * 0.48);
    rg.addColorStop(0.0, 'rgba(0,0,0,1)');
    rg.addColorStop(0.65, 'rgba(0,0,0,0.88)');
    rg.addColorStop(1.0, 'rgba(0,0,0,0)');
    gc.fillStyle = rg;
    gc.fillRect(0, 0, cw, ch);
    gc.globalCompositeOperation = 'source-over';
    cache.featheredStorm = { src: cloudImg.src, canvas: c };
    return c;
  }

  // Cache horizontally feathered cloud sprites so tiled/drifting copies NEVER show a vertical seam!
  function getFeatheredCloudH(img, key) {
    if (!ready(img)) return null;
    if (cache[key] && cache[key].src === img.src) return cache[key].canvas;
    const cw = Math.max(1, img.naturalWidth), ch = Math.max(1, img.naturalHeight);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const gc = c.getContext('2d');
    gc.drawImage(img, 0, 0, cw, ch);
    gc.globalCompositeOperation = 'destination-in';
    const hg = gc.createLinearGradient(0, 0, cw, 0);
    hg.addColorStop(0.00, 'rgba(0,0,0,0)');
    hg.addColorStop(0.18, 'rgba(0,0,0,1)');
    hg.addColorStop(0.82, 'rgba(0,0,0,1)');
    hg.addColorStop(1.00, 'rgba(0,0,0,0)');
    gc.fillStyle = hg;
    gc.fillRect(0, 0, cw, ch);
    gc.globalCompositeOperation = 'source-over';
    cache[key] = { src: img.src, canvas: c };
    return c;
  }

  // Helper: draw cloud sprite (optionally horizontally flipped for seamless variety)
  function drawCloudTile(ctx, sprite, x, y, cw, ch, flip = false) {
    if (!flip) { ctx.drawImage(sprite, x, y, cw, ch); return; }
    ctx.save();
    ctx.translate(x + cw, y);
    ctx.scale(-1, 1);
    ctx.drawImage(sprite, 0, 0, cw, ch);
    ctx.restore();
  }

  // Precomputed 320x180 smoke-edge FBM field (cached once for crisp 60fps wipe mask)
  function getWipeNoise() {
    if (cache.wipeNoise) return cache.wipeNoise;
    const fw = 320, fh = 180;
    const field = new Float32Array(fw * fh);
    for (let y = 0; y < fh; y++) {
      const ny = y / fh;
      for (let x = 0; x < fw; x++) {
        const nx = x / fw;
        field[y * fw + x] = fbm(nx * 5.0 + 1.3, ny * 4.2 + 7.1) - 0.5;
      }
    }
    cache.wipeNoise = { fw, fh, field };
    return cache.wipeNoise;
  }

  // Store interior with measured pullback (1.02x @ 1.30s -> 0.97x @ 2.20s) + billowing right->left smoke wipe
  function drawMaskedInterior(ctx, w, h, intImg, sec, wipeP) {
    if (!ready(intImg) || wipeP >= 0.998) return;
    const iw = Math.max(1, Math.round(w));
    const ih = Math.max(1, Math.round(h));

    const intScale = pw(sec, [
      [0.00, 1.08], [1.30, 1.035], [1.50, 1.02], [1.70, 1.005],
      [1.90, 0.995], [2.20, 0.985], [2.60, 0.975]
    ]);
    const intShiftX = pw(sec, [[0.00, -0.012], [1.50, 0.00], [2.20, 0.014], [2.60, 0.020]]) * w;
    const fit = Math.max(iw / intImg.naturalWidth, ih / intImg.naturalHeight) * 1.06 * intScale;
    const dw = intImg.naturalWidth * fit;
    const dh = intImg.naturalHeight * fit;
    const dx = (iw - dw) * 0.5 + intShiftX;
    const dy = (ih - dh) * 0.5;

    if (wipeP <= 0.002) {
      ctx.save();
      setHQ(ctx);
      if (typeof ctx.filter === 'string') ctx.filter = 'brightness(1.06) saturate(1.04)';
      ctx.drawImage(intImg, dx, dy, dw, dh);
      if (typeof ctx.filter === 'string') ctx.filter = 'none';
      ctx.restore();
      return;
    }

    const intBuf = getBuf('interior', iw, ih);
    const ic = intBuf.ctx;
    ic.clearRect(0, 0, iw, ih);
    ic.globalCompositeOperation = 'source-over';
    setHQ(ic);
    if (typeof ic.filter === 'string') ic.filter = 'brightness(1.06) saturate(1.04)';
    ic.drawImage(intImg, dx, dy, dw, dh);
    if (typeof ic.filter === 'string') ic.filter = 'none';

    const warmFade = smoother(span(wipeP, 0.0, 0.65));
    ic.fillStyle = `rgba(225, 192, 146, ${(warmFade * 0.14).toFixed(3)})`;
    ic.fillRect(0, 0, iw, ih);

    // Feathered billowing diagonal right->left alpha mask at 320x180
    const { fw, fh, field } = getWipeNoise();
    const mBuf = getBuf('wipeMask', fw, fh);
    if (!mBuf.img || mBuf.img.width !== fw || mBuf.img.height !== fh) {
      mBuf.img = mBuf.ctx.createImageData(fw, fh);
    }
    const out = mBuf.img.data;
    // Slightly faster initial parting on right side (matches REF 1.95s: x=0.58..1.00 already open!)
    const front = mix(1.08, -0.32, wipeP);
    const feather = 0.22;

    for (let y = 0; y < fh; y++) {
      const ny = y / fh;
      const diagBias = (0.5 - ny) * 0.24;
      const rowOff = y * fw;
      for (let x = 0; x < fw; x++) {
        const nx = x / fw;
        const nVal = field[rowOff + x] * 0.34;
        const edge = front - nx + diagBias + nVal;
        const a = clamp(edge / feather + 0.5, 0, 1);
        const idx = (rowOff + x) * 4;
        out[idx] = 255; out[idx + 1] = 255; out[idx + 2] = 255;
        out[idx + 3] = (a * 255) | 0;
      }
    }
    mBuf.ctx.putImageData(mBuf.img, 0, 0);

    ic.globalCompositeOperation = 'destination-in';
    setHQ(ic);
    ic.drawImage(mBuf.canvas, 0, 0, iw, ih);
    ic.globalCompositeOperation = 'source-over';

    ctx.drawImage(intBuf.canvas, 0, 0, w, h);
  }

  // Procedural upward-advected golden-orange-white fire burst matching REF 3:02.00 -> 3:03.35!
  // Tuned to keep rich orange flames across Barnum's shoulders & face at 0.95s before lifting off by 1.38s.
  function drawFireBurst(ctx, w, h, sec, intensity) {
    if (intensity <= 0.01 || sec >= 1.44) return;
    const fw = 224, fh = 126;
    const fBuf = getBuf('fire', fw, fh);
    if (!fBuf.img || fBuf.img.width !== fw || fBuf.img.height !== fh) {
      fBuf.img = fBuf.ctx.createImageData(fw, fh);
    }
    const d = fBuf.img.data;

    const riseTop = pw(sec, [[0.00, 0.72], [0.15, 0.36], [0.32, 0.06], [0.50, -0.18], [1.44, -0.25]]);
    // Delayed bottom lift so flames kiss Barnum's face & shoulders at 0.95s (matches REF fireM=0.84!)
    const clearBot = pw(sec, [[0.00, 1.15], [0.56, 1.12], [0.76, 0.96], [0.96, 0.74], [1.14, 0.44], [1.32, 0.12], [1.44, -0.18]]);
    const peakEnv = pw(sec, [[0.00, 0.72], [0.22, 1.02], [0.46, 1.08], [0.72, 0.96], [0.96, 0.86], [1.18, 0.48], [1.44, 0.00]]);
    const speed = sec * 4.1;

    for (let y = 0; y < fh; y++) {
      const ny = y / fh;
      const topMask = smooth(span(ny, riseTop - 0.22, riseTop + 0.14));
      const botMask = 1 - smooth(span(ny, clearBot - 0.28, clearBot + 0.08));
      const vEnv = topMask * botMask;
      for (let x = 0; x < fw; x++) {
        const nx = x / fw;
        const idx = (y * fw + x) * 4;
        if (vEnv <= 0.01) {
          d[idx + 3] = 0;
          continue;
        }
        const n1 = fbm(nx * 6.4 + Math.sin(ny * 4.6 + speed * 0.65) * 0.38, ny * 4.4 + speed * 0.95);
        const n2 = fbm(nx * 13.5 + 7.1, ny * 8.6 + speed * 1.45);
        const turb = n1 * 0.62 + n2 * 0.38;
        const heat = clamp((turb * 1.55 + vEnv * 0.80 - 0.70) * peakEnv * intensity, 0, 1.25);

        if (heat <= 0.03) {
          d[idx + 3] = 0;
          continue;
        }
        // Rich deep orange -> golden amber -> bright flame-white core (less pastel than v1)
        const r = Math.min(255, Math.round(heat * 520));
        const g = Math.min(255, Math.round(Math.max(0, heat - 0.28) * 355));
        const b = Math.min(255, Math.round(Math.max(0, heat - 0.72) * 380));
        const a = Math.min(255, Math.round(clamp(heat * 1.45, 0, 1) * vEnv * 255));
        d[idx] = r; d[idx + 1] = g; d[idx + 2] = b; d[idx + 3] = a;
      }
    }
    fBuf.ctx.putImageData(fBuf.img, 0, 0);

    ctx.save();
    setHQ(ctx);
    ctx.globalAlpha = clamp(0.92 * intensity, 0, 1);
    ctx.drawImage(fBuf.canvas, 0, 0, w, h);

    // Warm golden additive bloom peaking at 0.22..0.52s
    const flash = pw(sec, [[0.00, 0.05], [0.22, 0.56], [0.42, 0.72], [0.68, 0.32], [1.05, 0.14], [1.40, 0.00]]) * intensity;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(flash, 0, 0.92);
    ctx.drawImage(fBuf.canvas, 0, 0, w, h);

    const wash = pw(sec, [[0.00, 0.00], [0.22, 0.36], [0.44, 0.44], [0.66, 0.14], [0.95, 0.00]]) * intensity;
    if (wash > 0.01) {
      ctx.fillStyle = `rgba(255, 198, 68, ${clamp(wash, 0, 0.65).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle green-amber anamorphic horizontal lens glint across Barnum's collar at t=0.90..1.18s (REF t=1.00s)
    const glint = pw(sec, [[0.84, 0], [1.00, 0.50], [1.18, 0]]);
    if (glint > 0.01) {
      const gy = h * 0.53;
      const gg = ctx.createLinearGradient(w * 0.15, gy, w * 0.68, gy);
      gg.addColorStop(0.0, 'rgba(80,255,150,0)');
      gg.addColorStop(0.45, `rgba(110,255,165,${(glint * 0.58).toFixed(3)})`);
      gg.addColorStop(0.65, `rgba(255,220,120,${(glint * 0.42).toFixed(3)})`);
      gg.addColorStop(1.0, 'rgba(255,200,90,0)');
      ctx.fillStyle = gg;
      ctx.fillRect(w * 0.15, gy - h * 0.014, w * 0.53, h * 0.028);
    }
    ctx.restore();
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    if (!ctx || !Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return;
    const c = (rawCfg && typeof rawCfg === 'object') ? rawCfg : {};
    const sec = clamp(Number(time), 0, 1) * DURATION;
    const useFire = c.scwOpening !== 'Clean Start';
    const fireInt = safeNum(c.scwFireIntensity, 1.0, 0, 1.5);
    const cloudInt = safeNum(c.scwCloudDensity, 1.0, 0, 1.5);
    const canLoad = typeof loadImage === 'function';
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const canFilter = typeof ctx.filter === 'string';

    const heroImg = canLoad ? loadImage((typeof c.scwHeroImg === 'string' && c.scwHeroImg) || (ASSET_ROOT + 'barnum.webp' + ASSET_VER)) : null;
    const intImg = canLoad ? loadImage((typeof c.scwInteriorImg === 'string' && c.scwInteriorImg) || (ASSET_ROOT + 'interior.webp' + ASSET_VER)) : null;
    const storeImg = canLoad ? loadImage((typeof c.scwStorefrontImg === 'string' && c.scwStorefrontImg) || (ASSET_ROOT + 'storefront.webp' + ASSET_VER)) : null;
    const skyImg = canLoad ? loadImage((typeof c.scwSkyImg === 'string' && c.scwSkyImg) || (ASSET_ROOT + 'sky.webp' + ASSET_VER)) : null;
    const cloudWarm = canLoad ? loadImage(ASSET_ROOT + 'cloud-warm.webp' + ASSET_VER) : null;
    const cloudWispy = canLoad ? loadImage(ASSET_ROOT + 'cloud-wispy.webp' + ASSET_VER) : null;
    const cloudStorm = canLoad ? loadImage(ASSET_ROOT + 'cloud-storm.webp' + ASSET_VER) : null;

    // Right->left wipe (1.64 -> 2.58s): bright sky opens right by 1.95s, warm shelves linger top-left at 2.25s!
    const wipeP = smoother(span(sec, 1.64, 2.58));
    const extSettled = smooth(span(sec, 2.40, 3.30));

    // 1. Luminous Golden-Blue Exterior Sky Backdrop
    ctx.fillStyle = '#8aa1b8';
    ctx.fillRect(0, 0, w, h);
    if (wipeP > 0.002) {
      if (ready(skyImg)) {
        const skyScale = pw(sec, [[1.62, 1.06], [3.50, 1.01], [4.20, 1.03]]);
        const fit = Math.max(w / skyImg.naturalWidth, h / skyImg.naturalHeight) * skyScale;
        const sw = skyImg.naturalWidth * fit, sh = skyImg.naturalHeight * fit;
        ctx.save();
        setHQ(ctx);
        if (canFilter) ctx.filter = 'brightness(1.06) saturate(0.88)';
        ctx.drawImage(skyImg, (w - sw) * 0.5, (h - sh) * 0.5, sw, sh);
        if (canFilter) ctx.filter = 'none';
        ctx.restore();
      }
      // Warm golden dusk gradient (bright sky zenith showing crisp moving clouds -> warm horizon)
      const skyWash = ctx.createLinearGradient(0, 0, 0, h * 0.78);
      skyWash.addColorStop(0.0, 'rgba(72, 102, 138, 0.20)');
      skyWash.addColorStop(0.38, 'rgba(148, 160, 172, 0.16)');
      skyWash.addColorStop(0.75, 'rgba(226, 192, 148, 0.34)');
      skyWash.addColorStop(1.0, 'rgba(218, 174, 122, 0.30)');
      ctx.fillStyle = skyWash;
      ctx.fillRect(0, 0, w, h);

      // 2. Clearly Visible Moving Layered Clouds (2x parallax drift so sky unmistakably glides!)
      if (cloudInt > 0.01) {
        const tCloud = span(sec, 1.60, DURATION);
        // Layer A: Dramatic cool-grey storm cloud bank sweeping visibly right -> left behind roofline!
        const softStorm = getFeatheredCloud(cloudStorm);
        if (softStorm) {
          const sx = w * mix(0.36, -0.24, tCloud);
          const sy = h * mix(0.06, -0.10, tCloud);
          const cw = w * 1.42, ch = h * 0.92;
          ctx.save();
          setHQ(ctx);
          ctx.globalAlpha = clamp(mix(0.62, 0.50, extSettled) * cloudInt, 0, 1);
          if (canFilter) ctx.filter = 'blur(1.2px) brightness(0.92) contrast(1.08)';
          ctx.drawImage(softStorm, (w - cw) * 0.5 + sx, sy, cw, ch);
          if (canFilter) ctx.filter = 'none';
          ctx.restore();
        }
        // Layer B: Crisp wispy clouds (horizontally feathered + mirrored tiles -> zero seams!)
        const softWispy = getFeatheredCloudH(cloudWispy, 'featheredWispy');
        if (softWispy) {
          const cw = w * 1.18, ch = h * 0.86;
          const drift = mix(w * 0.24, -w * 0.24, tCloud);
          const x0 = (w - cw) * 0.5 + drift;
          ctx.save();
          setHQ(ctx);
          ctx.globalAlpha = clamp(0.94 * cloudInt, 0, 1);
          if (canFilter) ctx.filter = 'brightness(1.08) contrast(1.16)';
          drawCloudTile(ctx, softWispy, x0, -h * 0.04, cw, ch, false);
          drawCloudTile(ctx, softWispy, x0 + cw * 0.64, -h * 0.02, cw * 0.96, ch * 0.96, true);
          ctx.globalAlpha = clamp(0.72 * cloudInt, 0, 1);
          drawCloudTile(ctx, softWispy, x0 - cw * 0.60, -h * 0.02, cw, ch, true);
          if (canFilter) ctx.filter = 'none';
          ctx.restore();
        }
        // Layer C: Sunlit warm-gold puffs (horizontally feathered + mirrored tiles -> zero seams!)
        const softWarm = getFeatheredCloudH(cloudWarm, 'featheredWarm');
        if (softWarm) {
          const cw = w * 1.18, ch = h * 0.78;
          const drift = mix(w * 0.30, -w * 0.20, tCloud);
          const x0 = (w - cw) * 0.5 + drift;
          ctx.save();
          setHQ(ctx);
          ctx.globalAlpha = clamp(0.96 * cloudInt, 0, 1);
          if (canFilter) ctx.filter = 'brightness(1.14) contrast(1.20)';
          drawCloudTile(ctx, softWarm, x0, -h * 0.06, cw, ch, false);
          drawCloudTile(ctx, softWarm, x0 - cw * 0.58, -h * 0.04, cw, ch, true);
          drawCloudTile(ctx, softWarm, x0 + cw * 0.58, -h * 0.05, cw, ch, true);
          if (canFilter) ctx.filter = 'none';
          ctx.restore();
        }
      }

      // 3. Exterior Vintage STOREFRONT Building — rises cleanly from bottom behind Barnum!
      if (ready(storeImg)) {
        const bWFrac = pw(sec, [[1.85, 0.96], [2.25, 0.98], [2.75, 1.00], [3.50, 1.00], [4.20, 1.035]]);
        const bw = w * bWFrac;
        const bh = bw * (storeImg.naturalHeight / Math.max(1, storeImg.naturalWidth));
        const corniceTopOffset = (76 / 577) * bh;
        // Leave ~18% open sky above the cornice so the moving clouds remain prominently visible!
        const corniceY = h * pw(sec, [
          [1.82, 1.04], [2.00, 0.74], [2.25, 0.49], [2.50, 0.33],
          [2.75, 0.22], [3.05, 0.195], [3.50, 0.185], [4.20, 0.175]
        ]);
        const bx = (w - bw) * 0.50;
        const by = corniceY - corniceTopOffset;

        // Soft full-height horizon gradient (strictly 0 alpha in top 0..0.34h — zero hard sky seam!)
        const duskSides = ctx.createLinearGradient(0, h * 0.34, 0, h);
        duskSides.addColorStop(0.0, 'rgba(60, 48, 36, 0)');
        duskSides.addColorStop(0.45, `rgba(48, 36, 26, ${mix(0.28, 0.38, extSettled).toFixed(3)})`);
        duskSides.addColorStop(0.82, `rgba(28, 20, 14, ${mix(0.68, 0.74, extSettled).toFixed(3)})`);
        duskSides.addColorStop(1.0, `rgba(18, 12, 8, ${mix(0.90, 0.94, extSettled).toFixed(3)})`);
        ctx.fillStyle = duskSides;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        setHQ(ctx);
        if (canFilter) ctx.filter = 'brightness(0.78) contrast(1.05) saturate(0.84) sepia(0.20)';
        ctx.drawImage(storeImg, bx, by, bw, bh);
        if (canFilter) ctx.filter = 'none';
        ctx.restore();

        // Soft full-height elliptical corner dusk shadows (ZERO horizontal seam at y=0.12h!)
        const sideL = ctx.createRadialGradient(0, h * 0.78, w * 0.02, 0, h * 0.72, w * 0.44);
        sideL.addColorStop(0.0, `rgba(18, 12, 8, ${(0.62 * extSettled).toFixed(3)})`);
        sideL.addColorStop(0.6, `rgba(18, 12, 8, ${(0.24 * extSettled).toFixed(3)})`);
        sideL.addColorStop(1.0, 'rgba(18, 12, 8, 0)');
        ctx.fillStyle = sideL;
        ctx.fillRect(0, 0, w, h);
        const sideR = ctx.createRadialGradient(w, h * 0.78, w * 0.02, w, h * 0.72, w * 0.44);
        sideR.addColorStop(0.0, `rgba(18, 12, 8, ${(0.66 * extSettled).toFixed(3)})`);
        sideR.addColorStop(0.6, `rgba(18, 12, 8, ${(0.26 * extSettled).toFixed(3)})`);
        sideR.addColorStop(1.0, 'rgba(18, 12, 8, 0)');
        ctx.fillStyle = sideR;
        ctx.fillRect(0, 0, w, h);

        const atm = ctx.createLinearGradient(0, h * 0.55, 0, h);
        atm.addColorStop(0.0, 'rgba(28, 20, 12, 0)');
        atm.addColorStop(1.0, `rgba(24, 16, 10, ${(0.32 * extSettled).toFixed(3)})`);
        ctx.fillStyle = atm;
        ctx.fillRect(0, 0, w, h);

        // Subtle atmospheric drifting cloud mist gliding right->left past upper porch flanks during hold
        const softMist = getFeatheredCloud(cloudStorm);
        if (softMist && cloudInt > 0.01 && extSettled > 0.05) {
          const mx = w * mix(0.55, -0.55, span(sec, 2.20, DURATION));
          ctx.save();
          setHQ(ctx);
          ctx.globalAlpha = clamp(0.18 * extSettled * cloudInt, 0, 0.30);
          if (canFilter) ctx.filter = 'brightness(1.22) blur(6px)';
          ctx.drawImage(softMist, w * 0.5 + mx - w * 0.52, -h * 0.22, w * 1.04, h * 0.76);
          if (canFilter) ctx.filter = 'none';
          ctx.restore();
        }

        if (capture && corniceY < h * 0.92) {
          const lx = clamp(bx + bw * 0.06, 0, w), rx = clamp(bx + bw * 0.94, 0, w);
          const ty = clamp(corniceY, 0, h), bty = clamp(by + bh, 0, h);
          if (rx - lx > 10 && bty - ty > 10) {
            capture({ id: 'storefront-building', label: 'Storefront Building', x: (lx + rx) * 0.5, y: (ty + bty) * 0.5, width: rx - lx, height: bty - ty, visible: true });
          }
        }
      }
    }

    // 4. Store Interior + Billowing Right->Left Smoke/Cloud Wipe Mask
    drawMaskedInterior(ctx, w, h, intImg, sec, wipeP);

    // 5. Soft sunlit billowing smoke puff along the active wipe seam (1.62..2.52s)
    if (wipeP > 0.02 && wipeP < 0.98 && cloudInt > 0.01) {
      const seamX = w * mix(1.04, -0.14, wipeP);
      const puffAlpha = Math.sin(wipeP * Math.PI) * 0.56 * cloudInt;
      const softPuff = getFeatheredCloud(cloudStorm);
      if (softPuff) {
        const pw_ = w * 0.74, ph_ = h * 1.24;
        ctx.save();
        setHQ(ctx);
        ctx.globalAlpha = clamp(puffAlpha, 0, 0.72);
        if (canFilter) ctx.filter = 'brightness(0.84) blur(4px)';
        ctx.drawImage(softPuff, seamX - pw_ * 0.5, -h * 0.12, pw_, ph_);
        if (canFilter) ctx.filter = 'none';
        ctx.restore();
      }
      const rim = ctx.createRadialGradient(seamX, h * 0.40, w * 0.01, seamX, h * 0.40, w * 0.34);
      rim.addColorStop(0.0, `rgba(255, 232, 184, ${(puffAlpha * 0.72).toFixed(3)})`);
      rim.addColorStop(1.0, 'rgba(255, 210, 140, 0)');
      ctx.fillStyle = rim;
      ctx.fillRect(0, 0, w, h);
    }

    // 6. Foreground Young Barnum Cutout — exact midpoint between v1 & v2 locking eyes/shoulders to REF!
    if (ready(heroImg)) {
      const hScale = pw(sec, [
        [0.00, 1.11], [1.25, 1.07], [1.50, 1.04], [1.75, 1.02],
        [2.00, 1.01], [2.25, 1.005], [2.75, 1.00], [3.25, 0.995],
        [3.50, 1.005], [4.00, 1.02], [4.20, 1.04]
      ]);
      const hShiftY = h * pw(sec, [
        [0.00, -0.004], [1.25, 0.002], [2.00, 0.008], [3.00, 0.015],
        [3.50, 0.018], [4.20, 0.024]
      ]);
      const fit = (h / Math.max(1, heroImg.naturalHeight)) * hScale;
      const hw = heroImg.naturalWidth * fit;
      const hh = heroImg.naturalHeight * fit;
      const hx = w * 0.500 - hw * 0.519;
      const hy = h - hh + hShiftY + hh * 0.032;

      ctx.save();
      setHQ(ctx);
      const br = mix(0.96, 0.99, extSettled);
      const ct = mix(1.04, 1.02, extSettled);
      if (canFilter) ctx.filter = `brightness(${br.toFixed(2)}) contrast(${ct.toFixed(2)})`;
      ctx.drawImage(heroImg, hx, hy, hw, hh);
      if (canFilter) ctx.filter = 'none';
      ctx.restore();

      if (capture) {
        const lx = clamp(hx + hw * 0.26, 0, w), rx = clamp(hx + hw * 0.77, 0, w);
        const ty = clamp(hy, 0, h), bty = clamp(hy + hh, 0, h);
        if (rx - lx > 8 && bty - ty > 8) {
          capture({ id: 'young-barnum', label: 'Young Barnum Cutout', x: (lx + rx) * 0.5, y: (ty + bty) * 0.5, width: rx - lx, height: bty - ty, visible: true });
        }
      }
    }

    // 7. Procedural Golden-Orange Fire Burn-Through Opening (0.00 -> 1.42s)
    if (useFire) {
      drawFireBurst(ctx, w, h, sec, fireInt);
    }

    // 8. Moody warm-cinema vignette uniting interior, clouds, storefront & foreground subject
    const vg = ctx.createRadialGradient(w * 0.50, h * 0.44, w * 0.22, w * 0.50, h * 0.48, Math.hypot(w, h) * 0.62);
    vg.addColorStop(0.0, 'rgba(0,0,0,0)');
    vg.addColorStop(1.0, `rgba(14, 10, 6, ${(mix(0.42, 0.36, extSettled)).toFixed(3)})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }

  window.StorefrontCloudWipe = { id: 'storefront-cloud-wipe', duration: DURATION, fields, draw };
})();
