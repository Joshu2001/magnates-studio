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
    pm3dUseScanned: true, // Real 30K-triangle scanned executive humans (OBJ + normal maps!)
    pm3dCamera: 'push',
    pm3dSpeed: 100,
    // Characters (7 EXACT seats matching original Image 2: Head + Front/Mid/Back Left & Right)
    pm3dGlobalPose: 'mixed',
    pm3dStandBlend: 0,
    pm3dGestureSpeed: 100,
    pm3dActiveChar: 0,
    pm3dCharPoses: ['seated', 'seated', 'lean-in', 'seated', 'seated', 'lean-in', 'seated'],
    pm3dCharHairs: ['bald', 'short', 'swept', 'bob-cards', 'short', 'bun', 'crop'],
    pm3dCharHairColors: ['#0d0907', '#100b08', '#140e0a', '#0c0806', '#100c08', '#0a0705', '#100b08'],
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
    pm3dTableGloss: 62,
    pm3dShowDocs: true,
    pm3dShowGlasses: true,
    // Noir lighting & volumetric honey-gold smoke bloom (starts EXACTLY like Image 2!)
    pm3dBacklightOn: true,
    pm3dLightColor: '#ffdda8',
    pm3dLightBrightness: 112,
    pm3dRoomFill: 6, // Deep noir shadows with luminous golden backlight!
    pm3dFogDensity: 86,
    pm3dFogSpeed: 50,
    pm3dShowFog: true,
    pm3dVignette: 66,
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

  /* Billowing wispy cinema smoke matching Image 2 (zero hard rectangle edge, warm honey-gold tone!) */
  function makeSmokeTex(THREE, seed) {
    return makeTex(THREE, `pmsmoke:v5:${seed}`, 512, 512, (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      const d = img.data;
      for (let y = 0; y < h; y++) {
        const ny = y / h;
        const dy = (ny - 0.36) * 2.0;
        for (let x = 0; x < w; x++) {
          const nx = x / w;
          const dx = (nx - 0.5) * 2.35;
          const radial = Math.max(0, 1 - Math.hypot(dx, dy));
          // Domain-warped FBM for wispy swirling cloud pockets
          const wx = fbm(nx * 3.8 + seed * 1.3, ny * 3.6 + seed * 0.8, 3);
          const wy = fbm(nx * 3.6 + 4.1, ny * 3.8 + seed * 1.7, 3);
          const n1 = fbm(nx * 5.0 + wx * 1.35 + seed * 1.9, ny * 4.6 + wy * 1.25 + seed * 0.7, 5);
          // Multi-scale turbulent wispy filaments + subtle 35mm cinema smoke grain
          const n2 = fbm(nx * 14.5 - seed * 0.6, ny * 13.5 + seed * 1.5, 4);
          const grain = (noise(x * 12.9898 + y * 78.233 + seed * 19.1) - 0.5) * 16;
          const billows = clamp((n1 * 0.62 + n2 * 0.38 - 0.24) * 3.0);
          // Steeper radial feather guarantees ZERO visible plane border!
          const alpha = Math.pow(radial, 2.0) * (0.20 + 0.80 * billows);
          const lum = 126 + billows * 108 + Math.pow(radial, 2.0) * 30 + grain;
          const i = (y * w + x) * 4;
          d[i] = Math.min(255, Math.round(lum));
          d[i + 1] = Math.min(255, Math.round(lum * 0.835));
          d[i + 2] = Math.min(255, Math.round(lum * 0.625));
          d[i + 3] = Math.round(alpha * 240);
        }
      }
      ctx.putImageData(img, 0, 0);
    }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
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

  /* Crisp legal document / executive briefing sheet texture */
  function makeDocTex(THREE) {
    return makeTex(THREE, 'pmdoc:v1', 256, 320, (ctx, w, h) => {
      ctx.fillStyle = '#efe5d2';
      ctx.fillRect(0, 0, w, h);
      // Warm paper edge shade
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, 'rgba(255,248,232,0.22)');
      g.addColorStop(1, 'rgba(155,126,92,0.24)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // Header bar + ruled executive brief lines
      ctx.fillStyle = '#2d2621';
      ctx.fillRect(28, 28, 128, 7);
      ctx.fillStyle = '#736558';
      ctx.fillRect(28, 42, 84, 3);
      for (let r = 0; r < 14; r++) {
        const y = 68 + r * 14;
        const len = 160 + (noise(r * 13) - 0.5) * 52;
        ctx.fillStyle = r % 5 === 0 ? 'rgba(42,36,30,0.42)' : 'rgba(65,55,46,0.24)';
        ctx.fillRect(28, y, len, 2.6);
      }
      // Signature line
      ctx.fillStyle = 'rgba(30,24,20,0.55)';
      ctx.fillRect(28, 278, 92, 1.8);
    }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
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

  /* Realistic tabletop legal folder + cream paper sheet + pen */
  function createDocSet(THREE, docMat, folderMat, penMat) {
    const g = new THREE.Group();
    const folder = new THREE.Mesh(new THREE.BoxGeometry(24, 0.45, 31), folderMat);
    folder.position.y = 0.25; g.add(folder);
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(21.5, 0.35, 28), docMat);
    sheet.position.set(0.4, 0.58, 0.2); sheet.rotation.y = 0.04; g.add(sheet);
    const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 13.5, 8), penMat);
    pen.rotation.x = Math.PI / 2; pen.rotation.z = 0.28; pen.position.set(5.2, 0.9, 2.0); g.add(pen);
    return g;
  }

  /* Photorealistic compact crystal water tumbler matching Image 2 proportions */
  function createWaterGlass(THREE, glassMat, waterMat, rimMat) {
    const g = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 2.25, 8.2, 36, 1, true), glassMat);
    outer.position.y = 4.1; g.add(outer);
    const darkBaseMat = new THREE.MeshBasicMaterial({ color: 0x120803, transparent: true, opacity: 0.78, depthWrite: false });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 1.35, 32), darkBaseMat);
    base.position.y = 0.68; g.add(base);
    const waterDisc = new THREE.Mesh(new THREE.CircleGeometry(2.55, 32), rimMat);
    waterDisc.rotation.x = -Math.PI / 2; waterDisc.position.y = 4.75; g.add(waterDisc);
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

    // Dark floor + ceiling + deep side enclosure (NO buildings, NO bright walls!)
    const voidMat = new THREE.MeshStandardMaterial({ color: 0x070605, roughness: 0.95 });
    // Dark floor shadow catcher + subtle dark edge shadows around table perimeter
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), voidMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -40);
    floor.receiveShadow = true; scene.add(floor);

    // Subtle ambient fill + warm mahogany reflection column balance (zero flat white edge!)
    const beamMat = new THREE.MeshBasicMaterial({
      map: makeBeamTex(THREE), transparent: true, opacity: 0.86,
      blending: THREE.NormalBlending, depthWrite: false, fog: false, color: 0xf7cfa0
    });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(430, 320), beamMat);
    beam.position.set(0, 140, -295); scene.add(beam);

    const smokeGroup = new THREE.Group();
    // Add dedicated warm golden-amber atmospheric veil right in front of the Chairperson (z = -182)
    const smokeLayers = [
      { z: -280, y: 122, x: 0, w: 620, h: 350, seed: 1, sp: 1.0, op: 0.88 },
      { z: -250, y: 105, x: -30, w: 520, h: 280, seed: 4, sp: -0.7, op: 0.72 },
      { z: -222, y: 118, x: 40, w: 500, h: 270, seed: 8, sp: 0.55, op: 0.62 },
      { z: -315, y: 162, x: 0, w: 680, h: 390, seed: 12, sp: 0.32, op: 0.90 },
      { z: -182, y: 78, x: 0, w: 300, h: 185, seed: 17, sp: -0.35, op: 0.50 },
      { z: -135, y: 88, x: 0, w: 460, h: 240, seed: 23, sp: 0.28, op: 0.24 }
    ].map((s, idx) => {
      const mat = new THREE.MeshBasicMaterial({
        map: makeSmokeTex(THREE, s.seed), transparent: true, opacity: s.op,
        blending: THREE.NormalBlending, depthWrite: false, fog: false, color: 0xecd0a2
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), mat);
      mesh.position.set(s.x, s.y, s.z);
      smokeGroup.add(mesh);
      return { mesh, mat, baseX: s.x, baseY: s.y, baseOp: s.op, sp: s.sp, idx };
    });
    scene.add(smokeGroup);

    // Real directional shadows & warm under-table bounce light matching the reference!
    const hemi = new THREE.HemisphereLight(0xf6c47e, 0x1c0b04, 0.28); scene.add(hemi);
    const backLight = new THREE.DirectionalLight(0xffd28f, 1.05);
    backLight.position.set(0, 175, -310);
    backLight.castShadow = true;
    if (backLight.shadow) {
      backLight.shadow.mapSize.width = 1024;
      backLight.shadow.mapSize.height = 1024;
      backLight.shadow.camera.near = 20;
      backLight.shadow.camera.far = 760;
      backLight.shadow.camera.left = -220;
      backLight.shadow.camera.right = 220;
      backLight.shadow.camera.top = 180;
      backLight.shadow.camera.bottom = -120;
      backLight.shadow.bias = -0.0008;
    }
    scene.add(backLight);
    const fillLight = new THREE.DirectionalLight(0xd99452, 0.26);
    fillLight.position.set(-140, 200, 260); scene.add(fillLight);
    // Warm subtle under-table & front-edge directional bounce light
    const underLight = new THREE.PointLight(0xe89b52, 0.42, 340, 1.8);
    underLight.position.set(0, 28, -45); scene.add(underLight);

    // Rich glossy cognac-mahogany table receiving REAL cast shadows from executives, docs & glasses!
    const tableMat = new THREE.MeshStandardMaterial({
      map: makeTableTex(THREE, data.pm3dTableTexture || 'noir-walnut'),
      roughness: 0.78,
      metalness: 0.02,
      emissive: 0x2c1104,
      emissiveIntensity: 0.10
    });
    const tableTrimMat = makeMetalMat(THREE, data.pm3dTableTrim || 'matte-black');
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(118, 4.8, 325), tableMat);
    tableTop.position.set(0, 42.5, -52);
    tableTop.receiveShadow = true; tableTop.castShadow = true;
    scene.add(tableTop);
    const tableBevel = new THREE.Mesh(new THREE.BoxGeometry(120, 1.5, 327), tableTrimMat);
    tableBevel.position.set(0, 39.8, -52); scene.add(tableBevel);
    const glowReflectMat = new THREE.MeshBasicMaterial({
      map: makeTableGlowTex(THREE), transparent: true, opacity: 0.68,
      blending: THREE.NormalBlending, depthWrite: false, fog: false, color: 0xe8a55c
    });
    const tableGlow = new THREE.Mesh(new THREE.PlaneGeometry(108, 310), glowReflectMat);
    tableGlow.rotation.x = -Math.PI / 2; tableGlow.position.set(0, 45.15, -52); scene.add(tableGlow);

    for (const z of [-150, 50]) {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(52, 40, 20), voidMat);
      ped.position.set(0, 20, z); scene.add(ped);
    }

    // Tabletop Props: 7 crisp ivory legal folders + printed executive documents + pens!
    const docGroup = new THREE.Group(); scene.add(docGroup);
    const docMat = new THREE.MeshStandardMaterial({ map: makeDocTex(THREE), roughness: 0.65, metalness: 0.02, emissive: 0x6b5238, emissiveIntensity: 0.42 });
    const folderMat = new THREE.MeshStandardMaterial({ color: 0x1a1512, roughness: 0.6 });
    const penMat = new THREE.MeshStandardMaterial({ color: 0x0d0d10, roughness: 0.25, metalness: 0.85 });
    const docSpots = [
      { x: 0, z: -175, ry: 0 },
      { x: -34, z: -115, ry: 0.14 },
      { x: 34, z: -115, ry: -0.12 },
      { x: -35, z: -30, ry: -0.08 },
      { x: 35, z: -30, ry: 0.1 },
      { x: -34, z: 58, ry: 0.22 },   // Prominent foreground-left open doc (red arrow!)
      { x: 34, z: 58, ry: -0.18 }    // Prominent foreground-right open doc (red arrow!)
    ];
    for (const ds of docSpots) {
      const d = createDocSet(THREE, docMat, folderMat, penMat);
      d.position.set(ds.x, 45.0, ds.z);
      d.rotation.y = ds.ry;
      d.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      docGroup.add(d);
    }

    const glassGroup = new THREE.Group(); scene.add(glassGroup);
    // Photorealistic refractive glass cylinder texture (shows mahogany wood cleanly through center!)
    const glassMat = new THREE.MeshBasicMaterial({ map: makeGlassWallTex(THREE), transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide });
    const waterMat = new THREE.MeshBasicMaterial({ color: 0xd9a86c, transparent: true, opacity: 0.14, depthWrite: false });
    const rimMat = new THREE.MeshBasicMaterial({ color: 0xffe0b2, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide });
    const glassSpots = [
      { x: 18, z: -158 },
      { x: -20, z: -76 },
      { x: 14, z: 60 }, // Dead-center in reference tumbler ROI!
      { x: -22, z: -2 }
    ];
    for (const gs of glassSpots) {
      const wg = createWaterGlass(THREE, glassMat, waterMat, rimMat);
      wg.position.set(gs.x, 45.0, gs.z);
      wg.traverse(o => { if (o.isMesh) o.castShadow = true; });
      glassGroup.add(wg);
    }

    // 7 EXACT Executive Seats aligned directly to the reference framing & silhouette scale!
    const placements = [
      { x: 0, z: -206, ry: 0, sc: 1.15 },                  // 0: Chairperson centered larger in smoke halo
      { x: -64, z: 54, ry: Math.PI * 0.44, sc: 1.05 },     // 1: Foreground left anchoring left edge
      { x: -64, z: -22, ry: Math.PI * 0.47, sc: 1.08 },    // 2: Mid left leaning into frame
      { x: -72, z: -112, ry: Math.PI * 0.51, sc: 1.0 },    // 3: Back left (clearly visible behind mid-left!)
      { x: 64, z: -110, ry: -Math.PI * 0.51, sc: 1.0 },    // 4: Back right (short hair in haze)
      { x: 64, z: -22, ry: -Math.PI * 0.47, sc: 1.08 },    // 5: Mid right (signature sleek high bun!)
      { x: 64, z: 54, ry: -Math.PI * 0.44, sc: 1.05 }      // 6: Foreground right anchoring right edge
    ];

    const chairGroup = new THREE.Group(); scene.add(chairGroup);
    const rebuildChairs = (d) => {
      while (chairGroup.children.length) chairGroup.remove(chairGroup.children[0]);
      for (const p of placements) {
        const ch = createChairProp(THREE, d.pm3dChairStyle || 'tufted', d.pm3dChairColor || '#191412', d.pm3dChairFrame || 'bronze', true);
        ch.position.set(p.x, 0, p.z);
        ch.rotation.y = p.ry;
        chairGroup.add(ch);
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

    // Custom per-part segmentation shader (R=Hair, G=Suit/Dress, B=Shirt/Trousers)
    // Lets the user customize HAIR COLOR & DARK-SHROUDED DRESS/SUIT independently without shifting skin!
    function createSegmentedHumanMat(map, normalMap, maskMap, initHair, initSuit, initShroud) {
      const uniforms = {
        uMaskMap: { value: maskMap },
        uHairColor: { value: new THREE.Color(initHair || '#14100d') },
        uSuitColor: { value: new THREE.Color(initSuit || '#0e0b0a') },
        uShroud: { value: clamp((initShroud ?? 78) / 100) },
        uRimCol: { value: new THREE.Color('#ffcf8c') },
        uRimPow: { value: 3.1 }
      };
      const mat = new THREE.MeshStandardMaterial({
        map,
        normalMap,
        normalScale: new THREE.Vector2(0.9, 0.9),
        color: new THREE.Color(0xffffff),
        roughness: 0.72,
        metalness: 0.04
      });
      mat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, uniforms);
        shader.fragmentShader =
          `uniform sampler2D uMaskMap;\nuniform vec3 uHairColor, uSuitColor, uRimCol;\nuniform float uShroud, uRimPow;\n` +
          shader.fragmentShader.replace(
            '#include <map_fragment>',
            `#include <map_fragment>
             vec3 segM = texture2D(uMaskMap, vUv).rgb;
             float mHair = smoothstep(0.18, 0.65, segM.r);
             float mSuit = smoothstep(0.18, 0.65, max(segM.g, segM.b));
             // Independent photorealistic hair tinting (preserves scanned strand luminance!)
             float hLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
             diffuseColor.rgb = mix(diffuseColor.rgb, uHairColor * (0.45 + hLum * 1.45), mHair);
             // Deep noir shroud covering suit/dress while keeping real fabric folds & shading!
             float sLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
             vec3 suitTinted = uSuitColor * (0.28 + sLum * 1.15) * (1.0 - uShroud * 0.76);
             diffuseColor.rgb = mix(diffuseColor.rgb, suitTinted, mSuit * (1.0 - mHair));
             // Dramatic dark shadow shroud over skin shadows matching original silhouette mood
             diffuseColor.rgb *= mix(1.0, 0.44, uShroud * (1.0 - mHair) * (1.0 - mSuit));`
          );
      };
      mat.userData.segUniforms = uniforms;
      return mat;
    }

    // Asynchronously upgrade all 7 seats to real 30K-triangle scanned Humano executive models + RGB masks + Hair Cards!
    const scannedGroups = [];
    const scannedMats = [];
    const scannedHairCards = [];
    if (data.pm3dUseScanned !== false && THREE.OBJLoader) {
      const assetsBase = '/assets/power-meeting-3d/';
      const objCache = window.__pmScannedObjCache || (window.__pmScannedObjCache = {});
      const texLoader = new THREE.TextureLoader();
      const objLoader = new THREE.OBJLoader();
      const loadPack = (key) => {
        if (objCache[key]) return objCache[key];
        objCache[key] = new Promise((resolve) => {
          const map = texLoader.load(`${assetsBase}${key}-diffuse.webp`);
          const normalMap = texLoader.load(`${assetsBase}${key}-normal.webp`);
          const maskMap = texLoader.load(`${assetsBase}${key}-mask.webp`);
          if (THREE.sRGBEncoding) map.encoding = THREE.sRGBEncoding;
          objLoader.load(`${assetsBase}${key}.obj`, obj => resolve({ obj, map, normalMap, maskMap }), undefined, () => resolve(null));
        });
        return objCache[key];
      };
      const loadHairCards = () => {
        if (objCache['hair-bob']) return objCache['hair-bob'];
        objCache['hair-bob'] = new Promise((resolve) => {
          const hMap = texLoader.load(`${assetsBase}hair-bob-strand.webp`);
          const hNorm = texLoader.load(`${assetsBase}hair-bob-normal.webp`);
          if (THREE.sRGBEncoding) hMap.encoding = THREE.sRGBEncoding;
          objLoader.load(`${assetsBase}hair-bob.obj`, obj => resolve({ obj, map: hMap, normalMap: hNorm }), undefined, () => resolve(null));
        });
        return objCache['hair-bob'];
      };

      const seatConfig = [
        { key: 'exec-male', yOff: -12, sc: 0.52, ryExtra: 0, zOff: -2, tilt: 0.03, headY: 162, headZ: -6, isFemale: false },
        { key: 'exec-male', yOff: -18, sc: 0.51, ryExtra: 0.16, zOff: 2, tilt: 0.12, headY: 162, headZ: -6, isFemale: false },
        { key: 'exec-male', yOff: -14, sc: 0.51, ryExtra: 0.08, zOff: 2, tilt: 0.14, headY: 162, headZ: -6, isFemale: false },
        { key: 'exec-female-seated', yOff: -6, sc: 0.63, ryExtra: -0.25, zOff: 4, tilt: 0.06, headY: 126, headZ: 1, isFemale: true },
        { key: 'exec-male', yOff: -15, sc: 0.50, ryExtra: -0.06, zOff: 2, tilt: 0.10, headY: 162, headZ: -6, isFemale: false },
        { key: 'exec-female-seated', yOff: -5, sc: 0.64, ryExtra: 0.12, zOff: 4, tilt: 0.08, headY: 126, headZ: 1, isFemale: true },
        { key: 'exec-male', yOff: -18, sc: 0.51, ryExtra: -0.16, zOff: 2, tilt: 0.12, headY: 162, headZ: -6, isFemale: false }
      ];
      const defHColors = defaults.pm3dCharHairColors;
      const defSColors = defaults.pm3dCharSuits;
      Promise.all([loadPack('exec-male'), loadPack('exec-female-seated'), loadHairCards()]).then(([malePack, femalePack, hairPack]) => {
        const packs = { 'exec-male': malePack, 'exec-female-seated': femalePack };
        seatConfig.forEach((scfg, idx) => {
          const pack = packs[scfg.key];
          if (!pack || !pack.obj || !characters[idx]) return;
          const clone = pack.obj.clone(true);
          const initHair = (data.pm3dCharHairColors || defHColors)[idx] || '#14100d';
          const initSuit = (data.pm3dCharSuits || defSColors)[idx] || '#0e0b0a';
          const mat = createSegmentedHumanMat(pack.map, pack.normalMap, pack.maskMap, initHair, initSuit, data.pm3dDressShroud ?? 78);
          clone.traverse(node => {
            if (node.isMesh) {
              node.material = mat;
              node.castShadow = true;
              node.receiveShadow = true;
              node.userData.pmPick = { asset: 'characters', charIdx: idx };
            }
          });
          // Mount real Hair_Cards_01_Layered_Bob strand mesh (toggled when hair style === 'bob-cards'!)
          let hairCardMesh = null;
          if (hairPack && hairPack.obj) {
            hairCardMesh = hairPack.obj.clone(true);
            const hMat = new THREE.MeshStandardMaterial({
              map: hairPack.map,
              normalMap: hairPack.normalMap,
              alphaTest: 0.35,
              transparent: true,
              side: THREE.DoubleSide,
              color: new THREE.Color(initHair),
              roughness: 0.48,
              metalness: 0.06
            });
            hairCardMesh.traverse(n => { if (n.isMesh) { n.material = hMat; n.castShadow = true; } });
            // Scale from meters to Humano centimeters & anchor atop crown!
        const sc = scfg.isFemale ? 102 : 108;
            hairCardMesh.scale.set(sc, sc, sc);
            hairCardMesh.position.set(scfg.isFemale ? 0 : 6, scfg.headY, scfg.headZ);
            hairCardMesh.visible = ((data.pm3dCharHairs || defaults.pm3dCharHairs)[idx] === 'bob-cards');
            clone.add(hairCardMesh);
            scannedHairCards.push({ mesh: hairCardMesh, mat: hMat, idx });
          }
          clone.scale.set(scfg.sc, scfg.sc, scfg.sc);
          clone.position.set(0, scfg.yOff, scfg.zOff || 0);
          clone.rotation.set(scfg.tilt, scfg.ryExtra, 0);
          const holder = new THREE.Group();
          holder.position.set(placements[idx].x, 0, placements[idx].z);
          holder.rotation.y = placements[idx].ry;
          holder.add(clone);
          characters[idx].rig.root.visible = false;
          scene.add(holder);
          scannedGroups.push({ holder, clone, baseY: scfg.yOff, baseTilt: scfg.tilt, phase: idx * 0.94, idx });
          scannedMats.push(mat);
        });
        try {
          if (stRef && stRef.renderer && stRef.active) stRef.renderer.render(stRef.active.scene, stRef.active.camera);
        } catch (_) {}
      });
    }

    return {
      mode: 'noir-3d', scene, camera, beam, beamMat, smokeGroup, smokeLayers,
      hemi, backLight, fillLight, underLight, tableMat, tableTrimMat, glowReflectMat,
      docGroup, glassGroup, characters, scannedGroups, scannedMats, scannedHairCards, rebuildChairs,
      appliedTbl: data.pm3dTableTexture,
      appliedTrim: data.pm3dTableTrim,
      appliedChair: `${data.pm3dChairStyle}|${data.pm3dChairColor}|${data.pm3dChairFrame}`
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
        uc.yaw = 0; uc.pitch = 0; uc.panX = 0; uc.panY = 0; uc.zoom = 0; uc.active = false;
        renderToHost(host, window.tplGetContextualData?.('power-meeting') || d, window.topCustomizerState?.currentTime || 0);
      };
      el.addEventListener('dblclick', resetCam);
      hud.querySelector('[data-pm-cam-reset]')?.addEventListener('click', resetCam);
      // 6-DOF Keyboard free-roam navigation (W/S/Up/Down forward-back, A/D/Left/Right strafe, Q/E down-up)
      const onKey = (e) => {
        if (!el.isConnected || !['w','a','s','d','q','e','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) return;
        const tag = (e.target?.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        uc.active = true;
        if (e.key === 'w' || e.key === 'ArrowUp') uc.zoom = Math.min(280, uc.zoom + 14);
        if (e.key === 's' || e.key === 'ArrowDown') uc.zoom = Math.max(-180, uc.zoom - 14);
        if (e.key === 'a' || e.key === 'ArrowLeft') uc.panX -= 10;
        if (e.key === 'd' || e.key === 'ArrowRight') uc.panX += 10;
        if (e.key === 'q') uc.panY -= 8;
        if (e.key === 'e') uc.panY += 8;
        renderToHost(host, window.tplGetContextualData?.('power-meeting') || d, window.topCustomizerState?.currentTime || 0);
      };
      window.addEventListener('keydown', onKey);
      hud.innerHTML = `<span title="Drag to orbit · Shift+Drag/Arrows to move · Scroll/W/S to zoom · Q/E up-down · Click character to edit">✋ Drag · WASD · Scroll · Click</span><button type="button" data-pm-cam-reset style="background:rgba(150,104,219,0.22);border:1px solid rgba(150,104,219,0.45);color:#EFE6FF;border-radius:999px;padding:1px 7px;font-size:10px;cursor:pointer;">Reset</button>`;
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
      // Noir table gloss, props visibility, backlit spotlight beam & animated smoke!
      // Rich warm cognac-mahogany wood balance without blue/white specular glare!
      sc.tableMat.roughness = Math.max(0.68, 0.92 - clamp((d.pm3dTableGloss ?? 62) / 100) * 0.24);
      sc.docGroup.visible = d.pm3dShowDocs !== false;
      sc.glassGroup.visible = d.pm3dShowGlasses !== false;
      sc.beam.visible = backOn;
      sc.beamMat.color.copy(lightCol);
      sc.beamMat.opacity = backOn ? clamp(lightBri * 0.88) : 0;
      sc.glowReflectMat.color.copy(lightCol);
      sc.glowReflectMat.opacity = backOn ? clamp(0.45 + lightBri * 0.18 * (d.pm3dTableGloss ?? 62) / 100) : 0;

      const fogDens = clamp((d.pm3dFogDensity ?? 84) / 100);
      const fogSpd = (d.pm3dFogSpeed ?? 50) / 100;
      sc.smokeGroup.visible = d.pm3dShowFog !== false && fogDens > 0.01;
      sc.scene.fog.density = 0.0007 + fogDens * 0.0011;
      for (const sl of sc.smokeLayers) {
        sl.mat.color.copy(lightCol);
        sl.mat.opacity = clamp(sl.baseOp * fogDens * (backOn ? Math.max(0.45, lightBri * 0.95) : 0.14));
        sl.mesh.position.x = sl.baseX + Math.sin(time * 0.28 * fogSpd * sl.sp + sl.idx * 1.4) * 44;
        sl.mesh.position.y = sl.baseY + Math.cos(time * 0.19 * fogSpd + sl.idx) * 14;
      }
      // Live breathing, lean-in, INDEPENDENT hair color, dark-shrouded dress/suit & strand hair cards!
      const charHairCols = Array.isArray(d.pm3dCharHairColors) ? d.pm3dCharHairColors : defaults.pm3dCharHairColors;
      const shroudAmt = clamp((d.pm3dDressShroud ?? 78) / 100);
      if (sc.scannedGroups && sc.scannedGroups.length) {
        const useScan = d.pm3dUseScanned !== false && gPose !== 'sit-to-stand' && gPose !== 'standing' && standBlend < 0.1;
        sc.scannedGroups.forEach(sg => {
          sg.holder.visible = useScan;
          if (sc.characters[sg.idx]) sc.characters[sg.idx].rig.root.visible = !useScan;
          if (useScan) {
            const pName = gPose === 'mixed' ? (charPoses[sg.idx] || 'seated') : gPose;
            const leanExtra = pName === 'lean-in' ? 0.14 : 0;
            const breathe = Math.sin(time * 1.25 * gSpeed + sg.phase) * 0.012;
            sg.clone.rotation.x = sg.baseTilt + leanExtra + breathe;
            sg.clone.rotation.y = Math.sin(time * 0.45 * gSpeed + sg.phase * 1.7) * 0.04;
          }
        });
        sc.scannedMats.forEach((sm, i) => {
          const u = sm.userData?.segUniforms;
          if (u) {
            u.uHairColor.value.set(charHairCols[i] || '#14100d');
            u.uSuitColor.value.set(charSuits[i] || '#0e0b0a');
            u.uShroud.value = shroudAmt * (1.0 - clamp(fillAmt * 0.9));
          }
        });
        for (const hc of sc.scannedHairCards || []) {
          hc.mat.color.set(charHairCols[hc.idx] || '#14100d');
          hc.mesh.visible = (charHairs[hc.idx] === 'bob-cards');
        }
      }
      const shadowsOn = d.pm3dShadowsOn !== false;
      sc.backLight.castShadow = shadowsOn;
      sc.backLight.color.copy(lightCol);
      sc.backLight.intensity = backOn ? (0.78 + lightBri * 0.56) : 0.08;
      if (sc.underLight) {
        sc.underLight.color.copy(lightCol);
        sc.underLight.intensity = backOn ? clamp((d.pm3dUnderLight ?? 42) / 100) * 1.2 : 0;
      }
      sc.fillLight.intensity = 0.22 + fillAmt * 1.65;
      sc.hemi.intensity = 0.20 + fillAmt * 1.15;
      sc.hemi.color.copy(lightCol);
    } else {
      sc.sunLight.color.set(d.pm3dSunColor || '#ffd1a1');
      sc.sunLight.intensity = d.pm3dSunOn !== false ? 1.55 : 0.28;
      sc.hemi.intensity = 0.25 + clamp((d.pm3dAmbient ?? 46) / 100) * 1.0;
      sc.towerMat.emissiveIntensity = d.pm3dCityLightsOn !== false ? 0.28 : 0.0;
    }

    // Camera animation + live interactive Hand Orbit / Pan / Zoom + Chair Close-Up preset!
    const sp = Math.max(0.15, (d.pm3dSpeed ?? 100) / 100);
    const t = time * sp;
    let cx = 0, cy = 74, cz = 146, lx = 0, ly = 62, lz = -210;
    if (d.pm3dCamera === 'closeup') {
      // Dramatic zoom right up to the Chairperson's REAL scanned face, shirt & tailored suit!
      const p = clamp((t % 5) / 5);
      cx = Math.sin(t * 0.25) * 5; cy = 73; cz = lerp(-128, -152, smooth(p));
      lx = 0; ly = 70; lz = -202;
    } else if (d.pm3dCamera === 'sweep') {
      cx = Math.sin(t * 0.42) * 58; cy = 72; cz = 136; lx = 0; ly = 62; lz = -160;
    } else if (d.pm3dCamera === 'low') {
      cx = 0; cy = 56; cz = 138 - Math.sin(t * 0.35) * 36; lx = 0; ly = 68; lz = -200;
    } else if (d.pm3dCamera === 'orbit') {
      const a = Math.sin(t * 0.35) * 0.34;
      cx = Math.sin(a) * 145; cy = 76; cz = Math.cos(a) * 138; lx = 0; ly = 62; lz = -120;
    } else {
      const p = clamp((t % 6) / 6);
      cx = 0; cy = 67 - p * 3; cz = 126 - smooth(p) * 52; lx = 0; ly = 64; lz = -206;
    }
    const uc = st.userCam;
    if (uc && uc.active) {
      const targetZ = lz + 95;
      const dist = Math.max(24, cz - targetZ - uc.zoom);
      cx = Math.sin(uc.yaw) * dist + uc.panX;
      cy = Math.max(26, cy + Math.sin(uc.pitch) * dist * 0.72 + uc.panY);
      cz = targetZ + Math.cos(uc.yaw) * dist;
      lx = uc.panX; ly = Math.max(20, ly + uc.panY * 0.5);
    }
    sc.camera.position.set(cx, cy, cz);
    sc.camera.lookAt(lx, ly, lz);

    // Auto-reveal subtle warm facial lighting whenever camera zooms close to a character's face!
    if (wantedMode === 'noir-3d') {
      const camToChair = Math.hypot(cx, cz - (-202));
      const closeBoost = clamp((95 - camToChair) / 55) * 0.52;
      if (closeBoost > 0.01) {
        const effFill = Math.max(fillAmt, closeBoost);
        for (const ch of sc.characters) {
          for (const m of ch.rig.mats) m.uniforms.uFill.value = effFill;
        }
        if (sc.scannedMats) {
          const revealCol = new THREE.Color('#241a12').lerp(new THREE.Color('#ffffff'), clamp(effFill * 1.65));
          for (const sm of sc.scannedMats) sm.color.copy(revealCol);
        }
        sc.fillLight.intensity = Math.max(sc.fillLight.intensity, 0.36 + effFill * 1.45);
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