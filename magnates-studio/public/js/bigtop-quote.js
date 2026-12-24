(() => {
  const root = '/assets/bigtop-quote/';
  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  // C2-continuous smootherstep (zero velocity AND zero acceleration kink at start & end — silky AE Easy-Ease!)
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeOut = t => { const x = clamp(t); return 1 - Math.pow(1 - x, 3); };
  // After Effects-style exponential ease-out (fast initial zoom pull, buttery deceleration!)
  const easeOutExpo = t => { const x = clamp(t); return x === 1 ? 1 : 1 - Math.pow(2, -9 * x); };
  const easeInOut = t => { const x = clamp(t); return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2; };
  // C1-continuous monotone cubic Hermite (PCHIP) spline — zero overshoot, zero kinks, zero dead zones!
  function evalPchip(ks, vs, t) {
    const n = ks.length;
    if (t <= ks[0]) return vs[0];
    if (t >= ks[n - 1]) return vs[n - 1];
    // Compute secant slopes
    const d = new Array(n - 1);
    const h = new Array(n - 1);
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
    const h00 = 2 * s3 - 3 * s2 + 1;
    const h10 = s3 - 2 * s2 + s;
    const h01 = -2 * s3 + 3 * s2;
    const h11 = s3 - s2;
    return h00 * vs[idx] + h10 * h[idx] * m[idx] + h01 * vs[idx + 1] + h11 * h[idx] * m[idx + 1];
  }

  // Stage 2 optimized 3D PCHIP spline (62.0s at 0.67 -> 63.5s at 0.59 -> 64.45s whip -> 65.2-66.5s at 0.22)
  const CAM_K   = [0.00, 0.045, 0.11, 0.22, 0.32, 0.38, 0.45, 0.56, 1.00];
  const CAM_PAN = [0.00, 0.004, 0.012, 0.085, 0.165, 0.445, 0.825, 0.960, 1.00];
  const CAM_Y   = [0.00, -0.008, -0.018, -0.032, -0.038, -0.022, -0.002, 0.008, 0.014];
  const CAM_Z   = [1.18, 1.08, 1.00, 0.96, 0.95, 1.08, 1.22, 1.29, 1.33];

  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));

  const PRESETS = [
    'Full Story (Hero → Quote)',
    'Hero Big Top Only',
    'Quote Frame Only',
    'Ada Lovelace — Calculating Engine',
    'Marie Curie — Radium Laboratory',
    'Nikola Tesla — Electrical Laboratory'
  ];

  // Portrait figure presets using the exact same C1 3D PCHIP camera spline motion & reference end composition!
  const PORTRAIT_PRESETS = {
    'Ada Lovelace — Calculating Engine': {
      id: 'ada',
      bg: root + 'presets/bg-ada.webp',
      subject: root + 'presets/ada.webp',
      subtitle: 'The calculating engine',
      title: 'Ada Lovelace',
      particleRgb: [255, 224, 152],
      tintRgba: 'rgba(235, 178, 96, 0.06)',
      vigRgba: 'rgba(18, 10, 4, 0.42)',
      subjH: 0.96,
      subjTop: 0.055,
      subjX: 0.505,
      bloomRgb: 'rgba(255, 210, 128, 0.22)'
    },
    'Marie Curie — Radium Laboratory': {
      id: 'curie',
      bg: root + 'presets/bg-curie.webp',
      subject: root + 'presets/curie.webp',
      subtitle: 'The radium laboratory',
      title: 'Marie Curie',
      particleRgb: [250, 240, 212],
      tintRgba: 'rgba(218, 200, 168, 0.05)',
      vigRgba: 'rgba(16, 13, 10, 0.38)',
      subjH: 0.97,
      subjTop: 0.045,
      subjX: 0.495,
      bloomRgb: 'rgba(245, 232, 198, 0.18)'
    },
    'Nikola Tesla — Electrical Laboratory': {
      id: 'tesla',
      bg: root + 'presets/bg-tesla.webp',
      subject: root + 'presets/tesla.webp',
      subtitle: 'The electrical laboratory',
      title: 'Nikola Tesla',
      particleRgb: [145, 195, 255],
      tintRgba: 'rgba(72, 118, 235, 0.07)',
      vigRgba: 'rgba(4, 6, 16, 0.46)',
      subjH: 0.98,
      subjTop: 0.032,
      subjX: 0.495,
      bloomRgb: 'rgba(120, 168, 255, 0.26)'
    }
  };
  const WIPE_DIRS = ['Right to Left', 'Left to Right', 'Top to Bottom', 'Bottom to Top'];

  const DEFAULT_QUOTE = [
    '“I DON’T CARE WHAT THE',
    'NEWSPAPERS SAY ABOUT ME…',
    'AS LONG AS THEY SPELL',
    'MY NAME RIGHT.”'
  ].join('\n');

  const stageFields = [
    ['btPreset', 'Scene preset', PRESETS],
    ['btEnableIntro', '0:59 Money burst intro', ['On', 'Off']],
    ['btIntroWord1', 'Intro word 1 (0:59)', 'MEANS'],
    ['btIntroWord2', 'Intro word 2 (1:00)', 'NECESSARY'],
    ['btQuote', 'Quote text (newlines split lines)', DEFAULT_QUOTE],
    ['btAuthor', 'Attribution', '— P. T. Barnum'],
    ['btQuoteColor', 'Quote color', '#fff2cf'],
    ['btShowman', 'Replace hero cutout', 'image', null, null, ''],
    ['btTent', 'Replace circus tent', 'image', null, null, ''],
    ['btSky', 'Replace sunset sky', 'image', null, null, ''],
    ['btWipeDirection', 'Dark wipe direction', WIPE_DIRS],
    ['btWipeOpacity', 'Wipe opacity', 0, 1, 0.02, 0.96],
    ['btScrim', 'Wipe darkness', 0, 1, 0.02, 0.92],
    ['btWipeSpeed', 'Wipe speed', 0.4, 2.5, 0.05, 1.0],
    ['btWipeSoftness', 'Wipe edge softness', 0.1, 1.0, 0.02, 0.56],
    ['btWipeNoise', 'Wipe smoky noise', 0, 1.0, 0.02, 0.85],
    ['btDepth', '2.5D parallax depth', 0, 2, 0.05, 1.15],
    ['btDust', 'Floating golden dust', 0, 1.5, 0.05, 1.0],
    ['btPanStart', 'Pan & wipe start', 0.10, 0.60, 0.01, 0.325]
  ];

  // Deterministic floating golden dust motes
  const DUST = Array.from({ length: 44 }, (_, i) => {
    const h1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    const h2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
    const h3 = Math.sin(i * 419.2 + 91.7) * 43758.5453;
    const r1 = h1 - Math.floor(h1);
    const r2 = h2 - Math.floor(h2);
    const r3 = h3 - Math.floor(h3);
    return {
      x: r1,
      y: r2,
      size: 1.0 + (i % 4) * 0.72,
      speed: 0.06 + r3 * 0.16,
      drift: (r1 - 0.5) * 0.09,
      phase: r2 * Math.PI * 2
    };
  });

  // Procedural rolling dark cloud puffs along the feathered wipe edge (30 layered puffs)
  const SMOKE_PUFFS = Array.from({ length: 30 }, (_, i) => {
    const h1 = Math.sin(i * 91.7 + 17.3) * 43758.5453;
    const h2 = Math.sin(i * 173.3 + 41.9) * 43758.5453;
    const h3 = Math.sin(i * 251.1 + 73.7) * 43758.5453;
    const r1 = h1 - Math.floor(h1);
    const r2 = h2 - Math.floor(h2);
    const r3 = h3 - Math.floor(h3);
    return {
      along: (i + 0.5) / 30 + (r1 - 0.5) * 0.08,
      jitter: (r2 - 0.35) * 0.22,
      radius: 0.14 + r3 * 0.19,
      speed: 0.35 + r2 * 0.75,
      phase: r1 * Math.PI * 2,
      density: 0.72 + r3 * 0.28
    };
  });

  function drawCover(ctx, img, w, h, scale = 1, ox = 0, oy = 0) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = w / h;
    let dw, dh;
    if (ir > cr) { dh = h * scale; dw = dh * ir; }
    else { dw = w * scale; dh = dw / ir; }
    ctx.drawImage(img, (w - dw) * 0.5 + ox, (h - dh) * 0.5 + oy, dw, dh);
  }

  // Procedural horizontal (or directional) smoky dark wipe drawn BEHIND the character and quote!
  function drawProceduralDarkWipe(ctx, w, h, progress, t, { direction, opacity, darkness, softness, noise }) {
    if (progress <= 0.004 || opacity <= 0.004 || darkness <= 0.004) return;
    const effAlpha = clamp(opacity * Math.min(1, darkness * 1.06), 0, 1);
    const feather = clamp(softness, 0.08, 1.0) * 0.36;
    // v22: Keep feather tight on leading edge so wMid behind Barnum stays golden until he sweeps well left!
    const targetStop = direction === 'Right to Left' ? 0.30 : 0.70;
    const front = direction === 'Right to Left'
      ? mix(1.18, targetStop, progress)
      : direction === 'Left to Right'
        ? mix(-0.18, targetStop, progress)
        : direction === 'Top to Bottom'
          ? mix(-0.18, 0.86, progress)
          : mix(1.18, 0.14, progress);

    // Rich dark espresso-umber cloud tone (matches REF 65.20s/66.50s velvety dark matte — neither pure black nor muddy brown)
    const r = Math.round(mix(34, 15, darkness));
    const g = Math.round(mix(19, 8, darkness));
    const b = Math.round(mix(9, 4, darkness));

    ctx.save();
    // Gentle diagonal slant matching the soft organic cloud whip right behind Barnum's shoulder
    const slant = w * 0.085;
    let grad;
    if (direction === 'Right to Left') {
      grad = ctx.createLinearGradient(w * (front - feather * 0.62) - slant * 0.5, 0, w * (front + feather * 0.96) + slant * 0.5, h * 0.28);
      grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
      grad.addColorStop(0.26, `rgba(${r},${g},${b},${(effAlpha * 0.30).toFixed(3)})`);
      grad.addColorStop(0.60, `rgba(${r},${g},${b},${(effAlpha * 0.80).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${r},${g},${b},${(effAlpha * 0.985).toFixed(3)})`);
    } else if (direction === 'Left to Right') {
      grad = ctx.createLinearGradient(w * (front + feather * 0.62) + slant * 0.5, 0, w * (front - feather * 0.96) - slant * 0.5, h * 0.28);
      grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
      grad.addColorStop(0.26, `rgba(${r},${g},${b},${(effAlpha * 0.30).toFixed(3)})`);
      grad.addColorStop(0.60, `rgba(${r},${g},${b},${(effAlpha * 0.80).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${r},${g},${b},${(effAlpha * 0.985).toFixed(3)})`);
    } else if (direction === 'Top to Bottom') {
      grad = ctx.createLinearGradient(0, h * (front + feather * 0.7), 0, h * (front - feather * 1.1));
      grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},${(effAlpha * 0.98).toFixed(3)})`);
    } else {
      grad = ctx.createLinearGradient(0, h * (front - feather * 0.7), 0, h * (front + feather * 1.1));
      grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},${(effAlpha * 0.98).toFixed(3)})`);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Billowing multi-layered dark espresso cloud puffs whipping horizontally across the moving front
    if (noise > 0.02) {
      const horiz = direction === 'Right to Left' || direction === 'Left to Right';
      const dirSign = direction === 'Right to Left' || direction === 'Bottom to Top' ? 1 : -1;
      for (let i = 0; i < SMOKE_PUFFS.length; i++) {
        const p = SMOKE_PUFFS[i];
        const drift = Math.sin(t * Math.PI * 2.0 * p.speed + p.phase) * 0.04;
        const cx = horiz
          ? (front + dirSign * p.jitter * feather * 2.25 + drift) * w
          : (p.along + drift) * w;
        const cy = horiz
          ? (p.along + drift * 0.5) * h
          : (front + dirSign * p.jitter * feather * 2.25 + drift) * h;
        const rad = p.radius * Math.max(w, h) * (0.76 + feather * 1.1);
        const pa = effAlpha * noise * 0.66 * p.density * (0.76 + 0.24 * Math.sin(t * 5.2 + p.phase));
        const pg = ctx.createRadialGradient(cx, cy, rad * 0.06, cx, cy, rad);
        pg.addColorStop(0, `rgba(${r},${g},${b},${Math.min(0.92, pa).toFixed(3)})`);
        pg.addColorStop(0.45, `rgba(${r},${g},${b},${Math.min(0.80, pa * 0.56).toFixed(3)})`);
        pg.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Deterministic 48 swirling vintage dollar bills for the 0:59–1:01 kinetic title burst
  const INTRO_BILLS = Array.from({ length: 48 }, (_, i) => {
    const h1 = Math.sin(i * 113.1 + 19.7) * 43758.5453;
    const h2 = Math.sin(i * 227.3 + 53.9) * 43758.5453;
    const h3 = Math.sin(i * 349.7 + 89.3) * 43758.5453;
    const h4 = Math.sin(i * 467.9 + 31.1) * 43758.5453;
    const r1 = h1 - Math.floor(h1);
    const r2 = h2 - Math.floor(h2);
    const r3 = h3 - Math.floor(h3);
    const r4 = h4 - Math.floor(h4);
    return {
      angle: r1 * Math.PI * 2,
      baseR: 0.08 + Math.pow(r2, 0.85) * 0.62,
      speed: 0.35 + r3 * 0.55,
      spin: (r4 - 0.5) * 4.5,
      rot0: r3 * Math.PI * 2,
      flipSpeed: 1.5 + r2 * 2.5,
      size: 0.085 + r4 * 0.115,
      variant: i % 2,
      front: i >= 26
    };
  });

  function drawMoneyBurstIntro(ctx, w, h, it, word1, word2, billA, billB, manImg, capture) {
    // 1. Warm dark sepia circus-poster background with faint radial sunburst & dark ring medallion
    ctx.save();
    const bgG = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.04, w * 0.5, h * 0.5, w * 0.68);
    bgG.addColorStop(0, '#8d5b2d');
    bgG.addColorStop(0.42, '#4a2912');
    bgG.addColorStop(0.78, '#1e0f06');
    bgG.addColorStop(1, '#090402');
    ctx.fillStyle = bgG;
    ctx.fillRect(0, 0, w, h);

    // Subtle rotating sunburst rays
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(it * 0.14);
    ctx.fillStyle = 'rgba(255, 200, 110, 0.06)';
    const rayCount = 16;
    for (let i = 0; i < rayCount; i++) {
      const a0 = (i / rayCount) * Math.PI * 2;
      const a1 = a0 + Math.PI / rayCount * 0.72;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, Math.max(w, h) * 0.85, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Subtle central vintage circus poster medallion / Barnum silhouette ghost behind the burst
    ctx.save();
    ctx.strokeStyle = 'rgba(18, 9, 4, 0.65)';
    ctx.lineWidth = Math.max(18, h * 0.065);
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.50, h * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    if (manImg && manImg.complete && manImg.naturalWidth) {
      ctx.globalAlpha = 0.28;
      ctx.filter = 'sepia(0.85) brightness(0.65) contrast(1.25)';
      const gh = h * 0.76;
      const gw = gh * (manImg.naturalWidth / manImg.naturalHeight);
      ctx.drawImage(manImg, w * 0.5 - gw * 0.5, h * 0.18, gw, gh);
    }
    ctx.restore();

    const drawBills = (frontPass) => {
      for (let i = 0; i < INTRO_BILLS.length; i++) {
        const b = INTRO_BILLS[i];
        if (b.front !== frontPass) continue;
        const img = b.variant === 0 ? billA : billB;
        if (!img || !img.complete || !img.naturalWidth) continue;
        const rad = ((b.baseR + it * b.speed * 0.42) % 0.76) + 0.06;
        const ang = b.angle + it * (frontPass ? 0.55 : 0.35);
        const bx = w * 0.5 + Math.cos(ang) * w * rad * 0.92;
        const by = h * 0.5 + Math.sin(ang) * h * rad * 0.85;
        const sc = b.size * (frontPass ? 1.25 : 0.85) * (0.65 + rad * 0.75);
        const bw = w * sc;
        const bh = bw * (img.naturalHeight / img.naturalWidth);
        const tumble = Math.cos(it * b.flipSpeed * Math.PI + b.rot0);
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(b.rot0 + it * b.spin);
        ctx.scale(1, Math.max(0.22, Math.abs(tumble)));
        ctx.globalAlpha = frontPass ? clamp(0.82 - Math.abs(rad - 0.55) * 0.35, 0.4, 0.92) : 0.78;
        ctx.filter = frontPass
          ? 'sepia(0.22) contrast(1.08) brightness(0.96)'
          : 'sepia(0.32) brightness(0.76) contrast(1.05)';
        ctx.drawImage(img, -bw * 0.5, -bh * 0.5, bw, bh);
        ctx.restore();
      }
    };

    // Back layer of swirling dollar bills
    drawBills(false);

    // 2. Punch-swap golden vintage circus title (`MEANS` -> `NECESSARY`)
    const isSecond = it >= 0.35;
    const activeWord = (isSecond ? word2 : word1).trim().toUpperCase();
    const localT = isSecond ? span(it, 0.35, 0.52) : span(it, 0.0, 0.16);
    const punchScale = mix(isSecond ? 1.13 : 1.16, 1.0, easeOutExpo(localT));
    const fontSize = Math.round(h * (activeWord.length > 7 ? 0.185 : 0.215));

    if (activeWord) {
      ctx.save();
      ctx.translate(w * 0.5, h * 0.50);
      ctx.scale(punchScale, punchScale);
      ctx.font = `900 ${fontSize}px "Georgia", "Times New Roman", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      // Heavy espresso shadow & outline
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = Math.round(fontSize * 0.18);
      ctx.shadowOffsetY = Math.round(fontSize * 0.06);
      ctx.strokeStyle = '#1d0d04';
      ctx.lineWidth = Math.max(6, Math.round(fontSize * 0.10));
      ctx.strokeText(activeWord, 0, 0);
      // Warm golden vintage fill gradient
      const tg = ctx.createLinearGradient(0, -fontSize * 0.55, 0, fontSize * 0.55);
      tg.addColorStop(0, '#ffe378');
      tg.addColorStop(0.55, '#f0ae2e');
      tg.addColorStop(1, '#c97816');
      ctx.shadowColor = 'rgba(255, 196, 68, 0.45)';
      ctx.shadowBlur = Math.round(fontSize * 0.22);
      ctx.shadowOffsetY = 0;
      ctx.fillStyle = tg;
      ctx.fillText(activeWord, 0, 0);
      ctx.restore();
    }

    // Foreground swirling dollar bills rushing past the bold title
    drawBills(true);

    // Warm dark cinematic frame vignette matching 0:59–1:01
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.24, w * 0.5, h * 0.5, w * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(0.75, 'rgba(18, 8, 2, 0.48)');
    vig.addColorStop(1, 'rgba(4, 2, 1, 0.90)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    if (capture) {
      capture({
        id: 'intro-title',
        label: `Intro Word (${activeWord})`,
        x: w * 0.5,
        y: h * 0.5,
        width: w * 0.78,
        height: fontSize * 1.35,
        visible: true
      });
    }
    ctx.restore();
  }

  function drawPortraitPreset(ctx, w, h, c, t, pCfg, loadImage) {
    const validUrl = (v, fallback) => (typeof v === 'string' && v.trim() && v !== 'photo' && v !== 'image') ? v : fallback;
    const bgImg = loadImage(validUrl(c.btSky, pCfg.bg));
    const subImg = loadImage(validUrl(c.btShowman, pCfg.subject));
    const depth = Number(c.btDepth ?? 1.15);
    const dustAmt = Number(c.btDust ?? 1.0);
    const wipeSpeed = clamp(Number(c.btWipeSpeed ?? 1.0), 0.35, 3.0);
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = c.impactLayers || {};

    // Reuse the EXACT same C1 3D PCHIP camera spline motion (pull-out -> living glide -> subtle push-in settle!)
    const uCam = clamp(t * Math.max(0.75, Math.min(1.4, wipeSpeed)), 0, 1);
    const camPan = evalPchip(CAM_K, CAM_PAN, uCam);
    const camY = evalPchip(CAM_K, CAM_Y, uCam);
    const camZ = evalPchip(CAM_K, CAM_Z, uCam);
    const introPull = 1 - Math.pow(1 - span(t, 0.0, 0.14), 2.6);

    ctx.save();
    ctx.fillStyle = '#090708';
    ctx.fillRect(0, 0, w, h);

    // 1. Background room (0.50x 2.5D parallax depth — pulls back softly into crisp focus!)
    const bgEdit = layers['preset-bg'];
    const bgZoom = mix(1.16, 1.06, introPull) * mix(1.0, 1.05, smoother(uCam)) * (bgEdit?.scale || 1);
    const bgOx = mix(w * 0.025, -w * 0.025 * depth, camPan) + (bgEdit?.x || 0) * w;
    const bgOy = camY * h * 0.45 * depth + (bgEdit?.y || 0) * h;
    ctx.save();
    if (introPull < 0.96) ctx.filter = `blur(${((1 - introPull) * 4.5).toFixed(1)}px)`;
    drawCover(ctx, bgImg, w, h, bgZoom, bgOx, bgOy);
    ctx.restore();
    if (capture) {
      capture({ id: 'preset-bg', label: pCfg.subtitle, x: w * 0.5 + bgOx, y: h * 0.5 + bgOy, width: w, height: h, visible: true });
    }

    // Subtle atmospheric depth wash behind subject
    ctx.save();
    ctx.fillStyle = pCfg.tintRgba;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // 2. Subject Cutout (1.00x 2.5D parallax depth — smooth rise & gentle living push-in matching reference sheet!)
    if (subImg && subImg.complete && subImg.naturalWidth) {
      const sEdit = layers['preset-subject'];
      const zPulse = mix(1.06, 0.985, introPull) * mix(1.0, 1.045, clamp((camZ - 0.94) / 0.39));
      const sH = h * pCfg.subjH * zPulse * (sEdit?.scale || 1);
      const sW = sH * (subImg.naturalWidth / subImg.naturalHeight);
      const sx = w * (pCfg.subjX + mix(0.055, 0.0, introPull) + mix(0.012, -0.012, camPan)) + (sEdit?.x || 0) * w;
      const sy = h * (pCfg.subjTop + mix(0.06, 0.0, introPull)) + camY * h * 0.55 + (sEdit?.y || 0) * h;

      // Soft rim halation behind portrait shoulders/head
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.24;
      ctx.filter = `blur(${Math.max(8, Math.round(h * 0.022))}px) brightness(1.30)`;
      ctx.drawImage(subImg, sx - sW * 0.5, sy, sW, sH);
      ctx.restore();

      // Main crisp portrait cutout
      ctx.save();
      ctx.drawImage(subImg, sx - sW * 0.5, sy, sW, sH);
      ctx.restore();

      if (capture) {
        capture({ id: 'preset-subject', label: pCfg.title, x: sx, y: sy + sH * 0.5, width: sW, height: sH, visible: true, image: subImg });
      }
    }

    // 3. Lower-left soft gradient scrim + documentary caption matching reference sheet (`media_1798085591950_276e3d21.jpg`)
    const lg = ctx.createLinearGradient(0, h * 0.62, 0, h);
    lg.addColorStop(0, 'rgba(0,0,0,0)');
    lg.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, h * 0.62, w, h * 0.38);

    const subReveal = smoother(span(t, 0.14, 0.32));
    const titleReveal = smoother(span(t, 0.20, 0.42));
    const tEdit = layers['preset-caption'];
    const cx = w * 0.048 + (tEdit?.x || 0) * w;
    const subY = h * 0.818 + (tEdit?.y || 0) * h;
    const titleY = h * 0.888 + (tEdit?.y || 0) * h;
    const subSize = Math.round(h * 0.036 * (tEdit?.scale || 1));
    const titleSize = Math.round(h * 0.068 * (tEdit?.scale || 1));

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    if (subReveal > 0.01) {
      ctx.save();
      ctx.globalAlpha = subReveal * 0.88;
      ctx.filter = subReveal < 0.98 ? `blur(${((1 - subReveal) * 8).toFixed(1)}px)` : 'none';
      ctx.font = `500 ${subSize}px "Georgia", "Segoe UI", sans-serif`;
      ctx.fillStyle = '#ece6da';
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 8;
      ctx.fillText(pCfg.subtitle, cx + (1 - subReveal) * -w * 0.015, subY);
      ctx.restore();
    }
    if (titleReveal > 0.01) {
      ctx.save();
      ctx.globalAlpha = titleReveal;
      ctx.filter = titleReveal < 0.98 ? `blur(${((1 - titleReveal) * 11).toFixed(1)}px)` : 'none';
      ctx.font = `700 ${titleSize}px "Inter", "Segoe UI", "Helvetica Neue", sans-serif`;
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = pCfg.bloomRgb;
      ctx.shadowBlur = 16;
      ctx.fillText(pCfg.title, cx + (1 - titleReveal) * -w * 0.02, titleY);
      ctx.restore();
    }
    ctx.restore();

    if (capture && titleReveal > 0.3) {
      capture({ id: 'preset-caption', label: 'Caption', x: cx + w * 0.16, y: (subY + titleY) * 0.5, width: w * 0.36, height: h * 0.16, visible: true });
    }

    // 4. Floating atmospheric dust / electric sparks
    if (dustAmt > 0.02) {
      const [pr, pg, pb] = pCfg.particleRgb;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < DUST.length; i++) {
        const d = DUST[i];
        const py = (d.y - t * d.speed * 1.1 + 2) % 1;
        const px = (d.x + Math.sin(t * Math.PI * 2 + d.phase) * 0.02 + d.drift * t + 2) % 1;
        const alpha = (0.30 + 0.45 * Math.sin(t * Math.PI * 4 + d.phase)) * Math.min(1.4, dustAmt) * 0.55;
        if (alpha <= 0.02) continue;
        const r = d.size * (h / 540);
        const dg = ctx.createRadialGradient(px * w, py * h, 0, px * w, py * h, r * 2.2);
        dg.addColorStop(0, `rgba(${pr}, ${pg}, ${pb}, ${alpha.toFixed(3)})`);
        dg.addColorStop(1, `rgba(${pr}, ${pg}, ${pb}, 0)`);
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(px * w, py * h, r * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 5. Soft cinematic vignette
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.46, w * 0.28, w * 0.5, h * 0.5, w * 0.78);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, pCfg.vigRgba);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();
  }

  function draw(ctx, w, h, c = {}, time = 0, loadImage) {
    const rawT = clamp(time);
    const preset = PRESETS.includes(c.btPreset) ? c.btPreset : PRESETS[0];
    if (PORTRAIT_PRESETS[preset]) {
      drawPortraitPreset(ctx, w, h, c, rawT, PORTRAIT_PRESETS[preset], loadImage);
      return;
    }
    const enableIntro = preset === 'Full Story (Hero → Quote)' && (c.btEnableIntro !== 'Off');
    // 0:59.0 -> 1:00.90 (`1.90s` of `11.5s` = normalized `0.165`) plays the MEANS / NECESSARY money-burst intro!
    const introCut = enableIntro ? 0.165 : 0.0;
    const validUrl = (v, fallback) => (typeof v === 'string' && v.trim() && v !== 'photo' && v !== 'image') ? v : fallback;
    const manImg = loadImage(validUrl(c.btShowman, root + 'barnum-full.webp'));

    if (enableIntro && rawT < introCut) {
      const billA = loadImage('/assets/final-chapter/billA.png');
      const billB = loadImage('/assets/final-chapter/billB.png');
      const it = span(rawT, 0, introCut);
      drawMoneyBurstIntro(
        ctx, w, h, it,
        String(c.btIntroWord1 ?? 'MEANS'),
        String(c.btIntroWord2 ?? 'NECESSARY'),
        billA, billB, manImg,
        typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null
      );
      return;
    }

    const t = enableIntro ? span(rawT, introCut, 1.0) : rawT;
    const depth = Number(c.btDepth ?? 1.15);
    const scrimAmt = clamp(Number(c.btScrim ?? 0.92), 0, 1);
    const wipeOpacity = clamp(Number(c.btWipeOpacity ?? 0.96), 0, 1);
    const wipeSpeed = clamp(Number(c.btWipeSpeed ?? 1.0), 0.35, 3.0);
    const wipeSoftness = clamp(Number(c.btWipeSoftness ?? 0.56), 0.1, 1.0);
    const wipeNoise = clamp(Number(c.btWipeNoise ?? 0.85), 0, 1.0);
    const wipeDirection = WIPE_DIRS.includes(c.btWipeDirection) ? c.btWipeDirection : 'Right to Left';
    const dustAmt = Number(c.btDust ?? 1.0);
    const panStart = clamp(Number(c.btPanStart ?? 0.325), 0.05, 0.70);
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const layers = c.impactLayers || {};

    const skyImg = loadImage(validUrl(c.btSky, root + 'sunset-sky.webp'));
    const tentImg = loadImage(validUrl(c.btTent, root + 'bigtop-tent-full.webp'));

    // v19: ONE single continuous C1 3D camera spline (PCHIP fitted to real 720p optical flow) — ZERO dead pauses!
    const speedWarp = clamp((t - 0.11) * wipeSpeed + 0.11, 0, 1);
    const introPull = preset === 'Quote Frame Only' ? 1 : (1 - Math.pow(1 - span(t, 0.0, 0.095), 2.8));
    const manEntry = preset === 'Quote Frame Only' ? 1 : (1 - Math.pow(1 - span(t, 0.018, 0.105), 2.6));
    let pan, camYOff, camZ, wipeProg, holdGlide;
    if (preset === 'Hero Big Top Only') {
      pan = evalPchip(CAM_K, CAM_PAN, t * 0.28);
      camYOff = evalPchip(CAM_K, CAM_Y, t * 0.28);
      camZ = evalPchip(CAM_K, CAM_Z, t * 0.28);
      holdGlide = 0;
      wipeProg = 0;
    } else if (preset === 'Quote Frame Only') {
      pan = 1;
      camYOff = 0.014;
      camZ = mix(1.28, 1.32, smoother(t));
      holdGlide = smoother(t);
      wipeProg = 1;
    } else {
      // Shift spline gently if user moves panStart slider away from default 0.32
      const uCam = clamp(speedWarp + (0.32 - panStart) * 0.65, 0, 1);
      pan = evalPchip(CAM_K, CAM_PAN, uCam);
      camYOff = evalPchip(CAM_K, CAM_Y, uCam);
      camZ = evalPchip(CAM_K, CAM_Z, uCam);
      holdGlide = span(uCam, 0.56, 1.0);
      // v22: Couple background dark sweep directly to Barnum's leftward pan so wMid stays bright until Barnum is well left!
      // Exact MP4 measurement: 64.20s wFar=0.41 wMid=0.00 -> 64.40s wOut=0.84 wMid=0.00 -> 64.60s (bPan=0.85) wMid=0.96!
      wipeProg = smoother(span(pan, 0.16, 0.88));
    }

    ctx.save();
    ctx.fillStyle = '#140903';
    ctx.fillRect(0, 0, w, h);

    // 1. Golden Sunset Clouds Sky (0.35x 2.5D parallax, monotonic drift — ZERO sine shake!)
    const skyEdit = layers['sunset-sky'];
    const skyZoom = mix(1.06, 1.14, smoother(t)) * (skyEdit?.scale || 1);
    const skyOx = mix(w * 0.02, -w * 0.062 * depth, pan) - holdGlide * w * 0.008 + (skyEdit?.x || 0) * w;
    const skyOy = mix(h * 0.012, -h * 0.016 * depth, smoother(t)) + (skyEdit?.y || 0) * h;
    drawCover(ctx, skyImg, w, h, skyZoom, skyOx, skyOy);
    if (capture) {
      capture({ id: 'sunset-sky', label: 'Sunset Sky', x: w * 0.5 + skyOx, y: h * 0.5 + skyOy, width: w, height: h, visible: true });
    }

    // Subtle warm sun flare bloom behind center horizon
    const sunX = mix(w * 0.50, w * 0.42, pan);
    const sunY = h * 0.44;
    const sunG = ctx.createRadialGradient(sunX, sunY, w * 0.01, sunX, sunY, w * 0.44);
    sunG.addColorStop(0, 'rgba(255, 234, 168, 0.34)');
    sunG.addColorStop(0.45, 'rgba(245, 148, 36, 0.16)');
    sunG.addColorStop(1, 'rgba(120, 48, 8, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // 2. Full 3-Flag Circus Tent (0.70x 3D perspective depth): crown rim anchored at -0.255*tentH at 61.05s!
    const tentEdit = layers['bigtop-tent'];
    const baseTentZoom = 1.76 * mix(1.0, 0.96, clamp((camZ - 0.94) / 0.38)) * mix(1.02, 0.91, pan);
    const tentZoom = baseTentZoom * mix(2.75, 1.0, introPull) * (tentEdit?.scale || 1);
    const tentH = h * tentZoom;
    const tentW = tentImg?.naturalWidth ? tentH * (tentImg.naturalWidth / tentImg.naturalHeight) : tentH * 1.1;
    const tentCx = mix(w * 0.44, mix(w * 0.258, -w * 0.018, pan), introPull) + (tentEdit?.x || 0) * w;
    const introCrownTop = -0.255 * tentH;
    const tentTop = mix(introCrownTop, -h * 0.042 + camYOff * h * 0.55, introPull) + (tentEdit?.y || 0) * h;
    const tentLeft = tentCx - tentW * 0.5;
    const tentTilt = mix(-0.045, 0, introPull);
    const introBlur = (1 - introPull) * 10.0;
    const tentBlur = Math.max(introBlur, pan * 4.5);

    if (tentImg && tentImg.complete && tentImg.naturalWidth) {
      ctx.save();
      ctx.translate(tentCx, tentTop + tentH * 0.35);
      if (Math.abs(tentTilt) > 0.0005) ctx.rotate(tentTilt);
      if (tentBlur > 0.3) ctx.filter = `blur(${tentBlur.toFixed(1)}px) brightness(0.82)`;
      else ctx.filter = 'brightness(0.80)';
      ctx.drawImage(tentImg, -tentW * 0.5, -tentH * 0.35, tentW, tentH);
      ctx.restore();
      if (capture) {
        capture({ id: 'bigtop-tent', label: 'Circus Tent (Full 3-Flag)', x: tentCx, y: tentTop + tentH * 0.45, width: Math.min(w, tentW * 0.85), height: Math.min(h, tentH * 0.85), visible: true, image: tentImg });
      }
    }

    // Warm golden atmospheric haze BEFORE the dark cloud wipe so it warms the sky & tent without washing out the dark matte!
    if (wipeProg < 0.99) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(255, 194, 98, ${mix(0.09, 0.02, pan).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 3. Procedural Smoky Horizontal Dark Wipe (BEHIND Barnum and Quote so his face stays illuminated!)
    drawProceduralDarkWipe(ctx, w, h, wipeProg, t, {
      direction: wipeDirection,
      opacity: wipeOpacity,
      darkness: scrimAmt,
      softness: wipeSoftness,
      noise: wipeNoise
    });

    // 4. P.T. Barnum Full-Body Cutout driven by the ONE continuous 3D camera spline (1.00x depth, zero dead pauses!)
    if (manImg && manImg.complete && manImg.naturalWidth) {
      const manEdit = layers['barnum'];
      const isFullBody = (manImg.naturalWidth / manImg.naturalHeight) < 0.72;
      const manTilt = preset === 'Quote Frame Only' ? 0 : (1 - manEntry) * 0.016 - Math.sin(pan * Math.PI) * 0.008;

      let mH, mW, manCx, manTop;
      if (isFullBody) {
        // Pure coupled 1/Z depth scaling + continuous spline X & Y (never freezes still for a single frame!)
        const zFactor = clamp((camZ - 0.94) / 0.39);
        const baseScale = mix(2.55, 3.75, zFactor);
        mH = h * mix(1.16, 1.0, manEntry) * baseScale * (manEdit?.scale || 1);
        mW = mH * (manImg.naturalWidth / manImg.naturalHeight);
        const entryX = mix(w * 1.38, w * 0.665, manEntry);
        manCx = mix(entryX, w * 0.220, pan) + (manEdit?.x || 0) * w;
        const entryTop = mix(-h * 0.13, -h * 0.060, manEntry);
        manTop = mix(entryTop, -h * 0.214, zFactor) + camYOff * h * 0.65 + (manEdit?.y || 0) * h;
      } else {
        // Fallback for custom chest-up replacements
        const zFactor = clamp((camZ - 0.94) / 0.39);
        const baseH = mix(1.14, 1.0, introPull) * mix(0.98, 1.24, zFactor) * (manEdit?.scale || 1);
        mH = h * baseH;
        mW = mH * (manImg.naturalWidth / manImg.naturalHeight);
        const heroEntryX = mix(w * 0.88, w * 0.60, introPull);
        manCx = mix(heroEntryX, w * 0.225, pan) + (manEdit?.x || 0) * w;
        const manRise = preset === 'Quote Frame Only' ? 0 : mix(h * 0.09, -h * 0.015, introPull);
        manTop = h - mH + h * 0.005 + manRise + mix(0, h * 0.11, pan) + camYOff * h * 0.4 + (manEdit?.y || 0) * h;
      }
      const manLeft = manCx - mW * 0.5;
      const pivotX = manCx;
      const pivotY = manTop + mH * (isFullBody ? 0.28 : 0.65);
      // Soft warm golden halation/bloom behind Barnum's sunlit hat rim & coat (After Effects Deep Glow feel!)
      ctx.save();
      ctx.translate(pivotX, pivotY);
      if (Math.abs(manTilt) > 0.0004) ctx.rotate(manTilt);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.30;
      ctx.filter = `blur(${Math.max(10, Math.round(h * 0.026))}px) brightness(1.42) saturate(1.28)`;
      ctx.drawImage(manImg, manLeft - pivotX, manTop - pivotY, mW, mH);
      ctx.restore();
      // Main crisp polished cutout
      ctx.save();
      ctx.translate(pivotX, pivotY);
      if (Math.abs(manTilt) > 0.0004) ctx.rotate(manTilt);
      ctx.filter = `brightness(${mix(0.98, 1.00, pan).toFixed(3)}) contrast(0.94) saturate(0.82)`;
      ctx.drawImage(manImg, manLeft - pivotX, manTop - pivotY, mW, mH);
      ctx.restore();
      if (capture) {
        capture({ id: 'barnum', label: 'P.T. Barnum', x: manCx, y: Math.min(h * 0.92, manTop + mH * (isFullBody ? 0.24 : 0.5)), width: Math.min(w, mW * (isFullBody ? 0.62 : 1.0)), height: Math.min(h, mH * (isFullBody ? 0.48 : 1.0)), visible: true, image: manImg });
      }
    }

    // 5. Word-by-Word Blur-to-Sharp Quote Reveal (matches video 64.20s–66.20s!)
    const rawQuote = String(c.btQuote ?? DEFAULT_QUOTE).trim();
    const author = String(c.btAuthor ?? '— P. T. Barnum').trim();
    if (rawQuote && (preset === 'Quote Frame Only' || preset === 'Full Story (Hero → Quote)')) {
      const lines = rawQuote.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      const wordsAll = [];
      lines.forEach((line, li) => {
        const ws = line.split(/\s+/).filter(Boolean);
        ws.forEach(word => wordsAll.push({ word, li }));
      });
      const totalWords = Math.max(1, wordsAll.length);
      const qBase = preset === 'Quote Frame Only' ? 0.04 : Math.max(0.26, panStart - 0.04);
      const wordStep = (preset === 'Quote Frame Only' ? 0.022 : 0.0095) / Math.max(0.6, wipeSpeed);
      const qEdit = layers['quote-text'];
      // Slides gently left with the incoming wipe so it starts emerging cleanly inside the cloud at 64.45s
      const qSlide = preset === 'Quote Frame Only' ? 0 : mix(w * 0.16, 0, pan);
      const qX = w * 0.440 + qSlide + (qEdit?.x || 0) * w;
      const fontSize = Math.round(h * 0.048 * (qEdit?.scale || 1));
      const lineH = fontSize * 1.28;
      const totalH = (lines.length + (author ? 1 : 0)) * lineH;
      const startY = h * 0.270 + (qEdit?.y || 0) * h;
      const qColor = c.btQuoteColor || '#fff2cf';

      ctx.save();
      ctx.font = `italic 700 ${fontSize}px "Georgia", "Palatino Linotype", serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      let wordCursor = 0;
      lines.forEach((line, idx) => {
        const ws = line.split(/\s+/).filter(Boolean);
        const extraGap = idx >= 2 ? fontSize * 0.34 : 0;
        const ly = startY + idx * lineH + extraGap;
        let curX = qX;
        ws.forEach(word => {
          const wt = smooth(span(t, qBase + wordCursor * wordStep, qBase + wordCursor * wordStep + 0.088));
          const token = word + ' ';
          const tokenW = ctx.measureText(token).width;
          if (wt > 0.01) {
            const blurPx = (1 - wt) * 15;
            ctx.save();
            ctx.globalAlpha = wt;
            ctx.filter = blurPx > 0.35 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
            ctx.shadowColor = 'rgba(255, 186, 86, 0.58)';
            ctx.shadowBlur = Math.round(fontSize * 0.42);
            ctx.fillStyle = qColor;
            ctx.fillText(word, curX, ly);
            ctx.restore();
          }
          curX += tokenW;
          wordCursor++;
        });
      });

      if (author) {
        const at = smooth(span(t, qBase + totalWords * wordStep + 0.01, qBase + totalWords * wordStep + 0.14));
        if (at > 0.01) {
          const ay = startY + lines.length * lineH + fontSize * 0.55;
          ctx.save();
          ctx.globalAlpha = at * 0.90;
          ctx.font = `italic 600 ${Math.round(fontSize * 0.60)}px "Georgia", serif`;
          ctx.filter = at < 0.98 ? `blur(${((1 - at) * 9).toFixed(1)}px)` : 'none';
          ctx.shadowColor = 'rgba(255, 185, 80, 0.42)';
          ctx.shadowBlur = 10;
          ctx.fillStyle = qColor;
          ctx.fillText(author, qX + fontSize * 0.08, ay);
          ctx.restore();
        }
      }
      ctx.restore();

      if (capture && pan > 0.4) {
        capture({
          id: 'quote-text',
          label: 'Quote Text',
          x: qX + w * 0.22,
          y: startY + totalH * 0.45,
          width: w * 0.46,
          height: totalH * 1.1,
          visible: true
        });
      }
    }

    // 6. Floating Golden Dust Motes / Sparkles
    if (dustAmt > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < DUST.length; i++) {
        const d = DUST[i];
        const py = (d.y - t * d.speed * 1.4 + 2) % 1;
        const px = (d.x + Math.sin(t * Math.PI * 2 + d.phase) * 0.02 + d.drift * t + 2) % 1;
        const alpha = (0.35 + 0.45 * Math.sin(t * Math.PI * 4 + d.phase)) * Math.min(1.4, dustAmt) * 0.72;
        if (alpha <= 0.02) continue;
        const r = d.size * (h / 540);
        const dg = ctx.createRadialGradient(px * w, py * h, 0, px * w, py * h, r * 2.2);
        dg.addColorStop(0, `rgba(255, 240, 190, ${alpha.toFixed(3)})`);
        dg.addColorStop(1, 'rgba(255, 170, 50, 0)');
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(px * w, py * h, r * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 7. Warm golden 35mm film shadow-lift matte + gentle vignette (baked from Stage 2 optimizer!)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(210, 120, 88, ${mix(0.24, 0.084, pan).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
    const vig = ctx.createRadialGradient(w * 0.44, h * 0.48, w * 0.28, w * 0.5, h * 0.5, w * 0.82);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(10, 5, 2, 0.05)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();
  }

  window.BigTopQuote = {
    id: 'circus-bigtop-quote',
    duration: 11.5,
    fields: stageFields,
    presets: PRESETS,
    wipeDirections: WIPE_DIRS,
    draw
  };
})();
