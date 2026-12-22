/* Power Meeting 3D Engine — Executive boardroom with articulated, rigged 3D characters
 * that smoothly sit, stand, lean in, and present. Pairs cleanly with Power Meeting's Cutout mode. */
(() => {
  'use strict';

  const defaults = {
    pmRenderMode: 'cutout', // 'cutout' | '3d'
    pm3dCamera: 'push',
    pm3dSpeed: 100,
    pm3dGlobalPose: 'mixed', // 'seated' | 'standing' | 'sit-to-stand' | 'lean-in' | 'presenting' | 'mixed'
    pm3dStandBlend: 0, // 0 = seated, 100 = standing (overrides when > 0 in seated/standing)
    pm3dGestureSpeed: 100,
    pm3dActiveChar: 0,
    pm3dCharPoses: ['presenting', 'seated', 'lean-in', 'seated', 'lean-in', 'seated'],
    pm3dCharSuits: ['#1d222c', '#182436', '#2b2421', '#261e26', '#1e252a', '#242428'],
    // Lighting & atmosphere
    pm3dSunOn: true,
    pm3dSunColor: '#ffd1a1',
    pm3dSunElevation: 18,
    pm3dCeilingLightsOn: true,
    pm3dLightColor: '#ffdfb3',
    pm3dLightBrightness: 76,
    pm3dAmbient: 42,
    pm3dVignette: 44,
    pm3dCloudDensity: 65,
    pm3dCloudSpeed: 50,
    pm3dSkyPreset: 'twilight',
    pm3dTableTexture: 'walnut'
  };

  const photoSkyline = '/assets/window-flythrough/skyline-photo.webp';
  const clamp = v => Math.min(1, Math.max(0, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = v => { const t = clamp(v); return t * t * (3 - 2 * t); };
  const noise = s => { const n = Math.sin(s * 127.1 + 19.2) * 43758.5453; return n - Math.floor(n); };

  const stages = new WeakMap();
  const texCache = new Map();

  const skyThemes = {
    twilight: { top: '#081020', mid: '#1b2f4f', horizon: '#6b5c72', fog: 0x24304a },
    'golden-hour': { top: '#142038', mid: '#564758', horizon: '#d98f66', fog: 0x614a4c },
    midnight: { top: '#03060c', mid: '#0b1424', horizon: '#1e2d44', fog: 0x0d1626 },
    storm: { top: '#0c121b', mid: '#263140', horizon: '#4f5a6d', fog: 0x2e3948 }
  };

  function makeTex(THREE, key, w, h, drawFn, repeat) {
    if (texCache.has(key)) return texCache.get(key);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    if (repeat) t.repeat.set(repeat[0], repeat[1]);
    if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    t.needsUpdate = true;
    texCache.set(key, t);
    return t;
  }

  function makeCloudTex(THREE, seed) {
    return makeTex(THREE, `pmcloud:${seed}`, 256, 128, (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      const d = img.data;
      for (let y = 0; y < h; y++) {
        const ny = y / h, ev = Math.sin(ny * Math.PI);
        for (let x = 0; x < w; x++) {
          const nx = x / w, eh = Math.sin(nx * Math.PI);
          const n = 0.5 * noise(Math.floor(nx * 6 + seed) * 13 + Math.floor(ny * 4) * 7)
            + 0.3 * Math.sin(nx * 9 + seed) * 0.5 + 0.35
            + 0.2 * Math.cos(ny * 7 + nx * 5 + seed * 2) * 0.5;
          const dens = clamp((n - 0.38) * 2.2) * Math.pow(ev, 1.2) * Math.pow(eh, 0.9);
          const idx = (y * w + x) * 4;
          const sh = 175 + (1 - ny) * 65;
          d[idx] = Math.min(255, sh + 8);
          d[idx + 1] = Math.min(255, sh + 10);
          d[idx + 2] = Math.min(255, sh + 22);
          d[idx + 3] = Math.round(dens * 220);
        }
      }
      ctx.putImageData(img, 0, 0);
    });
  }

  function makeTableTex(THREE, style) {
    return makeTex(THREE, `pmtbl:${style}`, 256, 512, (ctx, w, h) => {
      if (style === 'marble') {
        ctx.fillStyle = '#1a1c22'; ctx.fillRect(0, 0, w, h);
        for (let v = 0; v < 22; v++) {
          ctx.beginPath();
          let py = noise(v * 23) * h;
          ctx.moveTo(0, py);
          for (let px = 0; px <= w; px += 16) {
            py += Math.sin(px * 0.04 + v) * 8;
            ctx.lineTo(px, py);
          }
          ctx.strokeStyle = v % 3 === 0 ? 'rgba(205,172,118,0.28)' : 'rgba(230,235,245,0.16)';
          ctx.lineWidth = 1.2 + noise(v * 7) * 2;
          ctx.stroke();
        }
        return;
      }
      const base = style === 'oak' ? '#584434' : '#4a2e1e';
      ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x++) {
        const mx = Math.abs(x - w / 2) / (w / 2);
        const wave = Math.sin(mx * 24 + Math.sin(mx * 5) * 4);
        ctx.fillStyle = wave > 0 ? 'rgba(255,220,180,0.06)' : 'rgba(0,0,0,0.16)';
        ctx.fillRect(x, 0, 1, h);
      }
    });
  }

  /* Articulated executive human rig (hips -> torso/chest -> head + shoulders/arms + thighs/shins/shoes) */
  function createRiggedCharacter(THREE, opts) {
    const suitMat = new THREE.MeshStandardMaterial({ color: opts.suit || '#1d222c', roughness: 0.72, metalness: 0.06 });
    const trouserMat = new THREE.MeshStandardMaterial({ color: opts.suit || '#1a1e26', roughness: 0.78, metalness: 0.04 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xe6e8ee, roughness: 0.68 });
    const tieMat = new THREE.MeshStandardMaterial({ color: opts.tie || '#6f2630', roughness: 0.5 });
    const skinMat = new THREE.MeshStandardMaterial({ color: opts.skin || '#c59272', roughness: 0.58, metalness: 0.02 });
    const hairMat = new THREE.MeshStandardMaterial({ color: opts.hair || '#1c1816', roughness: 0.72 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x111216, roughness: 0.36, metalness: 0.25 });

    const root = new THREE.Group();
    const hips = new THREE.Group();
    hips.position.set(0, 48, 0);
    root.add(hips);

    // Pelvis / jacket skirt
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(20, 9, 12.5), suitMat);
    hips.add(pelvis);

    // Spine / torso pivot
    const spine = new THREE.Group();
    spine.position.set(0, 5, 0);
    hips.add(spine);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(23, 28, 13.5), suitMat);
    torso.position.set(0, 14, 0);
    spine.add(torso);

    // Tapered shoulders + crisp V-neck shirt & tie
    const shoulders = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 6.2, 28, 12), suitMat);
    shoulders.rotation.z = Math.PI / 2;
    shoulders.position.set(0, 26.5, 0);
    spine.add(shoulders);

    const shirtV = new THREE.Mesh(new THREE.BoxGeometry(7.2, 12, 1.4), shirtMat);
    shirtV.position.set(0, 22.5, 6.8);
    spine.add(shirtV);

    const tie = new THREE.Mesh(new THREE.BoxGeometry(2.1, 13, 1.6), tieMat);
    tie.position.set(0, 20.5, 7.2);
    spine.add(tie);

    // Neck & head
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 30, 0);
    spine.add(headPivot);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 7, 10), skinMat);
    neck.position.set(0, 2, 0);
    headPivot.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(6.6, 16, 14), skinMat);
    head.scale.set(0.88, 1.06, 0.96);
    head.position.set(0, 10, 0.4);
    headPivot.add(head);

    const hair = new THREE.Mesh(new THREE.SphereGeometry(6.9, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hair.scale.set(0.9, 1.04, 0.99);
    hair.position.set(0, 10.6, 0);
    headPivot.add(hair);

    // Arms (left & right shoulder -> upper arm -> elbow -> forearm -> hand)
    function makeArm(side) {
      const sh = new THREE.Group();
      sh.position.set(side * 14, 26, 0);
      spine.add(sh);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 2.7, 18, 10), suitMat);
      upper.position.set(0, -9, 0);
      sh.add(upper);
      const el = new THREE.Group();
      el.position.set(0, -18, 0);
      sh.add(el);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.1, 16, 10), suitMat);
      fore.position.set(0, -8, 0);
      el.add(fore);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 1.8, 10), shirtMat);
      cuff.position.set(0, -15.6, 0);
      el.add(cuff);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(2.4, 10, 10), skinMat);
      hand.scale.set(0.85, 1.15, 0.72);
      hand.position.set(0, -18.2, 0);
      el.add(hand);
      return { sh, el };
    }
    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);

    // Legs (hip -> thigh -> knee -> shin -> shoe)
    function makeLeg(side) {
      const hip = new THREE.Group();
      hip.position.set(side * 5.8, -3, 0);
      hips.add(hip);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 3.6, 23, 12), trouserMat);
      thigh.position.set(0, -11.5, 0);
      hip.add(thigh);
      const knee = new THREE.Group();
      knee.position.set(0, -23, 0);
      hip.add(knee);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 2.8, 22, 12), trouserMat);
      shin.position.set(0, -11, 0);
      knee.add(shin);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.6, 11.5), shoeMat);
      shoe.position.set(0, -22.5, 3.2);
      knee.add(shoe);
      return { hip, knee };
    }
    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);

    // Pose blender (0 = seated, 1 = standing) + expressive modes
    function applyPose(poseName, standBlend, time, phase) {
      const breathe = Math.sin(time * 1.45 + phase) * 0.025;
      const gest = Math.sin(time * 2.1 + phase * 1.7);
      let s = standBlend;
      let lean = 0;
      let pres = 0;
      if (poseName === 'seated') s = lerp(0, 1, standBlend);
      else if (poseName === 'standing') s = 1;
      else if (poseName === 'lean-in') { s = lerp(0, 1, standBlend); lean = 1; }
      else if (poseName === 'presenting') { s = 1; pres = 1; }
      else if (poseName === 'sit-to-stand') {
        s = smooth((Math.sin(time * 0.9 + phase * 0.4) + 1) * 0.5);
      }

      // Vertical hip height & forward shift (seated pushes hips back onto chair seat)
      hips.position.y = lerp(31, 49, s);
      hips.position.z = lerp(-6, 0, s);

      // Legs smoothly unfold from 90° bend (seated) to straight (standing)
      const thighPitch = lerp(-Math.PI * 0.48, 0, s);
      const kneePitch = lerp(Math.PI * 0.48, 0, s);
      leftLeg.hip.rotation.x = thighPitch;
      rightLeg.hip.rotation.x = thighPitch;
      leftLeg.knee.rotation.x = kneePitch;
      rightLeg.knee.rotation.x = kneePitch;

      // Spine pitch (lean-in negotiation vs poised standing)
      spine.rotation.x = lean * 0.28 + breathe;
      headPivot.rotation.x = -lean * 0.14 + Math.sin(time * 0.8 + phase) * 0.05;
      headPivot.rotation.y = Math.sin(time * 0.55 + phase * 2) * (pres ? 0.22 : 0.11);

      if (pres) {
        rightArm.sh.rotation.x = -0.95 + gest * 0.22;
        rightArm.sh.rotation.z = 0.18;
        rightArm.el.rotation.x = -0.55 + gest * 0.15;
        leftArm.sh.rotation.x = -0.45 + Math.cos(time * 1.4 + phase) * 0.12;
        leftArm.sh.rotation.z = -0.14;
        leftArm.el.rotation.x = -0.45;
      } else if (lean) {
        leftArm.sh.rotation.x = -0.95; leftArm.sh.rotation.z = -0.18; leftArm.el.rotation.x = -0.78;
        rightArm.sh.rotation.x = -0.95; rightArm.sh.rotation.z = 0.18; rightArm.el.rotation.x = -0.78;
      } else {
        // Relaxed seated hands on table vs relaxed standing sides
        leftArm.sh.rotation.x = lerp(-0.62, -0.05 + breathe, s);
        leftArm.sh.rotation.z = lerp(-0.1, -0.06, s);
        leftArm.el.rotation.x = lerp(-0.76, -0.15, s);
        rightArm.sh.rotation.x = lerp(-0.62, -0.05 - breathe, s);
        rightArm.sh.rotation.z = lerp(0.1, 0.06, s);
        rightArm.el.rotation.x = lerp(-0.76, -0.15, s);
      }
    }

    return { root, suitMat, trouserMat, applyPose };
  }

  function createChairProp(THREE) {
    const g = new THREE.Group();
    const leather = new THREE.MeshStandardMaterial({ color: 0x1b1817, roughness: 0.48, metalness: 0.06 });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xcad0da, roughness: 0.24, metalness: 0.88 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(27, 4.5, 26), leather);
    seat.position.set(0, 27, 0);
    g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(25, 36, 4.2), leather);
    back.position.set(0, 46, -12.5);
    back.rotation.x = -0.09;
    g.add(back);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.2, 24, 10), chrome);
    stem.position.set(0, 14, 0);
    g.add(stem);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.BoxGeometry(16, 2, 2.4), chrome);
      leg.position.set(Math.cos(a) * 8, 2.4, Math.sin(a) * 8);
      leg.rotation.y = -a;
      g.add(leg);
    }
    return g;
  }

  function buildStage(THREE, data) {
    const renderer = new THREE.WebGLRenderer({ alpha: false, antialias: true });
    renderer.setSize(960, 540, false);
    if (THREE.ACESFilmicToneMapping) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
    }
    if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

    const scene = new THREE.Scene();
    const skyTheme = skyThemes[data.pm3dSkyPreset] || skyThemes.twilight;
    scene.fog = new THREE.FogExp2(skyTheme.fog, 0.0005);

    const camera = new THREE.PerspectiveCamera(42, 960 / 540, 1, 2800);

    // Sky gradient + optional visible sun/corona disc
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(skyTheme.top) },
        uMid: { value: new THREE.Color(skyTheme.mid) },
        uHorizon: { value: new THREE.Color(skyTheme.horizon) },
        uSunDir: { value: new THREE.Vector3(0.25, 0.25, -0.9).normalize() },
        uSunColor: { value: new THREE.Color(data.pm3dSunColor || '#ffd1a1') },
        uSunOn: { value: data.pm3dSunOn !== false ? 1.0 : 0.0 }
      },
      vertexShader: `varying vec3 vD; void main(){ vD = normalize((modelMatrix * vec4(position,1.0)).xyz); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        uniform vec3 uTop, uMid, uHorizon, uSunDir, uSunColor;
        uniform float uSunOn;
        varying vec3 vD;
        void main(){
          float h = clamp(vD.y * 0.9 + 0.14, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.35, h));
          col = mix(col, uTop, smoothstep(0.32, 0.9, h));
          if (uSunOn > 0.5) {
            float d = max(dot(normalize(vD), normalize(uSunDir)), 0.0);
            col += uSunColor * (pow(d, 18.0) * 0.38 + pow(d, 180.0) * 1.4);
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(1800, 28, 18), skyMat));

    // Real photographic skyline backdrop outside the panoramic window (no LEGO boxes!)
    const skyTex = new THREE.TextureLoader().load(photoSkyline);
    if (THREE.sRGBEncoding) skyTex.encoding = THREE.sRGBEncoding;
    const skylineMat = new THREE.MeshBasicMaterial({ map: skyTex, transparent: true, opacity: 0.95, fog: true });
    const skylinePlane = new THREE.Mesh(new THREE.PlaneGeometry(1480, 620), skylineMat);
    skylinePlane.position.set(0, 75, -520);
    scene.add(skylinePlane);

    // Volumetric layered 3D clouds drifting visibly above skyline
    const cloudGroup = new THREE.Group();
    const clouds = [
      { z: -610, y: 205, w: 1200, h: 320, seed: 2, sp: 1.0 },
      { z: -720, y: 255, w: 1450, h: 380, seed: 5, sp: 0.65 }
    ].map(c => {
      const mat = new THREE.MeshBasicMaterial({ map: makeCloudTex(THREE, c.seed), transparent: true, opacity: 0.72, depthWrite: false });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(c.w, c.h), mat);
      mesh.position.set(0, c.y, c.z);
      cloudGroup.add(mesh);
      return { mesh, mat, sp: c.sp };
    });
    scene.add(cloudGroup);

    // Executive boardroom shell
    const roomFloor = new THREE.Mesh(new THREE.PlaneGeometry(600, 720), new THREE.MeshStandardMaterial({ color: 0x1d1c22, roughness: 0.92 }));
    roomFloor.rotation.x = -Math.PI / 2;
    roomFloor.position.set(0, 0, -40);
    scene.add(roomFloor);
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(600, 720), new THREE.MeshStandardMaterial({ color: 0x18171c, roughness: 0.88 }));
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 210, -40);
    scene.add(ceiling);
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(12, 220, 720), new THREE.MeshStandardMaterial({ color: 0x4b3426, roughness: 0.65 }));
    leftWall.position.set(-280, 110, -40);
    scene.add(leftWall);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(12, 220, 720), new THREE.MeshStandardMaterial({ color: 0x26262e, roughness: 0.72 }));
    rightWall.position.set(280, 110, -40);
    scene.add(rightWall);

    // Window mullions + real clear glass pane
    const mulMat = new THREE.MeshStandardMaterial({ color: 0x191c22, roughness: 0.4, metalness: 0.7 });
    for (const x of [-210, -105, 0, 105, 210]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(5.5, 210, 12), mulMat);
      m.position.set(x, 105, -280);
      scene.add(m);
    }
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x6c92b8, transparent: true, opacity: 0.14, roughness: 0.08, metalness: 0.25, depthWrite: false });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(560, 210), glassMat);
    glass.position.set(0, 105, -280);
    scene.add(glass);

    // Ceiling recessed troffer lights (real lights controllable via sidebar!)
    const fixtureMat = new THREE.MeshBasicMaterial({ color: 0xffe0b2 });
    const pointLights = [];
    for (const z of [-140, 20]) {
      for (const x of [-120, 120]) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(56, 2, 16), fixtureMat);
        panel.position.set(x, 207, z);
        scene.add(panel);
        const pl = new THREE.PointLight(0xffdfb3, 0.72, 560, 1.5);
        pl.position.set(x, 194, z);
        scene.add(pl);
        pointLights.push(pl);
      }
    }

    const hemi = new THREE.HemisphereLight(0xaec6e6, 0x4b3b30, 0.65);
    scene.add(hemi);
    const sunLight = new THREE.DirectionalLight(0xffd1a1, 1.25);
    sunLight.position.set(160, 180, -450);
    scene.add(sunLight);

    // Executive boardroom table
    const tableMat = new THREE.MeshStandardMaterial({ map: makeTableTex(THREE, data.pm3dTableTexture || 'walnut'), roughness: 0.42, metalness: 0.08 });
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(128, 5, 310), tableMat);
    tableTop.position.set(0, 44, -40);
    scene.add(tableTop);
    const legMat = new THREE.MeshStandardMaterial({ color: 0x1e2026, roughness: 0.38, metalness: 0.68 });
    for (const z of [-140, 60]) {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(58, 42, 22), legMat);
      ped.position.set(0, 21, z);
      scene.add(ped);
    }

    // 6 Articulated 3D executive characters + chairs
    const placements = [
      { x: 0, z: -215, ry: 0, tie: '#8f2d36', skin: '#c69373', hair: '#1d1917' }, // Chairperson at head facing camera!
      { x: -86, z: -135, ry: Math.PI / 2, tie: '#24476e', skin: '#d8aa8b', hair: '#3b2b20' },
      { x: 86, z: -135, ry: -Math.PI / 2, tie: '#3e3d42', skin: '#8d5d42', hair: '#121010' },
      { x: -86, z: -45, ry: Math.PI / 2, tie: '#6f2630', skin: '#c99878', hair: '#251e1a' },
      { x: 86, z: -45, ry: -Math.PI / 2, tie: '#254a42', skin: '#d5a888', hair: '#4a3c30' },
      { x: -86, z: 45, ry: Math.PI / 2, tie: '#42365c', skin: '#a37153', hair: '#171414' }
    ];
    const characters = placements.map((p, i) => {
      const chair = createChairProp(THREE);
      chair.position.set(p.x, 0, p.z);
      chair.rotation.y = p.ry;
      scene.add(chair);
      const rig = createRiggedCharacter(THREE, { suit: (data.pm3dCharSuits || defaults.pm3dCharSuits)[i], tie: p.tie, skin: p.skin, hair: p.hair });
      rig.root.position.set(p.x, 0, p.z);
      rig.root.rotation.y = p.ry;
      scene.add(rig.root);
      return { rig, phase: i * 1.13 };
    });

    return { renderer, scene, camera, skyMat, clouds, pointLights, fixtureMat, hemi, sunLight, tableMat, characters, appliedSky: data.pm3dSkyPreset, appliedTbl: data.pm3dTableTexture };
  }

  function renderToHost(host, data, time) {
    if (!host || !window.THREE) return false;
    let st = stages.get(host);
    if (!st) {
      try {
        st = buildStage(window.THREE, data);
      } catch {
        return false;
      }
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

    // Sky & fog updates
    const th = skyThemes[d.pm3dSkyPreset] || skyThemes.twilight;
    if (st.appliedSky !== d.pm3dSkyPreset) {
      st.skyMat.uniforms.uTop.value.set(th.top);
      st.skyMat.uniforms.uMid.value.set(th.mid);
      st.skyMat.uniforms.uHorizon.value.set(th.horizon);
      st.scene.fog.color.setHex(th.fog);
      st.appliedSky = d.pm3dSkyPreset;
    }
    if (st.appliedTbl !== d.pm3dTableTexture) {
      st.tableMat.map = makeTableTex(THREE, d.pm3dTableTexture);
      st.tableMat.needsUpdate = true;
      st.appliedTbl = d.pm3dTableTexture;
    }

    // Real Sun / No Sun + Ceiling Lights controls
    const sunElevRad = ((Number(d.pm3dSunElevation) || 18) * Math.PI) / 180;
    const sunDir = new THREE.Vector3(0.28, Math.sin(sunElevRad), -Math.cos(sunElevRad)).normalize();
    st.skyMat.uniforms.uSunDir.value.copy(sunDir);
    st.skyMat.uniforms.uSunColor.value.set(d.pm3dSunColor || '#ffd1a1');
    st.skyMat.uniforms.uSunOn.value = d.pm3dSunOn !== false ? 1.0 : 0.0;
    st.sunLight.color.set(d.pm3dSunColor || '#ffd1a1');
    st.sunLight.intensity = d.pm3dSunOn !== false ? 1.35 : 0.14;
    st.sunLight.position.set(sunDir.x * 520, sunDir.y * 520 + 60, sunDir.z * 520);

    const ceilOn = d.pm3dCeilingLightsOn !== false;
    const ceilColor = new THREE.Color(d.pm3dLightColor || '#ffdfb3');
    const ceilInt = ceilOn ? clamp((d.pm3dLightBrightness ?? 76) / 100) * 1.1 : 0;
    for (const pl of st.pointLights) { pl.color.copy(ceilColor); pl.intensity = ceilInt; }
    st.fixtureMat.color.copy(ceilOn ? ceilColor : new THREE.Color(0x26282e));
    st.hemi.intensity = 0.18 + clamp((d.pm3dAmbient ?? 42) / 100) * 0.95;

    // Clouds density & animation
    const cDens = clamp((d.pm3dCloudDensity ?? 65) / 100);
    const cSpd = (d.pm3dCloudSpeed ?? 50) / 100;
    for (const cl of st.clouds) {
      cl.mat.opacity = cDens * 0.85;
      cl.mesh.position.x = Math.sin(time * 0.25 * cSpd * cl.sp) * 240;
    }

    // Rigged character pose updates (sit / stand / lean-in / present / smooth blend!)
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
      st.camera.lookAt(0, 66, -110);
    } else if (d.pm3dCamera === 'low') {
      st.camera.position.set(28, 56, 130 - Math.sin(t * 0.35) * 45);
      st.camera.lookAt(0, 82, -180);
    } else if (d.pm3dCamera === 'orbit') {
      const a = Math.sin(t * 0.35) * 0.6;
      st.camera.position.set(Math.sin(a) * 210, 108, Math.cos(a) * 195);
      st.camera.lookAt(0, 68, -90);
    } else {
      // Executive slow push toward chairperson & skyline
      const p = clamp((t % 6) / 6);
      st.camera.position.set(0, 96 - p * 8, 195 - smooth(p) * 95);
      st.camera.lookAt(0, 74, -200);
    }

    // Cinema vignette overlay
    const vigAmt = clamp((d.pm3dVignette ?? 44) / 100);
    st.vignette.style.background = vigAmt > 0.01
      ? `radial-gradient(ellipse at center, transparent ${Math.round(78 - vigAmt * 38)}%, rgba(4,6,12,${(vigAmt * 0.88).toFixed(2)}) 100%)`
      : 'none';

    st.renderer.render(st.scene, st.camera);
    return true;
  }

  window.PowerMeeting3D = { defaults, renderToHost };
})();
