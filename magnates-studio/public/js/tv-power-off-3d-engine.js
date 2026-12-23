/* TV Power Off — 3D Pro Engine
 * Mirrors the Power Meeting dual-mode architecture:
 *   - 'cutout' : Original TV Power Off (2D cutout canvas, untouched)
 *   - '3d-pro' : Real Three.js cozy living room with sculpted walnut console,
 *                warm floor lamp, potted plant, viewer silhouette holding a
 *                remote control (with IR pulse), and a custom GLSL CRT/OLED
 *                power-off collapse shader driven by user-supplied screen media.
 */
(() => {
  'use strict';

  const defaults = {
    tvRenderMode: 'cutout', // 'cutout' | '3d-pro'
    tv3dCamera: 'push',     // 'push' | 'steady' | 'pan' | 'low' | 'orbit'
    tv3dLampOn: true,
    tv3dShowViewer: true,
    tv3dStandbyLed: true,
    tv3dRoomLight: 100
  };

  const clamp = v => Math.min(1, Math.max(0, v));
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

  function makeWalnutTex(THREE, key, baseHex, darkHex, seed = 1) {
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
    return makeTex(THREE, 'tv3dwall:v2', 512, 512, (ctx, w, h) => {
      // Warm cozy honey-amber wooden living room wall matching original reference RGB [68, 49, 31]!
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0.0, '#62442a');
      g.addColorStop(0.45, '#543922');
      g.addColorStop(0.85, '#6d4724');
      g.addColorStop(1.0, '#7d5022');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Subtle horizontal warm timber plank grain (no harsh dark vertical stripes!)
      for (let y = 0; y < h; y += 64) {
        ctx.fillStyle = 'rgba(32,16,6,0.12)';
        ctx.fillRect(0, y, w, 2);
        for (let i = 0; i < 18; i++) {
          const ly = y + noise(y * 0.13 + i * 5.7) * 62;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,204,132,0.04)' : 'rgba(38,18,6,0.06)';
          ctx.fillRect(0, ly, w, 1.5);
        }
      }
      // Warm ambient corner glow on right from golden yellow table lamp
      const lg = ctx.createRadialGradient(w * 0.92, h * 0.48, 8, w * 0.92, h * 0.48, w * 0.55);
      lg.addColorStop(0.0, 'rgba(255, 196, 86, 0.34)');
      lg.addColorStop(0.5, 'rgba(218, 138, 48, 0.14)');
      lg.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, w, h);
    }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  function makeRoomEnvTex(THREE) {
    const tex = makeTex(THREE, 'tv3denv:v1', 256, 128, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, '#120c08');
      g.addColorStop(0.45, '#2f1e12');
      g.addColorStop(1.0, '#0a0604');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      const lamp = ctx.createRadialGradient(w * 0.80, h * 0.42, 4, w * 0.80, h * 0.42, w * 0.20);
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
    return makeTex(THREE, 'tv3drug:v1', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#2d2520';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? 'rgba(255,220,180,0.06)' : 'rgba(15,10,8,0.12)';
        ctx.fillRect(0, y, w, 2);
      }
      ctx.strokeStyle = 'rgba(195,152,102,0.16)';
      ctx.lineWidth = 8;
      ctx.strokeRect(10, 10, w - 20, h - 20);
    });
  }

  function createScreenShaderMat(THREE, initTex) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: initTex },
        uHasMap: { value: initTex ? 1.0 : 0.0 },
        uImgAspect: { value: 1.3333 },
        uScreenAspect: { value: 206.0 / 112.5 },
        uCollapseV: { value: 0.0 },   // 0 = open, 1 = collapsed to thin horizontal beam
        uCollapseH: { value: 0.0 },   // 0 = full width, 1 = collapsed to bright center dot
        uPowerOff: { value: 0.0 },    // 0 = live ON, 1 = fully OFF smoked glass
        uGlare: { value: 0.22 },
        uTime: { value: 0.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uHasMap, uImgAspect, uScreenAspect, uCollapseV, uCollapseH, uPowerOff, uGlare, uTime;
        varying vec2 vUv;
        vec2 coverUv(vec2 p) {
          float ratio = uScreenAspect / max(0.1, uImgAspect);
          if (ratio > 1.0) {
            return vec2(p.x, (p.y - 0.5) / ratio + 0.5);
          }
          return vec2((p.x - 0.5) * ratio + 0.5, p.y);
        }
        void main() {
          vec2 uv = vUv;
          // Dark glossy smoked-glass reflection shown around collapsing beam & when TV is off
          float lampGlow = exp(-(pow((uv.x - 0.88) * 2.8, 2.0) + pow((uv.y - 0.56) * 2.1, 2.0)));
          float sweep = smoothstep(0.32, 0.0, abs((uv.x * 0.72 + uv.y * 0.45) - 0.58));
          vec3 glassCol = vec3(0.012, 0.013, 0.018) + vec3(0.18, 0.12, 0.06) * lampGlow * (0.35 + uGlare * 0.85) + vec3(0.10, 0.11, 0.14) * sweep * uGlare * 0.5;

          // CRT / OLED vertical-then-horizontal power-off collapse
          float sy = max(0.008, 1.0 - uCollapseV * 0.992);
          float sx = max(0.006, 1.0 - uCollapseH * 0.994);
          vec2 cuv = (uv - 0.5) / vec2(sx, sy) + 0.5;
          float inBounds = step(0.0, cuv.x) * step(cuv.x, 1.0) * step(0.0, cuv.y) * step(cuv.y, 1.0);

          // Sample live TV image using object-cover UV scaling (zero horizontal stretching!)
          vec2 suv = coverUv(clamp(cuv, 0.0, 1.0));
          vec3 pic = vec3(0.28, 0.14, 0.06) + vec3(0.55, 0.25, 0.05) * (1.0 - cuv.y);
          if (uHasMap > 0.5 && inBounds > 0.5) {
            pic = texture2D(uMap, clamp(suv, 0.0, 1.0)).rgb;
          }
          // Subtle living warmth & fireplace flicker when screen is ON
          float flicker = 0.96 + 0.04 * sin(uTime * 7.2) * sin(uTime * 3.1 + 1.4);
          pic *= mix(flicker, 1.0, uCollapseV);

          // Hot phosphor white-amber compression flare during collapse
          float lineGlow = exp(-pow((uv.y - 0.5) / max(0.008, sy * 0.65), 2.0)) * step(abs(uv.x - 0.5), sx * 0.5 + 0.02);
          float dotGlow = exp(-(pow((uv.x - 0.5) / 0.055, 2.0) + pow((uv.y - 0.5) / 0.095, 2.0)));
          vec3 onCol = mix(pic, vec3(1.0, 0.95, 0.86), clamp(uCollapseV * 0.78 + uCollapseH * 0.22, 0.0, 1.0));
          vec3 screenCol = mix(glassCol, onCol, inBounds * (1.0 - uPowerOff));
          screenCol += vec3(1.0, 0.93, 0.80) * lineGlow * smoothstep(0.25, 0.92, uCollapseV) * (1.0 - uPowerOff) * 1.45;
          screenCol += vec3(1.0, 0.96, 0.88) * dotGlow * smoothstep(0.35, 0.98, uCollapseH) * (1.0 - smoothstep(0.75, 1.0, uPowerOff)) * 2.2;
          // Crisp glass reflection overlay across live picture
          screenCol += (vec3(0.22, 0.16, 0.09) * lampGlow + vec3(0.14, 0.15, 0.18) * sweep) * uGlare * 0.28;
          gl_FragColor = vec4(screenCol, 1.0);
        }
      `
    });
  }

  function buildStage(THREE, data) {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c0806);
    scene.fog = new THREE.FogExp2(0x100b08, 0.0022);
    const camera = new THREE.PerspectiveCamera(40, 960 / 540, 1, 1400);

    const envTex = makeRoomEnvTex(THREE);
    const walnutTex = makeWalnutTex(THREE, 'tv3dwalnut:v3', '#5c3318', '#291408', 2);
    const floorTex = makeWalnutTex(THREE, 'tv3dfloor:v2', '#3d2413', '#1a0d06', 5);
    floorTex.repeat.set(3, 3);

    // Full 360° Enclosed Living Room (back, left, right w/ draped window, behind-camera wall & ceiling -> ZERO cardboard void!)
    const wallTex = makeWallPanelTex(THREE);
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex, roughness: 0.78, metalness: 0.02, emissive: new THREE.Color('#422e1b'), emissiveIntensity: 0.36
    });
    const sideWallMat = new THREE.MeshStandardMaterial({
      color: 0x3b2819, roughness: 0.84, metalness: 0.02, emissive: new THREE.Color('#1d1209'), emissiveIntensity: 0.25
    });

    const wall = new THREE.Mesh(new THREE.PlaneGeometry(540, 310), wallMat);
    wall.position.set(0, 120, -148);
    wall.receiveShadow = true;
    scene.add(wall);

    // Left enclosing wall + framed abstract wall print
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(520, 310), sideWallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-220, 120, 40);
    leftWall.receiveShadow = true;
    scene.add(leftWall);
    const artFrame = new THREE.Mesh(new THREE.BoxGeometry(2.5, 62, 48), new THREE.MeshStandardMaterial({ color: 0x1a120b, roughness: 0.45 }));
    artFrame.position.set(-218, 118, -45);
    scene.add(artFrame);
    const artCanvas = new THREE.Mesh(new THREE.PlaneGeometry(42, 56), new THREE.MeshStandardMaterial({ color: 0xc28e54, roughness: 0.82 }));
    artCanvas.rotation.y = Math.PI / 2;
    artCanvas.position.set(-216.5, 118, -45);
    scene.add(artCanvas);

    // Right enclosing wall + glowing curtained evening window past the yellow lamp!
    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(520, 310), sideWallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(220, 120, 40);
    rightWall.receiveShadow = true;
    scene.add(rightWall);
    const windowGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 155),
      new THREE.MeshBasicMaterial({ color: 0x101c2d })
    );
    windowGlow.rotation.y = -Math.PI / 2;
    windowGlow.position.set(218, 122, -32);
    scene.add(windowGlow);
    // Warm timber window frame & mullions + moonlit glass depth
    const winTrimMat = new THREE.MeshStandardMaterial({ color: 0x3b2616, roughness: 0.62 });
    for (const wz of [-87, -32, 23]) {
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(3, 158, 3.5), winTrimMat);
      vBar.position.set(216.5, 122, wz);
      scene.add(vBar);
    }
    for (const wy of [44, 122, 200]) {
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(3, 3.5, 114), winTrimMat);
      hBar.position.set(216.5, wy, -32);
      scene.add(hBar);
    }
    const curtainMat = new THREE.MeshStandardMaterial({ color: 0x5c422c, roughness: 0.88, side: THREE.DoubleSide });
    for (let c = 0; c < 6; c++) {
      const fold = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.2, 180, 10), curtainMat);
      fold.position.set(211, 98, -98 + c * 11 + (c >= 3 ? 68 : 0));
      scene.add(fold);
    }

    // Rear wall behind camera & cozy matte ceiling so 360° orbit always stays indoors
    const rearWall = new THREE.Mesh(new THREE.PlaneGeometry(540, 310), sideWallMat);
    rearWall.rotation.y = Math.PI;
    rearWall.position.set(0, 120, 280);
    scene.add(rearWall);
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(540, 520), new THREE.MeshStandardMaterial({ color: 0x1c140e, roughness: 0.92 }));
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 255, 60);
    scene.add(ceiling);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(540, 520),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.56, metalness: 0.08, envMap: envTex, envMapIntensity: 0.45 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 40);
    floor.receiveShadow = true;
    scene.add(floor);

    // Cozy woven living room area rug anchoring console & sofa
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(270, 1.2, 170),
      new THREE.MeshStandardMaterial({ map: makeRugTex(THREE), roughness: 0.94 })
    );
    rug.position.set(0, 0.6, -15);
    rug.receiveShadow = true;
    scene.add(rug);

    // Plush Mid-Century Charcoal-Linen 3-Cushion Sofa with walnut legs, back cushions & throw pillow!
    const sofaGroup = new THREE.Group();
    const sofaTex = makeTex(THREE, 'tv3dsofa:v1', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#2b272c';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 3) {
        ctx.fillStyle = y % 6 === 0 ? 'rgba(255,245,235,0.035)' : 'rgba(10,8,12,0.08)';
        ctx.fillRect(0, y, w, 1.5);
      }
      for (let x = 0; x < w; x += 3) {
        ctx.fillStyle = x % 6 === 0 ? 'rgba(255,240,225,0.025)' : 'rgba(0,0,0,0.06)';
        ctx.fillRect(x, 0, 1.5, h);
      }
    }, { repeat: [4, 4] });
    const sofaMat = new THREE.MeshStandardMaterial({ map: sofaTex, roughness: 0.92, metalness: 0.01 });
    const sofaLegMat = new THREE.MeshStandardMaterial({ color: 0x3b2210, roughness: 0.45 });
    for (const [lx, lz] of [[-120, -18], [58, -18], [-120, 48], [58, 48]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 1.5, 9, 10), sofaLegMat);
      leg.position.set(lx, 4.5, lz);
      leg.castShadow = true;
      sofaGroup.add(leg);
    }
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(196, 10, 74), sofaMat);
    sofaBase.position.set(-30, 9.5, 24);
    sofaBase.castShadow = true; sofaBase.receiveShadow = true;
    sofaGroup.add(sofaBase);
    for (const cx of [-91, -30, 31]) {
      const cush = new THREE.Mesh(new THREE.BoxGeometry(58, 7.0, 66), sofaMat);
      cush.position.set(cx, 15.0, 21);
      cush.castShadow = true; cush.receiveShadow = true;
      sofaGroup.add(cush);
      const backCush = new THREE.Mesh(new THREE.BoxGeometry(58, 30, 16), sofaMat);
      backCush.position.set(cx, 35, 50);
      backCush.rotation.x = 0.14;
      backCush.castShadow = true; backCush.receiveShadow = true;
      sofaGroup.add(backCush);
    }
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(196, 36, 14), sofaMat);
    sofaBack.position.set(-30, 31, 56);
    sofaBack.castShadow = true; sofaBack.receiveShadow = true;
    sofaGroup.add(sofaBack);
    for (const ax of [-121, 61]) {
      const armRest = new THREE.Mesh(new THREE.BoxGeometry(14, 26, 76), sofaMat);
      armRest.position.set(ax, 21, 24);
      armRest.castShadow = true;
      sofaGroup.add(armRest);
    }
    const throwPillow = new THREE.Mesh(
      new THREE.SphereGeometry(12, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0x6b3a24, roughness: 0.88 })
    );
    throwPillow.scale.set(0.45, 0.95, 0.95);
    throwPillow.position.set(44, 30, 34);
    throwPillow.rotation.set(0.18, -0.35, -0.22);
    throwPillow.castShadow = true;
    sofaGroup.add(throwPillow);
    scene.add(sofaGroup);

    const baseboard = new THREE.Mesh(
      new THREE.BoxGeometry(540, 12, 4),
      new THREE.MeshStandardMaterial({ color: 0x1a100a, roughness: 0.68 })
    );
    baseboard.position.set(0, 6, -146);
    scene.add(baseboard);

    // Sculpted Mid-Century Honey-Walnut TV Console Cabinet matching REF proportions!
    const consoleGroup = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.44, metalness: 0.06, envMap: envTex, envMapIntensity: 0.55 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xcfa455, roughness: 0.26, metalness: 0.88 });
    const consoleBody = new THREE.Mesh(new THREE.BoxGeometry(278, 36, 48), woodMat);
    consoleBody.position.set(22, 22, -118);
    consoleBody.castShadow = true; consoleBody.receiveShadow = true;
    consoleGroup.add(consoleBody);
    const consoleTop = new THREE.Mesh(new THREE.BoxGeometry(284, 3.6, 52), woodMat);
    consoleTop.position.set(22, 41.2, -118);
    consoleTop.receiveShadow = true;
    consoleGroup.add(consoleTop);
    // Open recessed center media shelf + side drawer panels matching original console
    const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(74, 18, 2), new THREE.MeshStandardMaterial({ color: 0x0b0705, roughness: 0.9 }));
    shelfBack.position.set(16, 26, -96.5);
    consoleGroup.add(shelfBack);
    for (const dx of [-66, 98]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(92, 24, 1.5), woodMat);
      panel.position.set(dx, 24, -93.8);
      consoleGroup.add(panel);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(16, 1.5, 2.2), brassMat);
      handle.position.set(dx, 26, -92.4);
      consoleGroup.add(handle);
    }
    // Dark matte set-top box tucked inside media bay with crisp indicator dot
    const boxMesh = new THREE.Mesh(new THREE.BoxGeometry(42, 6.2, 24), new THREE.MeshStandardMaterial({ color: 0x0e0f14, roughness: 0.36, metalness: 0.45 }));
    boxMesh.position.set(16, 22.8, -102);
    consoleGroup.add(boxMesh);
    const boxLed = new THREE.Mesh(new THREE.SphereGeometry(0.68, 8, 8), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    boxLed.position.set(28, 23.0, -89.8);
    consoleGroup.add(boxLed);
    scene.add(consoleGroup);

    // Real 3D Widescreen TV (sleek matte BLACK ultra-thin bezel, angled V-legs, GLSL power-off screen)
    const tvGroup = new THREE.Group();
    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x060608, roughness: 0.24, metalness: 0.65, envMap: envTex, envMapIntensity: 0.72 });
    const tvBody = new THREE.Mesh(new THREE.BoxGeometry(212, 118, 3.8), bezelMat);
    tvBody.position.set(14, 108, -124);
    tvBody.castShadow = true;
    tvGroup.add(tvBody);
    // TWO angled dark metallic V-stand feet holding the TV firmly onto the walnut console (y = 43.0)!
    for (const fx of [-72, 100]) {
      const legFront = new THREE.Mesh(new THREE.BoxGeometry(2.4, 8.6, 2.2), bezelMat);
      legFront.position.set(fx, 46.8, -120.5);
      legFront.rotation.x = 0.42;
      tvGroup.add(legFront);
      const legBack = new THREE.Mesh(new THREE.BoxGeometry(2.4, 8.6, 2.2), bezelMat);
      legBack.position.set(fx, 46.8, -127.5);
      legBack.rotation.x = -0.42;
      tvGroup.add(legBack);
      const brace = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 13.5), bezelMat);
      brace.position.set(fx, 43.9, -124);
      tvGroup.add(brace);
    }
    const screenMat = createScreenShaderMat(THREE, null);
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(206, 112.5), screenMat);
    screenMesh.position.set(14, 108.2, -122.0);
    tvGroup.add(screenMesh);
    // Tiny standby red power LED on bottom-right TV bezel
    const standbyMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.0 });
    const standbyLed = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 10), standbyMat);
    standbyLed.position.set(106, 50.6, -121.8);
    tvGroup.add(standbyLed);
    scene.add(tvGroup);

    // Warm YELLOW/AMBER glowing lamp cropped naturally at the far-right frame edge (matches REF [143, 89, 38]!)
    const lampGroup = new THREE.Group();
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b2a16, roughness: 0.36, metalness: 0.78 });
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 10.5, 3.0, 20), stemMat);
    lampBase.position.set(158, 44.5, -110);
    lampGroup.add(lampBase);
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 62, 12), stemMat);
    lampStem.position.set(158, 74, -110);
    lampGroup.add(lampStem);
    const lampShadeTex = makeTex(THREE, 'tv3dlamp:v1', 256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, '#c2690c');
      g.addColorStop(0.35, '#df8a14');
      g.addColorStop(0.65, '#f0a620');
      g.addColorStop(1.0, '#b55f08');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(60, 24, 2, 0.08)';
      for (let x = 0; x < w; x += 6) ctx.fillRect(x, 0, 2, h);
    });
    const lampShadeMat = new THREE.MeshStandardMaterial({ map: lampShadeTex, color: 0xffe0b2, emissiveMap: lampShadeTex, emissive: 0xff9d1c, emissiveIntensity: 0.76, roughness: 0.88, side: THREE.DoubleSide });
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(20.5, 29.0, 48, 28, 1, true), lampShadeMat);
    lampShade.position.set(160, 100, -110);
    lampGroup.add(lampShade);
    scene.add(lampGroup);

    // Lush multi-layered deep-green potted plant & delicate warm blossoms under the golden lamp glow!
    const plantGroup = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(9.0, 6.4, 13.0, 20), new THREE.MeshStandardMaterial({ color: 0x2c1d12, roughness: 0.62 }));
    pot.position.set(134, 49.0, -108);
    plantGroup.add(pot);
    const soil = new THREE.Mesh(new THREE.CircleGeometry(8.4, 18), new THREE.MeshStandardMaterial({ color: 0x160e07, roughness: 0.96 }));
    soil.rotation.x = -Math.PI / 2;
    soil.position.set(134, 55.4, -108);
    plantGroup.add(soil);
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

    // Mode 2 ('3d-pro'): Real photographic viewer cutout widened past left edge (ZERO vertical clip!)
    const viewerGroup = new THREE.Group();
    const vLoader = new THREE.TextureLoader();
    const makeAlphaPlane = (url, w, h, x, y, z, rx = 0, ry = 0) => {
      const mat = new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        color: new THREE.Color(0xc8b4a0)
      });
      vLoader.load(url, tex => {
        if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
        mat.map = tex;
        mat.needsUpdate = true;
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      mesh.position.set(x, y, z);
      mesh.rotation.set(rx, ry, 0);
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
    irPulse.position.set(-12, 4, 2);
    remoteArm.add(irPulse);
    viewerGroup.add(remoteArm);
    scene.add(viewerGroup);

    // Mode 3 ('full-3d'): FULL Watertight Rigged 3D Woman from Blender 5.3.1 (tv-woman-rigged.glb)
    // Complete seated body, connected shoulders/elbows/hand gripping remote, sculpted combed hair & ponytail!
    const full3dGroup = new THREE.Group();
    full3dGroup.visible = false;
    const f3dState = { ready: false, rigRoot: null, bones: {}, restQ: {}, irMat: null };
    if (THREE.GLTFLoader) {
      const gltfLoader = new THREE.GLTFLoader();
      gltfLoader.load('/assets/power-meeting-3d/tv-woman-rigged.glb', gltf => {
        const model = gltf.scene;
        model.traverse(node => {
          if (node.isMesh) {
            node.castShadow = true;
            node.receiveShadow = true;
            if (node.isSkinnedMesh) node.frustumCulled = false;
          }
          if (node.isBone) {
            f3dState.bones[node.name] = node;
            f3dState.restQ[node.name] = node.quaternion.clone();
          }
        });
        // Seat the rigged woman cleanly ON the 3D sofa cushion aligned to REF head/shoulder/remote proportions!
        model.scale.set(0.86, 0.86, 0.86);
        model.position.set(-38, -14.5, 34);
        model.rotation.y = -0.22; // Subtle natural right turn toward TV center!
        full3dGroup.add(model);
        f3dState.rigRoot = model;
        f3dState.ready = true;
        window.__tvFull3dReady = true;
      });
    }
    const ir3dMat = new THREE.MeshBasicMaterial({ color: 0xffd2b8, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false });
    const ir3d = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 12), ir3dMat);
    ir3d.position.set(-28, 86, -26);
    full3dGroup.add(ir3d);
    f3dState.irMat = ir3dMat;
    scene.add(full3dGroup);

    // Physical lighting with REAL soft shadows (tvLight + right yellow lampLight + overhead hair/room fill)!
    const hemi = new THREE.HemisphereLight(0xffcf8a, 0x2a1508, 0.62);
    scene.add(hemi);
    const tvLight = new THREE.PointLight(0xffb462, 1.55, 420, 1.5);
    tvLight.position.set(14, 102, -78);
    tvLight.castShadow = true;
    if (tvLight.shadow) { tvLight.shadow.mapSize.width = 1024; tvLight.shadow.mapSize.height = 1024; tvLight.shadow.bias = -0.001; }
    scene.add(tvLight);
    const lampLight = new THREE.PointLight(0xff9e1a, 2.25, 380, 1.5);
    lampLight.position.set(148, 102, -92);
    lampLight.castShadow = true;
    if (lampLight.shadow) { lampLight.shadow.mapSize.width = 1024; lampLight.shadow.mapSize.height = 1024; lampLight.shadow.bias = -0.001; }
    scene.add(lampLight);
    const ceilingLight = new THREE.SpotLight(0xffd8a4, 0.92, 620, Math.PI * 0.45, 0.85, 1.1);
    ceilingLight.position.set(-28, 220, 52);
    ceilingLight.target.position.set(-18, 45, -35);
    ceilingLight.castShadow = true;
    if (ceilingLight.shadow) { ceilingLight.shadow.mapSize.width = 1024; ceilingLight.shadow.mapSize.height = 1024; ceilingLight.shadow.bias = -0.0008; }
    scene.add(ceilingLight);
    scene.add(ceilingLight.target);

    return {
      scene, camera, screenMat, standbyMat, boxLed, lampShadeMat, lampLight,
      tvLight, hemi, viewerGroup, viewerBody, viewerHand, remoteArm, irMat,
      full3dGroup, f3dState, ceilingLight,
      loadedUrl: '', texLoader: new THREE.TextureLoader()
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
        renderer = new THREE.WebGLRenderer({ alpha: false, antialias: true });
        renderer.setSize(960, 540, false);
        if (renderer.shadowMap) {
          renderer.shadowMap.enabled = true;
          renderer.shadowMap.type = THREE.PCFSoftShadowMap || 2;
        }
        if (THREE.ACESFilmicToneMapping) { renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08; }
        if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
      } catch { return false; }
      renderer.domElement.className = 'tv-3d-canvas';
      renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:auto;cursor:grab;z-index:2;touch-action:none;';
      const hud = document.createElement('div');
      hud.className = 'tv-3d-hud';
      hud.style.cssText = 'position:absolute;top:10px;right:10px;z-index:6;opacity:0.58;transition:opacity 0.2s ease;pointer-events:auto;';
      hud.addEventListener('mouseenter', () => { hud.style.opacity = '1'; });
      hud.addEventListener('mouseleave', () => { hud.style.opacity = '0.58'; });
      hud.innerHTML = `<button type="button" data-tv-cam-reset style="display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:8px;background:rgba(14,13,20,0.68);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.09);color:#DDD9E6;font-size:11px;font-weight:500;cursor:pointer;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>Reset view</button>`;
      st = {
        renderer, hud, sc: buildStage(THREE, d),
        userCam: { yaw: 0, pitch: 0, zoom: 0, active: false, dragging: false, lx: 0, ly: 0 }
      };
      const el = renderer.domElement;
      const uc = st.userCam;
      el.addEventListener('pointerdown', e => { uc.dragging = true; uc.lx = e.clientX; uc.ly = e.clientY; el.style.cursor = 'grabbing'; try { el.setPointerCapture(e.pointerId); } catch (_) {} });
      el.addEventListener('pointermove', e => {
        if (!uc.dragging) return;
        uc.active = true;
        uc.yaw = Math.max(-0.85, Math.min(0.85, uc.yaw - (e.clientX - uc.lx) * 0.006));
        uc.pitch = Math.max(-0.35, Math.min(0.35, uc.pitch + (e.clientY - uc.ly) * 0.0045));
        uc.lx = e.clientX; uc.ly = e.clientY;
        renderToHost(host, window.tplGetContextualData?.('tv-power-off') || d, st.lastT || 0, st.lastDur || 10);
      });
      const end = () => { uc.dragging = false; el.style.cursor = 'grab'; };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
      el.addEventListener('wheel', e => {
        e.preventDefault(); uc.active = true;
        uc.zoom = Math.max(-75, Math.min(95, uc.zoom - e.deltaY * 0.16));
        renderToHost(host, window.tplGetContextualData?.('tv-power-off') || d, st.lastT || 0, st.lastDur || 10);
      }, { passive: false });
      const reset = () => {
        uc.yaw = 0; uc.pitch = 0; uc.zoom = 0; uc.active = false;
        renderToHost(host, window.tplGetContextualData?.('tv-power-off') || d, st.lastT || 0, st.lastDur || 10);
      };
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

    // Load exact user-configured TV screen texture (defaults to Santa by the fire) + preserve natural aspect!
    const screenUrl = d.screenUrl || '/assets/device-flythrough/santa-clean.webp';
    if (screenUrl && sc.loadedUrl !== screenUrl) {
      sc.loadedUrl = screenUrl;
      sc.texLoader.load(screenUrl, tex => {
        if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
        sc.screenMat.uniforms.uMap.value = tex;
        sc.screenMat.uniforms.uHasMap.value = 1.0;
        if (tex.image && tex.image.width && tex.image.height) {
          sc.screenMat.uniforms.uImgAspect.value = tex.image.width / tex.image.height;
        }
        st.renderer.render(sc.scene, sc.camera);
      });
    }

    // Power-off collapse timeline synchronized to shutdownAt (%) & flashDuration (%)
    const dur = Math.max(2, Number(duration) || 10);
    const p = clamp((time % (dur + 0.0001)) / dur);
    const shutAt = clamp((Number(d.shutdownAt ?? 48) || 48) / 100);
    const flashW = Math.max(0.04, clamp((Number(d.flashDuration ?? 18) || 18) / 100));
    const vStart = shutAt;
    const vDur = flashW * 0.45;
    const hStart = vStart + vDur * 0.72;
    const hDur = flashW * 0.42;
    const offStart = hStart + hDur * 0.85;
    const cV = smooth(clamp((p - vStart) / Math.max(0.01, vDur)));
    const cH = smooth(clamp((p - hStart) / Math.max(0.01, hDur)));
    const pOff = smooth(clamp((p - offStart) / Math.max(0.01, flashW * 0.35)));

    sc.screenMat.uniforms.uCollapseV.value = cV;
    sc.screenMat.uniforms.uCollapseH.value = cH;
    sc.screenMat.uniforms.uPowerOff.value = pOff;
    sc.screenMat.uniforms.uGlare.value = clamp((Number(d.screenGlare ?? 22)) / 100);
    sc.screenMat.uniforms.uTime.value = time;

    // Physical lighting reacts instantaneously when the TV turns OFF!
    const roomMul = clamp((Number(d.tv3dRoomLight ?? d.roomLight ?? 100)) / 100);
    const lampOn = d.tv3dLampOn !== false;
    sc.lampLight.intensity = lampOn ? 2.15 * roomMul : 0.0;
    sc.lampShadeMat.emissiveIntensity = lampOn ? 0.76 * roomMul : 0.0;
    sc.tvLight.intensity = (1.0 - pOff * 0.92) * 1.45 * roomMul * (0.94 + 0.06 * Math.sin(time * 6.5));
    sc.hemi.intensity = (0.62 - pOff * 0.22) * Math.max(0.40, roomMul);

    // Standby red TV LED turns ON gently after shutdown!
    sc.standbyMat.opacity = d.tv3dStandbyLed !== false ? pOff * (0.65 + 0.35 * Math.sin(time * 2.4)) : 0.0;

    // Switch cleanly between Mode 2 ('3d-pro' cutout viewer) & Mode 3 ('full-3d' real 3D woman!)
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
    if (sc.f3dState?.ready && sc.f3dState.bones) {
      const b = sc.f3dState.bones;
      const rq = sc.f3dState.restQ;
      const rotBone = (name, rx, ry, rz) => {
        if (!b[name] || !rq[name]) return;
        const e = new THREE.Euler(rx, ry, rz);
        const q = new THREE.Quaternion().setFromEuler(e);
        b[name].quaternion.copy(rq[name]).multiply(q);
      };
      const breathe = Math.sin(time * 1.1) * 0.012;
      rotBone('chest', breathe, 0.04, 0);
      rotBone('head', 0.03 + Math.sin(time * 0.6) * 0.012, -0.06, 0); // Natural gaze right toward Santa!
      rotBone('forearmR', -pressWin * 0.09, 0, 0);
      rotBone('handR', -pressWin * 0.14, 0, 0);
    }
    if (sc.f3dState?.irMat) sc.f3dState.irMat.opacity = pressWin * 0.88;
    if (sc.ceilingLight) sc.ceilingLight.intensity = (0.92 - pOff * 0.25) * Math.max(0.45, roomMul);

    // Smooth camera choreography framing viewer + remote + LARGE TV + V-legs + console + plant + cropped yellow lamp!
    let cx = 2, cy = 86, cz = 104, lx = 4, ly = 84, lz = -124;
    if (d._debugCam) {
      cx = d._debugCam.cx; cy = d._debugCam.cy; cz = d._debugCam.cz;
      lx = d._debugCam.lx; ly = d._debugCam.ly; lz = d._debugCam.lz;
    } else if (d.tv3dCamera === 'steady') {
      cx = 2; cy = 86; cz = 104;
    } else if (d.tv3dCamera === 'pan') {
      cx = Math.sin(p * Math.PI * 2) * 22; cy = 86; cz = 100;
    } else if (d.tv3dCamera === 'low') {
      cx = -4; cy = 68; cz = lerp(108, 86, smooth(p)); ly = 88;
    } else if (d.tv3dCamera === 'orbit') {
      const a = Math.sin(p * Math.PI * 2) * 0.20;
      cx = Math.sin(a) * 226; cz = -124 + Math.cos(a) * 226; cy = 86;
    } else {
      cx = lerp(0, 6, smooth(p));
      cy = lerp(88, 84, smooth(p));
      cz = lerp(106, 86, smooth(p));
    }

    const uc = st.userCam;
    if (!d._debugCam && uc.active) {
      const dist = Math.max(80, Math.min(260, (cz - lz) - uc.zoom));
      cx = Math.sin(uc.yaw) * dist;
      cy = Math.max(38, cy + Math.sin(uc.pitch) * dist * 0.6);
      cz = lz + Math.cos(uc.yaw) * dist;
    }

    sc.camera.position.set(cx, cy, cz);
    sc.camera.lookAt(lx, ly, lz);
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
