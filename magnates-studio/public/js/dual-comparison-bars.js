(() => {
  const ASSET_ROOT = '/assets/dual-comparison-bars/';
  const DURATION = 13.8;
  const MAX_COUNTER_LEN = 20;

  const clamp = (n, lo = 0, hi = 1) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
  const safeNum = (v, fb, lo, hi) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fb;
  };
  const cleanText = (v, max) => Array.from(String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, '')).slice(0, max).join('');
  const mix = (a, b, t) => a + (b - a) * t;
  const mixRGB = (c0, c1, t) => [
    Math.round(mix(c0[0], c1[0], t)),
    Math.round(mix(c0[1], c1[1], t)),
    Math.round(mix(c0[2], c1[2], t))
  ];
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

  const pw = (t, pts) => {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      if (t <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], smooth(span(t, pts[i - 1][0], pts[i][0])));
    }
    return pts[pts.length - 1][1];
  };
  const THEMES = {
    'Classic Crimson vs Emerald': {
      bgDark: '#080403', rayA: '#0b0504', rayB: '#441d16',
      bar1Top: '#eb0708', bar1Bot: '#960507', bar1Glow: '234, 14, 18',
      bar2Top: '#3eff4a', bar2Bot: '#29db42', bar2Glow: '54, 248, 86',
      flare: '22, 146, 255', beam: '12, 164, 255',
      paperBase: '#e2cfab', paperEdge: '#c2a87b', ink: '#31291e',
      stamp: '#3b3222', woodA: '#3a2315', woodB: '#1d1109',
      gridCol: '#d99e76', flareRGB: [22, 146, 255], beamRGB: [12, 164, 255]
    },
    'Midnight Before vs After': {
      bgDark: '#060a12', rayA: '#0a111d', rayB: '#16253b',
      bar1Top: '#f97316', bar1Bot: '#9a3412', bar1Glow: '249, 115, 22',
      bar2Top: '#38bdf8', bar2Bot: '#0369a1', bar2Glow: '56, 189, 248',
      flare: '125, 211, 252', beam: '56, 189, 248',
      paperBase: '#ece8df', paperEdge: '#c5bfb2', ink: '#1e242c',
      stamp: '#0c4a6e', woodA: '#1c2430', woodB: '#0f141c',
      gridCol: '#7dd3fc', flareRGB: [125, 211, 252], beamRGB: [56, 189, 248]
    },
    'Burn vs Revenue (Finance)': {
      bgDark: '#090909', rayA: '#101010', rayB: '#262118',
      bar1Top: '#ef4444', bar1Bot: '#7f1d1d', bar1Glow: '239, 68, 68',
      bar2Top: '#facc15', bar2Bot: '#a16207', bar2Glow: '250, 204, 21',
      flare: '254, 224, 112', beam: '250, 204, 21',
      paperBase: '#e8d7b9', paperEdge: '#b99c6e', ink: '#1c1917',
      stamp: '#7f1d1d', woodA: '#2b1e14', woodB: '#17100b',
      gridCol: '#fcd34d', flareRGB: [254, 224, 112], beamRGB: [250, 204, 21]
    },
    'Rival Brands (Cobalt vs Gold)': {
      bgDark: '#080714', rayA: '#0d0b1f', rayB: '#201a3d',
      bar1Top: '#60a5fa', bar1Bot: '#1e40af', bar1Glow: '96, 165, 250',
      bar2Top: '#f59e0b', bar2Bot: '#b45309', bar2Glow: '245, 158, 11',
      flare: '147, 197, 253', beam: '251, 191, 36',
      paperBase: '#ede2cc', paperEdge: '#bfa77e', ink: '#1e1b2e',
      stamp: '#92400e', woodA: '#261b20', woodB: '#150f12',
      gridCol: '#a5b4fc', flareRGB: [147, 197, 253], beamRGB: [251, 191, 36]
    }
  };
  const hexToRgb = (hex, fb = [0, 0, 0]) => {
    const s = String(hex || '').trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(s)) {
      return [parseInt(s[0] + s[0], 16), parseInt(s[1] + s[1], 16), parseInt(s[2] + s[2], 16)];
    }
    if (/^[0-9a-fA-F]{6}$/.test(s)) {
      return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
    }
    return fb;
  };
  const THEME_NAMES = Object.keys(THEMES);
  const MOTION_MODES = [
    'Bar Race → Contract → Gallery',
    'Gallery → Contract → Bar Race (Reverse)',
    'Bars Only (Extended Hold)',
    'Contract Only Reveal',
    'Gallery Finale Only'
  ];
  const BARS_MOTIONS = [
    'Original (Bar 1 → Split → Bar 2)',
    'Simultaneous Rise',
    'Reverse (Bar 2 → Bar 1)',
    'Swap Left / Right'
  ];
  const WOOD_OPEN_MODES = [
    'Split Up/Down (Original)',
    'Split Left/Right',
    'Slide Down',
    'Slide Up',
    'Fade Out (Smooth Dissolve)'
  ];
  const GALLERY_MOTIONS = [
    'Original (Push-Through)',
    'Reverse (Pull-Back)',
    'Glide Left (Roll Right)',
    'Slow Float (No Roll)',
    'Hero Zoom Only (No Visitors)',
    'Crowd-First Sweep'
  ];
  const SHADOW_DIRS = [
    'Bottom Up (Floor)',
    'Top Down (Ceiling)',
    'Left to Right',
    'Right to Left',
    'Radial Vignette',
    'Off'
  ];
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
    ['dcBarsMotion', 'Bars procedural motion', BARS_MOTIONS],
    ['dcWoodOpen', 'Wood table reveal motion', WOOD_OPEN_MODES],
    ['dcGalleryMotion', 'Gallery & people motion', GALLERY_MOTIONS],
    ['dcShadowDir', 'Shadow wipe direction', SHADOW_DIRS],
    ['dcShadowColor', 'Shadow / overlay color', '#000000'],
    range('dcShadowOpacity', 'Shadow overlay opacity', 0, 1.0, 1.0, 0.05),
    ['dcVisitorsOn', 'Show foreground visitors', ['On', 'Off']],
    ['dcHeroOn', 'Show hero cutout', ['On', 'Off']],
    ['dcCrowdOn', 'Show cheering crowd', ['On', 'Off']],
    ['dcGridStyle', 'Backdrop grid style', GRID_STYLES],
    range('dcGridOpacity', 'Grid opacity', 0, 1.0, 0.34, 0.02),
    ['dcGridColor', 'Grid line color', '#d99e76'],
    // Note: bundled barnum-ghost.webp has baked ~0.48 alpha, so 0.28 renders ~0.135 subtle haunting depth
    range('dcGhostOpacity', 'Ghost portrait opacity', 0, 0.85, 0.28, 0.02),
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
    range('dcFlare', 'Cyan optical flare intensity', 0, 1.8, 1.0, 0.05),
    range('dcTilt', 'Contract resting tilt', -12, 12, 0.5, 0.5),
    photo('dcGhostImg', 'Replace ghost portrait'),
    photo('dcCustomBg', 'Replace wood table photo'),
    photo('dcCustomDoc', 'Replace document image'),
    photo('dcHallImg', 'Replace gallery hallway'),
    photo('dcPairImg', 'Replace left visitors pair cutout'),
    photo('dcLadyImg', 'Replace right lady cutout'),
    photo('dcHeroImg', 'Replace hero arms-up cutout'),
    photo('dcCrowdImg', 'Replace cheering crowd silhouette')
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
    rg.addColorStop(0, theme.paperBase); rg.addColorStop(0.76, theme.paperBase); rg.addColorStop(1, theme.paperEdge);
    g.fillStyle = rg; g.fillRect(0, 0, c.width, c.height);
    let seed = 88421;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 2400; i++) {
      const px = rnd() * c.width, py = rnd() * c.height;
      const a = 0.018 + rnd() * 0.048;
      g.fillStyle = rnd() > 0.42 ? `rgba(78,56,28,${a.toFixed(3)})` : `rgba(255,250,238,${a.toFixed(3)})`;
      g.fillRect(px, py, 1 + rnd() * 2.5, 1 + rnd() * 2.5);
    }
    for (let i = 0; i < 18; i++) {
      const bx = rnd() * c.width, by = rnd() * c.height, br = 22 + rnd() * 58;
      const bg = g.createRadialGradient(bx, by, 0, bx, by, br);
      bg.addColorStop(0, `rgba(116,86,48,${(0.04 + rnd() * 0.06).toFixed(3)})`);
      bg.addColorStop(1, 'rgba(116,86,48,0)');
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

  // Smooth cubic-Bezier upright hand-lettered marker glyphs — FULL A-Z, 0-9 & punctuation!
  // Box: digits & caps y=0.22..0.82 (0.60*capH), '$' y=0.02..0.99, ',' y=0.72..0.84.
  const GLYPHS = {
    '$': [
      [[0.84,0.28], [0.76,0.14, 0.22,0.14, 0.18,0.33], [0.15,0.48, 0.88,0.48, 0.84,0.68], [0.80,0.84, 0.24,0.88, 0.12,0.72]],
      [[0.52,0.02], [0.51,0.34, 0.49,0.66, 0.48,0.99]]
    ],
    '€': [
      [[0.84,0.30], [0.64,0.18, 0.24,0.20, 0.22,0.52], [0.20,0.82, 0.62,0.86, 0.84,0.74]],
      [[0.10,0.44], [0.34,0.44, 0.54,0.44, 0.72,0.44]],
      [[0.10,0.60], [0.34,0.60, 0.54,0.60, 0.70,0.60]]
    ],
    '£': [
      [[0.82,0.32], [0.74,0.18, 0.36,0.18, 0.34,0.44], [0.32,0.62, 0.26,0.74, 0.14,0.82], [0.36,0.80, 0.62,0.82, 0.86,0.80]],
      [[0.16,0.52], [0.36,0.52, 0.54,0.52, 0.72,0.52]]
    ],
    '¥': [
      [[0.16,0.22], [0.30,0.32, 0.42,0.40, 0.50,0.48]],
      [[0.84,0.22], [0.70,0.32, 0.58,0.40, 0.50,0.48]],
      [[0.50,0.48], [0.50,0.60, 0.50,0.72, 0.50,0.82]],
      [[0.22,0.56], [0.40,0.56, 0.60,0.56, 0.78,0.56]],
      [[0.24,0.73], [0.40,0.73, 0.60,0.73, 0.76,0.73]]
    ],
    '0': [[[0.52,0.22], [0.16,0.22, 0.10,0.52, 0.14,0.68], [0.18,0.82, 0.46,0.84, 0.62,0.80], [0.84,0.75, 0.90,0.46, 0.84,0.32], [0.79,0.23, 0.66,0.22, 0.52,0.22]]],
    '1': [[[0.22,0.36], [0.34,0.30, 0.46,0.24, 0.54,0.22], [0.52,0.42, 0.50,0.62, 0.48,0.82]], [[0.16,0.82], [0.38,0.81, 0.62,0.81, 0.84,0.80]]],
    '2': [[[0.14,0.37], [0.18,0.18, 0.78,0.16, 0.84,0.35], [0.88,0.50, 0.40,0.66, 0.12,0.82], [0.36,0.80, 0.64,0.81, 0.88,0.80]]],
    '3': [[[0.16,0.30], [0.38,0.18, 0.82,0.18, 0.82,0.36], [0.82,0.46, 0.58,0.50, 0.40,0.50], [0.64,0.50, 0.88,0.56, 0.86,0.70], [0.84,0.84, 0.34,0.86, 0.12,0.75]]],
    '4': [[[0.66,0.22], [0.46,0.36, 0.24,0.50, 0.10,0.62], [0.36,0.61, 0.64,0.60, 0.92,0.60]], [[0.68,0.22], [0.66,0.42, 0.65,0.62, 0.64,0.82]]],
    '5': [[[0.84,0.23], [0.62,0.22, 0.40,0.22, 0.20,0.23], [0.18,0.33, 0.18,0.42, 0.18,0.50], [0.42,0.42, 0.86,0.44, 0.86,0.64], [0.86,0.82, 0.38,0.86, 0.12,0.76]]],
    '6': [[[0.76,0.22], [0.44,0.22, 0.16,0.40, 0.14,0.64], [0.12,0.84, 0.48,0.85, 0.72,0.78], [0.88,0.72, 0.88,0.52, 0.64,0.48], [0.42,0.45, 0.22,0.52, 0.16,0.63]]],
    '7': [[[0.12,0.25], [0.38,0.21, 0.64,0.21, 0.88,0.22], [0.70,0.42, 0.50,0.64, 0.34,0.82]]],
    '8': [[[0.52,0.48], [0.16,0.42, 0.14,0.22, 0.50,0.22], [0.84,0.22, 0.86,0.42, 0.52,0.48], [0.14,0.56, 0.12,0.82, 0.50,0.82], [0.88,0.82, 0.88,0.56, 0.52,0.48]]],
    '9': [[[0.82,0.40], [0.68,0.54, 0.28,0.56, 0.16,0.42], [0.08,0.32, 0.22,0.20, 0.52,0.22], [0.82,0.23, 0.90,0.36, 0.74,0.58], [0.62,0.70, 0.46,0.78, 0.28,0.83]]],
    'A': [[[0.12,0.82], [0.24,0.56, 0.38,0.34, 0.50,0.22], [0.64,0.36, 0.78,0.58, 0.88,0.82]], [[0.24,0.58], [0.42,0.57, 0.60,0.57, 0.76,0.58]]],
    'B': [[[0.20,0.22], [0.20,0.42, 0.20,0.62, 0.20,0.82]], [[0.20,0.22], [0.58,0.20, 0.82,0.24, 0.80,0.38], [0.78,0.48, 0.54,0.51, 0.22,0.51], [0.60,0.51, 0.88,0.56, 0.86,0.70], [0.84,0.82, 0.52,0.84, 0.20,0.82]]],
    'C': [[[0.84,0.32], [0.68,0.18, 0.22,0.18, 0.16,0.52], [0.12,0.82, 0.62,0.88, 0.86,0.72]]],
    'D': [[[0.20,0.22], [0.20,0.42, 0.20,0.62, 0.20,0.82]], [[0.20,0.22], [0.66,0.20, 0.90,0.34, 0.88,0.54], [0.86,0.74, 0.62,0.84, 0.20,0.82]]],
    'E': [[[0.82,0.22], [0.58,0.22, 0.36,0.22, 0.18,0.23], [0.18,0.44, 0.18,0.64, 0.18,0.82], [0.42,0.82, 0.64,0.82, 0.86,0.81]], [[0.20,0.52], [0.40,0.52, 0.58,0.52, 0.74,0.52]]],
    'F': [[[0.82,0.22], [0.58,0.22, 0.36,0.22, 0.18,0.23], [0.18,0.44, 0.18,0.64, 0.18,0.82]], [[0.20,0.52], [0.40,0.52, 0.58,0.52, 0.74,0.52]]],
    'G': [[[0.84,0.32], [0.68,0.18, 0.20,0.18, 0.15,0.52], [0.11,0.82, 0.62,0.86, 0.84,0.74], [0.86,0.66, 0.86,0.58, 0.84,0.54], [0.70,0.54, 0.58,0.54, 0.48,0.54]]],
    'H': [[[0.18,0.22], [0.18,0.42, 0.18,0.62, 0.18,0.82]], [[0.82,0.22], [0.82,0.42, 0.82,0.62, 0.82,0.82]], [[0.18,0.52], [0.40,0.52, 0.60,0.52, 0.82,0.52]]],
    'I': [[[0.26,0.22], [0.44,0.22, 0.60,0.22, 0.74,0.22]], [[0.50,0.22], [0.50,0.42, 0.50,0.62, 0.50,0.82]], [[0.24,0.82], [0.44,0.82, 0.60,0.82, 0.76,0.82]]],
    'J': [[[0.74,0.22], [0.74,0.42, 0.74,0.60, 0.72,0.72], [0.68,0.84, 0.28,0.88, 0.18,0.72]]],
    'K': [[[0.18,0.22], [0.18,0.42, 0.18,0.62, 0.18,0.82]], [[0.82,0.22], [0.60,0.36, 0.38,0.48, 0.22,0.54]], [[0.34,0.48], [0.52,0.60, 0.68,0.72, 0.86,0.82]]],
    'L': [[[0.20,0.22], [0.20,0.44, 0.20,0.64, 0.20,0.82], [0.44,0.82, 0.66,0.82, 0.86,0.82]]],
    'M': [[[0.12,0.82], [0.14,0.58, 0.16,0.36, 0.20,0.22], [0.30,0.38, 0.42,0.52, 0.50,0.64], [0.60,0.52, 0.70,0.38, 0.80,0.22], [0.84,0.38, 0.86,0.60, 0.88,0.82]]],
    'N': [[[0.16,0.82], [0.16,0.58, 0.18,0.38, 0.18,0.22], [0.40,0.42, 0.60,0.62, 0.82,0.82], [0.82,0.62, 0.84,0.42, 0.84,0.22]]],
    'O': [[[0.50,0.22], [0.14,0.22, 0.10,0.52, 0.16,0.70], [0.22,0.84, 0.54,0.85, 0.76,0.78], [0.90,0.70, 0.90,0.36, 0.76,0.26], [0.68,0.22, 0.60,0.22, 0.50,0.22]]],
    'P': [[[0.20,0.82], [0.20,0.60, 0.20,0.40, 0.20,0.22], [0.62,0.20, 0.88,0.26, 0.86,0.42], [0.84,0.56, 0.56,0.58, 0.22,0.56]]],
    'Q': [[[0.50,0.22], [0.14,0.22, 0.10,0.52, 0.16,0.70], [0.22,0.84, 0.54,0.85, 0.76,0.78], [0.90,0.70, 0.90,0.36, 0.76,0.26], [0.68,0.22, 0.60,0.22, 0.50,0.22]], [[0.56,0.66], [0.68,0.74, 0.80,0.80, 0.90,0.86]]],
    'R': [[[0.20,0.82], [0.20,0.60, 0.20,0.40, 0.20,0.22], [0.62,0.20, 0.86,0.24, 0.84,0.40], [0.82,0.54, 0.54,0.56, 0.22,0.54]], [[0.46,0.55], [0.60,0.66, 0.74,0.74, 0.88,0.82]]],
    'S': [[[0.84,0.30], [0.70,0.16, 0.20,0.18, 0.18,0.36], [0.16,0.50, 0.88,0.48, 0.86,0.68], [0.84,0.84, 0.30,0.88, 0.14,0.72]]],
    'T': [[[0.10,0.23], [0.36,0.22, 0.64,0.22, 0.90,0.23]], [[0.50,0.23], [0.50,0.44, 0.50,0.64, 0.49,0.82]]],
    'U': [[[0.16,0.22], [0.16,0.46, 0.14,0.68, 0.24,0.76], [0.36,0.86, 0.66,0.86, 0.78,0.74], [0.86,0.66, 0.84,0.46, 0.84,0.22]]],
    'V': [[[0.12,0.22], [0.24,0.44, 0.38,0.64, 0.50,0.82], [0.62,0.64, 0.76,0.44, 0.88,0.22]]],
    'W': [[[0.08,0.22], [0.14,0.48, 0.20,0.68, 0.28,0.82], [0.36,0.66, 0.44,0.50, 0.50,0.38], [0.56,0.50, 0.64,0.66, 0.72,0.82], [0.80,0.68, 0.86,0.48, 0.92,0.22]]],
    'X': [[[0.14,0.22], [0.38,0.42, 0.62,0.62, 0.86,0.82]], [[0.86,0.22], [0.62,0.42, 0.38,0.62, 0.14,0.82]]],
    'Y': [[[0.14,0.22], [0.28,0.36, 0.40,0.46, 0.50,0.54]], [[0.86,0.22], [0.72,0.36, 0.60,0.46, 0.50,0.54]], [[0.50,0.54], [0.50,0.64, 0.50,0.74, 0.49,0.82]]],
    'Z': [[[0.14,0.23], [0.40,0.22, 0.64,0.22, 0.86,0.23], [0.62,0.44, 0.38,0.64, 0.14,0.82], [0.40,0.82, 0.64,0.82, 0.88,0.82]]],
    ',': [[[0.56,0.72], [0.54,0.77, 0.49,0.81, 0.43,0.84]]],
    '.': [[[0.48,0.79], [0.50,0.80, 0.51,0.81, 0.52,0.82]]],
    ':': [[[0.48,0.38], [0.50,0.39, 0.51,0.40, 0.52,0.41]], [[0.48,0.76], [0.50,0.77, 0.51,0.78, 0.52,0.79]]],
    '/': [[[0.78,0.20], [0.58,0.42, 0.40,0.64, 0.22,0.84]]],
    '%': [[[0.82,0.23], [0.60,0.43, 0.38,0.63, 0.18,0.82]], [[0.26,0.24], [0.12,0.24, 0.12,0.42, 0.26,0.42], [0.40,0.42, 0.40,0.24, 0.26,0.24]], [[0.74,0.62], [0.60,0.62, 0.60,0.80, 0.74,0.80], [0.88,0.80, 0.88,0.62, 0.74,0.62]]],
    '+': [[[0.18,0.52], [0.40,0.52, 0.62,0.52, 0.82,0.52]], [[0.50,0.28], [0.50,0.44, 0.50,0.60, 0.50,0.76]]],
    '-': [[[0.20,0.52], [0.40,0.52, 0.60,0.52, 0.80,0.52]]],
    '!': [[[0.50,0.22], [0.50,0.40, 0.50,0.54, 0.50,0.66]], [[0.49,0.79], [0.50,0.80, 0.51,0.81, 0.51,0.82]]],
    '?': [[[0.20,0.34], [0.24,0.18, 0.82,0.18, 0.80,0.38], [0.78,0.52, 0.52,0.54, 0.50,0.66]], [[0.49,0.79], [0.50,0.80, 0.51,0.81, 0.51,0.82]]],
    "'": [[[0.50,0.20], [0.48,0.28, 0.46,0.34, 0.44,0.38]]],
    '(': [[[0.66,0.18], [0.36,0.32, 0.36,0.68, 0.66,0.86]]],
    ')': [[[0.34,0.18], [0.64,0.32, 0.64,0.68, 0.34,0.86]]],
    // Smooth hand-lettered lowercase a-z (x-height y=0.42..0.82, ascenders y=0.22, descenders y=0.97)
    'a': [[[0.78,0.50], [0.66,0.38, 0.20,0.40, 0.16,0.64], [0.14,0.82, 0.56,0.86, 0.78,0.70]], [[0.80,0.44], [0.78,0.58, 0.78,0.72, 0.80,0.82]]],
    'b': [[[0.20,0.22], [0.20,0.42, 0.20,0.62, 0.20,0.82]], [[0.20,0.52], [0.42,0.38, 0.86,0.40, 0.86,0.62], [0.86,0.82, 0.44,0.86, 0.20,0.74]]],
    'c': [[[0.82,0.50], [0.66,0.38, 0.20,0.40, 0.18,0.62], [0.16,0.84, 0.64,0.86, 0.84,0.74]]],
    'd': [[[0.80,0.22], [0.80,0.42, 0.80,0.62, 0.80,0.82]], [[0.80,0.52], [0.58,0.38, 0.14,0.40, 0.14,0.62], [0.14,0.82, 0.56,0.86, 0.80,0.74]]],
    'e': [[[0.18,0.62], [0.42,0.61, 0.66,0.60, 0.84,0.58], [0.84,0.38, 0.20,0.36, 0.16,0.62], [0.14,0.84, 0.60,0.86, 0.84,0.76]]],
    'f': [[[0.78,0.26], [0.64,0.18, 0.44,0.20, 0.42,0.38], [0.40,0.54, 0.40,0.68, 0.40,0.82]], [[0.18,0.46], [0.36,0.46, 0.54,0.46, 0.72,0.46]]],
    'g': [[[0.80,0.48], [0.62,0.38, 0.18,0.40, 0.16,0.62], [0.14,0.82, 0.58,0.84, 0.80,0.70]], [[0.80,0.44], [0.80,0.62, 0.80,0.78, 0.76,0.90], [0.70,1.00, 0.34,1.00, 0.18,0.92]]],
    'h': [[[0.20,0.22], [0.20,0.42, 0.20,0.62, 0.20,0.82]], [[0.20,0.56], [0.38,0.40, 0.82,0.38, 0.82,0.58], [0.82,0.68, 0.82,0.76, 0.82,0.82]]],
    'i': [[[0.50,0.44], [0.50,0.58, 0.50,0.70, 0.50,0.82]], [[0.49,0.26], [0.50,0.27, 0.51,0.28, 0.52,0.28]]],
    'j': [[[0.58,0.44], [0.58,0.62, 0.58,0.78, 0.54,0.90], [0.48,1.00, 0.26,1.00, 0.16,0.90]], [[0.57,0.26], [0.58,0.27, 0.59,0.28, 0.60,0.28]]],
    'k': [[[0.22,0.22], [0.22,0.42, 0.22,0.62, 0.22,0.82]], [[0.78,0.44], [0.58,0.54, 0.40,0.60, 0.24,0.64]], [[0.38,0.60], [0.54,0.68, 0.68,0.76, 0.82,0.82]]],
    'l': [[[0.48,0.22], [0.48,0.42, 0.48,0.62, 0.48,0.74], [0.48,0.82, 0.58,0.84, 0.72,0.80]]],
    'm': [[[0.10,0.44], [0.10,0.58, 0.10,0.70, 0.10,0.82]], [[0.10,0.54], [0.24,0.40, 0.48,0.40, 0.50,0.56], [0.50,0.66, 0.50,0.74, 0.50,0.82]], [[0.50,0.54], [0.64,0.40, 0.88,0.40, 0.90,0.56], [0.90,0.66, 0.90,0.74, 0.90,0.82]]],
    'n': [[[0.18,0.44], [0.18,0.58, 0.18,0.70, 0.18,0.82]], [[0.18,0.56], [0.36,0.40, 0.82,0.38, 0.82,0.58], [0.82,0.68, 0.82,0.76, 0.82,0.82]]],
    'o': [[[0.50,0.42], [0.18,0.42, 0.14,0.62, 0.18,0.74], [0.24,0.84, 0.66,0.86, 0.80,0.76], [0.90,0.66, 0.86,0.44, 0.50,0.42]]],
    'p': [[[0.20,0.44], [0.20,0.62, 0.20,0.80, 0.20,0.98]], [[0.20,0.52], [0.42,0.38, 0.86,0.40, 0.86,0.62], [0.86,0.82, 0.44,0.86, 0.20,0.74]]],
    'q': [[[0.80,0.44], [0.80,0.62, 0.80,0.80, 0.80,0.98]], [[0.80,0.52], [0.58,0.38, 0.14,0.40, 0.14,0.62], [0.14,0.82, 0.56,0.86, 0.80,0.74]]],
    'r': [[[0.22,0.44], [0.22,0.58, 0.22,0.70, 0.22,0.82]], [[0.22,0.58], [0.34,0.42, 0.62,0.38, 0.80,0.46]]],
    's': [[[0.80,0.50], [0.64,0.38, 0.20,0.40, 0.18,0.54], [0.18,0.66, 0.84,0.62, 0.82,0.74], [0.78,0.86, 0.30,0.88, 0.16,0.76]]],
    't': [[[0.48,0.28], [0.48,0.46, 0.48,0.64, 0.50,0.76], [0.52,0.84, 0.68,0.84, 0.80,0.78]], [[0.20,0.45], [0.40,0.44, 0.60,0.44, 0.78,0.44]]],
    'u': [[[0.18,0.44], [0.18,0.58, 0.18,0.70, 0.26,0.78], [0.40,0.86, 0.68,0.84, 0.80,0.70]], [[0.80,0.44], [0.80,0.58, 0.80,0.70, 0.80,0.82]]],
    'v': [[[0.14,0.44], [0.26,0.58, 0.38,0.72, 0.50,0.82], [0.62,0.72, 0.74,0.58, 0.86,0.44]]],
    'w': [[[0.08,0.44], [0.16,0.60, 0.22,0.72, 0.28,0.82], [0.36,0.70, 0.44,0.60, 0.50,0.52], [0.56,0.60, 0.64,0.70, 0.72,0.82], [0.78,0.72, 0.86,0.60, 0.92,0.44]]],
    'x': [[[0.16,0.44], [0.38,0.56, 0.62,0.70, 0.84,0.82]], [[0.84,0.44], [0.62,0.56, 0.38,0.70, 0.16,0.82]]],
    'y': [[[0.18,0.44], [0.28,0.58, 0.40,0.70, 0.52,0.78]], [[0.84,0.44], [0.68,0.62, 0.50,0.82, 0.32,0.98]]],
    'z': [[[0.16,0.45], [0.40,0.44, 0.62,0.44, 0.84,0.45], [0.62,0.58, 0.40,0.70, 0.16,0.82], [0.40,0.82, 0.62,0.82, 0.86,0.82]]]
  };
  const GLYPH_BOX_W = { '$':0.70, '1':0.72, '4':0.80, 'I':0.46, 'M':0.94, 'W':0.98, 'i':0.30, 'l':0.34, 'j':0.34, 'f':0.48, 'r':0.52, 't':0.48, 'm':0.96, 'w':0.96, ',':0.34, '.':0.30, ':':0.30, '!':0.32, "'":0.28, '(':0.36, ')':0.36, '%':0.86, '+':0.72, '-':0.72, '/':0.54, ' ':0.36 };
  const GLYPH_ADV   = { '$':0.90, '1':0.80, '4':0.88, 'I':0.54, 'M':1.02, 'W':1.06, 'i':0.36, 'l':0.38, 'j':0.40, 'f':0.54, 'r':0.56, 't':0.54, 'm':1.02, 'w':1.02, ',':0.34, '.':0.30, ':':0.34, '!':0.38, "'":0.32, '(':0.40, ')':0.40, '%':0.94, '+':0.80, '-':0.80, '/':0.60, ' ':0.36 };
  const hasOwnGlyph = ch => Object.prototype.hasOwnProperty.call(GLYPHS, ch);
  const normGlyphKey = ch => hasOwnGlyph(ch) ? ch : (hasOwnGlyph(ch.toUpperCase()) ? ch.toUpperCase() : ch);

  function drawMarkerCounter(ctx, text, cx, cy, capH, flareRamp) {
    if (!Number.isFinite(capH) || capH <= 0) return;
    const str = cleanText(text, MAX_COUNTER_LEN);
    const chars = Array.from(str).map(normGlyphKey);
    if (!chars.length) return;
    const r = clamp(flareRamp, 0, 1);

    const getBox = ch => (Object.prototype.hasOwnProperty.call(GLYPH_BOX_W, ch) ? GLYPH_BOX_W[ch] : 0.76) * capH;
    const getAdv = ch => (Object.prototype.hasOwnProperty.call(GLYPH_ADV, ch) ? GLYPH_ADV[ch] : 0.86) * capH;
    const totalW = chars.reduce((s, ch) => s + getAdv(ch), 0);
    const hasCustom = chars.every(ch => ch === ' ' || hasOwnGlyph(ch));

    // Warm neutral matte white at 0.70s (0% cyan!) crossfading smoothly into electric pale-azure bloom by 1.02s
    const glowArr = mixRGB([255, 246, 238], [136, 208, 255], r);
    const glowCss = `${glowArr[0]}, ${glowArr[1]}, ${glowArr[2]}`;
    const coreArr = mixRGB([241, 231, 219], [255, 255, 255], r);
    const midArr  = mixRGB([244, 235, 225], [238, 250, 255], r);
    const coreCol = `rgb(${coreArr[0]}, ${coreArr[1]}, ${coreArr[2]})`;
    const midCol  = `rgba(${midArr[0]}, ${midArr[1]}, ${midArr[2]}, ${mix(0.45, 0.92, r).toFixed(3)})`;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.transform(1, 0, -0.19, 1, 0, 0); // unified 10.76° italic slant

    if (!hasCustom) {
      ctx.font = `italic 700 ${(capH * 0.72).toFixed(1)}px "Segoe Print", "Chalkboard SE", "Comic Sans MS", cursive`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.shadowColor = `rgba(${glowCss}, ${mix(0.32, 0.82, r).toFixed(3)})`;
      ctx.shadowBlur = Math.min(80, capH * mix(0.18, 0.42, r));
      ctx.fillStyle = coreCol; ctx.fillText(str, 0, 0, capH * 10);
      ctx.shadowBlur = 0; ctx.fillText(str, 0, 0, capH * 10);
      ctx.restore();
      return;
    }

    const lw = Math.max(1.8, capH * 0.124);
    const renderPass = (strokeStyle, lineWidth, blurColor, blurAmt, comp = 'source-over') => {
      let px = -totalW * 0.5;
      const py = -capH * 0.5;
      ctx.globalCompositeOperation = comp;
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = blurAmt > 0 ? blurColor : 'transparent';
      ctx.shadowBlur = Math.min(80, blurAmt);
      for (const ch of chars) {
        const advW = getAdv(ch);
        const boxW = getBox(ch);
        const ox = (advW - boxW) * 0.5;
        if (hasOwnGlyph(ch)) {
          for (const segs of GLYPHS[ch]) {
            ctx.beginPath();
            ctx.moveTo(px + ox + segs[0][0] * boxW, py + segs[0][1] * capH);
            for (let i = 1; i < segs.length; i++) {
              const s = segs[i];
              ctx.bezierCurveTo(
                px + ox + s[0] * boxW, py + s[1] * capH,
                px + ox + s[2] * boxW, py + s[3] * capH,
                px + ox + s[4] * boxW, py + s[5] * capH
              );
            }
            ctx.stroke();
          }
        }
        px += advW;
      }
    };

    const bloomComp = r > 0.05 ? 'screen' : 'source-over';
    // Pass 1: wide optical scatter (screen blend prevents dark sunburst muddying blue bloom!)
    renderPass(`rgba(${glowCss}, ${mix(0.24, 0.72, r).toFixed(3)})`, lw * 1.12, `rgba(${glowCss}, ${mix(0.26, 0.96, r).toFixed(3)})`, capH * mix(0.16, 0.56, r), bloomComp);
    if (r > 0.3) {
      renderPass(`rgba(${glowCss}, ${(0.42 * r).toFixed(3)})`, lw * 1.06, `rgba(${glowCss}, ${(0.88 * r).toFixed(3)})`, capH * 0.34, 'screen');
    }
    // Pass 2: tight ice-blue corona
    renderPass(midCol, lw * 1.06, `rgba(${glowCss}, ${mix(0.22, 0.95, r).toFixed(3)})`, capH * mix(0.05, 0.24, r), bloomComp);
    // Pass 3: solid crisp core
    renderPass(coreCol, lw * 0.94, 'transparent', 0, 'source-over');
    ctx.restore();
  }

  // Ink-mode renderer reusing the FULL A-Z, 0-9 & currency cubic-Bezier GLYPHS on the aged parchment contract!
  function drawInkGlyphText(ctx, text, cx, cy, capH, color, opts = {}) {
    if (!Number.isFinite(capH) || capH <= 0) return;
    const str = cleanText(text, opts.maxLen || 28);
    const chars = Array.from(str).map(normGlyphKey);
    if (!chars.length) return;
    const getBox = ch => (Object.prototype.hasOwnProperty.call(GLYPH_BOX_W, ch) ? GLYPH_BOX_W[ch] : 0.76) * capH;
    const getAdv = ch => (Object.prototype.hasOwnProperty.call(GLYPH_ADV, ch) ? GLYPH_ADV[ch] : 0.86) * capH;
    const track = Number.isFinite(opts.tracking) ? opts.tracking * capH : 0;
    const totalW = Math.max(0.01, chars.reduce((s, ch) => s + getAdv(ch) + track, -track));
    const hasCustom = chars.every(ch => ch === ' ' || hasOwnGlyph(ch));
    const maxW = opts.maxWidth || 0;
    const sx = maxW > 0 && totalW > maxW ? maxW / totalW : 1;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(opts.rot || 0);
    // Preserve uniform italic slant regardless of horizontal maxWidth fit!
    ctx.transform(1, 0, -0.17, 1, 0, 0);
    ctx.scale(sx, 1);
    if (!hasCustom) {
      ctx.font = `italic 700 ${(capH * 0.72).toFixed(1)}px "Segoe Print", "Georgia", cursive`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = color; ctx.fillText(str, 0, 0, maxW || capH * 12);
      ctx.restore();
      return;
    }
    const lw = Math.max(1.3, capH * (opts.weight || 0.118));
    let px = -totalW * 0.5;
    const py = -capH * 0.5;
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (opts.shadowColor) {
      ctx.shadowColor = opts.shadowColor;
      ctx.shadowBlur = Math.min(80, opts.shadowBlur || 2);
    }
    for (const ch of chars) {
      const advW = getAdv(ch);
      const boxW = getBox(ch);
      const ox = (advW - boxW) * 0.5;
      if (hasOwnGlyph(ch)) {
        for (const segs of GLYPHS[ch]) {
          ctx.beginPath();
          ctx.moveTo(px + ox + segs[0][0] * boxW, py + segs[0][1] * capH);
          for (let i = 1; i < segs.length; i++) {
            const s = segs[i];
            ctx.bezierCurveTo(
              px + ox + s[0] * boxW, py + s[1] * capH,
              px + ox + s[2] * boxW, py + s[3] * capH,
              px + ox + s[4] * boxW, py + s[5] * capH
            );
          }
          ctx.stroke();
        }
      }
      px += advW + track;
    }
    ctx.restore();
  }

  function drawSpiralSunburst(ctx, w, h, sec, theme, raySpeed, alpha = 1.0) {
    if (alpha <= 0.005) return;
    // Render onto a reusable offscreen layer when fading so bg + rays crossfade uniformly with zero double-alpha!
    let target = ctx;
    if (alpha < 0.995) {
      if (!texCache.sunLayer || texCache.sunLayer.width !== w || texCache.sunLayer.height !== h) {
        const oc = document.createElement('canvas'); oc.width = w; oc.height = h;
        texCache.sunLayer = oc;
      }
      target = texCache.sunLayer.getContext('2d');
      target.clearRect(0, 0, w, h);
    }
    target.fillStyle = theme.bgDark;
    target.fillRect(0, 0, w, h);
    const cx = w * 0.50, cy = h * 0.50;
    const maxR = Math.hypot(w, h) * 0.78;
    // Exact FFT-verified 19 lit mahogany arms (+ 19 dark gaps) from original 14:10.50–14:11.00 footage!
    const count = 19, step = (Math.PI * 2) / count;
    // Accelerates from gentle bar-race spin (0.14 rad/s) to brisk transition spin (~0.46 rad/s) at t=4.55s
    const accelSec = Math.max(0, sec - 4.45);
    const rot = (sec * 0.14 + accelSec * 0.34 * smooth(span(sec, 4.40, 5.20))) * raySpeed;

    target.save();
    target.translate(cx, cy);
    for (let i = 0; i < count; i++) {
      const a0 = rot + i * step, a1 = a0 + step * 0.50;
      target.fillStyle = theme.rayB;
      target.beginPath(); target.moveTo(0, 0);
      const segs = 12;
      for (let s = 1; s <= segs; s++) {
        const f = s / segs, r = f * maxR, swirl = f * 0.14 + f * f * 0.18;
        target.lineTo(Math.cos(a0 + swirl) * r, Math.sin(a0 + swirl) * r);
      }
      for (let s = segs; s >= 1; s--) {
        const f = s / segs, r = f * maxR, swirl = f * 0.14 + f * f * 0.18;
        target.lineTo(Math.cos(a1 + swirl) * r, Math.sin(a1 + swirl) * r);
      }
      target.closePath(); target.fill();
    }
    target.restore();

    if (alpha < 0.995) {
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.drawImage(texCache.sunLayer, 0, 0);
      ctx.restore();
    }
  }

  // Reuses Regaarder Studio's shared window.drawEditableGridGeometry OR classic barrel-warped grid!
  function drawBackdropGrid(ctx, w, h, gridStyle, gridColor, gridOpacity) {
    if (gridStyle === 'Off' || gridOpacity <= 0.01) return;
    const safeCol = typeof gridColor === 'string' && gridColor.trim() ? gridColor : '#d99e76';
    if (gridStyle !== 'Barrel Grid (Classic)' && typeof window.drawEditableGridGeometry === 'function') {
      ctx.save();
      window.drawEditableGridGeometry(ctx, w, h, {
        gridStyle, gridColor: safeCol, gridOpacity, gridDensity: 20, gridThickness: Math.max(0.8, h / 650), gridGlow: gridOpacity > 0.45
      });
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.globalAlpha = clamp(gridOpacity, 0, 1);
    ctx.strokeStyle = safeCol;
    ctx.lineWidth = Math.max(0.85, h * 0.0018);
    const cols = 14, rows = 8;
    const warpPt = (u, v) => {
      const dx = u - 0.5, dy = v - 0.5, r2 = dx * dx + dy * dy, k = 0.26;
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

  // True 2D Gaussian-feathered elliptical anamorphic lens flare (zero hard rect edges!)
  function drawAnamorphicCluster(ctx, cx, y, width, scaleH, rgb, alpha, variant = 'numeral') {
    const a = clamp(alpha, 0, 1);
    if (a <= 0.01 || width <= 8 || scaleH <= 1) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    const drawEllip = (dy, bw, bh, ea, col) => {
      const eaC = clamp(ea, 0, 1);
      if (eaC <= 0.005 || bw <= 2 || bh <= 0.6) return;
      ctx.save();
      ctx.translate(cx, y + dy);
      ctx.scale(bw * 0.5, bh * 0.5);
      const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      rg.addColorStop(0.00, `rgba(${col}, ${eaC.toFixed(3)})`);
      rg.addColorStop(0.30, `rgba(${col}, ${(eaC * 0.88).toFixed(3)})`);
      rg.addColorStop(0.52, `rgba(${col}, ${(eaC * 0.58).toFixed(3)})`);
      rg.addColorStop(0.72, `rgba(${col}, ${(eaC * 0.28).toFixed(3)})`);
      rg.addColorStop(0.88, `rgba(${col}, ${(eaC * 0.08).toFixed(3)})`);
      rg.addColorStop(1.00, `rgba(${col}, 0)`);
      ctx.fillStyle = rg;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    };

    if (variant === 'twin') {
      drawEllip(0, width * 1.08, scaleH * 1.68, a * 0.30, rgb);
      drawEllip(-scaleH * 0.34, width * 0.96, Math.max(2.2, scaleH * 0.48), a * 0.86, rgb);
      drawEllip(+scaleH * 0.32, width * 0.92, Math.max(2.2, scaleH * 0.46), a * 0.80, rgb);
      drawEllip(-scaleH * 0.34, width * 0.54, Math.max(1.6, scaleH * 0.20), a * 0.34, '120, 206, 255');
    } else {
      drawEllip(0, width * 1.10, scaleH * 1.74, a * 0.32, rgb);
      drawEllip(-scaleH * 0.36, width * 0.86, Math.max(2.0, scaleH * 0.34), a * 0.66, rgb);
      drawEllip(-scaleH * 0.13, width * 1.00, Math.max(2.2, scaleH * 0.38), a * 0.86, rgb);
      drawEllip(0, width * 0.82, Math.max(2.0, scaleH * 0.24), a * 0.50, '120, 206, 255');
      drawEllip(+scaleH * 0.17, width * 0.96, Math.max(2.0, scaleH * 0.36), a * 0.78, rgb);
      drawEllip(+scaleH * 0.40, width * 0.80, Math.max(1.8, scaleH * 0.30), a * 0.56, rgb);
    }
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
    const n = parseFloat(String(val ?? '').slice(0, 32).replace(/[^0-9.\-]/g, ''));
    return Number.isFinite(n) ? n : fallback;
  }

  function formatCounter(val, prefix) {
    const p = cleanText(prefix, 6);
    const v = Number.isFinite(val) ? Math.min(1e12, Math.max(-1e12, Math.round(val))) : 0;
    return `${p}${v.toLocaleString('en-US')}`;
  }

  function drawBarColumn(ctx, x, bottomY, barW, barH, topCol, botCol, glowRgb, tiltRad, counterText, labelText, flareRamp, alpha) {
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
    ctx.shadowColor = `rgba(${glowRgb}, 0.62)`; ctx.shadowBlur = Math.min(80, Math.max(8, barW * 0.24));
    const bodyG = ctx.createLinearGradient(0, -barH, 0, 0);
    bodyG.addColorStop(0.00, topCol); bodyG.addColorStop(0.65, topCol); bodyG.addColorStop(1.00, botCol);
    ctx.fillStyle = bodyG; ctx.fillRect(-barW * 0.5, -barH, barW, barH + 8);
    ctx.shadowBlur = 0;
    const ribG = ctx.createLinearGradient(-barW * 0.5, 0, barW * 0.5, 0);
    ribG.addColorStop(0.00, 'rgba(0,0,0,0.20)');
    ribG.addColorStop(0.35, 'rgba(255,255,255,0.04)');
    ribG.addColorStop(0.65, 'rgba(255,255,255,0.01)');
    ribG.addColorStop(1.00, 'rgba(0,0,0,0.20)');
    ctx.fillStyle = ribG; ctx.fillRect(-barW * 0.5, -barH, barW, barH + 8);
    ctx.restore();

    const topX = x + Math.tan(tiltRad) * barH;
    const topY = bottomY - barH;
    if (counterText) {
      const capH = Math.max(18, barW * 0.56);
      const cy = topY - capH * 1.24;
      drawMarkerCounter(ctx, counterText, topX, cy, capH, flareRamp);
    }
    if (labelText) {
      const ls = Math.max(11, barW * 0.24);
      ctx.save();
      drawMarkerCounter(ctx, cleanText(labelText, 24).toUpperCase(), x, bottomY - ls * 1.1, ls, 0.0);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawContractCard(ctx, w, h, sec, cfg, themeKey, theme, customDoc, capture) {
    const enterP = clamp(span(sec, 5.55, 7.60));
    const exitP = easeInCubic(span(sec, 9.06, 9.72));
    // Matches measured REF 14:13.54 -> 14:14.20 true 45° diagonal top-left corner peel!
    const peelP = Math.pow(span(sec, 8.45, 9.21), 1.50);
    // Original contract glides in ALREADY signed with P.T Barnum; PAID stamps at 14:12.65–14:12.75!
    const sigDraw = 1.0;
    const stampP = span(sec, 7.60, 7.75);

    const cardH = h * 1.04;
    const cardW = w * 0.375;
    // Measured original right->left sweeping arc trajectory (14:10.60 -> 14:12.60)
    const cx = w * pw(sec, [[5.55, 1.32], [5.80, 1.03], [6.00, 0.895], [6.20, 0.778], [6.40, 0.678], [6.60, 0.608], [6.80, 0.558], [7.00, 0.524], [7.20, 0.503], [7.40, 0.491], [7.60, 0.482]]) + w * mix(0, 0.48, exitP);
    const cy = h * pw(sec, [[5.55, 0.80], [5.80, 0.52], [6.00, 0.430], [6.20, 0.422], [6.40, 0.432], [6.60, 0.448], [6.80, 0.464], [7.00, 0.478], [7.20, 0.488], [7.40, 0.496], [7.60, 0.500]]) + h * mix(0, 0.64, exitP);
    const baseTilt = safeNum(cfg.tilt, 0.5, -12, 12);
    const rot = pw(sec, [[5.55, 28.0], [6.00, 24.0], [6.20, 19.2], [6.40, 14.4], [6.60, 10.2], [6.80, 6.8], [7.00, 4.0], [7.20, 1.8], [7.40, 0.4], [7.60, baseTilt]]) * Math.PI / 180 + mix(0, 0.16, exitP);
    const slideIn = smoother(enterP);
    const safeTitle = cleanText(cfg.docTitle || 'CONTRACT', 28);
    const safeSig = cleanText(cfg.signature || 'P.T Barnum', 32);
    const safeStamp = cleanText(cfg.stamp || 'PAID', 16);

    const x0 = -cardW * 0.5, y0 = -cardH * 0.5;
    // Unclamped diagonal fold sweep matching REF 8.98s (0.525*cardH) & 9.20s (0.92*cardH)!
    const f = cardH * 0.92 * peelP;
    const buildRemainPath = () => {
      ctx.beginPath();
      if (f > 0.5) {
        const ax = Math.min(cardW, f), by = Math.min(cardH, f);
        if (f <= cardW) {
          ctx.moveTo(x0 + ax, y0);
          ctx.lineTo(x0 + cardW, y0);
        } else {
          ctx.moveTo(x0 + cardW, y0 + (f - cardW));
        }
        ctx.lineTo(x0 + cardW, y0 + cardH);
        ctx.lineTo(x0, y0 + cardH);
        if (f <= cardH) {
          ctx.lineTo(x0, y0 + by);
        } else {
          ctx.lineTo(x0 + (f - cardH), y0 + cardH);
        }
      } else {
        ctx.rect(x0, y0, cardW, cardH);
      }
      ctx.closePath();
    };

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    // 1. TRUE 3D DROP SHADOW CAST STRICTLY BY THE REMAINING SHEET (balanced walnut depth matching REF!)
    const lift = 1.0 + Math.abs(1 - slideIn) * 0.45 + exitP * 0.65;
    ctx.save();
    buildRemainPath();
    ctx.shadowColor = 'rgba(14, 8, 3, 0.68)';
    ctx.shadowBlur = Math.min(80, Math.max(24, h * 0.068 * lift));
    ctx.shadowOffsetX = mix(w * 0.020, -w * 0.010, slideIn) + exitP * w * 0.032;
    ctx.shadowOffsetY = mix(h * 0.028, h * 0.015, slideIn) + exitP * h * 0.038;
    ctx.fillStyle = '#000000';
    ctx.fill();
    ctx.shadowColor = 'rgba(14, 8, 3, 0.42)';
    ctx.shadowBlur = Math.min(80, Math.max(8, h * 0.022));
    ctx.shadowOffsetX = -w * 0.005;
    ctx.shadowOffsetY = h * 0.006;
    ctx.fill();
    ctx.restore();

    // Left-edge optical cyan shimmer strictly during beam handoff (5.58s -> 5.74s, never a 4-sided sticker border!)
    const rimFade = (1 - smooth(span(sec, 5.58, 5.74))) * (1 - clamp(slideIn / 0.48));
    if (rimFade > 0.01) {
      ctx.save();
      buildRemainPath();
      ctx.clip();
      const rgBeam = ctx.createLinearGradient(x0, 0, x0 + cardW * 0.045, 0);
      rgBeam.addColorStop(0.00, `rgba(38, 212, 245, ${(rimFade * 0.48).toFixed(3)})`);
      rgBeam.addColorStop(0.40, `rgba(20, 188, 255, ${(rimFade * 0.18).toFixed(3)})`);
      rgBeam.addColorStop(1.00, 'rgba(20, 188, 255, 0)');
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = rgBeam;
      ctx.fillRect(x0, y0, cardW * 0.045, cardH);
      ctx.restore();
    }

    // 2. REMAINING PARCHMENT SHEET (soft cinema blur on parchment grain ONLY — keeps ink & uploads crisp!)
    ctx.save();
    buildRemainPath();
    ctx.clip();
    const canFilter = typeof ctx.filter === 'string';

    if (ready(customDoc)) {
      const fit = Math.max(cardW / customDoc.naturalWidth, cardH / customDoc.naturalHeight);
      if (canFilter && slideIn < 0.85) ctx.filter = 'blur(0.28px)';
      ctx.drawImage(customDoc, -customDoc.naturalWidth * fit * 0.5, -customDoc.naturalHeight * fit * 0.5, customDoc.naturalWidth * fit, customDoc.naturalHeight * fit);
      if (canFilter) ctx.filter = 'none';
    } else {
      if (canFilter) ctx.filter = slideIn < 0.85 ? 'blur(0.55px)' : 'blur(0.35px)';
      ctx.drawImage(getPaperTexture(themeKey, theme), x0, y0, cardW, cardH);
      if (canFilter) ctx.filter = 'none';

      // Subtle warm horizontal paper mid-crease line
      ctx.save();
      const creaseY = y0 + cardH * 0.505;
      const crG = ctx.createLinearGradient(0, creaseY - h * 0.016, 0, creaseY + h * 0.018);
      crG.addColorStop(0.00, 'rgba(92, 66, 30, 0)');
      crG.addColorStop(0.45, 'rgba(92, 66, 30, 0.16)');
      crG.addColorStop(0.56, 'rgba(255, 246, 224, 0.20)');
      crG.addColorStop(1.00, 'rgba(92, 66, 30, 0)');
      ctx.fillStyle = crG; ctx.fillRect(x0, creaseY - h * 0.016, cardW, h * 0.034);
      ctx.restore();

      // Title rendered with FULL A-Z/a-z hand-lettered Bezier GLYPHS (never mismatches on edit!)
      drawInkGlyphText(ctx, safeTitle, 0, y0 + cardH * 0.132, cardW * 0.128, theme.ink, {
        maxLen: 28, maxWidth: cardW * 0.80, rot: -0.035, weight: 0.122, tracking: -0.02,
        shadowColor: 'rgba(180, 72, 42, 0.22)', shadowBlur: 2
      });

      let sSeed = 70978;
      const sr = () => { sSeed = (sSeed * 1664525 + 1013904223) >>> 0; return sSeed / 4294967296; };
      ctx.strokeStyle = theme.ink;
      ctx.lineWidth = Math.max(1.5, cardW * 0.0068);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.globalAlpha = 0.88;
      [0.84, 0.82, 0.84, 0.82, 0.48].forEach((len, r) => {
        const ry = y0 + cardH * (0.28 + r * 0.068);
        const startX = x0 + cardW * 0.085;
        const endX = startX + cardW * len;
        const steps = Math.max(20, Math.round(len * 48));
        ctx.beginPath(); ctx.moveTo(startX, ry);
        for (let i = 1; i <= steps; i++) {
          const sx = mix(startX, endX, i / steps);
          ctx.lineTo(sx, ry + (sr() - 0.5) * cardW * (sr() > 0.7 ? 0.036 : 0.018));
        }
        ctx.stroke();
      });

      const sigY = y0 + cardH * 0.695;
      if (sigDraw > 0.02) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x0 + cardW * 0.14, sigY - cardH * 0.12, cardW * 0.80 * smoother(sigDraw), cardH * 0.18);
        ctx.clip();
        drawInkGlyphText(ctx, safeSig, x0 + cardW * 0.54, sigY - cardH * 0.048, cardW * 0.128, theme.ink, {
          maxLen: 32, maxWidth: cardW * 0.72, rot: -0.018, weight: 0.100, tracking: -0.01
        });
        ctx.strokeStyle = theme.ink;
        ctx.lineWidth = Math.max(1.8, cardW * 0.0085);
        ctx.beginPath();
        ctx.moveTo(x0 + cardW * 0.24, sigY + cardH * 0.006);
        ctx.lineTo(x0 + cardW * 0.90, sigY - cardH * 0.002);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha = 0.24;
      ctx.strokeStyle = '#b55d47';
      ctx.lineWidth = Math.max(1.4, cardW * 0.008);
      const sealX = x0 + cardW * 0.84, sealY = y0 + cardH * 0.95;
      ctx.beginPath(); ctx.arc(sealX, sealY, cardW * 0.16, Math.PI * 0.85, Math.PI * 2.0); ctx.stroke();
      ctx.beginPath(); ctx.arc(sealX, sealY, cardW * 0.13, Math.PI * 0.88, Math.PI * 2.0); ctx.stroke();
      for (let k = 0; k < 5; k++) {
        ctx.beginPath(); ctx.arc(sealX, sealY, cardW * (0.04 + k * 0.018), Math.PI * 1.15, Math.PI * 1.75); ctx.stroke();
      }
      ctx.restore();

      if (stampP > 0.01 && safeStamp) {
        const sp = easeOutBack(stampP);
        ctx.save();
        ctx.translate(-cardW * 0.06, y0 + cardH * 0.840);
        ctx.rotate(-0.085);
        ctx.scale(mix(1.75, 1.0, clamp(sp)), mix(1.75, 1.0, clamp(sp)));
        ctx.globalAlpha = clamp(stampP * 2.2) * 0.92;
        // Stamp rendered with FULL A-Z/a-z hand-lettered Bezier GLYPHS!
        drawInkGlyphText(ctx, safeStamp, 0, 0, cardW * 0.195, theme.stamp, {
          maxLen: 16, maxWidth: cardW * 0.78, weight: 0.128, tracking: -0.02,
          shadowColor: 'rgba(180, 62, 30, 0.24)', shadowBlur: 2
        });
        ctx.restore();
      }

      // Subtle warm edge rim glow along left & right edges matching REF
      const lg = ctx.createLinearGradient(x0, 0, x0 + cardW * 0.03, 0);
      lg.addColorStop(0, 'rgba(182, 82, 34, 0.26)'); lg.addColorStop(1, 'rgba(182, 82, 34, 0)');
      ctx.fillStyle = lg; ctx.fillRect(x0, y0, cardW * 0.03, cardH);
      const rg = ctx.createLinearGradient(x0 + cardW * 0.96, 0, x0 + cardW, 0);
      rg.addColorStop(0, 'rgba(182, 82, 34, 0)'); rg.addColorStop(1, 'rgba(182, 82, 34, 0.30)');
      ctx.fillStyle = rg; ctx.fillRect(x0 + cardW * 0.96, y0, cardW * 0.04, cardH);
    }
    if (canFilter) ctx.filter = 'none';

    // 3. SOFT FLAP CAST SHADOW ONTO THE REMAINING PAPER (richer 3D depth, strictly clipped!)
    if (f > 1.0) {
      const shSpan = Math.min(cardW * 0.28, f * 0.40);
      const sg = ctx.createLinearGradient(x0 + f * 0.50, y0 + f * 0.50, x0 + f * 0.50 + shSpan * 0.72, y0 + f * 0.50 + shSpan * 0.72);
      sg.addColorStop(0.00, 'rgba(38, 24, 12, 0.46)');
      sg.addColorStop(0.45, 'rgba(48, 32, 16, 0.20)');
      sg.addColorStop(1.00, 'rgba(48, 32, 16, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(x0, y0, cardW, cardH);
    }
    ctx.restore();

    // 4. EXACT 45° REFLECTION OF CLIPPED CUT-OFF CORNER POLYGON (zero spikes when f > cardW!)
    if (f > 1.0) {
      const refl = (u, v) => [x0 + (f - v), y0 + (f - u)];
      const cutPts = [[0, 0]];
      if (f <= cardW) {
        cutPts.push([f, 0]);
      } else {
        cutPts.push([cardW, 0]);
        cutPts.push([cardW, f - cardW]);
      }
      if (f <= cardH) {
        cutPts.push([0, f]);
      } else {
        cutPts.push([f - cardH, cardH]);
        cutPts.push([0, cardH]);
      }
      const flapPts = cutPts.map(([u, v], idx) => {
        const [rx, ry] = refl(u, v);
        // Subtle 2% curl lift at reflected apex (0,0) only — preserves exact straight right edge!
        return idx === 0 ? [rx + f * 0.02, ry - f * 0.015] : [rx, ry];
      });

      ctx.save();
      ctx.beginPath();
      flapPts.forEach(([px, py], i) => { if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
      ctx.closePath();
      ctx.shadowColor = 'rgba(28, 16, 6, 0.52)';
      ctx.shadowBlur = Math.min(80, Math.max(16, f * 0.24));
      ctx.shadowOffsetX = Math.max(4, f * 0.035);
      ctx.shadowOffsetY = Math.max(5, f * 0.045);
      const gSpan = Math.min(cardW * 0.62, f * 0.52);
      const fg = ctx.createLinearGradient(x0 + f * 0.50, y0 + f * 0.50, x0 + f * 0.50 + gSpan * 0.72, y0 + f * 0.50 + gSpan * 0.72);
      fg.addColorStop(0.00, '#d4be96');
      fg.addColorStop(0.28, '#e9dabf');
      fg.addColorStop(0.75, '#f0e3ca');
      fg.addColorStop(1.00, '#e6d6b8');
      ctx.fillStyle = fg;
      ctx.fill();

      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
      ctx.clip();
      ctx.globalAlpha = 0.12;
      ctx.drawImage(getPaperTexture(themeKey, theme), x0, y0, cardW, cardH);

      // Reflected VERTICAL mid-crease on curled back face (only visible once f crosses cardH*0.505!)
      const creasePos = cardH * 0.505;
      if (f > creasePos) {
        const cxCrease = x0 + (f - creasePos);
        const bcG = ctx.createLinearGradient(cxCrease - h * 0.009, 0, cxCrease + h * 0.009, 0);
        bcG.addColorStop(0.00, 'rgba(110, 78, 40, 0)');
        bcG.addColorStop(0.45, 'rgba(110, 78, 40, 0.14)');
        bcG.addColorStop(0.58, 'rgba(255, 246, 228, 0.12)');
        bcG.addColorStop(1.00, 'rgba(110, 78, 40, 0)');
        ctx.globalAlpha = 1.0;
        ctx.fillStyle = bcG;
        ctx.fillRect(cxCrease - h * 0.009, y0, h * 0.018, cardH);
      }
      ctx.restore();
    }
    ctx.restore();

    if (capture) {
      capture({ id: 'contract-card', label: safeTitle, x: cx, y: cy, width: cardW, height: cardH, visible: true });
    }
  }

  // ACT 3 (9.35s -> 13.80s): PURE CONTINUOUS 3D PERSPECTIVE CAMERA DOLLY (1 / z(t))!
  // Zero piecewise pw() knots => zero velocity resets, zero shaking — silky After Effects 3D camera feel!
  function drawGalleryFinale(ctx, w, h, rawSec, pairImg, ladyImg, hallImg, heroImg, crowdImg, capture, opts = {}) {
    const canFilter = typeof ctx.filter === 'string';
    const gMotion = GALLERY_MOTIONS.includes(opts.galleryMotion) ? opts.galleryMotion : GALLERY_MOTIONS[0];
    // Reverse pulls smoothly back from cheering crowd -> Barnum -> visitors return
    const sec = gMotion === 'Reverse (Pull-Back)' ? mix(13.78, 9.35, span(rawSec, 9.35, 13.78)) : rawSec;
    const isNoRoll = gMotion === 'Slow Float (No Roll)';
    const isRollRight = gMotion === 'Glide Left (Roll Right)';
    const isHeroOnly = gMotion === 'Hero Zoom Only (No Visitors)';
    const isCrowdSweep = gMotion === 'Crowd-First Sweep';
    const dt = Math.max(0, sec - 9.85);
    // Single monotonic C^2 camera dolly position moving continuously forward along Z!
    // Gentle ease-in start (9.55 -> 10.15) transitioning seamlessly into steady constant-velocity 3D travel.
    const ramp = smoother(span(sec, 9.55, 10.35));
    const camZ = (isNoRoll ? 0.255 : 0.330) * (dt * ramp + 0.04 * smooth(span(sec, 9.35, 10.15)));
    // Single smooth Dutch roll + gentle upward camera pan (ZERO intermediate knots!)
    const rollU = smoother(span(sec, 9.80, 13.55));
    const rollSign = isRollRight ? -1 : 1;
    const rollAmp = isNoRoll ? 0 : (isRollRight ? 10.5 : 12.8);
    const hallRot = (-rollAmp * rollSign * rollU) * Math.PI / 180;
    const heroRot = (-(rollAmp * 0.96) * rollSign * rollU) * Math.PI / 180;
    const panX = w * (isRollRight ? 0.055 * rollU : (isCrowdSweep ? mix(-0.07, 0.01, rollU) : -0.024 * rollU));
    const panY = h * (isCrowdSweep ? mix(0.14, 0.04, rollU) : (isNoRoll ? 0.045 * rollU : 0.105 * rollU));

    // C-infinity smooth hyperbolic floor (zero hard clamp kink, zero velocity jerk as camera passes layers!)
    const camProj = (z0, minDz = 0.14) => {
      const d = (z0 - camZ) - minDz;
      return z0 / (minDz + 0.5 * (d + Math.sqrt(d * d + 0.008)));
    };

    // 1. Museum hallway background — TACK-SHARP center + genuine 35mm radial edge DOF & micro edge CA (ZERO flat haze!)
    const hallScale = 1.06 * camProj(2.90, 0.72);
    const drawHallBase = (tCtx, filterStr) => {
      const fit = Math.max(w / hallImg.naturalWidth, h / hallImg.naturalHeight) * hallScale;
      const hw = hallImg.naturalWidth * fit, hh = hallImg.naturalHeight * fit;
      tCtx.save();
      tCtx.translate(w * 0.50 + panX, h * 0.50 + panY);
      tCtx.rotate(hallRot);
      tCtx.imageSmoothingEnabled = true;
      tCtx.imageSmoothingQuality = 'high';
      if (canFilter && filterStr) tCtx.filter = filterStr;
      tCtx.drawImage(hallImg, -hw * 0.5, -hh * 0.5, hw, hh);
      if (canFilter) tCtx.filter = 'none';
      tCtx.restore();
    };

    ctx.save();
    ctx.fillStyle = '#140c06';
    ctx.fillRect(0, 0, w, h);
    if (ready(hallImg)) {
      // Layer A: Razor-sharp filmic base plate (rebalanced saturation — eliminates amber over-cooking & zero milky haze!)
      drawHallBase(ctx, 'contrast(1.08) brightness(0.92) saturate(0.76)');

      // Layer B: True 35mm radial edge depth-of-field (center Barnum & back wall tack-sharp, outer walls gracefully soft!)
      if (canFilter) {
        if (!texCache.hallEdge || texCache.hallEdge.width !== w || texCache.hallEdge.height !== h) {
          const ec = document.createElement('canvas'); ec.width = w; ec.height = h;
          texCache.hallEdge = ec;
        }
        const eCtx = texCache.hallEdge.getContext('2d');
        eCtx.clearRect(0, 0, w, h);
        drawHallBase(eCtx, 'contrast(1.08) brightness(0.92) saturate(0.76) blur(4.2px)');
        // Tight circular focus zone dead-center on Barnum & back wall via destination-out mask
        eCtx.save();
        eCtx.globalCompositeOperation = 'destination-out';
        const fg = eCtx.createRadialGradient(w * 0.50, h * 0.46, Math.min(w, h) * 0.20, w * 0.50, h * 0.46, Math.hypot(w, h) * 0.44);
        fg.addColorStop(0.00, 'rgba(255,255,255,1.00)');
        fg.addColorStop(0.35, 'rgba(255,255,255,0.88)');
        fg.addColorStop(0.70, 'rgba(255,255,255,0.20)');
        fg.addColorStop(1.00, 'rgba(255,255,255,0.00)');
        eCtx.fillStyle = fg;
        eCtx.fillRect(0, 0, w, h);
        eCtx.restore();
        ctx.drawImage(texCache.hallEdge, 0, 0);
      }
    }
    ctx.restore();

    // Tight warm skylight core bloom only (strictly localized to skylight ceiling, ZERO room haziness!)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const skG = ctx.createRadialGradient(w * 0.49 + panX * 0.8, h * (0.16 + 0.08 * rollU), w * 0.01, w * 0.49 + panX * 0.8, h * (0.17 + 0.08 * rollU), w * 0.24);
    skG.addColorStop(0.0, 'rgba(255, 224, 172, 0.06)');
    skG.addColorStop(0.55, 'rgba(255, 196, 118, 0.02)');
    skG.addColorStop(1.0, 'rgba(255, 172, 86, 0)');
    ctx.fillStyle = skG;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // 2. Barnum arms-outstretched (mid-far Z plane: zHero = 1.92 -> tack-sharp, rich film contrast!)
    const heroOn = opts.heroOn !== 'Off';
    const heroFade = heroOn ? (isHeroOnly ? smoother(span(sec, 9.55, 10.35)) : smoother(span(sec, 10.75, 11.35))) : 0;
    const heroScale = 0.56 * camProj(1.92, 0.54);
    const heroCx = w * 0.498 + panX * 0.65;
    const heroCy = h * (0.680 + 0.060 * rollU);

    if (heroFade > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const hg = ctx.createRadialGradient(heroCx, heroCy - h * 0.12, w * 0.01, heroCx, heroCy - h * 0.12, w * 0.18);
      hg.addColorStop(0.0, `rgba(255, 224, 178, ${(0.06 * heroFade).toFixed(3)})`);
      hg.addColorStop(0.5, `rgba(255, 200, 130, ${(0.02 * heroFade).toFixed(3)})`);
      hg.addColorStop(1.0, 'rgba(255, 180, 100, 0)');
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    if (heroFade > 0.01 && ready(heroImg)) {
      const fit = Math.max(w / heroImg.naturalWidth, h / heroImg.naturalHeight) * heroScale;
      const bw = heroImg.naturalWidth * fit, bh = heroImg.naturalHeight * fit;
      ctx.save();
      ctx.globalAlpha = heroFade;
      ctx.translate(heroCx, heroCy);
      ctx.rotate(heroRot);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      if (canFilter) ctx.filter = 'contrast(1.06) brightness(1.02) saturate(0.74)';
      ctx.drawImage(heroImg, -bw * 0.49, -bh * 0.66, bw, bh);
      if (canFilter) ctx.filter = 'none';
      ctx.restore();
      if (capture) {
        capture({ id: 'hero-barnum', label: 'Hero Barnum', x: heroCx, y: heroCy, width: bw * 0.38, height: bh * 0.62, visible: true });
      }
    }

    // 3. Controllable atmospheric shadow / color overlay BEHIND the exiting shoulder (EXACT 11.94s -> 12.55s!)
    const shadowDir = SHADOW_DIRS.includes(opts.shadowDir) ? opts.shadowDir : SHADOW_DIRS[0];
    const shadowOp = safeNum(opts.shadowOpacity, 1.0, 0, 1.0);
    const [sr, sgC, sb] = hexToRgb(opts.shadowColor, [0, 0, 0]);
    const darkFloorP = (shadowDir === 'Off' || shadowOp <= 0.01)
      ? 0
      : pw(sec, [[11.94, 0], [12.05, 0.30], [12.15, 0.62], [12.25, 0.83], [12.35, 0.94], [12.45, 0.985], [12.55, 1.00]]) * shadowOp;
    if (darkFloorP > 0.01) {
      let sg;
      if (shadowDir === 'Radial Vignette') {
        sg = ctx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * mix(0.65, 0.20, darkFloorP), w * 0.5, h * 0.48, Math.hypot(w, h) * 0.62);
      } else if (shadowDir === 'Top Down (Ceiling)') {
        sg = ctx.createLinearGradient(0, h * mix(0.12, 0.42, darkFloorP), 0, 0);
      } else if (shadowDir === 'Left to Right') {
        sg = ctx.createLinearGradient(w * mix(0.12, 0.48, darkFloorP), 0, 0, 0);
      } else if (shadowDir === 'Right to Left') {
        sg = ctx.createLinearGradient(w * mix(0.88, 0.52, darkFloorP), 0, w, 0);
      } else {
        // Default: Bottom Up (Floor) — crisp velvet black while keeping Barnum's hips & brown sleeve warm above!
        sg = ctx.createLinearGradient(0, h * mix(0.88, 0.64, darkFloorP), 0, h);
      }
      sg.addColorStop(0.00, `rgba(${sr}, ${sgC}, ${sb}, 0)`);
      sg.addColorStop(0.28, `rgba(${sr}, ${sgC}, ${sb}, ${(0.40 * darkFloorP).toFixed(3)})`);
      sg.addColorStop(0.55, `rgba(${sr}, ${sgC}, ${sb}, ${(0.92 * darkFloorP).toFixed(3)})`);
      sg.addColorStop(0.72, `rgba(${sr}, ${sgC}, ${sb}, ${darkFloorP.toFixed(3)})`);
      sg.addColorStop(1.00, `rgba(${sr}, ${sgC}, ${sb}, ${darkFloorP.toFixed(3)})`);
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, w, h);
    }

    // 4. ISOLATED FOREGROUND VISITORS — 100% OPAQUE PHYSICAL 3D EXIT (ZERO premature alpha fade!)
    const showVisitors = opts.visitorsOn !== 'Off' && !isHeroOnly;
    const vpX = w * 0.665, vpY = h * 0.49;
    const zPair = 0.89;   // closest foreground pair (man + brown-dressed woman) -> sweeps completely off LEFT!
    const zLady = 1.12;   // isolated cream lady deeper -> sweeps completely off RIGHT!
    const pairScale = camProj(zPair, 0.22);
    const ladyScale = camProj(zLady, 0.26);
    const visBlur = Math.min(2.2, Math.max(0, (pairScale - 1.32) * 1.25));
    // Measured continuous exit continuation (brown sleeve lingers at ~0.11w at 12.55s, clears before 12.70s!)
    const pairExitT = span(sec, 11.68, 12.80);
    const pairExitX = -w * 0.78 * Math.pow(pairExitT, 1.65);
    const pairExitY =  h * 0.24 * Math.pow(pairExitT, 1.65);
    const ladyExitT = span(sec, 11.65, 12.48);
    const ladyExitX =  w * 0.29 * Math.pow(ladyExitT, 1.65);

    // Isolated RIGHT lady — stays 100% opaque until physically past right screen edge (~12.08s)
    if (showVisitors && ready(ladyImg)) {
      const iw = ladyImg.naturalWidth, ih = ladyImg.naturalHeight;
      const fit = Math.max(w / iw, h / ih) * ladyScale;
      const lw = iw * fit, lh = ih * fit;
      const lX = vpX + (0.5 * w - vpX) * ladyScale + w * 0.02 * clamp(ladyScale - 1, 0, 2) + ladyExitX;
      const lY = vpY + (0.5 * h - vpY) * ladyScale + h * 0.02 * clamp(ladyScale - 1, 0, 2);
      const ladyVisLeft = lX - lw * 0.5 + lw * 0.685; // real opaque bbox left edge inside PNG
      if (ladyVisLeft < w + 24) {
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        if (canFilter) ctx.filter = `contrast(1.05) brightness(0.88) saturate(0.78)${visBlur > 0.15 ? ` blur(${(visBlur * 0.85).toFixed(2)}px)` : ''}`;
        ctx.drawImage(ladyImg, lX - lw * 0.5, lY - lh * 0.5, lw, lh);
        if (canFilter) ctx.filter = 'none';
        ctx.restore();
        if (capture) {
          capture({ id: 'visitors-lady', label: 'Right Lady Cutout', x: lX + lw * 0.34, y: lY + lh * 0.08, width: lw * 0.30, height: lh * 0.82, visible: true });
        }
      }
    }

    // Isolated LEFT pair — stays 100% opaque until brown puffy sleeve sweeps completely past bottom-left edge (~12.55s)!
    if (showVisitors && ready(pairImg)) {
      const iw = pairImg.naturalWidth, ih = pairImg.naturalHeight;
      const fit = Math.max(w / iw, h / ih) * pairScale;
      const pw_ = iw * fit, ph_ = ih * fit;
      const pX = vpX + (0.5 * w - vpX) * pairScale + pairExitX;
      const pY = vpY + (0.5 * h - vpY) * pairScale + h * 0.03 * clamp(pairScale - 1, 0, 2) + pairExitY;
      const pairVisRight = pX - pw_ * 0.5 + pw_ * 0.664; // real opaque bbox right edge (brown sleeve)
      if (pairVisRight > -24) {
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        if (canFilter) ctx.filter = `contrast(1.06) brightness(0.94) saturate(0.82)${visBlur > 0.15 ? ` blur(${visBlur.toFixed(2)}px)` : ''}`;
        ctx.drawImage(pairImg, pX - pw_ * 0.5, pY - ph_ * 0.5, pw_, ph_);
        if (canFilter) ctx.filter = 'none';
        ctx.restore();
        if (capture) {
          capture({ id: 'visitors-pair', label: 'Left Visitors Pair', x: pX - pw_ * 0.12, y: pY + ph_ * 0.06, width: pw_ * 0.58, height: ph_ * 0.84, visible: true });
        }
      }
    }

    // 5. Dark cheering crowd silhouette rising cleanly up from bottom edge (keeps Barnum's face & arms hero-clear!)
    const crowdStart = isCrowdSweep ? 11.75 : 12.50;
    const crowdP = opts.crowdOn === 'Off' ? 0 : smoother(span(sec, crowdStart, crowdStart + 1.10));
    if (crowdP > 0.01 && ready(crowdImg)) {
      const cScale = mix(1.02, 1.08, span(sec, 12.50, 13.80));
      const fit = Math.max(w / crowdImg.naturalWidth, h / crowdImg.naturalHeight) * cScale;
      const cw = crowdImg.naturalWidth * fit, ch = crowdImg.naturalHeight * fit;
      const cx = (w - cw) * 0.5 + w * mix(0.06, 0.02, crowdP);
      const cy = h - ch + h * mix(0.68, 0.09, crowdP);
      ctx.save();
      ctx.globalAlpha = clamp(crowdP * 1.45);
      if (canFilter) ctx.filter = 'blur(1.4px) brightness(0.35)';
      ctx.drawImage(crowdImg, cx, cy, cw, ch);
      if (canFilter) ctx.filter = 'none';
      ctx.restore();
      if (capture) {
        capture({ id: 'cheering-crowd', label: 'Cheering Crowd', x: w * 0.5, y: h * 0.72, width: w, height: h * 0.55, visible: true });
      }
    }

    // Subtle warm documentary edge vignette keeping skylight luminous
    const gv = ctx.createRadialGradient(w * 0.5, h * 0.44, Math.min(w, h) * 0.24, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.65);
    gv.addColorStop(0, 'rgba(0,0,0,0)');
    gv.addColorStop(1, 'rgba(12,6,2,0.34)');
    ctx.fillStyle = gv;
    ctx.fillRect(0, 0, w, h);
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const themeKey = Object.prototype.hasOwnProperty.call(THEMES, c.dcTheme) ? c.dcTheme : THEME_NAMES[0];
    const theme = THEMES[themeKey];
    const mode = MOTION_MODES.includes(c.dcMotion) ? c.dcMotion : MOTION_MODES[0];

    let sec = clamp(Number(time), 0, 1) * DURATION;
    if (mode === 'Gallery → Contract → Bar Race (Reverse)') sec = (1 - clamp(Number(time), 0, 1)) * DURATION;
    else if (mode === 'Bars Only (Extended Hold)') sec = clamp(Number(time), 0, 1) * 4.95;
    else if (mode === 'Contract Only Reveal') sec = mix(5.55, 9.35, clamp(Number(time), 0, 1));
    else if (mode === 'Gallery Finale Only') sec = mix(9.35, 13.78, clamp(Number(time), 0, 1));

    const barsMotion = BARS_MOTIONS.includes(c.dcBarsMotion) ? c.dcBarsMotion : BARS_MOTIONS[0];
    const woodOpen = WOOD_OPEN_MODES.includes(c.dcWoodOpen) ? c.dcWoodOpen : WOOD_OPEN_MODES[0];

    const prefix = cleanText(c.dcPrefix ?? '$', 6);
    const b1Target = clamp(parseNumber(c.dcBar1Val, 10000), 1, 1e12);
    const b2Target = clamp(parseNumber(c.dcBar2Val, 28000), 1, 1e12);
    const b1Label = cleanText(c.dcBar1Label || '', 32);
    const b2Label = cleanText(c.dcBar2Label || '', 32);
    const raySpeed = safeNum(c.dcRaySpeed, 1.0, 0, 2.0);
    const flareAmt = safeNum(c.dcFlare, 1.0, 0, 1.8);
    const gridStyle = c.dcGridStyle || GRID_STYLES[0];
    const gridOpacity = safeNum(c.dcGridOpacity, 0.34, 0, 1.0);
    const gridColor = c.dcGridColor || theme.gridCol;
    const ghostOp = c.dcGhostOn === 'Off' ? 0 : safeNum(c.dcGhostOpacity, 0.28, 0, 0.85);
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = c.impactLayers || {};

    const ghostImg = ghostOp > 0.01 ? loadImage(c.dcGhostImg || ASSET_ROOT + 'barnum-ghost.webp') : null;
    const woodImg = loadImage(c.dcCustomBg || ASSET_ROOT + 'wood-table.webp');
    const customDoc = c.dcCustomDoc ? loadImage(c.dcCustomDoc) : null;
    const hallImg = sec >= 9.25 ? loadImage(c.dcHallImg || ASSET_ROOT + 'gallery-hall.webp') : null;
    const pairImg = sec >= 9.25 ? loadImage(c.dcPairImg || ASSET_ROOT + 'visitors-pair.webp?v=2') : null;
    const ladyImg = sec >= 9.25 ? loadImage(c.dcLadyImg || ASSET_ROOT + 'visitors-lady.webp?v=2') : null;
    const heroImg = sec >= 10.60 ? loadImage(c.dcHeroImg || ASSET_ROOT + 'barnum-arms.webp') : null;
    const crowdImg = sec >= 12.10 ? loadImage(c.dcCrowdImg || ASSET_ROOT + 'cheering-crowd.webp') : null;

    // 0a. ACT 3 GALLERY FINALE UNDERNEATH (revealed as wooden table splits apart at t=9.42s -> 10.12s!)
    const woodSplitP = Math.pow(span(sec, 9.42, 10.12), 1.35);
    if (sec >= 9.30) {
      drawGalleryFinale(ctx, w, h, sec, pairImg, ladyImg, hallImg, heroImg, crowdImg, capture, {
        galleryMotion: c.dcGalleryMotion,
        shadowDir: c.dcShadowDir,
        shadowColor: c.dcShadowColor,
        shadowOpacity: c.dcShadowOpacity,
        visitorsOn: c.dcVisitorsOn,
        heroOn: c.dcHeroOn,
        crowdOn: c.dcCrowdOn
      });
    }

    // 0b. FULL-SCREEN WALNUT WOOD TABLE (dissolves in under sunburst, then SPLITS apart top/bottom into Act 3!)
    const sunburstAlpha = sec < 5.75 ? 1.0 : pw(sec, [[5.75, 1.00], [6.00, 0.90], [6.25, 0.72], [6.50, 0.48], [6.75, 0.28], [7.00, 0.14], [7.25, 0.06], [7.50, 0.02], [7.72, 0.00]]);
    if (sunburstAlpha < 0.995 && woodSplitP < 0.998) {
      const paintWood = () => {
        if (ready(woodImg)) {
          const fit = Math.max(w / woodImg.naturalWidth, h / woodImg.naturalHeight);
          ctx.save();
          ctx.filter = 'contrast(0.95) brightness(0.96) saturate(0.95)';
          ctx.drawImage(woodImg, (w - woodImg.naturalWidth * fit) * 0.5, (h - woodImg.naturalHeight * fit) * 0.5, woodImg.naturalWidth * fit, woodImg.naturalHeight * fit);
          ctx.filter = 'none';
          ctx.restore();
        } else {
          ctx.drawImage(getWoodFallback(themeKey, theme), 0, 0, w, h);
        }
        const twg = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.18, w * 0.5, h * 0.5, w * 0.72);
        twg.addColorStop(0, 'rgba(0, 0, 0, 0)'); twg.addColorStop(1, 'rgba(0, 0, 0, 0.08)');
        ctx.fillStyle = twg; ctx.fillRect(0, 0, w, h);
      };

      if (woodSplitP <= 0.002) {
        paintWood();
      } else if (woodOpen === 'Fade Out (Smooth Dissolve)') {
        ctx.save();
        ctx.globalAlpha = 1 - smoother(woodSplitP);
        paintWood();
        ctx.restore();
      } else if (woodOpen === 'Slide Down' || woodOpen === 'Slide Up') {
        const dy = (woodOpen === 'Slide Down' ? 1 : -1) * h * 1.06 * woodSplitP;
        ctx.save();
        ctx.translate(0, dy);
        paintWood();
        ctx.restore();
      } else if (woodOpen === 'Split Left/Right') {
        const gapHalf = w * 0.56 * woodSplitP;
        const drawSide = (dir) => {
          ctx.save();
          ctx.beginPath();
          if (dir < 0) ctx.rect(-w * 0.2 - gapHalf, 0, w * 0.7, h);
          else ctx.rect(w * 0.5 + gapHalf, 0, w * 0.7, h);
          ctx.closePath();
          ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
          ctx.shadowBlur = Math.min(80, Math.max(12, w * 0.025));
          ctx.shadowOffsetX = dir < 0 ? 6 : -6;
          ctx.fillStyle = '#0a0502';
          ctx.fill();
          ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
          ctx.clip();
          ctx.translate(dir * gapHalf, 0);
          paintWood();
          ctx.restore();
        };
        drawSide(-1);
        drawSide(+1);
      } else {
        // Default: Heavy tilted wood-plank barn-door split (-3.5° matching REF 14:14.55 -> 14:15.05!)
        const splitRot = -0.062;
        const gapHalf = h * 0.62 * woodSplitP;
        const drawHalf = (dir) => {
          ctx.save();
          ctx.translate(w * 0.5, h * 0.48);
          ctx.rotate(splitRot);
          ctx.beginPath();
          if (dir < 0) ctx.rect(-w * 1.2, -h * 1.6 - gapHalf, w * 2.4, h * 1.6);
          else ctx.rect(-w * 1.2, gapHalf, w * 2.4, h * 1.6);
          ctx.closePath();
          ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
          ctx.shadowBlur = Math.min(80, Math.max(12, h * 0.036));
          ctx.shadowOffsetY = dir < 0 ? 6 : -6;
          ctx.fillStyle = '#0a0502';
          ctx.fill();
          ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
          ctx.clip();
          ctx.translate(0, dir * gapHalf);
          ctx.rotate(-splitRot);
          ctx.translate(-w * 0.5, -h * 0.48);
          paintWood();
          ctx.restore();
        };
        drawHalf(-1);
        drawHalf(+1);
      }
    }

    // 1. Spinning 19-arm sunburst curtain (ON TOP of wood table, smoothly dissolves out through t=7.55s!)
    if (sunburstAlpha > 0.005) {
      drawSpiralSunburst(ctx, w, h, sec, theme, raySpeed, sunburstAlpha);
    }

    // 2. Subtle haunting Ghost Barnum Portrait (drifts LEFT with bars during whip-out!)
    const whipOut = easeInCubic(span(sec, 3.92, 5.05));
    if (sec < 5.55 && ready(ghostImg) && ghostOp > 0.01) {
      const gScale = mix(1.48, 1.66, sec / 5.55);
      const fit = Math.max(w / ghostImg.naturalWidth, h / ghostImg.naturalHeight) * gScale;
      const gw = ghostImg.naturalWidth * fit, gh = ghostImg.naturalHeight * fit;
      const gDriftX = -w * 0.78 * easeInCubic(span(sec, 3.95, 5.25));
      ctx.save();
      ctx.globalAlpha = ghostOp * mix(0.28, 1.0, smoother(span(sec, 0.45, 2.0))) * (1 - smoother(span(sec, 4.95, 5.52)));
      ctx.globalCompositeOperation = 'screen';
      ctx.filter = 'contrast(1.40) brightness(0.69) sepia(0.28) blur(2.6px)';
      ctx.drawImage(ghostImg, (w - gw) * 0.48 + gDriftX, (h - gh) * 0.30, gw, gh);
      ctx.filter = 'none';
      ctx.restore();
    }

    // 3. Selectable Regaarder Studio Backdrop Grid (fades cleanly ahead of sunburst by t=6.45s!)
    const gridFade = 1 - smoother(span(sec, 5.82, 6.48));
    if (gridFade > 0.01) {
      drawBackdropGrid(ctx, w, h, gridStyle, gridColor, gridOpacity * gridFade);
    }

    // Vignette fades harmoniously with the sunburst curtain so the wood table stays natural!
    if (sunburstAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = sunburstAlpha;
      const vg = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.16, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.62);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.38)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 4. ACT 1 (0.0s -> 6.20s): Dual Comparison Bars + Piecewise Timed 2D Gaussian Flares + Retracting Dual-Beam Horizon!
    if (sec < 6.25) {
      const isSimulBars = barsMotion === 'Simultaneous Rise';
      const isRevBars = barsMotion === 'Reverse (Bar 2 → Bar 1)';
      const isSwapBars = barsMotion === 'Swap Left / Right';
      const b1Rise = isSimulBars
        ? easeOutCubic(span(sec, 0.30, 1.95))
        : (isRevBars ? easeOutCubic(span(sec, 1.80, 3.25)) : easeOutCubic(span(sec, 0.25, 1.48)));
      const splitP = isSimulBars ? 1.0 : smoother(span(sec, 1.62, 2.38));
      const b2Rise = isSimulBars
        ? easeOutCubic(span(sec, 0.30, 2.25))
        : (isRevBars ? easeOutCubic(span(sec, 0.25, 1.48)) : easeOutCubic(span(sec, 1.80, 3.25)));
      const beamIn = easeOutCubic(span(sec, 3.48, 3.88));
      const beamAtten = mix(1.0, 0.84, beamIn);

      // Exact 10fps-measured sharp flare ignition: 0.00% cyan through 0.80s -> 4.54% flash by 0.95s!
      const b1NumEnv = pw(sec, [[0.80, 0], [0.94, 0.90], [1.20, 0.84], [1.50, 1.00], [2.10, 0.98], [2.50, 0.82], [3.25, 0.70], [3.88, 0.70], [4.42, 0]]);
      const b1MidEnv = pw(sec, [[0.81, 0], [0.95, 0.88], [1.20, 0.86], [1.50, 1.00], [2.10, 0.68], [2.50, 0.65], [3.15, 0]]);
      const b2NumEnv = pw(sec, [[1.84, 0], [2.08, 1.00], [2.50, 0.80], [3.25, 0.64], [3.88, 0.64], [4.40, 0]]);
      const textGlowRamp = smooth(span(sec, 0.80, 1.00));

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
      const b1Scale = safeNum(b1L.scale, 1, 0.1, 3.0);
      const b2Scale = safeNum(b2L.scale, 1, 0.1, 3.0);
      const b1XBase = w * mix(0.46, 0.355, splitP) + shiftLeft + safeNum(b1L.x, 0, -1, 1) * w;
      const b2XBase = w * mix(0.70, 0.685, splitP) + shiftLeft + safeNum(b2L.x, 0, -1, 1) * w;
      const b1X = isSwapBars ? b2XBase : b1XBase;
      const b2X = isSwapBars ? b1XBase : b2XBase;

      if (!b1L.hidden && b1Rise > 0.01) {
        const capH1 = Math.max(18, barW * 0.56);
        const topY1 = bottomY - bar1H;
        drawBarColumn(
          ctx, b1X, bottomY, barW * b1Scale, bar1H * b1Scale,
          theme.bar1Top, theme.bar1Bot, theme.bar1Glow, mix(0, 0.045, splitP),
          formatCounter(b1Target * b1Rise, prefix), b1Label, textGlowRamp, 1
        );
        if (flareAmt > 0.05) {
          if (b1NumEnv > 0.01) {
            const wNum = w * mix(0.76, 0.68, splitP) * mix(1.0, 0.94, beamIn);
            const hNum = h * mix(0.074, 0.060, splitP) * mix(1.0, 0.87, beamIn);
            drawAnamorphicCluster(ctx, b1X, topY1 - capH1 * 1.24, wNum, hNum, theme.flare, mix(0.84, 0.76, splitP) * b1NumEnv * beamAtten * flareAmt, 'numeral');
          }
          if (b1MidEnv > 0.01) {
            const yMid = bottomY - bar1H * mix(0.44, 0.38, splitP);
            drawAnamorphicCluster(ctx, b1X + w * mix(0.04, 0.02, splitP), yMid, w * 0.66, h * mix(0.068, 0.056, splitP), theme.flare, mix(0.80, 0.62, splitP) * b1MidEnv * beamAtten * flareAmt, 'twin');
          }
        }
        if (capture && whipOut < 0.2) capture({ id: 'bar-1', label: 'Comparison Bar 1', x: b1X, y: bottomY - bar1H * 0.5, width: barW * 1.3, height: bar1H, visible: true });
      }

      if (!b2L.hidden && b2Rise > 0.01) {
        const capH2 = Math.max(18, barW * 0.56);
        const topY2 = bottomY - bar2H;
        drawBarColumn(
          ctx, b2X, bottomY, barW * b2Scale, bar2H * b2Scale,
          theme.bar2Top, theme.bar2Bot, theme.bar2Glow, mix(0, 0.040, splitP),
          formatCounter(b2Target * b2Rise, prefix), b2Label, 1.0, (isSimulBars || isRevBars) ? 1.0 : smooth(span(sec, 1.78, 2.02))
        );
        if (flareAmt > 0.05 && b2NumEnv > 0.01) {
          const sp2 = smooth(span(sec, 2.10, 3.25));
          const wNum2 = w * mix(0.80, 0.62, sp2) * mix(1.0, 0.93, beamIn);
          const hNum2 = h * mix(0.082, 0.056, sp2) * mix(1.0, 0.89, beamIn);
          drawAnamorphicCluster(ctx, b2X, topY2 - capH2 * 1.24, wNum2, hNum2, theme.flare, mix(0.92, 0.72, sp2) * b2NumEnv * beamAtten * flareAmt, 'numeral');
        }
        if (capture && whipOut < 0.2) capture({ id: 'bar-2', label: 'Comparison Bar 2', x: b2X, y: bottomY - bar2H * 0.5, width: barW * 1.3, height: bar2H, visible: true });
      }

      const lowAmb = smooth(span(sec, 2.75, 3.25)) * (1 - smooth(span(sec, 3.80, 4.30)));
      if (flareAmt > 0.05 && lowAmb > 0.01) {
        drawAnamorphicCluster(ctx, w * 0.48, h * 0.755, w * 0.56, h * 0.050, theme.flare, 0.54 * lowAmb * beamAtten * flareAmt, 'twin');
      }

      // Feathered Gaussian dual-beam horizon slash with soft-tapered right->left whip retract (14:10.30 -> 14:11.20!)
      const beamFade = 1 - smooth(span(sec, 6.02, 6.28));
      const beamRetract = smooth(span(sec, 5.28, 6.26));
      if (beamIn > 0.01 && beamFade > 0.01 && beamRetract < 0.99 && flareAmt > 0.05) {
        const slashP = smooth(span(sec, 4.05, 5.15));
        const beamY = h * mix(0.455, 0.528, slashP);
        const beamRot = mix(0, -0.051, smooth(span(sec, 4.55, 5.45)));
        const cyOff = h * mix(0.088, -0.060, slashP);

        // Use reusable offscreen beam canvas when retracting so right tip tapers smoothly (never a hard vertical chop!)
        const useBeamOff = beamRetract > 0.01;
        let bCtx = ctx;
        if (useBeamOff) {
          if (!texCache.beamLayer || texCache.beamLayer.width !== w || texCache.beamLayer.height !== h) {
            const bc = document.createElement('canvas'); bc.width = w; bc.height = h;
            texCache.beamLayer = bc;
          }
          bCtx = texCache.beamLayer.getContext('2d');
          bCtx.clearRect(0, 0, w, h);
        }

        bCtx.save();
        bCtx.translate(w * 0.5, beamY);
        bCtx.rotate(beamRot);
        bCtx.globalCompositeOperation = 'screen';
        bCtx.globalAlpha = beamFade * Math.min(1.2, flareAmt);
        const bw = w * 1.48 * beamIn;

        const cH = h * mix(0.038, 0.044, slashP);
        const cg = bCtx.createLinearGradient(0, cyOff - cH * 0.5, 0, cyOff + cH * 0.5);
        cg.addColorStop(0.00, `rgba(${theme.beam}, 0)`);
        cg.addColorStop(0.20, `rgba(${theme.beam}, 0.40)`);
        cg.addColorStop(0.38, `rgba(${theme.beam}, 0.86)`);
        cg.addColorStop(0.50, 'rgba(48, 184, 255, 0.98)');
        cg.addColorStop(0.62, `rgba(${theme.beam}, 0.86)`);
        cg.addColorStop(0.80, `rgba(${theme.beam}, 0.40)`);
        cg.addColorStop(1.00, `rgba(${theme.beam}, 0)`);
        bCtx.fillStyle = cg; bCtx.fillRect(-bw * 0.5, cyOff - cH * 0.5, bw, cH);

        const fiH = cH * 0.30;
        const fg2 = bCtx.createLinearGradient(0, cyOff - fiH * 0.5, 0, cyOff + fiH * 0.5);
        fg2.addColorStop(0.00, 'rgba(150, 232, 255, 0)');
        fg2.addColorStop(0.50, 'rgba(150, 232, 255, 0.52)');
        fg2.addColorStop(1.00, 'rgba(150, 232, 255, 0)');
        bCtx.fillStyle = fg2; bCtx.fillRect(-bw * 0.5, cyOff - fiH * 0.5, bw, fiH);

        // Wide neutral pale-white atmospheric haze matching REF 5.15s beam-band luminosity without excess cyan
        const wBloomH = h * mix(0.11, 0.22, slashP);
        const blg = bCtx.createLinearGradient(0, -wBloomH * 0.5, 0, wBloomH * 0.5);
        blg.addColorStop(0.00, 'rgba(232, 230, 228, 0)');
        blg.addColorStop(0.32, 'rgba(232, 230, 228, 0.17)');
        blg.addColorStop(0.50, 'rgba(244, 242, 240, 0.36)');
        blg.addColorStop(0.68, 'rgba(232, 230, 228, 0.17)');
        blg.addColorStop(1.00, 'rgba(232, 230, 228, 0)');
        bCtx.fillStyle = blg; bCtx.fillRect(-bw * 0.5, -wBloomH * 0.5, bw, wBloomH);

        const wHaloH = h * mix(0.050, 0.060, slashP);
        const hg = bCtx.createLinearGradient(0, -wHaloH * 0.5, 0, wHaloH * 0.5);
        hg.addColorStop(0.00, `rgba(${theme.flare}, 0)`);
        hg.addColorStop(0.26, `rgba(${theme.flare}, 0.28)`);
        hg.addColorStop(0.50, `rgba(${theme.flare}, 0.64)`);
        hg.addColorStop(0.74, `rgba(${theme.flare}, 0.28)`);
        hg.addColorStop(1.00, `rgba(${theme.flare}, 0)`);
        bCtx.fillStyle = hg; bCtx.fillRect(-bw * 0.5, -wHaloH * 0.5, bw, wHaloH);

        const wCoreH = h * mix(0.028, 0.036, slashP);
        const wg = bCtx.createLinearGradient(0, -wCoreH * 0.5, 0, wCoreH * 0.5);
        wg.addColorStop(0.00, 'rgba(255, 255, 255, 0)');
        wg.addColorStop(0.24, 'rgba(255, 255, 255, 0.80)');
        wg.addColorStop(0.34, 'rgba(255, 255, 255, 1.00)');
        wg.addColorStop(0.66, 'rgba(255, 255, 255, 1.00)');
        wg.addColorStop(0.76, 'rgba(255, 255, 255, 0.80)');
        wg.addColorStop(1.00, 'rgba(255, 255, 255, 0)');
        bCtx.fillStyle = wg; bCtx.fillRect(-bw * 0.5, -wCoreH * 0.5, bw, wCoreH);
        bCtx.restore();

        if (useBeamOff) {
          // Feather-erase the right tail smoothly matching original laser whip-retract!
          const tipX = w * mix(1.08, 0.02, beamRetract);
          const feather = w * 0.16;
          bCtx.save();
          bCtx.globalCompositeOperation = 'destination-in';
          const mg = bCtx.createLinearGradient(tipX - feather, 0, tipX, 0);
          mg.addColorStop(0.0, 'rgba(255,255,255,1)');
          mg.addColorStop(0.55, 'rgba(255,255,255,0.65)');
          mg.addColorStop(1.0, 'rgba(255,255,255,0)');
          bCtx.fillStyle = mg;
          bCtx.fillRect(0, 0, w, h);
          bCtx.restore();
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.drawImage(texCache.beamLayer, 0, 0);
          ctx.restore();
        }
      }
    }

    // 5. ACT 2 CONTRACT CARD (enters right->left ON TOP of dissolving sunburst & splitting wood planks through 9.80s!)
    if (sec >= 5.50 && sec <= 9.82) {
      drawContractCard(ctx, w, h, sec, {
        docTitle: c.dcDocTitle || 'CONTRACT',
        signature: c.dcSignature || 'P.T Barnum',
        stamp: c.dcStamp || 'PAID',
        tilt: c.dcTilt ?? 0.5
      }, themeKey, theme, customDoc, capture);
    }

    drawDustMotes(ctx, w, h, sec, sec >= 5.45 ? 0.14 : 0.35);

    const grain = getGrain();
    ctx.save(); ctx.globalAlpha = sec >= 5.45 ? 0.035 : 0.06;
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
