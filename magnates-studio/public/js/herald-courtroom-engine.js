/* ============================================================================
   Regaarder Motion — The Herald Courtroom Reveal Engine (v2 Optical Shader)
   Template ID: herald-courtroom-reveal
   Procedural WebGL optical pipeline matching reference screenshots:
   - True radial pincushion/barrel lens curvature (concave/hollow desk overhead
     easing cleanly into the curved courtroom foreground)
   - True 5-tap spectral radial RGB chromatic aberration (R / Y / G / C / B
     prism dispersion on outer frosted windows & white papers; razor-sharp center)
   - True peripheral lens bokeh (r^3) leaving headline & judge crisp
   - Sculpted procedural mahogany judge's bench with warm specular molding lip
   - Two dark shutter dip beats (0.80s swap & 4.39s tension beat) + outro fade
   ============================================================================ */
(function () {
  'use strict';

  const TEMPLATE_ID = 'herald-courtroom-reveal';
  const ASSET_BASE = '/assets/herald-courtroom';

  const MOTION_PRESETS = {
    cinematic: {
      label: 'Cinematic Documentary',
      swapTime: 0.80,
      tiltStart: 4.78,
      tiltEnd: 6.98,
      tensionDip: 0.65,
      chromaticPeak: 1.0,
      lensCurve: -0.22,
      speed: 1.0,
      startInCourtroom: false,
    },
    'swift-news': {
      label: 'Swift Newsroom Cut',
      swapTime: 0.55,
      tiltStart: 3.10,
      tiltEnd: 4.55,
      tensionDip: 0.45,
      chromaticPeak: 0.7,
      lensCurve: -0.18,
      speed: 1.15,
      startInCourtroom: false,
    },
    'slow-dramatic': {
      label: 'Slow Dramatic Suspense',
      swapTime: 1.05,
      tiltStart: 5.55,
      tiltEnd: 8.15,
      tensionDip: 0.88,
      chromaticPeak: 1.35,
      lensCurve: -0.28,
      speed: 0.92,
      startInCourtroom: false,
    },
    'courtroom-focus': {
      label: 'Courtroom Dolly Hold',
      swapTime: 0.80,
      tiltStart: 0.0,
      tiltEnd: 0.0,
      tensionDip: 0.0,
      chromaticPeak: 0.95,
      lensCurve: -0.06,
      speed: 1.0,
      startInCourtroom: true,
    },
  };

  const DEFAULTS = {
    headline1: 'BRAND NEW LETTERS',
    headline2: 'LATEST RUMOURS',
    headlineColor: '#1E1610',
    headlineFont: 'Playfair Display',
    paperTint: '#F4E8CD',
    photo1Url: `${ASSET_BASE}/facade-night.jpg`,
    photo2Url: `${ASSET_BASE}/victorian-group.jpg`,
    deskUrl: `${ASSET_BASE}/desk-bg.jpg`,
    frameUrl: `${ASSET_BASE}/herald-frame.jpg`,
    courtroomUrl: `${ASSET_BASE}/courtroom-bg.jpg`,
    subjectVariant: 'judge', // 'judge' | 'seated' | 'none'
    subjectUrl: '',
    benchColor: '#261A14',
    windowGlow: 0.42,
    deskBrightness: 0.94,
    vignetteStrength: 0.76,
    chromaticAmount: 1.0,
    lensDistortion: -0.22, // negative = hollow concave pincushion bow
    edgeBlur: 0.75,
    shutterDipEnabled: true,
    shutterDipStrength: 0.88,
    outroFadeEnabled: true,
    motionPreset: 'cinematic',
    speed: 1.0,
    duration: 9.67,
    swapTime: 0.80,
    tiltStart: 4.78,
    tiltEnd: 6.98,
    showBench: true,
  };

  // OpenCV-measured normalized PCHIP keyframes
  const PAPER_Y_KEYS = [
    [0.00, 0.370], [0.60, 0.415], [1.20, 0.415], [2.59, 0.435],
    [3.99, 0.440], [4.78, 0.460], [5.38, 0.505], [5.78, 0.650],
    [6.18, 0.715], [6.58, 0.742], [7.18, 0.752], [8.57, 0.748], [9.67, 0.750],
  ];
  const PAPER_H_KEYS = [
    [0.00, 0.48], [0.60, 0.64], [1.20, 0.69], [2.59, 0.73],
    [3.99, 0.76], [4.78, 0.77], [5.38, 0.74], [5.78, 0.50],
    [6.18, 0.36], [6.58, 0.30], [7.18, 0.26], [8.57, 0.27], [9.67, 0.27],
  ];
  const PAPER_KS_KEYS = [
    [0.00, 1.00], [0.60, 1.00], [1.20, 1.00], [3.99, 1.00],
    [4.78, 0.99], [5.38, 0.88], [5.78, 0.76], [6.18, 0.67],
    [6.58, 0.62], [7.18, 0.59], [9.67, 0.58],
  ];
  const PAPER_BOTW_KEYS = [
    [0.00, 0.22], [0.60, 0.27], [1.20, 0.29], [2.59, 0.33],
    [3.99, 0.35], [4.78, 0.36], [5.38, 0.38], [5.78, 0.40],
    [6.58, 0.42], [7.57, 0.43], [9.17, 0.45], [9.67, 0.45],
  ];

  function clamp(v, lo = 0, hi = 1) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / Math.max(1e-5, e1 - e0));
    return t * t * (3 - 2 * t);
  }
  function evalPchip(keys, t) {
    const n = keys.length;
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0;
    while (i < n - 2 && t > keys[i + 1][0]) i++;
    const [t0, y0] = keys[i], [t1, y1] = keys[i + 1];
    const h = Math.max(1e-5, t1 - t0);
    const u = (t - t0) / h;
    const slope = (k) => (keys[k + 1][1] - keys[k][1]) / Math.max(1e-5, keys[k + 1][0] - keys[k][0]);
    const d0 = i === 0 ? slope(0) : (slope(i - 1) * slope(i) <= 0 ? 0 : (slope(i - 1) + slope(i)) * 0.5);
    const d1 = i === n - 2 ? slope(n - 2) : (slope(i) * slope(i + 1) <= 0 ? 0 : (slope(i) + slope(i + 1)) * 0.5);
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * h * d0 + (-2 * u3 + 3 * u2) * y1 + (u3 - u2) * h * d1;
  }

  // Image cache
  const imgCache = new Map();
  function getImg(url) {
    if (!url) return null;
    let entry = imgCache.get(url);
    if (!entry) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      entry = { img, ready: false };
      img.onload = () => { entry.ready = img.naturalWidth > 0; };
      img.onerror = () => { entry.ready = false; };
      img.src = url;
      imgCache.set(url, entry);
    }
    return entry.ready ? entry.img : null;
  }

  [
    DEFAULTS.deskUrl,
    DEFAULTS.frameUrl,
    DEFAULTS.photo1Url,
    DEFAULTS.photo2Url,
    DEFAULTS.courtroomUrl,
    `${ASSET_BASE}/judge-cutout.png`,
    `${ASSET_BASE}/seated-cutout.png`,
  ].forEach(getImg);

  // Offscreen canvases
  let paperCv = null, paperCtx = null;
  let sceneCv = null, sceneCtx = null;

  function ensurePaperCanvas() {
    if (!paperCv) {
      paperCv = document.createElement('canvas');
      paperCv.width = 683;
      paperCv.height = 1024;
      paperCtx = paperCv.getContext('2d');
    }
    return [paperCv, paperCtx];
  }

  function ensureSceneCanvas(w, h) {
    if (!sceneCv || sceneCv.width !== w || sceneCv.height !== h) {
      sceneCv = document.createElement('canvas');
      sceneCv.width = w;
      sceneCv.height = h;
      sceneCtx = sceneCv.getContext('2d');
    }
    return [sceneCv, sceneCtx];
  }

  // --- WebGL Optical Post-Process Pipeline (Lens Bow + Spectral Radial RGB + Edge Bokeh + Vignette) ---
  let glState = null;

  function ensureOpticsGL(w, h) {
    if (glState && glState.failed) return null;
    if (!glState) {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const gl = canvas.getContext('webgl', { premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: true });
      if (!gl) {
        glState = { failed: true };
        return null;
      }

      const vsSrc = `
        attribute vec2 aPos;
        varying vec2 vUv;
        void main() {
          vUv = aPos * 0.5 + 0.5;
          vUv.y = 1.0 - vUv.y;
          gl_Position = vec4(aPos, 0.0, 1.0);
        }
      `;

      // Exact optical pincushion/barrel warp + 5-tap spectral RGB dispersion (R, Y, G, C, B) + radial bokeh + vignette
      const fsSrc = `
        precision mediump float;
        uniform sampler2D uTex;
        uniform float uDistort;
        uniform float uCA;
        uniform float uEdgeBlur;
        uniform float uVignette;
        uniform float uDip;
        uniform float uFade;
        uniform vec2 uAspect;
        varying vec2 vUv;

        vec2 warpUv(vec2 uv, float k) {
          vec2 p = (uv - 0.5) * 2.0;
          vec2 pa = p * uAspect;
          float r2 = dot(pa, pa);
          // Zoom compensation so corners stay filled cleanly during concave pincushion bow
          float zoom = k < 0.0 ? (1.0 / max(0.55, 1.0 + k * 0.92)) : (1.0 / (1.0 + k * 0.14));
          vec2 q = p * (1.0 + k * r2) * zoom;
          return q * 0.5 + 0.5;
        }

        vec3 sampleEdge(vec2 uv, float blurR) {
          vec2 c = clamp(uv, 0.0, 1.0);
          if (blurR <= 0.0004) return texture2D(uTex, c).rgb;
          vec3 acc = texture2D(uTex, c).rgb * 0.36;
          acc += texture2D(uTex, clamp(uv + vec2( blurR,  0.0), 0.0, 1.0)).rgb * 0.16;
          acc += texture2D(uTex, clamp(uv + vec2(-blurR,  0.0), 0.0, 1.0)).rgb * 0.16;
          acc += texture2D(uTex, clamp(uv + vec2( 0.0,  blurR), 0.0, 1.0)).rgb * 0.16;
          acc += texture2D(uTex, clamp(uv + vec2( 0.0, -blurR), 0.0, 1.0)).rgb * 0.16;
          return acc;
        }

        void main() {
          vec2 centered = (vUv - 0.5) * 2.0;
          float r2 = dot(centered * uAspect, centered * uAspect);
          float r3 = r2 * sqrt(max(0.0, r2));

          // Radial lens edge bokeh strictly off-center so headline & judge remain crisp
          float blurR = uEdgeBlur * 0.0042 * smoothstep(0.18, 1.55, r2);

          // True 5-tap spectral radial dispersion (creates authentic red / yellow / green / cyan / blue fringes)
          float spread = uCA * 0.024 * (0.25 + r2 * 0.95);
          vec2 uvR = warpUv(vUv, uDistort + spread * 1.15);
          vec2 uvY = warpUv(vUv, uDistort + spread * 0.52);
          vec2 uvG = warpUv(vUv, uDistort);
          vec2 uvC = warpUv(vUv, uDistort - spread * 0.55);
          vec2 uvB = warpUv(vUv, uDistort - spread * 1.18);

          vec3 cR = sampleEdge(uvR, blurR);
          vec3 cY = sampleEdge(uvY, blurR * 0.85);
          vec3 cG = sampleEdge(uvG, blurR * 0.72);
          vec3 cC = sampleEdge(uvC, blurR * 0.85);
          vec3 cB = sampleEdge(uvB, blurR);

          vec3 col;
          col.r = cR.r * 0.72 + cY.r * 0.28;
          col.g = cY.g * 0.20 + cG.g * 0.60 + cC.g * 0.20;
          col.b = cC.b * 0.28 + cB.b * 0.72;

          // Subtle hollow-edge vignette fading cleanly out of warped corners
          vec2 edgeMask = smoothstep(vec2(1.01), vec2(0.95), abs((uvG - 0.5) * 2.0));
          float vig = 1.0 - uVignette * smoothstep(0.28, 1.72, r2) * 0.94;
          col *= vig * mix(0.25, 1.0, edgeMask.x * edgeMask.y);

          // Vertical shutter dip (matches measured 0.80s & 4.39s beats)
          if (uDip > 0.001) {
            float band = smoothstep(0.02, 0.54, abs(vUv.y - 0.5) * 2.0);
            col *= (1.0 - uDip * band);
          }

          // Outro fade to black
          col *= (1.0 - uFade);

          gl_FragColor = vec4(col, 1.0);
        }
      `;

      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          console.warn('Herald optics shader compile error:', gl.getShaderInfoLog(s));
          return null;
        }
        return s;
      };
      const vs = compile(gl.VERTEX_SHADER, vsSrc);
      const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) {
        glState = { failed: true };
        return null;
      }

      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        glState = { failed: true };
        return null;
      }
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(prog, 'aPos');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      glState = {
        failed: false,
        canvas,
        gl,
        tex,
        uDistort: gl.getUniformLocation(prog, 'uDistort'),
        uCA: gl.getUniformLocation(prog, 'uCA'),
        uEdgeBlur: gl.getUniformLocation(prog, 'uEdgeBlur'),
        uVignette: gl.getUniformLocation(prog, 'uVignette'),
        uDip: gl.getUniformLocation(prog, 'uDip'),
        uFade: gl.getUniformLocation(prog, 'uFade'),
        uAspect: gl.getUniformLocation(prog, 'uAspect'),
      };
    }

    if (glState.canvas.width !== w || glState.canvas.height !== h) {
      glState.canvas.width = w;
      glState.canvas.height = h;
      glState.gl.viewport(0, 0, w, h);
    }
    return glState;
  }

  function drawCover(ctx, img, x, y, w, h) {
    if (!img || !img.naturalWidth) return;
    const ir = img.naturalWidth / img.naturalHeight;
    const br = w / h;
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (ir > br) {
      sw = sh * br;
      sx = (img.naturalWidth - sw) * 0.5;
    } else {
      sh = sw / br;
      sy = (img.naturalHeight - sh) * 0.5;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function composeNewspaper(cfg, swapMix) {
    const [cv, ctx] = ensurePaperCanvas();
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);

    const frame = getImg(cfg.frameUrl || DEFAULTS.frameUrl);
    if (frame) {
      // Crop thin white outer scanner border so torn parchment rests naturally on desk
      const padX = Math.round(frame.naturalWidth * 0.024);
      const padY = Math.round(frame.naturalHeight * 0.015);
      ctx.drawImage(frame, padX, padY, frame.naturalWidth - padX * 2, frame.naturalHeight - padY * 2, 0, 0, W, H);
      if (cfg.paperTint && cfg.paperTint.toLowerCase() !== DEFAULTS.paperTint.toLowerCase()) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = cfg.paperTint;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    } else {
      ctx.fillStyle = cfg.paperTint || DEFAULTS.paperTint;
      ctx.fillRect(0, 0, W, H);
    }

    // Exact measured white photo window on herald-frame.jpg
    const px = 54, py = 384, pw = 575, ph = 294;
    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, pw, ph);
    ctx.clip();
    ctx.fillStyle = '#120f0c';
    ctx.fillRect(px, py, pw, ph);

    const p1 = getImg(cfg.photo1Url || DEFAULTS.photo1Url);
    const p2 = getImg(cfg.photo2Url || DEFAULTS.photo2Url);
    if (p1 && swapMix < 1) {
      ctx.globalAlpha = 1;
      drawCover(ctx, p1, px, py, pw, ph);
    }
    if (p2 && swapMix > 0) {
      ctx.globalAlpha = swapMix;
      drawCover(ctx, p2, px, py, pw, ph);
    }
    ctx.globalAlpha = 1;
    const pVig = ctx.createRadialGradient(px + pw * 0.5, py + ph * 0.5, pw * 0.25, px + pw * 0.5, py + ph * 0.5, pw * 0.65);
    pVig.addColorStop(0, 'rgba(0,0,0,0)');
    pVig.addColorStop(1, 'rgba(18,12,8,0.26)');
    ctx.fillStyle = pVig;
    ctx.fillRect(px, py, pw, ph);
    ctx.restore();

    ctx.strokeStyle = 'rgba(30,22,16,0.52)';
    ctx.lineWidth = 2;
    ctx.strokeRect(px, py, pw, ph);

    const drawHeadline = (text, alpha) => {
      if (!text || alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = cfg.headlineColor || DEFAULTS.headlineColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const maxW = 516;
      let fontSize = 54;
      const fontFamily = `"${cfg.headlineFont || 'Playfair Display'}", Georgia, "Times New Roman", serif`;
      ctx.font = `800 ${fontSize}px ${fontFamily}`;
      while (fontSize > 24 && ctx.measureText(text).width > maxW) {
        fontSize -= 2;
        ctx.font = `800 ${fontSize}px ${fontFamily}`;
      }
      ctx.fillText(text, W * 0.5, 304);
      ctx.restore();
    };

    drawHeadline(String(cfg.headline1 ?? DEFAULTS.headline1).toUpperCase(), 1 - swapMix);
    drawHeadline(String(cfg.headline2 ?? DEFAULTS.headline2).toUpperCase(), swapMix);
    return cv;
  }

  // Sculpted procedural mahogany judge's bench with warm beveled specular molding lip
  function drawSculptedBench(ctx, cw, ch, benchY, baseHex) {
    const benchW = cw * 0.58;
    const benchX = (cw - benchW) * 0.5;
    const benchH = ch * 0.17;
    const lipH = Math.max(5, ch * 0.022);

    ctx.save();
    // Grounding drop shadow behind & beneath bench
    const underSh = ctx.createLinearGradient(0, benchY + benchH - 4, 0, benchY + benchH + ch * 0.08);
    underSh.addColorStop(0, 'rgba(0,0,0,0.68)');
    underSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = underSh;
    ctx.fillRect(benchX - cw * 0.02, benchY + benchH - 4, benchW + cw * 0.04, ch * 0.08);

    // Top flat mahogany slab with bright overhead specular rim catching skylight
    const topGrad = ctx.createLinearGradient(benchX, benchY, benchX + benchW, benchY);
    topGrad.addColorStop(0.0, 'rgba(86, 64, 48, 0.92)');
    topGrad.addColorStop(0.22, 'rgba(155, 126, 98, 0.96)');
    topGrad.addColorStop(0.50, 'rgba(224, 200, 168, 0.98)');
    topGrad.addColorStop(0.78, 'rgba(155, 126, 98, 0.96)');
    topGrad.addColorStop(1.0, 'rgba(86, 64, 48, 0.92)');
    ctx.fillStyle = topGrad;
    ctx.beginPath();
    ctx.moveTo(benchX - cw * 0.014, benchY);
    ctx.lineTo(benchX + benchW + cw * 0.014, benchY);
    ctx.lineTo(benchX + benchW + cw * 0.008, benchY + lipH * 0.65);
    ctx.lineTo(benchX - cw * 0.008, benchY + lipH * 0.65);
    ctx.closePath();
    ctx.fill();

    // Triple-stepped classical crown molding lip
    const moldGrad = ctx.createLinearGradient(0, benchY + lipH * 0.65, 0, benchY + lipH * 2.2);
    moldGrad.addColorStop(0.0, '#120C0A');
    moldGrad.addColorStop(0.28, '#5C4435');
    moldGrad.addColorStop(0.55, '#1D1410');
    moldGrad.addColorStop(0.82, '#3D2B22');
    moldGrad.addColorStop(1.0, '#0C0807');
    ctx.fillStyle = moldGrad;
    ctx.fillRect(benchX - cw * 0.008, benchY + lipH * 0.65, benchW + cw * 0.016, lipH * 1.55);

    // Main paneled mahogany facade
    const bodyY = benchY + lipH * 2.15;
    const bodyH = benchH - lipH * 2.15;
    const bodyGrad = ctx.createLinearGradient(0, bodyY, 0, bodyY + bodyH);
    bodyGrad.addColorStop(0, baseHex || '#261A14');
    bodyGrad.addColorStop(0.45, '#1B120E');
    bodyGrad.addColorStop(1, '#090605');
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(benchX, bodyY, benchW, bodyH);

    // 5 recessed classical wood panels with delicate bevel highlights
    const panels = 5;
    const padX = benchW * 0.032;
    const gap = benchW * 0.018;
    const pw = (benchW - padX * 2 - gap * (panels - 1)) / panels;
    const py = bodyY + bodyH * 0.16;
    const ph = bodyH * 0.68;
    for (let i = 0; i < panels; i++) {
      const px = benchX + padX + i * (pw + gap);
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = 'rgba(182, 150, 118, 0.18)';
      ctx.lineWidth = Math.max(1, cw * 0.0014);
      ctx.strokeRect(px + 2, py + 2, pw - 4, ph - 4);
    }
    ctx.restore();
  }

  // Horizontal strip perspective projection (0.85px overlap prevents hairline seams)
  function drawTiltedPlane(ctx, img, cx, topY, botY, topW, botW, alpha = 1) {
    if (!img || botY - topY < 2 || alpha <= 0.005) return;
    const sw = img.width || img.naturalWidth;
    const sh = img.height || img.naturalHeight;
    if (!sw || !sh) return;

    const totalH = botY - topY;
    const strips = Math.max(28, Math.min(120, Math.round(totalH / 2.4)));
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let i = 0; i < strips; i++) {
      const f0 = i / strips;
      const f1 = (i + 1) / strips;
      const y0 = topY + totalH * f0;
      const y1 = topY + totalH * f1 + 0.85;
      const wStrip = lerp(topW, botW, (f0 + f1) * 0.5);
      const sy = sh * f0;
      const sH = Math.max(1, sh * (f1 - f0));
      ctx.drawImage(img, 0, sy, sw, sH, cx - wStrip * 0.5, y0, wStrip, y1 - y0);
    }
    ctx.restore();
  }

  function resolveConfig(data) {
    const base = Object.assign({}, DEFAULTS, data || {});
    const presetKey = base.motionPreset && MOTION_PRESETS[base.motionPreset] ? base.motionPreset : 'cinematic';
    const p = MOTION_PRESETS[presetKey];
    base._preset = p;
    base.swapTime = (data && data.swapTime !== undefined) ? Number(data.swapTime) : p.swapTime;
    base.tiltStart = (data && data.tiltStart !== undefined) ? Number(data.tiltStart) : p.tiltStart;
    base.tiltEnd = (data && data.tiltEnd !== undefined) ? Number(data.tiltEnd) : p.tiltEnd;
    base.lensDistortion = (data && data.lensDistortion !== undefined) ? Number(data.lensDistortion) : p.lensCurve;
    base.speed = Math.max(0.25, Math.min(3, Number(data?.speed ?? p.speed ?? 1)));
    return base;
  }

  function drawToCanvas(outCtx, cw, ch, rawT, data, durOverride) {
    const cfg = resolveConfig(data);
    const dur = Math.max(1, Number(durOverride || cfg.duration || 9.67));
    const speed = cfg.speed || 1.0;
    const tLoop = ((Number(rawT) || 0) * speed) % dur;
    const t = tLoop < 0 ? tLoop + dur : tLoop;

    let tRef = t * (9.67 / dur);
    if (cfg._preset.startInCourtroom) {
      tRef = lerp(7.05, 9.10, clamp(t / dur));
    }

    // Compose clean unwarped 2D frame onto offscreen buffer
    const [sCv, ctx] = ensureSceneCanvas(cw, ch);
    ctx.save();
    ctx.fillStyle = '#060509';
    ctx.fillRect(0, 0, cw, ch);

    const tiltProgress = cfg._preset.startInCourtroom
      ? 1
      : smoothstep(cfg.tiltStart, Math.max(cfg.tiltStart + 0.2, cfg.tiltEnd), tRef);

    const swapWindow = 0.42;
    const swapMix = cfg._preset.startInCourtroom
      ? 1
      : smoothstep(cfg.swapTime - swapWindow * 0.5, cfg.swapTime + swapWindow * 0.5, tRef);

    // 1. COURTROOM BACKDROP + JUDGE + SCULPTED BENCH
    const courtroomImg = getImg(cfg.courtroomUrl || DEFAULTS.courtroomUrl);
    if (tiltProgress > 0.005) {
      const courtAlpha = smoothstep(0.06, 0.48, tiltProgress);
      const courtZoom = lerp(1.02, 1.10, smoothstep(6.2, 9.2, tRef));
      const courtYShift = lerp(ch * 0.14, 0, smoothstep(0.0, 0.85, tiltProgress));

      ctx.save();
      ctx.globalAlpha = courtAlpha;
      const drawW = cw * courtZoom;
      const drawH = ch * courtZoom * 0.88;
      const drawX = (cw - drawW) * 0.5;
      const drawY = -ch * 0.06 + courtYShift;
      if (courtroomImg) {
        drawCover(ctx, courtroomImg, drawX, drawY, drawW, drawH);
      }

      // Cool frosted horizontal window blooms (fuel crisp cyan/yellow/red prism fringes in WebGL shader!)
      const glowAmt = Number(cfg.windowGlow ?? 0.42) * courtAlpha;
      if (glowAmt > 0.01) {
        for (const wx of [0.18, 0.82]) {
          const gW = ctx.createRadialGradient(cw * wx, ch * 0.34, cw * 0.015, cw * wx, ch * 0.34, cw * 0.26);
          gW.addColorStop(0, `rgba(235, 248, 255, ${(glowAmt * 0.95).toFixed(3)})`);
          gW.addColorStop(0.42, `rgba(182, 224, 255, ${(glowAmt * 0.55).toFixed(3)})`);
          gW.addColorStop(1, 'rgba(110, 170, 230, 0)');
          ctx.fillStyle = gW;
          ctx.fillRect(0, 0, cw, ch * 0.72);
        }
      }

      // Judge / optional seated gentleman cutout centered behind bench
      if (cfg.subjectVariant !== 'none') {
        const subjSrc = cfg.subjectUrl
          || (cfg.subjectVariant === 'seated' ? `${ASSET_BASE}/seated-cutout.png` : `${ASSET_BASE}/judge-cutout.png`);
        const subjImg = getImg(subjSrc);
        if (subjImg) {
          const sScale = lerp(0.94, 1.05, smoothstep(6.2, 9.2, tRef));
          const sh = ch * 0.45 * sScale;
          const sw = sh * (subjImg.naturalWidth / Math.max(1, subjImg.naturalHeight));
          const sx = cw * 0.5 - sw * 0.5;
          const sy = ch * 0.175 + courtYShift * 0.75 + (1 - sScale) * ch * 0.06;
          ctx.save();
          ctx.filter = 'brightness(0.88) contrast(1.10)';
          ctx.drawImage(subjImg, sx, sy, sw, sh);
          ctx.restore();
        }
      }

      if (cfg.showBench !== false) {
        drawSculptedBench(ctx, cw, ch, ch * 0.44 + courtYShift * 0.75, cfg.benchColor);
      }
      ctx.restore();
    }

    // 2. FOREGROUND WOODEN DESK
    const deskImg = getImg(cfg.deskUrl || DEFAULTS.deskUrl);
    if (deskImg) {
      const deskTopY = lerp(-ch * 0.04, ch * 0.555, tiltProgress);
      const deskBotY = ch * 1.08;
      const deskTopW = lerp(cw * 1.12, cw * 0.90, tiltProgress);
      const deskBotW = lerp(cw * 1.12, cw * 1.44, tiltProgress);

      ctx.save();
      if (Number(cfg.deskBrightness ?? 0.94) !== 1) {
        ctx.filter = `brightness(${Number(cfg.deskBrightness ?? 0.94).toFixed(2)})`;
      }
      if (tiltProgress < 0.01) {
        const push = lerp(1.04, 1.32, smoothstep(0.0, 4.78, tRef));
        const dw = cw * push;
        const dh = ch * push;
        drawCover(ctx, deskImg, (cw - dw) * 0.5, (ch - dh) * 0.5, dw, dh);
      } else {
        const lipGrad = ctx.createLinearGradient(0, deskTopY - ch * 0.05, 0, deskTopY + ch * 0.02);
        lipGrad.addColorStop(0, 'rgba(6, 5, 8, 0)');
        lipGrad.addColorStop(1, 'rgba(6, 5, 8, 0.85)');
        ctx.fillStyle = lipGrad;
        ctx.fillRect(0, deskTopY - ch * 0.05, cw, ch * 0.07);
        drawTiltedPlane(ctx, deskImg, cw * 0.5, deskTopY, deskBotY, deskTopW, deskBotW, 1);
      }
      ctx.restore();
    }

    // 3. COMPOSITE NEWSPAPER ("THE HERALD") mapped via strip perspective
    const paper = composeNewspaper(cfg, swapMix);
    const pyCenter = evalPchip(PAPER_Y_KEYS, tRef);
    const pHNorm = evalPchip(PAPER_H_KEYS, tRef);
    const pBotWNorm = evalPchip(PAPER_BOTW_KEYS, tRef);
    const pKs = evalPchip(PAPER_KS_KEYS, tRef);

    const pH = ch * pHNorm;
    const pTopY = ch * pyCenter - pH * 0.5;
    const pBotY = pTopY + pH;
    const pBotW = cw * pBotWNorm;
    const pTopW = pBotW * pKs;

    // Grounded trapezoidal contact shadow
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    const shPad = Math.max(4, cw * 0.008);
    const shYOff = Math.max(3, ch * 0.011);
    ctx.beginPath();
    ctx.moveTo(cw * 0.5 - pTopW * 0.5 - shPad * 0.6, pTopY + shYOff);
    ctx.lineTo(cw * 0.5 + pTopW * 0.5 + shPad * 0.6, pTopY + shYOff);
    ctx.lineTo(cw * 0.5 + pBotW * 0.5 + shPad, pBotY + shYOff * 1.4);
    ctx.lineTo(cw * 0.5 - pBotW * 0.5 - shPad, pBotY + shYOff * 1.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    drawTiltedPlane(ctx, paper, cw * 0.5, pTopY, pBotY, pTopW, pBotW, 1);
    ctx.restore();

    // Compute dynamic optical uniforms matching both reference screenshots
    const baseDistort = Number(cfg.lensDistortion ?? -0.22);
    // Concave/hollow pincushion overhead (-0.22) smoothly eases into subtle curved courtroom (-0.05)
    const uDistort = cfg._preset.startInCourtroom
      ? lerp(-0.04, -0.09, smoothstep(0, dur, t))
      : lerp(baseDistort, baseDistort * 0.25, tiltProgress);

    // Real radial RGB chromatic dispersion (subtle overhead on white papers, bold prism peak on frosted courtroom windows)
    const caUser = Number(cfg.chromaticAmount ?? 1.0) * (cfg._preset.chromaticPeak ?? 1.0);
    const uCA = cfg._preset.startInCourtroom
      ? 1.05 * caUser
      : lerp(0.62, 1.38, smoothstep(4.6, 6.2, tRef)) * (1 - 0.18 * smoothstep(7.8, 9.2, tRef)) * caUser;

    // Subtle edge bokeh strictly on peripheral corners
    const uEdgeBlur = Number(cfg.edgeBlur ?? 0.75) * lerp(0.55, 1.15, tiltProgress);

    // Shutter dips (0.80s & 4.39s) + outro fade (9.17s -> 9.67s)
    let uDip = 0;
    if (cfg.shutterDipEnabled !== false && !cfg._preset.startInCourtroom) {
      const str = clamp(Number(cfg.shutterDipStrength ?? 0.88), 0, 1);
      const swapDip = Math.exp(-Math.pow((tRef - cfg.swapTime) / 0.14, 2)) * 0.88 * str;
      const tensionDip = Math.exp(-Math.pow((tRef - (cfg.tiltStart - 0.39)) / 0.18, 2)) * (cfg._preset.tensionDip ?? 0.65) * str;
      uDip = Math.max(swapDip, tensionDip);
    }
    const uFade = (cfg.outroFadeEnabled !== false && !cfg._preset.startInCourtroom)
      ? smoothstep(9.12, 9.62, tRef)
      : 0;
    const uVig = clamp(Number(cfg.vignetteStrength ?? 0.76), 0, 1);

    // 4. RUN WEBGL OPTICAL SHADER PASS
    const gls = ensureOpticsGL(cw, ch);
    if (gls && gls.gl) {
      const { gl } = gls;
      gl.bindTexture(gl.TEXTURE_2D, gls.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sCv);
      gl.uniform1f(gls.uDistort, uDistort);
      gl.uniform1f(gls.uCA, uCA);
      gl.uniform1f(gls.uEdgeBlur, uEdgeBlur);
      gl.uniform1f(gls.uVignette, uVig);
      gl.uniform1f(gls.uDip, uDip);
      gl.uniform1f(gls.uFade, uFade);
      gl.uniform2f(gls.uAspect, 1.0, ch / Math.max(1, cw));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      outCtx.clearRect(0, 0, cw, ch);
      outCtx.drawImage(gls.canvas, 0, 0, cw, ch);
    } else {
      // Clean 2D fallback if WebGL is unavailable
      outCtx.clearRect(0, 0, cw, ch);
      outCtx.drawImage(sCv, 0, 0, cw, ch);
    }
  }

  // --- Stage Mount & Live Stepper ---
  function mountStage(stage, data, dur) {
    if (!stage) return;
    let wrap = stage.querySelector('#herald-courtroom-stage-wrap');
    if (!wrap) {
      stage.innerHTML = `
        <div id="herald-courtroom-stage-wrap" style="position:absolute;inset:0;width:100%;height:100%;background:#060509;overflow:hidden;display:flex;align-items:center;justify-content:center;">
          <canvas id="herald-courtroom-canvas" width="1280" height="720" style="width:100%;height:100%;object-fit:contain;display:block;"></canvas>
        </div>
      `;
      wrap = stage.querySelector('#herald-courtroom-stage-wrap');
    }
    const cv = wrap.querySelector('#herald-courtroom-canvas');
    if (cv) drawToCanvas(cv.getContext('2d'), cv.width, cv.height, 1.4, data, dur || DEFAULTS.duration);
  }

  function stepStage(stage, t, data, dur) {
    if (!stage) return;
    let cv = stage.querySelector('#herald-courtroom-canvas');
    if (!cv) {
      mountStage(stage, data, dur);
      cv = stage.querySelector('#herald-courtroom-canvas');
    }
    if (!cv) return;
    drawToCanvas(cv.getContext('2d'), cv.width, cv.height, t, data, dur || DEFAULTS.duration);
  }

  // --- Standardized 4-Tab Inspector (Content / Motion / Look / Effects) ---
  function inspectorPanes(panes, advDrawer) {
    const getCfg = () => Object.assign({}, DEFAULTS, (typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(TEMPLATE_ID) : {}) || {});
    const setField = (k, v) => {
      if (typeof window.tplSetContextualData === 'function') {
        window.tplSetContextualData(TEMPLATE_ID, { [k]: v });
      }
      const st = document.getElementById('tpl-modal-preview-stage');
      if (st) stepStage(st, window.topCustomizerState?.currentTime ?? 1.6, getCfg(), window.topCustomizerState?.duration || DEFAULTS.duration);
    };

    const mkSec = (parent, title) => {
      const sec = document.createElement('div');
      sec.className = 'rg-inspector-section';
      sec.innerHTML = `<div class="rg-section-head"><span>${title}</span></div><div class="rg-section-body" style="display:flex;flex-direction:column;gap:8px;padding:10px;"></div>`;
      parent.appendChild(sec);
      return sec.querySelector('.rg-section-body');
    };
    const mkInput = (parent, label, key, value) => {
      const w = document.createElement('label');
      w.style.cssText = 'display:flex;flex-direction:column;gap:4px;font-size:11px;color:#C6C0D2;';
      w.innerHTML = `<span>${label}</span><input type="text" value="${String(value ?? '').replace(/"/g, '&quot;')}" style="background:#19191d;border:1px solid #262332;border-radius:6px;padding:7px 9px;color:#EFEBF6;font-size:12px;outline:none;"/>`;
      w.querySelector('input').addEventListener('input', (e) => setField(key, e.target.value));
      parent.appendChild(w);
    };
    const mkSlider = (parent, label, key, min, max, step, value, unit = '') => {
      const w = document.createElement('label');
      w.style.cssText = 'display:flex;flex-direction:column;gap:4px;font-size:11px;color:#C6C0D2;';
      w.innerHTML = `<div style="display:flex;justify-content:space-between;"><span>${label}</span><span style="color:#EFEBF6;font-family:monospace;">${value}${unit}</span></div><input type="range" min="${min}" max="${max}" step="${step}" value="${value}" style="accent-color:#8A5CC7;"/>`;
      const inp = w.querySelector('input');
      const val = w.querySelector('span:last-child');
      inp.addEventListener('input', () => {
        const n = Number(inp.value);
        val.textContent = `${n}${unit}`;
        setField(key, n);
      });
      parent.appendChild(w);
    };
    const mkColor = (parent, label, key, value) => {
      const w = document.createElement('label');
      w.style.cssText = 'display:flex;align-items:center;justify-content:space-between;font-size:11px;color:#C6C0D2;';
      w.innerHTML = `<span>${label}</span><input type="color" value="${value || '#ffffff'}" style="width:32px;height:22px;padding:0;border:1px solid #262332;border-radius:4px;background:transparent;cursor:pointer;"/>`;
      w.querySelector('input').addEventListener('input', (e) => setField(key, e.target.value));
      parent.appendChild(w);
    };
    const mkToggle = (parent, label, key, checked) => {
      const w = document.createElement('label');
      w.style.cssText = 'display:flex;align-items:center;justify-content:space-between;font-size:11px;color:#C6C0D2;cursor:pointer;';
      w.innerHTML = `<span>${label}</span><input type="checkbox" ${checked ? 'checked' : ''} style="accent-color:#8A5CC7;"/>`;
      w.querySelector('input').addEventListener('change', (e) => setField(key, e.target.checked));
      parent.appendChild(w);
    };
    const mkUpload = (parent, label, key) => {
      const btn = document.createElement('label');
      btn.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;padding:7px 10px;border-radius:6px;background:#171620;border:1px solid #262332;color:#EFEBF6;font-size:11px;cursor:pointer;';
      btn.innerHTML = `${label}<input type="file" accept="image/*" style="display:none;"/>`;
      btn.querySelector('input').addEventListener('change', (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => setField(key, String(r.result || ''));
        r.readAsDataURL(f);
      });
      parent.appendChild(btn);
    };

    const cfg = getCfg();

    if (panes.content) {
      const c1 = mkSec(panes.content, 'Newspaper Headlines');
      mkInput(c1, 'Opening Headline', 'headline1', cfg.headline1);
      mkInput(c1, 'Revealed Headline', 'headline2', cfg.headline2);

      const c2 = mkSec(panes.content, 'Photos & Courtroom Subject');
      mkUpload(c2, 'Replace Opening Photo', 'photo1Url');
      mkUpload(c2, 'Replace Revealed Photo', 'photo2Url');

      const subjSel = document.createElement('label');
      subjSel.style.cssText = 'display:flex;flex-direction:column;gap:4px;font-size:11px;color:#C6C0D2;';
      subjSel.innerHTML = `<span>Courtroom Subject</span><select style="background:#19191d;border:1px solid #262332;border-radius:6px;padding:7px 9px;color:#EFEBF6;font-size:12px;">
        <option value="judge" ${cfg.subjectVariant === 'judge' ? 'selected' : ''}>Judge (Standing)</option>
        <option value="seated" ${cfg.subjectVariant === 'seated' ? 'selected' : ''}>Seated Gentleman</option>
        <option value="none" ${cfg.subjectVariant === 'none' ? 'selected' : ''}>Hidden</option>
      </select>`;
      subjSel.querySelector('select').addEventListener('change', (e) => setField('subjectVariant', e.target.value));
      c2.appendChild(subjSel);
      mkUpload(c2, 'Upload Custom Subject Cutout', 'subjectUrl');
    }

    if (panes.motion) {
      const m1 = mkSec(panes.motion, 'Motion Presets');
      Object.entries(MOTION_PRESETS).forEach(([id, preset]) => {
        const active = cfg.motionPreset === id;
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = preset.label;
        b.style.cssText = `text-align:left;padding:8px 10px;border-radius:7px;font-size:11.5px;font-weight:600;cursor:pointer;border:1px solid ${active ? '#6E5296' : '#262332'};background:${active ? '#2A1E3B' : '#171620'};color:${active ? '#EFEBF6' : '#C6C0D2'};`;
        b.addEventListener('click', () => {
          setField('motionPreset', id);
          setField('swapTime', preset.swapTime);
          setField('tiltStart', preset.tiltStart);
          setField('tiltEnd', preset.tiltEnd);
          setField('lensDistortion', preset.lensCurve);
          setField('speed', preset.speed);
          panes.motion.innerHTML = '';
          inspectorPanes({ motion: panes.motion }, advDrawer);
        });
        m1.appendChild(b);
      });

      const m2 = mkSec(panes.motion, 'Timing');
      mkSlider(m2, 'Playback Speed', 'speed', 0.5, 2.0, 0.05, cfg.speed, 'x');
      mkSlider(m2, 'Headline Swap Time', 'swapTime', 0.3, 3.0, 0.05, cfg.swapTime, 's');
      mkSlider(m2, 'Tilt-Up Start', 'tiltStart', 1.5, 7.0, 0.1, cfg.tiltStart, 's');
      mkSlider(m2, 'Courtroom Settle', 'tiltEnd', 3.0, 9.0, 0.1, cfg.tiltEnd, 's');
    }

    if (panes.look) {
      const l1 = mkSec(panes.look, 'Paper & Ink');
      mkColor(l1, 'Headline Color', 'headlineColor', cfg.headlineColor);
      mkColor(l1, 'Paper Tint', 'paperTint', cfg.paperTint);
      mkColor(l1, 'Bench Wood Color', 'benchColor', cfg.benchColor);

      const l2 = mkSec(panes.look, 'Lighting');
      mkSlider(l2, 'Desk Brightness', 'deskBrightness', 0.4, 1.3, 0.02, cfg.deskBrightness);
      mkSlider(l2, 'Window Glow', 'windowGlow', 0, 1.0, 0.05, cfg.windowGlow);
      mkSlider(l2, 'Vignette Strength', 'vignetteStrength', 0, 1.0, 0.05, cfg.vignetteStrength);
      mkToggle(l2, 'Show Judge’s Bench', 'showBench', cfg.showBench !== false);
    }

    if (panes.effects) {
      const e1 = mkSec(panes.effects, 'Lens Optics & Prism RGB');
      mkSlider(e1, 'Lens Curvature (Bow)', 'lensDistortion', -0.40, 0.20, 0.02, cfg.lensDistortion);
      mkSlider(e1, 'RGB Prism Dispersion', 'chromaticAmount', 0, 2.0, 0.05, cfg.chromaticAmount);
      mkSlider(e1, 'Peripheral Edge Bokeh', 'edgeBlur', 0, 2.0, 0.05, cfg.edgeBlur);

      const e2 = mkSec(panes.effects, 'Shutter & Transitions');
      mkToggle(e2, 'Shutter Dip Beats', 'shutterDipEnabled', cfg.shutterDipEnabled !== false);
      mkSlider(e2, 'Shutter Dip Strength', 'shutterDipStrength', 0, 1.0, 0.05, cfg.shutterDipStrength);
      mkToggle(e2, 'Outro Fade to Black', 'outroFadeEnabled', cfg.outroFadeEnabled !== false);
    }
  }

  window.HeraldCourtroomEngine = {
    TEMPLATE_ID,
    DEFAULTS,
    MOTION_PRESETS,
    mountStage,
    stepStage,
    drawToCanvas,
    inspectorPanes,
  };
})();
