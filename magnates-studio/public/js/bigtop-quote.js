(() => {
  const root = '/assets/bigtop-quote/';
  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const easeOut = t => { const x = clamp(t); return 1 - Math.pow(1 - x, 3); };
  const easeInOut = t => { const x = clamp(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));

  const PRESETS = ['Full Story (Hero → Quote)', 'Hero Big Top Only', 'Quote Frame Only'];

  const DEFAULT_QUOTE = [
    '“I don’t care what the',
    'newspapers say about me…',
    'as long as they spell',
    'my name right.”'
  ].join('\n');

  const stageFields = [
    ['btPreset', 'Scene preset', PRESETS],
    ['btQuote', 'Quote text (newlines split lines)', DEFAULT_QUOTE],
    ['btAuthor', 'Attribution', '— P. T. Barnum'],
    ['btQuoteColor', 'Quote color', '#fff2cf'],
    ['btShowman', 'Replace hero cutout', 'image', null, null, ''],
    ['btTent', 'Replace circus tent', 'image', null, null, ''],
    ['btFlag', 'Replace pennant flag', 'image', null, null, ''],
    ['btSky', 'Replace sunset sky', 'image', null, null, ''],
    ['btDepth', '2.5D parallax depth', 0, 2, 0.05, 1.15],
    ['btWind', 'Flag wind speed', 0, 2, 0.05, 1.0],
    ['btScrim', 'Quote backdrop darkness', 0, 1, 0.02, 0.86],
    ['btDust', 'Floating golden dust', 0, 1.5, 0.05, 1.0],
    ['btPanStart', 'Pan-to-quote start', 0.10, 0.60, 0.01, 0.28]
  ];

  // Deterministic floating golden dust motes
  const DUST = Array.from({ length: 44 }, (_, i) => {
    const h1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    const h2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
    const h3 = Math.sin(i * 419.2 + 91.7) * 43758.5453;
    const r1 = h1 - Math.floor(h1);
    const r2 = h2 - Math.floor(h2);
    const r3 = h3 - Math.floor(h3);
    return {
      x: r1,
      y: r2,
      size: 1.0 + (i % 4) * 0.72,
      speed: 0.06 + r3 * 0.16,
      drift: (r1 - 0.5) * 0.09,
      phase: r2 * Math.PI * 2
    };
  });

  function drawCover(ctx, img, w, h, scale = 1, ox = 0, oy = 0) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = w / h;
    let dw, dh;
    if (ir > cr) { dh = h * scale; dw = dh * ir; }
    else { dw = w * scale; dh = dw / ir; }
    ctx.drawImage(img, (w - dw) * 0.5 + ox, (h - dh) * 0.5 + oy, dw, dh);
  }

  // Draws a pennant flag with a subtle real-time wind ripple across the fabric!
  function drawWavingFlag(ctx, img, poleBaseX, poleBaseY, heightPx, t, wind, phase = 0) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const aspect = img.naturalWidth / img.naturalHeight;
    const drawW = heightPx * aspect;
    const drawH = heightPx;
    const slices = 14;
    // Pole sits near x ~ 16% of flag image width
    const poleFrac = 0.16;
    const baseDrawX = poleBaseX - drawW * poleFrac;
    const baseDrawY = poleBaseY - drawH;
    const sw = img.naturalWidth / slices;
    const dw = drawW / slices;
    ctx.save();
    for (let i = 0; i < slices; i++) {
      const u = i / slices;
      // Pole stays anchored; fabric ripples increasingly toward the tip
      const flex = u > poleFrac ? Math.pow((u - poleFrac) / (1 - poleFrac), 1.35) : 0;
      const waveY = Math.sin(t * Math.PI * 5.2 * wind - u * 4.5 + phase) * drawH * 0.032 * flex * wind;
      const sx = i * sw;
      const dx = baseDrawX + i * dw;
      ctx.drawImage(img, sx, 0, sw + 0.6, img.naturalHeight, dx, baseDrawY + waveY, dw + 0.6, drawH);
    }
    ctx.restore();
  }

  function draw(ctx, w, h, c = {}, time = 0, loadImage) {
    const t = clamp(time);
    const preset = PRESETS.includes(c.btPreset) ? c.btPreset : PRESETS[0];
    const depth = Number(c.btDepth ?? 1.15);
    const wind = Number(c.btWind ?? 1.0);
    const scrimAmt = clamp(Number(c.btScrim ?? 0.86), 0, 1);
    const dustAmt = Number(c.btDust ?? 1.0);
    const panStart = clamp(Number(c.btPanStart ?? 0.28), 0.05, 0.70);
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = c.impactLayers || {};

    const validUrl = (v, fallback) => (typeof v === 'string' && v.trim() && v !== 'photo' && v !== 'image') ? v : fallback;
    const skyImg = loadImage(validUrl(c.btSky, root + 'sunset-sky.webp'));
    const tentImg = loadImage(validUrl(c.btTent, root + 'bigtop-tent.webp'));
    const flagImg = loadImage(validUrl(c.btFlag, root + 'circus-flag.webp'));
    const manImg = loadImage(validUrl(c.btShowman, root + 'barnum-tophat.webp'));

    // Compute story pan factor: 0 = Hero Establishing shot, 1 = Quote Frame composition
    let pan = 0;
    if (preset === 'Hero Big Top Only') pan = 0;
    else if (preset === 'Quote Frame Only') pan = 1;
    else pan = easeInOut(span(t, panStart, Math.min(0.60, panStart + 0.20)));

    ctx.save();
    ctx.fillStyle = '#140903';
    ctx.fillRect(0, 0, w, h);

    // 1. Golden Sunset Clouds Sky (gentle slow zoom + pan parallax)
    const skyEdit = layers['sunset-sky'];
    const skyZoom = mix(1.06, 1.18, smooth(t)) * (skyEdit?.scale || 1);
    const skyOx = mix(w * 0.015, -w * 0.045 * depth, pan) + Math.sin(t * Math.PI * 0.8) * w * 0.008 + (skyEdit?.x || 0) * w;
    const skyOy = mix(h * 0.01, -h * 0.015 * depth, smooth(t)) + (skyEdit?.y || 0) * h;
    drawCover(ctx, skyImg, w, h, skyZoom, skyOx, skyOy);
    if (capture) {
      capture({ id: 'sunset-sky', label: 'Sunset Sky', x: w * 0.5 + skyOx, y: h * 0.5 + skyOy, width: w, height: h, visible: true });
    }

    // Subtle warm sun flare bloom behind center horizon
    const sunX = mix(w * 0.50, w * 0.44, pan);
    const sunY = h * 0.44;
    const sunG = ctx.createRadialGradient(sunX, sunY, w * 0.01, sunX, sunY, w * 0.42);
    sunG.addColorStop(0, 'rgba(255, 232, 160, 0.30)');
    sunG.addColorStop(0.45, 'rgba(245, 148, 36, 0.14)');
    sunG.addColorStop(1, 'rgba(120, 48, 8, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // 2. Red-and-Cream Striped Big Top Tent + Two Waving Pennant Flags
    const tentEdit = layers['bigtop-tent'];
    const tentScale = mix(0.84, 0.72, pan) * (tentEdit?.scale || 1);
    const tentCx = mix(w * 0.255, w * 0.335, pan) + (tentEdit?.x || 0) * w;
    const tentBottomY = mix(h * 1.03, h * 0.99, pan) + (tentEdit?.y || 0) * h;
    const tentRise = preset === 'Hero Big Top Only' || preset === 'Full Story (Hero → Quote)'
      ? mix(h * 0.04, 0, easeOut(span(t, 0.0, 0.22)))
      : 0;
    const tentW = tentImg?.naturalWidth ? h * tentScale * (tentImg.naturalWidth / tentImg.naturalHeight) : h * 0.9;
    const tentH = h * tentScale;
    const tentLeft = tentCx - tentW * 0.5;
    const tentTop = tentBottomY - tentH + tentRise;

    // Draw the two waving pennant flags rising from the tent's flat top crown!
    const flagEdit = layers['flags'];
    const flagH = tentH * 0.36 * (flagEdit?.scale || 1);
    const crownY = tentTop + tentH * 0.075;
    const f1X = tentCx - tentW * 0.095 + (flagEdit?.x || 0) * w;
    const f2X = tentCx + tentW * 0.095 + (flagEdit?.x || 0) * w;
    const flagFade = mix(1.0, 0.85, pan);
    ctx.save();
    ctx.globalAlpha = flagFade;
    drawWavingFlag(ctx, flagImg, f1X, crownY + (flagEdit?.y || 0) * h, flagH * 1.05, t, wind, 0.0);
    drawWavingFlag(ctx, flagImg, f2X, crownY + (flagEdit?.y || 0) * h + tentH * 0.02, flagH * 0.92, t, wind, 1.8);
    ctx.restore();
    if (capture && flagImg?.naturalWidth) {
      capture({ id: 'flags', label: 'Pennant Flags', x: tentCx, y: crownY - flagH * 0.45, width: tentW * 0.42, height: flagH, visible: true, image: flagImg });
    }

    if (tentImg && tentImg.complete && tentImg.naturalWidth) {
      ctx.drawImage(tentImg, tentLeft, tentTop, tentW, tentH);
      if (capture) {
        capture({ id: 'bigtop-tent', label: 'Circus Tent', x: tentCx, y: tentTop + tentH * 0.5, width: tentW, height: tentH, visible: true, image: tentImg });
      }
    }

    // 3. Dark Warm Atmospheric Scrim on the Right (fades in smoothly during pan for crisp quote contrast)
    const scrimAlpha = pan * scrimAmt;
    if (scrimAlpha > 0.005) {
      const sc = ctx.createLinearGradient(w * 0.22, 0, w * 0.94, 0);
      sc.addColorStop(0, 'rgba(18, 8, 3, 0)');
      sc.addColorStop(0.38, `rgba(18, 8, 3, ${(scrimAlpha * 0.58).toFixed(3)})`);
      sc.addColorStop(0.75, `rgba(12, 5, 2, ${(scrimAlpha * 0.88).toFixed(3)})`);
      sc.addColorStop(1, `rgba(8, 3, 1, ${(scrimAlpha * 0.96).toFixed(3)})`);
      ctx.fillStyle = sc;
      ctx.fillRect(0, 0, w, h);
    }

    // 4. P.T. Barnum Hero Cutout (slides smoothly from right hero position -> left quote framing!)
    if (manImg && manImg.complete && manImg.naturalWidth) {
      const manEdit = layers['barnum'];
      const baseH = mix(1.00, 1.07, pan) * mix(0.98, 1.04, smooth(t)) * (manEdit?.scale || 1);
      const mH = h * baseH;
      const mW = mH * (manImg.naturalWidth / manImg.naturalHeight);
      const manCx = mix(w * 0.67, w * 0.235, pan) + (manEdit?.x || 0) * w;
      const manRise = mix(h * 0.04, 0, easeOut(span(t, 0.0, 0.22)));
      const manTop = h - mH + h * 0.02 + manRise + (manEdit?.y || 0) * h;
      const manLeft = manCx - mW * 0.5;
      ctx.save();
      ctx.filter = `brightness(${mix(1.06, 1.02, pan).toFixed(3)}) contrast(1.04)`;
      ctx.drawImage(manImg, manLeft, manTop, mW, mH);
      ctx.restore();
      if (capture) {
        capture({ id: 'barnum', label: 'P.T. Barnum', x: manCx, y: manTop + mH * 0.5, width: mW, height: mH, visible: true, image: manImg });
      }
    }

    // 5. Line-by-Line Blur-to-Sharp Quote Reveal (matches 1:04.0–1:09.8)
    const rawQuote = String(c.btQuote ?? DEFAULT_QUOTE).trim();
    const author = String(c.btAuthor ?? '— P. T. Barnum').trim();
    if (rawQuote && (preset === 'Quote Frame Only' || preset === 'Full Story (Hero → Quote)')) {
      const lines = rawQuote.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      const qBase = preset === 'Quote Frame Only' ? 0.05 : Math.max(panStart + 0.06, 0.34);
      const lineStep = preset === 'Quote Frame Only' ? 0.08 : 0.055;
      const qEdit = layers['quote-text'];
      const qX = w * 0.455 + (qEdit?.x || 0) * w;
      const fontSize = Math.round(h * 0.064 * (qEdit?.scale || 1));
      const lineH = fontSize * 1.42;
      const totalH = (lines.length + (author ? 1 : 0)) * lineH;
      const startY = h * 0.48 - totalH * 0.42 + (qEdit?.y || 0) * h;
      const qColor = c.btQuoteColor || '#fff2cf';

      ctx.save();
      ctx.font = `italic 700 ${fontSize}px "Georgia", "Palatino Linotype", serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      lines.forEach((line, idx) => {
        const lt = preset === 'Quote Frame Only'
          ? smooth(span(t, qBase + idx * lineStep, qBase + idx * lineStep + 0.16))
          : smooth(span(t, qBase + idx * lineStep, qBase + idx * lineStep + 0.12));
        if (lt <= 0.01) return;
        const blurPx = (1 - lt) * 14;
        const extraGap = idx >= 2 ? fontSize * 0.32 : 0;
        const ly = startY + idx * lineH + extraGap;
        ctx.save();
        ctx.globalAlpha = lt;
        ctx.filter = blurPx > 0.4 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
        ctx.shadowColor = 'rgba(255, 190, 90, 0.55)';
        ctx.shadowBlur = Math.round(fontSize * 0.42);
        ctx.fillStyle = qColor;
        ctx.fillText(line, qX, ly);
        ctx.restore();
      });

      if (author) {
        const at = smooth(span(t, qBase + lines.length * lineStep + 0.02, qBase + lines.length * lineStep + 0.16));
        if (at > 0.01) {
          const ay = startY + lines.length * lineH + fontSize * 0.55;
          ctx.save();
          ctx.globalAlpha = at * 0.90;
          ctx.font = `italic 600 ${Math.round(fontSize * 0.62)}px "Georgia", serif`;
          ctx.filter = at < 0.98 ? `blur(${((1 - at) * 8).toFixed(1)}px)` : 'none';
          ctx.shadowColor = 'rgba(255, 185, 80, 0.4)';
          ctx.shadowBlur = 10;
          ctx.fillStyle = qColor;
          ctx.fillText(author, qX + fontSize * 0.1, ay);
          ctx.restore();
        }
      }
      ctx.restore();

      if (capture && pan > 0.4) {
        capture({
          id: 'quote-text',
          label: 'Quote Text',
          x: qX + w * 0.22,
          y: startY + totalH * 0.45,
          width: w * 0.46,
          height: totalH * 1.1,
          visible: true
        });
      }
    }

    // 6. Floating Golden Dust Motes / Sparkles
    if (dustAmt > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < DUST.length; i++) {
        const d = DUST[i];
        const py = (d.y - t * d.speed * 1.4 + 2) % 1;
        const px = (d.x + Math.sin(t * Math.PI * 2 + d.phase) * 0.02 + d.drift * t + 2) % 1;
        const alpha = (0.35 + 0.45 * Math.sin(t * Math.PI * 4 + d.phase)) * Math.min(1.4, dustAmt) * 0.72;
        if (alpha <= 0.02) continue;
        const r = d.size * (h / 540);
        const dg = ctx.createRadialGradient(px * w, py * h, 0, px * w, py * h, r * 2.2);
        dg.addColorStop(0, `rgba(255, 240, 190, ${alpha.toFixed(3)})`);
        dg.addColorStop(1, 'rgba(255, 170, 50, 0)');
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(px * w, py * h, r * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 7. Gentle Warm Cinematic Vignette
    const vig = ctx.createRadialGradient(w * 0.46, h * 0.48, w * 0.26, w * 0.5, h * 0.5, w * 0.76);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(12, 5, 2, 0.46)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();
  }

  window.BigTopQuote = {
    id: 'circus-bigtop-quote',
    duration: 9.5,
    fields: stageFields,
    presets: PRESETS,
    draw
  };
})();
