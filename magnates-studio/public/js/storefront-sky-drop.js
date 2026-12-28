(() => {
  const DURATION = 6.2;
  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };

  const fields = [
    ['ssdSignTitle', 'Storefront main sign', 'YOUR GENERAL STORE'],
    ['ssdSignSub', 'Banner subtitle', 'EST. 1848'],
    ['ssdSkyTop', 'Sky top color', '#2b7ba8'],
    ['ssdSkyBot', 'Sky horizon color', '#9bd2e6'],
    ['ssdFacadeCol', 'Facade wood color', '#6b3a22'],
    ['ssdBuildingImg', 'Replace building cutout', 'image', null, null, '']
  ];

  const ready = im => im && im.complete && im.naturalWidth > 0;

  function drawCloud(ctx, cx, cy, r, alpha) {
    ctx.save();
    [[0, 0, 1], [-0.82, 0.22, 0.72], [0.82, 0.20, 0.78], [-0.32, -0.32, 0.65], [0.42, -0.22, 0.6]].forEach(([dx, dy, s]) => {
      const rx = cx + dx * r, ry = cy + dy * r, rr = r * s * 1.18;
      const g = ctx.createRadialGradient(rx, ry, 0, rx, ry, rr);
      g.addColorStop(0, `rgba(248,252,255,${alpha.toFixed(3)})`);
      g.addColorStop(0.55, `rgba(235,246,252,${(alpha * 0.52).toFixed(3)})`);
      g.addColorStop(1, 'rgba(220,240,250,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(rx, ry, rr, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  function drawPlaceholderStorefront(ctx, cx, cy, bw, bh, title, sub, facadeCol, customImg) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.shadowColor = 'rgba(0,0,0,0.34)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12;
    if (ready(customImg)) {
      const fit = Math.min(bw / customImg.naturalWidth, bh / customImg.naturalHeight);
      const dw = customImg.naturalWidth * fit, dh = customImg.naturalHeight * fit;
      ctx.drawImage(customImg, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore(); return;
    }

    const x0 = -bw * 0.5, y0 = -bh * 0.5;
    // Main timber storefront facade
    ctx.fillStyle = facadeCol; ctx.fillRect(x0, y0, bw, bh);
    // Decorative stepped cornice roof
    ctx.fillStyle = '#3e2112';
    ctx.fillRect(x0 - bw * 0.04, y0 - bh * 0.06, bw * 1.08, bh * 0.09);
    ctx.fillStyle = '#d4a65a';
    ctx.fillRect(x0 - bw * 0.02, y0 - bh * 0.02, bw * 1.04, bh * 0.02);

    // Cream arched sign banner
    const sy = y0 + bh * 0.14;
    ctx.fillStyle = '#e8cf9b'; ctx.fillRect(x0 + bw * 0.08, sy, bw * 0.84, bh * 0.18);
    ctx.strokeStyle = '#3e2112'; ctx.lineWidth = Math.max(2, bw * 0.01);
    ctx.strokeRect(x0 + bw * 0.10, sy + bh * 0.02, bw * 0.80, bh * 0.14);
    ctx.fillStyle = '#4e2012';
    ctx.font = `900 ${(bw * 0.052).toFixed(1)}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(title || 'GENERAL STORE').toUpperCase(), 0, sy + bh * 0.095);

    // Small subtitle plaque
    ctx.fillStyle = '#d9bf88'; ctx.fillRect(-bw * 0.28, y0 + bh * 0.36, bw * 0.56, bh * 0.085);
    ctx.fillStyle = '#7a1612';
    ctx.font = `800 ${(bw * 0.044).toFixed(1)}px Georgia, serif`;
    ctx.fillText(String(sub || 'EST. 1848').toUpperCase(), 0, y0 + bh * 0.405);

    // Dark doorway + side windows + wooden porch canopy & posts
    ctx.fillStyle = '#2a160c'; ctx.fillRect(x0 - bw * 0.05, y0 + bh * 0.48, bw * 1.10, bh * 0.07);
    ctx.fillStyle = '#140c08'; ctx.fillRect(-bw * 0.11, y0 + bh * 0.58, bw * 0.22, bh * 0.42);
    ctx.fillStyle = '#251a12';
    ctx.fillRect(x0 + bw * 0.10, y0 + bh * 0.60, bw * 0.20, bh * 0.26);
    ctx.fillRect(x0 + bw * 0.70, y0 + bh * 0.60, bw * 0.20, bh * 0.26);
    // Wooden porch pillars
    ctx.fillStyle = '#4d2b18';
    [x0 + bw * 0.02, -bw * 0.15, bw * 0.13, x0 + bw * 0.94].forEach(px => {
      ctx.fillRect(px, y0 + bh * 0.55, bw * 0.038, bh * 0.45);
    });
    // Bottom wooden boardwalk lip
    ctx.fillStyle = '#2b190f'; ctx.fillRect(x0 - bw * 0.06, y0 + bh * 0.97, bw * 1.12, bh * 0.05);
    ctx.restore();
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const sec = clamp(time, 0, 1) * DURATION;
    const customImg = c.ssdBuildingImg ? loadImage(c.ssdBuildingImg) : null;
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;

    // 1. Bright daytime cerulean sky (balances the dark/moody library!)
    const sg = ctx.createLinearGradient(0, 0, 0, h);
    sg.addColorStop(0, c.ssdSkyTop || '#2b7ba8');
    sg.addColorStop(0.70, c.ssdSkyBot || '#9bd2e6');
    sg.addColorStop(1, '#d9eef5');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, w, h);

    // Drifting soft volumetric clouds
    const drift = sec * w * 0.028;
    drawCloud(ctx, (w * 0.22 + drift) % (w * 1.3) - w * 0.15, h * 0.22, h * 0.16, 0.42);
    drawCloud(ctx, (w * 0.78 + drift * 0.65) % (w * 1.3) - w * 0.15, h * 0.34, h * 0.22, 0.52);
    drawCloud(ctx, (w * 0.52 + drift * 0.4) % (w * 1.3) - w * 0.15, h * 0.68, h * 0.18, 0.32);

    // 2. Pullback & Sky-Detach Progression (0.0 -> 2.8s ground level -> 2.8 -> 6.2s floats up in sky!)
    const liftP = smoother(span(sec, 1.35, 5.40));
    const groundAlpha = 1 - smoother(span(sec, 2.25, 3.85));

    if (groundAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = groundAlpha;
      // Warm sunlit western street fading smoothly away below the rising facade!
      const gy = h * mix(0.76, 1.28, liftP);
      const gg = ctx.createLinearGradient(0, gy, 0, h + 100);
      gg.addColorStop(0, '#c89b62'); gg.addColorStop(1, '#8c6234');
      ctx.fillStyle = gg; ctx.fillRect(0, gy, w, h * 0.6);
      // Flanking silhouette town buildings separating outward
      ctx.fillStyle = '#4e3522';
      ctx.fillRect(-w * 0.05 - liftP * w * 0.38, gy - h * 0.38, w * 0.28, h * 0.42);
      ctx.fillRect(w * 0.77 + liftP * w * 0.38, gy - h * 0.42, w * 0.28, h * 0.46);
      ctx.restore();
    }

    // 3. Hero Storefront pulling dramatically back to float cleanly in open sky!
    const bw = w * mix(0.62, 0.26, liftP);
    const bh = h * mix(0.66, 0.38, liftP);
    const bcy = h * mix(0.50, 0.38, liftP);
    drawPlaceholderStorefront(
      ctx, w * 0.50, bcy, bw, bh,
      c.ssdSignTitle || 'GENERAL STORE',
      c.ssdSignSub || 'EST. 1848',
      c.ssdFacadeCol || '#6b3a22',
      customImg
    );

    if (capture) {
      capture({ id: 'storefront-facade', label: 'Storefront Cutout', x: w * 0.5, y: bcy, width: bw, height: bh, visible: true });
    }
  }

  window.StorefrontSkyDrop = { id: 'storefront-sky-drop', duration: DURATION, fields, draw };
})();
