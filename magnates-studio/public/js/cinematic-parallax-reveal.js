(() => {
  const scene = 'Cinematic Parallax Reveal';
  const root = '/assets/cinematic-parallax-reveal/';
  const media = {
    workshop: 'Workshop background',
    'inventor-desk': 'Foreground subject (desk)',
    'mountain-background': 'Mountain sky & valley',
    'summit-rocks': 'Foreground summit rocks',
    'summit-man': 'Summit silhouette man',
    fire: 'Explosion fireball texture',
    clouds: 'Transition cloud texture',
    cathedral: 'Cathedral layer (optional)',
    'mountain-composite': 'Mountain composite (preview)'
  };

  const mediaSource = (key, c) => c['cpr-' + key] || (
    key === 'fire' ? '/assets/fire-explosion.jpg'
    : key === 'clouds' ? '/assets/sky-drop/cloud-layer-front.webp'
    : root + key + '.webp'
  );
  const matches = id => id === 'cinematic-parallax-reveal';

  const fields = [
    ...Object.entries(media).map(([key, label]) => ['cpr-' + key, 'Replace ' + label, 'image', null, null, '']),
    // Camera Movement Preset (with visual preview in Inspector)
    ['cprCameraMotion', 'Camera movement', [
      'Pullback + Subject Rise',
      'Direct Optical Push-In',
      'Zoom Punch + Settle',
      'Cinematic Lateral Drift',
      'Vertical Crane Reveal',
      'Static Framed'
    ]],
    ['cprMotionSpeed', 'Camera motion speed', .4, 2.2, .05, 1.0],
    // Scene 1: Darkness Opening, Workshop & Subject
    ['cprDarkOpen', 'Darkness open duration', .3, 2.5, .05, 1.15],
    ['cprDarkColor', 'Darkness & shadow color', '#070505'],
    ['cprDarkIntensity', 'Darkness intensity', 0, 1.5, .02, 1.0],
    ['cprSceneContrast', 'Scene contrast', .7, 1.6, .02, 1.06],
    ['cprBgStartZoom', 'Workshop start zoom', 1.0, 2.0, .02, 1.44],
    ['cprBgEndZoom', 'Workshop end zoom', .9, 1.5, .02, 1.04],
    ['cprBgBlur', 'Workshop depth blur', 0, 10, .25, 3.25],
    ['cprFogColor', 'Workshop fog color', '#d89e5c'],
    ['cprFog', 'Workshop fog intensity', 0, 1.5, .02, .72],
    ['cprRightShadow', 'Right-side shadow fog', 0, 1.5, .02, .92],
    ['cprSubjectStartY', 'Subject start Y', -20, 120, 1, 96],
    ['cprSubjectEndY', 'Subject end Y', -20, 40, 1, 4],
    ['cprSubjectScale', 'Subject scale', .6, 1.6, .02, .78],
    ['cprSubjectEntryScale', 'Subject close-up entry scale', 1.0, 4.0, .05, 1.90],
    ['cprSubjectDepth', 'Subject parallax depth', 0, 2, .05, 1.0],
    // Scene Overlay Graphics (generalized from Procedural Clocks)
    ['cprClockOn', 'Overlay graphic style', ['Chronometer Rings', 'Astrolabe Compass', 'Pulse Radials', 'Off']],
    ['cprClockColor', 'Overlay glow color', '#ff3b14'],
    ['cprClockX', 'Main overlay X', 15, 85, 1, 50],
    ['cprClockY', 'Main overlay Y', 10, 75, 1, 22.5],
    ['cprClockSize', 'Main overlay radius', 5, 28, .5, 19.0],
    ['cprClockStart', 'Overlay start time', 1.2, 4.5, .05, 2.25],
    ['cprClockSpeed', 'Overlay animation speed', .2, 3, .05, 1.15],
    ['cprExtraClocks', 'Depth-blurred edge overlays', 0, 6, 1, 6],
    // Transition Layer & Scene 2: Mountain Parallax
    ['cprTransStyle', 'Transition layer style', ['Soft Volumetric Fog', 'Billowing Clouds', 'Atmospheric Smoke', 'Cinema Wipe']],
    ['cprTransStart', 'Transition start time', 4.2, 6.8, .05, 5.15],
    ['cprMatteColor', 'Transition fog color', '#16120d'],
    ['cprMatteIntensity', 'Transition fog density', .2, 1.5, .02, 1.0],
    ['cprMatteContrast', 'Transition contrast', .6, 1.8, .02, 1.08],
    ['cprMatteFeather', 'Transition softness', .2, 1.8, .05, 1.25],
    ['cprMtnParallax', '2.5D mountain parallax', 0, 2, .05, 1.0],
    ['cprMtnBrightness', 'Mountain brightness', .7, 2.0, .02, 1.38],
    ['cprManScale', 'Summit man scale', .7, 1.5, .02, .86],
    ['cprManY', 'Summit man Y offset', -25, 25, 1, -1],
    // Optical Flares & Real Fire Explosion
    ['cprBacklight', 'Backlight sun bloom', 0, 1.5, .02, 1.15],
    ['cprFlareIntensity', 'Optical flare intensity', 0, 1.5, .02, .88],
    ['cprFlareColor', 'Anamorphic streak color', '#38e8ff'],
    ['cprFlareGhostColor', 'Lens ghost U-tint', '#36eb96'],
    ['cprChromatic', 'Chromatic aberration', 0, 1.5, .02, .45],
    ['cprLightLeak', 'Fire explosion intensity', 0, 1.5, .02, 1.12],
    ['cprExplosionDir', 'Explosion direction', ['Inward Merge', 'Outward Burst', 'Upward Rise']],
    ['cprLeakColor', 'Explosion core color', '#ffdf1a'],
    ['cprLeakGlowColor', 'Explosion flame color', '#ff7b00'],
    ['cprLeakContrast', 'Explosion contrast', .6, 2.2, .05, 1.38],
    ['cprLightLeakStart', 'Explosion start time', 6.5, 8.6, .05, 7.38],
    ['cprVignette', 'Vignette strength', 0, 1, .02, .60]
  ];

  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => {
    const p = clamp(x);
    return p * p * (3 - 2 * p);
  };
  const mix = (a, b, p) => a + (b - a) * p;
  const parseHex = (hex, fb = [22, 18, 13]) => {
    if (typeof hex !== 'string' || !hex.startsWith('#') || hex.length < 7) return fb;
    return [
      parseInt(hex.slice(1, 3), 16) || fb[0],
      parseInt(hex.slice(3, 5), 16) || fb[1],
      parseInt(hex.slice(5, 7), 16) || fb[2]
    ];
  };

  // Cache radially-feathered fire sprite so rotated fireballs never show a rectangular image border!
  const featheredCache = new WeakMap();
  function getFeatheredFire(img, rTint, gTint, bTint) {
    if (!img?.complete || !img.naturalWidth) return null;
    const key = `${rTint},${gTint},${bTint}`;
    const cached = featheredCache.get(img);
    if (cached?.key === key) return cached.canvas;

    const cw = 640, ch = 360;
    const cv = document.createElement('canvas');
    cv.width = cw; cv.height = ch;
    const g = cv.getContext('2d');
    g.drawImage(img, 0, 0, cw, ch);

    // Multiply by smooth elliptical radial mask so edges fade to pure black/transparent well inside bounds
    g.globalCompositeOperation = 'destination-in';
    const mask = g.createRadialGradient(cw * 0.5, ch * 0.5, ch * 0.08, cw * 0.5, ch * 0.5, cw * 0.46);
    mask.addColorStop(0, 'rgba(255,255,255,1)');
    mask.addColorStop(0.62, 'rgba(255,255,255,0.88)');
    mask.addColorStop(0.88, 'rgba(255,255,255,0.22)');
    mask.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = mask;
    g.fillRect(0, 0, cw, ch);

    // Color-grade toward user's chosen flame color
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = `rgba(${rTint}, ${gTint}, ${bTint}, 0.34)`;
    g.fillRect(0, 0, cw, ch);

    featheredCache.set(img, { key, canvas: cv });
    return cv;
  }

  function drawCover(ctx, img, w, h, scale = 1, dx = 0, dy = 0) {
    if (!img?.naturalWidth) return;
    // Automatically boost scale if dx/dy would expose a hard image edge inside [0..w, 0..h]
    const minW = w + Math.abs(dx) * 2.05;
    const minH = h + Math.abs(dy) * 2.05;
    const fit = Math.max(w / img.naturalWidth, h / img.naturalHeight) * scale;
    const safeFit = Math.max(fit, minW / img.naturalWidth, minH / img.naturalHeight);
    const dw = img.naturalWidth * safeFit;
    const dh = img.naturalHeight * safeFit;
    ctx.drawImage(img, (w - dw) / 2 + dx, (h - dh) / 2 + dy, dw, dh);
  }

  function drawOverlayGraphic(ctx, style, cx, cy, r, drawProg, angleNorm, color, blurPx, alphaVal) {
    if (drawProg <= 0.01 || alphaVal <= 0.01 || style === 'Off') return;
    const mode = style === 'On' ? 'Chronometer Rings' : style;
    ctx.save();
    ctx.globalAlpha *= clamp(alphaVal);
    if (blurPx > 0.3) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.shadowColor = color;
    ctx.shadowBlur = r * 0.28;

    const startA = -Math.PI / 2;
    const sweep = Math.PI * 2 * ease(drawProg);

    if (mode === 'Pulse Radials') {
      for (let k = 0; k < 3; k++) {
        const pulse = ((angleNorm * 0.6 + k / 3) % 1);
        ctx.globalAlpha = clamp(alphaVal * (1 - pulse) * ease(drawProg));
        ctx.lineWidth = Math.max(1.5, r * 0.075 * (1 - pulse * 0.4));
        ctx.beginPath();
        ctx.arc(cx, cy, r * (0.35 + pulse * 0.85), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // Outer ring (Trim Paths)
    ctx.lineWidth = Math.max(2, r * 0.095);
    ctx.beginPath();
    ctx.arc(cx, cy, r, startA, startA + sweep);
    ctx.stroke();

    // Inner faint rim
    ctx.lineWidth = Math.max(1, r * 0.035);
    ctx.globalAlpha *= 0.45;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.85, startA, startA + sweep);
    ctx.stroke();

    const handProg = clamp((drawProg - 0.22) / 0.78);
    if (handProg > 0.01) {
      ctx.globalAlpha /= 0.45;
      if (mode === 'Astrolabe Compass') {
        ctx.lineWidth = Math.max(1.5, r * 0.055);
        for (let a = 0; a < 4; a++) {
          const ang = startA + angleNorm * 1.4 + (a * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * r * 0.22, cy + Math.sin(ang) * r * 0.22);
          ctx.lineTo(cx + Math.cos(ang) * r * 0.72 * handProg, cy + Math.sin(ang) * r * 0.72 * handProg);
          ctx.stroke();
        }
      } else {
        // Chronometer Rings (reference video default)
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
    }
    ctx.restore();
  }

  // Soft elliptical optical glow / anamorphic streak (zero rectangular edges!)
  function drawOpticalEllipse(ctx, cx, cy, rx, ry, hexColor, alphaVal, coreWhite = 0.65) {
    if (alphaVal <= 0.004 || rx <= 0.5 || ry <= 0.5) return;
    const [r, g, b] = parseHex(hexColor, [56, 232, 255]);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.translate(cx, cy);
    ctx.scale(rx, ry);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    const wr = Math.round(mix(r, 255, coreWhite));
    const wg = Math.round(mix(g, 255, coreWhite));
    const wb = Math.round(mix(b, 255, coreWhite));
    grad.addColorStop(0, `rgba(${wr},${wg},${wb},${clamp(alphaVal).toFixed(3)})`);
    grad.addColorStop(0.28, `rgba(${r},${g},${b},${clamp(alphaVal * 0.68).toFixed(3)})`);
    grad.addColorStop(0.62, `rgba(${r},${g},${b},${clamp(alphaVal * 0.20).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(-1.2, -1.2, 2.4, 2.4);
    ctx.restore();
  }

  function draw(ctx, w, h, c, progress, loadImage) {
    const t = clamp(progress) * 9.0; // 9.0s scene: ORIG 28.50s .. 37.50s
    const phase = (a, b) => ease((t - a) / Math.max(0.01, b - a));
    const images = Object.fromEntries(Object.keys(media).map(k => [k, loadImage(mediaSource(k, c))]));

    const [dkR, dkG, dkB] = parseHex(c.cprDarkColor || '#070505', [7, 5, 5]);
    ctx.fillStyle = `rgb(${dkR},${dkG},${dkB})`;
    ctx.fillRect(0, 0, w, h);

    const camMode = c.cprCameraMotion || 'Pullback + Subject Rise';
    const spd = c.cprMotionSpeed ?? 1.0;
    const transStart = c.cprTransStart ?? 5.15;
    const transProg = phase(transStart, transStart + 0.92);
    const sceneCon = Math.round((c.cprSceneContrast ?? 1.06) * 100);

    // =========================================================
    // SCENE 1: Workshop + Fog + Overlay Graphics + Subject (0s..6.0s)
    // =========================================================
    if (transProg < 0.995) {
      ctx.save();

      const openDur = c.cprDarkOpen ?? 1.15;
      const reveal = phase(0.08, 0.08 + openDur);
      const rawPull = clamp(((t - 0.15) * spd) / Math.max(0.4, transStart));
      const pullProg = ease(rawPull);

      let bgZoom = mix(c.cprBgStartZoom ?? 1.44, c.cprBgEndZoom ?? 1.04, pullProg);
      let bgDx = mix(-w * 0.04, w * 0.01, pullProg);
      let bgDy = mix(h * 0.02, 0, pullProg) + h * 0.11 * transProg;

      if (camMode === 'Direct Optical Push-In') {
        bgZoom = mix(c.cprBgEndZoom ?? 1.04, c.cprBgStartZoom ?? 1.44, pullProg);
      } else if (camMode === 'Zoom Punch + Settle') {
        const punch = ease(clamp(t / 1.1));
        bgZoom = mix(1.02, 1.34, punch) * mix(1.0, 0.94, pullProg);
      } else if (camMode === 'Cinematic Lateral Drift') {
        bgZoom = 1.16;
        bgDx = mix(-w * 0.07, w * 0.07, pullProg);
      } else if (camMode === 'Vertical Crane Reveal') {
        bgZoom = mix(1.26, 1.06, pullProg);
        bgDy = mix(-h * 0.10, h * 0.05, pullProg) + h * 0.28 * transProg;
      } else if (camMode === 'Static Framed') {
        bgZoom = c.cprBgEndZoom ?? 1.04;
        bgDx = 0;
        bgDy = h * 0.22 * transProg;
      }

      // 1. Background workshop (drawCover auto-prevents any hard top/side border during pan!)
      const bgBlur = (c.cprBgBlur ?? 3.25) * (h / 720);
      ctx.save();
      ctx.globalAlpha = reveal;
      ctx.filter = `blur(${bgBlur.toFixed(2)}px) brightness(90%) contrast(${sceneCon}%) saturate(92%)`;
      drawCover(ctx, images.workshop, w, h, bgZoom, bgDx, bgDy);
      ctx.restore();

      //Controllable Workshop Atmospheric Fog (color + intensity)
      const fogAmt = (c.cprFog ?? 0.72) * reveal;
      if (fogAmt > 0.01) {
        const [fgR, fgG, fgB] = parseHex(c.cprFogColor || '#d89e5c', [216, 158, 92]);
        const fogGrad = ctx.createRadialGradient(w * 0.44, h * 0.28 + bgDy * 0.5, 0, w * 0.44, h * 0.28 + bgDy * 0.5, w * 0.60);
        fogGrad.addColorStop(0, `rgba(${fgR}, ${fgG}, ${fgB}, ${clamp(0.36 * fogAmt).toFixed(3)})`);
        fogGrad.addColorStop(0.48, `rgba(${fgR}, ${fgG}, ${fgB}, ${clamp(0.20 * fogAmt).toFixed(3)})`);
        fogGrad.addColorStop(1, `rgba(${fgR}, ${fgG}, ${fgB}, 0)`);
        ctx.fillStyle = fogGrad;
        ctx.fillRect(0, 0, w, h);
      }

      // Right-side shadow fog tinted by Darkness & shadow color, drawn BEFORE overlay graphics
      const rightDark = (c.cprRightShadow ?? 0.92) * (c.cprDarkIntensity ?? 1.0) * mix(1.0, 0.68, phase(1.5, 4.0));
      if (rightDark > 0.01) {
        const rGrad = ctx.createLinearGradient(w * 0.54, 0, w, 0);
        rGrad.addColorStop(0, `rgba(${dkR},${dkG},${dkB},0)`);
        rGrad.addColorStop(0.55, `rgba(${dkR},${dkG},${dkB},${clamp(0.58 * rightDark).toFixed(3)})`);
        rGrad.addColorStop(1, `rgba(${dkR},${dkG},${dkB},${clamp(0.95 * rightDark).toFixed(3)})`);
        ctx.fillStyle = rGrad;
        ctx.fillRect(w * 0.54, 0, w * 0.46, h);
      }

      // 2. Scene Overlay Graphics (2 clocks behind subject + depth-blurred edge clocks matching ORIG)
      const overlayStyle = c.cprClockOn || 'Chronometer Rings';
      if (overlayStyle !== 'Off') {
        const cStart = c.cprClockStart ?? 2.25;
        const cColor = c.cprClockColor || '#ff3b14';
        const cSpd = c.cprClockSpeed ?? 1.15;
        const mainP = clamp((t - cStart) / 0.72);
        const angleT = Math.max(0, t - cStart) * 0.28 * cSpd;
        const clockPanY = h * 0.52 * phase(transStart - 0.15, transStart + 0.55);

        // Main clock behind his head/right shoulder
        drawOverlayGraphic(
          ctx,
          overlayStyle,
          w * ((c.cprClockX ?? 50) / 100),
          h * ((c.cprClockY ?? 22.5) / 100) + clockPanY,
          h * ((c.cprClockSize ?? 19.0) / 100),
          mainP,
          angleT,
          cColor,
          0.6,
          reveal * (1 - transProg * 0.35)
        );

        const extraCount = Math.round(c.cprExtraClocks ?? 6);
        const extras = [
          // Second depth clock behind his left shoulder (gives 3D depth separation!)
          [0.27, 0.04, 0.175, cStart + 1.85, 2.4, 0.85],
          // Mid-left & lower-left depth clocks
          [0.145, 0.365, 0.065, cStart + 0.65, 2.0, 0.45],
          [0.155, 0.745, 0.068, cStart + 0.35, 1.8, 0.45],
          // Bottom-right large blurred foreground clock & mid-right clock
          [0.92, 0.96, 0.225, cStart + 1.10, 3.0, 0.65],
          [0.89, 0.46, 0.085, cStart + 0.95, 2.2, 0.50],
          // Lower-center-right small clock
          [0.70, 0.80, 0.125, cStart + 0.75, 2.4, 0.55]
        ];
        for (let i = 0; i < Math.min(extraCount, extras.length); i++) {
          const [ex, ey, er, es, eblur, panMul] = extras[i];
          const ep = clamp((t - es) / 0.65);
          drawOverlayGraphic(ctx, overlayStyle, w * ex, h * ey + clockPanY * panMul, h * er, ep, angleT * (1.1 + i * 0.15), cColor, eblur, reveal * 0.90);
        }
      }

      // 3. Foreground Inventor at Desk: continuous smooth pullback + rightward drift so table items glide in from the right!
      const subRise = camMode === 'Static Framed' ? 1 : phase(0.95, 2.25 / Math.max(0.5, spd));
      const subSettle = camMode === 'Static Framed' ? 1 : phase(0.90, 4.25);
      const subDepth = c.cprSubjectDepth ?? 1.0;
      const entryScale = camMode === 'Static Framed' ? 1.0 : (c.cprSubjectEntryScale ?? 1.90);
      let subScale = (c.cprSubjectScale ?? 0.78) * mix(entryScale, 1.00, ease(subSettle));
      if (camMode === 'Direct Optical Push-In') subScale = (c.cprSubjectScale ?? 0.78) * mix(0.96, 1.18, pullProg);
      // Fast downward drop during transition (4.83s..5.40s) while background workshop stays up for true layered occlusion!
      const subExit = h * 0.85 * phase(transStart - 0.32, transStart + 0.25);
      let subY = h * mix((c.cprSubjectStartY ?? 96) / 100, (c.cprSubjectEndY ?? 4) / 100, subRise)
        + h * 0.02 * (1 - pullProg) * subDepth + subExit;
      let subX = camMode === 'Cinematic Lateral Drift'
        ? mix(w * 0.08, -w * 0.06, pullProg)
        : mix(-w * 0.14, w * 0.055, ease(subSettle));

      ctx.save();
      ctx.globalAlpha = (camMode === 'Static Framed' ? reveal : phase(0.75, 1.05)) * (1 - phase(transStart + 0.35, transStart + 0.55));
      ctx.filter = `brightness(88%) contrast(${sceneCon}%)`;
      drawCover(ctx, images['inventor-desk'], w, h, subScale, subX, subY);
      ctx.restore();

      ctx.restore();
    }

    // =========================================================
    // SCENE 2: Man Standing on Mountain (drawn under transition fog during crossfade so zero hard cut!)
    // =========================================================
    if (t >= transStart + 0.62) {
      ctx.save();
      const enterProg = phase(transStart + 0.62, transStart + 1.15);
      const scene2PanY = -h * 0.55 * (1 - enterProg);
      const mProg = phase(transStart + 0.85, 8.20);
      const mPar = c.cprMtnParallax ?? 1.0;

      // 1. Mountain Sky & Valley Background
      const mBri = Math.round((c.cprMtnBrightness ?? 1.38) * 100);
      ctx.save();
      ctx.globalAlpha = phase(transStart + 0.62, transStart + 0.95);
      ctx.filter = `sepia(34%) saturate(112%) brightness(${mBri}%) contrast(${sceneCon}%)`;
      drawCover(ctx, images['mountain-background'], w, h, mix(1.00, 1.08 + 0.04 * mPar, mProg), 0, scene2PanY * 0.55 + mix(-h * 0.02, h * 0.02, mProg));
      ctx.restore();

      // 2. Warm Golden Backlighting Sun Bloom
      const backAmt = (c.cprBacklight ?? 1.15) * enterProg;
      if (backAmt > 0.01) {
        const sun = ctx.createRadialGradient(w * 0.5, h * 0.34 + scene2PanY * 0.5, 0, w * 0.5, h * 0.34 + scene2PanY * 0.5, w * 0.62);
        sun.addColorStop(0, `rgba(255, 250, 232, ${clamp(0.80 * backAmt).toFixed(3)})`);
        sun.addColorStop(0.28, `rgba(255, 228, 175, ${clamp(0.52 * backAmt).toFixed(3)})`);
        sun.addColorStop(0.68, `rgba(218, 172, 112, ${clamp(0.24 * backAmt).toFixed(3)})`);
        sun.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, w, h);
      }

      // 3. Foreground Rocks + Silhouette Man with subtle Chromatic Aberration (clipped cleanly inside rock/man alpha)
      const rockScale = mix(1.03, 1.18 + 0.08 * mPar, mProg);
      const rockDy = scene2PanY * 0.85 + mix(h * 0.02, h * 0.06, mProg);
      const manScale = (c.cprManScale ?? 0.86) * mix(1.00, 1.22 + 0.08 * mPar, mProg);
      const manDy = scene2PanY + h * ((c.cprManY ?? -1) / 100) + mix(h * 0.01, h * 0.045, mProg);

      ctx.save();
      ctx.globalAlpha = enterProg;
      ctx.filter = `sepia(24%) brightness(92%) contrast(${Math.round(sceneCon * 1.05)}%)`;
      drawCover(ctx, images['summit-rocks'], w, h, rockScale, 0, rockDy);
      ctx.restore();

      const chrom = (c.cprChromatic ?? 0.45) * enterProg;
      if (chrom > 0.05) {
        ctx.save();
        ctx.globalAlpha = 0.24 * chrom;
        ctx.filter = 'hue-rotate(150deg) saturate(220%)';
        drawCover(ctx, images['summit-man'], w, h, manScale, w * 0.0028 * chrom, manDy);
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = enterProg;
      drawCover(ctx, images['summit-man'], w, h, manScale, 0, manDy);
      ctx.restore();

      // 4. Realistic Optical Anamorphic Lens Flare & Soft Green-Cyan Lens Ghosts (ZERO hard rectangular bars!)
      const flareAmt = (c.cprFlareIntensity ?? 0.88) * phase(transStart + 0.78, transStart + 1.18);
      if (flareAmt > 0.01) {
        const streakHex = c.cprFlareColor || '#38e8ff';
        const ghostHex = c.cprFlareGhostColor || '#36eb96';
        const fyOff = scene2PanY;

        // Ground horizontal anamorphic laser-tapered optical streak at ankles (y = 0.79)
        drawOpticalEllipse(ctx, w * 0.50, h * 0.79 + fyOff, w * 0.34, h * 0.011, streakHex, flareAmt * 0.92, 0.72);
        drawOpticalEllipse(ctx, w * 0.50, h * 0.79 + fyOff, w * 0.22, h * 0.042, streakHex, flareAmt * 0.34, 0.25);

        // Neck/collar optical backlight flare (y = 0.35)
        drawOpticalEllipse(ctx, w * 0.50, h * 0.355 + fyOff, w * 0.16, h * 0.008, streakHex, flareAmt * 0.62, 0.75);
        drawOpticalEllipse(ctx, w * 0.50, h * 0.355 + fyOff, w * 0.055, h * 0.032, streakHex, flareAmt * 0.45, 0.45);

        // Soft emerald-green / cyan U-shaped optical ghost reflection on coat (organic curved lens reflection, not stripes!)
        const [gR, gG, gB] = parseHex(ghostHex, [54, 235, 150]);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = clamp(flareAmt * 0.44);
        ctx.filter = `blur(${Math.max(2, h * 0.008).toFixed(1)}px)`;
        ctx.strokeStyle = `rgba(${gR},${gG},${gB},0.85)`;
        ctx.lineWidth = Math.max(2, h * 0.012);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(w * 0.50, h * 0.48 + fyOff, w * 0.042, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.restore();

        drawOpticalEllipse(ctx, w * 0.50, h * 0.525 + fyOff, w * 0.075, h * 0.016, ghostHex, flareAmt * 0.42, 0.30);
        drawOpticalEllipse(ctx, w * 0.50, h * 0.625 + fyOff, w * 0.125, h * 0.009, streakHex, flareAmt * 0.38, 0.45);
      }

      ctx.restore();
    }

    // =========================================================
    // VOLUMETRIC FOG / CLOUD TRANSITION LAYER (t = 5.45s..6.50s — sweeps softly top-down, leaving workshop & dropping clock visible at 5.5s-5.6s!)
    // =========================================================
    const matteIn = phase(transStart + 0.14, transStart + 0.78);
    const matteOut = 1 - phase(transStart + 0.94, transStart + 1.38);
    const mattePeak = clamp(matteIn * 1.12) * matteOut;
    const matteDensity = c.cprMatteIntensity ?? 1.0;
    if (mattePeak > 0.005 && matteDensity > 0.01) {
      const [mR, mG, mB] = parseHex(c.cprMatteColor || '#16120d', [22, 18, 13]);
      const transStyle = c.cprTransStyle || 'Soft Volumetric Fog';
      const softness = c.cprMatteFeather ?? 1.25;
      const mCon = c.cprMatteContrast ?? 1.08;

      ctx.save();
      if (mCon !== 1) ctx.filter = `contrast(${Math.round(mCon * 100)}%)`;

      // Top-down billowing radial fog bank: covers upper edge at 5.5s-5.6s while glowing workshop & dropping clock stay visible below, full cover at 5.95s!
      const frontY = mix(-h * 0.52, h * 0.68, matteIn);
      const veil = ctx.createRadialGradient(w * 0.5, frontY - h * 0.18, h * 0.05, w * 0.5, frontY - h * 0.10, w * (0.48 + 0.20 * softness));
      const coreOp = clamp(matteOut * matteDensity * mix(0.75, 1.02, matteIn));
      veil.addColorStop(0, `rgba(${mR},${mG},${mB},${coreOp.toFixed(3)})`);
      veil.addColorStop(0.52, `rgba(${mR},${mG},${mB},${clamp(coreOp * 0.85).toFixed(3)})`);
      veil.addColorStop(0.82, `rgba(${mR},${mG},${mB},${clamp(coreOp * 0.36).toFixed(3)})`);
      veil.addColorStop(1, `rgba(${mR},${mG},${mB},0)`);
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, w, h);

      // Full-frame deep settle right at the transition midpoint (5.83s..6.05s)
      const fullCover = phase(transStart + 0.68, transStart + 0.90) * matteOut;
      if (fullCover > 0.01) {
        ctx.fillStyle = `rgba(${mR},${mG},${mB},${clamp(fullCover * matteDensity).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }

      // Organic billowing fog/smoke puffs along the descending cloud front so the leading edge is curved & foggy!
      const puffs = [
        [0.12, -0.10, 0.36], [0.34, 0.02, 0.40], [0.56, -0.06, 0.38],
        [0.82, 0.00, 0.38], [0.22, 0.14, 0.34], [0.74, 0.12, 0.36], [0.48, 0.16, 0.38]
      ];
      for (let i = 0; i < puffs.length; i++) {
        const [px, pyOff, pr] = puffs[i];
        const drift = (t - transStart) * (i % 2 ? 0.04 : -0.04);
        const cx = w * (px + drift);
        const cy = frontY + h * pyOff;
        const rad = w * pr * (0.58 + 0.16 * softness);
        const pg = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        const pOp = clamp(coreOp * (transStyle === 'Atmospheric Smoke' ? 0.34 : 0.42));
        pg.addColorStop(0, `rgba(${mR},${mG},${mB},${pOp.toFixed(3)})`);
        pg.addColorStop(0.50, `rgba(${mR},${mG},${mB},${(pOp * 0.52).toFixed(3)})`);
        pg.addColorStop(1, `rgba(${mR},${mG},${mB},0)`);
        ctx.fillStyle = pg;
        ctx.fillRect(0, 0, w, h);
      }

      if (transStyle === 'Billowing Clouds' && images.clouds?.naturalWidth) {
        ctx.save();
        ctx.globalAlpha = clamp(mattePeak * matteDensity * 0.85);
        drawCover(ctx, images.clouds, w, h, mix(1.08, 1.24, matteIn), (t - transStart) * w * 0.03, mix(-h * 0.18, h * 0.12, matteIn));
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = `rgba(${mR},${mG},${mB},0.78)`;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      ctx.restore();
    }

    // =========================================================
    // OPENING DARKNESS & VIGNETTE (tinted by Darkness & shadow color!)
    // =========================================================
    const startBlack = (1 - phase(0.05, 0.85)) * clamp(c.cprDarkIntensity ?? 1.0);
    if (startBlack > 0.01) {
      ctx.fillStyle = `rgba(${dkR},${dkG},${dkB},${clamp(startBlack).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    const vig = c.cprVignette ?? 0.60;
    if (vig > 0.01) {
      const vg = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.25, w * 0.5, h * 0.5, w * 0.65);
      vg.addColorStop(0, `rgba(${dkR},${dkG},${dkB},0)`);
      vg.addColorStop(1, `rgba(${dkR},${dkG},${dkB},${clamp(vig * 0.85).toFixed(3)})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
    }

    // =========================================================
    // PHOTOREALISTIC DUAL-SIDE MERGING FIREBALL EXPLOSION (t = 7.38s..9.00s)
    // =========================================================
    const leakStart = c.cprLightLeakStart ?? 7.38;
    const leakAmt = (c.cprLightLeak ?? 1.12) * phase(leakStart, leakStart + 0.25);
    if (leakAmt > 0.01) {
      const fCol = c.cprLeakColor || '#ffdf1a';
      const gCol = c.cprLeakGlowColor || '#ff7b00';
      const fCon = c.cprLeakContrast ?? 1.38;
      const dirMode = c.cprExplosionDir || 'Inward Merge';
      const [fr, fg, fb] = parseHex(fCol, [255, 223, 26]);
      const [gr, gg, gb] = parseHex(gCol, [255, 123, 0]);

      const mergeProg = phase(leakStart, leakStart + 0.60);
      const flashPeak = phase(leakStart + 0.36, leakStart + 0.60) * (1 - phase(leakStart + 0.72, leakStart + 1.05));
      const billowProg = phase(leakStart + 0.64, 9.0);

      const fireSprite = getFeatheredFire(images.fire, gr, gg, gb);

      const paintFireball = (cx, cy, sx, sy, rot, alphaVal) => {
        if (alphaVal <= 0.01) return;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = clamp(alphaVal);
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.scale(sx, sy);

        // Soft outer radial heat bloom (fillRect generously exceeds gradient radius so NEVER clips!)
        const rOuter = w * 0.38;
        const heat = ctx.createRadialGradient(0, 0, h * 0.02, 0, 0, rOuter);
        heat.addColorStop(0, `rgba(255, 255, 225, 0.92)`);
        heat.addColorStop(0.32, `rgba(${fr}, ${fg}, ${fb}, 0.78)`);
        heat.addColorStop(0.68, `rgba(${gr}, ${gg}, ${gb}, 0.42)`);
        heat.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = heat;
        ctx.fillRect(-rOuter * 1.25, -rOuter * 1.25, rOuter * 2.5, rOuter * 2.5);

        // Real photographic volumetric fireball texture (radially feathered!)
        if (fireSprite) {
          ctx.filter = `contrast(${Math.round(fCon * 105)}%) saturate(130%) brightness(122%)`;
          ctx.drawImage(fireSprite, -w * 0.46, -h * 0.46, w * 0.92, h * 0.92);
          ctx.filter = 'none';
        }
        ctx.restore();
      };

      const offsetNorm = dirMode === 'Outward Burst'
        ? mix(0.04, 0.42, mergeProg)
        : dirMode === 'Upward Rise'
          ? 0.20
          : mix(0.48, 0.06, mergeProg); // Inward Merge: left & right fireballs rush together & collide!
      const riseY = dirMode === 'Upward Rise' ? mix(0.88, 0.30, mergeProg) : mix(0.60, 0.46, billowProg);
      const pScale = mix(0.88, 1.48, mergeProg) * mix(1.0, 1.28, billowProg);

      paintFireball(w * (0.5 - offsetNorm), h * riseY, pScale, pScale, -0.22 * (1 - mergeProg), leakAmt * 0.96);
      paintFireball(w * (0.5 + offsetNorm), h * riseY, -pScale, pScale, 0.22 * (1 - mergeProg), leakAmt * 0.96);

      // Brief optical prismatic shockwave right as fireballs enter (t = 7.45s..7.75s)
      const multi = phase(leakStart, leakStart + 0.28) * (1 - phase(leakStart + 0.32, leakStart + 0.58));
      if (multi > 0.01) {
        drawOpticalEllipse(ctx, w * 0.22, h * 0.72, w * 0.35, h * 0.28, '#ff78a8', multi * 0.52, 0.3);
        drawOpticalEllipse(ctx, w * 0.78, h * 0.72, w * 0.35, h * 0.28, '#48f0c8', multi * 0.52, 0.3);
      }

      // Blinding white-hot collision flash (t = 7.85s..8.20s)
      if (flashPeak > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = `rgba(255, 253, 244, ${clamp(flashPeak * 1.15 * leakAmt).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      // Billowing golden-orange inferno wash & textured wings (t = 8.15s..9.00s)
      if (billowProg > 0.01) {
        paintFireball(w * 0.34, h * 0.48, 1.35, 1.35, -0.18, billowProg * leakAmt * 0.85);
        paintFireball(w * 0.66, h * 0.48, -1.35, 1.35, 0.18, billowProg * leakAmt * 0.85);

        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const fireWash = ctx.createRadialGradient(w * 0.5, h * 0.48, h * 0.04, w * 0.5, h * 0.48, w * 0.72);
        fireWash.addColorStop(0, `rgba(255, 255, 205, ${clamp(0.82 * billowProg * leakAmt).toFixed(3)})`);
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
    const transStart = c.cprTransStart ?? 5.15;
    if (t < transStart) {
      const cx = (c.cprClockX ?? 53) / 100;
      const cy = (c.cprClockY ?? 25) / 100;
      if (Math.hypot(nx - cx, ny - cy) < 0.16) return { kind: 'clock' };
      return { kind: 'subject' };
    }
    return { kind: 'mountain' };
  }

  window.CinematicParallaxReveal = { scene, fields, draw, hitTest, media, mediaSource, matches };
})();
