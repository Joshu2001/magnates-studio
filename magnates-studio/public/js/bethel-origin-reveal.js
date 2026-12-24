(() => {
  const root = '/assets/bethel-origin-reveal/';
  const DURATION = 8.2;

  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeOut = t => { const x = clamp(t); return 1 - Math.pow(1 - x, 3); };
  const easeInOutCubic = t => {
    const x = clamp(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };

  const photo = (key, label) => [key, label, 'image', null, null, ''];
  const range = (key, label, min, max, value, step = 0.05) => [key, label, min, max, step, value];

  const CLOUD_PRESETS = [
    'Preset Cumulus + Moody',
    'Moody Sunburst Only',
    'Golden Horizon Only'
  ];

  const fields = [
    ['boYear', 'Sky year / title', '1810'],
    ['boLocation', 'Location caption', 'CONNECTICUT, BETHEL'],
    ['boYearColor', 'Year glow color', '#fbe178'],
    ['boLocationColor', 'Location color', '#fff5d6'],
    ['boCloudPreset', 'Cloud preset', CLOUD_PRESETS],
    photo('boMoodyClouds', 'Replace moody clouds'),
    photo('boHorizonSky', 'Replace horizon sky'),
    photo('boFarmhouse', 'Replace farmhouse cutout'),
    photo('boOakTree', 'Replace wipe tree cutout'),
    photo('boBoy', 'Replace hero boy cutout'),
    photo('boWildflowers', 'Replace wildflowers foreground'),
    range('boParallax', '2.5D parallax depth', 0, 2, 1.15, 0.05),
    range('boGlow', 'Text bloom & sun glow', 0, 1.5, 1.0, 0.05),
    range('boFilmGrade', '35mm warmth & grain', 0, 1.5, 1.0, 0.05)
  ];

  // Cached procedural grain tile & offscreen blur/scratch canvases
  let grainCanvas = null;
  let scratchText = null;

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

  // Soft golden glowing handwritten stroke reveal (left-to-right clip + warm brush spark)
  function drawGlowingWriteOn(ctx, text, cx, cy, size, progress, opts = {}) {
    if (!text || progress <= 0.002) return;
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
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx && tracking) ctx.letterSpacing = `${tracking}px`;

    const metrics = ctx.measureText(text);
    const tw = Math.max(size * 1.2, metrics.width + size * 0.55);
    const th = size * 2.1;

    // Soft feathered left-to-right reveal on offscreen scratch canvas so glow never clips sharply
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
      tctx.shadowColor = 'rgba(18, 12, 4, 0.65)';
      tctx.shadowBlur = size * 0.22;
      tctx.shadowOffsetY = size * 0.05;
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

    // Soft feathered alpha wipe mask (zero hard vertical cut!)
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

    // Traveling warm write-head sparkle while actively drawing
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
    const count = 22;
    for (let i = 0; i < count; i++) {
      const s = seedBase + i * 19.7;
      const fx = ((Math.sin(s * 1.37) * 0.5 + 0.5) + sec * (0.009 + (i % 5) * 0.003)) % 1;
      const fy = ((Math.cos(s * 2.13) * 0.5 + 0.5) - sec * (0.007 + (i % 4) * 0.002) + 2) % 1;
      const rad = (0.002 + (i % 3) * 0.0014) * w;
      const twinkle = 0.5 + 0.5 * Math.sin(sec * 2.1 + s);
      const a = alpha * (0.18 + 0.45 * twinkle);
      ctx.fillStyle = `rgba(255, 236, 178, ${a})`;
      ctx.beginPath();
      ctx.arc(fx * w, fy * h, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Scene A: Moody sunlit clouds -> 1810 write-on -> tilt down to 1810 Connecticut farmhouse + CONNECTICUT, BETHEL
  function drawSceneA(ctx, w, h, sec, cfg, imgs, pDepth, glow) {
    // Camera tilt down from clouds (0) to farmhouse (1): matches 87.2s–88.6s
    const tiltP = easeInOutCubic(span(sec, 2.75, 4.35));
    const settleP = smoother(span(sec, 4.35, 6.2));
    const introDrift = span(sec, 0, 2.9);

    // Subtle zoom breathing
    const camZoom = mix(1.06, 1.0, tiltP) + settleP * 0.04;
    const skyShiftY = -tiltP * h * 0.24 * pDepth;

    // 1. Base sky layer
    if (cfg.cloudPreset === 'Golden Horizon Only') {
      drawCover(ctx, imgs.horizonSky, w, h, { scale: 1.12 * camZoom, y: skyShiftY * 0.35 });
    } else {
      // Moody clouds base fading into warm horizon sky as we tilt down
      drawCover(ctx, imgs.moodyClouds, w, h, {
        scale: 1.16 * camZoom,
        x: mix(-w * 0.02, w * 0.015, introDrift) * pDepth,
        y: mix(h * 0.03, -h * 0.08, tiltP) * pDepth
      });
      if (tiltP > 0.01) {
        ctx.save();
        ctx.globalAlpha = smooth(span(tiltP, 0.05, 0.72)) * 0.88;
        drawCover(ctx, imgs.horizonSky, w, h, {
          scale: 1.08 * camZoom,
          y: mix(h * 0.09, 0, tiltP)
        });
        ctx.restore();
      }
    }

    // 2. Warm sun break glow behind the clouds (matches reference 1:25–1:27)
    const sunFade = mix(1.0, 0.55, tiltP);
    drawSunBloom(
      ctx,
      w * (0.37 + introDrift * 0.04),
      h * mix(0.28, 0.08, tiltP),
      w * 0.42,
      (0.32 + 0.08 * Math.sin(sec * 1.1)) * sunFade * glow
    );

    // 3. Existing Regaarder Studio cloud presets for layered 2.5D depth (fade cleanly out before settling so ZERO horizon seam!)
    if (cfg.cloudPreset === 'Preset Cumulus + Moody') {
      const cloudFade = 1 - smooth(span(tiltP, 0.35, 0.92));
      if (cloudFade > 0.01) {
        // Mid overcast cloud bank parting gently
        ctx.save();
        ctx.globalAlpha = 0.52 * cloudFade;
        drawCover(ctx, imgs.cloudOvercast, w, h, {
          scale: 1.42,
          x: (-w * 0.05 + sec * w * 0.008) * pDepth,
          y: (-h * 0.02 - tiltP * h * 0.38) * pDepth
        });
        ctx.restore();

        // Lower cumulus clouds rushing slightly faster upward during tilt-down
        ctx.save();
        ctx.globalAlpha = 0.40 * cloudFade;
        drawCover(ctx, imgs.cloudCumulus, w, h, {
          scale: 1.32,
          x: (w * 0.06 - sec * w * 0.012) * pDepth,
          y: (h * 0.16 - tiltP * h * 0.52) * pDepth
        });
        ctx.restore();
      }
    }

    // 4. Handwritten glowing year ("1810") rides smoothly up from center sky to above the farm!
    const yearWrite = span(sec, 1.48, 2.82);
    const yearY = mix(h * 0.50, h * 0.145, tiltP) - settleP * h * 0.008;
    const yearSize = mix(h * 0.255, h * 0.175, tiltP);
    const yearX = mix(w * 0.49, w * 0.505, tiltP);
    drawGlowingWriteOn(ctx, cfg.year, yearX, yearY, yearSize, yearWrite, {
      color: cfg.yearColor,
      glowColor: 'rgba(250, 206, 80, 0.88)',
      glowPower: glow,
      angle: mix(-0.075, -0.045, tiltP),
      weight: '700',
      tracking: 4
    });

    // 5. Farmhouse / trees / fence / cow / sheep cutout rises smoothly from bottom edge
    if (tiltP > 0.04 && ready(imgs.farmhouse)) {
      const farmRise = easeOut(span(tiltP, 0.02, 1.0));
      const farmScale = mix(1.09, 1.02, farmRise) + settleP * 0.045;
      const farmY = mix(h * 0.82, h * 0.02, farmRise) + settleP * h * 0.015;
      const farmX = mix(w * 0.03, 0, farmRise) - settleP * w * 0.012;

      ctx.save();
      drawCover(ctx, imgs.farmhouse, w, h, {
        scale: farmScale,
        x: farmX * pDepth,
        y: farmY,
        ay: 1.0
      });
      ctx.restore();

      // Subtle warm atmospheric haze blending from top sky softly down past the distant trees (zero hard seam!)
      const haze = ctx.createLinearGradient(0, 0, 0, h * 0.62);
      haze.addColorStop(0, 'rgba(255, 232, 178, 0)');
      haze.addColorStop(0.55, `rgba(255, 232, 178, ${0.11 * farmRise})`);
      haze.addColorStop(1, 'rgba(255, 232, 178, 0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, w, h * 0.62);
    }

    // 6. Lower darkening vignette strip so "CONNECTICUT, BETHEL" pops over the grass/fence
    const locWrite = span(sec, 3.95, 5.05);
    if (locWrite > 0.01) {
      const legGrad = ctx.createLinearGradient(0, h * 0.72, 0, h);
      legGrad.addColorStop(0, 'rgba(8, 10, 6, 0)');
      legGrad.addColorStop(1, `rgba(8, 10, 6, ${0.42 * smooth(span(locWrite, 0, 0.4))})`);
      ctx.fillStyle = legGrad;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);

      drawGlowingWriteOn(
        ctx,
        cfg.location,
        w * 0.50,
        h * 0.885 - settleP * h * 0.006,
        h * 0.088,
        locWrite,
        {
          color: cfg.locationColor,
          coreColor: '#fff9e6',
          glowColor: 'rgba(255, 234, 158, 0.72)',
          glowPower: glow * 0.75,
          shadowDark: true,
          angle: -0.008,
          weight: '700',
          tracking: 2
        }
      );
    }

    // Soft floating dust motes over the golden pasture
    drawDustMotes(ctx, w, h, sec, smooth(span(sec, 2.8, 4.5)) * 0.55, 18);

    // 7. Beat 1 fade-up from dark moody clouds (never pure dead black on paused t=0!)
    const fadeIn = mix(0.28, 1.0, smoother(span(sec, 0.0, 1.32)));
    if (fadeIn < 0.999) {
      ctx.fillStyle = `rgba(6, 7, 10, ${1 - fadeIn})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // Scene B: Sunlit meadow with blurred farmhouse depth, hero young boy cutout, and swaying wildflowers
  function drawSceneB(ctx, w, h, sec, cfg, imgs, pDepth, glow) {
    const enterP = span(sec, 5.75, 8.2);
    const pushP = easeOut(enterP);

    // 1. Soft sunlit sky behind the boy
    drawCover(ctx, imgs.horizonSky, w, h, {
      scale: 1.08 + pushP * 0.05,
      x: -pushP * w * 0.015 * pDepth,
      y: -h * 0.04
    });

    // Warm sun bloom behind boy's curly hair (authentic backlighting!)
    drawSunBloom(ctx, w * 0.43, h * 0.36, w * 0.46, 0.42 * glow, '255, 236, 182');

    // 2. Drifting subtle horizon clouds in background
    if (ready(imgs.cloudHorizon)) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      drawCover(ctx, imgs.cloudHorizon, w, h, {
        scale: 1.22,
        x: (w * 0.04 - enterP * w * 0.03) * pDepth,
        y: -h * 0.14
      });
      ctx.restore();
    }

    // 3. Soft out-of-focus meadow/farmhouse backdrop for authentic shallow depth-of-field
    if (ready(imgs.farmhouse)) {
      ctx.save();
      const canBlur = typeof ctx.filter === 'string';
      if (canBlur) ctx.filter = 'blur(7px) brightness(0.95) saturate(1.06)';
      drawCover(ctx, imgs.farmhouse, w, h, {
        scale: 1.28 + pushP * 0.06,
        x: (w * 0.08 - pushP * w * 0.025) * pDepth,
        y: h * 0.06,
        ay: 0.72
      });
      if (canBlur) ctx.filter = 'none';
      ctx.restore();

      // Warm golden atmospheric haze separating background from boy
      const mist = ctx.createLinearGradient(0, h * 0.2, 0, h * 0.78);
      mist.addColorStop(0, 'rgba(255, 240, 198, 0.16)');
      mist.addColorStop(0.6, 'rgba(248, 224, 152, 0.14)');
      mist.addColorStop(1, 'rgba(42, 46, 20, 0.18)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, w, h);
    }

    // 4. Hero boy cutout with subtle breathing zoom & backlit rim glow
    if (ready(imgs.boy)) {
      const boyZoom = mix(0.98, 1.13, pushP);
      const iw = imgs.boy.naturalWidth;
      const ih = imgs.boy.naturalHeight;
      const bh = h * 1.30 * boyZoom;
      const bw = bh * (iw / ih);
      const bx = w * 0.495 - bw * 0.5 + mix(w * 0.015, 0, pushP) * pDepth;
      const by = h * mix(0.085, 0.045, pushP);

      // Soft warm rim halo behind shoulders/hair
      drawSunBloom(ctx, bx + bw * 0.5, by + bh * 0.22, bw * 0.65, 0.26 * glow, '255, 232, 165');

      ctx.save();
      ctx.shadowColor = 'rgba(255, 230, 168, 0.25)';
      ctx.shadowBlur = 18 * glow;
      ctx.drawImage(imgs.boy, bx, by, bw, bh);
      ctx.restore();
    }

    // 5. Wildflowers foreground cutout with soft bokeh blur & gentle breeze sway
    if (ready(imgs.wildflowers)) {
      const sway = Math.sin(sec * 1.6) * w * 0.008;
      const flScale = mix(1.06, 1.18, pushP);
      const iw = imgs.wildflowers.naturalWidth;
      const ih = imgs.wildflowers.naturalHeight;
      const fw = w * flScale;
      const fh = fw * (ih / iw);
      const fx = (w - fw) * 0.5 + sway - pushP * w * 0.015 * pDepth;
      const fy = h - fh * mix(0.68, 0.78, pushP);

      ctx.save();
      const canBlur = typeof ctx.filter === 'string';
      if (canBlur) ctx.filter = 'blur(2.2px)';
      ctx.drawImage(imgs.wildflowers, fx, fy, fw, fh);
      if (canBlur) ctx.filter = 'none';
      ctx.restore();
    }

    // Golden meadow dust motes drifting across lens
    drawDustMotes(ctx, w, h, sec, 0.65, 73);
  }

  function applyFilmFinish(ctx, w, h, sec, grade) {
    if (grade <= 0.02) return;

    // Gentle elliptical vignette
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, h * 0.28, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `rgba(10, 8, 5, ${0.42 * clamp(grade, 0, 1.4)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm 35mm golden tint
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = `rgba(255, 218, 148, ${0.09 * clamp(grade, 0, 1.4)})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // Animated fine film grain
    const grain = ensureGrain();
    ctx.save();
    ctx.globalAlpha = 0.24 * clamp(grade, 0, 1.4);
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
    const sec = clamp(time, 0, 1) * DURATION;
    const pDepth = Number(c.boParallax ?? 1.15);
    const glow = Number(c.boGlow ?? 1.0);
    const grade = Number(c.boFilmGrade ?? 1.0);

    const cfg = {
      year: (c.boYear ?? '1810').toString(),
      location: (c.boLocation ?? 'CONNECTICUT, BETHEL').toString(),
      yearColor: c.boYearColor || '#fbe178',
      locationColor: c.boLocationColor || '#fff5d6',
      cloudPreset: c.boCloudPreset || CLOUD_PRESETS[0]
    };

    const imgs = {
      moodyClouds: loadImage(c.boMoodyClouds || root + 'moody-clouds.webp'),
      horizonSky: loadImage(c.boHorizonSky || root + 'horizon-sky.webp'),
      farmhouse: loadImage(c.boFarmhouse || root + 'farmhouse.webp'),
      oakTree: loadImage(c.boOakTree || root + 'oak-tree.webp'),
      boy: loadImage(c.boBoy || root + 'boy-cutout.webp'),
      wildflowers: loadImage(c.boWildflowers || root + 'wildflowers.webp'),
      cloudCumulus: loadImage('/assets/cloud-cumulus.png'),
      cloudOvercast: loadImage('/assets/cloud-overcast.png'),
      cloudHorizon: loadImage('/assets/cloud-cumulus-horizon.png')
    };

    // Tree wipe window: matches reference 1:29.90 – 1:30.95 (sec 5.72 – 6.76)
    const wipeStart = 5.68;
    const wipeEnd = 6.78;
    const wipeP = easeInOutCubic(span(sec, wipeStart, wipeEnd));

    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, w, h);

    if (sec < wipeStart) {
      drawSceneA(ctx, w, h, sec, cfg, imgs, pDepth, glow);
    } else if (sec > wipeEnd) {
      drawSceneB(ctx, w, h, sec, cfg, imgs, pDepth, glow);
    } else {
      // Trunk center sweeps left -> right across screen, splitting Scene B (left) & Scene A (right)!
      const splitX = mix(-w * 0.16, w * 1.16, wipeP);

      // Right side: outgoing Scene A (1810 Farmhouse)
      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.max(0, splitX), 0, w - Math.max(0, splitX), h);
      ctx.clip();
      drawSceneA(ctx, w, h, sec, cfg, imgs, pDepth, glow);
      ctx.restore();

      // Left side: incoming Scene B (Boy in wildflower meadow)
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, Math.min(w, Math.max(0, splitX)), h);
      ctx.clip();
      drawSceneB(ctx, w, h, sec, cfg, imgs, pDepth, glow);
      ctx.restore();

      // Foreground dark sweeping oak tree with soft directional shutter-blur ghosting
      if (ready(imgs.oakTree)) {
        const iw = imgs.oakTree.naturalWidth;
        const ih = imgs.oakTree.naturalHeight;
        const th = h * 1.48;
        const tw = th * (iw / ih);
        // Align solid trunk center (at ~75.5% across oak-tree.webp width!) directly over splitX
        const trunkOffset = tw * 0.755;
        const tx = splitX - trunkOffset;
        const ty = -h * 0.06;

        const canFilter = typeof ctx.filter === 'string';
        // Motion blur ghost trail
        const vel = Math.sin(wipeP * Math.PI);
        if (vel > 0.08) {
          for (let g = -2; g <= 2; g++) {
            if (g === 0) continue;
            ctx.save();
            ctx.globalAlpha = (0.14 - Math.abs(g) * 0.04) * vel;
            if (canFilter) ctx.filter = 'brightness(0.55) contrast(1.12)';
            ctx.drawImage(imgs.oakTree, tx + g * w * 0.018 * vel, ty, tw, th);
            ctx.restore();
          }
        }

        // Main sweeping oak tree silhouette (uses filter so it NEVER darkens Scene A/B behind it!)
        ctx.save();
        if (canFilter) ctx.filter = 'brightness(0.62) contrast(1.14)';
        ctx.drawImage(imgs.oakTree, tx, ty, tw, th);
        ctx.restore();
      } else {
        // Fallback soft dark wipe edge if tree image still loading
        const wg = ctx.createLinearGradient(splitX - 60, 0, splitX + 60, 0);
        wg.addColorStop(0, 'rgba(10,12,8,0)');
        wg.addColorStop(0.5, 'rgba(10,12,8,0.92)');
        wg.addColorStop(1, 'rgba(10,12,8,0)');
        ctx.fillStyle = wg;
        ctx.fillRect(splitX - 60, 0, 120, h);
      }
    }

    // Cohesive 35mm documentary grade & subtle film grain
    applyFilmFinish(ctx, w, h, sec, grade);
  }

  window.BethelOriginReveal = {
    id: 'bethel-origin-reveal',
    duration: DURATION,
    fields,
    draw
  };
})();
