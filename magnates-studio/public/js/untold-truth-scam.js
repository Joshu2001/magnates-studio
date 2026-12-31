(() => {
  const ASSET_ROOT = '/assets/untold-truth-scam/';
  const ASSET_VER = '?v=1';
  // Maps 0.00 -> 3.55s directly 1:1 to REF 34.50 -> 38.05s
  const DURATION = 3.55;
  const REF_START = 34.50;

  const clamp = (n, lo = 0, hi = 1) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeOutQuart = t => 1 - Math.pow(1 - clamp(t), 4);
  const easeInOutCubic = t => { const x = clamp(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const cleanText = (v, max = 36) => Array.from(String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, '')).slice(0, max).join('');
  const safeColor = (v, fb) => (typeof v === 'string' && v.trim() && v.length <= 36) ? v.trim() : fb;
  const ready = im => !!(im && (im.complete === undefined ? (im.width > 0 && im.height > 0) : (im.complete && im.naturalWidth > 0 && im.naturalHeight > 0)));
  const setHQ = ctx => { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; };

  // Monotonic PCHIP-style smooth piecewise helper (zero velocity stalls / kinks)
  const pw = (t, keys, ease = smoother) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) return mix(keys[i - 1][1], keys[i][1], ease(span(t, keys[i - 1][0], keys[i][0])));
    }
    return keys[keys.length - 1][1];
  };

  const fields = [
    ['utLeftWord', 'Left word', 'UNTOLD'],
    ['utRightWord', 'Right word', 'TRUTH'],
    ['utBottomText', 'Bottom headline', 'BEHIND THE SCAM'],
    ['utAccent', 'Bottom yellow color', '#e4f215'],
    ['utBgImg', 'Replace landscape', 'image', null, null, ''],
    ['utChairImg', 'Replace chair cutout', 'image', null, null, ''],
    ['utHandsImg', 'Replace cash-hands cutout', 'image', null, null, '']
  ];

  const cache = {};
  function getBuf(key, w, h) {
    const iw = Math.max(1, Math.round(w));
    const ih = Math.max(1, Math.round(h));
    let e = cache[key];
    if (!e || e.c.width !== iw || e.c.height !== ih) {
      const c = document.createElement('canvas');
      c.width = iw; c.height = ih;
      e = { c, ctx: c.getContext('2d'), sig: '' };
      cache[key] = e;
    }
    return e;
  }

  function drawCover(ctx, img, w, h, scale = 1, dx = 0, dy = 0, blurPx = 0) {
    if (!ready(img)) return;
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const imgAsp = iw / Math.max(1, ih);
    const cvAsp = w / Math.max(1, h);
    let dw, dh;
    if (imgAsp > cvAsp) { dh = h * scale; dw = dh * imgAsp; }
    else { dw = w * scale; dh = dw / imgAsp; }
    ctx.save();
    setHQ(ctx);
    if (blurPx > 0.35 && typeof ctx.filter === 'string') {
      const bw = Math.max(96, Math.round(w * 0.5));
      const bh = Math.max(54, Math.round(h * 0.5));
      const bb = getBuf('bgBlur', bw, bh);
      const bucket = Math.round(blurPx * 2);
      const sig = `${img.src || ''}|${bucket}|${bw}x${bh}`;
      if (bb.sig !== sig) {
        bb.ctx.clearRect(0, 0, bw, bh);
        bb.ctx.filter = `blur(${(bucket * 0.25).toFixed(2)}px)`;
        bb.ctx.drawImage(img, 0, 0, bw, bh);
        bb.ctx.filter = 'none';
        bb.sig = sig;
      }
      ctx.drawImage(bb.c, (w - dw) * 0.5 + dx, (h - dh) * 0.5 + dy, dw, dh);
    } else {
      ctx.drawImage(img, (w - dw) * 0.5 + dx, (h - dh) * 0.5 + dy, dw, dh);
    }
    ctx.restore();
  }

  // Bold condensed metallic gold documentary text (fast soft offset shadow — zero CPU shadowBlur lag)
  function drawGoldTitle(ctx, text, cx, cy, sizePx, opts = {}) {
    const alpha = clamp(opts.alpha ?? 1);
    if (alpha <= 0.008 || !text) return;
    const scaleX = opts.scaleX ?? 0.72;
    const scaleY = opts.scaleY ?? 1.0;
    const align = opts.align || 'center';
    const baseHex = safeColor(opts.accent, '#f5d81e');
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(cx, cy);
    ctx.scale(scaleX, scaleY);
    ctx.font = `900 ${sizePx.toFixed(1)}px "Impact", "Anton", "Arial Narrow", "Arial Black", sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';

    // Subtle soft dark drop shadow (two cheap offset passes instead of slow shadowBlur)
    const ox = Math.max(1.5, sizePx * 0.018);
    const oy = Math.max(2.5, sizePx * 0.030);
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.fillText(text, ox * 2.0, oy * 1.9);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.fillText(text, ox, oy);
    ctx.restore();

    // Exact OpenCV-measured two-tone vertical gradient from REF:
    // TOP = warm amber-orange (#d39116), MID = warm gold (#e6d21a), BOT = bright lemon-yellow (#dff115)!
    const g = ctx.createLinearGradient(0, -sizePx * 0.46, 0, sizePx * 0.46);
    g.addColorStop(0.00, '#cf8814');
    g.addColorStop(0.32, '#e4be18');
    g.addColorStop(0.68, baseHex);
    g.addColorStop(1.00, '#dff115');
    ctx.fillStyle = g;
    ctx.fillText(text, 0, 0);

    // Subtle warm top-amber rim glow
    ctx.save();
    ctx.globalAlpha *= 0.18;
    ctx.lineWidth = Math.max(1, sizePx * 0.014);
    ctx.strokeStyle = '#f2b824';
    ctx.strokeText(text, 0, 0);
    ctx.restore();
    ctx.restore();
  }

  // Fast horizontal motion-blur smear wrapper for incoming cutout slide
  function drawHorizontalSmear(ctx, w, h, amtX, drawFn, bufKey = 'utSmear') {
    if (Math.abs(amtX) < 0.003) { drawFn(ctx); return; }
    const sb = getBuf(bufKey, w, h);
    sb.ctx.clearRect(0, 0, w, h);
    drawFn(sb.ctx);
    const steps = 5;
    ctx.save();
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) - 0.5;
      const dist = Math.abs(f) * 2;
      ctx.globalAlpha = i === 2 ? 0.68 : (0.32 * (1 - dist * 0.42));
      ctx.drawImage(sb.c, f * amtX * w, 0);
    }
    ctx.restore();
  }

  function draw(ctx, w, h, rawCfg, timeNorm, loadImage) {
    const c = rawCfg || {};
    const tLocal = clamp(timeNorm, 0, 1) * DURATION;
    const r = REF_START + tLocal; // 34.50 -> 38.05s (exact REF timestamp)
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;

    const leftWord = cleanText(c.utLeftWord ?? 'UNTOLD', 18).toUpperCase();
    const rightWord = cleanText(c.utRightWord ?? 'TRUTH', 18).toUpperCase();
    const bottomText = cleanText(c.utBottomText ?? 'BEHIND THE SCAM', 32).toUpperCase();
    const accent = safeColor(c.utAccent, '#e4f215');

    const bgImg = (c.utBgImg && typeof c.utBgImg === 'string') ? loadImage(c.utBgImg) : loadImage(ASSET_ROOT + 'stormy-mountains.webp' + ASSET_VER);
    const chairImg = (c.utChairImg && typeof c.utChairImg === 'string') ? loadImage(c.utChairImg) : loadImage(ASSET_ROOT + 'chair-man.webp' + ASSET_VER);
    const handsImg = (c.utHandsImg && typeof c.utHandsImg === 'string') ? loadImage(c.utHandsImg) : loadImage(ASSET_ROOT + 'cash-hands.webp' + ASSET_VER);

    // Subtle continuous living vertical bounce/breathing (never freezes like a static JPEG!)
    const bounceChairY = (Math.sin(tLocal * 2.9 + 0.4) * 0.0042 + Math.sin(tLocal * 5.2) * 0.0014) * h;
    const bounceHandsY = (Math.sin(tLocal * 2.7 + 1.1) * 0.0050 + Math.cos(tLocal * 4.8) * 0.0016) * h;
    const breatheScale = 1.0 + Math.sin(tLocal * 2.1) * 0.0045;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#090b08';
    ctx.fillRect(0, 0, w, h);

    // === LAYER 0 (Z=0): Stormy Mountain Landscape (continuous push-in + exact 25fps-measured optical rack-focus blur) ===
    // OpenCV native 25fps Laplacian: bg_UNT 223.1 (35.68s) -> 177.2 (35.80s) -> 88.5 (35.92s) -> 58.1 (36.28s) -> 54.2 (36.56s)!
    // Starts right as bribe man slides left, hits FULL shallow-DoF bokeh as bills sharpen, and STAYS blurred under him!
    const rackOutP = pw(r, [
      [35.64, 0.00], [35.76, 0.16], [35.84, 0.36], [35.92, 0.68], [36.02, 0.88], [36.24, 1.00], [37.80, 1.00]
    ], smooth);
    const bgZoom = pw(r, [
      [34.50, 1.02], [35.46, 1.10], [36.20, 1.14], [37.50, 1.19]
    ], smoother) * (1 + Math.sin(tLocal * 1.4) * 0.003);
    const bgPanX = mix(0.0, -0.022, smoother(span(r, 34.50, 37.50))) * w;
    const bgPanY = mix(0.0, 0.015, smoother(span(r, 34.50, 37.50))) * h + bounceChairY * 0.25;
    const bgBlur = rackOutP * 8.4;
    drawCover(ctx, bgImg, w, h, bgZoom, bgPanX, bgPanY, bgBlur);

    // Subtle cool-dark moody edge grading matching REF
    const moodVig = ctx.createRadialGradient(w * 0.50, h * 0.34, w * 0.10, w * 0.50, h * 0.48, Math.hypot(w, h) * 0.64);
    moodVig.addColorStop(0.0, 'rgba(0,0,0,0)');
    moodVig.addColorStop(1.0, 'rgba(5,6,4,0.62)');
    ctx.fillStyle = moodVig;
    ctx.fillRect(0, 0, w, h);

    // === LAYER 1 (Z=1): "UNTOLD" + "TRUTH" (strictly BEHIND the Chair Man!) ===
    // OpenCV exact bbox at 35.42s: UNTOLD x=[0.083,0.458]w (cx=0.270w), TRUTH x=[0.539,0.886]w (cx=0.713w), h=0.236h
    const untoldIn = smooth(span(r, 34.74, 34.98));
    const truthIn = smooth(span(r, 35.06, 35.28));
    const textPushLeft = mix(0.0, -0.022, smoother(span(r, 35.48, 37.20)));
    const textScale = mix(0.97, 1.04, smoother(span(r, 34.74, 37.38)));
    const utSize = h * 0.292 * textScale;
    const utY = h * 0.386 + bounceChairY * 0.45;
    const leftX = w * (0.270 + textPushLeft);
    const rightX = w * (0.713 + textPushLeft * 0.5);

    // Render ENTIRE layer under the bribe man (UNTOLD / TRUTH + Chair Man) through optical rack-focus bokeh blur!
    // Matches REF shallow DoF: text + mountain + chair all heavily blurred while bribe man & $100 bills stay razor sharp!
    const fgRackBlur = rackOutP * 8.0;
    const midBuf = fgRackBlur > 0.25 ? getBuf('utMidLayer', w, h) : null;
    const mc = midBuf ? midBuf.ctx : ctx;
    if (midBuf) mc.clearRect(0, 0, w, h);

    if (untoldIn > 0.01) {
      drawGoldTitle(mc, leftWord, leftX, utY, utSize, {
        alpha: untoldIn,
        scaleX: 0.78,
        accent
      });
    }
    if (truthIn > 0.01 && r < 36.25) {
      drawGoldTitle(mc, rightWord, rightX, utY, utSize, {
        alpha: truthIn,
        scaleX: 0.80,
        accent
      });
    }
    if (capture && untoldIn > 0.1) {
      capture({ id: 'ut-untold', label: leftWord || 'UNTOLD', x: leftX, y: utY, width: w * 0.36, height: h * 0.25, visible: true });
    }
    if (capture && truthIn > 0.1 && r < 36.0) {
      capture({ id: 'ut-truth', label: rightWord || 'TRUTH', x: rightX, y: utY, width: w * 0.34, height: h * 0.25, visible: true });
    }

    // === LAYER 2 (Z=2): Chair Man from Behind (EXACT 2-point OpenCV algebraic solve!) ===
    // Maps PNG head_top=0.3366 & chair_top=0.6569 -> REF head_top (0.375->0.322h) & chair_top (0.720->0.772h)
    const chHFrac = pw(r, [
      [34.50, 1.077], [34.62, 1.127], [34.98, 1.321], [35.22, 1.380], [35.42, 1.405], [36.20, 1.445]
    ], easeOutCubic) * breatheScale;
    const chBotFrac = pw(r, [
      [34.50, 1.090], [34.62, 1.115], [34.98, 1.209], [35.22, 1.241], [35.42, 1.254], [36.20, 1.275]
    ], easeOutCubic);
    const chairPushLeft = mix(0.0, -0.022, smoother(span(r, 35.52, 36.20)));
    if (r < 36.35 && ready(chairImg)) {
      const chH = h * chHFrac;
      const chW = chH * ((chairImg.naturalWidth || chairImg.width) / Math.max(1, chairImg.naturalHeight || chairImg.height));
      const chCx = w * (0.491 + chairPushLeft);
      const chBot = h * chBotFrac + bounceChairY;
      mc.save();
      setHQ(mc);
      mc.drawImage(chairImg, chCx - chW * 0.5, chBot - chH, chW, chH);
      mc.restore();
      if (capture) {
        capture({ id: 'ut-chair-man', label: 'Chair Man', x: chCx, y: chBot - chH * 0.34, width: chW * 0.24, height: chH * 0.66, visible: true });
      }
    }

    if (midBuf) {
      // Half-res rack-focus blur composite for silky speed + authentic optical defocus (lap 177->92)
      const mw = Math.max(96, Math.round(w * 0.5));
      const mh = Math.max(54, Math.round(h * 0.5));
      const mb = getBuf('utMidBlur', mw, mh);
      mb.ctx.clearRect(0, 0, mw, mh);
      if (typeof mb.ctx.filter === 'string') mb.ctx.filter = `blur(${(fgRackBlur * 0.5).toFixed(2)}px)`;
      mb.ctx.drawImage(midBuf.c, 0, 0, mw, mh);
      if (typeof mb.ctx.filter === 'string') mb.ctx.filter = 'none';
      ctx.save();
      setHQ(ctx);
      ctx.drawImage(mb.c, 0, 0, w, h);
      ctx.restore();
    }

    // === LAYER 3 (Z=3): Cash-Hands Cutout (slides R->L with horizontal blur, then zooms onto hands!) ===
    if (r >= 35.42 && ready(handsImg)) {
      // Smooth continuous right-to-left slide (Pass 2: faster mid-slide to lock 35.78s onto REF!)
      const evalSlide = rt => {
        const u = span(rt, 35.42, 36.04);
        if (u <= 0) return 0;
        if (u >= 1) return 1;
        return mix(smoother(u), easeOutQuart(u), 0.62);
      };
      const slideP = evalSlide(r);
      const slideVel = (r >= 35.42 && r <= 36.04)
        ? clamp((evalSlide(r + 0.015) - evalSlide(r - 0.015)) / 0.030 / 3.8, 0, 1)
        : 0;

      // Secondary smooth zoom-in toward the hands holding the $100 bills (36.40 -> 37.24s)
      const zoomHandsP = smoother(span(r, 36.40, 37.22));
      const driftEnd = smoother(span(r, 37.10, 37.65));

      const hwRatio = (handsImg.naturalWidth || handsImg.width) / Math.max(1, handsImg.naturalHeight || handsImg.height);
      const handsScale = (mix(0.98, 1.03, slideP) + zoomHandsP * 0.34 + driftEnd * 0.03) * breatheScale;
      const dh = h * 1.015 * handsScale;
      const dw = dh * hwRatio;

      // Position cash-hands right edge flush right after slide, pushing left on zoom so UNTOLD crops cleanly to "U" (x<=0.161w)!
      const drawRight = mix(w * 1.56, w * 1.02, slideP) - zoomHandsP * w * 0.025 + driftEnd * w * 0.005;
      const dx = drawRight - dw;
      // Zoom vertically upward toward the hands (OpenCV: bills_med.y 0.658h -> 0.533h!)
      const dy = h * 1.02 - dh + zoomHandsP * h * 0.195 + bounceHandsY;

      drawHorizontalSmear(ctx, w, h, slideVel * 0.095, (gc) => {
        gc.save();
        setHQ(gc);
        gc.drawImage(handsImg, dx, dy, dw, dh);
        gc.restore();
      }, 'utHandsSmear');

      if (capture) {
        capture({ id: 'ut-cash-hands', label: 'Cash Hands', x: dx + dw * 0.68, y: dy + dh * 0.56, width: dw * 0.66, height: dh * 0.90, visible: true });
      }
    }

    // === LAYER 4 (Z=4): "BEHIND THE SCAM" word-by-word foreground headline ===
    if (r >= 36.52 && bottomText) {
      const words = bottomText.split(/\s+/).filter(Boolean);
      // OpenCV exact bbox at 37.14s: x=[0.028,0.877]w (cx=0.452w, w=0.848w), y=[0.619,0.781]h
      const btScale = mix(0.97, 1.02, smoother(span(r, 36.52, 37.50)));
      const btSize = h * 0.232 * btScale;
      const btY = h * 0.704 + bounceHandsY * 0.55;
      const btX = w * 0.452;

      // Measure full width for clean left-to-right word reveal anchored around center
      ctx.save();
      ctx.font = `900 ${btSize.toFixed(1)}px "Impact", "Anton", "Arial Narrow", "Arial Black", sans-serif`;
      const scaleX = 0.94;
      const fullW = ctx.measureText(bottomText).width * scaleX;
      const spaceW = ctx.measureText(' ').width * scaleX;
      let cursorX = btX - fullW * 0.5;
      for (let i = 0; i < words.length; i++) {
        const wText = words[i];
        const ww = ctx.measureText(wText).width * scaleX;
        const wStart = 36.52 + i * 0.14;
        const wAlpha = smooth(span(r, wStart, wStart + 0.14));
        if (wAlpha > 0.01) {
          drawGoldTitle(ctx, wText, cursorX + ww * 0.5, btY + (1 - wAlpha) * h * 0.018, btSize, {
            alpha: wAlpha,
            scaleX,
            accent
          });
        }
        cursorX += ww + spaceW;
      }
      ctx.restore();

      if (capture) {
        capture({ id: 'ut-behind-scam', label: bottomText, x: btX, y: btY, width: fullW, height: h * 0.18, visible: true });
      }
    }

    // === EXIT: Warm amber-red light burn -> bright cream-gold flash (37.42 -> 38.05s) ===
    if (r >= 37.42) {
      const burnP = smooth(span(r, 37.42, 37.68));
      const flashP = smooth(span(r, 37.62, 37.82));
      if (burnP > 0.01) {
        const bg = ctx.createRadialGradient(w * 0.62, h * 0.62, w * 0.06, w * 0.55, h * 0.55, Math.hypot(w, h) * 0.72);
        bg.addColorStop(0.0, `rgba(255, 198, 56, ${(burnP * 0.34).toFixed(3)})`);
        bg.addColorStop(0.55, `rgba(205, 36, 14, ${(burnP * 0.50).toFixed(3)})`);
        bg.addColorStop(1.0, `rgba(148, 12, 8, ${(burnP * 0.60).toFixed(3)})`);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        // Top-left warm cream-gold diagonal light leak matching REF 37.54s!
        const leak = ctx.createRadialGradient(w * 0.14, h * 0.28, w * 0.02, w * 0.18, h * 0.36, Math.hypot(w, h) * 0.44);
        leak.addColorStop(0.0, `rgba(255, 248, 196, ${(burnP * 0.88).toFixed(3)})`);
        leak.addColorStop(0.45, `rgba(248, 212, 92, ${(burnP * 0.55).toFixed(3)})`);
        leak.addColorStop(1.0, 'rgba(220, 120, 20, 0)');
        ctx.fillStyle = leak;
        ctx.fillRect(0, 0, w, h);
      }
      if (flashP > 0.01) {
        const fg = ctx.createRadialGradient(w * 0.50, h * 0.50, w * 0.05, w * 0.50, h * 0.50, Math.hypot(w, h) * 0.72);
        fg.addColorStop(0.0, `rgba(250, 248, 224, ${(flashP * 0.98).toFixed(3)})`);
        fg.addColorStop(1.0, `rgba(242, 224, 152, ${(flashP * 0.92).toFixed(3)})`);
        ctx.fillStyle = fg;
        ctx.fillRect(0, 0, w, h);
      }
    }
  }

  window.UntoldTruthScam = { id: 'untold-truth-scam', duration: DURATION, fields, draw };
})();
