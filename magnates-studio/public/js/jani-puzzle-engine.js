/**
 * ============================================================================
 * REGAARDER STUDIO — PHOTOREALISTIC 3D EXTRUDED JIGSAW PUZZLE ENGINE (3.0)
 * ============================================================================
 * True Three.js 3D extruded jigsaw meshes (THREE.ExtrudeGeometry) with:
 * - Pinched-neck interlocking Bezier tabs & sockets
 * - Physical beveled top faces & vertical sidewalls
 * - PBR materials: Anodized Blue Metal, Brushed Gold/Bronze, Matte Slate, Photo Print
 * - Directional key/rim lighting & PCF soft cast shadows onto tabletop/wall
 * - Physical 3D motions: 3D Drop & Snap, Tabletop Stepped Wave, 3D Collapse/Fall, Pop-Isolate
 * ============================================================================
 */
(function () {
  'use strict';

  const TEMPLATE_ID = 'jani-puzzle-narrative-suite';

  const DEFAULT_CONFIG = {
    cols: 5,
    rows: 3,
    materialPreset: 'anodized-blue', // 'anodized-blue' | 'brushed-gold' | 'dark-slate' | 'photo'
    cameraView: 'isometric',         // 'isometric' | 'top-wall' | 'low-macro'
    animationMode: 'drop-snap',      // 'drop-snap' | 'cinematic-story' | 'assemble' | 'tabletop-wave' | 'fall' | 'scatter' | 'pop-isolate'
    pieceThickness: 0.24,
    pieceGap: 0.025,
    accentColor: '#4da3ff',
    boardColor: '#0b0e15',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
    speed: 1.0,
    duration: 3.0,
    elevationWave: 0.35,
    isolatedPieceIndex: 7
  };

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeInQuad = t => clamp(t) * clamp(t);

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

  // Adds one jigsaw edge from (x0,y0) to (x1,y1) with pinched-neck tab (dir = 1, -1, or 0)
  function addJigsawEdge(path, x0, y0, x1, y1, tabSign) {
    if (!tabSign) {
      path.lineTo(x1, y1);
      return;
    }
    const dx = x1 - x0, dy = y1 - y0;
    // Outward normal (to the right of directed edge in CCW order)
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

  function computePieceTransform(piece, total, d, t) {
    const dur = Math.max(0.5, Number(d.duration) || 3.0);
    const speed = Number(d.speed) || 1.0;
    const normT = clamp((t * speed) / dur);
    const order = seeded(piece.index * 17 + 3);
    const mode = d.animationMode || 'drop-snap';
    const thick = Number(d.pieceThickness) || 0.24;
    const wave = Number(d.elevationWave) ?? 0.35;

    let x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, visible = true;

    if (mode === 'tabletop-wave') {
      const tier = seeded(piece.index * 31 + 9);
      const lift = tier > 0.52 ? thick * (0.6 + wave * 1.4) * (0.5 + 0.5 * Math.cos(normT * Math.PI * 2 + order * 5)) : 0;
      z = lift;
    } else if (mode === 'fall' || mode === 'scatter') {
      const start = order * 0.55;
      const p = easeInQuad(clamp((normT - start) / 0.45));
      z = p * 1.1 * (seeded(piece.index * 5) > 0.4 ? 1 : -0.6);
      y = -p * 4.8;
      x = (seeded(piece.index * 23) - 0.5) * 2.4 * p;
      rx = p * (1.2 + seeded(piece.index * 7));
      ry = p * (seeded(piece.index * 11) - 0.5) * 1.6;
      rz = p * (seeded(piece.index * 13) - 0.5) * 1.1;
    } else if (mode === 'pop-isolate') {
      const isHero = piece.index === (d.isolatedPieceIndex % total) || seeded(piece.index * 41) > 0.78;
      const p = easeOutCubic(normT);
      if (isHero) {
        z = p * (thick * 3.2 + 0.35);
        rx = -0.08 * p;
        ry = 0.1 * p;
      }
    } else if (mode === 'still') {
      z = seeded(piece.index * 29) > 0.65 ? thick * wave * 0.8 : 0;
    } else {
      // 'drop-snap' / 'cinematic-story' / 'assemble'
      const delay = order * 0.52;
      const raw = (normT - delay) / 0.46;
      if (raw <= 0) {
        z = 3.6 + order * 1.5;
        rx = (seeded(piece.index * 7) - 0.5) * 0.85;
        ry = (seeded(piece.index * 11) - 0.5) * 0.85;
        rz = (seeded(piece.index * 13) - 0.5) * 0.5;
        visible = raw > -0.18;
      } else {
        const p = easeOutCubic(clamp(raw));
        const restLift = (wave > 0.05 && seeded(piece.index * 29) > 0.68)
          ? thick * wave * 0.75 * (1 - clamp((normT - 0.82) / 0.18))
          : 0;
        z = (1 - p) * (3.2 + order * 1.2) + restLift;
        x = (1 - p) * (seeded(piece.index * 19) - 0.5) * 1.1;
        y = (1 - p) * (seeded(piece.index * 23) - 0.5) * 1.1;
        rx = (1 - p) * (seeded(piece.index * 7) - 0.5) * 0.75;
        ry = (1 - p) * (seeded(piece.index * 11) - 0.5) * 0.75;
        rz = (1 - p) * (seeded(piece.index * 13) - 0.5) * 0.45;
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
      this.sockets = [];
      this.sig = '';
      this.texUrl = '';
      this.photoTex = null;
      this.useFallback2D = false;
      this.initHost();
    }

    initHost() {
      this.container.innerHTML = `
        <div data-pz3d-wrap style="position:relative;width:100%;height:100%;overflow:hidden;background:#080a10;">
          <canvas data-pz3d-canvas style="width:100%;height:100%;display:block;"></canvas>
        </div>
      `;
      this.canvas = this.container.querySelector('[data-pz3d-canvas]');
      const THREE = window.THREE;
      if (!THREE) {
        this.useFallback2D = true;
        this.render(0.9);
        return;
      }
      try {
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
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
      this.camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 100);

      const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.65);
      this.scene.add(hemi);

      this.keyLight = new THREE.DirectionalLight(0xfff7ed, 2.1);
      this.keyLight.position.set(5.5, -4.5, 9.5);
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.width = 1024;
      this.keyLight.shadow.mapSize.height = 1024;
      this.keyLight.shadow.camera.near = 1;
      this.keyLight.shadow.camera.far = 28;
      const sc = 7.5;
      this.keyLight.shadow.camera.left = -sc;
      this.keyLight.shadow.camera.right = sc;
      this.keyLight.shadow.camera.top = sc;
      this.keyLight.shadow.camera.bottom = -sc;
      this.keyLight.shadow.bias = -0.0008;
      this.scene.add(this.keyLight);

      this.rimLight = new THREE.DirectionalLight(0x60a5fa, 1.15);
      this.rimLight.position.set(-6.5, 5.5, 4.5);
      this.scene.add(this.rimLight);

      this.boardGroup = new THREE.Group();
      this.scene.add(this.boardGroup);

      const floorGeo = new THREE.PlaneGeometry(36, 36);
      this.floorMat = new THREE.MeshStandardMaterial({ color: 0x0b0e15, roughness: 0.38, metalness: 0.25 });
      this.floorMesh = new THREE.Mesh(floorGeo, this.floorMat);
      this.floorMesh.position.z = -0.03;
      this.floorMesh.receiveShadow = true;
      this.scene.add(this.floorMesh);

      this.rebuildGeometry();
      this.render(0.9);
    }

    buildMaterials(pieceIdx, total) {
      const THREE = window.THREE;
      const d = this.config;
      const preset = d.materialPreset || 'anodized-blue';
      const tone = 0.78 + seeded(pieceIdx * 19 + 5) * 0.38;

      if (preset === 'brushed-gold') {
        const col = new THREE.Color('#b88736').multiplyScalar(tone);
        this.floorMat.color.set('#d8dee8');
        this.floorMat.roughness = 0.55;
        this.floorMat.metalness = 0.08;
        this.scene.background = new THREE.Color('#cfd6e2');
        this.rimLight.color.set(0xfde68a);
        const top = new THREE.MeshStandardMaterial({ color: col, metalness: 0.84, roughness: 0.24 });
        const side = new THREE.MeshStandardMaterial({ color: col.clone().multiplyScalar(0.58), metalness: 0.78, roughness: 0.32 });
        return [top, side];
      }
      if (preset === 'dark-slate') {
        const col = new THREE.Color('#1f293b').multiplyScalar(tone);
        this.floorMat.color.set('#07090e');
        this.scene.background = new THREE.Color('#07090e');
        this.rimLight.color.set(0x93c5fd);
        const top = new THREE.MeshStandardMaterial({ color: col, metalness: 0.5, roughness: 0.36 });
        const side = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.4, roughness: 0.48 });
        return [top, side];
      }
      if (preset === 'photo') {
        this.floorMat.color.set('#0b0e15');
        this.scene.background = new THREE.Color('#0b0e15');
        this.rimLight.color.set(0xe2e8f0);
        if (d.imageUrl && this.texUrl !== d.imageUrl) {
          this.texUrl = d.imageUrl;
          const loader = new THREE.TextureLoader();
          loader.setCrossOrigin('anonymous');
          this.photoTex = loader.load(d.imageUrl, () => this.render(this.lastT ?? 0.9));
          if ('colorSpace' in this.photoTex && THREE.SRGBColorSpace) {
            this.photoTex.colorSpace = THREE.SRGBColorSpace;
          }
        }
        const top = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: this.photoTex || null,
          metalness: 0.14,
          roughness: 0.42
        });
        const side = new THREE.MeshStandardMaterial({ color: 0x262932, metalness: 0.2, roughness: 0.65 });
        return [top, side];
      }

      // Default: 'anodized-blue' (Image 3 metallic tabletop puzzle)
      const baseHex = d.accentColor && d.accentColor !== '#00f2fe' && d.accentColor !== '#f59e0b' ? d.accentColor : '#4c94db';
      const isLit = seeded(pieceIdx * 23 + 2) > 0.32;
      const col = new THREE.Color(isLit ? baseHex : '#1b354f').multiplyScalar(isLit ? tone : 0.85 + seeded(pieceIdx) * 0.25);
      this.floorMat.color.set('#0c0f15');
      this.floorMat.roughness = 0.34;
      this.floorMat.metalness = 0.28;
      this.scene.background = new THREE.Color('#090b10');
      this.rimLight.color.set(0x7dd3fc);
      const top = new THREE.MeshStandardMaterial({ color: col, metalness: 0.72, roughness: 0.26 });
      const side = new THREE.MeshStandardMaterial({ color: col.clone().multiplyScalar(0.52), metalness: 0.68, roughness: 0.34 });
      return [top, side];
    }

    rebuildGeometry() {
      if (this.useFallback2D || !window.THREE) return;
      const THREE = window.THREE;
      const d = this.config;
      const sig = [d.cols, d.rows, d.pieceThickness, d.pieceGap, d.materialPreset, d.accentColor, d.imageUrl].join('|');
      if (sig === this.sig && this.meshes.length) return;
      this.sig = sig;

      while (this.boardGroup.children.length) {
        const ch = this.boardGroup.children[0];
        this.boardGroup.remove(ch);
        ch.geometry?.dispose?.();
      }
      this.meshes = [];

      const cols = d.cols, rows = d.rows;
      const boardW = 7.2;
      const tileSize = boardW / cols;
      const boardH = tileSize * rows;
      const shrink = Math.max(0.005, Number(d.pieceGap) || 0.025) * tileSize;
      const w = tileSize - shrink, h = tileSize - shrink;
      const hw = w / 2, hh = h / 2;
      const depth = Math.max(0.08, Number(d.pieceThickness) || 0.24);
      const bevel = Math.min(0.032, depth * 0.16);

      const pieces = buildTabGrid(cols, rows);
      for (const p of pieces) {
        const shape = new THREE.Shape();
        shape.moveTo(-hw, -hh);
        addJigsawEdge(shape, -hw, -hh, hw, -hh, p.bottom);
        addJigsawEdge(shape, hw, -hh, hw, hh, p.right);
        addJigsawEdge(shape, hw, hh, -hw, hh, p.top);
        addJigsawEdge(shape, -hw, hh, -hw, -hh, p.left);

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

        // Planar UVs across the whole puzzle board so photo textures align seamlessly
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

        const mats = this.buildMaterials(p.index, pieces.length);
        const mesh = new THREE.Mesh(geo, mats);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { piece: p, baseX: cx, baseY: cy };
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
        ctx.fillStyle = '#090b10';
        ctx.fillRect(0, 0, cw, ch);
        const pieces = buildTabGrid(d.cols, d.rows);
        const tw = (cw * 0.68) / d.cols;
        pieces.forEach(p => {
          const tf = computePieceTransform(p, pieces.length, d, timeSec);
          if (!tf.visible) return;
          const x = cw * 0.16 + (p.col + 0.5) * tw + tf.x * 20;
          const y = ch * 0.18 + (p.row + 0.5) * tw - tf.z * 14;
          ctx.fillStyle = '#1e3a5f';
          ctx.fillRect(x - tw * 0.44, y - tw * 0.44 + 6, tw * 0.88, tw * 0.88);
          ctx.fillStyle = '#4c94db';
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

      const view = d.cameraView || 'isometric';
      let camX = 0, camY = -6.8, camZ = 6.4;
      if (view === 'top-wall') {
        camX = 0; camY = -0.45; camZ = 8.4;
      } else if (view === 'low-macro') {
        camX = -2.1; camY = -7.9; camZ = 4.3;
      } else {
        camX = -1.35; camY = -6.6; camZ = 6.1;
      }

      const fx = window.tpl3DFx || {};
      const yawRad = ((Number(fx.yaw) || 0) * Math.PI) / 180;
      const pitchRad = ((Number(fx.pitch) || 0) * Math.PI) / 180;
      const zoomMul = 1 / Math.max(0.5, Number(fx.zoom) || 1);
      const glide = Math.sin((timeSec || 0) * 0.55) * 0.35;

      const rx = (camX + glide) * Math.cos(yawRad) - camY * Math.sin(yawRad);
      const ry = (camX + glide) * Math.sin(yawRad) + camY * Math.cos(yawRad);
      const rz = Math.max(1.8, camZ + pitchRad * 4.5);

      this.camera.position.set(rx * zoomMul, ry * zoomMul, rz * zoomMul);
      this.camera.up.set(0, 0, 1);
      this.camera.lookAt(0, 0, 0.1);

      const total = this.meshes.length;
      for (const mesh of this.meshes) {
        const { piece, baseX, baseY } = mesh.userData;
        const tf = computePieceTransform(piece, total, d, timeSec || 0);
        mesh.visible = tf.visible;
        if (!tf.visible) continue;
        mesh.position.set(baseX + tf.x, baseY + tf.y, tf.z);
        mesh.rotation.set(tf.rx, tf.ry, tf.rz);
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
    if (stage && stageInstances.has(stage)) {
      stageInstances.get(stage).updateConfig(options);
    }
  };

  window.stepJaniPuzzleAnimation = function (container, tplId, manualT, data) {
    if (!container) return;
    const inst = ensureScene(container, data);
    inst.render(Number.isFinite(manualT) ? manualT : 0.9);
  };

  window.buildPuzzleStageHtml = function () {
    return '<div data-pz3d-placeholder style="position:relative;width:100%;height:100%;background:#090b10;"></div>';
  };
  window.computePuzzleState = function (config, t) {
    const d = mergeConfig(config);
    const pieces = buildTabGrid(d.cols, d.rows);
    return { pieces: pieces.map(p => computePieceTransform(p, pieces.length, d, t || 0)) };
  };
  window.generatePuzzlePiecePath = generatePuzzlePiecePath;
  window.JANI_PUZZLE_CONFIG = DEFAULT_CONFIG;
})();
