(() => {
  'use strict';

  const id = 'window-flythrough';
  const width = 960;
  const height = 536;
  const boardroom = '/assets/boardroom/';
  const assets = '/assets/window-flythrough/';
  const ceilingLights = boardroom + 'ceiling-lights.webp';
  const photoSkyline = assets + 'skyline-photo.webp';
  const chairCutoutRibbed = assets + 'chair-cutout-ribbed.webp';
  const chairCutoutTufted = assets + 'chair-cutout-tufted.webp';
  const wetPlate = assets + 'wet-glass.webp';

  const defaults = {
    sceneStyle: 'pro-3d',
    skylineMode: 'city-3d', // Default to TRUE 3D skyscrapers reacting to real sun/lights! ('city-3d' | 'hybrid-3d' | 'photo')
    selectedLayer: 'chairs',
    skylineUrl: assets + 'skyline.webp',
    cloudsUrl: boardroom + 'clouds.webp',
    roomUrl: boardroom + 'room.webp',
    tableUrl: boardroom + 'table.webp',
    chairsUrl: boardroom + 'chairs.webp',
    glassUrl: '',
    hiddenLayers: [],
    // Camera & motion
    direction: 'out',
    cameraMotion: 'straight',
    cameraSpeed: 100,
    travelTime: 68,
    acceleration: 125,
    cityZoom: 100,
    aimX: 0,
    aimY: 0,
    motionBlur: 10,
    // Lighting & atmosphere (real sun, ceiling fixtures, standard color presets, vignette)
    sunOn: true,
    sunColor: '#ffd4a6',
    sunElevation: 16,
    ceilingLightsOn: true,
    lightColor: '#ffdfb3',
    lightIntensity: 74,
    lightWarmth: 48,
    rimLight: 68,
    ambientLevel: 46,
    vignetteDarkness: 38,
    // Chairs (keep as photorealistic cutouts by default, toggleable to 3D!)
    chairRenderMode: 'cutout', // 'cutout' | '3d'
    chairStyle: 'executive-ribbed',
    chairMaterial: 'leather',
    chairColor: '#1f1b19',
    chairFrame: 'chrome',
    chairSwivel: 12,
    // Table
    tableTexture: 'walnut',
    tableColor: '#5d3b27',
    tableGloss: 38,
    tableTrim: 'bronze',
    // Room
    roomWallTexture: 'walnut-slats',
    roomColor: '#5a3d2b',
    carpetTexture: 'charcoal-weave',
    // Glass & rain
    reflections: 46,
    glassTint: 28,
    glassFrost: 0,
    wetTexture: 0,
    rain: 0,
    rainSpeed: 100,
    rainLength: 100,
    // Skyline & fog
    cityStyle: 'manhattan',
    cityLightsOn: true,
    cityLightColor: '#ffdfb0',
    cityGlow: 62,
    cityColor: '#223144',
    fogDensity: 56,
    // Sky & clouds
    skyPreset: 'twilight',
    cloudStyle: 'twilight-cirrus',
    cloudMotion: 'drift',
    cloudColor: '#d0ddef',
    cloudSpeed: 55,
    cloudDensity: 78,
    cloudScale: 108,
    cloudOpacity: 88,
    cloudTurbulence: 100,
    cloudHeight: 0
  };

  const layerDefs = [
    { key: 'chairsUrl', id: 'chairs', label: 'Chairs', short: 'Seats', sub: 'Executive seating & style', imageable: true },
    { key: 'tableUrl', id: 'table', label: 'Table', short: 'Table', sub: 'Slab texture & finish', imageable: true },
    { key: 'roomUrl', id: 'room', label: 'Room', short: 'Room', sub: 'Walls, ceiling & carpet', imageable: true },
    { key: 'glassUrl', id: 'glass', label: 'Glass', short: 'Glass', sub: 'Reflections, tint & rain', imageable: true },
    { key: 'skylineUrl', id: 'skyline', label: 'Skyline', short: 'City', sub: '3D towers, fog & lights', imageable: true },
    { key: 'cloudsUrl', id: 'clouds', label: 'Clouds & Sky', short: 'Sky', sub: 'Procedural dome & wisps', imageable: true },
    { key: 'lighting', id: 'lighting', label: 'Lighting', short: 'Lights', sub: 'Ceiling fixtures & mood', imageable: false }
  ];
  const layers = layerDefs.filter(l => l.imageable).map(l => [l.key, l.label, l.short]);

  const sceneStyles = [
    ['pro-3d', '3D Pro · Executive room & city'],
    ['room-3d', 'Full 3D room'],
    ['3d', '3D window frame'],
    ['photo', 'Photographic skyline'],
    ['original', 'Original 2D plates']
  ];

  const chairStyles = [
    ['executive-ribbed', 'Ribbed Leather', '<svg viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M22 10h20l2 18H20l2-18z" fill="currentColor" fill-opacity=".14"/><path d="M22 15h20M21 20h22M21 25h22"/><path d="M18 28h28l-2 5H20l-2-5z" fill="currentColor" fill-opacity=".18"/><path d="M17 19v10h4M47 19v10h-4"/><path d="M32 33v7M22 42l10-2 10 2M26 43l6-3 6 3"/></svg>'],
    ['highback-tufted', 'Highback Tufted', '<svg viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 7c0-2 5-3 12-3s12 1 12 3l2 22H18L20 7z" fill="currentColor" fill-opacity=".18"/><path d="M25 10l7 7 7-7M25 22l7-5 7 5"/><path d="M16 29h32v5H16z" fill="currentColor" fill-opacity=".22"/><path d="M16 20h3v10M48 20h-3v10"/><path d="M32 34v6M21 42l11-2 11 2"/></svg>'],
    ['cantilever-modern', 'Cantilever Chrome', '<svg viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M22 12h20c2 0 3 2 3 4v12H19V16c0-2 1-4 3-4z" fill="currentColor" fill-opacity=".15"/><path d="M19 28h26v4H19z" fill="currentColor" fill-opacity=".2"/><path d="M17 22h4v18h26v2H19V24"/></svg>'],
    ['mesh-ergo', 'Ergonomic Mesh', '<svg viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="26" y="4" width="12" height="5" rx="2"/><path d="M22 11h20l2 16H20l2-16z" fill="currentColor" fill-opacity=".09" stroke-dasharray="2 2"/><path d="M21 20h22" stroke-width="2.2"/><path d="M19 28h26v4H19z" fill="currentColor" fill-opacity=".18"/><path d="M17 21v7M47 21v7M32 32v8M21 42l11-2 11 2"/></svg>']
  ];

  const chairMaterials = [
    ['leather', 'Full-Grain Leather'],
    ['velvet', 'Matte Velvet'],
    ['boucle', 'Textured Bouclé'],
    ['mesh', 'Woven Mesh']
  ];
  const chairFrames = [
    ['chrome', 'Polished Chrome'],
    ['brass', 'Brushed Brass'],
    ['matte-black', 'Matte Graphite'],
    ['bronze', 'Dark Bronze']
  ];
  const tableTextures = [
    ['walnut', 'Book-matched Walnut'],
    ['black-marble', 'Black Marquina Marble'],
    ['carrara', 'Carrara White Marble'],
    ['smoked-oak', 'Smoked Oak'],
    ['obsidian', 'Brushed Obsidian']
  ];
  const roomWallTextures = [
    ['walnut-slats', 'Walnut Acoustic Slats'],
    ['dark-plaster', 'Dark Venetian Plaster'],
    ['venetian-concrete', 'Architectural Concrete'],
    ['fluted-charcoal', 'Fluted Charcoal']
  ];
  const carpetTextures = [
    ['charcoal-weave', 'Charcoal Woven Tile'],
    ['slate-herringbone', 'Slate Herringbone'],
    ['obsidian-plush', 'Obsidian Plush']
  ];
  const cityStyles = [
    ['manhattan', 'Manhattan Glass'],
    ['financial', 'Financial Mix'],
    ['minimal', 'Minimal Monochrome']
  ];
  const skyPresets = [
    ['twilight', 'Blue Hour Twilight'],
    ['midnight', 'Midnight City'],
    ['amber-dusk', 'Warm Amber Dusk'],
    ['storm', 'Storm Slate']
  ];
  const cloudStyles = [
    ['twilight-cirrus', 'Twilight Cirrus'],
    ['storm-bank', 'Storm Bank'],
    ['cumulus', 'Soft Cumulus'],
    ['overcast', 'Dark Overcast'],
    ['clear', 'Clear Sky']
  ];
  const cameraMotions = [
    ['straight', 'Straight through'],
    ['push-slow', 'Slow executive push'],
    ['left', 'Sweep left'],
    ['right', 'Sweep right'],
    ['rise', 'Rise & reveal'],
    ['orbit-pull', 'Dramatic pull-back']
  ];

  const colorSwatches = {
    chair: ['#1f1b19', '#3b2820', '#5a3a29', '#2b303a', '#4a3f37', '#6c6a66', '#202630', '#4f2226'],
    table: ['#5d3b27', '#3f281b', '#1b1d22', '#d7d5d0', '#4b3b2d', '#14151a', '#6d4b34', '#2a2d34'],
    room: ['#5a3d2b', '#3a3735', '#2a2d34', '#4d443c', '#23201e', '#343c47'],
    cloud: ['#d0ddef', '#f0f4fa', '#dfb9a4', '#8e9eb8', '#6b788e', '#c6d2e6'],
    city: ['#223144', '#1d2430', '#2a2d35', '#1a2f3a', '#303440', '#161b24'],
    light: ['#ffcb8c', '#ffdfb3', '#f4f1ea', '#e6f0ff', '#a9c9ff', '#ffaa70'],
    sun: ['#ffd4a6', '#fff2d8', '#ff9d62', '#ffb88c', '#c9dfff', '#f5e1ff'],
    cityLight: ['#ffdfb0', '#ffeac6', '#c8e1ff', '#9ec7ff', '#ffba82']
  };
  const skylineModes = [
    ['city-3d', 'Real 3D Skyscrapers'],
    ['hybrid-3d', '3D City + Horizon Depth'],
    ['photo', 'Flat Photo Backdrop']
  ];
  const chairRenderModes = [
    ['cutout', 'Cutout'],
    ['3d', '3D Model']
  ];

  const cloudAsset = key => '/assets/cloud-' + key + '.png?v=1';
  const visible = (data, key) => !data.hiddenLayers?.includes(key);
  const skylineSource = data => data.sceneStyle !== 'original' && data.skylineUrl === defaults.skylineUrl
    ? photoSkyline : data.skylineUrl;

  const panes = [
    [[280,164],[338,164],[338,335],[280,369]],
    [[345,164],[430,164],[430,333],[345,334]],
    [[438,164],[519,164],[519,333],[438,333]],
    [[526,164],[615,164],[615,337],[526,333]],
    [[622,164],[680,164],[680,346],[622,337]],
    [[742,157],[768,145],[768,350],[742,342]],
    [[785,138],[834,116],[834,364],[785,353]],
    [[854,108],[936,73],[936,383],[854,369]]
  ];
  const windowMask = new Path2D();
  for (const [first, ...rest] of panes) {
    windowMask.moveTo(...first);
    for (const point of rest) windowMask.lineTo(...point);
    windowMask.closePath();
  }

  const images = new Map();
  const stages = new WeakMap();
  const inspectorUpdates = new WeakMap();
  const clamp = v => Math.min(1, Math.max(0, v));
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
    for (let i = 0; i < oct; i++) {
      val += amp * vnoise(x * freq, y * freq);
      freq *= 2.02;
      amp *= 0.5;
    }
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
    const r = Math.round(A[0] + (B[0] - A[0]) * t);
    const g = Math.round(A[1] + (B[1] - A[1]) * t);
    const bl = Math.round(A[2] + (B[2] - A[2]) * t);
    return `rgb(${r},${g},${bl})`;
  }
  function shadeHex(hex, factor) {
    const [r, g, b] = hexToRgb(hex);
    return `rgb(${Math.max(0, Math.min(255, Math.round(r * factor)))},${Math.max(0, Math.min(255, Math.round(g * factor)))},${Math.max(0, Math.min(255, Math.round(b * factor)))})`;
  }

  const drops = Array.from({ length: 106 }, (_, index) => ({
    x: 274 + noise(index * 4) * 672,
    phase: noise(index * 4 + 1),
    speed: .019 + noise(index * 4 + 2) * .069,
    length: 8 + noise(index * 4 + 3) ** 2.4 * 28,
    radius: .65 + noise(index * 4 + 4) * 1.25
  }));

  function image(url) {
    if (!images.has(url)) {
      const media = new Image();
      media.src = url;
      images.set(url, media);
    }
    return images.get(url);
  }
  function cover(ctx, url, x, y, w, h) {
    const media = image(url);
    if (!media.complete || !media.naturalWidth) return;
    const scale = Math.max(w / media.naturalWidth, h / media.naturalHeight);
    const drawWidth = scale * media.naturalWidth;
    const drawHeight = scale * media.naturalHeight;
    ctx.drawImage(media, x + (w - drawWidth) / 2, y + (h - drawHeight) / 2, drawWidth, drawHeight);
  }
  function project(ctx, distance, travel, aimX, aimY) {
    const scale = distance / Math.max(.034, distance - travel);
    ctx.translate(width / 2, height / 2);
    ctx.scale(scale, scale);
    ctx.translate(-aimX, -aimY);
  }

  /* =========================================================================
   * PASS 1: HIGH-DETAIL PROCEDURAL PBR TEXTURES (cached by key)
   * ========================================================================= */
  const texCache = new Map();

  function makeCanvasTex(THREE, key, w, h, drawFn, opts = {}) {
    if (texCache.has(key)) return texCache.get(key);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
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

  function getWoodTexture(THREE, style, baseHex) {
    const key = `wood:${style}:${baseHex}`;
    return makeCanvasTex(THREE, key, 512, 512, (ctx, w, h) => {
      if (style === 'black-marble' || style === 'carrara') {
        const isDark = style === 'black-marble';
        ctx.fillStyle = isDark ? mixHex('#14161a', baseHex, 0.25) : mixHex('#e2dfd8', baseHex, 0.12);
        ctx.fillRect(0, 0, w, h);
        // Layered marble veins
        for (let v = 0; v < 26; v++) {
          ctx.beginPath();
          let py = noise(v * 31) * h;
          ctx.moveTo(0, py);
          const drift = (noise(v * 7) - 0.5) * 1.4;
          for (let px = 0; px <= w; px += 10) {
            py += drift * 4 + (fbm(px * 0.015 + v * 2.1, v * 0.8, 3) - 0.5) * 16;
            ctx.lineTo(px, py);
          }
          const thick = 0.6 + noise(v * 17) * 3.2;
          ctx.lineWidth = thick;
          ctx.strokeStyle = isDark
            ? (v % 4 === 0 ? 'rgba(205,172,118,0.28)' : 'rgba(220,224,230,0.16)')
            : (v % 3 === 0 ? 'rgba(115,112,108,0.28)' : 'rgba(160,156,148,0.16)');
          ctx.stroke();
        }
        return;
      }
      if (style === 'obsidian') {
        ctx.fillStyle = mixHex('#111318', baseHex, 0.22);
        ctx.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 2) {
          const n = fbm(0.5, y * 0.05, 3);
          ctx.fillStyle = `rgba(255,255,255,${(n - 0.45) * 0.05})`;
          ctx.fillRect(0, y, w, 2);
        }
        return;
      }
      // Walnut / Smoked Oak book-matched grain
      const dark = style === 'smoked-oak' ? shadeHex(baseHex, 0.55) : shadeHex(baseHex, 0.48);
      const mid = style === 'smoked-oak' ? mixHex(baseHex, '#52463a', 0.45) : baseHex;
      const hi = shadeHex(mid, 1.24);
      ctx.fillStyle = mid;
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x++) {
        // Mirror across center for executive book-matching
        const mx = Math.abs(x - w / 2) / (w / 2);
        const wave = Math.sin(mx * 26 + fbm(mx * 4.5, 1.3, 3) * 14);
        const g = fbm(mx * 18, 0.4, 3);
        const alpha = 0.26 + 0.24 * Math.max(0, wave);
        ctx.fillStyle = g > 0.56 ? hi : dark;
        ctx.globalAlpha = alpha * 0.42;
        ctx.fillRect(x, 0, 1, h);
      }
      ctx.globalAlpha = 1;
      // Fine long wood pores
      for (let i = 0; i < 420; i++) {
        const px = noise(i * 19.1) * w;
        const py = noise(i * 37.3) * h;
        const len = 30 + noise(i * 7.7) * 110;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(0,0,0,0.22)' : 'rgba(255,220,185,0.06)';
        ctx.fillRect(px, py, 1, len);
      }
      // Subtle book-match seam down the middle
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(w / 2 - 1, 0, 2, h);
    });
  }

  function getWoodBump(THREE, style) {
    return makeCanvasTex(THREE, `woodbump:${style}`, 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      if (style === 'black-marble' || style === 'carrara' || style === 'obsidian') {
        for (let i = 0; i < 120; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';
          ctx.fillRect(0, noise(i * 11) * h, w, 2);
        }
        return;
      }
      for (let i = 0; i < 360; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.08)';
        ctx.fillRect(noise(i * 23) * w, noise(i * 5) * h, 1, 24 + noise(i * 13) * 64);
      }
    }, { srgb: false });
  }

  function getWallTexture(THREE, style, baseHex) {
    return makeCanvasTex(THREE, `wall:${style}:${baseHex}`, 512, 512, (ctx, w, h) => {
      if (style === 'walnut-slats' || style === 'fluted-charcoal') {
        const bg = style === 'fluted-charcoal' ? '#14151a' : shadeHex(baseHex, 0.28);
        const slat = style === 'fluted-charcoal' ? mixHex('#23252d', baseHex, 0.18) : baseHex;
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        const count = style === 'fluted-charcoal' ? 32 : 20;
        const step = w / count;
        for (let i = 0; i < count; i++) {
          const x = i * step;
          const gr = ctx.createLinearGradient(x, 0, x + step * 0.72, 0);
          gr.addColorStop(0, shadeHex(slat, 0.65));
          gr.addColorStop(0.25, shadeHex(slat, 1.08));
          gr.addColorStop(0.75, shadeHex(slat, 0.92));
          gr.addColorStop(1, shadeHex(slat, 0.55));
          ctx.fillStyle = gr;
          ctx.fillRect(x, 0, step * 0.72, h);
        }
        return;
      }
      // Plaster / concrete
      const base = style === 'venetian-concrete' ? mixHex('#383b42', baseHex, 0.2) : mixHex('#433b36', baseHex, 0.45);
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) {
        const px = noise(i * 19) * w, py = noise(i * 37) * h;
        const r = 30 + noise(i * 7) * 90;
        const gr = ctx.createRadialGradient(px, py, 2, px, py, r);
        gr.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)');
        gr.addColorStop(1, 'transparent');
        ctx.fillStyle = gr;
        ctx.fillRect(px - r, py - r, r * 2, r * 2);
      }
      // Subtle panel seam grid
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 2;
      for (let x = 0; x <= w; x += 256) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    }, { repeat: [2, 1] });
  }

  function getCarpetTexture(THREE, style) {
    return makeCanvasTex(THREE, `carpet:${style}`, 256, 256, (ctx, w, h) => {
      const base = style === 'slate-herringbone' ? '#252932' : style === 'obsidian-plush' ? '#17181d' : '#242225';
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) {
        for (let x = 0; x < w; x += 4) {
          const n = hash2(x * 0.25, y * 0.25);
          if (style === 'slate-herringbone') {
            const band = ((x + y) % 16) < 8;
            ctx.fillStyle = band ? `rgba(255,255,255,${n * 0.045})` : `rgba(0,0,0,${n * 0.08})`;
          } else {
            ctx.fillStyle = n > 0.5 ? `rgba(255,255,255,${(n - 0.5) * 0.055})` : `rgba(0,0,0,${(0.5 - n) * 0.09})`;
          }
          ctx.fillRect(x, y, 4, 4);
        }
      }
      if (style === 'charcoal-weave') {
        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.lineWidth = 1;
        ctx.strokeRect(0, 0, w, h);
      }
    }, { repeat: [6, 12] });
  }

  function getChairTexture(THREE, matType, hex) {
    const key = `chair:${matType}:${hex}`;
    return makeCanvasTex(THREE, key, 256, 256, (ctx, w, h) => {
      ctx.fillStyle = hex;
      ctx.fillRect(0, 0, w, h);
      if (matType === 'mesh') {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = hex;
        ctx.globalAlpha = 0.72;
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = '#07080c';
        for (let y = 0; y < h; y += 6) {
          for (let x = 0; x < w; x += 6) {
            ctx.fillRect(x + 2, y + 2, 2.5, 2.5);
          }
        }
        ctx.globalAlpha = 1;
        return;
      }
      if (matType === 'boucle') {
        for (let i = 0; i < 1800; i++) {
          const x = noise(i * 11.3) * w, y = noise(i * 29.7) * h;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)';
          ctx.beginPath();
          ctx.arc(x, y, 1.4 + noise(i * 5) * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }
      if (matType === 'velvet') {
        const gr = ctx.createLinearGradient(0, 0, w, h);
        gr.addColorStop(0, 'rgba(255,255,255,0.06)');
        gr.addColorStop(0.5, 'rgba(0,0,0,0.09)');
        gr.addColorStop(1, 'rgba(255,255,255,0.04)');
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, w, h);
        return;
      }
      // Full-grain leather pebble micro-grain
      for (let i = 0; i < 1400; i++) {
        const x = noise(i * 17.1) * w, y = noise(i * 41.3) * h;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.09)';
        ctx.fillRect(x, y, 2, 2);
      }
    });
  }

  function getGlassSheenTexture(THREE) {
    return makeCanvasTex(THREE, 'glass:sheen', 512, 256, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const gr = ctx.createLinearGradient(0, 0, w * 0.8, h);
      gr.addColorStop(0, 'rgba(180,210,235,0)');
      gr.addColorStop(0.22, 'rgba(165,202,235,0.22)');
      gr.addColorStop(0.32, 'rgba(255,255,255,0.04)');
      gr.addColorStop(0.49, 'rgba(255,218,175,0.28)');
      gr.addColorStop(0.58, 'rgba(140,185,225,0.16)');
      gr.addColorStop(0.74, 'rgba(180,210,235,0)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, w, h);
      // Subtle top/bottom vignette reflection mimicking ceiling fixtures on glass
      const topBar = ctx.createLinearGradient(0, 0, 0, 64);
      topBar.addColorStop(0, 'rgba(255,225,180,0.22)');
      topBar.addColorStop(1, 'rgba(255,225,180,0)');
      ctx.fillStyle = topBar;
      ctx.fillRect(0, 0, w, 64);
    }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  function getCloudLayerTexture(THREE, seedOffset) {
    return makeCanvasTex(THREE, `cloud3d:v2:${seedOffset}`, 512, 256, (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      const d = img.data;
      for (let y = 0; y < h; y++) {
        const ny = y / h;
        const edgeV = Math.sin(ny * Math.PI);
        for (let x = 0; x < w; x++) {
          const nx = x / w;
          const edgeH = Math.sin(nx * Math.PI);
          const n1 = fbm(nx * 4.8 + seedOffset * 1.9, ny * 2.5 + seedOffset * 0.7, 5);
          const n2 = fbm(nx * 9.6 - seedOffset * 0.8, ny * 4.8 + seedOffset * 1.3, 4);
          const shape = n1 * 0.72 + n2 * 0.28;
          const density = clamp((shape - 0.34) * 2.85) * Math.pow(edgeV, 1.15) * Math.pow(edgeH, 0.72);
          // Silver/warm-lit top ridge vs softly shadowed underside for realistic depth
          const topLit = clamp(1 - ny * 1.15 + (n2 - 0.5) * 0.45);
          const r = 138 + topLit * 108;
          const g = 148 + topLit * 100;
          const b = 172 + topLit * 82;
          const idx = (y * w + x) * 4;
          d[idx] = Math.min(255, Math.round(r));
          d[idx + 1] = Math.min(255, Math.round(g));
          d[idx + 2] = Math.min(255, Math.round(b));
          d[idx + 3] = Math.round(density * 245);
        }
      }
      ctx.putImageData(img, 0, 0);
    }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  function getSkyscraperMaps(THREE, style, paletteIdx, baseTint) {
    const key = `tower:v2:${style}:${paletteIdx}:${baseTint}`;
    if (texCache.has(key)) return texCache.get(key);
    const palettes = {
      manhattan: ['#1c2838', '#222d3e', '#172231', '#26303d'],
      financial: ['#222a36', '#2b282e', '#202e3a', '#242d37'],
      minimal: ['#1e222a', '#252932', '#191d24', '#2a2e37']
    };
    const bodyHex = mixHex((palettes[style] || palettes.manhattan)[paletteIdx % 4], baseTint, 0.25);
    const W = 512, H = 1024;
    const albedo = document.createElement('canvas');
    albedo.width = W; albedo.height = H;
    const actx = albedo.getContext('2d');
    const emissive = document.createElement('canvas');
    emissive.width = W; emissive.height = H;
    const ectx = emissive.getContext('2d');

    // Vertical glass sky-reflection gradient (darker ground, brighter sky reflection near crown)
    const bgGrad = actx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, mixHex(bodyHex, '#637a99', 0.28));
    bgGrad.addColorStop(0.52, bodyHex);
    bgGrad.addColorStop(1, shadeHex(bodyHex, 0.58));
    actx.fillStyle = bgGrad;
    actx.fillRect(0, 0, W, H);
    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, W, H);

    // Ultra-dense real curtain-wall grid (NO giant LEGO stickers!)
    const floors = 88;
    const cols = 26;
    const fh = H / floors;
    const cw = W / cols;

    for (let f = 0; f < floors; f++) {
      const y = f * fh;
      const isMech = f > 4 && (f % 22 === 0 || f === floors - 3);
      if (isMech) {
        actx.fillStyle = 'rgba(8,11,16,0.68)';
        actx.fillRect(0, y, W, fh * 1.15);
        continue;
      }
      const floorLitChance = f > floors - 6 ? 0.34 : f < 6 ? 0.42 : (0.06 + Math.pow(noise(paletteIdx * 71 + f * 13), 1.6) * 0.26);
      const isFloorWarm = noise(paletteIdx * 19 + f * 41) > 0.38;
      const suiteLen = 3 + Math.floor(noise(f * 23 + paletteIdx * 7) * 7);
      let suiteOn = false;
      for (let c = 0; c < cols; c++) {
        if (c % suiteLen === 0) suiteOn = noise(paletteIdx * 311 + f * 29 + c * 17) < floorLitChance;
        const x = c * cw;
        const wx = x + 2.2, wy = y + 2.6, ww = cw - 4.4, wh = fh - 4.8;
        if (suiteOn && noise(paletteIdx * 97 + f * 11 + c * 5) > 0.22) {
          const bright = 0.35 + noise(f * 53 + c * 7) * 0.55;
          const col = isFloorWarm
            ? (bright > 0.78 ? '#f6dcae' : '#b8986c')
            : (bright > 0.78 ? '#cfe2f7' : '#7795b4');
          actx.fillStyle = col;
          actx.globalAlpha = 0.5 + bright * 0.42;
          actx.fillRect(wx, wy, ww, wh);
          actx.globalAlpha = 1;
          // Soft horizontal interior blind modulation
          ectx.fillStyle = col;
          ectx.globalAlpha = bright * 0.58;
          ectx.fillRect(wx, wy + wh * 0.16, ww, wh * 0.76);
          ectx.globalAlpha = 1;
        } else {
          // Sky-reflective dark tinted glass panes with slight per-pane tilt variation
          const sheen = noise(f * 13 + c * 31) * 0.1;
          actx.fillStyle = f < floors * 0.4 ? `rgba(68,94,126,${0.18 + sheen})` : `rgba(18,28,42,${0.48 + sheen})`;
          actx.fillRect(wx, wy, ww, wh);
        }
      }
      // Crisp dark concrete floor slab spandrel
      actx.fillStyle = 'rgba(6,9,14,0.55)';
      actx.fillRect(0, y + fh - 2.6, W, 2.6);
    }
    // Fine anodized vertical aluminum mullions
    actx.fillStyle = 'rgba(195,215,240,0.08)';
    for (let c = 0; c < cols; c++) actx.fillRect(c * cw, 0, 1.4, H);

    // Also generate a matching curtain-wall spandrel/mullion bump map so sunlight rakes across every floor!
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = W; bumpCanvas.height = H;
    const bctx = bumpCanvas.getContext('2d');
    bctx.fillStyle = '#383838';
    bctx.fillRect(0, 0, W, H);
    bctx.fillStyle = '#d0d0d0';
    for (let f = 0; f < floors; f++) bctx.fillRect(0, f * fh + fh - 3.2, W, 3.2);
    bctx.fillStyle = '#bcbcbc';
    for (let c = 0; c < cols; c++) bctx.fillRect(c * cw, 0, 2.2, H);

    const map = new THREE.CanvasTexture(albedo);
    const emap = new THREE.CanvasTexture(emissive);
    const bmap = new THREE.CanvasTexture(bumpCanvas);
    if (THREE.sRGBEncoding) { map.encoding = THREE.sRGBEncoding; emap.encoding = THREE.sRGBEncoding; }
    map.anisotropy = 4; emap.anisotropy = 4; bmap.anisotropy = 4;
    const out = { map, emap, bmap };
    texCache.set(key, out);
    return out;
  }

  /* =========================================================================
   * PASS 1: 4 DISTINCT EXECUTIVE 3D CHAIR BUILDERS
   * ========================================================================= */
  function buildFrameMaterial(THREE, frameStyle) {
    if (frameStyle === 'brass') return new THREE.MeshStandardMaterial({ color: 0xc29e5b, roughness: 0.28, metalness: 0.88 });
    if (frameStyle === 'bronze') return new THREE.MeshStandardMaterial({ color: 0x4b3b2e, roughness: 0.38, metalness: 0.72 });
    if (frameStyle === 'matte-black') return new THREE.MeshStandardMaterial({ color: 0x1c1e23, roughness: 0.56, metalness: 0.42 });
    return new THREE.MeshStandardMaterial({ color: 0xd4dae3, roughness: 0.19, metalness: 0.92 }); // chrome
  }

  function buildUpholsteryMaterial(THREE, matType, colorHex) {
    const map = getChairTexture(THREE, matType, colorHex);
    const params = { map, roughness: matType === 'leather' ? 0.42 : matType === 'velvet' ? 0.88 : matType === 'mesh' ? 0.65 : 0.92, metalness: matType === 'leather' ? 0.08 : 0.0 };
    if (matType === 'mesh') { params.transparent = true; params.opacity = 0.86; params.side = THREE.DoubleSide; }
    return new THREE.MeshStandardMaterial(params);
  }

  function addFiveStarBase(THREE, group, frameMat, wheelMat, baseY) {
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.8, 4.5, 16), frameMat);
    hub.position.set(0, baseY + 5, 0);
    group.add(hub);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 22, 16), frameMat);
    stem.position.set(0, baseY + 17, 0);
    group.add(stem);
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const legGroup = new THREE.Group();
      legGroup.rotation.y = ang;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(22, 2.4, 3.2), frameMat);
      arm.position.set(11, baseY + 3.4, 0);
      arm.rotation.z = -0.14;
      legGroup.add(arm);
      const socket = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 2.6, 10), frameMat);
      socket.position.set(21, baseY + 1.8, 0);
      legGroup.add(socket);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 2.8, 12), wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(21, baseY, 0);
      legGroup.add(wheel);
      group.add(legGroup);
    }
  }

  function createExecutiveChair(THREE, style, uphMat, frameMat, trimMat) {
    // Local coords: seat faces -X (toward center of table when placed on +X; rotate.y = PI for -X side)
    const g = new THREE.Group();
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.65, metalness: 0.25 });
    const baseY = -80;

    if (style === 'cantilever-modern') {
      // Sculpted mid-back shell + continuous tubular sled frame
      const seat = new THREE.Mesh(new THREE.BoxGeometry(36, 4.6, 36), uphMat);
      seat.position.set(0, -52, 0);
      g.add(seat);
      const lip = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 36, 14), uphMat);
      lip.rotation.x = Math.PI / 2;
      lip.position.set(-18, -52, 0);
      g.add(lip);
      const back = new THREE.Mesh(new THREE.BoxGeometry(4.2, 34, 34), uphMat);
      back.position.set(17, -33, 0);
      back.rotation.z = -0.14;
      g.add(back);
      const backTop = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 34, 14), uphMat);
      backTop.rotation.x = Math.PI / 2;
      backTop.position.set(19.4, -16.5, 0);
      g.add(backTop);
      // Continuous bent chrome sled tube per side
      for (const s of [-18.5, 18.5]) {
        const pts = [
          new THREE.Vector3(18, -79, s),
          new THREE.Vector3(-17, -79, s),
          new THREE.Vector3(-19, -64, s),
          new THREE.Vector3(-16, -42, s),
          new THREE.Vector3(16, -40, s),
          new THREE.Vector3(19, -36, s)
        ];
        const curve = new THREE.CatmullRomCurve3(pts);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 1.45, 10, false), frameMat);
        g.add(tube);
        // Leather arm sleeve
        const pad = new THREE.Mesh(new THREE.BoxGeometry(20, 2.2, 3.6), uphMat);
        pad.position.set(-1, -40.2, s);
        g.add(pad);
      }
      const cross = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 37, 10), frameMat);
      cross.rotation.x = Math.PI / 2;
      cross.position.set(17, -79, 0);
      g.add(cross);
      return g;
    }

    // Shared 5-star caster base for Executive Ribbed, Highback Tufted, and Ergonomic Mesh
    addFiveStarBase(THREE, g, frameMat, wheelMat, baseY);

    if (style === 'highback-tufted') {
      // Plush executive wingback with bolster headrest & closed wood/metal-capped arms
      const seat = new THREE.Mesh(new THREE.BoxGeometry(40, 7.5, 40), uphMat);
      seat.position.set(-1, -51.5, 0);
      g.add(seat);
      const seatLip = new THREE.Mesh(new THREE.CylinderGeometry(3.75, 3.75, 40, 14), uphMat);
      seatLip.rotation.x = Math.PI / 2;
      seatLip.position.set(-21, -51.5, 0);
      g.add(seatLip);
      // Tufted high backrest with 5 plush horizontal rolls + angled side wings
      for (let r = 0; r < 5; r++) {
        const y = -43 + r * 9.6;
        const zTilt = (r / 4) * 5.2;
        const roll = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 5.1, 36, 14), uphMat);
        roll.rotation.x = Math.PI / 2;
        roll.position.set(16 + zTilt, y, 0);
        roll.scale.set(0.72, 1, 1);
        g.add(roll);
      }
      const headBolster = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 33, 16), uphMat);
      headBolster.rotation.x = Math.PI / 2;
      headBolster.position.set(22, 4.5, 0);
      g.add(headBolster);
      for (const s of [-19, 19]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(9, 44, 4.2), uphMat);
        wing.position.set(14.5, -24, s);
        wing.rotation.z = -0.11;
        g.add(wing);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(28, 3.6, 4.6), trimMat);
        arm.position.set(-1, -37, s);
        g.add(arm);
        const armPost = new THREE.Mesh(new THREE.BoxGeometry(3.8, 16, 3.8), frameMat);
        armPost.position.set(-10, -45, s);
        g.add(armPost);
      }
      return g;
    }

    if (style === 'mesh-ergo') {
      // Translucent fine-weave ergonomic task chair with curved frame & headrest
      const seat = new THREE.Mesh(new THREE.BoxGeometry(38, 5.4, 38), uphMat);
      seat.position.set(-1, -52, 0);
      g.add(seat);
      const seatLip = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 38, 14), uphMat);
      seatLip.rotation.x = Math.PI / 2;
      seatLip.position.set(-20, -52, 0);
      g.add(seatLip);
      // Curved perimeter frame rails + mesh back
      const meshBack = new THREE.Mesh(new THREE.PlaneGeometry(32, 39, 1, 6), uphMat);
      meshBack.rotation.y = -Math.PI / 2;
      meshBack.position.set(18.5, -27, 0);
      meshBack.rotation.z = -0.1;
      g.add(meshBack);
      for (const s of [-16.5, 16.5]) {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 42, 10), frameMat);
        rail.position.set(18.5, -27, s);
        rail.rotation.z = -0.1;
        g.add(rail);
      }
      const topRail = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 34, 10), frameMat);
      topRail.rotation.x = Math.PI / 2;
      topRail.position.set(20.6, -6.5, 0);
      g.add(topRail);
      const lumbar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 5, 31), frameMat);
      lumbar.position.set(19.6, -34, 0);
      g.add(lumbar);
      const headPost = new THREE.Mesh(new THREE.BoxGeometry(2.2, 8, 6), frameMat);
      headPost.position.set(20.8, -2, 0);
      g.add(headPost);
      const headrest = new THREE.Mesh(new THREE.BoxGeometry(3.4, 9, 21), uphMat);
      headrest.position.set(19.6, 3.5, 0);
      headrest.rotation.z = 0.22;
      g.add(headrest);
      // Adjustable T-arms
      for (const s of [-20, 20]) {
        const stem = new THREE.Mesh(new THREE.BoxGeometry(2.8, 17, 2.8), frameMat);
        stem.position.set(2, -45, s);
        g.add(stem);
        const pad = new THREE.Mesh(new THREE.BoxGeometry(19, 2.2, 5.2), wheelMat);
        pad.position.set(-1, -36.5, s);
        g.add(pad);
      }
      return g;
    }

    // Default: 'executive-ribbed' (Eames Aluminum Group Executive Ribbed Leather)
    for (let r = 0; r < 5; r++) {
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 36, 12), uphMat);
      rib.rotation.x = Math.PI / 2;
      rib.position.set(-15 + r * 7.2, -51.5 + (r === 0 ? -0.5 : 0), 0);
      rib.scale.set(1.15, 0.72, 1);
      g.add(rib);
    }
    for (let r = 0; r < 8; r++) {
      const t = r / 7;
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 35.5, 12), uphMat);
      rib.rotation.x = Math.PI / 2;
      rib.position.set(16 + t * 5.6, -45 + t * 44, 0);
      rib.scale.set(0.75, 0.92, 1);
      g.add(rib);
    }
    // Polished aluminum side ribs + sculpted loop armrests
    for (const s of [-18.5, 18.5]) {
      const backRail = new THREE.Mesh(new THREE.BoxGeometry(2.6, 48, 2.4), frameMat);
      backRail.position.set(19, -23, s);
      backRail.rotation.z = -0.12;
      g.add(backRail);
      const seatRail = new THREE.Mesh(new THREE.BoxGeometry(36, 2.4, 2.4), frameMat);
      seatRail.position.set(-1, -53, s);
      g.add(seatRail);
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(16, -33, s),
        new THREE.Vector3(-12, -33, s),
        new THREE.Vector3(-14, -42, s),
        new THREE.Vector3(-10, -52, s)
      ]);
      const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 18, 1.35, 10, false), frameMat);
      g.add(arm);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(19, 1.8, 3.2), uphMat);
      pad.position.set(-1, -31.8, s);
      g.add(pad);
    }
    return g;
  }

  /* =========================================================================
   * PASS 1: SKY DOME, 3D CLOUDS, BOARDROOM & HIGH-DETAIL CITY
   * ========================================================================= */
  const skyPalettes = {
    twilight: { top: '#070e1d', mid: '#1a2c4a', horizon: '#5a4e63', glow: '#2b3954', fog: 0x222c42 },
    midnight: { top: '#03060c', mid: '#0b1424', horizon: '#1e2c42', glow: '#142238', fog: 0x0d1524 },
    'amber-dusk': { top: '#0c1326', mid: '#3a344c', horizon: '#b3755d', glow: '#8e5a47', fog: 0x45353a },
    storm: { top: '#0a0f18', mid: '#232c3b', horizon: '#455061', glow: '#354050', fog: 0x2a3340 }
  };

  function createSkyDome(THREE, preset) {
    const p = skyPalettes[preset] || skyPalettes.twilight;
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(p.top) },
        uMid: { value: new THREE.Color(p.mid) },
        uHorizon: { value: new THREE.Color(p.horizon) },
        uGlow: { value: new THREE.Color(p.glow) },
        uSunDir: { value: new THREE.Vector3(0.24, 0.28, -0.92).normalize() },
        uSunColor: { value: new THREE.Color('#ffd4a6') },
        uSunOn: { value: 1.0 }
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop, uMid, uHorizon, uGlow, uSunDir, uSunColor;
        uniform float uSunOn;
        varying vec3 vWorldPos;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
        void main() {
          vec3 d = normalize(vWorldPos);
          float h = clamp(d.y * 0.98 + 0.12, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.34, h));
          col = mix(col, uTop, smoothstep(0.30, 0.88, h));
          float haze = exp(-pow(abs(d.y + 0.01) * 4.8, 2.0));
          col += uGlow * haze * 0.5;
          if (uSunOn > 0.5) {
            float sd = max(dot(d, normalize(uSunDir)), 0.0);
            col += uSunColor * (pow(sd, 10.0) * 0.26 + pow(sd, 64.0) * 0.55 + pow(sd, 480.0) * 2.1);
          } else {
            vec2 sg = floor(d.xz / (max(0.25, abs(d.y))) * 140.0);
            float st = step(0.9962, hash(sg)) * smoothstep(0.18, 0.62, d.y);
            col += vec3(0.88, 0.92, 1.0) * st * 0.72;
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(2900, 32, 20), mat);
    return { dome, mat };
  }

  function build3DClouds(THREE) {
    const group = new THREE.Group();
    // Raised into upper panoramic window band so clouds are clearly visible above the skyline!
    const layersMeta = [
      { z: -1150, y: 215, x: -240, w: 2300, h: 660, seed: 1, opacity: 0.82, driftFactor: 1.0 },
      { z: -1380, y: 310, x: 260, w: 2700, h: 780, seed: 3, opacity: 0.74, driftFactor: 0.68 },
      { z: -1620, y: 175, x: 0, w: 3200, h: 860, seed: 7, opacity: 0.58, driftFactor: 0.42 },
      { z: -1860, y: 410, x: -120, w: 3400, h: 900, seed: 11, opacity: 0.52, driftFactor: 0.26 }
    ];
    const items = layersMeta.map((m, idx) => {
      const mat = new THREE.MeshBasicMaterial({
        map: getCloudLayerTexture(THREE, m.seed),
        transparent: true,
        opacity: m.opacity,
        depthWrite: false,
        fog: false, // Keep high-altitude clouds crisp and visible above atmospheric city haze!
        color: 0xd8e4f5
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(m.w, m.h), mat);
      mesh.position.set(m.x, m.y, m.z);
      group.add(mesh);
      return { mesh, mat, idx, baseY: m.y, baseX: m.x, baseOpacity: m.opacity, driftFactor: m.driftFactor };
    });
    return { group, items };
  }

  function buildPhotoSkylineBackdrop(THREE) {
    const group = new THREE.Group();
    const tex = new THREE.TextureLoader().load(photoSkyline);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.96,
      fog: true,
      depthWrite: false
    });
    // Positioned cleanly across the panoramic horizon so real photography meets 3D sky & clouds seamlessly!
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(2500, 920), mat);
    plane.position.set(0, 62, -980);
    group.add(plane);

    // Subtle aerial horizon mist band separating glass window & skyline for realistic depth
    const mistCanvas = document.createElement('canvas');
    mistCanvas.width = 64; mistCanvas.height = 128;
    const mctx = mistCanvas.getContext('2d');
    const mg = mctx.createLinearGradient(0, 0, 0, 128);
    mg.addColorStop(0, 'rgba(130,152,190,0)');
    mg.addColorStop(0.58, 'rgba(92,108,142,0.34)');
    mg.addColorStop(1, 'rgba(32,42,64,0.0)');
    mctx.fillStyle = mg; mctx.fillRect(0, 0, 64, 128);
    const mistTex = new THREE.CanvasTexture(mistCanvas);
    const mistMat = new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0.65, depthWrite: false });
    const mist = new THREE.Mesh(new THREE.PlaneGeometry(2800, 340), mistMat);
    mist.position.set(0, -10, -860);
    group.add(mist);

    return { group, mat, mistMat };
  }

  function buildCity(THREE, style, tintHex) {
    const city = new THREE.Group();
    const emissiveMats = [];
    const facadeMats = Array.from({ length: 4 }, (_, i) => {
      const { map, emap, bmap } = getSkyscraperMaps(THREE, style, i, tintHex);
      const mat = new THREE.MeshStandardMaterial({
        map,
        bumpMap: bmap,
        bumpScale: 1.6,
        emissiveMap: emap,
        emissive: 0xffdfb0,
        emissiveIntensity: 0.42,
        roughness: style === 'manhattan' ? 0.26 : 0.40,
        metalness: style === 'manhattan' ? 0.72 : 0.42
      });
      emissiveMats.push(mat);
      return mat;
    });
    const finMat = new THREE.MeshStandardMaterial({ color: 0x3b485c, roughness: 0.34, metalness: 0.78 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x222a38, roughness: 0.72, metalness: 0.36 });
    const crownMats = [];
    const beacons = [];
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x0e1522, roughness: 0.85, metalness: 0.2 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(4800, 3400), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -400, -1350);
    city.add(ground);

    // Distant horizon street-glow ribbon for natural city bounce
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x5c7292, transparent: true, opacity: 0.26, depthWrite: false });
    const glowBand = new THREE.Mesh(new THREE.PlaneGeometry(4400, 180), glowMat);
    glowBand.position.set(0, -280, -1880);
    city.add(glowBand);
    crownMats.push(glowMat);

    const addBox = (mat, w, h, d, x, y, z) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      city.add(mesh);
      return mesh;
    };

    // Architectural 3D skyscrapers with wide avenues, corner fins, setbacks, louvers, and spires!
    for (let row = 0; row < 4; row++) {
      const cols = 11;
      for (let col = -cols; col <= cols; col++) {
        const seed = row * 89 + col * 17 + 123;
        const gap = noise(seed + 11);
        if (gap < 0.22 && Math.abs(col) > 0) continue;
        const w = 48 + noise(seed + 32) * 42;
        const d = 50 + noise(seed + 86) * 44;
        const hBase = row === 0 ? 115 : row === 1 ? 155 : 215;
        const h = hBase + Math.pow(noise(seed + 5), 1.65) * (row >= 2 ? 320 : 215);
        const x = col * 136 + (row % 2) * 68 + (noise(seed + 3) - 0.5) * 28;
        const z = -760 - row * 285 - noise(seed + 19) * 110;
        const facade = facadeMats[Math.abs(seed) % facadeMats.length];

        // Podium base
        if (h > 140) {
          addBox([facade, facade, roofMat, roofMat, facade, facade], w * 1.18, 46, d * 1.14, x, -400 + 23, z);
        }
        // Main shaft
        addBox([facade, facade, roofMat, roofMat, facade, facade], w, h, d, x, -400 + h / 2, z);

        // 4 real 3D vertical corner pilasters catching sunlight & moonlight edges!
        if (row < 3 && h > 160) {
          const fw = 2.6;
          for (const sx of [-1, 1]) {
            for (const sz of [-1, 1]) {
              addBox(finMat, fw, h + 2, fw, x + sx * (w * 0.5 + 0.6), -400 + h / 2, z + sz * (d * 0.5 + 0.6));
            }
          }
        }

        // Stepped architectural setbacks, rooftop mechanical penthouse, cooling units & crown lighting
        if (h > 210) {
          const h2 = 38 + noise(seed + 7) * 60;
          addBox([facade, facade, roofMat, roofMat, facade, facade], w * 0.72, h2, d * 0.74, x, -400 + h + h2 / 2, z);
          const crownY = -400 + h + h2;
          // Parapet collar catching top directional light
          addBox(finMat, w * 0.76, 4.2, d * 0.78, x, crownY, z);
          addBox(roofMat, w * 0.44, 18, d * 0.46, x, crownY + 11, z);
          // Rooftop HVAC unit beside penthouse
          addBox(finMat, w * 0.16, 10, d * 0.18, x + w * 0.2, crownY + 7, z - d * 0.14);
          if (h > 300) {
            const cCol = noise(seed + 41) > 0.5 ? 0xd9e8ff : 0xffdfad;
            const cMat = new THREE.MeshBasicMaterial({ color: cCol, transparent: true, opacity: 0.75 });
            crownMats.push(cMat);
            addBox(cMat, w * 0.75, 2.6, d * 0.77, x, crownY - 2, z);
          }
          if (h > 340) {
            const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 2.4, 56, 8), finMat);
            spire.position.set(x, crownY + 46, z);
            city.add(spire);
            const bMat = new THREE.MeshBasicMaterial({ color: 0xff3b3b });
            const beacon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 8, 8), bMat);
            beacon.position.set(x, crownY + 74, z);
            city.add(beacon);
            beacons.push({ mat: bMat, phase: noise(seed + 99) * Math.PI * 2 });
          }
        }
      }
    }
    return { city, emissiveMats, crownMats, beacons };
  }

  function buildBoardroom(THREE, data) {
    const architecture = new THREE.Group();
    const table = new THREE.Group();
    const chairs = new THREE.Group();
    const glazing = new THREE.Group();
    const fixtureMats = [];
    const ceilingPointLights = [];

    const carpetTex = getCarpetTexture(THREE, data.carpetTexture);
    const carpetMat = new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.94, metalness: 0.0 });
    const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x1d1c20, roughness: 0.86, metalness: 0.06 });
    const wallTex = getWallTexture(THREE, data.roomWallTexture, data.roomColor);
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.62, metalness: 0.08 });
    const metalDark = new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.34, metalness: 0.76 });
    const bronzeTrim = new THREE.MeshStandardMaterial({ color: 0x8d6e47, roughness: 0.34, metalness: 0.82 });
    const tableTopMat = new THREE.MeshStandardMaterial({
      map: getWoodTexture(THREE, data.tableTexture, data.tableColor),
      bumpMap: getWoodBump(THREE, data.tableTexture),
      bumpScale: 0.45,
      roughness: 1 - clamp(data.tableGloss / 100) * 0.62, // 0.38..1.0 — avoids blinding hotspot glare!
      metalness: data.tableTexture === 'obsidian' ? 0.55 : data.tableTexture.includes('marble') ? 0.12 : 0.06
    });
    const tableTrimMat = buildFrameMaterial(THREE, data.tableTrim === 'none' ? 'matte-black' : data.tableTrim);
    const glassMat = (THREE.MeshPhysicalMaterial
      ? new THREE.MeshPhysicalMaterial({
          color: 0x6b94b8, transparent: true, opacity: 0.14, roughness: 0.08, metalness: 0.14,
          reflectivity: 0.9, clearcoat: 1.0, clearcoatRoughness: 0.06, depthWrite: false
        })
      : new THREE.MeshStandardMaterial({
          color: 0x6b94b8, transparent: true, opacity: 0.14, roughness: 0.08, metalness: 0.25, depthWrite: false
        }));
    const sheenMat = new THREE.MeshBasicMaterial({
      map: getGlassSheenTexture(THREE), transparent: true, opacity: 0.46,
      blending: THREE.AdditiveBlending, depthWrite: false
    });

    const addBox = (grp, mat, w, h, d, x, y, z) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      grp.add(mesh);
      return mesh;
    };

    // Floor & ceiling shell
    addBox(architecture, carpetMat, 470, 8, 990, 0, -84, 488);
    addBox(architecture, ceilingMat, 470, 8, 990, 0, 108, 488);
    // Left wall (executive walnut slats / plaster) + rear accent wall
    addBox(architecture, wallMat, 10, 192, 990, -220, 12, 488);
    addBox(architecture, wallMat, 10, 192, 360, 220, 12, 795);
    // Baseboards & shadow-gap brass trim
    for (const x of [-214, 214]) {
      addBox(architecture, metalDark, 5, 11, 990, x, -74, 488);
      addBox(architecture, bronzeTrim, 2.5, 1.5, 990, x * 0.992, -68, 488);
    }
    // Framed minimalist architectural art panel on left wall
    addBox(architecture, metalDark, 3.2, 78, 126, -214, 18, 490);
    const artCanvas = document.createElement('canvas');
    artCanvas.width = 256; artCanvas.height = 160;
    const artCtx = artCanvas.getContext('2d');
    const ag = artCtx.createLinearGradient(0, 0, 256, 160);
    ag.addColorStop(0, '#181a22'); ag.addColorStop(0.55, '#2b2428'); ag.addColorStop(1, '#584130');
    artCtx.fillStyle = ag; artCtx.fillRect(0, 0, 256, 160);
    artCtx.fillStyle = 'rgba(220,185,130,0.22)'; artCtx.fillRect(42, 36, 98, 88);
    artCtx.strokeStyle = 'rgba(255,245,225,0.18)'; artCtx.lineWidth = 2; artCtx.strokeRect(18, 18, 220, 124);
    const artTex = new THREE.CanvasTexture(artCanvas);
    if (THREE.sRGBEncoding) artTex.encoding = THREE.sRGBEncoding;
    addBox(architecture, new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.72 }), 1.2, 70, 118, -212.5, 18, 490);

    // Ceiling coffer baffles + recessed linear LED troffers (offset from table center!)
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xffe4bc });
    fixtureMats.push(ledMat);
    for (const z of [100, 275, 450, 625, 800, 945]) {
      addBox(architecture, metalDark, 444, 6, 18, 0, 102, z);
      for (const x of [-142, 142]) {
        // Beveled troffer bezel + recessed diffuser
        addBox(architecture, bronzeTrim, 48, 1.5, 11, x, 98.8, z);
        addBox(architecture, ledMat, 42, 0.9, 7.2, x, 98.2, z);
      }
      // Subtle perimeter aisle warm point lights (OFFSET left/right so NO harsh white stripe on table!)
      if (z === 275 || z === 625) {
        for (const side of [-142, 142]) {
          const pl = new THREE.PointLight(0xffd7a8, 0.42, 540, 1.6);
          pl.position.set(side, 88, z);
          architecture.add(pl);
          ceilingPointLights.push(pl);
        }
      }
    }

    // Side panoramic window wall mullions & glass
    for (const z of [65, 195, 325, 455, 585]) {
      addBox(architecture, metalDark, 9, 182, 7, 218, 12, z);
    }
    const sideGlass = new THREE.Mesh(new THREE.PlaneGeometry(520, 174), glassMat);
    sideGlass.rotation.y = -Math.PI / 2;
    sideGlass.position.set(217, 12, 325);
    glazing.add(sideGlass);
    const sideSheen = new THREE.Mesh(new THREE.PlaneGeometry(520, 174), sheenMat);
    sideSheen.rotation.y = -Math.PI / 2;
    sideSheen.position.set(216.2, 12, 325);
    glazing.add(sideSheen);

    // Front panoramic curtain-wall mullions + transoms + recessed seals + real reflective glass
    for (const y of [-77, 102]) addBox(architecture, metalDark, 446, 8, 16, 0, y, 3);
    addBox(architecture, bronzeTrim, 440, 1.6, 4, 0, -72.8, 10);
    for (const x of [-216, -144, -72, 72, 144, 216]) {
      addBox(architecture, metalDark, 5.5, 178, 15, x, 12, 3);
      addBox(architecture, metalDark, 2.2, 176, 17, x, 12, 4); // dark gasket reveal
    }
    // Horizontal subtle transom near top
    addBox(architecture, metalDark, 440, 3.2, 10, 0, 74, 3);

    const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(434, 176), glassMat);
    frontGlass.position.set(0, 12, 0.5);
    glazing.add(frontGlass);
    const frontSheen = new THREE.Mesh(new THREE.PlaneGeometry(434, 176), sheenMat);
    frontSheen.position.set(0, 12, 1.2);
    glazing.add(frontSheen);

    // Executive boardroom table (beveled slab + under-apron + center power grommet + dual sculpted pedestals)
    addBox(table, tableTopMat, 144, 4.6, 496, 0, -27, 550);
    addBox(table, tableTrimMat, 146, 1.6, 498, 0, -29.2, 550); // architectural bevel band
    addBox(table, metalDark, 126, 4.2, 474, 0, -32, 550);
    // Subtle center cable/power dock inlay strip
    addBox(table, metalDark, 16, 0.6, 300, 0, -24.5, 550);
    addBox(table, bronzeTrim, 18, 0.4, 304, 0, -24.6, 550);
    for (const z of [380, 720]) {
      addBox(table, metalDark, 68, 48, 22, 0, -56, z);
      addBox(table, bronzeTrim, 72, 2.4, 26, 0, -78.8, z); // weighted plinth plate
      // Subtle vertical flutes on pedestal
      for (const fx of [-22, -7, 7, 22]) addBox(table, bronzeTrim, 2.2, 46, 23.2, fx, -56, z);
    }

    // Build chairs group (supports BOTH photorealistic executive cutouts & 4 full 3D chair models!)
    const chairInstances = [];
    const cutoutTexCache = new Map();
    function getCutoutChairTex(url) {
      if (!cutoutTexCache.has(url)) {
        const t = new THREE.TextureLoader().load(url);
        if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
        t.anisotropy = 4;
        cutoutTexCache.set(url, t);
      }
      return cutoutTexCache.get(url);
    }
    const shadowMat = new THREE.MeshBasicMaterial({ color: 0x05060a, transparent: true, opacity: 0.42, depthWrite: false });
    const shadowGeo = new THREE.CircleGeometry(24, 18);

    function createCutoutChair(style, colorHex, side) {
      const g = new THREE.Group();
      const useTufted = style === 'highback-tufted';
      const tex = getCutoutChairTex(useTufted ? chairCutoutTufted : chairCutoutRibbed);
      const planeW = useTufted ? 52 : 44;
      const planeH = useTufted ? 82 : 84;
      // Slight gentle tinting only if user shifts away from default black leather
      const defaultTint = (colorHex && colorHex.toLowerCase() !== '#1f1b19' && !useTufted) ? new THREE.Color(colorHex).lerp(new THREE.Color(0xffffff), 0.55) : new THREE.Color(0xffffff);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        color: defaultTint,
        transparent: true,
        alphaTest: 0.08,
        side: THREE.DoubleSide
      });
      const card = new THREE.Mesh(new THREE.PlaneGeometry(planeW, planeH), mat);
      // Center Y so casters sit firmly on carpet (y = -80)
      card.position.set(0, -80 + planeH / 2, 0);
      // Angle chairs subtly inward toward table & toward viewer camera for crisp photorealistic parallax!
      card.rotation.y = side === -1 ? Math.PI * 0.16 : -Math.PI * 0.16;
      if (side === 1) card.scale.x = -1; // mirror right-side cutouts symmetrically
      g.add(card);

      // Soft floor contact shadow grounded under casters
      const sh = new THREE.Mesh(shadowGeo, shadowMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.set(0, -79.2, 0);
      g.add(sh);
      return g;
    }

    function rebuildChairs(d) {
      while (chairs.children.length) chairs.remove(chairs.children[0]);
      chairInstances.length = 0;
      const useCutout = (d.chairRenderMode || 'cutout') === 'cutout';
      const uphMat = useCutout ? null : buildUpholsteryMaterial(THREE, d.chairMaterial, d.chairColor);
      const frameMat = useCutout ? null : buildFrameMaterial(THREE, d.chairFrame);
      const trimMat = (!useCutout && d.chairStyle === 'highback-tufted')
        ? new THREE.MeshStandardMaterial({ color: 0x3b261a, roughness: 0.36, metalness: 0.1 })
        : uphMat;
      const zPositions = [330, 412, 494, 576, 658, 740];
      let idx = 0;
      for (const side of [-1, 1]) {
        for (const z of zPositions) {
          const c = useCutout
            ? createCutoutChair(d.chairStyle, d.chairColor, side)
            : createExecutiveChair(THREE, d.chairStyle, uphMat, frameMat, trimMat);
          const jitterX = (noise(idx * 17) - 0.5) * 6;
          const baseYaw = useCutout
            ? (noise(idx * 29) - 0.5) * 0.05
            : (side === -1 ? Math.PI : 0) + (noise(idx * 29) - 0.5) * 0.085;
          c.position.set(side * 98 + jitterX, 0, z);
          c.rotation.y = baseYaw;
          chairs.add(c);
          chairInstances.push({ group: c, baseYaw, phase: noise(idx * 43) * Math.PI * 2 });
          idx++;
        }
      }
    }
    rebuildChairs(data);

    return {
      architecture, table, chairs, glazing,
      glassMat, sheenMat, wallMat, tableTopMat, tableTrimMat, carpetMat,
      fixtureMats, ceilingPointLights, chairInstances, rebuildChairs,
      applied: {
        chairSig: `${data.chairRenderMode}|${data.chairStyle}|${data.chairMaterial}|${data.chairColor}|${data.chairFrame}`,
        tableSig: `${data.tableTexture}|${data.tableColor}|${data.tableTrim}`,
        roomSig: `${data.roomWallTexture}|${data.roomColor}|${data.carpetTexture}`
      }
    };
  }

  let windowRenderer;

  function createWindowRenderer(data) {
    const THREE = window.THREE;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x000000, 0);
    if (THREE.ACESFilmicToneMapping) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
    }
    if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

    const scene = new THREE.Scene();
    const skyPreset = skyPalettes[data.skyPreset] || skyPalettes.twilight;
    scene.fog = new THREE.FogExp2(skyPreset.fog, 0.00055 * (data.fogDensity / 40));

    const focalLength = width;
    const camera = new THREE.PerspectiveCamera(
      THREE.MathUtils.radToDeg(2 * Math.atan(height / (2 * focalLength))),
      width / height, 0.5, 4200
    );

    const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x393b40, roughness: 0.45, metalness: 0.42, transparent: true });
    const sealMaterial = new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: 0.92, transparent: true });
    const windowFrame = new THREE.Group();
    scene.add(windowFrame);
    const point = ([x, y]) => new THREE.Vector2(x - width / 2, height / 2 - y);
    for (const pane of panes) {
      for (let i = 0; i < pane.length; i++) {
        const a = point(pane[i]), b = point(pane[(i + 1) % pane.length]);
        const center = a.clone().add(b).multiplyScalar(0.5);
        const angle = Math.atan2(b.y - a.y, b.x - a.x);
        const normal = new THREE.Vector2(-Math.sin(angle), Math.cos(angle));
        const length = a.distanceTo(b);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(length + 2, 3.5, 14), frameMaterial);
        frame.position.set(center.x + normal.x * 2.4, center.y + normal.y * 2.4, 5);
        frame.rotation.z = angle;
        windowFrame.add(frame);
        const seal = new THREE.Mesh(new THREE.BoxGeometry(length, 1.2, 2.5), sealMaterial);
        seal.position.set(center.x, center.y, 1.5);
        seal.rotation.z = angle;
        windowFrame.add(seal);
      }
    }

    const hemi = new THREE.HemisphereLight(0xaec8e8, 0x564336, 0.9);
    scene.add(hemi);
    const rimLight = new THREE.DirectionalLight(0x9dc2f0, 0.95);
    rimLight.position.set(160, 220, -480); // Cool skyline/moonlight streaming through window!
    scene.add(rimLight);
    const keyLight = new THREE.DirectionalLight(0xffdfb3, 0.52);
    keyLight.position.set(-220, 280, 290); // Soft warm architectural fill
    scene.add(keyLight);

    const sky = createSkyDome(THREE, data.skyPreset);
    scene.add(sky.dome);
    const clouds3d = build3DClouds(THREE);
    scene.add(clouds3d.group);
    const photoBackdrop = buildPhotoSkylineBackdrop(THREE);
    scene.add(photoBackdrop.group);

    return {
      renderer, scene, camera, focalLength, frameMaterial, sealMaterial, windowFrame,
      hemi, rimLight, keyLight, sky, clouds3d, photoBackdrop,
      appliedCitySig: '',
      appliedSkyPreset: data.skyPreset
    };
  }

  function cameraState(progress, data) {
    const crossing = data.travelTime / 100;
    const travel = progress < crossing
      ? Math.pow(progress / crossing, data.acceleration / 100)
      : 1 + 0.24 * (1 - Math.exp(-(progress - crossing) * data.acceleration / (100 * crossing * 0.24)));
    const aim = smooth(progress / (crossing * 0.8));
    const approach = Math.sin(Math.PI * clamp(travel));
    const exterior = smooth((travel - 1) / 0.14);
    const lateral = data.cameraMotion === 'left' ? -1 : data.cameraMotion === 'right' ? 1 : 0;
    const lift = data.cameraMotion === 'rise' ? 1 : 0;
    const orbit = data.cameraMotion === 'orbit-pull' ? Math.sin(progress * Math.PI) * 52 : 0;
    const pushSlow = data.cameraMotion === 'push-slow' ? progress * 0.65 : travel;
    return {
      travel: data.cameraMotion === 'push-slow' ? pushSlow : travel,
      x: 480 + (data.aimX - 2) * aim + lateral * (65 * approach + 68 * exterior) + orbit,
      y: 268 + (data.aimY - 41) * aim - lift * (31 * approach + 47 * exterior)
    };
  }

  function drawWindowMesh(ctx, frame, data, time) {
    if (windowRenderer === undefined) {
      try { windowRenderer = window.THREE ? createWindowRenderer(data) : null; }
      catch { windowRenderer = null; }
    }
    if (!windowRenderer) return false;
    const THREE = window.THREE;
    const wr = windowRenderer;
    const { renderer, scene, camera, focalLength, frameMaterial, sealMaterial, hemi, rimLight, keyLight, sky, clouds3d } = wr;
    if (renderer.getContext().isContextLost()) return false;

    const pro = data.sceneStyle === 'pro-3d';
    const fullRoom = data.sceneStyle === 'room-3d' || pro;

    // Update sky dome, real sun disc, and fog
    const sp = skyPalettes[data.skyPreset] || skyPalettes.twilight;
    if (wr.appliedSkyPreset !== data.skyPreset) {
      sky.mat.uniforms.uTop.value.set(sp.top);
      sky.mat.uniforms.uMid.value.set(sp.mid);
      sky.mat.uniforms.uHorizon.value.set(sp.horizon);
      sky.mat.uniforms.uGlow.value.set(sp.glow);
      scene.fog.color.setHex(sp.fog);
      wr.appliedSkyPreset = data.skyPreset;
    }
    const sunOn = data.sunOn !== false;
    const sunElevRad = ((Number(data.sunElevation ?? 16)) * Math.PI) / 180;
    const sunDir = new THREE.Vector3(0.24, Math.sin(sunElevRad), -Math.cos(sunElevRad)).normalize();
    sky.mat.uniforms.uSunDir.value.copy(sunDir);
    sky.mat.uniforms.uSunColor.value.set(data.sunColor || '#ffd4a6');
    sky.mat.uniforms.uSunOn.value = sunOn ? 1.0 : 0.0;
    sky.dome.visible = pro;
    scene.fog.density = pro ? (0.00028 + clamp(data.fogDensity / 100) * 0.00105) : 0;

    // Update 3D clouds (visible above skyline with explicit density + speed + turbulence!)
    const cloudDens = clamp((data.cloudDensity ?? 78) / 100);
    clouds3d.group.visible = pro && visible(data, 'cloudsUrl') && data.cloudStyle !== 'clear' && data.cloudOpacity > 0 && cloudDens > 0.01;
    if (clouds3d.group.visible) {
      const spMul = ({ drift: 1, billow: 1.4, turbulent: 2.0, timelapse: 3.6 })[data.cloudMotion] || 1;
      const drift = time * (data.cloudSpeed / 100) * spMul;
      const col = new THREE.Color(data.cloudColor || '#d0ddef');
      if (sunOn) col.lerp(new THREE.Color(data.sunColor || '#ffd4a6'), 0.16);
      const activeLayers = Math.max(1, Math.ceil(cloudDens * clouds3d.items.length));
      for (const cl of clouds3d.items) {
        const layerVis = cl.idx < activeLayers;
        cl.mesh.visible = layerVis;
        if (!layerVis) continue;
        cl.mesh.position.x = cl.baseX + Math.sin(drift * 0.18 * cl.driftFactor + cl.driftFactor * 2.1) * 380;
        cl.mesh.position.y = cl.baseY + data.cloudHeight * 2.1 + Math.cos(drift * 0.11 + cl.idx) * 20 * (data.cloudTurbulence / 100);
        const s = Math.max(0.55, (data.cloudScale / 100) * (0.85 + cloudDens * 0.35));
        cl.mesh.scale.set(s, s, 1);
        cl.mat.opacity = clamp(cl.baseOpacity * clamp(data.cloudOpacity / 100) * (0.55 + cloudDens * 0.65));
        cl.mat.color.copy(col);
      }
    }

    // Update global 3D lighting unconditionally so real 3D skyscrapers react sharply to Sun/Key/Ambient!
    const ceilOnGlobal = data.ceilingLightsOn !== false;
    const ceilPowerGlobal = ceilOnGlobal ? clamp(data.lightIntensity / 100) * 1.4 : 0;
    const lightHexGlobal = data.lightColor || mixHex('#dce8ff', '#ffcb8c', clamp(data.lightWarmth / 100));
    const warmColorGlobal = new THREE.Color(lightHexGlobal);
    // Cross-angle sun/moon key light so left vs right skyscraper faces have strong 3D form!
    const sunCrossDir = new THREE.Vector3(0.68, Math.sin(sunElevRad) * 0.9 + 0.22, 0.52).normalize();
    rimLight.color.copy(sunOn ? new THREE.Color(data.sunColor || '#ffd4a6') : new THREE.Color(0x6d93cc));
    rimLight.intensity = sunOn ? (0.85 + clamp(data.rimLight / 100) * 1.9) : (0.18 + clamp(data.rimLight / 100) * 0.52);
    rimLight.position.set(sunCrossDir.x * 1200, sunCrossDir.y * 1200, sunCrossDir.z * 1200);
    keyLight.color.copy(warmColorGlobal);
    keyLight.intensity = ceilOnGlobal ? ceilPowerGlobal * 0.85 : 0.08;
    hemi.intensity = 0.24 + clamp(data.ambientLevel / 100) * 1.15;

    // Skyline rendering mode: default 'city-3d' (TRUE 3D skyscrapers!), 'hybrid-3d', or optional 'photo'
    const skyMode = data.skylineMode || 'city-3d';
    const showSkyline = pro && visible(data, 'skylineUrl');
    if (wr.photoBackdrop) {
      const usePhoto = showSkyline && (skyMode === 'photo' || skyMode === 'hybrid-3d');
      wr.photoBackdrop.group.visible = usePhoto;
      if (usePhoto) {
        const tintCol = new THREE.Color(data.cityLightsOn ? '#ffffff' : '#6c7c94');
        if (data.cityLightsOn && data.cityLightColor) tintCol.lerp(new THREE.Color(data.cityLightColor), 0.12);
        wr.photoBackdrop.mat.color.copy(tintCol);
        wr.photoBackdrop.mat.opacity = clamp(0.75 + clamp(data.cityGlow / 150) * 0.25);
        wr.photoBackdrop.mistMat.opacity = clamp(data.fogDensity / 100) * 0.85;
        // Subtle parallax shift matching camera progress!
        wr.photoBackdrop.group.position.z = -frame.travel * 140;
      }
    }

    // Build / refresh upgraded procedural 3D city only when selected ('city-3d' or 'hybrid-3d')
    const want3DCity = showSkyline && (skyMode === 'city-3d' || skyMode === 'hybrid-3d');
    const citySig = `${data.cityStyle}|${data.cityColor}`;
    if (want3DCity && (!wr.cityObj || wr.appliedCitySig !== citySig)) {
      if (wr.cityObj) scene.remove(wr.cityObj.city);
      wr.cityObj = buildCity(THREE, data.cityStyle, data.cityColor);
      scene.add(wr.cityObj.city);
      wr.appliedCitySig = citySig;
    }
    if (wr.cityObj) {
      wr.cityObj.city.visible = want3DCity;
      const cityGlowVal = data.cityLightsOn ? clamp(data.cityGlow / 100) * 0.82 : 0;
      const cLightCol = new THREE.Color(data.cityLightColor || '#ffdfb0');
      for (const m of wr.cityObj.emissiveMats) {
        m.emissiveIntensity = cityGlowVal;
        m.emissive.copy(cLightCol);
      }
      for (const cm of wr.cityObj.crownMats) cm.opacity = data.cityLightsOn ? Math.min(0.72, cityGlowVal * 0.72) : 0.04;
      for (const b of wr.cityObj.beacons) {
        const blink = data.cityLightsOn ? (Math.sin(time * 2.6 + b.phase) > 0.35 ? 1 : 0.18) : 0;
        b.mat.color.setHex(blink > 0.5 ? 0xff4242 : 0x3b1212);
      }
    }

    // Build / refresh 3D executive boardroom
    wr.windowFrame.visible = !fullRoom;
    if (fullRoom && !wr.room) {
      wr.room = buildBoardroom(THREE, data);
      const { architecture, table, chairs, glazing } = wr.room;
      scene.add(architecture, table, chairs, glazing);
    }
    if (wr.room) {
      const r = wr.room;
      const chairSig = `${data.chairRenderMode}|${data.chairStyle}|${data.chairMaterial}|${data.chairColor}|${data.chairFrame}`;
      if (r.applied.chairSig !== chairSig) {
        r.rebuildChairs(data);
        r.applied.chairSig = chairSig;
      }
      const tableSig = `${data.tableTexture}|${data.tableColor}|${data.tableTrim}`;
      if (r.applied.tableSig !== tableSig) {
        r.tableTopMat.map = getWoodTexture(THREE, data.tableTexture, data.tableColor);
        r.tableTopMat.bumpMap = getWoodBump(THREE, data.tableTexture);
        r.tableTopMat.metalness = data.tableTexture === 'obsidian' ? 0.55 : data.tableTexture.includes('marble') ? 0.12 : 0.06;
        r.tableTopMat.needsUpdate = true;
        const trimM = buildFrameMaterial(THREE, data.tableTrim === 'none' ? 'matte-black' : data.tableTrim);
        r.tableTrimMat.color.copy(trimM.color);
        r.tableTrimMat.roughness = trimM.roughness;
        r.tableTrimMat.metalness = trimM.metalness;
        r.applied.tableSig = tableSig;
      }
      r.tableTopMat.roughness = 1 - clamp(data.tableGloss / 100) * 0.62;

      const roomSig = `${data.roomWallTexture}|${data.roomColor}|${data.carpetTexture}`;
      if (r.applied.roomSig !== roomSig) {
        r.wallMat.map = getWallTexture(THREE, data.roomWallTexture, data.roomColor);
        r.wallMat.needsUpdate = true;
        r.carpetMat.map = getCarpetTexture(THREE, data.carpetTexture);
        r.carpetMat.needsUpdate = true;
        r.applied.roomSig = roomSig;
      }

      // Chair subtle ambient swivel motion
      const swAmp = (data.chairSwivel / 100) * 0.16;
      for (const ci of r.chairInstances) {
        ci.group.rotation.y = ci.baseYaw + Math.sin(time * 0.75 + ci.phase) * swAmp;
      }

      // Update interior ceiling fixture lights only (global sun/key/hemi already cross-light the 3D city & room!)
      const ceilOn = data.ceilingLightsOn !== false;
      const ceilPower = ceilOn ? clamp(data.lightIntensity / 100) * 1.25 : 0;
      const lightHex = data.lightColor || mixHex('#dce8ff', '#ffcb8c', clamp(data.lightWarmth / 100));
      const warmColor = new THREE.Color(lightHex);
      for (const pl of r.ceilingPointLights) { pl.intensity = ceilPower * 0.65; pl.color.copy(warmColor); }
      for (const fm of r.fixtureMats) {
        fm.color.copy(ceilOn ? warmColor : new THREE.Color(0x28292e));
      }

      // Glass transparency, frost & reflection sheen (fades seamlessly on crossing!)
      const passFade = 1 - smooth((frame.travel - 0.90) / 0.055);
      r.glassMat.opacity = passFade * (0.08 + clamp(data.glassTint / 100) * 0.34 + clamp(data.glassFrost / 100) * 0.32);
      r.glassMat.roughness = 0.06 + clamp(data.glassFrost / 100) * 0.52;
      r.sheenMat.opacity = passFade * clamp(data.reflections / 100) * (ceilOn ? 0.68 : 0.32);

      const showRoom = fullRoom && frame.travel < 0.998;
      r.architecture.visible = showRoom && visible(data, 'roomUrl');
      r.table.visible = showRoom && visible(data, 'tableUrl');
      r.chairs.visible = showRoom && visible(data, 'chairsUrl');
      r.glazing.visible = showRoom && visible(data, 'glassUrl');
    }

    const op = 1 - smooth((frame.travel - 0.91) / 0.045);
    frameMaterial.opacity = op;
    sealMaterial.opacity = op;
    camera.position.set(frame.x - width / 2, height / 2 - frame.y, focalLength * (1 - frame.travel));
    if (data.cameraMotion === 'orbit-pull') {
      camera.lookAt(0, -10, 0);
    } else {
      // Frame the upper half on sky, sun & drifting clouds while foreground table & chair cutouts ground the shot
      camera.lookAt(camera.position.x * 0.12, camera.position.y * 0.08 + 26, -680);
    }
    renderer.render(scene, camera);
    ctx.drawImage(renderer.domElement, 0, 0);
    return true;
  }

  /* =========================================================================
   * 2D FALLBACK & RAIN OVERLAY
   * ========================================================================= */
  function drawRainOverlay(ctx, data, time, frame) {
    const rain = clamp(data.rain / 100);
    const strength = 1 - smooth((frame.travel - 0.91) / 0.045);
    if (rain <= 0 || strength <= 0 || !visible(data, 'glassUrl')) return;
    ctx.save();
    if (data.sceneStyle !== 'pro-3d' && data.sceneStyle !== 'room-3d') ctx.clip(windowMask);
    ctx.globalAlpha *= strength;
    if (data.wetTexture > 0) {
      ctx.save();
      ctx.globalAlpha *= rain * clamp(data.wetTexture / 100) * 0.9;
      ctx.globalCompositeOperation = 'screen';
      cover(ctx, wetPlate, 0, 0, width, height);
      ctx.restore();
    }
    const count = Math.round(drops.length * rain);
    for (let i = 0; i < count; i++) {
      const drop = drops[i];
      const clock = time * drop.speed * data.rainSpeed / 100;
      const y = 65 + ((drop.phase + clock + 0.018 * Math.sin(clock * 28 + i)) % 1) * 325;
      const x = drop.x + Math.sin(y * 0.055 + i) * 1.6;
      const length = drop.length * data.rainLength / 100;
      const radius = drop.radius * 0.76;
      ctx.strokeStyle = 'rgba(210,232,248,0.42)';
      ctx.lineWidth = radius * 0.9;
      ctx.beginPath();
      ctx.moveTo(x, y - length);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.fillStyle = 'rgba(235,246,255,0.72)';
      ctx.beginPath();
      ctx.ellipse(x, y, radius, radius * 1.25, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function glass2d(ctx, data, time, frame) {
    const strength = 1 - smooth((frame.travel - 0.91) / 0.045);
    if (!strength || !visible(data, 'glassUrl')) return;
    ctx.save();
    ctx.clip(windowMask);
    ctx.globalAlpha *= strength;
    if (data.glassUrl) cover(ctx, data.glassUrl, 0, 0, width, height);
    const tint = clamp(data.glassTint / 100);
    const reflection = clamp(data.reflections / 100) * (0.35 + 0.65 * (1 - smooth(frame.travel)));
    ctx.fillStyle = `rgba(38,63,87,${tint * 0.3})`;
    ctx.fillRect(270, 70, 670, 320);
    const sheen = ctx.createLinearGradient(320, 110, 610, 366);
    sheen.addColorStop(0, 'transparent');
    sheen.addColorStop(0.27, `rgba(145,177,202,${reflection * 0.25})`);
    sheen.addColorStop(0.51, `rgba(238,207,164,${reflection * 0.34})`);
    sheen.addColorStop(0.74, 'transparent');
    ctx.fillStyle = sheen;
    ctx.fillRect(270, 70, 670, 320);
    ctx.restore();
    drawRainOverlay(ctx, data, time, frame);
  }

  function interior2d(ctx, data, time, frame) {
    if (data.sceneStyle === 'room-3d') {
      if (frame.travel >= 0.998) return;
      if (drawWindowMesh(ctx, frame, data, time)) { drawRainOverlay(ctx, data, time, frame); return; }
    }
    if (frame.travel < 0.955 && (visible(data, 'roomUrl') || visible(data, 'glassUrl'))) {
      ctx.save();
      project(ctx, 1, frame.travel, frame.x, frame.y);
      glass2d(ctx, data, time, frame);
      if (visible(data, 'roomUrl')) cover(ctx, data.roomUrl, 0, 0, width, height);
      ctx.restore();
      if (data.sceneStyle === '3d' && visible(data, 'roomUrl')) drawWindowMesh(ctx, frame, data, time);
    }
    for (const [key, depth] of [['tableUrl', 0.77], ['chairsUrl', 0.69]]) {
      if (!visible(data, key) || frame.travel >= depth - 0.024) continue;
      ctx.save();
      project(ctx, depth, frame.travel, frame.x, frame.y);
      cover(ctx, data[key], 0, 0, width, height);
      ctx.restore();
    }
  }

  const cloudTintCanvas = document.createElement('canvas');
  cloudTintCanvas.width = 480; cloudTintCanvas.height = 268;
  const cloudTintContext = cloudTintCanvas.getContext('2d');

  function cloudFrame2d(data, time) {
    if (!visible(data, 'cloudsUrl') || !data.cloudOpacity || data.cloudStyle === 'clear') return null;
    const ctx = cloudTintContext;
    const speed = ({ drift: 1, billow: 0.85, turbulent: 1.45, timelapse: 2.8 })[data.cloudMotion] || 1;
    const drift = time * data.cloudSpeed / 100 * speed;
    const scale = data.cloudScale / 100;
    ctx.clearRect(0, 0, 480, 268);
    ctx.save();
    ctx.translate(240 + Math.sin(drift * 0.5) * 37, 134 + Math.sin(drift * 1.1) * (data.cloudTurbulence / 100) * 7);
    ctx.scale(scale, scale);
    ctx.globalAlpha = data.cloudOpacity / 100;
    const src = (data.cloudStyle === 'original' || data.cloudStyle === 'twilight-cirrus') ? data.cloudsUrl : cloudAsset(data.cloudStyle);
    cover(ctx, src, -330, -162, 660, 324);
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = data.cloudColor;
    ctx.fillRect(0, 0, 480, 268);
    ctx.restore();
    return cloudTintCanvas;
  }

  function drawScene(ctx, data, time, progress, clouds) {
    const frame = cameraState(progress, data);
    if (data.sceneStyle === 'pro-3d' && drawWindowMesh(ctx, frame, data, time)) {
      drawRainOverlay(ctx, data, time, frame);
      return;
    }
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#111b32');
    sky.addColorStop(0.48, '#41516f');
    sky.addColorStop(0.76, '#a28581');
    sky.addColorStop(1, '#282c40');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    if (clouds) ctx.drawImage(clouds, 0, data.cloudHeight, width, height);
    const cityScale = 1.3 + frame.travel * 0.15 * data.cityZoom / 100;
    const cityAnchor = 0.98 - 0.32 * smooth(frame.travel);
    if (visible(data, 'skylineUrl')) {
      const hr = (width * cityScale - width) / 2;
      const hs = Math.max(-hr, Math.min(hr, (480 - frame.x) * 0.7));
      const vr = height * cityScale - height;
      const vs = data.cameraMotion === 'rise' ? Math.min(vr * cityAnchor, (268 - frame.y) * 0.38) : 0;
      cover(ctx, skylineSource(data), -hr + hs, -vr * cityAnchor + vs, width * cityScale, height * cityScale);
    }
    interior2d(ctx, data, time, frame);
  }

  const exposureCanvas = document.createElement('canvas');
  exposureCanvas.width = width; exposureCanvas.height = height;
  const exposureContext = exposureCanvas.getContext('2d');

  function draw(ctx, outputWidth, outputHeight, config, time, duration = 4) {
    const data = { ...defaults, ...config };
    const speedMul = Math.max(0.2, (Number(data.cameraSpeed) || 100) / 100);
    const fraction = clamp((time * speedMul) / Math.max(0.1, duration));
    const progress = data.direction === 'in' ? 1 - fraction : fraction;
    const crossing = Math.exp(-Math.pow((progress - (data.travelTime / 100 - 0.07)) / 0.07, 2));
    const shutter = crossing * clamp(data.motionBlur / 100);
    const canvasScale = Math.max(outputWidth / width, outputHeight / height);
    const clouds = data.sceneStyle === 'pro-3d' ? null : (visible(data, 'skylineUrl') && skylineSource(data) === photoSkyline ? null : cloudFrame2d(data, time));
    ctx.save();
    ctx.translate((outputWidth - width * canvasScale) / 2, (outputHeight - height * canvasScale) / 2);
    ctx.scale(canvasScale, canvasScale);
    drawScene(ctx, data, time, progress, clouds);
    if (shutter > 0.18 && data.sceneStyle !== 'pro-3d') {
      drawScene(exposureContext, { ...data, rain: 0, reflections: 0 }, time, clamp(progress - 0.012 * shutter), clouds);
      ctx.globalAlpha *= shutter * 0.44;
      ctx.drawImage(exposureCanvas, 0, 0);
    }
    ctx.restore();
    // Cinema vignette darkness overlay (controllable in sidebar for both 3D & 2D!)
    const vig = clamp((data.vignetteDarkness ?? 38) / 100);
    if (vig > 0.01) {
      ctx.save();
      const cx = outputWidth / 2, cy = outputHeight / 2;
      const rOuter = Math.hypot(cx, cy);
      const vg = ctx.createRadialGradient(cx, cy, rOuter * (0.62 - vig * 0.28), cx, cy, rOuter);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, `rgba(4,6,12,${(vig * 0.88).toFixed(3)})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, outputWidth, outputHeight);
      ctx.restore();
    }
  }

  function step(host, time, data, duration = 4) {
    const state = stages.get(host);
    if (!state) return;
    state.time = time;
    state.data = { ...defaults, ...data };
    state.duration = duration;
    const w = Math.max(1, Math.round(host.clientWidth || width));
    const h = Math.max(1, Math.round(host.clientHeight || height));
    if (state.canvas.width !== w) state.canvas.width = w;
    if (state.canvas.height !== h) state.canvas.height = h;
    const urls = layers.map(([key]) => state.data[key]).filter(Boolean);
    urls.push(skylineSource(state.data));
    if (state.data.sceneStyle === '3d') urls.push(ceilingLights);
    if (!state.data.glassUrl) urls.push(wetPlate);
    for (const url of urls) {
      const media = image(url);
      if (!media.complete && !state.pending.has(media)) {
        state.pending.add(media);
        media.addEventListener('load', () => {
          if (state.canvas.isConnected) step(host, state.time, state.data, state.duration);
        }, { once: true });
      }
    }
    draw(state.canvas.getContext('2d'), w, h, state.data, time, duration);
  }

  function mount(host, data, duration) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-label', 'Window Flythrough preview');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    host.replaceChildren(canvas);
    const state = { canvas, pending: new WeakSet() };
    stages.set(host, state);
    step(host, 0, data, duration);
  }

  function refresh(host, data) {
    const state = stages.get(host);
    if (state) step(host, state.time, data, state.duration);
    for (const container of document.querySelectorAll('[data-wf-inspector]')) inspectorUpdates.get(container)?.();
  }

  const currentConfig = () => ({ ...defaults, ...(window.tplGetContextualData?.(id) || {}) });
  const update = patch => window.tplSetContextualData?.(id, patch);

  function toggleLayer(key) {
    const hidden = new Set(currentConfig().hiddenLayers);
    if (hidden.has(key)) hidden.delete(key); else hidden.add(key);
    update({ hiddenLayers: [...hidden] });
  }
  function resetLayer(key) {
    const d = currentConfig();
    update({ [key]: defaults[key], hiddenLayers: d.hiddenLayers.filter(l => l !== key) });
  }

  function bindUpload(input, status, layerKey, onUploaded) {
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) return;
      input.value = '';
      try {
        const bitmap = await createImageBitmap(file);
        const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
        const plate = document.createElement('canvas');
        plate.width = Math.max(1, Math.round(bitmap.width * scale));
        plate.height = Math.max(1, Math.round(bitmap.height * scale));
        plate.getContext('2d').drawImage(bitmap, 0, 0, plate.width, plate.height);
        bitmap.close();
        const d = currentConfig();
        update({ [layerKey()]: plate.toDataURL('image/webp', 0.86), hiddenLayers: d.hiddenLayers.filter(l => l !== layerKey()) });
        if (status) status.textContent = '';
        onUploaded?.();
      } catch {
        if (status) status.textContent = 'Could not open image.';
      }
    });
  }

  /* =========================================================================
   * PASS 2: EXECUTIVE SIDEBAR INSPECTOR (reuses RgInspectorUI, 60–30–10!)
   * Matches the Deal Term Sheet layer picker + live motion preview card!
   * ========================================================================= */
  function inspector(container, rawData, panes) {
    const UI = window.RgInspectorUI;
    const data = { ...defaults, ...rawData };
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    const sliderRow = (key, label, min, max, unit = '%') => `
      <label class="wf-slider"><span>${esc(label)}<output data-wf-val="${key}" data-unit="${unit}">${esc(data[key])}${unit}</output></span>
      <input data-wf-field="${key}" type="range" min="${min}" max="${max}" value="${esc(data[key])}"></label>`;

    const toggleRow = (key, label) => `
      <label class="wf-toggle"><span>${esc(label)}</span>
      <input data-wf-field="${key}" type="checkbox" ${data[key] ? 'checked' : ''}></label>`;

    const swatchRow = (key, label, list) => `
      <div class="wf-color-block">
        <span class="wf-field-lbl">${esc(label)}</span>
        <div class="wf-swatch-row">
          ${list.map(hex => `<button type="button" class="wf-swatch${String(data[key]).toLowerCase() === hex.toLowerCase() ? ' is-active' : ''}" data-wf-swatch="${key}" data-hex="${hex}" style="background:${hex}" aria-label="${hex}"></button>`).join('')}
          <input type="color" class="wf-color-native" data-wf-field="${key}" value="${esc(data[key])}" aria-label="${esc(label)} custom color">
        </div>
      </div>`;

    const selRow = (key, label, opts) => {
      if (UI?.sel) return UI.sel(`wf-sel-${key}`, label, opts, data[key]);
      return `<label class="wf-select">${esc(label)}<select id="wf-sel-${key}" data-wf-field="${key}">${opts.map(([v, t]) => `<option value="${v}" ${String(v) === String(data[key]) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
    };

    const layerDropdownHtml = () => {
      const items = layerDefs.map(l => ({
        value: l.id,
        label: l.label,
        thumb: l.imageable && data[l.key] ? data[l.key] : ''
      }));
      if (UI?.richDropdown) {
        return UI.richDropdown({
          wrapId: 'wf-layer-dd-w', btnId: 'wf-layer-dd-b', menuId: 'wf-layer-dd-m',
          label: 'Scene asset', value: data.selectedLayer,
          sublabel: layerDefs.find(l => l.id === data.selectedLayer)?.sub || '',
          items
        });
      }
      return selRow('selectedLayer', 'Scene asset', layerDefs.map(l => [l.id, l.label]));
    };

    const renderPerAssetBody = (live) => {
      const sel = live.selectedLayer || 'chairs';
      if (sel === 'chairs') {
        return `
          ${selRow('chairRenderMode', 'Chair mode', chairRenderModes)}
          <div class="wf-field-lbl">Chair type</div>
          <div class="wf-chair-grid" role="group" aria-label="Chair style">
            ${chairStyles.map(([val, title, svg]) => `
              <button type="button" class="wf-chair-card${live.chairStyle === val ? ' is-active' : ''}" data-wf-chair-style="${val}" aria-pressed="${live.chairStyle === val}">
                <span class="wf-chair-svg">${svg}</span>
                <span>${esc(title)}</span>
              </button>`).join('')}
          </div>
          ${live.chairRenderMode === '3d' ? selRow('chairMaterial', 'Upholstery material', chairMaterials) : ''}
          ${swatchRow('chairColor', 'Upholstery tint', colorSwatches.chair)}
          ${live.chairRenderMode === '3d' ? selRow('chairFrame', 'Frame finish', chairFrames) : ''}
          ${sliderRow('chairSwivel', 'Subtle swivel motion', 0, 100)}
        `;
      }
      if (sel === 'table') {
        return `
          ${selRow('tableTexture', 'Surface texture', tableTextures)}
          ${swatchRow('tableColor', 'Surface tint', colorSwatches.table)}
          ${sliderRow('tableGloss', 'Satin polish', 0, 100)}
          ${selRow('tableTrim', 'Bevel & inlay finish', chairFrames)}
        `;
      }
      if (sel === 'room') {
        return `
          ${selRow('roomWallTexture', 'Wall finish', roomWallTextures)}
          ${swatchRow('roomColor', 'Wall tone', colorSwatches.room)}
          ${selRow('carpetTexture', 'Floor carpet', carpetTextures)}
        `;
      }
      if (sel === 'glass') {
        return `
          ${sliderRow('glassTint', 'Glass tint', 0, 100)}
          ${sliderRow('reflections', 'Reflection strength', 0, 100)}
          ${sliderRow('glassFrost', 'Subtle frost', 0, 100)}
          ${sliderRow('rain', 'Crawling rain', 0, 100)}
          ${sliderRow('wetTexture', 'Wet glass residue', 0, 100)}
          ${sliderRow('rainSpeed', 'Droplet speed', 10, 250)}
          ${sliderRow('rainLength', 'Streak length', 20, 200)}
        `;
      }
      if (sel === 'skyline') {
        return `
          ${selRow('skylineMode', 'Skyline realism', skylineModes)}
          ${toggleRow('cityLightsOn', 'City window lights')}
          ${swatchRow('cityLightColor', 'City light color', colorSwatches.cityLight)}
          ${sliderRow('cityGlow', 'Window light glow', 0, 150)}
          ${selRow('cityStyle', '3D architecture style', cityStyles)}
          ${swatchRow('cityColor', 'Tower tint', colorSwatches.city)}
          ${sliderRow('fogDensity', 'Atmospheric fog', 0, 100)}
          ${sliderRow('cityZoom', 'Exterior parallax zoom', 0, 240)}
        `;
      }
      if (sel === 'clouds') {
        return `
          ${selRow('skyPreset', 'Sky mood', skyPresets)}
          ${toggleRow('sunOn', 'With Sun')}
          ${swatchRow('sunColor', 'Sun color', colorSwatches.sun)}
          ${sliderRow('sunElevation', 'Sun elevation', -5, 55, '°')}
          ${selRow('cloudStyle', 'Cloud formation', cloudStyles)}
          ${swatchRow('cloudColor', 'Cloud color', colorSwatches.cloud)}
          ${sliderRow('cloudDensity', 'Cloud density', 0, 100)}
          ${sliderRow('cloudOpacity', 'Cloud opacity', 0, 100)}
          ${sliderRow('cloudScale', 'Cloud scale', 45, 200)}
          ${sliderRow('cloudHeight', 'Vertical offset', -150, 150, ' px')}
          ${selRow('cloudMotion', 'Cloud animation', [['drift', 'Slow Drift'], ['billow', 'Storm Billow'], ['turbulent', 'Turbulent Roll'], ['timelapse', 'Time-Lapse']])}
          ${sliderRow('cloudSpeed', 'Cloud speed', 0, 300)}
          ${sliderRow('cloudTurbulence', 'Turbulence', 0, 220)}
        `;
      }
      // Lighting
      return `
        ${toggleRow('ceilingLightsOn', 'Ceiling lights')}
        ${swatchRow('lightColor', 'Light color (2700K–6500K)', colorSwatches.light)}
        ${sliderRow('lightIntensity', 'Light brightness', 0, 160)}
        ${toggleRow('sunOn', 'With Sun')}
        ${swatchRow('sunColor', 'Sun color', colorSwatches.sun)}
        ${sliderRow('sunElevation', 'Sun elevation', -5, 55, '°')}
        ${sliderRow('rimLight', 'Window rim light', 0, 150)}
        ${sliderRow('ambientLevel', 'Ambient fill', 0, 100)}
        ${sliderRow('vignetteDarkness', 'Vignette darkness', 0, 100)}
        ${toggleRow('cityLightsOn', 'City window lights')}
      `;
    };

    const contentSec = document.createElement('section');
    contentSec.className = 'rg-inspector-section wf-exec-panel';
    contentSec.dataset.windowPane = 'content';
    contentSec.dataset.rmInspector = 'window';
    contentSec.innerHTML = `
      <div class="wf-block">
        ${selRow('sceneStyle', 'Scene preset', sceneStyles)}
      </div>
      <div class="wf-block" data-wf-layer-dd-host>${layerDropdownHtml()}</div>
      <div class="wf-asset-actions" data-wf-asset-actions>
        <button type="button" data-wf-replace>Replace image</button>
        <button type="button" data-wf-toggle>Hide</button>
        <button type="button" data-wf-reset>Reset</button>
        <input type="file" accept="image/*" hidden data-wf-file>
        <small role="status" data-wf-status></small>
      </div>
      <div class="wf-block wf-asset-props" data-wf-asset-props>${renderPerAssetBody(data)}</div>
    `;

    // Motion tab — matches Deal Term Sheet's "Paper motion" + live preview card!
    const motionSec = document.createElement('section');
    motionSec.className = 'rg-inspector-section wf-exec-panel';
    motionSec.dataset.windowPane = 'motion';
    motionSec.dataset.rmInspector = 'window';
    motionSec.innerHTML = `
      <div class="wf-block">
        <div class="wf-field-lbl">Scene motion</div>
        ${selRow('cameraMotion', 'Camera path', cameraMotions)}
        <div class="wf-motion-preview-card">
          <canvas class="wf-motion-preview-canvas" width="260" height="146"></canvas>
          <button type="button" class="wf-motion-preview-btn" data-wf-preview-motion>
            <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>
            <span>Preview motion</span>
          </button>
        </div>
      </div>
      <div class="wf-block">
        ${selRow('direction', 'Direction', [['out', 'Room → City'], ['in', 'City → Room']])}
        ${sliderRow('cameraSpeed', 'Speed', 25, 220)}
        ${sliderRow('travelTime', 'Time to window', 32, 76)}
        ${sliderRow('acceleration', 'Approach acceleration', 100, 250)}
        ${sliderRow('motionBlur', 'Crossing motion blur', 0, 100)}
      </div>
    `;

    // Dedicated Lighting & Look quick access under Look tab
    const lookSec = document.createElement('section');
    lookSec.className = 'rg-inspector-section wf-exec-panel';
    lookSec.dataset.windowPane = 'look';
    lookSec.dataset.rmInspector = 'window';
    lookSec.innerHTML = `
      <div class="wf-block">
        <div class="wf-field-lbl">Lighting rig</div>
        ${toggleRow('ceilingLightsOn', 'Ceiling lights')}
        ${swatchRow('lightColor', 'Light color (standard presets)', colorSwatches.light)}
        ${sliderRow('lightIntensity', 'Light brightness', 0, 160)}
        ${sliderRow('rimLight', 'Window rim light', 0, 150)}
        ${sliderRow('ambientLevel', 'Ambient fill', 0, 100)}
      </div>
      <div class="wf-block">
        <div class="wf-field-lbl">Sun &amp; vignette</div>
        ${toggleRow('sunOn', 'With Sun')}
        ${swatchRow('sunColor', 'Sun color', colorSwatches.sun)}
        ${sliderRow('sunElevation', 'Sun elevation', -5, 55, '°')}
        ${sliderRow('vignetteDarkness', 'Vignette darkness', 0, 100)}
      </div>
      <div class="wf-block">
        <div class="wf-field-lbl">Atmosphere &amp; sky</div>
        ${selRow('skylineMode', 'Skyline realism', skylineModes)}
        ${selRow('skyPreset', 'Sky mood', skyPresets)}
        ${sliderRow('cloudDensity', 'Cloud density', 0, 100)}
        ${toggleRow('cityLightsOn', 'City window lights')}
        ${sliderRow('fogDensity', 'Atmospheric fog', 0, 100)}
      </div>
    `;

    const bindFieldsIn = (root) => {
      root.querySelectorAll('[data-wf-field]').forEach(el => {
        const key = el.dataset.wfField;
        const out = root.querySelector(`[data-wf-val="${key}"]`);
        const live = currentConfig();
        if (el.type === 'checkbox') el.checked = Boolean(live[key]);
        else el.value = live[key];
        const onChange = () => {
          const val = el.type === 'checkbox' ? el.checked : (el.type === 'range' ? Number(el.value) : el.value);
          if (out) out.textContent = val + (out.dataset.unit || '');
          update({ [key]: val });
          if (el.type === 'color') {
            root.querySelectorAll(`[data-wf-swatch="${key}"]`).forEach(sw => sw.classList.toggle('is-active', sw.dataset.hex.toLowerCase() === String(val).toLowerCase()));
          }
        };
        el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', onChange);
      });
      // Wire RgInspectorUI.sel <select> elements by id
      root.querySelectorAll('select[id^="wf-sel-"]').forEach(sel => {
        const key = sel.id.slice(7);
        if (sel.dataset.wfBound) return;
        sel.dataset.wfBound = '1';
        sel.value = currentConfig()[key] ?? '';
        sel.addEventListener('change', () => {
          update({ [key]: sel.value });
          if (key === 'selectedLayer' || key === 'chairRenderMode') refreshAssetSection();
        });
      });
      root.querySelectorAll('[data-wf-swatch]').forEach(sw => {
        sw.addEventListener('click', () => {
          const key = sw.dataset.wfSwatch;
          const hex = sw.dataset.hex;
          update({ [key]: hex });
          root.querySelectorAll(`[data-wf-swatch="${key}"]`).forEach(s => s.classList.toggle('is-active', s === sw));
          const native = root.querySelector(`input[type="color"][data-wf-field="${key}"]`);
          if (native) native.value = hex;
        });
      });
      root.querySelectorAll('[data-wf-chair-style]').forEach(btn => {
        btn.addEventListener('click', () => {
          const st = btn.dataset.wfChairStyle;
          update({ chairStyle: st });
          root.querySelectorAll('[data-wf-chair-style]').forEach(b => {
            const on = b === btn;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-pressed', String(on));
          });
        });
      });
    };

    const actionsBar = contentSec.querySelector('[data-wf-asset-actions]');
    const fileInput = actionsBar.querySelector('[data-wf-file]');
    const statusEl = actionsBar.querySelector('[data-wf-status]');
    const toggleBtn = actionsBar.querySelector('[data-wf-toggle]');
    const propsHost = contentSec.querySelector('[data-wf-asset-props]');
    const ddHost = contentSec.querySelector('[data-wf-layer-dd-host]');

    const activeLayerMeta = () => layerDefs.find(l => l.id === (currentConfig().selectedLayer || 'chairs')) || layerDefs[0];

    const syncActionBar = () => {
      const meta = activeLayerMeta();
      const live = currentConfig();
      actionsBar.hidden = !meta.imageable;
      if (meta.imageable) {
        toggleBtn.textContent = visible(live, meta.key) ? 'Hide' : 'Show';
      }
    };

    const wireLayerDropdown = () => {
      if (UI?.wireDropdown && ddHost.querySelector('#wf-layer-dd-b')) {
        UI.wireDropdown(ddHost, '#wf-layer-dd-b', '#wf-layer-dd-m', val => {
          update({ selectedLayer: val });
          refreshAssetSection();
        });
      } else {
        ddHost.querySelector('select')?.addEventListener('change', e => {
          update({ selectedLayer: e.target.value });
          refreshAssetSection();
        });
      }
    };

    const refreshAssetSection = () => {
      const live = currentConfig();
      ddHost.innerHTML = (() => {
        const items = layerDefs.map(l => ({ value: l.id, label: l.label, thumb: l.imageable && live[l.key] ? live[l.key] : '' }));
        if (UI?.richDropdown) {
          return UI.richDropdown({
            wrapId: 'wf-layer-dd-w', btnId: 'wf-layer-dd-b', menuId: 'wf-layer-dd-m',
            label: 'Scene asset', value: live.selectedLayer,
            sublabel: layerDefs.find(l => l.id === live.selectedLayer)?.sub || '',
            items
          });
        }
        return selRow('selectedLayer', 'Scene asset', layerDefs.map(l => [l.id, l.label]));
      })();
      wireLayerDropdown();
      syncActionBar();
      propsHost.innerHTML = renderPerAssetBody(live);
      bindFieldsIn(propsHost);
      window.RegaarderInspector?.refresh?.();
    };

    actionsBar.querySelector('[data-wf-replace]').addEventListener('click', () => fileInput.click());
    toggleBtn.addEventListener('click', () => { toggleLayer(activeLayerMeta().key); syncActionBar(); });
    actionsBar.querySelector('[data-wf-reset]').addEventListener('click', () => { resetLayer(activeLayerMeta().key); syncActionBar(); });
    bindUpload(fileInput, statusEl, () => activeLayerMeta().key, syncActionBar);

    wireLayerDropdown();
    syncActionBar();
    bindFieldsIn(contentSec);
    bindFieldsIn(motionSec);
    bindFieldsIn(lookSec);

    // Live mini 3D motion preview canvas inside Motion tab (mirrors real stage!)
    const miniCanvas = motionSec.querySelector('.wf-motion-preview-canvas');
    const previewBtn = motionSec.querySelector('[data-wf-preview-motion]');
    let miniRaf = 0;
    const playMini = (startTs) => {
      if (!miniCanvas || !miniCanvas.isConnected) return;
      const ctx = miniCanvas.getContext('2d');
      const live = currentConfig();
      const elapsed = ((performance.now() - startTs) / 1000) % 4;
      draw(ctx, miniCanvas.width, miniCanvas.height, live, elapsed, 4);
      miniRaf = requestAnimationFrame(() => playMini(startTs));
    };
    previewBtn?.addEventListener('click', () => {
      cancelAnimationFrame(miniRaf);
      playMini(performance.now());
      if (typeof window.seekTopCustomizerTo === 'function') window.seekTopCustomizerTo(0, { seek: true });
    });
    setTimeout(() => {
      if (miniCanvas?.isConnected) {
        draw(miniCanvas.getContext('2d'), miniCanvas.width, miniCanvas.height, currentConfig(), 0.8, 4);
      }
    }, 120);

    container.replaceChildren(contentSec, motionSec, lookSec);
    if (panes) {
      panes.content?.appendChild(contentSec);
      panes.motion?.appendChild(motionSec);
      panes.look?.appendChild(lookSec);
    }

    const observerRoot = panes?.content || container;
    observerRoot.dataset.wfInspector = '';
    inspectorUpdates.set(observerRoot, () => {
      syncActionBar();
      if (miniCanvas?.isConnected && !miniRaf) {
        draw(miniCanvas.getContext('2d'), miniCanvas.width, miniCanvas.height, currentConfig(), 0.8, 4);
      }
    });
  }

  window.WindowFlythrough = { id, defaults, draw, mount, step, refresh, inspector };
})();
