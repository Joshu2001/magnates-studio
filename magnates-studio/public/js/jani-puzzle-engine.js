/**
 * ============================================================================
 * REGAARDER STUDIO — PHOTOREALISTIC 3D EXTRUDED JIGSAW PUZZLE ENGINE (3.5)
 * ============================================================================
 * True Three.js 3D extruded jigsaw meshes (THREE.ExtrudeGeometry) with:
 * - Transparent WebGL canvas + ShadowMaterial catcher (only the 3D puzzle tilts!)
 * - Pinched-neck interlocking Bezier tabs/sockets + customizable bevel & thickness
 * - Procedural PBR Textures: Anodized Blue Metal, Brushed Gold, Natural Wood,
 *   Glossy Ceramic, Brushed Steel, Matte Slate, + Seamless Photo Slicing
 * - Edge Glow rims & animated Metallic/Specular Shimmer sweep
 * - Dynamic 3D Motions: Top-to-Bottom Drop, Up-to-Down Sweep, Fly-Through Screen,
 *   Falling Down, Split & Separate, Tabletop Stepped Wave, Pop-Out Hero, Still
 * ============================================================================
 */
(function () {
  'use strict';

  const TEMPLATE_ID = 'jani-puzzle-narrative-suite';

  const MATERIAL_PRESETS = {
    'anodized-blue': { primary: '#4c94db', secondary: '#1b354f', roughness: 0.26, metalness: 0.72, tex: 'metal' },
    'brushed-gold': { primary: '#c9933b', secondary: '#735118', roughness: 0.22, metalness: 0.86, tex: 'gold' },
    'wood-walnut': { primary: '#9c6234', secondary: '#593317', roughness: 0.52, metalness: 0.04, tex: 'wood' },
    'ceramic-porcelain': { primary: '#eef2f6', secondary: '#cbd5e1', roughness: 0.14, metalness: 0.08, tex: 'ceramic' },
    'brushed-steel': { primary: '#b8c4d4', secondary: '#475569', roughness: 0.20, metalness: 0.88, tex: 'metal' },
    'dark-slate': { primary: '#263244', secondary: '#0f172a', roughness: 0.58, metalness: 0.22, tex: 'slate' },
    'photo': { primary: '#ffffff', secondary: '#d1d5db', roughness: 0.36, metalness: 0.12, tex: 'photo' }
  };

  const SCENARIO_PRESETS = {
    'custom': null,
    'monopoly-tabletop': {
      materialPreset: 'anodized-blue', animationMode: 'drop-snap', cameraView: 'isometric',
      primaryColor: '#4c94db', secondaryColor: '#1b354f', glowEnabled: false,
      shimmerEnabled: true, shimmerSpeed: 1.0, elevationWave: 0.35, splitSpread: 0.0, useImage: false
    },
    'golden-empire': {
      materialPreset: 'brushed-gold', animationMode: 'up-down-cascade', cameraView: 'top-wall',
      primaryColor: '#c9933b', secondaryColor: '#735118', glowEnabled: false,
      shimmerEnabled: true, shimmerSpeed: 1.4, elevationWave: 0.45, splitSpread: 0.0, useImage: false
    },
    'photo-split-dossier': {
      materialPreset: 'photo', animationMode: 'split-explode', cameraView: 'isometric',
      primaryColor: '#ffffff', secondaryColor: '#cbd5e1', glowEnabled: false,
      shimmerEnabled: false, pieceGap: 0.04, splitSpread: 0.48, useImage: true, imageBlend: 1.0
    },
    'cyber-flythrough': {
      materialPreset: 'dark-slate', animationMode: 'fly-through', cameraView: 'hero-angled',
      primaryColor: '#1e293b', secondaryColor: '#0b1220', glowEnabled: true, glowColor: '#22d3ee',
      glowIntensity: 0.85, shimmerEnabled: true, shimmerSpeed: 1.8, splitSpread: 0.12, useImage: false
    },
    'artisan-woodcraft': {
      materialPreset: 'wood-walnut', animationMode: 'drop-snap', cameraView: 'low-macro',
      primaryColor: '#9c6234', secondaryColor: '#593317', glowEnabled: false,
      shimmerEnabled: false, elevationWave: 0.20, splitSpread: 0.0, useImage: false
    },
    'ceramic-collapse': {
      materialPreset: 'ceramic-porcelain', animationMode: 'fall-down', cameraView: 'isometric',
      primaryColor: '#f1f5f9', secondaryColor: '#94a3b8', glowEnabled: false,
      shimmerEnabled: true, shimmerSpeed: 0.9, splitSpread: 0.15, useImage: false
    }
  };

  const DEFAULT_CONFIG = {
    scenarioPreset: 'monopoly-tabletop',
    cols: 5,
    rows: 3,
    materialPreset: 'anodized-blue',
    cameraView: 'isometric',
    animationMode: 'drop-snap',
    pieceThickness: 0.24,
    bevelSize: 0.028,
    pieceGap: 0.025,
    splitSpread: 0.0,
    elevationWave: 0.35,
    primaryColor: '#4c94db',
    secondaryColor: '#1b354f',
    accentColor: '#4c94db',
    roughness: 0.26,
    metalness: 0.72,
    useImage: false,
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
    imageBlend: 1.0,
    glowEnabled: false,
    glowColor: '#38bdf8',
    glowIntensity: 0.65,
    shimmerEnabled: true,
    shimmerSpeed: 1.1,
    shimmerIntensity: 0.75,
    lightAngle: 35,
    shadowOpacity: 0.48,
    showBoardPlate: false,
    speed: 1.0,
    duration: 3.0,
    isolatedPieceIndex: 7
  };

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeInQuad = t => clamp(t) * clamp(t);
  const easeInOutCubic = t => {
    const x = clamp(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };

  function seeded(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function mergeConfig(custom) {
    const pz3d = typeof window.tplGetPuzzleConfig === 'function' ? window.tplGetPuzzleConfig() : {};
    const ctx = typeof window.tplGetContextualData === 'function' ? (window.tplGetContextualData(TEMPLATE_ID) || {}) : {};
    const d = Object.assign({}, DEFAULT_CONFIG, pz3d, ctx, custom || {});
    d.cols = Math.max(2, Math.min(8, parseInt(d.cols, 10) || 5));
    d.rows = Math.max(2, Math.min(6, parseInt(d.rows, 10) || 3));
    if (d.materialPreset === 'photo') d.useImage = true;
    return d;
  }

  function buildTabGrid(cols, rows) {
    const hTabs = [];
    const vTabs = [];
    for (let r = 0; r < rows; r++) {
      hTabs[r] = [];
      for (let c = 0; c < cols - 1; c++) {
        hTabs[r][c] = seeded(r * 13 + c * 7 + 1) > 0.5 ? 1 : -1;
      }
    }
    for (let r = 0; r < rows - 1; r++) {
      vTabs[r] = [];
      for (let c = 0; c < cols; c++) {
        vTabs[r][c] = seeded(r * 19 + c * 11 + 5) > 0.5 ? 1 : -1;
      }
    }
    const pieces = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        pieces.push({
          index: r * cols + c,
          col: c,
          row: r,
          top: r === 0 ? 0 : -vTabs[r - 1][c],
          bottom: r === rows - 1 ? 0 : vTabs[r][c],
          left: c === 0 ? 0 : -hTabs[r][c - 1],
          right: c === cols - 1 ? 0 : hTabs[r][c]
        });
      }
    }
    return pieces;
  }

  function addJigsawEdge(path, x0, y0, x1, y1, tabSign) {
    if (!tabSign) {
      path.lineTo(x1, y1);
      return;
    }
    const dx = x1 - x0, dy = y1 - y0;
    const nx = dy * tabSign, ny = -dx * tabSign;
    const pt = (along, out) => [x0 + dx * along + nx * out, y0 + dy * along + ny * out];

    const p1 = pt(0.35, 0.0);
    const c1a = pt(0.39, -0.03), c1b = pt(0.42, 0.06), p2 = pt(0.38, 0.13);
    const c2a = pt(0.33, 0.22), c2b = pt(0.41, 0.29), p3 = pt(0.50, 0.29);
    const c3a = pt(0.59, 0.29), c3b = pt(0.67, 0.22), p4 = pt(0.62, 0.13);
    const c4a = pt(0.58, 0.06), c4b = pt(0.61, -0.03), p5 = pt(0.65, 0.0);

    path.lineTo(p1[0], p1[1]);
    path.bezierCurveTo(c1a[0], c1a[1], c1b[0], c1b[1], p2[0], p2[1]);
    path.bezierCurveTo(c2a[0], c2a[1], c2b[0], c2b[1], p3[0], p3[1]);
    path.bezierCurveTo(c3a[0], c3a[1], c3b[0], c3b[1], p4[0], p4[1]);
    path.bezierCurveTo(c4a[0], c4a[1], c4b[0], c4b[1], p5[0], p5[1]);
    path.lineTo(x1, y1);
  }

  function buildPieceShape(hw, hh, p, THREE) {
    const shape = new THREE.Shape();
    shape.moveTo(-hw, -hh);
    addJigsawEdge(shape, -hw, -hh, hw, -hh, p.bottom || 0);
    addJigsawEdge(shape, hw, -hh, hw, hh, p.right || 0);
    addJigsawEdge(shape, hw, hh, -hw, hh, p.top || 0);
    addJigsawEdge(shape, -hw, hh, -hw, -hh, p.left || 0);
    return shape;
  }

  function generatePuzzlePiecePath(w, h, tabs) {
    const hw = w / 2, hh = h / 2;
    const cmds = [];
    const mock = {
      moveTo: (x, y) => cmds.push(`M ${x.toFixed(2)} ${y.toFixed(2)}`),
      lineTo: (x, y) => cmds.push(`L ${x.toFixed(2)} ${y.toFixed(2)}`),
      bezierCurveTo: (a, b, c, d, e, f) => cmds.push(`C ${a.toFixed(2)} ${b.toFixed(2)}, ${c.toFixed(2)} ${d.toFixed(2)}, ${e.toFixed(2)} ${f.toFixed(2)}`)
    };
    mock.moveTo(-hw, -hh);
    addJigsawEdge(mock, -hw, -hh, hw, -hh, tabs.bottom || 0);
    addJigsawEdge(mock, hw, -hh, hw, hh, tabs.right || 0);
    addJigsawEdge(mock, hw, hh, -hw, hh, tabs.top || 0);
    addJigsawEdge(mock, -hw, hh, -hw, -hh, tabs.left || 0);
    return cmds.join(' ') + ' Z';
  }

  // Procedural canvas texture generator for Wood / Gold / Ceramic / Brushed Metal / Slate
  const procTexCache = new Map();
  function getProceduralTexture(kind) {
    if (!kind || kind === 'photo' || typeof document === 'undefined' || !window.THREE || !window.THREE.CanvasTexture) return null;
    if (procTexCache.has(kind)) return procTexCache.get(kind);
    try {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const ctx = cv.getContext && cv.getContext('2d');
      if (!ctx) return null;

      ctx.fillStyle = '#e5e5e5';
      ctx.fillRect(0, 0, 256, 256);

      if (kind === 'wood') {
        for (let y = 0; y < 256; y++) {
          const v = Math.round(188 + Math.sin(y * 0.14 + Math.sin(y * 0.04) * 3) * 28 + (seeded(y * 7) - 0.5) * 18);
          ctx.fillStyle = `rgb(${v},${Math.round(v * 0.9)},${Math.round(v * 0.8)})`;
          ctx.fillRect(0, y, 256, 1);
        }
        ctx.strokeStyle = 'rgba(60,30,10,0.16)';
        for (let i = 0; i < 24; i++) {
          const y0 = seeded(i * 19) * 256;
          ctx.beginPath();
          ctx.moveTo(0, y0);
          ctx.bezierCurveTo(85, y0 + Math.sin(i) * 14, 170, y0 - Math.cos(i) * 14, 256, y0);
          ctx.stroke();
        }
      } else if (kind === 'gold' || kind === 'metal') {
        for (let y = 0; y < 256; y += 2) {
          const alpha = 0.04 + seeded(y * 13) * 0.09;
          ctx.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha * 0.8})`;
          ctx.fillRect(0, y, 256, 1);
        }
      } else if (kind === 'ceramic') {
        const g = ctx.createRadialGradient(90, 90, 10, 128, 128, 170);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(1, '#dce3ec');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 180; i++) {
          ctx.fillStyle = 'rgba(100,116,139,0.08)';
          ctx.fillRect(seeded(i * 11) * 256, seeded(i * 23) * 256, 2, 2);
        }
      } else if (kind === 'slate') {
        for (let i = 0; i < 900; i++) {
          const lum = 190 + Math.round((seeded(i * 17) - 0.5) * 55);
          ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
          ctx.fillRect(seeded(i * 3) * 256, seeded(i * 5) * 256, 3, 2);
        }
      }

      const tex = new window.THREE.CanvasTexture(cv);
      if (window.THREE.RepeatWrapping) {
        tex.wrapS = window.THREE.RepeatWrapping;
        tex.wrapT = window.THREE.RepeatWrapping;
      }
      procTexCache.set(kind, tex);
      return tex;
    } catch (_) {
      return null;
    }
  }

  function computePieceTransform(piece, total, d, t, baseX, baseY) {
    const dur = Math.max(0.5, Number(d.duration) || 3.0);
    const speed = Number(d.speed) || 1.0;
    const normT = clamp((t * speed) / dur);
    const order = seeded(piece.index * 17 + 3);
    const mode = d.animationMode || 'drop-snap';
    const thick = Number(d.pieceThickness) || 0.24;
    const wave = Number(d.elevationWave) ?? 0.35;
    const spread = Number(d.splitSpread) || 0;
    const radialAngle = Math.atan2(baseY || (piece.row - 1) * 0.1, baseX || (piece.col - 2) * 0.1);
    const radialX = Math.cos(radialAngle) * spread * 1.9;
    const radialY = Math.sin(radialAngle) * spread * 1.4;

    let x = radialX, y = radialY, z = 0, rx = 0, ry = 0, rz = 0, visible = true;

    if (mode === 'tabletop-wave') {
      const tier = seeded(piece.index * 31 + 9);
      const lift = tier > 0.45 ? thick * (0.55 + wave * 1.65) * (0.5 + 0.5 * Math.cos(normT * Math.PI * 2 + order * 5)) : 0;
      z = lift;
    } else if (mode === 'up-down-cascade') {
      const rowDelay = (piece.row / Math.max(1, d.rows - 1)) * 0.42 + (piece.col / Math.max(1, d.cols)) * 0.15;
      const p = easeOutCubic(clamp((normT - rowDelay) / 0.44));
      y += (1 - p) * 4.8;
      z = (1 - p) * 2.2;
      rx = (1 - p) * -0.95;
      visible = p > 0.01;
    } else if (mode === 'fly-through') {
      const delay = order * 0.46;
      const p = easeOutCubic(clamp((normT - delay) / 0.54));
      const side = seeded(piece.index * 19 + 2) - 0.5;
      const vert = seeded(piece.index * 23 + 4) - 0.5;
      // Start in front of/near camera lens (+Z = 8..11) and sweep cleanly into assembled grid
      z = (1 - p) * (8.5 + order * 3.5);
      x += (1 - p) * (side * 10.0 + (baseX || 0) * 1.4);
      y += (1 - p) * (vert * 7.5 - 2.2 + (baseY || 0) * 1.3);
      rx = (1 - p) * (side * 2.2);
      ry = (1 - p) * (vert * 2.4);
      rz = (1 - p) * (seeded(piece.index * 13) - 0.5) * 2.1;
      visible = normT >= delay * 0.7;
    } else if (mode === 'fall' || mode === 'fall-down' || mode === 'scatter') {
      const tremble = normT < 0.14 ? Math.sin(normT * 90 + piece.index) * 0.03 : 0;
      const start = 0.12 + order * 0.45;
      const p = easeInQuad(clamp((normT - start) / 0.43));
      z = -p * 3.2;
      y += -p * 5.2 + tremble;
      x += (seeded(piece.index * 23) - 0.5) * 2.2 * p + tremble;
      rx = p * (1.6 + seeded(piece.index * 7) * 1.4);
      ry = p * (seeded(piece.index * 11) - 0.5) * 2.0;
      rz = p * (seeded(piece.index * 13) - 0.5) * 1.6;
    } else if (mode === 'split-explode') {
      const p = easeInOutCubic(clamp((normT - 0.12) / 0.65));
      const mult = 0.35 + spread * 2.2;
      x = Math.cos(radialAngle) * p * mult * 1.65;
      y = Math.sin(radialAngle) * p * mult * 1.35;
      z = p * (thick * 0.8 + seeded(piece.index * 17) * 0.85 * mult);
      rx = p * (seeded(piece.index * 7) - 0.5) * 0.35;
      ry = p * (seeded(piece.index * 11) - 0.5) * 0.35;
      rz = p * (seeded(piece.index * 13) - 0.5) * 0.25;
    } else if (mode === 'pop-isolate') {
      const isHero = piece.index === (d.isolatedPieceIndex % total) || seeded(piece.index * 41) > 0.82;
      const p = easeOutCubic(normT);
      if (isHero) {
        z = p * (thick * 3.5 + 0.55);
        rx = -0.14 * p;
        ry = 0.16 * p;
      }
    } else if (mode === 'still') {
      z = (wave > 0.05 && seeded(piece.index * 29) > 0.65) ? thick * wave * 0.9 : 0;
    } else {
      // 'drop-snap' / 'cinematic-story' / 'assemble'
      const delay = order * 0.50;
      const raw = (normT - delay) / 0.48;
      if (raw <= 0) {
        z = 4.0 + order * 1.8;
        rx = (seeded(piece.index * 7) - 0.5) * 0.85;
        ry = (seeded(piece.index * 11) - 0.5) * 0.85;
        rz = (seeded(piece.index * 13) - 0.5) * 0.5;
        visible = raw > -0.18;
      } else {
        const p = easeOutCubic(clamp(raw));
        const restLift = (wave > 0.05 && seeded(piece.index * 29) > 0.68)
          ? thick * wave * 0.75 * (1 - clamp((normT - 0.84) / 0.16))
          : 0;
        z = (1 - p) * (3.6 + order * 1.4) + restLift;
        x += (1 - p) * (seeded(piece.index * 19) - 0.5) * 0.9;
        y += (1 - p) * (seeded(piece.index * 23) - 0.5) * 0.9;
        rx = (1 - p) * (seeded(piece.index * 7) - 0.5) * 0.7;
        ry = (1 - p) * (seeded(piece.index * 11) - 0.5) * 0.7;
        rz = (1 - p) * (seeded(piece.index * 13) - 0.5) * 0.4;
      }
    }
    return { x, y, z, rx, ry, rz, visible };
  }

  const stageInstances = new WeakMap();

  class ThreePuzzleScene {
    constructor(container, config) {
      this.container = container;
      this.config = mergeConfig(config);
      this.meshes = [];
      this.rimLines = [];
      this.sig = '';
      this.texUrl = '';
      this.photoTex = null;
      this.useFallback2D = false;
      this.initHost();
    }

    initHost() {
      let wrap = this.container.querySelector('[data-pz3d-wrap]');
      if (!wrap) {
        this.container.innerHTML = `
          <div data-pz3d-wrap style="position:relative;width:100%;height:100%;overflow:hidden;">
            <canvas data-pz3d-canvas style="position:relative;z-index:2;width:100%;height:100%;display:block;pointer-events:auto;"></canvas>
          </div>
        `;
        wrap = this.container.querySelector('[data-pz3d-wrap]');
      }
      this.canvas = wrap.querySelector('[data-pz3d-canvas]');
      if (!this.canvas) {
        this.canvas = document.createElement('canvas');
        this.canvas.setAttribute('data-pz3d-canvas', '');
        this.canvas.style.cssText = 'position:relative;z-index:2;width:100%;height:100%;display:block;pointer-events:auto;';
        wrap.appendChild(this.canvas);
      }

      const THREE = window.THREE;
      if (!THREE) {
        this.useFallback2D = true;
        this.render(0.9);
        return;
      }
      try {
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        if (this.renderer.setClearColor) this.renderer.setClearColor(0x000000, 0);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        if ('outputColorSpace' in this.renderer && THREE.SRGBColorSpace) {
          this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        }
      } catch (_) {
        this.useFallback2D = true;
        this.render(0.9);
        return;
      }

      this.scene = new THREE.Scene();
      this.scene.background = null; // Transparent so Stage Backdrop stays fixed behind!
      this.camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 100);

      this.hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 0.72);
      this.scene.add(this.hemiLight);

      this.keyLight = new THREE.DirectionalLight(0xfff7ed, 2.15);
      this.keyLight.position.set(5.5, -4.5, 9.5);
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.width = 1024;
      this.keyLight.shadow.mapSize.height = 1024;
      this.keyLight.shadow.camera.near = 1;
      this.keyLight.shadow.camera.far = 28;
      const sc = 8.0;
      this.keyLight.shadow.camera.left = -sc;
      this.keyLight.shadow.camera.right = sc;
      this.keyLight.shadow.camera.top = sc;
      this.keyLight.shadow.camera.bottom = -sc;
      this.keyLight.shadow.bias = -0.0008;
      this.scene.add(this.keyLight);

      this.rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.25);
      this.rimLight.position.set(-6.5, 5.5, 4.5);
      this.scene.add(this.rimLight);

      this.shimmerLight = new THREE.DirectionalLight(0xffffff, 0.0);
      this.shimmerLight.position.set(-8, -3, 6);
      this.scene.add(this.shimmerLight);

      this.boardGroup = new THREE.Group();
      this.scene.add(this.boardGroup);

      // Transparent Shadow-Catcher plane (never obscures Stage Backdrop!)
      const floorGeo = new THREE.PlaneGeometry(42, 42);
      this.floorMat = THREE.ShadowMaterial
        ? new THREE.ShadowMaterial({ opacity: 0.48 })
        : new THREE.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0.0 });
      this.floorMesh = new THREE.Mesh(floorGeo, this.floorMat);
      this.floorMesh.position.z = -0.04;
      this.floorMesh.receiveShadow = true;
      this.scene.add(this.floorMesh);

      this.rebuildGeometry();
      this.render(0.9);
    }

    ensurePhotoTexture() {
      const THREE = window.THREE;
      const d = this.config;
      if ((!d.useImage && d.materialPreset !== 'photo') || !d.imageUrl) return null;
      if (this.photoTex && this.texUrl === d.imageUrl) return this.photoTex;
      this.texUrl = d.imageUrl;
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin('anonymous');
      this.photoTex = loader.load(d.imageUrl, () => this.render(this.lastT ?? 0.9));
      if ('colorSpace' in this.photoTex && THREE.SRGBColorSpace) {
        this.photoTex.colorSpace = THREE.SRGBColorSpace;
      }
      return this.photoTex;
    }

    buildMaterials(pieceIdx) {
      const THREE = window.THREE;
      const d = this.config;
      const presetKey = d.materialPreset || 'anodized-blue';
      const preset = MATERIAL_PRESETS[presetKey] || MATERIAL_PRESETS['anodized-blue'];
      const tone = 0.80 + seeded(pieceIdx * 19 + 5) * 0.34;

      const rough = clamp(d.roughness !== undefined ? Number(d.roughness) : preset.roughness, 0.04, 1.0);
      const metal = clamp(d.metalness !== undefined ? Number(d.metalness) : preset.metalness, 0.0, 1.0);

      const usePhoto = !!(d.useImage || presetKey === 'photo');
      const photoMap = usePhoto ? this.ensurePhotoTexture() : null;
      const procMap = !photoMap ? getProceduralTexture(preset.tex) : null;

      const primHex = d.primaryColor || d.accentColor || preset.primary;
      const secHex = d.secondaryColor || preset.secondary;
      const isLit = seeded(pieceIdx * 23 + 2) > 0.34;

      let topColor;
      if (photoMap) {
        const blend = clamp(d.imageBlend !== undefined ? Number(d.imageBlend) : 1.0, 0.15, 1.0);
        const tint = new THREE.Color(primHex);
        topColor = new THREE.Color(0xffffff).lerp ? tint.clone().lerp(new THREE.Color(0xffffff), blend) : new THREE.Color(0xffffff);
      } else {
        topColor = new THREE.Color(isLit ? primHex : secHex).multiplyScalar(isLit ? tone : (0.82 + seeded(pieceIdx) * 0.25));
      }

      const sideBase = photoMap ? new THREE.Color(secHex || '#27303f') : topColor.clone().multiplyScalar(0.55);
      const glowCol = new THREE.Color(d.glowColor || '#38bdf8');
      const emissiveAmt = d.glowEnabled ? clamp(Number(d.glowIntensity) || 0.65, 0, 2) * 0.35 : 0;

      const topMat = new THREE.MeshStandardMaterial({
        color: topColor,
        map: photoMap || procMap || null,
        metalness: photoMap && presetKey === 'photo' ? 0.12 : metal,
        roughness: photoMap && presetKey === 'photo' ? 0.38 : rough,
        emissive: d.glowEnabled ? glowCol : new THREE.Color(0x000000),
        emissiveIntensity: emissiveAmt
      });

      const sideMat = new THREE.MeshStandardMaterial({
        color: sideBase,
        map: procMap || null,
        metalness: Math.max(0.1, metal * 0.85),
        roughness: Math.min(1.0, rough + 0.12),
        emissive: d.glowEnabled ? glowCol : new THREE.Color(0x000000),
        emissiveIntensity: emissiveAmt * 1.45
      });

      return [topMat, sideMat];
    }

    rebuildGeometry() {
      if (this.useFallback2D || !window.THREE) return;
      const THREE = window.THREE;
      const d = this.config;
      const sig = [
        d.cols, d.rows, d.pieceThickness, d.bevelSize, d.pieceGap,
        d.materialPreset, d.primaryColor, d.secondaryColor, d.accentColor,
        d.roughness, d.metalness, d.useImage, d.imageUrl, d.imageBlend,
        d.glowEnabled, d.glowColor, d.glowIntensity, d.showBoardPlate
      ].join('|');
      if (sig === this.sig && this.meshes.length) return;
      this.sig = sig;

      while (this.boardGroup.children.length) {
        const ch = this.boardGroup.children[0];
        this.boardGroup.remove(ch);
        ch.geometry?.dispose?.();
      }
      this.meshes = [];
      this.rimLines = [];

      const cols = d.cols, rows = d.rows;
      const boardW = 7.2;
      const tileSize = boardW / cols;
      const boardH = tileSize * rows;
      const shrink = Math.max(0.004, Number(d.pieceGap) || 0.025) * tileSize;
      const w = tileSize - shrink, h = tileSize - shrink;
      const hw = w / 2, hh = h / 2;
      const depth = clamp(Number(d.pieceThickness) || 0.24, 0.06, 0.65);
      const bevel = clamp(Number(d.bevelSize) !== undefined ? Number(d.bevelSize) : 0.028, 0.002, depth * 0.28);

      if (d.showBoardPlate && THREE.BoxGeometry) {
        const trayGeo = new THREE.BoxGeometry(boardW + 0.36, boardH + 0.36, 0.08);
        const trayMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(d.secondaryColor || '#111827').multiplyScalar(0.55),
          metalness: 0.45,
          roughness: 0.45
        });
        const tray = new THREE.Mesh(trayGeo, trayMat);
        tray.position.z = -0.05;
        tray.receiveShadow = true;
        this.boardGroup.add(tray);
      }

      const pieces = buildTabGrid(cols, rows);
      for (const p of pieces) {
        const shape = buildPieceShape(hw, hh, p, THREE);
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth,
          bevelEnabled: true,
          bevelThickness: bevel,
          bevelSize: bevel * 0.85,
          bevelSegments: 3,
          curveSegments: 14
        });

        const cx = -boardW / 2 + (p.col + 0.5) * tileSize;
        const cy = boardH / 2 - (p.row + 0.5) * tileSize;

        // Seamless planar UVs mapped across the full board
        const pos = geo.attributes.position;
        const uv = geo.attributes.uv;
        if (pos && uv) {
          for (let i = 0; i < pos.count; i++) {
            const u = (cx + pos.getX(i) + boardW / 2) / boardW;
            const v = (cy + pos.getY(i) + boardH / 2) / boardH;
            uv.setXY(i, u, v);
          }
          uv.needsUpdate = true;
        }

        const mats = this.buildMaterials(p.index);
        const mesh = new THREE.Mesh(geo, mats);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = {
          piece: p,
          baseX: cx,
          baseY: cy,
          baseEmissive: d.glowEnabled ? clamp(Number(d.glowIntensity) || 0.65, 0, 2) * 0.35 : 0
        };

        // Crisp glowing jigsaw rim contour when Edge Glow is active
        if (d.glowEnabled && THREE.BufferGeometry && THREE.LineBasicMaterial && THREE.LineLoop && typeof shape.getPoints === 'function') {
          const pts = shape.getPoints(36);
          const rimGeo = new THREE.BufferGeometry().setFromPoints(
            pts.map(pt => new THREE.Vector3(pt.x, pt.y, depth + bevel + 0.008))
          );
          const rimMat = new THREE.LineBasicMaterial({
            color: new THREE.Color(d.glowColor || '#38bdf8'),
            transparent: true,
            opacity: clamp(Number(d.glowIntensity) || 0.75, 0.15, 1.0)
          });
          const rim = new THREE.LineLoop(rimGeo, rimMat);
          mesh.add(rim);
          this.rimLines.push(rim);
        }

        this.boardGroup.add(mesh);
        this.meshes.push(mesh);
      }
    }

    render(timeSec) {
      this.lastT = timeSec;
      const d = this.config;
      const rect = this.container.getBoundingClientRect();
      const cw = Math.max(160, Math.round(rect.width || 640));
      const ch = Math.max(90, Math.round(rect.height || 360));

      if (this.useFallback2D) {
        this.canvas.width = cw;
        this.canvas.height = ch;
        const ctx = this.canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, cw, ch);
        const pieces = buildTabGrid(d.cols, d.rows);
        const tw = (cw * 0.68) / d.cols;
        pieces.forEach(p => {
          const cx = -3.6 + (p.col + 0.5) * (7.2 / d.cols);
          const cy = 2.1 - (p.row + 0.5) * (7.2 / d.cols);
          const tf = computePieceTransform(p, pieces.length, d, timeSec, cx, cy);
          if (!tf.visible) return;
          const x = cw * 0.16 + (p.col + 0.5) * tw + tf.x * 22;
          const y = ch * 0.18 + (p.row + 0.5) * tw - tf.z * 14 - tf.y * 18;
          ctx.fillStyle = d.secondaryColor || '#1e3a5f';
          ctx.fillRect(x - tw * 0.44, y - tw * 0.44 + 6, tw * 0.88, tw * 0.88);
          ctx.fillStyle = d.primaryColor || '#4c94db';
          ctx.fillRect(x - tw * 0.44, y - tw * 0.44, tw * 0.88, tw * 0.88);
        });
        return;
      }

      if (this.canvas.width !== cw || this.canvas.height !== ch) {
        this.renderer.setSize(cw, ch, false);
      }
      this.camera.aspect = cw / ch;
      this.camera.updateProjectionMatrix();

      this.rebuildGeometry();

      if (this.floorMat && 'opacity' in this.floorMat) {
        this.floorMat.opacity = clamp(d.shadowOpacity !== undefined ? Number(d.shadowOpacity) : 0.48, 0, 0.85);
      }

      // Dynamic key light angle & animated metallic shimmer sweep
      const lRad = ((Number(d.lightAngle) || 35) * Math.PI) / 180;
      this.keyLight.position.set(Math.cos(lRad) * 8.5, -Math.sin(lRad) * 8.5, 9.5);
      const tNow = timeSec || 0;
      if (d.shimmerEnabled) {
        const sSpeed = Number(d.shimmerSpeed) || 1.1;
        const sInt = clamp(Number(d.shimmerIntensity) ?? 0.75, 0, 2);
        const sweep = Math.sin(tNow * sSpeed * 1.4);
        this.shimmerLight.position.set(sweep * 10, Math.cos(tNow * sSpeed) * 6, 5.5);
        this.shimmerLight.intensity = sInt * (0.9 + 0.9 * Math.abs(Math.cos(tNow * sSpeed * 1.1)));
      } else {
        this.shimmerLight.intensity = 0;
      }

      // True independent 3D camera spherical orbit (tilts ONLY the puzzle, never the backdrop!)
      const view = d.cameraView || 'isometric';
      let baseDist = 9.6, baseElev = 42, baseAz = -14;
      if (view === 'top-wall') {
        baseDist = 8.8; baseElev = 84; baseAz = 0;
      } else if (view === 'low-macro') {
        baseDist = 9.0; baseElev = 24; baseAz = -22;
      } else if (view === 'hero-angled') {
        baseDist = 9.2; baseElev = 34; baseAz = 24;
      } else if (view === 'side-edge') {
        baseDist = 8.4; baseElev = 15; baseAz = -42;
      }

      const fx = window.tpl3DFx || {};
      const yawDeg = Number(fx.yaw) || 0;
      const pitchDeg = Number(fx.pitch) || 0;
      const rollDeg = Number(fx.roll) || 0;
      const zoomMul = 1 / Math.max(0.45, Number(fx.zoom) || 1);

      const azRad = ((baseAz + yawDeg * 1.6 + Math.sin(tNow * 0.45) * 2.5) * Math.PI) / 180;
      const elevRad = (clamp(baseElev + pitchDeg * 0.95, 5, 89) * Math.PI) / 180;
      const dist = baseDist * zoomMul;

      const camZ = Math.sin(elevRad) * dist;
      const xyDist = Math.cos(elevRad) * dist;
      const camX = Math.sin(azRad) * xyDist;
      const camY = -Math.cos(azRad) * xyDist;

      this.camera.position.set(camX, camY, camZ);
      this.camera.up.set(0, 0, 1);
      this.camera.lookAt(0, 0, 0.12);
      this.boardGroup.rotation.z = (rollDeg * Math.PI) / 180;

      const total = this.meshes.length;
      const sSpeed = Number(d.shimmerSpeed) || 1.1;
      for (const mesh of this.meshes) {
        const { piece, baseX, baseY, baseEmissive } = mesh.userData;
        const tf = computePieceTransform(piece, total, d, tNow, baseX, baseY);
        mesh.visible = tf.visible;
        if (!tf.visible) continue;
        mesh.position.set(baseX + tf.x, baseY + tf.y, tf.z);
        mesh.rotation.set(tf.rx, tf.ry, tf.rz);

        // Shimmer wave glint across beveled top faces
        if (d.shimmerEnabled && Array.isArray(mesh.material) && mesh.material[0]) {
          const waveGlint = Math.max(0, Math.sin(tNow * sSpeed * 2.1 - (baseX * 0.65 + baseY * 0.45)));
          mesh.material[0].emissiveIntensity = baseEmissive + Math.pow(waveGlint, 4) * 0.22 * (Number(d.shimmerIntensity) ?? 0.75);
        }
      }

      this.renderer.render(this.scene, this.camera);
    }

    updateConfig(patch) {
      this.config = mergeConfig(Object.assign({}, this.config, patch || {}));
      this.rebuildGeometry();
      this.render(this.lastT ?? 0.9);
    }

    destroy() {
      if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
      this.meshes.forEach(m => m.geometry?.dispose?.());
      this.renderer?.dispose?.();
      this.container.innerHTML = '';
    }
  }

  function ensureScene(container, customData) {
    let inst = stageInstances.get(container);
    if (!inst || !container.querySelector('[data-pz3d-canvas]')) {
      inst = new ThreePuzzleScene(container, customData);
      stageInstances.set(container, inst);
    } else if (customData) {
      inst.config = mergeConfig(customData);
    }
    return inst;
  }

  let activeInstance = null;

  window.tplMountJaniPuzzleStage = function (stageElement, customData = {}) {
    if (!stageElement) return null;
    activeInstance = ensureScene(stageElement, customData);
    activeInstance.render(0.9);
    return activeInstance;
  };

  window.tplUnmountJaniPuzzleStage = function () {
    if (activeInstance) {
      activeInstance.destroy();
      activeInstance = null;
    }
  };

  window.tplUpdateJaniPuzzle = function (options) {
    if (activeInstance) activeInstance.updateConfig(options);
    const stage = document.getElementById('tpl-modal-preview-stage');
    if (stage) {
      const target = stageInstances.get(stage) || stageInstances.get(stage.querySelector('#fx-container-' + TEMPLATE_ID));
      if (target) target.updateConfig(options);
    }
  };

  window.tplRenderJaniPuzzleIfActive = function () {
    const stage = document.getElementById('tpl-modal-preview-stage');
    if (!stage) return;
    const fxc = stage.querySelector('#fx-container-' + TEMPLATE_ID);
    const target = (fxc && stageInstances.get(fxc)) || stageInstances.get(stage) || activeInstance;
    if (target) target.render(target.lastT ?? 0.9);
  };

  window.stepJaniPuzzleAnimation = function (container, tplId, manualT, data) {
    if (!container) return;
    const inst = ensureScene(container, data);
    inst.render(Number.isFinite(manualT) ? manualT : 0.9);
  };

  window.buildPuzzleStageHtml = function () {
    return '<div data-pz3d-wrap style="position:relative;width:100%;height:100%;overflow:hidden;"><canvas data-pz3d-canvas style="position:relative;z-index:2;width:100%;height:100%;display:block;pointer-events:auto;"></canvas></div>';
  };
  window.computePuzzleState = function (config, t) {
    const d = mergeConfig(config);
    const pieces = buildTabGrid(d.cols, d.rows);
    return { pieces: pieces.map(p => computePieceTransform(p, pieces.length, d, t || 0, 0, 0)) };
  };
  window.generatePuzzlePiecePath = generatePuzzlePiecePath;
  window.JANI_PUZZLE_CONFIG = DEFAULT_CONFIG;
  window.JANI_PUZZLE_SCENARIOS = SCENARIO_PRESETS;
  window.JANI_PUZZLE_MATERIALS = MATERIAL_PRESETS;
})();
