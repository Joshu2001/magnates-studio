(() => {
  const ASSET_ROOT = '/assets/dual-comparison-bars/';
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
      bgDark: '#0b0505', rayA: '#110706', rayB: '#361914',
      bar1Top: '#ff2319', bar1Bot: '#910704', bar1Glow: '255, 48, 32',
      bar2Top: '#24ff40', bar2Bot: '#09781b', bar2Glow: '36, 255, 82',
      flare: '42, 168, 255', beam: '18, 186, 255',
      paperBase: '#e3c89c', paperEdge: '#b78e59', ink: '#261a10',
      stamp: '#23180f', woodA: '#3a2315', woodB: '#1d1109',
      gridCol: '#d99e76'
    },
    'Midnight Before vs After': {
      bgDark: '#060a12', rayA: '#0a111d', rayB: '#16253b',
      bar1Top: '#f97316', bar1Bot: '#9a3412', bar1Glow: '249, 115, 22',
      bar2Top: '#38bdf8', bar2Bot: '#0369a1', bar2Glow: '56, 189, 248',
      flare: '125, 211, 252', beam: '56, 189, 248',
      paperBase: '#ece8df', paperEdge: '#c5bfb2', ink: '#1e242c',
      stamp: '#0c4a6e', woodA: '#1c2430', woodB: '#0f141c',
      gridCol: '#7dd3fc'
    },
    'Burn vs Revenue (Finance)': {
      bgDark: '#090909', rayA: '#101010', rayB: '#262118',
      bar1Top: '#ef4444', bar1Bot: '#7f1d1d', bar1Glow: '239, 68, 68',
      bar2Top: '#facc15', bar2Bot: '#a16207', bar2Glow: '250, 204, 21',
      flare: '254, 224, 112', beam: '250, 204, 21',
      paperBase: '#e8d7b9', paperEdge: '#b99c6e', ink: '#1c1917',
      stamp: '#7f1d1d', woodA: '#2b1e14', woodB: '#17100b',
      gridCol: '#fcd34d'
    },
    'Rival Brands (Cobalt vs Gold)': {
      bgDark: '#080714', rayA: '#0d0b1f', rayB: '#201a3d',
      bar1Top: '#60a5fa', bar1Bot: '#1e40af', bar1Glow: '96, 165, 250',
      bar2Top: '#f59e0b', bar2Bot: '#b45309', bar2Glow: '245, 158, 11',
      flare: '147, 197, 253', beam: '251, 191, 36',
      paperBase: '#ede2cc', paperEdge: '#bfa77e', ink: '#1e1b2e',
      stamp: '#92400e', woodA: '#261b20', woodB: '#150f12',
      gridCol: '#a5b4fc'
    }
  };
  const THEME_NAMES = Object.keys(THEMES);
  const MOTION_MODES = ['Bar Race → Contract Fold', 'Bars Only (Extended Hold)', 'Contract Only Reveal'];
  // Reuses Regaarder Studio's shared window.drawEditableGridGeometry modes directly!
  const GRID_STYLES = [
    'Barrel Grid (Classic)',
    'curved-room',
    'room-tunnel',
    'flat-grid',
    'perspective-floor',
    'floor-dots',
    'warped-mesh',
    'green-horizon',
    'corner-box',
    'iso-floor',
    'Off'
  ];

  const range = (key, label, min, max, value, step = 0.05) => [key, label, min, max, step, value];
  const photo = (key, label) => [key, label, 'image', null, null, ''];

  const fields = [
    ['dcTheme', 'Color preset', THEME_NAMES],
    ['dcMotion', 'Sequence mode', MOTION_MODES],
    ['dcGridStyle', 'Backdrop grid style', GRID_STYLES],
    range('dcGridOpacity', 'Grid opacity', 0, 1.0, 0.34, 0.02),
    ['dcGridColor', 'Grid line color', '#d99e76'],
    range('dcGhostOpacity', 'Ghost portrait opacity', 0, 0.85, 0.24, 0.02),
    ['dcGhostOn', 'Show ghost portrait', ['On', 'Off']],
    ['dcPrefix', 'Currency / prefix', '$'],
    ['dcBar1Val', 'Bar 1 target value', '10000'],
    ['dcBar1Label', 'Bar 1 label (optional)', ''],
    ['dcBar2Val', 'Bar 2 target value', '28000'],
    ['dcBar2Label', 'Bar 2 label (optional)', ''],
    ['dcDocTitle', 'Document title', 'CONTRACT'],
    ['dcSignature', 'Handwritten signature', 'P.T Barnum'],
    ['dcStamp', 'Final stamp word', 'PAID'],
    range('dcRaySpeed', 'Sunburst spin speed', 0, 2.0, 1.0, 0.05),
    range('dcFlare', 'Cyan optical flare intensity', 0, 1.8, 1.15, 0.05),
    range('dcTilt', 'Contract resting tilt', -12, 12, 0.5, 0.5),
    photo('dcGhostImg', 'Replace ghost portrait'),
    photo('dcCustomBg', 'Replace wood table photo'),
    photo('dcCustomDoc', 'Replace document image')
  ];

  const texCache = {};
  const ready = im => im && im.complete && im.naturalWidth > 0;

  function getWoodFallback(themeKey, theme) {
    const k = 'wood_' + themeKey;
    if (texCache[k]) return texCache[k];
    const c = document.createElement('canvas'); c.width = 640; c.height = 360;
    const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 0, c.height);
    bg.addColorStop(0, theme.woodB); bg.addColorStop(0.5, theme.woodA); bg.addColorStop(1, theme.woodB);
    g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
    let seed = 140614;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const ph = c.height / 6;
    for (let p = 0; p < 6; p++) {
      const y0 = p * ph;
      g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(0, y0, c.width, 2);
      for (let i = 0; i < 38; i++) {
        const gy = y0 + rnd() * ph;
        g.strokeStyle = rnd() > 0.35 ? `rgba(12,6,3,${(0.10 + rnd() * 0.16).toFixed(3)})` : `rgba(220,165,108,${(0.04 + rnd() * 0.06).toFixed(3)})`;
        g.lineWidth = 0.8 + rnd() * 1.5;
        g.beginPath(); g.moveTo(0, gy);
        g.bezierCurveTo(c.width * 0.3, gy + (rnd() - 0.5) * 6, c.width * 0.7, gy - (rnd() - 0.5) * 6, c.width, gy);
        g.stroke();
      }
    }
    texCache[k] = c; return c;
  }

  function getPaperTexture(themeKey, theme) {
    const k = 'paper_' + themeKey;
    if (texCache[k]) return texCache[k];
    const c = document.createElement('canvas'); c.width = 440; c.height = 600;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(c.width * 0.5, c.height * 0.45, c.width * 0.10, c.width * 0.5, c.height * 0.5, c.height * 0.65);
    rg.addColorStop(0, theme.paperBase); rg.addColorStop(0.72, theme.paperBase); rg.addColorStop(1, theme.paperEdge);
    g.fillStyle = rg; g.fillRect(0, 0, c.width, c.height);
    let seed = 88421;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 2400; i++) {
      const px = rnd() * c.width, py = rnd() * c.height;
      const a = 0.02 + rnd() * 0.055;
      g.fillStyle = rnd() > 0.42 ? `rgba(78,48,20,${a.toFixed(3)})` : `rgba(255,248,230,${a.toFixed(3)})`;
      g.fillRect(px, py, 1 + rnd() * 2.5, 1 + rnd() * 2.5);
    }
    for (let i = 0; i < 20; i++) {
      const bx = rnd() * c.width, by = rnd() * c.height, br = 22 + rnd() * 58;
      const bg = g.createRadialGradient(bx, by, 0, bx, by, br);
      bg.addColorStop(0, `rgba(110,70,32,${(0.05 + rnd() * 0.08).toFixed(3)})`);
      bg.addColorStop(1, 'rgba(110,70,32,0)');
      g.fillStyle = bg; g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
    }
    texCache[k] = c; return c;
  }

  function getGrain() {
    if (texCache.grain) return texCache.grain;
    const c = document.createElement('canvas'); c.width = 140; c.height = 140;
    const g = c.getContext('2d');
    const img = g.createImageData(140, 140);
    let seed = 41406;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(rnd() * 255);
      img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 22;
    }
    g.putImageData(img, 0, 0);
    texCache.grain = c; return c;
  }

  // Hand-lettered rounded marker numeral paths matching original $6,886 / $9,219 / $10,000 / $28,000!
  const GLYPHS = {
    '$': [
      [[0.68,0.18],[0.45,0.12],[0.26,0.20],[0.22,0.34],[0.38,0.44],[0.62,0.52],[0.72,0.66],[0.58,0.82],[0.32,0.84],[0.18,0.74]],
      [[0.50,0.02],[0.40,0.98]]
    ],
    '0': [[[0.58,0.18],[0.36,0.22],[0.22,0.46],[0.22,0.72],[0.40,0.84],[0.64,0.76],[0.76,0.50],[0.72,0.26],[0.58,0.18]]],
    '1': [[[0.30,0.30],[0.54,0.18],[0.42,0.84]], [[0.20,0.84],[0.68,0.82]]],
    '2': [[[0.26,0.30],[0.46,0.18],[0.68,0.22],[0.72,0.36],[0.50,0.56],[0.20,0.82],[0.74,0.80]]],
    '3': [[[0.28,0.24],[0.52,0.18],[0.70,0.26],[0.62,0.44],[0.40,0.48],[0.68,0.56],[0.72,0.72],[0.52,0.84],[0.24,0.78]]],
    '4': [[[0.62,0.18],[0.20,0.62],[0.76,0.58]], [[0.62,0.18],[0.50,0.84]]],
    '5': [[[0.72,0.20],[0.34,0.20],[0.28,0.46],[0.54,0.44],[0.72,0.58],[0.64,0.78],[0.38,0.84],[0.22,0.76]]],
    '6': [[[0.68,0.20],[0.44,0.22],[0.26,0.46],[0.24,0.72],[0.44,0.84],[0.68,0.74],[0.70,0.56],[0.50,0.48],[0.26,0.56]]],
    '7': [[[0.22,0.22],[0.76,0.20],[0.36,0.84]]],
    '8': [[[0.52,0.46],[0.30,0.36],[0.34,0.20],[0.60,0.18],[0.72,0.30],[0.54,0.46],[0.26,0.60],[0.24,0.76],[0.48,0.84],[0.70,0.74],[0.68,0.56],[0.52,0.46]]],
    '9': [[[0.70,0.38],[0.54,0.50],[0.30,0.46],[0.24,0.30],[0.42,0.18],[0.68,0.22],[0.70,0.44],[0.50,0.78],[0.34,0.84]]],
    ',': [[[0.44,0.78],[0.34,0.96]]],
    '.': [[[0.42,0.80],[0.44,0.82]]],
    '%': [[[0.72,0.20],[0.28,0.82]], [[0.30,0.28],[0.24,0.36],[0.34,0.40],[0.38,0.30],[0.30,0.28]], [[0.66,0.66],[0.60,0.74],[0.70,0.78],[0.74,0.68],[0.66,0.66]]],
    '+': [[[0.22,0.52],[0.74,0.52]], [[0.48,0.28],[0.48,0.76]]],
    '-': [[[0.24,0.54],[0.72,0.54]]]
  };

  function drawMarkerCounter(ctx, text, cx, cy, capH, glowRgb) {
    const str = String(text || '');
    const adv = ch => ch === ',' || ch === '.' ? capH * 0.34 : ch === '1' ? capH * 0.54 : ch === '$' ? capH * 0.72 : capH * 0.68;
    const totalW = str.split('').reduce((s, ch) => s + adv(ch), 0);
    const hasCustom = str.split('').every(ch => GLYPHS[ch] || ch === ' ');

    ctx.save();
    if (!hasCustom) {
      ctx.font = `italic 700 ${capH.toFixed(1)}px "Segoe Print", "Chalkboard SE", "Comic Sans MS", cursive`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.shadowColor = `rgba(${glowRgb}, 0.95)`; ctx.shadowBlur = capH * 0.42;
      ctx.fillStyle = '#ffffff'; ctx.fillText(str, cx, cy);
      ctx.shadowBlur = 4; ctx.fillText(str, cx, cy);
      ctx.restore();
      return;
    }

    const lw = Math.max(2.6, capH * 0.112);
    const renderPass = (strokeStyle, lineWidth, blur) => {
      let px = cx - totalW * 0.5;
      const py = cy - capH * 0.5;
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = blur ? `rgba(${glowRgb}, 0.92)` : 'transparent';
      ctx.shadowBlur = blur;
      for (const ch of str) {
        const wCh = adv(ch);
        const paths = GLYPHS[ch];
        if (paths) {
          for (const poly of paths) {
            ctx.beginPath();
            poly.forEach(([ux, uy], i) => {
              const x = px + ux * Math.max(wCh, capH * 0.62);
              const y = py + uy * capH;
              if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            });
            ctx.stroke();
          }
        }
        px += wCh;
      }
    };
    renderPass(`rgba(${glowRgb}, 0.65)`, lw * 2.1, capH * 0.36);
    renderPass('#e8f7ff', lw * 1.18, capH * 0.14);
    renderPass('#ffffff', lw * 0.78, 0);
    ctx.restore();
  }

  function drawSpiralSunburst(ctx, w, h, sec, theme, raySpeed) {
    ctx.fillStyle = theme.bgDark;
    ctx.fillRect(0, 0, w, h);
    const cx = w * 0.50, cy = h * 0.50;
    const maxR = Math.hypot(w, h) * 0.78;
    const count = 24, step = (Math.PI * 2) / count;
    const rot = sec * 0.14 * raySpeed;

    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < count; i++) {
      const a0 = rot + i * step, a1 = a0 + step * 0.52;
      ctx.fillStyle = i % 2 === 0 ? theme.rayB : theme.rayA;
      ctx.beginPath(); ctx.moveTo(0, 0);
      const segs = 10;
      for (let s = 1; s <= segs; s++) {
        const f = s / segs, r = f * maxR, swirl = f * f * 0.28;
        ctx.lineTo(Math.cos(a0 + swirl) * r, Math.sin(a0 + swirl) * r);
      }
      for (let s = segs; s >= 1; s--) {
        const f = s / segs, r = f * maxR, swirl = f * f * 0.28;
        ctx.lineTo(Math.cos(a1 + swirl) * r, Math.sin(a1 + swirl) * r);
      }
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  // Reuses Regaarder Studio's shared window.drawEditableGridGeometry OR classic barrel-warped grid!
  function drawBackdropGrid(ctx, w, h, gridStyle, gridColor, gridOpacity) {
    if (gridStyle === 'Off' || gridOpacity <= 0.01) return;
    if (gridStyle !== 'Barrel Grid (Classic)' && typeof window.drawEditableGridGeometry === 'function') {
      ctx.save();
      window.drawEditableGridGeometry(ctx, w, h, {
        gridStyle, gridColor, gridOpacity, gridDensity: 20, gridThickness: Math.max(0.8, h / 650), gridGlow: gridOpacity > 0.45
      });
      ctx.restore();
      return;
    }
    // Authentic fisheye barrel-warped editorial grid matching user screenshots!
    ctx.save();
    ctx.globalAlpha = clamp(gridOpacity, 0, 1);
    ctx.strokeStyle = gridColor || '#d99e76';
    ctx.lineWidth = Math.max(0.85, h * 0.0018);
    const cols = 14, rows = 8;
    const warpPt = (u, v) => {
      const dx = u - 0.5, dy = v - 0.5;
      const r2 = dx * dx + dy * dy;
      const k = 0.26;
      return [(0.5 + dx * (1 + k * r2)) * w, (0.5 + dy * (1 + k * r2)) * h];
    };
    for (let i = 0; i <= cols; i++) {
      const u = i / cols;
      ctx.beginPath();
      for (let s = 0; s <= 18; s++) {
        const [x, y] = warpPt(u, s / 18);
        if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    for (let j = 0; j <= rows; j++) {
      const v = j / rows;
      ctx.beginPath();
      for (let s = 0; s <= 24; s++) {
        const [x, y] = warpPt(s / 24, v);
        if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Crisp multi-line cyan optical streak flares matching BOTH green arrows in user's screenshots!
  function drawMultiLineCyanFlare(ctx, cx, y, width, scaleH, rgb, alpha) {
    if (alpha <= 0.01 || width <= 8) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const drawBand = (dy, bw, bh, a, col) => {
      const g = ctx.createLinearGradient(cx - bw * 0.5, y + dy, cx + bw * 0.5, y + dy);
      g.addColorStop(0.00, `rgba(${col}, 0)`);
      g.addColorStop(0.18, `rgba(${col}, ${(a * 0.55).toFixed(3)})`);
      g.addColorStop(0.50, `rgba(${col}, ${Math.min(1, a).toFixed(3)})`);
      g.addColorStop(0.82, `rgba(${col}, ${(a * 0.55).toFixed(3)})`);
      g.addColorStop(1.00, `rgba(${col}, 0)`);
      ctx.fillStyle = g;
      ctx.fillRect(cx - bw * 0.5, y + dy - bh * 0.5, bw, bh);
    };
    // Soft wide atmospheric blue haze band
    drawBand(0, width * 1.15, scaleH * 2.2, alpha * 0.28, rgb);
    // Distinct crisp parallel optical streaks (exact multi-ribbon look from green arrows!)
    drawBand(-scaleH * 0.62, width * 0.92, Math.max(1.5, scaleH * 0.14), alpha * 0.62, rgb);
    drawBand(-scaleH * 0.28, width * 1.06, Math.max(1.8, scaleH * 0.19), alpha * 0.85, rgb);
    drawBand(0, width * 1.02, Math.max(2.0, scaleH * 0.16), alpha * 0.92, '220, 246, 255');
    drawBand(scaleH * 0.30, width * 1.04, Math.max(1.6, scaleH * 0.18), alpha * 0.80, rgb);
    drawBand(scaleH * 0.68, width * 0.86, Math.max(1.4, scaleH * 0.13), alpha * 0.52, rgb);
    ctx.restore();
  }

  function drawDustMotes(ctx, w, h, sec, alpha) {
    if (alpha <= 0.01) return;
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 24; i++) {
      const s = 1406 + i * 29.7;
      const fx = ((Math.sin(s * 1.13) * 0.5 + 0.5) + sec * (0.012 + (i % 4) * 0.004)) % 1;
      const fy = ((Math.cos(s * 1.71) * 0.5 + 0.5) - sec * (0.010 + (i % 5) * 0.003) + 2) % 1;
      const r = (0.0014 + (i % 3) * 0.0011) * w;
      const tw = 0.35 + 0.65 * Math.sin(sec * 3.1 + s);
      ctx.fillStyle = `rgba(255, 232, 200, ${(alpha * tw * 0.45).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(fx * w, fy * h, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function parseNumber(val, fallback) {
    const n = parseFloat(String(val ?? '').replace(/[^0-9.\-]/g, ''));
    return Number.isFinite(n) ? n : fallback;
  }

  function formatCounter(val, prefix) {
    return `${prefix || ''}${Math.round(val).toLocaleString('en-US')}`;
  }

  function drawBarColumn(ctx, x, bottomY, barW, barH, topCol, botCol, glowRgb, tiltRad, flareRgb, flareAmt, counterText, labelText, alpha) {
    if (alpha <= 0.01) return;
    ctx.save(); ctx.globalAlpha = alpha;
    if (barH > 8) {
      const bg = ctx.createRadialGradient(x, bottomY - barH * 0.55, barW * 0.2, x, bottomY - barH * 0.55, barW * 3.4);
      bg.addColorStop(0, `rgba(${glowRgb}, 0.28)`);
      bg.addColorStop(0.5, `rgba(${glowRgb}, 0.08)`);
      bg.addColorStop(1, `rgba(${glowRgb}, 0)`);
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(x, bottomY - barH * 0.55, barW * 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(x, bottomY);
    ctx.transform(1, 0, Math.tan(tiltRad), 1, 0, 0);
    ctx.shadowColor = `rgba(${glowRgb}, 0.65)`; ctx.shadowBlur = Math.max(8, barW * 0.26);
    const bodyG = ctx.createLinearGradient(0, -barH, 0, 0);
    bodyG.addColorStop(0.00, topCol); bodyG.addColorStop(0.65, topCol); bodyG.addColorStop(1.00, botCol);
    ctx.fillStyle = bodyG; ctx.fillRect(-barW * 0.5, -barH, barW, barH + 8);
    ctx.shadowBlur = 0;
    const ribG = ctx.createLinearGradient(-barW * 0.5, 0, barW * 0.5, 0);
    ribG.addColorStop(0.00, 'rgba(0,0,0,0.20)');
    ribG.addColorStop(0.35, 'rgba(255,255,255,0.16)');
    ribG.addColorStop(0.65, 'rgba(255,255,255,0.03)');
    ribG.addColorStop(1.00, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = ribG; ctx.fillRect(-barW * 0.5, -barH, barW, barH + 8);
    ctx.restore();

    const topX = x + Math.tan(tiltRad) * barH;
    const topY = bottomY - barH;
    if (counterText) {
      const capH = Math.max(20, barW * 0.64);
      const cy = topY - capH * 0.96;
      drawMarkerCounter(ctx, counterText, topX, cy, capH, flareRgb);
    }
    if (labelText) {
      const ls = Math.max(11, barW * 0.22);
      ctx.save(); ctx.font = `700 ${ls.toFixed(1)}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 6;
      ctx.fillText(String(labelText).toUpperCase(), x, bottomY - ls * 0.65); ctx.restore();
    }
    ctx.restore();
  }

  // Authentic procedural aged parchment CONTRACT matching media_1798468709788 + moving 3D drop/curl shadows!
  function drawContractCard(ctx, w, h, sec, cfg, themeKey, theme, customDoc, capture) {
    const slideIn = easeOutCubic(span(sec, 5.58, 6.45));
    const exitP = easeInCubic(span(sec, 8.78, 9.48));
    const peelP = smoother(span(sec, 8.05, 8.88));
    const sigDraw = span(sec, 5.95, 6.52);
    const stampP = span(sec, 7.12, 7.50);

    const cardH = h * 1.02;
    const cardW = w * 0.375;
    const cx = w * mix(1.38, 0.482, slideIn) + w * mix(0, 0.52, exitP);
    const cy = h * mix(0.50, 0.50, slideIn) + h * mix(0, 0.62, exitP);
    const baseTilt = Number(cfg.tilt ?? 0.5) * Math.PI / 180;
    const rot = mix(0.32, baseTilt, slideIn) + mix(0, 0.22, exitP);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    // Dynamic moving 3D drop shadow reacting to slide velocity & lift!
    const lift = 1 - Math.abs(slideIn - 1) * 0.6 + exitP * 0.8;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = Math.max(20, h * 0.068 * lift);
    ctx.shadowOffsetX = mix(w * 0.032, w * 0.008, slideIn) + exitP * w * 0.04;
    ctx.shadowOffsetY = mix(h * 0.042, h * 0.016, slideIn) + exitP * h * 0.05;
    ctx.fillStyle = theme.paperBase;
    ctx.fillRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH);
    ctx.restore();

    const x0 = -cardW * 0.5, y0 = -cardH * 0.5;
    const foldSize = cardW * 0.56 * peelP;

    ctx.save();
    ctx.beginPath();
    if (foldSize > 1) {
      ctx.moveTo(x0 + foldSize, y0);
      ctx.lineTo(x0 + cardW, y0); ctx.lineTo(x0 + cardW, y0 + cardH);
      ctx.lineTo(x0, y0 + cardH); ctx.lineTo(x0, y0 + foldSize);
    } else {
      ctx.rect(x0, y0, cardW, cardH);
    }
    ctx.closePath(); ctx.clip();

    if (ready(customDoc)) {
      const fit = Math.max(cardW / customDoc.naturalWidth, cardH / customDoc.naturalHeight);
      ctx.drawImage(customDoc, -customDoc.naturalWidth * fit * 0.5, -customDoc.naturalHeight * fit * 0.5, customDoc.naturalWidth * fit, customDoc.naturalHeight * fit);
    } else {
      ctx.drawImage(getPaperTexture(themeKey, theme), x0, y0, cardW, cardH);

      // Handwritten angled "CONTRACT" title matching media_1798468709788
      ctx.save();
      ctx.translate(x0 + cardW * 0.16, y0 + cardH * 0.13);
      ctx.rotate(-0.035);
      ctx.fillStyle = theme.ink;
      ctx.font = `italic 800 ${(cardW * 0.125).toFixed(1)}px "Segoe Print", "Georgia", serif`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(200, 60, 20, 0.35)'; ctx.shadowBlur = 3;
      ctx.fillText(String(cfg.docTitle || 'CONTRACT'), 0, 0);
      ctx.restore();

      // 5 authentic sharp jagged handwritten ink squiggle lines (deterministic organic peaks!)
      let sSeed = 70978;
      const sr = () => { sSeed = (sSeed * 1664525 + 1013904223) >>> 0; return sSeed / 4294967296; };
      ctx.strokeStyle = theme.ink;
      ctx.lineWidth = Math.max(1.5, cardW * 0.0068);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.globalAlpha = 0.88;
      const lengths = [0.84, 0.82, 0.84, 0.82, 0.48];
      lengths.forEach((len, r) => {
        const ry = y0 + cardH * (0.28 + r * 0.068);
        const startX = x0 + cardW * 0.085;
        const endX = startX + cardW * len;
        const steps = Math.max(20, Math.round(len * 48));
        ctx.beginPath(); ctx.moveTo(startX, ry);
        for (let i = 1; i <= steps; i++) {
          const sx = mix(startX, endX, i / steps);
          const peak = (sr() - 0.5) * cardW * (sr() > 0.7 ? 0.036 : 0.018);
          ctx.lineTo(sx, ry + peak);
        }
        ctx.stroke();
      });

      // Signature + crisp ink underline ("P.T Barnum")
      const sigY = y0 + cardH * 0.695;
      if (sigDraw > 0.02) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x0 + cardW * 0.22, sigY - cardH * 0.11, cardW * 0.72 * smoother(sigDraw), cardH * 0.16);
        ctx.clip();
        ctx.fillStyle = theme.ink;
        ctx.font = `italic 700 ${(cardW * 0.105).toFixed(1)}px "Segoe Script", "Brush Script MT", "Georgia", cursive`;
        ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
        ctx.fillText(String(cfg.signature || 'P.T Barnum'), x0 + cardW * 0.27, sigY - cardH * 0.012);
        // Clean hand-drawn signature underline
        ctx.lineWidth = Math.max(1.8, cardW * 0.0085);
        ctx.beginPath();
        ctx.moveTo(x0 + cardW * 0.26, sigY + cardH * 0.006);
        ctx.lineTo(x0 + cardW * 0.90, sigY - cardH * 0.002);
        ctx.stroke();
        ctx.restore();
      }

      // Faint double-ring circular red wax/postmark seal bottom-right (matching screenshot!)
      ctx.save();
      ctx.globalAlpha = 0.34;
      ctx.strokeStyle = '#c93c28';
      ctx.lineWidth = Math.max(1.4, cardW * 0.008);
      const sealX = x0 + cardW * 0.84, sealY = y0 + cardH * 0.95;
      ctx.beginPath(); ctx.arc(sealX, sealY, cardW * 0.16, Math.PI * 0.85, Math.PI * 2.0); ctx.stroke();
      ctx.beginPath(); ctx.arc(sealX, sealY, cardW * 0.13, Math.PI * 0.88, Math.PI * 2.0); ctx.stroke();
      for (let k = 0; k < 5; k++) {
        ctx.beginPath(); ctx.arc(sealX, sealY, cardW * (0.04 + k * 0.018), Math.PI * 1.15, Math.PI * 1.75); ctx.stroke();
      }
      ctx.restore();

      // Bold final STAMP ("PAID")
      if (stampP > 0.01 && cfg.stamp) {
        const sp = easeOutBack(stampP);
        ctx.save();
        ctx.translate(-cardW * 0.02, y0 + cardH * 0.855);
        ctx.rotate(-0.04);
        ctx.scale(mix(1.75, 1.0, clamp(sp)), mix(1.75, 1.0, clamp(sp)));
        ctx.globalAlpha = clamp(stampP * 2.2) * 0.92;
        ctx.fillStyle = theme.stamp;
        ctx.font = `900 ${(cardW * 0.15).toFixed(1)}px "Georgia", serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(cfg.stamp), 0, 0);
        ctx.restore();
      }

      // Warm subtle red/orange chromatic edge rim along right/bottom paper borders
      const rg = ctx.createLinearGradient(x0 + cardW * 0.96, 0, x0 + cardW, 0);
      rg.addColorStop(0, 'rgba(210, 52, 20, 0)'); rg.addColorStop(1, 'rgba(210, 52, 20, 0.35)');
      ctx.fillStyle = rg; ctx.fillRect(x0 + cardW * 0.96, y0, cardW * 0.04, cardH);
    }
    ctx.restore();

    // Diagonal curled corner flap with realistic underside shadow!
    if (foldSize > 1) {
      ctx.save();
      const sg = ctx.createLinearGradient(x0 + foldSize * 0.42, y0 + foldSize * 0.42, x0 + foldSize * 1.15, y0 + foldSize * 1.05);
      sg.addColorStop(0, 'rgba(0,0,0,0.52)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(x0 + foldSize, y0);
      ctx.lineTo(x0 + foldSize * 1.18, y0 + foldSize * 0.06);
      ctx.lineTo(x0 + foldSize * 0.06, y0 + foldSize * 1.12);
      ctx.lineTo(x0, y0 + foldSize);
      ctx.closePath(); ctx.fill();
      ctx.restore();

      const fg = ctx.createLinearGradient(x0, y0, x0 + foldSize, y0 + foldSize);
      fg.addColorStop(0.00, '#9a7d58'); fg.addColorStop(0.48, '#e8d7bd'); fg.addColorStop(0.90, '#fcf5e8'); fg.addColorStop(1.00, '#b59369');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(x0 + foldSize, y0);
      ctx.lineTo(x0 + foldSize * 0.90, y0 + foldSize * 0.88);
      ctx.lineTo(x0, y0 + foldSize);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    if (capture) {
      capture({ id: 'contract-card', label: String(cfg.docTitle || 'Contract Card'), x: cx, y: cy, width: cardW, height: cardH, visible: true });
    }
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const themeKey = THEMES[c.dcTheme] ? c.dcTheme : THEME_NAMES[0];
    const theme = THEMES[themeKey];
    const mode = MOTION_MODES.includes(c.dcMotion) ? c.dcMotion : MOTION_MODES[0];

    let sec = clamp(time, 0, 1) * DURATION;
    if (mode === 'Bars Only (Extended Hold)') sec = clamp(time, 0, 1) * 4.95;
    else if (mode === 'Contract Only Reveal') sec = mix(5.55, 9.35, clamp(time, 0, 1));

    const prefix = c.dcPrefix ?? '$';
    const b1Target = Math.max(1, parseNumber(c.dcBar1Val, 10000));
    const b2Target = Math.max(1, parseNumber(c.dcBar2Val, 28000));
    const b1Label = c.dcBar1Label || '';
    const b2Label = c.dcBar2Label || '';
    const raySpeed = clamp(Number(c.dcRaySpeed ?? 1.0), 0, 2.0);
    const flareAmt = clamp(Number(c.dcFlare ?? 1.15), 0, 1.8);
    const gridStyle = c.dcGridStyle || GRID_STYLES[0];
    const gridOpacity = clamp(Number(c.dcGridOpacity ?? 0.34), 0, 1);
    const gridColor = c.dcGridColor || theme.gridCol;
    const ghostOp = c.dcGhostOn === 'Off' ? 0 : clamp(Number(c.dcGhostOpacity ?? 0.24), 0, 0.85);
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = c.impactLayers || {};

    const ghostImg = ghostOp > 0.01 ? loadImage(c.dcGhostImg || ASSET_ROOT + 'barnum-ghost.webp') : null;
    const woodImg = loadImage(c.dcCustomBg || ASSET_ROOT + 'wood-table.webp');
    const customDoc = c.dcCustomDoc ? loadImage(c.dcCustomDoc) : null;

    // 1. Curved spiral pinwheel sunburst
    drawSpiralSunburst(ctx, w, h, sec, theme, raySpeed);

    // 2. Real low-opacity Barnum Ghost Portrait drifting subtly behind the bars (swappable!)
    if (sec < 5.75 && ready(ghostImg) && ghostOp > 0.01) {
      const gScale = mix(1.02, 1.12, sec / 5.75);
      const fit = Math.max(w / ghostImg.naturalWidth, h / ghostImg.naturalHeight) * gScale;
      const gw = ghostImg.naturalWidth * fit, gh = ghostImg.naturalHeight * fit;
      ctx.save();
      ctx.globalAlpha = ghostOp * mix(0.25, 1.0, smoother(span(sec, 0.5, 2.2))) * (1 - smoother(span(sec, 4.9, 5.75)));
      ctx.globalCompositeOperation = 'screen';
      ctx.filter = 'contrast(1.18) brightness(0.72) sepia(0.28)';
      ctx.drawImage(ghostImg, (w - gw) * 0.5, (h - gh) * 0.44, gw, gh);
      ctx.filter = 'none';
      ctx.restore();
    }

    // 3. Selectable Regaarder Studio Backdrop Grid (reuses shared window.drawEditableGridGeometry!)
    drawBackdropGrid(ctx, w, h, gridStyle, gridColor, gridOpacity);

    // Soft dark atmospheric vignette framing sunburst & grid
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.16, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.62);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);

    // 4. ACT 1 (0.0s -> 5.75s): Dual Comparison Bars + Multi-Line Cyan Optical Flares + Dual-Beam Horizon!
    if (sec < 5.75) {
      const b1Rise = easeOutCubic(span(sec, 0.25, 1.48));
      const splitP = smoother(span(sec, 1.62, 2.38));
      const b2Rise = easeOutCubic(span(sec, 1.80, 3.25));
      const whipOut = easeInCubic(span(sec, 3.92, 5.05));

      const maxVal = Math.max(b1Target, b2Target);
      const maxH = h * 0.78;
      const soloZoom = mix(1.48, 1.0, splitP);
      const b1BaseH = Math.max(h * 0.20, Math.min(h * 0.48, maxH * (b1Target / maxVal) * 1.65));
      const b2BaseH = Math.max(h * 0.22, Math.min(h * 0.77, maxH * (b2Target / maxVal)));
      const bar1H = Math.min(h * 0.68, b1BaseH * soloZoom) * b1Rise;
      const bar2H = b2BaseH * b2Rise;

      const barW = w * mix(0.118, 0.072, splitP);
      const bottomY = h * 1.02;
      const shiftLeft = -w * 0.94 * whipOut;
      const b1L = layers['bar-1'] || {}, b2L = layers['bar-2'] || {};
      const b1X = w * mix(0.46, 0.355, splitP) + shiftLeft + Number(b1L.x || 0) * w;
      const b2X = w * mix(0.70, 0.685, splitP) + shiftLeft + Number(b2L.x || 0) * w;

      if (!b1L.hidden && b1Rise > 0.01) {
        const capH1 = Math.max(20, barW * 0.64);
        const topY1 = bottomY - bar1H;
        drawBarColumn(
          ctx, b1X, bottomY, barW * Number(b1L.scale ?? 1), bar1H * Number(b1L.scale ?? 1),
          theme.bar1Top, theme.bar1Bot, theme.bar1Glow, mix(0, 0.045, splitP), theme.flare, flareAmt,
          formatCounter(b1Target * b1Rise, prefix), b1Label, 1
        );
        if (flareAmt > 0.05) {
          // Arrow 1: multi-line cyan optical streak across the numeral!
          drawMultiLineCyanFlare(ctx, b1X, topY1 - capH1 * 0.96, w * 0.92, capH1 * 0.56, theme.flare, 0.76 * flareAmt);
          // Arrow 2: crisp horizontal multi-line cyan streak across mid-red bar!
          drawMultiLineCyanFlare(ctx, b1X + w * 0.08, bottomY - bar1H * 0.35, w * 0.95, h * 0.068, theme.flare, 0.72 * flareAmt);
        }
        if (capture && whipOut < 0.2) capture({ id: 'bar-1', label: 'Comparison Bar 1', x: b1X, y: bottomY - bar1H * 0.5, width: barW * 1.3, height: bar1H, visible: true });
      }

      if (!b2L.hidden && b2Rise > 0.01) {
        const capH2 = Math.max(20, barW * 0.64);
        const topY2 = bottomY - bar2H;
        drawBarColumn(
          ctx, b2X, bottomY, barW * Number(b2L.scale ?? 1), bar2H * Number(b2L.scale ?? 1),
          theme.bar2Top, theme.bar2Bot, theme.bar2Glow, mix(0, 0.040, splitP), theme.flare, flareAmt,
          formatCounter(b2Target * b2Rise, prefix), b2Label, smooth(span(sec, 1.78, 2.02))
        );
        if (flareAmt > 0.05) {
          drawMultiLineCyanFlare(ctx, b2X, topY2 - capH2 * 0.96, w * 0.96, capH2 * 0.54, theme.flare, 0.78 * flareAmt);
          drawMultiLineCyanFlare(ctx, b2X - w * 0.06, bottomY - bar2H * 0.24, w * 0.88, h * 0.055, theme.flare, 0.52 * flareAmt);
        }
        if (capture && whipOut < 0.2) capture({ id: 'bar-2', label: 'Comparison Bar 2', x: b2X, y: bottomY - bar2H * 0.5, width: barW * 1.3, height: bar2H, visible: true });
      }

      // Dramatic dual-beam horizon slash: thick blazing white laser + electric cyan companion beam!
      const beamIn = easeOutCubic(span(sec, 3.35, 3.88));
      const beamFade = 1 - smooth(span(sec, 5.45, 5.75));
      if (beamIn > 0.01 && beamFade > 0.01 && flareAmt > 0.05) {
        const beamY = h * 0.50;
        const beamRot = mix(0, -0.075, smooth(span(sec, 4.65, 5.45)));
        ctx.save();
        ctx.translate(w * 0.5, beamY);
        ctx.rotate(beamRot);
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = beamFade * Math.min(1.2, flareAmt);
        const bw = w * 1.48 * beamIn;

        // Electric cyan companion stripe (offset slightly below at 4.0s, rising above @ 5.25s matching screenshot!)
        const cyOff = h * mix(0.085, -0.055, smooth(span(sec, 4.25, 5.20)));
        const cg = ctx.createLinearGradient(0, cyOff - h * 0.04, 0, cyOff + h * 0.04);
        cg.addColorStop(0.00, `rgba(${theme.beam}, 0)`);
        cg.addColorStop(0.35, `rgba(${theme.beam}, 0.72)`);
        cg.addColorStop(0.50, 'rgba(180, 240, 255, 0.96)');
        cg.addColorStop(0.65, `rgba(${theme.beam}, 0.72)`);
        cg.addColorStop(1.00, `rgba(${theme.beam}, 0)`);
        ctx.fillStyle = cg; ctx.fillRect(-bw * 0.5, cyOff - h * 0.04, bw, h * 0.08);

        // Main blazing white horizon beam
        const bh = h * mix(0.042, 0.068, smooth(span(sec, 3.85, 5.15)));
        const bg = ctx.createLinearGradient(0, -bh * 0.5, 0, bh * 0.5);
        bg.addColorStop(0.00, `rgba(${theme.flare}, 0)`);
        bg.addColorStop(0.28, `rgba(${theme.flare}, 0.55)`);
        bg.addColorStop(0.50, 'rgba(255, 255, 255, 1)');
        bg.addColorStop(0.72, `rgba(${theme.flare}, 0.55)`);
        bg.addColorStop(1.00, `rgba(${theme.flare}, 0)`);
        ctx.fillStyle = bg; ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(-bw * 0.5, -Math.max(3, bh * 0.16), bw, Math.max(6, bh * 0.32));
        ctx.restore();
      }
    }

    // 5. ACT 2 (5.45s -> 9.50s): Real barrel-warped dark walnut wood table + procedural CONTRACT!
    if (sec >= 5.45) {
      const tableIn = easeOutCubic(span(sec, 5.45, 6.28));
      const tx = mix(w, 0, tableIn);
      ctx.save();
      ctx.beginPath(); ctx.rect(tx, 0, w - tx + 4, h); ctx.clip();
      if (ready(woodImg)) {
        const fit = Math.max(w / woodImg.naturalWidth, h / woodImg.naturalHeight);
        ctx.drawImage(woodImg, (w - woodImg.naturalWidth * fit) * 0.5, (h - woodImg.naturalHeight * fit) * 0.5, woodImg.naturalWidth * fit, woodImg.naturalHeight * fit);
      } else {
        ctx.drawImage(getWoodFallback(themeKey, theme), 0, 0, w, h);
      }
      const twg = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.16, w * 0.5, h * 0.5, w * 0.72);
      twg.addColorStop(0, 'rgba(255, 224, 180, 0.08)'); twg.addColorStop(1, 'rgba(0, 0, 0, 0.48)');
      ctx.fillStyle = twg; ctx.fillRect(0, 0, w, h);
      ctx.restore();

      drawContractCard(ctx, w, h, sec, {
        docTitle: c.dcDocTitle || 'CONTRACT',
        signature: c.dcSignature || 'P.T Barnum',
        stamp: c.dcStamp || 'PAID',
        tilt: c.dcTilt ?? 0.5
      }, themeKey, theme, customDoc, capture);
    }

    drawDustMotes(ctx, w, h, sec, 0.35);

    const grain = getGrain();
    ctx.save(); ctx.globalAlpha = 0.065;
    const pat = ctx.createPattern(grain, 'repeat');
    if (pat) {
      ctx.translate(-Math.floor((sec * 24) % 7) * 13, -Math.floor((sec * 24) % 5) * 17);
      ctx.fillStyle = pat; ctx.fillRect(0, 0, w + 140, h + 140);
    }
    ctx.restore();

    if (mode !== 'Contract Only Reveal' && sec < 0.65) {
      const fi = 1 - smoother(span(sec, 0.05, 0.58));
      if (fi > 0.01) { ctx.fillStyle = `rgba(0,0,0,${fi.toFixed(3)})`; ctx.fillRect(0, 0, w, h); }
    }
  }

  window.DualComparisonBars = {
    id: 'dual-comparison-bars',
    duration: DURATION,
    fields,
    draw
  };
})();
