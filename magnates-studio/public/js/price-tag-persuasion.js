(() => {
  const ASSET_ROOT = '/assets/price-tag-persuasion/';
  const DURATION = 26.0; // Maps directly to 2:09.00 (129.0s) -> 2:35.00 (155.0s)

  const clamp = (n, lo = 0, hi = 1) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeOutBack = t => {
    const x = clamp(t);
    const c1 = 1.35, c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };
  const safeColor = (v, fb) => (typeof v === 'string' && v.trim() && v.length <= 40) ? v.trim() : fb;
  const ready = im => !!(im && im.complete && im.naturalWidth > 0 && im.naturalHeight > 0);
  const pw = (t, pts) => {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      if (t <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], smooth(span(t, pts[i - 1][0], pts[i][0])));
    }
    return pts[pts.length - 1][1];
  };

  const BLUR_MODES = ['Auto (Sharp -> Soft blur)', 'Sharp only', 'Soft blur only'];
  const fields = [
    ['ptpBlurMode', 'Workshop background blur', BLUR_MODES],
    ['ptpBlurAmount', 'Background blur strength', 0, 20, 8, 1],
    ['ptpTagLabel', 'Tag header text', 'PRICE'],
    ['ptpPrice1', 'Opening price', '$'],
    ['ptpPrice2', 'Upgraded price', '$$'],
    ['ptpPriceZoom', 'Zoom-in price slam', '$$$$$'],
    ['ptpTagColor', 'Price tag color', '#736558'],
    ['ptpTitleTop', 'Title line 1', 'ART OF'],
    ['ptpTitleMain', 'Title main word', 'PERSUASION'],
    ['ptpTitleColor', 'Title gold color', '#f0b62b'],
    ['ptpAccentColor', 'Ember glow color', '#c94c14'],
    ['ptpCalloutColor', 'Callout ring color', '#f2efe8'],
    ['ptpStoreBg', 'Replace store background', 'image', null, null, ''],
    ['ptpBoyImg', 'Replace boy cutout', 'image', null, null, ''],
    ['ptpPillarImg', 'Replace pillar wipe cutout', 'image', null, null, ''],
    ['ptpWorkshopSharp', 'Replace workshop (sharp)', 'image', null, null, ''],
    ['ptpWorkshopBlur', 'Replace workshop (soft blur)', 'image', null, null, ''],
    ['ptpWomanImg', 'Replace woman cutout', 'image', null, null, ''],
    ['ptpFinaleImg', 'Optional finale portrait', 'image', null, null, '']
  ];

  // Reusable scratch canvas for live procedural blur (when custom workshop image or >8px blur is requested)
  const bufCache = {};
  function getBuf(key, w, h) {
    const iw = Math.max(1, Math.round(w));
    const ih = Math.max(1, Math.round(h));
    let b = bufCache[key];
    if (!b || b.canvas.width !== iw || b.canvas.height !== ih) {
      const c = document.createElement('canvas');
      c.width = iw; c.height = ih;
      b = { canvas: c, ctx: c.getContext('2d') };
      bufCache[key] = b;
    }
    return b;
  }

  function drawCover(ctx, im, w, h, scale = 1, offX = 0, offY = 0) {
    if (!ready(im)) return;
    const fit = Math.max(w / im.naturalWidth, h / im.naturalHeight) * scale;
    const dw = im.naturalWidth * fit;
    const dh = im.naturalHeight * fit;
    ctx.drawImage(im, (w - dw) * 0.5 + offX * w, (h - dh) * 0.5 + offY * h, dw, dh);
  }

  // Subtle horizontal anamorphic green/cyan flare streak (matches REF 2:09.5 & 2:13.2)
  function drawAnamorphicStreak(ctx, w, h, x, y, widthFrac, alpha, color = 'rgba(110, 210, 175, 0.25)') {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = alpha;
    const gw = w * widthFrac;
    const g = ctx.createLinearGradient(x - gw * 0.5, y, x + gw * 0.5, y);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - gw * 0.5, y - h * 0.008, gw, h * 0.016);
    ctx.restore();
  }

  // Animated circular magnifier/callout ring + curved pointer arrow (Act 1 0.15 -> 2.85s)
  function drawCalloutRing(ctx, w, h, cx, cy, r, p, side, color) {
    if (p <= 0.01) return;
    const ease = smooth(p);
    ctx.save();
    ctx.globalAlpha = ease;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.8, h * 0.0042);
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 8;

    // Outer broken circular ring sweeping in
    ctx.beginPath();
    ctx.arc(cx, cy, r * mix(0.88, 1, ease), -Math.PI * 0.65, -Math.PI * 0.65 + Math.PI * 1.82 * ease);
    ctx.stroke();

    // Inner subtle highlight circle
    ctx.lineWidth = Math.max(1.1, h * 0.0022);
    ctx.globalAlpha = ease * 0.55;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    // Curved pointer arrow sweeping toward jars/shelves
    ctx.globalAlpha = ease;
    const dir = side === 'left' ? 1 : -1;
    const ax0 = cx - dir * r * 1.48;
    const ay0 = cy - r * 0.72;
    const ax1 = cx - dir * r * 0.42;
    const ay1 = cy - r * 0.16;
    const cpx = cx - dir * r * 1.05;
    const cpy = cy - r * 0.85;
    ctx.lineWidth = Math.max(2.4, h * 0.0055);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax0, ay0);
    ctx.quadraticCurveTo(cpx, cpy, mix(ax0, ax1, ease), mix(ay0, ay1, ease));
    ctx.stroke();

    if (ease > 0.45) {
      const headA = smooth(span(ease, 0.45, 0.9));
      const tx = ax1, ty = ay1;
      const ang = Math.atan2(ty - cpy, tx - cpx);
      const hl = r * 0.28 * headA;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - Math.cos(ang - 0.55) * hl, ty - Math.sin(ang - 0.55) * hl);
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - Math.cos(ang + 0.55) * hl, ty - Math.sin(ang + 0.55) * hl);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Procedural archival kraft PRICE hang-tag with eyelet, glowing white cord loop & crisp readout window
  function drawPriceTag(ctx, w, h, cx, cy, scale, rotRad, label, priceText, tagColor, alpha = 1, splitMode = 0, capture, idName = 'price-tag') {
    if (alpha <= 0.01 || scale <= 0.02) return;
    const tw = w * 0.59 * scale;
    const th = h * 0.48 * scale;
    const notch = tw * 0.19;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(rotRad);

    // Subtle soft drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.62)';
    ctx.shadowBlur = Math.max(10, h * 0.036 * scale);
    ctx.shadowOffsetY = h * 0.014 * scale;

    // Chamfered classic hang-tag silhouette (pointed left eyelet tip)
    ctx.beginPath();
    ctx.moveTo(-tw * 0.5 + notch, -th * 0.5);
    ctx.lineTo(tw * 0.5, -th * 0.5);
    ctx.lineTo(tw * 0.5, th * 0.5);
    ctx.lineTo(-tw * 0.5 + notch, th * 0.5);
    ctx.lineTo(-tw * 0.5, 0);
    ctx.closePath();
    ctx.fillStyle = tagColor;
    ctx.fill();
    ctx.restore();

    // Subtle warm paper edge highlight
    ctx.strokeStyle = 'rgba(255,244,225,0.22)';
    ctx.lineWidth = Math.max(1.2, h * 0.0028);
    ctx.stroke();

    // White readout window inside tag
    const rx = -tw * 0.30, ry = -th * 0.04, rw_ = tw * 0.74, rh_ = th * 0.45;
    ctx.fillStyle = '#ece9e3';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(rx, ry, rw_, rh_, Math.max(2, th * 0.03)) : ctx.rect(rx, ry, rw_, rh_);
    ctx.fill();

    // Eyelet hole + glowing white twine loop (double ring matching REF!)
    const ex = -tw * 0.41, ey = 0, er = Math.max(4, th * 0.060);
    ctx.save();
    ctx.fillStyle = '#241e1a';
    ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#eef5fb';
    ctx.lineWidth = Math.max(2.0, h * 0.0056 * Math.min(1.4, scale));
    ctx.shadowColor = 'rgba(130, 220, 255, 0.85)';
    ctx.shadowBlur = Math.max(5, h * 0.016);
    ctx.beginPath();
    ctx.arc(ex - er * 1.4, ey - er * 0.15, er * 1.5, -0.35, Math.PI * 1.75);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex - er * 0.65, ey + er * 0.18, er * 0.95, 0.25, Math.PI * 1.9);
    ctx.stroke();
    ctx.restore();

    // Anamorphic flare accent across eyelet ring
    drawAnamorphicStreak(ctx, w, h, ex - er * 1.1, ey, 0.28 * scale, 0.72 * alpha, 'rgba(115, 225, 255, 0.45)');

    // Bold "PRICE" header text
    ctx.fillStyle = '#e8dfd2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.max(14, th * 0.30).toFixed(1)}px "Arial Black", Impact, sans-serif`;
    ctx.fillText(String(label || 'PRICE'), tw * 0.06, -th * 0.255, rw_ * 0.96);

    // Price text inside cream readout box
    ctx.fillStyle = '#181818';
    const priceStr = String(priceText || '$');
    if (splitMode > 0.01 && priceStr.length >= 2) {
      const gap = mix(rw_ * 0.24, 0, smoother(splitMode));
      ctx.font = `900 ${Math.max(14, rh_ * 0.68).toFixed(1)}px "Arial Black", sans-serif`;
      const leftCh = priceStr[0], rightCh = priceStr.slice(1);
      ctx.fillText(leftCh, rx + rw_ * 0.5 - gap - rh_ * 0.18, ry + rh_ * 0.52);
      ctx.fillText(rightCh, rx + rw_ * 0.5 + gap + rh_ * 0.18, ry + rh_ * 0.52);
    } else {
      const fSize = priceStr.length >= 4 ? rh_ * 0.68 : priceStr.length >= 2 ? rh_ * 0.72 : rh_ * 0.78;
      ctx.font = `900 ${Math.max(14, fSize).toFixed(1)}px "Arial Black", sans-serif`;
      ctx.fillText(priceStr, rx + rw_ * 0.5, ry + rh_ * 0.52, rw_ * 0.94);
    }
    ctx.restore();

    if (capture) {
      const lx = clamp(cx - tw * 0.5, 0, w), rxC = clamp(cx + tw * 0.5, 0, w);
      const ty = clamp(cy - th * 0.5, 0, h), by = clamp(cy + th * 0.5, 0, h);
      if (rxC - lx > 8 && by - ty > 8) {
        capture({ id: idName, label: 'Price Hang-Tag', x: (lx + rxC) * 0.5, y: (ty + by) * 0.5, width: rxC - lx, height: by - ty, visible: true });
      }
    }
  }

  // Fiery metallic gold "ART OF / PERSUASION" 3D title (Act 3 18.90 -> 23.00s)
  function drawPersuasionTitle(ctx, w, h, p, topText, mainText, goldHex, emberHex, capture) {
    if (p <= 0.01) return;
    const enter = smooth(span(p, 0, 0.28));
    const zoom = mix(0.86, 1.05, smooth(p));
    const fadeOut = 1 - smooth(span(p, 0.88, 1.0));
    const alpha = enter * fadeOut;
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(w * 0.5, h * 0.42);
    ctx.scale(zoom, zoom);

    // Warm fiery radial halo behind lettering
    const halo = ctx.createRadialGradient(0, 0, w * 0.02, 0, 0, w * 0.50);
    halo.addColorStop(0, emberHex + '99');
    halo.addColorStop(0.45, emberHex + '3c');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(-w * 0.5, -h * 0.45, w, h * 0.90);

    // Top line "ART OF" (glowing ember orange)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const topSz = Math.round(h * 0.175);
    ctx.font = `900 ${topSz}px Impact, "Arial Black", sans-serif`;
    ctx.shadowColor = emberHex;
    ctx.shadowBlur = h * 0.055;
    const tg = ctx.createLinearGradient(0, -topSz * 1.45, 0, -topSz * 0.25);
    tg.addColorStop(0, '#ffe099');
    tg.addColorStop(0.5, emberHex);
    tg.addColorStop(1, '#5d1604');
    ctx.fillStyle = tg;
    ctx.fillText(String(topText || 'ART OF'), 0, -h * 0.155, w * 0.62);

    // Main word "PERSUASION" (bold 3D metallic gold spanning across frame!)
    const mainSz = Math.round(h * 0.285);
    ctx.font = `900 ${mainSz}px Impact, "Arial Black", sans-serif`;
    ctx.shadowColor = goldHex;
    ctx.shadowBlur = h * 0.065;
    ctx.fillStyle = 'rgba(42, 16, 4, 0.90)';
    ctx.fillText(String(mainText || 'PERSUASION'), 0, h * 0.052 + h * 0.014, w * 0.95);
    const mg = ctx.createLinearGradient(0, -mainSz * 0.35, 0, mainSz * 0.65);
    mg.addColorStop(0, '#fff4ba');
    mg.addColorStop(0.45, goldHex);
    mg.addColorStop(1, '#7a4508');
    ctx.fillStyle = mg;
    ctx.fillText(String(mainText || 'PERSUASION'), 0, h * 0.052, w * 0.95);

    // Horizontal warm golden flare beam
    ctx.shadowBlur = 0;
    drawAnamorphicStreak(ctx, w, h, 0, h * 0.048, 0.95, 0.55 * enter, 'rgba(255, 200, 95, 0.38)');

    // Floating golden embers drifting gently upward
    ctx.fillStyle = '#ffd573';
    for (let i = 0; i < 16; i++) {
      const seed = (i * 1.618) % 1;
      const ex = (seed - 0.5) * w * 0.82 + Math.sin(p * 5 + i) * 14;
      const ey = ((1 - ((p * 0.9 + seed) % 1)) - 0.5) * h * 0.55;
      const er = (1.5 + (i % 3) * 1.2) * (h / 720);
      ctx.globalAlpha = alpha * (0.35 + 0.5 * Math.sin(p * 9 + i * 2));
      ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    if (capture) {
      capture({ id: 'persuasion-title', label: 'Persuasion Title', x: w * 0.5, y: h * 0.44, width: w * 0.84, height: h * 0.38, visible: true });
    }
  }

  // Render Workshop background with user-controllable Sharp <-> Soft Blur blending!
  // Uses BOTH supplied workshop-sharp.webp & workshop-blur.webp seamlessly, PLUS live procedural blur fallback
  // when user uploads a custom photo or pushes blur slider beyond 8px.
  function drawWorkshopBackground(ctx, w, h, sec, bgSharp, bgBlur, blurMode, blurAmount, scale, offX, offY) {
    const amt = clamp(Number(blurAmount), 0, 20);
    let mixBlur = 0;
    if (blurMode === 'Soft blur only') mixBlur = amt / 8;
    else if (blurMode === 'Sharp only') mixBlur = 0;
    else {
      // Auto: crisp on initial reveal (5.3..8.2s), smoothly eases into soft background DOF as dolly pushes in!
      mixBlur = smooth(span(sec, 7.2, 10.6)) * (amt / 8);
    }

    const sharpReady = ready(bgSharp);
    const blurReady = ready(bgBlur);
    if (!sharpReady && !blurReady) {
      ctx.fillStyle = '#1d1611';
      ctx.fillRect(0, 0, w, h);
      return;
    }

    // If user stays within 0..8px AND both sharp+blur supplied plates are loaded, crossfade cleanly (zero GPU blur cost!)
    if (sharpReady && blurReady && mixBlur <= 1.02) {
      drawCover(ctx, bgSharp, w, h, scale, offX, offY);
      if (mixBlur > 0.01) {
        ctx.save();
        ctx.globalAlpha = clamp(mixBlur, 0, 1);
        drawCover(ctx, bgBlur, w, h, scale, offX, offY);
        ctx.restore();
      }
      return;
    }

    // Live procedural blur for custom workshop images OR strong blur > 8px
    const srcImg = (mixBlur >= 0.9 && blurReady) ? bgBlur : (sharpReady ? bgSharp : bgBlur);
    const extraPx = Math.max(0, (mixBlur * 8) - (srcImg === bgBlur ? 8 : 0));
    if (extraPx < 0.4 || typeof ctx.filter !== 'string') {
      drawCover(ctx, srcImg, w, h, scale, offX, offY);
      return;
    }
    const bBuf = getBuf('wsBlur', Math.min(960, w), Math.min(540, h));
    const bc = bBuf.ctx;
    bc.clearRect(0, 0, bBuf.canvas.width, bBuf.canvas.height);
    bc.save();
    bc.filter = `blur(${(extraPx * (bBuf.canvas.width / w)).toFixed(1)}px)`;
    drawCover(bc, srcImg, bBuf.canvas.width, bBuf.canvas.height, scale, offX, offY);
    bc.filter = 'none';
    bc.restore();
    ctx.drawImage(bBuf.canvas, 0, 0, w, h);
  }

  function drawStoreScene(ctx, w, h, sec, storeBg, boyImg, calloutColor, showCallouts, darkMood, capture) {
    // Slow cinematic dolly push-in matching REF 2:09 -> 2:14 & 2:27 -> 2:32
    const bgScale = sec < 10
      ? mix(1.00, 1.06, smooth(span(sec, 0, 5.2)))
      : mix(1.02, 1.09, smooth(span(sec, 18.0, 23.0)));
    const bgOffX = sec < 10 ? mix(0.0, -0.015, span(sec, 0, 5.2)) : 0;

    if (ready(storeBg)) {
      drawCover(ctx, storeBg, w, h, bgScale, bgOffX, 0);
    } else {
      ctx.fillStyle = '#1b140f';
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle dark mood grade during Act 3 "ART OF PERSUASION"
    if (darkMood > 0.01) {
      ctx.fillStyle = `rgba(12, 8, 5, ${(darkMood * 0.42).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Magnifying callout rings + curved arrows on left jars & right shelf (Act 1: 0.15 -> 2.85s)
    if (showCallouts && sec >= 0.10 && sec <= 3.10) {
      const pIn = smooth(span(sec, 0.15, 0.90));
      const pOut = 1 - smooth(span(sec, 2.55, 3.05));
      const cp = pIn * pOut;
      drawCalloutRing(ctx, w, h, w * 0.34, h * 0.25, h * 0.125, cp, 'left', calloutColor);
      drawCalloutRing(ctx, w, h, w * 0.85, h * 0.26, h * 0.135, cp, 'right', calloutColor);
      drawAnamorphicStreak(ctx, w, h, w * 0.58, h * 0.72, 0.65, cp * 0.45, 'rgba(95, 195, 130, 0.24)');
      if (capture && cp > 0.2) {
        capture({ id: 'callout-left', label: 'Left Callout Ring', x: w * 0.34, y: h * 0.25, width: h * 0.28, height: h * 0.28, visible: true });
        capture({ id: 'callout-right', label: 'Right Callout Ring', x: w * 0.85, y: h * 0.26, width: h * 0.30, height: h * 0.30, visible: true });
      }
    }

    // Foreground Boy Cutout (aligned to REF x~0.56w in Act 1, drifts slightly left!)
    if (ready(boyImg)) {
      const bScale = sec < 10
        ? mix(0.98, 1.07, smooth(span(sec, 0, 5.2)))
        : mix(0.94, 1.02, smooth(span(sec, 18.0, 23.0)));
      const fit = Math.max(w / boyImg.naturalWidth, h / boyImg.naturalHeight) * bScale;
      const bw = boyImg.naturalWidth * fit;
      const bh = boyImg.naturalHeight * fit;
      const bx = (w - bw) * 0.5 + (sec < 10 ? mix(-0.08, -0.14, span(sec, 0, 5.2)) : -0.16) * w;
      const by = h - bh + h * 0.015;
      ctx.save();
      if (darkMood > 0.01 && typeof ctx.filter === 'string') {
        ctx.filter = `brightness(${(1 - darkMood * 0.22).toFixed(2)})`;
      }
      ctx.drawImage(boyImg, bx, by, bw, bh);
      if (typeof ctx.filter === 'string') ctx.filter = 'none';
      ctx.restore();

      if (capture) {
        const lx = clamp(bx + bw * 0.48, 0, w), rx = clamp(bx + bw * 0.84, 0, w);
        const ty = clamp(by + bh * 0.06, 0, h), by2 = clamp(by + bh, 0, h);
        if (rx - lx > 8 && by2 - ty > 8) {
          capture({ id: 'boy-back', label: 'Foreground Boy', x: (lx + rx) * 0.5, y: (ty + by2) * 0.5, width: rx - lx, height: by2 - ty, visible: true });
        }
      }
    }
  }

  function drawWorkshopScene(ctx, w, h, sec, bgSharp, bgBlur, womanImg, blurMode, blurAmount, capture) {
    // Background dolly pushes smoothly during medium shot -> burlap sack close-up -> pullback!
    const bgScale = pw(sec, [
      [5.1, 1.02], [9.5, 1.06], [12.0, 1.12], [13.5, 1.16], [15.5, 1.08], [19.2, 1.04]
    ]);
    const bgOffY = pw(sec, [
      [5.1, 0.00], [10.5, 0.00], [12.6, -0.06], [14.8, -0.05], [16.4, 0.00], [19.2, 0.00]
    ]);
    drawWorkshopBackground(ctx, w, h, sec, bgSharp, bgBlur, blurMode, blurAmount, bgScale, 0, bgOffY);

    // Foreground Woman holding burlap sack (smooth push-in & tilt onto sack at 12.0->14.8s!)
    if (ready(womanImg)) {
      const wScale = pw(sec, [
        [4.9, 0.90], [8.5, 0.96], [11.2, 1.18], [12.8, 1.48], [14.8, 1.48], [16.0, 0.96], [19.4, 0.94]
      ]);
      const wOffY = pw(sec, [
        [4.9, 0.05], [8.5, 0.04], [11.2, 0.08], [12.8, -0.14], [14.8, -0.14], [16.0, 0.04], [19.4, 0.04]
      ]);
      const fit = Math.max(w / womanImg.naturalWidth, h / womanImg.naturalHeight) * wScale;
      const ww = womanImg.naturalWidth * fit;
      const wh = womanImg.naturalHeight * fit;
      const wx = (w - ww) * 0.5 - w * 0.01;
      const wy = h - wh * 0.96 + wOffY * h;
      ctx.save();
      if (typeof ctx.filter === 'string') ctx.filter = 'brightness(0.95) contrast(1.04) saturate(0.92)';
      ctx.drawImage(womanImg, wx, wy, ww, wh);
      if (typeof ctx.filter === 'string') ctx.filter = 'none';
      ctx.restore();

      if (capture) {
        const lx = clamp(wx + ww * 0.34, 0, w), rx = clamp(wx + ww * 0.72, 0, w);
        const ty = clamp(wy + wh * 0.12, 0, h), by = clamp(wy + wh, 0, h);
        if (rx - lx > 8 && by - ty > 8) {
          capture({ id: 'woman-sack', label: 'Woman & Burlap Sack', x: (lx + rx) * 0.5, y: (ty + by) * 0.5, width: rx - lx, height: by - ty, visible: true });
        }
      }
    }
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    if (!ctx || !Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return;
    const c = (rawCfg && typeof rawCfg === 'object') ? rawCfg : {};
    const sec = clamp(Number(time), 0, 1) * DURATION;
    const canLoad = typeof loadImage === 'function';
    const pickImg = (custom, fb) => canLoad ? loadImage((typeof custom === 'string' && custom) ? custom : (fb ? ASSET_ROOT + fb : '')) : null;

    const storeBg = pickImg(c.ptpStoreBg, 'store-bg.webp');
    const boyImg = pickImg(c.ptpBoyImg, 'boy-back.webp');
    const pillarImg = pickImg(c.ptpPillarImg, 'pillar.webp');
    const wsSharp = pickImg(c.ptpWorkshopSharp, 'workshop-sharp.webp');
    const wsBlur = pickImg(c.ptpWorkshopBlur, 'workshop-blur.webp');
    const womanImg = pickImg(c.ptpWomanImg, 'woman-sack.webp');
    const finaleImg = (canLoad && typeof c.ptpFinaleImg === 'string' && c.ptpFinaleImg) ? loadImage(c.ptpFinaleImg) : null;
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;

    const blurMode = typeof c.ptpBlurMode === 'string' ? c.ptpBlurMode : BLUR_MODES[0];
    const blurAmount = Number.isFinite(Number(c.ptpBlurAmount)) ? Number(c.ptpBlurAmount) : 8;
    const tagLabel = c.ptpTagLabel ?? 'PRICE';
    const price1 = c.ptpPrice1 ?? '$';
    const price2 = c.ptpPrice2 ?? '$$';
    const priceZoom = c.ptpPriceZoom ?? '$$$$$';
    const tagColor = safeColor(c.ptpTagColor, '#736558');
    const titleTop = c.ptpTitleTop ?? 'ART OF';
    const titleMain = c.ptpTitleMain ?? 'PERSUASION';
    const titleColor = safeColor(c.ptpTitleColor, '#f0b62b');
    const accentColor = safeColor(c.ptpAccentColor, '#c94c14');
    const calloutColor = safeColor(c.ptpCalloutColor, '#f2efe8');

    // Pillar wipe positions (split screen cleanly along the center axis of the stone column!)
    const p1Active = sec >= 4.95 && sec <= 6.05;
    const p2Active = sec >= 18.05 && sec <= 19.35;
    const p1x = p1Active ? mix(w * 1.18, -w * 0.25, smoother(span(sec, 4.95, 6.05))) : -9999;
    const p2x = p2Active ? mix(-w * 0.25, w * 1.18, smoother(span(sec, 18.05, 19.35))) : -9999;

    // 1. Render base scenes clipped cleanly to pillar wipe dividers
    if (sec < 4.95) {
      drawStoreScene(ctx, w, h, sec, storeBg, boyImg, calloutColor, true, 0, capture);
    } else if (p1Active) {
      // Left of pillar = Store, Right of pillar = Workshop
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, clamp(p1x, 0, w), h); ctx.clip();
      drawStoreScene(ctx, w, h, sec, storeBg, boyImg, calloutColor, false, 0, null);
      ctx.restore();
      ctx.save();
      ctx.beginPath(); ctx.rect(clamp(p1x, 0, w), 0, w - clamp(p1x, 0, w), h); ctx.clip();
      drawWorkshopScene(ctx, w, h, sec, wsSharp, wsBlur, womanImg, blurMode, blurAmount, null);
      ctx.restore();
    } else if (sec < 18.05) {
      drawWorkshopScene(ctx, w, h, sec, wsSharp, wsBlur, womanImg, blurMode, blurAmount, capture);
    } else if (p2Active) {
      // Reverse sweep: Left of pillar = Store, Right of pillar = Workshop
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, clamp(p2x, 0, w), h); ctx.clip();
      drawStoreScene(ctx, w, h, sec, storeBg, boyImg, calloutColor, false, 0.35, null);
      ctx.restore();
      ctx.save();
      ctx.beginPath(); ctx.rect(clamp(p2x, 0, w), 0, w - clamp(p2x, 0, w), h); ctx.clip();
      drawWorkshopScene(ctx, w, h, sec, wsSharp, wsBlur, womanImg, blurMode, blurAmount, null);
      ctx.restore();
    } else {
      const darkMood = smooth(span(sec, 19.0, 20.4)) * (1 - 0.55 * smooth(span(sec, 22.8, 24.5)));
      drawStoreScene(ctx, w, h, sec, storeBg, boyImg, calloutColor, false, darkMood, capture);
    }

    // 2. Act 1 PRICE tag ($ -> $ $ -> $$, slams in 2.65 -> 5.25s)
    if (sec >= 2.65 && sec <= 5.30) {
      const slam = easeOutBack(span(sec, 2.65, 3.25));
      const tX = sec < 4.90 ? mix(w * 0.44, w * 0.46, smooth(span(sec, 2.65, 3.55))) : mix(w * 0.46, -w * 0.55, smoother(span(sec, 4.90, 5.28)));
      const tScale = mix(1.42, 0.96, clamp(slam, 0, 1.06));
      const tRot = mix(-0.14, -0.025, smooth(span(sec, 2.65, 3.65)));
      const splitP = smooth(span(sec, 4.10, 4.75));
      const shown = sec < 4.05 ? price1 : price2;
      drawPriceTag(ctx, w, h, tX, h * 0.52, tScale, tRot, tagLabel, shown, tagColor, 1, sec >= 4.05 ? splitP : 0, capture, 'price-tag');
    }

    // 3. Act 2 PRICE tag zoom slam ($$$$$ -> $, 14.95 -> 18.35s)
    if (sec >= 14.95 && sec <= 18.45) {
      const zIn = smoother(span(sec, 14.95, 16.05));
      const tX = sec < 17.85 ? mix(w * 0.54, w * 0.50, zIn) : mix(w * 0.50, w * 1.55, smoother(span(sec, 17.85, 18.40)));
      const tY = mix(h * 0.24, h * 0.56, zIn);
      const tScale = mix(2.85, 0.88, zIn);
      const tRot = mix(0.0, -0.015, zIn);
      const shown = sec < 15.95 ? priceZoom : price1;
      drawPriceTag(ctx, w, h, tX, tY, tScale, tRot, tagLabel, shown, tagColor, 1, 0, capture, 'price-tag');
    }

    // 4. Heavy stone/brick pillar wipe column drawn ON TOP of seam!
    if ((p1Active || p2Active) && ready(pillarImg)) {
      const px = p1Active ? p1x : p2x;
      const pw_ = (pillarImg.naturalWidth / pillarImg.naturalHeight) * h * 1.18;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.68)';
      ctx.shadowBlur = w * 0.03;
      ctx.drawImage(pillarImg, px - pw_ * 0.5, 0, pw_, h);
      ctx.restore();
      if (capture && px + pw_ * 0.5 > 0 && px - pw_ * 0.5 < w) {
        const lx = clamp(px - pw_ * 0.5, 0, w), rx = clamp(px + pw_ * 0.5, 0, w);
        capture({ id: 'stone-pillar', label: 'Stone Pillar Wipe', x: (lx + rx) * 0.5, y: h * 0.5, width: rx - lx, height: h, visible: true });
      }
    }

    // 5. Act 3 Fiery Gold "ART OF / PERSUASION" (18.90 -> 23.80s; stays gently visible if no finale portrait!)
    const hasFinale = ready(finaleImg);
    if (sec >= 18.90 && (!hasFinale || sec <= 24.00)) {
      const pEnd = hasFinale ? 23.80 : 28.00;
      const titleP = span(sec, 18.90, pEnd);
      drawPersuasionTitle(ctx, w, h, titleP, titleTop, titleMain, titleColor, accentColor, capture);
    }

    // 6. Optional Act 4 Finale Portrait cross-dissolve (22.60 -> 26.00s)
    if (hasFinale && sec >= 22.60) {
      const fp = smooth(span(sec, 22.60, 24.10));
      ctx.save();
      ctx.globalAlpha = fp;
      drawCover(ctx, finaleImg, w, h, mix(1.00, 1.08, span(sec, 22.60, 26.00)), 0, 0);
      ctx.restore();
      if (capture && fp > 0.3) {
        capture({ id: 'finale-portrait', label: 'Finale Portrait', x: w * 0.5, y: h * 0.5, width: w, height: h, visible: true });
      }
    }

    // Subtle film vignette binding all acts cleanly
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.30, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.68);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(8,5,3,0.34)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }

  window.PriceTagPersuasion = { id: 'price-tag-persuasion', duration: DURATION, fields, draw };
})();
