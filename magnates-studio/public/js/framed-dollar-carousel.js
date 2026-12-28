(() => {
  const DURATION = 6.5;
  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeOutBack = t => { const x = clamp(t); const c1 = 1.70158; return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

  const fields = [
    ['fdcSymbol', 'Plaque symbol', '$'],
    ['fdcBigTotal', 'Final slam counter', '$90,000'],
    ['fdcRayA', 'Sunburst ray A', '#b85028'],
    ['fdcRayB', 'Sunburst ray B', '#e2ac78'],
    ['fdcTotalColor', 'Counter fill color', '#ffe038'],
    ['fdcHandImg', 'Replace hand cutout', 'image', null, null, ''],
    ['fdcBillImg', 'Replace held banknote', 'image', null, null, '']
  ];

  const ready = im => im && im.complete && im.naturalWidth > 0;

  function drawOrnateFrame(ctx, cx, cy, fw, fh, sym) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.shadowColor = 'rgba(0,0,0,0.52)'; ctx.shadowBlur = 16;
    ctx.fillStyle = '#3c291b'; ctx.fillRect(-fw * 0.5, -fh * 0.5, fw, fh);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#9c784d'; ctx.lineWidth = Math.max(3, fw * 0.04);
    ctx.strokeRect(-fw * 0.44, -fh * 0.44, fw * 0.88, fh * 0.88);
    ctx.strokeStyle = '#5c4129'; ctx.lineWidth = Math.max(2, fw * 0.025);
    ctx.strokeRect(-fw * 0.39, -fh * 0.39, fw * 0.78, fh * 0.78);
    ctx.fillStyle = '#f8f6f0'; ctx.fillRect(-fw * 0.36, -fh * 0.36, fw * 0.72, fh * 0.72);
    ctx.fillStyle = '#25231f';
    ctx.font = `900 ${(fh * 0.54).toFixed(1)}px "Impact", "Arial Black", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(sym || '$'), 0, 4);
    ctx.restore();
  }

  function drawPlaceholderHand(ctx, w, h, sec, customHand) {
    if (ready(customHand)) {
      const hh = h * 0.36;
      const hw = hh * (customHand.naturalWidth / Math.max(1, customHand.naturalHeight));
      ctx.drawImage(customHand, w * 0.02, h - hh + h * 0.04, hw, hh);
      return;
    }
    // Clean shaded monochrome sculptural palm placeholder
    ctx.save();
    const bob = Math.sin(sec * 1.9) * h * 0.01;
    ctx.translate(0, bob);
    const hg = ctx.createLinearGradient(0, h * 0.72, w * 0.55, h);
    hg.addColorStop(0, '#c8c4be'); hg.addColorStop(0.55, '#e8e4dc'); hg.addColorStop(1, '#585450');
    ctx.fillStyle = hg;
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.96);
    ctx.quadraticCurveTo(w * 0.14, h * 0.85, w * 0.25, h * 0.84);
    ctx.quadraticCurveTo(w * 0.38, h * 0.78, w * 0.54, h * 0.78);
    ctx.quadraticCurveTo(w * 0.58, h * 0.82, w * 0.45, h * 0.86);
    ctx.quadraticCurveTo(w * 0.32, h * 0.93, w * 0.12, h);
    ctx.lineTo(0, h);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawHeldNote(ctx, cx, cy, bw, bh, customBill) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.shadowColor = 'rgba(0,0,0,0.58)'; ctx.shadowBlur = 22;
    if (ready(customBill)) {
      ctx.drawImage(customBill, -bw * 0.5, -bh * 0.5, bw, bh);
    } else {
      ctx.fillStyle = '#dde0d2'; ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
      ctx.strokeStyle = '#33402b'; ctx.lineWidth = Math.max(2, bh * 0.03);
      ctx.strokeRect(-bw * 0.46, -bh * 0.42, bw * 0.92, bh * 0.84);
      ctx.fillStyle = '#2e3828';
      ctx.beginPath(); ctx.ellipse(0, 0, bh * 0.32, bh * 0.36, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#dde0d2';
      ctx.beginPath(); ctx.arc(0, -bh * 0.06, bh * 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, bh * 0.18, bh * 0.18, bh * 0.12, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#2e3828';
      ctx.font = `800 ${(bh * 0.18).toFixed(1)}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillText('100', -bw * 0.36, -bh * 0.25);
      ctx.fillText('100', bw * 0.36, -bh * 0.25);
      ctx.fillText('100', -bw * 0.36, bh * 0.34);
      ctx.fillText('100', bw * 0.36, bh * 0.34);
    }
    ctx.restore();
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const sec = clamp(time, 0, 1) * DURATION;
    const customHand = c.fdcHandImg ? loadImage(c.fdcHandImg) : null;
    const customBill = c.fdcBillImg ? loadImage(c.fdcBillImg) : null;
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;

    // 1. Tight spinning warm burnt-orange sunburst
    ctx.fillStyle = c.fdcRayA || '#b85028'; ctx.fillRect(0, 0, w, h);
    const rays = 36, step = (Math.PI * 2) / rays;
    const maxR = Math.hypot(w, h) * 0.8;
    const rot = sec * 0.16;
    ctx.save(); ctx.translate(w * 0.5, h * 0.5);
    for (let i = 0; i < rays; i += 2) {
      ctx.fillStyle = c.fdcRayB || '#e2ac78';
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.arc(0, 0, maxR, rot + i * step, rot + (i + 0.5) * step);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // Classic wavy carnival ribbon borders top & bottom
    const drawRibbon = (yBase, flip) => {
      ctx.save();
      ctx.fillStyle = '#8b1414';
      ctx.fillRect(0, flip ? yBase - h * 0.08 : yBase, w, h * 0.08);
      ctx.fillStyle = '#f3ebd8';
      ctx.beginPath();
      ctx.moveTo(0, yBase);
      for (let i = 0; i <= 10; i++) {
        const x = (w / 10) * i;
        ctx.lineTo(x, yBase + (flip ? -1 : 1) * (h * 0.045 + Math.sin(i * 1.4 + sec * 2) * h * 0.02));
      }
      ctx.lineTo(w, yBase); ctx.closePath(); ctx.fill();
      ctx.restore();
    };
    drawRibbon(0, false);
    drawRibbon(h, true);

    // 2. Horizontal rail of 4 gold-framed "$" plaques splitting outward (0.0 -> 3.8s)
    const splitP = smoother(span(sec, 2.3, 3.8));
    if (splitP < 0.99) {
      const fw = w * 0.24, fh = h * 0.56;
      const slideRail = mix(0.18, -0.04, smoother(span(sec, 0, 2.2)));
      const basePositions = [-0.28, 0.0, 0.28, 0.56];
      basePositions.forEach((bp, i) => {
        const side = i < 2 ? -1 : 1;
        const cx = w * (0.5 + bp + slideRail + side * 0.62 * splitP);
        drawOrnateFrame(ctx, cx, h * 0.49, fw, fh, c.fdcSymbol || '$');
      });
      if (capture && splitP < 0.3) capture({ id: 'dollar-carousel', label: 'Framed $ Carousel', x: w * 0.5, y: h * 0.49, width: w * 0.85, height: fh, visible: true });
    }

    // 3. Giant bold yellow counter ("$90,000") + crisp held banknote slam (3.25 -> 6.5s)
    if (sec >= 3.25) {
      const pop = easeOutBack(span(sec, 3.25, 4.15));
      const total = String(c.fdcBigTotal || '$90,000');
      const fs = Math.max(44, h * 0.30) * mix(0.75, 1.0, clamp(pop));
      ctx.save();
      ctx.globalAlpha = clamp(span(sec, 3.25, 3.65));
      ctx.font = `900 ${fs.toFixed(1)}px "Impact", "Arial Black", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = c.fdcTotalColor || '#ffe038';
      ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18;
      ctx.fillText(total, w * 0.5, h * 0.36);
      ctx.restore();

      const billIn = easeOutBack(span(sec, 3.65, 4.45));
      const bw = w * 0.38 * clamp(billIn, 0.2, 1.05);
      drawHeldNote(ctx, w * 0.50, h * mix(0.84, 0.65, clamp(billIn)), bw, bw * 0.44, customBill);
      if (capture) capture({ id: 'big-total', label: 'Final Amount Slam', x: w * 0.5, y: h * 0.36, width: w * 0.82, height: h * 0.36, visible: true });
    }

    // 4. Shaded monochrome placeholder palm anchoring foreground
    drawPlaceholderHand(ctx, w, h, sec, customHand);
  }

  window.FramedDollarCarousel = { id: 'framed-dollar-carousel', duration: DURATION, fields, draw };
})();
