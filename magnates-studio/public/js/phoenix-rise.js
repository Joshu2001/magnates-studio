(() => {
  const scene = 'Phoenix Rise (After Fire)';
  const root = '/assets/phoenix-rise/';
  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const easeOut = t => { const x = clamp(t); return 1 - Math.pow(1 - x, 3); };
  const easeIn = t => { const x = clamp(t); return x * x * x; };
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));

  const fields = [
    ['phoenixAuditorium', 'Replace auditorium backdrop', 'photo'],
    ['phoenixShowman', 'Replace showman cutout', 'photo'],
    ['phoenixWings', 'Replace phoenix wings', 'photo'],
    ['phoenixCrowd', 'Replace cheering crowd silhouette', 'photo'],
    ['phoenixTitle', 'Optional headline', ''],
    ['phoenixTextColor', 'Headline color', '#fff3d4'],
    ['phoenixDepth', '2.5D parallax depth', 0, 2, 0.05, 1.25],
    ['phoenixFireFlash', 'Fire flash & phoenix glow', 0, 1.6, 0.05, 1.0],
    ['phoenixPhoenixScale', 'Phoenix wings scale', 0.6, 1.6, 0.02, 1.08],
    ['phoenixCrowdTiming', 'Crowd rise start', 0.25, 0.75, 0.01, 0.46],
    ['phoenixCrowdHeight', 'Crowd final height', 0.25, 0.65, 0.01, 0.44],
    ['phoenixEmbers', 'Floating embers', 0, 1.5, 0.05, 1.0],
    ['phoenixOutroBloom', 'End golden bloom', 0, 1.2, 0.05, 0.85]
  ].map(spec => {
    if (spec[2] === 'photo') return { key: spec[0], label: spec[1], type: 'photo' };
    if (spec.length === 3) return { key: spec[0], label: spec[1], type: typeof spec[2] === 'string' && spec[2].startsWith('#') ? 'color' : 'text', default: spec[2] };
    return { key: spec[0], label: spec[1], type: 'range', min: spec[2], max: spec[3], step: spec[4], default: spec[5] };
  });

  // Match EditorialStage's tuple-style field spec used by template inspector:
  // photo fields MUST be [key, label, 'image', null, null, '']!
  const stageFields = [
    ['phoenixAuditorium', 'Replace auditorium backdrop', 'image', null, null, ''],
    ['phoenixShowman', 'Replace showman cutout', 'image', null, null, ''],
    ['phoenixWings', 'Replace phoenix wings', 'image', null, null, ''],
    ['phoenixCrowd', 'Replace cheering crowd silhouette', 'image', null, null, ''],
    ['phoenixTitle', 'Optional headline', ''],
    ['phoenixTextColor', 'Headline color', '#fff3d4'],
    ['phoenixDepth', '2.5D parallax depth', 0, 2, 0.05, 1.25],
    ['phoenixFireFlash', 'Fire flash & phoenix glow', 0, 1.6, 0.05, 1.0],
    ['phoenixPhoenixScale', 'Phoenix wings scale', 0.6, 1.6, 0.02, 1.08],
    ['phoenixCrowdTiming', 'Crowd rise start', 0.25, 0.75, 0.01, 0.46],
    ['phoenixCrowdHeight', 'Crowd final height', 0.25, 0.65, 0.01, 0.44],
    ['phoenixEmbers', 'Floating embers', 0, 1.5, 0.05, 1.0],
    ['phoenixOutroBloom', 'End golden bloom', 0, 1.2, 0.05, 0.85]
  ];

  // Deterministic golden embers rising from the fire origin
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
      speed: 0.22 + r3 * 0.55,
      size: 1.4 + (i % 5) * 0.85,
      drift: (f1 - 0.5) * 0.14,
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

  function draw(ctx, w, h, c = {}, time = 0, loadImage) {
    const t = clamp(time);
    const depth = Number(c.phoenixDepth ?? 1.25);
    const firePow = Number(c.phoenixFireFlash ?? 1.0);
    const pScaleCfg = Number(c.phoenixPhoenixScale ?? 1.08);
    const crowdStart = clamp(Number(c.phoenixCrowdTiming ?? 0.46), 0.15, 0.85);
    const crowdH = clamp(Number(c.phoenixCrowdHeight ?? 0.44), 0.2, 0.72);
    const emberAmt = Number(c.phoenixEmbers ?? 1.0);
    const bloomAmt = Number(c.phoenixOutroBloom ?? 0.85);

    const validUrl = (v, fallback) => (typeof v === 'string' && v.trim() && v !== 'photo' && v !== 'image') ? v : fallback;
    const audImg = loadImage(validUrl(c.phoenixAuditorium, root + 'auditorium-bg.webp'));
    const manImg = loadImage(validUrl(c.phoenixShowman, root + 'showman-rise.webp'));
    const wingImg = loadImage(validUrl(c.phoenixWings, root + 'phoenix-wings.webp'));
    const crowdImg = loadImage(validUrl(c.phoenixCrowd, root + 'crowd-rise.webp'));

    ctx.save();
    ctx.fillStyle = '#180c04';
    ctx.fillRect(0, 0, w, h);

    // 1. Grand Golden Theater Auditorium (gentle 2.5D push-in)
    const bgZoom = mix(1.03, 1.03 + 0.14 * depth, smooth(t));
    const bgDriftY = mix(h * 0.015, -h * 0.018 * depth, smooth(t));
    ctx.save();
    ctx.filter = `brightness(${mix(1.22, 0.98, smooth(span(t, 0.08, 0.45))).toFixed(3)}) saturate(${mix(1.28, 1.08, smooth(span(t, 0.1, 0.5))).toFixed(3)})`;
    drawCover(ctx, audImg, w, h, bgZoom, 0, bgDriftY);
    ctx.restore();

    // Warm golden dome halo pulsing gently behind showman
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

    // 2. Phoenix Wings — rear blazing layer expanding outward behind the showman (0.04–0.50)
    const pIn = easeOut(span(t, 0.02, 0.18));
    const pOut = smooth(span(t, 0.30, 0.50));
    const phoenixAlpha = clamp(pIn * (1 - pOut), 0, 1);
    const wingBeat = 1 + Math.sin(t * Math.PI * 7.0) * 0.022;
    const pScale = mix(0.68, 1.18, smooth(span(t, 0.04, 0.46))) * pScaleCfg * wingBeat;
    const pCenterY = mix(h * 0.53, h * 0.44, smooth(span(t, 0.04, 0.45)));
    drawPhoenixWings(ctx, wingImg, w, h, pScale * 1.04, w * 0.5, pCenterY, phoenixAlpha * 0.88, firePow);

    // 3. Heroic Showman rising & pushing in slightly
    if (manImg && manImg.complete && manImg.naturalWidth) {
      const mZoom = mix(0.95, 0.95 + 0.17 * depth, smooth(t));
      const mRise = mix(h * 0.08, h * 0.015, easeOut(span(t, 0.0, 0.35)));
      const dw = w * 0.98 * mZoom;
      const dh = dw * (manImg.naturalHeight / manImg.naturalWidth);
      const mx = (w - dw) * 0.5;
      const my = h - dh + mRise;
      ctx.save();
      const rimHot = (1 - smooth(span(t, 0.06, 0.42))) * firePow;
      if (rimHot > 0.02) {
        ctx.filter = `brightness(${(1 + rimHot * 0.36).toFixed(3)}) contrast(${(1 + rimHot * 0.10).toFixed(3)}) saturate(${(1 + rimHot * 0.18).toFixed(3)})`;
      }
      ctx.drawImage(manImg, mx, my, dw, dh);
      ctx.restore();
    }

    // 4. Phoenix Wings — bright foreground flame veil flaring across chest & arms (matches 0:37.5–0:38.2)
    if (phoenixAlpha > 0.01) {
      drawPhoenixWings(ctx, wingImg, w, h, pScale * 0.96, w * 0.5, pCenterY + h * 0.02, phoenixAlpha * 0.68, firePow);
      const coreG = ctx.createRadialGradient(w * 0.5, h * 0.55, w * 0.01, w * 0.5, h * 0.52, w * 0.28);
      coreG.addColorStop(0, `rgba(255, 248, 195, ${(phoenixAlpha * 0.72 * firePow).toFixed(3)})`);
      coreG.addColorStop(0.5, `rgba(255, 168, 42, ${(phoenixAlpha * 0.38 * firePow).toFixed(3)})`);
      coreG.addColorStop(1, 'rgba(255, 100, 0, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = coreG;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 5. Optional Headline (hidden unless user enters text)
    const headline = String(c.phoenixTitle || '').trim();
    if (headline) {
      const hAlpha = smooth(span(t, 0.32, 0.46)) * (1 - 0.5 * smooth(span(t, 0.85, 1.0)));
      ctx.save();
      ctx.globalAlpha = hAlpha;
      ctx.font = `900 ${Math.round(h * 0.11)}px "Cinzel", "Georgia", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = c.phoenixTextColor || '#fff3d4';
      ctx.shadowColor = 'rgba(255, 150, 30, 0.65)';
      ctx.shadowBlur = Math.round(h * 0.04);
      ctx.fillText(headline, w * 0.5, h * 0.19);
      ctx.restore();
    }

    // 6. Floating Fire Embers
    if (emberAmt > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < EMBERS.length; i++) {
        const e = EMBERS[i];
        const life = (e.y + t * e.speed * 1.45) % 1;
        const ex = (e.x + Math.sin(t * Math.PI * 3 + e.phase) * 0.025 + e.drift * t + 1) % 1;
        const ey = 1.06 - life * 1.18;
        const hotBoost = 0.45 + 0.55 * (1 - smooth(span(t, 0.15, 0.6)));
        const a = Math.sin(life * Math.PI) * 0.82 * hotBoost * Math.min(1.4, emberAmt);
        if (a <= 0.02) continue;
        const r = e.size * (h / 540);
        const eg = ctx.createRadialGradient(ex * w, ey * h, 0, ex * w, ey * h, r * 2.4);
        eg.addColorStop(0, `rgba(255, 240, 170, ${a.toFixed(3)})`);
        eg.addColorStop(0.45, `rgba(255, 148, 28, ${(a * 0.6).toFixed(3)})`);
        eg.addColorStop(1, 'rgba(255, 80, 0, 0)');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(ex * w, ey * h, r * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 7. Cheering Crowd Silhouette rising in TWO layered batches (0:39.0–0:41.0)
    const cProgBack = easeOut(span(t, crowdStart + 0.09, Math.min(0.96, crowdStart + 0.34)));
    if (cProgBack > 0.005 && crowdImg && crowdImg.complete && crowdImg.naturalWidth) {
      const cbScale = mix(0.92, 1.02, smooth(span(t, crowdStart + 0.08, 1.0)));
      const dw = w * 1.14 * cbScale;
      const dh = Math.max(h * crowdH * 0.90, dw * (crowdImg.naturalHeight / crowdImg.naturalWidth));
      const bounceB = Math.sin(t * Math.PI * 9.0 + 1.4) * h * 0.007 * cProgBack;
      const cy = h - dh * cProgBack + dh * 0.02 + bounceB;
      ctx.save();
      ctx.globalAlpha = clamp(cProgBack * 0.72, 0, 0.78);
      ctx.translate(w, 0); ctx.scale(-1, 1);
      ctx.drawImage(crowdImg, (w - dw) * 0.5 - w * 0.03, cy, dw, dh);
      ctx.restore();
    }
    const cProg = easeOut(span(t, crowdStart, Math.min(0.94, crowdStart + 0.26)));
    if (cProg > 0.005 && crowdImg && crowdImg.complete && crowdImg.naturalWidth) {
      const cScale = mix(1.0, 1.08, smooth(span(t, crowdStart, 1.0)));
      const dw = w * 1.06 * cScale;
      const dh = Math.max(h * crowdH, dw * (crowdImg.naturalHeight / crowdImg.naturalWidth));
      const cheerBounce = Math.sin(t * Math.PI * 10.0) * h * 0.009 * cProg;
      const cy = h - dh * cProg + dh * 0.04 + cheerBounce;
      ctx.save();
      ctx.globalAlpha = clamp(cProg * 1.15, 0, 1);
      ctx.drawImage(crowdImg, (w - dw) * 0.5, cy, dw, dh);
      ctx.restore();
    }

    // 8. Soft Theater Vignette
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.46, w * 0.24, w * 0.5, h * 0.5, w * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(18, 7, 2, 0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // 9. Opening Fire Flash (originates right out of the circus template's fire!)
    const flashRaw = 1 - easeOut(span(t, 0.0, 0.20));
    const flashAlpha = clamp(flashRaw * flashRaw * 1.05 * firePow, 0, 1);
    if (flashAlpha > 0.005) {
      ctx.save();
      const fg = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.04, w * 0.5, h * 0.5, w * 0.78);
      fg.addColorStop(0, `rgba(255, 255, 232, ${flashAlpha.toFixed(3)})`);
      fg.addColorStop(0.55, `rgba(255, 210, 72, ${(flashAlpha * 0.92).toFixed(3)})`);
      fg.addColorStop(1, `rgba(245, 130, 18, ${(flashAlpha * 0.78).toFixed(3)})`);
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 10. Outro Golden Atmospheric Bloom Wash (matches 41.0s transition frame)
    const outro = easeIn(span(t, 0.80, 1.0)) * bloomAmt;
    if (outro > 0.005) {
      ctx.save();
      const og = ctx.createLinearGradient(0, 0, 0, h);
      og.addColorStop(0, `rgba(252, 224, 128, ${(outro * 0.62).toFixed(3)})`);
      og.addColorStop(0.55, `rgba(245, 184, 72, ${(outro * 0.44).toFixed(3)})`);
      og.addColorStop(1, `rgba(180, 118, 38, ${(outro * 0.30).toFixed(3)})`);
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
    fieldMeta: fields,
    draw,
    matches: (id, settings) => id === 'freak-show-phoenix-rise'
      || (id === 'freak-show-circus-25d' && settings?.freakScene === scene)
  };
})();
