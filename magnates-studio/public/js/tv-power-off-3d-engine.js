/* TV Power Off — 4D Living Room & Rebuilt Rigged Character Engine
 * Modes:
 *   - 'cutout'  : Original TV Power Off (2D cutout canvas)
 *   - '3d-pro'  : 3D Living Room + Cutout Viewer
 *   - 'full-3d' : Walkable 4D Furnished Living Room + Rebuilt Rigged 3D Woman
 *                 with live-editable combed-to-tie hair, 3D sculpted ears, face & skin.
 */
(() => {
  'use strict';

  const defaults = {
    tvRenderMode: 'cutout',
    tv3dCamera: 'push',
    tv3dLampOn: true,
    tv3dShowViewer: true,
    tv3dStandbyLed: true,
    tv3dRoomLight: 100,
    tv3dHairColor: '#181210',
    tv3dHairLength: 100,
    tv3dHairGloss: 22,
    tv3dHairTieColor: '#161415',
    tv3dEarScale: 100,
    tv3dShowEars: true,
    tv3dSkinTone: '#ffffff',
    tv3dFireGlow: 88,
    tv3dSnowAmount: 75
  };

  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = v => { const t = clamp(v); return t * t * (3 - 2 * t); };
  const noise = s => { const n = Math.sin(s * 127.1 + 19.2) * 43758.5453; return n - Math.floor(n); };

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

  function makeWoodTex(THREE, key, baseHex, darkHex, seed = 1) {
    return makeTex(THREE, key, 512, 256, (ctx, w, h) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y++) {
        const wave = Math.sin(y * 0.08 + seed * 3.1) * 0.5 + Math.sin(y * 0.27 + seed) * 0.25 + (noise(y * 1.4 + seed) - 0.5) * 0.30;
        ctx.fillStyle = darkHex;
        ctx.globalAlpha = Math.max(0.02, Math.min(0.36, 0.12 + wave * 0.16));
        ctx.fillRect(0, y, w, 1);
      }
      ctx.globalAlpha = 0.08;
      for (let i = 0; i < 75; i++) {
        const py = noise(i * 7.3 + seed) * h;
        ctx.fillStyle = i % 2 === 0 ? '#2b1406' : '#e0a25e';
        ctx.fillRect(0, py, w, 1 + noise(i * 3.1) * 2.5);
      }
      ctx.globalAlpha = 1;
    });
  }

  function makeWallPanelTex(THREE) {
    return makeTex(THREE, 'tv4dwall:v1', 512, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0.0, '#62442a');
      g.addColorStop(0.45, '#543922');
      g.addColorStop(0.85, '#6d4724');
      g.addColorStop(1.0, '#7d5022');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 64) {
        ctx.fillStyle = 'rgba(32,16,6,0.12)';
        ctx.fillRect(0, y, w, 2);
        for (let i = 0; i < 18; i++) {
          const ly = y + noise(y * 0.13 + i * 5.7) * 62;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,204,132,0.04)' : 'rgba(38,18,6,0.06)';
          ctx.fillRect(0, ly, w, 1.5);
        }
      }
      const lg = ctx.createRadialGradient(w * 0.92, h * 0.48, 8, w * 0.92, h * 0.48, w * 0.55);
      lg.addColorStop(0.0, 'rgba(255, 196, 86, 0.34)');
      lg.addColorStop(0.5, 'rgba(218, 138, 48, 0.14)');
      lg.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, w, h);
    }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  function makeRoomEnvTex(THREE) {
    const tex = makeTex(THREE, 'tv4denv:v1', 256, 128, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, '#160f0a');
      g.addColorStop(0.45, '#342214');
      g.addColorStop(1.0, '#0c0705');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      const lamp = ctx.createRadialGradient(w * 0.80, h * 0.42, 4, w * 0.80, h * 0.42, w * 0.22);
      lamp.addColorStop(0.0, 'rgba(255, 214, 150, 0.82)');
      lamp.addColorStop(0.5, 'rgba(204, 134, 62, 0.28)');
      lamp.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, w, h);
    }, { srgb: true });
    tex.mapping = THREE.EquirectangularReflectionMapping;
    return tex;
  }

  function makeRugTex(THREE) {
    return makeTex(THREE, 'tv4drug:v1', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#332924';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? 'rgba(255,220,180,0.06)' : 'rgba(15,10,8,0.12)';
        ctx.fillRect(0, y, w, 2);
      }
      ctx.strokeStyle = 'rgba(195,152,102,0.18)';
      ctx.lineWidth = 8;
      ctx.strokeRect(12, 12, w - 24, h - 24);
    });
  }

  function makeBrickTex(THREE) {
    return makeTex(THREE, 'tv4dbrick:v1', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#382a22';
      ctx.fillRect(0, 0, w, h);
      for (let row = 0; row < 12; row++) {
        const y = row * 22;
        const off = (row % 2) * 24;
        for (let col = -1; col < 6; col++) {
          const v = noise(row * 13 + col * 7);
          ctx.fillStyle = `rgb(${58 + Math.round(v * 26)},${36 + Math.round(v * 16)},${28 + Math.round(v * 12)})`;
          ctx.fillRect(col * 46 + off + 2, y + 2, 42, 18);
        }
      }
    }, { repeat: [2, 2] });
  }

  function createScreenShaderMat(THREE, initTex) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: initTex },
        uHasMap: { value: initTex ? 1.0 : 0.0 },
        uImgAspect: { value: 1.3333 },
        uScreenAspect: { value: 206.0 / 112.5 },
        uCollapseV: { value: 0.0 },
        uCollapseH: { value: 0.0 },
        uPowerOff: { value: 0.0 },
        uGlare: { value: 0.22 },
        uTime: { value: 0.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uHasMap, uImgAspect, uScreenAspect, uCollapseV, uCollapseH, uPowerOff, uGlare, uTime;
        varying vec2 vUv;
        vec2 coverUv(vec2 p) {
          float ratio = uScreenAspect / max(0.1, uImgAspect);
          if (ratio > 1.0) return vec2(p.x, (p.y - 0.5) / ratio + 0.5);
          return vec2((p.x - 0.5) * ratio + 0.5, p.y);
        }
        void main() {
          vec2 uv = vUv;
          float lampGlow = exp(-(pow((uv.x - 0.88) * 2.8, 2.0) + pow((uv.y - 0.56) * 2.1, 2.0)));
          float sweep = smoothstep(0.32, 0.0, abs((uv.x * 0.72 + uv.y * 0.45) - 0.58));
          vec3 glassCol = vec3(0.012, 0.013, 0.018) + vec3(0.18, 0.12, 0.06) * lampGlow * (0.35 + uGlare * 0.85) + vec3(0.10, 0.11, 0.14) * sweep * uGlare * 0.5;
          float sy = max(0.008, 1.0 - uCollapseV * 0.992);
          float sx = max(0.006, 1.0 - uCollapseH * 0.994);
          vec2 cuv = (uv - 0.5) / vec2(sx, sy) + 0.5;
          float inBounds = step(0.0, cuv.x) * step(cuv.x, 1.0) * step(0.0, cuv.y) * step(cuv.y, 1.0);
          vec2 suv = coverUv(clamp(cuv, 0.0, 1.0));
          vec3 pic = vec3(0.28, 0.14, 0.06) + vec3(0.55, 0.25, 0.05) * (1.0 - cuv.y);
          if (uHasMap > 0.5 && inBounds > 0.5) pic = texture2D(uMap, clamp(suv, 0.0, 1.0)).rgb;
          float flicker = 0.96 + 0.04 * sin(uTime * 7.2) * sin(uTime * 3.1 + 1.4);
          pic *= mix(flicker, 1.0, uCollapseV);
          float lineGlow = exp(-pow((uv.y - 0.5) / max(0.008, sy * 0.65), 2.0)) * step(abs(uv.x - 0.5), sx * 0.5 + 0.02);
          float dotGlow = exp(-(pow((uv.x - 0.5) / 0.055, 2.0) + pow((uv.y - 0.5) / 0.095, 2.0)));
          vec3 onCol = mix(pic, vec3(1.0, 0.95, 0.86), clamp(uCollapseV * 0.78 + uCollapseH * 0.22, 0.0, 1.0));
          vec3 screenCol = mix(glassCol, onCol, inBounds * (1.0 - uPowerOff));
          screenCol += vec3(1.0, 0.93, 0.80) * lineGlow * smoothstep(0.25, 0.92, uCollapseV) * (1.0 - uPowerOff) * 1.45;
          screenCol += vec3(1.0, 0.96, 0.88) * dotGlow * smoothstep(0.35, 0.98, uCollapseH) * (1.0 - smoothstep(0.75, 1.0, uPowerOff)) * 2.2;
          screenCol += (vec3(0.22, 0.16, 0.09) * lampGlow + vec3(0.14, 0.15, 0.18) * sweep) * uGlare * 0.28;
          gl_FragColor = vec4(screenCol, 1.0);
        }
      `
    });
  }

  function buildFurnishedRoom(THREE, scene, envTex) {
    const walnutTex = makeWoodTex(THREE, 'tv4dwalnut:v1', '#5c3318', '#291408', 2);
    const floorTex = makeWoodTex(THREE, 'tv4dfloor:v1', '#3d2413', '#1a0d06', 5);
    floorTex.repeat.set(4, 4);
    const brickTex = makeBrickTex(THREE);
    const woodMat = new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.44, metalness: 0.06, envMap: envTex, envMapIntensity: 0.55 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xcfa455, roughness: 0.26, metalness: 0.88 });
    const wallMat = new THREE.MeshStandardMaterial({ map: makeWallPanelTex(THREE), roughness: 0.78, metalness: 0.02, emissive: new THREE.Color('#422e1b'), emissiveIntensity: 0.36 });
    const sideWallMat = new THREE.MeshStandardMaterial({ color: 0x3b2819, roughness: 0.84, metalness: 0.02, emissive: new THREE.Color('#22150b'), emissiveIntensity: 0.30 });

    // 1. 360° Architecture Shell (Walls, Trim, Floor, Ceiling Coffer Beams, Area Rug)
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(540, 310), wallMat);
    wall.position.set(0, 120, -148); wall.receiveShadow = true; scene.add(wall);
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(520, 310), sideWallMat);
    leftWall.rotation.y = Math.PI / 2; leftWall.position.set(-220, 120, 40); leftWall.receiveShadow = true; scene.add(leftWall);
    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(520, 310), sideWallMat);
    rightWall.rotation.y = -Math.PI / 2; rightWall.position.set(220, 120, 40); rightWall.receiveShadow = true; scene.add(rightWall);
    const rearWall = new THREE.Mesh(new THREE.PlaneGeometry(540, 310), sideWallMat);
    rearWall.rotation.y = Math.PI; rearWall.position.set(0, 120, 280); rearWall.receiveShadow = true; scene.add(rearWall);
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(540, 520), new THREE.MeshStandardMaterial({ color: 0x201710, roughness: 0.92 }));
    ceiling.rotation.x = Math.PI / 2; ceiling.position.set(0, 255, 60); scene.add(ceiling);
    for (const bz of [-80, 10, 100, 190]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(520, 10, 12), woodMat);
      beam.position.set(0, 250, bz); scene.add(beam);
    }

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(540, 520),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.54, metalness: 0.08, envMap: envTex, envMapIntensity: 0.45 })
    );
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 40); floor.receiveShadow = true; scene.add(floor);
    const rug = new THREE.Mesh(new THREE.BoxGeometry(285, 1.2, 200), new THREE.MeshStandardMaterial({ map: makeRugTex(THREE), roughness: 0.94 }));
    rug.position.set(-10, 0.6, -5); rug.receiveShadow = true; scene.add(rug);
    for (const [bx, bz, bw, bd, ry] of [[0, -146, 540, 4, 0], [0, 278, 540, 4, 0], [-218, 40, 4, 520, 0], [218, 40, 4, 520, 0]]) {
      const bb = new THREE.Mesh(new THREE.BoxGeometry(bw, 12, bd), new THREE.MeshStandardMaterial({ color: 0x1a100a, roughness: 0.68 }));
      bb.position.set(bx, 6, bz); bb.rotation.y = ry; scene.add(bb);
    }

    // 2. Left Wall Open Fireplace Hearth + Glowing Embers + Walnut Mantel + Bookshelf
    const brickMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.88 });
    for (const [pz, wd] of [[-70, 24], [-2, 24]]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(28, 74, wd), brickMat);
      pillar.position.set(-206, 37, pz); pillar.castShadow = true; pillar.receiveShadow = true; scene.add(pillar);
    }
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(28, 76, 92), brickMat);
    chimney.position.set(-206, 114, -36); chimney.castShadow = true; scene.add(chimney);
    const fireboxBack = new THREE.Mesh(new THREE.BoxGeometry(4, 52, 46), new THREE.MeshStandardMaterial({ color: 0x160904, roughness: 0.95 }));
    fireboxBack.position.set(-216, 26, -36); scene.add(fireboxBack);
    const mantel = new THREE.Mesh(new THREE.BoxGeometry(34, 6, 102), woodMat);
    mantel.position.set(-202, 74, -36); mantel.castShadow = true; scene.add(mantel);
    const hearthStep = new THREE.Mesh(new THREE.BoxGeometry(40, 4, 104), new THREE.MeshStandardMaterial({ color: 0x26211e, roughness: 0.65 }));
    hearthStep.position.set(-196, 2, -36); hearthStep.receiveShadow = true; scene.add(hearthStep);
    const emberBed = new THREE.Mesh(new THREE.BoxGeometry(16, 3, 38), new THREE.MeshBasicMaterial({ color: 0xd9480f }));
    emberBed.position.set(-194, 5, -36); scene.add(emberBed);
    const logMat = new THREE.MeshStandardMaterial({ color: 0x22130b, roughness: 0.95 });
    for (const lz of [-44, -36, -28]) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 30, 8), logMat);
      log.rotation.x = Math.PI / 2; log.position.set(-193, 9, lz); scene.add(log);
    }
    const flames = [];
    for (let i = 0; i < 8; i++) {
      const fMat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xff7b1c : 0xffbe3b, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
      const fl = new THREE.Mesh(new THREE.ConeGeometry(4.8 - i * 0.3, 22 + (i % 3) * 4, 8), fMat);
      fl.position.set(-192 + (i % 2) * 2.5, 20, -48 + i * 3.4);
      scene.add(fl);
      flames.push({ mesh: fl, mat: fMat, baseY: 20, phase: i * 1.3 });
    }
    const fireLight = new THREE.PointLight(0xff7d26, 1.55, 360, 1.5);
    fireLight.position.set(-174, 30, -36);
    fireLight.castShadow = true;
    if (fireLight.shadow) { fireLight.shadow.mapSize.width = 512; fireLight.shadow.mapSize.height = 512; fireLight.shadow.bias = -0.002; }
    scene.add(fireLight);

    // Tall Bookshelf beside Fireplace (x=-210, z=68)
    const shelfCase = new THREE.Mesh(new THREE.BoxGeometry(26, 165, 86), woodMat);
    shelfCase.position.set(-207, 82, 68); shelfCase.castShadow = true; scene.add(shelfCase);
    const bookColors = [0x7c2d12, 0x1e3a5f, 0x3f6212, 0x713f12, 0x581c87, 0x991b1b, 0x334155];
    for (let row = 0; row < 4; row++) {
      const sy = 26 + row * 34;
      const shPlank = new THREE.Mesh(new THREE.BoxGeometry(28, 3, 84), woodMat);
      shPlank.position.set(-205, sy, 68); scene.add(shPlank);
      for (let b = 0; b < 9; b++) {
        const bh = 15 + ((row * 5 + b * 3) % 8);
        const bk = new THREE.Mesh(new THREE.BoxGeometry(15, bh, 4.8), new THREE.MeshStandardMaterial({ color: bookColors[(row + b) % bookColors.length], roughness: 0.78 }));
        bk.position.set(-200, sy + 1.5 + bh * 0.5, 34 + b * 7.2);
        scene.add(bk);
      }
    }

    // 3. Right Wall Window + 4D Snowflakes + Swaying Curtains + Acoustic Slats
    const windowGlow = new THREE.Mesh(new THREE.PlaneGeometry(116, 158), new THREE.MeshBasicMaterial({ color: 0x0c1728 }));
    windowGlow.rotation.y = -Math.PI / 2; windowGlow.position.set(219, 122, -32); scene.add(windowGlow);
    const winTrimMat = new THREE.MeshStandardMaterial({ color: 0x3b2616, roughness: 0.62 });
    for (const wz of [-90, -32, 26]) {
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(3, 162, 3.5), winTrimMat);
      vBar.position.set(216.5, 122, wz); scene.add(vBar);
    }
    for (const wy of [44, 122, 200]) {
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(3, 3.5, 120), winTrimMat);
      hBar.position.set(216.5, wy, -32); scene.add(hBar);
    }
    const snowflakes = [];
    const snowMat = new THREE.MeshBasicMaterial({ color: 0xe2eefc, transparent: true, opacity: 0.75 });
    const snowGeo = new THREE.SphereGeometry(0.75, 5, 5);
    for (let i = 0; i < 90; i++) {
      const sf = new THREE.Mesh(snowGeo, snowMat);
      const sx = 217.6, sy0 = 48 + noise(i * 3.1) * 145, sz0 = -86 + noise(i * 7.7) * 108;
      sf.position.set(sx, sy0, sz0);
      scene.add(sf);
      snowflakes.push({ mesh: sf, y0: sy0, z0: sz0, spd: 8 + (i % 5) * 3, ph: i * 0.9 });
    }
    const curtainMat = new THREE.MeshStandardMaterial({ color: 0x624933, roughness: 0.88, side: THREE.DoubleSide });
    const curtains = [];
    for (let c = 0; c < 6; c++) {
      const fold = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.4, 184, 10), curtainMat);
      const cz0 = -102 + c * 10 + (c >= 3 ? 78 : 0);
      fold.position.set(211, 98, cz0);
      scene.add(fold);
      curtains.push({ mesh: fold, z0: cz0, ph: c * 0.8 });
    }
    for (let s = 0; s < 14; s++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(2.5, 220, 4.5), woodMat);
      slat.position.set(217, 120, 56 + s * 10); scene.add(slat);
    }

    // 4. Sofa, Coffee Table + Steaming Christmas Mug + Accent Armchair + Rear Credenza + Wall Clock + Chandelier!
    const sofaGroup = new THREE.Group();
    const sofaTex = makeTex(THREE, 'tv4dsofa:v1', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#2d292f'; ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 3) { ctx.fillStyle = y % 6 === 0 ? 'rgba(255,245,235,0.035)' : 'rgba(10,8,12,0.08)'; ctx.fillRect(0, y, w, 1.5); }
      for (let x = 0; x < w; x += 3) { ctx.fillStyle = x % 6 === 0 ? 'rgba(255,240,225,0.025)' : 'rgba(0,0,0,0.06)'; ctx.fillRect(x, 0, 1.5, h); }
    }, { repeat: [4, 4] });
    const sofaMat = new THREE.MeshStandardMaterial({ map: sofaTex, roughness: 0.92, metalness: 0.01 });
    const sofaLegMat = new THREE.MeshStandardMaterial({ color: 0x3b2210, roughness: 0.45 });
    for (const [lx, lz] of [[-120, -14], [58, -14], [-120, 54], [58, 54]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 1.5, 8, 10), sofaLegMat);
      leg.position.set(lx, 4, lz); leg.castShadow = true; sofaGroup.add(leg);
    }
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(196, 10, 74), sofaMat);
    sofaBase.position.set(-30, 9.5, 24); sofaBase.castShadow = true; sofaBase.receiveShadow = true; sofaGroup.add(sofaBase);
    for (const cx of [-91, -30, 31]) {
      const cush = new THREE.Mesh(new THREE.BoxGeometry(58, 7.0, 66), sofaMat);
      cush.position.set(cx, 15.0, 21); cush.castShadow = true; cush.receiveShadow = true; sofaGroup.add(cush);
      const backCush = new THREE.Mesh(new THREE.BoxGeometry(58, 30, 16), sofaMat);
      backCush.position.set(cx, 35, 50); backCush.rotation.x = 0.14; backCush.castShadow = true; backCush.receiveShadow = true; sofaGroup.add(backCush);
    }
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(196, 36, 14), sofaMat);
    sofaBack.position.set(-30, 31, 56); sofaBack.castShadow = true; sofaBack.receiveShadow = true; sofaGroup.add(sofaBack);
    for (const ax of [-121, 61]) {
      const armRest = new THREE.Mesh(new THREE.BoxGeometry(14, 26, 76), sofaMat);
      armRest.position.set(ax, 21, 24); armRest.castShadow = true; sofaGroup.add(armRest);
    }
    const throwPillow = new THREE.Mesh(new THREE.SphereGeometry(12, 16, 14), new THREE.MeshStandardMaterial({ color: 0x7a3420, roughness: 0.88 }));
    throwPillow.scale.set(0.45, 0.95, 0.95); throwPillow.position.set(44, 30, 34); throwPillow.rotation.set(0.18, -0.35, -0.22); throwPillow.castShadow = true; sofaGroup.add(throwPillow);
    scene.add(sofaGroup);

    // Mid-Room Walnut Coffee Table + Steaming 4D Mug + Art Book
    const ctTop = new THREE.Mesh(new THREE.BoxGeometry(92, 3.2, 48), woodMat);
    ctTop.position.set(-22, 19, -46); ctTop.castShadow = true; ctTop.receiveShadow = true; scene.add(ctTop);
    for (const [tx, tz] of [[-62, -64], [18, -64], [-62, -28], [18, -28]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.0, 18, 8), woodMat);
      leg.position.set(tx, 9.5, tz); leg.castShadow = true; scene.add(leg);
    }
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 2.8, 7.2, 16), new THREE.MeshStandardMaterial({ color: 0xa62626, roughness: 0.35 }));
    mug.position.set(-4, 24.2, -40); mug.castShadow = true; scene.add(mug);
    const coffeeTop = new THREE.Mesh(new THREE.CircleGeometry(2.8, 16), new THREE.MeshStandardMaterial({ color: 0x2a1409, roughness: 0.18 }));
    coffeeTop.rotation.x = -Math.PI / 2; coffeeTop.position.set(-4, 27.9, -40); scene.add(coffeeTop);
    const artBook = new THREE.Mesh(new THREE.BoxGeometry(20, 2.2, 15), new THREE.MeshStandardMaterial({ color: 0xd8cfc2, roughness: 0.72 }));
    artBook.position.set(-34, 21.8, -48); artBook.rotation.y = 0.16; artBook.castShadow = true; scene.add(artBook);
    const steamPuffs = [];
    for (let s = 0; s < 5; s++) {
      const stMat = new THREE.MeshBasicMaterial({ color: 0xfff5e8, transparent: true, opacity: 0.16, depthWrite: false });
      const st = new THREE.Mesh(new THREE.SphereGeometry(1.5 + s * 0.35, 8, 8), stMat);
      st.position.set(-4, 30 + s * 3.2, -40);
      scene.add(st);
      steamPuffs.push({ mesh: st, mat: stMat, idx: s });
    }

    // Cognac Leather Accent Armchair near Fireplace (`x=-155, z=36`) + Fire Garland + Rear Lounge Sideboard + Ticking Clock!
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x623118, roughness: 0.56 });
    const chairGroup = new THREE.Group();
    const chairCush = new THREE.Mesh(new THREE.CylinderGeometry(20, 21, 10, 16), leatherMat);
    chairCush.scale.set(1.1, 1.0, 1.0); chairCush.position.set(0, 14, 0); chairCush.castShadow = true; chairGroup.add(chairCush);
    const chairBack = new THREE.Mesh(new THREE.CylinderGeometry(18, 20, 28, 16, 1, false, Math.PI * 0.25, Math.PI * 0.5), leatherMat);
    chairBack.position.set(0, 28, 0); chairBack.castShadow = true; chairGroup.add(chairBack);
    chairGroup.position.set(-148, 0, 48); chairGroup.rotation.y = 2.35; scene.add(chairGroup);
    // Clustered evergreen mantel pine boughs + warm fairy bulbs above brick fireplace
    const boughMat = new THREE.MeshStandardMaterial({ color: 0x0b1f0d, roughness: 0.95 });
    for (let gi = 0; gi < 18; gi++) {
      const bg = new THREE.Mesh(new THREE.DodecahedronGeometry(3.0 + (gi % 2) * 0.6, 0), boughMat);
      bg.scale.set(1.1, 0.7, 1.6);
      bg.position.set(-185, 77.5 + (gi % 3) * 0.4, -78 + gi * 4.9); scene.add(bg);
      if (gi % 2 === 0) {
        const gb = new THREE.Mesh(new THREE.SphereGeometry(0.85, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffd478 }));
        gb.position.set(-182.2, 78 + Math.sin(gi * 1.7) * 1.2, -77 + gi * 4.9); scene.add(gb);
      }
    }
    for (const cz of [-68, -4]) {
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.6, 14, 10), brassMat);
      candle.position.set(-196, 84, cz); scene.add(candle);
      const cFlame = new THREE.Mesh(new THREE.SphereGeometry(1.4, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffd26a }));
      cFlame.position.set(-196, 92, cz); scene.add(cFlame);
    }

    const rearSideboard = new THREE.Mesh(new THREE.BoxGeometry(165, 38, 42), woodMat);
    rearSideboard.position.set(15, 20, 245); rearSideboard.castShadow = true; rearSideboard.receiveShadow = true; scene.add(rearSideboard);
    for (const [fx, fcol] of [[-26, 0x9c6e44], [56, 0x4b6a58]]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(64, 52, 3), new THREE.MeshStandardMaterial({ color: 0x1a120b, roughness: 0.45 }));
      frame.position.set(fx, 134, 276); scene.add(frame);
      const art = new THREE.Mesh(new THREE.PlaneGeometry(56, 44), new THREE.MeshStandardMaterial({ color: fcol, roughness: 0.85 }));
      art.rotation.y = Math.PI; art.position.set(fx, 134, 274); scene.add(art);
    }
    const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 2.5, 28), new THREE.MeshStandardMaterial({ color: 0xe8dfd1, roughness: 0.5 }));
    clockFace.rotation.x = Math.PI / 2; clockFace.position.set(-125, 146, 276); scene.add(clockFace);
    const clockHand = new THREE.Mesh(new THREE.BoxGeometry(1.2, 12, 1), new THREE.MeshStandardMaterial({ color: 0x111111 }));
    clockHand.position.set(-125, 146, 273.8); scene.add(clockHand);

    // Chandelier Pendant & 4D Drifting Dust Motes
    const chandStem = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 46, 10), brassMat);
    chandStem.position.set(0, 232, 20); scene.add(chandStem);
    const chandRing = new THREE.Mesh(new THREE.TorusGeometry(28, 1.8, 12, 36), brassMat);
    chandRing.rotation.x = Math.PI / 2; chandRing.position.set(0, 208, 20); scene.add(chandRing);
    for (let b = 0; b < 6; b++) {
      const ba = (b / 6) * Math.PI * 2;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(2.6, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffe4ad }));
      bulb.position.set(Math.cos(ba) * 28, 211, 20 + Math.sin(ba) * 28);
      scene.add(bulb);
    }
    const dustMotes = [];
    const dustMat = new THREE.MeshBasicMaterial({ color: 0xffdfab, transparent: true, opacity: 0.32, depthWrite: false });
    const dustGeo = new THREE.SphereGeometry(0.45, 5, 5);
    for (let d = 0; d < 65; d++) {
      const dm = new THREE.Mesh(dustGeo, dustMat);
      const x0 = -150 + noise(d * 2.3) * 300, y0 = 28 + noise(d * 4.7) * 160, z0 = -100 + noise(d * 8.1) * 250;
      dm.position.set(x0, y0, z0); scene.add(dm);
      dustMotes.push({ mesh: dm, x0, y0, z0, ph: d * 1.1 });
    }

    // Main Walnut Console Cabinet (z = -118) + Set-Top Box + Framed Left Wall Art
    const artFrame = new THREE.Mesh(new THREE.BoxGeometry(2.5, 62, 48), new THREE.MeshStandardMaterial({ color: 0x1a120b, roughness: 0.45 }));
    artFrame.position.set(-218, 138, -110); scene.add(artFrame);
    const artCanvas = new THREE.Mesh(new THREE.PlaneGeometry(42, 56), new THREE.MeshStandardMaterial({ color: 0xc28e54, roughness: 0.82 }));
    artCanvas.rotation.y = Math.PI / 2; artCanvas.position.set(-216.5, 138, -110); scene.add(artCanvas);

    const consoleGroup = new THREE.Group();
    const consoleBody = new THREE.Mesh(new THREE.BoxGeometry(278, 36, 48), woodMat);
    consoleBody.position.set(22, 22, -118); consoleBody.castShadow = true; consoleBody.receiveShadow = true; consoleGroup.add(consoleBody);
    const consoleTop = new THREE.Mesh(new THREE.BoxGeometry(284, 3.6, 52), woodMat);
    consoleTop.position.set(22, 41.2, -118); consoleTop.receiveShadow = true; consoleGroup.add(consoleTop);
    const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(74, 18, 2), new THREE.MeshStandardMaterial({ color: 0x0b0705, roughness: 0.9 }));
    shelfBack.position.set(16, 26, -96.5); consoleGroup.add(shelfBack);
    for (const dx of [-66, 98]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(92, 24, 1.5), woodMat);
      panel.position.set(dx, 24, -93.8); consoleGroup.add(panel);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(16, 1.5, 2.2), brassMat);
      handle.position.set(dx, 26, -92.4); consoleGroup.add(handle);
    }
    const boxMesh = new THREE.Mesh(new THREE.BoxGeometry(42, 6.2, 24), new THREE.MeshStandardMaterial({ color: 0x0e0f14, roughness: 0.36, metalness: 0.45 }));
    boxMesh.position.set(16, 22.8, -102); consoleGroup.add(boxMesh);
    const boxLed = new THREE.Mesh(new THREE.SphereGeometry(0.68, 8, 8), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    boxLed.position.set(28, 23.0, -89.8); consoleGroup.add(boxLed);
    scene.add(consoleGroup);

    // Widescreen TV + V-Legs + Screen + Standby LED
    const tvGroup = new THREE.Group();
    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x060608, roughness: 0.24, metalness: 0.65, envMap: envTex, envMapIntensity: 0.72 });
    const tvBody = new THREE.Mesh(new THREE.BoxGeometry(212, 118, 3.8), bezelMat);
    tvBody.position.set(14, 108, -124); tvBody.castShadow = true; tvGroup.add(tvBody);
    for (const fx of [-72, 100]) {
      const legFront = new THREE.Mesh(new THREE.BoxGeometry(2.4, 8.6, 2.2), bezelMat);
      legFront.position.set(fx, 46.8, -120.5); legFront.rotation.x = 0.42; tvGroup.add(legFront);
      const legBack = new THREE.Mesh(new THREE.BoxGeometry(2.4, 8.6, 2.2), bezelMat);
      legBack.position.set(fx, 46.8, -127.5); legBack.rotation.x = -0.42; tvGroup.add(legBack);
      const brace = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 13.5), bezelMat);
      brace.position.set(fx, 43.9, -124); tvGroup.add(brace);
    }
    const screenMat = createScreenShaderMat(THREE, null);
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(206, 112.5), screenMat);
    screenMesh.position.set(14, 108.2, -122.0); tvGroup.add(screenMesh);
    const standbyMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.0 });
    const standbyLed = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 10), standbyMat);
    standbyLed.position.set(106, 50.6, -121.8); tvGroup.add(standbyLed);
    scene.add(tvGroup);

    // Golden Floor Lamp + Lush Botanical Plant
    const lampGroup = new THREE.Group();
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b2a16, roughness: 0.36, metalness: 0.78 });
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 10.5, 3.0, 20), stemMat);
    lampBase.position.set(158, 44.5, -110); lampGroup.add(lampBase);
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 62, 12), stemMat);
    lampStem.position.set(158, 74, -110); lampGroup.add(lampStem);
    const lampShadeTex = makeTex(THREE, 'tv4dlamp:v1', 256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, '#c2690c'); g.addColorStop(0.35, '#df8a14'); g.addColorStop(0.65, '#f0a620'); g.addColorStop(1.0, '#b55f08');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(60, 24, 2, 0.08)';
      for (let x = 0; x < w; x += 6) ctx.fillRect(x, 0, 2, h);
    });
    const lampShadeMat = new THREE.MeshStandardMaterial({ map: lampShadeTex, color: 0xffe0b2, emissiveMap: lampShadeTex, emissive: 0xff9d1c, emissiveIntensity: 0.76, roughness: 0.88, side: THREE.DoubleSide });
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(20.5, 29.0, 48, 28, 1, true), lampShadeMat);
    lampShade.position.set(160, 100, -110); lampGroup.add(lampShade);
    scene.add(lampGroup);

    const plantGroup = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(9.0, 6.4, 13.0, 20), new THREE.MeshStandardMaterial({ color: 0x2c1d12, roughness: 0.62 }));
    pot.position.set(134, 49.0, -108); plantGroup.add(pot);
    const soil = new THREE.Mesh(new THREE.CircleGeometry(8.4, 18), new THREE.MeshStandardMaterial({ color: 0x160e07, roughness: 0.96 }));
    soil.rotation.x = -Math.PI / 2; soil.position.set(134, 55.4, -108); plantGroup.add(soil);
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x1e3b10, roughness: 0.62, side: THREE.DoubleSide });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x2e5418, roughness: 0.66, side: THREE.DoubleSide });
    const petalMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x5c3406, emissiveIntensity: 0.22, roughness: 0.68, side: THREE.DoubleSide });
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + (i % 3) * 0.14;
      const tier = i % 3;
      const leaf = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 15.0 + tier * 2.5, 1, 3), i % 2 === 0 ? leafMat1 : leafMat2);
      const rad = 2.8 + tier * 2.3;
      leaf.position.set(134 + Math.cos(a) * rad, 59.0 + tier * 2.2, -108 + Math.sin(a) * rad);
      leaf.rotation.set(0.48 + tier * 0.22, -a + Math.PI / 2, (i % 2 === 0 ? 0.12 : -0.12));
      plantGroup.add(leaf);
    }
    for (let f = 0; f < 5; f++) {
      const fa = (f / 5) * Math.PI * 2 + 0.3;
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3, 0), petalMat);
      fl.position.set(134 + Math.cos(fa) * 5.2, 62.0 + (f % 2) * 2.6, -108 + Math.sin(fa) * 4.5);
      plantGroup.add(fl);
    }
    scene.add(plantGroup);

    return {
      screenMat, standbyMat, boxLed, lampShadeMat, flames, fireLight, snowflakes, snowMat,
      curtains, steamPuffs, clockHand, dustMotes, dustMat
    };
  }

  function applyWomanCustomizations(THREE, st, d) {
    const f = st.sc.f3dState;
    if (!f || !f.ready) return;

    const hairColHex = d.tv3dHairColor || '#231814';
    const hairRough = lerp(0.92, 0.28, clamp((Number(d.tv3dHairGloss ?? 34)) / 100));
    const tieHex = d.tv3dHairTieColor || '#161415';
    const skinHex = d.tv3dSkinTone || '#b98b6d';
    const earScale = clamp((Number(d.tv3dEarScale ?? 100)) / 100, 0.55, 1.50);
    const showEars = d.tv3dShowEars !== false;
    const ponyLenScale = clamp((Number(d.tv3dHairLength ?? 100)) / 100, 0.45, 1.45);

    const setLinearColor = (mat, hex) => {
      if (!mat || !mat.color) return;
      mat.color.set(hex);
      if (mat.color.convertSRGBToLinear) mat.color.convertSRGBToLinear();
    };

    for (const mat of f.hairMats) {
      setLinearColor(mat, hairColHex);
      mat.roughness = hairRough;
      mat.metalness = 0;
      mat.needsUpdate = true;
    }
    for (const mat of f.tieMats) setLinearColor(mat, tieHex);
    for (const mat of f.skinMats) {
      setLinearColor(mat, skinHex);
      // Skin should retain its diffuse texture under the warm room lighting.
      mat.metalness = 0;
      mat.roughness = Math.max(0.62, mat.roughness ?? 0.72);
    }

    for (const earMesh of f.earMeshes) {
      earMesh.visible = showEars;
      if (earMesh.geometry && earMesh.userData.origPos && earMesh.userData.earPivot) {
        if (Math.abs((earMesh.userData.lastScale || 1) - earScale) > 0.004) {
          const pos = earMesh.geometry.attributes.position;
          const orig = earMesh.userData.origPos;
          const pv = earMesh.userData.earPivot;
          for (let i = 0; i < pos.count; i++) {
            const i3 = i * 3;
            pos.array[i3] = pv[0] + (orig[i3] - pv[0]) * earScale;
            pos.array[i3 + 1] = pv[1] + (orig[i3 + 1] - pv[1]) * earScale;
            pos.array[i3 + 2] = pv[2] + (orig[i3 + 2] - pv[2]) * earScale;
          }
          pos.needsUpdate = true;
          earMesh.geometry.computeVertexNormals();
          earMesh.geometry.computeBoundingSphere();
          earMesh.userData.lastScale = earScale;
        }
      }
    }

    for (const lockMesh of f.hairLocksMeshes) {
      if (!lockMesh.geometry || !lockMesh.userData.origPos) continue;
      if (Math.abs((lockMesh.userData.lastLen || 1) - ponyLenScale) <= 0.004) continue;
      const pos = lockMesh.geometry.attributes.position;
      const orig = lockMesh.userData.origPos;
      const tieY = lockMesh.userData.tieY;
      const blendWidth = lockMesh.userData.blendWidth;
      for (let i = 0; i < pos.count; i++) {
        const j = i * 3;
        const y = orig[j + 1];
        // Blend the length change near the tie to preserve the gathered hair shape.
        const t = Math.min(1, Math.max(0, (tieY - y) / blendWidth));
        const weight = t * t * (3 - 2 * t);
        pos.array[j] = orig[j];
        pos.array[j + 1] = y + (y - tieY) * (ponyLenScale - 1) * weight;
        pos.array[j + 2] = orig[j + 2];
      }
      pos.needsUpdate = true;
      lockMesh.geometry.computeVertexNormals();
      lockMesh.geometry.computeBoundingSphere();
      lockMesh.userData.lastLen = ponyLenScale;
    }
  }

  function buildStage(THREE, data) {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c0806);
    scene.fog = new THREE.FogExp2(0x100b08, 0.0018);
    const camera = new THREE.PerspectiveCamera(40, 960 / 540, 1, 1600);
    const envTex = makeRoomEnvTex(THREE);
    const room = buildFurnishedRoom(THREE, scene, envTex);

    // Mode 2 ('3d-pro'): Cutout viewer
    const viewerGroup = new THREE.Group();
    const vLoader = new THREE.TextureLoader();
    const makeAlphaPlane = (url, w, h, x, y, z) => {
      const mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, color: new THREE.Color(0xc8b4a0) });
      vLoader.load(url, tex => { if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding; mat.map = tex; mat.needsUpdate = true; });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      mesh.position.set(x, y, z);
      return { mesh, mat };
    };
    const viewerBody = makeAlphaPlane('/assets/device-flythrough/viewer-reference-clean.webp', 202, 113.5, 2, 79, -16);
    viewerGroup.add(viewerBody.mesh);
    const remoteArm = new THREE.Group();
    remoteArm.position.set(16, 81, -10);
    const viewerHand = makeAlphaPlane('/assets/device-flythrough/viewer-hand-clean.webp', 158, 89, 0, 0, 0);
    remoteArm.add(viewerHand.mesh);
    const irMat = new THREE.MeshBasicMaterial({ color: 0xffd2b8, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false });
    const irPulse = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 12), irMat);
    irPulse.position.set(-12, 4, 2); remoteArm.add(irPulse);
    viewerGroup.add(remoteArm);
    scene.add(viewerGroup);

    // Mode 3 ('full-3d'): Rebuilt Rigged 3D Woman with named editable meshes!
    const full3dGroup = new THREE.Group();
    full3dGroup.visible = false;
    const f3dState = {
      ready: false, rigRoot: null, bones: {}, restQ: {}, irMat: null, irMesh: null, remoteMesh: null,
      hairMats: [], tieMats: [], skinMats: [], earMeshes: [], hairLocksMeshes: []
    };
    if (THREE.GLTFLoader) {
      new THREE.GLTFLoader().load('/assets/power-meeting-3d/tv-woman-rigged.glb', gltf => {
        const model = gltf.scene;
        const hairMatSet = new Set(), tieMatSet = new Set(), skinMatSet = new Set();
        model.traverse(node => {
          if (node.isMesh) {
            node.castShadow = true;
            node.receiveShadow = true;
            if (node.isSkinnedMesh) node.frustumCulled = false;
            const nName = node.name || '';
            if (nName.includes('RemoteControl')) f3dState.remoteMesh = node;
            const mats = Array.isArray(node.material) ? node.material : [node.material];
            // Match multi-material split primitives by BOTH node name and material name!
            mats.forEach(m => {
              if (!m) return;
              const mn = m.name || '';
              if (mn.includes('RavenHair') || mn.includes('girl hair')) {
                m.side = THREE.DoubleSide;
                hairMatSet.add(m);
              } else if (mn.includes('HairTie')) {
                tieMatSet.add(m);
              } else if (mn.includes('WomanBodySkin') || mn.includes('WomanSkin') || mn.includes('WomanEar') || mn.includes('WomanHead')) {
                skinMatSet.add(m);
              } else if (mn.includes('NavyShirt') || mn.includes('DarkPants')) {
                m.side = THREE.DoubleSide;
              }
            });
            if (nName.includes('HairScalp') || nName.includes('HairLocks') || nName.includes('HairPony')) {
              mats.forEach(m => { if (m) { m.transparent = false; m.alphaTest = 0.32; m.depthWrite = true; m.side = THREE.DoubleSide; hairMatSet.add(m); } });
              if ((nName.includes('HairLocks') || nName.includes('HairPony')) && node.geometry?.attributes?.position) {
                node.geometry = node.geometry.clone();
                node.geometry.computeBoundingBox();
                const bounds = node.geometry.boundingBox;
                const extent = bounds.max.y - bounds.min.y;
                node.userData.tieY = bounds.max.y - extent * 0.12;
                node.userData.blendWidth = Math.max(extent * 0.18, 0.001);
                node.userData.origPos = new Float32Array(node.geometry.attributes.position.array);
                node.userData.lastLen = 1.0;
                f3dState.hairLocksMeshes.push(node);
              }
            } else if (nName.includes('HairTie')) {
              mats.forEach(m => { if (m) tieMatSet.add(m); });
            } else if (nName.includes('Ear')) {
              f3dState.earMeshes.push(node);
              mats.forEach(m => { if (m) skinMatSet.add(m); });
              if (node.geometry?.attributes?.position) {
                node.geometry = node.geometry.clone();
                const pa = node.geometry.attributes.position.array;
                let sx = 0, sy = 0, sz = 0, cnt = pa.length / 3;
                for (let i = 0; i < pa.length; i += 3) { sx += pa[i]; sy += pa[i + 1]; sz += pa[i + 2]; }
                node.userData.origPos = new Float32Array(pa);
                node.userData.earPivot = [sx / cnt, sy / cnt, sz / cnt];
                node.userData.lastScale = 1.0;
              }
            }
          }
          if (node.isBone) {
            f3dState.bones[node.name] = node;
            f3dState.restQ[node.name] = node.quaternion.clone();
          }
        });
        f3dState.hairMats = [...hairMatSet];
        f3dState.tieMats = [...tieMatSet];
        f3dState.skinMats = [...skinMatSet];
        model.scale.set(0.96, 0.96, 0.96);
        model.position.set(-36, -38.5, 42);
        model.rotation.y = -0.15;
        full3dGroup.add(model);
        f3dState.rigRoot = model;
        f3dState.ready = true;
        window.__tvFull3dReady = true;
      });
    }
    const ir3dMat = new THREE.MeshBasicMaterial({ color: 0xffd2b8, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false });
    const ir3d = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 12), ir3dMat);
    ir3d.position.set(-22, 65, -7); full3dGroup.add(ir3d);
    f3dState.irMat = ir3dMat;
    f3dState.irMesh = ir3d;
    scene.add(full3dGroup);

    // Physical lighting with cast shadows (TV + Lamp + Ceiling + Left/Front Hair Rim)
    const hemi = new THREE.HemisphereLight(0xffcf8a, 0x2a1508, 0.64);
    scene.add(hemi);
    const tvLight = new THREE.PointLight(0xffb462, 1.55, 420, 1.5);
    tvLight.position.set(14, 102, -78); tvLight.castShadow = true;
    if (tvLight.shadow) { tvLight.shadow.mapSize.width = 1024; tvLight.shadow.mapSize.height = 1024; tvLight.shadow.bias = -0.001; }
    scene.add(tvLight);
    const lampLight = new THREE.PointLight(0xff9e1a, 2.25, 380, 1.5);
    lampLight.position.set(148, 102, -92); lampLight.castShadow = true;
    if (lampLight.shadow) { lampLight.shadow.mapSize.width = 1024; lampLight.shadow.mapSize.height = 1024; lampLight.shadow.bias = -0.001; }
    scene.add(lampLight);
    const ceilingLight = new THREE.SpotLight(0xffd8a4, 0.96, 650, Math.PI * 0.48, 0.85, 1.0);
    ceilingLight.position.set(-18, 222, 56); ceilingLight.target.position.set(-14, 48, -28); ceilingLight.castShadow = true;
    if (ceilingLight.shadow) { ceilingLight.shadow.mapSize.width = 1024; ceilingLight.shadow.mapSize.height = 1024; ceilingLight.shadow.bias = -0.0008; }
    scene.add(ceilingLight); scene.add(ceilingLight.target);

    return {
      scene, camera, hemi, tvLight, lampLight, ceilingLight,
      viewerGroup, viewerBody, viewerHand, remoteArm, irMat,
      full3dGroup, f3dState,
      loadedUrl: '', texLoader: new THREE.TextureLoader(),
      ...room
    };
  }

  function renderToHost(host, data, time = 0, duration = 10) {
    if (!host || !window.THREE) return false;
    const d = { ...defaults, ...data };
    const THREE = window.THREE;
    let st = stages.get(host);
    if (!st) {
      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: false, antialias: true, preserveDrawingBuffer: true });
        renderer.setSize(960, 540, false);
        if (renderer.shadowMap) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap || 2; }
        if (THREE.ACESFilmicToneMapping) { renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08; }
        if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
      } catch { return false; }
      renderer.domElement.className = 'tv-3d-canvas';
      renderer.domElement.tabIndex = 0;
      renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:auto;cursor:grab;z-index:2;touch-action:none;outline:none;';
      const hud = document.createElement('div');
      hud.className = 'tv-3d-hud';
      hud.style.cssText = 'position:absolute;top:10px;right:10px;z-index:6;opacity:0.54;transition:opacity 0.2s ease;pointer-events:auto;display:flex;gap:4px;align-items:center;';
      hud.addEventListener('mouseenter', () => { hud.style.opacity = '1'; });
      hud.addEventListener('mouseleave', () => { hud.style.opacity = '0.54'; });
      const btnCss = 'display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:8px;background:rgba(14,13,20,0.68);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.09);color:#DDD9E6;font-size:11px;font-weight:500;cursor:pointer;';
      hud.innerHTML =
        `<button type="button" data-tv-view="face" style="${btnCss}">Face</button>` +
        `<button type="button" data-tv-view="hearth" style="${btnCss}">Room</button>` +
        `<button type="button" data-tv-cam-reset style="${btnCss}"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>Reset view</button>`;

      st = {
        renderer, hud, sc: buildStage(THREE, d),
        userCam: {
          active: false, dragging: false, lx: 0, ly: 0,
          px: 0, py: 88, pz: 106, yaw: 0, pitch: -0.02, keys: new Set(), raf: 0
        }
      };
      const el = renderer.domElement;
      const uc = st.userCam;
      const rerender = () => renderToHost(host, window.tplGetContextualData?.('tv-power-off') || d, st.lastT || 0, st.lastDur || 10);

      const enterFreeWalk = () => {
        if (!uc.active) {
          const cam = st.sc.camera;
          uc.px = cam.position.x; uc.py = cam.position.y; uc.pz = cam.position.z;
          const dir = new THREE.Vector3(); cam.getWorldDirection(dir);
          uc.yaw = Math.atan2(-dir.x, -dir.z);
          uc.pitch = Math.asin(clamp(dir.y, -0.95, 0.95));
          uc.active = true;
        }
      };

      el.addEventListener('pointerdown', e => {
        enterFreeWalk();
        uc.dragging = true; uc.lx = e.clientX; uc.ly = e.clientY;
        el.style.cursor = 'grabbing'; el.focus();
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      });
      el.addEventListener('pointermove', e => {
        if (!uc.dragging) return;
        uc.yaw -= (e.clientX - uc.lx) * 0.0055;
        uc.pitch = clamp(uc.pitch - (e.clientY - uc.ly) * 0.0045, -1.15, 1.15);
        uc.lx = e.clientX; uc.ly = e.clientY;
        rerender();
      });
      const end = () => { uc.dragging = false; el.style.cursor = 'grab'; };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
      el.addEventListener('wheel', e => {
        e.preventDefault(); enterFreeWalk();
        const step = -e.deltaY * 0.14;
        uc.px = clamp(uc.px - Math.sin(uc.yaw) * step, -195, 195);
        uc.pz = clamp(uc.pz - Math.cos(uc.yaw) * step, -108, 255);
        uc.py = clamp(uc.py + Math.sin(uc.pitch) * step, 24, 225);
        rerender();
      }, { passive: false });

      const walkLoop = () => {
        if (!uc.keys.size) { uc.raf = 0; return; }
        enterFreeWalk();
        const sp = uc.keys.has('ShiftLeft') || uc.keys.has('ShiftRight') ? 3.2 : 1.6;
        const fx = -Math.sin(uc.yaw), fz = -Math.cos(uc.yaw);
        const rx = Math.cos(uc.yaw), rz = -Math.sin(uc.yaw);
        if (uc.keys.has('KeyW') || uc.keys.has('ArrowUp')) { uc.px += fx * sp; uc.pz += fz * sp; }
        if (uc.keys.has('KeyS') || uc.keys.has('ArrowDown')) { uc.px -= fx * sp; uc.pz -= fz * sp; }
        if (uc.keys.has('KeyA') || uc.keys.has('ArrowLeft')) { uc.px -= rx * sp; uc.pz -= rz * sp; }
        if (uc.keys.has('KeyD') || uc.keys.has('ArrowRight')) { uc.px += rx * sp; uc.pz += rz * sp; }
        if (uc.keys.has('KeyE')) uc.py += sp * 0.8;
        if (uc.keys.has('KeyQ')) uc.py -= sp * 0.8;
        uc.px = clamp(uc.px, -195, 195); uc.pz = clamp(uc.pz, -108, 255); uc.py = clamp(uc.py, 24, 225);
        rerender();
        uc.raf = requestAnimationFrame(walkLoop);
      };
      el.addEventListener('keydown', e => {
        if (['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'].includes(e.code)) {
          e.preventDefault(); uc.keys.add(e.code);
          if (!uc.raf) uc.raf = requestAnimationFrame(walkLoop);
        }
      });
      el.addEventListener('keyup', e => uc.keys.delete(e.code));

      const jumpView = (px, py, pz, lx, ly, lz) => {
        uc.active = true; uc.px = px; uc.py = py; uc.pz = pz;
        const dx = lx - px, dy = ly - py, dz = lz - pz, len = Math.hypot(dx, dy, dz) || 1;
        uc.yaw = Math.atan2(-dx, -dz);
        uc.pitch = Math.asin(clamp(dy / len, -0.95, 0.95));
        rerender();
      };
      hud.querySelector('[data-tv-view="face"]')?.addEventListener('click', () => jumpView(12, 95, 32, -38, 94, 34));
      hud.querySelector('[data-tv-view="hearth"]')?.addEventListener('click', () => jumpView(125, 108, 165, -70, 74, -50));

      const reset = () => { uc.active = false; uc.keys.clear(); rerender(); };
      hud.querySelector('[data-tv-cam-reset]')?.addEventListener('click', reset);
      el.addEventListener('dblclick', reset);
      stages.set(host, st);
    }

    const sc = st.sc;
    st.lastT = time; st.lastDur = duration;
    if (!host.contains(st.renderer.domElement)) host.appendChild(st.renderer.domElement);
    if (!host.contains(st.hud)) host.appendChild(st.hud);
    st.renderer.domElement.style.display = '';
    st.hud.style.display = '';

    const screenUrl = d.screenUrl || '/assets/device-flythrough/santa-clean.webp';
    if (screenUrl && sc.loadedUrl !== screenUrl) {
      sc.loadedUrl = screenUrl;
      sc.texLoader.load(screenUrl, tex => {
        if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
        sc.screenMat.uniforms.uMap.value = tex;
        sc.screenMat.uniforms.uHasMap.value = 1.0;
        if (tex.image?.width && tex.image?.height) sc.screenMat.uniforms.uImgAspect.value = tex.image.width / tex.image.height;
        st.renderer.render(sc.scene, sc.camera);
      });
    }

    const dur = Math.max(2, Number(duration) || 10);
    const p = clamp((time % (dur + 0.0001)) / dur);
    const shutAt = clamp((Number(d.shutdownAt ?? 48) || 48) / 100);
    const flashW = Math.max(0.04, clamp((Number(d.flashDuration ?? 18) || 18) / 100));
    const vStart = shutAt, vDur = flashW * 0.45, hStart = vStart + vDur * 0.72, hDur = flashW * 0.42, offStart = hStart + hDur * 0.85;
    const cV = smooth(clamp((p - vStart) / Math.max(0.01, vDur)));
    const cH = smooth(clamp((p - hStart) / Math.max(0.01, hDur)));
    const pOff = smooth(clamp((p - offStart) / Math.max(0.01, flashW * 0.35)));

    sc.screenMat.uniforms.uCollapseV.value = cV;
    sc.screenMat.uniforms.uCollapseH.value = cH;
    sc.screenMat.uniforms.uPowerOff.value = pOff;
    sc.screenMat.uniforms.uGlare.value = clamp((Number(d.screenGlare ?? 22)) / 100);
    sc.screenMat.uniforms.uTime.value = time;

    // 4D Room Temporal Animations (Fireplace, Window Snow, Curtains, Coffee Steam, Clock, Dust Motes)
    const roomMul = clamp((Number(d.tv3dRoomLight ?? d.roomLight ?? 100)) / 100, 0.25, 1.8);
    const fireMul = clamp((Number(d.tv3dFireGlow ?? 88)) / 100);
    const snowMul = clamp((Number(d.tv3dSnowAmount ?? 75)) / 100);
    const lampOn = d.tv3dLampOn !== false;
    sc.lampLight.intensity = lampOn ? 2.15 * roomMul : 0.0;
    sc.lampShadeMat.emissiveIntensity = lampOn ? 0.76 * roomMul : 0.0;
    sc.tvLight.intensity = (1.0 - pOff * 0.92) * 1.48 * roomMul * (0.94 + 0.06 * Math.sin(time * 6.5));
    sc.hemi.intensity = (0.64 - pOff * 0.22) * Math.max(0.42, roomMul);
    if (sc.ceilingLight) sc.ceilingLight.intensity = (0.96 - pOff * 0.24) * Math.max(0.45, roomMul);
    if (sc.fireLight) {
      sc.fireLight.intensity = fireMul * (1.25 + 0.30 * Math.sin(time * 9.5) * Math.cos(time * 5.2));
      for (const fl of sc.flames) {
        const s = 0.78 + 0.34 * Math.sin(time * 11.0 + fl.phase);
        fl.mesh.scale.set(0.9 + 0.15 * Math.cos(time * 8 + fl.phase), s, 0.9);
        fl.mesh.position.y = fl.baseY + (s - 0.8) * 3.5;
        fl.mat.opacity = fireMul * (0.55 + 0.35 * Math.sin(time * 14 + fl.phase));
      }
    }
    if (sc.snowMat) sc.snowMat.opacity = snowMul * 0.78;
    for (const sf of sc.snowflakes) {
      sf.mesh.visible = snowMul > 0.02;
      const drop = (time * sf.spd) % 146;
      sf.mesh.position.y = 48 + ((sf.y0 - 48 - drop + 146) % 146);
      sf.mesh.position.z = sf.z0 + Math.sin(time * 1.6 + sf.ph) * 4.5;
    }
    for (const ct of sc.curtains) ct.mesh.position.z = ct.z0 + Math.sin(time * 0.9 + ct.ph) * 0.45;
    for (const stP of sc.steamPuffs) {
      const cyc = (time * 0.45 + stP.idx * 0.2) % 1.0;
      stP.mesh.position.y = 28.5 + cyc * 14.0;
      stP.mesh.position.x = -4 + Math.sin(time * 1.8 + stP.idx) * 1.4;
      stP.mat.opacity = (1.0 - cyc) * 0.14;
    }
    if (sc.clockHand) sc.clockHand.rotation.z = -time * (Math.PI / 30);
    for (const dm of sc.dustMotes) {
      dm.mesh.position.x = dm.x0 + Math.sin(time * 0.35 + dm.ph) * 4.0;
      dm.mesh.position.y = dm.y0 + Math.cos(time * 0.28 + dm.ph) * 2.5;
    }

    sc.standbyMat.opacity = d.tv3dStandbyLed !== false ? pOff * (0.65 + 0.35 * Math.sin(time * 2.4)) : 0.0;

    // Mode Switching & Editable Rigged 3D Woman
    const isFull3D = d.tvRenderMode === 'full-3d';
    const showViewer = d.tv3dShowViewer !== false;
    sc.viewerGroup.visible = showViewer && !isFull3D;
    if (sc.full3dGroup) sc.full3dGroup.visible = showViewer && isFull3D;

    const vLum = lerp(0.95, 0.36, pOff) * Math.max(0.45, roomMul);
    if (sc.viewerBody?.mat) sc.viewerBody.mat.color.setRGB(vLum, vLum * 0.94, vLum * 0.88);
    if (sc.viewerHand?.mat) sc.viewerHand.mat.color.setRGB(vLum, vLum * 0.94, vLum * 0.88);
    const pressWin = clamp(1.0 - Math.abs(p - (shutAt - 0.03)) / 0.06);
    sc.remoteArm.position.y = 81 + pressWin * 2.4 + Math.sin(time * 1.1) * 0.35;
    sc.remoteArm.rotation.z = pressWin * 0.03;
    sc.irMat.opacity = pressWin * 0.82;

    if (sc.f3dState?.ready) {
      applyWomanCustomizations(THREE, st, d);
      const b = sc.f3dState.bones, rq = sc.f3dState.restQ;
      const rotBone = (name, rx, ry, rz) => {
        if (!b[name] || !rq[name]) return;
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
        b[name].quaternion.copy(rq[name]).multiply(q);
      };
      rotBone('chest', Math.sin(time * 1.1) * 0.012, 0.02, 0);
      rotBone('spine03', Math.sin(time * 1.1) * 0.010, 0.01, 0);
      rotBone('head', 0.02 + Math.sin(time * 0.6) * 0.010, -0.02, 0);
      rotBone('upperarm01.R', Math.sin(time * 0.9) * 0.015, 0, 0);
      rotBone('forearmR', -0.14 - pressWin * 0.09, 0, 0);
      rotBone('lowerarm01.R', Math.sin(time * 1.1) * 0.025 - pressWin * 0.09, 0, 0);
      rotBone('handR', -0.06 - pressWin * 0.14, 0, 0);
      rotBone('wrist.R', Math.cos(time * 1.1) * 0.020 - pressWin * 0.14, 0, 0);
      // Thumb presses the remote's power button during the shutdown window, with a tiny idle settle otherwise
      rotBone('finger1-1.R', pressWin * 0.20 + Math.sin(time * 1.3) * 0.010, 0, 0);
      rotBone('finger1-2.R', pressWin * 0.42, 0, 0);
      rotBone('finger1-3.R', pressWin * 0.34, 0, 0);
    }
    if (sc.f3dState?.irMat) {
      sc.f3dState.irMat.opacity = pressWin * 0.88;
      if (sc.f3dState.irMesh && sc.f3dState.remoteMesh) {
        sc.f3dState.remoteMesh.updateWorldMatrix(true, false);
        const box = new THREE.Box3().setFromObject(sc.f3dState.remoteMesh);
        if (!box.isEmpty()) {
          const c = new THREE.Vector3();
          box.getCenter(c);
          // Front tip toward the TV (-Z edge of the remote bounding box)
          sc.f3dState.irMesh.position.set(c.x, c.y + 0.6, box.min.z - 0.6);
        }
      }
    }

    // Camera Positioning: Starts cleanly at default camera position; supports full 4D free walk/look!
    let cx = 2, cy = 86, cz = 104, lx = 4, ly = 84, lz = -124;
    if (d._debugCam) {
      cx = d._debugCam.cx; cy = d._debugCam.cy; cz = d._debugCam.cz;
      lx = d._debugCam.lx; ly = d._debugCam.ly; lz = d._debugCam.lz;
      sc.camera.position.set(cx, cy, cz);
      sc.camera.lookAt(lx, ly, lz);
    } else if (st.userCam.active) {
      const uc = st.userCam;
      sc.camera.position.set(uc.px, uc.py, uc.pz);
      sc.camera.rotation.order = 'YXZ';
      sc.camera.rotation.y = uc.yaw;
      sc.camera.rotation.x = uc.pitch;
      sc.camera.rotation.z = 0;
    } else {
      if (d.tv3dCamera === 'steady') { cx = 2; cy = 86; cz = 104; }
      else if (d.tv3dCamera === 'pan') { cx = Math.sin(p * Math.PI * 2) * 22; cy = 86; cz = 100; }
      else if (d.tv3dCamera === 'low') { cx = -4; cy = 68; cz = lerp(108, 86, smooth(p)); ly = 88; }
      else if (d.tv3dCamera === 'orbit') {
        const a = Math.sin(p * Math.PI * 2) * 0.22;
        cx = Math.sin(a) * 226; cz = -124 + Math.cos(a) * 226; cy = 86;
      } else {
        cx = lerp(0, 6, smooth(p));
        cy = lerp(88, 84, smooth(p));
        cz = lerp(106, 86, smooth(p));
      }
      sc.camera.position.set(cx, cy, cz);
      sc.camera.lookAt(lx, ly, lz);
    }
    st.renderer.render(sc.scene, sc.camera);
    return true;
  }

  function hideHost(host) {
    const st = stages.get(host);
    if (!st) return;
    if (st.renderer?.domElement) st.renderer.domElement.style.display = 'none';
    if (st.hud) st.hud.style.display = 'none';
  }

  window.TVPowerOff3D = { defaults, renderToHost, hideHost };
})();
