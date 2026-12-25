(() => {
  const root = '/assets/sideshow-archive-scroll/';
  const DURATION = 11.2;
  const GALLERY_END = 7.2;

  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };

  function hexToRgb(hex, fallback = '248, 242, 230') {
    if (typeof hex !== 'string') return fallback;
    const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
    if (!m) return fallback;
    const n = m[1];
    return `${parseInt(n.slice(0, 2), 16)}, ${parseInt(n.slice(2, 4), 16)}, ${parseInt(n.slice(4, 6), 16)}`;
  }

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

  // Exact 12fps OpenCV phaseCorrelate motion curve from "The Freak Show Billionaire" (31:34.50 -> 31:40.75)
  const CAM_T_3 = [0.00, 0.50, 1.05, 1.54, 2.25, 2.85, 3.60, 4.20, 4.78, 5.26, 5.75, 6.45, 7.20];
  const CAM_X_3 = [-0.14, 0.16, 0.60, 0.84, 1.12, 1.58, 1.88, 2.20, 2.54, 2.71, 2.88, 3.26, 3.72];

  // Smooth 4-card PCHIP scroll curve for Victorian Heirloom Gallery (gives all 4 prints clean hero dwell!)
  const CAM_T_4 = [0.00, 0.45, 1.05, 1.48, 2.02, 2.65, 3.12, 3.65, 4.25, 4.72, 5.25, 5.88, 6.38, 7.20];
  const CAM_X_4 = [-0.14, 0.18, 0.72, 0.88, 1.06, 1.66, 1.84, 2.04, 2.60, 2.78, 2.98, 3.54, 3.72, 4.18];

  // Exact 8fps hand-tracked foreground reach curves (measured from hand_motion_strip.jpg)
  const HAND_PASSES_3 = [
    {
      t:    [0.52, 0.85, 1.18, 1.54, 1.82, 2.12],
      cx:   [0.92, 0.86, 0.82, 0.79, 0.68, 0.56],
      topY: [1.06, 0.74, 0.60, 0.57, 0.64, 1.08],
      rot:  [0.14, 0.08, 0.02, -0.02, -0.10, -0.18],
      sc:   [0.94, 0.98, 1.02, 1.04, 1.00, 0.96]
    },
    {
      t:    [2.78, 3.08, 3.35, 3.60, 3.84, 4.06],
      cx:   [0.84, 0.76, 0.68, 0.61, 0.52, 0.44],
      topY: [1.08, 0.76, 0.65, 0.64, 0.72, 1.08],
      rot:  [0.10, 0.04, -0.02, -0.06, -0.12, -0.16],
      sc:   [0.92, 0.96, 1.00, 1.00, 0.96, 0.92]
    },
    {
      t:    [4.06, 4.26, 4.48, 4.68, 4.86, 5.02],
      cx:   [0.92, 0.84, 0.75, 0.67, 0.60, 0.54],
      topY: [1.08, 0.76, 0.63, 0.68, 0.84, 1.10],
      rot:  [0.12, 0.05, -0.01, -0.08, -0.14, -0.18],
      sc:   [0.92, 0.98, 1.00, 0.96, 0.92, 0.90]
    },
    {
      t:    [5.90, 6.20, 6.50, 6.80, 7.12],
      cx:   [0.90, 0.80, 0.70, 0.60, 0.52],
      topY: [1.08, 0.70, 0.61, 0.72, 1.08],
      rot:  [0.10, 0.02, -0.04, -0.10, -0.16],
      sc:   [0.92, 0.98, 1.00, 0.96, 0.92],
      onlyWithP4: true
    }
  ];

  // Synced 4-card hand reaches for Victorian Heirloom Gallery
  const HAND_PASSES_4 = [
    {
      t:    [0.50, 0.82, 1.12, 1.40, 1.66, 1.92],
      cx:   [0.90, 0.84, 0.79, 0.75, 0.65, 0.54],
      topY: [1.08, 0.76, 0.63, 0.60, 0.68, 1.08],
      rot:  [0.12, 0.06, 0.01, -0.03, -0.10, -0.16],
      sc:   [0.92, 0.97, 1.00, 1.00, 0.96, 0.92]
    },
    {
      t:    [2.28, 2.58, 2.86, 3.12, 3.36, 3.60],
      cx:   [0.86, 0.78, 0.70, 0.63, 0.54, 0.46],
      topY: [1.08, 0.76, 0.64, 0.63, 0.72, 1.08],
      rot:  [0.10, 0.04, -0.02, -0.06, -0.12, -0.16],
      sc:   [0.92, 0.96, 1.00, 0.98, 0.94, 0.90]
    },
    {
      t:    [3.88, 4.18, 4.46, 4.72, 4.96, 5.20],
      cx:   [0.90, 0.82, 0.74, 0.67, 0.58, 0.50],
      topY: [1.08, 0.76, 0.64, 0.65, 0.75, 1.08],
      rot:  [0.12, 0.05, 0.00, -0.06, -0.12, -0.16],
      sc:   [0.92, 0.97, 1.00, 0.98, 0.94, 0.90]
    },
    {
      t:    [5.48, 5.76, 6.02, 6.24, 6.46],
      cx:   [0.90, 0.82, 0.73, 0.65, 0.56],
      topY: [1.08, 0.74, 0.64, 0.76, 1.10],
      rot:  [0.10, 0.03, -0.02, -0.09, -0.16],
      sc:   [0.92, 0.97, 0.98, 0.94, 0.90]
    }
  ];

  const PRESET_NAMES = [
    'Freak Show Curiosities',
    'Victorian Heirloom Gallery'
  ];

  const NOTE_STYLES = [
    'Procedural Paper + Editable Text',
    'Taped Paper Cutout (Image)',
    'Off'
  ];

  // Exact ORB-measured William Henry Johnson unified 3D camera push-in (31:40.25 -> 31:45.00)
  // Silky continuous C1 curve — zero sudden jump, locked vanishing point!
  const FIN_ZOOM_T = [6.00, 6.45, 6.85, 7.25, 7.65, 8.10, 8.55, 9.05, 9.55, 10.10, 10.65, 11.20];
  const FIN_ZOOM_S = [0.90, 0.94, 0.99, 1.04, 1.14, 1.30, 1.56, 1.94, 2.42, 2.86, 3.04, 3.08];
  const FIN_FOC_X  = [0.60, 0.56, 0.52, 0.49, 0.46, 0.43, 0.41, 0.39, 0.37, 0.36, 0.36, 0.36];
  const FIN_FOC_Y  = [0.56, 0.55, 0.54, 0.53, 0.52, 0.50, 0.48, 0.45, 0.42, 0.40, 0.39, 0.39];

  const PRESETS = {
    'Freak Show Curiosities': {
      p1: root + 'photo-1.webp',
      p2: root + 'photo-2.webp',
      p3: root + 'photo-3.webp',
      p4: '',
      paperColor: '#ece5d6',
      cracksOn: 'Subtle Creases',
      look: 'Original Archival',
      emberColor: '#ff9238',
      handOn: 'On',
      finaleOn: 'On',
      cardCount: 3
    },
    'Victorian Heirloom Gallery': {
      p1: root + 'victorian-girl.webp',
      p2: root + 'victorian-oak.webp',
      p3: root + 'victorian-fossil.webp',
      p4: root + 'victorian-dog.webp',
      paperColor: '#e6dcc9',
      cracksOn: 'Cracked Glass / Aged',
      look: 'Warm Sepia Album',
      emberColor: '#e8a258',
      handOn: 'On',
      finaleOn: 'Off',
      cardCount: 4
    }
  };

  const MOTION_PRESETS = [
    'Sideshow Scroll (R→L)',
    'Smooth Museum Glide',
    'Reverse Scroll (L→R)',
    'Pause on Hero Print'
  ];

  const PHOTO_LOOKS = [
    'Original Archival',
    'Warm Sepia Album',
    'High-Contrast B&W',
    'Faded Silver Print',
    'Dark Museum Mood'
  ];

  const ENTRANCE_STYLES = [
    'Slide & Settle (Original)',
    'Gentle Drop-In',
    'Flat Horizontal Glide',
    'Soft Fade & Slide'
  ];

  const TEAR_STYLES = [
    'Torn Left Edge (Authentic)',
    'Torn All Sides',
    'Clean Vintage Print'
  ];

  const CRACK_STYLES = [
    'Subtle Creases',
    'Cracked Glass / Aged',
    'Heavy Vintage Wear',
    'Clean (None)'
  ];

  const HAND_TINTS = [
    'Monochrome (Original)',
    'Warm Skin',
    'Cool Shadow',
    'Dark Silhouette'
  ];

  const photo = (key, label) => [key, label, 'image', null, null, ''];
  const range = (key, label, min, max, value, step = 0.05) => [key, label, min, max, step, value];

  // Clean Beginner -> Pro workflow grouping (no redundant clutter, plain English labels)
  const fields = [
    // — Quick Start —
    ['sasPreset', 'Gallery preset', PRESET_NAMES],
    ['sasMotion', 'Scroll motion', MOTION_PRESETS],
    ['sasLook', 'Photo look / grade', PHOTO_LOOKS],
    ['sasEntrance', 'How cards appear', ENTRANCE_STYLES],

    // — Frame, Tear & Cracks —
    ['sasTearStyle', 'Photo frame edge', TEAR_STYLES],
    range('sasFrameCurve', 'Inward frame curve', 0, 2.0, 1.0, 0.05),
    range('sasTearAmount', 'Tear jaggedness', 0, 1.8, 1.0, 0.05),
    range('sasBorderWidth', 'Paper rim width', 0, 2.2, 1.0, 0.05),
    ['sasPaperColor', 'Paper / torn rim color', '#ece5d6'],
    ['sasCracksOn', 'Surface cracks & creases', CRACK_STYLES],
    range('sasCrackAmount', 'Crack & crease strength', 0, 1.8, 0.90, 0.05),
    ['sasCrackColor', 'Crack & crease color', '#f8f2e6'],

    // — Foreground Hand —
    ['sasHandOn', 'Foreground hand', ['On', 'Off']],
    ['sasHandTint', 'Hand tint', HAND_TINTS],
    range('sasHandOpacity', 'Hand opacity', 0, 1, 0.96, 0.02),
    range('sasHandBlur', 'Hand depth blur', 0, 12, 3.4, 0.2),
    range('sasHandScale', 'Hand scale', 0.6, 1.6, 1.0, 0.05),

    // — Motion, Depth & Atmosphere (Pro) —
    range('sasParallax', '2.5D parallax depth', 0.8, 2.0, 1.50, 0.05),
    range('sasScrollSpeed', 'Scroll pace', 0.5, 1.6, 1.0, 0.05),
    range('sasCardScale', 'Photo size', 0.7, 1.25, 1.0, 0.05),
    range('sasCardTilt', 'Card tilt amount', 0, 2.0, 1.0, 0.05),
    range('sasShadow', 'Drop shadow depth', 0, 1.4, 0.85, 0.05),
    ['sasShadowColor', 'Shadow tint', '#060402'],
    range('sasEmbers', 'Floating embers', 0, 1.8, 1.0, 0.05),
    ['sasEmberColor', 'Ember color', '#ff9238'],
    range('sasDust', 'Film grain', 0, 1.6, 0.90, 0.05),
    range('sasVignette', 'Edge vignette', 0, 1.5, 0.75, 0.05),

    // — Replace Media —
    photo('sasWoodWall', 'Replace wood backdrop'),
    photo('sasHand', 'Replace hand cutout'),
    photo('sasPhoto1', 'Replace photo 1'),
    photo('sasPhoto2', 'Replace photo 2'),
    photo('sasPhoto3', 'Replace photo 3'),
    photo('sasPhoto4', 'Replace photo 4 (optional)'),

    // — Cabinet Portrait & Taped Signature Finale —
    ['sasFinaleOn', 'Portrait zoom finale', ['On', 'Off']],
    ['sasNoteStyle', 'Signature note style', NOTE_STYLES],
    ['sasNoteTitle', 'Note main name', 'William Henry\nJohnson'],
    ['sasNoteSub', 'Note red subtitle', 'handicapped'],
    ['sasNotePaperColor', 'Note paper color', '#f5ecda'],
    ['sasNoteSubColor', 'Note subtitle color', '#c83b44'],
    range('sasFinaleZoom', 'Finale zoom strength', 0.6, 1.35, 1.0, 0.05),
    photo('sasFinalePortrait', 'Replace finale portrait'),
    photo('sasSignedNote', 'Replace taped note cutout')
  ];

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  let grainCanvas = null;
  function ensureGrain() {
    if (grainCanvas) return grainCanvas;
    const c = document.createElement('canvas');
    c.width = 160; c.height = 160;
    const g = c.getContext('2d');
    const img = g.createImageData(160, 160);
    const rnd = mulberry32(313488);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(rnd() * 255);
      img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v;
      img.data[i + 3] = 28;
    }
    g.putImageData(img, 0, 0);
    grainCanvas = c;
    return c;
  }

  function ready(img) {
    return img && img.complete && img.naturalWidth > 0;
  }

  function applyInwardBow(u, v, bowY, bowX) {
    const fx = 1 - Math.pow(u * 2, 2);
    const fy = 1 - Math.pow(v * 2, 2);
    const vOut = v - Math.sign(v) * (Math.abs(v) * 2) * bowY * fx;
    const uOut = u - Math.sign(u) * (Math.abs(u) * 2) * bowX * fy;
    return [uOut, vOut];
  }

  const tornCache = {};
  function getTornPoints(seed, style, tearAmt, notchedLeft, frameCurve) {
    const key = `${seed}|${style}|${tearAmt.toFixed(2)}|${notchedLeft ? 1 : 0}|${frameCurve.toFixed(2)}`;
    if (tornCache[key]) return tornCache[key];
    const rnd = mulberry32(seed);
    const amp = tearAmt * 0.012;
    const bowY = 0.030 * frameCurve;
    const bowX = 0.012 * frameCurve;
    const pts = [];
    const pushWarped = (u, v) => pts.push(applyInwardBow(u, v, bowY, bowX));

    const jitterSide = (x0, y0, x1, y1, steps, nx, ny, scale) => {
      for (let i = 0; i < steps; i++) {
        const u = i / steps;
        const bx = mix(x0, x1, u);
        const by = mix(y0, y1, u);
        const jag = (rnd() - 0.5) * 2 * amp * scale + Math.sin(u * Math.PI * 7 + seed) * amp * 0.35 * scale;
        pushWarped(bx + nx * jag, by + ny * jag);
      }
    };

    const allTorn = style === 'Torn All Sides';
    const leftTorn = style !== 'Clean Vintage Print';

    jitterSide(-0.5, -0.5, 0.5, -0.5, 34, 0, 1, allTorn ? 0.52 : 0.08);
    jitterSide(0.5, -0.5, 0.5, 0.5, 26, -1, 0, allTorn ? 0.58 : 0.07);
    jitterSide(0.5, 0.5, -0.5, 0.5, 34, 0, -1, allTorn ? 0.52 : 0.08);

    const stepsL = 68;
    for (let i = 0; i < stepsL; i++) {
      const u = i / stepsL;
      const by = mix(0.5, -0.5, u);
      let prof = 0;
      let jag = 0;
      if (leftTorn) {
        if (notchedLeft) {
          const midRip = Math.max(0, 1 - Math.abs(u - 0.72) / 0.16) * 0.028 * tearAmt;
          const upperTaper = Math.pow(Math.max(0, u - 0.76) / 0.24, 1.5) * 0.018 * tearAmt;
          const lowNotch = Math.max(0, 1 - Math.abs(u - 0.28) / 0.14) * 0.010 * tearAmt;
          prof = midRip + upperTaper + lowNotch;
        } else {
          prof = Math.sin(u * Math.PI * 1.45) * 0.011 * tearAmt
               + Math.pow(Math.max(0, u - 0.78) / 0.22, 1.6) * 0.018 * tearAmt;
        }
        jag = (rnd() - 0.5) * 0.0052 * tearAmt
            + Math.sin(u * 29.0 + seed) * 0.0024 * tearAmt
            + Math.cos(u * 61.0 + seed * 1.7) * 0.0014 * tearAmt;
      } else {
        jag = (rnd() - 0.5) * 0.0012;
      }
      pushWarped(-0.5 + prof + jag, by);
    }

    tornCache[key] = pts;
    return pts;
  }

  function tracePoly(ctx, pts, dw, dh, ox = 0, oy = 0, padX = 0, padY = 0) {
    if (!pts.length) return;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const px = pts[i][0] * (dw + padX * 2) + ox;
      const py = pts[i][1] * (dh + padY * 2) + oy;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function photoFilterForLook(look) {
    switch (look) {
      case 'Warm Sepia Album': return 'sepia(0.32) contrast(1.06) brightness(0.98) saturate(0.88)';
      case 'High-Contrast B&W': return 'grayscale(1.0) contrast(1.24) brightness(1.02)';
      case 'Faded Silver Print': return 'grayscale(0.82) contrast(0.90) brightness(1.08)';
      case 'Dark Museum Mood': return 'sepia(0.18) contrast(1.18) brightness(0.82) saturate(0.75)';
      default: return 'none';
    }
  }

  function handFilterForTint(tint, blurPx) {
    const b = `blur(${blurPx.toFixed(1)}px)`;
    switch (tint) {
      case 'Warm Skin': return `${b} saturate(0.82) sepia(0.18) contrast(1.04) brightness(0.98)`;
      case 'Cool Shadow': return `${b} saturate(0.15) contrast(1.10) brightness(0.78) hue-rotate(18deg)`;
      case 'Dark Silhouette': return `${b} grayscale(1.0) brightness(0.24) contrast(1.30)`;
      default: return `${b} saturate(0.18) contrast(1.06) brightness(0.96)`;
    }
  }

  function drawCurvedCardImage(ctx, img, dw, dh, frameCurve, lookFilter) {
    const bowY = 0.030 * frameCurve;
    const canFilter = typeof ctx.filter === 'string';
    if (canFilter && lookFilter && lookFilter !== 'none') ctx.filter = lookFilter;
    if (Math.abs(bowY) < 0.002) {
      ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
      if (canFilter) ctx.filter = 'none';
      return;
    }
    const slices = 28;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const srcW = iw / slices;
    const dstW = dw / slices;
    for (let i = 0; i < slices; i++) {
      const u = (i + 0.5) / slices - 0.5;
      const fx = 1 - Math.pow(u * 2, 2);
      const colH = dh * (1 - bowY * 2 * fx);
      ctx.drawImage(
        img,
        i * srcW, 0, srcW + 0.6, ih,
        -dw * 0.5 + i * dstW - 0.4, -colH * 0.5, dstW + 0.9, colH
      );
    }
    if (canFilter) ctx.filter = 'none';
  }

  // Procedural archival fold creases, branching hairline cracks & heavy museum patina
  function drawCracksAndWear(ctx, dw, dh, h, seed, style, amount, crackColor, frameCurve) {
    if (style === 'Clean (None)' || amount <= 0.02) return;
    const rgb = hexToRgb(crackColor, '248, 242, 230');
    const a = Math.min(1.4, amount);
    const rnd = mulberry32(seed * 31 + 17);

    ctx.save();
    // Base horizontal & vertical fold creases (always present on Subtle / Cracked / Heavy)
    ctx.strokeStyle = `rgba(${rgb}, ${(0.20 * a).toFixed(3)})`;
    ctx.lineWidth = Math.max(1, h * 0.0022);
    ctx.beginPath();
    ctx.moveTo(-dw * 0.5, dh * 0.02);
    ctx.quadraticCurveTo(0, dh * (0.02 - 0.006 * frameCurve), dw * 0.5, dh * 0.015);
    ctx.stroke();

    ctx.strokeStyle = `rgba(${rgb}, ${(0.11 * a).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(-dw * 0.18, -dh * 0.5);
    ctx.lineTo(-dw * 0.175, dh * 0.5);
    ctx.stroke();

    if (style === 'Cracked Glass / Aged' || style === 'Heavy Vintage Wear') {
      const branches = style === 'Heavy Vintage Wear' ? 11 : 5;
      for (let b = 0; b < branches; b++) {
        let px = (rnd() - 0.5) * dw * 0.92;
        let py = (rnd() - 0.5) * dh * 0.92;
        let ang = rnd() * Math.PI * 2;
        const segs = 5 + Math.floor(rnd() * 6);
        // Dark shadow groove beneath crack
        ctx.beginPath();
        ctx.moveTo(px, py);
        const pts = [[px, py]];
        for (let s = 0; s < segs; s++) {
          const stepLen = Math.min(dw, dh) * (0.045 + rnd() * 0.085);
          ang += (rnd() - 0.5) * 1.15;
          px += Math.cos(ang) * stepLen;
          py += Math.sin(ang) * stepLen;
          pts.push([px, py]);
          ctx.lineTo(px, py);
        }
        ctx.strokeStyle = `rgba(12, 8, 4, ${(0.22 * a).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.8, h * (style === 'Heavy Vintage Wear' ? 0.0030 : 0.0020));
        ctx.stroke();

        // Bright fractured paper/emulsion highlight line right beside groove
        ctx.beginPath();
        for (let s = 0; s < pts.length; s++) {
          if (s === 0) ctx.moveTo(pts[s][0] + 0.8, pts[s][1] + 0.8);
          else ctx.lineTo(pts[s][0] + 0.8, pts[s][1] + 0.8);
        }
        ctx.strokeStyle = `rgba(${rgb}, ${(0.28 * a).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.6, h * 0.0014);
        ctx.stroke();

        // Occasional side fork
        if (pts.length > 3 && rnd() > 0.35) {
          const fp = pts[Math.floor(pts.length * 0.5)];
          ctx.beginPath();
          ctx.moveTo(fp[0], fp[1]);
          const fa = ang + (rnd() > 0.5 ? 0.9 : -0.9);
          ctx.lineTo(fp[0] + Math.cos(fa) * dw * 0.06, fp[1] + Math.sin(fa) * dh * 0.08);
          ctx.strokeStyle = `rgba(${rgb}, ${(0.18 * a).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.5, h * 0.0011);
          ctx.stroke();
        }
      }
    }

    if (style === 'Heavy Vintage Wear') {
      // Aged dust specks & foxing spots
      for (let d = 0; d < 28; d++) {
        const dx = (rnd() - 0.5) * dw * 0.96;
        const dy = (rnd() - 0.5) * dh * 0.96;
        const r = Math.max(0.8, (0.0012 + rnd() * 0.0032) * dw);
        ctx.fillStyle = d % 2 === 0
          ? `rgba(${rgb}, ${(0.20 * a).toFixed(3)})`
          : `rgba(28, 18, 8, ${(0.24 * a).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle browned aged vignette around card edges
      const av = ctx.createRadialGradient(0, 0, dw * 0.24, 0, 0, dw * 0.64);
      av.addColorStop(0, 'rgba(0,0,0,0)');
      av.addColorStop(1, `rgba(42, 26, 12, ${(0.34 * a).toFixed(3)})`);
      ctx.fillStyle = av;
      ctx.fillRect(-dw * 0.5, -dh * 0.5, dw, dh);
    }

    ctx.restore();
  }

  function drawWoodWall(ctx, img, w, h, scrollXFrac, vigStrength, zoomMul = 1.0, camPivotX = 0.5, camPivotY = 0.5) {
    if (!ready(img)) {
      ctx.fillStyle = '#24180f';
      ctx.fillRect(0, 0, w, h);
      return;
    }
    const scale = 1.06;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const fit = Math.max(w / iw, h / ih) * scale;
    const dw = iw * fit;
    const dh = ih * fit;
    const dy = (h - dh) * 0.42;

    // Unified 3D pinhole zoom anchored directly around the SAME camera vanishing point as the portrait!
    ctx.save();
    if (zoomMul > 1.002) {
      const px = w * camPivotX;
      const py = h * camPivotY;
      ctx.translate(px, py);
      ctx.scale(zoomMul, zoomMul);
      ctx.translate(-px, -py);
    }

    const period = dw * 2;
    const rawShift = ((scrollXFrac * w) % period + period) % period;
    for (let tx = -2; tx <= 3; tx++) {
      const xBase = tx * dw - rawShift;
      if (xBase + dw < -4 || xBase > w + 4) continue;
      const mirrored = ((tx % 2) + 2) % 2 === 1;
      ctx.save();
      if (mirrored) {
        ctx.translate(xBase + dw, dy);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, dw, dh);
      } else {
        ctx.drawImage(img, xBase, dy, dw, dh);
      }
      ctx.restore();
    }
    ctx.restore();

    const vs = clamp(vigStrength, 0, 1.5);
    if (vs > 0.02) {
      const vg = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.16, w * 0.5, h * 0.5, w * 0.78);
      vg.addColorStop(0, `rgba(255, 200, 128, ${(0.08 * vs).toFixed(3)})`);
      vg.addColorStop(0.65, `rgba(18, 10, 4, ${(0.24 * vs).toFixed(3)})`);
      vg.addColorStop(1, `rgba(8, 5, 2, ${(0.72 * Math.min(1.3, vs)).toFixed(3)})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
    }
  }

  function drawTornPrint(ctx, w, h, img, spec, screenCx, camVel, cfg, layerObj, capture) {
    if (!ready(img) || layerObj?.hidden) return;
    const ldx = Number(layerObj?.x || 0) * w;
    const ldy = Number(layerObj?.y || 0) * h;
    const lsc = Number(layerObj?.scale ?? 1);

    const dist = screenCx - 0.50;
    if (dist < -0.98 || dist > 0.98) return;

    // Configurable entrance animation style ("How cards appear")
    let entryY = 0;
    let exitY = 0;
    let alpha = 1.0;
    let extraAng = 0;
    if (cfg.entrance === 'Gentle Drop-In') {
      entryY = -Math.max(0, dist) * 0.24;
      exitY = Math.max(0, -dist - 0.18) * 0.08;
      extraAng = Math.max(0, dist) * 0.045;
    } else if (cfg.entrance === 'Flat Horizontal Glide') {
      entryY = 0;
      exitY = 0;
    } else if (cfg.entrance === 'Soft Fade & Slide') {
      entryY = Math.max(0, dist) * 0.06;
      alpha = clamp(1 - Math.max(0, Math.abs(dist) - 0.26) / 0.62, 0.12, 1.0);
    } else {
      // 'Slide & Settle (Original)'
      entryY = Math.max(0, dist) * 0.16;
      exitY = Math.max(0, -dist - 0.18) * 0.06;
    }

    const centerFocus = Math.max(0, 1 - Math.abs(dist) / 0.58);
    const scale = mix(0.94, 1.03, smoother(centerFocus)) * cfg.cardScale * lsc;

    const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    const baseH = h * (spec.hFrac || 0.76);
    const baseW = Math.min(w * 0.84, baseH * aspect);
    const dw = baseW * scale;
    const dh = dw / aspect;

    const cx = w * screenCx + ldx;
    const cy = h * ((spec.yFrac || 0.54) + entryY + exitY) + ldy;

    const baseAng = (spec.tiltDeg || 0) * Math.PI / 180 * cfg.cardTilt;
    const velTilt = clamp(camVel * 0.014, -0.055, 0.055) * cfg.cardTilt;
    const angle = baseAng + velTilt + extraAng;

    const pts = getTornPoints(spec.seed, cfg.tearStyle, cfg.tearAmount, spec.notchedLeft, cfg.frameCurve);
    const rimMul = cfg.borderWidth;
    const fiberRimX = (cfg.tearStyle === 'Clean Vintage Print' || rimMul <= 0.02) ? 0 : Math.max(1.2, w * 0.0050 * Math.max(0.35, cfg.tearAmount) * rimMul);
    const fiberRimY = (rimMul <= 0.02) ? 0 : (cfg.tearStyle === 'Torn All Sides' ? fiberRimX * 0.82 : Math.max(1.0, w * 0.0022 * rimMul));

    const blurAmt = Math.min(1, Math.max(0, (Math.abs(camVel) - 0.95) / 1.45));
    const lookFilter = photoFilterForLook(cfg.look);
    if (blurAmt > 0.08 && alpha > 0.2) {
      for (let g = -1; g <= 1; g += 2) {
        ctx.save();
        ctx.translate(cx + g * w * 0.014 * blurAmt, cy);
        ctx.rotate(angle);
        ctx.globalAlpha = 0.14 * blurAmt * alpha;
        tracePoly(ctx, pts, dw, dh);
        ctx.clip();
        drawCurvedCardImage(ctx, img, dw, dh, cfg.frameCurve, lookFilter);
        ctx.restore();
      }
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    // 1. Grounded drop shadow with customizable tint
    if (cfg.shadow > 0.01) {
      const sRgb = hexToRgb(cfg.shadowColor, '6, 4, 2');
      ctx.save();
      ctx.shadowColor = `rgba(${sRgb}, ${(0.78 * clamp(cfg.shadow, 0, 1.3)).toFixed(3)})`;
      ctx.shadowBlur = h * 0.044 * clamp(cfg.shadow, 0.3, 1.3);
      ctx.shadowOffsetX = -w * 0.010;
      ctx.shadowOffsetY = h * 0.024;
      ctx.fillStyle = cfg.paperColor;
      tracePoly(ctx, pts, dw, dh, -fiberRimX * 0.45, 0, fiberRimX, fiberRimY);
      ctx.fill();
      ctx.restore();
    }

    // 2. Exposed cream cellulose torn-paper fiber deckle border
    if (fiberRimX > 0 || fiberRimY > 0) {
      ctx.save();
      ctx.fillStyle = cfg.paperColor;
      tracePoly(ctx, pts, dw, dh, -fiberRimX * 0.42, 0, fiberRimX, fiberRimY);
      ctx.fill();
      const seam = ctx.createLinearGradient(-dw * 0.5 - fiberRimX, 0, -dw * 0.5 + dw * 0.04, 0);
      seam.addColorStop(0, 'rgba(255, 252, 244, 0.32)');
      seam.addColorStop(0.35, 'rgba(40, 32, 22, 0.22)');
      seam.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = seam;
      tracePoly(ctx, pts, dw, dh, -fiberRimX * 0.42, 0, fiberRimX, fiberRimY);
      ctx.fill();
      ctx.restore();
    }

    // 3. Clipped & curved vintage photograph + procedural cracks & wear
    ctx.save();
    tracePoly(ctx, pts, dw, dh);
    ctx.clip();
    drawCurvedCardImage(ctx, img, dw, dh, cfg.frameCurve, lookFilter);

    const warmGrad = ctx.createLinearGradient(-dw * 0.5, -dh * 0.5, dw * 0.5, dh * 0.5);
    warmGrad.addColorStop(0, 'rgba(255, 232, 192, 0.06)');
    warmGrad.addColorStop(1, 'rgba(18, 12, 6, 0.14)');
    ctx.fillStyle = warmGrad;
    ctx.fillRect(-dw * 0.5, -dh * 0.5, dw, dh);

    drawCracksAndWear(ctx, dw, dh, h, spec.seed, cfg.cracksOn, cfg.crackAmount, cfg.crackColor, cfg.frameCurve);

    if (cfg.frameCurve > 0.02) {
      const bowY = 0.030 * cfg.frameCurve;
      ctx.strokeStyle = 'rgba(255, 248, 232, 0.22)';
      ctx.lineWidth = Math.max(1, h * 0.0022);
      ctx.beginPath();
      ctx.moveTo(-dw * 0.48, -dh * 0.495);
      ctx.quadraticCurveTo(0, -dh * (0.495 - bowY), dw * 0.48, -dh * 0.495);
      ctx.stroke();
    }

    ctx.restore();
    ctx.restore();

    if (capture) {
      capture({
        id: spec.id,
        label: spec.label,
        x: cx,
        y: cy,
        width: dw,
        height: dh,
        rotation: angle,
        visible: true,
        image: img
      });
    }
  }

  function drawForegroundHand(ctx, w, h, img, sec, isFourCard, hasP4, cfg, layerObj, capture) {
    if (cfg.handOn === 'Off' || !ready(img) || layerObj?.hidden) return;
    const passes = isFourCard ? HAND_PASSES_4 : HAND_PASSES_3;
    let active = null;
    for (let i = 0; i < passes.length; i++) {
      const p = passes[i];
      if (p.onlyWithP4 && !hasP4) continue;
      if (sec >= p.t[0] && sec <= p.t[p.t.length - 1]) {
        active = p;
        break;
      }
    }
    if (!active) return;

    const ldx = Number(layerObj?.x || 0) * w;
    const ldy = Number(layerObj?.y || 0) * h;
    const lsc = Number(layerObj?.scale ?? 1);

    const cx = w * evalPchip(active.t, active.cx, sec) + ldx;
    const topY = h * evalPchip(active.t, active.topY, sec) + ldy;
    const rot = evalPchip(active.t, active.rot, sec);
    const sc = evalPchip(active.t, active.sc, sec) * cfg.handScale * lsc;

    const hh = h * 0.62 * sc;
    const hw = hh * (img.naturalWidth / Math.max(1, img.naturalHeight));

    const canFilter = typeof ctx.filter === 'string';
    ctx.save();
    ctx.translate(cx, topY + hh * 0.50);
    ctx.rotate(rot);
    ctx.globalAlpha = clamp(cfg.handOpacity, 0, 1);

    ctx.shadowColor = 'rgba(0, 0, 0, 0.54)';
    ctx.shadowBlur = Math.max(8, h * 0.036);
    ctx.shadowOffsetX = w * 0.012;
    ctx.shadowOffsetY = h * 0.012;

    if (canFilter) {
      ctx.filter = handFilterForTint(cfg.handTint, cfg.handBlur);
    }
    ctx.drawImage(img, -hw * 0.5, -hh * 0.5, hw, hh);
    if (canFilter) ctx.filter = 'none';
    ctx.restore();

    if (capture) {
      capture({
        id: 'foreground-hand',
        label: 'Foreground Hand',
        x: cx,
        y: topY + hh * 0.42,
        width: hw * 0.9,
        height: hh * 0.85,
        rotation: rot,
        visible: true,
        image: img
      });
    }
  }

  function drawEmbers(ctx, w, h, sec, intensity, emberColor, capture) {
    if (intensity <= 0.02) return;
    const rgb = hexToRgb(emberColor, '255, 146, 56');
    const rnd = mulberry32(9137);
    const count = 28;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < count; i++) {
      const bx = rnd();
      const by = rnd();
      const spX = 0.025 + rnd() * 0.055;
      const spY = 0.045 + rnd() * 0.095;
      const ph = rnd() * Math.PI * 2;
      const fx = ((bx - sec * spX + Math.sin(sec * 1.4 + ph) * 0.018) % 1 + 1) % 1;
      const fy = ((by - sec * spY) % 1 + 1) % 1;
      const rad = (0.0022 + rnd() * 0.0046) * w * (0.75 + 0.35 * Math.min(1.4, intensity));
      const twinkle = 0.45 + 0.55 * Math.sin(sec * (2.6 + (i % 4)) + ph);
      const a = clamp(intensity * (0.28 + 0.46 * twinkle), 0, 0.95);
      const gx = fx * w, gy = fy * h;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, rad);
      if (i % 3 === 0) {
        g.addColorStop(0, `rgba(255, 232, 172, ${a.toFixed(3)})`);
        g.addColorStop(0.4, `rgba(${rgb}, ${(a * 0.72).toFixed(3)})`);
      } else {
        g.addColorStop(0, `rgba(${rgb}, ${a.toFixed(3)})`);
        g.addColorStop(0.45, `rgba(${rgb}, ${(a * 0.42).toFixed(3)})`);
      }
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(gx, gy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (capture) {
      capture({ id: 'embers-fx', label: 'Floating Embers', x: w * 0.5, y: h * 0.5, width: w * 0.9, height: h * 0.8, visible: true });
    }
  }

  function applyFilmFinish(ctx, w, h, sec, dust) {
    if (dust <= 0.02) return;
    const grain = ensureGrain();
    ctx.save();
    ctx.globalAlpha = 0.095 * clamp(dust, 0, 1.6);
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

  // Draw procedural torn cream paper note with 2 matte black masking tape strips,
  // editable script text, AND true diagonal page-turn unfold (matches note_flip_strip.jpg!)
  function drawProceduralSignedNote(ctx, nw, nh, cfg, unfoldP = 1.0, leftTapeP = 1.0) {
    const rnd = mulberry32(7731);
    const pts = [];
    const pushSide = (x0, y0, x1, y1, steps, nx, ny, amp) => {
      for (let i = 0; i < steps; i++) {
        const u = i / steps;
        const j = (rnd() - 0.5) * 2 * amp;
        pts.push([mix(x0, x1, u) + nx * j, mix(y0, y1, u) + ny * j]);
      }
    };
    pushSide(-0.5, -0.5, 0.5, -0.5, 28, 0, 1, 0.015);
    pushSide(0.5, -0.5, 0.5, 0.5, 18, -1, 0, 0.012);
    // Authentic rough hand-torn bottom edge matching Screenshot 5!
    pushSide(0.5, 0.5, -0.5, 0.5, 36, 0, -1, 0.032);
    pushSide(-0.5, 0.5, -0.5, -0.5, 18, 1, 0, 0.014);

    // Compute diagonal fold clip plane moving from top-right -> bottom-right along the user's red arrow!
    const f = clamp(unfoldP);
    const drawTape = (tx, ty, rot, tw, th, op = 1) => {
      if (op <= 0.02) return;
      ctx.save();
      ctx.globalAlpha *= op;
      ctx.translate(tx, ty);
      ctx.rotate(rot);
      ctx.fillStyle = 'rgba(22, 20, 18, 0.92)';
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 5;
      ctx.fillRect(-tw * 0.5, -th * 0.5, tw, th);
      ctx.restore();
    };

    // Subtle warm cream bloom radiating outward from the bright paper note (matches Screenshot 5!)
    ctx.save();
    const halo = ctx.createRadialGradient(0, 0, nw * 0.16, 0, 0, nw * 0.82);
    halo.addColorStop(0, 'rgba(255, 232, 198, 0.24)');
    halo.addColorStop(0.55, 'rgba(248, 210, 168, 0.10)');
    halo.addColorStop(1, 'rgba(248, 210, 168, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(-nw * 0.85, -nh * 0.85, nw * 1.7, nh * 1.7);
    ctx.restore();

    ctx.save();
    if (f < 0.995) {
      // Diagonal fold reveal polygon sweeping downward-right (matching +6.64s -> +6.98s in note_flip_strip.jpg!)
      const diagCut = mix(-0.10, 1.38, f);
      ctx.beginPath();
      ctx.moveTo(-nw * 0.6, -nh * 0.6);
      ctx.lineTo(nw * 0.6, -nh * 0.6);
      ctx.lineTo(nw * 0.6, -nh * 0.6 + nh * 1.2 * Math.min(1, diagCut));
      ctx.lineTo(-nw * 0.6 + nw * 1.2 * Math.min(1, diagCut), nh * 0.6);
      ctx.lineTo(-nw * 0.6, nh * 0.6);
      ctx.closePath();
      ctx.clip();
    }

    // Main paper drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.46)';
    ctx.shadowBlur = Math.max(8, nh * 0.09);
    ctx.shadowOffsetX = -nh * 0.02;
    ctx.shadowOffsetY = nh * 0.04;
    ctx.fillStyle = cfg.notePaperColor || '#f5ecda';
    tracePoly(ctx, pts, nw, nh);
    ctx.fill();
    ctx.restore();

    // Soft warm-peach / cream archival gradient matching Screenshot 5 paper glow!
    ctx.save();
    tracePoly(ctx, pts, nw, nh);
    ctx.clip();
    const pg = ctx.createRadialGradient(-nw * 0.12, -nh * 0.10, nw * 0.08, 0, 0, nw * 0.65);
    pg.addColorStop(0, 'rgba(255, 250, 240, 0.98)');
    pg.addColorStop(0.65, 'rgba(246, 224, 198, 0.96)');
    pg.addColorStop(1, 'rgba(222, 186, 152, 0.95)');
    ctx.fillStyle = pg;
    ctx.fillRect(-nw * 0.5, -nh * 0.5, nw, nh);

    // Editable calligraphic script name + red italic subtitle (NO pen!)
    const lines = String(cfg.noteTitle || 'William Henry\nJohnson').split(/\n|\\n/);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#24201c';
    const mainSz = nh * 0.21;
    ctx.font = `600 ${mainSz.toFixed(1)}px 'Caveat', 'Segoe Print', 'Bradley Hand', 'Brush Script MT', cursive`;
    lines.forEach((ln, idx) => {
      const ly = -nh * 0.09 + idx * (mainSz * 0.96);
      ctx.fillText(ln, -nw * 0.03, ly);
    });
    if (cfg.noteSub) {
      const subSz = nh * 0.145;
      ctx.fillStyle = cfg.noteSubColor || '#c83b44';
      ctx.font = `italic 600 ${subSz.toFixed(1)}px 'Caveat', 'Segoe Print', 'Bradley Hand', cursive`;
      ctx.fillText(cfg.noteSub, nw * 0.14, nh * 0.24);
    }
    ctx.restore();
    ctx.restore();

    // Active curled paper underside flap riding the diagonal fold seam (exact CC Page Turn look!)
    if (f > 0.04 && f < 0.98) {
      const seamP = Math.sin(f * Math.PI);
      const fx = mix(-nw * 0.18, nw * 0.38, f);
      const fy = mix(-nh * 0.16, nh * 0.38, f);
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(-0.74);
      const flapW = nw * 0.56;
      const flapH = nh * 0.24 * seamP;
      const fg = ctx.createLinearGradient(0, -flapH, 0, flapH * 0.3);
      fg.addColorStop(0, 'rgba(182, 152, 128, 0.92)');
      fg.addColorStop(0.55, 'rgba(248, 232, 214, 0.96)');
      fg.addColorStop(1, 'rgba(20, 14, 8, 0.34)');
      ctx.fillStyle = fg;
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 10;
      ctx.fillRect(-flapW * 0.5, -flapH * 0.5, flapW, Math.max(4, flapH));
      ctx.restore();
    }

    // Two matte black masking tape strips: right leads from drop-in, left snaps down during fold!
    drawTape(nw * 0.42, -nh * 0.42, -1.24, nw * 0.26, nh * 0.11, 1.0);
    drawTape(-nw * 0.44, -nh * 0.34, 0.64, nw * 0.26, nh * 0.11, leftTapeP);
  }

  // Exact CV-measured Cabinet Portrait + Drop/Hinge Flip Note + Unified 3D Zoom + Rack-Focus Haze Finale!
  function drawFinalePortrait(ctx, w, h, sec, portraitImg, noteImg, cfg, layers, capture) {
    if (cfg.finaleOn === 'Off' || !ready(portraitImg) || sec < 5.46) return;
    const portL = layers['finale-portrait'] || {};
    if (portL.hidden) return;

    const ldx = Number(portL.x || 0) * w;
    const ldy = Number(portL.y || 0) * h;
    const lsc = Number(portL.scale ?? 1);

    // Smooth entry from right (5.46s -> 6.85s) easing cleanly into unified 3D zoom!
    const enterP = smoother(clamp((sec - 5.46) / 1.38));
    const zoomRaw = evalPchip(FIN_ZOOM_T, FIN_ZOOM_S, sec);
    const zoom = 1 + (zoomRaw - 1) * cfg.finaleZoom;

    const aspect = portraitImg.naturalWidth / Math.max(1, portraitImg.naturalHeight);
    const baseH = h * 0.87 * cfg.cardScale * lsc;
    const baseW = baseH * aspect;
    const dw = baseW * zoom;
    const dh = baseH * zoom;

    const focX = evalPchip(FIN_ZOOM_T, FIN_FOC_X, sec);
    const focY = evalPchip(FIN_ZOOM_T, FIN_FOC_Y, sec);
    const cx = w * mix(1.20, focX, enterP) + ldx;
    const cy = h * mix(0.56, focY, enterP) + (zoom - 1) * dh * 0.215 + ldy;

    const baseAng = mix(-0.024, -0.008, smoother(clamp((sec - 6.85) / 2.8))) * cfg.cardTilt;

    // Measured optical rack-focus blur onto portrait face (lap_var 307 -> 105 while note stays RAZOR-SHARP!)
    const rackP = smoother(clamp((sec - 7.35) / 2.75));
    const faceBlurPx = rackP * 3.1;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(baseAng);

    const r = Math.max(4, Math.min(18, dw * 0.016));
    const roundRectPath = (x, y, rw, rh, rad) => {
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + rw - rad, y);
      ctx.quadraticCurveTo(x + rw, y, x + rw, y + rad);
      ctx.lineTo(x + rw, y + rh - rad);
      ctx.quadraticCurveTo(x + rw, y + rh, x + rw - rad, y + rh);
      ctx.lineTo(x + rad, y + rh);
      ctx.quadraticCurveTo(x, y + rh, x, y + rh - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
      ctx.closePath();
    };

    if (cfg.shadow > 0.01) {
      ctx.save();
      ctx.shadowColor = `rgba(${hexToRgb(cfg.shadowColor, '6, 4, 2')}, ${(0.78 * clamp(cfg.shadow, 0, 1.3)).toFixed(3)})`;
      ctx.shadowBlur = h * 0.048;
      ctx.shadowOffsetX = -w * 0.010;
      ctx.shadowOffsetY = h * 0.026;
      ctx.fillStyle = '#c8c3b2';
      roundRectPath(-dw * 0.5, -dh * 0.5, dw, dh, r);
      ctx.fill();
      ctx.restore();
    }

    // Portrait card with subtle curved top bevel + rack-focus depth blur + atmospheric creamy glow haze!
    ctx.save();
    const rim = Math.max(2, dw * 0.008);
    ctx.fillStyle = '#d4cfbe';
    roundRectPath(-dw * 0.5 - rim, -dh * 0.5 - rim, dw + rim * 2, dh + rim * 2, r + rim * 0.5);
    ctx.fill();

    roundRectPath(-dw * 0.5, -dh * 0.5, dw, dh, r);
    ctx.clip();
    const lookF = photoFilterForLook(cfg.look);
    const blurPart = faceBlurPx > 0.15 ? `blur(${faceBlurPx.toFixed(1)}px)` : '';
    const combF = [lookF !== 'none' ? lookF : '', blurPart].filter(Boolean).join(' ');
    if (typeof ctx.filter === 'string' && combF) ctx.filter = combF;
    ctx.drawImage(portraitImg, -dw * 0.5, -dh * 0.5, dw, dh);
    if (typeof ctx.filter === 'string') ctx.filter = 'none';

    // Soft atmospheric creamy haze ("clouding" tightly around upper face & note — keeps black suit rich & deep!)
    if (rackP > 0.02) {
      const haze = ctx.createRadialGradient(-dw * 0.10, -dh * 0.30, dw * 0.03, 0, -dh * 0.24, dw * 0.44);
      haze.addColorStop(0, `rgba(220, 214, 194, ${(0.14 * rackP).toFixed(3)})`);
      haze.addColorStop(0.55, `rgba(196, 190, 170, ${(0.06 * rackP).toFixed(3)})`);
      haze.addColorStop(1, 'rgba(180, 176, 158, 0)');
      ctx.fillStyle = haze;
      ctx.fillRect(-dw * 0.5, -dh * 0.5, dw, dh);
    }

    drawCracksAndWear(ctx, dw, dh, dh, 907, cfg.cracksOn === 'Clean (None)' ? 'Clean (None)' : 'Subtle Creases', cfg.crackAmount * 0.72, cfg.crackColor, 0.2);
    ctx.restore();

    if (capture) {
      capture({
        id: 'finale-portrait',
        label: 'Cabinet Portrait Finale',
        x: cx,
        y: cy,
        width: Math.min(w, dw),
        height: Math.min(h, dh),
        rotation: baseAng,
        visible: true,
        image: portraitImg
      });
    }

    // 3. RAZOR-SHARP Taped Signature Note: Drop from top -> Right-tape pin -> Diagonal Flip-Open (user's red arrow!)
    const noteL = layers['signed-note'] || {};
    if (cfg.noteStyle !== 'Off' && !noteL.hidden && sec >= 6.18) {
      const dropP = smoother(clamp((sec - 6.18) / 0.44));      // drops from above screen to top-right anchor
      const unfoldP = smoother(clamp((sec - 6.56) / 0.52));    // unfolds diagonally along red arrow!
      const leftTapeP = smoother(clamp((sec - 6.72) / 0.18));  // left black tape strip seals down!

      const nldx = Number(noteL.x || 0) * w;
      const nldy = Number(noteL.y || 0) * h;
      const nlsc = Number(noteL.scale ?? 1);

      // Final anchored position right beside his right cheek (face 100% clear!)
      const targetX = dw * 0.29 + nldx;
      const targetY = -dh * 0.235 + nldy;
      // Drop from above-left -> pin at top-right tape corner -> settle flat at -4 deg!
      const nx = mix(dw * 0.12, targetX, dropP);
      const ny = mix(-dh * 0.68, targetY, dropP);
      const nRot = mix(-0.34, -0.065, smoother(clamp((sec - 6.18) / 0.80)));
      const nw = dw * 0.56 * nlsc;

      ctx.save();
      ctx.translate(nx, ny);
      ctx.rotate(nRot);

      let nh = nw * 0.62;
      if (cfg.noteStyle === 'Taped Paper Cutout (Image)' && ready(noteImg)) {
        nh = nw * (noteImg.naturalHeight / Math.max(1, noteImg.naturalWidth));
        ctx.scale(mix(0.82, 1.0, unfoldP), mix(0.32, 1.0, unfoldP));
        ctx.shadowColor = 'rgba(0, 0, 0, 0.44)';
        ctx.shadowBlur = Math.max(6, dh * 0.025);
        ctx.shadowOffsetX = -dw * 0.008;
        ctx.shadowOffsetY = dh * 0.016;
        ctx.drawImage(noteImg, -nw * 0.5, -nh * 0.5, nw, nh);
      } else {
        drawProceduralSignedNote(ctx, nw, nh, cfg, unfoldP, leftTapeP);
      }
      ctx.restore();

      if (capture) {
        capture({
          id: 'signed-note',
          label: 'Taped Signature Note',
          x: cx + nx,
          y: cy + ny,
          width: nw,
          height: nh,
          rotation: baseAng + nRot,
          visible: true,
          image: cfg.noteStyle === 'Taped Paper Cutout (Image)' ? noteImg : undefined
        });
      }
    }

    ctx.restore();
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const presetName = PRESET_NAMES.includes(c.sasPreset) ? c.sasPreset : PRESET_NAMES[0];
    const preset = PRESETS[presetName];
    const basePreset = PRESETS[PRESET_NAMES[0]];
    const pick = (rawVal, key) => (rawVal === undefined || rawVal === null || rawVal === '' || (presetName !== PRESET_NAMES[0] && rawVal === basePreset[key])) ? preset[key] : rawVal;

    const motion = MOTION_PRESETS.includes(c.sasMotion) ? c.sasMotion : MOTION_PRESETS[0];
    const parallax = clamp(Number(c.sasParallax ?? 1.50), 0.8, 2.0);
    const pace = clamp(Number(c.sasScrollSpeed ?? 1.0), 0.5, 1.6);
    const normT = clamp(time, 0, 1);

    const finaleOn = pick(c.sasFinaleOn, 'finaleOn') || 'On';
    const hasFinale = finaleOn !== 'Off' && motion !== 'Pause on Hero Print';
    const effDur = hasFinale ? DURATION : GALLERY_END;

    let effT = normT;
    if (motion === 'Reverse Scroll (L→R)') effT = 1 - normT;
    const secTotal = effT * effDur * pace;
    const secClamped = Math.min(effDur, effT * effDur);
    const secGallery = Math.min(GALLERY_END, secClamped);

    const cfg = {
      look: PHOTO_LOOKS.includes(pick(c.sasLook, 'look')) ? pick(c.sasLook, 'look') : PHOTO_LOOKS[0],
      entrance: ENTRANCE_STYLES.includes(c.sasEntrance) ? c.sasEntrance : ENTRANCE_STYLES[0],
      tearStyle: TEAR_STYLES.includes(c.sasTearStyle) ? c.sasTearStyle : TEAR_STYLES[0],
      frameCurve: clamp(Number(c.sasFrameCurve ?? 1.0), 0, 2.0),
      tearAmount: clamp(Number(c.sasTearAmount ?? 1.0), 0, 1.8),
      borderWidth: clamp(Number(c.sasBorderWidth ?? 1.0), 0, 2.2),
      paperColor: pick(c.sasPaperColor, 'paperColor'),
      cracksOn: CRACK_STYLES.includes(pick(c.sasCracksOn, 'cracksOn')) ? pick(c.sasCracksOn, 'cracksOn') : CRACK_STYLES[0],
      crackAmount: clamp(Number(c.sasCrackAmount ?? 0.90), 0, 1.8),
      crackColor: c.sasCrackColor || '#f8f2e6',
      cardScale: clamp(Number(c.sasCardScale ?? 1.0), 0.7, 1.25),
      cardTilt: clamp(Number(c.sasCardTilt ?? 1.0), 0, 2.0),
      shadow: clamp(Number(c.sasShadow ?? 0.85), 0, 1.4),
      shadowColor: c.sasShadowColor || '#060402',
      handOn: c.sasHandOn || preset.handOn || 'On',
      handTint: HAND_TINTS.includes(c.sasHandTint) ? c.sasHandTint : HAND_TINTS[0],
      handOpacity: clamp(Number(c.sasHandOpacity ?? 0.96), 0, 1),
      handBlur: clamp(Number(c.sasHandBlur ?? 3.4), 0, 12),
      handScale: clamp(Number(c.sasHandScale ?? 1.0), 0.6, 1.6),
      embers: clamp(Number(c.sasEmbers ?? 1.0), 0, 1.8),
      emberColor: pick(c.sasEmberColor, 'emberColor'),
      dust: clamp(Number(c.sasDust ?? 0.90), 0, 1.6),
      vignette: clamp(Number(c.sasVignette ?? 0.75), 0, 1.5),
      finaleOn,
      noteStyle: NOTE_STYLES.includes(c.sasNoteStyle) ? c.sasNoteStyle : NOTE_STYLES[0],
      noteTitle: c.sasNoteTitle ?? 'William Henry\nJohnson',
      noteSub: c.sasNoteSub ?? 'handicapped',
      notePaperColor: c.sasNotePaperColor || '#f5ecda',
      noteSubColor: c.sasNoteSubColor || '#c83b44',
      finaleZoom: clamp(Number(c.sasFinaleZoom ?? 1.0), 0.6, 1.35)
    };

    const p4Url = c.sasPhoto4 || preset.p4 || '';
    const imgs = {
      wood: loadImage(c.sasWoodWall || root + 'wood-wall.webp'),
      hand: loadImage(c.sasHand || root + 'hand-cutout.webp'),
      p1: loadImage(c.sasPhoto1 || preset.p1),
      p2: loadImage(c.sasPhoto2 || preset.p2),
      p3: loadImage(c.sasPhoto3 || preset.p3),
      p4: p4Url ? loadImage(p4Url) : null,
      finalePortrait: loadImage(c.sasFinalePortrait || root + 'william-portrait.webp'),
      signedNote: loadImage(c.sasSignedNote || root + 'signed-note.webp')
    };

    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = c.impactLayers || {};

    const hasP4 = !!(p4Url && ready(imgs.p4));
    const isFourCard = preset.cardCount === 4 || hasP4;
    const camTs = isFourCard ? CAM_T_4 : CAM_T_3;
    const camXs = isFourCard ? CAM_X_4 : CAM_X_3;
    const endX = isFourCard ? 3.72 : 2.86;

    let camX, camVel;
    if (motion === 'Smooth Museum Glide') {
      camX = mix(-0.18, endX + 0.16, Math.min(1, secGallery / GALLERY_END));
      camVel = (endX + 0.34) / GALLERY_END;
    } else if (motion === 'Pause on Hero Print') {
      const heroX = isFourCard ? 3.72 : 2.78;
      const p = smoother(clamp(normT / 0.72));
      camX = mix(0.25, heroX, p) + (normT - 0.72) * 0.04;
      camVel = normT < 0.72 ? 1.1 : 0.08;
    } else {
      camX = evalPchip(camTs, camXs, secGallery);
      const dtEps = 0.04;
      const cx2 = evalPchip(camTs, camXs, Math.min(GALLERY_END, secGallery + dtEps));
      camVel = (cx2 - camX) / dtEps;
    }

    // Measured unified 3D pinhole background zoom (0.48x depth growth around SAME vanishing point as portrait!)
    const finFocX = hasFinale && secClamped > 6.35 ? evalPchip(FIN_ZOOM_T, FIN_FOC_X, secClamped) : 0.50;
    const finFocY = hasFinale && secClamped > 6.35 ? evalPchip(FIN_ZOOM_T, FIN_FOC_Y, secClamped) : 0.50;
    const finZoomBg = hasFinale && secClamped > 6.35 ? (1 + (evalPchip(FIN_ZOOM_T, FIN_ZOOM_S, secClamped) - 1) * 0.48 * cfg.finaleZoom) : 1.0;

    // 1. Far wood wall backdrop (locked to same 3D camera vanishing point!)
    const wallL = layers['wood-wall'] || {};
    if (!wallL.hidden) {
      drawWoodWall(ctx, imgs.wood, w, h, camX / parallax + Number(wallL.x || 0), cfg.vignette, finZoomBg, finFocX, finFocY);
      if (capture) {
        capture({ id: 'wood-wall', label: 'Wooden Table Backdrop', x: w * 0.5, y: h * 0.5, width: w, height: h, visible: true, image: imgs.wood });
      }
    } else {
      ctx.fillStyle = '#120d08';
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Archival inward-bowed torn-edge photo prints (exit smoothly off-left before finale portrait!)
    const cards = [
      { id: 'photo-1', label: 'Archive Photo 1', img: imgs.p1, wx: 0.88, yFrac: 0.545, hFrac: 0.79, tiltDeg:  1.1, seed: 103, notchedLeft: false },
      { id: 'photo-2', label: 'Archive Photo 2', img: imgs.p2, wx: 1.84, yFrac: 0.555, hFrac: 0.77, tiltDeg:  0.8, seed: 241, notchedLeft: false },
      { id: 'photo-3', label: 'Archive Photo 3', img: imgs.p3, wx: 2.78, yFrac: 0.535, hFrac: 0.76, tiltDeg: -1.6, seed: 389, notchedLeft: true  }
    ];
    if (hasP4) {
      cards.push({ id: 'photo-4', label: 'Archive Photo 4', img: imgs.p4, wx: 3.72, yFrac: 0.54, hFrac: 0.76, tiltDeg: 1.0, seed: 521, notchedLeft: true });
    }

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const screenCx = 0.50 + (card.wx - camX);
      drawTornPrint(ctx, w, h, card.img, card, screenCx, camVel, cfg, layers[card.id], capture);
    }

    // 3. Extended Cabinet Portrait + Taped Signature Note + 3.22x Zoom Finale (31:40.25 -> 31:44.85!)
    if (hasFinale) {
      drawFinalePortrait(ctx, w, h, secClamped, imgs.finalePortrait, imgs.signedNote, cfg, layers, capture);
    }

    // 4. Foreground hand pushing prints
    drawForegroundHand(ctx, w, h, imgs.hand, secGallery, isFourCard, hasP4, cfg, layers['foreground-hand'], capture);

    // 5. Drifting embers + 35mm grain
    drawEmbers(ctx, w, h, secTotal, cfg.embers, cfg.emberColor, capture);
    applyFilmFinish(ctx, w, h, secTotal, cfg.dust);
  }

  window.SideshowArchiveScroll = {
    id: 'sideshow-archive-scroll',
    duration: DURATION,
    fields,
    draw
  };
})();
