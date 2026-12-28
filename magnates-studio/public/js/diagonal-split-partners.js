(() => {
  const DURATION = 6.5;
  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t), 3);

  const fields = [
    ['dspTopText', 'Background top line', 'THE NEXT'],
    ['dspBgWord', 'Giant background word', 'YEARS'],
    ['dspBadge', 'Lower-third badge', '50:50 partners'],
    ['dspRayA', 'Sunburst ray A', '#9c0908'],
    ['dspRayB', 'Sunburst ray B', '#d6a418'],
    ['dspBadgeBg', 'Badge fill color', '#9e0e10'],
    ['dspLeftImg', 'Left partner portrait', 'image', null, null, ''],
    ['dspRightImg', 'Right partner portrait', 'image', null, null, '']
  ];

  const ready = im => im && im.complete && im.naturalWidth > 0;

  function drawPortraitCard(ctx, cx, cy, cw, ch, img, sideLabel) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.58)'; ctx.shadowBlur = 18;
    ctx.fillStyle = '#242424'; ctx.fillRect(cx - cw * 0.5, cy - ch * 0.5, cw, ch);
    ctx.beginPath(); ctx.rect(cx - cw * 0.5, cy - ch * 0.5, cw, ch); ctx.clip();
    if (ready(img)) {
      ctx.filter = 'grayscale(1) contrast(1.12)';
      const fit = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      ctx.drawImage(img, cx - img.naturalWidth * fit * 0.5, cy - img.naturalHeight * fit * 0.5, img.naturalWidth * fit, img.naturalHeight * fit);
      ctx.filter = 'none';
    } else {
      // Crisp vintage monochrome bust silhouette placeholder
      const bg = ctx.createLinearGradient(0, cy - ch * 0.5, 0, cy + ch * 0.5);
      bg.addColorStop(0, '#5a5a5a'); bg.addColorStop(1, '#1d1d1d');
      ctx.fillStyle = bg; ctx.fillRect(cx - cw * 0.5, cy - ch * 0.5, cw, ch);
      ctx.fillStyle = '#0e0e0e';
      ctx.beginPath(); ctx.arc(cx, cy - ch * 0.14, cw * 0.21, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx, cy + ch * 0.34, cw * 0.38, ch * 0.30, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.font = `700 ${(cw * 0.10).toFixed(1)}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(sideLabel, cx, cy + ch * 0.10);
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    ctx.strokeRect(cx - cw * 0.5, cy - ch * 0.5, cw, ch);
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const sec = clamp(time, 0, 1) * DURATION;
    const leftImg = c.dspLeftImg ? loadImage(c.dspLeftImg) : null;
    const rightImg = c.dspRightImg ? loadImage(c.dspRightImg) : null;
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;

    if (sec < 1.65) {
      // ACT 1: Atmospheric B&W cloudy charcoal intro with framed archive card
      ctx.fillStyle = '#1b1c1f'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 12; i++) {
        const cx = ((i * 0.19 + sec * 0.03) % 1.2 - 0.1) * w;
        const cy = (Math.sin(i * 2.3) * 0.4 + 0.5) * h;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.22);
        g.addColorStop(0, 'rgba(90,94,98,0.28)'); g.addColorStop(1, 'rgba(20,20,22,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, w * 0.22, 0, Math.PI * 2); ctx.fill();
      }
      const p = smoother(span(sec, 0, 1.55));
      const fw = w * mix(0.56, 0.62, p), fh = h * mix(0.72, 0.80, p);
      drawPortraitCard(ctx, w * 0.5, h * 0.5, fw, fh, leftImg, 'ARCHIVE INTRO');
      return;
    }

    // ACT 2 (1.65 -> 6.5s): Crimson & gold marquee lightbulb sunburst + dual portraits + 50:50 badge!
    const reveal = easeOutCubic(span(sec, 1.65, 2.35));
    const rA = c.dspRayA || '#9c0908', rB = c.dspRayB || '#d6a418';
    ctx.fillStyle = rA; ctx.fillRect(0, 0, w, h);
    const rays = 16, step = (Math.PI * 2) / rays;
    const rot = (sec - 1.65) * 0.14;
    const maxR = Math.hypot(w, h) * 0.85;
    ctx.save(); ctx.translate(w * 0.5, h * 0.5);
    for (let i = 0; i < rays; i++) {
      if (i % 2 === 0) {
        ctx.fillStyle = rB;
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.arc(0, 0, maxR, rot + i * step, rot + (i + 0.5) * step);
        ctx.closePath(); ctx.fill();
      }
      // Iconic white glowing marquee dots lining spoke boundaries!
      const ba = rot + i * step;
      for (let d = 1; d <= 4; d++) {
        const dr = d * Math.min(w, h) * 0.16;
        ctx.fillStyle = '#fff9df';
        ctx.beginPath(); ctx.arc(Math.cos(ba) * dr, Math.sin(ba) * dr, Math.max(2.5, h * 0.011), 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();

    // Giant white serif background typography ("THE NEXT" / "YEARS")
    ctx.save();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 12;
    ctx.font = `700 ${(h * 0.075).toFixed(1)}px Georgia, serif`;
    ctx.fillText(String(c.dspTopText || 'THE NEXT').toUpperCase(), w * 0.50, h * 0.30);
    ctx.font = `900 ${(h * 0.24).toFixed(1)}px Georgia, serif`;
    ctx.fillText(String(c.dspBgWord || 'YEARS').toUpperCase(), w * 0.50, h * 0.50);
    ctx.restore();

    // Dual monochrome portrait cards sliding inward from left & right!
    const pIn = easeOutCubic(span(sec, 2.05, 3.15));
    const cw = w * 0.28, ch = h * 0.84;
    const lx = mix(-cw, w * 0.34, pIn);
    const rx = mix(w + cw, w * 0.66, pIn);
    drawPortraitCard(ctx, lx, h * 0.54, cw, ch, leftImg, 'PARTNER 1');
    drawPortraitCard(ctx, rx, h * 0.54, cw, ch, rightImg, 'PARTNER 2');
    if (capture) {
      capture({ id: 'partner-left', label: 'Left Portrait', x: lx, y: h * 0.54, width: cw, height: ch, visible: true });
      capture({ id: 'partner-right', label: 'Right Portrait', x: rx, y: h * 0.54, width: cw, height: ch, visible: true });
    }

    // Crisp crimson lower-third ribbon badge ("50:50 partners")
    const badgeIn = easeOutCubic(span(sec, 3.15, 3.85));
    if (badgeIn > 0.02) {
      const bw = w * 0.64, bh = h * 0.145;
      const by = mix(h * 1.15, h * 0.80, badgeIn);
      ctx.save();
      ctx.fillStyle = c.dspBadgeBg || '#9e0e10';
      ctx.shadowColor = 'rgba(0,0,0,0.52)'; ctx.shadowBlur = 16;
      ctx.fillRect(w * 0.5 - bw * 0.5, by - bh * 0.5, bw, bh);
      ctx.fillStyle = '#fff5dc';
      ctx.font = `800 ${(bh * 0.62).toFixed(1)}px Georgia, serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(c.dspBadge || '50:50 partners'), w * 0.5, by + 2);
      ctx.restore();
      if (capture) capture({ id: 'split-badge', label: 'Lower-Third Badge', x: w * 0.5, y: by, width: bw, height: bh, visible: true });
    }

    // Smooth flash fade between Act 1 and Act 2
    if (reveal < 1) {
      ctx.fillStyle = `rgba(255,248,225,${((1 - reveal) * 0.55).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  window.DiagonalSplitPartners = { id: 'diagonal-split-partners', duration: DURATION, fields, draw };
})();
