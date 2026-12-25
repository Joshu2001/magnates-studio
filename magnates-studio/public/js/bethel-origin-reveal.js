(() => {
  const root = '/assets/bethel-origin-reveal/';
  const DURATION = 24.4;

  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeOut = t => { const x = clamp(t); return 1 - Math.pow(1 - x, 3); };

  // C1-continuous monotone cubic Hermite (PCHIP) spline — zero overshoot, zero kinks!
  function evalPchip(ks, vs, t) {
    const n = ks.length;
    if (t <= ks[0]) return vs[0];
    if (t >= ks[n - 1]) return vs[n - 1];
    const h = new Array(n - 1);
    const d = new Array(n - 1);
    for (let i = 0; i < n - 1; i++) {
      h[i] = Math.max(1e-5, ks[i + 1] - ks[i]);
      d[i] = (vs[i + 1] - vs[i]) / h[i];
    }
    const m = new Array(n);
    m[0] = d[0];
    m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) {
      m[i] = (d[i - 1] * d[i] > 0) ? (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]) : 0;
    }
    let idx = 0;
    for (let i = 0; i < n - 1; i++) {
      if (t >= ks[i] && t <= ks[i + 1]) { idx = i; break; }
    }
    const s = (t - ks[idx]) / h[idx];
    const s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * vs[idx]
      + (s3 - 2 * s2 + s) * h[idx] * m[idx]
      + (-2 * s3 + 3 * s2) * vs[idx + 1]
      + (s3 - s2) * h[idx] * m[idx + 1];
  }

  // Exact 6fps OpenCV homography + optical-flow telemetry from "The Freak Show Billionaire" (84.33s - 92.73s):
  //  - True 3D perspective pullback anchored near the upper sky (scale 1.85x -> 1.00x -> 0.921x, NEVER a flat vertical slide!)
  //  - Continuous forward tilt (topW/botW keystone 1.040x on entry, easing smoothly to 1.000x, gentle 1.022x breath at 5.67s)
  //  - Smooth pre-wipe rightward whip pan (+1.0% -> +11.4%) flowing straight into the dark oak trunk wipe!
  const FARM_T     = [2.95, 3.30, 3.50, 3.67, 3.84, 4.00, 4.17, 4.34, 4.50, 4.67, 4.84, 5.00, 5.17, 5.34, 5.50, 5.67, 5.84, 6.00, 6.17, 6.50];
  const FARM_SCALE = [1.82, 1.58, 1.46, 1.30, 1.20, 1.114, 1.071, 1.030, 1.000, 0.979, 0.958, 0.946, 0.938, 0.931, 0.925, 0.921, 0.927, 0.929, 0.930, 0.930];
  const FARM_DX    = [0.00, 0.00, -0.010, 0.00, 0.001, -0.004, 0.00, 0.001, 0.00, 0.001, 0.00, 0.00, 0.001, 0.004, 0.010, 0.020, 0.037, 0.065, 0.114, 0.180];
  const FARM_DY    = [0.82, 0.58, 0.48, 0.313, 0.199, 0.120, 0.071, 0.030, 0.000, -0.021, -0.039, -0.052, -0.063, -0.070, -0.075, -0.082, -0.077, -0.077, -0.078, -0.078];
  const FARM_TILT  = [0.060, 0.048, 0.040, 0.022, 0.014, 0.010, 0.006, 0.003, 0.000, 0.004, 0.008, 0.010, 0.012, 0.013, 0.014, 0.026, 0.010, 0.004, 0.000, 0.000];
  const WIPE_T     = [5.86, 6.00, 6.17, 6.34, 6.50, 6.67, 6.84];
  const TRUNK_CX   = [-0.14, 0.070, 0.247, 0.519, 0.780, 0.938, 1.18];
  const BOY_T      = [6.34, 6.50, 6.67, 6.84, 7.00, 7.17, 7.34, 7.50, 7.67, 7.84, 8.00, 8.40];
  const BOY_DX     = [-0.095, -0.067, -0.037, -0.019, -0.006, 0.000, 0.005, 0.008, 0.009, 0.009, 0.009, 0.010];
  const BOY_SCALE  = [1.000, 1.002, 1.000, 0.999, 0.997, 1.000, 1.004, 1.008, 1.015, 1.015, 1.018, 1.022];
  // Exact 10fps OpenCV upper-corner parallax curves for the SAME oak tree's outer branch tips (1:28.33 -> 1:30.25)
  // Left branch pulls inward fast (10-20px/frame) while rising slightly; right branch swings in then reverses with whip pan!
  const BR_L_T     = [3.95, 4.17, 4.50, 4.84, 5.17, 5.50, 5.84];
  const BR_L_RX    = [-0.04, 0.088, 0.132, 0.162, 0.188, 0.218, 0.248];
  const BR_L_RISE  = [0.00, 0.015, 0.035, 0.055, 0.072, 0.088, 0.098];
  const BR_R_T     = [3.95, 4.17, 4.50, 4.67, 5.17, 5.50, 5.84];
  const BR_R_LX    = [1.04, 0.942, 0.865, 0.825, 0.808, 0.828, 0.868];
  const BR_R_RISE  = [0.00, 0.012, 0.028, 0.042, 0.058, 0.070, 0.080];
  // Exact 10fps phaseCorrelate (resp=0.997-1.013!) tall vertical cloud scroll (1:24.80 -> 1:28.30)
  // Camera cranes smoothly DOWN & slightly LEFT across >2.2x screen height of clouds (cum_dy = -107% of screen height!)
  const SKY_T      = [0.00, 0.57, 0.77, 0.97, 1.17, 1.47, 1.67, 1.97, 2.37, 2.67, 2.97, 3.27, 3.80, 4.80];
  const SKY_SCALE  = [1.14, 1.14, 1.12, 1.10, 1.09, 1.08, 1.07, 1.06, 1.05, 1.04, 1.03, 1.02, 1.02, 1.02];
  const SKY_DY     = [0.00, -0.10, -0.32, -0.47, -0.57, -0.67, -0.72, -0.77, -0.87, -0.94, -0.99, -1.06, -1.12, -1.16];
  const SKY_DX     = [0.00, 0.00, 0.008, 0.022, 0.036, 0.050, 0.061, 0.079, 0.087, 0.086, 0.086, 0.085, 0.085, 0.085];

  // Draw a landscape layer as a true subtle 3D perspective-tilted plane (top wider than bottom by tiltRatio)
  function drawTiltedPlane(ctx, img, dx, dy, drawW, drawH, tiltRatio) {
    if (Math.abs(tiltRatio) < 0.003) {
      ctx.drawImage(img, dx, dy, drawW, drawH);
      return;
    }
    const slices = 28;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const srcSliceH = ih / slices;
    const dstSliceH = drawH / slices;
    const cx = dx + drawW * 0.5;
    for (let i = 0; i < slices; i++) {
      const f = (i + 0.5) / slices; // 0 = top (tilted closer), 1 = bottom (pivot)
      const wScale = 1 + tiltRatio * (1 - f);
      const sw = drawW * wScale;
      // Overlap 0.7px vertically to prevent any hairline gaps between slices
      ctx.drawImage(img, 0, i * srcSliceH, iw, srcSliceH + 0.5, cx - sw * 0.5, dy + i * dstSliceH, sw, dstSliceH + 0.8);
    }
  }

  // Smooth C1 camera rig synced to exact OpenCV timeline
  const CAM_T = [0.00, 1.55, 2.25, 2.75, 3.25, 3.75, 4.15, 4.65, 5.20, 5.70, 6.20, 6.80, 8.40];
  const CAM_Y = [-0.88, -0.84, -0.78, -0.68, -0.52, -0.32, -0.15, -0.05, -0.01, 0.00, 0.00, 0.00, 0.00];
  const CAM_Z = [1.58, 1.56, 1.52, 1.46, 1.38, 1.26, 1.13, 1.04, 1.00, 1.00, 1.01, 1.06, 1.13];
  const CAM_X = [0.00, 0.00, 0.00, -0.006, -0.010, -0.006, 0.00, 0.004, 0.016, 0.058, 0.114, 0.125, 0.125];

  function evalCamera(sec, pDepth) {
    const rawY = evalPchip(CAM_T, CAM_Y, sec);
    const rawZ = evalPchip(CAM_T, CAM_Z, sec);
    const rawX = evalPchip(CAM_T, CAM_X, sec);
    return {
      x: rawX,
      y: rawY,
      zoom: 1 + (rawZ - 1) * Math.max(0.35, pDepth)
    };
  }

  // Single unified 3D perspective projection for every layer in the rig
  function project(worldX, worldY, layerZ, cam, pDepth) {
    const factor = 1 / Math.max(0.28, 1 + layerZ * 0.48 * pDepth);
    const scale = 1 + (cam.zoom - 1) * factor;
    const dx = (worldX - cam.x) * factor;
    const dy = (worldY - cam.y) * factor;
    return { dx, dy, scale, factor };
  }

  // Studio-compatible field tuples: [key, label, ...]
  const photo = (key, label) => [key, label, 'image', null, null, ''];
  const range = (key, label, min, max, value, step = 0.05) => [key, label, min, max, step, value];

  const CLOUD_PRESETS = [
    'Preset Cumulus + Moody',
    'Moody Sunburst Only',
    'Golden Horizon Only'
  ];

  // 11 coordinated story-driven 3D camera & transition presets selectable in the inspector bar
  const MOTION_PRESETS = [
    'Classic Crane Down + Tree Wipe',
    'Reverse Meadow → Sky',
    'Diagonal Drift Right-to-Left',
    'Slow Orbit Zoom-In',
    'Low-Angle Hero Rise',
    'No-Tree Mist Dissolve',
    'Boy Delayed Reveal',
    'Sunbreak Canopy Drift',
    'Horizon Whip Pan',
    'Dreamlike Push & Fade',
    'Dual-Beat Echo Hold'
  ];

  const TEXT_FONTS = [
    'Bethel Glow Script',
    'Bethel Caption Brush',
    'Caveat',
    'Playfair Display',
    'Bebas Neue',
    'Space Grotesk',
    'Inter'
  ];

  const TEXT_ANIMS = [
    'Write-On Pen',
    'Fade In',
    'Scale Pop',
    'Slide Up',
    'Static'
  ];

  function resolveTextFont(choice, fallback) {
    if (choice === 'Bethel Caption Brush') return "'Permanent Marker', 'Caveat', 'Segoe Print', cursive";
    if (choice === 'Caveat') return "'Caveat', 'Segoe Print', cursive";
    if (choice === 'Playfair Display') return "'Playfair Display', Georgia, serif";
    if (choice === 'Bebas Neue') return "'Bebas Neue', Impact, sans-serif";
    if (choice === 'Space Grotesk') return "'Space Grotesk', sans-serif";
    if (choice === 'Inter') return "'Inter', sans-serif";
    return fallback;
  }

  function applyTextAnim(baseProg, anim) {
    const p = clamp(baseProg, 0, 1);
    if (anim === 'Static') return { prog: 1, alphaMul: 1, scaleMul: 1, dyFrac: 0 };
    if (anim === 'Fade In') return { prog: 1, alphaMul: smoother(p), scaleMul: 1, dyFrac: 0 };
    if (anim === 'Scale Pop') return { prog: 1, alphaMul: Math.min(1, p * 2.4), scaleMul: mix(0.65, 1.0, easeOut(p)), dyFrac: 0 };
    if (anim === 'Slide Up') return { prog: 1, alphaMul: smoother(Math.min(1, p * 1.8)), scaleMul: 1, dyFrac: mix(0.32, 0.0, easeOut(p)) };
    return { prog: p, alphaMul: 1, scaleMul: 1, dyFrac: 0 };
  }

  const CARD_SHAPES = [
    'Pincushion Curved',
    'Subtle Curve',
    'Rounded Frame',
    'Clean Rectangle'
  ];

  const ORIGIN_PRESET_NAMES = [
    'Bethel 1810 · Barnum',
    'Dunfermline 1848 · Carnegie'
  ];

  const ORIGIN_PRESETS = {
    'Bethel 1810 · Barnum': {
      year: '1810',
      location: 'CONNECTICUT, BETHEL',
      yearColor: '#fbe178',
      locationColor: '#fff5d6',
      sweepColor: '#181008',
      redXColor: '#dc3b3b',
      eyeBarColor: '#dc3b3b',
      atticVeilColor: '#10100d',
      moodyClouds: root + 'moody-clouds.webp',
      horizonSky: root + 'horizon-sky.webp',
      farmhouse: root + 'farmhouse-v2.webp',
      oakTree: root + 'oak-tree-v2.webp',
      boy: root + 'boy-cutout.webp',
      wildflowers: root + 'wildflowers.webp',
      cowField: root + 'cow-field.webp',
      atticRoom: root + 'attic-room.webp',
      sleepingBoy: root + 'sleeping-boy-bed.webp',
      coinStack: root + 'gold-coin-stack.webp',
      bedAnchor: [0.612, 0.562, 0.675, 0.235, 1.48],
      eyeBar: [0.638, 0.188, 0.720, 0.266, 0.040],
      stackMode: 'coins',
      bloomTint: '248, 204, 88',
      cowOffset: [0.47, 0.43],
      farmWidth: 1.15,
      boyPbScale: 1.0,
      boyPbTopPad: 0.0,
      softHorizonBlend: false
    },
    'Dunfermline 1848 · Carnegie': {
      year: '1848',
      location: 'DUNFERMLINE, SCOTLAND',
      yearColor: '#f2d98a',
      locationColor: '#f4ede0',
      sweepColor: '#151210',
      redXColor: '#c82e2e',
      eyeBarColor: '#c82e2e',
      atticVeilColor: '#0e0d0b',
      moodyClouds: root + 'carnegie-moody-clouds.webp',
      horizonSky: root + 'carnegie-horizon-sky.webp',
      farmhouse: root + 'carnegie-cottage.webp',
      oakTree: root + 'oak-tree-v2.webp',
      boy: root + 'carnegie-boy.webp',
      wildflowers: root + 'carnegie-heather.webp',
      cowField: root + 'carnegie-mill-card.webp',
      atticRoom: root + 'carnegie-loom-room.webp',
      sleepingBoy: root + 'carnegie-sleeping-boy.webp',
      coinStack: root + 'carnegie-ingots.webp',
      // Exact coordinates measured from carnegie-sleeping-boy.webp (1024x512):
      // Boy's face centered at (0.785, 0.240); closed eyes span (0.742, 0.198) -> (0.848, 0.258)
      bedAnchor: [0.635, 0.548, 0.785, 0.240, 1.38],
      eyeBar: [0.742, 0.198, 0.848, 0.258, 0.046],
      stackMode: 'ingots',
      bloomTint: '232, 184, 108',
      cowOffset: [0.50, 0.49],
      farmWidth: 1.24,
      boyPbScale: 0.90,
      boyPbTopPad: 0.042,
      softHorizonBlend: true
    }
  };

  // Organized by cognitive workflow (Preset -> Motion -> Scene A -> Scene B -> Scene C -> Global Look)
  const fields = [
    // — Origin Story Preset —
    ['boOriginPreset', 'Origin story preset', ORIGIN_PRESET_NAMES],

    // — Motion & Camera —
    ['boMotion', '3D Camera Motion', MOTION_PRESETS],
    range('boParallax', '2.5D parallax depth', 0, 2, 1.15, 0.05),

    // — Scene A: Sky, Text & Branches —
    ['boYear', 'Sky year / title', '1810'],
    ['boYearFont', 'Year font', TEXT_FONTS],
    range('boYearSize', 'Year size', 0.4, 2.4, 1.0, 0.05),
    range('boYearThickness', 'Year thickness', 0.4, 2.6, 1.0, 0.05),
    ['boYearAnim', 'Year animation', TEXT_ANIMS],
    ['boYearColor', 'Year glow color', '#fbe178'],
    range('boYearOpacity', 'Year opacity', 0, 1, 1.0, 0.05),
    ['boLocation', 'Location caption', 'CONNECTICUT, BETHEL'],
    ['boLocationFont', 'Location font', ['Bethel Caption Brush', ...TEXT_FONTS.filter(f => f !== 'Bethel Caption Brush')]],
    range('boLocationSize', 'Location size', 0.4, 2.4, 1.0, 0.05),
    ['boLocationAnim', 'Location animation', TEXT_ANIMS],
    ['boLocationColor', 'Location color', '#fff5d6'],
    range('boLocationOpacity', 'Location opacity', 0, 1, 1.0, 0.05),
    ['boCloudPreset', 'Cloud preset', CLOUD_PRESETS],
    ['boSkyTint', 'Sky & clouds tint', '#ffffff'],
    range('boCloudOpacity', 'Drifting clouds opacity', 0, 1, 0.22, 0.02),
    photo('boMoodyClouds', 'Replace moody clouds'),
    photo('boHorizonSky', 'Replace horizon sky'),
    photo('boFarmhouse', 'Replace farmhouse cutout'),
    photo('boOakTree', 'Replace wipe tree cutout'),
    ['boBranchesOn', 'Side framing branches', ['On', 'Off']],
    ['boBranchTint', 'Side branches tint', '#ffffff'],
    range('boBranchOpacity', 'Side branches opacity', 0, 1, 0.90, 0.02),
    range('boBranchBlur', 'Garden branch blur', 0, 16, 6.5, 0.5),

    // — Scene B: Boy, Card Frame, Sweep & Red X —
    photo('boBoy', 'Replace hero boy cutout'),
    ['boBoyTint', 'Hero boy tint', '#ffffff'],
    range('boBoyOpacity', 'Hero boy opacity', 0, 1, 1.0, 0.05),
    photo('boWildflowers', 'Replace wildflowers foreground'),
    ['boFlowersTint', 'Wildflowers tint', '#ffffff'],
    range('boFlowersBlur', 'Foreground flowers blur', 0, 26, 19.5, 0.5),
    range('boFlowersOpacity', 'Foreground flowers opacity', 0, 1, 1.0, 0.05),
    photo('boCowField', 'Replace cow field card'),
    ['boCowCardOn', 'Cow field reveal card', ['On', 'Off']],
    ['boCowTint', 'Cow card tint', '#ffffff'],
    ['boCardShape', 'Card frame shape', CARD_SHAPES],
    range('boCowCardOpacity', 'Cow card opacity', 0, 1, 1.0, 0.05),
    ['boBorderOn', 'Card frame border', ['On', 'Off']],
    ['boBorderColor', 'Card border color', '#fffdf6'],
    range('boBorderOpacity', 'Card border opacity', 0, 1, 0.94, 0.02),
    range('boBorderWidth', 'Card border thickness', 0, 24, 3.8, 0.5),
    ['boSweepOn', 'Sepia brush sweep', ['On', 'Off']],
    ['boSweepColor', 'Brush sweep color', '#181008'],
    range('boSweepOpacity', 'Brush sweep opacity', 0, 1, 0.94, 0.02),
    ['boRedXOn', 'Red X brush accent', ['On', 'Off']],
    ['boRedXColor', 'Red X color', '#dc3b3b'],
    range('boRedXOpacity', 'Red X opacity', 0, 1, 0.96, 0.02),
    range('boRedXWidth', 'Red X stroke width', 0.4, 3.0, 1.0, 0.05),

    // — Scene C: Attic, Sleeping Boy, Eye-Bar & Gold Coins —
    photo('boAtticRoom', 'Replace attic room'),
    ['boAtticVeilOn', 'Attic cloud veil reveal', ['On', 'Off']],
    ['boAtticVeilColor', 'Attic cloud veil color', '#10100d'],
    photo('boSleepingBoy', 'Replace sleeping boy bed'),
    ['boRedEyeBarOn', 'Red eye-bar brush', ['On', 'Off']],
    ['boEyeBarColor', 'Red eye-bar color', '#dc3b3b'],
    range('boEyeBarOpacity', 'Red eye-bar opacity', 0, 1, 0.96, 0.02),
    range('boEyeBarWidth', 'Red eye-bar thickness', 0.4, 3.0, 1.0, 0.05),
    photo('boCoinStack', 'Replace gold coin stack'),
    ['boCoinsOn', 'Rising gold coins', ['On', 'Off']],
    ['boCoinsTint', 'Gold coins tint', '#ffffff'],
    range('boCoinsOpacity', 'Gold coins opacity', 0, 1, 1.0, 0.05),
    range('boCoinsBlur', 'Gold coins depth blur', 0, 3.5, 1.0, 0.1),

    // — Global Look & Grading —
    range('boGlow', 'Text bloom & sun glow', 0, 1.5, 1.0, 0.05),
    range('boFilmGrade', '35mm warmth & grain', 0, 1.5, 1.0, 0.05)
  ];

  let grainCanvas = null;
  let scratchText = null;
  let scratchTree = null;
  let scratchSweep = null;
  let scratchSweepMask = null;

  const tintCache = new WeakMap();
  function tintImage(img, hex) {
    if (!img || !hex || typeof hex !== 'string') return img;
    const norm = hex.trim().toLowerCase();
    if (!norm || norm === '#ffffff' || norm === '#fff') return img;
    let entry = tintCache.get(img);
    if (entry && entry.hex === norm) return entry.canvas;
    const cw = img.naturalWidth || img.width || 0;
    const ch = img.naturalHeight || img.height || 0;
    if (!cw || !ch) return img;
    const off = document.createElement('canvas');
    off.width = cw;
    off.height = ch;
    const octx = off.getContext('2d');
    octx.drawImage(img, 0, 0, cw, ch);
    octx.globalCompositeOperation = 'source-atop';
    octx.globalAlpha = 0.52;
    octx.fillStyle = norm;
    octx.fillRect(0, 0, cw, ch);
    octx.globalCompositeOperation = 'color';
    octx.globalAlpha = 0.65;
    octx.fillStyle = norm;
    octx.fillRect(0, 0, cw, ch);
    tintCache.set(img, { hex: norm, canvas: off });
    return off;
  }

  function ensureGrain() {
    if (grainCanvas) return grainCanvas;
    const c = document.createElement('canvas');
    c.width = 160;
    c.height = 160;
    const g = c.getContext('2d');
    const img = g.createImageData(c.width, c.height);
    let seed = 181077;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(rnd() * 255);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 26;
    }
    g.putImageData(img, 0, 0);
    grainCanvas = c;
    return c;
  }

  function ensureScratch(cur, w, h) {
    if (!cur || cur.width !== w || cur.height !== h) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return c;
    }
    const g = cur.getContext('2d');
    g.clearRect(0, 0, w, h);
    return cur;
  }

  function ready(img) {
    return img && img.complete && img.naturalWidth > 0;
  }

  function drawCover(ctx, img, w, h, opts = {}) {
    if (!ready(img)) return;
    const scale = opts.scale ?? 1;
    const ox = opts.x ?? 0;
    const oy = opts.y ?? 0;
    const ax = opts.ax ?? 0.5;
    const ay = opts.ay ?? 0.5;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const base = Math.max(w / iw, h / ih) * scale;
    const dw = iw * base;
    const dh = ih * base;
    const dx = (w - dw) * ax + ox;
    const dy = (h - dh) * ay + oy;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  // Complete calligraphic thin-pen Bézier stroke font: 0-9, A-Z & punctuation!
  // Keeps exact original 1, 8, 0 paths so "1810" renders identically; ZERO font fallback on 18101876 or any text!
  const DIGIT_PATHS = {
    '0': [[[0.18, 0.78], [0.42, 0.92], [0.70, 0.84], [0.84, 0.56], [0.78, 0.24], [0.56, 0.10], [0.30, 0.18], [0.16, 0.48], [0.18, 0.78]]],
    '1': [[[0.18, 0.28], [0.40, 0.14], [0.58, 0.08], [0.48, 0.50], [0.38, 0.90]], [[0.16, 0.91], [0.42, 0.89], [0.68, 0.86]]],
    '2': [[[0.20, 0.30], [0.38, 0.12], [0.68, 0.12], [0.80, 0.28], [0.68, 0.48], [0.38, 0.70], [0.16, 0.90], [0.82, 0.90]]],
    '3': [[[0.22, 0.20], [0.50, 0.10], [0.76, 0.20], [0.74, 0.38], [0.46, 0.48], [0.74, 0.58], [0.78, 0.78], [0.52, 0.92], [0.22, 0.82]]],
    '4': [[[0.66, 0.90], [0.66, 0.10], [0.16, 0.62], [0.84, 0.62]]],
    '5': [[[0.78, 0.12], [0.28, 0.12], [0.22, 0.48], [0.54, 0.42], [0.78, 0.56], [0.76, 0.78], [0.50, 0.92], [0.20, 0.82]]],
    '6': [[[0.72, 0.14], [0.42, 0.14], [0.22, 0.42], [0.20, 0.74], [0.44, 0.92], [0.74, 0.84], [0.80, 0.62], [0.58, 0.46], [0.28, 0.52], [0.20, 0.68]]],
    '7': [[[0.18, 0.14], [0.82, 0.12], [0.54, 0.52], [0.34, 0.92]], [[0.32, 0.52], [0.68, 0.50]]],
    '8': [[[0.58, 0.12], [0.30, 0.10], [0.22, 0.28], [0.34, 0.44], [0.54, 0.50], [0.76, 0.64], [0.72, 0.84], [0.46, 0.94], [0.22, 0.84], [0.18, 0.64], [0.38, 0.50], [0.66, 0.38], [0.76, 0.22], [0.62, 0.10]]],
    '9': [[[0.78, 0.32], [0.60, 0.50], [0.32, 0.48], [0.20, 0.30], [0.34, 0.12], [0.64, 0.12], [0.80, 0.34], [0.72, 0.66], [0.52, 0.88], [0.24, 0.90]]],
    'A': [[[0.14, 0.92], [0.50, 0.10], [0.86, 0.92]], [[0.28, 0.62], [0.72, 0.62]]],
    'B': [[[0.22, 0.92], [0.22, 0.12], [0.62, 0.12], [0.76, 0.26], [0.62, 0.46], [0.24, 0.48], [0.68, 0.52], [0.80, 0.72], [0.64, 0.92], [0.22, 0.92]]],
    'C': [[[0.80, 0.26], [0.58, 0.10], [0.30, 0.18], [0.18, 0.52], [0.30, 0.84], [0.58, 0.92], [0.82, 0.76]]],
    'D': [[[0.22, 0.92], [0.22, 0.12], [0.56, 0.12], [0.80, 0.32], [0.80, 0.72], [0.56, 0.92], [0.22, 0.92]]],
    'E': [[[0.78, 0.12], [0.24, 0.12], [0.24, 0.92], [0.78, 0.92]], [[0.24, 0.50], [0.68, 0.50]]],
    'F': [[[0.78, 0.12], [0.24, 0.12], [0.24, 0.92]], [[0.24, 0.50], [0.66, 0.50]]],
    'G': [[[0.80, 0.26], [0.56, 0.10], [0.28, 0.20], [0.18, 0.52], [0.30, 0.84], [0.60, 0.92], [0.82, 0.76], [0.82, 0.54], [0.54, 0.54]]],
    'H': [[[0.22, 0.12], [0.22, 0.92]], [[0.78, 0.12], [0.78, 0.92]], [[0.22, 0.52], [0.78, 0.52]]],
    'I': [[[0.34, 0.12], [0.66, 0.12]], [[0.50, 0.12], [0.50, 0.92]], [[0.34, 0.92], [0.66, 0.92]]],
    'J': [[[0.68, 0.12], [0.68, 0.72], [0.52, 0.92], [0.28, 0.88], [0.20, 0.70]]],
    'K': [[[0.24, 0.12], [0.24, 0.92]], [[0.78, 0.14], [0.26, 0.54], [0.80, 0.92]]],
    'L': [[[0.24, 0.12], [0.24, 0.92], [0.78, 0.92]]],
    'M': [[[0.14, 0.92], [0.22, 0.12], [0.50, 0.62], [0.78, 0.12], [0.86, 0.92]]],
    'N': [[[0.20, 0.92], [0.20, 0.12], [0.80, 0.92], [0.80, 0.12]]],
    'O': [[[0.50, 0.10], [0.24, 0.22], [0.16, 0.52], [0.26, 0.82], [0.52, 0.92], [0.78, 0.80], [0.84, 0.48], [0.74, 0.20], [0.50, 0.10]]],
    'P': [[[0.24, 0.92], [0.24, 0.12], [0.64, 0.12], [0.80, 0.28], [0.76, 0.48], [0.54, 0.56], [0.24, 0.56]]],
    'Q': [[[0.50, 0.10], [0.24, 0.22], [0.16, 0.52], [0.26, 0.82], [0.52, 0.92], [0.78, 0.80], [0.84, 0.48], [0.74, 0.20], [0.50, 0.10]], [[0.56, 0.70], [0.84, 0.94]]],
    'R': [[[0.24, 0.92], [0.24, 0.12], [0.62, 0.12], [0.78, 0.28], [0.72, 0.48], [0.24, 0.52], [0.80, 0.92]]],
    'S': [[[0.76, 0.22], [0.52, 0.10], [0.24, 0.20], [0.24, 0.40], [0.56, 0.50], [0.78, 0.64], [0.74, 0.84], [0.46, 0.92], [0.20, 0.80]]],
    'T': [[[0.16, 0.12], [0.84, 0.12]], [[0.50, 0.12], [0.50, 0.92]]],
    'U': [[[0.22, 0.12], [0.22, 0.68], [0.36, 0.90], [0.64, 0.90], [0.78, 0.68], [0.78, 0.12]]],
    'V': [[[0.16, 0.12], [0.50, 0.92], [0.84, 0.12]]],
    'W': [[[0.12, 0.12], [0.28, 0.92], [0.50, 0.46], [0.72, 0.92], [0.88, 0.12]]],
    'X': [[[0.18, 0.12], [0.82, 0.92]], [[0.82, 0.12], [0.18, 0.92]]],
    'Y': [[[0.18, 0.12], [0.50, 0.50], [0.82, 0.12]], [[0.50, 0.50], [0.50, 0.92]]],
    'Z': [[[0.18, 0.14], [0.82, 0.14], [0.18, 0.90], [0.82, 0.90]]],
    ',': [[[0.52, 0.82], [0.46, 0.98]]],
    '.': [[[0.48, 0.86], [0.52, 0.90]]],
    '-': [[[0.26, 0.52], [0.74, 0.52]]],
    ':': [[[0.50, 0.34], [0.50, 0.38]], [[0.50, 0.78], [0.50, 0.82]]],
    '!': [[[0.50, 0.12], [0.50, 0.68]], [[0.50, 0.86], [0.50, 0.90]]],
    '/': [[[0.74, 0.10], [0.26, 0.92]]],
    "'": [[[0.52, 0.12], [0.46, 0.34]]],
    ' ': []
  };

  // Subdivide control points smoothly via Catmull-Rom so digits render as silky curves (zero polygon corners!)
  function densifySmooth(pts, segs = 6) {
    if (pts.length < 3) return pts;
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        out.push([x, y]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  function strokePolylineProg(ctx, pts, p) {
    if (p <= 0.002 || pts.length < 2) return null;
    const lens = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i][0] - pts[i - 1][0];
      const dy = pts[i][1] - pts[i - 1][1];
      const l = Math.hypot(dx, dy);
      lens.push(l);
      total += l;
    }
    const target = total * clamp(p);
    let acc = 0;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    let tip = pts[0];
    for (let i = 0; i < lens.length; i++) {
      if (acc + lens[i] <= target) {
        ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
        tip = pts[i + 1];
        acc += lens[i];
      } else {
        const f = lens[i] > 1e-5 ? (target - acc) / lens[i] : 0;
        tip = [mix(pts[i][0], pts[i + 1][0], f), mix(pts[i][1], pts[i + 1][1], f)];
        ctx.lineTo(tip[0], tip[1]);
        break;
      }
    }
    ctx.stroke();
    return tip;
  }

  function drawHandwrittenYear(ctx, text, cx, cy, size, progress, opts = {}) {
    if (!text || progress <= 0.002) return false;
    const chars = String(text).split('');
    // Support ALL digits 0-9, letters A-Z (case-insensitive) & punctuation in one consistent stroke font!
    if (!chars.every(ch => Object.prototype.hasOwnProperty.call(DIGIT_PATHS, ch.toUpperCase()))) return false;
    const glowPower = opts.glowPower ?? 1;
    const color = opts.color || '#fde46c';
    const angle = opts.angle ?? -0.045;
    const baseAlpha = clamp(Number(opts.alpha ?? 1), 0, 1);
    const cellW = size * 0.84;
    const cellH = size * 0.96;
    const gap = size * 0.14;
    const totalW = chars.length * cellW + (chars.length - 1) * gap;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    // Natural handwritten italic slant matching REF 1810
    ctx.transform(1, 0, -0.20, 1, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const canFilter = typeof ctx.filter === 'string';
    const stepStart = chars.length > 1 ? Math.min(0.20, 0.62 / (chars.length - 1)) : 0;

    const stScale = clamp(Number(opts.strokeScale ?? 1.0), 0.35, 3.0);
    // 3 layered passes for true multi-layer neon-pen glow + silky smooth texture
    const passes = [
      { blur: size * 0.28 * glowPower, width: size * 0.205 * stScale, stroke: 'rgba(252, 206, 68, 0.52)', alpha: 0.92 * baseAlpha },
      { blur: size * 0.09 * glowPower, width: size * 0.118 * stScale, stroke: color, alpha: 0.97 * baseAlpha },
      { blur: 0, width: size * 0.046 * stScale, stroke: '#fffee8', alpha: 0.99 * baseAlpha }
    ];

    passes.forEach(ps => {
      ctx.save();
      ctx.globalAlpha = ps.alpha;
      ctx.strokeStyle = ps.stroke;
      ctx.lineWidth = Math.max(1.6, ps.width);
      if (canFilter && ps.blur > 0.6) ctx.filter = `blur(${ps.blur.toFixed(1)}px)`;
      else if (canFilter) ctx.filter = 'none';
      chars.forEach((ch, ci) => {
        const cp = smoother(span(progress, ci * stepStart, Math.min(1.0, ci * stepStart + 0.38)));
        if (cp <= 0.002) return;
        const strokes = DIGIT_PATHS[ch.toUpperCase()];
        if (!strokes || !strokes.length) return;
        const ox = -totalW * 0.5 + ci * (cellW + gap);
        const oy = -cellH * 0.5;
        strokes.forEach((st, si) => {
          const sp = span(cp, si / strokes.length, (si + 1) / strokes.length);
          const smoothPts = densifySmooth(st, 6);
          const worldPts = smoothPts.map(([px, py]) => [ox + px * cellW, oy + py * cellH]);
          strokePolylineProg(ctx, worldPts, sp);
        });
      });
      ctx.restore();
    });

    // Subtle moving glowing pen tip spark during active writing
    if (progress > 0.02 && progress < 0.985 && glowPower > 0.1) {
      const ci = Math.min(chars.length - 1, Math.floor(progress * chars.length));
      const ch = chars[ci].toUpperCase();
      const ox = -totalW * 0.5 + ci * (cellW + gap);
      const oy = -cellH * 0.5;
      const st = DIGIT_PATHS[ch]?.[0];
      if (st && st.length) {
        const tipIdx = Math.min(st.length - 1, Math.floor(clamp((progress * chars.length) % 1) * st.length));
        const tx = ox + st[tipIdx][0] * cellW;
        const ty = oy + st[tipIdx][1] * cellH;
        const rad = size * 0.36;
        const g = ctx.createRadialGradient(tx, ty, 0, tx, ty, rad);
        g.addColorStop(0, 'rgba(255, 252, 224, 0.75)');
        g.addColorStop(0.4, 'rgba(252, 214, 92, 0.35)');
        g.addColorStop(1, 'rgba(252, 214, 92, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(tx, ty, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
    return true;
  }

  function drawGlowingWriteOn(ctx, text, cx, cy, size, progress, opts = {}) {
    if (!text || progress <= 0.002) return;
    if (opts.useDigitStrokes && drawHandwrittenYear(ctx, text, cx, cy, size, progress, opts)) return;
    const p = clamp(progress);
    const color = opts.color || '#fbe178';
    const glowColor = opts.glowColor || 'rgba(250, 204, 72, 0.85)';
    const glowPower = opts.glowPower ?? 1;
    const angle = opts.angle ?? 0;
    const weight = opts.weight || '700';
    const fontFamily = opts.font || "'Caveat', 'Segoe Print', 'Bradley Hand', 'Brush Script MT', Georgia, cursive";
    const tracking = opts.tracking ?? 0;
    const alpha = opts.alpha ?? 1;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;
    ctx.font = `${weight} ${size}px ${fontFamily}`;
    if ('letterSpacing' in ctx && tracking) ctx.letterSpacing = `${tracking}px`;

    const metrics = ctx.measureText(text);
    const tw = Math.max(size * 1.2, metrics.width + size * 0.65);
    const th = size * 2.2;
    const revealW = tw * smoother(p);

    scratchText = ensureScratch(scratchText, Math.ceil(tw), Math.ceil(th));
    const tctx = scratchText.getContext('2d');
    tctx.save();
    tctx.translate(scratchText.width * 0.5, scratchText.height * 0.5);
    tctx.font = `${weight} ${size}px ${fontFamily}`;
    tctx.textAlign = 'center';
    tctx.textBaseline = 'middle';
    if ('letterSpacing' in tctx && tracking) tctx.letterSpacing = `${tracking}px`;

    if (opts.shadowDark) {
      tctx.save();
      tctx.shadowColor = 'rgba(18, 12, 4, 0.48)';
      tctx.shadowBlur = size * 0.22;
      tctx.shadowOffsetY = size * 0.04;
      tctx.fillStyle = color;
      tctx.fillText(text, 0, 0);
      tctx.restore();
    }

    if (glowPower > 0.05) {
      tctx.save();
      tctx.shadowColor = glowColor;
      tctx.shadowBlur = size * 0.44 * glowPower;
      tctx.fillStyle = color;
      tctx.globalAlpha = 0.52;
      tctx.fillText(text, 0, 0);
      tctx.restore();

      tctx.save();
      tctx.shadowColor = glowColor;
      tctx.shadowBlur = size * 0.16 * glowPower;
      tctx.strokeStyle = glowColor;
      tctx.lineWidth = Math.max(1.2, size * 0.032);
      tctx.lineJoin = 'round';
      tctx.globalAlpha = 0.48;
      tctx.strokeText(text, 0, 0);
      tctx.restore();
    }

    tctx.fillStyle = opts.coreColor || color;
    tctx.fillText(text, 0, 0);

    if (p < 0.995) {
      const feather = Math.max(18, size * 0.42);
      const edgeX = -scratchText.width * 0.5 + revealW;
      tctx.globalCompositeOperation = 'destination-in';
      const mask = tctx.createLinearGradient(edgeX - feather, 0, edgeX + feather * 0.45, 0);
      mask.addColorStop(0, 'rgba(0,0,0,1)');
      mask.addColorStop(1, 'rgba(0,0,0,0)');
      tctx.fillStyle = mask;
      tctx.fillRect(-scratchText.width * 0.5, -scratchText.height * 0.5, scratchText.width, scratchText.height);
    }
    tctx.restore();

    ctx.drawImage(scratchText, -scratchText.width * 0.5, -scratchText.height * 0.5);

    if (p > 0.02 && p < 0.985 && glowPower > 0.1) {
      const tipX = -tw * 0.5 + revealW;
      const tipAlpha = Math.sin(p * Math.PI) * 0.72 * glowPower * alpha;
      const rad = size * 0.55;
      const grad = ctx.createRadialGradient(tipX, 0, 0, tipX, 0, rad);
      grad.addColorStop(0, `rgba(255, 250, 210, ${tipAlpha})`);
      grad.addColorStop(0.35, `rgba(251, 212, 92, ${tipAlpha * 0.5})`);
      grad.addColorStop(1, 'rgba(251, 212, 92, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(tipX, 0, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawSunBloom(ctx, x, y, r, alpha, tint = '255, 232, 168') {
    if (alpha <= 0.005) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${tint}, ${alpha})`);
    g.addColorStop(0.32, `rgba(${tint}, ${alpha * 0.45})`);
    g.addColorStop(0.7, `rgba(${tint}, ${alpha * 0.12})`);
    g.addColorStop(1, `rgba(${tint}, 0)`);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDustMotes(ctx, w, h, sec, alpha, seedBase = 41) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 22; i++) {
      const s = seedBase + i * 19.7;
      const fx = ((Math.sin(s * 1.37) * 0.5 + 0.5) + sec * (0.009 + (i % 5) * 0.003)) % 1;
      const fy = ((Math.cos(s * 2.13) * 0.5 + 0.5) - sec * (0.007 + (i % 4) * 0.002) + 2) % 1;
      const rad = (0.002 + (i % 3) * 0.0014) * w;
      const twinkle = 0.5 + 0.5 * Math.sin(sec * 2.1 + s);
      ctx.fillStyle = `rgba(255, 236, 178, ${alpha * (0.18 + 0.45 * twinkle)})`;
      ctx.beginPath();
      ctx.arc(fx * w, fy * h, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Scene A — driven by ONE unified 3D camera rig (every layer projected by its Z depth!)
  function drawSceneA(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam, opts = {}) {
    // 1. Far Sky / Tall Vertical Cloud Scroll (EXACT 99.7%-corr phaseCorrelate scroll: -106% height + +8.6% rightward drift!)
    // Stacks moody-clouds smoothly with a seamless mirrored lower cloud panel so fresh golden clouds ALWAYS scroll up from below!
    const skyScaleCurve = evalPchip(SKY_T, SKY_SCALE, sec);
    const skyDyCurve = evalPchip(SKY_T, SKY_DY, sec);
    const skyDxCurve = evalPchip(SKY_T, SKY_DX, sec);
    const skyP = project(0, -0.22, 4.6, cam, pDepth);
    const activeSky = cfg.cloudPreset === 'Golden Horizon Only' ? imgs.horizonSky : imgs.moodyClouds;
    if (ready(activeSky)) {
      const baseScale = 1.24 * skyScaleCurve * (0.96 + 0.04 * skyP.scale);
      const iw = activeSky.naturalWidth;
      const ih = activeSky.naturalHeight;
      const base = Math.max(w / iw, h / ih) * baseScale;
      const dw = iw * base;
      const dh = ih * base;
      const drawX = (w - dw) * 0.5 + skyDxCurve * w * 0.85;
      // Seamless vertical scroll: top panel sits at [0..dh], flipped twin sits seamlessly below at [dh..2*dh]
      const scrollY = skyDyCurve * h * 0.72;
      const topY = scrollY;
      ctx.drawImage(activeSky, drawX, topY, dw, dh);
      // Lower seamlessly mirrored panel (zero hard seam at y = topY + dh!)
      if (topY + dh < h + 2) {
        ctx.save();
        ctx.translate(0, topY + dh * 2);
        ctx.scale(1, -1);
        ctx.drawImage(activeSky, drawX, 0, dw, dh);
        ctx.restore();
        // Gently blend warm horizon-sky tone into the lower scrolled clouds as we approach the meadow
        if (ready(imgs.horizonSky) && cfg.cloudPreset !== 'Golden Horizon Only') {
          const blendH = smooth(span(sec, 1.35, 3.10));
          if (blendH > 0.02) {
            ctx.save();
            if (cfg.softHorizonBlend) {
              // Feathered lower-sky atmospheric wash (zero hard horizontal seam behind "1848"!)
              const hg = ctx.createLinearGradient(0, h * 0.25, 0, h);
              hg.addColorStop(0, 'rgba(130, 128, 122, 0)');
              hg.addColorStop(0.55, `rgba(148, 138, 124, ${(0.18 * blendH).toFixed(3)})`);
              hg.addColorStop(1, `rgba(186, 154, 118, ${(0.34 * blendH).toFixed(3)})`);
              ctx.fillStyle = hg;
              ctx.fillRect(0, h * 0.25, w, h * 0.75);
            } else {
              ctx.globalAlpha = 0.52 * blendH;
              ctx.drawImage(imgs.horizonSky, drawX, topY + dh * 0.82, dw, dh * 1.15);
            }
            ctx.restore();
          }
        }
      }
    }
    if (cfg.cloudPreset !== 'Golden Horizon Only') {
      // Soft feathered golden atmospheric tint across full canvas (zero horizontal seam at 0.72*h!)
      const valleyWarm = smooth(span(cam.y, -0.58, -0.02));
      if (valleyWarm > 0.01) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, `rgba(255, 224, 152, ${0.04 * valleyWarm})`);
        g.addColorStop(0.45, `rgba(248, 214, 138, ${0.12 * valleyWarm})`);
        g.addColorStop(0.76, `rgba(240, 200, 120, ${0.06 * valleyWarm})`);
        g.addColorStop(1, 'rgba(240, 200, 120, 0)');
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    }

    // 2. Warm Sun Break Bloom anchored higher-left & center-top (matches user red arrows at 1:29.60!)
    const sunP = project(-0.04, -0.34, 4.2, cam, pDepth);
    drawSunBloom(
      ctx,
      w * (0.48 + sunP.dx + skyDxCurve * 0.45),
      h * (0.34 + sunP.dy + skyDyCurve * 0.18),
      w * 0.44 * sunP.scale,
      (0.36 + 0.07 * Math.sin(sec * 1.1)) * glow
    );
    // Soft warm sunlit sky lift across upper-left & upper-right behind rooftops (clears 72-loss dark corner!)
    const skyLift = smooth(span(cam.y, -0.45, -0.02));
    if (skyLift > 0.01) {
      drawSunBloom(ctx, w * 0.16, h * 0.18, w * 0.42, 0.38 * skyLift * glow, '255, 240, 198');
      drawSunBloom(ctx, w * 0.84, h * 0.18, w * 0.34, 0.24 * skyLift * glow, '255, 236, 190');
    }

    // 3. Preset layered clouds drifting visibly across the sky for true 2.5D atmosphere
    if (cfg.cloudPreset === 'Preset Cumulus + Moody') {
      const midP = project(-0.03, -0.38, 3.3, cam, pDepth);
      ctx.save();
      ctx.globalAlpha = 0.32;
      drawCover(ctx, imgs.cloudOvercast, w, h, {
        scale: 1.56 * midP.scale,
        x: (midP.dx + skyDxCurve * 0.65 + sec * 0.016) * w,
        y: (midP.dy + skyDyCurve * 0.22) * h
      });
      ctx.restore();

      const lowP = project(0.05, -0.28, 2.5, cam, pDepth);
      const lowFade = 1 - smooth(span(cam.y, -0.30, -0.02)) * 0.55;
      ctx.save();
      ctx.globalAlpha = 0.28 * lowFade;
      drawCover(ctx, imgs.cloudCumulus, w, h, {
        scale: 1.54 * lowP.scale,
        x: (lowP.dx + skyDxCurve * 0.90 - sec * 0.014) * w,
        y: (lowP.dy + skyDyCurve * 0.32) * h
      });
      ctx.restore();
    }

    // 4. Handwritten glowing "1810" synced directly to REF 1:26.00 (1.67s) -> 1:27.00 (2.67s) and rising smoothly into upper sky
    const yearWrite = span(sec, 1.48, 2.74);
    const craneP = smoother(span(sec, 2.74, 4.38));
    const yrX = w * (mix(0.460, 0.495, craneP) + (0.00 - cam.x) * 0.25);
    const yrY = h * mix(0.560, 0.122, craneP);
    const yrSize = h * mix(0.278, 0.142, craneP);

    // 5. Hero Farmhouse-v2 cutout: TRUE 3D tilted scale-up pullback (scale 1.82x -> 1.00x -> 0.921x, subtle forward keystone tilt, continuous pre-wipe pan!)
    const capture = opts.capture || null;
    const layers = opts.layers || {};
    const lt = id => {
      const l = layers[id] || {};
      return { dx: Number(l.x || 0) * w, dy: Number(l.y || 0) * h, sc: Number(l.scale ?? 1), hidden: !!l.hidden };
    };
    const skyL = lt('sky-clouds');
    if (capture && !skyL.hidden) {
      capture({ id: 'sky-clouds', name: 'Sky & Clouds', label: 'Sky & Clouds', x: w * 0.5 + skyL.dx, y: h * 0.34 + skyL.dy, width: w, height: h * 0.68, visible: true, image: imgs.moodyClouds });
    }

    const farmL = lt('farmhouse');
    if (ready(imgs.farmhouse) && sec >= 2.95 && !farmL.hidden) {
      const fScale = evalPchip(FARM_T, FARM_SCALE, sec) * farmL.sc;
      const fDx = evalPchip(FARM_T, FARM_DX, sec);
      const fTilt = evalPchip(FARM_T, FARM_TILT, sec);
      const baseW = w * (cfg.farmWidth || 1.15);
      const baseH = baseW * (imgs.farmhouse.naturalHeight / imgs.farmhouse.naturalWidth);
      const drawW = baseW * fScale;
      const drawH = baseH * fScale;
      const dx = (w - drawW) * 0.5 + fDx * w * 0.45 + farmL.dx;
      const clampedDx = Math.min(0, Math.max(w - drawW, dx));
      const overZoom = Math.max(0, fScale - 1.0);
      // Lowered ground anchor (1.07*h) + baseW 1.15w keeps a clean sky gap under "1810" throughout the entire pullback!
      const farmTopY = (h * 1.07 - drawH) + overZoom * baseH * 1.50 + farmL.dy;
      const entryFade = smooth(span(sec, 2.95, 3.36));
      if (entryFade > 0.01 && farmTopY < h + 20) {
        ctx.save();
        ctx.globalAlpha = entryFade;
        drawTiltedPlane(ctx, imgs.farmhouse, clampedDx, farmTopY, drawW, drawH, fTilt * Math.min(1.5, Math.max(0, pDepth)));
        ctx.restore();
        if (capture) {
          const visTop = Math.max(0, farmTopY);
          const visH = Math.max(24, Math.min(h, farmTopY + drawH) - visTop);
          capture({ id: 'farmhouse', label: '1810 Farmhouse', x: w * 0.5 + farmL.dx, y: visTop + visH * 0.5, width: Math.min(w, drawW), height: visH, visible: true, image: imgs.farmhouse });
        }
      }
      // Gentle full-frame feathered horizon bloom (zero horizontal cutoff seam!)
      const haze = ctx.createLinearGradient(0, 0, 0, h);
      haze.addColorStop(0, 'rgba(255, 232, 178, 0)');
      haze.addColorStop(0.42, `rgba(255, 232, 178, ${(0.05 * entryFade).toFixed(3)})`);
      haze.addColorStop(1, 'rgba(255, 232, 178, 0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, w, h);

      // 5b. Independent Foreground Left & Right Overhanging Branches cropped from the SAME oak-tree-v2.webp!
      // Follows exact measured OpenCV pullback curves (Image 3 -> seamlessly parting into Image 4 full tree wipe!)
      if (cfg.branchesOn !== 'Off' && ready(imgs.oakTree) && sec >= 3.95 && sec <= 5.95) {
        const iw = imgs.oakTree.naturalWidth;
        const ih = imgs.oakTree.naturalHeight;
        const branchFade = smooth(span(sec, 3.95, 4.30));
        const brLRightX = evalPchip(BR_L_T, BR_L_RX, sec) * w;
        const brRLeftX = evalPchip(BR_R_T, BR_R_LX, sec) * w;
        const brLRise = evalPchip(BR_L_T, BR_L_RISE, sec) * h;
        const brRRise = evalPchip(BR_R_T, BR_R_RISE, sec) * h;
        const brW = w * 0.26;
        const brH = w * 0.20;
        const canFilter = typeof ctx.filter === 'string';

        ctx.save();
        ctx.globalAlpha = clamp(Number(cfg.branchOpacity ?? 0.90), 0, 1) * branchFade;
        if (canFilter) ctx.filter = 'blur(2.0px) brightness(0.92) contrast(1.08)';
        // Flip each outer branch crop horizontally so FEATHERY LEAF TIPS reach inward toward "1810"
        // with exact 10fps foreground pullback + vertical rise parallax!
        const brSrcA = tintImage(imgs.oakTree, cfg.branchTint);
        ctx.save();
        ctx.translate(brLRightX, -brH * 0.14 - brLRise);
        ctx.scale(-1, 1);
        ctx.drawImage(brSrcA, 0, ih * 0.14, iw * 0.34, ih * 0.46, 0, 0, brW, brH);
        ctx.restore();
        ctx.save();
        ctx.translate(brRLeftX, -brH * 0.16 - brRRise);
        ctx.scale(-1, 1);
        ctx.drawImage(brSrcA, iw * 0.66, ih * 0.14, iw * 0.34, ih * 0.46, -brW, 0, brW, brH);
        ctx.restore();
        ctx.restore();
        if (capture) {
          capture({ id: 'oak-branch-left', label: 'Left Branch Frame', x: brLRightX - brW * 0.35, y: brH * 0.22, width: brW * 0.7, height: brH * 0.55, visible: true, image: imgs.oakTree });
          capture({ id: 'oak-branch-right', label: 'Right Branch Frame', x: brRLeftX + brW * 0.35, y: brH * 0.22, width: brW * 0.7, height: brH * 0.55, visible: true, image: imgs.oakTree });
        }
      }
    }

    // Draw "1810" with multi-layer rounded handwritten pen strokes cleanly IN FRONT of the horizon haze!
    const yrL = lt('year-1810');
    const yrAnim = applyTextAnim(yearWrite, cfg.yearAnim);
    if (!yrL.hidden && (yearWrite > 0.01 || cfg.yearAnim === 'Static')) {
      const fYrX = yrX + yrL.dx;
      const fYrSz = yrSize * yrL.sc * cfg.yearSize * yrAnim.scaleMul;
      const fYrY = yrY + yrL.dy + fYrSz * yrAnim.dyFrac;
      const useYrStrokes = !cfg.yearFont || cfg.yearFont === 'Bethel Glow Script';
      drawGlowingWriteOn(
        ctx,
        cfg.year,
        fYrX,
        fYrY,
        fYrSz,
        yrAnim.prog,
        {
          useDigitStrokes: useYrStrokes,
          font: resolveTextFont(cfg.yearFont, "'Caveat', 'Segoe Print', 'Bradley Hand', cursive"),
          strokeScale: cfg.yearThickness,
          color: cfg.yearColor,
          glowColor: 'rgba(250, 206, 80, 0.94)',
          glowPower: glow,
          alpha: cfg.yearOpacity * yrAnim.alphaMul,
          angle: -0.028,
          weight: cfg.yearThickness >= 1.35 ? '900' : (cfg.yearThickness <= 0.72 ? '400' : '700'),
          tracking: 4
        }
      );
      if (capture) {
        const yLen = Math.max(1, String(cfg.year || '').length);
        const yBoxW = Math.max(80, Math.min(w * 0.96, yLen * fYrSz * 0.96));
        capture({ id: 'year-1810', name: `Year (${cfg.year})`, label: `Year (${cfg.year})`, x: fYrX, y: fYrY, width: yBoxW, height: Math.max(40, fYrSz * 1.15), visible: true });
      }
    }

    // 6. Location caption ("CONNECTICUT, BETHEL") — skipped during wipe since wipe overlay renders it cleanly in front of the trunk!
    const locWrite = span(sec, 4.15, 5.25);
    const locL = lt('location-caption');
    const locAnim = applyTextAnim(locWrite, cfg.locationAnim);
    if ((locWrite > 0.01 || cfg.locationAnim === 'Static') && !locL.hidden && (opts.forceLocation || sec < 5.90)) {
      const locP = project(0.00, 0.00, -0.35, cam, pDepth);
      const legGrad = ctx.createLinearGradient(0, h * 0.72, 0, h);
      legGrad.addColorStop(0, 'rgba(8, 10, 6, 0)');
      legGrad.addColorStop(1, `rgba(8, 10, 6, ${0.34 * smooth(span(locWrite, 0, 0.4))})`);
      ctx.fillStyle = legGrad;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);

      const fLocX = w * (0.50 + locP.dx * 0.65) + locL.dx;
      const locAutoFit = Math.min(1.0, 19.2 / Math.max(1, String(cfg.location || '').length));
      const fLocSz = h * 0.120 * locAutoFit * (0.94 + 0.06 * locP.scale) * locL.sc * cfg.locationSize * locAnim.scaleMul;
      const fLocY = h * (0.798 + locP.dy * 0.35) + locL.dy + fLocSz * locAnim.dyFrac;
      drawGlowingWriteOn(
        ctx,
        cfg.location,
        fLocX,
        fLocY,
        fLocSz,
        locAnim.prog,
        {
          font: resolveTextFont(cfg.locationFont, "'Caveat', 'Segoe Print', 'Bradley Hand', 'Brush Script MT', Georgia, cursive"),
          color: cfg.locationColor,
          coreColor: '#fff6d2',
          glowColor: 'rgba(255, 232, 152, 0.76)',
          glowPower: glow * 0.80,
          shadowDark: true,
          alpha: cfg.locationOpacity * locAnim.alphaMul,
          angle: -0.018,
          weight: '700',
          tracking: 3
        }
      );
      if (capture) {
        capture({ id: 'location-caption', label: 'Location Caption', x: fLocX, y: fLocY, width: Math.min(w * 0.92, fLocSz * cfg.location.length * 0.56), height: Math.max(36, fLocSz * 1.45), visible: true });
      }
    }

    // Floating golden dust motes
    drawDustMotes(ctx, w, h, sec, smooth(span(sec, 2.5, 4.5)) * 0.55, 18);

    // Exact 10fps measured upward-lifting dark sky curtain (1:24.30 -> 1:25.50: bot-top = +28 -> +66 -> +24 -> 0!)
    // Not a flat fade and not a vignette — a soft black band lifts straight off the bottom sky into the top edge!
    if (sec < 1.35) {
      const liftP = smoother(span(sec, 0.0, 0.72));
      const topFade = 1 - smoother(span(sec, 0.58, 1.30));
      const edgeY = mix(h * 1.15, -h * 0.10, liftP);
      const vg = ctx.createLinearGradient(0, edgeY - h * 0.62, 0, edgeY + h * 0.48);
      vg.addColorStop(0.0, `rgba(4, 5, 8, ${(0.98 * topFade).toFixed(3)})`);
      vg.addColorStop(0.45, `rgba(4, 5, 8, ${(0.88 * topFade).toFixed(3)})`);
      vg.addColorStop(0.78, `rgba(4, 5, 8, ${(0.38 * topFade).toFixed(3)})`);
      vg.addColorStop(1.0, 'rgba(4, 5, 8, 0)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
      // Residual soft upper-sky shadow (matches REF topLum=59 vs botLum=122 at +0.67s!)
      if (topFade > 0.02) {
        const tg = ctx.createLinearGradient(0, 0, 0, h * 0.62);
        tg.addColorStop(0, `rgba(5, 6, 10, ${(0.64 * topFade).toFixed(3)})`);
        tg.addColorStop(0.55, `rgba(5, 6, 10, ${(0.22 * topFade).toFixed(3)})`);
        tg.addColorStop(1, 'rgba(5, 6, 10, 0)');
        ctx.fillStyle = tg;
        ctx.fillRect(0, 0, w, h * 0.62);
      }
    }
  }

  // True 4-side INWARD-bowed pincushion/pillow curve (matches user Image 8 red outline!)
  // Every side curves gently INWARD toward center; corners are smoothly rounded & reach slightly outward.
  function samplePincushionPoints(cx, cy, cw, ch, bowY, bowX, segsPerSide = 24) {
    const x0 = cx - cw * 0.5, x1 = cx + cw * 0.5;
    const y0 = cy - ch * 0.5, y1 = cy + ch * 0.5;
    const q = (p0, cp, p1, t) => {
      const m = 1 - t;
      return [m * m * p0[0] + 2 * m * t * cp[0] + t * t * p1[0], m * m * p0[1] + 2 * m * t * cp[1] + t * t * p1[1]];
    };
    const pushSide = (pts, p0, cp, p1, skipFirst) => {
      for (let i = skipFirst ? 1 : 0; i <= segsPerSide; i++) {
        pts.push(q(p0, cp, p1, i / segsPerSide));
      }
    };
    const tl = [x0, y0], tr = [x1, y0], br = [x1, y1], bl = [x0, y1];
    // INWARD bow on all 4 sides!
    const topCP = [cx, y0 + bowY];
    const rightCP = [x1 - bowX, cy];
    const botCP = [cx, y1 - bowY];
    const leftCP = [x0 + bowX, cy];
    const top = [], right = [], bottom = [], left = [];
    pushSide(top, tl, topCP, tr, false);
    pushSide(right, tr, rightCP, br, false);
    pushSide(bottom, bl, botCP, br, false);
    pushSide(left, bl, leftCP, tl, false);
    return { top, right, bottom, left, tl, tr, br, bl, topCP, rightCP, botCP, leftCP };
  }

  function traceCurvedCardPath(ctx, cx, cy, cw, ch, bowY, bowX) {
    const p = samplePincushionPoints(cx, cy, cw, ch, bowY, bowX, 18);
    ctx.beginPath();
    ctx.moveTo(p.tl[0], p.tl[1]);
    ctx.quadraticCurveTo(p.topCP[0], p.topCP[1], p.tr[0], p.tr[1]);
    ctx.quadraticCurveTo(p.rightCP[0], p.rightCP[1], p.br[0], p.br[1]);
    ctx.quadraticCurveTo(p.botCP[0], p.botCP[1], p.bl[0], p.bl[1]);
    ctx.quadraticCurveTo(p.leftCP[0], p.leftCP[1], p.tl[0], p.tl[1]);
    ctx.closePath();
  }

  // Draw a smooth white snake stroke segment along a sampled side polyline from u0..u1 (0..1)
  function strokeCurveSegment(ctx, pts, u0, u1) {
    const a = clamp(u0), b = clamp(u1);
    if (b - a <= 0.002 || pts.length < 2) return;
    const n = pts.length - 1;
    const i0 = Math.floor(a * n), i1 = Math.min(n, Math.ceil(b * n));
    ctx.beginPath();
    for (let i = i0; i <= i1; i++) {
      const f = i / n;
      if (i === i0) ctx.moveTo(pts[i][0], pts[i][1]);
      else if (f <= b) ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();
  }

  function drawCurvedCowCard(ctx, w, h, sec, img, capture, layerObj, glow, cfg, sweepLayer, borderLayer) {
    if (!ready(img) || sec < 8.15 || layerObj?.hidden) return;
    const cardPush = smoother(span(sec, 10.10, 12.60));
    const ldx = Number(layerObj?.x || 0) * w;
    const ldy = Number(layerObj?.y || 0) * h;
    const lsc = Number(layerObj?.scale ?? 1);

    // Refined customizable curvature (Pincushion Curved / Subtle Curve / Rounded Frame / Clean Rectangle)
    const shapeBow = cfg?.cardShape === 'Clean Rectangle' ? [0.0, 0.0]
      : cfg?.cardShape === 'Rounded Frame' ? [0.012, 0.005]
      : cfg?.cardShape === 'Subtle Curve' ? [0.022, 0.008]
      : [0.044, 0.016];
    const cardZoomIn = smoother(span(sec, 10.00, 13.60));
    const cardPullOut = smoother(span(sec, 13.90, 16.50));
    const cardZoom = mix(1.00, 1.24, cardZoomIn) * mix(1.00, 0.80, cardPullOut);
    const cw = w * 0.92 * cardZoom * lsc;
    const ch = h * 0.78 * mix(1.00, 1.12, cardZoomIn) * mix(1.00, 0.88, cardPullOut) * lsc;
    const cx = w * 0.50 + ldx;
    // Keep top curved white border visibly framing the upper sky (~9-11% down) during peak zoom like REF 1:36-1:38!
    const cy = h * mix(0.51, 0.535, cardZoomIn) * mix(1.00, 0.96, cardPullOut) + ldy;
    const bowY = ch * shapeBow[0];
    const bowX = cw * shapeBow[1];
    const x0 = cx - cw * 0.5, x1 = cx + cw * 0.5;
    const geo = samplePincushionPoints(cx, cy, cw, ch, bowY, bowX, 24);

    // Exact TWO-STAGE opposite-direction wipe choreography from user Images 1 -> 7:
    //  Stage 1 (RIGHT HALF): sweeps RIGHT -> LEFT (8.20s -> 9.35s) from x1 -> cx
    const rightHalfP = smoother(span(sec, 8.20, 9.35));
    const rightWipeLeftX = mix(x1 + 4, cx - 2, rightHalfP);
    //  Stage 2 (LEFT HALF): sweeps LEFT -> RIGHT (9.30s -> 10.30s) from x0 -> cx
    const leftHalfP = smoother(span(sec, 9.30, 10.30));
    const leftWipeRightX = mix(x0 - 4, cx + 2, leftHalfP);

    // Subtle soft drop shadow behind curved card (only over revealed halves)
    const cardOp = clamp(Number(cfg?.cowCardOpacity ?? 1.0), 0, 1);
    ctx.save();
    ctx.globalAlpha = cardOp;
    traceCurvedCardPath(ctx, cx, cy, cw, ch, bowY, bowX);
    ctx.clip();
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const fit = Math.max(cw / iw, ch / ih) * mix(1.08, 1.20, cardZoomIn);
    const dw = iw * fit, dh = ih * fit;
    // Slightly tighter cow framing bringing brown cow closer behind the boy's shoulder (preset-aware!)
    const cowOff = cfg?.cowOffset || [0.47, 0.43];
    const drawImgX = cx - dw * mix(cowOff[0], cowOff[1], cardZoomIn) + (1 - cardPush) * cw * 0.01;
    const drawImgY = cy - dh * 0.50;

    // Draw RIGHT HALF (right -> left wipe behind boy)
    if (rightHalfP > 0.005) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(rightWipeLeftX, 0, x1 - rightWipeLeftX + 6, h);
      ctx.clip();
      ctx.drawImage(img, drawImgX, drawImgY, dw, dh);
      ctx.restore();
    }

    // Draw LEFT HALF (left -> right wipe behind boy — Images 5, 6, 7!)
    if (leftHalfP > 0.005) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0 - 6, 0, leftWipeRightX - x0 + 10, h);
      ctx.clip();
      ctx.drawImage(img, drawImgX, drawImgY, dw, dh);
      ctx.restore();
    }
    ctx.restore();

    // Exact 1:35.10 -> 1:38.00 (10.75s -> 13.67s) procedural FEATHERED DRY-BRUSH SEPIA SWEEP
    // Measured via 10x5 fine-quadrant matte isolation on Freak Show Billionaire:
    //  - Phase 1 (10.75s -> 12.65s): Sweeps RIGHT -> LEFT from behind the boy's hair/shoulders
    //    across the upper-left sky & mid-left horizon (NO vertical/sawtooth cut over the cow!).
    //  - Phase 2 (11.45s -> 13.55s): Bleeds DOWNWARD into the lower-left plowed furrows & subtly
    //    down-right under the boy's coat shoulder toward the grass beneath the cow's chin.
    //  - Far-left strip (0..0.11w) stays warm sunlit golden-green; upper-right sky/cow stay clean!
    const sweepRL = smoother(span(sec, 10.75, 12.65));
    const sweepDown = smoother(span(sec, 11.45, 13.55));
    // Subtle secondary sweep emerging from behind the boy -> RIGHT (lower grass, cow cheek/neck & upper-right wispy puff)
    const sweepLR = smoother(span(sec, 11.25, 13.30));
    const brushFade = 1 - smooth(span(sec, 14.30, 15.10));
    if (cfg?.sweepOn !== 'Off' && !sweepLayer?.hidden && (sweepRL > 0.01 || sweepDown > 0.01 || sweepLR > 0.01) && brushFade > 0.01) {
      if (capture) {
        capture({ id: 'cow-sweep-fx', label: 'Sepia Brush Sweep', x: cx - cw * 0.14, y: cy - ch * 0.08, width: cw * 0.56, height: ch * 0.72, visible: true });
      }
      const y0 = cy - ch * 0.5;
      const sw = 512;
      const sh = Math.max(128, Math.round(sw * ch / Math.max(1, cw)));
      if (!scratchSweep) scratchSweep = document.createElement('canvas');
      if (!scratchSweepMask) scratchSweepMask = document.createElement('canvas');
      if (scratchSweep.width !== sw || scratchSweep.height !== sh) {
        scratchSweep.width = sw;
        scratchSweep.height = sh;
      }
      if (scratchSweepMask.width !== sw || scratchSweepMask.height !== sh) {
        scratchSweepMask.width = sw;
        scratchSweepMask.height = sh;
      }

      const sx = u => u * sw;
      const sy = v => v * sh;

      // 1) Draw darkened sepia cow-field into offscreen scratchSweep (card-local coords)
      const sctx = scratchSweep.getContext('2d');
      sctx.save();
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.globalCompositeOperation = 'source-over';
      sctx.clearRect(0, 0, sw, sh);
      if (typeof sctx.filter === 'string') {
        sctx.filter = 'sepia(0.84) contrast(1.36) brightness(0.56) saturate(0.32)';
      }
      sctx.drawImage(
        img,
        (drawImgX - x0) / cw * sw,
        (drawImgY - y0) / ch * sh,
        dw / cw * sw,
        dh / ch * sh
      );
      sctx.filter = 'none';
      // Rich customizable dark umber multiply shadow so the arriving sweep clearly darkens the layer
      sctx.globalCompositeOperation = 'source-atop';
      const swHex = cfg?.sweepColor || '#181008';
      const swRgb = /^#([0-9a-f]{6})$/i.test(swHex)
        ? `${parseInt(swHex.slice(1,3),16)}, ${parseInt(swHex.slice(3,5),16)}, ${parseInt(swHex.slice(5,7),16)}`
        : '18, 11, 4';
      sctx.fillStyle = `rgba(${swRgb}, ${(0.46 * Math.max(sweepRL, sweepDown)).toFixed(3)})`;
      sctx.fillRect(0, 0, sw, sh);
      sctx.restore();

      // 2) Build organic feathered directional alpha mask on scratchSweepMask
      const mctx = scratchSweepMask.getContext('2d');
      mctx.save();
      mctx.setTransform(1, 0, 0, 1, 0, 0);
      mctx.globalCompositeOperation = 'source-over';
      mctx.clearRect(0, 0, sw, sh);
      if (typeof mctx.filter === 'string') mctx.filter = 'blur(11px)';
      mctx.fillStyle = '#ffffff';

      // Helper for soft feathered elliptical dry-brush dab in card-normalized (u, v) coords
      const dab = (u, v, ru, rv, rot, alpha) => {
        mctx.save();
        mctx.globalAlpha = clamp(alpha);
        mctx.translate(sx(u), sy(v));
        mctx.rotate(rot || 0);
        mctx.beginPath();
        mctx.ellipse(0, 0, Math.max(2, ru * sw), Math.max(2, rv * sh), 0, 0, Math.PI * 2);
        mctx.fill();
        mctx.restore();
      };

      // Phase 1: Right -> Left organic dry-brush plume behind boy's hair & upper-left sky
      // (Follows user's red contour: deep plume high behind hair, inward cleft at v~0.33, wider sweep on left horizon/furrows)
      const tipSkyL = mix(0.50, 0.19, sweepRL);
      const tipMidL = mix(0.50, 0.25, sweepRL);
      const tipFieldL = mix(0.50, 0.135, sweepRL);

      // Core behind boy's left hair & torso (origin!)
      dab(0.45, 0.26, 0.12 * sweepRL + 0.02, 0.24, -0.22, 0.96 * sweepRL);
      dab(0.42, 0.56, 0.14 * sweepRL + 0.02, 0.28, -0.10, 0.95 * sweepRL);

      // Upper-left feathered cloud/wing sweep (right -> left across sky behind boy's hair)
      dab(mix(0.44, 0.31, sweepRL), 0.17, 0.15 * sweepRL + 0.02, 0.14, -0.34, 0.92 * sweepRL);
      dab(tipSkyL + 0.06, 0.15, 0.10 * sweepRL + 0.01, 0.09, -0.46, 0.72 * sweepRL);
      dab(tipSkyL + 0.09, 0.28, 0.09 * sweepRL + 0.01, 0.08, -0.28, 0.58 * sweepRL);

      // Mid-left slight cleft softening toward golden horizon trees (keeps sunlit left gap authentic!)
      dab(tipMidL + 0.10, 0.42, 0.12 * sweepRL + 0.01, 0.10, -0.16, 0.78 * sweepRL);

      // Phase 2: Downward diagonal sweep into the left furrowed field & subtle lower-right ground shadow
      if (sweepDown > 0.01) {
        const dropV = mix(0.46, 0.94, sweepDown);
        // Left plowed furrows darken progressively RIGHT -> LEFT then TOP -> BOTTOM (leaving far-left u < 0.11 warm golden!)
        dab(mix(0.42, 0.26, sweepDown), mix(0.54, 0.70, sweepDown), 0.18 * sweepDown + 0.02, 0.24 * sweepDown + 0.04, -0.14, 0.98 * sweepDown);
        dab(tipFieldL + 0.13, mix(0.58, 0.80, sweepDown), 0.16 * sweepDown + 0.02, 0.24 * sweepDown + 0.04, -0.08, 0.95 * sweepDown);
        dab(tipFieldL + 0.09, dropV - 0.04, 0.12 * sweepDown + 0.01, 0.14 * sweepDown + 0.03, -0.06, 0.84 * sweepDown);
        dab(0.36, dropV, 0.16, 0.16 * sweepDown + 0.02, 0.05, 0.92 * sweepDown);

        // Missing BACK LEFT -> RIGHT sweep behind the boy (user's 3 right-side arrows!):
        //  1. Lower-right shadow tail peeking past the boy's coat sleeve across the grass under the cow's chin
        dab(mix(0.50, 0.74, sweepLR), mix(0.75, 0.87, sweepLR), 0.19 * sweepLR + 0.02, 0.125 * sweepLR + 0.02, 0.18, 0.96 * sweepLR);
        //  2. Mid-right diagonal shadow sweep from behind the boy's collar up-right across the cow's snout/cheek area
        dab(mix(0.50, 0.67, sweepLR), mix(0.59, 0.45, sweepLR), 0.155 * sweepLR + 0.02, 0.105 * sweepLR + 0.02, -0.44, 0.76 * sweepLR);
      }

      // Soften outer edges with an explicit feathered erase over the cow's upper backlit sky gap
      // (while preserving the subtle back L->R sweep along the cow's cheek/chin!)
      // AND keep the far-left golden crop (u = 0..0.115) sunlit!
      mctx.filter = 'none';
      mctx.globalCompositeOperation = 'destination-out';

      // Erase only upper-right backlit sky so the cow's back-right stays bright cream & NO hard cut appears
      const rErase = mctx.createLinearGradient(sx(0.56), 0, sx(0.84), 0);
      rErase.addColorStop(0.0, 'rgba(0,0,0,0)');
      rErase.addColorStop(0.62, 'rgba(0,0,0,0.44)');
      rErase.addColorStop(1.0, 'rgba(0,0,0,0.90)');
      mctx.fillStyle = rErase;
      mctx.fillRect(sx(0.56), 0, sx(0.45), sy(0.40));

      // Gentle radial punch keeping bright cream backlit halo between boy's right cheek & cow forehead clean
      const cowGap = mctx.createRadialGradient(sx(0.64), sy(0.24), sw * 0.015, sx(0.64), sy(0.24), sw * 0.145);
      cowGap.addColorStop(0.0, 'rgba(0,0,0,0.92)');
      cowGap.addColorStop(0.60, 'rgba(0,0,0,0.62)');
      cowGap.addColorStop(1.0, 'rgba(0,0,0,0)');
      mctx.fillStyle = cowGap;
      mctx.fillRect(sx(0.48), sy(0.02), sx(0.40), sy(0.40));

      // Keep far-left golden sunlit meadow strip (u = 0..0.105) softly preserved
      const lErase = mctx.createLinearGradient(sx(0.04), 0, sx(0.185), 0);
      lErase.addColorStop(0.0, 'rgba(0,0,0,1)');
      lErase.addColorStop(0.45, 'rgba(0,0,0,0.72)');
      lErase.addColorStop(1.0, 'rgba(0,0,0,0)');
      mctx.fillStyle = lErase;
      mctx.fillRect(0, 0, sx(0.20), sh);

      mctx.restore();

      // 3) Apply feathered matte to darkened sepia image
      sctx.save();
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.globalCompositeOperation = 'destination-in';
      sctx.drawImage(scratchSweepMask, 0, 0);
      sctx.restore();

      // 4) Composite cleanly behind the foreground boy inside curved card clip
      ctx.save();
      traceCurvedCardPath(ctx, cx, cy, cw, ch, bowY, bowX);
      ctx.clip();
      ctx.globalAlpha = clamp(Number(cfg?.sweepOpacity ?? 0.94), 0, 1) * brushFade;
      ctx.drawImage(scratchSweep, x0, y0, cw, ch);

      // Cohesive organic dry-brush charcoal/umber wing behind boy's upper-left hair/sky
      // (Pass 2: unified dark brush body + irregular clustered torn tips — NO uniform peacock-fan rays!)
      if (sweepRL > 0.04) {
        const wingX = cx - cw * mix(0.045, 0.118, sweepRL);
        const wingY = cy - ch * mix(0.145, 0.215, sweepRL);

        // A) Organic sculpted charcoal-umber wing silhouette (blurred enough to blend, tight enough to keep wing shape)
        ctx.save();
        if (typeof ctx.filter === 'string') ctx.filter = 'blur(5.4px)';
        ctx.fillStyle = '#241a10';
        const bodyMass = [
          [0.015,  0.005, 0.088, 0.098, -0.46, 0.78],
          [-0.036, -0.046, 0.064, 0.082, -0.78, 0.72],
          [0.048, -0.042, 0.048, 0.068, -0.18, 0.62],
          [-0.068,  0.018, 0.058, 0.050, -0.22, 0.56],
          // Separated lower-left wispy smear hovering above the horizon trees
          [-0.095,  0.140, 0.086, 0.028,  0.32, 0.46],
          [-0.148,  0.116, 0.056, 0.020,  0.38, 0.36]
        ];
        for (let b = 0; b < bodyMass.length; b++) {
          const [dxF, dyF, rxF, ryF, rot, aF] = bodyMass[b];
          ctx.save();
          ctx.globalAlpha = aF * sweepRL * brushFade;
          ctx.translate(wingX + cw * dxF * sweepRL, wingY + ch * dyF * sweepRL);
          ctx.rotate(rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, Math.max(2, cw * rxF * (0.35 + 0.65 * sweepRL)), Math.max(2, ch * ryF * (0.35 + 0.65 * sweepRL)), 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();

        // B) Clustered irregular torn dry-brush tips (Pass 3: softer melt, shorter top strokes so zero bars cross bright sky!)
        const tornTips = [
          // Main upper-left crown tuft
          [-1.98, 0.145, 0.044, -0.010, -0.036, 17],
          [-2.30, 0.195, 0.056, -0.026, -0.020, 33],
          [-2.42, 0.225, 0.040, -0.034, -0.010, 51],
          [-2.58, 0.190, 0.048, -0.042,  0.006, 67],
          // Lower-left drifting horizon streaks (gap below main wing!)
          [-2.80, 0.205, 0.030, -0.050,  0.068, 91],
          [-2.94, 0.175, 0.022, -0.064,  0.092, 119]
        ];
        ctx.save();
        if (typeof ctx.filter === 'string') ctx.filter = 'blur(3.6px)';
        for (let r = 0; r < tornTips.length; r++) {
          const [ang, lenF, thF, oxF, oyF, sd] = tornTips[r];
          const rayLen = cw * lenF * (0.30 + 0.70 * sweepRL);
          const ax = wingX + cw * oxF;
          const ay = wingY + ch * oyF;
          ctx.globalAlpha = (r < 4 ? 0.50 : 0.34) * sweepRL * brushFade;
          ctx.fillStyle = r % 2 === 0 ? '#1e150c' : '#2a1e13';
          drawRoughBrushStroke(ctx, ax, ay, ax + Math.cos(ang) * rayLen, ay + Math.sin(ang) * rayLen, ch * thF, sweepRL, sd);
        }
        ctx.restore();
      }

      // Visible BACK LEFT -> RIGHT sweep puff hugging top border above cow's horns + diagonal trailing wisps (user arrows #2 & #3!)
      if (sweepLR > 0.04) {
        const rxBase = cx + cw * mix(0.18, 0.34, sweepLR);
        const ryBase = cy - ch * mix(0.30, 0.425, sweepLR);
        ctx.save();
        if (typeof ctx.filter === 'string') ctx.filter = 'blur(8.0px)';
        ctx.fillStyle = '#312316';
        ctx.globalAlpha = 0.40 * sweepLR * brushFade;
        ctx.beginPath();
        ctx.ellipse(rxBase, ryBase, Math.max(2, cw * 0.095 * sweepLR), Math.max(2, ch * 0.046 * sweepLR), -0.30, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Airy diagonal whisper streaks trailing up-right above the cow's horn
        ctx.save();
        if (typeof ctx.filter === 'string') ctx.filter = 'blur(3.2px)';
        ctx.fillStyle = '#2c1f13';
        ctx.globalAlpha = 0.28 * sweepLR * brushFade;
        const rStart = cx + cw * 0.16;
        const rYStart = cy - ch * 0.24;
        drawRoughBrushStroke(ctx, rStart, rYStart, rStart + cw * 0.23 * sweepLR, rYStart - ch * 0.20 * sweepLR, ch * 0.026, sweepLR, 401);
        drawRoughBrushStroke(ctx, rStart + cw * 0.05, rYStart - ch * 0.02, rStart + cw * 0.21 * sweepLR, rYStart - ch * 0.16 * sweepLR, ch * 0.017, sweepLR, 427);
        ctx.restore();

        // Subtle mid-right trailing warm-umber veil sweeping behind the boy's collar toward cow's muzzle (user arrow #2!)
        ctx.save();
        if (typeof ctx.filter === 'string') ctx.filter = 'blur(8.5px)';
        ctx.fillStyle = '#2b1e12';
        ctx.globalAlpha = 0.30 * sweepLR * brushFade;
        const mX = cx + cw * mix(0.06, 0.185, sweepLR);
        const mY = cy + ch * mix(0.12, 0.02, sweepLR);
        ctx.beginPath();
        ctx.ellipse(mX, mY, Math.max(2, cw * 0.115 * sweepLR), Math.max(2, ch * 0.070 * sweepLR), -0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Subtle warm golden sunset rim accent strictly on far-left outer sunlit edge
      drawSunBloom(ctx, x0 + cw * 0.09, cy - ch * 0.04, cw * 0.22, 0.14 * Math.max(sweepRL, sweepDown) * brushFade * glow, '255, 224, 152');
      ctx.restore();
    }

    // Customizable SOLID snake border (0-24px thickness, dedicated opacity & tap-selectable 'card-border' hit-box!)
    if (cfg?.borderOn !== 'Off' && !borderLayer?.hidden && Number(cfg?.borderWidth ?? 3.8) > 0.1) {
      const lw = Math.max(0.5, Math.min(28, Number(cfg?.borderWidth ?? 3.8) * (w / 960)));
      const bCol = cfg?.borderColor || '#fffdf6';
      const bOp = clamp(Number(cfg?.borderOpacity ?? 0.94), 0, 1);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = bCol;
      ctx.globalAlpha = bOp * cardOp;
      ctx.lineWidth = lw;
      ctx.shadowColor = bCol;
      ctx.shadowBlur = lw * 1.4 * Math.min(1, glow + 0.15);

      // 1. Top edge right-to-left (ahead of cow, Image 1!)
      const topRL = smoother(span(sec, 8.18, 9.05));
      if (topRL > 0.01) strokeCurveSegment(ctx, geo.top, mix(1.0, 0.42, topRL), 1.0);
      // 2. Bottom edge from center -> right corner (Image 2!)
      const botCR = smoother(span(sec, 8.62, 9.35));
      if (botCR > 0.01) strokeCurveSegment(ctx, geo.bottom, 0.48, mix(0.48, 1.0, botCR));
      // 3. Right edge climbing UP from bottom-right -> top-right (Images 3 & 4!)
      const rightUp = smoother(span(sec, 9.00, 9.65));
      if (rightUp > 0.01) strokeCurveSegment(ctx, geo.right, mix(1.0, 0.0, rightUp), 1.0);
      // 4. Left half top & bottom rolling left -> right to meet boy (Images 5 & 6!)
      const leftTop = smoother(span(sec, 9.35, 10.22));
      const leftBot = smoother(span(sec, 9.42, 10.28));
      if (leftTop > 0.01) strokeCurveSegment(ctx, geo.top, 0.0, mix(0.0, 0.50, leftTop));
      if (leftBot > 0.01) strokeCurveSegment(ctx, geo.bottom, 0.0, mix(0.0, 0.52, leftBot));
      // 5. Left edge climbing UP from bottom-left -> top-left (Image 7!)
      const leftUp = smoother(span(sec, 9.58, 10.35));
      if (leftUp > 0.01) strokeCurveSegment(ctx, geo.left, 0.0, mix(0.0, 1.0, leftUp));

      ctx.restore();
      if (capture) {
        capture({ id: 'card-border', name: 'Card Frame Border', label: 'Card Frame Border', x: cx, y: cy - ch * 0.46, width: cw * 0.96, height: Math.max(24, lw * 2.4), visible: true });
      }
    }

    if (capture) {
      capture({
        id: 'cow-field-card',
        label: 'Cow Field Card',
        x: cx,
        y: cy,
        width: cw,
        height: ch,
        visible: true,
        image: img
      });
    }
  }

  // Procedural hand-painted rough-brushed diagonal red "X" behind the boy (matches REF 1:38.67 -> 1:41.33!)
  function drawRoughBrushStroke(ctx, x0, y0, x1, y1, thickness, prog, seed) {
    const p = clamp(prog);
    if (p <= 0.01) return;
    const steps = 28;
    const maxI = Math.max(2, Math.floor(steps * p));
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len, ny = dx / len;
    const rnd = s => {
      const v = Math.sin(s * 127.1 + 311.7) * 43758.5453;
      return (v - Math.floor(v)) - 0.5;
    };
    const topPts = [], botPts = [];
    for (let i = 0; i <= maxI; i++) {
      const f = i / steps;
      const taper = 0.86 + 0.22 * Math.sin(f * Math.PI);
      const halfW = thickness * 0.5 * taper;
      const bx = x0 + dx * f;
      const by = y0 + dy * f;
      const jT = rnd(seed + i * 1.7) * thickness * 0.22;
      const jB = rnd(seed + 41 + i * 2.3) * thickness * 0.22;
      topPts.push([bx + nx * (halfW + jT), by + ny * (halfW + jT)]);
      botPts.push([bx - nx * (halfW + jB), by - ny * (halfW + jB)]);
    }
    ctx.beginPath();
    ctx.moveTo(topPts[0][0], topPts[0][1]);
    for (let i = 1; i < topPts.length; i++) ctx.lineTo(topPts[i][0], topPts[i][1]);
    for (let i = botPts.length - 1; i >= 0; i--) ctx.lineTo(botPts[i][0], botPts[i][1]);
    ctx.closePath();
    ctx.fill();
  }

  function drawProceduralRedX(ctx, w, h, sec, color, capture, layerObj, cfg) {
    if (sec < 14.15 || layerObj?.hidden) return;
    const p1 = smoother(span(sec, 14.18, 14.68));
    const p2 = smoother(span(sec, 14.42, 14.95));
    const fadeOut = 1 - smooth(span(sec, 17.15, 17.40));
    if (fadeOut <= 0.01) return;
    const ldx = Number(layerObj?.x || 0) * w;
    const ldy = Number(layerObj?.y || 0) * h;
    const lsc = Number(layerObj?.scale ?? 1);
    const pull = smoother(span(sec, 14.20, 17.00));
    const cx = w * 0.50 + ldx;
    const cy = h * 0.47 + ldy;
    const spanW = w * 0.36 * mix(1.06, 0.90, pull) * lsc;
    const spanH = h * 0.39 * mix(1.06, 0.90, pull) * lsc;
    const thick = h * 0.140 * mix(1.04, 0.92, pull) * lsc * Number(cfg?.redXWidth ?? 1.0);

    ctx.save();
    ctx.globalAlpha = clamp(Number(cfg?.redXOpacity ?? 0.96), 0, 1) * fadeOut;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
    ctx.shadowBlur = 16;
    ctx.fillStyle = color || '#dc3b3b';
    drawRoughBrushStroke(ctx, cx - spanW, cy - spanH, cx + spanW, cy + spanH, thick, p1, 11);
    drawRoughBrushStroke(ctx, cx + spanW, cy - spanH, cx - spanW, cy + spanH, thick, p2, 73);
    ctx.restore();

    if (capture) {
      capture({ id: 'red-x-accent', label: 'Red X Accent', x: cx, y: cy, width: spanW * 2.1, height: spanH * 2.1, visible: true });
    }
  }

  // Scene B — exact CV-measured whip-pan settle (-6.7% -> +0.9%) + zoom-in + curved cow-field card + painted red X + foreground strobe!
  function drawSceneB(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam, opts = {}) {
    const pushP = easeOut(span(sec, 6.34, 8.40));
    const lateZoomIn = smoother(span(sec, 10.00, 13.60));
    const latePullOut = smoother(span(sec, 13.90, 16.50));
    const panSettle = evalPchip(BOY_T, BOY_DX, sec);
    const bScale = evalPchip(BOY_T, BOY_SCALE, sec) * mix(1.00, 1.62, lateZoomIn) * mix(1.00, 0.62, latePullOut);
    const capture = opts.capture || null;
    const layers = opts.layers || {};
    const lt = id => {
      const l = layers[id] || {};
      return { dx: Number(l.x || 0) * w, dy: Number(l.y || 0) * h, sc: Number(l.scale ?? 1), hidden: !!l.hidden };
    };
    const boyRevealP = opts.boyRevealP ?? 1.0;
    const boyBlur = opts.boyBlur ?? 0;

    // v15/v49: Cool olive-grey overcast stormy sky matching REF 1:31.70 with gentle continuous wind drift!
    const hSkyL = lt('horizon-sky');
    const skyDrift = (sec - 6.34) * w * 0.006;
    if (!hSkyL.hidden) {
      ctx.save();
      if (typeof ctx.filter === 'string') ctx.filter = 'brightness(0.90) contrast(1.04) saturate(0.62)';
      drawCover(ctx, tintImage(imgs.horizonSky, cfg.skyTint), w, h, {
        scale: (1.09 + pushP * 0.06) * hSkyL.sc,
        x: (panSettle * 0.3 - pushP * 0.014 * pDepth) * w - skyDrift + hSkyL.dx,
        y: -h * 0.04 + hSkyL.dy
      });
      ctx.restore();
      if (capture) {
        capture({ id: 'horizon-sky', name: 'Horizon Sky', label: 'Horizon Sky', x: w * 0.5 + hSkyL.dx, y: h * 0.24 + hSkyL.dy, width: w, height: h * 0.48, visible: true, image: imgs.horizonSky });
      }
    }
    // Soft overcast ceiling gradient across upper sky (leaves central cloud break glowing softly)
    const stormTop = ctx.createLinearGradient(0, 0, 0, h * 0.38);
    stormTop.addColorStop(0, 'rgba(30, 34, 34, 0.42)');
    stormTop.addColorStop(0.55, 'rgba(34, 36, 34, 0.18)');
    stormTop.addColorStop(1, 'rgba(30, 34, 34, 0)');
    ctx.fillStyle = stormTop;
    ctx.fillRect(0, 0, w, h * 0.38);
    // Single restrained warm horizon break low behind the boy's shoulders
    drawSunBloom(ctx, w * 0.48, h * 0.46, w * 0.46, 0.24 * glow, '248, 232, 186');

    // Preset-safe atmospheric cumulus drift: softly blurred (no hard PNG cutout edges!) + continuous horizontal motion!
    const skyBL = lt('sky-clouds');
    if (ready(imgs.cloudHorizon) && !skyBL.hidden && cfg.cloudOpacity > 0.005) {
      const cDrift = (sec - 6.34) * w * 0.018;
      ctx.save();
      ctx.globalAlpha = clamp(cfg.cloudOpacity, 0, 1);
      if (typeof ctx.filter === 'string') ctx.filter = 'blur(11px) brightness(0.92) saturate(0.45)';
      drawCover(ctx, imgs.cloudHorizon, w, h, {
        scale: (1.26 + pushP * 0.08 + Math.sin(sec * 0.25) * 0.015) * skyBL.sc,
        x: (w * 0.04 + panSettle * 0.5 * w - pushP * w * 0.030 * pDepth) - cDrift + skyBL.dx,
        y: -h * 0.14 + Math.sin(sec * 0.20) * h * 0.008 + skyBL.dy
      });
      if (typeof ctx.filter === 'string') ctx.filter = 'none';
      ctx.restore();
      if (capture) {
        capture({ id: 'sky-clouds', label: 'Sky & Clouds', x: w * 0.5 + skyBL.dx, y: h * 0.28 + skyBL.dy, width: w, height: h * 0.56, visible: true, image: imgs.cloudHorizon });
      }
    }

    if (ready(imgs.farmhouse)) {
      ctx.save();
      const canBlur = typeof ctx.filter === 'string';
      if (canBlur) ctx.filter = 'blur(7px) brightness(0.86) saturate(0.68)';
      drawCover(ctx, imgs.farmhouse, w, h, {
        scale: 1.28 + pushP * 0.06,
        x: (w * 0.08 + panSettle * 0.7 * w - pushP * w * 0.02 * pDepth),
        y: h * 0.06,
        ay: 0.72
      });
      if (canBlur) ctx.filter = 'none';
      ctx.restore();

      const mist = ctx.createLinearGradient(0, h * 0.2, 0, h * 0.78);
      mist.addColorStop(0, 'rgba(255, 240, 198, 0.16)');
      mist.addColorStop(0.6, 'rgba(248, 224, 152, 0.14)');
      mist.addColorStop(1, 'rgba(42, 46, 20, 0.18)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, w, h);
    }

    // Overhanging bokeh-blurred oak side branches framing the boy in the garden (matches REF 1:31.50 / Image 3!)
    // Reuses imgs.oakTree (100% preset/image-swap safe!) & parts naturally outward as camera pushes in.
    if (cfg.branchesOn !== 'Off' && ready(imgs.oakTree) && sec >= 6.45 && sec <= 10.65) {
      const iw = imgs.oakTree.naturalWidth;
      const ih = imgs.oakTree.naturalHeight;
      const brIn = smooth(span(sec, 6.45, 7.05));
      const brOut = 1 - smooth(span(sec, 8.80, 10.50));
      const brAlpha = clamp(Number(cfg.branchOpacity ?? 0.90), 0, 1) * brIn * brOut;
      if (brAlpha > 0.01) {
        const brPart = smoother(span(sec, 6.60, 10.40));
        const brW = w * mix(0.33, 0.37, brPart);
        const brH = w * mix(0.29, 0.33, brPart);
        const leftRightX = mix(0.30, -0.02, brPart) * w + panSettle * w * 0.45 * pDepth;
        const rightLeftX = mix(0.79, 1.06, brPart) * w + panSettle * w * 0.45 * pDepth;
        const brTopY = -brH * mix(0.06, 0.26, brPart);
        const canFilter = typeof ctx.filter === 'string';

        ctx.save();
        ctx.globalAlpha = brAlpha;
        if (canFilter) ctx.filter = `blur(${Number(cfg.branchBlur ?? 6.5).toFixed(1)}px) brightness(0.84) contrast(1.06)`;
        // Flip each outer branch crop horizontally so feathery leaf tips reach inward framing the boy!
        const brSrcB = tintImage(imgs.oakTree, cfg.branchTint);
        ctx.save();
        ctx.translate(leftRightX, brTopY);
        ctx.scale(-1, 1);
        ctx.drawImage(brSrcB, 0, ih * 0.14, iw * 0.34, ih * 0.46, 0, 0, brW, brH);
        ctx.restore();
        ctx.save();
        ctx.translate(rightLeftX, brTopY - h * 0.02);
        ctx.scale(-1, 1);
        ctx.drawImage(brSrcB, iw * 0.66, ih * 0.14, iw * 0.34, ih * 0.46, -brW, 0, brW, brH);
        ctx.restore();
        if (canFilter) ctx.filter = 'none';
        ctx.restore();
        if (capture) {
          capture({ id: 'oak-branch-left-b', label: 'Garden Left Branch', x: leftRightX - brW * 0.35, y: brH * 0.22, width: brW * 0.65, height: brH * 0.55, visible: true, image: imgs.oakTree });
          capture({ id: 'oak-branch-right-b', label: 'Garden Right Branch', x: rightLeftX + brW * 0.35, y: brH * 0.22, width: brW * 0.65, height: brH * 0.55, visible: true, image: imgs.oakTree });
        }
      }
    }

    // Procedural curved cow-field card sweeps right->left BEHIND the sharp foreground boy (1:32.5 -> 1:41.3!)
    if (cfg.cowCardOn !== 'Off') {
      drawCurvedCowCard(ctx, w, h, sec, tintImage(imgs.cowField, cfg.cowTint), capture, layers['cow-field-card'], glow, cfg, layers['cow-sweep-fx'], layers['card-border']);
    }

    // Procedural hand-painted red "X" slashes across BEHIND the boy (1:38.5 -> 1:41.3!)
    if (cfg.redXOn !== 'Off') {
      drawProceduralRedX(ctx, w, h, sec, cfg.redXColor, capture, layers['red-x-accent'], cfg);
    }

    const boyL = lt('boy-portrait');
    if (ready(imgs.boy) && !boyL.hidden && boyRevealP > 0.01) {
      const iw = imgs.boy.naturalWidth;
      const ih = imgs.boy.naturalHeight;
      const bh = h * 1.12 * bScale * boyL.sc;
      const bw = bh * (iw / ih);
      const bx = w * 0.495 - bw * 0.5 + panSettle * w * 0.55 * pDepth + boyL.dx;
      const by = h * (mix(0.135, 0.115, pushP) - 0.085 * lateZoomIn + 0.065 * latePullOut) + boyL.dy;

      drawSunBloom(ctx, bx + bw * 0.5, by + bh * 0.22, bw * 0.65, 0.26 * glow * boyRevealP, '255, 232, 165');

      ctx.save();
      ctx.globalAlpha = boyRevealP * cfg.boyOpacity;
      if (typeof ctx.filter === 'string' && boyBlur > 0.2) ctx.filter = `blur(${boyBlur.toFixed(1)}px)`;
      ctx.shadowColor = 'rgba(255, 230, 168, 0.22)';
      ctx.shadowBlur = 12 * glow;
      ctx.drawImage(imgs.boy, bx, by, bw, bh);
      ctx.restore();
      if (capture) {
        capture({ id: 'boy-portrait', label: 'Young Boy Portrait', x: bx + bw * 0.5, y: Math.min(h * 0.54, by + bh * 0.42), width: Math.min(w, bw * 0.72), height: Math.min(h, bh * 0.78), visible: true, image: imgs.boy });
      }
    }

    const wfL = lt('wildflowers');
    if (ready(imgs.wildflowers) && !wfL.hidden) {
      // Measured 1:41.15 -> 1:41.84 (16.82s -> 17.51s) TRUE BACK-TO-FRONT LAYER ORDER:
      //  1) Solid-cored dark occlusion wall rises BEHIND wildflowers (100% blocks card bottom border, Red X & legs — ZERO glitch gap!)
      //  2) Heavily blurred golden-yellow wildflowers (2.2 -> 19px) float CLEANLY IN FRONT against the dark wall!
      const wfOccl = smoother(span(sec, 16.52, 17.48));
      const sway = Math.sin(sec * 1.6) * w * 0.008;
      const flScale = mix(1.06, 1.18, pushP) * mix(1.0, 2.15, wfOccl) * wfL.sc;
      const fw = w * flScale;
      const fh = fw * (imgs.wildflowers.naturalHeight / imgs.wildflowers.naturalWidth);
      const fx = (w - fw) * 0.5 + sway + panSettle * w * 1.0 * pDepth + wfL.dx;
      const normalFy = h - fh * mix(0.72, 0.82, pushP);
      const fy = mix(normalFy, -h * 0.14, wfOccl) + wfL.dy;

      // 1) Draw solid-cored billowing dark occlusion wall FIRST (blocks white card border & Red X completely!)
      if (wfOccl > 0.02) {
        const cloudTopY = mix(h * 1.18, h * 0.24, wfOccl);
        const crestAlpha = Math.min(1, wfOccl * 2.2);

        ctx.save();
        if (typeof ctx.filter === 'string') ctx.filter = 'blur(24px)';
        ctx.fillStyle = '#0d0d09';
        ctx.globalAlpha = crestAlpha;
        const tufts = [
          [0.04,  0.02, 0.32, 0.24],
          [0.24, -0.02, 0.32, 0.24],
          [0.44, -0.01, 0.34, 0.25],
          [0.62,  0.01, 0.32, 0.24],
          [0.80, -0.02, 0.32, 0.24],
          [0.96,  0.02, 0.30, 0.24]
        ];
        for (let i = 0; i < tufts.length; i++) {
          const [u, dyF, ru, rv] = tufts[i];
          ctx.beginPath();
          ctx.ellipse(w * u, cloudTopY + h * dyF + h * 0.16, w * ru, h * rv, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Tight feathered lip -> 100% SOLID opaque #0d0c09 core (eliminates translucent card-border gap!)
        const og = ctx.createLinearGradient(0, cloudTopY - h * 0.06, 0, cloudTopY + h * 0.38);
        og.addColorStop(0.00, 'rgba(13, 13, 9, 0.00)');
        og.addColorStop(0.30, `rgba(13, 13, 9, ${(0.62 * crestAlpha).toFixed(3)})`);
        og.addColorStop(0.60, `rgba(13, 13, 9, ${(0.98 * crestAlpha).toFixed(3)})`);
        og.addColorStop(1.00, 'rgba(13, 12, 9, 1.00)');
        ctx.fillStyle = og;
        ctx.fillRect(0, Math.max(-h * 0.4, cloudTopY - h * 0.08), w, h * 0.52);

        // Guaranteed 100% solid blackout block beneath the feathered lip (no bleed-through anywhere!)
        ctx.fillStyle = '#0d0c09';
        ctx.fillRect(0, cloudTopY + h * 0.36, w, h * 2.0);
      }

      // 2) Draw heavily blurred golden-green foreground wildflowers ON TOP of the dark bank (matches REF 1:41.35 -> 1:41.70!)
      ctx.save();
      const canBlur = typeof ctx.filter === 'string';
      if (canBlur) ctx.filter = `blur(${mix(2.2, Number(cfg.flowersBlur ?? 19.5), wfOccl).toFixed(1)}px) brightness(${mix(1.0, 0.52, wfOccl).toFixed(2)})`;
      // Smoothly melt wildflowers into dark forest floor once fully elevated
      ctx.globalAlpha = (1 - smoother(span(sec, 17.28, 17.62)) * 0.58) * cfg.flowersOpacity;
      ctx.drawImage(tintImage(imgs.wildflowers, cfg.flowersTint), fx, fy, fw, fh);
      if (canBlur) ctx.filter = 'none';
      ctx.restore();

      if (capture) {
        capture({ id: 'wildflowers', label: 'Wildflowers Foreground', x: w * 0.5 + wfL.dx, y: h * 0.84 + wfL.dy, width: w, height: h * 0.30, visible: true, image: imgs.wildflowers });
      }
    }

    drawDustMotes(ctx, w, h, sec, 0.65, 73);

    // Exact 30fps measured TRIPLE HARD-CUT SQUARE-WAVE crimson strobe APPLIED OVER THE ENTIRE SCENE (including foreground boy!)
    if (cfg.redXOn !== 'Off') {
      const flash = (sec >= 15.71 && sec <= 15.80) ? 1.0
        : (sec >= 15.88 && sec <= 15.97) ? 0.90
        : (sec >= 16.04 && sec <= 16.11) ? 0.98 : 0.0;
      if (flash > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = `rgba(245, 36, 12, ${(0.40 * flash).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
        ctx.save();
        ctx.fillStyle = `rgba(220, 28, 12, ${(0.18 * flash).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    }
  }

  // Measured Scene C (16.67s -> 22.00s / REF 1:41.00 -> 1:46.33):
  // 1. Continuous accelerating downward camera pan (dy<0 measured via Farneback flow!) carrying
  //    Scene B UP off top -> deep forest-floor shadow -> attic room rising continuously (dyT -9.9 -> -3.2)
  // 2. Sleeping boy bed rises at ~2.5x parallax speed (dyB -13.2 vs attic -4.4) + red eye-bar brush
  // 3. EXACT ORB-measured background pullback (1.00 -> 0.79, shifting +63px right / +26px down) + rack-focus bokeh
  // 4. EXACT PCHIP reverse 3D tilted pullback on standing boy (head BIGGER via drawTiltedPlane tiltRatio +0.095 -> 0.0!)
  const BOY_PB_T = [19.95, 20.17, 20.27, 20.37, 20.47, 20.57, 20.67, 20.77, 20.92, 21.07, 21.22, 21.37, 21.52, 21.67, 21.87, 22.00];
  const BOY_PB_X = [-0.44, -0.16, -0.04,  0.05,  0.14,  0.20,  0.23,  0.29,  0.39,  0.415, 0.435, 0.452, 0.468, 0.480, 0.496, 0.500];
  const BOY_PB_Y = [ 0.36,  0.38,  0.40,  0.42,  0.44,  0.45,  0.45,  0.45,  0.445, 0.440, 0.438, 0.436, 0.436, 0.438, 0.442, 0.445];
  const BOY_PB_H = [ 5.20,  4.85,  4.55,  4.30,  4.05,  3.88,  3.72,  3.52,  3.22,  3.04,  2.88,  2.76,  2.66,  2.56,  2.46,  2.40];
  const BOY_TILT = [0.095, 0.088, 0.082, 0.072, 0.060, 0.048, 0.036, 0.028, 0.018, 0.012, 0.008, 0.004, 0.002, 0.000, 0.000, 0.000];
  const BOY_BLUR = [ 15.0,  12.0,   9.5,   6.0,   3.0,   1.2,   0.4,   0.0,   0.0,   0.0,   0.0,   0.0,   0.0,   0.0,   0.0,   0.0];

  const BG_PB_T  = [19.87, 20.17, 20.47, 20.67, 20.87, 21.17, 21.57, 22.00];
  const BG_PB_SC = [1.000, 0.948, 0.855, 0.798, 0.790, 0.775, 0.760, 0.750];
  const BG_PB_TX = [0.000, 0.014, 0.036, 0.049, 0.058, 0.065, 0.072, 0.075];
  const BG_PB_TY = [0.000, 0.007, 0.026, 0.036, 0.040, 0.044, 0.046, 0.048];

  function drawSceneC(ctx, w, h, sec, cfg, imgs, glow, layerOpts) {
    const capture = layerOpts?.capture || null;
    const layers = layerOpts?.layers || {};
    const lt = id => {
      const o = layers[id] || {};
      return { dx: Number(o.x || 0) * w, dy: Number(o.y || 0) * h, sc: Number(o.scale ?? 1), hidden: !!o.hidden };
    };

    // Deep warm-black forest-floor backdrop behind the continuous vertical rig (#10100d matches REF 1:42.00!)
    ctx.fillStyle = '#10100d';
    ctx.fillRect(0, 0, w, h);

    // Measured ORB background pullback & rack-focus blur (19.87s -> 22.00s)
    const bgPullScale = evalPchip(BG_PB_T, BG_PB_SC, sec);
    const bgPullTx = evalPchip(BG_PB_T, BG_PB_TX, sec) * w;
    const bgPullTy = evalPchip(BG_PB_T, BG_PB_TY, sec) * h;
    const bgRackBlur = mix(0.0, 9.5, smoother(span(sec, 20.12, 20.95)));

    // Measured continuous vertical camera scroll (attic glides gently upward while a billowing dark cloud veil
    // lifts organically off top — NEVER exposing the raw rectangular top border of attic-room.webp!)
    const atticScrollP = smoother(span(sec, 17.52, 18.65));
    const roomDrift = smoother(span(sec, 18.65, 22.00));
    const atticShiftY = h * mix(0.34, 0.0, atticScrollP);

    ctx.save();
    if (typeof ctx.filter === 'string' && bgRackBlur > 0.25) {
      ctx.filter = `blur(${bgRackBlur.toFixed(1)}px)`;
    }
    if (bgPullScale !== 1.0 || bgPullTx !== 0 || bgPullTy !== 0) {
      ctx.translate(w * 0.5 + bgPullTx, h * 0.5 + bgPullTy);
      ctx.scale(bgPullScale, bgPullScale);
      ctx.translate(-w * 0.5, -h * 0.5);
    }

    // 1. Attic room gliding continuously upward (overscan + billowing fog veil hide top border completely!)
    const roomL = lt('attic-room');
    if (ready(imgs.atticRoom) && !roomL.hidden && atticScrollP > 0.001) {
      ctx.save();
      const roomScale = mix(1.42, 1.32, atticScrollP) * mix(1.0, 1.04, roomDrift) * roomL.sc;
      const roomY = atticShiftY + h * mix(0.05, -0.02, atticScrollP) + roomL.dy;
      drawCover(ctx, imgs.atticRoom, w, h, { scale: roomScale, x: roomL.dx, y: roomY });
      ctx.restore();
      if (capture) {
        capture({ id: 'attic-room', label: 'Attic Room Background', x: w * 0.5 + roomL.dx, y: h * 0.5 + roomL.dy, width: w, height: h, visible: true, image: imgs.atticRoom });
      }
    }

    // Subtle warm golden light leak through upper-left attic slats riding the continuous rig
    if (atticScrollP > 0.04) {
      drawSunBloom(ctx, w * 0.31, h * 0.14 + atticShiftY, w * 0.32, 0.18 * atticScrollP * glow, '255, 202, 112');
    }

    // Organic feathered dark cloud/mist veil lifting smoothly off the attic (ZERO hard straight seam — matches REF Image 4!)
    const veilClearP = smoother(span(sec, 17.60, 18.78));
    if (cfg.atticVeilOn !== 'Off' && veilClearP < 0.995) {
      // Wide feathered vertical gradient sweeping from opaque dark above -> soft mist seepage across 52% height!
      const veilBotY = h * mix(1.38, -0.10, veilClearP);
      const featherH = h * 0.56;
      const vHex = cfg.atticVeilColor || '#10100d';
      const vRgb = /^#([0-9a-f]{6})$/i.test(vHex)
        ? `${parseInt(vHex.slice(1,3),16)}, ${parseInt(vHex.slice(3,5),16)}, ${parseInt(vHex.slice(5,7),16)}`
        : '16, 16, 13';
      const vgCurtain = ctx.createLinearGradient(0, veilBotY - featherH, 0, veilBotY);
      vgCurtain.addColorStop(0.00, `rgba(${vRgb}, 1.00)`);
      vgCurtain.addColorStop(0.32, `rgba(${vRgb}, 0.94)`);
      vgCurtain.addColorStop(0.58, `rgba(${vRgb}, 0.72)`);
      vgCurtain.addColorStop(0.80, `rgba(${vRgb}, 0.34)`);
      vgCurtain.addColorStop(1.00, `rgba(${vRgb}, 0.00)`);
      ctx.fillStyle = vgCurtain;
      ctx.fillRect(-w * 0.1, -h * 0.2, w * 1.2, Math.max(0, veilBotY + h * 0.2));

      // Heavily blurred billowing cloud lobes hugging the lifting mist boundary so the reveal looks smoky, NOT flat!
      const lobeAlpha = clamp((1 - veilClearP) * 1.45, 0, 1);
      ctx.save();
      if (typeof ctx.filter === 'string') ctx.filter = 'blur(30px)';
      ctx.fillStyle = vHex;
      const lobes = [
        [0.06, -0.18, 0.28, 0.16],
        [0.28, -0.12, 0.26, 0.15],
        [0.52, -0.20, 0.30, 0.17],
        [0.76, -0.13, 0.27, 0.15],
        [0.96, -0.18, 0.25, 0.16]
      ];
      for (let i = 0; i < lobes.length; i++) {
        const [u, dyF, ru, rv] = lobes[i];
        const wave = Math.sin(veilClearP * 4.2 + i * 1.3) * h * 0.03;
        ctx.globalAlpha = 0.88 * lobeAlpha;
        ctx.beginPath();
        ctx.ellipse(w * u, veilBotY + h * dyF + wave, w * ru, h * rv, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      if (capture) {
        capture({ id: 'attic-veil', name: 'Attic Cloud Veil', label: 'Attic Cloud Veil', x: w * 0.5, y: Math.max(h * 0.15, veilBotY - featherH * 0.35), width: w, height: h * 0.38, visible: true });
      }
    }

    // 2. Sleeping boy bed (WITH blanket) rising at ~2.5x parallax speed (measured dyB -13.2 vs attic -4.4!)
    const bedRise = easeOut(span(sec, 18.18, 18.96));
    const bedDrift = smoother(span(sec, 18.96, 22.00));
    const bedL = lt('sleeping-boy-bed');
    if (ready(imgs.sleepingBoy) && !bedL.hidden && bedRise > 0.005) {
      const iw = imgs.sleepingBoy.naturalWidth;
      const ih = imgs.sleepingBoy.naturalHeight;
      const [ancX, ancY, headU, headV, bwMult] = cfg.bedAnchor || [0.612, 0.562, 0.675, 0.235, 1.48];
      const bedZoom = mix(1.00, 1.04, bedDrift) * bedL.sc;
      const bw = w * bwMult * bedZoom;
      const bh = bw * (ih / iw);
      const anchorX = w * ancX + bedL.dx;
      const anchorY = h * (mix(1.38, ancY, bedRise) - 0.014 * bedDrift) + bedL.dy;
      const bx = anchorX - bw * headU;
      const by = anchorY - bh * headV;

      ctx.save();
      ctx.drawImage(imgs.sleepingBoy, bx, by, bw, bh);
      ctx.restore();

      if (capture) {
        capture({ id: 'sleeping-boy-bed', label: 'Sleeping Boy Bed', x: anchorX, y: anchorY + bh * 0.12, width: Math.min(w, bw * 0.56), height: Math.min(h, bh * 0.58), visible: true, image: imgs.sleepingBoy });
      }

      // 3. Procedural red eye-bar brush (EXACT same drawRoughBrushStroke material & color as Red X!)
      const eyeL = lt('red-eye-bar');
      if (cfg.redEyeBarOn !== 'Off' && !eyeL.hidden) {
        const eyeP = smoother(span(sec, 18.56, 19.04));
        if (eyeP > 0.01) {
          const [eu0, ev0, eu1, ev1, eThick] = cfg.eyeBar || [0.638, 0.188, 0.720, 0.266, 0.040];
          const ex0 = bx + bw * eu0 + eyeL.dx;
          const ey0 = by + bh * ev0 + eyeL.dy;
          const ex1 = bx + bw * eu1 + eyeL.dx;
          const ey1 = by + bh * ev1 + eyeL.dy;
          const thick = bh * eThick * eyeL.sc * Number(cfg.eyeBarWidth ?? 1.0);
          ctx.save();
          ctx.globalAlpha = clamp(Number(cfg.eyeBarOpacity ?? 0.96), 0, 1);
          ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
          ctx.shadowBlur = 10;
          ctx.fillStyle = cfg.eyeBarColor || cfg.redXColor || '#dc3b3b';
          drawRoughBrushStroke(ctx, ex0, ey0, ex1, ey1, thick, eyeP, 509);
          ctx.restore();
          if (capture) {
            capture({ id: 'red-eye-bar', label: 'Red Eye Bar', x: (ex0 + ex1) * 0.5, y: (ey0 + ey1) * 0.5, width: Math.hypot(ex1 - ex0, ey1 - ey0) * 1.15, height: thick * 1.9, visible: true });
          }
        }
      }
    }

    // Soft moody vignette unifying the dark attic
    const vg = ctx.createRadialGradient(w * 0.56, h * 0.46, w * 0.22, w * 0.52, h * 0.50, w * 0.85);
    vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vg.addColorStop(1, 'rgba(6, 5, 4, 0.56)');
    ctx.fillStyle = vg;
    ctx.fillRect(-w * 0.2, -h * 0.2, w * 1.4, h * 1.4);

    ctx.restore();

    // 4. Staggered wealth stacks rising behind the boy (gold coins for Barnum / broad steel ingot pyramids for Carnegie!)
    const coinsL = lt('gold-coins');
    if (cfg.coinsOn !== 'Off' && ready(imgs.coinStack) && !coinsL.hidden && sec >= 21.75) {
      const iw = imgs.coinStack.naturalWidth;
      const ih = imgs.coinStack.naturalHeight;
      const isIngots = cfg.stackMode === 'ingots';
      // Draw back -> front: [cxFrac, peakTopFrac, wFrac, blurPx, brightness, startSec, durSec]
      const stacks = isIngots
        ? [
            [0.24, 0.44, 0.50, 2.8, 0.76, 22.24, 0.92], // back left pyramid
            [0.77, 0.45, 0.50, 2.8, 0.76, 22.30, 0.92], // back right pyramid
            [0.06, 0.50, 0.52, 1.8, 0.88, 22.02, 0.95], // mid far left
            [0.94, 0.51, 0.52, 1.8, 0.88, 22.08, 0.95], // mid far right
            [0.20, 0.55, 0.56, 0.7, 1.06, 21.84, 0.96], // front hero left
            [0.80, 0.56, 0.56, 0.7, 1.06, 21.92, 0.96]  // front hero right
          ]
        : [
            [0.37, 0.45, 0.17, 3.4, 0.80, 22.28, 0.90], // back inner L
            [0.64, 0.46, 0.18, 3.4, 0.80, 22.34, 0.90], // back inner R
            [0.13, 0.40, 0.22, 2.0, 0.88, 22.00, 0.95], // mid outer L
            [0.27, 0.28, 0.24, 1.3, 0.98, 22.12, 0.98], // mid tall L
            [0.75, 0.30, 0.25, 1.3, 0.98, 22.18, 0.98], // mid tall R
            [0.95, 0.44, 0.24, 2.0, 0.90, 22.04, 0.95], // far-right fill stack
            [0.02, 0.52, 0.22, 2.4, 0.90, 21.78, 0.88], // front edge L
            [0.19, 0.38, 0.28, 0.8, 1.06, 21.88, 0.95], // front hero L
            [0.83, 0.41, 0.29, 0.8, 1.06, 21.94, 0.95]  // front hero R
          ];
      // Subtle ambient warm rim glow rising behind boy's shoulders
      const glowP = smoother(span(sec, 21.85, 23.40));
      const bTint = cfg.bloomTint || '248, 204, 88';
      drawSunBloom(ctx, w * 0.22, h * 0.62, w * 0.38, 0.22 * glowP * glow, bTint);
      drawSunBloom(ctx, w * 0.78, h * 0.62, w * 0.38, 0.22 * glowP * glow, bTint);

      for (let i = 0; i < stacks.length; i++) {
        const [cxF, topF, wF, blurPx, bri, st, dur] = stacks[i];
        const p = easeOut(span(sec, st, st + dur));
        if (p <= 0.005) continue;
        const sw = w * wF * coinsL.sc;
        // Keep natural proportions on wide steel ingot pyramids; stretch tall coin columns offscreen
        const sh = isIngots ? (sw * (ih / iw)) : Math.max(h * 1.10, sw * (ih / iw) * 1.08);
        const sx = w * cxF - sw * 0.5 + coinsL.dx;
        const targetTopY = h * topF + coinsL.dy;
        const sy = mix(h * 1.04, targetTopY, p);

        ctx.save();
        ctx.globalAlpha = clamp(Number(cfg.coinsOpacity ?? 1.0), 0, 1);
        if (typeof ctx.filter === 'string') {
          ctx.filter = `blur(${(blurPx * Number(cfg.coinsBlur ?? 1.0)).toFixed(1)}px) brightness(${bri.toFixed(2)}) saturate(${isIngots ? '1.02' : '1.08'})`;
        }
        ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
        ctx.shadowBlur = 14;
        ctx.drawImage(tintImage(imgs.coinStack, cfg.coinsTint), sx, sy, sw, sh);
        if (isIngots && sy + sh < h + 4) {
          // Solid dark foundation beneath the rising ingot pyramid so bottom edge never floats in mid-air
          ctx.filter = 'none';
          ctx.fillStyle = '#0e0c0a';
          ctx.fillRect(sx, sy + sh - 2, sw, h - (sy + sh) + 24);
        }
        if (typeof ctx.filter === 'string') ctx.filter = 'none';
        ctx.restore();
      }
      if (capture) {
        capture({ id: 'gold-coins', label: isIngots ? 'Steel Ingot Pyramids' : 'Gold Coin Stacks', x: w * 0.5 + coinsL.dx, y: h * 0.62 + coinsL.dy, width: w, height: h * 0.72, visible: true, image: imgs.coinStack });
      }
    }

    // 5. EXACT PCHIP REVERSE 3D TILTED PULLBACK on standing boy (just like farmhouse drawTiltedPlane!)
    //    Head looms BIGGER on entry (tiltRatio +0.095, height 5.20h, blur 15px) -> pulls back straight & sharp to 0.50w!
    //    Then subtly pushes closer (1.0 -> 1.08) as the gold coin stacks rise behind him!
    const boyCL = lt('boy-portrait');
    if (ready(imgs.boy) && !boyCL.hidden && sec >= 19.95) {
      const iw = imgs.boy.naturalWidth;
      const ih = imgs.boy.naturalHeight;
      const coinPush = smoother(span(sec, 21.80, 24.40));
      const rbh = h * evalPchip(BOY_PB_T, BOY_PB_H, sec) * (cfg.boyPbScale || 1.0) * mix(1.0, 1.08, coinPush) * boyCL.sc;
      const rbw = rbh * (iw / ih);
      const faceX = w * evalPchip(BOY_PB_T, BOY_PB_X, sec) + boyCL.dx;
      const faceY = h * (evalPchip(BOY_PB_T, BOY_PB_Y, sec) + (cfg.boyPbTopPad || 0) * coinPush + 0.042 * coinPush) + boyCL.dy;
      const rbx = faceX - rbw * 0.50;
      const rby = faceY - rbh * 0.24;
      const bTilt = evalPchip(BOY_PB_T, BOY_TILT, sec);
      const bBlur = evalPchip(BOY_PB_T, BOY_BLUR, sec);

      ctx.save();
      ctx.globalAlpha = Math.min(1, span(sec, 19.95, 20.14) * 1.15) * cfg.boyOpacity;
      if (typeof ctx.filter === 'string' && bBlur > 0.2) {
        ctx.filter = `blur(${bBlur.toFixed(1)}px)`;
      }
      ctx.shadowColor = 'rgba(0, 0, 0, 0.50)';
      ctx.shadowBlur = 22;
      drawTiltedPlane(ctx, tintImage(imgs.boy, cfg.boyTint), rbx, rby, rbw, rbh, bTilt);
      ctx.restore();
      if (capture) {
        capture({ id: 'boy-portrait', label: 'Young Boy Portrait', x: faceX, y: Math.min(h * 0.54, faceY + rbh * 0.14), width: Math.min(w, rbw * 0.72), height: Math.min(h, rbh * 0.78), visible: true, image: imgs.boy });
      }
    }

    drawDustMotes(ctx, w, h, sec, 0.30, 191);
  }

  function applyFilmFinish(ctx, w, h, sec, grade) {
    if (grade <= 0.02) return;
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, h * 0.28, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `rgba(10, 8, 5, ${0.42 * clamp(grade, 0, 1.4)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = `rgba(255, 218, 148, ${0.09 * clamp(grade, 0, 1.4)})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    const grain = ensureGrain();
    ctx.save();
    // Smoother, cleaner 35mm texture (down from 0.24 -> 0.11 per user feedback!)
    ctx.globalAlpha = 0.11 * clamp(grade, 0, 1.4);
    const ox = Math.floor((sec * 24) % 7) * 19;
    const oy = Math.floor((sec * 24) % 5) * 23;
    const pat = ctx.createPattern(grain, 'repeat');
    if (pat) {
      ctx.translate(-ox, -oy);
      ctx.fillStyle = pat;
      ctx.fillRect(ox, oy, w, h);
    }
    ctx.restore();
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const presetName = ORIGIN_PRESET_NAMES.includes(c.boOriginPreset) ? c.boOriginPreset : ORIGIN_PRESET_NAMES[0];
    const preset = ORIGIN_PRESETS[presetName];
    const basePreset = ORIGIN_PRESETS[ORIGIN_PRESET_NAMES[0]];
    const pick = (rawVal, key) => (rawVal === undefined || rawVal === null || rawVal === '' || (presetName !== ORIGIN_PRESET_NAMES[0] && rawVal === basePreset[key])) ? preset[key] : rawVal;

    const motion = MOTION_PRESETS.includes(c.boMotion) ? c.boMotion : MOTION_PRESETS[0];
    const normT = clamp(time, 0, 1);
    // Drive reverse mode cleanly backward, and echo-hold pauses gently on 1810 & wide meadow!
    let effT = normT;
    if (motion === 'Reverse Meadow → Sky') {
      effT = 1 - normT;
    } else if (motion === 'Dual-Beat Echo Hold') {
      // Slow breath on 1810 (0.30..0.42) and wide meadow (0.58..0.72) before sweeping to the boy
      effT = clamp(normT - 0.045 * Math.sin(normT * Math.PI * 2.0) * Math.sin(normT * Math.PI), 0, 1);
    }
    const sec = effT * DURATION;
    const pDepth = Number(c.boParallax ?? 1.15);
    const glow = Number(c.boGlow ?? 1.0);
    const grade = Number(c.boFilmGrade ?? 1.0);
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = c.impactLayers || {};
    const layerOpts = { capture, layers };

    const cfg = {
      year: pick(c.boYear, 'year').toString(),
      yearFont: c.boYearFont || 'Bethel Glow Script',
      yearSize: clamp(Number(c.boYearSize ?? 1.0), 0.4, 2.4),
      yearThickness: clamp(Number(c.boYearThickness ?? 1.0), 0.4, 2.6),
      yearAnim: c.boYearAnim || 'Write-On Pen',
      location: pick(c.boLocation, 'location').toString(),
      locationFont: c.boLocationFont || 'Bethel Caption Brush',
      locationSize: clamp(Number(c.boLocationSize ?? 1.0), 0.4, 2.4),
      locationAnim: c.boLocationAnim || 'Write-On Pen',
      yearColor: pick(c.boYearColor, 'yearColor'),
      yearOpacity: clamp(Number(c.boYearOpacity ?? 1.0), 0, 1),
      locationColor: pick(c.boLocationColor, 'locationColor'),
      locationOpacity: clamp(Number(c.boLocationOpacity ?? 1.0), 0, 1),
      cloudPreset: c.boCloudPreset || CLOUD_PRESETS[0],
      cloudOpacity: clamp(Number(c.boCloudOpacity ?? 0.22), 0, 1),
      branchesOn: c.boBranchesOn || 'On',
      branchBlur: clamp(Number(c.boBranchBlur ?? 6.5), 0, 16),
      branchOpacity: clamp(Number(c.boBranchOpacity ?? 0.90), 0, 1),
      boyOpacity: clamp(Number(c.boBoyOpacity ?? 1.0), 0, 1),
      boyTint: c.boBoyTint || '#ffffff',
      skyTint: c.boSkyTint || '#ffffff',
      branchTint: c.boBranchTint || '#ffffff',
      flowersTint: c.boFlowersTint || '#ffffff',
      cowTint: c.boCowTint || '#ffffff',
      coinsTint: c.boCoinsTint || '#ffffff',
      flowersBlur: clamp(Number(c.boFlowersBlur ?? 19.5), 0, 26),
      flowersOpacity: clamp(Number(c.boFlowersOpacity ?? 1.0), 0, 1),
      cowCardOn: c.boCowCardOn || 'On',
      cardShape: CARD_SHAPES.includes(c.boCardShape) ? c.boCardShape : CARD_SHAPES[0],
      cowCardOpacity: clamp(Number(c.boCowCardOpacity ?? 1.0), 0, 1),
      borderOn: c.boBorderOn || 'On',
      borderColor: c.boBorderColor || '#fffdf6',
      borderOpacity: clamp(Number(c.boBorderOpacity ?? 0.94), 0, 1),
      borderWidth: clamp(Number(c.boBorderWidth ?? 3.8), 0, 24),
      sweepOn: c.boSweepOn || 'On',
      sweepColor: pick(c.boSweepColor, 'sweepColor'),
      sweepOpacity: clamp(Number(c.boSweepOpacity ?? 0.94), 0, 1),
      redXOn: c.boRedXOn || 'On',
      redXColor: pick(c.boRedXColor, 'redXColor'),
      redXOpacity: clamp(Number(c.boRedXOpacity ?? 0.96), 0, 1),
      redXWidth: clamp(Number(c.boRedXWidth ?? 1.0), 0.4, 3.0),
      atticVeilOn: c.boAtticVeilOn || 'On',
      atticVeilColor: pick(c.boAtticVeilColor, 'atticVeilColor'),
      redEyeBarOn: c.boRedEyeBarOn || 'On',
      eyeBarColor: pick(c.boEyeBarColor, 'eyeBarColor'),
      eyeBarOpacity: clamp(Number(c.boEyeBarOpacity ?? 0.96), 0, 1),
      eyeBarWidth: clamp(Number(c.boEyeBarWidth ?? 1.0), 0.4, 3.0),
      coinsOn: c.boCoinsOn || 'On',
      coinsOpacity: clamp(Number(c.boCoinsOpacity ?? 1.0), 0, 1),
      coinsBlur: clamp(Number(c.boCoinsBlur ?? 1.0), 0, 3.5),
      bedAnchor: preset.bedAnchor,
      eyeBar: preset.eyeBar,
      stackMode: preset.stackMode,
      bloomTint: preset.bloomTint,
      cowOffset: preset.cowOffset,
      farmWidth: preset.farmWidth,
      boyPbScale: preset.boyPbScale,
      boyPbTopPad: preset.boyPbTopPad,
      softHorizonBlend: preset.softHorizonBlend
    };

    const imgs = {
      moodyClouds: loadImage(c.boMoodyClouds || preset.moodyClouds),
      horizonSky: loadImage(c.boHorizonSky || preset.horizonSky),
      farmhouse: loadImage(c.boFarmhouse || preset.farmhouse),
      oakTree: loadImage(c.boOakTree || preset.oakTree),
      boy: loadImage(c.boBoy || preset.boy),
      wildflowers: loadImage(c.boWildflowers || preset.wildflowers),
      cowField: loadImage(c.boCowField || preset.cowField),
      atticRoom: loadImage(c.boAtticRoom || preset.atticRoom),
      sleepingBoy: loadImage(c.boSleepingBoy || preset.sleepingBoy),
      coinStack: loadImage(c.boCoinStack || preset.coinStack),
      cloudCumulus: loadImage('/assets/cloud-cumulus.png'),
      cloudOvercast: loadImage('/assets/cloud-overcast.png'),
      cloudHorizon: loadImage('/assets/cloud-cumulus-horizon.png')
    };

    const baseCam = evalCamera(sec, pDepth);
    // Coordinate alternate 3D camera rigs smoothly on top of the same continuous PCHIP spline
    const cam = { x: baseCam.x, y: baseCam.y, zoom: baseCam.zoom };
    if (motion === 'Diagonal Drift Right-to-Left') {
      cam.x = baseCam.x + mix(0.085, -0.075, smoother(normT));
      cam.y = baseCam.y + mix(-0.08, 0.04, smoother(normT));
      cam.zoom = baseCam.zoom * mix(1.06, 1.12, smoother(normT));
    } else if (motion === 'Slow Orbit Zoom-In') {
      cam.x = baseCam.x + Math.sin(normT * Math.PI * 1.15) * 0.055;
      cam.y = baseCam.y * 0.72;
      cam.zoom = baseCam.zoom * mix(1.00, 1.24, smoother(normT));
    } else if (motion === 'Low-Angle Hero Rise') {
      cam.x = baseCam.x * 0.65;
      cam.y = baseCam.y + mix(0.24, -0.14, smoother(normT));
      cam.zoom = baseCam.zoom * mix(1.16, 1.02, smoother(normT));
    } else if (motion === 'Sunbreak Canopy Drift') {
      cam.x = baseCam.x + mix(-0.055, 0.045, smoother(normT));
      cam.y = baseCam.y * 0.85 - Math.sin(normT * Math.PI) * 0.04;
      cam.zoom = baseCam.zoom * mix(1.08, 1.02, smoother(normT));
    } else if (motion === 'Dreamlike Push & Fade') {
      cam.x = baseCam.x * 0.35;
      cam.y = baseCam.y * 0.65;
      cam.zoom = baseCam.zoom * mix(1.00, 1.32, smoother(normT));
    }

    // Story-driven alternate transitions (no forced tree wipe where the story breathes better without one!)
    const isMistDissolve = motion === 'No-Tree Mist Dissolve';
    const isBoyDelayed = motion === 'Boy Delayed Reveal';
    const isSunbreak = motion === 'Sunbreak Canopy Drift';
    const isWhipPan = motion === 'Horizon Whip Pan';
    const isDreamPush = motion === 'Dreamlike Push & Fade';
    const noTreeTransition = isMistDissolve || isBoyDelayed || isSunbreak || isWhipPan || isDreamPush;

    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, w, h);

    if (noTreeTransition) {
      const trStart = isBoyDelayed ? 5.15 : (isDreamPush ? 5.35 : 5.45);
      const trEnd = isBoyDelayed ? 6.25 : (isWhipPan ? 6.18 : 6.75);
      const tp = smoother(span(sec, trStart, trEnd));
      const bOpts = {
        ...layerOpts,
        boyRevealP: isBoyDelayed ? smoother(span(sec, 6.28, 7.35)) : 1.0,
        boyBlur: isBoyDelayed ? mix(9.0, 0.0, smoother(span(sec, 6.28, 7.45))) : 0.0
      };

      if (sec <= trStart) {
        drawSceneA(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam, layerOpts);
      } else if (sec >= 17.30) {
        drawSceneC(ctx, w, h, sec, cfg, imgs, glow, layerOpts);
      } else if (sec >= trEnd) {
        drawSceneB(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam, bOpts);
      } else if (isWhipPan) {
        // Brisk horizontal whip-pan straight across the meadow into the boy with subtle motion blur + feathered seam
        const shift = tp * w;
        const blurPx = (Math.sin(tp * Math.PI) * 5.5).toFixed(1);
        ctx.save();
        if (typeof ctx.filter === 'string') ctx.filter = `blur(${blurPx}px)`;
        ctx.translate(-shift, 0);
        drawSceneA(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam, { ...layerOpts, forceLocation: true });
        ctx.restore();
        ctx.save();
        if (typeof ctx.filter === 'string') ctx.filter = `blur(${blurPx}px)`;
        ctx.translate(w - shift, 0);
        drawSceneB(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam, bOpts);
        ctx.restore();
        const seamX = w - shift;
        const seamW = w * 0.16;
        const sg = ctx.createLinearGradient(seamX - seamW, 0, seamX + seamW, 0);
        sg.addColorStop(0, 'rgba(228, 214, 182, 0)');
        sg.addColorStop(0.5, `rgba(228, 214, 182, ${(0.55 * Math.sin(tp * Math.PI)).toFixed(3)})`);
        sg.addColorStop(1, 'rgba(228, 214, 182, 0)');
        ctx.fillStyle = sg;
        ctx.fillRect(seamX - seamW, 0, seamW * 2, h);
      } else {
        // Soft atmospheric cross-dissolve (mist / sunbreak flare / dreamlike push)
        drawSceneA(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam, { ...layerOpts, forceLocation: true });
        ctx.save();
        ctx.globalAlpha = tp;
        drawSceneB(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam, bOpts);
        ctx.restore();
        const peak = Math.sin(tp * Math.PI);
        if (isSunbreak) {
          drawSunBloom(ctx, w * 0.50, h * 0.36, w * 0.85, 0.62 * peak * glow, '255, 232, 168');
        } else {
          ctx.save();
          ctx.fillStyle = `rgba(232, 218, 186, ${(0.34 * peak).toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }
      }
      applyFilmFinish(ctx, w, h, sec, grade);
      return;
    }

    // Exact CV-measured dark oak trunk wipe track (center 0.07w @ 6.00s -> 0.247w @ 6.17s -> 0.519w @ 6.34s -> 0.780w @ 6.50s -> 0.938w @ 6.67s!)
    const wipeStart = 5.86;
    const wipeEnd = 6.84;
    const trunkCx = evalPchip(WIPE_T, TRUNK_CX, sec);
    const wipeP = clamp((sec - wipeStart) / (wipeEnd - wipeStart), 0, 1);

    if (sec < wipeStart) {
      drawSceneA(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam, layerOpts);
    } else if (sec >= 17.60) {
      drawSceneC(ctx, w, h, sec, cfg, imgs, glow, layerOpts);
    } else if (sec >= 16.82) {
      // Measured accelerating vertical camera pan down (dy: -4 -> -8 -> -15 -> -19 px/frame!)
      // Carries Scene B + parallax flowers UP cleanly off top edge into the dark #10100d forest-floor shadow!
      const pLin = span(sec, 16.82, 17.60);
      const panUp = Math.pow(pLin, 1.55); // true accelerating whip-pan curve!
      ctx.fillStyle = '#10100d';
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(0, -h * 1.12 * panUp);
      drawSceneB(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam, layerOpts);
      ctx.restore();
    } else if (sec > wipeEnd) {
      drawSceneB(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam, layerOpts);
    } else {
      const splitX = trunkCx * w;

      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.max(0, splitX), 0, w - Math.max(0, splitX), h);
      ctx.clip();
      drawSceneA(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam, layerOpts);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, Math.min(w, Math.max(0, splitX)), h);
      ctx.clip();
      drawSceneB(ctx, w, h, sec, cfg, imgs, pDepth, glow, cam, layerOpts);
      ctx.restore();

      const oakL = (layers['oak-wipe'] || {});
      if (ready(imgs.oakTree) && !oakL.hidden) {
        // Use the EXACT natural silhouette of oak-tree-v2.webp (trunk_cx = 0.465, full overhead canopy matching Image 4!)
        const th = h * 1.62;
        const tw = th * (imgs.oakTree.naturalWidth / imgs.oakTree.naturalHeight);
        const trunkOffset = tw * 0.465;
        const oakX = splitX - trunkOffset + Number(oakL.x || 0);
        const oakY = -h * 0.58 + Number(oakL.y || 0);
        const canFilter = typeof ctx.filter === 'string';
        const vel = Math.sin(wipeP * Math.PI);

        if (vel > 0.08) {
          for (let g = -2; g <= 2; g++) {
            if (g === 0) continue;
            ctx.save();
            ctx.globalAlpha = (0.14 - Math.abs(g) * 0.035) * vel;
            if (canFilter) ctx.filter = 'brightness(0.42) contrast(1.22)';
            ctx.drawImage(imgs.oakTree, oakX + g * w * 0.018 * vel, oakY, tw, th);
            ctx.restore();
          }
        }
        ctx.save();
        if (canFilter) ctx.filter = 'brightness(0.68) contrast(1.16)';
        ctx.drawImage(imgs.oakTree, oakX, oakY, tw, th);
        ctx.restore();
        if (capture) {
          capture({ id: 'oak-wipe', name: 'Oak Tree Wipe', label: 'Oak Tree Wipe', x: splitX + Number(oakL.x || 0) * w, y: h * 0.5 + Number(oakL.y || 0) * h, width: Math.max(w * 0.22, tw * 0.24), height: h, visible: true, image: imgs.oakTree });
        }

        // Clip "CONNECTICUT, BETHEL" strictly to Scene A right side of trunk so Scene B boy stays 100% clean (matches REF 1:30.67 "TICUT, BE"!)
        const locPersist = 1 - smooth(span(sec, 6.45, 6.72));
        const locL = layers['location-caption'] || {};
        if (locPersist > 0.04 && !locL.hidden) {
          const locP = project(0.00, 0.00, -0.35, cam, pDepth);
          ctx.save();
          ctx.beginPath();
          ctx.rect(Math.max(0, splitX + w * 0.08), 0, w, h);
          ctx.clip();
          const fLocX = w * (0.50 + locP.dx * 0.65) + Number(locL.x || 0);
          const fLocY = h * (0.798 + locP.dy * 0.35) + Number(locL.y || 0);
          const fLocSz = h * 0.120 * (0.94 + 0.06 * locP.scale) * Number(locL.scale ?? 1);
          drawGlowingWriteOn(
            ctx,
            cfg.location,
            fLocX,
            fLocY,
            fLocSz,
            1.0,
            {
              color: cfg.locationColor,
              coreColor: '#fff6d2',
              glowColor: 'rgba(255, 232, 152, 0.76)',
              glowPower: glow * 0.80,
              shadowDark: true,
              alpha: locPersist * 0.90,
              angle: -0.018,
              weight: '700',
              tracking: 3
            }
          );
          ctx.restore();
          if (capture) {
            capture({ id: 'location-caption', label: 'Location Caption', x: fLocX, y: fLocY, width: Math.min(w * 0.92, fLocSz * cfg.location.length * 0.56), height: Math.max(36, fLocSz * 1.45), visible: true });
          }
        }
      } else {
        const wg = ctx.createLinearGradient(splitX - 60, 0, splitX + 60, 0);
        wg.addColorStop(0, 'rgba(10,12,8,0)');
        wg.addColorStop(0.5, 'rgba(10,12,8,0.92)');
        wg.addColorStop(1, 'rgba(10,12,8,0)');
        ctx.fillStyle = wg;
        ctx.fillRect(splitX - 60, 0, 120, h);
      }
    }

    applyFilmFinish(ctx, w, h, sec, grade);
  }

  window.BethelOriginReveal = {
    id: 'bethel-origin-reveal',
    duration: DURATION,
    fields,
    fonts: [
      { label: 'Bethel Glow Script', val: "'Caveat', 'Segoe Print', cursive", glyphs: Object.keys(DIGIT_PATHS) },
      { label: 'Bethel Caption Brush', val: "'Permanent Marker', 'Caveat', 'Segoe Print', cursive" }
    ],
    draw
  };
})();
