/* Power Meeting 3D Engine
 * Supports TWO distinct 3D presets while keeping Original Power Meeting (cutout) untouched:
 *   - 'noir-3d'    : 3D Pro · Noir Silhouette — dark smoky backlit chamber matching the
 *                    original Power Meeting artwork (7 sculpted backlit executive silhouettes,
 *                    changeable hair/costumes, hands resting on table, legal documents, pens,
 *                    crystal water glasses, glossy table reflecting the amber smoke beam).
 *   - 'skyline-3d' : 3D Skyline Boardroom — the bright panoramic city-window 3D room kept
 *                    lower in the preset list so no existing 3D work is lost.
 */
(() => {
  'use strict';

  const defaults = {
    pmRenderMode: 'cutout', // 'cutout' | 'noir-3d' | 'skyline-3d'
    pmSelectedAsset: 'characters',
    pm3dUseRiggedGLB: true, // Real 163-joint bone-rigged GLB executive humans (male-base.glb / female-base.glb)
    pm3dUseScanned: true, // Fallback scanned OBJ humans when pm3dUseRiggedGLB is false
    pm3dCamera: 'push',
    pm3dSpeed: 100,
    // Characters (7 EXACT seats matching original Image 2: Head + Front/Mid/Back Left & Right)
    pm3dGlobalPose: 'mixed',
    pm3dStandBlend: 0,
    pm3dGestureSpeed: 100,
    pm3dActiveChar: 0,
    pm3dCharPoses: ['seated', 'seated', 'lean-in', 'seated', 'seated', 'lean-in', 'seated'],
    pm3dCharHairs: ['scanned', 'scanned', 'scanned', 'bob-cards', 'scanned', 'ponytail', 'scanned'],
    pm3dCharHairColors: ['#1c130c', '#1e150e', '#20160f', '#1c130c', '#1e150e', '#20160e', '#1d140d'],
    pm3dCharCostumes: ['suit', 'suit', 'blazer', 'dress', 'suit', 'dress', 'suit'],
    pm3dCharSuits: ['#080605', '#090706', '#0b0806', '#080605', '#090706', '#080605', '#090605'],
    pm3dDressShroud: 88,
    pm3dShadowsOn: true,
    pm3dUnderLight: 58,
    pm3dRimStrength: 108,
    // Chairs (matches Window Flythrough assets!)
    pm3dChairStyle: 'tufted',
    pm3dChairColor: '#120d0a',
    pm3dChairFrame: 'matte-black',
    // Table & tabletop props — rich glossy mahogany-walnut matching Image 2!
    pm3dTableTexture: 'noir-walnut',
    pm3dTableTrim: 'matte-black',
    pm3dTableGloss: 78,
    pm3dShowDocs: true,
    pm3dDocTitle: 'BOARD RESOLUTION',
    pm3dDocSubtitle: 'CONFIDENTIAL · Q4 EXECUTIVE BRIEFING',
    pm3dDocBody: '1. Approval of strategic acquisition terms.\n2. Capital allocation & governance vote.\n3. Final sign-off prior to market close.\n4. Restricted — board members only.',
    pm3dShowGlasses: true,
    // Noir lighting & volumetric honey-gold smoke bloom (starts EXACTLY like Image 2!)
    pm3dBacklightOn: true,
    pm3dLightColor: '#ffdda8',
    pm3dLightBrightness: 118,
    pm3dRoomFill: 5, // Deep noir shadows with luminous golden backlight!
    pm3dFogDensity: 88,
    pm3dFogSpeed: 50,
    pm3dShowFog: true,
    pm3dVignette: 72,
    // Skyline-3D room options (kept intact when user chooses 'skyline-3d')
    pm3dWallTexture: 'walnut-slats',
    pm3dWallColor: '#5a3d2b',
    pm3dCarpetTexture: 'charcoal-weave',
    pm3dCityStyle: 'manhattan',
    pm3dCityLightsOn: true,
    pm3dCityLightColor: '#ffdfb0',
    pm3dCityGlow: 65,
    pm3dSunOn: true,
    pm3dSunColor: '#ffd1a1',
    pm3dSunElevation: 20,
    pm3dCeilingLightsOn: true,
    pm3dAmbient: 46,
    pm3dSkyPreset: 'twilight',
    pm3dCloudDensity: 78,
    pm3dCloudSpeed: 55
  };

  const clamp = v => Math.min(1, Math.max(0, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = v => { const t = clamp(v); return t * t * (3 - 2 * t); };
  const noise = s => { const n = Math.sin(s * 127.1 + 19.2) * 43758.5453; return n - Math.floor(n); };
  const hash2 = (x, y) => noise(x * 13.37 + y * 57.11);
  const vnoise = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy), b = hash2(ix + 1, iy);
    const c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };
  const fbm = (x, y, oct = 4) => {
    let val = 0, amp = 0.5, freq = 1;
    for (let i = 0; i < oct; i++) { val += amp * vnoise(x * freq, y * freq); freq *= 2.02; amp *= 0.5; }
    return val;
  };
  function hexToRgb(hex) {
    const h = String(hex || '#1f1b19').replace('#', '');
    const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h.padEnd(6, '0').slice(0, 6);
    const n = parseInt(full, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mixHex(a, b, t) {
    const A = hexToRgb(a), B = hexToRgb(b);
    return `rgb(${Math.round(A[0] + (B[0] - A[0]) * t)},${Math.round(A[1] + (B[1] - A[1]) * t)},${Math.round(A[2] + (B[2] - A[2]) * t)})`;
  }
  function shadeHex(hex, f) {
    const [r, g, b] = hexToRgb(hex);
    return `rgb(${Math.max(0, Math.min(255, Math.round(r * f)))},${Math.max(0, Math.min(255, Math.round(g * f)))},${Math.max(0, Math.min(255, Math.round(b * f)))})`;
  }

  const stages = new WeakMap();
  const texCache = new Map();

  function makeTex(THREE, key, w, h, drawFn, opts = {}) {
    if (texCache.has(key)) return texCache.get(key);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = opts.wrapS ?? THREE.RepeatWrapping;
    t.wrapT = opts.wrapT ?? THREE.RepeatWrapping;
    if (opts.repeat) t.repeat.set(opts.repeat[0], opts.repeat[1]);
    if (opts.srgb !== false && THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    t.needsUpdate = true;
    texCache.set(key, t);
    return t;
  }

  function makeMetalMat(THREE, finish) {
    if (finish === 'brass') return new THREE.MeshStandardMaterial({ color: 0xc29e5b, roughness: 0.28, metalness: 0.88 });
    if (finish === 'bronze') return new THREE.MeshStandardMaterial({ color: 0x5c4430, roughness: 0.34, metalness: 0.78 });
    if (finish === 'matte-black') return new THREE.MeshStandardMaterial({ color: 0x16171c, roughness: 0.56, metalness: 0.42 });
    return new THREE.MeshStandardMaterial({ color: 0xd4dae3, roughness: 0.20, metalness: 0.92 });
  }

  /* Soft radial contact-shadow decal for grounded table props & chair casters */
  function makeContactShadowTex(THREE) {
    return makeTex(THREE, 'pmcontact:v2', 128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.04, w / 2, h / 2, w * 0.5);
      g.addColorStop(0.0, 'rgba(0,0,0,0.62)');
      g.addColorStop(0.38, 'rgba(0,0,0,0.32)');
      g.addColorStop(0.72, 'rgba(0,0,0,0.08)');
      g.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, srgb: false });
  }

  /* Soft volumetric smoke puff texture (circular feather so billboards NEVER show a plane edge!) */
  function makeSmokeTex(THREE, seed) {
    return makeTex(THREE, `pmsmoke:v6:${seed}`, 384, 384, (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      const d = img.data;
      for (let y = 0; y < h; y++) {
        const ny = y / h;
        const dy = (ny - 0.5) * 2.08;
        for (let x = 0; x < w; x++) {
          const nx = x / w;
          const dx = (nx - 0.5) * 2.08;
          const radial = Math.max(0, 1 - Math.hypot(dx, dy));
          const wx = fbm(nx * 3.6 + seed * 1.3, ny * 3.6 + seed * 0.8, 3);
          const wy = fbm(nx * 3.6 + 4.1, ny * 3.6 + seed * 1.7, 3);
          const n1 = fbm(nx * 4.8 + wx * 1.3 + seed * 1.9, ny * 4.6 + wy * 1.2 + seed * 0.7, 4);
          const n2 = fbm(nx * 12.0 - seed * 0.6, ny * 12.0 + seed * 1.5, 3);
          const grain = (noise(x * 12.9898 + y * 78.233 + seed * 19.1) - 0.5) * 14;
          const billows = clamp((n1 * 0.64 + n2 * 0.36 - 0.22) * 2.9);
          // Smooth cubic circular edge falloff guarantees ZERO hard border from any angle
          const alpha = Math.pow(radial, 2.35) * (0.22 + 0.78 * billows);
          const lum = 132 + billows * 106 + radial * 26 + grain;
          const i = (y * w + x) * 4;
          d[i] = Math.min(255, Math.round(lum));
          d[i + 1] = Math.min(255, Math.round(lum * 0.83));
          d[i + 2] = Math.min(255, Math.round(lum * 0.61));
          d[i + 3] = Math.round(alpha * 225);
        }
      }
      ctx.putImageData(img, 0, 0);
    }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  /* Soft 3D volumetric spotlight cone shader (never looks like a flat cardboard cutout!) */
  function createVolumetricBeamMat(THREE, initColor) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(initColor || '#ffdda8') },
        uOpacity: { value: 0.34 }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mv.xyz;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          // Soft edge fade when cone surface turns grazing relative to camera (ZERO sharp polygon cone edge!)
          float ndv = abs(dot(normalize(vNormal), normalize(vViewPos)));
          float edge = pow(ndv, 2.65);
          // Smooth vertical fade dissolving top & bottom seamlessly into swirling smoke
          float vFade = smoothstep(0.0, 0.52, vUv.y) * smoothstep(1.0, 0.68, vUv.y) * (0.35 + 0.65 * vUv.y);
          float a = edge * vFade * uOpacity;
          gl_FragColor = vec4(uColor * (0.72 + 0.28 * vUv.y), a);
        }
      `
    });
  }

  /* Volumetric downward spotlight cone gradient matching Image 2 */
  function makeBeamTex(THREE) {
    return makeTex(THREE, 'pmbeam:v3', 256, 512, (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      const d = img.data;
      for (let y = 0; y < h; y++) {
        const ny = y / h;
        const spread = 0.28 + ny * 0.34;
        const vFade = Math.pow(1 - ny * 0.68, 1.1) * Math.min(1, ny * 6.0 + 0.22);
        for (let x = 0; x < w; x++) {
          const dist = Math.abs(x / w - 0.5) / spread;
          const core = Math.exp(-dist * dist * 1.95);
          const n = 0.82 + fbm((x / w) * 4.2, ny * 3.0, 3) * 0.3;
          const a = clamp(core * vFade * n);
          const i = (y * w + x) * 4;
          d[i] = 250; d[i + 1] = 216; d[i + 2] = 166;
          d[i + 3] = Math.round(a * 225);
        }
      }
      ctx.putImageData(img, 0, 0);
    }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  /* Warm cognac-mahogany reflection streak with dark silhouette edges & glowing golden center column */
  function makeTableGlowTex(THREE) {
    return makeTex(THREE, 'pmtblglow:v6', 256, 512, (ctx, w, h) => {
      // Deep dark silhouette shadow bands along both table edges matching original!
      const sideDark = ctx.createLinearGradient(0, 0, w, 0);
      sideDark.addColorStop(0, 'rgba(12,4,1,0.86)');
      sideDark.addColorStop(0.26, 'rgba(22,8,2,0.28)');
      sideDark.addColorStop(0.5, 'rgba(0,0,0,0)');
      sideDark.addColorStop(0.74, 'rgba(22,8,2,0.28)');
      sideDark.addColorStop(1, 'rgba(12,4,1,0.86)');
      ctx.fillStyle = sideDark;
      ctx.fillRect(0, 0, w, h);

      // Luminous honey-gold vertical reflection column running from chairperson down to camera!
      const col = ctx.createLinearGradient(w * 0.28, 0, w * 0.72, 0);
      col.addColorStop(0, 'rgba(235,165,98,0)');
      col.addColorStop(0.35, 'rgba(255,212,150,0.44)');
      col.addColorStop(0.5, 'rgba(255,232,190,0.68)');
      col.addColorStop(0.65, 'rgba(255,212,150,0.44)');
      col.addColorStop(1, 'rgba(235,165,98,0)');
      ctx.fillStyle = col;
      ctx.fillRect(w * 0.25, 0, w * 0.5, h);

      // Subtle vertical brightness decay
      const vig = ctx.createLinearGradient(0, 0, 0, h);
      vig.addColorStop(0, 'rgba(255,220,168,0.22)');
      vig.addColorStop(0.65, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(22,8,3,0.34)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  /* Photorealistic gradient refraction texture for clear crystal drinking glass */
  function makeGlassWallTex(THREE) {
    return makeTex(THREE, 'pmglasswall:v1', 256, 256, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      // Dark refractive rim borders wrapping smoothly around cylinder sides + soft vertical window glint
      const horiz = ctx.createLinearGradient(0, 0, w, 0);
      horiz.addColorStop(0.0, 'rgba(18,10,5,0.72)');
      horiz.addColorStop(0.10, 'rgba(255,226,184,0.42)');
      horiz.addColorStop(0.18, 'rgba(255,240,214,0.06)');
      horiz.addColorStop(0.50, 'rgba(18,10,5,0.03)');
      horiz.addColorStop(0.80, 'rgba(255,232,192,0.14)');
      horiz.addColorStop(0.88, 'rgba(255,242,216,0.52)');
      horiz.addColorStop(1.0, 'rgba(18,10,5,0.72)');
      ctx.fillStyle = horiz;
      ctx.fillRect(0, 0, w, h);
      // Subtle lower water meniscus refraction darkening
      const waterBand = ctx.createLinearGradient(0, h * 0.42, 0, h);
      waterBand.addColorStop(0, 'rgba(255,236,204,0.38)');
      waterBand.addColorStop(0.06, 'rgba(36,18,8,0.34)');
      waterBand.addColorStop(0.68, 'rgba(18,9,4,0.22)');
      waterBand.addColorStop(0.86, 'rgba(255,222,175,0.32)');
      waterBand.addColorStop(1.0, 'rgba(14,7,3,0.82)');
      ctx.fillStyle = waterBand;
      ctx.fillRect(0, h * 0.42, w, h * 0.58);
      // Crisp bright top rim lip
      const topRim = ctx.createLinearGradient(0, 0, 0, 14);
      topRim.addColorStop(0, 'rgba(255,238,206,0.72)');
      topRim.addColorStop(1, 'rgba(255,238,206,0)');
      ctx.fillStyle = topRim;
      ctx.fillRect(0, 0, w, 14);
    }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  /* Dynamic high-res editable legal document texture (updates live when user edits title/subtitle/body!) */
  function drawDocCanvas(ctx, w, h, title, subtitle, body) {
    ctx.fillStyle = '#f2e9d8';
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(255,250,238,0.34)');
    g.addColorStop(1, 'rgba(155,126,90,0.28)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(120,96,68,0.045)' : 'rgba(255,252,244,0.08)';
      ctx.fillRect(noise(i * 11.3) * w, noise(i * 29.7) * h, 2, 2);
    }
    ctx.strokeStyle = 'rgba(46,35,24,0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.fillStyle = '#8b6434';
    ctx.fillRect(46, 48, 86, 5);
    ctx.fillStyle = '#1f1812';
    ctx.font = 'bold 34px Georgia, "Times New Roman", serif';
    ctx.fillText(String(title || 'BOARD RESOLUTION').trim().slice(0, 32), 46, 102, w - 92);
    ctx.fillStyle = '#6c5338';
    ctx.font = '600 15px "Segoe UI", Arial, sans-serif';
    ctx.fillText(String(subtitle || 'CONFIDENTIAL · Q4 EXECUTIVE BRIEFING').trim().slice(0, 48), 46, 130, w - 92);
    ctx.fillStyle = 'rgba(40,30,20,0.36)';
    ctx.fillRect(46, 148, w - 92, 2);
    ctx.fillStyle = '#2d251e';
    ctx.font = '19px Georgia, "Times New Roman", serif';
    const rawLines = String(body || '').split(/\r?\n/);
    let curY = 190;
    const maxW = w - 96;
    for (const para of rawLines) {
      const words = para.split(/\s+/).filter(Boolean);
      if (!words.length) { curY += 18; continue; }
      let line = '';
      for (const wd of words) {
        const test = line ? line + ' ' + wd : wd;
        if (ctx.measureText(test).width > maxW && line) {
          ctx.fillText(line, 46, curY);
          curY += 29;
          line = wd;
          if (curY > h - 135) break;
        } else {
          line = test;
        }
      }
      if (line && curY <= h - 135) {
        ctx.fillText(line, 46, curY);
        curY += 34;
      }
      if (curY > h - 135) break;
    }
    for (let y = curY + 14; y < h - 125; y += 26) {
      ctx.fillStyle = 'rgba(65,52,40,0.12)';
      ctx.fillRect(46, y, w - 92, 1.5);
    }
    ctx.fillStyle = 'rgba(32,24,18,0.52)';
    ctx.fillRect(46, h - 86, 175, 2);
    ctx.strokeStyle = 'rgba(22,30,52,0.72)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(56, h - 98);
    ctx.bezierCurveTo(78, h - 124, 102, h - 84, 126, h - 106);
    ctx.bezierCurveTo(148, h - 122, 168, h - 90, 206, h - 100);
    ctx.stroke();
    ctx.fillStyle = '#6c5a46';
    ctx.font = '12px "Segoe UI", Arial, sans-serif';
    ctx.fillText('AUTHORIZED SIGNATURE', 46, h - 66);
    ctx.fillText('PAGE 1 OF 1', w - 122, h - 66);
  }

  function makeEditableDocTex(THREE, title, subtitle, body) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 640;
    drawDocCanvas(c.getContext('2d'), 512, 640, title, subtitle, body);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return { tex: t, canvas: c };
  }

  /* Soft radial caustic light pool cast onto mahogany wood through transparent crystal glass! */
  function makeCausticTex(THREE) {
    return makeTex(THREE, 'pmcaustic:v1', 256, 256, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.04, w * 0.5, h * 0.5, w * 0.48);
      g.addColorStop(0.0, 'rgba(255,228,175,0.68)');
      g.addColorStop(0.28, 'rgba(255,198,128,0.34)');
      g.addColorStop(0.55, 'rgba(180,108,42,0.12)');
      g.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,238,200,0.45)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.48, w * 0.16, h * 0.18, 0, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  /* True GLSL optical Fresnel crystal glass shader — crystal clear center showing background through water! */
  function createOpticalGlassMat(THREE, waterHeight = 0.62) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uWaterH: { value: waterHeight },
        uTint: { value: new THREE.Color('#ffe5be') }
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mv.xyz;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform float uTime, uWaterH;
        uniform vec3 uTint;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPos);
          float ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
          float fres = pow(max(0.001, 1.0 - ndv), 2.45);
          float g1 = exp(-pow((vUv.x - 0.19) * 20.0, 2.0));
          float g2 = exp(-pow((vUv.x - 0.78) * 26.0, 2.0)) * 0.72;
          float rimLip = smoothstep(0.935, 0.996, vUv.y);
          float baseBand = smoothstep(0.22, 0.02, vUv.y);
          float wave = sin(vUv.x * 12.566 + uTime * 2.2) * 0.008;
          float meniscus = exp(-pow((vUv.y - (uWaterH + wave)) * 62.0, 2.0));
          float inWater = smoothstep(uWaterH + 0.01, uWaterH - 0.02, vUv.y) * smoothstep(0.06, 0.18, vUv.y);
          float caustBand = exp(-pow((vUv.y - 0.09) * 24.0, 2.0)) * 0.45;
          vec3 edgeDark = vec3(0.012, 0.006, 0.003);
          vec3 specCol = mix(edgeDark, uTint, clamp(g1 * 1.25 + g2 * 0.88 + rimLip * 0.82 + meniscus * 0.72 + caustBand, 0.0, 1.0));
          vec3 col = mix(vec3(0.96, 0.84, 0.66), specCol, clamp(fres * 1.32 + g1 + g2 + rimLip + meniscus + caustBand, 0.0, 1.0));
          col *= mix(1.0, 0.86, inWater * (1.0 - fres));
          col += vec3(0.18, 0.11, 0.04) * (pow(max(0.0, g1), 1.4) + caustBand);
          float alpha = clamp(0.03 + fres * 0.82 + inWater * 0.14 + g1 * 0.78 + g2 * 0.52 + rimLip * 0.62 + meniscus * 0.58 + baseBand * 0.72, 0.0, 0.97);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }

  function makeTableTex(THREE, style) {
    return makeTex(THREE, `pmtbl:v3:${style}`, 512, 512, (ctx, w, h) => {
      if (style === 'black-marble' || style === 'carrara') {
        const isDark = style === 'black-marble';
        ctx.fillStyle = isDark ? '#121318' : '#dedbd4';
        ctx.fillRect(0, 0, w, h);
        for (let v = 0; v < 26; v++) {
          ctx.beginPath();
          let py = noise(v * 31) * h;
          ctx.moveTo(0, py);
          const drift = (noise(v * 7) - 0.5) * 1.4;
          for (let px = 0; px <= w; px += 10) {
            py += drift * 4 + (fbm(px * 0.015 + v * 2.1, v * 0.8, 3) - 0.5) * 16;
            ctx.lineTo(px, py);
          }
          ctx.lineWidth = 0.7 + noise(v * 17) * 3;
          ctx.strokeStyle = isDark
            ? (v % 4 === 0 ? 'rgba(205,172,118,0.34)' : 'rgba(220,224,230,0.16)')
            : (v % 3 === 0 ? 'rgba(115,112,108,0.3)' : 'rgba(160,156,148,0.18)');
          ctx.stroke();
        }
        return;
      }
      // Saturated warm cognac-mahogany wood matching REF RGB(174, 128, 91)!
      const base = style === 'noir-walnut' ? '#92441c' : style === 'oak' ? '#6c523c' : '#583824';
      const dark = shadeHex(base, 0.46), hi = shadeHex(base, 1.32);
      ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x++) {
        const mx = Math.abs(x - w / 2) / (w / 2);
        const wave = Math.sin(mx * 26 + fbm(mx * 4.5, 1.3, 3) * 14);
        const g = fbm(mx * 18, 0.4, 3);
        ctx.fillStyle = g > 0.56 ? hi : dark;
        ctx.globalAlpha = (0.26 + 0.24 * Math.max(0, wave)) * 0.46;
        ctx.fillRect(x, 0, 1, h);
      }
      ctx.globalAlpha = 1;
      // Fine crisp longitudinal mahogany pores for high-frequency realism up close!
      for (let i = 0; i < 1150; i++) {
        ctx.fillStyle = i % 3 === 0 ? 'rgba(20,6,2,0.34)' : 'rgba(255,205,148,0.12)';
        ctx.fillRect(noise(i * 19.1) * w, noise(i * 37.3) * h, 1, 22 + noise(i * 7.7) * 90);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.26)'; ctx.fillRect(w / 2 - 1, 0, 2, h);
    });
  }

  /* Ultra-clean cinematic backlit silhouette shader matching Image 2:
   * pure velvety black shadow interiors with delicate golden-amber halo ONLY along the
   * top/back contour facing the glowing smoke — ZERO neon joint stripes or doll plastic! */
  function createNoirSilhouetteMat(THREE, baseColorHex, opts = {}) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uBase: { value: new THREE.Color(baseColorHex || '#070504') },
        uRimColor: { value: new THREE.Color(opts.rimColor || '#f2ba74') },
        uRimPower: { value: opts.rimPower ?? 3.6 },
        uRimStrength: { value: opts.rimStrength ?? 1.45 },
        uFill: { value: opts.fill ?? 0.06 },
        uWeave: { value: opts.weave ?? 0 },
        uSheen: { value: opts.sheen ?? 0.1 },
        uBackDir: { value: new THREE.Vector3(0.0, 0.72, -0.69).normalize() }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec3 vWorldNormal;
        varying vec3 vLocal;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mv.xyz;
          vLocal = position;
          vNormal = normalize(normalMatrix * normal);
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uBase, uRimColor, uBackDir;
        uniform float uRimPower, uRimStrength, uFill, uWeave, uSheen;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec3 vWorldNormal;
        varying vec3 vLocal;
        void main() {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPos);
          vec3 WN = normalize(vWorldNormal);
          float ndv = clamp(dot(N, V), 0.0, 1.0);
          // Strictly top-back edge silhouette glow (prevents interior seams from lighting up!)
          float fres = pow(1.0 - ndv, uRimPower);
          float dirGate = smoothstep(0.05, 0.85, dot(WN, normalize(uBackDir)));
          float reveal = smoothstep(0.08, 0.82, uFill);
          vec3 key = normalize(vec3(0.22, 0.68, 0.7));
          float diffuse = max(dot(N, key), 0.0);
          // Procedural wool-suit micro-weave when Room Fill reveals garment texture
          float threads = sin(vLocal.y * 31.0) * sin((vLocal.x + vLocal.z) * 29.0);
          float weave = 1.0 + threads * uWeave * reveal * 0.09;
          vec3 col = uBase * weave * (0.24 + reveal * (0.48 + diffuse * 0.92));
          float sheen = pow(max(dot(N, normalize(key + V)), 0.0), mix(28.0, 10.0, uWeave));
          col += vec3(1.0, 0.91, 0.82) * sheen * uSheen * reveal;
          col += uRimColor * fres * dirGate * uRimStrength;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
  }

  /* Smooth, closed organic hairstyles tilted back so hairline wraps naturally with ZERO glowing headband edge! */
  function buildHair(THREE, group, hairStyle, hairMat) {
    if (hairStyle === 'bald') return;
    const crown = (sx, sy, sz, x, y, z, rx = -0.34) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(6.72, 32, 24), hairMat);
      m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.rotation.x = rx; group.add(m);
      return m;
    };
    if (hairStyle === 'bun-low') {
      crown(0.89, 1.05, 1.02, 0, 11.7, -0.75, -0.3);
      const knot = new THREE.Mesh(new THREE.SphereGeometry(2.75, 24, 18), hairMat);
      knot.position.set(0, 9.6, -6.1); knot.scale.set(0.95, 1.0, 1.02); group.add(knot);
      return;
    }
    if (hairStyle === 'bun') {
      crown(0.89, 1.05, 1.02, 0, 11.8, -0.75, -0.32);
      const knot = new THREE.Mesh(new THREE.SphereGeometry(3.25, 26, 20), hairMat);
      knot.position.set(0, 15.8, -5.9); knot.scale.set(0.95, 1.02, 0.98); group.add(knot);
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.78, 12, 24), hairMat);
      wrap.position.set(0, 14.9, -4.8); wrap.rotation.x = 0.68; group.add(wrap);
      return;
    }
    if (hairStyle === 'bob') {
      crown(0.94, 1.06, 1.04, 0, 11.6, -0.65, -0.22);
      const back = new THREE.Mesh(new THREE.SphereGeometry(6.4, 28, 20), hairMat);
      back.position.set(0, 7.6, -2.1); back.scale.set(0.96, 1.15, 0.72); group.add(back);
      return;
    }
    if (hairStyle === 'swept') {
      crown(0.89, 1.06, 1.05, 0, 11.9, -0.85, -0.36);
      const wave = new THREE.Mesh(new THREE.SphereGeometry(4.2, 22, 16), hairMat);
      wave.scale.set(0.98, 0.56, 0.88); wave.position.set(0, 15.8, 1.6); wave.rotation.x = -0.34; group.add(wave);
      return;
    }
    if (hairStyle === 'crop') {
      crown(0.89, 1.03, 1.0, 0, 12.0, -0.55, -0.28);
      return;
    }
    // Default: 'short' executive cut
    crown(0.89, 1.04, 1.02, 0, 11.75, -0.7, -0.32);
  }

  /* Detailed articulated 5-finger executive hand (palm + 4 multi-segment fingers + opposable thumb!) */
  function createDetailedHand(THREE, skinMat, side) {
    const handRoot = new THREE.Group();
    const wrist = new THREE.Mesh(new THREE.SphereGeometry(2.15, 14, 12), skinMat);
    wrist.scale.set(1.0, 0.68, 0.9); handRoot.add(wrist);

    const palm = new THREE.Mesh(new THREE.SphereGeometry(2.35, 18, 14), skinMat);
    palm.scale.set(1.08, 0.52, 1.38); palm.position.set(0, -0.1, 2.5); handRoot.add(palm);

    // 4 articulated fingers (index, middle, ring, pinky) with 3 phalanx segments each!
    const fingerSpecs = [
      { x: side * -1.45, len: [2.2, 1.6, 1.15], r: [0.56, 0.48, 0.40] }, // index
      { x: side * -0.45, len: [2.45, 1.8, 1.25], r: [0.58, 0.50, 0.41] }, // middle
      { x: side * 0.55,  len: [2.25, 1.65, 1.15], r: [0.54, 0.46, 0.38] }, // ring
      { x: side * 1.45,  len: [1.8, 1.3, 0.95], r: [0.46, 0.39, 0.33] }   // pinky
    ];
    const fingers = fingerSpecs.map((fs, fi) => {
      const fBase = new THREE.Group();
      fBase.position.set(fs.x, 0.08, 4.9 - (fi === 3 ? 0.55 : 0));
      handRoot.add(fBase);
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(fs.r[1], fs.r[0], fs.len[0], 10), skinMat);
      p1.rotation.x = Math.PI / 2; p1.position.z = fs.len[0] / 2; fBase.add(p1);
      const j2 = new THREE.Group(); j2.position.z = fs.len[0]; fBase.add(j2);
      const p2 = new THREE.Mesh(new THREE.CylinderGeometry(fs.r[2], fs.r[1], fs.len[1], 10), skinMat);
      p2.rotation.x = Math.PI / 2; p2.position.z = fs.len[1] / 2; j2.add(p2);
      const j3 = new THREE.Group(); j3.position.z = fs.len[1]; j2.add(j3);
      const p3 = new THREE.Mesh(new THREE.CylinderGeometry(fs.r[2] * 0.72, fs.r[2], fs.len[2], 10), skinMat);
      p3.rotation.x = Math.PI / 2; p3.position.z = fs.len[2] / 2; j3.add(p3);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(fs.r[2] * 0.76, 8, 8), skinMat);
      tip.position.z = fs.len[2]; j3.add(tip);
      return { base: fBase, mid: j2, dist: j3 };
    });

    // Opposable articulated thumb
    const tBase = new THREE.Group();
    tBase.position.set(side * -2.05, -0.05, 1.9);
    tBase.rotation.y = side * -0.58;
    handRoot.add(tBase);
    const tp1 = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.74, 2.3, 10), skinMat);
    tp1.rotation.x = Math.PI / 2; tp1.position.z = 1.15; tBase.add(tp1);
    const tj2 = new THREE.Group(); tj2.position.z = 2.3; tBase.add(tj2);
    const tp2 = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.6, 1.85, 10), skinMat);
    tp2.rotation.x = Math.PI / 2; tp2.position.z = 0.92; tj2.add(tp2);
    const ttip = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 8), skinMat);
    ttip.position.z = 1.85; tj2.add(ttip);

    function setCurl(curlAmt, spreadAmt = 0.04, tapIdx = -1, tapVal = 0) {
      fingers.forEach((f, i) => {
        const extraTap = i === tapIdx ? tapVal * 0.42 : 0;
        const c = curlAmt + extraTap + (i * 0.04);
        f.base.rotation.x = Math.max(-0.25, c * 0.52);
        f.base.rotation.y = side * (i - 1.5) * -spreadAmt;
        f.mid.rotation.x = Math.max(0, c * 0.68);
        f.dist.rotation.x = Math.max(0, c * 0.42);
      });
      tBase.rotation.x = Math.max(-0.15, curlAmt * 0.25);
      tj2.rotation.x = Math.max(0, curlAmt * 0.35);
    }

    return { root: handRoot, setCurl };
  }

  /* High-vertex sculpted, rim-lit executive silhouette character with detailed head,
   * seamless shoulders/elbows, changeable hair & costume, and LIVE articulated 5-finger hands! */
  function createNoirCharacter(THREE, opts) {
    const suitMat = createNoirSilhouetteMat(THREE, opts.suit || '#120d0a', { rimStrength: 1.48, rimPower: 3.45, weave: 1.0, sheen: 0.14 });
    const skinMat = createNoirSilhouetteMat(THREE, opts.skin || '#9e6f56', { rimStrength: 1.38, rimPower: 3.35, weave: 0, sheen: 0.14 });
    const hairMat = createNoirSilhouetteMat(THREE, '#090706', { rimStrength: 1.48, rimPower: 3.25, weave: 0.4, sheen: 0.1 });
    const shirtMat = createNoirSilhouetteMat(THREE, '#2e2926', { rimStrength: 1.0, rimPower: 3.6, weave: 0.5, sheen: 0.05 });

    const root = new THREE.Group();
    const hips = new THREE.Group(); hips.position.set(0, 32, 0); root.add(hips);
    hips.add(new THREE.Mesh(new THREE.BoxGeometry(20, 10, 13), suitMat));

    const spine = new THREE.Group(); spine.position.set(0, 6, 0); hips.add(spine);
    // Broad, naturally sloped executive torso (zero sharp collar/shoulder step edge!)
    if (THREE.LatheGeometry && THREE.Vector2) {
      const torsoPts = [
        new THREE.Vector2(8.6, 0),
        new THREE.Vector2(9.4, 7),
        new THREE.Vector2(10.8, 14.5),
        new THREE.Vector2(12.4, 21.5),
        new THREE.Vector2(11.6, 25.5),
        new THREE.Vector2(8.2, 28.4),
        new THREE.Vector2(4.5, 30.2)
      ];
      const torsoGeo = new THREE.LatheGeometry(torsoPts, 36);
      const chest = new THREE.Mesh(torsoGeo, suitMat);
      chest.scale.set(1.18, 1, 0.72); spine.add(chest);
    } else {
      const chest = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 8.8, 29, 28), suitMat);
      chest.scale.set(1.15, 1, 0.7); chest.position.set(0, 14.5, 0); spine.add(chest);
    }
    // Smooth blended shoulder-to-neck trapezius contour (eliminates armor shoulder bar!)
    const trap = new THREE.Mesh(new THREE.SphereGeometry(10.8, 28, 18), suitMat);
    trap.scale.set(1.36, 0.54, 0.74); trap.position.set(0, 24.4, -0.3); spine.add(trap);

    const costumeGroup = new THREE.Group(); spine.add(costumeGroup);
    function rebuildCostume(costume) {
      while (costumeGroup.children.length) costumeGroup.remove(costumeGroup.children[0]);
      if (costume === 'turtleneck') {
        // Low soft natural collar (no choking tall tube!)
        const tn = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.9, 3.6, 24), suitMat);
        tn.position.set(0, 29.2, 0.2); costumeGroup.add(tn);
        return;
      }
      if (costume === 'coat') {
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 9.8, 6.0, 28, 1, true), suitMat);
        collar.position.set(0, 29.5, -0.7); costumeGroup.add(collar);
        return;
      }
      for (const s of [-1, 1]) {
        const lap = new THREE.Mesh(new THREE.BoxGeometry(costume === 'double' ? 3.8 : 2.8, 14.5, 1.8), suitMat);
        lap.position.set(s * 3.8, 22.5, 6.9); lap.rotation.z = s * 0.25; costumeGroup.add(lap);
      }
      const shirt = new THREE.Mesh(new THREE.BoxGeometry(6.4, 11.2, 1.2), shirtMat);
      shirt.position.set(0, 23, 6.65); costumeGroup.add(shirt);
    }
    rebuildCostume(opts.costume || 'suit');

    // High-vertex sculpted head: cranium, cheekbones, jaw, chin, brow, nose bridge/tip, lips, ears, neck
    const headPivot = new THREE.Group(); headPivot.position.set(0, 30.5, 0); spine.add(headPivot);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 4.35, 8.8, 24), skinMat);
    neck.position.set(0, 2.8, -0.35); headPivot.add(neck);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(6.55, 36, 28), skinMat);
    skull.scale.set(0.86, 1.05, 0.99); skull.position.set(0, 11.3, -0.25); headPivot.add(skull);
    const jaw = new THREE.Mesh(new THREE.SphereGeometry(5.1, 28, 20), skinMat);
    jaw.scale.set(0.86, 1.12, 1.02); jaw.position.set(0, 7.6, 1.35); headPivot.add(jaw);
    const chin = new THREE.Mesh(new THREE.SphereGeometry(2.45, 20, 16), skinMat);
    chin.scale.set(0.95, 0.85, 1.05); chin.position.set(0, 4.9, 3.85); headPivot.add(chin);
    // Cheekbones blended smoothly inside the facial contour (no bulging spheres!)
    for (const s of [-1, 1]) {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(2.1, 18, 14), skinMat);
      cheek.scale.set(0.76, 0.62, 0.72); cheek.position.set(s * 2.15, 8.9, 3.0); headPivot.add(cheek);
      const ear = new THREE.Mesh(new THREE.SphereGeometry(1.45, 16, 12), skinMat);
      ear.scale.set(0.36, 1.15, 0.7); ear.position.set(s * 5.45, 9.9, -0.45); headPivot.add(ear);
    }
    // Natural recessed eye sockets + subtle dark eyes + catchlights + eyebrows + nostrils
    const eyeSocketMat = createNoirSilhouetteMat(THREE, '#1a110c', { rimStrength: 0.04, rimPower: 4.5, weave: 0, sheen: 0.04 });
    const eyeWhiteMat = createNoirSilhouetteMat(THREE, '#5a4d42', { rimStrength: 0.06, rimPower: 4.0, weave: 0, sheen: 0.25 });
    const irisMat = createNoirSilhouetteMat(THREE, '#18100a', { rimStrength: 0.06, rimPower: 3.5, weave: 0, sheen: 0.75 });
    for (const s of [-1, 1]) {
      const socket = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 12), eyeSocketMat);
      socket.scale.set(1.25, 0.62, 0.35); socket.position.set(s * 2.0, 10.65, 5.15); headPivot.add(socket);
      const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 10), eyeWhiteMat);
      eyeball.scale.set(1.15, 0.72, 0.68); eyeball.position.set(s * 2.0, 10.62, 5.48); headPivot.add(eyeball);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 8), irisMat);
      iris.position.set(s * 2.0, 10.62, 5.88); headPivot.add(iris);
      const browHair = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.32, 0.36), hairMat);
      browHair.position.set(s * 2.0, 11.48, 5.42); browHair.rotation.z = s * -0.09; headPivot.add(browHair);
      const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), eyeSocketMat);
      nostril.position.set(s * 0.56, 8.2, 6.45); headPivot.add(nostril);
    }
    const brow = new THREE.Mesh(new THREE.SphereGeometry(2.8, 20, 12), skinMat);
    brow.scale.set(1.22, 0.3, 0.65); brow.position.set(0, 11.75, 4.3); headPivot.add(brow);
    const nScale = opts.noseScale || 1.0;
    const noseBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.68 * nScale, 1.05 * nScale, 3.6, 16), skinMat);
    noseBridge.position.set(0, 9.95, 6.0); noseBridge.rotation.x = -0.34; headPivot.add(noseBridge);
    const noseTip = new THREE.Mesh(new THREE.SphereGeometry(1.02 * nScale, 16, 12), skinMat);
    noseTip.scale.set(0.96, 0.82, 1.15); noseTip.position.set(0, 8.45, 6.95); headPivot.add(noseTip);
    const upperLip = new THREE.Mesh(new THREE.SphereGeometry(1.25, 14, 10), skinMat);
    upperLip.scale.set(1.35, 0.42, 0.78); upperLip.position.set(0, 6.85, 5.7); headPivot.add(upperLip);
    const lowerLip = new THREE.Mesh(new THREE.SphereGeometry(1.18, 14, 10), skinMat);
    lowerLip.scale.set(1.28, 0.45, 0.78); lowerLip.position.set(0, 6.15, 5.55); headPivot.add(lowerLip);

    const hairGroup = new THREE.Group(); headPivot.add(hairGroup);
    buildHair(THREE, hairGroup, opts.hair || 'short', hairMat);

    // Seamless wool-suit arms tucked naturally at sides and resting forward on the mahogany table!
    function makeArm(side) {
      const sh = new THREE.Group(); sh.position.set(side * 10.6, 24.4, -0.2); spine.add(sh);
      const sleeveCurve = (THREE.CatmullRomCurve3 && THREE.Vector3)
        ? new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0.4, 0),
            new THREE.Vector3(side * 2.2, -8.8, 1.8),
            new THREE.Vector3(side * 1.4, -16.8, 6.8),
            new THREE.Vector3(side * -3.6, -17.4, 24.8)
          ])
        : null;
      if (sleeveCurve && THREE.TubeGeometry) {
        const sleeve = new THREE.Mesh(new THREE.TubeGeometry(sleeveCurve, 32, 3.35, 20, false), suitMat);
        sh.add(sleeve);
      } else {
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 2.9, 20, 24), suitMat);
        upper.position.set(0, -10, 4); upper.rotation.x = -0.35; sh.add(upper);
      }
      const el = new THREE.Group(); el.position.set(side * -3.6, -17.4, 24.8); sh.add(el);
      const hand = createDetailedHand(THREE, skinMat, side);
      hand.root.position.set(0, -0.2, 0.5);
      el.add(hand.root);
      return { sh, el, hand };
    }
    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);

    function makeLeg(side) {
      const hip = new THREE.Group(); hip.position.set(side * 5.8, -3, 0); hips.add(hip);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 3.7, 23, 18), suitMat); thigh.position.set(0, -11.5, 0); hip.add(thigh);
      const knee = new THREE.Group(); knee.position.set(0, -23, 0); hip.add(knee);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 2.8, 22, 18), suitMat); shin.position.set(0, -11, 0); knee.add(shin);
      return { hip, knee };
    }
    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);

    function applyPose(poseName, standBlend, time, phase) {
      const breathe = Math.sin(time * 1.25 + phase) * 0.018;
      const gest = Math.sin(time * 1.85 + phase * 1.7);
      const gest2 = Math.cos(time * 1.25 + phase * 2.3);
      let s = standBlend, lean = 0, pres = 0;
      if (poseName === 'seated') s = lerp(0, 1, standBlend);
      else if (poseName === 'standing') s = 1;
      else if (poseName === 'lean-in') { s = lerp(0, 1, standBlend); lean = 1; }
      else if (poseName === 'presenting') { s = 1; pres = 1; }
      else if (poseName === 'sit-to-stand') s = smooth((Math.sin(time * 0.85 + phase * 0.4) + 1) * 0.5);

      hips.position.y = lerp(31, 49, s);
      hips.position.z = lerp(-6, 0, s);
      const thP = lerp(-Math.PI * 0.48, 0, s), knP = lerp(Math.PI * 0.48, 0, s);
      leftLeg.hip.rotation.x = thP; rightLeg.hip.rotation.x = thP;
      leftLeg.knee.rotation.x = knP; rightLeg.knee.rotation.x = knP;
      spine.rotation.x = (lean ? 0.24 : 0.08) * (1 - s) + breathe;
      headPivot.rotation.x = -(lean ? 0.14 : 0.04) + Math.sin(time * 0.72 + phase) * 0.035;
      headPivot.rotation.y = Math.sin(time * 0.48 + phase * 1.9) * (pres ? 0.18 : 0.07);

      // Subtle live hand & forearm motion (arms already curve naturally from shoulders straight onto table!)
      const tapPulse = Math.max(0, Math.sin(time * 3.1 + phase * 4.2));
      if (pres) {
        rightArm.sh.rotation.x = -0.35 + gest * 0.14; rightArm.sh.rotation.z = 0.08 + gest2 * 0.04;
        rightArm.el.rotation.x = -0.25 + gest * 0.12;
        rightArm.hand.root.rotation.z = gest * 0.22;
        rightArm.hand.setCurl(0.18 + Math.max(0, gest2) * 0.26, 0.08);
        leftArm.sh.rotation.x = -0.18 + gest2 * 0.05; leftArm.sh.rotation.z = -0.04;
        leftArm.hand.setCurl(0.28 + Math.max(0, gest) * 0.15, 0.05);
      } else {
        const leanPitch = lean ? 0.08 : 0.0;
        const rLift = Math.max(0, Math.sin(time * 1.45 + phase * 2.1)) * 0.04;
        const lLift = Math.max(0, Math.cos(time * 1.15 + phase * 1.6)) * 0.03;
        leftArm.sh.rotation.x = leanPitch - lLift; leftArm.sh.rotation.z = 0; leftArm.el.rotation.x = lLift * 0.5;
        rightArm.sh.rotation.x = leanPitch - rLift; rightArm.sh.rotation.z = 0; rightArm.el.rotation.x = rLift * 0.5;
        leftArm.hand.root.rotation.z = gest2 * 0.05;
        rightArm.hand.root.rotation.z = gest * 0.06;
        leftArm.hand.setCurl(0.28 + lLift * 1.4, 0.04, 0, Math.max(0, -gest2) * 0.35);
        rightArm.hand.setCurl(0.24 + rLift * 1.6, 0.05, 0, tapPulse * 0.5);
      }
    }

    function setHair(hair) {
      while (hairGroup.children.length) hairGroup.remove(hairGroup.children[0]);
      buildHair(THREE, hairGroup, hair || 'short', hairMat);
    }

    return {
      root, mats: [suitMat, skinMat, hairMat, shirtMat], suitMat,
      applyPose, setHair, setCostume: rebuildCostume,
      appliedHair: opts.hair || 'short', appliedCostume: opts.costume || 'suit'
    };
  }

  /* Detailed executive chairs (shared between both 3D modes) */
  function createChairProp(THREE, style, uphHex, frameFinish, darkNoir = false) {
    const g = new THREE.Group();
    const leather = darkNoir
      ? createNoirSilhouetteMat(THREE, uphHex || '#161210', { rimStrength: 1.05, rimPower: 2.6 })
      : new THREE.MeshStandardMaterial({ color: uphHex || '#1f1b19', roughness: 0.44, metalness: 0.08 });
    const frame = makeMetalMat(THREE, frameFinish || 'bronze');
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x121215, roughness: 0.65, metalness: 0.2 });

    if (style === 'cantilever') {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(27, 4, 26), leather); seat.position.set(0, 27, 0); g.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(26, 29, 3.8), leather); back.position.set(0, 43, -12.5); back.rotation.x = -0.1; g.add(back);
      for (const s of [-13.5, 13.5]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 27, 8), frame); leg.position.set(s, 13.5, 11); g.add(leg);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 26), frame); rail.position.set(s, 1.2, -1); g.add(rail);
      }
      return g;
    }

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 4, 12), frame); hub.position.set(0, 4.5, 0); g.add(hub);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.1, 22, 12), frame); stem.position.set(0, 15, 0); g.add(stem);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const lg = new THREE.Group(); lg.rotation.y = a;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(17, 1.9, 2.4), frame); arm.position.set(8.5, 3, 0); arm.rotation.z = -0.12; lg.add(arm);
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 2.2, 10), wheelMat); wh.rotation.x = Math.PI / 2; wh.position.set(16, 1.8, 0); lg.add(wh);
      g.add(lg);
    }
    if (style === 'tufted') {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(30, 5.8, 29), leather); seat.position.set(0, 27.5, 0); g.add(seat);
      for (let r = 0; r < 5; r++) {
        const roll = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 27, 12), leather);
        roll.rotation.z = Math.PI / 2; roll.position.set(0, 34 + r * 7.4, -12 - r * 0.8); roll.scale.set(1, 0.72, 1); g.add(roll);
      }
      for (const s of [-14, 14]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 34, 6.5), leather); wing.position.set(s, 49, -10.5); wing.rotation.x = -0.09; g.add(wing);
      }
      return g;
    }
    for (let r = 0; r < 4; r++) {
      const sRib = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 27, 10), leather);
      sRib.rotation.z = Math.PI / 2; sRib.position.set(0, 26.8, 9 - r * 5.8); sRib.scale.set(1, 0.75, 1.15); g.add(sRib);
    }
    for (let r = 0; r < 7; r++) {
      const bRib = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 26.5, 10), leather);
      bRib.rotation.z = Math.PI / 2; bRib.position.set(0, 32 + r * 5.4, -12 - r * 0.7); bRib.scale.set(1, 0.85, 0.72); g.add(bRib);
    }
    return g;
  }

  /* Realistic tabletop legal folder + editable parchment sheet + luxury brass-nibbed fountain pen! */
  function createDocSet(THREE, docMat, folderMat, penMat) {
    const g = new THREE.Group();
    const folder = new THREE.Mesh(new THREE.BoxGeometry(24, 0.45, 31), folderMat);
    folder.position.y = 0.25; g.add(folder);
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(21.5, 0.35, 28), docMat);
    sheet.position.set(0.4, 0.58, 0.2); sheet.rotation.y = 0.04; g.add(sheet);
    // Luxury Montblanc-style fountain pen: glossy barrel + gold ring + pocket clip + tapered gold nib!
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xcfa455, roughness: 0.24, metalness: 0.92 });
    const penGrp = new THREE.Group();
    penGrp.position.set(5.4, 0.96, 1.8);
    penGrp.rotation.y = -0.22;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 11.2, 12), penMat);
    barrel.rotation.x = Math.PI / 2; penGrp.add(barrel);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.55, 12), goldMat);
    band.rotation.x = Math.PI / 2; band.position.z = -1.6; penGrp.add(band);
    const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), penMat);
    capTop.position.z = -5.65; penGrp.add(capTop);
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 3.6), goldMat);
    clip.position.set(0.28, 0.28, -3.5); penGrp.add(clip);
    const nib = new THREE.Mesh(new THREE.ConeGeometry(0.31, 2.2, 8), goldMat);
    nib.rotation.x = Math.PI / 2; nib.position.z = 6.7; penGrp.add(nib);
    g.add(penGrp);
    return g;
  }

  /* Multi-layer optical crystal water tumbler with razor-thin rim, clear blown base & caustic glow! */
  function createWaterGlass(THREE, glassMat, waterMat, rimMat) {
    const g = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 2.38, 8.8, 48, 1, true), glassMat);
    outer.position.y = 4.4; g.add(outer);
    const thinLipMat = new THREE.MeshBasicMaterial({ color: 0xffe8c2, transparent: true, opacity: 0.34, depthWrite: false });
    const lip = new THREE.Mesh(new THREE.TorusGeometry(3.04, 0.055, 8, 48), thinLipMat);
    lip.rotation.x = Math.PI / 2; lip.position.y = 8.8; g.add(lip);
    // Clear heavy crystal base with dark refractive underside ring
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x3b2412, roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.42, depthWrite: false });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.34, 2.38, 1.25, 40), baseMat);
    base.position.y = 0.62; g.add(base);
    const baseRim = new THREE.Mesh(new THREE.TorusGeometry(2.36, 0.06, 8, 40), thinLipMat);
    baseRim.rotation.x = Math.PI / 2; baseRim.position.y = 1.24; g.add(baseRim);
    // Subtle transparent water surface disc + razor-thin meniscus highlight (NO thick white band!)
    const waterDisc = new THREE.Mesh(new THREE.CircleGeometry(2.74, 40), waterMat);
    waterDisc.rotation.x = -Math.PI / 2; waterDisc.position.y = 5.45; g.add(waterDisc);
    const meniscusRing = new THREE.Mesh(new THREE.TorusGeometry(2.72, 0.042, 8, 40), thinLipMat);
    meniscusRing.rotation.x = Math.PI / 2; meniscusRing.position.y = 5.45; g.add(meniscusRing);
    return g;
  }

  /* =========================================================================
   * BUILDER 1: 'noir-3d' — DARK, SMOKY, BACKLIT SILHOUETTE BOARDROOM
   * Matches the original Power Meeting screenshot with 7 sculpted executives!
   * ========================================================================= */
  function buildNoirStage(THREE, data, stRef) {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050404);
    scene.fog = new THREE.FogExp2(0x080604, 0.0022);
    const camera = new THREE.PerspectiveCamera(44, 960 / 540, 1, 1800);

    // Deep velvet-dark floor shadow catcher (eliminates washed grey floor from rear orbit!)
    const voidMat = new THREE.MeshStandardMaterial({ color: 0x030202, roughness: 0.96, metalness: 0.02 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100), voidMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -60);
    floor.receiveShadow = true; scene.add(floor);

    // True 3D Volumetric Spotlight Cone (raised & feathered so ZERO hard cone rays appear!)
    const beamMat = createVolumetricBeamMat(THREE, data.pm3dLightColor || '#ffd08f');
    const beam = new THREE.Mesh(new THREE.ConeGeometry(285, 420, 48, 1, true), beamMat);
    beam.position.set(0, 178, -280);
    scene.add(beam);

    // True 3D Volumetric Smoke Cloud Cluster tucked gracefully behind Chairperson (brighter golden core halo!)
    const smokeGroup = new THREE.Group();
    const smokeLayers = [
      { x: 0,    y: 138, z: -292, w: 420, h: 335, seed: 1,  sp: 0.8,  op: 0.92 },
      { x: -120, y: 122, z: -278, w: 325, h: 265, seed: 4,  sp: -0.6, op: 0.74 },
      { x: 120,  y: 124, z: -282, w: 325, h: 265, seed: 8,  sp: 0.55, op: 0.74 },
      { x: 0,    y: 178, z: -312, w: 460, h: 355, seed: 12, sp: 0.35, op: 0.88 },
      { x: -58,  y: 98,  z: -268, w: 245, h: 205, seed: 17, sp: -0.4, op: 0.54 },
      { x: 60,   y: 100, z: -270, w: 245, h: 205, seed: 23, sp: 0.42, op: 0.54 },
      { x: 0,    y: 112, z: -252, w: 220, h: 185, seed: 31, sp: 0.25, op: 0.34 },
      { x: -175, y: 150, z: -315, w: 290, h: 245, seed: 37, sp: -0.3, op: 0.44 },
      { x: 175,  y: 148, z: -315, w: 290, h: 245, seed: 43, sp: 0.32, op: 0.44 },
      { x: 0,    y: 88,  z: -310, w: 375, h: 225, seed: 51, sp: -0.22, op: 0.56 },
      { x: 0,    y: 80,  z: -180, w: 235, h: 155, seed: 63, sp: 0.20, op: 0.54 } // Luminous Chairperson mist veil!
    ].map((s, idx) => {
      const mat = new THREE.MeshBasicMaterial({
        map: makeSmokeTex(THREE, s.seed), transparent: true, opacity: s.op,
        blending: THREE.NormalBlending, depthWrite: false, fog: false, color: 0xf4d29a
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), mat);
      mesh.position.set(s.x, s.y, s.z);
      smokeGroup.add(mesh);
      return { mesh, mat, baseX: s.x, baseY: s.y, baseZ: s.z, baseOp: s.op, sp: s.sp, idx };
    });
    scene.add(smokeGroup);

    // High-resolution crisp noir shadows (2048x2048 PCFSoftShadowMap!)
    // Placed slightly higher & angled so NO harsh white GGX glare blows out the mahogany table center!
    const hemi = new THREE.HemisphereLight(0xf0b268, 0x0b0401, 0.14); scene.add(hemi);
    const backLight = new THREE.DirectionalLight(0xf7ba6d, 1.32);
    backLight.position.set(14, 215, -245);
    backLight.castShadow = true;
    if (backLight.shadow) {
      backLight.shadow.mapSize.width = 2048;
      backLight.shadow.mapSize.height = 2048;
      backLight.shadow.camera.near = 25;
      backLight.shadow.camera.far = 640;
      backLight.shadow.camera.left = -155;
      backLight.shadow.camera.right = 155;
      backLight.shadow.camera.top = 140;
      backLight.shadow.camera.bottom = -70;
      backLight.shadow.bias = -0.0005;
      backLight.shadow.radius = 2.6;
    }
    scene.add(backLight);
    const fillLight = new THREE.DirectionalLight(0xc98242, 0.16);
    fillLight.position.set(-140, 200, 260); scene.add(fillLight);
    // Warm subtle under-table & front-edge directional bounce light (deepened for richer noir table shadow!)
    const underLight = new THREE.PointLight(0xd9863c, 0.16, 280, 1.8);
    underLight.position.set(0, 28, -45); scene.add(underLight);

    // Rich deep cognac-mahogany table matching REF RGB(174, 127, 91) (satin finish = zero mirror blowout!)
    const tableMat = new THREE.MeshStandardMaterial({
      map: makeTableTex(THREE, data.pm3dTableTexture || 'noir-walnut'),
      roughness: 0.78,
      metalness: 0.04,
      emissive: 0x1a0801,
      emissiveIntensity: 0.10
    });
    const tableTrimMat = makeMetalMat(THREE, data.pm3dTableTrim || 'matte-black');
    // Table spans Z: [-198, +106] (length 304 centered at -46) so Chairperson clears cleanly behind!
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(118, 4.8, 304), tableMat);
    tableTop.position.set(0, 42.5, -46);
    tableTop.receiveShadow = true; tableTop.castShadow = true;
    scene.add(tableTop);
    const tableBevel = new THREE.Mesh(new THREE.BoxGeometry(120, 1.5, 306), tableTrimMat);
    tableBevel.position.set(0, 39.8, -46); scene.add(tableBevel);
    const glowReflectMat = new THREE.MeshBasicMaterial({
      map: makeTableGlowTex(THREE), transparent: true, opacity: 0.32,
      blending: THREE.NormalBlending, depthWrite: false, fog: false, color: 0xb8682c
    });
    const tableGlow = new THREE.Mesh(new THREE.PlaneGeometry(112, 298), glowReflectMat);
    tableGlow.rotation.x = -Math.PI / 2; tableGlow.position.set(0, 45.05, -46); scene.add(tableGlow);

    // Soft neutral contact-shadow decal material for grounded folders, glasses & chair bases
    const contactTex = makeContactShadowTex(THREE);
    const contactMat = new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.44, depthWrite: false });
    const addContactShadow = (parent, x, y, z, sx, sz) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), contactMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, y, z);
      parent.add(m);
    };

    for (const z of [-148, 52]) {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(44, 40, 20), voidMat);
      ped.position.set(0, 20, z);
      ped.castShadow = true; ped.receiveShadow = true;
      scene.add(ped);
      addContactShadow(scene, 0, 0.08, z, 72, 42);
    }

    // Tabletop Props: 7 crisp editable legal folders + printed executive documents + pens + cast/contact shadows!
    const docGroup = new THREE.Group(); scene.add(docGroup);
    const docPack = makeEditableDocTex(THREE, data.pm3dDocTitle, data.pm3dDocSubtitle, data.pm3dDocBody);
    const docMat = new THREE.MeshStandardMaterial({ map: docPack.tex, roughness: 0.72, metalness: 0.02, emissive: 0x4d3a26, emissiveIntensity: 0.24 });
    const folderMat = new THREE.MeshStandardMaterial({ color: 0x1a1512, roughness: 0.6 });
    const penMat = new THREE.MeshStandardMaterial({ color: 0x0d0d10, roughness: 0.25, metalness: 0.85 });
    const docSpots = [
      { x: 0, z: -175, ry: 0 },
      { x: -34, z: -115, ry: 0.14 },
      { x: 34, z: -115, ry: -0.12 },
      { x: -35, z: -30, ry: -0.08 },
      { x: 35, z: -30, ry: 0.1 },
      { x: -34, z: 58, ry: 0.22 },
      { x: 34, z: 58, ry: -0.18 }
    ];
    for (const ds of docSpots) {
      const d = createDocSet(THREE, docMat, folderMat, penMat);
      d.position.set(ds.x, 45.1, ds.z);
      d.rotation.y = ds.ry;
      d.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      addContactShadow(docGroup, ds.x + 1.2, 45.12, ds.z + 4.0, 32, 40);
      docGroup.add(d);
    }

    const glassGroup = new THREE.Group(); scene.add(glassGroup);
    const glassMat = createOpticalGlassMat(THREE, 0.62);
    const waterMat = new THREE.MeshBasicMaterial({ color: 0xe6c89e, transparent: true, opacity: 0.10, depthWrite: false });
    const rimMat = new THREE.MeshBasicMaterial({ color: 0xfff0d2, transparent: true, opacity: 0.48, depthWrite: false, side: THREE.DoubleSide });
    const causticMat = new THREE.MeshBasicMaterial({ map: makeCausticTex(THREE), transparent: true, opacity: 0.86, blending: THREE.AdditiveBlending, depthWrite: false });
    const glassSpots = [
      { x: 18, z: -158 },
      { x: -20, z: -76 },
      { x: 14, z: 60 },
      { x: -22, z: -2 }
    ];
    for (const gs of glassSpots) {
      const wg = createWaterGlass(THREE, glassMat, waterMat, rimMat);
      wg.position.set(gs.x, 45.1, gs.z);
      wg.traverse(o => { if (o.isMesh) o.castShadow = true; });
      addContactShadow(glassGroup, gs.x, 45.13, gs.z + 2.8, 7.8, 10.5);
      const caust = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 16.5), causticMat);
      caust.rotation.x = -Math.PI / 2;
      caust.position.set(gs.x - 0.6, 45.16, gs.z + 6.8);
      glassGroup.add(caust);
      glassGroup.add(wg);
    }

    // 7 EXACT Executive Seats calibrated straight from Pass 3 50/50 alignment overlay!
    const placements = [
      { x: 0,   z: -206, ry: 0,               sc: 1.0 },   // 0: Chairperson veiled in luminous mist halo
      { x: -62, z: 48,   ry: Math.PI * 0.44,  sc: 1.0 },   // 1: Foreground left visibly framing corner!
      { x: -66, z: -22,  ry: Math.PI * 0.48,  sc: 1.0 },   // 2: Mid left leaning boldly onto table
      { x: -68, z: -108, ry: Math.PI * 0.51,  sc: 1.0 },   // 3: Back left (female seated, layered bob!)
      { x: 66,  z: -108, ry: -Math.PI * 0.51, sc: 1.0 },   // 4: Back right
      { x: 66,  z: -22,  ry: -Math.PI * 0.48, sc: 1.0 },   // 5: Mid right (female seated, iconic fuller high bun!)
      { x: 62,  z: 48,   ry: -Math.PI * 0.44, sc: 1.0 }    // 6: Foreground right visibly framing corner!
    ];

    const chairGroup = new THREE.Group(); scene.add(chairGroup);
    const rebuildChairs = (d) => {
      while (chairGroup.children.length) chairGroup.remove(chairGroup.children[0]);
      for (const p of placements) {
        const ch = createChairProp(THREE, d.pm3dChairStyle || 'tufted', d.pm3dChairColor || '#191412', d.pm3dChairFrame || 'bronze', true);
        ch.position.set(p.x, 0, p.z);
        ch.rotation.y = p.ry;
        ch.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        chairGroup.add(ch);
        addContactShadow(chairGroup, p.x, 0.08, p.z, 54, 54);
      }
    };
    rebuildChairs(data);

    const characters = placements.map((p, i) => {
      const rig = createNoirCharacter(THREE, {
        skin: ['#ad785c', '#8e604d', '#c59274', '#9f6f58', '#c18b70', '#8a5c49', '#ac755e'][i],
        noseScale: [0.9, 1.02, 0.92, 0.82, 1.1, 0.87, 1.05][i],
        suit: (data.pm3dCharSuits || defaults.pm3dCharSuits)[i],
        hair: (data.pm3dCharHairs || defaults.pm3dCharHairs)[i],
        costume: (data.pm3dCharCostumes || defaults.pm3dCharCostumes)[i]
      });
      rig.root.position.set(p.x, 0, p.z);
      rig.root.rotation.y = p.ry;
      if (p.sc) rig.root.scale.set(p.sc, p.sc, p.sc);
      scene.add(rig.root);
      return { rig, phase: i * 0.94 };
    });

    // Tag every 3D object for instant Raycaster click-to-select!
    tableTop.userData.pmPick = { asset: 'table' };
    docGroup.traverse(o => { o.userData.pmPick = { asset: 'table' }; });
    glassGroup.traverse(o => { o.userData.pmPick = { asset: 'table' }; });
    chairGroup.traverse(o => { o.userData.pmPick = { asset: 'chairs' }; });
    characters.forEach((ch, idx) => {
      ch.rig.root.traverse(o => { o.userData.pmPick = { asset: 'characters', charIdx: idx }; });
    });

    // High-res 512x512 multi-scale skin pore + fine micro-relief texture for ultra-real close-up faces!
    const skinMicroTex = makeTex(THREE, 'pmskinpore:v2', 512, 512, (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      const d = img.data;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const macro = fbm(x * 0.055, y * 0.055, 3);
          const pore = fbm(x * 0.24, y * 0.24, 3);
          const micro = noise(x * 2.1 + y * 3.7);
          const fine = macro * 0.35 + pore * 0.45 + micro * 0.20;
          const v = Math.round(128 + (fine - 0.5) * 110);
          const i = (y * w + x) * 4;
          d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, repeat: [8, 8], srgb: false });

    // Custom per-part segmentation shader (R=Hair, G=Suit/Dress, B=Shirt/Trousers)
    // Adds skin pore micro-relief, warm subsurface scatter rim, independent hair color & deep noir shadows!
    function createSegmentedHumanMat(map, normalMap, maskMap, initHair, initSuit, initShroud) {
      const uniforms = {
        uMaskMap: { value: maskMap },
        uSkinMicro: { value: skinMicroTex },
        uHairColor: { value: new THREE.Color(initHair || '#14100d') },
        uSuitColor: { value: new THREE.Color(initSuit || '#0e0b0a') },
        uShroud: { value: clamp((initShroud ?? 88) / 100) },
        uRimCol: { value: new THREE.Color('#eba958') },
        uRimPow: { value: 3.3 },
        uReveal: { value: 0.0 }
      };
      const mat = new THREE.MeshStandardMaterial({
        map,
        normalMap,
        normalScale: new THREE.Vector2(0.95, 0.95),
        color: new THREE.Color(0xffffff),
        roughness: 0.76,
        metalness: 0.02
      });
      mat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, uniforms);
        shader.fragmentShader =
          `uniform sampler2D uMaskMap;\nuniform sampler2D uSkinMicro;\nuniform vec3 uHairColor, uSuitColor, uRimCol;\nuniform float uShroud, uRimPow, uReveal;\n` +
          shader.fragmentShader.replace(
            '#include <map_fragment>',
            `#include <map_fragment>
             vec3 segM = texture2D(uMaskMap, vUv).rgb;
             float mHair = smoothstep(0.18, 0.65, segM.r);
             float mSuit = smoothstep(0.18, 0.65, max(segM.g, segM.b));
             float mSkin = clamp((1.0 - mHair) * (1.0 - mSuit), 0.0, 1.0);
             // Independent photorealistic hair tinting (preserves scanned strand luminance + warm salon luster!)
             float hLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
             vec3 hTinted = uHairColor * (0.48 + hLum * 1.52) + vec3(0.055, 0.032, 0.012) * pow(max(0.0, hLum), 1.6);
             diffuseColor.rgb = mix(diffuseColor.rgb, hTinted, mHair);
             // Deep velvet noir shroud covering suit/dress while keeping real fabric folds & shading!
             float sLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
             vec3 suitBase = max(uSuitColor, vec3(0.015, 0.012, 0.010));
             vec3 suitTinted = suitBase * (0.35 + sLum * 0.95) * (1.0 - uShroud * 0.72);
             diffuseColor.rgb = mix(diffuseColor.rgb, suitTinted, mSuit * (1.0 - mHair));
             // Multi-scale skin pore micro-variation + subtle warm subsurface ear/cheek scatter
             float pore = texture2D(uSkinMicro, vUv * 18.0).r - 0.5;
             vec3 skinRich = max(vec3(0.01), diffuseColor.rgb * (1.0 + pore * 0.16)) + vec3(0.036, 0.013, 0.005) * mSkin;
             // Soft noir shadow shroud when wide, smoothly revealed when zoomed in!
             float darkMul = mix(mix(1.0, 0.42, uShroud), 1.0, uReveal);
             diffuseColor.rgb = mix(diffuseColor.rgb, skinRich * darkMul, mSkin);
             diffuseColor.rgb = clamp(diffuseColor.rgb, vec3(0.005), vec3(1.0));`
          );
        // Safe NaN-free warm honey-amber Fresnel rim halo strictly along outer contour!
        // Extra soft backlit rim on hair strands (mHair) so hairlines shimmer like real cinema lighting!
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
           vec3 safeN = normalize(normal + vec3(0.0, 0.0, 0.0001));
           vec3 safeV = normalize(vViewPosition + vec3(0.0, 0.0, 0.0001));
           float rNdv = clamp(abs(dot(safeN, safeV)), 0.0, 1.0);
           float rFres = pow(max(0.0001, 1.0 - rNdv), max(1.0, uRimPow));
           float hRimBoost = mix(1.0, 1.55, smoothstep(0.18, 0.65, texture2D(uMaskMap, vUv).r));
           totalEmissiveRadiance += uRimCol * rFres * hRimBoost * mix(0.32, 0.14, uReveal);`
        );
      };
      mat.userData.segUniforms = uniforms;
      return mat;
    }

    // Helper: realistic tailored seated bent pelvis + thighs + shins + Oxford shoes for exec-male-upper!
    function createTailoredSeatedLegs(suitColorHex, charIdx) {
      const legs = new THREE.Group();
      const legMat = createNoirSilhouetteMat(THREE, suitColorHex || '#080605', { rimStrength: 0.55, rimPower: 3.4, weave: 1.0, sheen: 0.08 });
      const shoeMat = new THREE.MeshStandardMaterial({ color: 0x0b0908, roughness: 0.26, metalness: 0.28 });
      // Pelvis block seated flush ON top of chair cushion (y = 30.4)
      const pelvis = new THREE.Mesh(new THREE.BoxGeometry(20.5, 9.5, 17.5), legMat);
      pelvis.position.set(0, 31.2, -3.5);
      legs.add(pelvis);
      for (const s of [-1, 1]) {
        // Bent thigh resting on chair cushion extending cleanly forward under table
        const thigh = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 4.3, 25.5, 18), legMat);
        thigh.rotation.x = Math.PI / 2 - 0.05;
        thigh.position.set(s * 6.0, 32.0, 9.5);
        legs.add(thigh);
        // Rounded knee joint
        const knee = new THREE.Mesh(new THREE.SphereGeometry(4.45, 14, 12), legMat);
        knee.position.set(s * 6.0, 31.3, 21.8);
        legs.add(knee);
        // Vertical tailored trouser shin dropping straight down to floor
        const shin = new THREE.Mesh(new THREE.CylinderGeometry(4.15, 3.15, 29.0, 18), legMat);
        shin.position.set(s * 6.0, 16.5, 22.8);
        shin.rotation.x = -0.04;
        legs.add(shin);
        // Glossy leather Oxford dress shoe resting flat at Y = 0!
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.6, 12.0), shoeMat);
        shoe.position.set(s * 6.0, 1.8, 26.2);
        legs.add(shoe);
        const toe = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 10), shoeMat);
        toe.scale.set(1.0, 0.65, 1.35);
        toe.position.set(s * 6.0, 1.7, 31.8);
        legs.add(toe);
      }
      legs.traverse(o => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
          o.userData.pmPick = { asset: 'characters', charIdx };
        }
      });
      return { group: legs, mat: legMat };
    }

    // Build a curved UV-mapped hair-card ribbon sampled directly from a strip of hair-bob-strand.webp!
    function makeCurvedHairRibbon(u0, u1, width, length, bendX, bendY, twist, mat) {
      const segW = 3, segH = 10;
      const geo = new THREE.PlaneGeometry(width, length, segW, segH);
      const pos = geo.attributes.position;
      const uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const t = 1.0 - (vy + length * 0.5) / length; // 0=root, 1=tip
        const uNorm = (vx + width * 0.5) / width;
        // Graceful arch + twist + slight width taper toward tips
        const taper = 1.0 - t * 0.25;
        const x = vx * taper;
        const z = Math.sin(t * Math.PI) * bendX + Math.pow(t, 1.8) * bendY;
        const ang = t * twist;
        const rx = x * Math.cos(ang) - z * Math.sin(ang);
        const rz = x * Math.sin(ang) + z * Math.cos(ang);
        // Gentle cup curve across card width for lush 3D volume
        const cup = (uNorm - 0.5) * (uNorm - 0.5) * width * 0.42;
        pos.setXYZ(i, rx, vy, rz - cup);
        uv.setXY(i, u0 + uNorm * (u1 - u0), 1.0 - t);
      }
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    }

    // Helper: REAL STRAND-TEXTURED High Chignon Bun / Ponytail + wispy backlit flyaway cards!
    // Reuses hair-bob-strand.webp + hair-bob-normal.webp -> ZERO smooth plastic spheres!
    function createStrandCardBun(hairPack, hairColorHex, variant = 'high') {
      const g = new THREE.Group();
      const baseCol = new THREE.Color(hairColorHex || '#1a110b');
      const coreMat = new THREE.MeshStandardMaterial({
        color: baseCol.clone().multiplyScalar(0.72),
        roughness: 0.62,
        metalness: 0.04
      });
      const cardMat = hairPack
        ? new THREE.MeshStandardMaterial({
            map: hairPack.map,
            normalMap: hairPack.normalMap,
            normalScale: new THREE.Vector2(1.0, 1.0),
            alphaTest: 0.24,
            transparent: true,
            side: THREE.DoubleSide,
            color: baseCol.clone().multiplyScalar(1.75),
            roughness: 0.64,
            metalness: 0.02
          })
        : coreMat;
      const wispMat = hairPack
        ? new THREE.MeshStandardMaterial({
            map: hairPack.map,
            normalMap: hairPack.normalMap,
            alphaTest: 0.30,
            transparent: true,
            side: THREE.DoubleSide,
            color: baseCol.clone().multiplyScalar(1.72),
            roughness: 0.68,
            metalness: 0.01
          })
        : coreMat;

      // Dark solid inner knot so bright amber smoke never punches a hole through the middle
      const coreR = variant === 'low' ? 3.4 : 4.25;
      const core = new THREE.Mesh(new THREE.SphereGeometry(coreR, 22, 18), coreMat);
      core.scale.set(0.95, 1.0, 0.98);
      g.add(core);

      // Sleek base velvet cuff wrapped tightly where hair gathers from scalp
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.72, 10, 20), coreMat);
      cuff.position.set(0, -1.6, 2.0);
      cuff.rotation.x = 0.85;
      g.add(cuff);

      // 20 overlapping curved hair-strand ribbons wrapped spirally around the knot (plush twisted chignon!)
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        const ring = i % 2 === 0;
        const u0 = ring ? 0.01 : 0.29;
        const u1 = ring ? 0.27 : 0.55;
        const rib = makeCurvedHairRibbon(u0, u1, ring ? 4.8 : 4.1, ring ? 11.4 : 10.2, 3.3 + (i % 3) * 0.35, -1.2, (ring ? 1 : -1) * 1.25, cardMat);
        rib.rotation.set((i % 3 - 1) * 0.32 + 0.18, a, (i % 2 === 0 ? 0.24 : -0.24));
        rib.position.set(Math.sin(a) * 1.45, (ring ? 0.35 : -0.35), Math.cos(a) * 1.45 - 0.35);
        g.add(rib);
      }

      // 8 soft tucked wispy halo hair cards (ZERO angled card tips poking out!)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        const u0 = i % 2 === 0 ? 0.57 : 0.83;
        const u1 = i % 2 === 0 ? 0.81 : 0.99;
        const wisp = makeCurvedHairRibbon(u0, u1, 2.5, 6.8, 2.8, -0.5, (i % 2 === 0 ? 0.45 : -0.45), wispMat);
        wisp.rotation.set(0.10 + (i % 3) * 0.16, a, (i % 2 === 0 ? 0.22 : -0.22));
        wisp.position.set(Math.sin(a) * 1.25, 0.4 + (i % 3) * 0.25, Math.cos(a) * 1.25 - 0.35);
        g.add(wisp);
      }

      // Soft tucked root-blending strand cards hugging straight into her scalp/braid (no sharp diagonal spike!)
      if (variant === 'ponytail' || variant === 'high') {
        for (let i = 0; i < 6; i++) {
          const sp = (i - 2.5) * 0.55;
          const drape = makeCurvedHairRibbon(0.02, 0.27, 3.6, 8.8, 1.4, -0.6, sp * 0.18, cardMat);
          drape.position.set(sp * 1.0, -3.6, -1.0 + Math.abs(sp) * 0.25);
          drape.rotation.set(0.16, sp * 0.12, sp * 0.06);
          g.add(drape);
        }
      }

      return { group: g, mats: [coreMat, cardMat, wispMat], coreMat, cardMat, wispMat };
    }

    // Helper: SINGLE seamless tailored leaning arm pair (rounded shoulder cap -> elbow -> wrist -> 5-finger hand!)
    // On armless male scans, shoulder caps bridge directly into the scanned blazer socket -> ZERO double arms/hands!
    function createTableRestingArms(suitColorHex, skinColorHex, charIdx, isChair = false, shoulderOpts = null) {
      const armsGrp = new THREE.Group();
      const sleeveMat = createNoirSilhouetteMat(THREE, suitColorHex || '#080605', { rimStrength: 0.58, rimPower: 3.3, weave: 1.0, sheen: 0.14 });
      const cuffMat = new THREE.MeshStandardMaterial({ color: 0x3b3530, roughness: 0.72 });
      const handMat = createNoirSilhouetteMat(THREE, skinColorHex || '#7a5440', { rimStrength: 0.85, rimPower: 3.2, weave: 0, sheen: 0.12 });
      const shX = shoulderOpts ? shoulderOpts.x : 12.2;
      const shY = shoulderOpts ? shoulderOpts.y : 58.2;
      const shZ = shoulderOpts ? shoulderOpts.z : 1.5;
      const tubeR = shoulderOpts ? shoulderOpts.r : 3.05;
      // Compute target landing Y so wrist ALWAYS rests cleanly ON TOP of legal paper (world y ~47.4)!
      const dropY = -(shY - 47.7);
      const reachZ = isChair ? 19.5 : 23.5;
      const elbows = [];
      for (const side of [-1, 1]) {
        const armPivot = new THREE.Group();
        armPivot.position.set(side * shX, shY, shZ);
        // Smooth rounded shoulder cap bridging seamlessly into armless scanned blazer socket (male only)!
        if (shoulderOpts && !shoulderOpts.noCap) {
          const cap = new THREE.Mesh(new THREE.SphereGeometry(tubeR * 1.28, 20, 16), sleeveMat);
          cap.scale.set(1.04, 1.04, 1.12);
          cap.position.set(side * -0.4, 0.2, -0.3);
          cap.castShadow = true; cap.receiveShadow = true;
          armPivot.add(cap);
        }
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, -0.4, 0),
          new THREE.Vector3(side * 1.6, dropY * 0.56, 4.8),
          new THREE.Vector3(side * -1.4, dropY * 0.94, reachZ * 0.62),
          new THREE.Vector3(side * -4.2, dropY, reachZ)
        ]);
        const sleeve = new THREE.Mesh(new THREE.TubeGeometry(curve, 26, tubeR, 16, false), sleeveMat);
        sleeve.castShadow = true; sleeve.receiveShadow = true;
        armPivot.add(sleeve);
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.25, 1.5, 14), cuffMat);
        cuff.rotation.x = Math.PI / 2;
        cuff.position.set(side * -4.2, dropY, reachZ + 0.5);
        armPivot.add(cuff);
        const hand = createDetailedHand(THREE, handMat, side);
        hand.root.position.set(side * -4.4, dropY + 0.2, reachZ + 1.5);
        hand.root.rotation.y = side * -0.18;
        hand.root.scale.set(0.76, 0.76, 0.76);
        hand.root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        armPivot.add(hand.root);
        armsGrp.add(armPivot);
        elbows.push({ pivot: armPivot, hand, side });
      }
      armsGrp.traverse(o => { if (o.isMesh) o.userData.pmPick = { asset: 'characters', charIdx }; });
      return { group: armsGrp, elbows, sleeveMat, handMat };
    }

    // Asynchronously upgrade all 7 seats to real bone-rigged GLB humans (163-joint Skeleton)
    // OR fallback to scanned OBJ humans if pm3dUseRiggedGLB is disabled!
    const riggedGLBGroups = [];
    const riggedGLBMats = [];
    const riggedHairCards = [];
    const riggedPonytails = [];
    const scannedGroups = [];
    const scannedMats = [];
    const scannedHairCards = [];
    const scannedPonytails = [];
    const scannedLegMats = [];
    const scannedRestArms = [];

    // Safe Three.js r128 SkeletonUtils.clone equivalent so every seat owns an independent skeleton!
    function cloneSkinnedGLTF(source) {
      const sourceLookup = new Map();
      const cloneLookup = new Map();
      const clone = source.clone(true);
      const parallelTraverse = (a, b, cb) => {
        cb(a, b);
        for (let i = 0; i < a.children.length; i++) {
          parallelTraverse(a.children[i], b.children[i], cb);
        }
      };
      parallelTraverse(source, clone, (srcNode, clnNode) => {
        sourceLookup.set(clnNode, srcNode);
        cloneLookup.set(srcNode, clnNode);
      });
      clone.traverse((node) => {
        if (!node.isSkinnedMesh) return;
        const srcMesh = sourceLookup.get(node);
        const srcSkel = srcMesh && srcMesh.skeleton;
        if (!srcSkel) return;
        const clonedBones = srcSkel.bones.map(b => cloneLookup.get(b) || b);
        const clonedInverses = srcSkel.boneInverses.map(m => m.clone());
        node.skeleton = new THREE.Skeleton(clonedBones, clonedInverses);
        node.bindMatrix.copy(srcMesh.bindMatrix);
        node.bindMatrixInverse.copy(srcMesh.bindMatrixInverse);
      });
      return clone;
    }

    // Rest-pose local-space height/anatomy noir executive shader for rigged GLB humans!
    // Uses pre-skinning `position` (vRestPos) so suit/shirt/skin/shoes stay 100% locked as bones animate.
    function createRiggedExecMat(isFemale, initSuit, initSkin, initHair, initShroud) {
      const hRef = isFemale ? 1.593 : 1.786;
      const uniforms = {
        uSkinMicro: { value: skinMicroTex },
        uSuitColor: { value: new THREE.Color(initSuit || '#0e0b0a') },
        uSkinColor: { value: new THREE.Color(initSkin || '#a57256') },
        uHairColor: { value: new THREE.Color(initHair || '#1a120c') },
        uShroud: { value: clamp((initShroud ?? 88) / 100) },
        uRimCol: { value: new THREE.Color('#eba958') },
        uRimPow: { value: 3.1 },
        uReveal: { value: 0.0 },
        uHRef: { value: hRef },
        uIsFemale: { value: isFemale ? 1.0 : 0.0 }
      };
      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.86,
        metalness: 0.02,
        skinning: true
      });
      mat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, uniforms);
        shader.vertexShader =
          `varying vec3 vRestPos;\nvarying vec3 vRestNorm;\n` +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>\nvRestPos = position;\nvRestNorm = normal;`
          );
        shader.fragmentShader =
          `varying vec3 vRestPos;\nvarying vec3 vRestNorm;\nuniform sampler2D uSkinMicro;\nuniform vec3 uSuitColor, uSkinColor, uHairColor, uRimCol;\nuniform float uShroud, uRimPow, uReveal, uHRef, uIsFemale;\n` +
          shader.fragmentShader.replace(
            '#include <color_fragment>',
            `#include <color_fragment>
             float ny = vRestPos.y / max(0.01, uHRef);
             float ax = abs(vRestPos.x);
             float az = vRestPos.z;
             // Anatomy masks locked cleanly in rest-pose meters:
             float mHead = smoothstep(0.825, 0.855, ny);
             float mNeck = smoothstep(0.79, 0.82, ny) * (1.0 - smoothstep(0.84, 0.86, ny)) * (1.0 - smoothstep(0.08, 0.14, ax));
             // Hands (lateral extent of arms in T/A-pose rest geometry!)
             float handDist = uIsFemale > 0.5 ? 0.36 : 0.43;
             float mHand = smoothstep(handDist - 0.03, handDist + 0.03, ax) * smoothstep(0.45, 0.58, ny) * (1.0 - smoothstep(0.74, 0.80, ny));
             // Shoes (bottom 6.2% of body height)
             float mShoe = 1.0 - smoothstep(0.048, 0.072, ny);
             // Crisp dark-charcoal V-neck dress shirt / collar notch peeking at upper chest front
             float vWidth = mix(0.075, 0.015, clamp((0.81 - ny) / 0.14, 0.0, 1.0));
             float mShirt = smoothstep(0.69, 0.72, ny) * (1.0 - smoothstep(0.815, 0.835, ny))
                          * (1.0 - smoothstep(vWidth, vWidth + 0.025, ax)) * smoothstep(0.03, 0.08, az);
             // Full sculpted scalp hairline region on head (soft natural fade, zero sharp cap line!)
             float crownTop = smoothstep(0.905, 0.952, ny);
             float hairBack = smoothstep(0.865, 0.905, ny) * (1.0 - smoothstep(-0.025, 0.045, az));
             float hairSide = smoothstep(0.898, 0.935, ny) * smoothstep(0.056, 0.078, ax);
             float mScalp = clamp(max(crownTop, max(hairBack, hairSide)), 0.0, 1.0) * mHead;

             float mSkin = clamp(max(mHead * (1.0 - mScalp), max(mNeck, mHand)), 0.0, 1.0);
             // Deep velvet noir suit fabric grain matching original Power Meeting artwork!
             float weave = (texture2D(uSkinMicro, vRestPos.xy * 18.0 + vRestPos.zz * 9.0).r - 0.5);
             float suitShroud = 1.0 - uShroud * mix(0.88, 0.48, uReveal);
             vec3 suitCol = max(uSuitColor, vec3(0.007, 0.006, 0.005)) * (0.85 + weave * 0.18) * suitShroud;
             vec3 shirtCol = vec3(0.05, 0.042, 0.036) * mix(1.0, 0.45, uShroud * (1.0 - uReveal));
             vec3 shoeCol = vec3(0.010, 0.008, 0.007);
             vec3 skinCol = uSkinColor * (0.90 + weave * 0.12) * mix(mix(0.75, 0.28, uShroud), 1.0, uReveal);
             vec3 hairCol = uHairColor * (0.55 + weave * 0.25);

             vec3 finalAlbedo = suitCol;
             finalAlbedo = mix(finalAlbedo, shirtCol, mShirt * (1.0 - mSkin));
             finalAlbedo = mix(finalAlbedo, shoeCol, mShoe);
             finalAlbedo = mix(finalAlbedo, skinCol, mSkin);
             finalAlbedo = mix(finalAlbedo, hairCol, mScalp);
             diffuseColor.rgb = clamp(finalAlbedo, vec3(0.003), vec3(1.0));`
          );
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
           vec3 safeN = normalize(normal + vec3(0.0, 0.0, 0.0001));
           vec3 safeV = normalize(vViewPosition + vec3(0.0, 0.0, 0.0001));
           float rNdv = clamp(abs(dot(safeN, safeV)), 0.0, 1.0);
           float rFres = pow(max(0.0001, 1.0 - rNdv), max(1.0, 4.3));
           totalEmissiveRadiance += uRimCol * rFres * mix(0.20, 0.10, uReveal);`
        );
      };
      mat.userData.rigUniforms = uniforms;
      return mat;
    }

    // World-space delta rotation helper: rotates ANY bone cleanly in character-local space (+X=pitch, +Y=yaw, +Z=roll)
    // Handles Three.js r128 GLTFLoader's sanitized bone names (upperleg01L instead of upperleg01.L)!
    function createBoneRigController(rigRoot, isFemale) {
      const normKey = (s) => String(s || '').replace(/[^a-zA-Z0-9]/g, '');
      const bones = {};
      const restLocal = {};
      const restWorldQ = {};
      const trackedList = [
        'root', 'pelvis.L', 'pelvis.R',
        'upperleg01.L', 'upperleg01.R', 'lowerleg01.L', 'lowerleg01.R', 'foot.L', 'foot.R',
        'spine05', 'spine04', 'spine03', 'spine02', 'spine01', 'neck01', 'neck02', 'neck03', 'head',
        'clavicle.L', 'clavicle.R', 'upperarm01.L', 'upperarm01.R', 'lowerarm01.L', 'lowerarm01.R', 'wrist.L', 'wrist.R'
      ];
      const trackedSet = new Set(trackedList.map(normKey));
      rigRoot.updateMatrixWorld(true);
      const holderParent = rigRoot.parent;
      const invHolderQ = new THREE.Quaternion();
      if (holderParent) holderParent.getWorldQuaternion(invHolderQ).invert();
      rigRoot.traverse(o => {
        const nk = normKey(o.name);
        if (o.isBone && trackedSet.has(nk)) {
          bones[nk] = o;
          restLocal[nk] = o.quaternion.clone();
          const wq = new THREE.Quaternion();
          o.getWorldQuaternion(wq);
          // Store rest quaternion in character-local (holder) space so holder.rotation.y never twists axes!
          restWorldQ[nk] = invHolderQ.clone().multiply(wq);
        }
      });
      const restRootPos = bones.root ? bones.root.position.clone() : new THREE.Vector3();
      const qDelta = new THREE.Quaternion();
      const qTargetChar = new THREE.Quaternion();
      const qParentChar = new THREE.Quaternion();
      const qInvHolder = new THREE.Quaternion();
      const eulerTmp = new THREE.Euler(0, 0, 0, 'YXZ');

      // Rotate bone relative to its rest orientation in character-local axes (rx=+X pitch, ry=+Y yaw, rz=+Z roll)
      const setCharEulerDelta = (rawName, rx, ry, rz) => {
        const nk = normKey(rawName);
        const b = bones[nk];
        if (!b || !b.parent || !restWorldQ[nk]) return;
        eulerTmp.set(rx, ry, rz, 'YXZ');
        qDelta.setFromEuler(eulerTmp);
        qTargetChar.copy(qDelta).multiply(restWorldQ[nk]);
        if (holderParent) holderParent.getWorldQuaternion(qInvHolder).invert();
        else qInvHolder.identity();
        b.parent.updateWorldMatrix(true, false);
        b.parent.getWorldQuaternion(qParentChar);
        qParentChar.premultiply(qInvHolder);
        b.quaternion.copy(qParentChar.invert()).multiply(qTargetChar);
        b.updateMatrixWorld(true);
      };

      const applyPose = (poseName, standBlend, time, phase, charIdx) => {
        const s = clamp(standBlend || 0); // 0=seated, 1=standing
        const sit = 1.0 - s;
        const isLean = poseName === 'lean-in' || charIdx === 2 || charIdx === 5;
        const breathe = Math.sin(time * 1.25 + phase) * 0.018;
        const nod = Math.sin(time * 0.72 + phase * 1.4) * 0.032;
        const turn = Math.sin(time * 0.45 + phase * 1.7) * 0.055;

        // Root vertical drop so pelvis sits flush ON chair cushion (y=30.4) AND feet plant low under table!
        if (bones.root) {
          const dropY = isFemale ? -0.30 : -0.38;
          const backZ = isFemale ? -0.02 : -0.03;
          bones.root.position.set(
            restRootPos.x,
            restRootPos.y + dropY * sit + (isLean ? -0.01 : 0),
            restRootPos.z + backZ * sit + (isLean ? 0.02 : 0)
          );
          bones.root.updateMatrixWorld(true);
        }

        // Legs: exact seated 90-degree hip & knee bend (feet planted flat under the table at y=0!)
        const hipPitch = -1.52 * sit; // -87 deg around +X swings thighs horizontally along +Z
        const kneePitch = 0.04 * sit; // char-space target delta=+0.04 keeps shin vertical down!
        setCharEulerDelta('upperleg01.L', hipPitch, -0.06 * sit,  0.03 * sit);
        setCharEulerDelta('upperleg01.R', hipPitch,  0.06 * sit, -0.03 * sit);
        setCharEulerDelta('lowerleg01.L', kneePitch, 0, 0);
        setCharEulerDelta('lowerleg01.R', kneePitch, 0, 0);
        setCharEulerDelta('foot.L', 0.0, 0, 0);
        setCharEulerDelta('foot.R', 0.0, 0, 0);

        // Spine & subtle executive lean-in toward the mahogany table
        const lean = (isLean ? 0.22 : 0.09) * sit + breathe;
        setCharEulerDelta('spine05', lean * 0.25, 0, 0);
        setCharEulerDelta('spine03', lean * 0.45, turn * 0.15, 0);
        setCharEulerDelta('spine01', lean * 0.30, turn * 0.20, 0);
        setCharEulerDelta('neck01', -lean * 0.18 + nod * 0.4, turn * 0.35, 0);
        setCharEulerDelta('head', -lean * 0.15 + nod * 0.6, turn * 0.50, 0);

        // Arms: ONE continuous pair of real rigged arms reaching squarely ON TOP of the mahogany table (ZERO clipping!)
        const armWave = Math.sin(time * 0.95 + phase * 1.1) * 0.022;
        const uaPitch = (-0.86 - (isLean ? 0.10 : 0.0)) * sit + armWave;
        const faPitch = (-0.98 + (isLean ? 0.06 : 0.0)) * sit - armWave * 0.4;
        setCharEulerDelta('clavicle.L', 0, 0, -0.04 * sit);
        setCharEulerDelta('clavicle.R', 0, 0,  0.04 * sit);
        setCharEulerDelta('upperarm01.L', uaPitch, -0.14 * sit, -0.46 * sit);
        setCharEulerDelta('upperarm01.R', uaPitch,  0.14 * sit,  0.46 * sit);
        setCharEulerDelta('lowerarm01.L', faPitch, -0.22 * sit, -0.20 * sit);
        setCharEulerDelta('lowerarm01.R', faPitch,  0.22 * sit,  0.20 * sit);
        setCharEulerDelta('wrist.L', -0.18 * sit, 0, 0);
        setCharEulerDelta('wrist.R', -0.18 * sit, 0, 0);
        rigRoot.updateMatrixWorld(true);
      };

      return { bones, applyPose };
    }

    const useRiggedGLB = data.pm3dUseRiggedGLB !== false && typeof THREE.GLTFLoader === 'function';
    if (useRiggedGLB) {
      const glbBase = '/assets/3d/';
      const assetsBase = '/assets/power-meeting-3d/';
      const objCache = window.__pmScannedObjCache || (window.__pmScannedObjCache = {});
      const gltfLoader = new THREE.GLTFLoader();
      const texLoader = new THREE.TextureLoader();
      const objLoader = THREE.OBJLoader ? new THREE.OBJLoader() : null;
      const loadGLB = (file) => {
        const ck = `glb:${file}`;
        if (objCache[ck]) return objCache[ck];
        objCache[ck] = new Promise((resolve) => {
          gltfLoader.load(`${glbBase}${file}`, g => resolve(g), undefined, () => resolve(null));
        });
        return objCache[ck];
      };
      const loadHairCards = () => {
        if (!objLoader) return Promise.resolve(null);
        if (objCache['hair-bob']) return objCache['hair-bob'];
        objCache['hair-bob'] = new Promise((resolve) => {
          const loadTexP = (url, srgb) => new Promise(res => {
            const t = texLoader.load(url, () => res(t), undefined, () => res(t));
            if (srgb && THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
          });
          const loadObjP = (url) => new Promise(res => objLoader.load(url, o => res(o), undefined, () => res(null)));
          Promise.all([
            loadObjP(`${assetsBase}hair-bob.obj`),
            loadTexP(`${assetsBase}hair-bob-strand.webp`, true),
            loadTexP(`${assetsBase}hair-bob-normal.webp`, false)
          ]).then(([obj, hMap, hNorm]) => resolve(obj ? { obj, map: hMap, normalMap: hNorm } : null));
        });
        return objCache['hair-bob'];
      };

      const glbSeatConfig = [
        { isFemale: false, sc: 53.5, zOff: -4.0, ryExtra:  0.00 }, // 0: Chairperson
        { isFemale: false, sc: 51.0, zOff: -2.0, ryExtra:  0.12 }, // 1: FG Left
        { isFemale: false, sc: 52.0, zOff: -2.0, ryExtra:  0.06 }, // 2: Mid Left
        { isFemale: true,  sc: 53.5, zOff: -3.0, ryExtra: -0.14 }, // 3: Back Left (female, layered bob)
        { isFemale: false, sc: 52.0, zOff: -2.0, ryExtra: -0.06 }, // 4: Back Right
        { isFemale: true,  sc: 53.5, zOff: -3.0, ryExtra:  0.12 }, // 5: Mid Right (female, high bun)
        { isFemale: false, sc: 51.0, zOff: -2.0, ryExtra: -0.12 }  // 6: FG Right
      ];
      const defHColors = defaults.pm3dCharHairColors;
      const defSColors = defaults.pm3dCharSuits;
      const skinPalette = ['#ad785c', '#8e604d', '#c59274', '#9f6f58', '#c18b70', '#8a5c49', '#ac755e'];

      Promise.all([
        loadGLB('male-base.glb'),
        loadGLB('female-base.glb'),
        loadHairCards()
      ]).then(([maleGltf, femaleGltf, hairPack]) => {
        if (!maleGltf && !femaleGltf) return;
        glbSeatConfig.forEach((scfg, idx) => {
          const srcGltf = scfg.isFemale ? (femaleGltf || maleGltf) : (maleGltf || femaleGltf);
          if (!srcGltf || !srcGltf.scene || !characters[idx]) return;
          const initHair = (data.pm3dCharHairColors || defHColors)[idx] || '#1c120b';
          const initSuit = (data.pm3dCharSuits || defSColors)[idx] || '#0e0b0a';
          const initStyle = (data.pm3dCharHairs || defaults.pm3dCharHairs)[idx] || 'scanned';
          const mat = createRiggedExecMat(scfg.isFemale, initSuit, skinPalette[idx], initHair, data.pm3dDressShroud ?? 88);

          const rigClone = cloneSkinnedGLTF(srcGltf.scene);
          rigClone.traverse(n => {
            if (n.isMesh) {
              // Hide duplicate high-poly sub-mesh (eyeball overlay) if not needed — keep base body sharp!
              if (n.name === 'high-poly') {
                n.material = new THREE.MeshStandardMaterial({ color: 0x0b0908, roughness: 0.18, skinning: true });
              } else {
                n.material = mat;
              }
              n.castShadow = true;
              n.receiveShadow = true;
              n.frustumCulled = false; // Prevent disappearing SkinnedMesh bounds when bones pose!
              n.userData.pmPick = { asset: 'characters', charIdx: idx };
            }
          });

          const holder = new THREE.Group();
          holder.position.set(placements[idx].x, 0, placements[idx].z);
          holder.rotation.y = placements[idx].ry + (scfg.ryExtra || 0);
          rigClone.scale.set(scfg.sc, scfg.sc, scfg.sc);
          rigClone.position.set(0, 0, scfg.zOff || 0);
          holder.add(rigClone);

          // Build world-space bone rig controller & pose seated immediately!
          const rigCtrl = createBoneRigController(rigClone, scfg.isFemale);
          const initPose = (data.pm3dGlobalPose === 'mixed' ? (data.pm3dCharPoses || defaults.pm3dCharPoses)[idx] : data.pm3dGlobalPose) || 'seated';
          rigCtrl.applyPose(initPose, data.pm3dStandBlend || 0, 0, idx * 0.94, idx);

          // Attach hair cards & chignon buns DIRECTLY to the live `head` bone so they NEVER float or detach!
          const headBone = rigCtrl.bones.head;
          if (headBone) {
            const invSc = 1.0 / scfg.sc;
            if (hairPack && hairPack.obj) {
              const hairCardMesh = hairPack.obj.clone(true);
              const hMat = new THREE.MeshStandardMaterial({
                map: hairPack.map,
                normalMap: hairPack.normalMap,
                normalScale: new THREE.Vector2(1.1, 1.1),
                alphaTest: 0.24,
                transparent: true,
                side: THREE.DoubleSide,
                color: new THREE.Color(initHair).multiplyScalar(1.45),
                roughness: 0.44,
                metalness: 0.10
              });
              hairCardMesh.traverse(n => { if (n.isMesh) { n.material = hMat; n.castShadow = true; n.receiveShadow = true; } });
              const bobS = (scfg.isFemale ? 1.12 : 1.16);
              hairCardMesh.scale.set(bobS, bobS, bobS);
              hairCardMesh.position.set(0, 0.04, 0.01);
              hairCardMesh.visible = (initStyle === 'bob-cards');
              headBone.add(hairCardMesh);
              riggedHairCards.push({ mesh: hairCardMesh, mat: hMat, idx });
            }
            // High & Low strand-card chignon buns attached snug to the back of the live head bone!
            const pTail = createStrandCardBun(hairPack, initHair, 'high');
            pTail.group.scale.set(invSc * 0.82, invSc * 0.82, invSc * 0.82);
            pTail.group.position.set(0, 0.068, -0.082);
            pTail.group.visible = (initStyle === 'ponytail' || initStyle === 'bun');
            headBone.add(pTail.group);
            riggedPonytails.push({ mesh: pTail.group, coreMat: pTail.coreMat, cardMat: pTail.cardMat, wispMat: pTail.wispMat, variant: 'high', idx });

            const lowBun = createStrandCardBun(hairPack, initHair, 'low');
            lowBun.group.scale.set(invSc * 0.72, invSc * 0.72, invSc * 0.72);
            lowBun.group.position.set(0, 0.012, -0.082);
            lowBun.group.visible = (initStyle === 'bun-low');
            headBone.add(lowBun.group);
            riggedPonytails.push({ mesh: lowBun.group, coreMat: lowBun.coreMat, cardMat: lowBun.cardMat, wispMat: lowBun.wispMat, variant: 'low', idx });
          }

          characters[idx].rig.root.visible = false;
          scene.add(holder);
          riggedGLBGroups.push({ holder, rigClone, rigCtrl, mat, isFemale: scfg.isFemale, phase: idx * 0.94, idx });
          riggedGLBMats.push(mat);
        });
        window.__pmReadyInfo = {
          mode: 'rigged-glb',
          riggedGroups: riggedGLBGroups.length,
          hairCards: riggedHairCards.length,
          ponytails: riggedPonytails.length
        };
        try {
          if (stRef && stRef.renderer && stRef.active) stRef.renderer.render(stRef.active.scene, stRef.active.camera);
        } catch (_) {}
      });
    } else if (data.pm3dUseScanned !== false && THREE.OBJLoader) {
      const assetsBase = '/assets/power-meeting-3d/';
      const objCache = window.__pmScannedObjCache || (window.__pmScannedObjCache = {});
      const texLoader = new THREE.TextureLoader();
      const objLoader = new THREE.OBJLoader();
      const loadPack = (key, objFile) => {
        const ck = `${key}:${objFile || key}`;
        if (objCache[ck]) return objCache[ck];
        objCache[ck] = new Promise((resolve) => {
          const map = texLoader.load(`${assetsBase}${key}-diffuse.webp`);
          const normalMap = texLoader.load(`${assetsBase}${key}-normal.webp`);
          const maskMap = texLoader.load(`${assetsBase}${key}-mask.webp`);
          if (THREE.sRGBEncoding) map.encoding = THREE.sRGBEncoding;
          objLoader.load(`${assetsBase}${objFile || key}.obj`, obj => resolve({ obj, map, normalMap, maskMap }), undefined, () => resolve(null));
        });
        return objCache[ck];
      };
      const loadHairCards = () => {
        if (objCache['hair-bob']) return objCache['hair-bob'];
        objCache['hair-bob'] = new Promise((resolve) => {
          const loadTexP = (url, srgb) => new Promise(res => {
            const t = texLoader.load(url, () => res(t), undefined, () => res(t));
            if (srgb && THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
          });
          const loadObjP = (url) => new Promise(res => objLoader.load(url, o => res(o), undefined, () => res(null)));
          Promise.all([
            loadObjP(`${assetsBase}hair-bob.obj`),
            loadTexP(`${assetsBase}hair-bob-strand.webp`, true),
            loadTexP(`${assetsBase}hair-bob-normal.webp`, false)
          ]).then(([obj, hMap, hNorm]) => resolve(obj ? { obj, map: hMap, normalMap: hNorm } : null));
        });
        return objCache['hair-bob'];
      };

      // PASS 4 FINAL: Peak 50/50 silhouette match + fuller iconic Seat 5 high bun!
      const seatConfig = [
        { key: 'exec-male',          obj: 'exec-male-upper',    yOff: 25.0, sc: 0.94, ryExtra:  0.00, zOff: -1.5, tilt: 0.08, headPos: [1.95, 84.2, 3.8],    bobSc: 108, bobRy:  0.00,  bunPos: [1.95, 89.0, -4.5],  bunSc: 1.0,  isFemale: false },
        { key: 'exec-male',          obj: 'exec-male-upper',    yOff: 28.0, sc: 0.67, ryExtra:  0.14, zOff:  0.5, tilt: 0.16, headPos: [1.95, 84.2, 3.8],    bobSc: 108, bobRy:  0.00,  bunPos: [1.95, 89.0, -4.5],  bunSc: 1.0,  isFemale: false },
        { key: 'exec-male',          obj: 'exec-male-upper',    yOff: 29.2, sc: 0.72, ryExtra:  0.06, zOff:  0.5, tilt: 0.18, headPos: [1.95, 84.2, 3.8],    bobSc: 108, bobRy:  0.00,  bunPos: [1.95, 89.0, -4.5],  bunSc: 1.0,  isFemale: false },
        { key: 'exec-female-seated', obj: 'exec-female-seated', yOff:  1.6, sc: 0.68, ryExtra: -0.22, zOff: 14.5, tilt: 0.10, headPos: [2.4, 127.0, -34.2], bobSc: 112, bobRy: -1.224, bunPos: [7.2, 131.6, -36.0], bunSc: 1.15, isFemale: true  },
        { key: 'exec-male',          obj: 'exec-male-upper',    yOff: 28.4, sc: 0.69, ryExtra: -0.06, zOff:  0.5, tilt: 0.14, headPos: [1.95, 84.2, 3.8],    bobSc: 108, bobRy:  0.00,  bunPos: [1.95, 89.0, -4.5],  bunSc: 1.0,  isFemale: false },
        { key: 'exec-female-seated', obj: 'exec-female-seated', yOff:  0.8, sc: 0.64, ryExtra:  0.14, zOff: 14.5, tilt: 0.12, headPos: [2.4, 127.0, -34.2], bobSc: 112, bobRy: -1.224, bunPos: [7.6, 132.4, -36.4], bunSc: 1.18, isFemale: true  },
        { key: 'exec-male',          obj: 'exec-male-upper',    yOff: 28.0, sc: 0.67, ryExtra: -0.14, zOff:  0.5, tilt: 0.16, headPos: [1.95, 84.2, 3.8],    bobSc: 108, bobRy:  0.00,  bunPos: [1.95, 89.0, -4.5],  bunSc: 1.0,  isFemale: false }
      ];
      const defHColors = defaults.pm3dCharHairColors;
      const defSColors = defaults.pm3dCharSuits;
      Promise.all([
        loadPack('exec-male', 'exec-male-armless'),
        loadPack('exec-male', 'exec-male-legs-seated'),
        loadPack('exec-female-seated', 'exec-female-seated'),
        loadPack('exec-female-seated', 'exec-female-seated-nobraid'),
        loadHairCards()
      ]).then(([malePack, maleLegsPack, femalePack, femaleNoBraidPack, hairPack]) => {
        const packs = { 'exec-male': malePack, 'exec-female-seated': femalePack };
        seatConfig.forEach((scfg, idx) => {
          const pack = packs[scfg.key];
          if (!pack || !pack.obj || !characters[idx]) return;
          const initHair = (data.pm3dCharHairColors || defHColors)[idx] || '#1c120b';
          const initSuit = (data.pm3dCharSuits || defSColors)[idx] || '#0e0b0a';
          const mat = createSegmentedHumanMat(pack.map, pack.normalMap, pack.maskMap, initHair, initSuit, data.pm3dDressShroud ?? 88);
          const initStyle = (data.pm3dCharHairs || defaults.pm3dCharHairs)[idx] || 'scanned';
          const clone = pack.obj.clone(true);
          let bodyBraid = null, bodyNoBraid = null;
          const setupMeshTree = (tree) => {
            tree.traverse(node => {
              if (node.isMesh) {
                node.material = mat;
                node.castShadow = true;
                node.receiveShadow = true;
                node.userData.pmPick = { asset: 'characters', charIdx: idx };
              }
            });
          };
          if (scfg.isFemale && femaleNoBraidPack && femaleNoBraidPack.obj) {
            bodyBraid = pack.obj.clone(true);
            setupMeshTree(bodyBraid);
            bodyNoBraid = femaleNoBraidPack.obj.clone(true);
            setupMeshTree(bodyNoBraid);
            // Solid dark sweater-collar & nape fill tucked cleanly inside torso (zero edge peeking!)
            const patchMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(initSuit || '#080605').multiplyScalar(0.65), roughness: 0.88 });
            const backPatch = new THREE.Mesh(new THREE.SphereGeometry(5.6, 16, 12), patchMat);
            backPatch.scale.set(0.65, 1.05, 0.36);
            backPatch.position.set(2.4, 108.0, -34.8);
            backPatch.rotation.y = -1.224;
            bodyNoBraid.add(backPatch);
            bodyBraid.visible = (initStyle === 'scanned');
            bodyNoBraid.visible = (initStyle !== 'scanned');
            while (clone.children.length) clone.remove(clone.children[0]);
            clone.add(bodyBraid);
            clone.add(bodyNoBraid);
          } else {
            setupMeshTree(clone);
          }
          // Mount real Hair_Cards_01_Layered_Bob aligned to EXACT head facing yaw (-70.1 deg on female!)
          if (hairPack && hairPack.obj) {
            const hairCardMesh = hairPack.obj.clone(true);
            const hMat = new THREE.MeshStandardMaterial({
              map: hairPack.map,
              normalMap: hairPack.normalMap,
              normalScale: new THREE.Vector2(1.15, 1.15),
              alphaTest: 0.24,
              transparent: true,
              side: THREE.DoubleSide,
              color: new THREE.Color(initHair).multiplyScalar(1.42),
              roughness: 0.42,
              metalness: 0.12
            });
            hairCardMesh.traverse(n => { if (n.isMesh) { n.material = hMat; n.castShadow = true; n.receiveShadow = true; } });
            hairCardMesh.scale.set(scfg.bobSc, scfg.bobSc, scfg.bobSc);
            hairCardMesh.position.set(scfg.headPos[0], scfg.headPos[1], scfg.headPos[2]);
            hairCardMesh.rotation.set(-0.06, scfg.bobRy, 0);
            hairCardMesh.visible = ((data.pm3dCharHairs || defaults.pm3dCharHairs)[idx] === 'bob-cards');
            clone.add(hairCardMesh);
            scannedHairCards.push({ mesh: hairCardMesh, mat: hMat, idx });
          }
          // Mount REAL STRAND-CARD High Chignon Bun / Ponytail along EXACT back-of-crown axis!
          const pTail = createStrandCardBun(hairPack, initHair, 'high');
          pTail.group.position.set(scfg.bunPos[0], scfg.bunPos[1], scfg.bunPos[2]);
          pTail.group.rotation.y = scfg.bobRy;
          const bsc = scfg.bunSc || 1.0;
          pTail.group.scale.set(bsc, bsc, bsc);
          pTail.group.visible = ((data.pm3dCharHairs || defaults.pm3dCharHairs)[idx] === 'ponytail' || (data.pm3dCharHairs || defaults.pm3dCharHairs)[idx] === 'bun');
          clone.add(pTail.group);
          scannedPonytails.push({ mesh: pTail.group, coreMat: pTail.coreMat, cardMat: pTail.cardMat, wispMat: pTail.wispMat, variant: 'high', idx });

          // Mount REAL STRAND-CARD Low Chignon Bun (shown when user chooses 'bun-low'!)
          const lowBun = createStrandCardBun(hairPack, initHair, 'low');
          lowBun.group.position.set(scfg.bunPos[0] - (scfg.isFemale ? 0.5 : 0), scfg.bunPos[1] - 11.5, scfg.bunPos[2] - (scfg.isFemale ? 1.5 : 0));
          lowBun.group.rotation.y = scfg.bobRy;
          lowBun.group.scale.set(0.92, 0.92, 0.92);
          lowBun.group.visible = ((data.pm3dCharHairs || defaults.pm3dCharHairs)[idx] === 'bun-low');
          clone.add(lowBun.group);
          scannedPonytails.push({ mesh: lowBun.group, coreMat: lowBun.coreMat, cardMat: lowBun.cardMat, wispMat: lowBun.wispMat, variant: 'low', idx });

          clone.scale.set(scfg.sc, scfg.sc, scfg.sc);
          clone.position.set(0, scfg.yOff, scfg.zOff || 0);
          clone.rotation.set(scfg.tilt, scfg.ryExtra, 0);

          const holder = new THREE.Group();
          holder.position.set(placements[idx].x, 0, placements[idx].z);
          holder.rotation.y = placements[idx].ry;
          holder.add(clone);

          // Male seats get REAL PHOTOGRAMMETRY-SCANNED bent trousers + leather dress shoes (matching lady's quality!)
          if (!scfg.isFemale && maleLegsPack && maleLegsPack.obj) {
            const realLegs = maleLegsPack.obj.clone(true);
            setupMeshTree(realLegs);
            const legSc = Math.min(scfg.sc, 0.70);
            realLegs.scale.set(legSc, legSc, legSc);
            realLegs.position.set(0, 0.0, (scfg.zOff || 0) - 2.0);
            realLegs.rotation.y = scfg.ryExtra * 0.5;
            holder.add(realLegs);
          }

          // SINGLE seamless pair of leaning forearms + 5-finger hands resting ON the mahogany table!
          // Tilt-matched exact shoulder socket coordinates -> ZERO overhang, ZERO double arms/hands!
          const skinHex = ['#ad785c', '#8e604d', '#c59274', '#9f6f58', '#c18b70', '#8a5c49', '#ac755e'][idx];
          const shOpts = scfg.isFemale
            ? { x: 11.4, y: 52.8, z: 3.0, r: 2.25, noCap: true }
            : {
                x: 16.4 * scfg.sc,
                y: scfg.yOff + 54.5 * scfg.sc * Math.cos(scfg.tilt),
                z: (scfg.zOff || 0) + 54.5 * scfg.sc * Math.sin(scfg.tilt) - 1.2,
                r: Math.max(3.0, 4.9 * scfg.sc)
              };
          const rArms = createTableRestingArms(initSuit, skinHex, idx, idx === 0, shOpts);
          rArms.group.rotation.y = scfg.ryExtra * 0.45;
          holder.add(rArms.group);
          scannedRestArms.push({ ...rArms, phase: idx * 0.94, idx });

          characters[idx].rig.root.visible = false;
          scene.add(holder);
          scannedGroups.push({ holder, clone, bodyBraid, bodyNoBraid, isFemale: scfg.isFemale, baseY: scfg.yOff, baseTilt: scfg.tilt, phase: idx * 0.94, idx });
          scannedMats.push(mat);
        });
        window.__pmReadyInfo = {
          scannedGroups: scannedGroups.length,
          hairCards: scannedHairCards.length,
          ponytails: scannedPonytails.length,
          hasHairPack: !!(hairPack && hairPack.obj),
          hasNoBraid: !!(femaleNoBraidPack && femaleNoBraidPack.obj)
        };
        try {
          if (stRef && stRef.renderer && stRef.active) stRef.renderer.render(stRef.active.scene, stRef.active.camera);
        } catch (_) {}
      });
    }

    return {
      mode: 'noir-3d', scene, camera, beam, beamMat, smokeGroup, smokeLayers,
      hemi, backLight, fillLight, underLight, tableMat, tableTrimMat, glowReflectMat,
      docGroup, docPack, glassGroup, glassMat, characters, placements,
      scannedGroups, scannedMats, scannedHairCards, scannedPonytails, scannedLegMats, scannedRestArms,
      riggedGLBGroups, riggedGLBMats, riggedHairCards, riggedPonytails, rebuildChairs,
      appliedTbl: data.pm3dTableTexture,
      appliedTrim: data.pm3dTableTrim,
      appliedChair: `${data.pm3dChairStyle}|${data.pm3dChairColor}|${data.pm3dChairFrame}`,
      appliedDoc: `${data.pm3dDocTitle}|${data.pm3dDocSubtitle}|${data.pm3dDocBody}`
    };
  }

  /* =========================================================================
   * BUILDER 2: 'skyline-3d' — PRESERVED CITY-WINDOW 3D BOARDROOM
   * Kept lower in Scene preset dropdown so no previous 3D work is discarded.
   * ========================================================================= */
  function buildSkylineStage(THREE, data) {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c1424);
    scene.fog = new THREE.FogExp2(0x243048, 0.0005);
    const camera = new THREE.PerspectiveCamera(42, 960 / 540, 1, 2400);

    // Simple panoramic skyline silhouettes with sunlit faces & drifting fog
    const skyMat = new THREE.MeshBasicMaterial({ color: 0x203454, side: THREE.BackSide });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(1800, 24, 16), skyMat));

    const towerMat = new THREE.MeshStandardMaterial({ color: 0x1d2b40, roughness: 0.34, metalness: 0.65, emissive: 0xffdfb0, emissiveIntensity: 0.14 });
    const cityGroup = new THREE.Group();
    for (let i = -8; i <= 8; i++) {
      const h = 150 + noise(i * 19) * 260;
      const t = new THREE.Mesh(new THREE.BoxGeometry(56, h, 52), towerMat);
      t.position.set(i * 98, -140 + h / 2, -560 - (Math.abs(i) % 3) * 140);
      cityGroup.add(t);
    }
    scene.add(cityGroup);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 740), new THREE.MeshStandardMaterial({ color: 0x222026, roughness: 0.92 }));
    floor.rotation.x = -Math.PI / 2; scene.add(floor);
    const tableMat = new THREE.MeshStandardMaterial({ map: makeTableTex(THREE, data.pm3dTableTexture === 'noir-walnut' ? 'walnut' : data.pm3dTableTexture), roughness: 0.45 });
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(126, 5, 320), tableMat);
    tableTop.position.set(0, 42.5, -50); scene.add(tableTop);

    const hemi = new THREE.HemisphereLight(0xaec6e6, 0x4f3e32, 0.85); scene.add(hemi);
    const sunLight = new THREE.DirectionalLight(0xffd1a1, 1.5); sunLight.position.set(360, 280, 240); scene.add(sunLight);

    const placements = [
      { x: 0, z: -202, ry: 0 },
      { x: -72, z: 36, ry: Math.PI * 0.48 },
      { x: -74, z: -48, ry: Math.PI * 0.5 },
      { x: -72, z: -124, ry: Math.PI * 0.52 },
      { x: 72, z: -124, ry: -Math.PI * 0.52 },
      { x: 74, z: -48, ry: -Math.PI * 0.5 },
      { x: 72, z: 36, ry: -Math.PI * 0.48 }
    ];
    const chairGroup = new THREE.Group(); scene.add(chairGroup);
    const rebuildChairs = (d) => {
      while (chairGroup.children.length) chairGroup.remove(chairGroup.children[0]);
      for (const p of placements) {
        const ch = createChairProp(THREE, d.pm3dChairStyle || 'ribbed', d.pm3dChairColor || '#1f1b19', d.pm3dChairFrame || 'chrome', false);
        ch.position.set(p.x, 0, p.z); ch.rotation.y = p.ry; chairGroup.add(ch);
      }
    };
    rebuildChairs(data);

    const characters = placements.map((p, i) => {
      const rig = createNoirCharacter(THREE, {
        skin: ['#ad785c', '#8e604d', '#c59274', '#9f6f58', '#c18b70', '#8a5c49', '#ac755e'][i],
        noseScale: [0.9, 1.02, 0.92, 0.82, 1.1, 0.87, 1.05][i],
        suit: (data.pm3dCharSuits || defaults.pm3dCharSuits)[i],
        hair: (data.pm3dCharHairs || defaults.pm3dCharHairs)[i],
        costume: (data.pm3dCharCostumes || defaults.pm3dCharCostumes)[i]
      });
      rig.root.position.set(p.x, 0, p.z); rig.root.rotation.y = p.ry;
      scene.add(rig.root);
      return { rig, phase: i * 0.94 };
    });

    return {
      mode: 'skyline-3d', scene, camera, hemi, sunLight, towerMat, tableMat, characters, rebuildChairs,
      appliedTbl: data.pm3dTableTexture,
      appliedChair: `${data.pm3dChairStyle}|${data.pm3dChairColor}|${data.pm3dChairFrame}`
    };
  }

  function renderToHost(host, data, time) {
    if (!host || !window.THREE) return false;
    const d = { ...defaults, ...data };
    const THREE = window.THREE;
    const wantedMode = d.pmRenderMode === 'skyline-3d' ? 'skyline-3d' : 'noir-3d';

    let st = stages.get(host);
    if (!st) {
      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: false, antialias: true });
        renderer.setSize(960, 540, false);
        if (renderer.shadowMap) {
          renderer.shadowMap.enabled = true;
          renderer.shadowMap.type = THREE.PCFSoftShadowMap || 2;
        }
        if (THREE.ACESFilmicToneMapping) { renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08; }
        if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
      } catch { return false; }
      renderer.domElement.className = 'pm-3d-canvas';
      renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:auto;cursor:grab;z-index:1;touch-action:none;';
      const vig = document.createElement('div');
      vig.className = 'pm-3d-vignette';
      vig.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:2;';
      // Tiny calm interactive hand HUD pill inside 3D viewport (no clutter!)
      const hud = document.createElement('div');
      hud.className = 'pm-3d-hand-hud';
      hud.style.cssText = 'position:absolute;bottom:10px;left:10px;z-index:5;display:flex;align-items:center;gap:6px;padding:4px 9px;border-radius:999px;background:rgba(12,11,16,0.72);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,0.12);color:#DCD7E8;font-size:10.5px;pointer-events:auto;user-select:none;';
      hud.innerHTML = `<span title="Drag to orbit, Shift+Drag to pan, Scroll to zoom, Click character to select">✋ Drag · Scroll · Click object</span><button type="button" data-pm-cam-reset style="background:rgba(150,104,219,0.22);border:1px solid rgba(150,104,219,0.45);color:#EFE6FF;border-radius:999px;padding:1px 7px;font-size:10px;cursor:pointer;">Reset</button>`;
      st = {
        renderer, vignette: vig, hud, active: null, cache: {},
        userCam: { yaw: 0, pitch: 0, panX: 0, panY: 0, zoom: 0, active: false, dragging: false, moved: false, lx: 0, ly: 0, button: 0 }
      };

      // Wire interactive Hand Orbit / Pan / Zoom + Raycaster Click-to-Select!
      const el = renderer.domElement;
      const uc = st.userCam;
      el.addEventListener('pointerdown', e => {
        uc.dragging = true; uc.moved = false; uc.lx = e.clientX; uc.ly = e.clientY; uc.button = e.button;
        el.style.cursor = 'grabbing';
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      });
      el.addEventListener('pointermove', e => {
        if (!uc.dragging) return;
        const dx = e.clientX - uc.lx, dy = e.clientY - uc.ly;
        if (Math.hypot(dx, dy) > 2) uc.moved = true;
        uc.lx = e.clientX; uc.ly = e.clientY;
        uc.active = true;
        if (e.shiftKey || uc.button === 2) {
          uc.panX -= dx * 0.35; uc.panY += dy * 0.28;
        } else {
          uc.yaw -= dx * 0.0065;
          uc.pitch = Math.max(-0.48, Math.min(0.55, uc.pitch + dy * 0.005));
        }
        renderToHost(host, window.tplGetContextualData?.('power-meeting') || d, window.topCustomizerState?.currentTime || 0);
      });
      const stopDrag = e => {
        if (!uc.dragging) return;
        uc.dragging = false;
        el.style.cursor = 'grab';
        // Single click without dragging -> Raycaster pick character/object!
        if (!uc.moved && st.active && THREE.Raycaster && THREE.Vector2) {
          const rect = el.getBoundingClientRect();
          const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
          const ray = new THREE.Raycaster();
          ray.setFromCamera(ndc, st.active.camera);
          const hits = ray.intersectObjects(st.active.scene.children, true);
          for (const h of hits) {
            const pick = h.object?.userData?.pmPick;
            if (pick) {
              const patch = { pmSelectedAsset: pick.asset };
              if (pick.charIdx !== undefined) patch.pm3dActiveChar = pick.charIdx;
              window.tplSetContextualData?.('power-meeting', patch);
              window.tplRenderContextualInspector?.('power-meeting');
              break;
            }
          }
        }
      };
      el.addEventListener('pointerup', stopDrag);
      el.addEventListener('pointercancel', stopDrag);
      el.addEventListener('contextmenu', e => e.preventDefault());
      el.addEventListener('wheel', e => {
        e.preventDefault();
        uc.active = true;
        uc.zoom = Math.max(-180, Math.min(280, uc.zoom - e.deltaY * 0.28));
        renderToHost(host, window.tplGetContextualData?.('power-meeting') || d, window.topCustomizerState?.currentTime || 0);
      }, { passive: false });
      const resetCam = () => {
        uc.yaw = 0; uc.pitch = 0; uc.panX = 0; uc.panY = 0; uc.zoom = 0; uc.active = false; uc.focusChar = null;
        renderToHost(host, window.tplGetContextualData?.('power-meeting') || d, window.topCustomizerState?.currentTime || 0);
      };
      const focusAtEvent = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!st.active || !THREE.Raycaster || !THREE.Vector2) return;
        const rect = el.getBoundingClientRect();
        const clientX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
        const clientY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;
        const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
        const ray = new THREE.Raycaster();
        ray.setFromCamera(ndc, st.active.camera);
        const hits = ray.intersectObjects(st.active.scene.children, true);
        let hitIdx = null;
        for (const h of hits) {
          const pick = h.object?.userData?.pmPick;
          if (pick && pick.charIdx !== undefined) { hitIdx = pick.charIdx; break; }
        }
        if (hitIdx !== null) {
          if (uc.focusChar === hitIdx) {
            resetCam();
          } else {
            uc.focusChar = hitIdx;
            uc.active = true;
            uc.yaw = 0; uc.pitch = 0; uc.panX = 0; uc.panY = 0; uc.zoom = 0;
            window.tplSetContextualData?.('power-meeting', { pmSelectedAsset: 'characters', pm3dActiveChar: hitIdx });
            window.tplRenderContextualInspector?.('power-meeting');
            renderToHost(host, window.tplGetContextualData?.('power-meeting') || d, window.topCustomizerState?.currentTime || 0);
          }
        } else {
          resetCam();
        }
      };
      el.addEventListener('dblclick', focusAtEvent);
      let lastPmTouch = 0;
      el.addEventListener('touchend', e => {
        const now = performance.now();
        if (now - lastPmTouch < 320 && !uc.moved) {
          focusAtEvent(e);
          lastPmTouch = 0;
        } else {
          lastPmTouch = now;
        }
      });
      // 6-DOF Keyboard free-roam navigation (W/S/Up/Down forward-back, A/D/Left/Right strafe, Q/E down-up)
      const onKey = (e) => {
        if (!el.isConnected || !['w','a','s','d','q','e','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) return;
        const tag = (e.target?.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        uc.active = true; uc.focusChar = null;
        if (e.key === 'w' || e.key === 'ArrowUp') uc.zoom = Math.min(280, uc.zoom + 14);
        if (e.key === 's' || e.key === 'ArrowDown') uc.zoom = Math.max(-180, uc.zoom - 14);
        if (e.key === 'a' || e.key === 'ArrowLeft') uc.panX -= 10;
        if (e.key === 'd' || e.key === 'ArrowRight') uc.panX += 10;
        if (e.key === 'q') uc.panY -= 8;
        if (e.key === 'e') uc.panY += 8;
        renderToHost(host, window.tplGetContextualData?.('power-meeting') || d, window.topCustomizerState?.currentTime || 0);
      };
      window.addEventListener('keydown', onKey);
      hud.innerHTML = `<span title="Drag to orbit · Shift+Drag/Arrows to move · Scroll/W/S to zoom · Q/E up-down · Double-click character to zoom in">✋ Drag · Dbl-click zoom · Click</span><button type="button" data-pm-cam-reset style="background:rgba(150,104,219,0.22);border:1px solid rgba(150,104,219,0.45);color:#EFE6FF;border-radius:999px;padding:1px 7px;font-size:10px;cursor:pointer;">Reset</button>`;
      hud.querySelector('[data-pm-cam-reset]')?.addEventListener('click', resetCam);

      stages.set(host, st);
    }
    if (!st.cache[wantedMode]) {
      st.cache[wantedMode] = wantedMode === 'skyline-3d' ? buildSkylineStage(THREE, d) : buildNoirStage(THREE, d, st);
    }
    const sc = st.cache[wantedMode];
    st.active = sc;

    if (!host.contains(st.renderer.domElement)) host.appendChild(st.renderer.domElement);
    if (!host.contains(st.vignette)) host.appendChild(st.vignette);
    if (st.hud && !host.contains(st.hud)) host.appendChild(st.hud);
    st.renderer.domElement.style.display = '';
    st.vignette.style.display = '';
    if (st.hud) st.hud.style.display = 'flex';

    // Shared updates: rebuildable chairs, table, character hair/costume/pose
    if (sc.appliedTbl !== d.pm3dTableTexture) {
      sc.tableMat.map = makeTableTex(THREE, d.pm3dTableTexture || 'noir-walnut');
      sc.tableMat.metalness = (d.pm3dTableTexture === 'black-marble' || d.pm3dTableTexture === 'carrara') ? 0.28 : 0.2;
      sc.tableMat.needsUpdate = true;
      sc.appliedTbl = d.pm3dTableTexture;
    }
    const chairSig = `${d.pm3dChairStyle}|${d.pm3dChairColor}|${d.pm3dChairFrame}`;
    if (sc.appliedChair !== chairSig) {
      sc.rebuildChairs(d);
      sc.appliedChair = chairSig;
    }

    const gPose = d.pm3dGlobalPose || 'mixed';
    const standBlend = clamp((d.pm3dStandBlend ?? 0) / 100);
    const gSpeed = Math.max(0.1, (d.pm3dGestureSpeed ?? 100) / 100);
    const charPoses = Array.isArray(d.pm3dCharPoses) ? d.pm3dCharPoses : defaults.pm3dCharPoses;
    const charHairs = Array.isArray(d.pm3dCharHairs) ? d.pm3dCharHairs : defaults.pm3dCharHairs;
    const charCostumes = Array.isArray(d.pm3dCharCostumes) ? d.pm3dCharCostumes : defaults.pm3dCharCostumes;
    const charSuits = Array.isArray(d.pm3dCharSuits) ? d.pm3dCharSuits : defaults.pm3dCharSuits;
    const rimMul = clamp((d.pm3dRimStrength ?? 100) / 100);
    const fillAmt = clamp((d.pm3dRoomFill ?? 14) / 100);
    const lightCol = new THREE.Color(d.pm3dLightColor || '#ffd494');
    const backOn = d.pm3dBacklightOn !== false;
    const lightBri = backOn ? clamp((d.pm3dLightBrightness ?? 105) / 100) * 1.4 : 0.08;

    sc.characters.forEach((ch, idx) => {
      const h = charHairs[idx] || 'short';
      const co = charCostumes[idx] || 'suit';
      if (ch.rig.appliedHair !== h) { ch.rig.setHair(h); ch.rig.appliedHair = h; }
      if (ch.rig.appliedCostume !== co) { ch.rig.setCostume(co); ch.rig.appliedCostume = co; }
      ch.rig.suitMat.uniforms.uBase.value.set(charSuits[idx] || '#100e0d');
      for (const m of ch.rig.mats) {
        m.uniforms.uRimColor.value.copy(lightCol);
        m.uniforms.uRimStrength.value = (wantedMode === 'skyline-3d' ? 0.65 : 1.75) * rimMul * (backOn ? Math.max(0.25, lightBri) : 0.14);
        m.uniforms.uFill.value = wantedMode === 'skyline-3d' ? 0.85 : fillAmt;
      }
      const pName = gPose === 'mixed' ? (charPoses[idx] || 'seated') : gPose;
      ch.rig.applyPose(pName, standBlend, time * gSpeed, ch.phase);
    });

    if (wantedMode === 'noir-3d') {
      // Noir table gloss, props visibility, 3D volumetric spotlight cone & camera-facing smoke cluster!
      sc.tableMat.roughness = Math.max(0.68, 0.90 - clamp((d.pm3dTableGloss ?? 78) / 100) * 0.18);
      sc.docGroup.visible = d.pm3dShowDocs !== false;
      sc.glassGroup.visible = d.pm3dShowGlasses !== false;
      if (sc.glassMat?.uniforms?.uTime) sc.glassMat.uniforms.uTime.value = time;
      const docSig = `${d.pm3dDocTitle}|${d.pm3dDocSubtitle}|${d.pm3dDocBody}`;
      if (sc.docPack && sc.appliedDoc !== docSig) {
        drawDocCanvas(sc.docPack.canvas.getContext('2d'), sc.docPack.canvas.width, sc.docPack.canvas.height, d.pm3dDocTitle, d.pm3dDocSubtitle, d.pm3dDocBody);
        sc.docPack.tex.needsUpdate = true;
        sc.appliedDoc = docSig;
      }
      sc.beam.visible = backOn;
      if (sc.beamMat.uniforms) {
        sc.beamMat.uniforms.uColor.value.copy(lightCol);
        sc.beamMat.uniforms.uOpacity.value = backOn ? clamp(lightBri * 0.28) : 0;
      }
      sc.glowReflectMat.color.copy(new THREE.Color('#7c3e12').lerp(lightCol, 0.14));
      sc.glowReflectMat.opacity = backOn ? clamp(0.10 + lightBri * 0.10 * (d.pm3dTableGloss ?? 78) / 100) : 0;

      // Live breathing, lean-in, INDEPENDENT hair color, dark-shrouded dress/suit & strand hair cards!
      const charHairCols = Array.isArray(d.pm3dCharHairColors) ? d.pm3dCharHairColors : defaults.pm3dCharHairColors;
      const shroudAmt = clamp((d.pm3dDressShroud ?? 88) / 100);
      if (sc.riggedGLBGroups && sc.riggedGLBGroups.length) {
        sc.riggedGLBGroups.forEach(rg => {
          rg.holder.visible = true;
          if (sc.characters[rg.idx]) sc.characters[rg.idx].rig.root.visible = false;
          const pName = gPose === 'mixed' ? (charPoses[rg.idx] || 'seated') : gPose;
          const effStand = pName === 'standing' ? 1.0 : standBlend;
          rg.rigCtrl.applyPose(pName, effStand, time * gSpeed, rg.phase, rg.idx);
          const u = rg.mat.userData?.rigUniforms;
          if (u) {
            u.uHairColor.value.set(charHairCols[rg.idx] || '#1a120c');
            u.uSuitColor.value.set(charSuits[rg.idx] || '#0e0b0a');
            u.uShroud.value = shroudAmt * (1.0 - clamp(fillAmt * 0.9));
            u.uRimCol.value.copy(lightCol);
          }
        });
        for (const hc of sc.riggedHairCards || []) {
          const baseH = new THREE.Color(charHairCols[hc.idx] || '#1c130c');
          hc.mat.color.copy(baseH).multiplyScalar(1.45);
          hc.mesh.visible = (charHairs[hc.idx] === 'bob-cards');
        }
        for (const pt of sc.riggedPonytails || []) {
          const base = new THREE.Color(charHairCols[pt.idx] || '#1a110b');
          if (pt.coreMat) pt.coreMat.color.copy(base).multiplyScalar(0.72);
          if (pt.cardMat) pt.cardMat.color.copy(base).multiplyScalar(1.75);
          if (pt.wispMat) pt.wispMat.color.copy(base).multiplyScalar(1.72);
          const hs = charHairs[pt.idx];
          pt.mesh.visible = pt.variant === 'low' ? (hs === 'bun-low') : (hs === 'ponytail' || hs === 'bun');
        }
      } else if (sc.scannedGroups && sc.scannedGroups.length) {
        const useScan = d.pm3dUseScanned !== false && gPose !== 'sit-to-stand' && gPose !== 'standing' && standBlend < 0.1;
        sc.scannedGroups.forEach(sg => {
          sg.holder.visible = useScan;
          if (sc.characters[sg.idx]) sc.characters[sg.idx].rig.root.visible = !useScan;
          if (useScan) {
            const pName = gPose === 'mixed' ? (charPoses[sg.idx] || 'seated') : gPose;
            const hs = charHairs[sg.idx] || 'scanned';
            if (sg.bodyBraid && sg.bodyNoBraid) {
              sg.bodyBraid.visible = (hs === 'scanned');
              sg.bodyNoBraid.visible = (hs !== 'scanned');
            }
            const leanExtra = pName === 'lean-in' ? 0.08 : 0;
            const breathe = Math.sin(time * 1.25 * gSpeed + sg.phase) * 0.012;
            const sway = Math.sin(time * 0.65 * gSpeed + sg.phase * 1.3) * 0.008;
            sg.clone.rotation.x = sg.baseTilt + leanExtra + breathe;
            sg.clone.rotation.y = Math.sin(time * 0.45 * gSpeed + sg.phase * 1.7) * 0.038;
            sg.clone.rotation.z = sway;
          }
        });
        sc.scannedMats.forEach((sm, i) => {
          const u = sm.userData?.segUniforms;
          if (u) {
            u.uHairColor.value.set(charHairCols[i] || '#14100d');
            u.uSuitColor.value.set(charSuits[i] || '#0e0b0a');
            u.uShroud.value = shroudAmt * (1.0 - clamp(fillAmt * 0.9));
            u.uRimCol.value.copy(lightCol);
          }
        });
        for (const lm of sc.scannedLegMats || []) {
          lm.mat.uniforms.uBase.value.set(charSuits[lm.idx] || '#080605');
          lm.mat.uniforms.uRimColor.value.copy(lightCol);
          lm.mat.uniforms.uFill.value = fillAmt;
        }
        // Animate leaning forearms & 5-finger hands resting naturally on the mahogany table!
        for (const ra of sc.scannedRestArms || []) {
          ra.sleeveMat.uniforms.uBase.value.set(charSuits[ra.idx] || '#080605');
          ra.sleeveMat.uniforms.uRimColor.value.copy(lightCol);
          ra.sleeveMat.uniforms.uFill.value = fillAmt;
          ra.handMat.uniforms.uRimColor.value.copy(lightCol);
          ra.handMat.uniforms.uFill.value = fillAmt;
          const pName = gPose === 'mixed' ? (charPoses[ra.idx] || 'seated') : gPose;
          const isLeaning = pName === 'lean-in' || ra.idx === 1 || ra.idx === 2 || ra.idx === 5 || ra.idx === 6;
          const tap = Math.max(0, Math.sin(time * 2.8 * gSpeed + ra.phase * 3.1));
          const breathe = Math.sin(time * 1.25 * gSpeed + ra.phase) * 0.012;
          ra.group.position.z = isLeaning ? 2.4 : 0.0;
          ra.elbows.forEach(eb => {
            eb.pivot.rotation.x = breathe + (isLeaning ? 0.035 : 0.0);
            eb.hand.setCurl(0.28 + (isLeaning ? 0.14 : 0.0), 0.05, eb.side > 0 ? 0 : -1, tap * 0.42);
          });
        }
        for (const hc of sc.scannedHairCards || []) {
          const baseH = new THREE.Color(charHairCols[hc.idx] || '#1c130c');
          hc.mat.color.copy(baseH).multiplyScalar(1.42);
          if (hc.capMat) hc.capMat.color.copy(baseH).multiplyScalar(0.75);
          hc.mesh.visible = (charHairs[hc.idx] === 'bob-cards');
        }
        for (const pt of sc.scannedPonytails || []) {
          const base = new THREE.Color(charHairCols[pt.idx] || '#1a110b');
          if (pt.coreMat) pt.coreMat.color.copy(base).multiplyScalar(0.72);
          if (pt.cardMat) pt.cardMat.color.copy(base).multiplyScalar(1.75);
          if (pt.wispMat) pt.wispMat.color.copy(base).multiplyScalar(1.72);
          const hs = charHairs[pt.idx];
          pt.mesh.visible = pt.variant === 'low' ? (hs === 'bun-low') : (hs === 'ponytail' || hs === 'bun');
        }
      }
      const shadowsOn = d.pm3dShadowsOn !== false;
      sc.backLight.castShadow = shadowsOn;
      sc.backLight.color.copy(lightCol);
      sc.backLight.intensity = backOn ? (1.15 + lightBri * 0.65) : 0.08;
      if (sc.underLight) {
        sc.underLight.color.copy(lightCol);
        sc.underLight.intensity = backOn ? clamp((d.pm3dUnderLight ?? 58) / 100) * 1.15 : 0;
      }
      sc.fillLight.intensity = 0.10 + fillAmt * 1.65;
      sc.hemi.intensity = 0.10 + fillAmt * 1.15;
      sc.hemi.color.copy(lightCol);
    } else {
      sc.sunLight.color.set(d.pm3dSunColor || '#ffd1a1');
      sc.sunLight.intensity = d.pm3dSunOn !== false ? 1.55 : 0.28;
      sc.hemi.intensity = 0.25 + clamp((d.pm3dAmbient ?? 46) / 100) * 1.0;
      sc.towerMat.emissiveIntensity = d.pm3dCityLightsOn !== false ? 0.28 : 0.0;
    }

    // Camera animation + live interactive Hand Orbit / Pan / Zoom + Double-click Character Focus!
    const sp = Math.max(0.15, (d.pm3dSpeed ?? 100) / 100);
    const t = time * sp;
    let cx = 0, cy = 74, cz = 146, lx = 0, ly = 62, lz = -214;
    if (d._debugCam) {
      cx = d._debugCam.cx; cy = d._debugCam.cy; cz = d._debugCam.cz;
      lx = d._debugCam.lx; ly = d._debugCam.ly; lz = d._debugCam.lz;
    } else if (d.pm3dCamera === 'closeup') {
      const p = clamp((t % 5) / 5);
      cx = Math.sin(t * 0.25) * 5; cy = 78; cz = lerp(-154, -172, smooth(p));
      lx = 0; ly = 75; lz = -214;
    } else if (d.pm3dCamera === 'sweep') {
      cx = Math.sin(t * 0.42) * 58; cy = 72; cz = 136; lx = 0; ly = 62; lz = -160;
    } else if (d.pm3dCamera === 'low') {
      cx = 0; cy = 56; cz = 138 - Math.sin(t * 0.35) * 36; lx = 0; ly = 68; lz = -200;
    } else if (d.pm3dCamera === 'orbit') {
      const a = Math.sin(t * 0.35) * 0.34;
      cx = Math.sin(a) * 145; cy = 76; cz = Math.cos(a) * 138; lx = 0; ly = 62; lz = -120;
    } else {
      const p = clamp((t % 6) / 6);
      cx = 0; cy = 62 - p * 2.5; cz = 134 - smooth(p) * 32; lx = 0; ly = 64; lz = -206;
    }
    const uc = st.userCam;
    if (!d._debugCam && uc && uc.active) {
      if (uc.focusChar !== null && uc.focusChar !== undefined && sc.placements && sc.placements[uc.focusChar]) {
        const pl = sc.placements[uc.focusChar];
        const headX = pl.x;
        const headY = 76;
        const headZ = pl.z;
        const baseDist = 48 - uc.zoom * 0.25;
        const dist = Math.max(18, Math.min(180, baseDist));
        const faceYaw = pl.ry + uc.yaw;
        cx = headX + Math.sin(faceYaw) * dist + uc.panX;
        cy = Math.max(28, headY + 4 + Math.sin(uc.pitch) * dist * 0.65 + uc.panY);
        cz = headZ + Math.cos(faceYaw) * dist;
        lx = headX + uc.panX * 0.3;
        ly = Math.max(24, headY + uc.panY * 0.3);
        lz = headZ;
      } else {
        const targetZ = lz + 95;
        const dist = Math.max(24, cz - targetZ - uc.zoom);
        cx = Math.sin(uc.yaw) * dist + uc.panX;
        cy = Math.max(26, cy + Math.sin(uc.pitch) * dist * 0.72 + uc.panY);
        cz = targetZ + Math.cos(uc.yaw) * dist;
        lx = uc.panX; ly = Math.max(20, ly + uc.panY * 0.5);
      }
    }
    sc.camera.position.set(cx, cy, cz);
    sc.camera.lookAt(lx, ly, lz);

    // Billboard ALL 3D smoke cloud puffs toward the live camera -> ZERO flat cardboard walls from ANY angle!
    if (wantedMode === 'noir-3d') {
      const fogDens = clamp((d.pm3dFogDensity ?? 88) / 100);
      const fogSpd = (d.pm3dFogSpeed ?? 50) / 100;
      const rearFade = cz < -200 ? 0.22 : 1.0;
      const sideFade = Math.max(0.28, 1.0 - Math.max(0, Math.abs(cx) - 95) / 180);
      sc.smokeGroup.visible = d.pm3dShowFog !== false && fogDens > 0.01;
      sc.scene.fog.density = 0.0006 + fogDens * 0.0010;
      for (const sl of sc.smokeLayers) {
        sl.mat.color.copy(lightCol);
        sl.mat.opacity = clamp(sl.baseOp * fogDens * rearFade * sideFade * (backOn ? Math.max(0.45, lightBri * 0.88) : 0.12));
        sl.mesh.position.x = sl.baseX + Math.sin(time * 0.28 * fogSpd * sl.sp + sl.idx * 1.4) * 32;
        sl.mesh.position.y = sl.baseY + Math.cos(time * 0.19 * fogSpd + sl.idx) * 10;
        sl.mesh.position.z = sl.baseZ;
        sl.mesh.quaternion.copy(sc.camera.quaternion);
      }

      // Auto-reveal warm facial detail & skin texture whenever camera zooms close to ANY executive!
      let minDist = 999;
      if (sc.placements) {
        for (const pl of sc.placements) {
          minDist = Math.min(minDist, Math.hypot(cx - pl.x, cz - pl.z));
        }
      }
      const closeBoost = clamp((78 - minDist) / 42) * 0.72;
      if (sc.riggedGLBMats) {
        for (const rm of sc.riggedGLBMats) {
          const u = rm.userData?.rigUniforms;
          if (u) u.uReveal.value = Math.max(fillAmt, closeBoost);
        }
      }
      if (sc.scannedMats) {
        for (const sm of sc.scannedMats) {
          const u = sm.userData?.segUniforms;
          if (u) u.uReveal.value = Math.max(fillAmt, closeBoost);
        }
      }
      if (closeBoost > 0.01) {
        const effFill = Math.max(fillAmt, closeBoost);
        for (const ch of sc.characters) {
          for (const m of ch.rig.mats) m.uniforms.uFill.value = effFill;
        }
        sc.fillLight.intensity = Math.max(sc.fillLight.intensity, 0.34 + effFill * 1.75);
      }
    }

    const vigAmt = clamp((d.pm3dVignette ?? 58) / 100);
    st.vignette.style.background = vigAmt > 0.01
      ? `radial-gradient(ellipse at center, transparent ${Math.round(74 - vigAmt * 38)}%, rgba(2,2,4,${(vigAmt * 0.92).toFixed(2)}) 100%)`
      : 'none';

    st.renderer.render(sc.scene, sc.camera);
    return true;
  }

  window.PowerMeeting3D = { defaults, renderToHost };
})();