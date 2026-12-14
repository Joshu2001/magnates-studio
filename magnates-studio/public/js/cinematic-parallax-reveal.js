(() => {
  const scene = 'Cinematic Parallax Reveal';
  const root = '/assets/cinematic-parallax-reveal/';
  const media = {
    workshop: 'Workshop background',
    'inventor-desk': 'Foreground subject (desk)',
    'mountain-background': 'Mountain sky & valley',
    'summit-rocks': 'Foreground summit rocks',
    'summit-man': 'Summit silhouette man',
    cathedral: 'Cathedral layer (optional)',
    'mountain-composite': 'Mountain composite (preview)'
  };

  const mediaSource = (key, c) => c['cpr-' + key] || (root + key + '.webp');
  const matches = id => id === 'cinematic-parallax-reveal';

  const fields = [
    ...Object.entries(media).map(([key, label]) => ['cpr-' + key, 'Replace ' + label, 'image', null, null, '']),
    // Scene 1: Darkness Opening, Workshop Pullback & Subject Rise
    ['cprDarkOpen', 'Darkness open duration', .3, 2.5, .05, 1.15],
    ['cprBgStartZoom', 'Workshop start zoom', 1.0, 2.0, .02, 1.44],
    ['cprBgEndZoom', 'Workshop end zoom', .9, 1.5, .02, 1.04],
    ['cprBgBlur', 'Workshop depth blur', 0, 10, .25, 3.25],
    ['cprFog', 'Workshop warm fog', 0, 1.5, .02, .72],
    ['cprRightShadow', 'Right-side dark fog', 0, 1.5, .02, .92],
    ['cprSubjectStartY', 'Subject start Y', 0, 95, 1, 76],
    ['cprSubjectEndY', 'Subject end Y', -20, 40, 1, 3],
    ['cprSubjectScale', 'Subject scale', .7, 1.6, .02, 1.02],
    ['cprSubjectEntryScale', 'Subject close-up entry scale', 1.0, 3.0, .05, 2.45],
    ['cprSubjectDepth', 'Subject parallax depth', 0, 2, .05, 1.0],
    // Procedural Clocks (Trim Paths + Rotating Hands)
    ['cprClockOn', 'Procedural clocks', ['On', 'Off']],
    ['cprClockColor', 'Clock glow color', '#ff3b14'],
    ['cprClockX', 'Main clock X', 15, 85, 1, 53],
    ['cprClockY', 'Main clock Y', 10, 75, 1, 25],
    ['cprClockSize', 'Main clock radius', 5, 28, .5, 14.5],
    ['cprClockStart', 'Clocks start time', 1.2, 4.5, .05, 2.05],
    ['cprClockSpeed', 'Clock hand speed', .2, 3, .05, 1.15],
    ['cprExtraClocks', 'Depth-blurred edge clocks', 0, 4, 1, 4],
    // Transition & Scene 2: Mountain Parallax
    ['cprTransStart', 'Vertical transition start', 4.2, 6.8, .05, 5.15],
    ['cprMatteColor', 'Transition matte color', '#16120d'],
    ['cprMatteFeather', 'Black matte feathering', 0, 1.5, .05, 1.05],
    ['cprMtnParallax', '2.5D mountain parallax', 0, 2, .05, 1.0],
    ['cprManScale', 'Summit man scale', .7, 1.5, .02, .94],
    ['cprManY', 'Summit man Y offset', -25, 25, 1, -4],
    // Look & Effects
    ['cprBacklight', 'Backlight bloom', 0, 1.5, .02, 1.05],
    ['cprFlareIntensity', 'Anamorphic flare intensity', 0, 1.5, .02, .85],
    ['cprFlareColor', 'Anamorphic flare color', '#38e8ff'],
    ['cprChromatic', 'Chromatic aberration', 0, 1.5, .02, .55],
    ['cprLightLeak', 'End light leak intensity', 0, 1.5, .02, 1.05],
    ['cprLeakColor', 'Flame / light leak color', '#ffdf1a'],
    ['cprLeakGlowColor', 'Flame outer glow color', '#ff8c00'],
    ['cprLeakContrast', 'Light leak contrast', .6, 2.2, .05, 1.35],
    ['cprLightLeakStart', 'Light leak start time', 6.5, 8.6, .05, 7.25],
    ['cprVignette', 'Vignette strength', 0, 1, .02, .62]
  ];

  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => {
    const p = clamp(x);
    return p * p * (3 - 2 * p);
  };
  const mix = (a, b, p) => a + (b - a) * p;

  function drawCover(ctx, img, w, h, scale = 1, dx = 0, dy = 0) {
    if (!img?.naturalWidth) return;
    const fit = Math.max(w / img.naturalWidth, h / img.naturalHeight) * scale;
    const dw = img.naturalWidth * fit;
    const dh = img.naturalHeight * fit;
    ctx.drawImage(img, (w - dw) / 2 + dx, (h - dh) / 2 + dy, dw, dh);
  }

  function drawClock(ctx, cx, cy, r, drawProg, angleNorm, color, blurPx, alphaVal) {
    if (drawProg <= 0.01 || alphaVal <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= clamp(alphaVal);
    if (blurPx > 0.3) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.shadowColor = color;
    ctx.shadowBlur = r * 0.28;

    // Outer ring (Trim Paths clockwise from 12 o'clock)
    ctx.lineWidth = Math.max(2, r * 0.095);
    ctx.beginPath();
    const startA = -Math.PI / 2;
    ctx.arc(cx, cy, r, startA, startA + Math.PI * 2 * ease(drawProg));
    ctx.stroke();

    // Inner faint rim
    ctx.lineWidth = Math.max(1, r * 0.035);
    ctx.globalAlpha *= 0.45;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.86, startA, startA + Math.PI * 2 * ease(drawProg));
    ctx.stroke();

    // Rotating minute & hour hands
    const handProg = clamp((drawProg - 0.25) / 0.75);
    if (handProg > 0.01) {
      ctx.globalAlpha /= 0.45;
      ctx.lineWidth = Math.max(2, r * 0.085);
      const minAng = startA + angleNorm * Math.PI * 2 * 1.65;
      const hrAng = startA + angleNorm * Math.PI * 0.6 + 0.85;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(minAng) * r * 0.64 * handProg, cy + Math.sin(minAng) * r * 0.64 * handProg);
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(hrAng) * r * 0.44 * handProg, cy + Math.sin(hrAng) * r * 0.44 * handProg);
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw(ctx, w, h, c, progress, loadImage) {
    const t = clamp(progress) * 9.0; // 9.0s scene: ORIG 28.50s .. 37.50s
    const phase = (a, b) => ease((t - a) / Math.max(0.01, b - a));
    const images = Object.fromEntries(Object.keys(media).map(k => [k, loadImage(mediaSource(k, c))]));

    ctx.fillStyle = '#040404';
    ctx.fillRect(0, 0, w, h);

    const transStart = c.cprTransStart ?? 5.15;
    const transProg = phase(transStart, transStart + 0.85);
    const scene1PanY = h * 0.42 * transProg;
    const scene2PanY = -h * 1.05 * (1 - phase(transStart + 0.85, transStart + 1.35));

    // =========================================================
    // SCENE 1: Workshop Pullback + Subject Rise + Clocks (0s..6.0s)
    // =========================================================
    if (transProg < 0.995) {
      ctx.save();
      ctx.translate(0, scene1PanY);

      const openDur = c.cprDarkOpen ?? 1.15;
      const reveal = phase(0.08, 0.08 + openDur);
      const pullProg = phase(0.15, transStart + 0.15);
      const bgZoom = mix(c.cprBgStartZoom ?? 1.44, c.cprBgEndZoom ?? 1.04, pullProg);
      const bgDx = mix(-w * 0.04, w * 0.01, pullProg);
      const bgDy = mix(h * 0.02, 0, pullProg);

      // 1. Background workshop (shallow DOF blur + warm dusty amber grade, oversized slightly so pan never clips top)
      const bgBlur = (c.cprBgBlur ?? 3.25) * (h / 720);
      ctx.save();
      ctx.globalAlpha = reveal;
      ctx.filter = `blur(${bgBlur.toFixed(2)}px) brightness(90%) contrast(104%) saturate(92%)`;
      drawCover(ctx, images.workshop, w, h, Math.max(bgZoom, 1.0 + 0.25 * transProg), bgDx, bgDy - scene1PanY * 0.35);
      ctx.restore();

      // Warm dusty golden-amber atmospheric fog in upper-left/center workshop window
      const fogAmt = (c.cprFog ?? 0.72) * reveal;
      if (fogAmt > 0.01) {
        const fogGrad = ctx.createRadialGradient(w * 0.44, h * 0.28, 0, w * 0.44, h * 0.28, w * 0.56);
        fogGrad.addColorStop(0, `rgba(255, 205, 138, ${(0.34 * fogAmt).toFixed(3)})`);
        fogGrad.addColorStop(0.45, `rgba(185, 135, 82, ${(0.22 * fogAmt).toFixed(3)})`);
        fogGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fogGrad;
        ctx.fillRect(0, 0, w, h);
      }

      // 2. Procedural Clocks (drawn behind foreground subject so subject naturally occludes lower-left arc)
      if ((c.cprClockOn || 'On') === 'On') {
        const cStart = c.cprClockStart ?? 2.05;
        const cColor = c.cprClockColor || '#ff3b14';
        const cSpd = c.cprClockSpeed ?? 1.15;
        const mainP = clamp((t - cStart) / 0.72);
        const angleT = Math.max(0, t - cStart) * 0.28 * cSpd;
        const driftX = mix(w * 0.015, 0, pullProg);
        drawClock(
          ctx,
          w * ((c.cprClockX ?? 53) / 100) + driftX,
          h * ((c.cprClockY ?? 25) / 100),
          h * ((c.cprClockSize ?? 14.5) / 100),
          mainP,
          angleT,
          cColor,
          0.6,
          reveal * (1 - transProg * 0.4)
        );

        const extraCount = Math.round(c.cprExtraClocks ?? 4);
        const extras = [
          [0.90, 0.94, 0.21, cStart + 0.85, 3.2],
          [0.04, 0.96, 0.09, cStart + 1.15, 1.8],
          [0.12, 0.03, 0.13, cStart + 1.00, 2.4],
          [0.97, 0.43, 0.08, cStart + 1.35, 2.0]
        ];
        for (let i = 0; i < Math.min(extraCount, extras.length); i++) {
          const [ex, ey, er, es, eblur] = extras[i];
          const ep = clamp((t - es) / 0.65);
          drawClock(ctx, w * ex, h * ey, h * er, ep, angleT * (1.1 + i * 0.15), cColor, eblur, reveal * 0.85);
        }
      }

      // 3. Foreground Inventor at Desk (enters close-up head-only at bottom-left, then settles & exits downward before 5.5s!)
      const subRise = phase(0.85, 2.30);
      const subDepth = c.cprSubjectDepth ?? 1.0;
      const entryScale = c.cprSubjectEntryScale ?? 2.45;
      const subScale = (c.cprSubjectScale ?? 1.02) * mix(entryScale, 1.00, subRise);
      const subExit = h * 0.95 * phase(transStart, transStart + 0.42);
      const subY = h * mix((c.cprSubjectStartY ?? 76) / 100, (c.cprSubjectEndY ?? 3) / 100, subRise)
        + h * 0.03 * (1 - pullProg) * subDepth + subExit;
      const subX = mix(-w * 0.12, 0, subRise);
      ctx.save();
      ctx.globalAlpha = phase(0.72, 1.06) * (1 - phase(transStart + 0.10, transStart + 0.42));
      ctx.filter = 'brightness(88%) contrast(106%)';
      drawCover(ctx, images['inventor-desk'], w, h, subScale, subX, subY);
      ctx.restore();

      // Right-side dark fog / shadow curtain (strong at t=0.5s..2.5s, easing slightly as clocks & desk settle)
      const rightDark = (c.cprRightShadow ?? 0.92) * mix(1.0, 0.68, phase(1.5, 4.0));
      if (rightDark > 0.01) {
        const rGrad = ctx.createLinearGradient(w * 0.56, 0, w, 0);
        rGrad.addColorStop(0, 'rgba(6,5,4,0)');
        rGrad.addColorStop(0.55, `rgba(6,5,4,${(0.58 * rightDark).toFixed(3)})`);
        rGrad.addColorStop(1, `rgba(4,3,3,${(0.95 * rightDark).toFixed(3)})`);
        ctx.fillStyle = rGrad;
        ctx.fillRect(w * 0.56, 0, w * 0.44, h);
      }

      ctx.restore();
    }

    // =========================================================
    // SMOOTH FEATHERED FOGGY MATTE TRANSITION (t = 5.15s..6.25s)
    // =========================================================
    const matteColor = c.cprMatteColor || '#16120d';
    const mR = parseInt(matteColor.slice(1, 3), 16) || 22;
    const mG = parseInt(matteColor.slice(3, 5), 16) || 18;
    const mB = parseInt(matteColor.slice(5, 7), 16) || 13;
    const matteIn = phase(transStart, transStart + 0.72);
    const matteOut = 1 - phase(transStart + 0.92, transStart + 1.30);
    const mattePeak = matteIn * matteOut;
    const feather = c.cprMatteFeather ?? 1.05;
    if (mattePeak > 0.01) {
      ctx.save();
      // Smooth foggy feathered gradient from top down (no hard horizontal edge!)
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      const topOp = clamp(mattePeak * 1.15);
      const midOp = clamp(mattePeak * (0.45 + 0.55 * matteIn) * feather);
      const botOp = clamp(mattePeak * matteIn * 0.92);
      grad.addColorStop(0, `rgba(${mR},${mG},${mB},${topOp.toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(${mR},${mG},${mB},${midOp.toFixed(3)})`);
      grad.addColorStop(1, `rgba(${mR},${mG},${mB},${botOp.toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // =========================================================
    // SCENE 2: Man Standing on Mountain (2.5D Parallax + Golden Backlight + Flare)
    // =========================================================
    if (t >= transStart + 0.95) {
      ctx.save();
      ctx.translate(0, scene2PanY);
      const mProg = phase(transStart + 0.95, 8.20);
      const mPar = c.cprMtnParallax ?? 1.0;

      // 1. Mountain Sky & Valley Background (warm golden atmospheric grade)
      ctx.save();
      ctx.filter = 'sepia(36%) saturate(118%) brightness(112%)';
      drawCover(ctx, images['mountain-background'], w, h, mix(1.00, 1.08 + 0.04 * mPar, mProg), 0, mix(-h * 0.02, h * 0.02, mProg));
      ctx.restore();

      // 2. Strong Warm Golden Backlighting Sun Bloom behind silhouette man
      const backAmt = c.cprBacklight ?? 1.05;
      if (backAmt > 0.01) {
        const sun = ctx.createRadialGradient(w * 0.5, h * 0.34, 0, w * 0.5, h * 0.34, w * 0.62);
        sun.addColorStop(0, `rgba(255, 250, 230, ${clamp(0.78 * backAmt).toFixed(3)})`);
        sun.addColorStop(0.28, `rgba(255, 228, 175, ${clamp(0.52 * backAmt).toFixed(3)})`);
        sun.addColorStop(0.68, `rgba(218, 172, 112, ${clamp(0.24 * backAmt).toFixed(3)})`);
        sun.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, w, h);
      }

      // 3. Foreground Rocks + Silhouette Man with subtle Chromatic Aberration
      const rockScale = mix(1.03, 1.18 + 0.08 * mPar, mProg);
      const rockDy = mix(h * 0.02, h * 0.06, mProg);
      const manScale = (c.cprManScale ?? 0.94) * mix(1.00, 1.22 + 0.08 * mPar, mProg);
      const manDy = h * ((c.cprManY ?? -4) / 100) + mix(h * 0.01, h * 0.045, mProg);

      const chrom = (c.cprChromatic ?? 0.55) * phase(transStart + 1.05, 7.6);
      if (chrom > 0.04) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.22 * chrom;
        drawCover(ctx, images['summit-rocks'], w, h, rockScale, -w * 0.003 * chrom, rockDy);
        drawCover(ctx, images['summit-man'], w, h, manScale, w * 0.003 * chrom, manDy);
        ctx.restore();
      }
      ctx.save();
      ctx.filter = 'sepia(24%) brightness(92%) contrast(112%)';
      drawCover(ctx, images['summit-rocks'], w, h, rockScale, 0, rockDy);
      ctx.restore();
      drawCover(ctx, images['summit-man'], w, h, manScale, 0, manDy);

      // 4. Anamorphic Lens Flare streaks across silhouette man
      const flareAmt = (c.cprFlareIntensity ?? 0.85) * phase(transStart + 0.75, transStart + 1.15);
      if (flareAmt > 0.01) {
        const fCol = c.cprFlareColor || '#38e8ff';
        for (const [fy, fw, fop] of [[0.79, 0.54, 0.95], [0.62, 0.42, 0.55], [0.36, 0.36, 0.65]]) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = flareAmt * fop;
          const beam = ctx.createLinearGradient(w * (0.5 - fw / 2), 0, w * (0.5 + fw / 2), 0);
          beam.addColorStop(0, fCol + '00');
          beam.addColorStop(0.32, fCol + 'aa');
          beam.addColorStop(0.5, '#e8fff8');
          beam.addColorStop(0.68, fCol + 'aa');
          beam.addColorStop(1, fCol + '00');
          ctx.fillStyle = beam;
          ctx.fillRect(w * (0.5 - fw / 2), h * fy - h * 0.007, w * fw, h * 0.014);

          const orb = ctx.createRadialGradient(w * 0.5, h * fy, 0, w * 0.5, h * fy, w * fw * 0.38);
          orb.addColorStop(0, fCol + '88');
          orb.addColorStop(1, fCol + '00');
          ctx.fillStyle = orb;
          ctx.fillRect(w * (0.5 - fw * 0.4), h * fy - h * 0.04, w * fw * 0.8, h * 0.08);
          ctx.restore();
        }
      }

      ctx.restore();
    }

    // =========================================================
    // OPENING DARKNESS & END LIGHT LEAK / FLASH (7.65s..9.00s)
    // =========================================================
    const startBlack = 1 - phase(0.05, 0.85);
    if (startBlack > 0.01) {
      ctx.fillStyle = `rgba(3,3,3,${startBlack.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    const vig = c.cprVignette ?? 0.62;
    if (vig > 0.01) {
      const vg = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.25, w * 0.5, h * 0.5, w * 0.65);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, `rgba(0,0,0,${(vig * 0.85).toFixed(3)})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
    }

    const leakStart = c.cprLightLeakStart ?? 7.25;
    const leakAmt = (c.cprLightLeak ?? 1.05) * phase(leakStart, leakStart + 0.45);
    if (leakAmt > 0.01) {
      const fCol = c.cprLeakColor || '#ffdf1a';
      const gCol = c.cprLeakGlowColor || '#ff8c00';
      const fCon = c.cprLeakContrast ?? 1.35;
      const parseHex = hex => [parseInt(hex.slice(1,3),16)||255, parseInt(hex.slice(3,5),16)||220, parseInt(hex.slice(5,7),16)||26];
      const [fr, fg, fb] = parseHex(fCol);
      const [gr, gg, gb] = parseHex(gCol);

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const multi = phase(leakStart, leakStart + 0.40) * (1 - phase(leakStart + 0.45, leakStart + 0.85));
      if (multi > 0.01) {
        const lg = ctx.createLinearGradient(0, 0, w, h);
        lg.addColorStop(0, `rgba(255, 130, 175, ${(0.55 * multi).toFixed(3)})`);
        lg.addColorStop(0.5, `rgba(255, 235, 195, ${(0.75 * multi).toFixed(3)})`);
        lg.addColorStop(1, `rgba(125, 225, 255, ${(0.55 * multi).toFixed(3)})`);
        ctx.fillStyle = lg;
        ctx.fillRect(0, 0, w, h);
      }
      const flashPeak = phase(leakStart + 0.35, leakStart + 0.72);
      const goldWash = phase(leakStart + 0.85, 9.0);
      if (flashPeak > 0.01) {
        const r = Math.round(mix(255, fr, goldWash));
        const g = Math.round(mix(252, fg, goldWash));
        const b = Math.round(mix(242, fb, goldWash));
        ctx.fillStyle = `rgba(${r},${g},${b},${clamp(flashPeak * leakAmt).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
      // Vivid golden-orange flame aura around center at 8.5s..9.0s
      if (goldWash > 0.02) {
        ctx.globalCompositeOperation = 'lighter';
        const aura = ctx.createRadialGradient(w * 0.5, h * 0.48, h * 0.05, w * 0.5, h * 0.48, w * 0.65);
        aura.addColorStop(0, `rgba(255, 255, 190, ${clamp(0.65 * goldWash * fCon).toFixed(3)})`);
        aura.addColorStop(0.45, `rgba(${fr}, ${fg}, ${fb}, ${clamp(0.48 * goldWash * fCon).toFixed(3)})`);
        aura.addColorStop(1, `rgba(${gr}, ${gg}, ${gb}, ${clamp(0.42 * goldWash * fCon).toFixed(3)})`);
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();
    }
  }

  function hitTest(c, progress, nx, ny) {
    const t = clamp(progress) * 9.0;
    const transStart = c.cprTransStart ?? 5.25;
    if (t < transStart) {
      const cx = (c.cprClockX ?? 54) / 100;
      const cy = (c.cprClockY ?? 26) / 100;
      if (Math.hypot(nx - cx, ny - cy) < 0.16) return { kind: 'clock' };
      return { kind: 'subject' };
    }
    return { kind: 'mountain' };
  }

  window.CinematicParallaxReveal = { scene, fields, draw, hitTest, media, mediaSource, matches };
})();
