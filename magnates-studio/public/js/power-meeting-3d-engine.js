/* Power Meeting 3D Engine — True 3D Executive Boardroom matching Window Flythrough's
 * architectural quality: real 3D skyline (with fins, setbacks & beacons), visible clouds,
 * PBR table/walls/carpet, detailed executive chairs, real controllable sun & ceiling lights,
 * and 6 articulated rigged 3D characters that smoothly sit, stand, lean in, and present. */
(() => {
  'use strict';

  const defaults = {
    pmRenderMode: 'cutout', // 'cutout' (Original Power Meeting) | '3d' (3D Executive Boardroom)
    pmSelectedAsset: 'characters',
    pm3dCamera: 'push',
    pm3dSpeed: 100,
    // Characters (rigged)
    pm3dGlobalPose: 'mixed',
    pm3dStandBlend: 0,
    pm3dGestureSpeed: 100,
    pm3dActiveChar: 0,
    pm3dCharPoses: ['presenting', 'seated', 'lean-in', 'seated', 'lean-in', 'seated'],
    pm3dCharSuits: ['#1d222c', '#182436', '#2b2421', '#261e26', '#1e252a', '#242428'],
    // Chairs
    pm3dChairStyle: 'ribbed', // 'ribbed' | 'tufted' | 'cantilever'
    pm3dChairColor: '#1f1b19',
    pm3dChairFrame: 'chrome', // 'chrome' | 'brass' | 'matte-black' | 'bronze'
    // Table
    pm3dTableTexture: 'walnut', // 'walnut' | 'black-marble' | 'carrara' | 'oak'
    pm3dTableTrim: 'bronze',
    pm3dTableGloss: 45,
    // Room
    pm3dWallTexture: 'walnut-slats', // 'walnut-slats' | 'dark-plaster' | 'concrete' | 'fluted-charcoal'
    pm3dWallColor: '#5a3d2b',
    pm3dCarpetTexture: 'charcoal-weave', // 'charcoal-weave' | 'slate-herringbone' | 'obsidian-plush'
    // 3D Skyline
    pm3dCityStyle: 'manhattan', // 'manhattan' | 'financial' | 'minimal'
    pm3dCityLightsOn: true,
    pm3dCityLightColor: '#ffdfb0',
    pm3dCityGlow: 65,
    pm3dFogDensity: 42,
    // Lighting, Sun & Vignette
    pm3dSunOn: true,
    pm3dSunColor: '#ffd1a1',
    pm3dSunElevation: 20,
    pm3dCeilingLightsOn: true,
    pm3dLightColor: '#ffdfb3',
    pm3dLightBrightness: 82,
    pm3dAmbient: 46,
    pm3dVignette: 38,
    // Sky & Clouds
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

  const skyThemes = {
    twilight: { top: '#091122', mid: '#1d3254', horizon: '#6b5e76', glow: '#3b4a6a', fog: 0x243048 },
    'golden-hour': { top: '#16223a', mid: '#564758', horizon: '#d98f66', glow: '#a96b4d', fog: 0x5c4748 },
    midnight: { top: '#03060c', mid: '#0b1424', horizon: '#1e2d44', fog: 0x0d1626, glow: '#16253c' },
    storm: { top: '#0c121b', mid: '#263140', horizon: '#4f5a6d', fog: 0x2e3948, glow: '#3d495b' }
  };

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
    if (finish === 'bronze') return new THREE.MeshStandardMaterial({ color: 0x624a36, roughness: 0.36, metalness: 0.78 });
    if (finish === 'matte-black') return new THREE.MeshStandardMaterial({ color: 0x1d1f25, roughness: 0.56, metalness: 0.42 });
    return new THREE.MeshStandardMaterial({ color: 0xd4dae3, roughness: 0.20, metalness: 0.92 });
  }

  function makeCloudTex(THREE, seed) {
    return makeTex(THREE, `pmcloud:v2:${seed}`, 512, 256, (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      const d = img.data;
      for (let y = 0; y < h; y++) {
        const ny = y / h, ev = Math.sin(ny * Math.PI);
        for (let x = 0; x < w; x++) {
          const nx = x / w, eh = Math.sin(nx * Math.PI);
          const n1 = fbm(nx * 4.8 + seed * 1.9, ny * 2.5 + seed * 0.7, 5);
          const n2 = fbm(nx * 9.6 - seed * 0.8, ny * 4.8 + seed * 1.3, 4);
          const shape = n1 * 0.72 + n2 * 0.28;
          const dens = clamp((shape - 0.34) * 2.85) * Math.pow(ev, 1.15) * Math.pow(eh, 0.72);
          const topLit = clamp(1 - ny * 1.15 + (n2 - 0.5) * 0.45);
          const idx = (y * w + x) * 4;
          d[idx] = Math.min(255, Math.round(142 + topLit * 106));
          d[idx + 1] = Math.min(255, Math.round(150 + topLit * 98));
          d[idx + 2] = Math.min(255, Math.round(174 + topLit * 80));
          d[idx + 3] = Math.round(dens * 245);
        }
      }
      ctx.putImageData(img, 0, 0);
    }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  function makeTableTex(THREE, style) {
    return makeTex(THREE, `pmtbl:v2:${style}`, 512, 512, (ctx, w, h) => {
      if (style === 'black-marble' || style === 'carrara') {
        const isDark = style === 'black-marble';
        ctx.fillStyle = isDark ? '#16181e' : '#e2dfd8';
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
            ? (v % 4 === 0 ? 'rgba(205,172,118,0.32)' : 'rgba(220,224,230,0.18)')
            : (v % 3 === 0 ? 'rgba(115,112,108,0.3)' : 'rgba(160,156,148,0.18)');
          ctx.stroke();
        }
        return;
      }
      const base = style === 'oak' ? '#5e4938' : '#583824';
      const dark = shadeHex(base, 0.48), hi = shadeHex(base, 1.24);
      ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x++) {
        const mx = Math.abs(x - w / 2) / (w / 2);
        const wave = Math.sin(mx * 26 + fbm(mx * 4.5, 1.3, 3) * 14);
        const g = fbm(mx * 18, 0.4, 3);
        ctx.fillStyle = g > 0.56 ? hi : dark;
        ctx.globalAlpha = (0.26 + 0.24 * Math.max(0, wave)) * 0.42;
        ctx.fillRect(x, 0, 1, h);
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 380; i++) {
        ctx.fillStyle = i % 3 === 0 ? 'rgba(0,0,0,0.2)' : 'rgba(255,220,185,0.06)';
        ctx.fillRect(noise(i * 19.1) * w, noise(i * 37.3) * h, 1, 32 + noise(i * 7.7) * 100);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(w / 2 - 1, 0, 2, h);
    });
  }

  function makeWallTex(THREE, style, baseHex) {
    return makeTex(THREE, `pmwall:v2:${style}:${baseHex}`, 512, 512, (ctx, w, h) => {
      if (style === 'walnut-slats' || style === 'fluted-charcoal') {
        const bg = style === 'fluted-charcoal' ? '#14151a' : shadeHex(baseHex, 0.30);
        const slat = style === 'fluted-charcoal' ? '#282b34' : baseHex;
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
        const count = style === 'fluted-charcoal' ? 30 : 20;
        const step = w / count;
        for (let i = 0; i < count; i++) {
          const x = i * step;
          const gr = ctx.createLinearGradient(x, 0, x + step * 0.72, 0);
          gr.addColorStop(0, shadeHex(slat, 0.65));
          gr.addColorStop(0.28, shadeHex(slat, 1.1));
          gr.addColorStop(0.75, shadeHex(slat, 0.92));
          gr.addColorStop(1, shadeHex(slat, 0.55));
          ctx.fillStyle = gr; ctx.fillRect(x, 0, step * 0.72, h);
        }
        return;
      }
      ctx.fillStyle = style === 'concrete' ? '#363a42' : mixHex('#433b36', baseHex, 0.4);
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 80; i++) {
        const px = noise(i * 19) * w, py = noise(i * 37) * h, r = 30 + noise(i * 7) * 85;
        const gr = ctx.createRadialGradient(px, py, 2, px, py, r);
        gr.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.07)');
        gr.addColorStop(1, 'transparent');
        ctx.fillStyle = gr; ctx.fillRect(px - r, py - r, r * 2, r * 2);
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2;
      for (let x = 0; x <= w; x += 256) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    }, { repeat: [2, 1] });
  }

  function makeCarpetTex(THREE, style) {
    return makeTex(THREE, `pmcarpet:v2:${style}`, 256, 256, (ctx, w, h) => {
      ctx.fillStyle = style === 'slate-herringbone' ? '#252932' : style === 'obsidian-plush' ? '#17181d' : '#242225';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) {
        for (let x = 0; x < w; x += 4) {
          const n = hash2(x * 0.25, y * 0.25);
          ctx.fillStyle = n > 0.5 ? `rgba(255,255,255,${(n - 0.5) * 0.055})` : `rgba(0,0,0,${(0.5 - n) * 0.09})`;
          ctx.fillRect(x, y, 4, 4);
        }
      }
      if (style === 'charcoal-weave') {
        ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 1; ctx.strokeRect(0, 0, w, h);
      }
    }, { repeat: [6, 8] });
  }

  function getSkyscraperMaps(THREE, style, paletteIdx) {
    const key = `pmtower:v2:${style}:${paletteIdx}`;
    if (texCache.has(key)) return texCache.get(key);
    const palettes = {
      manhattan: ['#1c2838', '#222e40', '#172231', '#283342'],
      financial: ['#222a36', '#2b282e', '#202e3a', '#242d37'],
      minimal: ['#1e222a', '#252932', '#191d24', '#2a2e37']
    };
    const bodyHex = (palettes[style] || palettes.manhattan)[paletteIdx % 4];
    const W = 256, H = 512;
    const albedo = document.createElement('canvas'); albedo.width = W; albedo.height = H;
    const actx = albedo.getContext('2d');
    const em = document.createElement('canvas'); em.width = W; em.height = H;
    const ectx = em.getContext('2d');
    const bm = document.createElement('canvas'); bm.width = W; bm.height = H;
    const bctx = bm.getContext('2d');

    const grad = actx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, mixHex(bodyHex, '#6983a6', 0.30));
    grad.addColorStop(0.55, bodyHex);
    grad.addColorStop(1, shadeHex(bodyHex, 0.56));
    actx.fillStyle = grad; actx.fillRect(0, 0, W, H);
    ectx.fillStyle = '#000'; ectx.fillRect(0, 0, W, H);
    bctx.fillStyle = '#383838'; bctx.fillRect(0, 0, W, H);

    const floors = 64, cols = 18, fh = H / floors, cw = W / cols;
    for (let f = 0; f < floors; f++) {
      const y = f * fh;
      if (f > 3 && f % 18 === 0) { actx.fillStyle = 'rgba(8,11,16,0.65)'; actx.fillRect(0, y, W, fh); continue; }
      const litChance = f > floors - 5 ? 0.34 : (0.08 + Math.pow(noise(paletteIdx * 71 + f * 13), 1.5) * 0.28);
      const warm = noise(paletteIdx * 19 + f * 41) > 0.35;
      const suiteLen = 2 + Math.floor(noise(f * 23 + paletteIdx * 7) * 5);
      let on = false;
      for (let c = 0; c < cols; c++) {
        if (c % suiteLen === 0) on = noise(paletteIdx * 311 + f * 29 + c * 17) < litChance;
        const x = c * cw;
        const wx = x + 1.5, wy = y + 1.6, ww = cw - 3, wh = fh - 3;
        if (on && noise(paletteIdx * 97 + f * 11 + c * 5) > 0.2) {
          const b = 0.38 + noise(f * 53 + c * 7) * 0.52;
          const col = warm ? (b > 0.75 ? '#f6dcae' : '#b8986c') : (b > 0.75 ? '#cfe2f7' : '#7795b4');
          actx.fillStyle = col; actx.globalAlpha = 0.5 + b * 0.4; actx.fillRect(wx, wy, ww, wh); actx.globalAlpha = 1;
          ectx.fillStyle = col; ectx.globalAlpha = b * 0.62; ectx.fillRect(wx, wy, ww, wh); ectx.globalAlpha = 1;
        } else {
          actx.fillStyle = f < floors * 0.4 ? 'rgba(72,98,132,0.22)' : 'rgba(18,28,42,0.48)';
          actx.fillRect(wx, wy, ww, wh);
        }
      }
      actx.fillStyle = 'rgba(6,9,14,0.55)'; actx.fillRect(0, y + fh - 1.8, W, 1.8);
      bctx.fillStyle = '#cfcfcf'; bctx.fillRect(0, y + fh - 2, W, 2);
    }
    bctx.fillStyle = '#bcbcbc';
    for (let c = 0; c < cols; c++) bctx.fillRect(c * cw, 0, 1.4, H);

    const map = new THREE.CanvasTexture(albedo);
    const emap = new THREE.CanvasTexture(em);
    const bmap = new THREE.CanvasTexture(bm);
    if (THREE.sRGBEncoding) { map.encoding = THREE.sRGBEncoding; emap.encoding = THREE.sRGBEncoding; }
    const out = { map, emap, bmap };
    texCache.set(key, out);
    return out;
  }

  function build3DSkyline(THREE, style) {
    const city = new THREE.Group();
    const emissiveMats = [];
    const facadeMats = Array.from({ length: 4 }, (_, i) => {
      const { map, emap, bmap } = getSkyscraperMaps(THREE, style, i);
      const m = new THREE.MeshStandardMaterial({
        map, bumpMap: bmap, bumpScale: 1.4,
        emissiveMap: emap, emissive: 0xffdfb0, emissiveIntensity: 0.45,
        roughness: style === 'manhattan' ? 0.26 : 0.40,
        metalness: style === 'manhattan' ? 0.72 : 0.42
      });
      emissiveMats.push(m);
      return m;
    });
    const finMat = new THREE.MeshStandardMaterial({ color: 0x3b485c, roughness: 0.34, metalness: 0.78 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x222a38, roughness: 0.72, metalness: 0.36 });
    const beacons = [];

    const addBox = (mat, w, h, d, x, y, z) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      city.add(mesh);
      return mesh;
    };

    const baseY = -170;
    for (let row = 0; row < 3; row++) {
      for (let col = -8; col <= 8; col++) {
        const seed = row * 73 + col * 19 + 41;
        if (noise(seed + 11) < 0.2 && Math.abs(col) > 0) continue;
        const w = 44 + noise(seed + 3) * 34;
        const d = 44 + noise(seed + 7) * 34;
        const h = (row === 0 ? 150 : row === 1 ? 195 : 230) + Math.pow(noise(seed + 5), 1.6) * (row === 2 ? 250 : 170);
        const x = col * 102 + (row % 2) * 51;
        const z = -560 - row * 210 - noise(seed + 13) * 70;
        const fac = facadeMats[Math.abs(seed) % facadeMats.length];
        addBox([fac, fac, roofMat, roofMat, fac, fac], w, h, d, x, baseY + h / 2, z);
        if (row < 2 && h > 190) {
          for (const sx of [-1, 1]) {
            for (const sz of [-1, 1]) {
              addBox(finMat, 2.2, h + 2, 2.2, x + sx * (w * 0.5 + 0.5), baseY + h / 2, z + sz * (d * 0.5 + 0.5));
            }
          }
        }
        if (h > 250) {
          const h2 = 34 + noise(seed + 23) * 48;
          addBox([fac, fac, roofMat, roofMat, fac, fac], w * 0.72, h2, d * 0.74, x, baseY + h + h2 / 2, z);
          const cy = baseY + h + h2;
          addBox(finMat, w * 0.76, 3.5, d * 0.78, x, cy, z);
          if (h > 300) {
            const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 2.0, 42, 8), finMat);
            spire.position.set(x, cy + 21, z);
            city.add(spire);
            const bMat = new THREE.MeshBasicMaterial({ color: 0xff3b3b });
            const beacon = new THREE.Mesh(new THREE.SphereGeometry(2.0, 8, 8), bMat);
            beacon.position.set(x, cy + 43, z);
            city.add(beacon);
            beacons.push({ mat: bMat, phase: noise(seed + 37) * Math.PI * 2 });
          }
        }
      }
    }
    return { city, emissiveMats, beacons };
  }

  /* Detailed Executive 3D Chairs (3 styles matching Window Flythrough!) */
  function createChairProp(THREE, style, uphHex, frameFinish) {
    const g = new THREE.Group();
    const leather = new THREE.MeshStandardMaterial({ color: uphHex || '#1f1b19', roughness: 0.44, metalness: 0.08 });
    const frame = makeMetalMat(THREE, frameFinish || 'chrome');
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.65, metalness: 0.2 });

    if (style === 'cantilever') {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(27, 4, 26), leather); seat.position.set(0, 27, 0); g.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(26, 29, 3.8), leather); back.position.set(0, 43, -12.5); back.rotation.x = -0.1; g.add(back);
      for (const s of [-13.5, 13.5]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 27, 8), frame); leg.position.set(s, 13.5, 11); g.add(leg);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 26), frame); rail.position.set(s, 1.2, -1); g.add(rail);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 18), frame); arm.position.set(s, 36, -1); g.add(arm);
      }
      return g;
    }

    // 5-star caster base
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
        const ap = new THREE.Mesh(new THREE.BoxGeometry(3, 12, 3), frame); ap.position.set(s, 33, 6); g.add(ap);
        const at = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.6, 20), leather); at.position.set(s, 39, -2); g.add(at);
      }
      return g;
    }

    // Default: ribbed leather executive chair
    for (let r = 0; r < 4; r++) {
      const sRib = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 27, 10), leather);
      sRib.rotation.z = Math.PI / 2; sRib.position.set(0, 26.8, 9 - r * 5.8); sRib.scale.set(1, 0.75, 1.15); g.add(sRib);
    }
    for (let r = 0; r < 7; r++) {
      const bRib = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 26.5, 10), leather);
      bRib.rotation.z = Math.PI / 2; bRib.position.set(0, 32 + r * 5.4, -12 - r * 0.7); bRib.scale.set(1, 0.85, 0.72); g.add(bRib);
    }
    for (const s of [-13.8, 13.8]) {
      const sideRail = new THREE.Mesh(new THREE.BoxGeometry(2, 37, 2), frame); sideRail.position.set(s, 48, -14.2); sideRail.rotation.x = -0.11; g.add(sideRail);
      const armTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 19), frame); armTop.position.set(s, 39, -2); g.add(armTop);
      const armPad = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.2, 14), leather); armPad.position.set(s, 40.2, -1.5); g.add(armPad);
      const armFront = new THREE.Mesh(new THREE.BoxGeometry(2, 12, 2), frame); armFront.position.set(s, 33, 6.5); g.add(armFront);
    }
    return g;
  }

  /* Articulated executive human rig (hips -> spine/lapels/shirt/tie -> head/hair + arms/hands + thighs/knees/shoes) */
  function createRiggedCharacter(THREE, opts) {
    const suitMat = new THREE.MeshStandardMaterial({ color: opts.suit || '#1d222c', roughness: 0.72, metalness: 0.06 });
    const trouserMat = new THREE.MeshStandardMaterial({ color: opts.suit || '#1a1e26', roughness: 0.78, metalness: 0.04 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xebedf2, roughness: 0.65 });
    const tieMat = new THREE.MeshStandardMaterial({ color: opts.tie || '#6f2630', roughness: 0.45 });
    const skinMat = new THREE.MeshStandardMaterial({ color: opts.skin || '#c59272', roughness: 0.56, metalness: 0.02 });
    const hairMat = new THREE.MeshStandardMaterial({ color: opts.hair || '#1c1816', roughness: 0.72 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x111216, roughness: 0.34, metalness: 0.25 });

    const root = new THREE.Group();
    const hips = new THREE.Group(); hips.position.set(0, 48, 0); root.add(hips);
    hips.add(new THREE.Mesh(new THREE.BoxGeometry(20.5, 9, 12.5), suitMat));

    const spine = new THREE.Group(); spine.position.set(0, 5, 0); hips.add(spine);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(23.5, 28, 13.5), suitMat); torso.position.set(0, 14, 0); spine.add(torso);
    const shoulders = new THREE.Mesh(new THREE.CylinderGeometry(7.3, 6.2, 29, 12), suitMat);
    shoulders.rotation.z = Math.PI / 2; shoulders.position.set(0, 26.5, 0); spine.add(shoulders);
    // Tailored lapels + crisp collar/V-shirt/tie
    for (const s of [-1, 1]) {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(2.6, 13, 1.5), suitMat);
      lapel.position.set(s * 3.8, 22, 6.9); lapel.rotation.z = s * 0.24; spine.add(lapel);
    }
    const shirtV = new THREE.Mesh(new THREE.BoxGeometry(7.2, 12.5, 1.3), shirtMat); shirtV.position.set(0, 22.5, 6.8); spine.add(shirtV);
    const tie = new THREE.Mesh(new THREE.BoxGeometry(2.1, 13.5, 1.6), tieMat); tie.position.set(0, 20.5, 7.2); spine.add(tie);

    const headPivot = new THREE.Group(); headPivot.position.set(0, 30, 0); spine.add(headPivot);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 7, 10), skinMat); neck.position.set(0, 2, 0); headPivot.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(6.6, 16, 14), skinMat); head.scale.set(0.88, 1.07, 0.96); head.position.set(0, 10, 0.4); headPivot.add(head);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 1.8), skinMat); nose.position.set(0, 9.6, 6.3); headPivot.add(nose);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(6.95, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hair.scale.set(0.91, 1.04, 1.0); hair.position.set(0, 10.6, -0.1); headPivot.add(hair);

    function makeArm(side) {
      const sh = new THREE.Group(); sh.position.set(side * 14.2, 26, 0); spine.add(sh);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 2.7, 18, 10), suitMat); upper.position.set(0, -9, 0); sh.add(upper);
      const el = new THREE.Group(); el.position.set(0, -18, 0); sh.add(el);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.1, 16, 10), suitMat); fore.position.set(0, -8, 0); el.add(fore);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 1.8, 10), shirtMat); cuff.position.set(0, -15.6, 0); el.add(cuff);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(2.4, 10, 10), skinMat); hand.scale.set(0.85, 1.15, 0.72); hand.position.set(0, -18.2, 0); el.add(hand);
      return { sh, el };
    }
    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);

    function makeLeg(side) {
      const hip = new THREE.Group(); hip.position.set(side * 5.8, -3, 0); hips.add(hip);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 3.6, 23, 12), trouserMat); thigh.position.set(0, -11.5, 0); hip.add(thigh);
      const knee = new THREE.Group(); knee.position.set(0, -23, 0); hip.add(knee);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 2.8, 22, 12), trouserMat); shin.position.set(0, -11, 0); knee.add(shin);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.6, 11.5), shoeMat); shoe.position.set(0, -22.5, 3.2); knee.add(shoe);
      return { hip, knee };
    }
    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);

    function applyPose(poseName, standBlend, time, phase) {
      const breathe = Math.sin(time * 1.45 + phase) * 0.025;
      const gest = Math.sin(time * 2.1 + phase * 1.7);
      let s = standBlend, lean = 0, pres = 0;
      if (poseName === 'seated') s = lerp(0, 1, standBlend);
      else if (poseName === 'standing') s = 1;
      else if (poseName === 'lean-in') { s = lerp(0, 1, standBlend); lean = 1; }
      else if (poseName === 'presenting') { s = 1; pres = 1; }
      else if (poseName === 'sit-to-stand') s = smooth((Math.sin(time * 0.9 + phase * 0.4) + 1) * 0.5);

      hips.position.y = lerp(31, 49, s);
      hips.position.z = lerp(-6, 0, s);
      const thighPitch = lerp(-Math.PI * 0.48, 0, s);
      const kneePitch = lerp(Math.PI * 0.48, 0, s);
      leftLeg.hip.rotation.x = thighPitch; rightLeg.hip.rotation.x = thighPitch;
      leftLeg.knee.rotation.x = kneePitch; rightLeg.knee.rotation.x = kneePitch;
      spine.rotation.x = lean * 0.28 + breathe;
      headPivot.rotation.x = -lean * 0.14 + Math.sin(time * 0.8 + phase) * 0.05;
      headPivot.rotation.y = Math.sin(time * 0.55 + phase * 2) * (pres ? 0.22 : 0.11);

      if (pres) {
        rightArm.sh.rotation.x = -0.95 + gest * 0.22; rightArm.sh.rotation.z = 0.18; rightArm.el.rotation.x = -0.55 + gest * 0.15;
        leftArm.sh.rotation.x = -0.45 + Math.cos(time * 1.4 + phase) * 0.12; leftArm.sh.rotation.z = -0.14; leftArm.el.rotation.x = -0.45;
      } else if (lean) {
        leftArm.sh.rotation.x = -0.95; leftArm.sh.rotation.z = -0.18; leftArm.el.rotation.x = -0.78;
        rightArm.sh.rotation.x = -0.95; rightArm.sh.rotation.z = 0.18; rightArm.el.rotation.x = -0.78;
      } else {
        leftArm.sh.rotation.x = lerp(-0.62, -0.05 + breathe, s); leftArm.sh.rotation.z = lerp(-0.1, -0.06, s); leftArm.el.rotation.x = lerp(-0.76, -0.15, s);
        rightArm.sh.rotation.x = lerp(-0.62, -0.05 - breathe, s); rightArm.sh.rotation.z = lerp(0.1, 0.06, s); rightArm.el.rotation.x = lerp(-0.76, -0.15, s);
      }
    }

    return { root, suitMat, trouserMat, applyPose };
  }

  function buildStage(THREE, data) {
    const renderer = new THREE.WebGLRenderer({ alpha: false, antialias: true });
    renderer.setSize(960, 540, false);
    if (THREE.ACESFilmicToneMapping) { renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08; }
    if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

    const scene = new THREE.Scene();
    const skyTheme = skyThemes[data.pm3dSkyPreset] || skyThemes.twilight;
    scene.fog = new THREE.FogExp2(skyTheme.fog, 0.00048);
    const camera = new THREE.PerspectiveCamera(42, 960 / 540, 1, 3200);

    // Sky dome with real visible Sun disc & atmospheric corona
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(skyTheme.top) },
        uMid: { value: new THREE.Color(skyTheme.mid) },
        uHorizon: { value: new THREE.Color(skyTheme.horizon) },
        uGlow: { value: new THREE.Color(skyTheme.glow) },
        uSunDir: { value: new THREE.Vector3(0.28, 0.34, -0.9).normalize() },
        uSunColor: { value: new THREE.Color(data.pm3dSunColor || '#ffd1a1') },
        uSunOn: { value: data.pm3dSunOn !== false ? 1.0 : 0.0 }
      },
      vertexShader: `varying vec3 vD; void main(){ vD = normalize((modelMatrix * vec4(position,1.0)).xyz); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        uniform vec3 uTop, uMid, uHorizon, uGlow, uSunDir, uSunColor;
        uniform float uSunOn;
        varying vec3 vD;
        void main(){
          float h = clamp(vD.y * 0.96 + 0.14, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.35, h));
          col = mix(col, uTop, smoothstep(0.32, 0.9, h));
          float haze = exp(-pow(abs(vD.y + 0.01) * 4.8, 2.0));
          col += uGlow * haze * 0.45;
          if (uSunOn > 0.5) {
            float d = max(dot(normalize(vD), normalize(uSunDir)), 0.0);
            col += uSunColor * (pow(d, 10.0) * 0.28 + pow(d, 64.0) * 0.6 + pow(d, 480.0) * 2.0);
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(2200, 32, 18), skyMat));

    // High-altitude drifting 3D clouds (fog: false so clouds are ALWAYS crisp & visible!)
    const cloudGroup = new THREE.Group();
    const clouds = [
      { z: -920, y: 215, x: -160, w: 1500, h: 420, seed: 2, sp: 1.0 },
      { z: -1120, y: 285, x: 180, w: 1850, h: 490, seed: 5, sp: 0.65 },
      { z: -1320, y: 175, x: 0, w: 2050, h: 520, seed: 9, sp: 0.42 }
    ].map((c, idx) => {
      const mat = new THREE.MeshBasicMaterial({ map: makeCloudTex(THREE, c.seed), transparent: true, opacity: 0.8, depthWrite: false, fog: false, color: 0xd8e4f5 });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(c.w, c.h), mat);
      mesh.position.set(c.x, c.y, c.z);
      cloudGroup.add(mesh);
      return { mesh, mat, baseX: c.x, idx, sp: c.sp };
    });
    scene.add(cloudGroup);

    // Real 3D city skyline outside the panoramic window (ZERO flat photo cutout!)
    let cityObj = build3DSkyline(THREE, data.pm3dCityStyle || 'manhattan');
    scene.add(cityObj.city);

    // Executive boardroom shell (matching Window Flythrough materials & architecture!)
    const carpetMat = new THREE.MeshStandardMaterial({ map: makeCarpetTex(THREE, data.pm3dCarpetTexture || 'charcoal-weave'), roughness: 0.94 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 740), carpetMat); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -40); scene.add(floor);
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(600, 740), new THREE.MeshStandardMaterial({ color: 0x1a191f, roughness: 0.88 })); ceiling.rotation.x = Math.PI / 2; ceiling.position.set(0, 212, -40); scene.add(ceiling);
    const wallMat = new THREE.MeshStandardMaterial({ map: makeWallTex(THREE, data.pm3dWallTexture || 'walnut-slats', data.pm3dWallColor || '#5a3d2b'), roughness: 0.62, metalness: 0.08 });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(12, 220, 740), wallMat); leftWall.position.set(-280, 110, -40); scene.add(leftWall);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(12, 220, 740), wallMat); rightWall.position.set(280, 110, -40); scene.add(rightWall);

    // Framed minimalist art panel on left wall
    const mulMat = new THREE.MeshStandardMaterial({ color: 0x1a1d24, roughness: 0.36, metalness: 0.74 });
    const bronzeTrim = makeMetalMat(THREE, 'bronze');
    const artFrame = new THREE.Mesh(new THREE.BoxGeometry(4, 72, 128), mulMat); artFrame.position.set(-273, 112, -70); scene.add(artFrame);
    const artTex = makeTex(THREE, 'pmart', 256, 160, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#181a22'); g.addColorStop(0.55, '#2b2428'); g.addColorStop(1, '#584130');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(220,185,130,0.22)'; ctx.fillRect(42, 34, 98, 86);
      ctx.strokeStyle = 'rgba(255,245,225,0.18)'; ctx.lineWidth = 2; ctx.strokeRect(18, 18, 220, 124);
    });
    const artCanvas = new THREE.Mesh(new THREE.BoxGeometry(1.5, 64, 120), new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.7 })); artCanvas.position.set(-271, 112, -70); scene.add(artCanvas);

    // Panoramic window mullions + transom + reflective glass
    for (const x of [-210, -105, 0, 105, 210]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(6, 212, 14), mulMat); m.position.set(x, 106, -280); scene.add(m);
    }
    const transom = new THREE.Mesh(new THREE.BoxGeometry(560, 4.5, 10), mulMat); transom.position.set(0, 178, -280); scene.add(transom);
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x6c92b8, transparent: true, opacity: 0.12, roughness: 0.08, metalness: 0.25, depthWrite: false });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(560, 212), glassMat); glass.position.set(0, 106, -280); scene.add(glass);

    // Ceiling coffer beams + recessed LED troffer fixtures + real PointLights
    const fixtureMat = new THREE.MeshBasicMaterial({ color: 0xffe0b2 });
    const pointLights = [];
    for (const z of [-160, -10]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(560, 8, 18), mulMat); beam.position.set(0, 208, z); scene.add(beam);
      for (const x of [-145, 145]) {
        const bezel = new THREE.Mesh(new THREE.BoxGeometry(62, 1.8, 12), bronzeTrim); bezel.position.set(x, 203.5, z); scene.add(bezel);
        const panel = new THREE.Mesh(new THREE.BoxGeometry(54, 1, 8), fixtureMat); panel.position.set(x, 202.8, z); scene.add(panel);
        const pl = new THREE.PointLight(0xffdfb3, 0.85, 620, 1.45); pl.position.set(x, 192, z); scene.add(pl); pointLights.push(pl);
      }
    }

    const hemi = new THREE.HemisphereLight(0xaec6e6, 0x4f3e32, 0.72); scene.add(hemi);
    const sunLight = new THREE.DirectionalLight(0xffd1a1, 1.65); sunLight.position.set(420, 320, 240); scene.add(sunLight);
    const keyLight = new THREE.DirectionalLight(0xffdfb3, 0.55); keyLight.position.set(-220, 240, 260); scene.add(keyLight);

    // Executive boardroom table with bevel trim, center power inlay & fluted pedestals
    const tableMat = new THREE.MeshStandardMaterial({
      map: makeTableTex(THREE, data.pm3dTableTexture || 'walnut'),
      roughness: 1 - clamp((data.pm3dTableGloss ?? 45) / 100) * 0.62,
      metalness: data.pm3dTableTexture === 'black-marble' || data.pm3dTableTexture === 'carrara' ? 0.14 : 0.06
    });
    const tableTrimMat = makeMetalMat(THREE, data.pm3dTableTrim || 'bronze');
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(128, 5, 310), tableMat); tableTop.position.set(0, 44, -40); scene.add(tableTop);
    const tableBevel = new THREE.Mesh(new THREE.BoxGeometry(130, 1.8, 312), tableTrimMat); tableBevel.position.set(0, 41.2, -40); scene.add(tableBevel);
    const dock = new THREE.Mesh(new THREE.BoxGeometry(14, 0.8, 175), mulMat); dock.position.set(0, 46.7, -40); scene.add(dock);
    for (const z of [-140, 60]) {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(58, 41, 22), mulMat); ped.position.set(0, 20.5, z); scene.add(ped);
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(62, 2.5, 26), bronzeTrim); plinth.position.set(0, 1.2, z); scene.add(plinth);
    }

    // 6 Articulated 3D executive characters + rebuildable executive chairs
    const placements = [
      { x: 0, z: -215, ry: 0, tie: '#8f2d36', skin: '#c69373', hair: '#1d1917' },
      { x: -86, z: -135, ry: Math.PI / 2, tie: '#24476e', skin: '#d8aa8b', hair: '#3b2b20' },
      { x: 86, z: -135, ry: -Math.PI / 2, tie: '#3e3d42', skin: '#8d5d42', hair: '#121010' },
      { x: -86, z: -45, ry: Math.PI / 2, tie: '#6f2630', skin: '#c99878', hair: '#251e1a' },
      { x: 86, z: -45, ry: -Math.PI / 2, tie: '#254a42', skin: '#d5a888', hair: '#4a3c30' },
      { x: -86, z: 45, ry: Math.PI / 2, tie: '#42365c', skin: '#a37153', hair: '#171414' }
    ];
    const chairGroup = new THREE.Group(); scene.add(chairGroup);
    const rebuildChairs = (d) => {
      while (chairGroup.children.length) chairGroup.remove(chairGroup.children[0]);
      for (const p of placements) {
        const chair = createChairProp(THREE, d.pm3dChairStyle || 'ribbed', d.pm3dChairColor || '#1f1b19', d.pm3dChairFrame || 'chrome');
        chair.position.set(p.x, 0, p.z);
        chair.rotation.y = p.ry;
        chairGroup.add(chair);
      }
    };
    rebuildChairs(data);

    const characters = placements.map((p, i) => {
      const rig = createRiggedCharacter(THREE, { suit: (data.pm3dCharSuits || defaults.pm3dCharSuits)[i], tie: p.tie, skin: p.skin, hair: p.hair });
      rig.root.position.set(p.x, 0, p.z);
      rig.root.rotation.y = p.ry;
      scene.add(rig.root);
      return { rig, phase: i * 1.13 };
    });

    return {
      renderer, scene, camera, skyMat, clouds, cityObj, pointLights, fixtureMat, hemi, sunLight, keyLight,
      tableMat, tableTrimMat, wallMat, carpetMat, characters, rebuildChairs,
      appliedSky: data.pm3dSkyPreset,
      appliedTbl: data.pm3dTableTexture,
      appliedTrim: data.pm3dTableTrim,
      appliedWall: `${data.pm3dWallTexture}|${data.pm3dWallColor}`,
      appliedCarpet: data.pm3dCarpetTexture,
      appliedCity: data.pm3dCityStyle,
      appliedChair: `${data.pm3dChairStyle}|${data.pm3dChairColor}|${data.pm3dChairFrame}`
    };
  }

  function renderToHost(host, data, time) {
    if (!host || !window.THREE) return false;
    let st = stages.get(host);
    if (!st) {
      try { st = buildStage(window.THREE, data); } catch { return false; }
      st.renderer.domElement.className = 'pm-3d-canvas';
      st.renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;z-index:1;';
      const vig = document.createElement('div');
      vig.className = 'pm-3d-vignette';
      vig.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:2;';
      st.vignette = vig;
      stages.set(host, st);
    }
    if (!host.contains(st.renderer.domElement)) host.appendChild(st.renderer.domElement);
    if (!host.contains(st.vignette)) host.appendChild(st.vignette);
    st.renderer.domElement.style.display = '';
    st.vignette.style.display = '';

    const d = { ...defaults, ...data };
    const THREE = window.THREE;

    // Sky & atmospheric fog
    const th = skyThemes[d.pm3dSkyPreset] || skyThemes.twilight;
    if (st.appliedSky !== d.pm3dSkyPreset) {
      st.skyMat.uniforms.uTop.value.set(th.top);
      st.skyMat.uniforms.uMid.value.set(th.mid);
      st.skyMat.uniforms.uHorizon.value.set(th.horizon);
      st.skyMat.uniforms.uGlow.value.set(th.glow);
      st.scene.fog.color.setHex(th.fog);
      st.appliedSky = d.pm3dSkyPreset;
    }
    st.scene.fog.density = 0.00018 + clamp((d.pm3dFogDensity ?? 42) / 100) * 0.00095;

    // Rebuildable per-asset materials (table, trim, walls, carpet, chairs, 3D city)
    if (st.appliedTbl !== d.pm3dTableTexture) {
      st.tableMat.map = makeTableTex(THREE, d.pm3dTableTexture);
      st.tableMat.metalness = (d.pm3dTableTexture === 'black-marble' || d.pm3dTableTexture === 'carrara') ? 0.14 : 0.06;
      st.tableMat.needsUpdate = true;
      st.appliedTbl = d.pm3dTableTexture;
    }
    st.tableMat.roughness = 1 - clamp((d.pm3dTableGloss ?? 45) / 100) * 0.62;
    if (st.appliedTrim !== d.pm3dTableTrim) {
      const tm = makeMetalMat(THREE, d.pm3dTableTrim || 'bronze');
      st.tableTrimMat.color.copy(tm.color); st.tableTrimMat.roughness = tm.roughness; st.tableTrimMat.metalness = tm.metalness;
      st.appliedTrim = d.pm3dTableTrim;
    }
    const wallSig = `${d.pm3dWallTexture}|${d.pm3dWallColor}`;
    if (st.appliedWall !== wallSig) {
      st.wallMat.map = makeWallTex(THREE, d.pm3dWallTexture || 'walnut-slats', d.pm3dWallColor || '#5a3d2b');
      st.wallMat.needsUpdate = true;
      st.appliedWall = wallSig;
    }
    if (st.appliedCarpet !== d.pm3dCarpetTexture) {
      st.carpetMat.map = makeCarpetTex(THREE, d.pm3dCarpetTexture || 'charcoal-weave');
      st.carpetMat.needsUpdate = true;
      st.appliedCarpet = d.pm3dCarpetTexture;
    }
    const chairSig = `${d.pm3dChairStyle}|${d.pm3dChairColor}|${d.pm3dChairFrame}`;
    if (st.appliedChair !== chairSig) {
      st.rebuildChairs(d);
      st.appliedChair = chairSig;
    }
    if (st.appliedCity !== d.pm3dCityStyle) {
      st.scene.remove(st.cityObj.city);
      st.cityObj = build3DSkyline(THREE, d.pm3dCityStyle || 'manhattan');
      st.scene.add(st.cityObj.city);
      st.appliedCity = d.pm3dCityStyle;
    }
    const cGlow = d.pm3dCityLightsOn !== false ? clamp((d.pm3dCityGlow ?? 65) / 100) * 0.9 : 0;
    const cLightCol = new THREE.Color(d.pm3dCityLightColor || '#ffdfb0');
    for (const m of st.cityObj.emissiveMats) { m.emissiveIntensity = cGlow; m.emissive.copy(cLightCol); }
    for (const b of st.cityObj.beacons) {
      const on = d.pm3dCityLightsOn !== false && Math.sin(time * 2.6 + b.phase) > 0.3;
      b.mat.color.setHex(on ? 0xff4242 : 0x3b1212);
    }

    // Real Sun (cross-angled to carve real sunlit vs shadow faces on 3D towers!) + Ceiling Lights
    const sunOn = d.pm3dSunOn !== false;
    const sunElevRad = ((Number(d.pm3dSunElevation) || 20) * Math.PI) / 180;
    const sunDir = new THREE.Vector3(0.28, Math.sin(sunElevRad), -Math.cos(sunElevRad)).normalize();
    st.skyMat.uniforms.uSunDir.value.copy(sunDir);
    st.skyMat.uniforms.uSunColor.value.set(d.pm3dSunColor || '#ffd1a1');
    st.skyMat.uniforms.uSunOn.value = sunOn ? 1.0 : 0.0;
    st.sunLight.color.set(sunOn ? (d.pm3dSunColor || '#ffd1a1') : '#6d93cc');
    st.sunLight.intensity = sunOn ? 1.75 : 0.25;
    st.sunLight.position.set(640, 260 + Math.sin(sunElevRad) * 480, 380);

    const ceilOn = d.pm3dCeilingLightsOn !== false;
    const ceilColor = new THREE.Color(d.pm3dLightColor || '#ffdfb3');
    const ceilInt = ceilOn ? clamp((d.pm3dLightBrightness ?? 82) / 100) * 1.25 : 0;
    for (const pl of st.pointLights) { pl.color.copy(ceilColor); pl.intensity = ceilInt; }
    st.fixtureMat.color.copy(ceilOn ? ceilColor : new THREE.Color(0x26282e));
    st.keyLight.color.copy(ceilColor);
    st.keyLight.intensity = ceilOn ? ceilInt * 0.52 : 0.06;
    st.hemi.intensity = 0.22 + clamp((d.pm3dAmbient ?? 46) / 100) * 1.0;

    // Visible high-altitude clouds
    const cDens = clamp((d.pm3dCloudDensity ?? 78) / 100);
    const cSpd = (d.pm3dCloudSpeed ?? 55) / 100;
    const activeClouds = Math.max(1, Math.ceil(cDens * st.clouds.length));
    for (const cl of st.clouds) {
      cl.mesh.visible = cDens > 0.01 && cl.idx < activeClouds;
      cl.mat.opacity = clamp(0.45 + cDens * 0.55);
      cl.mesh.position.x = cl.baseX + Math.sin(time * 0.25 * cSpd * cl.sp + cl.idx) * 240;
    }

    // Rigged characters
    const gPose = d.pm3dGlobalPose || 'mixed';
    const standBlend = clamp((d.pm3dStandBlend ?? 0) / 100);
    const gSpeed = Math.max(0.1, (d.pm3dGestureSpeed ?? 100) / 100);
    const charPoses = Array.isArray(d.pm3dCharPoses) ? d.pm3dCharPoses : defaults.pm3dCharPoses;
    st.characters.forEach((ch, idx) => {
      const suitHex = (d.pm3dCharSuits || defaults.pm3dCharSuits)[idx];
      if (suitHex) { ch.rig.suitMat.color.set(suitHex); ch.rig.trouserMat.color.set(suitHex); }
      const pName = gPose === 'mixed' ? (charPoses[idx] || 'seated') : gPose;
      ch.rig.applyPose(pName, standBlend, time * gSpeed, ch.phase);
    });

    // Camera animation
    const sp = Math.max(0.15, (d.pm3dSpeed ?? 100) / 100);
    const t = time * sp;
    if (d.pm3dCamera === 'sweep') {
      st.camera.position.set(Math.sin(t * 0.45) * 145, 92, 175);
      st.camera.lookAt(0, 72, -160);
    } else if (d.pm3dCamera === 'low') {
      st.camera.position.set(28, 56, 130 - Math.sin(t * 0.35) * 45);
      st.camera.lookAt(0, 86, -240);
    } else if (d.pm3dCamera === 'orbit') {
      const a = Math.sin(t * 0.35) * 0.6;
      st.camera.position.set(Math.sin(a) * 210, 108, Math.cos(a) * 195);
      st.camera.lookAt(0, 72, -120);
    } else {
      const p = clamp((t % 6) / 6);
      st.camera.position.set(0, 96 - p * 6, 195 - smooth(p) * 92);
      st.camera.lookAt(0, 78, -260);
    }

    const vigAmt = clamp((d.pm3dVignette ?? 38) / 100);
    st.vignette.style.background = vigAmt > 0.01
      ? `radial-gradient(ellipse at center, transparent ${Math.round(78 - vigAmt * 38)}%, rgba(4,6,12,${(vigAmt * 0.88).toFixed(2)}) 100%)`
      : 'none';

    st.renderer.render(st.scene, st.camera);
    return true;
  }

  window.PowerMeeting3D = { defaults, renderToHost };
})();