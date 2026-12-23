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
        const wave = Math.sin(y * 0.09 + seed * 3.1) * 0.5 + Math.sin(y * 0.31 + seed) * 0.25 + (noise(y * 1.7 + seed) - 0.5) * 0.35;
        ctx.fillStyle = darkHex;
        ctx.globalAlpha = Math.max(0.02, Math.min(0.42, 0.14 + wave * 0.18));
        ctx.fillRect(0, y, w, 1);
      }
      ctx.globalAlpha = 0.06;
      for (let i = 0; i < 65; i++) {
        const py = noise(i * 7.3 + seed) * h;
        ctx.fillStyle = i % 2 === 0 ? '#0d0603' : '#c98e55';
        ctx.fillRect(0, py, w, 1 + noise(i * 3.1) * 2.5);
      }
      ctx.globalAlpha = 1;
    });
  }

  function makeWallPanelTex(THREE) {
    return makeTex(THREE, 'tv3dwall:v1', 512, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, '#1f1611');
      g.addColorStop(0.55, '#2b1e16');
      g.addColorStop(1.0, '#18100b');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Warm cozy wood slats & subtle plaster grain
      for (let x = 0; x < w; x += 32) {
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(x, 0, 2, h);
        ctx.fillStyle = 'rgba(255,214,162,0.035)';
        ctx.fillRect(x + 2, 0, 2, h);
      }
    }, { repeat: [2.5, 1.2] });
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

  function createScreenShaderMat(THREE, initTex) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: initTex },
        uHasMap: { value: initTex ? 1.0 : 0.0 },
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
        uniform float uHasMap, uCollapseV, uCollapseH, uPowerOff, uGlare, uTime;
        varying vec2 vUv;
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

          // Sample live TV image (with cozy fallback fireplace gradient while loading)
          vec3 pic = vec3(0.28, 0.14, 0.06) + vec3(0.55, 0.25, 0.05) * (1.0 - cuv.y);
          if (uHasMap > 0.5 && inBounds > 0.5) {
            pic = texture2D(uMap, clamp(cuv, 0.0, 1.0)).rgb;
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
    const walnutTex = makeWalnutTex(THREE, 'tv3dwalnut:v1', '#6a4022', '#2f190b', 2);
    const floorTex = makeWalnutTex(THREE, 'tv3dfloor:v1', '#2c1c12', '#120a05', 5);
    floorTex.repeat.set(3, 3);

    // Cozy living room wall, baseboard, and hardwood floor
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(520, 290),
      new THREE.MeshStandardMaterial({ map: makeWallPanelTex(THREE), roughness: 0.82, metalness: 0.04 })
    );
    wall.position.set(0, 120, -148);
    wall.receiveShadow = true;
    scene.add(wall);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(520, 420),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.56, metalness: 0.08, envMap: envTex, envMapIntensity: 0.45 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 20);
    floor.receiveShadow = true;
    scene.add(floor);

    const baseboard = new THREE.Mesh(
      new THREE.BoxGeometry(520, 12, 4),
      new THREE.MeshStandardMaterial({ color: 0x1a100a, roughness: 0.68 })
    );
    baseboard.position.set(0, 6, -146);
    scene.add(baseboard);

    // Sculpted Mid-Century Walnut TV Console Cabinet
    const consoleGroup = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.46, metalness: 0.08, envMap: envTex, envMapIntensity: 0.55 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc9a058, roughness: 0.28, metalness: 0.88 });
    const consoleBody = new THREE.Mesh(new THREE.BoxGeometry(212, 34, 44), woodMat);
    consoleBody.position.set(6, 26, -118);
    consoleBody.castShadow = true; consoleBody.receiveShadow = true;
    consoleGroup.add(consoleBody);
    const consoleTop = new THREE.Mesh(new THREE.BoxGeometry(218, 3.2, 48), woodMat);
    consoleTop.position.set(6, 44.2, -118);
    consoleTop.receiveShadow = true;
    consoleGroup.add(consoleTop);
    for (const dx of [-52, 64]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(88, 22, 1.5), woodMat);
      panel.position.set(dx, 26, -95.8);
      consoleGroup.add(panel);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(16, 1.6, 2.4), brassMat);
      handle.position.set(dx, 28, -94.2);
      consoleGroup.add(handle);
    }
    // Console angled legs
    for (const lx of [-86, 98]) {
      for (const lz of [-132, -104]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.2, 10, 10), woodMat);
        leg.position.set(lx, 5, lz);
        consoleGroup.add(leg);
      }
    }
    // Dark matte set-top box with tiny green standby LED dot
    const boxMesh = new THREE.Mesh(new THREE.BoxGeometry(38, 6.2, 22), new THREE.MeshStandardMaterial({ color: 0x111216, roughness: 0.42, metalness: 0.35 }));
    boxMesh.position.set(-22, 48.9, -114);
    consoleGroup.add(boxMesh);
    const boxLed = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), new THREE.MeshBasicMaterial({ color: 0x4ade80 }));
    boxLed.position.set(-8, 49.0, -102.8);
    consoleGroup.add(boxLed);
    scene.add(consoleGroup);

    // Real 3D Widescreen TV (ultra-thin dark brushed bezel, stand feet, GLSL power-off screen)
    const tvGroup = new THREE.Group();
    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x0f1014, roughness: 0.28, metalness: 0.72, envMap: envTex, envMapIntensity: 0.9 });
    const tvBody = new THREE.Mesh(new THREE.BoxGeometry(156, 89, 3.6), bezelMat);
    tvBody.position.set(0, 96, -124);
    tvBody.castShadow = true;
    tvGroup.add(tvBody);
    // TV stand feet resting cleanly on console top (y = 45.8)
    for (const fx of [-50, 50]) {
      const neck = new THREE.Mesh(new THREE.BoxGeometry(4, 7.5, 3), bezelMat);
      neck.position.set(fx, 49.5, -124);
      tvGroup.add(neck);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(18, 1.8, 18), bezelMat);
      foot.position.set(fx, 46.7, -124);
      tvGroup.add(foot);
    }
    const screenMat = createScreenShaderMat(THREE, null);
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(149, 83), screenMat);
    screenMesh.position.set(0, 96.2, -122.05);
    tvGroup.add(screenMesh);
    // Tiny standby red power LED on bottom-right TV bezel
    const standbyMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.0 });
    const standbyLed = new THREE.Mesh(new THREE.SphereGeometry(0.8, 10, 10), standbyMat);
    standbyLed.position.set(66, 52.8, -121.9);
    tvGroup.add(standbyLed);
    scene.add(tvGroup);

    // Warm floor lamp on the right (glowing linen shade + brass stem)
    const lampGroup = new THREE.Group();
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x26201a, roughness: 0.45, metalness: 0.72 });
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 96, 12), stemMat);
    lampStem.position.set(112, 48, -112);
    lampGroup.add(lampStem);
    const lampShadeMat = new THREE.MeshStandardMaterial({ color: 0xffe4bc, emissive: 0xffb866, emissiveIntensity: 0.95, roughness: 0.85, side: THREE.DoubleSide });
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(11, 16, 28, 24, 1, true), lampShadeMat);
    lampShade.position.set(112, 92, -112);
    lampGroup.add(lampShade);
    scene.add(lampGroup);

    // Small sculpted potted plant on right side of console
    const plantGroup = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 4.8, 11, 16), new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.78 }));
    pot.position.set(92, 51.3, -112);
    plantGroup.add(pot);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f4d28, roughness: 0.62, side: THREE.DoubleSide });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 13.5, 1, 3), leafMat);
      leaf.position.set(92 + Math.cos(a) * 3.8, 60.5 + (i % 3) * 1.4, -112 + Math.sin(a) * 3.8);
      leaf.rotation.set(0.55 + (i % 2) * 0.25, -a + Math.PI / 2, 0.15);
      plantGroup.add(leaf);
    }
    scene.add(plantGroup);

    // Foreground REAL photographic viewer & raised hand holding remote (true 3D depth parallax, zero bowling-ball sphere!)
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
    const viewerBody = makeAlphaPlane('/assets/device-flythrough/viewer-reference-clean.webp', 168, 94.5, -2, 85, -16);
    viewerGroup.add(viewerBody.mesh);
    const remoteArm = new THREE.Group();
    remoteArm.position.set(-2, 84, -10);
    const viewerHand = makeAlphaPlane('/assets/device-flythrough/viewer-hand-clean.webp', 158, 89, 0, 0, 0);
    remoteArm.add(viewerHand.mesh);
    const irMat = new THREE.MeshBasicMaterial({ color: 0xffd2b8, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false });
    const irPulse = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 12), irMat);
    irPulse.position.set(-12, 4, 2);
    remoteArm.add(irPulse);
    viewerGroup.add(remoteArm);
    scene.add(viewerGroup);

    // Physical lighting: cozy TV fireplace glow (dims when TV turns off!) + right warm floor lamp + soft room fill
    const hemi = new THREE.HemisphereLight(0x887466, 0x18100a, 0.36);
    scene.add(hemi);
    const tvLight = new THREE.PointLight(0xffaa5c, 2.2, 380, 1.6);
    tvLight.position.set(0, 92, -88);
    scene.add(tvLight);
    const lampLight = new THREE.PointLight(0xffc982, 1.85, 340, 1.6);
    lampLight.position.set(106, 94, -98);
    scene.add(lampLight);
    const rimFill = new THREE.DirectionalLight(0xffd29e, 0.38);
    rimFill.position.set(-140, 120, 120);
    scene.add(rimFill);

    return {
      scene, camera, screenMat, standbyMat, boxLed, lampShadeMat, lampLight,
      tvLight, hemi, viewerGroup, viewerBody, viewerHand, remoteArm, irMat,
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

    // Load exact user-configured TV screen texture (defaults to Santa by the fire!)
    const screenUrl = d.screenUrl || '/assets/device-flythrough/santa-clean.webp';
    if (screenUrl && sc.loadedUrl !== screenUrl) {
      sc.loadedUrl = screenUrl;
      sc.texLoader.load(screenUrl, tex => {
        if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
        sc.screenMat.uniforms.uMap.value = tex;
        sc.screenMat.uniforms.uHasMap.value = 1.0;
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
    sc.lampLight.intensity = lampOn ? 1.85 * roomMul : 0.0;
    sc.lampShadeMat.emissiveIntensity = lampOn ? 0.95 * roomMul : 0.0;
    sc.tvLight.intensity = (1.0 - pOff * 0.92) * 2.2 * roomMul * (0.94 + 0.06 * Math.sin(time * 6.5));
    sc.hemi.intensity = (0.38 - pOff * 0.14) * Math.max(0.35, roomMul);

    // Standby red TV LED turns ON gently after shutdown!
    sc.standbyMat.opacity = d.tv3dStandbyLed !== false ? pOff * (0.65 + 0.35 * Math.sin(time * 2.4)) : 0.0;

    // Viewer & remote control slight raise + infrared pulse right at shutdownAt!
    sc.viewerGroup.visible = d.tv3dShowViewer !== false;
    const vLum = lerp(0.95, 0.36, pOff) * Math.max(0.45, roomMul);
    if (sc.viewerBody?.mat) sc.viewerBody.mat.color.setRGB(vLum, vLum * 0.94, vLum * 0.88);
    if (sc.viewerHand?.mat) sc.viewerHand.mat.color.setRGB(vLum, vLum * 0.94, vLum * 0.88);
    const pressWin = clamp(1.0 - Math.abs(p - (shutAt - 0.03)) / 0.06);
    sc.remoteArm.position.y = 84 + pressWin * 2.4 + Math.sin(time * 1.1) * 0.35;
    sc.remoteArm.rotation.z = pressWin * 0.03;
    sc.irMat.opacity = pressWin * 0.82;

    // Smooth camera choreography framing viewer silhouette + remote + full TV + console + lamp!
    let cx = -8, cy = 88, cz = 104, lx = 4, ly = 84, lz = -124;
    if (d._debugCam) {
      cx = d._debugCam.cx; cy = d._debugCam.cy; cz = d._debugCam.cz;
      lx = d._debugCam.lx; ly = d._debugCam.ly; lz = d._debugCam.lz;
    } else if (d.tv3dCamera === 'steady') {
      cx = -6; cy = 88; cz = 102;
    } else if (d.tv3dCamera === 'pan') {
      cx = Math.sin(p * Math.PI * 2) * 26; cy = 88; cz = 98;
    } else if (d.tv3dCamera === 'low') {
      cx = -10; cy = 66; cz = lerp(108, 86, smooth(p)); ly = 90;
    } else if (d.tv3dCamera === 'orbit') {
      const a = Math.sin(p * Math.PI * 2) * 0.22;
      cx = Math.sin(a) * 226; cz = -124 + Math.cos(a) * 226; cy = 88;
    } else {
      cx = lerp(-10, -2, smooth(p));
      cy = lerp(90, 86, smooth(p));
      cz = lerp(108, 82, smooth(p));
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
