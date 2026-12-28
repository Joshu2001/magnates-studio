(() => {
  const DURATION = 9.5;
  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeInCubic = t => Math.pow(clamp(t), 3);
  const easeOutBack = t => {
    const x = clamp(t);
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };

  const THEMES = {
    'Classic Crimson vs Emerald': {
      bgDark: '#0c0606', rayA: '#130908', rayB: '#321814',
      bar1Top: '#ff231c', bar1Bot: '#8f0805', bar1Glow: '255, 52, 38',
      bar2Top: '#24ff42', bar2Bot: '#0a7a1d', bar2Glow: '38, 255, 86',
      flare: '68, 178, 255', beam: '160, 224, 255',
      paperBase: '#e4caa0', paperEdge: '#b89464', ink: '#291c12',
      stamp: '#23180f', woodA: '#3a2315', woodB: '#1d1109'
    },
    'Midnight Before vs After': {
      bgDark: '#060a12', rayA: '#0a111d', rayB: '#16253b',
      bar1Top: '#f97316', bar1Bot: '#9a3412', bar1Glow: '249, 115, 22',
      bar2Top: '#38bdf8', bar2Bot: '#0369a1', bar2Glow: '56, 189, 248',
      flare: '186, 230, 253', beam: '224, 242, 254',
      paperBase: '#ece8df', paperEdge: '#c5bfb2', ink: '#1e242c',
      stamp: '#0c4a6e', woodA: '#1c2430', woodB: '#0f141c'
    },
    'Burn vs Revenue (Finance)': {
      bgDark: '#090909', rayA: '#101010', rayB: '#262118',
      bar1Top: '#ef4444', bar1Bot: '#7f1d1d', bar1Glow: '239, 68, 68',
      bar2Top: '#facc15', bar2Bot: '#a16207', bar2Glow: '250, 204, 21',
      flare: '254, 240, 138', beam: '254, 249, 195',
      paperBase: '#e8d7b9', paperEdge: '#b99c6e', ink: '#1c1917',
      stamp: '#7f1d1d', woodA: '#2b1e14', woodB: '#17100b'
    },
    'Rival Brands (Cobalt vs Gold)': {
      bgDark: '#080714', rayA: '#0d0b1f', rayB: '#201a3d',
      bar1Top: '#60a5fa', bar1Bot: '#1e40af', bar1Glow: '96, 165, 250',
      bar2Top: '#f59e0b', bar2Bot: '#b45309', bar2Glow: '245, 158, 11',
      flare: '219, 234, 254', beam: '254, 243, 199',
      paperBase: '#ede2cc', paperEdge: '#bfa77e', ink: '#1e1b2e',
      stamp: '#92400e', woodA: '#261b20', woodB: '#150f12'
    }
  };
  const THEME_NAMES = Object.keys(THEMES);
  const MOTION_MODES = ['Bar Race → Contract Fold', 'Bars Only (Extended Hold)', 'Contract Only Reveal'];

  const range = (key, label, min, max, value, step = 0.05) => [key, label, min, max, step, value];
  const photo = (key, label) => [key, label, 'image', null, null, ''];

  const fields = [
    ['dcTheme', 'Color preset', THEME_NAMES],
    ['dcMotion', 'Sequence mode', MOTION_MODES],
    ['dcPrefix', 'Currency / prefix', '$'],
    ['dcBar1Val', 'Bar 1 target value', '10000'],
    ['dcBar1Label', 'Bar 1 label (optional)', ''],
    ['dcBar2Val', 'Bar 2 target value', '28000'],
    ['dcBar2Label', 'Bar 2 label (optional)', ''],
    ['dcDocTitle', 'Document title', 'CONTRACT'],
    ['dcSignature', 'Handwritten signature', 'P.T Barnum'],
    ['dcStamp', 'Final stamp word', 'PAID'],
    range('dcRaySpeed', 'Sunburst spin speed', 0, 2.0, 1.0, 0.05),
    range('dcFlare', 'Laser flare intensity', 0, 1.6, 1.0, 0.05),
    range('dcTilt', 'Contract resting tilt', -12, 12, 3, 0.5),
    photo('dcCustomBg', 'Custom table / bg photo'),
    photo('dcCustomDoc', 'Custom document image')
  ];

  // Cached procedural textures so rendering at 60fps stays silky fast
  const texCache = {};

  function getWoodTexture(themeKey, theme) {
    const k = 'wood_' + themeKey;
    if (texCache[k]) return texCache[k];
    const c = document.createElement('canvas');
    c.width = 640; c.height = 360;
    const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 0, c.height);
    bg.addColorStop(0, theme.woodB);
    bg.addColorStop(0.5, theme.woodA);
    bg.addColorStop(1, theme.woodB);
    g.fillStyle = bg;
    g.fillRect(0, 0, c.width, c.height);

    // Horizontal wood planks + organic grain fibers
    let seed = 140614;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const planks = 6;
    const ph = c.height / planks;
    for (let p = 0; p < planks; p++) {
      const y0 = p * ph;
      g.fillStyle = `rgba(255, 210, 165, ${(0.03 + rnd() * 0.05).toFixed(3)})`;
      g.fillRect(0, y0, c.width, ph);
      // Plank seam
      g.fillStyle = 'rgba(0,0,0,0.45)';
      g.fillRect(0, y0, c.width, 2);
      g.fillStyle = 'rgba(255,220,180,0.06)';
      g.fillRect(0, y0 + 2, c.width, 1);
      // Wood grain streaks
      for (let i = 0; i < 42; i++) {
        const gy = y0 + rnd() * ph;
        g.strokeStyle = rnd() > 0.35
          ? `rgba(12, 6, 3, ${(0.09 + rnd() * 0.16).toFixed(3)})`
          : `rgba(230, 175, 118, ${(0.04 + rnd() * 0.07).toFixed(3)})`;
        g.lineWidth = 0.8 + rnd() * 1.6;
        g.beginPath();
        const wave = (rnd() - 0.5) * 6;
        g.moveTo(0, gy);
        g.bezierCurveTo(c.width * 0.3, gy + wave, c.width * 0.7, gy - wave, c.width, gy + (rnd() - 0.5) * 4);
        g.stroke();
      }
    }
    texCache[k] = c;
    return c;
  }

  function getPaperTexture(themeKey, theme) {
    const k = 'paper_' + themeKey;
    if (texCache[k]) return texCache[k];
    const c = document.createElement('canvas');
    c.width = 400; c.height = 560;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(c.width * 0.5, c.height * 0.45, c.width * 0.12, c.width * 0.5, c.height * 0.5, c.height * 0.65);
    rg.addColorStop(0, theme.paperBase);
    rg.addColorStop(0.75, theme.paperBase);
    rg.addColorStop(1, theme.paperEdge);
    g.fillStyle = rg;
    g.fillRect(0, 0, c.width, c.height);

    let seed = 88421;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    // Subtle aged foxing speckles & paper fiber grain
    for (let i = 0; i < 1800; i++) {
      const px = rnd() * c.width;
      const py = rnd() * c.height;
      const a = 0.015 + rnd() * 0.045;
      g.fillStyle = rnd() > 0.45 ? `rgba(74, 48, 22, ${a.toFixed(3)})` : `rgba(255, 248, 232, ${a.toFixed(3)})`;
      g.fillRect(px, py, 1 + rnd() * 2.2, 1 + rnd() * 2.2);
    }
    for (let i = 0; i < 14; i++) {
      const bx = rnd() * c.width, by = rnd() * c.height, br = 18 + rnd() * 48;
      const bg = g.createRadialGradient(bx, by, 0, bx, by, br);
      bg.addColorStop(0, `rgba(116, 78, 38, ${(0.04 + rnd() * 0.06).toFixed(3)})`);
      bg.addColorStop(1, 'rgba(116, 78, 38, 0)');
      g.fillStyle = bg;
      g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
    }
    texCache[k] = c;
    return c;
  }

  function getGrain() {
    if (texCache.grain) return texCache.grain;
    const c = document.createElement('canvas');
    c.width = 140; c.height = 140;
    const g = c.getContext('2d');
    const img = g.createImageData(140, 140);
    let seed = 41406;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(rnd() * 255);
      img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 22;
    }
    g.putImageData(img, 0, 0);
    texCache.grain = c;
    return c;
  }

  const ready = img => img && img.complete && img.naturalWidth > 0;

  // Curved spiral pinwheel sunburst matching the exact MagnatesMedia dark editorial backdrop!
  function drawSpiralSunburst(ctx, w, h, sec, theme, raySpeed) {
    ctx.fillStyle = theme.bgDark;
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.50, cy = h * 0.50;
    const maxR = Math.hypot(w, h) * 0.72;
    const count = 24;
    const step = (Math.PI * 2) / count;
    const rot = sec * 0.14 * raySpeed;

    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < count; i++) {
      const a0 = rot + i * step;
      const a1 = a0 + step * 0.52;
      ctx.fillStyle = i % 2 === 0 ? theme.rayB : theme.rayA;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      // Slight gentle curve on each spoke like the 14:06 reference pinwheel
      const segs = 8;
      for (let s = 1; s <= segs; s++) {
        const f = s / segs;
        const r = f * maxR;
        const swirl = f * f * 0.22;
        ctx.lineTo(Math.cos(a0 + swirl) * r, Math.sin(a0 + swirl) * r);
      }
      for (let s = segs; s >= 1; s--) {
        const f = s / segs;
        const r = f * maxR;
        const swirl = f * f * 0.22;
        ctx.lineTo(Math.cos(a1 + swirl) * r, Math.sin(a1 + swirl) * r);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Subtle curved perspective grid (gives editorial precision depth behind bars)
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 232, 210, 0.045)';
    ctx.lineWidth = Math.max(1, h * 0.0016);
    const cols = 12, rows = 8;
    for (let i = 1; i < cols; i++) {
      const x = (w / cols) * i;
      const bend = (i - cols * 0.5) * w * 0.012;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.quadraticCurveTo(x + bend, h * 0.5, x, h);
      ctx.stroke();
    }
    for (let j = 1; j < rows; j++) {
      const y = (h / rows) * j;
      const bend = (j - rows * 0.5) * h * 0.015;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(w * 0.5, y + bend, w, y);
      ctx.stroke();
    }
    ctx.restore();

    // Dark atmospheric edge vignette
    const vg = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.16, cx, cy, maxR * 0.85);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }

  function drawAnamorphicFlare(ctx, x, y, width, thickness, rgb, alpha) {
    if (alpha <= 0.01 || width <= 4) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    // Smooth elliptical optical glass streak (zero hard top/bottom rectangle edges!)
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, Math.max(0.03, (thickness * 1.35) / Math.max(1, width)));
    const og = ctx.createRadialGradient(0, 0, 0, 0, 0, width * 0.52);
    og.addColorStop(0.00, `rgba(210, 242, 255, ${(alpha * 0.72).toFixed(3)})`);
    og.addColorStop(0.28, `rgba(${rgb}, ${(alpha * 0.48).toFixed(3)})`);
    og.addColorStop(0.68, `rgba(${rgb}, ${(alpha * 0.14).toFixed(3)})`);
    og.addColorStop(1.00, `rgba(${rgb}, 0)`);
    ctx.fillStyle = og;
    ctx.beginPath(); ctx.arc(0, 0, width * 0.52, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Soft bright core filament
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, Math.max(0.012, (thickness * 0.34) / Math.max(1, width)));
    const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, width * 0.36);
    cg.addColorStop(0.0, `rgba(255, 255, 255, ${(alpha * 0.75).toFixed(3)})`);
    cg.addColorStop(0.45, `rgba(${rgb}, ${(alpha * 0.30).toFixed(3)})`);
    cg.addColorStop(1.0, `rgba(${rgb}, 0)`);
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(0, 0, width * 0.36, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function drawDustMotes(ctx, w, h, sec, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 24; i++) {
      const s = 1406 + i * 29.7;
      const fx = ((Math.sin(s * 1.13) * 0.5 + 0.5) + sec * (0.014 + (i % 4) * 0.004)) % 1;
      const fy = ((Math.cos(s * 1.71) * 0.5 + 0.5) - sec * (0.012 + (i % 5) * 0.003) + 2) % 1;
      const r = (0.0014 + (i % 3) * 0.0011) * w;
      const tw = 0.35 + 0.65 * Math.sin(sec * 3.1 + s);
      ctx.fillStyle = `rgba(255, 232, 200, ${(alpha * tw * 0.45).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(fx * w, fy * h, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function parseNumber(val, fallback) {
    const cleaned = String(val ?? '').replace(/[^0-9.\-]/g, '');
    const n = parseFloat(cleaned);
    return Number.isFinite(n) ? n : fallback;
  }

  function formatCounter(val, prefix) {
    const rounded = Math.round(val);
    return `${prefix || ''}${rounded.toLocaleString('en-US')}`;
  }

  function drawBarColumn(ctx, x, bottomY, barW, barH, topCol, botCol, glowRgb, tiltRad, flareAmt, counterText, labelText, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;

    // Soft atmospheric color glow pooling behind the rising bar
    if (barH > 8) {
      const bg = ctx.createRadialGradient(x, bottomY - barH * 0.55, barW * 0.2, x, bottomY - barH * 0.55, barW * 3.4);
      bg.addColorStop(0, `rgba(${glowRgb}, 0.28)`);
      bg.addColorStop(0.5, `rgba(${glowRgb}, 0.08)`);
      bg.addColorStop(1, `rgba(${glowRgb}, 0)`);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(x, bottomY - barH * 0.55, barW * 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(x, bottomY);
    ctx.transform(1, 0, Math.tan(tiltRad), 1, 0, 0);

    // Subtle glowing outer edge + crisp vertical bar body
    ctx.shadowColor = `rgba(${glowRgb}, 0.72)`;
    ctx.shadowBlur = Math.max(8, barW * 0.28);
    const bodyG = ctx.createLinearGradient(0, -barH, 0, 0);
    bodyG.addColorStop(0.00, '#ffffff');
    bodyG.addColorStop(0.04, topCol);
    bodyG.addColorStop(0.70, topCol);
    bodyG.addColorStop(1.00, botCol);
    ctx.fillStyle = bodyG;
    ctx.fillRect(-barW * 0.5, -barH, barW, barH + 8);

    // Specular glossy center rib
    ctx.shadowBlur = 0;
    const ribG = ctx.createLinearGradient(-barW * 0.5, 0, barW * 0.5, 0);
    ribG.addColorStop(0.00, 'rgba(0,0,0,0.28)');
    ribG.addColorStop(0.32, 'rgba(255,255,255,0.22)');
    ribG.addColorStop(0.58, 'rgba(255,255,255,0.06)');
    ribG.addColorStop(1.00, 'rgba(0,0,0,0.34)');
    ctx.fillStyle = ribG;
    ctx.fillRect(-barW * 0.5, -barH, barW, barH + 8);
    ctx.restore();

    // Glowing italic numeric counter sitting right above the bar cap
    const topX = x + Math.tan(tiltRad) * barH;
    const topY = bottomY - barH;
    if (counterText) {
      const fSize = Math.max(20, barW * 0.62);
      ctx.save();
      ctx.font = `italic 800 ${fSize.toFixed(1)}px "Georgia", "Times New Roman", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.shadowColor = `rgba(${flareAmt > 0.1 ? '140,225,255' : glowRgb}, 0.92)`;
      ctx.shadowBlur = Math.max(10, fSize * 0.42);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(counterText, topX, topY - fSize * 0.24);
      ctx.shadowBlur = 0;
      ctx.fillText(counterText, topX, topY - fSize * 0.24);
      ctx.restore();
    }

    // Optional clean sub-label near bottom of bar
    if (labelText) {
      const ls = Math.max(11, barW * 0.23);
      ctx.save();
      ctx.font = `700 ${ls.toFixed(1)}px "Inter", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.shadowColor = 'rgba(0,0,0,0.75)';
      ctx.shadowBlur = 6;
      ctx.fillText(String(labelText).toUpperCase(), x, bottomY - ls * 0.65);
      ctx.restore();
    }

    ctx.restore();
  }

  // Aged CONTRACT paper card with animated signature draw-on, stamp slam, and diagonal corner peel!
  function drawContractCard(ctx, w, h, sec, cfg, themeKey, theme, customDoc, capture) {
    // Active window: 5.55s -> 9.50s (in extended contract-only mode caller remaps sec!)
    const slideIn = easeOutCubic(span(sec, 5.58, 6.45));
    const exitP = easeInCubic(span(sec, 8.78, 9.48));
    const peelP = smoother(span(sec, 8.05, 8.88));
    const sigDraw = span(sec, 5.95, 6.52);
    const stampP = span(sec, 7.12, 7.50);

    const cardH = h * 0.96;
    const cardW = cardH * 0.69;
    const cx = w * mix(1.38, 0.515, slideIn) + w * mix(0, 0.52, exitP);
    const cy = h * mix(0.51, 0.52, slideIn) + h * mix(0, 0.62, exitP);
    const baseTilt = Number(cfg.tilt ?? 3) * Math.PI / 180;
    const rot = mix(0.34, baseTilt, slideIn) + mix(0, 0.22, exitP);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    // Rich drop shadow lifting card cleanly off the dark walnut table
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.68)';
    ctx.shadowBlur = Math.max(18, h * 0.055);
    ctx.shadowOffsetX = h * 0.015;
    ctx.shadowOffsetY = h * 0.024;
    ctx.fillStyle = theme.paperBase;
    ctx.fillRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH);
    ctx.restore();

    const x0 = -cardW * 0.5, y0 = -cardH * 0.5;
    const foldSize = cardW * 0.58 * peelP;

    // Clip off the peeled top-left corner triangle when page curls back!
    ctx.save();
    ctx.beginPath();
    if (foldSize > 1) {
      ctx.moveTo(x0 + foldSize, y0);
      ctx.lineTo(x0 + cardW, y0);
      ctx.lineTo(x0 + cardW, y0 + cardH);
      ctx.lineTo(x0, y0 + cardH);
      ctx.lineTo(x0, y0 + foldSize);
    } else {
      ctx.rect(x0, y0, cardW, cardH);
    }
    ctx.closePath();
    ctx.clip();

    if (ready(customDoc)) {
      const fit = Math.max(cardW / customDoc.naturalWidth, cardH / customDoc.naturalHeight);
      ctx.drawImage(customDoc, -customDoc.naturalWidth * fit * 0.5, -customDoc.naturalHeight * fit * 0.5, customDoc.naturalWidth * fit, customDoc.naturalHeight * fit);
    } else {
      const paperTex = getPaperTexture(themeKey, theme);
      ctx.drawImage(paperTex, x0, y0, cardW, cardH);

      // Subtle inner vintage document framing & handwritten squiggle lines
      ctx.strokeStyle = theme.ink;
      ctx.globalAlpha = 0.86;
      ctx.fillStyle = theme.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const titleSize = cardW * 0.115;
      ctx.font = `italic 700 ${titleSize.toFixed(1)}px "Georgia", "Times New Roman", serif`;
      ctx.fillText(String(cfg.docTitle || 'CONTRACT'), 0, y0 + cardH * 0.065);

      // Ruled faint body squiggle rows matching authentic archival contract look
      ctx.lineWidth = Math.max(1.2, cardW * 0.0045);
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.44;
      const rows = 9;
      for (let r = 0; r < rows; r++) {
        const ry = y0 + cardH * (0.20 + r * 0.056);
        const startX = x0 + cardW * 0.12;
        const endX = x0 + cardW * (r % 3 === 2 ? 0.68 : 0.88);
        ctx.beginPath();
        ctx.moveTo(startX, ry);
        const segs = 16;
        for (let s = 1; s <= segs; s++) {
          const sx = mix(startX, endX, s / segs);
          const sy = ry + Math.sin(s * 2.1 + r * 1.9) * cardW * 0.009;
          ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }

      // Signature baseline + animated handwritten signature reveal
      const sigY = y0 + cardH * 0.72;
      ctx.globalAlpha = 0.48;
      ctx.beginPath();
      ctx.moveTo(x0 + cardW * 0.14, sigY);
      ctx.lineTo(x0 + cardW * 0.86, sigY);
      ctx.stroke();

      if (sigDraw > 0.02) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x0 + cardW * 0.12, sigY - cardH * 0.10, cardW * 0.78 * smoother(sigDraw), cardH * 0.12);
        ctx.clip();
        ctx.globalAlpha = 0.92;
        ctx.font = `italic 600 ${(cardW * 0.095).toFixed(1)}px "Brush Script MT", "Segoe Script", "Georgia", cursive`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillText(String(cfg.signature || 'P.T Barnum'), x0 + cardW * 0.17, sigY - cardH * 0.008);
        ctx.restore();
      }

      // Faint vintage circular wax/ink seal mark bottom-left
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.strokeStyle = '#8b231b';
      ctx.lineWidth = cardW * 0.012;
      ctx.beginPath(); ctx.arc(x0 + cardW * 0.18, y0 + cardH * 0.89, cardW * 0.068, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      // Bold final STAMP ("PAID" / customizable!) slamming down cleanly
      if (stampP > 0.01 && cfg.stamp) {
        const sp = easeOutBack(stampP);
        ctx.save();
        ctx.translate(0, y0 + cardH * 0.86);
        ctx.rotate(-0.04);
        ctx.scale(mix(1.75, 1.0, clamp(sp)), mix(1.75, 1.0, clamp(sp)));
        ctx.globalAlpha = clamp(stampP * 2.2) * 0.94;
        ctx.fillStyle = theme.stamp;
        ctx.font = `900 ${(cardW * 0.155).toFixed(1)}px "Georgia", "Times New Roman", serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(cfg.stamp), 0, 0);
        ctx.restore();
      }
    }
    ctx.restore();

    // Diagonal folded underside triangle (true diagonal corner curl matching REF 14:14.00!)
    if (foldSize > 1) {
      const fx = foldSize * 1.15;
      const fy = foldSize * 0.98;
      // Soft shadow cast onto main contract beneath curled flap
      ctx.save();
      const sg = ctx.createLinearGradient(x0 + fx * 0.42, y0 + fy * 0.42, x0 + fx * 0.92, y0 + fy * 0.92);
      sg.addColorStop(0, 'rgba(0,0,0,0.48)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(x0 + fx, y0);
      ctx.lineTo(x0 + fx + cardW * 0.08, y0 + fy * 0.04);
      ctx.lineTo(x0 + fx * 0.04, y0 + fy + cardW * 0.08);
      ctx.lineTo(x0, y0 + fy);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Authentic shaded back-face paper curl folded diagonally inward
      const fg = ctx.createLinearGradient(x0, y0, x0 + fx * 0.85, y0 + fy * 0.85);
      fg.addColorStop(0.00, '#9c7f5a');
      fg.addColorStop(0.45, '#e8d7bd');
      fg.addColorStop(0.88, '#fbf4e7');
      fg.addColorStop(1.00, '#b59369');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(x0 + foldSize, y0);
      ctx.lineTo(x0 + foldSize * 0.92, y0 + foldSize * 0.88);
      ctx.lineTo(x0, y0 + foldSize);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();

    if (capture) {
      capture({
        id: 'contract-card', label: String(cfg.docTitle || 'Contract Card'),
        x: cx, y: cy, width: cardW, height: cardH, visible: true
      });
    }
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const themeKey = THEMES[c.dcTheme] ? c.dcTheme : THEME_NAMES[0];
    const theme = THEMES[themeKey];
    const mode = MOTION_MODES.includes(c.dcMotion) ? c.dcMotion : MOTION_MODES[0];

    let sec = clamp(time, 0, 1) * DURATION;
    if (mode === 'Bars Only (Extended Hold)') {
      sec = clamp(time, 0, 1) * 4.95;
    } else if (mode === 'Contract Only Reveal') {
      sec = mix(5.55, 9.35, clamp(time, 0, 1));
    }

    const prefix = c.dcPrefix ?? '$';
    const b1Target = Math.max(1, parseNumber(c.dcBar1Val, 10000));
    const b2Target = Math.max(1, parseNumber(c.dcBar2Val, 28000));
    const b1Label = c.dcBar1Label || '';
    const b2Label = c.dcBar2Label || '';
    const raySpeed = clamp(Number(c.dcRaySpeed ?? 1.0), 0, 2.0);
    const flareAmt = clamp(Number(c.dcFlare ?? 1.0), 0, 1.6);
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = c.impactLayers || {};

    const customBg = c.dcCustomBg ? loadImage(c.dcCustomBg) : null;
    const customDoc = c.dcCustomDoc ? loadImage(c.dcCustomDoc) : null;

    // 1. Dark spiral pinwheel sunburst backdrop (persistent foundation under bars & whip-transition!)
    drawSpiralSunburst(ctx, w, h, sec, theme, raySpeed);

    // 2. ACT 1 (0.0s -> 5.75s): Dual Comparison Bars with Camera Zoom-Out + Laser Horizon Whip-Out!
    if (sec < 5.75) {
      const b1Rise = easeOutCubic(span(sec, 0.25, 1.48));
      const splitP = smoother(span(sec, 1.62, 2.38));
      const b2Rise = easeOutCubic(span(sec, 1.80, 3.25));
      const whipOut = easeInCubic(span(sec, 3.88, 5.05));

      const maxVal = Math.max(b1Target, b2Target);
      const maxH = h * 0.78;
      // Authentic camera pullback: Bar 1 starts BIG & centered (0.68h @ 1.50s), zooming down to ~0.46h as Bar 2 enters!
      const soloZoom = mix(1.48, 1.0, splitP);
      const b1BaseH = Math.max(h * 0.20, Math.min(h * 0.48, maxH * (b1Target / maxVal) * 1.65));
      const b2BaseH = Math.max(h * 0.22, Math.min(h * 0.77, maxH * (b2Target / maxVal)));
      const bar1H = Math.min(h * 0.68, b1BaseH * soloZoom) * b1Rise;
      const bar2H = b2BaseH * b2Rise;

      const barW = w * mix(0.115, 0.072, splitP);
      const bottomY = h * 1.02;
      const shiftLeft = -w * 0.94 * whipOut;
      const b1L = layers['bar-1'] || {};
      const b2L = layers['bar-2'] || {};

      const b1X = w * mix(0.485, 0.365, splitP) + shiftLeft + Number(b1L.x || 0) * w;
      const b2X = w * mix(0.70, 0.685, splitP) + shiftLeft + Number(b2L.x || 0) * w;

      if (!b1L.hidden && b1Rise > 0.01) {
        const val1 = b1Target * b1Rise;
        const t1 = mix(0, 0.055, splitP);
        drawBarColumn(
          ctx, b1X, bottomY, barW * Number(b1L.scale ?? 1), bar1H * Number(b1L.scale ?? 1),
          theme.bar1Top, theme.bar1Bot, theme.bar1Glow, t1, flareAmt,
          formatCounter(val1, prefix), b1Label, 1
        );
        if (flareAmt > 0.05) {
          drawAnamorphicFlare(ctx, b1X, bottomY - bar1H - h * 0.05, w * 0.56, h * 0.065, theme.flare, 0.85 * flareAmt);
          drawAnamorphicFlare(ctx, b1X, bottomY - bar1H * 0.38, w * 0.50, h * 0.075, theme.flare, 0.52 * flareAmt);
        }
        if (capture && whipOut < 0.2) {
          capture({ id: 'bar-1', label: 'Comparison Bar 1', x: b1X, y: bottomY - bar1H * 0.5, width: barW * 1.3, height: bar1H, visible: true });
        }
      }

      if (!b2L.hidden && b2Rise > 0.01) {
        const val2 = b2Target * b2Rise;
        const t2 = mix(0, 0.045, splitP);
        drawBarColumn(
          ctx, b2X, bottomY, barW * Number(b2L.scale ?? 1), bar2H * Number(b2L.scale ?? 1),
          theme.bar2Top, theme.bar2Bot, theme.bar2Glow, t2, flareAmt,
          formatCounter(val2, prefix), b2Label, smooth(span(sec, 1.78, 2.02))
        );
        if (flareAmt > 0.05) {
          drawAnamorphicFlare(ctx, b2X, bottomY - bar2H - h * 0.05, w * 0.58, h * 0.060, theme.flare, 0.85 * flareAmt);
          drawAnamorphicFlare(ctx, b2X, bottomY - bar2H * 0.26, w * 0.48, h * 0.068, theme.flare, 0.44 * flareAmt);
        }
        if (capture && whipOut < 0.2) {
          capture({ id: 'bar-2', label: 'Comparison Bar 2', x: b2X, y: bottomY - bar2H * 0.5, width: barW * 1.3, height: bar2H, visible: true });
        }
      }

      // Blazing white-cyan horizontal laser horizon beam (stays centered & tilts gently @ 5.25s!)
      const beamIn = easeOutCubic(span(sec, 3.35, 3.88));
      const beamFade = 1 - smooth(span(sec, 5.45, 5.75));
      if (beamIn > 0.01 && beamFade > 0.01 && flareAmt > 0.05) {
        const beamY = h * 0.50;
        const beamRot = mix(0, -0.095, smooth(span(sec, 4.70, 5.38)));
        ctx.save();
        ctx.translate(w * 0.5, beamY);
        ctx.rotate(beamRot);
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = beamFade * Math.min(1.2, flareAmt);
        const bw = w * 1.45 * beamIn;
        const bh = h * mix(0.022, 0.052, smooth(span(sec, 3.85, 5.15)));
        const bg = ctx.createLinearGradient(0, -bh * 0.5, 0, bh * 0.5);
        bg.addColorStop(0.00, `rgba(${theme.flare}, 0)`);
        bg.addColorStop(0.32, `rgba(${theme.flare}, 0.55)`);
        bg.addColorStop(0.50, 'rgba(255, 255, 255, 1)');
        bg.addColorStop(0.68, `rgba(${theme.flare}, 0.55)`);
        bg.addColorStop(1.00, `rgba(${theme.flare}, 0)`);
        ctx.fillStyle = bg;
        ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
        // Core blinding white filament
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-bw * 0.5, -Math.max(2, bh * 0.14), bw, Math.max(4, bh * 0.28));
        ctx.restore();
      }
    }

    // 3. ACT 2 (5.45s -> 9.50s): Dark Walnut Wood Table Slides In + Tilted Contract Card Peel!
    if (sec >= 5.45) {
      const tableIn = easeOutCubic(span(sec, 5.45, 6.28));
      const tx = mix(w, 0, tableIn);
      ctx.save();
      ctx.beginPath();
      ctx.rect(tx, 0, w - tx + 4, h);
      ctx.clip();
      if (ready(customBg)) {
        const fit = Math.max(w / customBg.naturalWidth, h / customBg.naturalHeight);
        ctx.drawImage(customBg, (w - customBg.naturalWidth * fit) * 0.5, (h - customBg.naturalHeight * fit) * 0.5, customBg.naturalWidth * fit, customBg.naturalHeight * fit);
      } else {
        ctx.drawImage(getWoodTexture(themeKey, theme), 0, 0, w, h);
      }
      // Subtle table spotlight focusing viewer on the contract
      const twg = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.14, w * 0.5, h * 0.5, w * 0.68);
      twg.addColorStop(0, 'rgba(255, 224, 180, 0.14)');
      twg.addColorStop(1, 'rgba(0, 0, 0, 0.54)');
      ctx.fillStyle = twg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      drawContractCard(ctx, w, h, sec, {
        docTitle: c.dcDocTitle || 'CONTRACT',
        signature: c.dcSignature || 'P.T Barnum',
        stamp: c.dcStamp || 'PAID',
        tilt: c.dcTilt ?? 3
      }, themeKey, theme, customDoc, capture);
    }

    drawDustMotes(ctx, w, h, sec, 0.35);

    // Subtle film grain + opening fade from black matching 14:05.00!
    const grain = getGrain();
    ctx.save();
    ctx.globalAlpha = 0.065;
    const pat = ctx.createPattern(grain, 'repeat');
    if (pat) {
      ctx.translate(-Math.floor((sec * 24) % 7) * 13, -Math.floor((sec * 24) % 5) * 17);
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, w + 140, h + 140);
    }
    ctx.restore();

    if (mode !== 'Contract Only Reveal' && sec < 0.65) {
      const fi = 1 - smoother(span(sec, 0.05, 0.58));
      if (fi > 0.01) {
        ctx.fillStyle = `rgba(0,0,0,${fi.toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
    }
  }

  window.DualComparisonBars = {
    id: 'dual-comparison-bars',
    duration: DURATION,
    fields,
    draw
  };
})();
