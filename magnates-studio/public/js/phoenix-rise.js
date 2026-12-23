(() => {
  const scene = 'Phoenix Rise (After Fire)';
  const root = '/assets/phoenix-rise/';
  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const easeOut = t => { const x = clamp(t); return 1 - Math.pow(1 - x, 3); };
  const easeIn = t => { const x = clamp(t); return x * x * x; };
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));

  const SCENE_PRESETS = {
    'Phoenix Fire (Barnum)': {
      bg: 'auditorium-bg.webp',
      hero: 'showman-rise.webp',
      overlay: 'phoenix-wings.webp',
      mode: 'phoenix',
      baseFill: '#180c04',
      vignette: 'rgba(18, 7, 2, 0.52)',
      rayTint: 'warm',
      heroScale: 0.98
    },
    'Grand Circus (Barnum)': {
      bg: 'circus-arena-bg.webp',
      hero: 'barnum-cutout.webp',
      overlay: 'rays-gold-dust.webp',
      mode: 'rays',
      baseFill: '#1a0906',
      vignette: 'rgba(18, 6, 4, 0.42)',
      rayTint: 'gold',
      heroScale: 0.72
    },
    'Historic Hall (Orator)': {
      bg: 'historic-hall-bg.webp',
      hero: 'orator-cutout.webp',
      overlay: 'rays-cool-mist.webp',
      mode: 'rays',
      baseFill: '#0c1016',
      vignette: 'rgba(6, 10, 16, 0.36)',
      rayTint: 'cool',
      heroScale: 0.72
    },
    'Sunrise Hangar (Aviator)': {
      bg: 'hangar-sunrise-bg.webp',
      hero: 'aviator-cutout.webp',
      overlay: 'rays-sunrise-clouds.webp',
      mode: 'rays',
      baseFill: '#16100c',
      vignette: 'rgba(14, 10, 8, 0.28)',
      rayTint: 'sunrise',
      heroScale: 0.71
    },
    'Tech Keynote (CEO)': {
      bg: 'tech-arena-bg.webp',
      hero: 'tech-ceo-cutout.webp',
      overlay: 'rays-cool-mist.webp',
      mode: 'rays',
      baseFill: '#040a14',
      vignette: 'rgba(3, 8, 18, 0.34)',
      rayTint: 'cool',
      heroScale: 0.80,
      defaultRole: 'CEO',
      defaultName: 'Mark Zuckerberg',
      accent: '#38bdf8',
      hideDefaultCrowd: true
    }
  };

  const CROWD_DEPTH_MODES = ['Front + Behind (Video)', 'In Front Only', 'Behind Only'];
  const SILHOUETTE_PRESETS = {
    'Classic Dark':    { near: '#070504', far: '#1c0f08' },
    'Golden Rim':      { near: '#0c0603', far: '#4d2608' },
    'Pure White':      { near: '#ffffff', far: '#f5e4c3' },
    'Crimson Theater': { near: '#180406', far: '#5c121a' },
    'Cool Noir':       { near: '#05070c', far: '#25324a' }
  };

  // Match EditorialStage's tuple-style field spec used by template inspector:
  // photo fields MUST be [key, label, 'image', null, null, '']!
  const stageFields = [
    ['phoenixScenePreset', 'Scene preset', Object.keys(SCENE_PRESETS)],
    ['phoenixAuditorium', 'Replace backdrop', 'image', null, null, ''],
    ['phoenixShowman', 'Replace hero cutout', 'image', null, null, ''],
    ['phoenixWings', 'Replace wings / light rays', 'image', null, null, ''],
    ['phoenixCrowd', 'Replace cheering crowd silhouette', 'image', null, null, ''],
    ['phoenixCrowdDepth', 'Crowd depth preset', CROWD_DEPTH_MODES],
    ['phoenixCrowdColorPreset', 'Silhouette color preset', [...Object.keys(SILHOUETTE_PRESETS), 'Custom']],
    ['phoenixCrowdNearColor', 'Closest silhouettes color', '#070504'],
    ['phoenixCrowdFarColor', 'Furthest silhouettes color', '#1c0f08'],
    ['phoenixTitle', 'Optional headline / name', ''],
    ['phoenixRole', 'Lower-third role label', ''],
    ['phoenixTextColor', 'Headline color', '#fff3d4'],
    ['phoenixDepth', '2.5D parallax depth', 0, 2, 0.05, 1.25],
    ['phoenixFireFlash', 'Fire flash / rays intensity', 0, 1.6, 0.05, 1.0],
    ['phoenixPhoenixScale', 'Wings / rays scale', 0.6, 1.6, 0.02, 1.08],
    ['phoenixCrowdTiming', 'Crowd rise start', 0.15, 0.75, 0.01, 0.44],
    ['phoenixCrowdHeight', 'Crowd final height', 0.25, 0.65, 0.01, 0.44],
    ['phoenixEmbers', 'Floating dust / embers', 0, 1.5, 0.05, 1.0],
    ['phoenixOutroBloom', 'End glow / bloom', 0, 1.2, 0.05, 0.85]
  ];

  // Deterministic dust/ember particles
  const EMBERS = Array.from({ length: 48 }, (_, i) => {
    const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    const f1 = s - Math.floor(s);
    const f2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
    const r2 = f2 - Math.floor(f2);
    const f3 = Math.sin(i * 419.2 + 91.7) * 43758.5453;
    const r3 = f3 - Math.floor(f3);
    return {
      x: f1,
      y: r2,
      speed: 0.20 + r3 * 0.48,
      size: 1.3 + (i % 5) * 0.82,
      drift: (f1 - 0.5) * 0.14,
      phase: r2 * Math.PI * 2
    };
  });

  // Reusable offscreen canvas for clean alpha-preserving silhouette tinting
  const tintCache = new WeakMap();
  function tintedSilhouette(img, color) {
    if (!img || !img.complete || !img.naturalWidth || !color) return img;
    let map = tintCache.get(img);
    if (!map) { map = new Map(); tintCache.set(img, map); }
    const key = String(color).toLowerCase();
    if (map.has(key)) return map.get(key);
    const cv = document.createElement('canvas');
    cv.width = img.naturalWidth;
    cv.height = img.naturalHeight;
    const tctx = cv.getContext('2d');
    tctx.drawImage(img, 0, 0);
    tctx.globalCompositeOperation = 'source-in';
    tctx.fillStyle = color;
    tctx.fillRect(0, 0, cv.width, cv.height);
    tctx.globalCompositeOperation = 'source-over';
    map.set(key, cv);
    return cv;
  }

  function resolveSilhouetteColors(c) {
    const preset = c.phoenixCrowdColorPreset || 'Classic Dark';
    if (preset !== 'Custom' && SILHOUETTE_PRESETS[preset]) {
      return SILHOUETTE_PRESETS[preset];
    }
    return {
      near: c.phoenixCrowdNearColor || '#070504',
      far: c.phoenixCrowdFarColor || '#1c0f08'
    };
  }

  function drawCover(ctx, img, w, h, scale = 1, ox = 0, oy = 0) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = w / h;
    let dw, dh;
    if (ir > cr) { dh = h * scale; dw = dh * ir; }
    else { dw = w * scale; dh = dw / ir; }
    ctx.drawImage(img, (w - dw) * 0.5 + ox, (h - dh) * 0.5 + oy, dw, dh);
  }

  function drawPhoenixWings(ctx, img, w, h, scale, cx, cy, alpha, glowStrength) {
    if (!img || !img.complete || !img.naturalWidth || alpha <= 0.005) return;
    const dw = w * 0.94 * scale;
    const dh = dw * (img.naturalHeight / img.naturalWidth);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = clamp(alpha * glowStrength, 0, 1);
    ctx.filter = `blur(${Math.max(4, Math.round(w * 0.014))}px) brightness(1.45)`;
    ctx.drawImage(img, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
    ctx.filter = 'none';
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(alpha * 0.92 * glowStrength, 0, 1);
    ctx.drawImage(img, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
    ctx.restore();
  }

  function drawAnimatedRays(ctx, img, w, h, t, strength, scaleMul, edit, layerId, capture) {
    if (!img || !img.complete || !img.naturalWidth || strength <= 0.01) return;
    const breathe = 0.86 + Math.sin(t * Math.PI * 2.2) * 0.14;
    const rScale = mix(1.04, 1.13, smooth(t)) * scaleMul * (edit?.scale || 1);
    const ox = mix(-w * 0.018, w * 0.022, smooth(t)) + (edit?.x || 0) * w;
    const oy = mix(-h * 0.015, h * 0.012, smooth(t)) + (edit?.y || 0) * h;
    ctx.save();
    ctx.globalAlpha = clamp(0.88 * breathe * Math.min(1.3, strength), 0, 1);
    drawCover(ctx, img, w, h, rScale, ox, oy);
    ctx.restore();
    if (capture) {
      capture({
        id: layerId,
        label: 'Light Rays / Mist',
        x: w * 0.5 + ox,
        y: h * 0.5 + oy,
        width: w * 0.96,
        height: h * 0.96,
        visible: true,
        image: img
      });
    }
  }

  function drawCrowdBatch(ctx, img, w, h, {
    prog, scale, heightFrac, bounce, alpha, color, mirror = false, offsetX = 0, offsetY = 0, layerId, capture, edit
  }) {
    if (prog <= 0.005 || !img || !img.complete || !img.naturalWidth) return;
    const eScale = edit?.scale || 1;
    const dw = w * scale * eScale;
    const dh = Math.max(h * heightFrac * eScale, dw * (img.naturalHeight / img.naturalWidth));
    const dx = (w - dw) * 0.5 + offsetX + (edit?.x || 0) * w;
    const dy = h - dh * prog + dh * 0.04 + bounce + offsetY + (edit?.y || 0) * h;
    const src = tintedSilhouette(img, color);
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    if (mirror) {
      ctx.translate(dx + dw, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(src, 0, 0, dw, dh);
    } else {
      ctx.drawImage(src, dx, dy, dw, dh);
    }
    ctx.restore();
    if (capture) {
      capture({
        id: layerId,
        label: layerId === 'crowd-back' ? 'Crowd (Behind)' : 'Crowd (Front)',
        x: dx + dw * 0.5,
        y: dy + dh * 0.5,
        width: dw,
        height: dh,
        visible: true,
        image: img
      });
    }
  }

  function draw(ctx, w, h, c = {}, time = 0, loadImage) {
    const t = clamp(time);
    const presetName = SCENE_PRESETS[c.phoenixScenePreset] ? c.phoenixScenePreset : 'Phoenix Fire (Barnum)';
    const preset = SCENE_PRESETS[presetName];
    const isPhoenix = preset.mode === 'phoenix';

    const depth = Number(c.phoenixDepth ?? 1.25);
    const firePow = Number(c.phoenixFireFlash ?? 1.0);
    const pScaleCfg = Number(c.phoenixPhoenixScale ?? 1.08);
    const crowdStart = clamp(Number(c.phoenixCrowdTiming ?? 0.44), 0.15, 0.85);
    const crowdH = clamp(Number(c.phoenixCrowdHeight ?? 0.44), 0.2, 0.72);
    const crowdMode = c.phoenixCrowdDepth || 'Front + Behind (Video)';
    const { near: nearColor, far: farColor } = resolveSilhouetteColors(c);
    const emberAmt = Number(c.phoenixEmbers ?? 1.0);
    const bloomAmt = Number(c.phoenixOutroBloom ?? 0.85);
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = c.impactLayers || {};

    const validUrl = (v, fallback) => (typeof v === 'string' && v.trim() && v !== 'photo' && v !== 'image') ? v : fallback;
    const audImg = loadImage(validUrl(c.phoenixAuditorium, root + preset.bg));
    const manImg = loadImage(validUrl(c.phoenixShowman, root + preset.hero));
    const wingImg = loadImage(validUrl(c.phoenixWings, root + preset.overlay));
    const crowdImg = loadImage(validUrl(c.phoenixCrowd, root + 'crowd-rise.webp'));

    // Crowd batch timing: Batch 1 (front/closest) enters FIRST; Batch 2 (behind/furthest) rises ~330ms (0.06) AFTER!
    const cProgFront = easeOut(span(t, crowdStart, Math.min(0.94, crowdStart + 0.24)));
    const cProgBack = easeOut(span(t, crowdStart + 0.06, Math.min(0.96, crowdStart + 0.30)));
    const bounceFront = Math.sin(t * Math.PI * 10.0) * h * 0.008 * cProgFront;
    const bounceBack = Math.sin(t * Math.PI * 9.0 + 1.4) * h * 0.007 * cProgBack;
    const frontScale = mix(1.0, 1.08, smooth(span(t, crowdStart, 1.0)));
    const backScale = mix(0.92, 1.02, smooth(span(t, crowdStart + 0.06, 1.0)));

    const renderBackCrowd = (alphaMul = 0.84) => drawCrowdBatch(ctx, crowdImg, w, h, {
      prog: cProgBack,
      scale: backScale * 1.14,
      heightFrac: crowdH * 0.90,
      bounce: bounceBack,
      alpha: cProgBack * alphaMul,
      color: farColor,
      mirror: true,
      offsetX: -w * 0.02,
      offsetY: -h * 0.015,
      layerId: 'crowd-back',
      capture,
      edit: layers['crowd-back']
    });

    const renderFrontCrowd = (alphaMul = 1.0) => drawCrowdBatch(ctx, crowdImg, w, h, {
      prog: cProgFront,
      scale: frontScale * 1.06,
      heightFrac: crowdH,
      bounce: bounceFront,
      alpha: cProgFront * alphaMul,
      color: nearColor,
      mirror: false,
      offsetX: 0,
      offsetY: 0,
      layerId: 'crowd-front',
      capture,
      edit: layers['crowd-front']
    });

    ctx.save();
    ctx.fillStyle = preset.baseFill;
    ctx.fillRect(0, 0, w, h);

    // 1. Backdrop (2.5D push-in)
    const audEdit = layers['auditorium'];
    const bgZoom = mix(1.03, 1.03 + 0.14 * depth, smooth(t)) * (audEdit?.scale || 1);
    const bgDriftX = (audEdit?.x || 0) * w;
    const bgDriftY = mix(h * 0.015, -h * 0.018 * depth, smooth(t)) + (audEdit?.y || 0) * h;
    ctx.save();
    if (isPhoenix) {
      ctx.filter = `brightness(${mix(1.22, 0.98, smooth(span(t, 0.08, 0.45))).toFixed(3)}) saturate(${mix(1.28, 1.08, smooth(span(t, 0.1, 0.5))).toFixed(3)})`;
    }
    drawCover(ctx, audImg, w, h, bgZoom, bgDriftX, bgDriftY);
    ctx.restore();
    if (capture) {
      capture({ id: 'auditorium', label: 'Backdrop', x: w * 0.5 + bgDriftX, y: h * 0.5 + bgDriftY, width: w, height: h, visible: true });
    }

    // 1b. Warm dome halo (Phoenix Fire preset)
    if (isPhoenix) {
      const haloPulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 3.0);
      const haloAlpha = clamp((0.34 + 0.36 * (1 - smooth(span(t, 0.06, 0.46))) + 0.06 * haloPulse) * Math.max(0.4, firePow), 0, 0.85);
      const halo = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.02, w * 0.5, h * 0.42, w * 0.58);
      halo.addColorStop(0, `rgba(255, 224, 128, ${haloAlpha.toFixed(3)})`);
      halo.addColorStop(0.42, `rgba(245, 146, 36, ${(haloAlpha * 0.52).toFixed(3)})`);
      halo.addColorStop(1, 'rgba(60, 22, 4, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 2. Phoenix Wings behind showman (Phoenix Fire preset)
    const wingEdit = layers['phoenix-wings'];
    const pIn = easeOut(span(t, 0.02, 0.18));
    const pOut = smooth(span(t, 0.30, 0.50));
    const phoenixAlpha = clamp(pIn * (1 - pOut), 0, 1);
    const wingBeat = 1 + Math.sin(t * Math.PI * 7.0) * 0.022;
    const pScale = mix(0.68, 1.18, smooth(span(t, 0.04, 0.46))) * pScaleCfg * wingBeat * (wingEdit?.scale || 1);
    const pCenterX = w * 0.5 + (wingEdit?.x || 0) * w;
    const pCenterY = mix(h * 0.53, h * 0.44, smooth(span(t, 0.04, 0.45))) + (wingEdit?.y || 0) * h;
    if (isPhoenix) {
      drawPhoenixWings(ctx, wingImg, w, h, pScale * 1.04, pCenterX, pCenterY, phoenixAlpha * 0.88, firePow);
      if (capture && phoenixAlpha > 0.05 && wingImg?.naturalWidth) {
        const ww = w * 0.94 * pScale * 1.04;
        const wh = ww * (wingImg.naturalHeight / wingImg.naturalWidth);
        capture({ id: 'phoenix-wings', label: 'Phoenix Wings', x: pCenterX, y: pCenterY, width: ww, height: wh, visible: true, image: wingImg });
      }
    }

    // 2b. Crowd silhouettes BEHIND the hero (default video mode renders batch 2 behind his arms!)
    const skipCrowd = Boolean(preset.hideDefaultCrowd) && crowdMode === 'Front + Behind (Video)';
    if (!skipCrowd && crowdMode === 'Front + Behind (Video)') {
      renderBackCrowd(0.84);
    } else if (crowdMode === 'Behind Only') {
      renderBackCrowd(0.76);
      renderFrontCrowd(0.95);
    }

    // 3. Hero Cutout rising & pushing in slightly
    if (manImg && manImg.complete && manImg.naturalWidth) {
      const manEdit = layers['showman'];
      const baseScale = preset.heroScale || 0.92;
      const mZoom = mix(baseScale * 0.96, baseScale * (0.96 + 0.16 * depth), smooth(t)) * (manEdit?.scale || 1);
      const mRise = mix(h * 0.08, h * 0.015, easeOut(span(t, 0.0, 0.34)));
      const dw = w * mZoom;
      const dh = dw * (manImg.naturalHeight / manImg.naturalWidth);
      const mx = (w - dw) * 0.5 + (manEdit?.x || 0) * w;
      const baseMy = h - dh + mRise;
      const my = (isPhoenix ? baseMy : Math.max(h * 0.055, baseMy)) + (manEdit?.y || 0) * h;
      ctx.save();
      if (isPhoenix) {
        const rimHot = (1 - smooth(span(t, 0.06, 0.42))) * firePow;
        if (rimHot > 0.02) {
          ctx.filter = `brightness(${(1 + rimHot * 0.36).toFixed(3)}) contrast(${(1 + rimHot * 0.10).toFixed(3)}) saturate(${(1 + rimHot * 0.18).toFixed(3)})`;
        }
      }
      ctx.drawImage(manImg, mx, my, dw, dh);
      ctx.restore();
      if (capture) {
        capture({ id: 'showman', label: 'Hero Cutout', x: mx + dw * 0.5, y: my + dh * 0.5, width: dw, height: dh, visible: true, image: manImg });
      }
    }

    // 4. Foreground atmospheric overlay:
    //    - Phoenix Fire preset: foreground blazing wing flare
    //    - Ray presets (Grand Circus / Historic Hall / Sunrise Hangar): animated volumetric light rays & mist!
    if (isPhoenix && phoenixAlpha > 0.01) {
      drawPhoenixWings(ctx, wingImg, w, h, pScale * 0.96, pCenterX, pCenterY + h * 0.02, phoenixAlpha * 0.68, firePow);
      const coreG = ctx.createRadialGradient(pCenterX, h * 0.55, w * 0.01, pCenterX, h * 0.52, w * 0.28);
      coreG.addColorStop(0, `rgba(255, 248, 195, ${(phoenixAlpha * 0.72 * firePow).toFixed(3)})`);
      coreG.addColorStop(0.5, `rgba(255, 168, 42, ${(phoenixAlpha * 0.38 * firePow).toFixed(3)})`);
      coreG.addColorStop(1, 'rgba(255, 100, 0, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = coreG;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    } else if (!isPhoenix) {
      drawAnimatedRays(ctx, wingImg, w, h, t, firePow, pScaleCfg * 0.96, wingEdit, 'phoenix-wings', capture);
    }

    // 5. Optional Headline / Lower-third Name Card
    const headline = String(c.phoenixTitle || preset.defaultName || '').trim();
    const roleLabel = String(c.phoenixRole || preset.defaultRole || '').trim();
    if (headline && preset.defaultName) {
      const ltIn = easeOut(span(t, 0.14, 0.34));
      const lx = w * 0.048 - (1 - ltIn) * w * 0.03;
      const ly = h * 0.875;
      ctx.save();
      ctx.globalAlpha = ltIn;
      if (roleLabel) {
        ctx.font = `700 ${Math.round(h * 0.025)}px "Inter", "Segoe UI", sans-serif`;
        ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillText(roleLabel.toUpperCase(), lx, ly - h * 0.056);
        ctx.fillStyle = preset.accent || '#38bdf8';
        ctx.fillRect(lx, ly - h * 0.050, w * 0.042, Math.max(2, h * 0.0045));
      }
      ctx.font = `800 ${Math.round(h * 0.046)}px "Inter", "Segoe UI", sans-serif`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
      ctx.shadowBlur = Math.round(h * 0.02);
      ctx.fillText(headline, lx, ly);
      ctx.restore();
    } else if (headline) {
      const hAlpha = smooth(span(t, 0.32, 0.46)) * (1 - 0.5 * smooth(span(t, 0.85, 1.0)));
      ctx.save();
      ctx.globalAlpha = hAlpha;
      ctx.font = `900 ${Math.round(h * 0.11)}px "Cinzel", "Georgia", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = c.phoenixTextColor || '#fff3d4';
      ctx.shadowColor = preset.rayTint === 'cool' ? 'rgba(180, 210, 240, 0.60)' : 'rgba(255, 150, 30, 0.65)';
      ctx.shadowBlur = Math.round(h * 0.04);
      ctx.fillText(headline, w * 0.5, h * 0.19);
      ctx.restore();
    }

    // 6. Floating Embers / Dust Motes (matched to scene color temperature)
    if (emberAmt > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const isCool = preset.rayTint === 'cool';
      for (let i = 0; i < EMBERS.length; i++) {
        const e = EMBERS[i];
        const life = (e.y + t * e.speed * (isPhoenix ? 1.45 : 0.85)) % 1;
        const ex = (e.x + Math.sin(t * Math.PI * 3 + e.phase) * 0.025 + e.drift * t + 1) % 1;
        const ey = 1.06 - life * 1.18;
        const hotBoost = isPhoenix ? (0.45 + 0.55 * (1 - smooth(span(t, 0.15, 0.6)))) : 0.52;
        const a = Math.sin(life * Math.PI) * 0.82 * hotBoost * Math.min(1.4, emberAmt);
        if (a <= 0.02) continue;
        const r = e.size * (h / 540);
        const eg = ctx.createRadialGradient(ex * w, ey * h, 0, ex * w, ey * h, r * 2.4);
        if (isCool) {
          eg.addColorStop(0, `rgba(226, 238, 255, ${a.toFixed(3)})`);
          eg.addColorStop(0.45, `rgba(155, 185, 225, ${(a * 0.48).toFixed(3)})`);
          eg.addColorStop(1, 'rgba(90, 120, 165, 0)');
        } else {
          eg.addColorStop(0, `rgba(255, 240, 170, ${a.toFixed(3)})`);
          eg.addColorStop(0.45, `rgba(255, 168, 48, ${(a * 0.58).toFixed(3)})`);
          eg.addColorStop(1, 'rgba(255, 100, 0, 0)');
        }
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(ex * w, ey * h, r * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 7. Crowd silhouettes IN FRONT of the hero
    if (!skipCrowd && crowdMode === 'Front + Behind (Video)') {
      renderFrontCrowd(1.0);
    } else if (crowdMode === 'In Front Only') {
      renderBackCrowd(0.76);
      renderFrontCrowd(1.0);
    }

    // 8. Soft Scene Vignette
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.46, w * 0.24, w * 0.5, h * 0.5, w * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, preset.vignette);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // 9. Opening Flash (strong golden fire flash on Phoenix Fire; soft subtle fade-in on other presets)
    const flashDur = isPhoenix ? 0.20 : 0.14;
    const flashRaw = 1 - easeOut(span(t, 0.0, flashDur));
    const flashAlpha = clamp(flashRaw * flashRaw * (isPhoenix ? 1.05 : 0.35) * firePow, 0, 1);
    if (flashAlpha > 0.005) {
      ctx.save();
      const fg = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.04, w * 0.5, h * 0.5, w * 0.78);
      if (preset.rayTint === 'cool') {
        fg.addColorStop(0, `rgba(235, 245, 255, ${flashAlpha.toFixed(3)})`);
        fg.addColorStop(1, `rgba(120, 150, 185, ${(flashAlpha * 0.6).toFixed(3)})`);
      } else {
        fg.addColorStop(0, `rgba(255, 255, 232, ${flashAlpha.toFixed(3)})`);
        fg.addColorStop(0.55, `rgba(255, 210, 72, ${(flashAlpha * 0.92).toFixed(3)})`);
        fg.addColorStop(1, `rgba(245, 130, 18, ${(flashAlpha * 0.78).toFixed(3)})`);
      }
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 10. Outro Atmospheric Bloom Wash
    const outro = easeIn(span(t, 0.80, 1.0)) * bloomAmt * (isPhoenix ? 1.0 : 0.45);
    if (outro > 0.005) {
      ctx.save();
      const og = ctx.createLinearGradient(0, 0, 0, h);
      if (preset.rayTint === 'cool') {
        og.addColorStop(0, `rgba(210, 226, 245, ${(outro * 0.42).toFixed(3)})`);
        og.addColorStop(1, `rgba(100, 128, 165, ${(outro * 0.25).toFixed(3)})`);
      } else {
        og.addColorStop(0, `rgba(252, 224, 128, ${(outro * 0.62).toFixed(3)})`);
        og.addColorStop(0.55, `rgba(245, 184, 72, ${(outro * 0.44).toFixed(3)})`);
        og.addColorStop(1, `rgba(180, 118, 38, ${(outro * 0.30).toFixed(3)})`);
      }
      ctx.fillStyle = og;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    ctx.restore();
  }

  window.PhoenixRise = {
    id: 'freak-show-phoenix-rise',
    scene,
    duration: 5.5,
    fields: stageFields,
    presets: Object.keys(SCENE_PRESETS),
    depthModes: CROWD_DEPTH_MODES,
    colorPresets: SILHOUETTE_PRESETS,
    draw,
    matches: (id, settings) => id === 'freak-show-phoenix-rise'
      || (id === 'freak-show-circus-25d' && settings?.freakScene === scene)
  };
})();
