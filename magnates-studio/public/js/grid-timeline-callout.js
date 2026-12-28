(() => {
  const DURATION = 6.2;
  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t), 3);

  const PRESETS = {
    'Golden Grid (Classic)': { bg: '#050504', grid: 'rgba(255,230,175,0.13)', text: '#ffe89c', glow: '255,204,72', trend: '#d96a22', baseLine: '#2ed66a', billBg: '#d8dfc8', billInk: '#2f4528' },
    'Midnight Finance (Cyan)': { bg: '#040810', grid: 'rgba(130,210,255,0.14)', text: '#e0f2fe', glow: '56,189,248', trend: '#ef4444', baseLine: '#38bdf8', billBg: '#dbeafe', billInk: '#1e3a5f' },
    'Crisis Red (Crash)': { bg: '#0b0405', grid: 'rgba(255,140,140,0.13)', text: '#fecaca', glow: '239,68,68', trend: '#ff3b30', baseLine: '#f59e0b', billBg: '#e7e0d4', billInk: '#5c2620' }
  };
  const PRESET_NAMES = Object.keys(PRESETS);

  const fields = [
    ['gtPreset', 'Color preset', PRESET_NAMES],
    ['gtTimeText', 'Opening timeline text', 'OVER A DECADE'],
    ['gtAmountText', 'Callout amount / stat', '$ 15,000'],
    ['gtShowBills', 'Fanned banknotes', ['On', 'Off']],
    ['gtShowTrend', 'Zig-zag trendline', ['On', 'Off']],
    ['gtAccent', 'Circle & glow color', '#f0cf5b'],
    ['gtBillImg', 'Replace banknote photo', 'image', null, null, '']
  ];

  const ready = im => im && im.complete && im.naturalWidth > 0;

  function drawProceduralBill(ctx, bw, bh, preset, customBill) {
    if (ready(customBill)) {
      ctx.drawImage(customBill, -bw * 0.5, -bh * 0.5, bw, bh);
      return;
    }
    ctx.fillStyle = preset.billBg;
    ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
    ctx.strokeStyle = preset.billInk;
    ctx.lineWidth = Math.max(1.5, bh * 0.045);
    ctx.strokeRect(-bw * 0.44, -bh * 0.40, bw * 0.88, bh * 0.80);
    // Corner denominations + center oval seal
    ctx.fillStyle = preset.billInk;
    ctx.beginPath(); ctx.ellipse(0, 0, bh * 0.34, bh * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = preset.billBg;
    ctx.font = `700 ${(bh * 0.36).toFixed(1)}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('$', 0, 1);
    ctx.fillStyle = preset.billInk;
    ctx.font = `700 ${(bh * 0.18).toFixed(1)}px Georgia, serif`;
    ctx.fillText('100', -bw * 0.33, -bh * 0.24);
    ctx.fillText('100', bw * 0.33, bh * 0.26);
  }

  function drawBillFan(ctx, cx, cy, count, startAng, endAng, radius, bw, bh, preset, customBill) {
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < count; i++) {
      const f = count === 1 ? 0.5 : i / (count - 1);
      const a = mix(startAng, endAng, f);
      ctx.save();
      ctx.rotate(a);
      ctx.translate(0, -radius);
      ctx.rotate(Math.PI * 0.5);
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 10;
      drawProceduralBill(ctx, bw, bh, preset, customBill);
      ctx.restore();
    }
    ctx.restore();
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const preset = PRESETS[c.gtPreset] || PRESETS[PRESET_NAMES[0]];
    const sec = clamp(time, 0, 1) * DURATION;
    const accent = c.gtAccent || preset.text;
    const customBill = c.gtBillImg ? loadImage(c.gtBillImg) : null;
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;

    // 1. Dark curved perspective grid backdrop (slightly zooming in continuously)
    ctx.fillStyle = preset.bg;
    ctx.fillRect(0, 0, w, h);
    const gZoom = mix(1.0, 1.12, smoother(sec / DURATION));
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(gZoom, gZoom);
    ctx.translate(-w * 0.5, -h * 0.5);
    ctx.strokeStyle = preset.grid;
    ctx.lineWidth = Math.max(1, h * 0.0022);
    const cols = 12, rows = 7;
    for (let i = -1; i <= cols + 1; i++) {
      const x = (w / cols) * i;
      const bend = (i - cols * 0.5) * w * 0.016;
      ctx.beginPath(); ctx.moveTo(x, -h * 0.1); ctx.quadraticCurveTo(x + bend, h * 0.5, x, h * 1.1); ctx.stroke();
    }
    for (let j = -1; j <= rows + 1; j++) {
      const y = (h / rows) * j;
      const bend = (j - rows * 0.5) * h * 0.022;
      ctx.beginPath(); ctx.moveTo(-w * 0.1, y); ctx.quadraticCurveTo(w * 0.5, y + bend, w * 1.1, y); ctx.stroke();
    }
    ctx.restore();

    // 2. Green baseline + dramatic orange-red zig-zag crash trendline (0.0 -> 2.8s)
    if (c.gtShowTrend !== 'Off' && sec < 3.4) {
      const tP = easeOutCubic(span(sec, 0.0, 2.2));
      const tFade = 1 - smooth(span(sec, 2.3, 3.3));
      ctx.save();
      ctx.globalAlpha = 0.85 * tFade;
      ctx.strokeStyle = preset.baseLine;
      ctx.lineWidth = Math.max(1.5, h * 0.004);
      ctx.beginPath(); ctx.moveTo(0, h * 0.30); ctx.lineTo(w, h * 0.30); ctx.stroke();

      const pts = [[0, 0.08], [0.22, 0.30], [0.34, 0.25], [0.46, 0.38], [0.58, 0.44], [0.76, 0.72], [1.0, 0.96]];
      const totalSeg = Math.max(1, Math.floor((pts.length - 1) * tP));
      ctx.strokeStyle = preset.trend;
      ctx.lineWidth = Math.max(3, h * 0.012);
      ctx.lineJoin = 'round';
      ctx.shadowColor = preset.trend; ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(w * pts[0][0], h * pts[0][1]);
      for (let i = 1; i <= totalSeg; i++) ctx.lineTo(w * pts[i][0], h * pts[i][1]);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Opening glowing serif timeline text ("OVER A DECADE") + gold laser underline (0.0 -> 3.0s)
    const timeFade = 1 - smooth(span(sec, 2.0, 2.95));
    if (timeFade > 0.02) {
      const tSlide = easeOutCubic(span(sec, 0.0, 1.3));
      const fs = Math.max(20, h * 0.085);
      ctx.save();
      ctx.globalAlpha = timeFade;
      ctx.font = `italic 600 ${fs.toFixed(1)}px "Georgia", serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const tx = w * mix(0.56, 0.50, tSlide);
      ctx.shadowColor = `rgba(${preset.glow}, 0.7)`; ctx.shadowBlur = 16;
      ctx.fillStyle = accent;
      ctx.fillText(String(c.gtTimeText || 'OVER A DECADE').toUpperCase(), tx, h * 0.50);

      // Sweeping glowing laser strike line
      const lp = easeOutCubic(span(sec, 0.15, 1.45));
      ctx.strokeStyle = '#fff6d6';
      ctx.lineWidth = Math.max(3, h * 0.012);
      ctx.shadowColor = `rgba(${preset.glow}, 0.95)`; ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.moveTo(w * 0.08, h * 0.53);
      ctx.lineTo(w * mix(0.08, 0.44, lp), h * 0.53);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Hero stat counter ("$ 15,000") + fanned banknotes + hand-drawn golden oval (2.1 -> 6.2s)
    if (sec >= 2.05) {
      const numIn = easeOutCubic(span(sec, 2.05, 2.95));
      const fanIn = easeOutCubic(span(sec, 2.95, 3.85));
      const ovalP = smoother(span(sec, 3.35, 4.65));
      const scale = mix(0.86, 1.06, smoother(span(sec, 2.05, 6.2)));

      if (c.gtShowBills !== 'Off' && fanIn > 0.01) {
        const off = w * mix(0.24, 0.0, fanIn);
        drawBillFan(ctx, -w * 0.05 - off, h * 0.64, 7, -0.25, 1.15, h * 0.40, w * 0.16, h * 0.125, preset, customBill);
        drawBillFan(ctx, w * 1.05 + off, h * 0.64, 7, -1.15, 0.25, h * 0.40, w * 0.16, h * 0.125, preset, customBill);
      }

      const statText = String(c.gtAmountText || '$ 15,000');
      const fs = Math.max(28, h * 0.118) * scale;
      ctx.save();
      ctx.globalAlpha = numIn;
      ctx.font = `italic 800 ${fs.toFixed(1)}px "Georgia", serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.shadowColor = `rgba(${preset.glow}, 0.95)`; ctx.shadowBlur = 24;
      ctx.fillStyle = '#fff9e6';
      ctx.fillText(statText, w * 0.50, h * 0.50);
      ctx.shadowBlur = 6; ctx.fillStyle = accent;
      ctx.fillText(statText, w * 0.50, h * 0.50);
      ctx.restore();

      // Animated hand-drawn golden oval ring sweeping around the stat!
      if (ovalP > 0.02) {
        const rx = w * 0.255 * scale;
        const ry = h * 0.195 * scale;
        const steps = 48;
        const maxI = Math.max(2, Math.floor(steps * ovalP));
        ctx.save();
        ctx.translate(w * 0.50, h * 0.50);
        ctx.rotate(-0.04);
        ctx.strokeStyle = accent;
        ctx.lineWidth = Math.max(4, h * 0.016);
        ctx.lineCap = 'round';
        ctx.shadowColor = `rgba(${preset.glow}, 0.72)`; ctx.shadowBlur = 12;
        ctx.beginPath();
        for (let i = 0; i <= maxI; i++) {
          const a = -0.35 + (i / steps) * Math.PI * 2.08;
          const wob = 1 + Math.sin(i * 0.7) * 0.018;
          const px = Math.cos(a) * rx * wob;
          const py = Math.sin(a) * ry * wob;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }

      if (capture) {
        capture({ id: 'stat-callout', label: 'Dollar Stamp Callout', x: w * 0.5, y: h * 0.5, width: w * 0.54, height: h * 0.42, visible: true });
      }
    }

    // Subtle vignette
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.18, w * 0.5, h * 0.5, w * 0.76);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.58)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
  }

  window.GridTimelineCallout = { id: 'grid-timeline-callout', duration: DURATION, fields, draw };
})();
