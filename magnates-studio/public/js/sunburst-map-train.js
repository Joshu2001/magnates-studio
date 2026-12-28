(() => {
  const DURATION = 7.2;
  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };

  const FLAGS = ['England Cross', 'United States', 'France Tricolor', 'Solid Crimson'];
  const fields = [
    ['smtFlag', 'Destination flag / map', FLAGS],
    ['smtCardTitle', 'Milestone stat card', '100,000'],
    ['smtCardSub', 'Card caption', 'Tour Expansion'],
    ['smtRayA', 'Sunburst ray A', '#8e0b0a'],
    ['smtRayB', 'Sunburst ray B', '#c4a619'],
    ['smtTrainColor', 'Steam train silhouette', '#ffe036'],
    ['smtPortrait', 'Replace card portrait', 'image', null, null, ''],
    ['smtCustomFlag', 'Replace flag / map photo', 'image', null, null, '']
  ];

  const ready = im => im && im.complete && im.naturalWidth > 0;

  // Stylized vintage island/continent polygon mask so the flag fills a map shape cleanly!
  function buildMapPath(ctx, cx, cy, r) {
    const pts = [
      [-0.45, -0.82], [-0.10, -0.95], [0.22, -0.78], [0.32, -0.45], [0.58, -0.25],
      [0.44, 0.12], [0.68, 0.42], [0.52, 0.78], [0.18, 0.90], [-0.22, 0.85],
      [-0.58, 0.70], [-0.42, 0.36], [-0.62, 0.12], [-0.36, -0.18], [-0.56, -0.50]
    ];
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      const px = cx + x * r, py = cy + y * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.closePath();
  }

  function drawFlagPattern(ctx, w, h, sec, flagName, customFlag) {
    if (ready(customFlag)) {
      const fit = Math.max(w / customFlag.naturalWidth, h / customFlag.naturalHeight);
      ctx.drawImage(customFlag, (w - customFlag.naturalWidth * fit) * 0.5, (h - customFlag.naturalHeight * fit) * 0.5, customFlag.naturalWidth * fit, customFlag.naturalHeight * fit);
      return;
    }
    const wave = Math.sin(sec * 2.4) * h * 0.015;
    if (flagName === 'United States') {
      const stripes = 13, sh = h / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#a81818' : '#e8e4da';
        ctx.fillRect(0, i * sh, w, sh + 1);
      }
      ctx.fillStyle = '#1b3160';
      ctx.fillRect(0, 0, w * 0.42, h * 0.54);
    } else if (flagName === 'France Tricolor') {
      ctx.fillStyle = '#1f3f7a'; ctx.fillRect(0, 0, w / 3, h);
      ctx.fillStyle = '#ede8dc'; ctx.fillRect(w / 3, 0, w / 3, h);
      ctx.fillStyle = '#b41b24'; ctx.fillRect((w * 2) / 3, 0, w / 3, h);
    } else if (flagName === 'Solid Crimson') {
      ctx.fillStyle = '#a8161a'; ctx.fillRect(0, 0, w, h);
    } else {
      // England St. George Cross waving subtly
      ctx.fillStyle = '#ece6da'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#b31b21';
      ctx.fillRect(w * 0.43, 0, w * 0.14, h);
      ctx.fillRect(0, h * 0.40 + wave * 0.5, w, h * 0.18);
    }
    // Waving cloth shadow folds across flag
    for (let i = 0; i < 6; i++) {
      const x = w * (i / 5) + Math.sin(sec * 2.2 + i) * w * 0.02;
      const g = ctx.createLinearGradient(x - w * 0.09, 0, x + w * 0.09, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.5, 'rgba(0,0,0,0.18)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(x - w * 0.09, 0, w * 0.18, h);
    }
  }

  function drawSteamTrain(ctx, x, y, scale, color, sec) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;

    // 2 passenger coaches
    for (let c = 0; c < 2; c++) {
      const cx = -235 + c * 92;
      ctx.fillRect(cx, -32, 82, 26);
      ctx.fillRect(cx - 3, -36, 88, 5);
      // Warm cutout windows
      ctx.save(); ctx.globalCompositeOperation = 'destination-out';
      for (let k = 0; k < 4; k++) ctx.fillRect(cx + 9 + k * 18, -26, 11, 10);
      ctx.restore();
      ctx.beginPath(); ctx.arc(cx + 16, -2, 6, 0, Math.PI * 2); ctx.arc(cx + 66, -2, 6, 0, Math.PI * 2); ctx.fill();
    }
    // Coal tender
    ctx.fillRect(-52, -24, 42, 18);
    ctx.beginPath(); ctx.arc(-40, -2, 6, 0, Math.PI * 2); ctx.arc(-20, -2, 6, 0, Math.PI * 2); ctx.fill();
    // Locomotive cab + boiler + smokestack + cowcatcher
    ctx.fillRect(-4, -40, 26, 34);
    ctx.fillRect(22, -28, 42, 22);
    ctx.fillRect(48, -44, 10, 18);
    ctx.fillRect(44, -46, 18, 4);
    ctx.beginPath(); ctx.moveTo(64, -18); ctx.lineTo(78, -2); ctx.lineTo(64, -2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(10, -2, 9, 0, Math.PI * 2); ctx.arc(34, -2, 7, 0, Math.PI * 2); ctx.arc(54, -2, 6, 0, Math.PI * 2); ctx.fill();

    // Animated drifting steam puffs
    ctx.globalAlpha = 0.72;
    for (let p = 0; p < 5; p++) {
      const ph = ((sec * 2.1 + p * 0.22) % 1);
      ctx.globalAlpha = (1 - ph) * 0.55;
      ctx.beginPath();
      ctx.arc(50 - ph * 68, -50 - ph * 22 + Math.sin(ph * 6) * 4, 6 + ph * 14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const sec = clamp(time, 0, 1) * DURATION;
    const rayA = c.smtRayA || '#8e0b0a';
    const rayB = c.smtRayB || '#c4a619';
    const trainCol = c.smtTrainColor || '#ffe036';
    const portrait = c.smtPortrait ? loadImage(c.smtPortrait) : null;
    const customFlag = c.smtCustomFlag ? loadImage(c.smtCustomFlag) : null;
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;

    // 1. Vibrant spinning red & gold radial sunburst
    ctx.fillStyle = rayA; ctx.fillRect(0, 0, w, h);
    const ox = w * 0.14, oy = h * 0.56;
    const maxR = Math.hypot(w, h) * 1.1;
    const rays = 24, step = (Math.PI * 2) / rays;
    const rot = sec * 0.18;
    ctx.save(); ctx.translate(ox, oy);
    for (let i = 0; i < rays; i++) {
      if (i % 2 === 0) continue;
      ctx.fillStyle = rayB;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.arc(0, 0, maxR, rot + i * step, rot + (i + 0.52) * step);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // 2. Expanding Flag-Filled Stylized Country Map Morph (1.5 -> 7.2s)
    const mapP = smoother(span(sec, 1.4, 5.2));
    if (mapP > 0.01) {
      const mr = Math.min(w, h) * mix(0.08, 0.72, mapP);
      const mcx = w * mix(0.56, 0.58, mapP);
      const mcy = h * mix(0.24, 0.50, mapP);
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18;
      buildMapPath(ctx, mcx, mcy, mr);
      ctx.fillStyle = '#ece6da'; ctx.fill();
      ctx.clip();
      drawFlagPattern(ctx, w, h, sec, c.smtFlag || FLAGS[0], customFlag);
      ctx.restore();
      if (capture) capture({ id: 'flag-map', label: 'Flag Map Reveal', x: mcx, y: mcy, width: mr * 1.4, height: mr * 1.6, visible: true });
    }

    // 3. Left-side archival milestone card sliding out as map expands (0.0 -> 3.0s)
    const cardExit = smoother(span(sec, 1.2, 2.7));
    if (cardExit < 0.99) {
      const cw = w * 0.21, ch = h * 0.78;
      const cx = mix(w * 0.01, -cw * 1.3, cardExit);
      const cy = h * 0.06;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 16;
      ctx.fillStyle = '#e7d7b8'; ctx.fillRect(cx, cy, cw, ch);
      ctx.strokeStyle = '#6f5133'; ctx.lineWidth = 3; ctx.strokeRect(cx + 6, cy + 6, cw - 12, ch - 12);
      // Placeholder portrait frame
      ctx.fillStyle = '#2d241d';
      ctx.fillRect(cx + cw * 0.14, cy + ch * 0.08, cw * 0.72, ch * 0.42);
      if (ready(portrait)) {
        const fit = Math.max((cw * 0.72) / portrait.naturalWidth, (ch * 0.42) / portrait.naturalHeight);
        ctx.save(); ctx.beginPath(); ctx.rect(cx + cw * 0.14, cy + ch * 0.08, cw * 0.72, ch * 0.42); ctx.clip();
        ctx.drawImage(portrait, cx + cw * 0.5 - portrait.naturalWidth * fit * 0.5, cy + ch * 0.29 - portrait.naturalHeight * fit * 0.5, portrait.naturalWidth * fit, portrait.naturalHeight * fit);
        ctx.restore();
      } else {
        ctx.fillStyle = '#b99e77';
        ctx.beginPath(); ctx.arc(cx + cw * 0.5, cy + ch * 0.23, cw * 0.14, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + cw * 0.5, cy + ch * 0.43, cw * 0.24, ch * 0.12, 0, Math.PI, 0); ctx.fill();
      }
      ctx.fillStyle = '#8b1414';
      ctx.font = `900 ${(cw * 0.17).toFixed(1)}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillText(String(c.smtCardTitle || '100,000'), cx + cw * 0.5, cy + ch * 0.66);
      ctx.fillStyle = '#3a291a';
      ctx.font = `700 ${(cw * 0.095).toFixed(1)}px Georgia, serif`;
      ctx.fillText(String(c.smtCardSub || 'Tour Expansion'), cx + cw * 0.5, cy + ch * 0.77);
      ctx.restore();
      if (capture && cardExit < 0.2) capture({ id: 'milestone-card', label: 'Milestone Card', x: cx + cw * 0.5, y: cy + ch * 0.5, width: cw, height: ch, visible: true });
    }

    // 4. Golden horizon rail line + animated steam locomotive chugging across bottom!
    const trackY = h * 0.875;
    ctx.fillStyle = trainCol;
    ctx.fillRect(0, trackY, w, Math.max(2, h * 0.005));
    const tx = mix(w * 0.18, w * 1.18, sec / DURATION);
    const ts = Math.max(0.6, h / 420);
    drawSteamTrain(ctx, tx, trackY, ts, trainCol, sec);
    if (capture) capture({ id: 'steam-train', label: 'Steam Train Wipe', x: Math.min(w * 0.9, Math.max(w * 0.1, tx - 60 * ts)), y: trackY - 22 * ts, width: 220 * ts, height: 54 * ts, visible: true });
  }

  window.SunburstMapTrain = { id: 'sunburst-map-train', duration: DURATION, fields, draw };
})();
