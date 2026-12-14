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
    'mountain-composite': 'Mountain composite (preview)',
    fire: 'Explosion fire texture'
  };

  const mediaSource = (key, c) => c['cpr-' + key]
    || (key === 'fire' ? '/assets/final-chapter/fire.png' : root + key + '.webp');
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
    ['cprSubjectStartY', 'Subject start Y', 0, 120, 1, 104],
    ['cprSubjectEndY', 'Subject end Y', -20, 40, 1, 3],
    ['cprSubjectScale', 'Subject scale', .7, 1.6, .02, 1.02],
    ['cprSubjectEntryScale', 'Subject close-up entry scale', 1.0, 4.0, .05, 3.10],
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
    ['cprMtnBrightness', 'Mountain brightness', .7, 2.0, .02, 1.38],
    ['cprManScale', 'Summit man scale', .7, 1.5, .02, .94],
    ['cprManY', 'Summit man Y offset', -25, 25, 1, -4],
    // Look & Effects
    ['cprBacklight', 'Backlight bloom', 0, 1.5, .02, 1.15],
    ['cprFlareIntensity', 'Anamorphic flare intensity', 0, 1.5, .02, .95],
    ['cprFlareColor', 'Anamorphic flare color', '#38e8ff'],
    ['cprChromatic', 'Chromatic aberration', 0, 1.5, .02, .55],
    ['cprLightLeak', 'Explosion intensity', 0, 1.5, .02, 1.10],
    ['cprExplosionDir', 'Explosion direction', ['Inward Merge', 'Outward Burst', 'Upward Rise']],
    ['cprLeakColor', 'Explosion fire color', '#ffdf1a'],
    ['cprLeakGlowColor', 'Explosion outer glow', '#ff8c00'],
    ['cprLeakContrast', 'Explosion contrast', .6, 2.2, .05, 1.40],
    ['cprLightLeakStart', 'Explosion start time', 6.5, 8.6, .05, 7.35],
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

      // Right-side dark fog / shadow curtain drawn BEFORE clocks so glowing orange clocks shine on top!
      const rightDark = (c.cprRightShadow ?? 0.92) * mix(1.0, 0.68, phase(1.5, 4.0));
      if (rightDark > 0.01) {
        const rGrad = ctx.createLinearGradient(w * 0.56, 0, w, 0);
        rGrad.addColorStop(0, 'rgba(6,5,4,0)');
        rGrad.addColorStop(0.55, `rgba(6,5,4,${(0.58 * rightDark).toFixed(3)})`);
        rGrad.addColorStop(1, `rgba(4,3,3,${(0.95 * rightDark).toFixed(3)})`);
        ctx.fillStyle = rGrad;
        ctx.fillRect(w * 0.56, 0, w * 0.44, h);
      }

      // 2. Procedural Clocks (drawn behind foreground subject, over dark fog, so edge clocks shine clearly!)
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
          [0.92, 0.94, 0.20, cStart + 0.55, 2.8],
          [0.04, 0.96, 0.09, cStart + 0.75, 1.8],
          [0.12, 0.03, 0.13, cStart + 0.70, 2.2],
          [0.95, 0.44, 0.13, cStart + 0.50, 2.0]
        ];
        for (let i = 0; i < Math.min(extraCount, extras.length); i++) {
          const [ex, ey, er, es, eblur] = extras[i];
          const ep = clamp((t - es) / 0.65);
          drawClock(ctx, w * ex, h * ey, h * er, ep, angleT * (1.1 + i * 0.15), cColor, eblur, reveal * 0.92);
        }
      }

      // 3. Foreground Inventor at Desk (enters tightly zoomed on head-only at bottom-left, then settles & exits before 5.5s!)
      const subRise = phase(0.88, 2.15);
      const subDepth = c.cprSubjectDepth ?? 1.0;
      const entryScale = c.cprSubjectEntryScale ?? 3.10;
      const subScale = (c.cprSubjectScale ?? 1.02) * mix(entryScale, 1.00, subRise);
      const subExit = h * 0.95 * phase(transStart, transStart + 0.42);
      const subY = h * mix((c.cprSubjectStartY ?? 104) / 100, (c.cprSubjectEndY ?? 3) / 100, subRise)
        + h * 0.03 * (1 - pullProg) * subDepth + subExit;
      const subX = mix(-w * 0.16, 0, subRise);
      ctx.save();
      ctx.globalAlpha = phase(0.75, 1.05) * (1 - phase(transStart + 0.10, transStart + 0.42));
      ctx.filter = 'brightness(88%) contrast(106%)';
      drawCover(ctx, images['inventor-desk'], w, h, subScale, subX, subY);
      ctx.restore();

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

      // 1. Mountain Sky & Valley Background (warm golden atmospheric grade with controllable brightness)
      const mBri = Math.round((c.cprMtnBrightness ?? 1.38) * 100);
      ctx.save();
      ctx.filter = `sepia(34%) saturate(112%) brightness(${mBri}%) contrast(106%)`;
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

      // 4. Anamorphic Lens Flare + Green/Cyan Spine "U" Flare on Silhouette Man
      const flareAmt = (c.cprFlareIntensity ?? 0.95) * phase(transStart + 0.70, transStart + 1.10);
      if (flareAmt > 0.01) {
        const fCol = c.cprFlareColor || '#38e8ff';
        for (const [fy, fw, fop, col] of [
          [0.79, 0.56, 0.98, fCol],
          [0.62, 0.30, 0.65, fCol],
          [0.52, 0.16, 0.72, '#34ff8a'],
          [0.44, 0.14, 0.62, '#34ff8a'],
          [0.36, 0.34, 0.78, fCol]
        ]) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = flareAmt * fop;
          const beam = ctx.createLinearGradient(w * (0.5 - fw / 2), 0, w * (0.5 + fw / 2), 0);
          beam.addColorStop(0, col + '00');
          beam.addColorStop(0.32, col + 'bb');
          beam.addColorStop(0.5, '#f0fff8');
          beam.addColorStop(0.68, col + 'bb');
          beam.addColorStop(1, col + '00');
          ctx.fillStyle = beam;
          ctx.fillRect(w * (0.5 - fw / 2), h * fy - h * 0.008, w * fw, h * 0.016);

          const orb = ctx.createRadialGradient(w * 0.5, h * fy, 0, w * 0.5, h * fy, w * fw * 0.38);
          orb.addColorStop(0, col + '99');
          orb.addColorStop(1, col + '00');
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

    // =========================================================
    // DUAL-SIDE CONVERGING FIRE EXPLOSION (t = 7.45s..9.00s)
    // =========================================================
    const leakStart = c.cprLightLeakStart ?? 7.35;
    const leakAmt = (c.cprLightLeak ?? 1.10) * phase(leakStart, leakStart + 0.30);
    if (leakAmt > 0.01) {
      const fCol = c.cprLeakColor || '#ffdf1a';
      const gCol = c.cprLeakGlowColor || '#ff8c00';
      const fCon = c.cprLeakContrast ?? 1.40;
      const dirMode = c.cprExplosionDir || 'Inward Merge';
      const parseHex = hex => [parseInt(hex.slice(1,3),16)||255, parseInt(hex.slice(3,5),16)||220, parseInt(hex.slice(5,7),16)||26];
      const [fr, fg, fb] = parseHex(fCol);
      const [gr, gg, gb] = parseHex(gCol);

      const mergeProg = phase(leakStart, leakStart + 0.65);
      const flashPeak = phase(leakStart + 0.38, leakStart + 0.65) * (1 - phase(leakStart + 0.85, 9.0));
      const billowProg = phase(leakStart + 0.72, 9.0);

      const paintPlume = (cx, cy, scaleX, scaleY, angleRad, alphaVal) => {
        if (alphaVal <= 0.01) return;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = clamp(alphaVal);
        ctx.translate(cx, cy);
        ctx.rotate(angleRad);
        ctx.scale(scaleX, scaleY);
        if (images.fire?.naturalWidth) {
          ctx.filter = `contrast(${Math.round(fCon * 100)}%) saturate(135%) brightness(125%)`;
          ctx.drawImage(images.fire, -w * 0.35, -h * 0.45, w * 0.70, h * 0.90);
          ctx.filter = 'none';
        }
        const grad = ctx.createRadialGradient(0, 0, h * 0.02, 0, 0, w * 0.34);
        grad.addColorStop(0, `rgba(255, 255, 225, 0.95)`);
        grad.addColorStop(0.32, `rgba(${fr}, ${fg}, ${fb}, 0.85)`);
        grad.addColorStop(0.68, `rgba(${gr}, ${gg}, ${gb}, 0.55)`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(-w * 0.38, -h * 0.45, w * 0.76, h * 0.90);
        ctx.restore();
      };

      const offsetNorm = dirMode === 'Outward Burst'
        ? mix(0.05, 0.44, mergeProg)
        : dirMode === 'Upward Rise'
          ? 0.22
          : mix(0.46, 0.08, mergeProg);
      const riseY = dirMode === 'Upward Rise' ? mix(0.85, 0.28, mergeProg) : mix(0.62, 0.46, billowProg);

      const pScale = mix(0.85, 1.45, mergeProg) * mix(1.0, 1.25, billowProg);
      paintPlume(w * (0.5 - offsetNorm), h * riseY, pScale, pScale, -0.35 * (1 - mergeProg), leakAmt * 0.92);
      paintPlume(w * (0.5 + offsetNorm), h * riseY, -pScale, pScale, 0.35 * (1 - mergeProg), leakAmt * 0.92);

      const multi = phase(leakStart, leakStart + 0.30) * (1 - phase(leakStart + 0.35, leakStart + 0.62));
      if (multi > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const lg = ctx.createLinearGradient(0, 0, w, h);
        lg.addColorStop(0, `rgba(255, 120, 165, ${(0.55 * multi).toFixed(3)})`);
        lg.addColorStop(0.5, `rgba(255, 238, 195, ${(0.72 * multi).toFixed(3)})`);
        lg.addColorStop(1, `rgba(95, 235, 195, ${(0.55 * multi).toFixed(3)})`);
        ctx.fillStyle = lg;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      if (flashPeak > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = `rgba(255, 253, 244, ${clamp(flashPeak * 1.15 * leakAmt).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      if (billowProg > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const fireWash = ctx.createRadialGradient(w * 0.5, h * 0.48, h * 0.04, w * 0.5, h * 0.48, w * 0.68);
        fireWash.addColorStop(0, `rgba(255, 255, 200, ${clamp(0.82 * billowProg * leakAmt).toFixed(3)})`);
        fireWash.addColorStop(0.45, `rgba(${fr}, ${fg}, ${fb}, ${clamp(0.76 * billowProg * fCon).toFixed(3)})`);
        fireWash.addColorStop(1, `rgba(${gr}, ${gg}, ${gb}, ${clamp(0.68 * billowProg * fCon).toFixed(3)})`);
        ctx.fillStyle = fireWash;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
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
